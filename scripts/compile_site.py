#!/usr/bin/env python3
from __future__ import annotations

import hashlib
import html
import json
import os
import re
import shutil
import subprocess
import unicodedata
import urllib.parse
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RAW_DIR = ROOT / "backup" / "raw-json"
BACKUP_MEDIA = ROOT / "backup" / "media"
SITE_DIR = ROOT / "site"
ASSETS_DIR = SITE_DIR / "assets"
UPLOADS_DIR = SITE_DIR / "uploads"
DATA_DIR = SITE_DIR / "data"

MEDIA_MAP_JSON = json.loads((RAW_DIR / "media.json").read_text(encoding="utf-8"))
MEDIA_BY_ID = {m["id"]: m for m in MEDIA_MAP_JSON}

COPIED_FILES: set[str] = set()
SKIPPED_LARGE: list[str] = []


def copy_upload_rel(rel_path: str) -> str | None:
    """Copy a file from backup/media/<rel_path> into site/uploads/YYYY/MM/<ascii_name> for 100% GitHub Pages tarball compatibility."""
    rel_path = os.path.normpath(urllib.parse.unquote(rel_path)).lstrip("/")
    if rel_path.startswith(".."):
        return None
    ext = Path(rel_path).suffix.lower()
    if ext in (".ttf", ".otf", ".mp4", ".mov"):
        SKIPPED_LARGE.append(rel_path)
        return None
    src = BACKUP_MEDIA / rel_path
    if not src.exists() or not src.is_file():
        return None
    if src.stat().st_size > 45 * 1024 * 1024:
        SKIPPED_LARGE.append(rel_path)
        return None

    parts = Path(rel_path).parts
    subdir = "/".join(parts[:-1]) if len(parts) > 1 else "misc"
    subdir_ascii = re.sub(r"[^A-Za-z0-9/_-]", "", subdir).strip("/") or "misc"
    stem_ascii = re.sub(r"[^A-Za-z0-9_-]", "", Path(rel_path).stem)[:24].strip("_-")
    digest = hashlib.sha1(rel_path.encode("utf-8")).hexdigest()[:10]
    safe_name = f"{stem_ascii + '-' if stem_ascii else 'asset-'}{digest}{ext}"
    ascii_rel = f"{subdir_ascii}/{safe_name}"

    dest = UPLOADS_DIR / ascii_rel
    if ascii_rel not in COPIED_FILES:
        dest.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(src, dest)
        # Optimize huge images (> 1.2 MB) down to max 1600px width/height while preserving format
        if ext in (".png", ".jpg", ".jpeg") and dest.stat().st_size > 1_200_000:
            subprocess.run(
                ["sips", "-Z", "1600", str(dest)],
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
                check=False,
            )
        COPIED_FILES.add(ascii_rel)

    return f"./uploads/{ascii_rel}"


def rewrite_html_media_and_clean(raw_html: str) -> str:
    if not raw_html:
        return ""
    txt = raw_html

    # Remove srcset/sizes attributes that point to i0.wp.com Photon resized variants
    txt = re.sub(r'\s+srcset=["\'][^"\']*["\']', "", txt, flags=re.I)
    txt = re.sub(r'\s+sizes=["\'][^"\']*["\']', "", txt, flags=re.I)
    txt = re.sub(r'\s+data-[a-z0-9_-]+=["\'][^"\']*["\']', "", txt, flags=re.I)

    # Rewrite upload URLs (both i0.wp.com/rgcfl.com/wp-content/uploads/... and rgcfl.com/wp-content/uploads/...)
    upload_re = re.compile(
        r'https?://(?:i[0-9]\.wp\.com/)?(?:www\.)?rgcfl\.com/wp-content/uploads/([^\s"\'<>?]+)(?:\?[^\s"\'<>]*)?',
        flags=re.I,
    )

    def repl_upload(m: re.Match) -> str:
        rel = m.group(1)
        local_url = copy_upload_rel(rel)
        if local_url:
            return local_url
        return m.group(0)

    txt = upload_re.sub(repl_upload, txt)

    # Clean empty spacer paragraphs
    txt = re.sub(r'<p class="wp-block-paragraph">\s*</p>', "", txt)
    txt = re.sub(r'<div[^>]*class="[^"]*wp-block-spacer[^"]*"[^>]*></div>', "", txt)
    return txt.strip()


