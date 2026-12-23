import * as THREE from "./vendor/three.module.min.js";
import { createMaterials } from "./materials3d.js?v=20261223r86";
import { buildChurchWorld } from "./rooms3d.js?v=20261223r86";

// Only the Member Online Check-in dot ("信徒網上點到") auto-opens its eye in Reception!
const STATION_GUIDE_HOTSPOTS = {
  1: "reception-checkin-laptop"
};

function isPortraitView() {
  return window.innerWidth / Math.max(1, window.innerHeight) < 0.85;
}

export const STATIONS = [
  {
    index: 0,
    name: "祥華商場 L304 正門",
    hint: "點擊大門進入 · 左右滑動環視",
    pos: new THREE.Vector3(1.0, 1.56, 5.35),
    look: new THREE.Vector3(1.0, 1.44, 0.0),
    mobilePos: new THREE.Vector3(-0.15, 1.56, 5.45),
    mobileLook: new THREE.Vector3(-0.05, 1.44, 0.0)
  },
  {
    index: 1,
    name: "接待處 · 銘恩園服務中心",
    hint: "左右輕移視角，點擊發光呼吸點查看並進入各項資訊，或點擊「進入禮堂」",
    pos: new THREE.Vector3(-0.28, 1.60, -0.36),
    look: new THREE.Vector3(-0.28, 1.48, -6.5),
    mobilePos: new THREE.Vector3(0.06, 1.62, -0.32),
    mobileLook: new THREE.Vector3(0.10, 1.48, -6.2)
  },
  {
    index: 2,
    name: "L304 禮堂",
    hint: "點擊發光呼吸點查看講道與靈修、年度主題直播或原創詩歌",
    pos: new THREE.Vector3(2.45, 1.68, -11.08),
    look: new THREE.Vector3(-3.85, 2.05, -11.08),
    mobilePos: new THREE.Vector3(4.55, 1.72, -11.12),
    mobileLook: new THREE.Vector3(-4.0, 2.04, -11.18)
  },
  {
    index: 3,
    name: "多功能活動室 · 教會圖書館",
    hint: "點擊發光呼吸點查看學習資源、團契小組、預約場地、主內連結或認識教會",
    pos: new THREE.Vector3(13.25, 1.64, -11.45),
    look: new THREE.Vector3(18.5, 1.44, -10.65),
    mobilePos: new THREE.Vector3(12.22, 1.72, -11.35),
    mobileLook: new THREE.Vector3(18.9, 1.42, -11.15)
  }
];

function getStationPos(st) {
  return (isPortraitView() && st.mobilePos) ? st.mobilePos : st.pos;
}

function getStationLook(st) {
  return (isPortraitView() && st.mobileLook) ? st.mobileLook : st.look;
}

