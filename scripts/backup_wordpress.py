#!/usr/bin/env python3
"""
Full public backup utility for https://rgcfl.com (WordPress REST API + Homepage + Media Library).
Downloads:
  1. Site metadata, navigation menu HTML, homepage HTML
  2. All published Pages, Posts, Categories, Tags, Media metadata (JSON)
  3. Human-readable Markdown copies of every Page and Post
  4. All Media files (images, PDFs, documents) preserving wp-content/uploads/... structure
"""

from __future__ import annotations

import concurrent.futures
import html
import json
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

BASE_SITE = "https://rgcfl.com"
API_BASE = f"{BASE_SITE}/wp-json"
ROOT_DIR = Path(__file__).resolve().parent.parent
BACKUP_DIR = ROOT_DIR / "backup"
RAW_DIR = BACKUP_DIR / "raw-json"
READABLE_PAGES_DIR = BACKUP_DIR / "readable" / "pages"
READABLE_POSTS_DIR = BACKUP_DIR / "readable" / "posts"
MEDIA_DIR = BACKUP_DIR / "media"

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) RGCFL-Backup/1.0"
}


def fetch_bytes(url: str, retries: int = 3, timeout: int = 25) -> tuple[bytes, dict]:
    last_err = None
    for attempt in range(retries):
        try:
            req = urllib.request.Request(url, headers=HEADERS)
            with urllib.request.urlopen(req, timeout=timeout) as resp:
                data = resp.read()
                hdrs = {k.lower(): v for k, v in resp.headers.items()}
                return data, hdrs
        except Exception as exc:
            last_err = exc
            time.sleep(1.0 * (attempt + 1))
    raise RuntimeError(f"Failed to fetch {url}: {last_err}")


def fetch_paginated(endpoint: str, per_page: int = 100) -> list[dict]:
    items = []
    page = 1
    total_pages = 1
    while page <= total_pages:
        sep = "&" if "?" in endpoint else "?"
        url = f"{API_BASE}/wp/v2/{endpoint}{sep}per_page={per_page}&page={page}"
        try:
            raw, hdrs = fetch_bytes(url)
        except Exception as exc:
            print(f"  [warn] stopping {endpoint} at page {page}: {exc}", flush=True)
            break
        batch = json.loads(raw.decode("utf-8"))
        if not batch:
            break
        items.extend(batch)
        if page == 1:
            total_pages = int(hdrs.get("x-wp-totalpages", "1"))
            total_items = hdrs.get("x-wp-total", str(len(batch)))
            print(f"  -> {endpoint}: total={total_items} ({total_pages} pages)", flush=True)
        else:
            print(f"  -> {endpoint}: fetched page {page}/{total_pages} ({len(items)} items)", flush=True)
        page += 1
    return items


def safe_filename(text: str, max_len: int = 60) -> str:
    cleaned = html.unescape(re.sub(r"<[^>]+>", "", text or "")).strip()
    cleaned = re.sub(r"[\\/:*?\"<>|\r\n\t]+", "_", cleaned)
    cleaned = re.sub(r"\s+", " ", cleaned).strip(" ._")
    if not cleaned:
        cleaned = "untitled"
    return cleaned[:max_len]


def html_to_readable_text(raw_html: str) -> str:
    if not raw_html:
        return ""
    txt = raw_html
    txt = re.sub(r"<br\s*/?>", "\n", txt, flags=re.I)
    txt = re.sub(r"</(p|div|h[1-6]|li|tr|blockquote|section|article)>", "\n\n", txt, flags=re.I)
    txt = re.sub(r"<li[^>]*>", "- ", txt, flags=re.I)
    # Preserve links and images in readable notes
    txt = re.sub(
        r'<img[^>]+src=["\']([^"\']+)["\'][^>]*>',
        r"[圖片: \1]",
        txt,
        flags=re.I,
    )
    txt = re.sub(
        r'<a[^>]+href=["\']([^"\']+)["\'][^>]*>(.*?)</a>',
        r"\2 (\1)",
        txt,
        flags=re.I | re.S,
    )
    txt = re.sub(r"<[^>]+>", "", txt)
    txt = html.unescape(txt)
    txt = re.sub(r"\n{3,}", "\n\n", txt)
    return txt.strip()


