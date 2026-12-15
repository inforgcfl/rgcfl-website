import * as THREE from "./vendor/three.module.min.js";

function box(w, h, d, mat, x = 0, y = 0, z = 0, parent = null) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  if (parent) parent.add(m);
  return m;
}

function addTableWithLegs(w, d, h, topMat, legMat, x, z, parent) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  box(w, 0.05, d, topMat, 0, h, 0, g);
  const ox = w / 2 - 0.07;
  const oz = d / 2 - 0.07;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      box(0.05, h - 0.025, 0.05, legMat, sx * ox, (h - 0.025) / 2, sz * oz, g);
    }
  }
  parent.add(g);
  return g;
}

function addPoinsettiaPot(x, z, mats, parent) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.3, 14), mats.goldFoil);
  pot.position.y = 0.15;
  g.add(pot);
  const leaves = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), mats.leafGreen);
  leaves.scale.set(1, 0.65, 1);
  leaves.position.y = 0.36;
  g.add(leaves);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const bloom = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), mats.poinsettiaRed);
    bloom.position.set(Math.cos(a) * 0.12, 0.48, Math.sin(a) * 0.12);
    g.add(bloom);
  }
  parent.add(g);
}

export function buildChurchWorld(scene, mats) {
  const root = new THREE.Group();
  scene.add(root);

  const clickableMeshes = [];
  const hotspots = [];

  function registerHotspot({ id, station, label, isCta = false, anchor, camFocus, meshes, action }) {
    for (const m of meshes) {
      m.userData.hotspotId = id;
      clickableMeshes.push(m);
    }
    hotspots.push({
      id,
      station,
      label,
      isCta,
      anchor: new THREE.Vector3(...anchor),
      camFocus: camFocus ? { pos: new THREE.Vector3(...camFocus.pos), look: new THREE.Vector3(...camFocus.look) } : null,
      action
    });
  }

  /* ========================================================================
     GLOBAL AMBIENT & DIRECTIONAL WARM FILL
     ======================================================================== */
  const hemi = new THREE.HemisphereLight(0xFFF6E6, 0xC9B99F, 0.85);
  scene.add(hemi);

  /* ========================================================================
     ZONE 1: MALL CORRIDOR & L304 FULL-GLASS STOREFRONT (z = +5.5 to 0)
     ======================================================================== */
  const mallFloor = new THREE.Mesh(new THREE.PlaneGeometry(14, 7.5), mats.mallFloor);
  mallFloor.rotation.x = -Math.PI / 2;
  mallFloor.position.set(1.2, 0, 3.75);
  mallFloor.receiveShadow = true;
  root.add(mallFloor);

  // Mall corridor ceiling & side pillars
  box(14, 0.25, 7.5, mats.warmWall, 1.2, 3.15, 3.75, root);
  box(11.6, 0.58, 0.36, mats.whiteWall, 1.2, 2.74, 0.0, root); // White storefront header beam
  box(0.8, 3.05, 0.6, mats.warmTanPartition, -3.5, 1.525, 0.1, root); // Left mall column
  box(0.8, 3.05, 0.6, mats.warmTanPartition, 5.9, 1.525, 0.1, root); // Right mall column

  // Festive poinsettias flanking storefront
  addPoinsettiaPot(-2.95, 0.42, mats, root);
  addPoinsettiaPot(-2.55, 0.45, mats, root);
  addPoinsettiaPot(5.05, 0.42, mats, root);
  addPoinsettiaPot(5.45, 0.45, mats, root);

  // Storefront Left Fixed Glass (-3.1 to -2.5) + Animated Glass Entrance Door (-2.5 to -1.3)
  box(0.6, 2.45, 0.04, mats.clearGlass, -2.8, 1.225, 0, root);
  box(0.24, 0.1, 0.05, mats.darkWalnut, -2.8, 2.15, 0.03, root); // L304 room plate

  const entrancePivot = new THREE.Group();
  entrancePivot.position.set(-2.5, 0, 0); // Hinge on left
  root.add(entrancePivot);
  const doorGlass = box(1.18, 2.42, 0.04, mats.clearGlass, 0.59, 1.21, 0, entrancePivot);
  const doorFrameTop = box(1.18, 0.06, 0.06, mats.metalSilver, 0.59, 2.4, 0, entrancePivot);
  const doorFrameBot = box(1.18, 0.08, 0.06, mats.metalSilver, 0.59, 0.04, 0, entrancePivot);
  const doorHandle = box(0.035, 0.95, 0.08, mats.metalSilver, 1.04, 1.18, 0.05, entrancePivot);

  registerHotspot({
    id: "push-entrance-door",
    station: 0,
    label: "推門進入粉嶺堂",
    isCta: true,
    anchor: [-1.85, 1.28, 0.12],
    meshes: [doorGlass, doorFrameTop, doorFrameBot, doorHandle],
    action: { type: "enter-church" }
  });

  // Storefront Right Large Glass Window (x = -1.3 to +5.45)
  box(6.75, 2.45, 0.03, mats.clearGlass, 2.075, 1.225, 0, root);
  for (const mx of [-1.3, 0.95, 3.2, 5.45]) {
    box(0.04, 2.45, 0.06, mats.metalSilver, mx, 1.225, 0, root);
  }

  // Hanging backlit wooden sign: "基督教銘恩堂粉嶺堂 · 銘恩園服務中心"
  const mingenSignBox = box(3.4, 0.48, 0.1, mats.lightOak, 1.35, 2.08, -0.18, root);
  const mingenSignFace = new THREE.Mesh(new THREE.PlaneGeometry(3.36, 0.45), mats.signMingEn);
  mingenSignFace.position.set(1.35, 2.08, -0.125);
  root.add(mingenSignFace);

  // Lower glass teal worship schedule banner
  const storefrontBanner = new THREE.Mesh(new THREE.PlaneGeometry(4.9, 0.86), mats.signStorefrontBanner);
  storefrontBanner.position.set(1.75, 0.48, 0.025);
  root.add(storefrontBanner);

  registerHotspot({
    id: "exterior-mingen-sign",
    station: 0,
    label: "銘恩園服務中心",
    anchor: [1.35, 2.08, 0.08],
    meshes: [mingenSignBox, mingenSignFace],
    action: { type: "drawer", view: "mingen", location: "L304 正門 · 銘恩園服務中心" }
  });

  const mallLight = new THREE.PointLight(0xFFF2DC, 5.5, 11);
  mallLight.position.set(0.5, 2.85, 2.8);
  root.add(mallLight);

  /* ========================================================================
     ZONE 2: RECEPTION, 銘恩園 COUNTER & 街坊心晴閣 CAFÉ (z = 0 to -5.6)
     ======================================================================== */
  // Continuous interior tile floor covering Zone 2, Corridor, Sanctuary & Activity Room (starts cleanly at z = 0)
  const interiorFloor = new THREE.Mesh(new THREE.PlaneGeometry(26, 15.0), mats.interiorFloor);
  interiorFloor.rotation.x = -Math.PI / 2;
  interiorFloor.position.set(7.5, 0.002, -7.5);
  interiorFloor.receiveShadow = true;
  root.add(interiorFloor);

  // Reception ceiling & perimeter walls
  box(9.0, 0.2, 5.8, mats.ceilingWhite, 1.2, 2.98, -2.8, root);
  box(0.2, 3.0, 5.8, mats.whiteWall, -3.2, 1.5, -2.8, root); // Left wall
  box(0.2, 3.0, 5.8, mats.whiteWall, 5.6, 1.5, -2.8, root);  // Right wall (scrolls hang here)

  // Signature Fluted Oak Back Wall (z = -5.6), split around Corridor Opening (x = -1.1 to +0.5)
  box(2.1, 2.55, 0.15, mats.flutedOak, -2.15, 1.275, -5.6, root);
  box(5.1, 2.55, 0.15, mats.flutedOak, 3.05, 1.275, -5.6, root);
  box(9.0, 0.48, 0.16, mats.whiteWall, 1.2, 2.76, -5.6, root); // Upper white header above fluted slats

  // "聚坊" Calligraphy Plaque above corridor entrance (x = -0.3, y = 2.66, z = -5.5)
  const jufangPlaque = new THREE.Mesh(new THREE.PlaneGeometry(1.85, 0.44), mats.signJufang);
  jufangPlaque.position.set(-0.3, 2.66, -5.5);
  root.add(jufangPlaque);

  // 1) Left: 銘恩園服務中心 Social Worker L-Counter
  const swCounterGrp = new THREE.Group();
  root.add(swCounterGrp);
  const swFront = box(1.45, 1.08, 0.62, mats.whiteWall, -2.2, 0.54, -2.55, swCounterGrp);
  box(1.42, 0.72, 0.64, mats.lightOak, -2.2, 0.36, -2.54, swCounterGrp);
  const swSide = box(0.58, 1.08, 1.9, mats.whiteWall, -1.75, 0.54, -3.75, swCounterGrp);
  box(0.6, 0.72, 1.88, mats.lightOak, -1.74, 0.36, -3.75, swCounterGrp);
  // Framed calligraphy behind counter
  box(0.46, 0.72, 0.04, mats.metalDark, -2.05, 1.75, -5.5, swCounterGrp);
  box(0.32, 0.56, 0.05, mats.warmTanPartition, -2.05, 1.75, -5.49, swCounterGrp);

  registerHotspot({
    id: "reception-mingen-counter",
    station: 1,
    label: "銘恩園服務中心",
    anchor: [-2.0, 1.22, -2.6],
    camFocus: { pos: [-0.7, 1.55, -1.3], look: [-2.1, 1.05, -3.1] },
    meshes: [swFront, swSide],
    action: { type: "drawer", view: "mingen", location: "接待處 · 銘恩園服務中心" }
  });

  // 2) Center-Right: Carved Wooden Cross Offering Box on White Stand
  const offerStand = box(0.76, 0.04, 0.54, mats.whiteWall, 1.02, 0.76, -4.92, root);
  box(0.06, 0.75, 0.06, mats.metalSilver, 1.02, 0.375, -4.92, root);
  const offerBox = box(0.34, 0.36, 0.26, mats.darkWalnut, 1.02, 0.96, -4.92, root);
  // Relief cross on front of offering box
  box(0.035, 0.2, 0.02, mats.lightOak, 1.02, 0.96, -4.78, root);
  box(0.12, 0.035, 0.02, mats.lightOak, 1.02, 1.0, -4.78, root);
  // Two pale green envelope holders beside offering box
  box(0.1, 0.16, 0.1, mats.chairSage, 0.78, 0.86, -4.88, root);
  box(0.1, 0.16, 0.1, mats.chairSage, 1.26, 0.86, -4.88, root);

  registerHotspot({
    id: "reception-offering-box",
    station: 1,
    label: "奉獻箱 · 奉獻方法",
    anchor: [1.02, 1.22, -4.85],
    camFocus: { pos: [0.6, 1.48, -3.1], look: [1.02, 0.95, -4.92] },
    meshes: [offerStand, offerBox],
    action: { type: "drawer", view: "giving", location: "接待處 · 奉獻箱" }
  });

  // 3) Right: Worship Reception Desk (Weekly Bulletins, Schedule & Forms)
  const recDesk = addTableWithLegs(1.75, 0.78, 0.75, mats.lightOak, mats.darkWalnut, 2.05, -3.45, root);
  const bulletinSheet1 = box(0.32, 0.02, 0.42, mats.whiteWall, 1.75, 0.78, -3.35, root);
  const bulletinSheet2 = box(0.32, 0.02, 0.42, mats.sofaCream, 2.2, 0.78, -3.35, root);

  registerHotspot({
    id: "reception-worship-desk",
    station: 1,
    label: "本週程序表 · 崇拜時間",
    anchor: [2.05, 1.05, -3.35],
    camFocus: { pos: [0.7, 1.55, -1.8], look: [2.05, 0.82, -3.45] },
    meshes: [...recDesk.children, bulletinSheet1, bulletinSheet2],
    action: { type: "drawer", view: "bulletins", location: "崇拜接待桌 · 程序表與聚會時間" }
  });

  // 4) Far Right: 街坊心晴閣 Café Tables, Armchairs, Scrolls, 2026-2027 Banner & Big TV
  addTableWithLegs(1.3, 0.7, 0.74, mats.lightOak, mats.lightOak, 3.55, -2.55, root);
  addTableWithLegs(1.4, 0.65, 0.74, mats.lightOak, mats.lightOak, 4.45, -4.55, root);
  // Cream lounge armchairs along right window/wall
  for (const cz of [-1.4, -2.3, -3.2]) {
    box(0.68, 0.44, 0.68, mats.sofaCream, 5.05, 0.22, cz, root);
    box(0.16, 0.78, 0.68, mats.sofaCream, 5.32, 0.39, cz, root);
  }

  // Hanging calligraphy scrolls "銘恩" & "靜寫" on right white wall (x = 5.48)
  const scroll1 = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 1.08), mats.scrollMingEn);
  scroll1.rotation.y = -Math.PI / 2;
  scroll1.position.set(5.48, 1.78, -4.15);
  root.add(scroll1);

  const scroll2 = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 1.08), mats.scrollJingXie);
  scroll2.rotation.y = -Math.PI / 2;
  scroll2.position.set(5.48, 1.78, -2.95);
  root.add(scroll2);

  // 2026 -> 2027 Panoramic Annual Theme Framed Artwork on right gallery wall
  box(0.05, 0.78, 1.72, mats.lightOak, 5.48, 1.75, -1.45, root);
  const bannerArt = new THREE.Mesh(new THREE.PlaneGeometry(1.64, 0.7), mats.banner2027);
  bannerArt.rotation.y = -Math.PI / 2;
  bannerArt.position.set(5.45, 1.75, -1.45);
  root.add(bannerArt);

  // Reception Flat-screen TV + "街坊心晴閣" Arched Sign on Fluted Oak Back Wall
  const cafeSignMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.42), mats.signCafe);
  cafeSignMesh.position.set(3.85, 2.28, -5.51);
  root.add(cafeSignMesh);

  const recTvFrame = box(1.42, 0.84, 0.07, mats.metalDark, 3.85, 1.58, -5.5, root);
  const recTvScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.34, 0.76), mats.tvScreen2027);
  recTvScreen.position.set(3.85, 1.58, -5.46);
  root.add(recTvScreen);

  registerHotspot({
    id: "reception-news-tv",
    station: 1,
    label: "大電視 · 最新消息及報名",
    anchor: [3.85, 1.62, -5.35],
    camFocus: { pos: [2.2, 1.56, -2.8], look: [3.85, 1.58, -5.45] },
    meshes: [recTvFrame, recTvScreen, cafeSignMesh],
    action: { type: "drawer", view: "news", location: "街坊心晴閣 · 最新消息及活動報名" }
  });

  const recLight1 = new THREE.PointLight(0xFFF0D4, 6.0, 10);
  recLight1.position.set(0.2, 2.75, -2.6);
  root.add(recLight1);
  const recLight2 = new THREE.PointLight(0xFFECC8, 5.5, 10);
  recLight2.position.set(3.6, 2.75, -3.5);
  root.add(recLight2);

  /* ========================================================================
     SHORT WIDE CORRIDOR & FROSTED SAGE GLASS DOUBLE DOORS (z = -5.6 to -8.4)
     ======================================================================== */
  box(1.9, 0.18, 2.9, mats.ceilingWhite, -0.3, 2.85, -7.0, root);
  box(0.16, 2.85, 2.8, mats.whiteWall, -1.15, 1.425, -7.0, root); // Left corridor wall (copier room)
  box(0.16, 2.85, 2.8, mats.whiteWall, 0.55, 1.425, -7.0, root);  // Right corridor wall (admin office)
  box(0.05, 2.1, 0.85, mats.warmTanPartition, -1.06, 1.05, -6.9, root); // Copier room door
  box(0.05, 2.1, 0.85, mats.warmTanPartition, 0.46, 1.05, -6.9, root);  // Office door

  // Animated Seafoam-Sage Frosted Glass Double Doors at z = -8.4 (x = -1.1 to +0.5)
  const frostedLeftPivot = new THREE.Group();
  frostedLeftPivot.position.set(-1.08, 0, -8.4);
  root.add(frostedLeftPivot);
  box(0.78, 2.38, 0.05, mats.frostedSageGlass, 0.39, 1.19, 0, frostedLeftPivot);
  box(0.55, 0.04, 0.09, mats.metalDark, 0.45, 1.08, 0, frostedLeftPivot);

  const frostedRightPivot = new THREE.Group();
  frostedRightPivot.position.set(0.48, 0, -8.4);
  root.add(frostedRightPivot);
  box(0.78, 2.38, 0.05, mats.frostedSageGlass, -0.39, 1.19, 0, frostedRightPivot);
  box(0.55, 0.04, 0.09, mats.metalDark, -0.45, 1.08, 0, frostedRightPivot);

  /* ========================================================================
     ZONE 3: L304 MAIN SANCTUARY (x = -4.2 to +12.0, z = -8.4 to -14.2)
     Vaulted white ceiling (y up to 5.6m), pendant lamps, backlit cross,
     borderless 2027 wall projection, pulpit, white digital piano & partition.
     ======================================================================== */
  // Left Stage / Chancel Wall (x = -4.2, facing +X down the sanctuary)
  box(0.22, 5.7, 6.0, mats.whiteWall, -4.2, 2.85, -11.3, root);
  // Flanking vertical light-oak architectural pilasters on chancel wall
  box(0.12, 4.9, 0.42, mats.lightOak, -4.08, 2.45, -8.9, root);
  box(0.12, 4.9, 0.42, mats.lightOak, -4.08, 2.45, -12.35, root);

  // Sanctuary +Z Wall (z = -8.4): left of frosted doors (-4.2 to -1.1), header above doors, and right side (+0.5 to +12.0)
  box(3.15, 3.3, 0.2, mats.warmWall, -2.65, 1.65, -8.4, root);
  box(1.65, 0.95, 0.2, mats.warmWall, -0.3, 2.86, -8.4, root);
  box(11.6, 3.3, 0.2, mats.warmWall, 6.3, 1.65, -8.4, root);
  // Admin office window (x = 1.6 to 4.3)
  box(2.6, 1.25, 0.06, mats.clearGlass, 2.9, 1.72, -8.49, root);
  box(2.64, 0.06, 0.1, mats.lightOak, 2.9, 1.08, -8.49, root);
  // Signature Light-Oak Tall Storage Cabinets (x = 5.0 to 10.6)
  for (let i = 0; i < 6; i++) {
    box(0.88, 2.48, 0.48, mats.lightOak, 5.4 + i * 0.91, 1.24, -8.68, root);
  }

  // Sanctuary -Z Wall (z = -14.2: Emergency Exit near stage + Beige Pleated Curtains along hall)
  box(16.4, 3.3, 0.2, mats.warmWall, 3.9, 1.65, -14.2, root);
  // White Double Emergency Exit Door + Green Glowing Exit Sign (at x = -3.1, z = -14.08)
  box(1.35, 2.15, 0.08, mats.whiteWall, -3.1, 1.075, -14.08, root);
  box(0.36, 0.14, 0.06, mats.exitGreen, -3.1, 2.32, -14.06, root);
  // Beige Pleated Curtains (x = -0.8 to +11.6 along z = -14.05)
  const curtainMesh = new THREE.Mesh(new THREE.PlaneGeometry(12.4, 2.75), mats.curtain);
  curtainMesh.position.set(5.4, 1.375, -14.04);
  root.add(curtainMesh);

  // Side Soffit Ledges (y = 3.2m) + High Vaulted Pitched White Ceiling (peak y = 5.6m along X)
  box(16.4, 0.42, 0.85, mats.whiteWall, 3.9, 3.25, -8.78, root);
  box(16.4, 0.42, 0.85, mats.whiteWall, 3.9, 3.25, -13.82, root);

  const roofSlope1 = box(16.4, 0.16, 3.6, mats.ceilingWhite, 3.9, 4.45, -9.95, root);
  roofSlope1.rotation.x = 0.62;
  const roofSlope2 = box(16.4, 0.16, 3.6, mats.ceilingWhite, 3.9, 4.45, -12.65, root);
  roofSlope2.rotation.x = -0.62;

  // Two Rows of White Cylindrical Pendant Lamps hanging from vaulted ceiling
  for (const px of [-1.8, 0.8, 3.4, 6.0, 8.6, 10.8]) {
    for (const pz of [-10.0, -12.6]) {
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1.85, 6), mats.whiteWall);
      cord.position.set(px, 4.25, pz);
      root.add(cord);
      const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.22, 16), mats.whiteWall);
      shade.position.set(px, 3.28, pz);
      root.add(shade);
      const bulb = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.03, 14), mats.glowWarm);
      bulb.position.set(px, 3.17, pz);
      root.add(bulb);
    }
  }

  // Warm 3000K Sanctuary Lights
  for (const lx of [-2.2, 2.5, 7.2, 10.8]) {
    const pl = new THREE.PointLight(0xFFF1D6, 8.5, 13);
    pl.position.set(lx, 3.4, -11.3);
    root.add(pl);
  }

  // Raised Light-Oak Stage Platform (x = -4.05 to -2.35, z = -9.0 to -12.4)
  box(1.75, 0.22, 3.45, mats.lightOak, -3.2, 0.11, -10.7, root);

  // Stage Equipment (Near to Far: Yamaha Speaker -> Roland Drum Kit -> Light Oak Pulpit)
  box(0.46, 1.35, 0.46, mats.metalDark, -3.72, 0.9, -9.25, root); // Speaker stack
  const drumBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.35, 16), mats.metalDark);
  drumBase.rotation.z = Math.PI / 2;
  drumBase.position.set(-3.45, 0.45, -9.95);
  root.add(drumBase);
  const cymbal1 = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.015, 16), mats.metalDark);
  cymbal1.position.set(-3.35, 1.05, -9.75);
  root.add(cymbal1);

  // Light-Oak Pulpit + Purple Velvet Communion Table
  const pulpit = box(0.62, 1.12, 0.72, mats.lightOak, -3.05, 0.78, -11.35, root);
  box(0.85, 0.76, 0.58, mats.velvetPurple, -2.2, 0.38, -11.35, root); // Communion table

  // Backlit Wooden Cross on White Chancel Wall
  const crossV = box(0.08, 1.35, 0.07, mats.lightOak, -4.03, 3.65, -9.85, root);
  const crossH = box(0.08, 0.09, 0.86, mats.lightOak, -4.03, 3.98, -9.85, root);
  const crossHalo = box(0.03, 1.45, 0.94, mats.glowWarm, -4.07, 3.68, -9.85, root);
  const crossLight = new THREE.PointLight(0xFFE4AD, 4.5, 5);
  crossLight.position.set(-3.75, 3.7, -9.85);
  root.add(crossLight);

  registerHotspot({
    id: "sanctuary-pulpit-cross",
    station: 2,
    label: "講台 · 438 篇靈修與講道",
    anchor: [-3.05, 1.55, -11.35],
    camFocus: { pos: [0.5, 1.65, -11.1], look: [-3.4, 1.9, -10.8] },
    meshes: [pulpit, crossV, crossH, crossHalo],
    action: { type: "drawer", view: "pastoral", location: "L304 禮堂講台 · 牧聲道靈修與講道" }
  });

  // Borderless Direct White-Wall Projection (2027 Annual Theme "信仰突破、義人發旺")
  const wallProj = new THREE.Mesh(new THREE.PlaneGeometry(2.15, 1.62), mats.wallProjection2027);
  wallProj.rotation.y = Math.PI / 2;
  wallProj.position.set(-4.06, 2.85, -11.32);
  root.add(wallProj);

  registerHotspot({
    id: "sanctuary-wall-projection",
    station: 2,
    label: "年題投影 · 主日午堂直播",
    anchor: [-4.0, 2.85, -11.32],
    camFocus: { pos: [0.8, 1.72, -11.2], look: [-4.0, 2.75, -11.32] },
    meshes: [wallProj],
    action: { type: "drawer", view: "theme-live", location: "禮堂主堂 · 年度主題與網上直播" }
  });

  // Right-Angle Corner White Yamaha Digital Piano & Bench (x = -1.95, z = -13.35)
  const pianoBody = box(1.36, 0.16, 0.42, mats.whiteWall, -1.85, 0.82, -13.35, root);
  const pianoKeys = box(1.22, 0.04, 0.16, mats.metalDark, -1.85, 0.91, -13.22, root);
  box(0.06, 0.76, 0.36, mats.metalDark, -2.4, 0.38, -13.35, root);
  box(0.06, 0.76, 0.36, mats.metalDark, -1.3, 0.38, -13.35, root);
  const pianoBench = box(0.68, 0.48, 0.34, mats.metalDark, -1.85, 0.24, -13.78, root);

  registerHotspot({
    id: "sanctuary-white-piano",
    station: 2,
    label: "敬拜數碼琴 · 原創詩歌",
    anchor: [-1.85, 1.15, -13.35],
    camFocus: { pos: [0.6, 1.55, -11.6], look: [-1.85, 0.85, -13.35] },
    meshes: [pianoBody, pianoKeys, pianoBench, drumBase, cymbal1],
    action: { type: "drawer", view: "hymns", location: "禮堂敬拜區 · 粉嶺堂原創詩歌" }
  });

  // Neatly arranged sanctuary chairs along right/curtain side + AV Sound Desk near back partition
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 3; col++) {
      const cx = 2.4 + row * 1.45;
      const cz = -12.3 - col * 0.62;
      box(0.46, 0.44, 0.46, mats.chairSage, cx, 0.22, cz, root);
      box(0.06, 0.82, 0.46, mats.chairSage, cx + 0.2, 0.41, cz, root);
    }
  }
  box(0.95, 1.05, 1.45, mats.lightOak, 11.2, 0.525, -9.55, root); // Sound control desk

  // Far End Tall Activity Room Partition Wall (x = +12.0, z = -8.4 to -14.2) with Center Sliding Door
  box(0.22, 3.4, 2.15, mats.warmTanPartition, 12.0, 1.7, -9.475, root);  // Right fixed panel
  box(0.22, 3.4, 2.05, mats.warmTanPartition, 12.0, 1.7, -13.175, root); // Left fixed panel
  box(0.22, 1.05, 1.6, mats.warmTanPartition, 12.0, 2.875, -11.35, root); // Header above sliding door

  const partitionSlider = new THREE.Group();
  partitionSlider.position.set(12.0, 0, -11.35);
  root.add(partitionSlider);
  box(0.08, 2.35, 1.56, mats.whiteWall, 0, 1.175, 0, partitionSlider);
  box(0.1, 0.22, 0.04, mats.metalSilver, -0.02, 1.15, -0.62, partitionSlider);

  /* ========================================================================
     ZONE 4: MULTIPURPOSE ACTIVITY ROOM & CHURCH LIBRARY (x = +12.0 to +19.4)
     ======================================================================== */
  box(7.6, 0.2, 6.0, mats.ceilingWhite, 15.8, 3.05, -11.3, root);
  box(7.6, 3.1, 0.2, mats.whiteWall, 15.8, 1.55, -14.2, root); // Left wall (Pantry)
  box(7.6, 3.1, 0.2, mats.whiteWall, 15.8, 1.55, -8.4, root);  // Right wall (Bookshelves)
  box(0.22, 3.1, 6.0, mats.whiteWall, 19.5, 1.55, -11.3, root); // Far end wall (TV + Meeting Room Door)

  const libLight1 = new THREE.PointLight(0xFFF3DC, 6.5, 10);
  libLight1.position.set(14.8, 2.85, -11.2);
  root.add(libLight1);
  const libLight2 = new THREE.PointLight(0xFFF0D2, 6.0, 10);
  libLight2.position.set(17.8, 2.85, -11.2);
  root.add(libLight2);

  // Left Wall (-Z = -13.7): Walnut Pantry Kitchen Cabinets, Sink, Light-Blue Microwave & Fridge
  box(3.4, 0.88, 0.65, mats.darkWalnut, 15.0, 0.44, -13.75, root);
  box(3.44, 0.05, 0.68, mats.metalSilver, 15.0, 0.9, -13.74, root); // Grey countertop
  box(3.4, 0.72, 0.42, mats.darkWalnut, 15.0, 2.15, -13.86, root); // Upper pantry cabinets
  box(0.54, 0.34, 0.4, new THREE.MeshStandardMaterial({ color: 0x5CC2D6, roughness: 0.4 }), 13.75, 1.1, -13.75, root); // Blue microwave
  box(0.68, 1.68, 0.68, mats.metalSilver, 17.1, 0.84, -13.74, root); // Silver fridge

  // Center: Long Light-Oak Fellowship Table + Surrounding Chairs
  const longTable = addTableWithLegs(3.6, 1.15, 0.75, mats.lightOak, mats.darkWalnut, 15.7, -11.35, root);
  for (const tx of [14.4, 15.7, 17.0]) {
    box(0.46, 0.45, 0.46, mats.darkWalnut, tx, 0.225, -10.35, root);
    box(0.46, 0.45, 0.46, mats.darkWalnut, tx, 0.225, -12.35, root);
  }

  // Right Wall (+Z = -8.75): Full-Length Dark Walnut 3-Tier Library Bookshelves + Overhead Fellowship Sliding Cabinets
  const libLower = box(5.8, 0.88, 0.56, mats.darkWalnut, 15.7, 0.44, -8.78, root);
  const libMiddleBack = box(5.8, 0.92, 0.42, mats.darkWalnut, 15.7, 1.34, -8.72, root);
  const booksPlane = new THREE.Mesh(new THREE.PlaneGeometry(5.55, 0.84), mats.booksShelf);
  booksPlane.rotation.y = Math.PI;
  booksPlane.position.set(15.7, 1.34, -8.99);
  root.add(booksPlane);
  // Overhead sliding fellowship storage cabinets ("頭頂團契趟門儲物櫃")
  const fellowshipOverhead = box(5.8, 1.05, 0.54, mats.darkWalnut, 15.7, 2.34, -8.78, root);

  registerHotspot({
    id: "library-fellowship-table",
    station: 3,
    label: "長木桌與團契櫃 · 13 個團契小組",
    anchor: [15.7, 1.05, -11.35],
    camFocus: { pos: [13.2, 1.65, -11.8], look: [15.8, 1.25, -10.2] },
    meshes: [...longTable.children, fellowshipOverhead],
    action: { type: "drawer", view: "fellowships", location: "活動室 · 13 個團契及小組" }
  });

  // Far End Wall (x = 19.35): Giant Flat-Screen TV (right) + Pastors' Meeting Room White Door (left)
  box(2.1, 0.76, 0.48, mats.darkWalnut, 19.1, 0.38, -10.3, root); // TV console
  const giantTvFrame = box(0.08, 1.08, 1.92, mats.metalDark, 19.32, 1.46, -10.3, root);
  const giantTvScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.82, 0.98), mats.tvScreen2027);
  giantTvScreen.rotation.y = -Math.PI / 2;
  giantTvScreen.position.set(19.27, 1.46, -10.3);
  root.add(giantTvScreen);

  registerHotspot({
    id: "library-courses-books",
    station: 3,
    label: "圖書櫃與大電視 · 30 套神學課程",
    anchor: [17.4, 1.48, -9.3],
    camFocus: { pos: [14.3, 1.62, -11.3], look: [18.4, 1.45, -9.7] },
    meshes: [libLower, libMiddleBack, booksPlane, giantTvFrame, giantTvScreen],
    action: { type: "drawer", view: "courses", location: "教會圖書館 · 神學查經課程與借閱指引" }
  });

  // Pastors' Mobile Office / Meeting Room White Door with vertical glass window (left of TV, z = -12.45)
  const pastorDoorFrame = box(0.08, 2.18, 0.98, mats.whiteWall, 19.36, 1.09, -12.45, root);
  const pastorDoorGlass = box(0.1, 0.85, 0.16, mats.frostedSageGlass, 19.35, 1.38, -12.3, root);
  // Warm yellow notice board left of door
  box(0.04, 0.56, 0.78, new THREE.MeshStandardMaterial({ color: 0xF3D77D, roughness: 0.8 }), 19.37, 1.52, -13.45, root);

  registerHotspot({
    id: "pastors-office-door",
    station: 3,
    label: "傳道人會議室 · 認識教會及聯絡",
    anchor: [19.25, 1.38, -12.45],
    camFocus: { pos: [15.4, 1.6, -11.9], look: [19.35, 1.35, -12.45] },
    meshes: [pastorDoorFrame, pastorDoorGlass],
    action: { type: "drawer", view: "about", location: "認識教會 · 牧者歡迎辭及前往地圖" }
  });

  return {
    doors: {
      entrancePivot,
      frostedLeftPivot,
      frostedRightPivot,
      partitionSlider
    },
    clickableMeshes,
    hotspots
  };
}
