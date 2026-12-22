#!/usr/bin/env python3
"""
Cloud Sync Script: Google Sheet + Google Drive -> site/data/live_updates.json & site/uploads/google-sync/
Zero API keys required! Works with a standard "Anyone with the link can view" Google Sheet
and Google Drive file share links.
"""
from __future__ import annotations

import csv
import datetime
import html
import io
import json
import re
import sys
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONFIG_PATH = ROOT / "config" / "google_sources.json"
SYNC_MEDIA_DIR = ROOT / "site" / "uploads" / "google-sync"
LIVE_JSON_PATH = ROOT / "site" / "data" / "live_updates.json"

HEADERS = {"User-Agent": "Mozilla/5.0 RGCFL-GoogleSync/1.0"}


def extract_sheet_id(url: str) -> str:
    m = re.search(r"/spreadsheets/d/([A-Za-z0-9_-]+)", url or "")
    return m.group(1) if m else ""


def extract_drive_file_id(url: str) -> str:
    if not url:
        return ""
    for pat in [r"/file/d/([A-Za-z0-9_-]+)", r"[?&]id=([A-Za-z0-9_-]+)", r"/d/([A-Za-z0-9_-]+)"]:
        m = re.search(pat, url)
        if m:
            return m.group(1)
    return ""


def extract_youtube_id(url: str) -> str:
    if not url:
        return ""
    for pat in [
        r"(?:youtube\.com/watch\?[^#\s]*v=|youtu\.be/|youtube\.com/embed/|youtube\.com/live/|youtube\.com/shorts/)([A-Za-z0-9_-]{11})",
    ]:
        m = re.search(pat, url)
        if m:
            return m.group(1)
    return ""


def normalize_date_str(raw: str) -> str:
    raw = (raw or "").strip()
    m = re.match(r"^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$", raw)
    if m:
        return f"{m.group(1)}-{int(m.group(2)):02d}-{int(m.group(3)):02d}"
    return raw


def fetch_sheet_tab_csv(sheet_id: str, tab_name: str) -> list[dict[str, str]]:
    encoded_tab = urllib.parse.quote(tab_name)
    # headers=1 forces Google Sheets to treat ONLY Row 1 as header (never merging Row 2 sample rows into column names!)
    url = f"https://docs.google.com/spreadsheets/d/{sheet_id}/gviz/tq?tqx=out:csv&headers=1&sheet={encoded_tab}"
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=25) as resp:
        text = resp.read().decode("utf-8-sig", errors="replace")
    reader = csv.DictReader(io.StringIO(text))
    rows = []
    for row in reader:
        cleaned = {(k or "").strip(): (v or "").strip() for k, v in row.items() if k}
        if any(cleaned.values()):
            rows.append(cleaned)
    return rows


def download_drive_asset(drive_url: str, default_ext: str = ".pdf") -> str:
    """Download a Google Drive shared file into site/uploads/google-sync/ so visitors never hit CORS/403."""
    if not drive_url:
        return ""
    file_id = extract_drive_file_id(drive_url)
    if not file_id:
        # Already a direct URL
        return drive_url

    SYNC_MEDIA_DIR.mkdir(parents=True, exist_ok=True)
    # Check if already downloaded with any known extension
    for existing in SYNC_MEDIA_DIR.glob(f"{file_id}.*"):
        if existing.stat().st_size > 200:
            return f"./uploads/google-sync/{existing.name}"

    dl_url = f"https://drive.google.com/uc?export=download&id={file_id}"
    req = urllib.request.Request(dl_url, headers=HEADERS)
    try:
        with urllib.request.urlopen(req, timeout=40) as resp:
            ctype = (resp.headers.get("Content-Type") or "").lower()
            cdisp = resp.headers.get("Content-Disposition") or ""
            data = resp.read()
    except Exception as exc:
        print(f"[warn] Could not download Drive file {file_id}: {exc}")
        return drive_url

    # Reject Google Drive HTML sign-in / permission error pages instead of saving corrupted files
    head = data[:32]
    if "text/html" in ctype or head.lstrip().startswith((b"<!DOCTYPE", b"<html", b"<HTML")):
        print(f"[warn] Drive file {file_id} returned HTML (check sharing is set to Anyone with link -> Viewer)")
        return drive_url

    ext = default_ext
    if head.startswith(b"%PDF") or "pdf" in ctype or ".pdf" in cdisp.lower():
        ext = ".pdf"
    elif head.startswith(b"\x89PNG") or "png" in ctype or ".png" in cdisp.lower():
        ext = ".png"
    elif head.startswith(b"\xff\xd8\xff") or "jpeg" in ctype or "jpg" in ctype or ".jpg" in cdisp.lower():
        ext = ".jpg"
    elif (head[:4] == b"RIFF" and head[8:12] == b"WEBP") or "webp" in ctype:
        ext = ".webp"

    dest = SYNC_MEDIA_DIR / f"{file_id}{ext}"
    dest.write_bytes(data)
    return f"./uploads/google-sync/{dest.name}"


