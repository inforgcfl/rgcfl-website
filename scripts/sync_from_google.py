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


def fetch_sheet_tab_csv(sheet_id: str, tab_name: str) -> list[dict[str, str]]:
    encoded_tab = urllib.parse.quote(tab_name)
    url = f"https://docs.google.com/spreadsheets/d/{sheet_id}/gviz/tq?tqx=out:csv&sheet={encoded_tab}"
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

    ext = default_ext
    if "pdf" in ctype or ".pdf" in cdisp.lower():
        ext = ".pdf"
    elif "png" in ctype or ".png" in cdisp.lower():
        ext = ".png"
    elif "jpeg" in ctype or "jpg" in ctype or ".jpg" in cdisp.lower():
        ext = ".jpg"
    elif "webp" in ctype:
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
    extra_sermons = []
    urgent_notice = {"enabled": False, "badge": "特別通告", "text": ""}

    # 1. 每週程序表
    try:
        for idx, row in enumerate(fetch_sheet_tab_csv(sheet_id, "每週程序表")):
            title = row.get("標題") or row.get("程序表名稱") or ""
            date_str = row.get("發佈日期") or row.get("日期") or ""
            drive_link = row.get("Google Drive PDF 連結") or row.get("PDF連結") or ""
            if not title or "（範例" in title or "（範例" in date_str:
                continue
            local_pdf = download_drive_asset(drive_link, default_ext=".pdf")
            extra_bulletins.append(
                {
                    "id": f"gs-bul-{idx + 1}-{date_str}",
                    "title": title,
                    "date": date_str,
                    "year": date_str[:4] if len(date_str) >= 4 else str(datetime.date.today().year),
                    "pdf": local_pdf,
                    "images": [],
                }
            )
    except Exception as exc:
        print(f"[warn] Tab 每週程序表 skipped: {exc}")

    # 2. 最新消息
    try:
        for idx, row in enumerate(fetch_sheet_tab_csv(sheet_id, "最新消息")):
            title = row.get("活動標題") or row.get("標題") or ""
            date_str = row.get("日期") or ""
            summary = row.get("活動簡介") or row.get("內容") or ""
            poster_link = row.get("Google Drive 海報圖片連結") or row.get("海報連結") or ""
            form_url = row.get("報名表格連結") or ""
            if not title or "（範例" in title or "（範例" in date_str:
                continue
            local_cover = download_drive_asset(poster_link, default_ext=".jpg") if poster_link else ""
            paragraphs = "".join(f"<p>{html.escape(line)}</p>" for line in summary.splitlines() if line.strip())
            img_html = f'<p><img src="{html.escape(local_cover)}" alt="{html.escape(title)}" /></p>' if local_cover else ""
            extra_news.append(
                {
                    "id": f"gs-news-{idx + 1}",
                    "title": title,
                    "date": date_str,
                    "cover": local_cover,
                    "summary": summary[:160],
                    "html": img_html + paragraphs,
                    "formUrl": form_url,
                }
            )
    except Exception as exc:
        print(f"[warn] Tab 最新消息 skipped: {exc}")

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

    # 4. 特別通告（例如打風／黑雨／特別聚會安排）
    try:
        for row in fetch_sheet_tab_csv(sheet_id, "特別通告"):
            status = (row.get("是否顯示") or "").strip()
            badge = (row.get("標籤") or "特別通告").strip()
            msg = (row.get("通告內容") or "").strip()
            if status in ("開啟", "是", "YES", "yes", "TRUE", "true", "1") and msg:
                urgent_notice = {"enabled": True, "badge": badge, "text": msg}
                break
    except Exception as exc:
        print(f"[warn] Tab 特別通告 skipped: {exc}")

    out = {
        "lastSyncedAt": datetime.datetime.now(datetime.timezone.utc).astimezone().isoformat(timespec="seconds"),
        "urgentNotice": urgent_notice,
        "extraBulletins": extra_bulletins,
        "extraNews": extra_news,
        "extraSermons": extra_sermons,
    }
    LIVE_JSON_PATH.write_text(json.dumps(out, ensure_ascii=False, indent=2), encoding="utf-8")
    print(
        f"Sync complete: bulletins={len(extra_bulletins)}, news={len(extra_news)}, "
        f"sermons={len(extra_sermons)}, urgent={urgent_notice['enabled']}"
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
