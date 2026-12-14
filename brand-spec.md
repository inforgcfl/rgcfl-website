# Brand & Architectural Design Specification — 基督教銘恩堂粉嶺堂 (rgcfl.com)

## 1. Design Read & Calibration
- **Artifact**: Full static church website + searchable 646-item pastoral archive + Google Sheet / Google Drive zero-code staff update system
- **Primary Audience**: 粉嶺堂弟兄姊妹（涵蓋長者、家庭、職青、青少年）及粉嶺社區新朋友
- **Visual Language**: **Sanctuary Light & Natural Oak（禮堂純白 · 淺橡木 · 暖吊燈光）** — grounded directly in the physical architecture of 粉嶺祥華商場 L304 禮堂（高挑斜頂純白牆身、左側淺橡木儲物櫃牆、圓筒白吊燈與暖白燈槽背光十字架）
- **Mode**: Redesign · Overhaul (retiring legacy WordPress.com + Elementor + unused membership chrome; preserving 100% of real pastoral content, courses, bulletins, hymns, and church logo)
- **Five Dials**:
  - `visual-variance`: 6 (calm architectural rhythm alternating pure white sanctuary surfaces and warm oak/linen sections)
  - `motion-intensity`: 2 (quiet, dignified micro-transitions; honors `prefers-reduced-motion`; zero flashy SaaS animations)
  - `information-density`: 5 (generous breathing room and ≥ 18px base text for seniors, with structured tables/filters for 646 archived items)
  - `asset-dependence`: 9 (real church logo, real sanctuary photograph, real 2026 annual theme painting, real posters and 200+ weekly PDF bulletins)
  - `brand-fidelity`: 9 (authentic emblem colors paired with real physical sanctuary materials)

## 2. Authentic Brand Assets (`site/assets/`)
- **Primary Logo**: `site/assets/logo.png` (sourced from `backup/media/2023/02/RGCFL-logo-png.png` — Navy cross `#1E327E` + Crimson heart & grace drop `#D82920` + White home roof silhouette)
- **Sanctuary Hero Photograph**: `site/assets/sanctuary.jpg` (user-provided photograph of Fanling Church sanctuary showing vaulted white ceiling, cylindrical pendant lights, backlit wooden cross, and light oak cabinetry)
- **2026 Annual Theme Artwork**: `site/assets/theme-2026.png` (sourced from `backup/media/2025/12/年題-2026-4to3.png` — 「尋根溯源、同瞻主榮」)
- **Sister Ministry Logos**: `site/uploads/2022/12/...` (銘恩園、銘恩中心、銘恩創奇坊、粉嶺堂原創詩歌)

## 3. Color System (Derived from Sanctuary Materials + Official Logo)
- `--bg-sanctuary`: `#FAF8F4` — Warm white sanctuary wall under 3000K pendant lighting (Primary page canvas)
- `--bg-surface`: `#FFFFFF` — Pure cylindrical pendant white (Elevated cards, bulletin reader, navigation bar)
- `--bg-linen`: `#F2ECE1` — Warm linen curtain & porcelain floor tile tone (Alternating section background)
- `--oak-soft`: `#E7D7BE` — Light natural oak veneer border & warm highlight chip
- `--oak-mid`: `#B88E58` — Sanctuary wooden cross & oak cabinetry accent
- `--oak-deep`: `#7A5629` — Deep warm wood text accent (WCAG AA compliant on `#FAF8F4` and `#FFFFFF`)
- `--glow-cove`: `radial-gradient(circle at 50% 0%, rgba(251, 232, 196, 0.65) 0%, rgba(250, 248, 244, 0) 72%)` — Soft 3000K cove & pendant light wash
- `--brand-navy`: `#1E327E` — Official RGCFL cross navy (Primary CTA buttons, active navigation indicator, high-contrast structural anchor)
- `--brand-crimson`: `#C4281F` — Official RGCFL heart crimson (Live broadcast badge & adverse weather urgent notice)
- `--ink-primary`: `#221E1A` — Warm espresso-charcoal body ink (Contrast > 13:1 on `#FAF8F4`)
- `--ink-secondary`: `#5A5147` — Warm stone-umber meta text (Contrast > 6.5:1 on `#FAF8F4`)
- `--border-hairline`: `#E5DDD0` — Subtle architectural divider

## 4. Typography & Senior Accessibility
- **Heading Font**: `'Noto Serif TC', 'Songti TC', 'PMingLiU', serif` — Pastoral, calm editorial presence for page titles, sermon titles, and devotional headings
- **Body & UI Font**: `'Noto Sans TC', 'PingFang HK', 'Microsoft JhengHei', sans-serif` — Clean, open counters for effortless reading
- **Senior Font-Size Switcher** (persisted in `localStorage`):
  - `標準`: `18px` base (`1.125rem`), line-height `1.8`
  - `大字`: `20.5px` base (`1.28rem`), line-height `1.85`
  - `特大`: `23.5px` base (`1.47rem`), line-height `1.9`
- **Numeric Alignment**: `font-variant-numeric: tabular-nums` on all worship schedules, dates, FPS ID, and bank account numbers.