def strip_tags(raw_html: str) -> str:
    txt = re.sub(r"<br\s*/?>", "\n", raw_html or "", flags=re.I)
    txt = re.sub(r"</(p|div|li|tr|h[1-6])>", "\n", txt, flags=re.I)
    txt = re.sub(r"<[^>]+>", "", txt)
    txt = unicodedata.normalize("NFKC", html.unescape(txt))
    txt = re.sub(r"[ \t]+", " ", txt)
    txt = re.sub(r"\n{3,}", "\n\n", txt)
    return txt.strip()


def extract_youtube_ids(raw_html: str) -> list[str]:
    ids = []
    patterns = [
        r"youtube\.com/embed/([A-Za-z0-9_-]{11})",
        r"youtube\.com/watch\?v=([A-Za-z0-9_-]{11})",
        r"youtu\.be/([A-Za-z0-9_-]{11})",
    ]
    for pat in patterns:
        for vid in re.findall(pat, raw_html or ""):
            if vid not in ids:
                ids.append(vid)
    return ids


def parse_sermon_table(raw_html: str) -> list[dict]:
    rows = re.findall(r"<tr[^>]*>(.*?)</tr>", raw_html or "", flags=re.S | re.I)
    results = []
    for r in rows:
        cells = re.findall(r"<td[^>]*>(.*?)</td>", r, flags=re.S | re.I)
        if len(cells) < 5:
            continue
        yt_match = re.search(
            r'href=["\'](https?://(?:www\.)?(?:youtu\.be|youtube\.com)[^"\']+)["\']',
            r,
            flags=re.I,
        )
        yt_url = html.unescape(yt_match.group(1)) if yt_match else ""
        cleaned = [strip_tags(c).replace("\n", " ").strip() for c in cells[:5]]
        date_val, service, speaker, title, scripture = cleaned
        if not date_val or date_val == "日期":
            continue
        # Normalize typos like 2026_04-05 or 2025/4/7 -> YYYY-MM-DD
        norm_d = re.sub(r"[/_.]", "-", date_val.strip())
        dm = re.match(r"^(\d{4})-(\d{1,2})-(\d{1,2})", norm_d)
        if dm:
            date_val = f"{int(dm.group(1)):04d}-{int(dm.group(2)):02d}-{int(dm.group(3)):02d}"
        results.append(
            {
                "date": date_val,
                "service": service,
                "speaker": speaker,
                "title": title,
                "scripture": scripture,
                "youtubeUrl": yt_url,
            }
        )
    return results


def featured_media_local(item: dict) -> str:
    fmid = item.get("featured_media")
    if fmid and fmid in MEDIA_BY_ID:
        src = MEDIA_BY_ID[fmid].get("source_url", "")
        m = re.search(r"/wp-content/uploads/(.+)$", urllib.parse.unquote(src))
        if m:
            loc = copy_upload_rel(m.group(1))
            if loc:
                return loc
    # Fallback: first local image in content
    c = item.get("content", {}).get("rendered", "")
    m = re.search(
        r'rgcfl\.com/wp-content/uploads/([^\s"\'<>?]+\.(?:jpg|jpeg|png|webp))',
        c,
        flags=re.I,
    )
    if m:
        loc = copy_upload_rel(m.group(1))
        if loc:
            return loc
    return ""


