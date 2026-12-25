import { ChurchScene3D, STATIONS } from "./scene3d.js?v=20261223r86";

const DEFAULT_CENTER_EVENTS = [
  {
    id: "ce-default-tea",
    title: "週六社區茶室",
    date: "逢每月第 4 個星期六 · 下午 2:00 – 3:30",
    cover: "",
    accentBg: "#F4EFE2",
    summary: "由國家職業技能中級茶藝師即場沖泡與茶藝演示，認識傳統茶文化、「一字觀心」書寫察看當下自己。地點：粉嶺祥華商場三樓 L304 室（免費參加）。",
    html: "<p><strong>週六社區茶室</strong></p><p>活動由國家職業技能中級茶藝師即場沖泡、茶藝演示，認識傳統茶文化，並透過「一字觀心」書寫察看當下自己。</p><p><strong>時間：</strong>逢每月第 4 個週六 下午 2:00 – 3:30<br /><strong>地點：</strong>粉嶺祥華商場三樓 L304 室<br /><strong>費用：</strong>免費參加（歡迎經下方按鈕 WhatsApp 中心社工報名）</p>",
    formUrl: "https://wa.me/85254043245"
  },
  {
    id: "ce-default-cafe",
    title: "照顧者咖啡室（祥華邨店）",
    date: "逢每月第 2 個星期四 · 上午 10:00 – 11:30",
    cover: "",
    accentBg: "#F3EAE0",
    summary: "嘆吓咖啡及花茶，與同路人輕鬆交流、分享照顧者規劃與互相打氣。名額 12 人，免費參加。",
    html: "<p><strong>照顧者咖啡室（祥華邨店）</strong></p><p>誠邀社區照顧者一起嘆吓咖啡及花茶，輕鬆傾偈、分享照顧者規劃及彼此支持！</p><p><strong>時間：</strong>逢每月第 2 個星期四 上午 10:00 – 11:30<br /><strong>地點：</strong>銘恩園服務中心（祥華商場 L304 室）<br /><strong>名額：</strong>12 人（免費參加）</p>",
    formUrl: "https://wa.me/85254043245"
  },
  {
    id: "ce-default-reading",
    title: "《樂開心間》讀書會",
    date: "雙月週六 · 下午 2:00 – 3:30",
    cover: "",
    accentBg: "#EBF2EC",
    summary: "忙碌裡休閒，帶備一本最喜愛的圖書到現場互相交流分享，結識社區同好，免費參加。",
    html: "<p><strong>《樂開心間》讀書會 — 忙碌裡休閒</strong></p><p>帶備一本最喜愛的圖書到現場互相交流分享，在忙碌生活中享受一段寧靜閱讀與分享時光。</p><p><strong>對象：</strong>社區人士（免費參加）<br /><strong>地點：</strong>粉嶺祥華商場三樓 L304 室</p>",
    formUrl: "https://wa.me/85254043245"
  }
];

const state = {
  core: null,
  bulletins: [],
  devotionals: null,
  live: null,
  scene3d: null,
  drawerOpen: false,
  drawerView: null,
  drawerLoc: "",
  drawerHistory: [],
  // Drawer internal states
  bulletinSubtab: "pdf", // pdf | schedule | weather | forms
  selectedBulletinYear: "all",
  selectedBulletinId: null,
  selectedNewsId: null,
  selectedCenterEventId: null,
  centerEvents: [],
  pastoralSubtab: "sermons", // sermons | devotionals | article
  selectedArticleId: null,
  devotionalQuery: "",
  devotionalSeries: "all",
  devotionalCategory: "all",
  devotionalYear: "all",
  devotionalSort: "newest",
  devotionalPage: 1,
  sermonQuery: "",
  sermonYear: "all",
  sermonService: "all",
  sermonSort: "newest",
  sermonPage: 1,
  librarySubtab: "series", // series | guide | series-list | lesson
  courseCategory: "all",
  selectedCourseSeries: null,
  selectedCourseLessonId: null,
  aboutSubtab: "welcome", // welcome | map
  musicStartedOnce: false,
  musicUserMuted: false
};

const WA_ICON_SVG = `<svg class="wa-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2zm5.82 13.99c-.25.7-1.44 1.34-1.99 1.42-.5.07-1.14.1-1.84-.12-.43-.14-.98-.32-1.69-.63-2.97-1.28-4.91-4.29-5.06-4.49-.15-.2-1.21-1.61-1.21-3.07 0-1.46.76-2.18 1.03-2.48.27-.3.59-.37.79-.37.2 0 .4 0 .57.01.18.01.43-.07.67.51.25.6.85 2.08.92 2.23.07.15.12.33.02.53-.1.2-.15.33-.3.5-.15.17-.31.39-.45.52-.15.15-.3.31-.13.61.17.3.77 1.27 1.65 2.05 1.13 1.01 2.09 1.32 2.39 1.47.3.15.47.12.64-.07.17-.2.74-.86.94-1.16.2-.3.4-.25.67-.15.27.1 1.73.82 2.03.97.3.15.5.22.57.34.07.12.07.72-.18 1.42z"/></svg>`;
const FB_ICON_SVG = `<svg class="wa-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.84c0-2.52 1.49-3.91 3.78-3.91 1.09 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.78-1.63 1.57v1.89h2.78l-.44 2.91h-2.34V22c4.78-.76 8.43-4.92 8.43-9.94z"/></svg>`;
const IG_ICON_SVG = `<svg class="wa-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2zm-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6zm9.65 1.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"/></svg>`;
const CENTER_IG_URL = "https://www.instagram.com/rgcsc.info/";

function enhanceWhatsAppLinks(container) {
  if (!container) return;
  container.querySelectorAll('.reader-content a[href*="wa.me"], .reader-content a[href*="whatsapp.com"]').forEach((a) => {
    a.classList.add("wa-inline-btn");
    a.setAttribute("target", "_blank");
    a.setAttribute("rel", "noopener noreferrer");
    if (!a.querySelector(".wa-icon")) {
      a.insertAdjacentHTML("afterbegin", WA_ICON_SVG);
    }
  });
}

function esc(str) {
  if (str === null || str === undefined) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function showToast(msg, durationMs = 2600) {
  const box = document.getElementById("toast-live");
  if (!box) return;
  box.innerHTML =
    `<div style="background:#1E327E;color:#fff;padding:0.72rem 1.2rem;border-radius:12px;box-shadow:0 10px 28px rgba(0,0,0,0.24);font-weight:600;max-width:min(460px, 88vw);line-height:1.55;">${esc(msg)}</div>`;
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => { box.innerHTML = ""; }, durationMs);
}

const BOOKING_SHEET_URL =
  "https://script.google.com/macros/s/AKfycbzJ-hsMpRe0PLxQWaHqgputywIM3WKtwXcHlcjykT8_Vz8GU7y8azQvwU8ZZ9lRGIzy/exec";
const MEMBER_CHECKIN_URL =
  "https://script.google.com/macros/s/AKfycbw6cLWtaIJqiNjHEG-hNS8TJ-X-TeME7NGK891WGVjg0X9Gte4ZOMYfdW8cUxigBT8rFw/exec";
const BOOKING_PASS_HASH = "2066";

function isBookingUnlocked() {
  try {
    return sessionStorage.getItem("rgcfl_booking_ok") === "1";
  } catch (e) {
    return false;
  }
}

const FRIDGE_EASTER_VERSES = [
  "🎉 哇！你打開咗雪櫃彩蛋！入面有檸檬茶、生果同蛋糕——「你們要嘗嘗主恩的滋味，便知道祂是美善！」（詩篇 34:8）",
  "🍰 叮咚！雪櫃著燈啦！多謝天父滿滿嘅恩典——「喜樂的心，乃是良藥！」（箴言 17:22）",
  "🍊 搵到隱藏驚喜！耶穌最愛小朋友——「讓小孩子到我這裏來，不要禁止他們！」（馬可福音 10:14）",
  "🧃 飲杯涼茶再探索教會啦！——「我靠著那加給我力量的，凡事都能做！」（腓立比書 4:13）"
];
let fridgeVerseIdx = 0;

function launchDomConfetti(cx, cy) {
  const layer = document.getElementById("confetti-layer");
  if (!layer) return;
  const colors = ["#FF5C77", "#FFD147", "#43C6AC", "#4D96FF", "#FF9642", "#C77DFF", "#7AE582"];
  for (let i = 0; i < 36; i++) {
    const piece = document.createElement("span");
    piece.className = "confetti-piece";
    const angle = (Math.PI * 2 * i) / 36 + (Math.random() - 0.5) * 0.3;
    const dist = 65 + Math.random() * 145;
    const dx = Math.cos(angle) * dist;
    const dy = Math.sin(angle) * dist - 40;
    piece.style.left = `${cx}px`;
    piece.style.top = `${cy}px`;
    piece.style.background = colors[i % colors.length];
    piece.style.borderRadius = i % 3 === 0 ? "50%" : "2px";
    piece.style.setProperty("--dx", `${dx.toFixed(1)}px`);
    piece.style.setProperty("--dy", `${dy.toFixed(1)}px`);
    piece.style.setProperty("--rot", `${((Math.random() - 0.5) * 720).toFixed(0)}deg`);
    layer.appendChild(piece);
    setTimeout(() => piece.remove(), 1250);
  }
}

function positionFridgeBubble() {
  const bubble = document.getElementById("fridge-egg-bubble");
  if (!bubble || bubble.hidden || !state.scene3d) return;
  const pt = state.scene3d.getFridgeScreenAnchor();
  if (!pt.visible) {
    bubble.hidden = true;
    return;
  }
  const cx = Math.max(175, Math.min(window.innerWidth - 175, pt.x));
  const cy = Math.max(150, Math.min(window.innerHeight - 110, pt.y - 18));
  bubble.style.left = `${cx.toFixed(1)}px`;
  bubble.style.top = `${cy.toFixed(1)}px`;
}

window.copyTextValue = function (val, label) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(val).then(() => showToast(`已複製${label || ""}：${val}`));
  }
};

/* ==========================================================================
   Vinyl Record Background Hymn Controller (〈獻呈銘恩祭〉)
   ========================================================================== */
function initAudioController() {
  const audio = document.getElementById("bgm-audio");
  const btn = document.getElementById("vinyl-btn");
  if (!audio || !btn) return;

  if (state.core?.church?.bgmUrl) {
    audio.src = state.core.church.bgmUrl;
  }

  const TARGET_VOL = 0.55;
  const ENTRANCE_PLAY_MS = 20000; // Auto-play for 20 seconds upon entering reception
  const FADE_IN_MS = 1100;
  const FADE_OUT_MS = 4000; // Smooth 4-second fade-out after 20 seconds

  let currentVol = TARGET_VOL;
  let fadeInterval = null;
  let fadeOutDelayTimer = null;
  let pendingPlayingHandler = null;
  let audioCtx = null;
  let gainNode = null;
  let useWebAudioGain = false;

  function canControlNativeVolume() {
    try {
      const prev = audio.volume;
      const probe = prev > 0.5 ? 0.42 : 0.62;
      audio.volume = probe;
      const ok = Math.abs(audio.volume - probe) < 0.05;
      audio.volume = prev;
      return ok;
    } catch (e) {
      return false;
    }
  }

  const nativeVolumeOk = canControlNativeVolume();

  function ensureWebAudioIfNeeded() {
    if (nativeVolumeOk) return;
    try {
      if (navigator.audioSession) {
        navigator.audioSession.type = "playback";
      }
    } catch (e) {}
    if (audioCtx) {
      if (audioCtx.state === "suspended") {
        audioCtx.resume().catch(() => {});
      }
      return;
    }
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    try {
      audioCtx = new Ctx();
      const src = audioCtx.createMediaElementSource(audio);
      gainNode = audioCtx.createGain();
      gainNode.gain.value = currentVol;
      src.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      useWebAudioGain = true;
      if (audioCtx.state === "suspended") {
        audioCtx.resume().catch(() => {});
      }
    } catch (e) {
      useWebAudioGain = false;
    }
  }

  function setVolume(v) {
    const clamped = Math.max(0, Math.min(1, v));
    currentVol = clamped;
    if (useWebAudioGain && gainNode && audioCtx) {
      gainNode.gain.setValueAtTime(clamped, audioCtx.currentTime);
    } else {
      try {
        audio.volume = clamped;
      } catch (e) {}
    }
  }

  function clearAudioTimers() {
    if (fadeInterval) {
      clearInterval(fadeInterval);
      fadeInterval = null;
    }
    if (fadeOutDelayTimer) {
      clearTimeout(fadeOutDelayTimer);
      fadeOutDelayTimer = null;
    }
    if (pendingPlayingHandler) {
      audio.removeEventListener("playing", pendingPlayingHandler);
      pendingPlayingHandler = null;
    }
  }

  function animateVolume(from, to, durationMs, curveExp, onDone) {
    if (fadeInterval) {
      clearInterval(fadeInterval);
      fadeInterval = null;
    }
    setVolume(from);
    const startAt = Date.now();
    fadeInterval = setInterval(() => {
      const p = Math.min(1, (Date.now() - startAt) / durationMs);
      const eased = to < from ? 1 - Math.pow(1 - p, curveExp) : p;
      setVolume(from + (to - from) * eased);
      if (p >= 1) {
        clearInterval(fadeInterval);
        fadeInterval = null;
        setVolume(to);
        onDone?.();
      }
    }, 50);
  }

  function syncUi(playing) {
    btn.classList.toggle("is-playing", playing);
    btn.setAttribute("aria-pressed", playing ? "true" : "false");
  }

  audio.addEventListener("pause", () => {
    clearAudioTimers();
    syncUi(false);
  });

  window.startEntranceMusic = function () {
    if (state.musicStartedOnce || state.musicUserMuted || !audio.paused) return;
    clearAudioTimers();
    ensureWebAudioIfNeeded();
    setVolume(0.03);

    let sequenceStarted = false;
    const beginEntranceSequence = () => {
      if (sequenceStarted || audio.paused) return;
      sequenceStarted = true;
      if (pendingPlayingHandler) {
        audio.removeEventListener("playing", pendingPlayingHandler);
        pendingPlayingHandler = null;
      }
      animateVolume(0.03, TARGET_VOL, FADE_IN_MS, 1);
      fadeOutDelayTimer = setTimeout(() => {
        fadeOutDelayTimer = null;
        if (audio.paused) return;
        animateVolume(currentVol, 0, FADE_OUT_MS, 1.6, () => {
          audio.pause();
          try { audio.currentTime = 0; } catch (e) {}
          setVolume(TARGET_VOL);
          syncUi(false);
        });
      }, ENTRANCE_PLAY_MS);
    };

    pendingPlayingHandler = beginEntranceSequence;
    audio.addEventListener("playing", pendingPlayingHandler, { once: true });

    audio.play().then(() => {
      state.musicStartedOnce = true;
      syncUi(true);
      if (!audio.paused && (audio.readyState >= 3 || audio.currentTime > 0)) {
        beginEntranceSequence();
      }
    }).catch(() => {
      clearAudioTimers();
      setVolume(TARGET_VOL);
    });
  };

  btn.addEventListener("click", () => {
    clearAudioTimers();
    if (audio.paused) {
      state.musicUserMuted = false;
      state.musicStartedOnce = true;
      ensureWebAudioIfNeeded();
      setVolume(TARGET_VOL);
      audio.play().then(() => syncUi(true)).catch(() => {});
    } else {
      state.musicUserMuted = true;
      audio.pause();
      syncUi(false);
    }
  });
}