def normalize_upload_url(url: str) -> tuple[str, str] | None:
    """
    Convert Jetpack Photon URLs (https://i0.wp.com/rgcfl.com/wp-content/uploads/...) or
    direct URLs (https://rgcfl.com/wp-content/uploads/...) into (download_url, relative_path).
    """
    if not url:
        return None
    url = html.unescape(url).strip()
    parsed = urllib.parse.urlparse(url)
    path = urllib.parse.unquote(parsed.path)

    # Match /wp-content/uploads/...
    m = re.search(r"/wp-content/uploads/(.+)$", path)
    if not m:
        return None
    rel_path = m.group(1).lstrip("/")
    # Strip image size suffix only? Keep exact file requested + original media source_url
    clean_rel = os.path.normpath(rel_path)
    if clean_rel.startswith(".."):
        return None

    # Prefer direct rgcfl.com URL without Photon resize query params, fallback to given URL
    encoded_rel = "/".join(urllib.parse.quote(seg) for seg in clean_rel.split("/"))
    direct_url = f"{BASE_SITE}/wp-content/uploads/{encoded_rel}"
    return direct_url, clean_rel


def download_one_media(task: tuple[str, str, str]) -> tuple[bool, str, str]:
    primary_url, fallback_url, rel_path = task
    dest = MEDIA_DIR / rel_path
    if dest.exists() and dest.stat().st_size > 0:
        return True, rel_path, "cached"
    dest.parent.mkdir(parents=True, exist_ok=True)
    for candidate in [primary_url, fallback_url]:
        if not candidate:
            continue
        try:
            data, _ = fetch_bytes(candidate, retries=2, timeout=30)
            dest.write_bytes(data)
            return True, rel_path, "downloaded"
        except Exception as exc:
            err_msg = str(exc)
    return False, rel_path, err_msg