def main() -> None:
    for d in [ASSETS_DIR, UPLOADS_DIR, DATA_DIR]:
        d.mkdir(parents=True, exist_ok=True)

    # 1. Copy & optimize primary brand assets
    shutil.copy2(BACKUP_MEDIA / "2023/02/RGCFL-logo-png.png", ASSETS_DIR / "logo.png")
    clean_sanc = ROOT / "backup" / "sanctuary-clean.jpg"
    shutil.copy2(clean_sanc if clean_sanc.exists() else (ROOT / "backup" / "sanctuary-photo.jpg"), ASSETS_DIR / "sanctuary.jpg")
    subprocess.run(
        ["sips", "-Z", "1600", str(ASSETS_DIR / "sanctuary.jpg")],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
        check=False,
    )
    # Convert huge 6001x4500 2026 theme PNG to crisp 1600px JPEG
    subprocess.run(
        [
            "sips",
            "-s",
            "format",
            "jpeg",
            "-s",
            "formatOptions",
            "86",
            "-Z",
            "1600",
            str(BACKUP_MEDIA / "2025/12/年題-2026-4to3.png"),
            "--out",
            str(ASSETS_DIR / "theme-2026.jpg"),
        ],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
        check=False,
    )

    pages = json.loads((RAW_DIR / "pages.json").read_text(encoding="utf-8"))
    posts = json.loads((RAW_DIR / "posts.json").read_text(encoding="utf-8"))
    tags = json.loads((RAW_DIR / "tags.json").read_text(encoding="utf-8"))
    pages_by_id = {p["id"]: p for p in pages}
    tag_map = {t["id"]: html.unescape(t["name"]) for t in tags}

    # 2. Merge Sermons from [118] 本堂聚會 and [1977] 過往講道影片
    sermons_118 = parse_sermon_table(pages_by_id[118]["content"]["rendered"])
    sermons_1977 = parse_sermon_table(pages_by_id[1977]["content"]["rendered"])
    sermon_index: dict[tuple[str, str, str], dict] = {}
    for s in sermons_118 + sermons_1977:
        key = (s["date"], s["service"], s["title"])
        if key not in sermon_index:
            sermon_index[key] = s
        elif s["youtubeUrl"] and not sermon_index[key]["youtubeUrl"]:
            sermon_index[key]["youtubeUrl"] = s["youtubeUrl"]
    sermons = sorted(sermon_index.values(), key=lambda x: x["date"], reverse=True)

    # 3. Curated & up-to-date Fellowships list (ordered cleanly by life stage)
    fellowships = [
        {"name": "基督少年軍 393 分隊", "audience": "中學生"},
        {"name": "耶果團", "audience": "初中"},
        {"name": "耶青團", "audience": "高中至大專"},
        {"name": "唯團", "audience": "初職"},
        {"name": "Doulos 忠僕團", "audience": "初職至初婚"},
        {"name": "以勒團契", "audience": "職青及已婚"},
        {"name": "YC 小組", "audience": "已婚人士"},
        {"name": "家愛團契", "audience": "已婚人士"},
        {"name": "香柏樹團契", "audience": "已婚人士"},
        {"name": "多加團契", "audience": "在職女士"},
        {"name": "姊妹組", "audience": "在職女士"},
        {"name": "樂靈團契", "audience": "婦女"},
        {"name": "兄 ZONE 團契", "audience": "男士"},
        {"name": "老友記天地", "audience": "長者"},
        {"name": "精靈團契", "audience": "盛愛之家舍友"},
    ]

    # 4. Parse Original Hymns ([435] + 7 hymn pages)
    hymn_ids = [1010, 680, 677, 673, 668, 664, 640]
    hymns = []
    for hid in hymn_ids:
        if hid not in pages_by_id:
            continue
        hp = pages_by_id[hid]
        raw_c = hp["content"]["rendered"]
        clean_c = rewrite_html_media_and_clean(raw_c)
        yts = extract_youtube_ids(raw_c)
        local_pdfs = re.findall(r'(\./uploads/[^\s"\'<>]+\.pdf)', clean_c, flags=re.I)
        local_imgs = re.findall(r'(\./uploads/[^\s"\'<>]+\.(?:png|jpg|jpeg))', clean_c, flags=re.I)
        lyrics_text = strip_tags(raw_c)
        hymns.append(
            {
                "id": hid,
                "title": html.unescape(hp["title"]["rendered"]),
                "youtubeId": yts[0] if yts else "",
                "pdfs": list(dict.fromkeys(local_pdfs)),
                "images": list(dict.fromkeys(local_imgs)),
                "lyrics": lyrics_text,
            }
        )

    # 5. Bulletins (Category 70895860 — 201 weekly bulletins)
    bulletins = []
    for post in posts:
        if 70895860 not in post.get("categories", []):
            continue
        raw_c = post["content"]["rendered"]
        clean_c = rewrite_html_media_and_clean(raw_c)
        pdfs = list(dict.fromkeys(re.findall(r'(\./uploads/[^\s"\'<>]+\.pdf)', clean_c, flags=re.I)))
        imgs = list(dict.fromkeys(re.findall(r'(\./uploads/[^\s"\'<>]+\.(?:png|jpg|jpeg))', clean_c, flags=re.I)))
        date_str = post["date"][:10]
        bulletins.append(
            {
                "id": post["id"],
                "title": html.unescape(post["title"]["rendered"]),
                "date": date_str,
                "year": date_str[:4],
                "pdf": pdfs[0] if pdfs else "",
                "images": imgs,
            }
        )

    # 6. News & Events (Category 233662)
    news_items = []
    for post in posts:
        if 233662 not in post.get("categories", []):
            continue
        raw_c = post["content"]["rendered"]
        clean_c = rewrite_html_media_and_clean(raw_c)
        cover = featured_media_local(post)
        ext_forms = re.findall(
            r'href=["\'](https?://(?:forms\.gle|docs\.google\.com/forms)[^"\']+)["\']',
            raw_c,
            flags=re.I,
        )
        news_items.append(
            {
                "id": post["id"],
                "title": html.unescape(post["title"]["rendered"]),
                "date": post["date"][:10],
                "cover": cover,
                "summary": strip_tags(raw_c)[:160],
                "html": clean_c,
                "formUrl": ext_forms[0] if ext_forms else "",
            }
        )

    # 7. Devotionals & Courses (Category 756468389 — all 438 posts + standalone course lessons)
    COURSE_SERIES = {
        "聖經總論",
        "著作",
        "前先知書導論",
        "生命之約：妥拉 摩西五經導論",
        "瑪拉基書",
        "哈該書及瑪拉基書",
        "雅各書",
        "使徒信經 ─ 基督徒的基礎信仰",
        "創造怎麼樣？",
        "基督怎麼樣？",
        "教會怎麼樣？",
        "救贖怎麼樣？",
        "啟示怎麼樣",
        "未世怎麼樣？",
        "未世麼怎樣?",
        "加爾文論聖禮",
        "潘霍華的獄中書簡",
        "祈禱多面睇",
        "基礎查經法",
        "七分鐘查經",
        "使徒。行。行傳",
    }

    devotionals = []
    series_counts: dict[str, dict] = {}

    SKIP_DUPLICATE_POST_IDS = {5877, 5860, 5648, 504}
    for post in posts:
        if 756468389 not in post.get("categories", []) or post["id"] in SKIP_DUPLICATE_POST_IDS:
            continue
        raw_c = post["content"]["rendered"]
        clean_c = rewrite_html_media_and_clean(raw_c)
        post_tags = [tag_map[tid] for tid in post.get("tags", []) if tid in tag_map]
        # Normalize typo tag
        norm_tags = []
        for tg in post_tags:
            if tg in ("未世麼怎樣?", "未世怎麼樣？", "末世怎麼樣？"):
                tg = "末世怎麼樣？"
            elif tg == "啟示怎麼樣":
                tg = "啟示怎麼樣？"
            if tg not in norm_tags:
                norm_tags.append(tg)
        if not norm_tags:
            norm_tags = ["釋經靈修"]

        yts = extract_youtube_ids(raw_c)
        plain = strip_tags(raw_c)
        kind = "course" if any((t in COURSE_SERIES or "怎麼樣" in t) for t in norm_tags) else "devotional"

        for tg in norm_tags:
            if tg not in series_counts:
                series_counts[tg] = {"name": tg, "count": 0, "kind": kind}
            series_counts[tg]["count"] += 1

        devotionals.append(
            {
                "id": post["id"],
                "title": html.unescape(post["title"]["rendered"]),
                "date": post["date"][:10],
                "tags": norm_tags,
                "kind": kind,
                "hasVideo": len(yts) > 0,
                "youtubeIds": yts,
                "excerpt": plain[:140] + ("…" if len(plain) > 140 else ""),
                "html": clean_c,
            }
        )

    # Also copy library guide & sister ministry logos
    lib_img = copy_upload_rel("2024/05/投影片12.jpg") or ""
    ministry_links = [
        {
            "name": "銘恩園服務中心",
            "desc": "社區關懷與資源網絡",
            "url": "https://www.facebook.com/rgcsc.info/",
            "logo": copy_upload_rel("2022/12/e98a98e681a9e59c92logo-edited.jpg") or "",
        },
        {
            "name": "銘恩中心",
            "desc": "輔導及家庭支援事工",
            "url": "https://www.rgcentre-hk.ga/",
            "logo": copy_upload_rel("2022/12/e98a98e681a9e4b8ade5bf83logo.png") or "",
        },
        {
            "name": "銘恩創奇坊",
            "desc": "兒童及青少年培育發展",
            "url": "https://www.facebook.com/RGACCentre/",
            "logo": copy_upload_rel("2022/12/e98a98e681a9e589b5e5a587e59d8alogo.png") or "",
        },
        {
            "name": "粉嶺堂原創詩歌專頁",
            "desc": "本堂弟兄姊妹詩歌創作分享",
            "url": "https://www.facebook.com/RGCFLoriginal",
            "logo": copy_upload_rel("2022/12/e7b289e5b6bae5a082e58e9fe589b5e8a9a9e6ad8clogo.jpg") or "",
        },
        {
            "name": "香港聖經公會（和合本修訂版）",
            "desc": "網上聖經閱讀資源",
            "url": "http://rcuv.hkbs.org.hk/",
            "logo": "",
        },
    ]

    core_data = {
        "church": {
            "name": "基督教銘恩堂粉嶺堂",
            "englishName": "Remembrance of Grace Church Fanling Church",
            "annualThemeYear": "2027",
            "annualTheme": "信仰突破、義人發旺",
            "annualTheme2026": "尋根溯源、同瞻主榮",
            "bgmUrl": "./assets/audio/grace-offering.mp3",
            "bgmTitle": "〈獻呈銘恩祭〉(2019 Studio Ver.)",
            "mingEnCenterUrl": "https://www.facebook.com/rgcsc.info/",
            "pastor": "鄭才之牧師",
            "foundedYear": "2002",
            "address": "新界粉嶺新運路 38 號祥華商場 3 樓 L304 室",
            "phone": "9659 6227",
            "whatsappUrl": "https://wa.me/85296596227",
            "email": "rgcflc@gmail.com",
            "youtubeChannelUrl": "https://www.youtube.com/channel/UCgDiAM-OxEeT17BmwsvDzZw",
            "googleMapsUrl": "https://www.google.com/maps/search/?api=1&query=%E7%B2%89%E5%B6%BA%E7%A5%A5%E8%8F%AF%E5%95%86%E5%A0%B4+L304",
            "vision": "在神所託付的社區內，建立一個有耶穌基督生命的門徒群體，透過聖經教導、愛心服侍和門徒訓練，改變生命，為基督耶穌不斷衍生更多屬祂的門徒，靠著聖靈彰顯神國的福音。",
            "welcome": strip_tags(pages_by_id[132]["content"]["rendered"]),
        },
        "worships": [
            {
                "name": "主日早堂崇拜",
                "day": "逢主日（星期日）",
                "time": "上午 9:00 – 10:15",
                "audience": "各界人士",
                "note": "實體崇拜（第四週設感恩見證）",
                "isLive": False,
            },
            {
                "name": "主日午堂崇拜",
                "day": "逢主日（星期日）",
                "time": "上午 10:30 – 11:45",
                "audience": "各界人士",
                "note": "實體崇拜 · 附設網上直播及兒童主日學",
                "isLive": True,
            },
            {
                "name": "青年崇拜",
                "day": "逢主日（星期日）",
                "time": "中午 12:30 – 1:30",
                "audience": "青少年、大專及初職",
                "note": "鄭才之牧師及傳道同工牧養",
                "isLive": False,
            },
            {
                "name": "週六晚堂崇拜",
                "day": "逢星期六",
                "time": "晚上 7:30 – 8:45",
                "audience": "各界人士",
                "note": "適合週日未能出席之肢體及新朋友",
                "isLive": False,
            },
            {
                "name": "週五崇拜",
                "day": "逢星期五",
                "time": "上午 10:00 – 11:00",
                "audience": "長者及成人",
                "note": "親切溫馨敬拜與信息分享",
                "isLive": False,
            },
        ],
        "fellowships": fellowships,
        "weatherRules": [
            "如香港天文台發出八號或以上熱帶氣旋警告信號，所有實體聚會取消。",
            "如八號烈風或暴風信號、或黑色暴雨警告在聚會開始前兩小時內發出或仍然生效，該堂聚會取消（主日崇拜請留意最新網上直播安排）。",
            "如天文台預告將於兩小時內發出八號烈風或暴風信號，進行中的聚會將提早結束，請弟兄姊妹有秩序地返回安全地方。",
            "當黑色暴雨警告在聚會進行期間生效，已在室內的肢體請留在禮堂安全地方，直至天氣及交通情況許可方才離開。",
            "在任何天氣情況下，弟兄姊妹出行均應以自身及家人的安全為首要考慮。",
        ],
        "sisterChurches": [
            {"name": "大埔堂", "url": "https://www.rgchurch.hk/"},
            {"name": "九龍灣堂（子堂）", "url": "https://rgckb.rgchurch.hk/rgckb/"},
            {"name": "上水堂", "url": "http://ss.rgchurch.hk/"},
            {"name": "葵涌堂", "url": "https://www.facebook.com/profile.php?id=100066559525720"},
            {"name": "基督教使命教會", "url": "https://www.facebook.com/ChristianMissionChurchTaipo2014"},
        ],
        "giving": {
            "fpsId": "55853794",
            "fpsNote": "轉數快（FPS）電話號碼識別碼。不同銀行或會收取約 1% 手續費。",
            "bankName": "東亞銀行（Bank of East Asia）儲蓄戶口",
            "bankAccountName": "Remembrance of Grace Church Fanling Church Ltd",
            "bankAccountNumber": "015-150-68029761",
            "chequeTitle": "基督教銘恩堂粉嶺堂有限公司",
            "chequeNote": "支票抬頭請寫「基督教銘恩堂粉嶺堂有限公司」，並郵寄或交回粉嶺祥華商場 3 樓 L304 室教會辦公室。",
            "whatsappPhone": "5585 3794",
            "whatsappUrl": "https://wa.me/85255853794",
            "email": "gracechacc2021@gmail.com",
            "recordReminder": "奉獻時請於「受款人提示訊息」填寫您的中文姓名，或將銀行入數記錄透過 WhatsApp（5585 3794）或電郵（gracechacc2021@gmail.com）通知教會，以便發回收據。",
        },
        "resources": {
            "attendanceCardFormUrl": "https://forms.gle/1t7HNBUhmavEchzU9",
            "libraryGuideImage": lib_img,
            "ministryLinks": ministry_links,
        },
        "hymns": hymns,
        "news": news_items,
        "sermons": sermons,
    }

    (DATA_DIR / "core.json").write_text(
        json.dumps(core_data, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    (DATA_DIR / "bulletins.json").write_text(
        json.dumps(bulletins, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    (DATA_DIR / "devotionals.json").write_text(
        json.dumps(
            {
                "series": sorted(
                    series_counts.values(),
                    key=lambda s: (0 if s["kind"] == "course" else 1, -s["count"]),
                ),
                "items": devotionals,
            },
            ensure_ascii=False,
            indent=2,
        ),
        encoding="utf-8",
    )

    # Create default live_updates.json (the file Google Sheet & Drive sync updates)
    live_updates = {
        "lastSyncedAt": "2026-12-14T22:05:00+08:00",
        "urgentNotice": {
            "enabled": False,
            "type": "weather",
            "text": "",
        },
        "extraNews": [],
        "extraBulletins": [],
        "extraSermons": [],
    }
    if not (DATA_DIR / "live_updates.json").exists():
        (DATA_DIR / "live_updates.json").write_text(
            json.dumps(live_updates, ensure_ascii=False, indent=2), encoding="utf-8"
        )

    print(f"Compiled sermons: {len(sermons)}")
    print(f"Compiled bulletins: {len(bulletins)}")
    print(f"Compiled devotionals/courses: {len(devotionals)} across {len(series_counts)} series")
    print(f"Compiled news: {len(news_items)}")
    print(f"Compiled hymns: {len(hymns)}")
    print(f"Copied & optimized referenced upload files: {len(COPIED_FILES)}")
    if SKIPPED_LARGE:
        print(f"Skipped oversized/font files ({len(set(SKIPPED_LARGE))}): {sorted(set(SKIPPED_LARGE))}")


if __name__ == "__main__":
    main()