/* ==========================================================================
   Senior Font Scale Switcher
   ========================================================================== */
function initFontSwitcher() {
  const current = document.documentElement.getAttribute("data-font-scale") || "normal";
  const btns = document.querySelectorAll(".font-btn");
  const sync = (sc) => btns.forEach((b) => b.setAttribute("aria-pressed", b.dataset.scale === sc ? "true" : "false"));
  sync(current);
  btns.forEach((b) => {
    b.addEventListener("click", () => {
      const sc = b.dataset.scale || "normal";
      document.documentElement.setAttribute("data-font-scale", sc);
      try { localStorage.setItem("rgcfl_font_scale", sc); } catch (e) {}
      sync(sc);
    });
  });
}

/* ==========================================================================
   Data Loader + Google Sheet Live Overlay
   ========================================================================== */
async function fetchJsonWithTimeout(url, timeoutMs = 12000) {
  const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
  const t = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs) : null;
  try {
    const res = await fetch(url, ctrl ? { signal: ctrl.signal } : undefined);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    if (t) clearTimeout(t);
  }
}

async function loadData() {
  const [core, bulletins, live] = await Promise.all([
    fetchJsonWithTimeout("./data/core.json", 15000),
    fetchJsonWithTimeout("./data/bulletins.json", 8000).catch(() => []),
    fetchJsonWithTimeout("./data/live_updates.json?t=" + Date.now(), 4500).catch(() => null)
  ]);
  state.core = core;
  state.bulletins = bulletins || [];
  state.live = live;

  if (live) {
    if (Array.isArray(live.extraBulletins) && live.extraBulletins.length) {
      const seen = new Set(state.bulletins.map((b) => b.title + "|" + b.date));
      state.bulletins = live.extraBulletins.filter((b) => !seen.has(b.title + "|" + b.date)).concat(state.bulletins);
    }
    // Enforce Dec 25, 2026 Christmas launch+ & 1-month (31 days) retention client-side as well
    const cutoffMs = Date.now() - 31 * 86400000;
    state.bulletins = state.bulletins.filter((b) => {
      if (!b || !b.date || b.date < "2026-12-25") return false;
      const t = Date.parse(b.date + "T23:59:59+08:00");
      return !Number.isNaN(t) && t >= cutoffMs;
    });
    let hkTodayStr = "";
    try {
      hkTodayStr = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Hong_Kong" }).format(new Date());
    } catch (e) {
      hkTodayStr = new Date(Date.now() + 8 * 3600000).toISOString().slice(0, 10);
    }
    const withinWindow = (item) => {
      if (!item) return false;
      if (item.startDate && /^\d{4}-\d{2}-\d{2}$/.test(item.startDate) && hkTodayStr < item.startDate) return false;
      if (item.endDate && /^\d{4}-\d{2}-\d{2}$/.test(item.endDate) && hkTodayStr > item.endDate) return false;
      return true;
    };
    if (Array.isArray(live.extraNews) && live.extraNews.length) {
      state.core.news = live.extraNews.filter(withinWindow).concat((state.core.news || []).filter(withinWindow));
    } else {
      state.core.news = (state.core.news || []).filter(withinWindow);
    }
    if (Array.isArray(live.extraCenterEvents) && live.extraCenterEvents.length) {
      state.centerEvents = live.extraCenterEvents.filter(withinWindow);
    } else {
      state.centerEvents = DEFAULT_CENTER_EVENTS;
    }
    if (Array.isArray(live.extraSermons) && live.extraSermons.length) {
      state.core.sermons = live.extraSermons.concat(state.core.sermons).sort((a, b) => b.date.localeCompare(a.date));
    }
    if (live.urgentNotice?.enabled && live.urgentNotice?.text) {
      const el = document.getElementById("urgent-banner");
      if (el) {
        el.textContent = `${live.urgentNotice.badge || "特別通告"}：${live.urgentNotice.text}`;
        el.hidden = false;
      }
    }
  }
  if (!state.centerEvents.length) state.centerEvents = DEFAULT_CENTER_EVENTS;
  if (state.bulletins.length > 0) state.selectedBulletinId = state.bulletins[0].id;
}

async function ensureDevotionals() {
  if (state.devotionals) return state.devotionals;
  if (state._devotionalsPromise) return state._devotionalsPromise;
  state._devotionalsPromise = (async () => {
    try {
      const data = await fetchJsonWithTimeout("./data/devotionals.json?v=20261223r82", 18000);
      const extras = state.live?.extraDevotionals;
      if (Array.isArray(extras) && extras.length) {
        const seen = new Set(data.items.map((it) => `${it.title}|${it.date}`));
        const fresh = extras.filter((it) => !seen.has(`${it.title}|${it.date}`));
        if (fresh.length) {
          data.items = fresh.concat(data.items).sort((a, b) => (b.date || "").localeCompare(a.date || ""));
          const seriesMap = new Map(data.series.map((s) => [s.name, s]));
          for (const it of fresh) {
            for (const tag of it.tags || []) {
              if (seriesMap.has(tag)) {
                seriesMap.get(tag).count += 1;
              } else {
                const newSr = { name: tag, count: 1, kind: it.kind || "devotional" };
                data.series.unshift(newSr);
                seriesMap.set(tag, newSr);
              }
            }
          }
        }
      }
      state.devotionals = data;
      return state.devotionals;
    } finally {
      state._devotionalsPromise = null;
    }
  })();
  return state._devotionalsPromise;
}

/* ==========================================================================
   Category Helpers & Universal Drawer Back Navigation
   ========================================================================== */
const COURSE_CATEGORIES = [
  "「怎麼樣？」神學系列",
  "聖經導論與書卷查經",
  "神學專題與靈命實踐"
];

function classifyCourseSeries(name) {
  const n = String(name || "");
  if (n.includes("怎麼樣")) return "「怎麼樣？」神學系列";
  if (["使徒信經", "加爾文", "潘霍華", "祈禱"].some((k) => n.includes(k))) {
    return "神學專題與靈命實踐";
  }
  return "聖經導論與書卷查經";
}

const DEVOTIONAL_CATEGORIES = ["大齋期靈修", "書卷查經", "淺談及故事"];

function classifyDevotionalItem(it) {
  const joined = `${(it.tags || []).join(" ")} ${it.title || ""}`;
  if (joined.includes("大齋期")) return "大齋期靈修";
  if (["書信", "叮嚀", "使徒行傳", "釋經"].some((k) => joined.includes(k))) return "書卷查經";
  return "淺談及故事";
}

function renderDrawerBackBar() {
  if (!state.drawerHistory.length) return "";
  const prev = state.drawerHistory[state.drawerHistory.length - 1];
  return `<div class="drawer-back-bar"><button type="button" class="btn btn--subtle" data-drawer-back="1">← 返回「${esc(prev.loc || "上一頁")}」</button></div>`;
}

/* ==========================================================================
   Drawer Renderers for All 3D Objects
   ========================================================================== */
function openDrawer(view, locationLabel, opts = {}) {
  if (opts.pushHistory && state.drawerOpen && state.drawerView && state.drawerView !== view) {
    state.drawerHistory.push({ view: state.drawerView, loc: state.drawerLoc });
  } else if (!opts.preserveHistory) {
    state.drawerHistory = [];
  }
  state.drawerOpen = true;
  state.drawerView = view;
  state.drawerLoc = locationLabel || state.drawerLoc || "";
  const backdrop = document.getElementById("drawer-backdrop");
  const locTag = document.getElementById("drawer-location-tag");
  if (locTag && locationLabel) locTag.textContent = locationLabel;
  backdrop.classList.add("is-open");
  backdrop.setAttribute("aria-hidden", "false");
  const body = document.getElementById("drawer-body");
  if (body) body.scrollTop = 0;
  renderDrawerContent();
}

function closeDrawer() {
  state.drawerOpen = false;
  state.drawerHistory = [];
  const backdrop = document.getElementById("drawer-backdrop");
  backdrop.classList.remove("is-open");
  backdrop.setAttribute("aria-hidden", "true");
  if (state.scene3d) state.scene3d.clearFocus();
}