def main() -> int:
    if not CONFIG_PATH.exists():
        print("No config/google_sources.json found; skipping sync.")
        return 0

    cfg = json.loads(CONFIG_PATH.read_text(encoding="utf-8"))
    sheet_id = extract_sheet_id(cfg.get("googleSheetUrl", ""))
    if not sheet_id:
        print("googleSheetUrl not configured yet; keeping current live_updates.json.")
        return 0

    print(f"Syncing from Google Sheet ID: {sheet_id}...")
    extra_bulletins = []
    extra_news = []
    extra_center_events = []
    extra_sermons = []
    extra_devotionals = []
    urgent_notice = {"enabled": False, "badge": "特別通告", "text": ""}

    # 1. 每週程序表（由 2026-12-25 聖誕感恩崇拜起生效，只保留最近一個月／31 日，到期自動下架並刪除 PDF）
    hk_today = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=8))).date()
    bulletin_min_date = datetime.date(2026, 12, 25)
    bulletin_cutoff = hk_today - datetime.timedelta(days=31)
    active_bulletin_pdfs: set[str] = set()
    active_poster_files: set[str] = set()
    try:
        for idx, row in enumerate(fetch_sheet_tab_csv(sheet_id, "每週程序表")):
            title = row.get("標題") or row.get("程序表名稱") or ""
            date_str = normalize_date_str(row.get("發佈日期") or row.get("日期") or "")
            drive_link = row.get("Google Drive PDF 連結") or row.get("PDF連結") or ""
            if not title or "（範例" in title or "（範例" in date_str:
                continue
            try:
                b_date = datetime.date.fromisoformat(date_str)
            except ValueError:
                print(f"[info] Bulletin skipped (invalid/missing date '{date_str}'): {title}")
                continue
            if b_date < bulletin_min_date:
                print(f"[info] Bulletin skipped (before 2026-12-25 launch): {date_str} {title}")
                continue
            if b_date < bulletin_cutoff:
                print(f"[info] Bulletin auto-expired (>31 days old): {date_str} {title}")
                continue
            local_pdf = download_drive_asset(drive_link, default_ext=".pdf")
            if local_pdf.startswith("./uploads/google-sync/"):
                active_bulletin_pdfs.add(Path(local_pdf).name)
            extra_bulletins.append(
                {
                    "id": f"gs-bul-{idx + 1}-{date_str}",
                    "title": title,
                    "date": date_str,
                    "year": date_str[:4],
                    "pdf": local_pdf,
                    "images": [],
                }
            )
        extra_bulletins.sort(key=lambda b: b["date"], reverse=True)
    except Exception as exc:
        print(f"[warn] Tab 每週程序表 skipped: {exc}")

    # Auto-delete expired or unreferenced bulletin PDFs from site/uploads/google-sync/
    if SYNC_MEDIA_DIR.exists():
        for pdf_file in SYNC_MEDIA_DIR.glob("*.pdf"):
            if pdf_file.name not in active_bulletin_pdfs:
                pdf_file.unlink()
                print(f"[cleanup] Removed expired bulletin PDF: {pdf_file.name}")

    # Flexible header getter: matches exact key or headers with helpful notes like "活動標題（可留空）" / "活動詳細介紹（可留空）"
    def get_col(row: dict[str, str], *prefixes: str) -> str:
        for p in prefixes:
            if p in row and row[p]:
                return row[p]
        for k, v in row.items():
            if not v:
                continue
            for p in prefixes:
                if k.startswith(p):
                    return v
        return ""

    # Helper to check optional 上架日期 (start_date) & 下架日期 (end_date)
    def is_within_publish_window(start_str: str, end_str: str, label: str) -> bool:
        if start_str:
            try:
                if hk_today < datetime.date.fromisoformat(start_str):
                    print(f"[info] Scheduled for future ({start_str}), not published yet: {label}")
                    return False
            except ValueError:
                pass
        if end_str:
            try:
                if hk_today > datetime.date.fromisoformat(end_str):
                    print(f"[info] Auto-unpublished past end date ({end_str}): {label}")
                    return False
            except ValueError:
                pass
        return True

    # 2. 最新消息（支援「上架日期」及「下架日期」自動上落架，並容許標題欄附括號備註如「（可留空）」）
    try:
        for idx, row in enumerate(fetch_sheet_tab_csv(sheet_id, "最新消息")):
            title = get_col(row, "活動標題", "標題")
            start_str = normalize_date_str(get_col(row, "上架日期"))
            end_str = normalize_date_str(get_col(row, "下架日期"))
            date_str = normalize_date_str(get_col(row, "日期") or start_str)
            summary = get_col(row, "活動詳細介紹", "活動簡介", "內容")
            poster_link = get_col(row, "Google Drive 海報圖片連結", "海報連結", "海報圖片")
            form_url = get_col(row, "報名表格連結", "報名連結").strip()
            if not form_url.startswith(("http://", "https://")):
                form_url = ""
            if not title and (summary or poster_link):
                title = summary.splitlines()[0].strip()[:40] if summary else "教會最新消息"
            if not title or "（範例" in title or "（範例" in date_str or "（範例" in start_str:
                continue
            if not is_within_publish_window(start_str, end_str, title):
                continue
            local_cover = download_drive_asset(poster_link, default_ext=".jpg") if poster_link else ""
            if local_cover.startswith("./uploads/google-sync/"):
                active_poster_files.add(Path(local_cover).name)
            paragraphs = "".join(f"<p>{html.escape(line)}</p>" for line in summary.splitlines() if line.strip())
            img_html = f'<p><img src="{html.escape(local_cover)}" alt="{html.escape(title)}" /></p>' if local_cover else ""
            extra_news.append(
                {
                    "id": f"gs-news-{idx + 1}",
                    "title": title,
                    "date": date_str,
                    "startDate": start_str,
                    "endDate": end_str,
                    "cover": local_cover,
                    "summary": summary[:160],
                    "html": img_html + paragraphs,
                    "formUrl": form_url,
                }
            )
    except Exception as exc:
        print(f"[warn] Tab 最新消息 skipped: {exc}")

    # 2b. 中心活動（銘恩園服務中心專屬海報，同樣支援可選「上架日期／下架日期」與括號備註標題）
    try:
        ce_rows = fetch_sheet_tab_csv(sheet_id, "中心活動")
        ce_keys = set(ce_rows[0].keys()) if ce_rows else set()
        has_ce_hdr = any(k.startswith(("活動標題", "海報", "Google Drive 海報", "活動簡介", "活動詳細介紹")) for k in ce_keys)
        has_pdf_hdr = any("PDF" in k for k in ce_keys)
        if has_ce_hdr and not has_pdf_hdr:
            for idx, row in enumerate(ce_rows):
                title = get_col(row, "活動標題", "標題")
                start_str = normalize_date_str(get_col(row, "上架日期"))
                end_str = normalize_date_str(get_col(row, "下架日期"))
                date_str = normalize_date_str(get_col(row, "日期") or start_str)
                summary = get_col(row, "活動詳細介紹", "活動簡介", "內容")
                poster_link = get_col(row, "Google Drive 海報圖片連結", "海報連結", "海報圖片")
                form_url = get_col(row, "報名表格連結", "報名連結").strip()
                if not form_url.startswith(("http://", "https://")):
                    form_url = ""
                if not title and (summary or poster_link):
                    title = summary.splitlines()[0].strip()[:40] if summary else "中心活動"
                if not title or "（範例" in title or "（範例" in date_str or "（範例" in start_str:
                    continue
                if not is_within_publish_window(start_str, end_str, title):
                    continue
                local_cover = download_drive_asset(poster_link, default_ext=".jpg") if poster_link else ""
                if local_cover.startswith("./uploads/google-sync/"):
                    active_poster_files.add(Path(local_cover).name)
                paragraphs = "".join(f"<p>{html.escape(line)}</p>" for line in summary.splitlines() if line.strip())
                img_html = f'<p><img src="{html.escape(local_cover)}" alt="{html.escape(title)}" /></p>' if local_cover else ""
                extra_center_events.append(
                    {
                        "id": f"gs-ce-{idx + 1}",
                        "title": title,
                        "date": date_str,
                        "startDate": start_str,
                        "endDate": end_str,
                        "cover": local_cover,
                        "summary": summary[:160],
                        "html": img_html + paragraphs,
                        "formUrl": form_url,
                    }
                )
        else:
            print("[info] Tab 中心活動 not created in Google Sheet yet; skipped safely.")
    except Exception as exc:
        print(f"[warn] Tab 中心活動 skipped: {exc}")

    # Auto-delete expired/unreferenced synced poster images so repo stays slim
    if SYNC_MEDIA_DIR.exists():
        for img_file in SYNC_MEDIA_DIR.iterdir():
            if img_file.is_file() and img_file.suffix.lower() != ".pdf" and img_file.name not in active_poster_files:
                img_file.unlink()
                print(f"[cleanup] Removed expired poster asset: {img_file.name}")

    # 3. 崇拜講題
    try:
        for row in fetch_sheet_tab_csv(sheet_id, "崇拜講題"):
            date_str = row.get("日期") or ""
            service = row.get("崇拜堂次") or "主日崇拜"
            speaker = row.get("講員") or ""
            title = row.get("講題") or ""
            scripture = row.get("經文") or ""
            yt = row.get("YouTube 重溫連結") or ""
            if not date_str or not title or "（範例" in title or "（範例" in date_str:
                continue
            extra_sermons.append(
                {
                    "date": date_str,
                    "service": service,
                    "speaker": speaker,
                    "title": title,
                    "scripture": scripture,
                    "youtubeUrl": yt,
                }
            )
    except Exception as exc:
        print(f"[warn] Tab 崇拜講題 skipped: {exc}")

    # 4. 靈修及課程（釋經靈修文章 ／ 神學及聖經課程 YouTube 影片）
    try:
        dev_rows = fetch_sheet_tab_csv(sheet_id, "靈修及課程")
        # Defensive header check: Google gviz falls back to Tab 1 if "靈修及課程" hasn't been created yet!
        dev_keys = set(dev_rows[0].keys()) if dev_rows else set()
        if dev_keys & {"系列名稱", "分類", "YouTube 影片連結", "文章內容"}:
            for idx, row in enumerate(dev_rows):
                date_str = normalize_date_str(row.get("發佈日期") or row.get("日期") or "")
                category = (row.get("分類") or "").strip()
                series_name = (row.get("系列名稱") or "").strip()
                title = (row.get("標題") or "").strip()
                yt_url = (row.get("YouTube 影片連結") or row.get("影片連結") or "").strip()
                content = (row.get("文章內容") or row.get("內容") or "").strip()
                if not title or "（範例" in title or "（範例" in date_str or "（範例" in series_name:
                    continue
                yt_id = extract_youtube_id(yt_url)
                is_course = ("課程" in category or "神學" in category or "查經" in category) or (
                    not category and bool(yt_id) and not content
                )
                kind = "course" if is_course else "devotional"
                tags = [series_name] if series_name else (["神學及聖經課程"] if is_course else ["釋經靈修"])
                yt_html = (
                    f'<p><iframe src="https://www.youtube.com/embed/{html.escape(yt_id)}" '
                    f'title="{html.escape(title)}" loading="lazy" allowfullscreen></iframe></p>'
                    if yt_id
                    else ""
                )
                body_html = "".join(
                    f"<p>{html.escape(line)}</p>" for line in content.splitlines() if line.strip()
                )
                plain_excerpt = re.sub(r"\s+", " ", content).strip()[:160]
                extra_devotionals.append(
                    {
                        "id": f"gs-dev-{idx + 1}-{date_str}",
                        "title": title,
                        "date": date_str or str(datetime.date.today()),
                        "tags": tags,
                        "kind": kind,
                        "hasVideo": bool(yt_id),
                        "youtubeIds": [yt_id] if yt_id else [],
                        "excerpt": plain_excerpt,
                        "html": yt_html + body_html,
                    }
                )
        else:
            print("[info] Tab 靈修及課程 not created in Google Sheet yet; skipped safely.")
    except Exception as exc:
        print(f"[warn] Tab 靈修及課程 skipped: {exc}")

    # 5. 緊急通告 / 特別通告（例如打風／黑雨／特別聚會安排）
    for notice_tab in ("緊急通告", "特別通告"):
        try:
            notice_rows = fetch_sheet_tab_csv(sheet_id, notice_tab)
            notice_keys = set(notice_rows[0].keys()) if notice_rows else set()
            if "是否顯示" not in notice_keys:
                continue
            for row in notice_rows:
                status = (row.get("是否顯示") or "").strip()
                badge = (row.get("標籤") or "特別通告").strip()
                msg = (row.get("通告內容") or "").strip()
                if status in ("開啟", "是", "YES", "yes", "TRUE", "true", "1") and msg:
                    urgent_notice = {"enabled": True, "badge": badge, "text": msg}
                    break
            break
        except Exception as exc:
            print(f"[warn] Tab {notice_tab} skipped: {exc}")

    out = {
        "lastSyncedAt": datetime.datetime.now(datetime.timezone.utc).astimezone().isoformat(timespec="seconds"),
        "urgentNotice": urgent_notice,
        "extraBulletins": extra_bulletins,
        "extraNews": extra_news,
        "extraCenterEvents": extra_center_events,
        "extraSermons": extra_sermons,
        "extraDevotionals": extra_devotionals,
    }
    LIVE_JSON_PATH.write_text(json.dumps(out, ensure_ascii=False, indent=2), encoding="utf-8")
    print(
        f"Sync complete: bulletins={len(extra_bulletins)}, news={len(extra_news)}, "
        f"centerEvents={len(extra_center_events)}, sermons={len(extra_sermons)}, "
        f"devotionals={len(extra_devotionals)}, urgent={urgent_notice['enabled']}"
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
