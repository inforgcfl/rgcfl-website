import * as THREE from "./vendor/three.module.min.js";
import { createMaterials } from "./materials3d.js";
import { buildChurchWorld } from "./rooms3d.js";

export const STATIONS = [
  {
    index: 0,
    name: "祥華商場 L304 正門",
    hint: "點擊 L304 玻璃大門推門進入教會",
    pos: new THREE.Vector3(-0.35, 1.56, 3.85),
    look: new THREE.Vector3(0.45, 1.45, -0.5)
  },
  {
    index: 1,
    name: "接待處 · 銘恩園服務中心",
    hint: "左右輕移視角，點擊揮手社工、程序表、奉獻箱、最新消息或「進入禮堂」",
    pos: new THREE.Vector3(0.15, 1.62, -0.18),
    look: new THREE.Vector3(1.15, 1.48, -5.2)
  },
  {
    index: 2,
    name: "L304 禮堂主堂",
    hint: "左右輕移視角，點擊查閱講道與靈修、年度主題直播或原創詩歌",
    pos: new THREE.Vector3(2.45, 1.68, -11.08),
    look: new THREE.Vector3(-3.85, 2.05, -11.08)
  },
  {
    index: 3,
    name: "多功能活動室 · 教會圖書館",
    hint: "點擊查閱神學及聖經課程、各團契及小組、主內連結或認識粉嶺堂",
    pos: new THREE.Vector3(13.25, 1.64, -11.45),
    look: new THREE.Vector3(18.5, 1.44, -10.65)
  }
];