async function renderDrawerContent() {
  const body = document.getElementById("drawer-body");
  if (!body) return;
  if (!state.core) {
    body.innerHTML = `<div class="giving-card" style="text-align:center;padding:2rem 1.4rem;"><p style="color:var(--ink-secondary);margin-bottom:0.8rem;">正在載入教會資料，請稍候…</p></div>`;
    if (state._dataPromise) {
      try {
        await state._dataPromise;
      } catch (e) {
        body.innerHTML = `<div class="giving-card" style="text-align:center;padding:2rem 1.4rem;"><p style="color:var(--ink-secondary);margin-bottom:1rem;">網絡訊號較弱，暫時未能讀取教會資料。</p><button type="button" class="btn btn--primary" onclick="location.reload()">重新載入</button></div>`;
        return;
      }
    }
    if (!state.core) return;
  }
  body.scrollTop = 0;
  requestAnimationFrame(() => { body.scrollTop = 0; });
  const c = state.core;
  const v = state.drawerView;
  const backBar = renderDrawerBackBar();

  if (v === "sitemap") {
    body.innerHTML = `
      <section class="ed-hero">
        <img src="./assets/spaces/space-sanctuary.jpg" alt="" class="ed-hero__bg" />
        <div class="ed-hero__content">
          <span class="ed-eyebrow" style="color:#FFB59E;">2027 年度主題</span>
          <h2 id="drawer-title" class="ed-hero__theme">信仰突破 · 義人發旺</h2>
          <div style="font-size:0.86rem;color:#DAC1BA;">粉嶺祥華商場 L304 室</div>
        </div>
        <div class="ed-hero__meta">
          <div style="font-weight:700;color:#FFFFFF;margin-bottom:0.22rem;">各堂崇拜</div>
          <div class="tabular">主日午堂 10:30（直播 · 兒童主日學）</div>
          <div class="tabular">主日早堂 09:00 ｜ 青崇 12:30</div>
          <div class="tabular">週六晚堂 19:30 ｜ 週五崇拜 10:00</div>
        </div>
      </section>

      <span class="ed-eyebrow">一按直達</span>
      <h3 style="font-size:1.18rem;margin:0 0 0.25rem;">常用捷徑</h3>
      <div class="quick-shortcuts-grid">
        <button type="button" class="quick-tile quick-tile--primary" data-sitemap-station="1" data-sitemap-view="bulletins" data-sitemap-subtab="pdf" data-sitemap-loc="崇拜程序表及聚會時間">
          <svg class="quick-tile__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
          <span>崇拜程序表</span>
        </button>
        <button type="button" class="quick-tile" data-sitemap-station="1" data-sitemap-view="bulletins" data-sitemap-subtab="schedule" data-sitemap-loc="崇拜程序表及聚會時間">
          <svg class="quick-tile__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
          <span>各堂崇拜時間</span>
        </button>
        <button type="button" class="quick-tile" data-sitemap-station="1" data-sitemap-view="giving" data-sitemap-loc="奉獻方法">
          <svg class="quick-tile__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
          <span>奉獻方法</span>
        </button>
        <button type="button" class="quick-tile" data-sitemap-station="1" data-sitemap-view="news" data-sitemap-loc="最新消息及活動報名">
          <svg class="quick-tile__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
          <span>教會最新消息</span>
        </button>
        <button type="button" class="quick-tile" data-sitemap-station="2" data-sitemap-view="pastoral" data-sitemap-subtab="sermons" data-sitemap-loc="牧聲道 · 講道與靈修">
          <svg class="quick-tile__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
          <span>講道與靈修</span>
        </button>
        <a href="${esc(BOOKING_SHEET_URL)}" target="_blank" rel="noopener noreferrer" class="quick-tile">
          <svg class="quick-tile__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
          <span>預約場地</span>
        </a>
      </div>

      <h3 style="font-size:1.18rem;margin:0.35rem 0 0.55rem;">基督教銘恩堂粉嶺堂</h3>
      <div class="sitemap-grid" style="margin-bottom:1.35rem;">
        <section class="sitemap-card sitemap-card--photo">
          <img src="./assets/spaces/space-entrance.jpg?v=20261216r19" alt="祥華商場 L304 正門" class="sitemap-card__thumb" data-sitemap-station="0" />
          <div class="sitemap-card__body">
            <div class="sitemap-card__head">
              <h3 style="margin:0;font-size:1.08rem;">正門</h3>
              <button type="button" class="sitemap-3d-link" data-sitemap-station="0">3D 查看 ↗</button>
            </div>
            <div class="sitemap-links">
              <button type="button" class="sitemap-pill" data-sitemap-station="1" data-sitemap-view="bulletins" data-sitemap-subtab="schedule" data-sitemap-loc="崇拜程序表及聚會時間">各堂崇拜時間</button>
              <button type="button" class="sitemap-pill" data-sitemap-station="3" data-sitemap-view="about" data-sitemap-subtab="map" data-sitemap-loc="認識教會及聯絡牧者">地址及交通地圖</button>
            </div>
          </div>
        </section>

        <section class="sitemap-card sitemap-card--photo">
          <img src="./assets/spaces/space-reception.jpg?v=20261218r32" alt="教會接待處" class="sitemap-card__thumb" data-sitemap-station="1" />
          <div class="sitemap-card__body">
            <div class="sitemap-card__head">
              <h3 style="margin:0;font-size:1.08rem;">教會接待處</h3>
              <button type="button" class="sitemap-3d-link" data-sitemap-station="1">3D 查看 ↗</button>
            </div>
            <div class="sitemap-links">
              <a href="${MEMBER_CHECKIN_URL}" target="_blank" rel="noopener noreferrer" class="sitemap-pill">信徒網上點到</a>
              <button type="button" class="sitemap-pill" data-sitemap-station="1" data-sitemap-view="news" data-sitemap-loc="最新消息及活動報名">教會最新消息</button>
              <button type="button" class="sitemap-pill" data-sitemap-station="1" data-sitemap-view="bulletins" data-sitemap-subtab="pdf" data-sitemap-loc="崇拜程序表及聚會時間">崇拜程序表</button>
              <button type="button" class="sitemap-pill" data-sitemap-station="1" data-sitemap-view="giving" data-sitemap-loc="奉獻方法">奉獻方法</button>
              <a href="${esc(c.church.whatsappUrl)}" target="_blank" rel="noopener noreferrer" class="sitemap-pill sitemap-pill--wa">${WA_ICON_SVG}教會幹事</a>
            </div>
          </div>
        </section>

        <section class="sitemap-card sitemap-card--photo">
          <img src="./assets/spaces/space-sanctuary.jpg?v=20261218r32" alt="L304 禮堂" class="sitemap-card__thumb" style="object-position:center 16%;" data-sitemap-station="2" />
          <div class="sitemap-card__body">
            <div class="sitemap-card__head">
              <h3 style="margin:0;font-size:1.08rem;">禮堂</h3>
              <button type="button" class="sitemap-3d-link" data-sitemap-station="2">3D 查看 ↗</button>
            </div>
            <div class="sitemap-links">
              <button type="button" class="sitemap-pill" data-sitemap-station="2" data-sitemap-view="theme-live" data-sitemap-loc="年度主題與主日午堂直播">年度主題及午堂直播</button>
              <button type="button" class="sitemap-pill" data-sitemap-station="2" data-sitemap-view="pastoral" data-sitemap-subtab="sermons" data-sitemap-loc="牧聲道 · 講道與靈修">崇拜講道紀錄</button>
              <button type="button" class="sitemap-pill" data-sitemap-station="2" data-sitemap-view="pastoral" data-sitemap-subtab="devotionals" data-sitemap-loc="牧聲道 · 講道與靈修">釋經靈修及文章</button>
              <button type="button" class="sitemap-pill" data-sitemap-station="2" data-sitemap-view="hymns" data-sitemap-loc="粉嶺堂原創詩歌">粉嶺堂原創詩歌</button>
            </div>
          </div>
        </section>

        <section class="sitemap-card sitemap-card--photo">
          <img src="./assets/spaces/space-library.jpg?v=20261218r32" alt="多功能活動室與教會圖書館" class="sitemap-card__thumb" style="object-position:center 62%;" data-sitemap-station="3" />
          <div class="sitemap-card__body">
            <div class="sitemap-card__head">
              <h3 style="margin:0;font-size:1.08rem;">活動室 · 圖書館</h3>
              <button type="button" class="sitemap-3d-link" data-sitemap-station="3">3D 查看 ↗</button>
            </div>
            <div class="sitemap-links">
              <button type="button" class="sitemap-pill" data-sitemap-station="3" data-sitemap-view="courses" data-sitemap-loc="學習資源">學習資源</button>
              <button type="button" class="sitemap-pill" data-sitemap-station="3" data-sitemap-view="fellowships" data-sitemap-loc="各團契及小組">各團契及小組</button>
              <a href="${BOOKING_SHEET_URL}" target="_blank" rel="noopener noreferrer" class="sitemap-pill">會友預約場地</a>
              <button type="button" class="sitemap-pill" data-sitemap-station="3" data-sitemap-view="links" data-sitemap-loc="主內連結">主內連結</button>
              <button type="button" class="sitemap-pill" data-sitemap-station="3" data-sitemap-view="about" data-sitemap-subtab="welcome" data-sitemap-loc="認識教會及聯絡牧者">認識教會及牧者</button>
            </div>
          </div>
        </section>
      </div>

      <h3 style="font-size:1.18rem;margin:0 0 0.55rem;">銘恩園服務中心</h3>
      <section class="sitemap-card" style="border-left:4px solid var(--accent-teal);">
        <div class="sitemap-card__body">
          <div class="sitemap-card__head">
            <h3 style="margin:0;font-size:1.08rem;">社區資源網絡 · 街坊活動</h3>
            <button type="button" class="sitemap-3d-link" style="color:var(--accent-teal);" data-sitemap-station="1">3D 查看 ↗</button>
          </div>
          <div class="sitemap-links">
            <button type="button" class="sitemap-pill" data-sitemap-station="1" data-sitemap-view="center-events" data-sitemap-loc="銘恩園服務中心 · 中心活動">中心活動海報</button>
            <button type="button" class="sitemap-pill" data-sitemap-station="1" data-sitemap-view="mingen" data-sitemap-loc="銘恩園服務中心">中心簡介及資料</button>
            <a href="${esc(c.church.mingEnCenterUrl)}" target="_blank" rel="noopener noreferrer" class="sitemap-pill">${FB_ICON_SVG}Facebook</a>
            <a href="${CENTER_IG_URL}" target="_blank" rel="noopener noreferrer" class="sitemap-pill sitemap-pill--ig">${IG_ICON_SVG}Instagram</a>
            <a href="https://wa.me/85254043245" target="_blank" rel="noopener noreferrer" class="sitemap-pill sitemap-pill--wa">${WA_ICON_SVG}中心社工</a>
          </div>
        </div>
      </section>`;
    return;
  }

  if (v === "mingen") {
    body.innerHTML = `${backBar}
      <h2 id="drawer-title">銘恩園服務中心 · 社區資源網絡</h2>
      <p style="color:var(--ink-secondary);">基督教銘恩堂粉嶺堂於祥華商場 L304 室開辦之社區服務中心，透過多元社區活動、長者及照顧者支援、興趣班及鄰舍關懷，服侍粉嶺區街坊。</p>
      <img src="./assets/spaces/space-entrance.jpg?v=20261216r19" alt="銘恩園服務中心門面及接待處" style="width:100%;border-radius:12px;border:1px solid var(--border-subtle);margin:0.8rem 0 1.25rem;" />
      <div class="giving-card" style="margin-bottom:1.2rem;">
        <h3 style="margin-bottom:0.45rem;">中心服務及聯絡資料</h3>
        <p style="margin-bottom:0.4rem;"><strong>地址：</strong>${esc(c.church.address)}</p>
        <p class="tabular" style="margin-bottom:1rem;"><strong>中心社工 WhatsApp：</strong><a href="https://wa.me/85254043245" target="_blank" rel="noopener noreferrer">5404 3245</a></p>
        <div class="btn-row">
          <a href="${esc(c.church.mingEnCenterUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn--facebook">${FB_ICON_SVG}Facebook 專頁</a>
          <a href="${CENTER_IG_URL}" target="_blank" rel="noopener noreferrer" class="btn btn--instagram">${IG_ICON_SVG}Instagram</a>
          <a href="https://wa.me/85254043245" target="_blank" rel="noopener noreferrer" class="btn btn--whatsapp">${WA_ICON_SVG}<span class="nowrap">WhatsApp 中心社工</span><span class="nowrap">（5404 3245）</span></a>
          <button type="button" class="btn btn--oak" data-open-view="center-events" data-open-loc="銘恩園服務中心 · 中心活動">查看「銘恩園服務中心」活動海報</button>
        </div>
      </div>
      <div class="giving-card">
        <h3 style="margin-bottom:0.55rem;">粉嶺站步行前往路線圖（檸檬小館旁）</h3>
        <a href="./assets/walking-guide-l304.jpg?v=20261222r77" target="_blank" rel="noopener noreferrer" title="點擊放大路線圖">
          <img src="./assets/walking-guide-l304.jpg?v=20261222r77" alt="由港鐵粉嶺站步行前往祥華商場三樓 L304 室路線圖" style="width:100%;max-width:520px;display:block;margin:0 auto;border-radius:12px;border:1px solid var(--border-subtle);" loading="lazy" />
        </a>
      </div>`;
    return;
  }

  if (v === "center-events") {
    const events = state.centerEvents;
    if (state.selectedCenterEventId) {
      const item = events.find((n) => String(n.id) === String(state.selectedCenterEventId));
      if (item) {
        const signupHref = item.formUrl || "https://wa.me/85254043245";
        const isWa = /wa\.me|whatsapp\.com/i.test(signupHref);
        body.innerHTML = `
          <div class="drawer-back-bar"><button type="button" class="btn btn--subtle" data-clear-ce="1">← 返回中心活動海報列表</button></div>
          ${item.date ? `<div class="card__date tabular">${esc(item.date)}</div>` : ""}
          <h2 id="drawer-title" style="margin-top:0.2rem;">${esc(item.title)}</h2>
          <div class="btn-row" style="margin-bottom:1rem;">
            <a href="${esc(signupHref)}" target="_blank" rel="noopener noreferrer" class="btn ${isWa ? "btn--whatsapp" : "btn--primary"}">${isWa ? WA_ICON_SVG + '<span class="nowrap">WhatsApp 中心社工報名</span><span class="nowrap">（5404 3245）</span>' : "填寫中心活動網上報名表格"}</a>
            <a href="${esc(c.church.mingEnCenterUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn--facebook">${FB_ICON_SVG}Facebook</a>
            <a href="${CENTER_IG_URL}" target="_blank" rel="noopener noreferrer" class="btn btn--instagram">${IG_ICON_SVG}Instagram</a>
          </div>
          <div class="giving-card reader-content">${item.html}</div>`;
        enhanceWhatsAppLinks(body);
        return;
      }
    }
    body.innerHTML = `${backBar}
      <h2 id="drawer-title" style="margin-bottom:0.9rem;">銘恩園服務中心 · 中心活動</h2>
      <div class="cards-grid" style="margin-bottom:1.25rem;">
        ${events.map((n) => {
          const cleanSum = (n.summary || "").trim();
          const showSum = cleanSum && cleanSum !== (n.title || "").trim();
          return `
          <article class="card">
            ${n.cover ? `<div class="card__media" style="cursor:pointer;" data-ceid="${esc(n.id)}"><img src="${esc(n.cover)}" alt="${esc(n.title)}" loading="lazy" /></div>` : ""}
            <div class="card__body">
              ${n.date ? `<div class="card__date tabular">${esc(n.date)}</div>` : ""}
              <h3 style="font-size:1.12rem;margin:0;">${esc(n.title)}</h3>
              ${showSum ? `<p style="font-size:0.9rem;color:var(--ink-secondary);margin:0;">${esc(cleanSum)}</p>` : ""}
              <button type="button" class="btn btn--oak" style="min-height:38px;padding:0.35rem 0.85rem;font-size:0.88rem;margin-top:auto;" data-ceid="${esc(n.id)}">查看海報及報名</button>
            </div>
          </article>`;
        }).join("")}
      </div>
      <div class="btn-row">
        <a href="${esc(c.church.mingEnCenterUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn--facebook">${FB_ICON_SVG}Facebook 專頁</a>
        <a href="${CENTER_IG_URL}" target="_blank" rel="noopener noreferrer" class="btn btn--instagram">${IG_ICON_SVG}Instagram</a>
        <a href="https://wa.me/85254043245" target="_blank" rel="noopener noreferrer" class="btn btn--whatsapp">${WA_ICON_SVG}<span class="nowrap">WhatsApp 中心社工</span><span class="nowrap">（5404 3245）</span></a>
      </div>`;
    return;
  }

  if (v === "bulletins") {
    const sub = state.bulletinSubtab;
    let content = "";
    if (sub === "pdf") {
      if (!state.bulletins.length) {
        content = `
          <div class="giving-card" style="text-align:center;padding:2rem 1.5rem;">
            <h3 style="margin-bottom:0.5rem;"><span class="nowrap">每週崇拜程序表</span><span class="nowrap">（保留最近一個月）</span></h3>
            <p style="color:var(--ink-secondary);max-width:460px;margin:0 auto 1.2rem;line-height:1.75;">
              本堂將於 <strong>2026 年 12 月 25 日聖誕感恩崇拜</strong>起上載最新崇拜程序表，網頁只保留最近一個月之程序表並會到期自動下架。
            </p>
            <button type="button" class="btn btn--oak" data-btab="schedule">查看各堂崇拜時間</button>
          </div>`;
      } else {
        const years = Array.from(new Set(state.bulletins.map((b) => b.year).filter(Boolean))).sort().reverse();
        const filtered = state.bulletins.filter((b) => state.selectedBulletinYear === "all" || b.year === state.selectedBulletinYear);
        const activeB = filtered.find((b) => String(b.id) === String(state.selectedBulletinId)) || filtered[0];
        content = `
          <p style="font-size:0.86rem;color:var(--ink-secondary);margin:0 0 0.85rem;">網頁只保留最近一個月之崇拜程序表，並會到期自動下架。</p>
          ${years.length > 1 ? `
            <div style="display:flex;flex-wrap:wrap;gap:0.4rem;margin-bottom:1rem;">
              <button type="button" class="chip chip--oak ${state.selectedBulletinYear === "all" ? "is-active" : ""}" data-byear="all">全部（${state.bulletins.length}）</button>
              ${years.map((y) => `<button type="button" class="chip chip--oak tabular ${state.selectedBulletinYear === y ? "is-active" : ""}" data-byear="${esc(y)}">${esc(y)} 年</button>`).join("")}
            </div>` : ""}
          <div class="bulletin-layout">
            <div class="bulletin-list">
              ${filtered.map((b) => `
                <button type="button" class="bulletin-item ${activeB && String(activeB.id) === String(b.id) ? "is-active" : ""}" data-bid="${esc(b.id)}">
                  <span style="font-weight:600;">${esc(b.title)}</span>
                  <span class="card__date tabular">${esc(b.date)}</span>
                </button>`).join("")}
            </div>
            <div class="bulletin-viewer">
              ${activeB ? `
                <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.6rem;margin-bottom:0.85rem;">
                  <div>
                    <h3 style="margin-bottom:0.1rem;">${esc(activeB.title)}</h3>
                    <span class="card__date tabular">發佈日期：${esc(activeB.date)}</span>
                  </div>
                  ${activeB.pdf ? `<a href="${esc(activeB.pdf)}" target="_blank" rel="noopener noreferrer" class="btn btn--primary">全螢幕打開 / 下載 PDF</a>` : ""}
                </div>
                ${activeB.pdf ? `
                  <object class="pdf-frame" data="${esc(activeB.pdf)}" type="application/pdf" aria-label="${esc(activeB.title)}">
                    <div style="padding:2rem;text-align:center;">
                      <p>請點擊下方按鈕直接全螢幕閱讀程序表 PDF：</p>
                      <a href="${esc(activeB.pdf)}" target="_blank" rel="noopener noreferrer" class="btn btn--primary">打開 ${esc(activeB.title)}</a>
                    </div>
                  </object>` : `<p>此期無 PDF 附檔。</p>`}
              ` : "<p>沒有程序表。</p>"}
            </div>
          </div>`;
      }
    } else if (sub === "schedule") {
      content = `
        <div class="giving-card" style="margin-bottom:1.15rem;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0.75rem;background:linear-gradient(90deg,#F4F7FF 0%,#FCF9F2 100%);border-left:4px solid var(--brand-navy);">
          <div>
            <h3 style="margin:0 0 0.15rem;font-size:1.05rem;">2027 崇拜時間單張（大字版 PDF）</h3>
            <p style="margin:0;font-size:0.88rem;color:var(--ink-secondary);">可直接打開查閱，或下載轉發親友。</p>
          </div>
          <div class="btn-row">
            <a href="./assets/rgcfl-worship-flyer-2027.pdf?v=20261218r41" target="_blank" rel="noopener noreferrer" class="btn btn--primary" style="min-height:44px;padding:0.4rem 0.95rem;">查看單張 PDF</a>
            <a href="./assets/rgcfl-worship-flyer-2027.pdf?v=20261218r41" download="基督教銘恩堂粉嶺堂-2027崇拜時間單張.pdf" class="btn btn--oak" style="min-height:44px;padding:0.4rem 0.95rem;">下載 PDF</a>
          </div>
        </div>
        <div class="worship-grid" style="margin-bottom:1.25rem;">
          ${c.worships.map((w) => `
            <article class="worship-card ${w.isLive ? "worship-card--featured" : ""}">
              <div class="worship-card__day">${esc(w.day)}</div>
              <h3 class="worship-card__name">${esc(w.name)}</h3>
              <div class="worship-card__time tabular">${esc(w.time)}</div>
              <p style="font-size:0.86rem;color:var(--ink-secondary);margin:0.4rem 0 0;">${esc(w.audience)} · ${esc(w.note)}</p>
            </article>`).join("")}
        </div>`;
    } else if (sub === "weather") {
      content = `
        <div class="giving-card">
          <h3 style="color:var(--brand-crimson);"><span class="nowrap">惡劣天氣聚會安排</span><br /><span class="nowrap">（八號風球／黑色暴雨）</span></h3>
          <ol style="padding-left:1.2rem;margin:0.8rem 0 0;display:grid;gap:0.65rem;">
            ${c.weatherRules.map((r) => `<li>${esc(r)}</li>`).join("")}
          </ol>
        </div>`;
    } else {
      content = `
        <div class="giving-card">
          <h3>信徒網上點到系統</h3>
          <p style="color:var(--ink-secondary);">歡迎粉嶺堂弟兄姊妹點擊下方按鈕進入網上崇拜點到系統登記出席：</p>
          <a href="${esc(MEMBER_CHECKIN_URL)}" target="_blank" rel="noopener noreferrer" class="btn btn--primary">打開「信徒網上點到系統」</a>
        </div>`;
    }

    body.innerHTML = `${backBar}
      <h2 id="drawer-title">崇拜程序表及聚會時間</h2>
      <div class="subtabs">
        <button type="button" class="chip ${sub === "pdf" ? "is-active" : ""}" data-btab="pdf">本週程序表</button>
        <button type="button" class="chip ${sub === "schedule" ? "is-active" : ""}" data-btab="schedule">各堂崇拜時間</button>
        <button type="button" class="chip ${sub === "weather" ? "is-active" : ""}" data-btab="weather">惡劣天氣指引</button>
        <button type="button" class="chip ${sub === "forms" ? "is-active" : ""}" data-btab="forms">信徒網上點到</button>
      </div>
      ${content}`;
    return;
  }

  if (v === "giving") {
    const g = c.giving;
    body.innerHTML = `
      <h2 id="drawer-title">奉獻方法（轉數快 FPS · 銀行轉帳 · 支票）</h2>
      <div style="display:grid;gap:1rem;margin-bottom:1.2rem;">
        <div class="giving-card">
          <div class="worship-card__day">方法一 · 轉數快（FPS）</div>
          <div class="copy-box tabular">
            <span>FPS 電話號碼：${esc(g.fpsId)}</span>
            <button type="button" class="copy-btn" onclick="copyTextValue('${esc((g.fpsId || "").replace(/\s+/g, ""))}','轉數快號碼')">複製號碼</button>
          </div>
          <p style="font-size:0.85rem;color:var(--ink-muted);margin:0;">${esc(g.fpsNote)}</p>
        </div>
        <div class="giving-card">
          <div class="worship-card__day">方法二 · ${esc(g.bankName)}</div>
          <p style="font-size:0.9rem;margin-bottom:0.35rem;">戶口名稱：<strong translate="no">${esc(g.bankAccountName)}</strong></p>
          <div class="copy-box tabular">
            <span>${esc(g.bankAccountNumber)}</span>
            <button type="button" class="copy-btn" onclick="copyTextValue('${esc(g.bankAccountNumber)}','東亞銀行戶口')">複製戶口</button>
          </div>
        </div>
        <div class="giving-card">
          <div class="worship-card__day">方法三 · 劃線支票</div>
          <div class="copy-box">
            <span>${esc(g.chequeTitle)}</span>
            <button type="button" class="copy-btn" onclick="copyTextValue('${esc(g.chequeTitle)}','支票抬頭')">複製抬頭</button>
          </div>
          <p style="font-size:0.85rem;color:var(--ink-muted);margin:0;">${esc(g.chequeNote)}</p>
        </div>
      </div>
      <div class="giving-card" style="background:var(--bg-linen);">
        <p style="margin-bottom:0.8rem;">${esc(g.recordReminder)}</p>
        <div class="btn-row">
          <a href="${esc(g.whatsappUrl || "https://wa.me/85255853794")}" target="_blank" rel="noopener noreferrer" class="btn btn--whatsapp">${WA_ICON_SVG}WhatsApp 入數紀錄（${esc(g.whatsappPhone || "5585 3794")}）</a>
          <a href="mailto:${esc(g.email || "gracechacc2021@gmail.com")}" class="btn btn--oak">電郵通知教會（${esc(g.email || "gracechacc2021@gmail.com")}）</a>
        </div>
      </div>`;
    return;
  }

  if (v === "news") {
    if (state.selectedNewsId) {
      const item = c.news.find((n) => String(n.id) === String(state.selectedNewsId));
      if (item) {
        body.innerHTML = `
          <div class="drawer-back-bar"><button type="button" class="btn btn--subtle" data-clear-news="1">← 返回活動消息列表</button></div>
          <div class="card__date tabular">${esc(item.date)}</div>
          <h2 id="drawer-title" style="margin-top:0.2rem;">${esc(item.title)}</h2>
          ${item.formUrl ? `<div style="margin-bottom:1rem;"><a href="${esc(item.formUrl)}" target="_blank" rel="noopener noreferrer" class="btn ${/wa\.me|whatsapp\.com/i.test(item.formUrl) ? "btn--whatsapp" : "btn--primary"}">${/wa\.me|whatsapp\.com/i.test(item.formUrl) ? WA_ICON_SVG + "經教會 WhatsApp 馬上報名" : "填寫網上報名表格"}</a></div>` : ""}
          <div class="giving-card reader-content">${item.html}</div>`;
        enhanceWhatsAppLinks(body);
        return;
      }
    }
    body.innerHTML = `
      <h2 id="drawer-title" style="margin-bottom:0.9rem;">最新消息及活動報名</h2>
      ${!c.news.length ? `
        <div class="giving-card" style="text-align:center;padding:1.8rem 1.4rem;">
          <p style="color:var(--ink-secondary);margin-bottom:0.95rem;">目前暫無近期活動海報，歡迎留意崇拜報告或 WhatsApp 教會幹事查詢。</p>
          <a href="${esc(c.church.whatsappUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn--whatsapp">${WA_ICON_SVG}WhatsApp 教會幹事（9659 6227）</a>
        </div>
      ` : `
      <div class="cards-grid">
        ${c.news.map((n) => {
          const cleanSum = (n.summary || "").trim();
          const showSum = cleanSum && cleanSum !== (n.title || "").trim();
          return `
          <article class="card">
            ${n.cover ? `<div class="card__media" style="cursor:pointer;" data-nid="${esc(n.id)}"><img src="${esc(n.cover)}" alt="${esc(n.title)}" loading="lazy" /></div>` : ""}
            <div class="card__body">
              ${n.date ? `<div class="card__date tabular">${esc(n.date)}</div>` : ""}
              <h3 style="font-size:1.12rem;margin:0;">${esc(n.title)}</h3>
              ${showSum ? `<p style="font-size:0.9rem;color:var(--ink-secondary);margin:0;">${esc(cleanSum)}</p>` : ""}
              <button type="button" class="btn btn--oak" style="min-height:38px;padding:0.35rem 0.85rem;font-size:0.88rem;margin-top:auto;" data-nid="${esc(n.id)}">查看海報及詳情</button>
            </div>
          </article>`;
        }).join("")}
      </div>`}`;
    return;
  }

  if (v === "theme-live") {
    const latestDate = c.sermons[0]?.date || "";
    const upcoming = c.sermons.filter((s) => s.date === latestDate).slice(0, 3);
    body.innerHTML = `
      <h2 id="drawer-title">${esc(c.church.annualThemeYear)} 年度主題：${esc(c.church.annualTheme)}</h2>
      <img src="./assets/theme-2027-banner.jpg" alt="2026尋根溯源至2027信仰突破義人發旺連貫長卷" style="width:100%;border-radius:12px;border:1px solid var(--oak-soft);margin-bottom:1.15rem;" />
      <div class="giving-card welcome-prose" style="margin-bottom:1.15rem;background:linear-gradient(180deg,#FFFFFF 0%,#FCF9F2 100%);">
        <h3 class="welcome-section-title" style="margin-top:0;">年題圖設計意念</h3>
        <p>延伸上一年在教會扎根的概念，在向右前進的路上，泥土中的根滋養了不少果實及花，象徵肢體的靈命成長。</p>
        <p><strong>「尋求突破」：</strong>由上年大樹扎根的土地大家向前邁進，而本來黑色的泥土過渡成為了波浪形、如雲層、樹冠的圖像，最後向上發展「發旺」變枝葉。</p>
        <p style="margin-bottom:0;"><strong>「義人發旺」：</strong>畫中路上一行的小人，均收穫了果子，象徵滿有生命力、不斷結果子，代表「義人發旺」；背後的三個大發光星星，則代表我們在神的院裏，顯明祂的榮耀。</p>
      </div>
      <div class="giving-card" style="margin-bottom:1.15rem;border-left:4px solid var(--oak-mid);">
        <div style="display:flex;justify-content:space-between;margin-bottom:0.55rem;font-weight:700;color:var(--oak-deep);">
          <span>最新崇拜講題預告</span><span class="tabular">${esc(latestDate)}</span>
        </div>
        ${upcoming.map((s) => `<p style="margin-bottom:0.45rem;"><strong>【${esc(s.service)}】〈${esc(s.title)}〉</strong> — ${esc(s.speaker)}（${esc(s.scripture)}）</p>`).join("")}
        <div style="background:var(--bg-linen);border-radius:10px;padding:0.85rem 1rem;margin-top:0.85rem;font-size:0.9rem;line-height:1.7;color:var(--ink-primary);">
          <strong style="color:var(--brand-navy);">📺 主日午堂實時直播溫馨提示：</strong><br />
          本堂僅於<strong>主日午堂（上午 10:30 – 11:45）</strong>提供實時網上直播，<strong>直播完結後影片將會收起，不設公開重播崇拜講道</strong>。如欲收看實時直播，歡迎先進入本堂 YouTube 頻道按<strong>「訂閱」</strong>並開啟通知！
        </div>
        <div class="btn-row" style="margin-top:1rem;">
          <a href="${esc(c.church.youtubeChannelUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn--primary">進入粉嶺堂 YouTube 頻道（訂閱收看直播）</a>
          ${state.bulletins.length
            ? `<button type="button" class="btn btn--oak" data-open-view="bulletins" data-open-loc="崇拜程序表及聚會時間">打開本週程序表 PDF</button>`
            : `<button type="button" class="btn btn--oak" data-sitemap-station="1" data-sitemap-view="bulletins" data-sitemap-subtab="schedule" data-sitemap-loc="崇拜程序表及聚會時間">查看各堂崇拜時間</button>`}
        </div>
      </div>`;
    return;
  }

  if (v === "pastoral") {
    const needDevotionals = state.pastoralSubtab === "devotionals" || (state.pastoralSubtab === "article" && Boolean(state.selectedArticleId));
    if (needDevotionals) {
      if (!state.devotionals) {
        body.innerHTML = `${backBar}<h2 id="drawer-title">牧聲道 — 講道與靈修</h2><div class="giving-card" style="text-align:center;padding:2rem 1.4rem;color:var(--ink-secondary);">正在載入釋經靈修資料庫，請稍候…</div>`;
      }
      try {
        await ensureDevotionals();
      } catch (e) {
        body.innerHTML = `${backBar}<h2 id="drawer-title">牧聲道 — 講道與靈修</h2><div class="giving-card" style="text-align:center;padding:2rem 1.4rem;"><p style="color:var(--ink-secondary);margin-bottom:1rem;">訊號較弱，暫時未能載入靈修資料庫。</p><button type="button" class="btn btn--primary" data-ptab="devotionals">再試一次</button></div>`;
        return;
      }
    }
    if (state.pastoralSubtab === "article" && state.selectedArticleId && state.devotionals) {
      const idx = state.devotionals.items.findIndex((i) => String(i.id) === String(state.selectedArticleId));
      const item = state.devotionals.items[idx];
      if (item) {
        body.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;margin-bottom:0.85rem;">
            <div>${item.tags.map((t) => `<span class="tag-pill">${esc(t)}</span>`).join("")}</div>
            <button type="button" class="btn btn--subtle" data-ptab="devotionals">← 返回靈修及文章列表</button>
          </div>
          <div class="giving-card">
            <div class="card__date tabular">${esc(item.date)}</div>
            <h2 id="drawer-title" style="margin-top:0.2rem;">${esc(item.title)}</h2>
            <div class="reader-content">${item.html}</div>
            ${item.youtubeIds && item.youtubeIds.length ? `<div style="margin-top:1rem;"><a href="https://www.youtube.com/watch?v=${encodeURIComponent(item.youtubeIds[0])}" target="_blank" rel="noopener noreferrer" class="btn btn--oak" style="min-height:38px;padding:0.3rem 0.85rem;font-size:0.86rem;">在 YouTube 打開影片 ↗</a></div>` : ""}
          </div>`;
        enhanceWhatsAppLinks(body);
        return;
      }
    }

    const sub = state.pastoralSubtab === "devotionals" ? "devotionals" : "sermons";
    if (sub === "sermons") {
      const sRes = buildSermonTableHtml();
      const sYears = Array.from(new Set(state.core.sermons.map((s) => (s.date || "").slice(0, 4)).filter((y) => /^\d{4}$/.test(y)))).sort().reverse();
      const sServices = Array.from(new Set(state.core.sermons.map((s) => s.service).filter(Boolean)));
      body.innerHTML = `${backBar}
        <h2 id="drawer-title">牧聲道 — 講道與靈修</h2>
        <div class="subtabs">
          <button type="button" class="chip is-active" data-ptab="sermons">崇拜講道紀錄</button>
          <button type="button" class="chip" data-ptab="devotionals">釋經靈修及文章</button>
        </div>
        <div class="toolbar">
          <input id="sermon-search" type="search" class="search-input" placeholder="搜尋講題、講員、經文或日期…" value="${esc(state.sermonQuery)}" />
          <select id="sermon-sort" class="select-input" aria-label="講道排序">
            <option value="newest" ${state.sermonSort === "newest" ? "selected" : ""}>最新至最舊</option>
            <option value="oldest" ${state.sermonSort === "oldest" ? "selected" : ""}>最舊至最新</option>
          </select>
          <select id="sermon-year" class="select-input" aria-label="按年份篩選">
            <option value="all">全部年份</option>
            ${sYears.map((y) => `<option value="${esc(y)}" ${state.sermonYear === y ? "selected" : ""}>${esc(y)} 年</option>`).join("")}
          </select>
          <select id="sermon-service" class="select-input" aria-label="按堂別篩選">
            <option value="all" ${state.sermonService === "all" ? "selected" : ""}>全部堂別</option>
            <option value="成人崇拜" ${state.sermonService === "成人崇拜" ? "selected" : ""}>成人崇拜</option>
            <option value="青年崇拜" ${state.sermonService === "青年崇拜" ? "selected" : ""}>青年崇拜</option>
            <option value="節期崇拜" ${state.sermonService === "節期崇拜" ? "selected" : ""}>節期崇拜</option>
          </select>
          <span id="sermon-count-lbl" class="tabular" style="font-size:0.86rem;color:var(--ink-secondary);">顯示 ${sRes.count} 項</span>
        </div>
        <div id="sermon-results-box">${sRes.html}</div>`;
    } else {
      const dRes = buildDevotionalListHtml();
      const devItemsOnly = state.devotionals.items.filter((it) => it.kind !== "course");
      const dYears = Array.from(new Set(devItemsOnly.map((it) => getDevotionalEffectiveYear(it)).filter((y) => /^\d{4}$/.test(y)))).sort().reverse();
      const devOnlySeries = state.devotionals.series.filter((sr) => sr.kind !== "course");
      body.innerHTML = `${backBar}
        <h2 id="drawer-title">牧聲道 — 講道與靈修</h2>
        <div class="subtabs">
          <button type="button" class="chip" data-ptab="sermons">崇拜講道紀錄</button>
          <button type="button" class="chip is-active" data-ptab="devotionals">釋經靈修及文章</button>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:0.4rem;margin-bottom:0.85rem;">
          <button type="button" class="chip chip--oak ${state.devotionalCategory === "all" ? "is-active" : ""}" data-dev-cat="all">全部類別</button>
          ${DEVOTIONAL_CATEGORIES.map((cat) => `<button type="button" class="chip chip--oak ${state.devotionalCategory === cat ? "is-active" : ""}" data-dev-cat="${esc(cat)}">${esc(cat)}</button>`).join("")}
        </div>
        <div class="toolbar">
          <input id="dev-search" type="search" class="search-input" placeholder="搜尋靈修標題或經文…" value="${esc(state.devotionalQuery)}" />
          <select id="dev-sort" class="select-input" aria-label="靈修排序">
            <option value="newest" ${state.devotionalSort === "newest" ? "selected" : ""}>最新至最舊</option>
            <option value="oldest" ${state.devotionalSort === "oldest" ? "selected" : ""}>最舊至最新</option>
          </select>
          <select id="dev-year" class="select-input" aria-label="按年份篩選">
            <option value="all">全部年份</option>
            ${dYears.map((y) => `<option value="${esc(y)}" ${state.devotionalYear === y ? "selected" : ""}>${esc(y)} 年</option>`).join("")}
          </select>
          <select id="series-select" class="select-input" aria-label="按靈修系列篩選">
            <option value="all">全部系列</option>
            ${devOnlySeries.map((sr) => `<option value="${esc(sr.name)}" ${sr.name === state.devotionalSeries ? "selected" : ""}>${esc(sr.name)}</option>`).join("")}
          </select>
          <span id="dev-count-lbl" class="tabular" style="font-size:0.86rem;color:var(--ink-secondary);">顯示 ${dRes.count} 項</span>
        </div>
        <div id="dev-results-box">${dRes.html}</div>`;
    }
    return;
  }

  if (v === "hymns") {
    body.innerHTML = `
      <h2 id="drawer-title">粉嶺堂原創詩歌</h2>
      <p style="color:var(--ink-secondary);margin-bottom:1.2rem;">本堂弟兄姊妹創作之原創敬拜詩歌（點擊影片封面即可直接試聽，系統會自動暫停背景音樂）：</p>
      <div style="display:grid;gap:1.15rem;">
        ${c.hymns.map((h) => `
          <article class="giving-card">
            <h3 style="margin-bottom:0.65rem;">${esc(h.title)}</h3>
            ${h.youtubeId ? `
              <div class="course-card__thumb-wrap" style="border-radius:10px;overflow:hidden;margin-bottom:0.85rem;" data-play-yt="${esc(h.youtubeId)}" data-play-title="${esc(h.title)}" role="button" tabindex="0" aria-label="播放詩歌：${esc(h.title)}">
                <img class="course-card__thumb" src="https://i.ytimg.com/vi/${esc(h.youtubeId)}/hqdefault.jpg" alt="${esc(h.title)}" loading="lazy" />
                <div class="course-card__play">
                  <span class="course-card__play-badge" aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
                  </span>
                </div>
              </div>` : ""}
            <div class="btn-row" style="margin-bottom:0.75rem;">
              ${h.youtubeId ? `<a href="https://www.youtube.com/watch?v=${encodeURIComponent(h.youtubeId)}" target="_blank" rel="noopener noreferrer" class="btn btn--subtle" style="min-height:36px;padding:0.25rem 0.8rem;font-size:0.85rem;">YouTube 觀看 ↗</a>` : ""}
              ${(h.pdfs || []).map((p, i) => `<a href="${esc(p)}" target="_blank" rel="noopener noreferrer" class="btn btn--oak" style="min-height:36px;padding:0.25rem 0.8rem;font-size:0.85rem;">琴譜 PDF ${h.pdfs.length > 1 ? i + 1 : ""}</a>`).join("")}
              ${(h.images || []).map((im, i) => `<a href="${esc(im)}" target="_blank" rel="noopener noreferrer" class="btn btn--subtle" style="min-height:36px;padding:0.25rem 0.8rem;font-size:0.85rem;">歌譜圖 ${h.images.length > 1 ? i + 1 : ""}</a>`).join("")}
            </div>
            <details style="background:var(--bg-linen);padding:0.7rem 0.95rem;border-radius:8px;">
              <summary style="cursor:pointer;font-weight:600;color:var(--brand-navy);">展開歌詞</summary>
              <pre style="white-space:pre-wrap;font-family:var(--font-sans);margin:0.7rem 0 0;">${esc(h.lyrics)}</pre>
            </details>
          </article>`).join("")}
      </div>`;
    return;
  }

  if (v === "courses") {
    if (!state.devotionals) {
      body.innerHTML = `${backBar}<h2 id="drawer-title">學習資源</h2><div class="giving-card" style="text-align:center;padding:2rem 1.4rem;color:var(--ink-secondary);">正在載入學習資源資料庫，請稍候…</div>`;
    }
    try {
      await ensureDevotionals();
    } catch (e) {
      body.innerHTML = `${backBar}<h2 id="drawer-title">學習資源</h2><div class="giving-card" style="text-align:center;padding:2rem 1.4rem;"><p style="color:var(--ink-secondary);margin-bottom:1rem;">訊號較弱，暫時未能載入學習資源資料庫。</p><button type="button" class="btn btn--primary" data-open-view="courses" data-open-loc="學習資源">再試一次</button></div>`;
      return;
    }
    const sub = state.librarySubtab;
    const courseSeries = state.devotionals.series.filter((sr) => sr.kind === "course");

    if (sub === "lesson" && state.selectedCourseLessonId) {
      const lesson = state.devotionals.items.find((i) => String(i.id) === String(state.selectedCourseLessonId));
      if (lesson) {
        body.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;margin-bottom:0.85rem;">
            <div>${lesson.tags.map((t) => `<span class="tag-pill">${esc(t)}</span>`).join("")}</div>
            <button type="button" class="btn btn--subtle" data-ltab="series-list">← 返回課程集數列表</button>
          </div>
          <div class="giving-card">
            <div class="card__date tabular">${esc(lesson.date)}</div>
            <h2 id="drawer-title" style="margin-top:0.2rem;">${esc(lesson.title)}</h2>
            <div class="reader-content">${lesson.html}</div>
          </div>`;
        enhanceWhatsAppLinks(body);
        return;
      }
    }

    if (sub === "series-list" && state.selectedCourseSeries) {
      const srName = state.selectedCourseSeries;
      const lessons = state.devotionals.items.filter(
        (it) => it.kind === "course" && (it.tags || []).includes(srName)
      );
      body.innerHTML = `
        <div class="drawer-back-bar">
          <button type="button" class="btn btn--subtle" data-ltab="series">← 返回學習資源</button>
        </div>
        <h2 id="drawer-title" style="margin-bottom:1rem;">${esc(srName)}</h2>
        <div class="worship-grid" style="grid-template-columns:repeat(auto-fit,minmax(290px,1fr));">
          ${lessons.map((it) => {
            const ytId = it.youtubeIds && it.youtubeIds.length ? it.youtubeIds[0] : "";
            if (ytId) {
              return `
              <article class="course-card">
                <div class="course-card__thumb-wrap" data-play-yt="${esc(ytId)}" data-play-title="${esc(it.title)}" role="button" tabindex="0" aria-label="播放影片：${esc(it.title)}">
                  <img class="course-card__thumb" src="https://i.ytimg.com/vi/${esc(ytId)}/hqdefault.jpg" alt="${esc(it.title)}" loading="lazy" />
                  <div class="course-card__play">
                    <span class="course-card__play-badge" aria-hidden="true">
                      <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
                    </span>
                  </div>
                </div>
                <div class="course-card__body">
                  <div class="card__date tabular" style="margin-bottom:0.2rem;">${esc(it.date)}</div>
                  <h3 style="font-size:1.06rem;margin:0;line-height:1.4;">${esc(it.title)}</h3>
                  ${it.excerpt ? `<div style="margin-top:0.65rem;"><button type="button" class="btn btn--subtle" style="min-height:36px;padding:0.2rem 0.75rem;font-size:0.84rem;" data-cid="${esc(it.id)}">閱讀文字筆記</button></div>` : ""}
                </div>
              </article>`;
            }
            return `
              <article class="course-card">
                <div class="course-card__body">
                  <div class="card__date tabular" style="margin-bottom:0.2rem;">${esc(it.date)}</div>
                  <h3 style="font-size:1.06rem;margin:0 0 0.65rem;line-height:1.4;">${esc(it.title)}</h3>
                  <div style="margin-top:auto;"><button type="button" class="btn btn--oak" style="min-height:38px;padding:0.25rem 0.85rem;font-size:0.86rem;" data-cid="${esc(it.id)}">閱讀內容</button></div>
                </div>
              </article>`;
          }).join("")}
        </div>`;
      return;
    }

    const filteredCourseSeries = courseSeries.filter(
      (sr) => state.courseCategory === "all" || classifyCourseSeries(sr.name) === state.courseCategory
    );
    body.innerHTML = `${backBar}
      <h2 id="drawer-title">學習資源</h2>
      <div class="subtabs">
        <button type="button" class="chip ${sub === "series" ? "is-active" : ""}" data-ltab="series">神學及聖經課程</button>
        <button type="button" class="chip ${sub === "guide" ? "is-active" : ""}" data-ltab="guide">實體圖書館借閱方法</button>
      </div>
      ${sub === "guide" ? `
        <div class="giving-card" style="margin-bottom:1.1rem;">
          <h3>粉嶺堂圖書館借閱書藏方法</h3>
          <p style="color:var(--ink-secondary);margin-bottom:0.9rem;">活動室右牆設有開放式神學、釋經及信徒培育書架，歡迎弟兄姊妹按以下步驟借閱及歸還：</p>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:1rem;margin-bottom:1rem;">
            <div style="background:var(--bg-linen);padding:1rem 1.1rem;border-radius:10px;border-left:4px solid var(--brand-navy);">
              <h4 style="margin:0 0 0.55rem;color:var(--brand-navy);">借閱方法</h4>
              <ol style="margin:0;padding-left:1.25rem;display:grid;gap:0.42rem;line-height:1.65;">
                <li>會友選取借閱書籍（每次最多借 <strong>3 本書</strong>）</li>
                <li>在<strong>借還格</strong>取借書記錄冊</li>
                <li>在冊上填妥姓名、借書日期、索書號及書名等資料（每本借<strong>兩星期</strong>）</li>
                <li>完成借閱</li>
              </ol>
            </div>
            <div style="background:var(--bg-linen);padding:1rem 1.1rem;border-radius:10px;border-left:4px solid var(--oak-mid);">
              <h4 style="margin:0 0 0.55rem;color:var(--oak-deep);">還書方法</h4>
              <ol style="margin:0;padding-left:1.25rem;display:grid;gap:0.42rem;line-height:1.65;">
                <li>將書籍放於<strong>借還格</strong></li>
                <li>若有遲還罰款，自行放入罰款箱（遲還<strong>每日 1 元</strong>）</li>
                <li>完成還書</li>
              </ol>
            </div>
          </div>
          <p style="font-size:0.9rem;color:var(--ink-secondary);margin-bottom:0.9rem;">如有疑問可聯絡鍾振華傳道。</p>
          ${c.resources.libraryGuideImage ? `<img src="${esc(c.resources.libraryGuideImage)}" alt="教會圖書館借閱書藏方法海報" style="width:100%;border-radius:10px;border:1px solid var(--border-subtle);" loading="lazy" />` : ""}
        </div>
      ` : `
        <div style="display:flex;flex-wrap:wrap;gap:0.42rem;margin-bottom:0.45rem;">
          ${COURSE_CATEGORIES.map((cat) => {
            const cnt = courseSeries.filter((sr) => classifyCourseSeries(sr.name) === cat).length;
            return `<button type="button" class="chip chip--oak ${state.courseCategory === cat ? "is-active" : ""}" data-course-cat="${esc(cat)}">${esc(cat)}（${cnt}）</button>`;
          }).join("")}
        </div>
        <div style="margin-bottom:1.1rem;">
          <button type="button" class="chip chip--oak ${state.courseCategory === "all" ? "is-active" : ""}" data-course-cat="all">全部系列（${courseSeries.length}）</button>
        </div>
        <div class="worship-grid">
          ${filteredCourseSeries.map((sr) => {
            const firstLesson = state.devotionals.items.find(
              (it) => it.kind === "course" && (it.tags || []).includes(sr.name) && it.youtubeIds && it.youtubeIds.length
            );
            const ytId = firstLesson ? firstLesson.youtubeIds[0] : "";
            const srTitleHtml = esc(sr.name).replace(/妥拉/g, '<span class="nowrap">妥拉</span>');
            return `
            <article class="course-card">
              ${ytId ? `
                <div class="course-card__thumb-wrap" data-pick-series="${esc(sr.name)}">
                  <img class="course-card__thumb" src="https://i.ytimg.com/vi/${esc(ytId)}/hqdefault.jpg" alt="${esc(sr.name)}" loading="lazy" />
                  <div class="course-card__play">
                    <span class="course-card__play-badge" aria-hidden="true">
                      <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
                    </span>
                  </div>
                </div>` : `
                <div class="course-card__fallback" data-pick-series="${esc(sr.name)}" role="button" tabindex="0" aria-label="閱讀文字課程：${esc(sr.name)}">
                  <svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
                  <span>文字研讀課程</span>
                </div>`}
              <div class="course-card__body">
                <div class="worship-card__day">${esc(classifyCourseSeries(sr.name))}</div>
                <h3 class="worship-card__name" style="margin-bottom:0.4rem;">${srTitleHtml}</h3>
                <div style="display:flex;justify-content:space-between;align-items:center;margin-top:auto;padding-top:0.55rem;gap:0.5rem;">
                  <span class="tabular" style="font-size:0.84rem;color:var(--ink-secondary);">共 ${sr.count || 1} 課</span>
                  <button type="button" class="btn btn--oak" style="min-height:38px;padding:0.25rem 0.85rem;font-size:0.86rem;" data-pick-series="${esc(sr.name)}">${ytId ? "進入觀看" : "進入閱讀"}</button>
                </div>
              </div>
            </article>`;
          }).join("")}
        </div>
      `}`;
    return;
  }

  if (v === "booking") {
    body.innerHTML = `
      <h2 id="drawer-title">會友預約場地</h2>
      <div class="giving-card" style="border-left:4px solid var(--brand-navy);">
        <p style="color:var(--ink-secondary);margin-bottom:1.1rem;">本系統供已註冊及批核之粉嶺堂弟兄姊妹及同工網上預約教會房間／場地，請點擊下方按鈕前往登入使用：</p>
        <div class="btn-row" style="margin-bottom:0.85rem;">
          <a href="${esc(BOOKING_SHEET_URL)}" target="_blank" rel="noopener noreferrer" class="btn btn--primary">打開「會友場地預約系統」</a>
          <a href="${esc(c.church.whatsappUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn--whatsapp">${WA_ICON_SVG}WhatsApp 幹事查詢</a>
        </div>
        <p style="font-size:0.86rem;color:var(--ink-muted);margin:0;">如未註冊或需查詢特別場地安排，歡迎聯絡教會幹事（9659 6227）。</p>
      </div>`;
    return;
  }

  if (v === "fellowships") {
    body.innerHTML = `
      <h2 id="drawer-title">各團契及小組</h2>
      <p style="color:var(--ink-secondary);margin-bottom:1.1rem;">歡迎按年齡層或生活階段加入團契及小組，彼此同行守望：</p>
      <div class="table-wrap" style="margin-bottom:1.25rem;">
        <table class="data-table">
          <thead><tr><th>團契／小組名稱</th><th>牧養對象</th></tr></thead>
          <tbody>${c.fellowships.map((f) => `<tr><td><strong>${esc(f.name)}</strong></td><td>${esc(f.audience)}</td></tr>`).join("")}</tbody>
        </table>
      </div>
      <div class="btn-row">
        <a href="${esc(c.church.whatsappUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn--whatsapp">${WA_ICON_SVG}WhatsApp 查詢加入團契（9659 6227）</a>
      </div>`;
    return;
  }

  if (v === "links") {
    body.innerHTML = `
      <h2 id="drawer-title">主內連結</h2>
      <p style="color:var(--ink-secondary);margin-bottom:1.2rem;">基督教銘恩堂各姊妹堂會及合作主內機構網站：</p>
      <h3 class="welcome-section-title" style="margin-top:0.2rem;">各姊妹堂會</h3>
      <div class="article-list" style="margin-bottom:1.5rem;">
        ${c.sisterChurches.map((s) => {
          const isFb = /facebook\.com/i.test(s.url || "");
          return `
          <div class="article-row">
            <strong>${esc(s.name)}</strong>
            <a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer" class="btn ${isFb ? "btn--facebook" : "btn--oak"}" style="min-height:38px;padding:0.3rem 0.85rem;">${isFb ? FB_ICON_SVG + "前往 Facebook" : "前往堂會網頁"}</a>
          </div>`;
        }).join("")}
      </div>
      <h3 class="welcome-section-title">主內機構連結</h3>
      <div class="article-list">
        ${c.resources.ministryLinks.map((m) => {
          const isFb = /facebook\.com/i.test(m.url || "");
          return `
          <div class="article-row">
            <div><strong>${esc(m.name)}</strong><div style="font-size:0.86rem;color:var(--ink-secondary);">${esc(m.desc)}</div></div>
            <a href="${esc(m.url)}" target="_blank" rel="noopener noreferrer" class="btn ${isFb ? "btn--facebook" : "btn--oak"}" style="min-height:38px;padding:0.3rem 0.85rem;">${isFb ? FB_ICON_SVG + "前往 Facebook" : "前往網站"}</a>
          </div>`;
        }).join("")}
      </div>`;
    return;
  }

  // Default: "about" (認識粉嶺堂 / 聚會地址及交通地圖)
  const asub = state.aboutSubtab === "map" ? "map" : "welcome";
  body.innerHTML = `
    <h2 id="drawer-title">${asub === "map" ? "聚會地址及交通地圖" : "認識粉嶺堂 · 牧者歡迎辭及同工團隊"}</h2>
    <div class="subtabs">
      <button type="button" class="chip ${asub === "welcome" ? "is-active" : ""}" data-atab="welcome">牧者歡迎辭及異象</button>
      <button type="button" class="chip ${asub === "map" ? "is-active" : ""}" data-atab="map">前往地圖及聯絡同工</button>
    </div>
    ${asub === "welcome" ? `
      <div class="giving-card welcome-prose">
        <h3 class="welcome-section-title" style="margin-top:0;">牧者歡迎辭</h3>
        <p><strong>歡迎您來到基督教銘恩堂粉嶺堂！</strong>我是堂主任<strong>鄭才之牧師</strong>，謹代表本堂全體同工及弟兄姊妹，誠摯歡迎您認識我們。</p>
        <p>本堂自 <strong>2002 年</strong>起扎根粉嶺區，致力服侍社區街坊及牧養不同年齡層的會眾。教會位於<strong>粉嶺祥華商場 3 樓 L304 室</strong>，逢<strong>星期五、星期六及主日</strong>均設有不同時段及對象的崇拜聚會，誠邀您與親友一同參與，親身體驗基督的愛與群體的溫暖。</p>

        <div style="background:var(--bg-linen);padding:1.15rem 1.25rem;border-radius:10px;border-left:4px solid var(--oak-mid);margin:1.2rem 0;">
          <h3 style="margin-bottom:0.45rem;color:var(--brand-navy);">本堂使命宣言</h3>
          <p style="margin:0;font-weight:500;">「在神所託付的社區內，建立一個有耶穌基督生命的門徒群體，透過聖經教導、愛心服侍和門徒訓練，改變生命，為基督耶穌不斷衍生更多屬祂的門徒，靠著聖靈彰顯神國的福音。」</p>
        </div>

        <h3 class="welcome-section-title">教牧同工團隊</h3>
        <div class="table-wrap" style="margin-bottom:1.25rem;">
          <table class="data-table">
            <thead>
              <tr>
                <th style="width:26%;">同工及職銜</th>
                <th style="width:28%;">負責部門</th>
                <th style="width:46%;">主要牧養及服侍對象</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <strong>鄭才之牧師</strong>
                  <div style="font-size:0.84rem;color:var(--ink-secondary);line-height:1.45;margin-top:0.15rem;"><span class="nowrap">堂主任、聯會董事</span><br /><span class="nowrap">執事會主席</span></div>
                </td>
                <td>關顧部</td>
                <td style="line-height:1.55;"><span class="nowrap">初婚、在職人士、男士、金齡夫婦</span><br /><span class="nowrap">全教會會眾及教會禮儀</span></td>
              </tr>
              <tr>
                <td>
                  <strong>廖坤儀傳道</strong>
                  <div style="font-size:0.84rem;color:var(--ink-secondary);line-height:1.45;margin-top:0.15rem;"><span class="nowrap">中心主任</span></div>
                </td>
                <td style="line-height:1.55;"><span class="nowrap">宣教部、教會行政</span><br /><span class="nowrap">銘恩園服務中心</span></td>
                <td style="line-height:1.55;"><span class="nowrap">初婚、在職人士</span><br /><span class="nowrap">社區人士及神學生督導</span></td>
              </tr>
              <tr>
                <td><strong>鍾振華傳道</strong></td>
                <td><span class="nowrap">基教部、總務部</span></td>
                <td>夫婦</td>
              </tr>
              <tr>
                <td><strong>楊寶琪傳道</strong></td>
                <td>傳道部</td>
                <td style="line-height:1.55;"><span class="nowrap">長者、智障人士、</span><span class="nowrap">兒童與家長、婦女</span></td>
              </tr>
              <tr>
                <td><strong>蕭浩文傳道</strong></td>
                <td><span class="nowrap">青少年事工部、敬拜部</span></td>
                <td style="line-height:1.55;"><span class="nowrap">青少年、基督少年軍、</span><span class="nowrap">校園事工</span></td>
              </tr>
            </tbody>
          </table>
        </div>

        <h3 class="welcome-section-title">行政及中心同工</h3>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>同工姓名</th><th>崗位及事奉範疇</th></tr></thead>
            <tbody>
              <tr><td><strong>馮金雪</strong></td><td>高級幹事（會計）</td></tr>
              <tr><td><strong>袁玉麟</strong></td><td>幹事（行政）</td></tr>
              <tr><td><strong>王小雯</strong></td><td>福音幹事（兒童、長者）</td></tr>
              <tr><td><strong>余景浚</strong></td><td>中心社工</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    ` : `
      <div class="giving-card" style="margin-bottom:1rem;">
        <p style="font-weight:700;font-size:1.06rem;margin-bottom:0.35rem;">${esc(c.church.address)}</p>
        <p style="color:var(--ink-secondary);margin-bottom:1rem;">港鐵粉嶺站 A2 出口，沿行人天橋步行約 5 分鐘直達祥華商場 3 樓。</p>
        <div class="btn-row">
          <a href="${esc(c.church.googleMapsUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn--primary">Google 地圖導航</a>
          <a href="${esc(c.church.whatsappUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn--whatsapp">${WA_ICON_SVG}WhatsApp 查詢（9659 6227）</a>
        </div>
      </div>
      <div class="giving-card" style="margin-bottom:1rem;">
        <h3 style="margin-bottom:0.55rem;">粉嶺站步行前往路線圖（祥華商場三樓 L304 室，檸檬小館旁）</h3>
        <a href="./assets/walking-guide-l304.jpg?v=20261222r77" target="_blank" rel="noopener noreferrer" title="點擊放大路線圖">
          <img src="./assets/walking-guide-l304.jpg?v=20261222r77" alt="由港鐵粉嶺站步行前往祥華商場三樓 L304 室路線圖" style="width:100%;max-width:520px;display:block;margin:0 auto;border-radius:12px;border:1px solid var(--border-subtle);" loading="lazy" />
        </a>
      </div>
      <iframe title="粉嶺祥華商場地圖" src="https://maps.google.com/maps?q=%E7%B2%89%E5%B6%BA%E7%A5%A5%E8%8F%AF%E5%95%86%E5%A0%B4&t=&z=16&ie=UTF8&iwloc=&output=embed" style="width:100%;height:340px;border:0;border-radius:12px;" loading="lazy"></iframe>
    `}`;
}

