/* ==========================================================================
   基督教銘恩堂粉嶺堂 (rgcfl.com) — Static Site Application & Archive Router
   Supports:
     - All 428 worship sermons + YouTube links
     - All 201 weekly PDF bulletins with year filter & inline reader
     - All 438 devotionals & 30 theology/Bible course series with instant search
     - All 7 original hymns with YouTube player, lyrics & sheet music
     - Live overlay from site/data/live_updates.json (Google Sheet + Drive sync)
   ========================================================================== */

(function () {
  "use strict";

  var state = {
    core: null,
    bulletins: [],
    devotionals: null, // lazy-loaded { series, items }
    live: null,
    // UI sub-states
    worshipSubtab: "schedule", // schedule | bulletins | fellowships | weather | sisters
    selectedBulletinYear: "all",
    selectedBulletinId: null,
    pastoralSubtab: "devotionals", // devotionals | courses | sermons
    devotionalQuery: "",
    devotionalSeries: "all",
    devotionalPage: 1,
    sermonQuery: "",
    sermonPage: 1,
    aboutSubtab: "welcome" // welcome | giving | map | resources
  };

  function esc(str) {
    if (str === null || str === undefined) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showToast(msg) {
    var box = document.getElementById("toast-live");
    if (!box) return;
    box.innerHTML =
      '<div style="background:#1E327E;color:#fff;padding:0.65rem 1.1rem;border-radius:8px;box-shadow:0 8px 24px rgba(0,0,0,0.18);font-weight:600;">' +
      esc(msg) +
      "</div>";
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(function () {
      box.innerHTML = "";
    }, 2400);
  }

  window.copyTextValue = function (val, label) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(val).then(function () {
        showToast("已複製" + (label || "內容") + "：" + val);
      });
    } else {
      var ta = document.createElement("textarea");
      ta.value = val;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      showToast("已複製" + (label || "內容") + "：" + val);
    }
  };

  /* Font Scale Switcher (Senior Accessibility) */
  function initFontSwitcher() {
    var current = document.documentElement.getAttribute("data-font-scale") || "normal";
    var btns = document.querySelectorAll(".font-btn");
    function updateBtns(scale) {
      btns.forEach(function (b) {
        b.setAttribute("aria-pressed", b.getAttribute("data-scale") === scale ? "true" : "false");
      });
    }
    updateBtns(current);
    btns.forEach(function (b) {
      b.addEventListener("click", function () {
        var next = b.getAttribute("data-scale") || "normal";
        document.documentElement.setAttribute("data-font-scale", next);
        try {
          localStorage.setItem("rgcfl_font_scale", next);
        } catch (e) {}
        updateBtns(next);
      });
    });
  }

  /* Mobile Menu */
  function initMobileMenu() {
    var btn = document.getElementById("mobile-menu-btn");
    var nav = document.getElementById("main-nav");
    if (!btn || !nav) return;
    btn.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        nav.classList.remove("is-open");
        btn.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* Data Loading & Google Live Overlay Merge */
  async function loadInitialData() {
    var results = await Promise.all([
      fetch("./data/core.json").then(function (r) { return r.json(); }),
      fetch("./data/bulletins.json").then(function (r) { return r.json(); }),
      fetch("./data/live_updates.json?t=" + Date.now())
        .then(function (r) { return r.ok ? r.json() : null; })
        .catch(function () { return null; })
    ]);

    state.core = results[0];
    state.bulletins = results[1] || [];
    state.live = results[2];

    if (state.live) {
      // Merge extra bulletins from Google Drive/Sheet at the top
      if (Array.isArray(state.live.extraBulletins) && state.live.extraBulletins.length > 0) {
        var existingTitles = new Set(state.bulletins.map(function (b) { return b.title + "|" + b.date; }));
        var prepended = state.live.extraBulletins.filter(function (b) {
          return !existingTitles.has(b.title + "|" + b.date);
        });
        state.bulletins = prepended.concat(state.bulletins);
      }
      // Merge extra news from Google Sheet at the top
      if (Array.isArray(state.live.extraNews) && state.live.extraNews.length > 0) {
        state.core.news = state.live.extraNews.concat(state.core.news);
      }
      // Merge extra sermons from Google Sheet at the top
      if (Array.isArray(state.live.extraSermons) && state.live.extraSermons.length > 0) {
        state.core.sermons = state.live.extraSermons.concat(state.core.sermons);
        state.core.sermons.sort(function (a, b) { return b.date.localeCompare(a.date); });
      }
      // Urgent / Typhoon banner
      if (state.live.urgentNotice && state.live.urgentNotice.enabled && state.live.urgentNotice.text) {
        var banner = document.getElementById("urgent-banner");
        var txtEl = document.getElementById("urgent-text");
        var badgeEl = document.getElementById("urgent-badge");
        if (banner && txtEl) {
          if (state.live.urgentNotice.badge && badgeEl) {
            badgeEl.textContent = state.live.urgentNotice.badge;
          }
          txtEl.textContent = state.live.urgentNotice.text;
          banner.hidden = false;
        }
      }
    }

    if (state.bulletins.length > 0) {
      state.selectedBulletinId = state.bulletins[0].id;
    }
  }

  async function ensureDevotionalsLoaded() {
    if (state.devotionals) return state.devotionals;
    var res = await fetch("./data/devotionals.json");
    state.devotionals = await res.json();
    return state.devotionals;
  }

  /* Active Top Nav Highlight */
  function setActiveNav(topRoute) {
    document.querySelectorAll(".nav-link").forEach(function (link) {
      var r = link.getAttribute("data-route");
      if (r === topRoute) {
        link.classList.add("is-active");
        link.setAttribute("aria-current", "page");
      } else {
        link.classList.remove("is-active");
        link.removeAttribute("aria-current");
      }
    });
  }

  /* ========================================================================
     VIEW 1: HOME (首頁)
     ======================================================================== */
  function renderHome() {
    var c = state.core;
    var latestBulletin = state.bulletins[0];
    var latestDate = c.sermons.length > 0 ? c.sermons[0].date : "";
    var upcomingSermons = c.sermons.filter(function (s) { return s.date === latestDate; }).slice(0, 3);
    if (upcomingSermons.length === 0) upcomingSermons = c.sermons.slice(0, 2);

    var sermonItemsHtml = upcomingSermons.map(function (s) {
      return (
        '<div class="this-week-item">' +
          '<span class="this-week-tag">' + esc(s.service) + '</span>' +
          '<span class="this-week-topic">〈' + esc(s.title) + '〉</span>' +
          '<span class="this-week-meta">' + esc(s.speaker) + (s.scripture ? " · " + esc(s.scripture) : "") + '</span>' +
        '</div>'
      );
    }).join("");

    var worshipCardsHtml = c.worships.map(function (w) {
      return (
        '<article class="worship-card' + (w.isLive ? " worship-card--featured" : "") + '">' +
          '<div>' +
            '<div class="worship-card__day">' + esc(w.day) + '</div>' +
            '<h3 class="worship-card__name">' + esc(w.name) + '</h3>' +
            '<div class="worship-card__time tabular">' + esc(w.time) + '</div>' +
          '</div>' +
          '<p class="worship-card__meta">' +
            (w.isLive ? '<span class="live-dot" aria-hidden="true"></span> ' : "") +
            esc(w.audience) + " · " + esc(w.note) +
          '</p>' +
        '</article>'
      );
    }).join("");

    var recentNewsHtml = c.news.slice(0, 3).map(function (n) {
      return (
        '<article class="card">' +
          (n.cover
            ? '<a href="#news/' + esc(n.id) + '" class="card__media"><img src="' + esc(n.cover) + '" alt="' + esc(n.title) + ' 海報" width="600" height="450" loading="lazy" /></a>'
            : "") +
          '<div class="card__body">' +
            '<div class="card__date tabular">' + esc(n.date) + '</div>' +
            '<h3 class="card__title"><a href="#news/' + esc(n.id) + '" style="text-decoration:none;color:inherit;">' + esc(n.title) + '</a></h3>' +
            '<p class="card__excerpt">' + esc(n.summary || "點擊查看活動詳情及報名方法。") + '</p>' +
            '<div><a href="#news/' + esc(n.id) + '" class="btn btn--subtle" style="min-height:40px;padding:0.4rem 0.95rem;font-size:0.9rem;">查看活動詳情</a></div>' +
          '</div>' +
        '</article>'
      );
    }).join("");

    var recentBulletinsHtml = state.bulletins.slice(0, 4).map(function (b) {
      var openHref = b.pdf ? esc(b.pdf) : "#bulletins/" + esc(b.id);
      var targetAttr = b.pdf ? ' target="_blank" rel="noopener noreferrer"' : "";
      return (
        '<div class="article-row">' +
          '<div>' +
            '<div class="card__date tabular">' + esc(b.date) + '</div>' +
            '<h3 class="article-row__title" style="margin-bottom:0;">' + esc(b.title) + '</h3>' +
          '</div>' +
          '<div class="btn-row">' +
            '<a href="' + openHref + '"' + targetAttr + ' class="btn btn--oak" style="min-height:42px;padding:0.4rem 1rem;font-size:0.9rem;">打開程序表</a>' +
          '</div>' +
        '</div>'
      );
    }).join("");

    return (
      '<section class="hero">' +
        '<div class="container hero__grid">' +
          '<div>' +
            '<div class="hero__badge">自 ' + esc(c.church.foundedYear) + ' 年紮根粉嶺社區 · 歡迎新朋友</div>' +
            '<h1 class="hero__title">' + esc(c.church.annualTheme) + '</h1>' +
            '<p class="hero__lead">' + esc(c.church.vision) + '</p>' +

            '<div class="this-week-card">' +
              '<div class="this-week-card__head">' +
                '<span>最新崇拜講題預告</span>' +
                '<span class="tabular">' + esc(latestDate) + '</span>' +
              '</div>' +
              '<div class="this-week-list">' + sermonItemsHtml + '</div>' +
            '</div>' +

            '<div class="btn-row">' +
              (latestBulletin && latestBulletin.pdf
                ? '<a href="' + esc(latestBulletin.pdf) + '" target="_blank" rel="noopener noreferrer" class="btn btn--primary">閱讀最新程序表（' + esc(latestBulletin.title) + '）</a>'
                : '<a href="#bulletins" class="btn btn--primary">查閱本週程序表</a>') +
              '<a href="' + esc(c.church.youtubeChannelUrl) + '" target="_blank" rel="noopener noreferrer" class="btn btn--oak"><span class="live-dot" aria-hidden="true"></span> 主日午堂網上直播</a>' +
            '</div>' +
          '</div>' +

          '<div class="hero-visual">' +
            '<div class="sanctuary-frame">' +
              '<img src="./assets/sanctuary.jpg" alt="基督教銘恩堂粉嶺堂 L304 禮堂環境" class="sanctuary-photo" width="900" height="675" fetchpriority="high" />' +
              '<div class="sanctuary-caption">' +
                '<span>粉嶺祥華商場 3 樓 L304 室禮堂</span>' +
                '<a href="#map">前往方法及地圖</a>' +
              '</div>' +
            '</div>' +
            '<div class="theme-inset">' +
              '<img src="./assets/theme-2026.jpg" alt="2026年題：尋根溯源、同瞻主榮" width="112" height="84" />' +
              '<div>' +
                '<div class="theme-inset__label tabular">' + esc(c.church.annualThemeYear) + ' 年度主題</div>' +
                '<div class="theme-inset__title">' + esc(c.church.annualTheme) + '</div>' +
                '<div style="font-size:0.84rem;color:var(--ink-secondary);">逢週五、週六及主日舉行各堂實體崇拜</div>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</section>' +

      '<section class="section">' +
        '<div class="container">' +
          '<div class="section-header">' +
            '<div>' +
              '<h2 class="section-title">各堂崇拜時間</h2>' +
              '<p class="section-subtitle">誠意邀請你按合適時間親臨粉嶺祥華商場 3 樓 L304 室，一同認識及敬拜耶穌基督。</p>' +
            '</div>' +
            '<a href="#fellowships" class="btn btn--subtle">查看 13 個團契及小組</a>' +
          '</div>' +
          '<div class="worship-grid">' + worshipCardsHtml + '</div>' +
        '</div>' +
      '</section>' +

      '<section class="section section--linen">' +
        '<div class="container">' +
          '<div class="section-header">' +
            '<div>' +
              '<h2 class="section-title">最新消息及活動報名</h2>' +
              '<p class="section-subtitle">教會近期聚會、課程、讀經計劃及社區服侍消息。</p>' +
            '</div>' +
            '<a href="#news" class="btn btn--oak">瀏覽全部活動消息</a>' +
          '</div>' +
          '<div class="cards-grid">' + recentNewsHtml + '</div>' +
        '</div>' +
      '</section>' +

      '<section class="section">' +
        '<div class="container" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:2rem;align-items:start;">' +
          '<div>' +
            '<div class="section-header" style="margin-bottom:1rem;">' +
              '<div>' +
                '<h2 class="section-title" style="font-size:1.55rem;">近期崇拜程序表</h2>' +
                '<p class="section-subtitle">點擊即可在手機或電腦直接打開 PDF 程序表。</p>' +
              '</div>' +
            '</div>' +
            '<div class="article-list">' + recentBulletinsHtml + '</div>' +
            '<div style="margin-top:1rem;"><a href="#bulletins">查閱全部 ' + state.bulletins.length + ' 期歷年程序表</a></div>' +
          '</div>' +

          '<div class="giving-card" style="background:linear-gradient(180deg,#FFFFFF 0%,#FAF5EB 100%);">' +
            '<h2 class="section-title" style="font-size:1.55rem;">牧聲道 · 靈修與神學課程庫</h2>' +
            '<p style="color:var(--ink-secondary);">新網站已完整收錄本堂歷年共 <strong>438 篇釋經靈修及神學查經課程</strong>、<strong>428 堂崇拜講道紀錄</strong>，以及本堂弟兄姊妹創作的 <strong>7 首原創詩歌</strong>。</p>' +
            '<div style="display:grid;gap:0.75rem;margin-top:1.25rem;">' +
              '<a href="#pastoral" class="btn btn--primary" style="justify-content:space-between;"><span>瀏覽 438 篇釋經靈修及大齋期默想</span><span>進入閱讀</span></a>' +
              '<a href="#courses" class="btn btn--oak" style="justify-content:space-between;"><span>神學及聖經導論影片課程（30 個系列）</span><span>觀看課程</span></a>' +
              '<a href="#sermons" class="btn btn--subtle" style="justify-content:space-between;"><span>崇拜講題及講道影片重溫紀錄</span><span>搜尋講道</span></a>' +
              '<a href="#hymns" class="btn btn--subtle" style="justify-content:space-between;"><span>粉嶺堂原創詩歌（試聽、歌詞及琴譜）</span><span>聆聽詩歌</span></a>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</section>'
    );
  }

  /* ========================================================================
     VIEW 2: WORSHIP & BULLETINS (聚會及程序表)
     ======================================================================== */
  function renderWorshipSection() {
    var c = state.core;
    var sub = state.worshipSubtab;

    var tabsHtml =
      '<div class="subtabs" role="tablist" aria-label="聚會資訊分類">' +
        '<button type="button" class="chip' + (sub === "schedule" ? " is-active" : "") + '" data-wtab="schedule">崇拜時間</button>' +
        '<button type="button" class="chip' + (sub === "bulletins" ? " is-active" : "") + '" data-wtab="bulletins">本週及歷年程序表（' + state.bulletins.length + '）</button>' +
        '<button type="button" class="chip' + (sub === "fellowships" ? " is-active" : "") + '" data-wtab="fellowships">團契及小組（' + c.fellowships.length + '）</button>' +
        '<button type="button" class="chip' + (sub === "weather" ? " is-active" : "") + '" data-wtab="weather">惡劣天氣安排</button>' +
        '<button type="button" class="chip' + (sub === "sisters" ? " is-active" : "") + '" data-wtab="sisters">銘恩堂各堂會</button>' +
      '</div>';

    var bodyHtml = "";

    if (sub === "schedule") {
      var cards = c.worships.map(function (w) {
        return (
          '<article class="worship-card' + (w.isLive ? " worship-card--featured" : "") + '">' +
            '<div>' +
              '<div class="worship-card__day">' + esc(w.day) + '</div>' +
              '<h3 class="worship-card__name">' + esc(w.name) + '</h3>' +
              '<div class="worship-card__time tabular">' + esc(w.time) + '</div>' +
            '</div>' +
            '<p class="worship-card__meta">' + esc(w.audience) + " · " + esc(w.note) + '</p>' +
          '</article>'
        );
      }).join("");

      bodyHtml =
        '<div class="worship-grid" style="margin-bottom:2rem;">' + cards + '</div>' +
        '<div class="giving-card">' +
          '<h3>聚會地點及新朋友須知</h3>' +
          '<p style="margin-bottom:0.5rem;"><strong>聚會地址：</strong>' + esc(c.church.address) + '（港鐵粉嶺站 A2 出口步行約 5 分鐘直達祥華商場）</p>' +
          '<p style="margin-bottom:1rem;"><strong>查詢電話 / WhatsApp：</strong><a href="' + esc(c.church.whatsappUrl) + '" target="_blank" rel="noopener noreferrer" class="tabular">' + esc(c.church.phone) + '</a>（歡迎新朋友隨時聯絡查詢）</p>' +
          '<div class="btn-row">' +
            '<a href="#bulletins" class="btn btn--primary">查看最新崇拜程序表</a>' +
            '<a href="#sermons" class="btn btn--oak">查看近期崇拜講題及重溫</a>' +
          '</div>' +
        '</div>';
    } else if (sub === "bulletins") {
      var yearsSet = new Set();
      state.bulletins.forEach(function (b) { if (b.year) yearsSet.add(b.year); });
      var years = Array.from(yearsSet).sort().reverse();

      var filtered = state.bulletins.filter(function (b) {
        return state.selectedBulletinYear === "all" || b.year === state.selectedBulletinYear;
      });
      var activeB = filtered.find(function (b) { return String(b.id) === String(state.selectedBulletinId); }) || filtered[0];

      var yearOpts =
        '<button type="button" class="chip chip--oak' + (state.selectedBulletinYear === "all" ? " is-active" : "") + '" data-byear="all">全部年份</button>' +
        years.map(function (y) {
          return '<button type="button" class="chip chip--oak tabular' + (state.selectedBulletinYear === y ? " is-active" : "") + '" data-byear="' + esc(y) + '">' + esc(y) + ' 年</button>';
        }).join("");

      var listHtml = filtered.map(function (b) {
        var isSel = activeB && String(activeB.id) === String(b.id);
        return (
          '<button type="button" class="bulletin-item' + (isSel ? " is-active" : "") + '" data-bid="' + esc(b.id) + '">' +
            '<span class="bulletin-item__title">' + esc(b.title) + '</span>' +
            '<span class="bulletin-item__date tabular">發佈日期：' + esc(b.date) + '</span>' +
          '</button>'
        );
      }).join("");

      var viewerHtml = "<p>沒有找到程序表。</p>";
      if (activeB) {
        if (activeB.pdf) {
          viewerHtml =
            '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.75rem;margin-bottom:1rem;">' +
              '<div>' +
                '<h3 style="margin-bottom:0.15rem;">' + esc(activeB.title) + '</h3>' +
                '<span class="card__date tabular">發佈日期：' + esc(activeB.date) + '</span>' +
              '</div>' +
              '<div class="btn-row">' +
                '<a href="' + esc(activeB.pdf) + '" target="_blank" rel="noopener noreferrer" class="btn btn--primary">全螢幕打開 / 下載 PDF</a>' +
              '</div>' +
            '</div>' +
            '<object class="pdf-frame" data="' + esc(activeB.pdf) + '" type="application/pdf" aria-label="' + esc(activeB.title) + ' PDF 預覽">' +
              '<div style="padding:2rem;text-align:center;">' +
                '<p style="margin-bottom:1rem;">你的裝置瀏覽器支援直接全螢幕閱讀此 PDF 程序表：</p>' +
                '<a href="' + esc(activeB.pdf) + '" target="_blank" rel="noopener noreferrer" class="btn btn--primary">點擊打開 ' + esc(activeB.title) + '（PDF）</a>' +
              '</div>' +
            '</object>';
        } else if (activeB.images && activeB.images.length > 0) {
          viewerHtml =
            '<h3 style="margin-bottom:0.8rem;">' + esc(activeB.title) + '</h3>' +
            activeB.images.map(function (img) {
              return '<img src="' + esc(img) + '" alt="' + esc(activeB.title) + '" style="margin-bottom:1rem;border-radius:8px;border:1px solid var(--border-subtle);" />';
            }).join("");
        } else {
          viewerHtml = "<h3>" + esc(activeB.title) + "</h3><p>此期程序表暫無附檔。</p>";
        }
      }

      bodyHtml =
        '<div style="display:flex;flex-wrap:wrap;gap:0.45rem;margin-bottom:1.2rem;">' + yearOpts + '</div>' +
        '<div class="bulletin-layout">' +
          '<div class="bulletin-list" aria-label="程序表期數列表">' + listHtml + '</div>' +
          '<div class="bulletin-viewer">' + viewerHtml + '</div>' +
        '</div>';
    } else if (sub === "fellowships") {
      var rows = c.fellowships.map(function (f) {
        return '<tr><td><strong>' + esc(f.name) + '</strong></td><td>' + esc(f.audience) + '</td></tr>';
      }).join("");
      bodyHtml =
        '<p style="max-width:65ch;color:var(--ink-secondary);margin-bottom:1.3rem;">本堂為不同年齡層及生活階段的弟兄姊妹設有團契及小組，彼此守望同行。如欲了解各團契聚會時間或加入小組，歡迎透過 WhatsApp（9659 6227）與教會同工聯絡。</p>' +
        '<div class="table-wrap">' +
          '<table class="data-table">' +
            '<thead><tr><th>團契 / 小組名稱</th><th>牧養對象</th></tr></thead>' +
            '<tbody>' + rows + '</tbody>' +
          '</table>' +
        '</div>';
    } else if (sub === "weather") {
      var rules = c.weatherRules.map(function (r, idx) {
        return (
          '<li style="padding:0.85rem 0;border-bottom:1px solid var(--border-subtle);">' +
            '<strong class="tabular" style="color:var(--brand-crimson);margin-right:0.5rem;">' + (idx + 1) + '.</strong> ' +
            esc(r) +
          '</li>'
        );
      }).join("");
      bodyHtml =
        '<div class="reader-box" style="margin:0;">' +
          '<h3 style="color:var(--brand-crimson);">惡劣天氣聚會指引（八號或以上颱風 / 黑色暴雨警告）</h3>' +
          '<ol style="list-style:none;padding:0;margin:1rem 0 0;">' + rules + '</ol>' +
        '</div>';
    } else if (sub === "sisters") {
      var sc = c.sisterChurches.map(function (s) {
        return (
          '<div class="article-row">' +
            '<h3 class="article-row__title" style="margin:0;">' + esc(s.name) + '</h3>' +
            '<a href="' + esc(s.url) + '" target="_blank" rel="noopener noreferrer" class="btn btn--oak" style="min-height:40px;padding:0.35rem 0.95rem;">瀏覽堂會網頁</a>' +
          '</div>'
        );
      }).join("");
      bodyHtml = '<div class="article-list">' + sc + '</div>';
    }

    return (
      '<section class="section">' +
        '<div class="container">' +
          '<h1 class="section-title">聚會資訊及本週程序表</h1>' +
          '<p class="section-subtitle" style="margin-bottom:1.5rem;">查閱本堂五堂崇拜時間、每週崇拜程序表 PDF、團契小組及惡劣天氣安排。</p>' +
          tabsHtml +
          bodyHtml +
        '</div>' +
      '</section>'
    );
  }

  /* ========================================================================
     VIEW 3: NEWS & EVENTS (最新消息 / 活動報名)
     ======================================================================== */
  function renderNewsList() {
    var items = state.core.news;
    var cards = items.map(function (n) {
      return (
        '<article class="card">' +
          (n.cover
            ? '<a href="#news/' + esc(n.id) + '" class="card__media"><img src="' + esc(n.cover) + '" alt="' + esc(n.title) + ' 海報" width="600" height="450" loading="lazy" /></a>'
            : "") +
          '<div class="card__body">' +
            '<div class="card__date tabular">' + esc(n.date) + '</div>' +
            '<h2 class="card__title"><a href="#news/' + esc(n.id) + '" style="text-decoration:none;color:inherit;">' + esc(n.title) + '</a></h2>' +
            '<p class="card__excerpt">' + esc(n.summary || "點擊查看活動海報及報名詳情。") + '</p>' +
            '<div class="btn-row">' +
              '<a href="#news/' + esc(n.id) + '" class="btn btn--primary" style="min-height:42px;padding:0.45rem 1rem;font-size:0.9rem;">查看詳情</a>' +
              (n.formUrl ? '<a href="' + esc(n.formUrl) + '" target="_blank" rel="noopener noreferrer" class="btn btn--oak" style="min-height:42px;padding:0.45rem 1rem;font-size:0.9rem;">網上報名表格</a>' : "") +
            '</div>' +
          '</div>' +
        '</article>'
      );
    }).join("");

    return (
      '<section class="section">' +
        '<div class="container">' +
          '<h1 class="section-title">最新消息及活動報名</h1>' +
          '<p class="section-subtitle" style="margin-bottom:1.8rem;">教會近期活動、培育課程、讀經計劃及社區關懷消息。</p>' +
          '<div class="cards-grid">' + cards + '</div>' +
        '</div>' +
      '</section>'
    );
  }

  function renderSingleNews(newsId) {
    var item = state.core.news.find(function (n) { return String(n.id) === String(newsId); });
    if (!item) return renderNewsList();
    return (
      '<section class="section">' +
        '<div class="container">' +
          '<div style="max-width:860px;margin:0 auto 1.2rem;">' +
            '<a href="#news" class="btn btn--subtle" style="min-height:40px;padding:0.35rem 0.9rem;">返回最新消息列表</a>' +
          '</div>' +
          '<article class="reader-box">' +
            '<div class="card__date tabular" style="margin-bottom:0.35rem;">發佈日期：' + esc(item.date) + '</div>' +
            '<h1 style="font-size:clamp(1.6rem,3vw,2.25rem);margin-bottom:1rem;">' + esc(item.title) + '</h1>' +
            (item.formUrl
              ? '<div style="margin-bottom:1.25rem;"><a href="' + esc(item.formUrl) + '" target="_blank" rel="noopener noreferrer" class="btn btn--primary">填寫網上報名表格</a></div>'
              : "") +
            '<div class="reader-content">' + item.html + '</div>' +
          '</article>' +
        '</div>' +
      '</section>'
    );
  }

  /* ========================================================================
     VIEW 4: PASTORAL VOICE (牧聲道 — 釋經靈修 · 課程 · 講道紀錄)
     ======================================================================== */
  function renderSermonResultsInner() {
    var q = state.sermonQuery.trim().toLowerCase();
    var filteredSermons = state.core.sermons.filter(function (s) {
      if (!q) return true;
      var hay = (s.date + " " + s.service + " " + s.speaker + " " + s.title + " " + s.scripture).toLowerCase();
      return hay.indexOf(q) !== -1;
    });
    var perPage = 25;
    var totalPages = Math.max(1, Math.ceil(filteredSermons.length / perPage));
    if (state.sermonPage > totalPages) state.sermonPage = 1;
    var pageSlice = filteredSermons.slice((state.sermonPage - 1) * perPage, state.sermonPage * perPage);

    var rowsHtml = pageSlice.map(function (s) {
      return (
        '<tr>' +
          '<td class="tabular" style="white-space:nowrap;">' + esc(s.date) + '</td>' +
          '<td style="white-space:nowrap;">' + esc(s.service) + '</td>' +
          '<td style="white-space:nowrap;">' + esc(s.speaker) + '</td>' +
          '<td><strong>' + esc(s.title) + '</strong></td>' +
          '<td>' + esc(s.scripture) + '</td>' +
          '<td style="white-space:nowrap;">' +
            (s.youtubeUrl
              ? '<a href="' + esc(s.youtubeUrl) + '" target="_blank" rel="noopener noreferrer" class="btn btn--oak" style="min-height:34px;padding:0.2rem 0.7rem;font-size:0.84rem;">觀看影片</a>'
              : '<span style="color:var(--ink-muted);font-size:0.84rem;">實體講道</span>') +
          '</td>' +
        '</tr>'
      );
    }).join("");

    return {
      count: filteredSermons.length,
      html:
        '<div class="table-wrap">' +
          '<table class="data-table">' +
            '<thead><tr><th>日期</th><th>崇拜堂次</th><th>講員</th><th>講題</th><th>經文</th><th>重溫</th></tr></thead>' +
            '<tbody>' + (rowsHtml || '<tr><td colspan="6">找不到符合搜尋字詞的講道紀錄。</td></tr>') + '</tbody>' +
          '</table>' +
        '</div>' +
        renderPagination("sermon", state.sermonPage, totalPages)
    };
  }

  function renderDevotionalResultsInner() {
    var dq = state.devotionalQuery.trim().toLowerCase();
    var selSeries = state.devotionalSeries;
    var filteredDevs = state.devotionals.items.filter(function (it) {
      if (selSeries !== "all" && it.tags.indexOf(selSeries) === -1) return false;
      if (!dq) return true;
      var hay = (it.title + " " + it.tags.join(" ") + " " + it.excerpt).toLowerCase();
      return hay.indexOf(dq) !== -1;
    });

    var dPerPage = 16;
    var dTotalPages = Math.max(1, Math.ceil(filteredDevs.length / dPerPage));
    if (state.devotionalPage > dTotalPages) state.devotionalPage = 1;
    var dSlice = filteredDevs.slice((state.devotionalPage - 1) * dPerPage, state.devotionalPage * dPerPage);

    var listHtml = dSlice.map(function (it) {
      var tagsHtml = it.tags.map(function (t) {
        return '<span class="tag-pill">' + esc(t) + '</span>';
      }).join("") + (it.hasVideo ? '<span class="tag-pill tag-pill--video">附影片</span>' : "");

      return (
        '<article class="article-row">' +
          '<div style="min-width:0;flex:1;">' +
            '<div class="article-row__tags">' +
              tagsHtml +
              '<span class="card__date tabular" style="align-self:center;margin-left:0.25rem;">' + esc(it.date) + '</span>' +
            '</div>' +
            '<h3 class="article-row__title"><a href="#article/' + esc(it.id) + '">' + esc(it.title) + '</a></h3>' +
            (it.excerpt ? '<p class="article-row__excerpt">' + esc(it.excerpt) + '</p>' : "") +
          '</div>' +
          '<a href="#article/' + esc(it.id) + '" class="btn btn--subtle" style="min-height:42px;padding:0.4rem 0.95rem;white-space:nowrap;">閱讀 / 觀看</a>' +
        '</article>'
      );
    }).join("");

    return {
      count: filteredDevs.length,
      html:
        '<div class="article-list">' + (listHtml || '<p>找不到符合條件的靈修文章或課程。請嘗試清除搜尋字詞。</p>') + '</div>' +
        renderPagination("devotional", state.devotionalPage, dTotalPages)
    };
  }

  function renderPastoralSection() {
    var sub = state.pastoralSubtab;
    var devCount = state.devotionals ? state.devotionals.items.length : 438;
    var sermonCount = state.core.sermons.length;

    var tabsHtml =
      '<div class="subtabs" role="tablist" aria-label="牧聲道分類">' +
        '<button type="button" class="chip' + (sub === "devotionals" ? " is-active" : "") + '" data-ptab="devotionals">釋經靈修及文章（' + devCount + ' 篇）</button>' +
        '<button type="button" class="chip' + (sub === "courses" ? " is-active" : "") + '" data-ptab="courses">神學及查經影片課程（30 個系列）</button>' +
        '<button type="button" class="chip' + (sub === "sermons" ? " is-active" : "") + '" data-ptab="sermons">本堂崇拜講道紀錄（' + sermonCount + ' 堂）</button>' +
      '</div>';

    var bodyHtml = "";

    if (sub === "sermons") {
      var sRes = renderSermonResultsInner();
      bodyHtml =
        '<div class="toolbar">' +
          '<label for="sermon-search" style="font-weight:600;">搜尋講道：</label>' +
          '<input id="sermon-search" type="search" class="search-input" autocomplete="off" placeholder="輸入講題、牧者姓名、經文或日期…" value="' + esc(state.sermonQuery) + '" />' +
          '<span id="sermon-count-label" class="tabular" style="font-size:0.88rem;color:var(--ink-secondary);">共找到 ' + sRes.count + ' 堂</span>' +
        '</div>' +
        '<div id="sermon-results-area">' + sRes.html + '</div>';
    } else if (!state.devotionals) {
      bodyHtml = '<p aria-live="polite">載入 438 篇靈修及課程資料庫中…</p>';
    } else if (sub === "courses") {
      var seriesCards = state.devotionals.series.map(function (sr) {
        return (
          '<article class="worship-card' + (sr.kind === "course" ? " worship-card--featured" : "") + '">' +
            '<div>' +
              '<div class="worship-card__day">' + (sr.kind === "course" ? "神學 / 聖經課程" : "釋經靈修專題") + '</div>' +
              '<h3 class="worship-card__name" style="margin-top:0.2rem;">' + esc(sr.name) + '</h3>' +
            '</div>' +
            '<div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;margin-top:0.5rem;">' +
              '<span class="tabular" style="font-size:0.88rem;color:var(--ink-secondary);">共 ' + sr.count + ' 課 / 篇</span>' +
              '<button type="button" class="btn btn--oak" style="min-height:38px;padding:0.3rem 0.85rem;font-size:0.88rem;" data-pick-series="' + esc(sr.name) + '">進入系列</button>' +
            '</div>' +
          '</article>'
        );
      }).join("");

      bodyHtml =
        '<p style="color:var(--ink-secondary);margin-bottom:1.25rem;">點擊任一課程或靈修專題系列，即可按次序觀看課程 YouTube 影片及閱讀講義文章：</p>' +
        '<div class="worship-grid">' + seriesCards + '</div>';
    } else {
      var selSeries = state.devotionalSeries;
      var seriesOptions =
        '<option value="all">全部專題系列（共 ' + state.devotionals.items.length + ' 篇）</option>' +
        state.devotionals.series.map(function (sr) {
          var selected = sr.name === selSeries ? " selected" : "";
          return '<option value="' + esc(sr.name) + '"' + selected + '>' + esc(sr.name) + "（" + sr.count + "）</option>";
        }).join("");

      var dRes = renderDevotionalResultsInner();
      bodyHtml =
        '<div class="toolbar">' +
          '<label for="series-select" style="font-weight:600;">專題系列：</label>' +
          '<select id="series-select" class="select-input">' + seriesOptions + '</select>' +
          '<label for="dev-search" class="sr-only" style="position:absolute;left:-9999px;">搜尋靈修及課程</label>' +
          '<input id="dev-search" type="search" class="search-input" autocomplete="off" placeholder="搜尋靈修標題、經文或關鍵字…" value="' + esc(state.devotionalQuery) + '" />' +
          '<span id="dev-count-label" class="tabular" style="font-size:0.88rem;color:var(--ink-secondary);">共 ' + dRes.count + ' 篇</span>' +
        '</div>' +
        '<div id="dev-results-area">' + dRes.html + '</div>';
    }

    return (
      '<section class="section">' +
        '<div class="container">' +
          '<h1 class="section-title">牧聲道 — 靈修 · 課程 · 講道</h1>' +
          '<p class="section-subtitle" style="margin-bottom:1.5rem;">完整保存粉嶺堂歷年大齋期釋經靈修、神學導論課程影片及主日講道紀錄。右上角可隨時放大字體方便閱讀。</p>' +
          tabsHtml +
          bodyHtml +
        '</div>' +
      '</section>'
    );
  }

  function renderPagination(kind, page, totalPages) {
    if (totalPages <= 1) return "";
    return (
      '<div class="pagination">' +
        '<button type="button" class="btn btn--subtle" data-page-kind="' + kind + '" data-page-to="' + (page - 1) + '"' + (page <= 1 ? " disabled" : "") + '>上一頁</button>' +
        '<span class="tabular" style="font-weight:600;">第 ' + page + ' / ' + totalPages + ' 頁</span>' +
        '<button type="button" class="btn btn--subtle" data-page-kind="' + kind + '" data-page-to="' + (page + 1) + '"' + (page >= totalPages ? " disabled" : "") + '>下一頁</button>' +
      '</div>'
    );
  }

  function renderSingleArticle(articleId) {
    if (!state.devotionals) {
      return '<div class="container section"><p aria-live="polite">載入文章內容中…</p></div>';
    }
    var idx = state.devotionals.items.findIndex(function (it) { return String(it.id) === String(articleId); });
    if (idx === -1) return renderPastoralSection();
    var item = state.devotionals.items[idx];
    var prevItem = idx > 0 ? state.devotionals.items[idx - 1] : null;
    var nextItem = idx < state.devotionals.items.length - 1 ? state.devotionals.items[idx + 1] : null;

    var tagsHtml = item.tags.map(function (t) {
      return '<button type="button" class="chip chip--oak" style="min-height:32px;padding:0.2rem 0.7rem;font-size:0.82rem;" data-jump-series="' + esc(t) + '">' + esc(t) + '</button>';
    }).join(" ");

    return (
      '<section class="section">' +
        '<div class="container">' +
          '<div style="max-width:860px;margin:0 auto 1.2rem;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.75rem;">' +
            '<a href="#pastoral" class="btn btn--subtle" style="min-height:40px;padding:0.35rem 0.9rem;">返回牧聲道列表</a>' +
            '<div>' + tagsHtml + '</div>' +
          '</div>' +
          '<article class="reader-box">' +
            '<div class="card__date tabular" style="margin-bottom:0.35rem;">發佈日期：' + esc(item.date) + '</div>' +
            '<h1 style="font-size:clamp(1.6rem,3vw,2.3rem);margin-bottom:1rem;">' + esc(item.title) + '</h1>' +
            '<div class="reader-content">' + item.html + '</div>' +

            '<div style="margin-top:2.2rem;padding-top:1.3rem;border-top:1px solid var(--border-subtle);display:flex;justify-content:space-between;flex-wrap:wrap;gap:1rem;">' +
              (prevItem ? '<a href="#article/' + esc(prevItem.id) + '" class="btn btn--subtle">上一篇：' + esc(prevItem.title.slice(0, 18)) + '</a>' : '<span></span>') +
              (nextItem ? '<a href="#article/' + esc(nextItem.id) + '" class="btn btn--subtle">下一篇：' + esc(nextItem.title.slice(0, 18)) + '</a>' : '<span></span>') +
            '</div>' +
          '</article>' +
        '</div>' +
      '</section>'
    );
  }

  /* ========================================================================
     VIEW 5: ORIGINAL HYMNS (原創詩歌)
     ======================================================================== */
  function renderHymnsSection() {
    var hymns = state.core.hymns;
    var cardsHtml = hymns.map(function (h) {
      var ytHtml = h.youtubeId
        ? '<div style="aspect-ratio:16/9;background:#1a1715;border-radius:10px;overflow:hidden;margin-bottom:1.1rem;">' +
            '<iframe width="560" height="315" style="width:100%;height:100%;border:0;" src="https://www.youtube.com/embed/' + esc(h.youtubeId) + '" title="' + esc(h.title) + ' YouTube 試聽" loading="lazy" allowfullscreen></iframe>' +
          '</div>'
        : "";

      var sheetLinks = []
        .concat((h.pdfs || []).map(function (p, i) {
          return '<a href="' + esc(p) + '" target="_blank" rel="noopener noreferrer" class="btn btn--oak" style="min-height:38px;padding:0.3rem 0.85rem;font-size:0.86rem;">下載琴譜 PDF' + (h.pdfs.length > 1 ? " (" + (i + 1) + ")" : "") + '</a>';
        }))
        .concat((h.images || []).map(function (img, i) {
          return '<a href="' + esc(img) + '" target="_blank" rel="noopener noreferrer" class="btn btn--subtle" style="min-height:38px;padding:0.3rem 0.85rem;font-size:0.86rem;">查看歌譜圖片' + (h.images.length > 1 ? " (" + (i + 1) : "") + (h.images.length > 1 ? ")" : "") + '</a>';
        }))
        .join("");

      return (
        '<article class="giving-card" style="display:flex;flex-direction:column;">' +
          '<h2 style="font-size:1.4rem;margin-bottom:0.75rem;">' + esc(h.title) + '</h2>' +
          ytHtml +
          (sheetLinks ? '<div class="btn-row" style="margin-bottom:1rem;">' + sheetLinks + '</div>' : "") +
          '<details style="margin-top:auto;background:var(--bg-linen);padding:0.8rem 1rem;border-radius:8px;border:1px solid var(--border-subtle);">' +
            '<summary style="cursor:pointer;font-weight:600;color:var(--brand-navy);">展開歌詞及創作資訊</summary>' +
            '<pre style="white-space:pre-wrap;font-family:var(--font-sans);margin:0.8rem 0 0;line-height:1.75;">' + esc(h.lyrics) + '</pre>' +
          '</details>' +
        '</article>'
      );
    }).join("");

    return (
      '<section class="section">' +
        '<div class="container">' +
          '<h1 class="section-title">粉嶺堂原創詩歌</h1>' +
          '<p class="section-subtitle" style="margin-bottom:1.8rem;">本堂弟兄姊妹所創作的原創粵語及華語敬拜詩歌，附 YouTube 試聽、歌詞及琴譜分享，願主使用祝福每位聆聽者。</p>' +
          '<div class="cards-grid" style="grid-template-columns:repeat(auto-fill,minmax(350px,1fr));">' + cardsHtml + '</div>' +
        '</div>' +
      '</section>'
    );
  }

  /* ========================================================================
     VIEW 6: ABOUT, GIVING, MAP & RESOURCES (認識教會及奉獻)
     ======================================================================== */
  function renderAboutSection() {
    var c = state.core;
    var sub = state.aboutSubtab;

    var tabsHtml =
      '<div class="subtabs" role="tablist" aria-label="認識教會及奉獻分類">' +
        '<button type="button" class="chip' + (sub === "welcome" ? " is-active" : "") + '" data-atab="welcome">關於我們</button>' +
        '<button type="button" class="chip' + (sub === "giving" ? " is-active" : "") + '" data-atab="giving">奉獻方法（FPS / 銀行 / 支票）</button>' +
        '<button type="button" class="chip' + (sub === "map" ? " is-active" : "") + '" data-atab="map">地圖及聯絡我們</button>' +
        '<button type="button" class="chip' + (sub === "resources" ? " is-active" : "") + '" data-atab="resources">常用表格 · 圖書館 · 主內連結</button>' +
      '</div>';

    var bodyHtml = "";

    if (sub === "welcome") {
      var paras = c.church.welcome.split("\n").filter(Boolean).map(function (p) {
        return "<p>" + esc(p) + "</p>";
      }).join("");
      bodyHtml =
        '<div class="reader-box" style="margin:0;">' +
          '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:1.8rem;align-items:center;margin-bottom:1.8rem;">' +
            '<div>' +
              '<div class="hero__badge">堂主任歡迎辭</div>' +
              '<h2 style="margin-bottom:0.8rem;">歡迎來到基督教銘恩堂粉嶺堂</h2>' +
              paras +
            '</div>' +
            '<div>' +
              '<img src="./assets/sanctuary.jpg" alt="粉嶺堂 L304 禮堂環境" width="640" height="480" style="border-radius:14px;border:1px solid var(--oak-soft);" />' +
            '</div>' +
          '</div>' +
          '<div style="background:var(--bg-linen);padding:1.25rem 1.4rem;border-radius:12px;border-left:4px solid var(--oak-mid);">' +
            '<h3 style="margin-bottom:0.4rem;">本堂異象與使命</h3>' +
            '<p style="margin-bottom:0;">' + esc(c.church.vision) + '</p>' +
          '</div>' +
        '</div>';
    } else if (sub === "giving") {
      var g = c.giving;
      bodyHtml =
        '<div class="giving-grid" style="margin-bottom:1.5rem;">' +
          '<div class="giving-card">' +
            '<div class="worship-card__day">方法一 · 最快捷</div>' +
            '<h3>轉數快（FPS）</h3>' +
            '<p style="font-size:0.9rem;color:var(--ink-secondary);">請於網上理財輸入以下 FPS 電話號碼識別碼：</p>' +
            '<div class="copy-box tabular">' +
              '<span>' + esc(g.fpsId) + '</span>' +
              '<button type="button" class="copy-btn" onclick="copyTextValue(\'' + esc(g.fpsId) + '\', \'轉數快號碼\')">複製號碼</button>' +
            '</div>' +
            '<p style="font-size:0.85rem;color:var(--ink-muted);margin-bottom:0;">' + esc(g.fpsNote) + '</p>' +
          '</div>' +

          '<div class="giving-card">' +
            '<div class="worship-card__day">方法二 · 銀行入數或轉帳</div>' +
            '<h3>' + esc(g.bankName) + '</h3>' +
            '<p style="font-size:0.88rem;color:var(--ink-secondary);margin-bottom:0.35rem;">戶口名稱：<strong translate="no">' + esc(g.bankAccountName) + '</strong></p>' +
            '<div class="copy-box tabular">' +
              '<span>' + esc(g.bankAccountNumber) + '</span>' +
              '<button type="button" class="copy-btn" onclick="copyTextValue(\'' + esc(g.bankAccountNumber) + '\', \'東亞銀行戶口號碼\')">複製戶口</button>' +
            '</div>' +
            '<p style="font-size:0.85rem;color:var(--ink-muted);margin-bottom:0;">可直接存入或透過網上銀行轉帳至上述東亞銀行儲蓄戶口。</p>' +
          '</div>' +

          '<div class="giving-card">' +
            '<div class="worship-card__day">方法三 · 郵寄或親交</div>' +
            '<h3>劃線支票奉獻</h3>' +
            '<p style="font-size:0.9rem;color:var(--ink-secondary);">支票抬頭請寫：</p>' +
            '<div class="copy-box">' +
              '<span style="font-size:0.98rem;">' + esc(g.chequeTitle) + '</span>' +
              '<button type="button" class="copy-btn" onclick="copyTextValue(\'' + esc(g.chequeTitle) + '\', \'支票抬頭\')">複製抬頭</button>' +
            '</div>' +
            '<p style="font-size:0.85rem;color:var(--ink-muted);margin-bottom:0;">' + esc(g.chequeNote) + '</p>' +
          '</div>' +
        '</div>' +

        '<div class="giving-card" style="background:var(--bg-linen);">' +
          '<h4 style="margin-bottom:0.4rem;">奉獻收據及入數通知溫馨提示</h4>' +
          '<p style="margin-bottom:0.8rem;">' + esc(g.recordReminder) + '</p>' +
          '<div class="btn-row">' +
            '<a href="' + esc(c.church.whatsappUrl) + '" target="_blank" rel="noopener noreferrer" class="btn btn--primary">WhatsApp 傳送入數紀錄（9659 6227）</a>' +
            '<a href="mailto:' + esc(c.church.email) + '" class="btn btn--oak">電郵通知教會（rgcflc@gmail.com）</a>' +
          '</div>' +
        '</div>';
    } else if (sub === "map") {
      bodyHtml =
        '<div class="giving-grid">' +
          '<div class="giving-card">' +
            '<h3>教會地址及聯絡方法</h3>' +
            '<p><strong>地址：</strong>' + esc(c.church.address) + '</p>' +
            '<div class="copy-box" style="margin-bottom:1rem;">' +
              '<span style="font-size:0.95rem;">粉嶺祥華商場 3 樓 L304 室</span>' +
              '<button type="button" class="copy-btn" onclick="copyTextValue(\'新界粉嶺新運路38號祥華商場3樓L304室\', \'教會地址\')">複製地址</button>' +
            '</div>' +
            '<p class="tabular"><strong>電話 / WhatsApp：</strong><a href="' + esc(c.church.whatsappUrl) + '" target="_blank" rel="noopener noreferrer">' + esc(c.church.phone) + '</a></p>' +
            '<p><strong>電郵：</strong><a href="mailto:' + esc(c.church.email) + '">' + esc(c.church.email) + '</a></p>' +
            '<p style="color:var(--ink-secondary);font-size:0.92rem;"><strong>港鐵前往方法：</strong>乘搭東鐵綫至<strong>粉嶺站 A2 出口</strong>，沿行人天橋步行約 5 分鐘直達祥華商場 3 樓 L304 室。</p>' +
            '<div class="btn-row" style="margin-top:1.1rem;">' +
              '<a href="' + esc(c.church.googleMapsUrl) + '" target="_blank" rel="noopener noreferrer" class="btn btn--primary">在 Google Maps 開啟導航</a>' +
              '<a href="' + esc(c.church.whatsappUrl) + '" target="_blank" rel="noopener noreferrer" class="btn btn--oak">WhatsApp 聯絡同工</a>' +
            '</div>' +
          '</div>' +

          '<div class="giving-card" style="padding:0.75rem;">' +
            '<iframe title="基督教銘恩堂粉嶺堂地圖位置" src="https://maps.google.com/maps?q=%E7%B2%89%E5%B6%BA%E7%A5%A5%E8%8F%AF%E5%95%86%E5%A0%B4&t=&z=16&ie=UTF8&iwloc=&output=embed" style="width:100%;height:380px;border:0;border-radius:10px;" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>' +
          '</div>' +
        '</div>';
    } else if (sub === "resources") {
      var linksHtml = c.resources.ministryLinks.map(function (m) {
        return (
          '<div class="article-row">' +
            '<div style="display:flex;align-items:center;gap:0.9rem;">' +
              (m.logo ? '<img src="' + esc(m.logo) + '" alt="' + esc(m.name) + '" width="52" height="52" style="width:52px;height:52px;object-fit:contain;border-radius:8px;background:#fff;border:1px solid var(--border-subtle);" />' : "") +
              '<div>' +
                '<h4 style="margin-bottom:0.15rem;">' + esc(m.name) + '</h4>' +
                '<p style="margin:0;font-size:0.88rem;color:var(--ink-secondary);">' + esc(m.desc) + '</p>' +
              '</div>' +
            '</div>' +
            '<a href="' + esc(m.url) + '" target="_blank" rel="noopener noreferrer" class="btn btn--oak" style="min-height:40px;padding:0.35rem 0.9rem;">前往連結</a>' +
          '</div>'
        );
      }).join("");

      bodyHtml =
        '<div class="giving-card" style="margin-bottom:1.5rem;">' +
          '<h3>教友常用表格</h3>' +
          '<p style="color:var(--ink-secondary);">如需申請教會點到卡或查詢奉獻安排，請使用以下連結：</p>' +
          '<div class="btn-row">' +
            '<a href="' + esc(c.resources.attendanceCardFormUrl) + '" target="_blank" rel="noopener noreferrer" class="btn btn--primary">填寫「點到卡申請表格」（Google Form）</a>' +
            '<a href="#giving" class="btn btn--oak">查看奉獻方法</a>' +
          '</div>' +
        '</div>' +

        (c.resources.libraryGuideImage
          ? '<div class="giving-card" style="margin-bottom:1.5rem;">' +
              '<h3>教會圖書館借閱書藏方法</h3>' +
              '<img src="' + esc(c.resources.libraryGuideImage) + '" alt="教會圖書館借閱書藏方法圖解" width="960" height="720" style="border-radius:10px;border:1px solid var(--border-subtle);margin-top:0.75rem;" loading="lazy" />' +
            '</div>'
          : "") +

        '<h3 style="margin-bottom:0.85rem;">主內機構及相關事工連結</h3>' +
        '<div class="article-list">' + linksHtml + '</div>';
    }

    return (
      '<section class="section">' +
        '<div class="container">' +
          '<h1 class="section-title">認識教會 · 奉獻及常用資源</h1>' +
          '<p class="section-subtitle" style="margin-bottom:1.5rem;">了解粉嶺堂異象使命、奉獻途徑、前往祥華商場 L304 禮堂交通指引及教會表格。</p>' +
          tabsHtml +
          bodyHtml +
        '</div>' +
      '</section>'
    );
  }

  /* ========================================================================
     ROUTER & EVENT DELEGATION
     ======================================================================== */
  async function renderRoute(scrollToTop) {
    if (!state.core) return;
    var rawHash = (window.location.hash || "#home").replace(/^#/, "");
    var parts = rawHash.split("/");
    var main = document.getElementById("main-content");
    if (!main) return;

    var route = parts[0] || "home";

    // Map convenience hashes
    if (route === "bulletins") {
      state.worshipSubtab = "bulletins";
      if (parts[1]) state.selectedBulletinId = parts[1];
      setActiveNav("worship");
      main.innerHTML = renderWorshipSection();
    } else if (route === "fellowships") {
      state.worshipSubtab = "fellowships";
      setActiveNav("worship");
      main.innerHTML = renderWorshipSection();
    } else if (route === "weather") {
      state.worshipSubtab = "weather";
      setActiveNav("worship");
      main.innerHTML = renderWorshipSection();
    } else if (route === "worship") {
      setActiveNav("worship");
      main.innerHTML = renderWorshipSection();
    } else if (route === "news") {
      setActiveNav("news");
      if (parts[1]) {
        main.innerHTML = renderSingleNews(parts[1]);
      } else {
        main.innerHTML = renderNewsList();
      }
    } else if (route === "sermons") {
      state.pastoralSubtab = "sermons";
      setActiveNav("pastoral");
      main.innerHTML = renderPastoralSection();
    } else if (route === "courses") {
      state.pastoralSubtab = "courses";
      setActiveNav("pastoral");
      main.innerHTML = renderPastoralSection();
      if (!state.devotionals) {
        await ensureDevotionalsLoaded();
        main.innerHTML = renderPastoralSection();
      }
    } else if (route === "pastoral") {
      setActiveNav("pastoral");
      main.innerHTML = renderPastoralSection();
      if (!state.devotionals) {
        await ensureDevotionalsLoaded();
        main.innerHTML = renderPastoralSection();
      }
    } else if (route === "article") {
      setActiveNav("pastoral");
      if (!state.devotionals) {
        main.innerHTML = renderSingleArticle(parts[1]);
        await ensureDevotionalsLoaded();
      }
      main.innerHTML = renderSingleArticle(parts[1]);
    } else if (route === "hymns") {
      setActiveNav("hymns");
      main.innerHTML = renderHymnsSection();
    } else if (route === "giving") {
      state.aboutSubtab = "giving";
      setActiveNav("about");
      main.innerHTML = renderAboutSection();
    } else if (route === "map") {
      state.aboutSubtab = "map";
      setActiveNav("about");
      main.innerHTML = renderAboutSection();
    } else if (route === "about") {
      setActiveNav("about");
      main.innerHTML = renderAboutSection();
    } else {
      setActiveNav("home");
      main.innerHTML = renderHome();
    }

    if (scrollToTop) {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }

  function bindMainEvents() {
    var main = document.getElementById("main-content");
    if (!main) return;

    main.addEventListener("click", function (e) {
      var wtab = e.target.closest("[data-wtab]");
      if (wtab) {
        state.worshipSubtab = wtab.getAttribute("data-wtab");
        main.innerHTML = renderWorshipSection();
        return;
      }

      var byear = e.target.closest("[data-byear]");
      if (byear) {
        state.selectedBulletinYear = byear.getAttribute("data-byear");
        state.selectedBulletinId = null;
        main.innerHTML = renderWorshipSection();
        return;
      }

      var bid = e.target.closest("[data-bid]");
      if (bid) {
        state.selectedBulletinId = bid.getAttribute("data-bid");
        main.innerHTML = renderWorshipSection();
        return;
      }

      var ptab = e.target.closest("[data-ptab]");
      if (ptab) {
        state.pastoralSubtab = ptab.getAttribute("data-ptab");
        ensureDevotionalsLoaded().then(function () {
          main.innerHTML = renderPastoralSection();
        });
        main.innerHTML = renderPastoralSection();
        return;
      }

      var pickSeries = e.target.closest("[data-pick-series]");
      if (pickSeries) {
        state.devotionalSeries = pickSeries.getAttribute("data-pick-series");
        state.devotionalPage = 1;
        state.pastoralSubtab = "devotionals";
        main.innerHTML = renderPastoralSection();
        window.scrollTo({ top: 0, behavior: "auto" });
        return;
      }

      var jumpSeries = e.target.closest("[data-jump-series]");
      if (jumpSeries) {
        state.devotionalSeries = jumpSeries.getAttribute("data-jump-series");
        state.devotionalPage = 1;
        state.pastoralSubtab = "devotionals";
        window.location.hash = "#pastoral";
        return;
      }

      var atab = e.target.closest("[data-atab]");
      if (atab) {
        state.aboutSubtab = atab.getAttribute("data-atab");
        main.innerHTML = renderAboutSection();
        return;
      }

      var pageBtn = e.target.closest("[data-page-kind]");
      if (pageBtn && !pageBtn.disabled) {
        var kind = pageBtn.getAttribute("data-page-kind");
        var to = parseInt(pageBtn.getAttribute("data-page-to"), 10) || 1;
        if (kind === "sermon") state.sermonPage = to;
        if (kind === "devotional") state.devotionalPage = to;
        main.innerHTML = renderPastoralSection();
        window.scrollTo({ top: 180, behavior: "auto" });
      }
    });

    main.addEventListener("input", function (e) {
      if (e.isComposing) return;
      if (e.target.id === "sermon-search") {
        state.sermonQuery = e.target.value;
        state.sermonPage = 1;
        var sArea = document.getElementById("sermon-results-area");
        var sLbl = document.getElementById("sermon-count-label");
        var sRes = renderSermonResultsInner();
        if (sArea) sArea.innerHTML = sRes.html;
        if (sLbl) sLbl.textContent = "共找到 " + sRes.count + " 堂";
      } else if (e.target.id === "dev-search" && state.devotionals) {
        state.devotionalQuery = e.target.value;
        state.devotionalPage = 1;
        var dArea = document.getElementById("dev-results-area");
        var dLbl = document.getElementById("dev-count-label");
        var dRes = renderDevotionalResultsInner();
        if (dArea) dArea.innerHTML = dRes.html;
        if (dLbl) dLbl.textContent = "共 " + dRes.count + " 篇";
      }
    });

    main.addEventListener("compositionend", function (e) {
      if (e.target.id === "sermon-search" || e.target.id === "dev-search") {
        e.target.dispatchEvent(new Event("input", { bubbles: true }));
      }
    });

    main.addEventListener("change", function (e) {
      if (e.target.id === "series-select") {
        state.devotionalSeries = e.target.value;
        state.devotionalPage = 1;
        main.innerHTML = renderPastoralSection();
      }
    });
  }

  /* Bootstrap */
  document.addEventListener("DOMContentLoaded", async function () {
    initFontSwitcher();
    initMobileMenu();
    bindMainEvents();

    var yr = document.getElementById("footer-year");
    if (yr) yr.textContent = String(new Date().getFullYear());

    try {
      await loadInitialData();
      await renderRoute(false);
      // Warm devotional cache quietly in background after initial paint
      setTimeout(function () {
        ensureDevotionalsLoaded().catch(function () {});
      }, 800);
    } catch (err) {
      var main = document.getElementById("main-content");
      if (main) {
        main.innerHTML =
          '<div class="container section"><div class="giving-card">' +
          '<h2>載入網站資料時遇到問題</h2>' +
          '<p>請重新整理頁面，或直接致電 / WhatsApp 9659 6227 聯絡教會同工。</p>' +
          "</div></div>";
      }
    }

    window.addEventListener("hashchange", function () {
      renderRoute(true);
    });
  });
})();