function buildTransitionCurves(fromIdx, toIdx) {
  const fromPos = getStationPos(STATIONS[fromIdx]).clone();
  const fromLook = getStationLook(STATIONS[fromIdx]).clone();
  const toPos = getStationPos(STATIONS[toIdx]).clone();
  const toLook = getStationLook(STATIONS[toIdx]).clone();
  // Multi-waypoint architectural walkthrough paths through doorways
  if (fromIdx === 0 && toIdx === 1) {
    return {
      posCurve: new THREE.CatmullRomCurve3([
        fromPos,
        new THREE.Vector3(-1.82, 1.58, 1.45),
        new THREE.Vector3(-1.62, 1.59, -0.22),
        toPos
      ]),
      lookCurve: new THREE.CatmullRomCurve3([
        fromLook,
        new THREE.Vector3(-1.35, 1.48, -2.5),
        new THREE.Vector3(-0.45, 1.48, -5.8),
        toLook
      ])
    };
  }
  if (fromIdx === 1 && toIdx === 2) {
    return {
      posCurve: new THREE.CatmullRomCurve3([
        fromPos,
        new THREE.Vector3(-0.3, 1.58, -4.6),
        new THREE.Vector3(-0.3, 1.58, -7.9),
        new THREE.Vector3(0.2, 1.64, -10.4),
        toPos
      ]),
      lookCurve: new THREE.CatmullRomCurve3([
        fromLook,
        new THREE.Vector3(-0.3, 1.5, -8.8),
        new THREE.Vector3(-1.4, 1.65, -10.9),
        new THREE.Vector3(-3.5, 2.05, -11.2),
        toLook
      ])
    };
  }
  if (fromIdx === 2 && toIdx === 3) {
    return {
      posCurve: new THREE.CatmullRomCurve3([
        fromPos,
        new THREE.Vector3(6.2, 1.65, -11.15),
        new THREE.Vector3(11.1, 1.63, -11.35),
        toPos
      ]),
      lookCurve: new THREE.CatmullRomCurve3([
        fromLook,
        new THREE.Vector3(11.5, 1.6, -11.35),
        new THREE.Vector3(15.5, 1.52, -11.2),
        toLook
      ])
    };
  }
  // Reverse or multi-hop smooth direct interpolation
  if (fromIdx > toIdx && fromIdx - toIdx === 1) {
    const fwd = buildTransitionCurves(toIdx, fromIdx);
    return {
      posCurve: new THREE.CatmullRomCurve3([...fwd.posCurve.points].reverse()),
      lookCurve: new THREE.CatmullRomCurve3([...fwd.lookCurve.points].reverse())
    };
  }
  return {
    posCurve: new THREE.CatmullRomCurve3([fromPos, toPos]),
    lookCurve: new THREE.CatmullRomCurve3([fromLook, toLook])
  };
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export class ChurchScene3D {
  constructor({ container, hotspotsLayer, onHotspotTrigger, onStationChange, onWebglLost }) {
    this.container = container;
    this.hotspotsLayer = hotspotsLayer;
    this.onHotspotTrigger = onHotspotTrigger;
    this.onStationChange = onStationChange;
    this.onWebglLost = onWebglLost;

    this.currentStation = 0;
    this.isTransitioning = false;
    this.transitionStart = 0;
    this.transitionDuration = 1950;
    this.activeCurves = null;

    this.focusOverride = null; // When inspecting a specific object
    this.camPos = getStationPos(STATIONS[0]).clone();
    this.camLook = getStationLook(STATIONS[0]).clone();

    // Micro-look offset (desktop mouse parallax + mobile photo-style 1:1 pan, inertia & pinch-to-zoom)
    this.pointerYaw = 0;
    this.pointerPitch = 0;
    this.targetYaw = 0;
    this.targetPitch = 0;
    this.velYaw = 0;
    this.velPitch = 0;
    this.zoomOffset = 0;
    this.targetZoomOffset = 0;
    this.baseFov = 56;
    this.activePointers = new Map();
    this.lastPinchDist = null;
    this.lastTapTime = 0;
    this.isDragging = false;
    this.dragMoved = false;
    this.dragPointerType = "mouse";
    this.dragStartX = 0;
    this.dragStartY = 0;

    // Door animation targets
    this.doorState = {
      entrance: 0,
      frosted: 0,
      partition: 0
    };

    this._initEngine();
    this._buildDomPins();
    this._bindInteractions();
    this._animate = this._animate.bind(this);
    requestAnimationFrame(this._animate);
  }

  _initEngine() {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this._lastW = w;
    this._lastH = h;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xEDE4D5);
    this.scene.fog = null;

    this.camera = new THREE.PerspectiveCamera(54, w / Math.max(1, h), 0.1, 60);
    this._syncFovForAspect(w / Math.max(1, h));

    const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) || Math.min(w, h) < 768;
    this.isMobileDevice = isMobile;

    try {
      this.renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: isMobile ? "default" : "high-performance"
      });
    } catch (firstErr) {
      // Retry with antialias off for older office PCs / Android / iPhone 8 WebGL drivers before falling back to 2D
      this.renderer = new THREE.WebGLRenderer({
        antialias: false,
        powerPreference: "low-power"
      });
    }

    // Detect CPU software WebGL on older office desktops (e.g. SwiftShader / Microsoft Basic Render Driver)
    // and automatically switch to lightweight rendering so office PCs never freeze or hang!
    let isSoftwareGpu = false;
    const gl = this.renderer.getContext();
    if (!gl) {
      throw new Error("WebGL context unavailable");
    }
    try {
      const dbg = gl.getExtension("WEBGL_debug_renderer_info");
      const gpuName = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || "") : "";
      isSoftwareGpu = /SwiftShader|llvmpipe|Software|Basic Render Driver/i.test(gpuName);
    } catch (e) {}

    const lowSpec = isMobile || isSoftwareGpu;
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSoftwareGpu ? 1 : (isMobile ? 1.35 : 2)));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.baseExposure = 0.98;
    this.gloryStart = 0;
    this.gloryOrigin3D = new THREE.Vector3(-0.3, 1.25, -8.35); // Exact center of Sanctuary frosted-glass door cross!
    this.renderer.toneMappingExposure = this.baseExposure;
    this.renderer.shadowMap.enabled = !lowSpec;
    if (!lowSpec) {
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }

    this.renderer.domElement.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      if (this.onWebglLost) this.onWebglLost();
    });

    this.container.innerHTML = "";
    this.container.appendChild(this.renderer.domElement);

    this.mats = createMaterials();
    const built = buildChurchWorld(this.scene, this.mats);
    // Dedicated 3D heavenly light emanating directly from the Sanctuary glass-door cross during entrance walk!
    this.crossDoorGloryLight = new THREE.PointLight(0xFFF4D4, 0, 15);
    this.crossDoorGloryLight.position.set(-0.3, 1.55, -7.45);
    this.scene.add(this.crossDoorGloryLight);
    this.doors = built.doors;
    this.fridge = built.fridge;
    this.centerBoard = built.centerBoard;
    this.centerEvents = [];
    this.centerEventImages = new Map();
    this._loadingImages = new Set();
    this.currentCenterIdx = 0;
    this.lastCenterSlideAt = 0;
    this.receptionTv = built.receptionTv;
    this.newsTvSlides = [];
    this.newsTvImages = new Map();
    this.currentNewsTvIdx = 0;
    this.lastNewsTvSlideAt = 0;
    this.fridgeOpen = false;
    this.confettiParticles = [];
    this.wavingArmPivot = built.wavingArmPivot;
    this.clickableMeshes = built.clickableMeshes;
    this.hotspots = built.hotspots;

    this.raycaster = new THREE.Raycaster();
    this.pointerNdc = new THREE.Vector2();
  }

  _syncFovForAspect(aspect) {
    // Wider architectural FOV on portrait phones so EVERY room hotspot fits cleanly on entry!
    this.baseFov = aspect < 0.85 ? 86 : aspect < 1.2 ? 64 : 56;
    this.camera.fov = Math.max(36, Math.min(92, this.baseFov + this.zoomOffset));
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
  }

  _buildDomPins() {
    this.hotspotsLayer.innerHTML = "";
    this.pinElements = new Map();
    const waSvg = `<svg class="wa-orb-logo" viewBox="0 0 24 24" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2zm5.82 13.99c-.25.7-1.44 1.34-1.99 1.42-.5.07-1.14.1-1.84-.12-.43-.14-.98-.32-1.69-.63-2.97-1.28-4.91-4.29-5.06-4.49-.15-.2-1.21-1.61-1.21-3.07 0-1.46.76-2.18 1.03-2.48.27-.3.59-.37.79-.37.2 0 .4 0 .57.01.18.01.43-.07.67.51.25.6.85 2.08.92 2.23.07.15.12.33.02.53-.1.2-.15.33-.3.5-.15.17-.31.39-.45.52-.15.15-.3.31-.13.61.17.3.77 1.27 1.65 2.05 1.13 1.01 2.09 1.32 2.39 1.47.3.15.47.12.64-.07.17-.2.74-.86.94-1.16.2-.3.4-.25.67-.15.27.1 1.73.82 2.03.97.3.15.5.22.57.34.07.12.07.72-.18 1.42z"/></svg>`;
    const eyeOpenSvg = `<svg class="orb-eye orb-eye--open" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.8-6.5 10-6.5S22 12 22 12s-3.8 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3" fill="currentColor"/></svg>`;
    const eyeClosedSvg = `<svg class="orb-eye orb-eye--closed" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M3 12c2.2 3.4 5.2 5 9 5s6.8-1.6 9-5"/><path d="M7.5 16l-1.2 2.4M12 17v2.8M16.5 16l1.2 2.4"/></svg>`;

    for (const hs of this.hotspots) {
      if (hs.hiddenPin) continue;

      // Breathing diagonal floor wayfinding arrow (e.g. "粉嶺站 / 3分鐘路程" pointing up-right toward entrance door!)
      if (hs.isFloorArrow) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "hotspot-floor-arrow";
        btn.dataset.hotspotId = hs.id;
        btn.setAttribute("aria-label", `${hs.title}${hs.subtitle} — 查看步行路線圖`);
        btn.innerHTML = `
          <span class="floor-arrow__inner">
            <svg class="floor-arrow__svg" viewBox="0 0 184 82" aria-hidden="true">
              <path class="floor-arrow__shape" d="M16 17 H118 V5 L178 41 L118 77 V65 H16 Q5 65 5 54 V28 Q5 17 16 17 Z" />
            </svg>
            <span class="floor-arrow__text">
              <span class="floor-arrow__line1">${hs.title}</span>
              <span class="floor-arrow__line2">${hs.subtitle}</span>
            </span>
          </span>`;
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          this.closeAllPinOrbs();
          this.triggerHotspot(hs.id);
        });
        this.hotspotsLayer.appendChild(btn);
        this.pinElements.set(hs.id, btn);
        continue;
      }

      // Keep main doorway CTAs ("推門進入" / "進入禮堂") as clear navy pills
      if (hs.isCta || hs.isPill) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = hs.isCta ? "hotspot-pin hotspot-pin--cta" : "hotspot-pin hotspot-pin--map";
        btn.dataset.hotspotId = hs.id;
        const subHtml = hs.subtitle ? `<span class="hotspot-sub">${hs.subtitle}</span>` : "";
        const iconHtml = hs.isPill
          ? `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex-shrink:0;color:var(--oak-deep);"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>`
          : `<span class="hotspot-dot" aria-hidden="true"></span>`;
        btn.innerHTML = `${iconHtml}<span class="hotspot-text"><span class="hotspot-main">${hs.title}</span>${subHtml}</span>`;
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          this.closeAllPinOrbs();
          this.triggerHotspot(hs.id);
        });
        this.hotspotsLayer.appendChild(btn);
        this.pinElements.set(hs.id, btn);
        continue;
      }

      // All info & WhatsApp hotspots: glowing breathing dot -> click to open eye & bubble -> click bubble to enter, or click eye to blink shut!
      const wrap = document.createElement("div");
      wrap.className = "hotspot-orb-wrap";
      wrap.dataset.hotspotId = hs.id;

      const orb = document.createElement("button");
      orb.type = "button";
      orb.className = hs.isWhatsApp ? "hotspot-orb is-wa" : "hotspot-orb";
      orb.setAttribute("aria-label", `查看：${hs.title}`);
      orb.setAttribute("aria-expanded", "false");
      orb.title = hs.isWhatsApp ? `點擊查看 WhatsApp 聯絡${hs.title}` : `點擊查看：${hs.title}`;
      orb.innerHTML = `${hs.isWhatsApp ? waSvg : ""}${eyeOpenSvg}${eyeClosedSvg}`;

      const bubble = document.createElement("button");
      bubble.type = "button";
      bubble.className = hs.isWhatsApp ? "hotspot-orb-bubble is-wa" : "hotspot-orb-bubble";
      if (hs.isWhatsApp) {
        bubble.innerHTML = `<span class="hotspot-text"><span class="hotspot-main">${hs.title} WhatsApp</span></span>`;
      } else {
        const subHtml = hs.subtitle ? `<span class="hotspot-sub">${hs.subtitle}</span>` : "";
        bubble.innerHTML = `<span class="hotspot-text"><span class="hotspot-main">${hs.title}</span>${subHtml}</span>`;
      }

      orb.addEventListener("click", (e) => {
        e.stopPropagation();
        if (wrap.classList.contains("is-open")) {
          this._blinkCloseOrb(wrap);
        } else {
          this.openPinOrb(hs.id);
        }
      });

      bubble.addEventListener("click", (e) => {
        e.stopPropagation();
        this._blinkCloseOrb(wrap);
        this.triggerHotspot(hs.id);
      });

      wrap.appendChild(orb);
      wrap.appendChild(bubble);
      this.hotspotsLayer.appendChild(wrap);
      this.pinElements.set(hs.id, wrap);
    }
  }

  _blinkCloseOrb(wrap) {
    if (!wrap || !wrap.classList.contains("is-open")) return;
    wrap.classList.remove("is-open");
    wrap.classList.add("is-blinking");
    wrap.querySelector(".hotspot-orb")?.setAttribute("aria-expanded", "false");
    clearTimeout(wrap._blinkT);
    wrap._blinkT = setTimeout(() => {
      wrap.classList.remove("is-blinking");
    }, 320);
  }

  openPinOrb(hotspotId) {
    for (const [id, el] of this.pinElements.entries()) {
      if (id !== hotspotId && el.classList.contains("is-open")) {
        this._blinkCloseOrb(el);
      }
    }
    const target = this.pinElements.get(hotspotId);
    if (target && target.classList.contains("hotspot-orb-wrap")) {
      clearTimeout(target._blinkT);
      target.classList.remove("is-blinking");
      if (hotspotId === "reception-checkin-laptop") {
        target.classList.add("align-left");
      }
      target.classList.add("is-open");
      target.querySelector(".hotspot-orb")?.setAttribute("aria-expanded", "true");
    }
  }

  closeAllPinOrbs() {
    for (const el of this.pinElements.values()) {
      if (el.classList.contains("is-open")) {
        this._blinkCloseOrb(el);
      }
    }
  }

  toggleFridge() {
    this.fridgeOpen = !this.fridgeOpen;
    if (this.fridgeOpen) {
      this._spawnFridgeConfetti();
    }
    return this.fridgeOpen;
  }

  _loadBoardImage(map, src, onReady) {
    if (!src || map.has(src) || this._loadingImages.has(src)) return;
    this._loadingImages.add(src);
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      this._loadingImages.delete(src);
      map.set(src, img);
      onReady();
    };
    img.onerror = () => {
      this._loadingImages.delete(src);
    };
    img.src = src;
  }

  setCenterEvents(events) {
    this.centerEvents = Array.isArray(events) ? events : [];
    this.currentCenterIdx = 0;
    this.lastCenterSlideAt = performance.now();
    this._renderCenterBoardSlide();
  }

  setNewsTvSlides(newsItems) {
    // Slide 0 is ALWAYS the 2027 Annual Theme artwork, followed by church news posters
    const slides = [{ id: "__theme_2027__", title: "2027 年度主題", cover: "./assets/theme-2027.jpg", isTheme: true }];
    const seen = new Set(["./assets/theme-2027.jpg"]);
    (Array.isArray(newsItems) ? newsItems : []).forEach((item) => {
      if (item && item.cover && !seen.has(item.cover) && slides.length < 9) {
        seen.add(item.cover);
        slides.push({ id: item.id, title: item.title || "", cover: item.cover, isTheme: false });
      }
    });
    this.newsTvSlides = slides;
    this.currentNewsTvIdx = 0;
    this.lastNewsTvSlideAt = performance.now();
    // Only preload the 2027 Annual Theme slide at startup; defer heavy news posters until entering Reception!
    this._loadBoardImage(this.newsTvImages, slides[0].cover, () => this._renderNewsTvSlide());
    this._renderNewsTvSlide();
  }

  _renderNewsTvSlide() {
    if (!this.receptionTv) return;
    const { canvas, ctx, tex } = this.receptionTv;
    const w = canvas.width;
    const h = canvas.height;
    const sl = this.newsTvSlides[this.currentNewsTvIdx] || this.newsTvSlides[0];
    if (sl && sl.cover && (sl.isTheme || this.currentStation === 1)) {
      this._loadBoardImage(this.newsTvImages, sl.cover, () => this._renderNewsTvSlide());
    }
    if (this.currentStation === 1 && this.newsTvSlides.length > 1) {
      const nextSl = this.newsTvSlides[(this.currentNewsTvIdx + 1) % this.newsTvSlides.length];
      if (nextSl && nextSl.cover) {
        this._loadBoardImage(this.newsTvImages, nextSl.cover, () => {});
      }
    }
    const loadedImg = sl && sl.cover ? this.newsTvImages.get(sl.cover) : null;

    // Seamless paper-white mat for 4:3 Annual Theme artwork; sleek dark TV mat for news posters
    ctx.fillStyle = sl && sl.isTheme ? "#FAF8F4" : "#161A1F";
    ctx.fillRect(0, 0, w, h);

    if (loadedImg && loadedImg.naturalWidth > 0) {
      const scale = Math.min(w / loadedImg.naturalWidth, h / loadedImg.naturalHeight);
      const dw = loadedImg.naturalWidth * scale;
      const dh = loadedImg.naturalHeight * scale;
      ctx.drawImage(loadedImg, (w - dw) / 2, (h - dh) / 2, dw, dh);
    }
    tex.needsUpdate = true;
  }

  _renderCenterBoardSlide() {
    if (!this.centerBoard) return;
    const { canvas, ctx, tex } = this.centerBoard;
    const w = canvas.width;
    const h = canvas.height;
    const ev = this.centerEvents[this.currentCenterIdx];

    // Warm cork/linen poster mat background
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, "#FBF7EE");
    bg.addColorStop(1, "#EFE5D1");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    if (!ev) {
      ctx.fillStyle = "#3E5B53";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "700 42px 'Noto Sans TC', sans-serif";
      ctx.fillText("銘恩園服務中心 · 近期社區活動", w / 2, h / 2 - 20);
      ctx.fillStyle = "#6C6052";
      ctx.font = "500 28px 'Noto Sans TC', sans-serif";
      ctx.fillText("點擊查看最新海報及報名詳情", w / 2, h / 2 + 34);
      tex.needsUpdate = true;
      return;
    }

    if (this.currentStation === 1) {
      if (ev.cover) {
        this._loadBoardImage(this.centerEventImages, ev.cover, () => this._renderCenterBoardSlide());
      }
      if (this.centerEvents.length > 1) {
        const nextEv = this.centerEvents[(this.currentCenterIdx + 1) % this.centerEvents.length];
        if (nextEv && nextEv.cover) {
          this._loadBoardImage(this.centerEventImages, nextEv.cover, () => {});
        }
      }
    }

    const loadedImg = ev.cover ? this.centerEventImages.get(ev.cover) : null;
    if (loadedImg && loadedImg.naturalWidth > 0) {
      // Fill the entire wooden frame with the poster image cleanly (no top/bottom green bars)
      const scale = Math.min(w / loadedImg.naturalWidth, h / loadedImg.naturalHeight);
      const dw = loadedImg.naturalWidth * scale;
      const dh = loadedImg.naturalHeight * scale;
      ctx.drawImage(loadedImg, (w - dw) / 2, (h - dh) / 2, dw, dh);
    } else {
      // Clean crisp typographic poster card (for text-only entries)
      ctx.fillStyle = ev.accentBg || "#E5F0EC";
      ctx.fillRect(24, 24, w - 48, h - 48);
      ctx.strokeStyle = "#3F7D71";
      ctx.lineWidth = 4;
      ctx.strokeRect(24, 24, w - 48, h - 48);

      ctx.fillStyle = "#2E665B";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "700 30px 'Noto Sans TC', sans-serif";
      ctx.fillText(ev.date || "銘恩園服務中心社區活動", w / 2, 130);

      ctx.fillStyle = "#1E2A26";
      ctx.font = "900 58px 'Noto Serif TC', serif";
      ctx.fillText(ev.title, w / 2, 260, w - 100);

      ctx.fillStyle = "#4A433B";
      ctx.font = "500 30px 'Noto Sans TC', sans-serif";
      const lines = (ev.summary || "歡迎街坊及弟兄姊妹免費參加 · WhatsApp 5404 3245").match(/.{1,22}/g) || [];
      lines.slice(0, 3).forEach((ln, i) => ctx.fillText(ln, w / 2, 370 + i * 48));
    }

    tex.needsUpdate = true;
  }

  getFridgeScreenAnchor() {
    const v = new THREE.Vector3(17.28, 1.42, -13.32).project(this.camera);
    return {
      x: (v.x * 0.5 + 0.5) * window.innerWidth,
      y: (-v.y * 0.5 + 0.5) * window.innerHeight,
      visible: this.currentStation === 3 && v.z <= 1
    };
  }

  _spawnFridgeConfetti() {
    const colors = [0xFF5C77, 0xFFD147, 0x43C6AC, 0x4D96FF, 0xFF9642, 0xC77DFF, 0x7AE582];
    const origin = new THREE.Vector3(17.24, 1.32, -13.38);
    for (let i = 0; i < 46; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: colors[i % colors.length],
        side: THREE.DoubleSide
      });
      const geom = i % 3 === 0
        ? new THREE.OctahedronGeometry(0.036, 0)
        : new THREE.PlaneGeometry(0.068, 0.038);
      const m = new THREE.Mesh(geom, mat);
      m.position.copy(origin);
      this.scene.add(m);
      const angle = (Math.random() - 0.5) * 1.9;
      const spd = 1.4 + Math.random() * 2.2;
      this.confettiParticles.push({
        mesh: m,
        vel: new THREE.Vector3(
          Math.sin(angle) * spd - 0.55,
          1.4 + Math.random() * 2.1,
          Math.cos(angle) * spd + 0.65
        ),
        rotVel: new THREE.Vector3(
          (Math.random() - 0.5) * 12,
          (Math.random() - 0.5) * 12,
          (Math.random() - 0.5) * 12
        ),
        life: 0,
        maxLife: 1.7 + Math.random() * 0.9
      });
    }
  }

  _updateConfetti(dt) {
    for (let i = this.confettiParticles.length - 1; i >= 0; i--) {
      const p = this.confettiParticles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.scene.remove(p.mesh);
        p.mesh.geometry.dispose();
        p.mesh.material.dispose();
        this.confettiParticles.splice(i, 1);
        continue;
      }
      p.vel.y -= 4.2 * dt; // Soft playful gravity
      p.vel.multiplyScalar(0.985);
      p.mesh.position.addScaledVector(p.vel, dt);
      p.mesh.rotation.x += p.rotVel.x * dt;
      p.mesh.rotation.y += p.rotVel.y * dt;
      p.mesh.rotation.z += p.rotVel.z * dt;
      const fade = 1 - Math.max(0, (p.life - p.maxLife * 0.65) / (p.maxLife * 0.35));
      p.mesh.scale.setScalar(Math.max(0.01, fade));
    }
  }

  triggerHotspot(hotspotId) {
    const hs = this.hotspots.find((h) => h.id === hotspotId);
    if (!hs) return;
    if (hs.camFocus) {
      this.focusOverride = {
        pos: hs.camFocus.pos.clone(),
        look: hs.camFocus.look.clone()
      };
    }
    if (this.onHotspotTrigger) {
      this.onHotspotTrigger(hs);
    }
  }

  clearFocus() {
    this.focusOverride = null;
  }

  panBy(deltaYaw) {
    this.focusOverride = null;
    this.closeAllPinOrbs();
    const maxYaw = 0.92;
    this.targetYaw = Math.max(-maxYaw, Math.min(maxYaw, this.targetYaw + deltaYaw));
    this.velYaw = 0;
  }

  syncViewport() {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    if (w < 10 || h < 10) return;
    if (w !== this._lastW || h !== this._lastH) {
      this._lastW = w;
      this._lastH = h;
      this._syncFovForAspect(w / h);
      this.renderer.setSize(w, h);
    }
  }

  goToStation(targetIdx, opts = {}) {
    const clamped = Math.max(0, Math.min(STATIONS.length - 1, targetIdx));
    const instant = Boolean(opts && opts.instant);
    this.focusOverride = null;
    this.closeAllPinOrbs();
    this.activePointers.clear();
    this.lastPinchDist = null;
    this.isDragging = false;
    this.pointerYaw = 0;
    this.pointerPitch = 0;
    this.targetYaw = 0;
    this.targetPitch = 0;
    this.velYaw = 0;
    this.velPitch = 0;
    this.zoomOffset = 0;
    this.targetZoomOffset = 0;
    this.syncViewport();
    this._syncFovForAspect((this._lastW || window.innerWidth) / Math.max(1, this._lastH || window.innerHeight));

    const fromIdx = this.currentStation;
    const sameStation = clamped === fromIdx;
    this.currentStation = clamped;
    if (clamped === 1) {
      this._renderCenterBoardSlide();
      this._renderNewsTvSlide();
    }

    // Update target door openings along the journey
    this.doorState.entrance = clamped >= 1 || (!instant && fromIdx >= 1) ? 1 : 0;
    this.doorState.frosted = clamped >= 2 || (!instant && fromIdx >= 2) ? 1 : 0;
    this.doorState.partition = clamped >= 3 || (!instant && fromIdx >= 3) ? 1 : 0;

    // Instant clean teleport (used from Sitemap "3D 查看" or re-centering same station — prevents wall-clipping & NaN curve glitches!)
    if (instant || sameStation) {
      this.isTransitioning = false;
      this.activeCurves = null;
      this.gloryStart = 0;
      if (this.crossDoorGloryLight) this.crossDoorGloryLight.intensity = 0;
      const gEl = document.getElementById("glory-shine");
      if (gEl) gEl.style.opacity = "0";
      this.camPos.copy(getStationPos(STATIONS[clamped]));
      this.camLook.copy(getStationLook(STATIONS[clamped]));
      // Snap physical doors immediately to match destination room
      this.doors.entrancePivot.rotation.y = clamped >= 1 ? 1.32 : 0;
      this.doors.frostedLeftPivot.rotation.y = clamped >= 2 ? 1.36 : 0;
      this.doors.frostedRightPivot.rotation.y = clamped >= 2 ? -1.36 : 0;
      this.doors.partitionSlider.position.z = clamped >= 3 ? -9.85 : -11.35;
      const guideId = STATION_GUIDE_HOTSPOTS[clamped];
      if (guideId) this.openPinOrb(guideId);
    } else {
      const curves = buildTransitionCurves(fromIdx, clamped);
      const fromPos = getStationPos(STATIONS[fromIdx]);
      const toPos = getStationPos(STATIONS[clamped]);
      if (fromPos.distanceTo(toPos) < 0.05) {
        this.isTransitioning = false;
        this.activeCurves = null;
        this.camPos.copy(toPos);
        this.camLook.copy(getStationLook(STATIONS[clamped]));
      } else {
        this.activeCurves = curves;
        // Unhurried cinematic POV walk when pushing open the front door (3.3s) so door opens first before cross light blooms
        this.transitionDuration = (fromIdx === 0 && clamped === 1)
          ? 3300
          : (Math.abs(clamped - fromIdx) > 1 ? 1500 : 1950);
        this.transitionStart = performance.now();
        this.entranceDoorDelayUntil = (fromIdx === 0 && clamped === 1) ? this.transitionStart + 460 : 0;
        this.isTransitioning = true;
      }

      // Cinematic 3D POV camera exposure surge + synced eye-adaptation bloom originating from Sanctuary door cross
      if (fromIdx === 0 && clamped === 1) {
        this.gloryStart = performance.now();
      } else {
        this.gloryStart = 0;
        if (this.crossDoorGloryLight) this.crossDoorGloryLight.intensity = 0;
        const gEl = document.getElementById("glory-shine");
        if (gEl) gEl.style.opacity = "0";
      }
    }

    // Entering Reception always starts the right-hand TV on Slide 0 (2027 Annual Theme) first
    if (clamped === 1 && this.newsTvSlides.length > 0) {
      this.currentNewsTvIdx = 0;
      this.lastNewsTvSlideAt = performance.now();
      this._renderNewsTvSlide();
    }

    if (this.onStationChange) {
      this.onStationChange(STATIONS[clamped]);
    }
  }

  _bindInteractions() {
    window.addEventListener("resize", () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      this._syncFovForAspect(w / h);
      this.renderer.setSize(w, h);
    });

    // Prevent iOS Safari / Brave from hijacking 1-finger pan or 2-finger pinch on the 3D canvas
    this.renderer.domElement.addEventListener("touchmove", (e) => e.preventDefault(), { passive: false });

    // Photo-viewer style touch pan (1:1 finger tracking + inertia + 2-finger pinch zoom) + desktop mouse parallax
    this.container.addEventListener("pointerdown", (e) => {
      if (e.target !== this.renderer.domElement) return;
      this.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY, type: e.pointerType });
      this.dragPointerType = e.pointerType || "mouse";
      if (this.activePointers.size === 2) {
        // Start 2-finger pinch-to-zoom
        const pts = Array.from(this.activePointers.values());
        this.lastPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        this.isDragging = false;
        this.dragMoved = true;
        return;
      }
      this.isDragging = true;
      this.dragMoved = false;
      this.velYaw = 0;
      this.velPitch = 0;
      this.dragStartX = e.clientX;
      this.dragStartY = e.clientY;
    });

    window.addEventListener("pointermove", (e) => {
      if (this.activePointers.has(e.pointerId)) {
        this.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY, type: e.pointerType });
      }

      // 2-finger pinch-to-zoom (just like zooming a photo on mobile!)
      if (this.activePointers.size === 2) {
        const pts = Array.from(this.activePointers.values());
        const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        if (this.lastPinchDist !== null) {
          const delta = dist - this.lastPinchDist;
          this.targetZoomOffset = Math.max(-30, Math.min(8, this.targetZoomOffset - delta * 0.11));
        }
        this.lastPinchDist = dist;
        this.dragMoved = true;
        return;
      }

      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;

      if (this.isDragging) {
        const dx = e.clientX - this.dragStartX;
        const dy = e.clientY - this.dragStartY;
        if (Math.hypot(dx, dy) > 6) this.dragMoved = true;

        // Photo-style 1:1 drag: swiping RIGHT (dx > 0) turns camera LEFT (+yaw) -> shows MORE of the LEFT side!
        const isTouch = e.pointerType === "touch";
        const sensX = isTouch ? 0.004 : 0.0028;
        const sensY = isTouch ? 0.0016 : 0.0018;
        const maxYaw = isTouch ? 0.95 : 0.72;
        const maxPitch = isTouch ? 0.16 : 0.24;
        const stepYaw = dx * sensX;
        const stepPitch = dy * sensY;
        this.targetYaw = Math.max(-maxYaw, Math.min(maxYaw, this.targetYaw + stepYaw));
        this.targetPitch = Math.max(-maxPitch, Math.min(maxPitch, this.targetPitch + stepPitch));
        if (isTouch) {
          this.velYaw = stepYaw * 0.65;
          this.velPitch = stepPitch * 0.65;
        }
        this.dragStartX = e.clientX;
        this.dragStartY = e.clientY;
      } else if (e.pointerType === "mouse" && !this.isTransitioning) {
        // Smooth desktop mouse look — wider pan in Reception so both left Center Board & right TV are effortlessly clickable without dragging!
        const hoverSpan = this.currentStation === 1 ? 0.44 : 0.24;
        this.targetYaw = -nx * hoverSpan;
        this.targetPitch = ny * 0.09;
      }

      if (e.pointerType === "mouse") {
        // Hover cursor check on desktop
        this.pointerNdc.set(nx, ny);
        this.raycaster.setFromCamera(this.pointerNdc, this.camera);
        const hits = this.raycaster.intersectObjects(this.clickableMeshes, false);
        const validHit = hits.find((hit) => {
          const hs = this.hotspots.find((h) => h.id === hit.object.userData.hotspotId);
          return hs && hs.station === this.currentStation;
        });
        this.container.classList.toggle("is-hovering-hotspot", Boolean(validHit));
      }
    });

    const handlePointerEnd = (e) => {
      this.activePointers.delete(e.pointerId);
      if (this.activePointers.size < 2) {
        this.lastPinchDist = null;
      }
      if (!this.isDragging) return;
      this.isDragging = false;
      if (this.dragMoved || e.target !== this.renderer.domElement) return;

      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      this.pointerNdc.set(nx, ny);
      this.raycaster.setFromCamera(this.pointerNdc, this.camera);
      const hits = this.raycaster.intersectObjects(this.clickableMeshes, false);
      let triggered = false;
      for (const hit of hits) {
        const hid = hit.object.userData.hotspotId;
        const hs = this.hotspots.find((h) => h.id === hid);
        if (hs && hs.station === this.currentStation) {
          const el = this.pinElements.get(hid);
          if (el && el.classList.contains("hotspot-orb-wrap") && !el.classList.contains("is-open")) {
            this.openPinOrb(hid);
          } else {
            this.closeAllPinOrbs();
            this.triggerHotspot(hid);
          }
          triggered = true;
          break;
        }
      }
      if (!triggered) {
        this.closeAllPinOrbs();
      }
      // Double-tap empty space on mobile smoothly resets photo pan & zoom
      if (!triggered && e.pointerType === "touch") {
        const now = performance.now();
        if (now - this.lastTapTime < 320) {
          this.targetYaw = 0;
          this.targetPitch = 0;
          this.targetZoomOffset = 0;
          this.velYaw = 0;
          this.velPitch = 0;
        }
        this.lastTapTime = now;
      }
    };

    window.addEventListener("pointerup", handlePointerEnd);
    window.addEventListener("pointercancel", handlePointerEnd);
  }

  _updateDoors(now = performance.now()) {
    // Smoothly damp physical 3D doors (delay front door swing by 0.46s during 0->1 walk so protagonist approaches first!)
    const waitingForDoor = this.entranceDoorDelayUntil && now < this.entranceDoorDelayUntil;
    const targetEnt = (!waitingForDoor && (this.currentStation >= 1 || this.isTransitioning)) ? 1.32 : 0;
    this.doors.entrancePivot.rotation.y += (targetEnt - this.doors.entrancePivot.rotation.y) * 0.085;

    const targetFrost = this.currentStation >= 2 || (this.isTransitioning && this.doorState.frosted) ? 1.36 : 0;
    this.doors.frostedLeftPivot.rotation.y += (targetFrost - this.doors.frostedLeftPivot.rotation.y) * 0.08;
    this.doors.frostedRightPivot.rotation.y += (-targetFrost - this.doors.frostedRightPivot.rotation.y) * 0.08;

    const targetSlideZ = this.currentStation >= 3 || (this.isTransitioning && this.doorState.partition) ? -9.85 : -11.35;
    this.doors.partitionSlider.position.z += (targetSlideZ - this.doors.partitionSlider.position.z) * 0.08;

    // Interactive kids' Easter egg silver fridge door & interior glow!
    if (this.fridge) {
      const targetFridgeRot = this.fridgeOpen ? 1.88 : 0;
      this.fridge.doorPivot.rotation.y += (targetFridgeRot - this.fridge.doorPivot.rotation.y) * 0.1;
      const targetLight = this.fridgeOpen ? 4.4 : 0;
      this.fridge.fridgeLight.intensity += (targetLight - this.fridge.fridgeLight.intensity) * 0.12;
    }
  }

  _updateProjectedPins() {
    const w = this._lastW || this.container.clientWidth || window.innerWidth;
    const h = this._lastH || this.container.clientHeight || window.innerHeight;
    const portrait = isPortraitView();
    const tempV = new THREE.Vector3();

    for (const hs of this.hotspots) {
      const el = this.pinElements.get(hs.id);
      if (!el) continue;

      if (hs.station !== this.currentStation || this.isTransitioning) {
        el.style.opacity = "0";
        el.style.pointerEvents = "none";
        continue;
      }

      const pt = (portrait && hs.mobileAnchor) ? hs.mobileAnchor : hs.anchor;
      tempV.copy(pt).project(this.camera);
      // Behind camera or scrolled cleanly outside screen bounds (never pile up at edges when panning!)
      if (tempV.z > 1 || tempV.x < -1.04 || tempV.x > 1.04 || tempV.y < -1.04 || tempV.y > 1.04) {
        el.style.opacity = "0";
        el.style.pointerEvents = "none";
        continue;
      }

      let sx = (tempV.x * 0.5 + 0.5) * w;
      const sy = (-tempV.y * 0.5 + 0.5) * h;
      // Only gently keep pins inside edges at resting center view; while panning, pins track 100% true 3D position!
      if (portrait && Math.abs(this.pointerYaw) < 0.06 && Math.abs(this.zoomOffset) < 2) {
        const pad = el.classList.contains("hotspot-orb-wrap") ? 24 : (el.offsetWidth || 92) / 2 + 6;
        sx = Math.max(pad, Math.min(w - pad, sx));
      }
      if (el.classList.contains("hotspot-orb-wrap") && !el.classList.contains("is-open")) {
        el.classList.toggle("align-left", hs.id === "reception-checkin-laptop" || sx > w * 0.54);
      }
      el.style.left = `${sx.toFixed(1)}px`;
      el.style.top = `${sy.toFixed(1)}px`;
      el.style.opacity = "1";
      el.style.pointerEvents = "auto";
    }
  }

  _animate(now) {
    requestAnimationFrame(this._animate);
    this.syncViewport();

    if (this.isTransitioning && this.activeCurves) {
      const rawT = Math.min(1, (now - this.transitionStart) / this.transitionDuration);
      const t = easeInOutCubic(rawT);
      this.activeCurves.posCurve.getPointAt(t, this.camPos);
      this.activeCurves.lookCurve.getPointAt(t, this.camLook);
      if (rawT >= 1) {
        this.isTransitioning = false;
        this.pointerYaw = 0;
        this.pointerPitch = 0;
        this.targetYaw = 0;
        this.targetPitch = 0;
        const guideId = STATION_GUIDE_HOTSPOTS[this.currentStation];
        if (guideId) {
          this.openPinOrb(guideId);
        }
      }
    } else if (this.focusOverride) {
      this.camPos.lerp(this.focusOverride.pos, 0.08);
      this.camLook.lerp(this.focusOverride.look, 0.08);
    } else {
      const st = STATIONS[this.currentStation];
      this.camPos.lerp(getStationPos(st), 0.07);
      this.camLook.lerp(getStationLook(st), 0.07);
    }

    // Self-heal guard: if camera vectors ever become non-finite on mobile, snap cleanly back to current station!
    if (!Number.isFinite(this.camPos.x) || !Number.isFinite(this.camLook.x)) {
      const st = STATIONS[this.currentStation];
      this.camPos.copy(getStationPos(st));
      this.camLook.copy(getStationLook(st));
      this.isTransitioning = false;
    }

    // Apply smooth photo-gallery inertia on touch release + damped micro-look & pinch-zoom
    if (!this.isDragging && (Math.abs(this.velYaw) > 0.0002 || Math.abs(this.velPitch) > 0.0002)) {
      this.targetYaw = Math.max(-0.95, Math.min(0.95, this.targetYaw + this.velYaw));
      this.targetPitch = Math.max(-0.16, Math.min(0.16, this.targetPitch + this.velPitch));
      this.velYaw *= 0.90;
      this.velPitch *= 0.90;
    }
    this.pointerYaw += (this.targetYaw - this.pointerYaw) * 0.14;
    this.pointerPitch += (this.targetPitch - this.pointerPitch) * 0.14;

    if (Math.abs(this.targetZoomOffset - this.zoomOffset) > 0.02) {
      this.zoomOffset += (this.targetZoomOffset - this.zoomOffset) * 0.14;
      this.camera.fov = Math.max(36, Math.min(88, this.baseFov + this.zoomOffset));
      this.camera.updateProjectionMatrix();
    }

    this.camera.position.copy(this.camPos);
    const dir = new THREE.Vector3().subVectors(this.camLook, this.camPos);
    if (!this.isTransitioning && !this.focusOverride) {
      dir.applyAxisAngle(new THREE.Vector3(0, 1, 0), this.pointerYaw);
      dir.y += this.pointerPitch * dir.length() * 0.55;
    }
    this.camera.lookAt(
      this.camPos.x + dir.x,
      this.camPos.y + dir.y,
      this.camPos.z + dir.z
    );

    this._updateDoors(now);
    this._updateConfetti(0.016);
    if (this.currentStation === 1 && this.centerEvents.length > 1 && now - this.lastCenterSlideAt > 4000) {
      this.lastCenterSlideAt = now;
      this.currentCenterIdx = (this.currentCenterIdx + 1) % this.centerEvents.length;
      this._renderCenterBoardSlide();
    }
    const newsTvDelay = this.currentNewsTvIdx === 0 ? 5000 : 4200;
    if (this.currentStation === 1 && this.newsTvSlides.length > 1 && now - this.lastNewsTvSlideAt > newsTvDelay) {
      this.lastNewsTvSlideAt = now;
      this.currentNewsTvIdx = (this.currentNewsTvIdx + 1) % this.newsTvSlides.length;
      this._renderNewsTvSlide();
    }
    if (this.wavingArmPivot) {
      this.wavingArmPivot.rotation.z = Math.sin(now * 0.0042) * 0.28 + 0.12;
    }

    // Silky C2-continuous (Perlin smootherstep) POV eye-adaptation light radiating FROM THE SANCTUARY GLASS DOOR CROSS:
    // 0.00–1.05s: protagonist walks up & pushes glass door open (normal lighting — light waits until door swings open!)
    // 1.05–2.15s: silky bloom radiating outward from the Sanctuary glass-door cross to peak
    // 2.15–4.55s: ZERO hold at maximum — immediately begins gentle, eye-comfortable 2.4s adaptation back to normal!
    if (this.gloryStart > 0) {
      const elapsed = (now - this.gloryStart) / 1000;
      const smoother = (u) => u * u * u * (u * (u * 6 - 15) + 10);
      let k = 0;
      if (elapsed < 1.05) {
        k = 0;
      } else if (elapsed < 2.15) {
        k = smoother((elapsed - 1.05) / 1.10);
      } else if (elapsed < 4.55) {
        k = 1.0 - smoother((elapsed - 2.15) / 2.40);
      } else {
        this.gloryStart = 0;
        k = 0;
      }
      // 1) Real 3D light surging outward from the Sanctuary door cross + gentle perceptual camera exposure
      if (this.crossDoorGloryLight) {
        this.crossDoorGloryLight.intensity = 22 * k;
      }
      this.renderer.toneMappingExposure = this.baseExposure * Math.pow(2.45, k);
      // 2) Project the exact 3D Sanctuary glass-door cross onto 2D screen so the atmospheric bloom tracks the cross live!
      const gEl = document.getElementById("glory-shine");
      if (gEl) {
        const proj = this.gloryOrigin3D.clone().project(this.camera);
        const gx = Math.max(12, Math.min(88, (proj.x * 0.5 + 0.5) * 100));
        const gy = Math.max(15, Math.min(78, (-proj.y * 0.5 + 0.5) * 100));
        gEl.style.setProperty("--glory-x", `${gx.toFixed(1)}%`);
        gEl.style.setProperty("--glory-y", `${gy.toFixed(1)}%`);
        gEl.style.opacity = (0.80 * k).toFixed(4);
      }
    } else if (this.renderer.toneMappingExposure !== this.baseExposure) {
      this.renderer.toneMappingExposure = this.baseExposure;
      if (this.crossDoorGloryLight) this.crossDoorGloryLight.intensity = 0;
      const gEl = document.getElementById("glory-shine");
      if (gEl) gEl.style.opacity = "0";
    }

    this.renderer.render(this.scene, this.camera);
    this._updateProjectedPins();
    this._updateMobilePanGuides();
    if (this.onFrameTick) this.onFrameTick();
  }

  _updateMobilePanGuides() {
    const leftBtn = document.getElementById("pan-guide-left");
    const rightBtn = document.getElementById("pan-guide-right");
    if (!leftBtn || !rightBtn) return;
    const show = isPortraitView() && this.currentStation > 0 && !this.isTransitioning && !this.focusOverride;
    leftBtn.hidden = !show;
    rightBtn.hidden = !show;
    if (show) {
      leftBtn.classList.toggle("is-dimmed", this.targetYaw > 0.62);
      rightBtn.classList.toggle("is-dimmed", this.targetYaw < -0.62);
    }
  }
}