function classifySermonService(serviceStr) {
  const s = (serviceStr || "").trim();
  if (/青年|青崇/.test(s)) return "青年崇拜";
  if (/復活|受苦|聖週|聖誕|新春|感恩|佈道|週年|受浸|節期|晚會/.test(s)) return "節期崇拜";
  return "成人崇拜";
}

function buildSermonTableHtml() {
  const q = state.sermonQuery.trim().toLowerCase();
  const list = state.core.sermons
    .filter((s) => {
      if (state.sermonYear !== "all" && !(s.date || "").startsWith(state.sermonYear)) return false;
      if (state.sermonService !== "all" && classifySermonService(s.service) !== state.sermonService) return false;
      if (q && !`${s.date} ${s.service} ${s.speaker} ${s.title} ${s.scripture}`.toLowerCase().includes(q)) return false;
      return true;
    })
    .slice()
    .sort((a, b) => state.sermonSort === "oldest" ? (a.date || "").localeCompare(b.date || "") : (b.date || "").localeCompare(a.date || ""));
  const per = 20;
  const pages = Math.max(1, Math.ceil(list.length / per));
  if (state.sermonPage > pages) state.sermonPage = 1;
  const slice = list.slice((state.sermonPage - 1) * per, state.sermonPage * per);
  return {
    count: list.length,
    html: `
      <div class="table-wrap">
        <table class="data-table data-table--sermons">
          <thead><tr><th>日期</th><th>堂次</th><th>講員</th><th class="col-title">講題</th><th class="col-scripture">經文</th></tr></thead>
          <tbody>${slice.map((s) => `
            <tr>
              <td class="tabular" style="white-space:nowrap;">${esc(s.date)}</td>
              <td style="white-space:nowrap;">${esc(s.service)}</td>
              <td style="white-space:nowrap;">${esc(s.speaker)}</td>
              <td class="col-title"><strong>${esc(s.title)}</strong></td>
              <td class="col-scripture">${esc(s.scripture)}</td>
            </tr>`).join("")}</tbody>
        </table>
      </div>
      ${pages > 1 ? `<div class="pagination"><button type="button" class="btn btn--subtle" data-spage="${state.sermonPage - 1}" ${state.sermonPage <= 1 ? "disabled" : ""}>上一頁</button><span class="tabular">第 ${state.sermonPage} / ${pages} 頁</span><button type="button" class="btn btn--subtle" data-spage="${state.sermonPage + 1}" ${state.sermonPage >= pages ? "disabled" : ""}>下一頁</button></div>` : ""}`
  };
}