def main() -> int:
    for d in [RAW_DIR, READABLE_PAGES_DIR, READABLE_POSTS_DIR, MEDIA_DIR]:
        d.mkdir(parents=True, exist_ok=True)

    print("[1/5] Fetching site root & homepage HTML...", flush=True)
    site_raw, _ = fetch_bytes(API_BASE)
    site_info = json.loads(site_raw.decode("utf-8"))
    # Trim giant route schema while keeping full site metadata
    site_meta = {k: v for k, v in site_info.items() if k != "routes"}
    (RAW_DIR / "site.json").write_text(
        json.dumps(site_meta, ensure_ascii=False, indent=2), encoding="utf-8"
    )

    home_raw, _ = fetch_bytes(BASE_SITE + "/")
    home_html = home_raw.decode("utf-8", errors="replace")
    (RAW_DIR / "homepage.html").write_text(home_html, encoding="utf-8")

    print("[2/5] Fetching Categories, Tags, Pages, Posts, and Media metadata...", flush=True)
    categories = fetch_paginated("categories")
    tags = fetch_paginated("tags")
    pages = fetch_paginated("pages")
    posts = fetch_paginated("posts")
    media_items = fetch_paginated("media")

    (RAW_DIR / "categories.json").write_text(
        json.dumps(categories, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    (RAW_DIR / "tags.json").write_text(
        json.dumps(tags, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    (RAW_DIR / "pages.json").write_text(
        json.dumps(pages, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    (RAW_DIR / "posts.json").write_text(
        json.dumps(posts, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    (RAW_DIR / "media.json").write_text(
        json.dumps(media_items, ensure_ascii=False, indent=2), encoding="utf-8"
    )

    cat_map = {c["id"]: html.unescape(c.get("name", "")) for c in categories}

    print("[3/5] Generating human-readable backups for Pages & Posts...", flush=True)
    for p in pages:
        pid = p.get("id")
        title = html.unescape(p.get("title", {}).get("rendered", ""))
        date_str = (p.get("date") or "")[:10]
        link = p.get("link", "")
        raw_content = p.get("content", {}).get("rendered", "")
        readable = html_to_readable_text(raw_content)
        fname = f"{pid:04d}_{safe_filename(title)}.md"
        md = (
            f"# {title}\n\n"
            f"- 頁面 ID：{pid}\n"
            f"- 發佈日期：{date_str}\n"
            f"- 原網址：{link}\n\n"
            f"---\n\n"
            f"{readable}\n"
        )
        (READABLE_PAGES_DIR / fname).write_text(md, encoding="utf-8")

    for post in posts:
        pid = post.get("id")
        title = html.unescape(post.get("title", {}).get("rendered", ""))
        date_str = (post.get("date") or "")[:10]
        link = post.get("link", "")
        cats = [cat_map.get(cid, str(cid)) for cid in post.get("categories", [])]
        raw_content = post.get("content", {}).get("rendered", "")
        readable = html_to_readable_text(raw_content)
        fname = f"{date_str}_{pid:04d}_{safe_filename(title)}.md"
        md = (
            f"# {title}\n\n"
            f"- 文章 ID：{pid}\n"
            f"- 發佈日期：{date_str}\n"
            f"- 分類：{', '.join(cats) if cats else '未分類'}\n"
            f"- 原網址：{link}\n\n"
            f"---\n\n"
            f"{readable}\n"
        )
        (READABLE_POSTS_DIR / fname).write_text(md, encoding="utf-8")

    print("[4/5] Collecting and downloading all Media files (images, posters, PDFs)...", flush=True)
    download_tasks: dict[str, tuple[str, str, str]] = {}

    # 1. From media library endpoint
    for m in media_items:
        src = m.get("source_url") or m.get("guid", {}).get("rendered") or ""
        norm = normalize_upload_url(src)
        if norm:
            direct_url, rel_path = norm
            download_tasks[rel_path] = (direct_url, src, rel_path)

    # 2. Also scan homepage, pages, and posts for any embedded /wp-content/uploads/ URLs
    url_pattern = re.compile(r'https?://[^\s"\'<>)]+/wp-content/uploads/[^\s"\'<>)?]+')
    all_html_blobs = [home_html]
    all_html_blobs.extend(p.get("content", {}).get("rendered", "") for p in pages)
    all_html_blobs.extend(p.get("content", {}).get("rendered", "") for p in posts)
    for blob in all_html_blobs:
        for found in url_pattern.findall(blob or ""):
            norm = normalize_upload_url(found)
            if norm:
                direct_url, rel_path = norm
                if rel_path not in download_tasks:
                    download_tasks[rel_path] = (direct_url, found, rel_path)

    print(f"  -> Total unique upload files to download: {len(download_tasks)}", flush=True)
    ok_count = 0
    fail_list = []
    tasks_list = list(download_tasks.values())

    with concurrent.futures.ThreadPoolExecutor(max_workers=10) as pool:
        futures = [pool.submit(download_one_media, t) for t in tasks_list]
        for idx, fut in enumerate(concurrent.futures.as_completed(futures), 1):
            ok, rel_path, status = fut.result()
            if ok:
                ok_count += 1
            else:
                fail_list.append((rel_path, status))
            if idx % 100 == 0 or idx == len(tasks_list):
                print(
                    f"  -> Progress: {idx}/{len(tasks_list)} (ok={ok_count}, failed={len(fail_list)})",
                    flush=True,
                )

    print("[5/5] Writing BACKUP_SUMMARY.md...", flush=True)
    cat_lines = "\n".join(
        f"- **{html.unescape(c.get('name', ''))}** (`slug: {c.get('slug')}`, 共 {c.get('count', 0)} 篇)"
        for c in categories
    )
    top_pages = "\n".join(
        f"- `{p.get('id')}`: {html.unescape(p.get('title', {}).get('rendered', ''))} ({p.get('link', '')})"
        for p in pages[:30]
    )
    summary_md = f"""# 基督教銘恩堂粉嶺堂 (rgcfl.com) 完整網站備份報告

- **備份日期**：{time.strftime('%Y-%m-%d %H:%M:%S')}
- **原網站名稱**：{site_meta.get('name', '基督教銘恩堂粉嶺堂')}
- **備份資料夾位置**：`{BACKUP_DIR}`

## 📊 備份統計

| 項目 | 數量 | 存放位置 |
| :--- | :--- | :--- |
| **網站頁面 (Pages)** | {len(pages)} 頁 | `raw-json/pages.json` 及 `readable/pages/` |
| **教會文章 (Posts)** | {len(posts)} 篇 | `raw-json/posts.json` 及 `readable/posts/` |
| **文章分類 (Categories)** | {len(categories)} 個 | `raw-json/categories.json` |
| **媒體庫項目 (Media JSON)** | {len(media_items)} 項 | `raw-json/media.json` |
| **實際下載圖片／PDF 檔案** | {ok_count} / {len(tasks_list)} 個成功 | `media/` (保留原年/月資料夾結構) |

## 📂 文章分類一覽
{cat_lines}

## 📄 部分主要頁面一覽（前 30 頁）
{top_pages}
"""
    if fail_list:
        fail_lines = "\n".join(f"- `{p}`: {err}" for p, err in fail_list[:30])
        summary_md += f"\n## ⚠️ 未能下載的舊連結（共 {len(fail_list)} 個，多為已移除縮圖）\n{fail_lines}\n"

    (BACKUP_DIR / "BACKUP_SUMMARY.md").write_text(summary_md, encoding="utf-8")
    print("DONE! Backup completed successfully.", flush=True)
    return 0


if __name__ == "__main__":
    sys.exit(main())