function buildTransitionCurves(fromIdx, toIdx) {
  // Multi-waypoint architectural walkthrough paths through doorways
  if (fromIdx === 0 && toIdx === 1) {
    return {
      posCurve: new THREE.CatmullRomCurve3([
        STATIONS[0].pos.clone(),
        new THREE.Vector3(-1.82, 1.58, 1.35),
        new THREE.Vector3(-1.82, 1.58, -0.55),
        STATIONS[1].pos.clone()
      ]),
      lookCurve: new THREE.CatmullRomCurve3([
        STATIONS[0].look.clone(),
        new THREE.Vector3(-1.82, 1.48, -2.2),
        new THREE.Vector3(0.2, 1.45, -4.6),
        STATIONS[1].look.clone()
      ])
    };
  }
  if (fromIdx === 1 && toIdx === 2) {
    return {
      posCurve: new THREE.CatmullRomCurve3([
        STATIONS[1].pos.clone(),
        new THREE.Vector3(-0.3, 1.58, -4.6),
        new THREE.Vector3(-0.3, 1.58, -7.9),
        new THREE.Vector3(0.2, 1.64, -10.4),
        STATIONS[2].pos.clone()
      ]),
      lookCurve: new THREE.CatmullRomCurve3([
        STATIONS[1].look.clone(),
        new THREE.Vector3(-0.3, 1.5, -8.8),
        new THREE.Vector3(-1.4, 1.65, -10.9),
        new THREE.Vector3(-3.5, 2.05, -11.2),
        STATIONS[2].look.clone()
      ])
    };
  }
  if (fromIdx === 2 && toIdx === 3) {
    return {
      posCurve: new THREE.CatmullRomCurve3([
        STATIONS[2].pos.clone(),
        new THREE.Vector3(6.2, 1.65, -11.15),
        new THREE.Vector3(11.1, 1.63, -11.35),
        STATIONS[3].pos.clone()
      ]),
      lookCurve: new THREE.CatmullRomCurve3([
        STATIONS[2].look.clone(),
        new THREE.Vector3(11.5, 1.6, -11.35),
        new THREE.Vector3(15.5, 1.52, -11.2),
        STATIONS[3].look.clone()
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
    posCurve: new THREE.CatmullRomCurve3([STATIONS[fromIdx].pos.clone(), STATIONS[toIdx].pos.clone()]),
    lookCurve: new THREE.CatmullRomCurve3([STATIONS[fromIdx].look.clone(), STATIONS[toIdx].look.clone()])
  };
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export class ChurchScene3D {
  constructor({ container, hotspotsLayer, onHotspotTrigger, onStationChange }) {
    this.container = container;
    this.hotspotsLayer = hotspotsLayer;
    this.onHotspotTrigger = onHotspotTrigger;
    this.onStationChange = onStationChange;

    this.currentStation = 0;
    this.isTransitioning = false;
    this.transitionStart = 0;
    this.transitionDuration = 1950;
    this.activeCurves = null;

    this.focusOverride = null; // When inspecting a specific object
    this.camPos = STATIONS[0].pos.clone();
    this.camLook = STATIONS[0].look.clone();

    // Micro-look offset (mouse hover + drag pan)
    this.pointerYaw = 0;
    this.pointerPitch = 0;
    this.targetYaw = 0;
    this.targetPitch = 0;
    this.isDragging = false;
    this.dragStartX = 0;
    this.dragStartY = 0;
    this.dragMoved = false;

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
    const w = window.innerWidth;
    const h = window.innerHeight;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xEDE4D5);
    this.scene.fog = new THREE.FogExp2(0xEDE4D5, 0.024);

    this.camera = new THREE.PerspectiveCamera(54, w / h, 0.1, 60);
    this._syncFovForAspect(w / h);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
      logarithmicDepthBuffer: true
    });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.06;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.container.innerHTML = "";
    this.container.appendChild(this.renderer.domElement);

    this.mats = createMaterials();
    const built = buildChurchWorld(this.scene, this.mats);
    this.doors = built.doors;
    this.wavingArmPivot = built.wavingArmPivot;
    this.clickableMeshes = built.clickableMeshes;
    this.hotspots = built.hotspots;

    this.raycaster = new THREE.Raycaster();
    this.pointerNdc = new THREE.Vector2();
  }

  _syncFovForAspect(aspect) {
    // Slightly wider FOV so both left counter & right scrolls fit comfortably across screens
    this.camera.fov = aspect < 0.85 ? 70 : aspect < 1.2 ? 62 : 56;
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
  }

  _buildDomPins() {
    this.hotspotsLayer.innerHTML = "";
    this.pinElements = new Map();
    for (const hs of this.hotspots) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "hotspot-pin" + (hs.isCta ? " hotspot-pin--cta" : "");
      btn.dataset.hotspotId = hs.id;
      const subHtml = hs.subtitle ? `<span class="hotspot-sub">${hs.subtitle}</span>` : "";
      btn.innerHTML = `<span class="hotspot-dot" aria-hidden="true"></span><span class="hotspot-text"><span class="hotspot-main">${hs.title}</span>${subHtml}</span>`;
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.triggerHotspot(hs.id);
      });
      this.hotspotsLayer.appendChild(btn);
      this.pinElements.set(hs.id, btn);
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

  goToStation(targetIdx) {
    const clamped = Math.max(0, Math.min(STATIONS.length - 1, targetIdx));
    this.focusOverride = null;
    if (clamped === this.currentStation && !this.isTransitioning) return;

    const fromIdx = this.currentStation;
    this.currentStation = clamped;
    this.activeCurves = buildTransitionCurves(fromIdx, clamped);
    this.transitionDuration = Math.abs(clamped - fromIdx) > 1 ? 1500 : 1950;
    this.transitionStart = performance.now();
    this.isTransitioning = true;
    this.targetYaw = 0;
    this.targetPitch = 0;

    // Update target door openings along the journey
    this.doorState.entrance = clamped >= 1 || fromIdx >= 1 ? 1 : 0;
    this.doorState.frosted = clamped >= 2 || fromIdx >= 2 ? 1 : 0;
    this.doorState.partition = clamped >= 3 || fromIdx >= 3 ? 1 : 0;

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

    // Pointer hover + drag micro-look + 3D object raycast click
    this.container.addEventListener("pointerdown", (e) => {
      this.isDragging = true;
      this.dragMoved = false;
      this.dragStartX = e.clientX;
      this.dragStartY = e.clientY;
    });

    window.addEventListener("pointermove", (e) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;

      if (this.isDragging) {
        const dx = e.clientX - this.dragStartX;
        const dy = e.clientY - this.dragStartY;
        if (Math.hypot(dx, dy) > 6) this.dragMoved = true;
        this.targetYaw = Math.max(-0.62, Math.min(0.62, this.targetYaw - dx * 0.0026));
        this.targetPitch = Math.max(-0.24, Math.min(0.24, this.targetPitch - dy * 0.0018));
        this.dragStartX = e.clientX;
        this.dragStartY = e.clientY;
      } else {
        // Gentle parallax micro-look on desktop mouse move
        this.targetYaw = -nx * 0.22;
        this.targetPitch = ny * 0.1;
      }

      // Hover cursor check
      this.pointerNdc.set(nx, ny);
      this.raycaster.setFromCamera(this.pointerNdc, this.camera);
      const hits = this.raycaster.intersectObjects(this.clickableMeshes, false);
      const validHit = hits.find((hit) => {
        const hs = this.hotspots.find((h) => h.id === hit.object.userData.hotspotId);
        return hs && hs.station === this.currentStation;
      });
      this.container.classList.toggle("is-hovering-hotspot", Boolean(validHit));
    });

    window.addEventListener("pointerup", (e) => {
      if (!this.isDragging) return;
      this.isDragging = false;
      if (this.dragMoved || e.target !== this.renderer.domElement) return;

      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      this.pointerNdc.set(nx, ny);
      this.raycaster.setFromCamera(this.pointerNdc, this.camera);
      const hits = this.raycaster.intersectObjects(this.clickableMeshes, false);
      for (const hit of hits) {
        const hid = hit.object.userData.hotspotId;
        const hs = this.hotspots.find((h) => h.id === hid);
        if (hs && hs.station === this.currentStation) {
          this.triggerHotspot(hid);
          break;
        }
      }
    });
  }

  _updateDoors() {
    // Smoothly damp physical 3D doors
    const targetEnt = this.currentStation >= 1 || this.isTransitioning ? 1.32 : 0;
    this.doors.entrancePivot.rotation.y += (targetEnt - this.doors.entrancePivot.rotation.y) * 0.08;

    const targetFrost = this.currentStation >= 2 || (this.isTransitioning && this.doorState.frosted) ? 1.36 : 0;
    this.doors.frostedLeftPivot.rotation.y += (targetFrost - this.doors.frostedLeftPivot.rotation.y) * 0.08;
    this.doors.frostedRightPivot.rotation.y += (-targetFrost - this.doors.frostedRightPivot.rotation.y) * 0.08;

    const targetSlideZ = this.currentStation >= 3 || (this.isTransitioning && this.doorState.partition) ? -9.85 : -11.35;
    this.doors.partitionSlider.position.z += (targetSlideZ - this.doors.partitionSlider.position.z) * 0.08;
  }

  _updateProjectedPins() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const tempV = new THREE.Vector3();

    for (const hs of this.hotspots) {
      const el = this.pinElements.get(hs.id);
      if (!el) continue;

      if (hs.station !== this.currentStation || this.isTransitioning) {
        el.style.opacity = "0";
        el.style.pointerEvents = "none";
        continue;
      }

      tempV.copy(hs.anchor).project(this.camera);
      // Behind camera or way off screen
      if (tempV.z > 1 || tempV.x < -1.08 || tempV.x > 1.08 || tempV.y < -1.08 || tempV.y > 1.08) {
        el.style.opacity = "0";
        el.style.pointerEvents = "none";
        continue;
      }

      const sx = (tempV.x * 0.5 + 0.5) * w;
      const sy = (-tempV.y * 0.5 + 0.5) * h;
      el.style.left = `${sx.toFixed(1)}px`;
      el.style.top = `${sy.toFixed(1)}px`;
      el.style.opacity = "1";
      el.style.pointerEvents = "auto";
    }
  }

  _animate(now) {
    requestAnimationFrame(this._animate);

    if (this.isTransitioning && this.activeCurves) {
      const rawT = Math.min(1, (now - this.transitionStart) / this.transitionDuration);
      const t = easeInOutCubic(rawT);
      this.activeCurves.posCurve.getPointAt(t, this.camPos);
      this.activeCurves.lookCurve.getPointAt(t, this.camLook);
      if (rawT >= 1) {
        this.isTransitioning = false;
      }
    } else if (this.focusOverride) {
      this.camPos.lerp(this.focusOverride.pos, 0.08);
      this.camLook.lerp(this.focusOverride.look, 0.08);
    } else {
      const st = STATIONS[this.currentStation];
      this.camPos.lerp(st.pos, 0.07);
      this.camLook.lerp(st.look, 0.07);
    }

    // Apply damped micro-look rotation around camera position
    this.pointerYaw += (this.targetYaw - this.pointerYaw) * 0.08;
    this.pointerPitch += (this.targetPitch - this.pointerPitch) * 0.08;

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

    this._updateDoors();
    if (this.wavingArmPivot) {
      this.wavingArmPivot.rotation.z = Math.sin(now * 0.0042) * 0.28 + 0.12;
    }
    this.renderer.render(this.scene, this.camera);
    this._updateProjectedPins();
  }
}