function getDevotionalEffectiveYear(it) {
  for (const tg of it.tags || []) {
    const m = String(tg).match(/\b(20\d{2})|^(20\d{2})/);
    if (m) return m[1] || m[2];
  }
  return (it.date || "").slice(0, 4);
}

function buildDevotionalListHtml() {
  const q = state.devotionalQuery.trim().toLowerCase();
  const sr = state.devotionalSeries;
  const cat = state.devotionalCategory;
  const yr = state.devotionalYear;
  const list = state.devotionals.items
    .filter(
      (it) =>
        it.kind !== "course" &&
        (cat === "all" || classifyDevotionalItem(it) === cat) &&
        (yr === "all" || getDevotionalEffectiveYear(it) === yr) &&
        (sr === "all" || it.tags.includes(sr)) &&
        (!q || `${it.title} ${it.tags.join(" ")} ${it.excerpt}`.toLowerCase().includes(q))
    )
    .slice()
    .sort((a, b) => state.devotionalSort === "oldest" ? (a.date || "").localeCompare(b.date || "") : (b.date || "").localeCompare(a.date || ""));
  const per = 14;
  const pages = Math.max(1, Math.ceil(list.length / per));
  if (state.devotionalPage > pages) state.devotionalPage = 1;
  const slice = list.slice((state.devotionalPage - 1) * per, state.devotionalPage * per);
  return {
    count: list.length,
    html: `
      <div class="article-list">
        ${slice.map((it) => `
          <article class="article-row">
            <div style="min-width:0;flex:1;">
              <div style="margin-bottom:0.25rem;">
                ${it.tags.map((t) => `<span class="tag-pill">${esc(t)}</span>`).join("")}
                ${it.hasVideo ? `<span class="tag-pill tag-pill--video">附影片</span>` : ""}
                <span class="card__date tabular">${esc(it.date)}</span>
              </div>
              <h3 style="font-size:1.1rem;margin:0 0 0.2rem;"><button type="button" data-aid="${esc(it.id)}" style="background:none;border:0;padding:0;text-align:left;font-family:var(--font-serif);font-weight:700;cursor:pointer;color:var(--ink-primary);">${esc(it.title)}</button></h3>
              <p style="font-size:0.88rem;color:var(--ink-secondary);margin:0;">${esc(it.excerpt)}</p>
            </div>
            <button type="button" class="btn btn--subtle" style="min-height:38px;padding:0.3rem 0.85rem;white-space:nowrap;" data-aid="${esc(it.id)}">閱讀</button>
          </article>`).join("")}
      </div>
      ${pages > 1 ? `<div class="pagination"><button type="button" class="btn btn--subtle" data-dpage="${state.devotionalPage - 1}" ${state.devotionalPage <= 1 ? "disabled" : ""}>上一頁</button><span class="tabular">第 ${state.devotionalPage} / ${pages} 頁</span><button type="button" class="btn btn--subtle" data-dpage="${state.devotionalPage + 1}" ${state.devotionalPage >= pages ? "disabled" : ""}>下一頁</button></div>` : ""}`
  };
}

/* ==========================================================================
   HUD, Drawer & Wheel Event Wiring
   ========================================================================== */
function syncStationHud(stationObj) {
  const roomLbl = document.getElementById("hud-room-name");
  const hintLbl = document.getElementById("hud-hint");
  if (roomLbl) roomLbl.textContent = stationObj.name;
  if (hintLbl) {
    if (stationObj.index === 0 && stationObj.hint) {
      hintLbl.textContent = stationObj.hint;
      hintLbl.style.display = "";
    } else {
      hintLbl.textContent = "";
      hintLbl.style.display = "none";
    }
  }

  document.querySelectorAll(".station-btn").forEach((b) => {
    b.classList.toggle("is-active", Number(b.dataset.station) === stationObj.index);
  });
  const prev = document.getElementById("prev-station-btn");
  const next = document.getElementById("next-station-btn");
  if (prev) prev.disabled = stationObj.index <= 0;
  if (next) next.disabled = stationObj.index >= STATIONS.length - 1;
}

function bindUiEvents() {
  document.getElementById("hud-brand-home")?.addEventListener("click", () => {
    closeDrawer();
    state.scene3d?.goToStation(0);
  });

  document.getElementById("sitemap-btn")?.addEventListener("click", () => {
    openDrawer("sitemap", "網站導覽");
  });

  // Desktop hover preview tooltip for bottom 4 station buttons
  const previewTip = document.getElementById("station-preview-tip");
  const isTouchOnly = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
  const showStationPreview = (btn) => {
    if (!previewTip || isTouchOnly) return;
    const text = btn.dataset.preview;
    if (!text) return;
    previewTip.innerHTML = `<span class="station-preview-tip__title">${esc(btn.textContent.trim())}</span>${esc(text)}`;
    previewTip.hidden = false;
    const rect = btn.getBoundingClientRect();
    const cx = Math.max(150, Math.min(window.innerWidth - 150, rect.left + rect.width / 2));
    previewTip.style.left = `${cx}px`;
  };
  const hideStationPreview = () => {
    if (previewTip) previewTip.hidden = true;
  };

  document.querySelectorAll(".station-btn").forEach((btn) => {
    btn.addEventListener("mouseenter", () => showStationPreview(btn));
    btn.addEventListener("focus", () => showStationPreview(btn));
    btn.addEventListener("mouseleave", hideStationPreview);
    btn.addEventListener("blur", hideStationPreview);
    btn.addEventListener("click", () => {
      hideStationPreview();
      const idx = Number(btn.dataset.station);
      if (idx >= 1 && !state.musicStartedOnce) window.startEntranceMusic?.();
      closeDrawer();
      state.scene3d?.goToStation(idx);
    });
  });

  document.getElementById("prev-station-btn")?.addEventListener("click", () => {
    closeDrawer();
    state.scene3d?.goToStation(state.scene3d.currentStation - 1);
  });

  document.getElementById("next-station-btn")?.addEventListener("click", () => {
    if (state.scene3d.currentStation === 0 && !state.musicStartedOnce) window.startEntranceMusic?.();
    closeDrawer();
    state.scene3d?.goToStation(state.scene3d.currentStation + 1);
  });

  // Scroll wheel stepping between 3D stations when drawer is closed
  let lastWheelAt = 0;
  window.addEventListener("wheel", (e) => {
    if (state.drawerOpen || !state.scene3d || state.scene3d.isTransitioning) return;
    if (Math.abs(e.deltaY) < 28) return;
    const now = Date.now();
    if (now - lastWheelAt < 1100) return;
    lastWheelAt = now;
    if (e.deltaY > 0 && state.scene3d.currentStation < STATIONS.length - 1) {
      if (state.scene3d.currentStation === 0 && !state.musicStartedOnce) window.startEntranceMusic?.();
      state.scene3d.goToStation(state.scene3d.currentStation + 1);
    } else if (e.deltaY < 0 && state.scene3d.currentStation > 0) {
      state.scene3d.goToStation(state.scene3d.currentStation - 1);
    }
  }, { passive: true });

  // Mobile game-style left/right pan guide arrows
  document.getElementById("pan-guide-left")?.addEventListener("click", (e) => {
    e.stopPropagation();
    state.scene3d?.panBy(0.46);
  });
  document.getElementById("pan-guide-right")?.addEventListener("click", (e) => {
    e.stopPropagation();
    state.scene3d?.panBy(-0.46);
  });

  // Drawer close controls
  document.getElementById("drawer-close-btn")?.addEventListener("click", closeDrawer);
  document.getElementById("drawer-backdrop")?.addEventListener("click", (e) => {
    if (e.target.id === "drawer-backdrop") closeDrawer();
  });
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && state.drawerOpen) closeDrawer();
  });

  // Delegated clicks inside drawer
  const body = document.getElementById("drawer-body");
  body?.addEventListener("click", (e) => {
    if (e.target.closest("[data-drawer-back]")) {
      const prev = state.drawerHistory.pop();
      if (prev) openDrawer(prev.view, prev.loc, { preserveHistory: true });
      return;
    }
    const smBtn = e.target.closest("[data-sitemap-station]");
    if (smBtn) {
      const stIdx = Number(smBtn.dataset.sitemapStation);
      const targetView = smBtn.dataset.sitemapView;
      const targetLoc = smBtn.dataset.sitemapLoc;
      const targetSub = smBtn.dataset.sitemapSubtab;
      if (stIdx >= 1 && !state.musicStartedOnce) window.startEntranceMusic?.();
      if (targetView) {
        state.scene3d?.goToStation(stIdx, { instant: true });
        if (targetView === "bulletins" && targetSub) state.bulletinSubtab = targetSub;
        if (targetView === "pastoral" && targetSub) state.pastoralSubtab = targetSub;
        if (targetView === "about" && targetSub) state.aboutSubtab = targetSub;
        state.selectedNewsId = null;
        state.selectedCenterEventId = null;
        openDrawer(targetView, targetLoc);
      } else {
        closeDrawer();
        state.scene3d?.goToStation(stIdx, { instant: true });
        setTimeout(() => state.scene3d?.syncViewport(), 320);
      }
      return;
    }
    const openV = e.target.closest("[data-open-view]");
    if (openV) {
      openDrawer(openV.dataset.openView, openV.dataset.openLoc, { pushHistory: true });
      return;
    }
    const devCat = e.target.closest("[data-dev-cat]");
    if (devCat) {
      state.devotionalCategory = devCat.dataset.devCat;
      state.devotionalSeries = "all";
      state.devotionalPage = 1;
      renderDrawerContent();
      return;
    }
    const courseCat = e.target.closest("[data-course-cat]");
    if (courseCat) {
      state.courseCategory = courseCat.dataset.courseCat;
      renderDrawerContent();
      return;
    }
    const btab = e.target.closest("[data-btab]");
    if (btab) { state.bulletinSubtab = btab.dataset.btab; renderDrawerContent(); return; }
    const byear = e.target.closest("[data-byear]");
    if (byear) { state.selectedBulletinYear = byear.dataset.byear; state.selectedBulletinId = null; renderDrawerContent(); return; }
    const bid = e.target.closest("[data-bid]");
    if (bid) { state.selectedBulletinId = bid.dataset.bid; renderDrawerContent(); return; }
    const nid = e.target.closest("[data-nid]");
    if (nid) { state.selectedNewsId = nid.dataset.nid; renderDrawerContent(); return; }
    if (e.target.closest("[data-clear-news]")) { state.selectedNewsId = null; renderDrawerContent(); return; }
    const ceid = e.target.closest("[data-ceid]");
    if (ceid) { state.selectedCenterEventId = ceid.dataset.ceid; renderDrawerContent(); body.scrollTop = 0; return; }
    if (e.target.closest("[data-clear-ce]")) { state.selectedCenterEventId = null; renderDrawerContent(); return; }
    const ptab = e.target.closest("[data-ptab]");
    if (ptab) { state.pastoralSubtab = ptab.dataset.ptab; renderDrawerContent(); return; }
    const aid = e.target.closest("[data-aid]");
    if (aid) { state.selectedArticleId = aid.dataset.aid; state.pastoralSubtab = "article"; renderDrawerContent(); body.scrollTop = 0; return; }
    const ltab = e.target.closest("[data-ltab]");
    if (ltab) { state.librarySubtab = ltab.dataset.ltab; renderDrawerContent(); body.scrollTop = 0; return; }
    const pickSr = e.target.closest("[data-pick-series]");
    if (pickSr) {
      state.selectedCourseSeries = pickSr.dataset.pickSeries;
      state.librarySubtab = "series-list";
      renderDrawerContent();
      body.scrollTop = 0;
      return;
    }
    const playYt = e.target.closest("[data-play-yt]");
    if (playYt) {
      const ytId = playYt.dataset.playYt;
      const ytTitle = playYt.dataset.playTitle || "課程影片";
      // Pause background vinyl hymn so video audio plays cleanly without clash
      const bgm = document.getElementById("bgm-audio");
      const vBtn = document.getElementById("vinyl-btn");
      if (bgm && !bgm.paused) {
        bgm.pause();
        vBtn?.classList.remove("is-playing");
        vBtn?.setAttribute("aria-pressed", "false");
      }
      playYt.innerHTML = `<iframe style="width:100%;height:100%;border:0;display:block;" src="https://www.youtube.com/embed/${encodeURIComponent(ytId)}?autoplay=1&rel=0" title="${esc(ytTitle)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
      playYt.removeAttribute("data-play-yt");
      playYt.style.cursor = "default";
      return;
    }
    const cid = e.target.closest("[data-cid]");
    if (cid) {
      state.selectedCourseLessonId = cid.dataset.cid;
      state.librarySubtab = "lesson";
      renderDrawerContent();
      body.scrollTop = 0;
      return;
    }
    const atab = e.target.closest("[data-atab]");
    if (atab) { state.aboutSubtab = atab.dataset.atab; renderDrawerContent(); return; }
    if (e.target.closest("#booking-logout-btn")) {
      try { sessionStorage.removeItem("rgcfl_booking_ok"); } catch (err) {}
      renderDrawerContent();
      return;
    }
    const sp = e.target.closest("[data-spage]");
    if (sp && !sp.disabled) { state.sermonPage = Number(sp.dataset.spage); renderDrawerContent(); body.scrollTop = 0; return; }
    const dp = e.target.closest("[data-dpage]");
    if (dp && !dp.disabled) { state.devotionalPage = Number(dp.dataset.dpage); renderDrawerContent(); body.scrollTop = 0; }
  });

  // Chinese IME-safe live search inside drawer
  body?.addEventListener("input", (e) => {
    if (e.isComposing) return;
    if (e.target.id === "sermon-search") {
      state.sermonQuery = e.target.value;
      state.sermonPage = 1;
      const res = buildSermonTableHtml();
      const box = document.getElementById("sermon-results-box");
      const lbl = document.getElementById("sermon-count-lbl");
      if (box) box.innerHTML = res.html;
      if (lbl) lbl.textContent = `顯示 ${res.count} 項`;
    } else if (e.target.id === "dev-search" && state.devotionals) {
      state.devotionalQuery = e.target.value;
      state.devotionalPage = 1;
      const res = buildDevotionalListHtml();
      const box = document.getElementById("dev-results-box");
      const lbl = document.getElementById("dev-count-lbl");
      if (box) box.innerHTML = res.html;
      if (lbl) lbl.textContent = `顯示 ${res.count} 項`;
    }
  });

  body?.addEventListener("compositionend", (e) => {
    if (e.target.id === "sermon-search" || e.target.id === "dev-search") {
      e.target.dispatchEvent(new Event("input", { bubbles: true }));
    }
  });

  body?.addEventListener("change", (e) => {
    if (e.target.id === "series-select") {
      state.devotionalSeries = e.target.value;
      state.devotionalPage = 1;
      renderDrawerContent();
    } else if (e.target.id === "dev-sort") {
      state.devotionalSort = e.target.value;
      state.devotionalPage = 1;
      renderDrawerContent();
    } else if (e.target.id === "dev-year") {
      state.devotionalYear = e.target.value;
      state.devotionalPage = 1;
      renderDrawerContent();
    } else if (e.target.id === "sermon-sort") {
      state.sermonSort = e.target.value;
      state.sermonPage = 1;
      renderDrawerContent();
    } else if (e.target.id === "sermon-year") {
      state.sermonYear = e.target.value;
      state.sermonPage = 1;
      renderDrawerContent();
    } else if (e.target.id === "sermon-service") {
      state.sermonService = e.target.value;
      state.sermonPage = 1;
      renderDrawerContent();
    }
  });

  // Venue booking password login submit (opens Google Sheet directly inside user gesture!)
  body?.addEventListener("submit", (e) => {
    if (e.target.id !== "booking-login-form") return;
    e.preventDefault();
    const inp = document.getElementById("booking-pass-input");
    const err = document.getElementById("booking-error-msg");
    const val = (inp?.value || "").trim();
    if (val === BOOKING_PASS_HASH) {
      try { sessionStorage.setItem("rgcfl_booking_ok", "1"); } catch (ex) {}
      window.open(BOOKING_SHEET_URL, "_blank", "noopener,noreferrer");
      renderDrawerContent();
    } else {
      if (err) err.textContent = "密碼不正確，請重新輸入（或 WhatsApp 教會幹事 9659 6227 查詢）。";
      if (inp) { inp.value = ""; inp.focus(); }
    }
  });
}

/* ==========================================================================
   Bootstrap
   ========================================================================== */
window.triggerGloryShine = () => {
  const el = document.getElementById("glory-shine");
  if (!el) return;
  el.classList.remove("is-shining");
  void el.offsetWidth; // restart animation cleanly
  el.classList.add("is-shining");
  clearTimeout(window.triggerGloryShine._t);
  window.triggerGloryShine._t = setTimeout(() => el.classList.remove("is-shining"), 2950);
};

function activate2DFallback() {
  document.getElementById("preloader")?.classList.add("is-done");
  const container = document.getElementById("webgl-container");
  if (container) {
    container.style.background = "linear-gradient(180deg, rgba(28,24,20,0.38) 0%, rgba(28,24,20,0.68) 100%), url('./assets/spaces/space-entrance.jpg') center/cover no-repeat";
  }
  const hintLbl = document.getElementById("hud-hint");
  if (hintLbl) {
    hintLbl.textContent = "請點擊右上角「網站導覽」瀏覽各項教會資訊";
    hintLbl.style.display = "";
  }
  if (!state.drawerOpen) {
    openDrawer("sitemap", "網站導覽");
  }
}
window.__rgcflOpen2DNow = activate2DFallback;

function bootApp() {
  if (bootApp._started) return;
  bootApp._started = true;
  const preloader = document.getElementById("preloader");
  const liteBtn = document.getElementById("preloader-lite-btn");
  if (liteBtn) {
    liteBtn.addEventListener("click", () => activate2DFallback());
  }
  // On slow/weak connections, reveal a friendly one-tap 2D fallback button after 2.8s
  const slowNetTimer = setTimeout(() => {
    if (preloader && !preloader.classList.contains("is-done") && liteBtn) {
      liteBtn.hidden = false;
    }
  }, 2800);

  initFontSwitcher();
  initAudioController();
  bindUiEvents();

  // Fetch core JSON in parallel with 3D scene setup so the storefront renders immediately!
  state._dataPromise = loadData().then(() => {
    if (state.scene3d) {
      state.scene3d.setCenterEvents(state.centerEvents);
      state.scene3d.setNewsTvSlides(state.core.news);
    }
    // Deep-link support for QR codes & Google Sitelinks (e.g., https://rgcfl.com/?open=worship / bulletins / pastoral / courses / giving / center / map)
    const params = new URLSearchParams(window.location.search);
    const openTarget = (params.get("open") || window.location.hash.replace("#", "")).toLowerCase();
    if (openTarget === "map") {
      state.aboutSubtab = "map";
      state.scene3d?.goToStation(3, { instant: true });
      openDrawer("about", "地址及交通地圖");
    } else if (openTarget === "about") {
      state.aboutSubtab = "welcome";
      state.scene3d?.goToStation(3, { instant: true });
      openDrawer("about", "認識教會及牧者");
    } else if (openTarget === "worship") {
      state.bulletinSubtab = "schedule";
      state.scene3d?.goToStation(1, { instant: true });
      openDrawer("bulletins", "崇拜程序表及聚會時間");
    } else if (openTarget === "bulletins") {
      state.bulletinSubtab = "pdf";
      state.scene3d?.goToStation(1, { instant: true });
      openDrawer("bulletins", "崇拜程序表及聚會時間");
    } else if (openTarget === "pastoral") {
      state.pastoralSubtab = "sermons";
      state.scene3d?.goToStation(2, { instant: true });
      openDrawer("pastoral", "講道與靈修");
    } else if (openTarget === "courses") {
      state.librarySubtab = "series";
      state.scene3d?.goToStation(3, { instant: true });
      openDrawer("courses", "學習資源");
    } else if (openTarget === "giving") {
      state.scene3d?.goToStation(1, { instant: true });
      openDrawer("giving", "奉獻方法");
    } else if (openTarget === "center") {
      state.scene3d?.goToStation(1, { instant: true });
      openDrawer("center", "銘恩園服務中心");
    } else if (openTarget === "center-events") {
      state.scene3d?.goToStation(1, { instant: true });
      openDrawer("center-events", "銘恩園中心活動");
    }
  }).catch((err) => {
    console.warn("Initial data load slow or offline:", err);
  });

  if (window.__rgcflForce2D) {
    clearTimeout(slowNetTimer);
    activate2DFallback();
    return;
  }

  try {
    state.scene3d = new ChurchScene3D({
      container: document.getElementById("webgl-container"),
      hotspotsLayer: document.getElementById("hotspots-layer"),
      onStationChange: (st) => syncStationHud(st),
      onWebglLost: () => activate2DFallback(),
      onHotspotTrigger: (hs) => {
        if (hs.action.type === "enter-church") {
          window.startEntranceMusic?.();
          state.scene3d.goToStation(1);
        } else if (hs.action.type === "goto-station") {
          state.scene3d.goToStation(hs.action.station);
        } else if (hs.action.type === "external-url") {
          window.open(hs.action.url, "_blank", "noopener,noreferrer");
        } else if (hs.action.type === "toggle-fridge") {
          const isOpen = state.scene3d.toggleFridge();
          const bubble = document.getElementById("fridge-egg-bubble");
          const pt = state.scene3d.getFridgeScreenAnchor();
          if (isOpen) {
            clearTimeout(positionFridgeBubble._hideT);
            const msg = FRIDGE_EASTER_VERSES[fridgeVerseIdx % FRIDGE_EASTER_VERSES.length];
            fridgeVerseIdx += 1;
            launchDomConfetti(pt.x, pt.y);
            if (bubble) {
              bubble.textContent = msg;
              bubble.hidden = false;
              positionFridgeBubble();
            }
          } else {
            if (bubble) {
              bubble.textContent = "❄️ 雪櫃門關好啦，節約能源！";
              bubble.hidden = false;
              positionFridgeBubble();
              clearTimeout(positionFridgeBubble._hideT);
              positionFridgeBubble._hideT = setTimeout(() => { bubble.hidden = true; }, 2000);
            }
          }
        } else if (hs.action.type === "drawer") {
          state.selectedNewsId = null;
          state.selectedCenterEventId = null;
          if (hs.action.view === "pastoral") {
            state.pastoralSubtab = "sermons";
            state.devotionalSeries = "all";
          }
          if (hs.action.view === "courses") {
            state.librarySubtab = "series";
          }
          if (hs.action.view === "about" && hs.action.subtab) {
            state.aboutSubtab = hs.action.subtab;
          }
          openDrawer(hs.action.view, hs.action.location);
        }
      }
    });

    if (state.core) {
      state.scene3d.setCenterEvents(state.centerEvents);
      state.scene3d.setNewsTvSlides(state.core.news);
    }
    state.scene3d.onFrameTick = () => positionFridgeBubble();
  } catch (err) {
    console.warn("3D WebGL unavailable on this device; switching to 2D navigation:", err);
    clearTimeout(slowNetTimer);
    activate2DFallback();
    return;
  }

  // Reveal the 3D storefront smoothly as soon as it mounts (without waiting for slow JSON or audio!)
  requestAnimationFrame(() => {
    setTimeout(() => {
      clearTimeout(slowNetTimer);
      preloader?.classList.add("is-done");
    }, 280);
  });
}

// ES modules can finish downloading AFTER DOMContentLoaded has already fired!
// Always boot immediately when document.readyState !== "loading" so preloader can NEVER spin forever.
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootApp);
} else {
  bootApp();
}
