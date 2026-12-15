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
  const ox = w / 2 - 0.08;
  const oz = d / 2 - 0.08;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      box(0.055, h - 0.025, 0.055, legMat, sx * ox, (h - 0.025) / 2, sz * oz, g);
    }
  }
  parent.add(g);
  return g;
}

function addDetailedChair(x, z, rotY, seatMat, woodMat, parent) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  // Four slender tapered legs
  for (const lx of [-0.19, 0.19]) {
    for (const lz of [-0.19, 0.19]) {
      box(0.036, 0.44, 0.036, woodMat, lx, 0.22, lz, g);
    }
  }
  // Seat frame + cushion
  box(0.45, 0.04, 0.44, woodMat, 0, 0.44, 0, g);
  box(0.42, 0.045, 0.41, seatMat, 0, 0.475, 0, g);
  // Two backrest posts + curved ergonomic backrest panel
  box(0.035, 0.42, 0.035, woodMat, -0.19, 0.66, -0.19, g);
  box(0.035, 0.42, 0.035, woodMat, 0.19, 0.66, -0.19, g);
  const back = box(0.42, 0.24, 0.04, seatMat, 0, 0.74, -0.2, g);
  back.rotation.x = -0.1;
  parent.add(g);
  return g;
}

function addPoinsettiaPot(x, z, mats, parent) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.3, 14), mats.goldFoil);
  pot.position.y = 0.15;
  g.add(pot);
  const leaves = new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 10), mats.leafGreen);
  leaves.scale.set(1, 0.65, 1);
  leaves.position.y = 0.36;
  g.add(leaves);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const bloom = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), mats.poinsettiaRed);
    bloom.position.set(Math.cos(a) * 0.12, 0.48, Math.sin(a) * 0.12);
    g.add(bloom);
  }
  parent.add(g);
}

/* Friendly stylized 3D social worker figurine behind left counter, waving warmly */
function buildWavingSocialWorker(x, z, mats, parent) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = 0.22; // Facing gently toward visitors entering through glass door

  // Torso (warm sage cardigan)
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.38, 8, 16), mats.figureCardigan);
  torso.position.set(0, 1.05, 0);
  torso.castShadow = true;
  g.add(torso);

  // Lower stand/skirt hidden behind counter
  const legs = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.78, 12), mats.darkWalnut);
  legs.position.set(0, 0.42, 0);
  g.add(legs);

  // Head + warm hair cap + subtle smiling eyes
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.145, 20, 16), mats.figureSkin);
  head.position.set(0, 1.48, 0);
  head.castShadow = true;
  g.add(head);

  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.152, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.62), mats.figureHair);
  hair.position.set(0, 1.5, -0.02);
  hair.rotation.x = -0.25;
  g.add(hair);

  // Friendly eyes
  for (const ex of [-0.048, 0.048]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 8), mats.metalDark);
    eye.position.set(ex, 1.49, 0.132);
    g.add(eye);
  }

  // Left resting arm
  const leftArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.28, 6, 10), mats.figureCardigan);
  leftArm.position.set(-0.2, 1.06, 0.08);
  leftArm.rotation.z = 0.22;
  leftArm.rotation.x = -0.35;
  g.add(leftArm);

  // Right animated waving arm pivot at shoulder
  const wavingArmPivot = new THREE.Group();
  wavingArmPivot.position.set(0.19, 1.24, 0.02);
  g.add(wavingArmPivot);

  const upperArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.044, 0.24, 6, 10), mats.figureCardigan);
  upperArm.position.set(0.09, 0.14, 0.04);
  upperArm.rotation.z = -0.58;
  wavingArmPivot.add(upperArm);

  const hand = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 10), mats.figureSkin);
  hand.position.set(0.18, 0.29, 0.06);
  wavingArmPivot.add(hand);

  parent.add(g);
  return { group: g, wavingArmPivot };
}

/* Detailed Roland V-Drums electronic drum kit on sanctuary stage */
function buildDetailedDrumKit(x, y, z, mats, parent) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  const meshes = [];

  const tube = (r, len, mat, px, py, pz, rx = 0, ry = 0, rz = 0) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 10), mat);
    m.position.set(px, py, pz);
    m.rotation.set(rx, ry, rz);
    m.castShadow = true;
    g.add(m);
    meshes.push(m);
    return m;
  };

  const addPad = (radius, px, py, pz, rx, rz) => {
    const padGrp = new THREE.Group();
    padGrp.position.set(px, py, pz);
    padGrp.rotation.set(rx, 0, rz);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius * 0.96, 0.065, 20), mats.metalDark);
    const head = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.86, radius * 0.86, 0.072, 20), mats.drumMeshHead);
    rim.castShadow = true;
    padGrp.add(rim, head);
    g.add(padGrp);
    meshes.push(rim, head);
  };

  const addCymbal = (radius, px, py, pz, tiltZ, isBronze = false) => {
    // Chrome boom stand + angled cymbal disc
    tube(0.011, py, mats.metalSilver, px, py / 2, pz);
    const cym = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, 0.014, 22),
      isBronze ? mats.cymbalBronze : mats.metalDark
    );
    cym.position.set(px, py + 0.02, pz);
    cym.rotation.z = tiltZ;
    cym.castShadow = true;
    g.add(cym);
    meshes.push(cym);
  };

  // Matte-black tubular H-rack (4 legs + curved crossbars)
  tube(0.018, 0.92, mats.metalDark, 0.22, 0.46, -0.42);
  tube(0.018, 0.92, mats.metalDark, 0.22, 0.46, 0.42);
  tube(0.018, 0.78, mats.metalDark, -0.18, 0.39, -0.52);
  tube(0.018, 0.78, mats.metalDark, -0.18, 0.39, 0.52);
  // Horizontal front crossbar & side arms
  tube(0.018, 0.88, mats.metalDark, 0.22, 0.74, 0, Math.PI / 2, 0, 0);
  tube(0.016, 0.44, mats.metalDark, 0.02, 0.66, -0.47, 0, 0, Math.PI / 2);
  tube(0.016, 0.44, mats.metalDark, 0.02, 0.66, 0.47, 0, 0, Math.PI / 2);

  // Kick drum pad tower + floor pedal
  const kick = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.12, 20), mats.metalDark);
  kick.rotation.z = Math.PI / 2;
  kick.position.set(0.24, 0.24, 0);
  g.add(kick);
  meshes.push(kick);
  const pedal = box(0.24, 0.03, 0.1, mats.metalSilver, 0.06, 0.02, 0, g);
  meshes.push(pedal);

  // 4 Mesh-head drum pads: High Tom, Mid Tom, Snare, Floor Tom
  addPad(0.125, 0.19, 0.84, -0.16, 0.1, -0.35);
  addPad(0.13, 0.19, 0.84, 0.16, -0.1, -0.35);
  addPad(0.145, -0.02, 0.68, -0.26, 0.05, -0.12);
  addPad(0.145, 0.0, 0.64, 0.36, -0.08, -0.15);

  // 3 Cymbals: Hi-Hat (left), Crash (front-left), Ride (front-right)
  addCymbal(0.16, -0.08, 0.96, -0.5, -0.05, true);
  addCymbal(0.19, 0.22, 1.18, -0.42, -0.24, false);
  addCymbal(0.21, 0.24, 1.14, 0.44, -0.22, false);

  // Drum throne stool behind kit + Roland V-Drums monitor amp beside kit
  tube(0.018, 0.48, mats.metalSilver, -0.42, 0.24, 0);
  const throne = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.07, 18), mats.metalDark);
  throne.position.set(-0.42, 0.5, 0);
  g.add(throne);
  meshes.push(throne);

  const amp = box(0.34, 0.38, 0.36, mats.metalDark, 0.46, 0.19, 0.34, g);
  amp.rotation.y = -0.35;
  meshes.push(amp);

  parent.add(g);
  return meshes;
}

export function buildChurchWorld(scene, mats) {
  const root = new THREE.Group();
  scene.add(root);

  const clickableMeshes = [];
  const hotspots = [];

  function registerHotspot({ id, station, title, subtitle = "", isCta = false, anchor, camFocus, meshes, action }) {
    for (const m of meshes) {
      m.userData.hotspotId = id;
      clickableMeshes.push(m);
    }
    hotspots.push({
      id,
      station,
      title,
      subtitle,
      isCta,
      anchor: new THREE.Vector3(...anchor),
      camFocus: camFocus ? { pos: new THREE.Vector3(...camFocus.pos), look: new THREE.Vector3(...camFocus.look) } : null,
      action
    });
  }

  /* Global Warm Hemisphere Fill */
  scene.add(new THREE.HemisphereLight(0xFFF6E6, 0xC9B99F, 0.88));

  /* ========================================================================
     ZONE 1: MALL CORRIDOR & L304 FULL-GLASS STOREFRONT (Zero Z-Fighting!)
     ======================================================================== */
  const mallFloor = new THREE.Mesh(new THREE.PlaneGeometry(14, 7.5), mats.mallFloor);
  mallFloor.rotation.x = -Math.PI / 2;
  mallFloor.position.set(1.2, 0, 3.75);
  mallFloor.receiveShadow = true;
  root.add(mallFloor);

  box(14, 0.25, 7.5, mats.warmWall, 1.2, 3.16, 3.75, root);
  box(11.4, 0.58, 0.36, mats.whiteWall, 1.2, 2.75, 0.0, root);

  // Cleanly offset mall columns (right face of left col = -3.22; left face of right col = +5.62)
  box(0.76, 3.05, 0.56, mats.warmTanPartition, -3.6, 1.525, 0.12, root);
  box(0.76, 3.05, 0.56, mats.warmTanPartition, 6.0, 1.525, 0.12, root);

  addPoinsettiaPot(-2.98, 0.44, mats, root);
  addPoinsettiaPot(-2.58, 0.46, mats, root);
  addPoinsettiaPot(5.08, 0.44, mats, root);
  addPoinsettiaPot(5.48, 0.46, mats, root);

  // Left fixed glass cleanly inset inside column (-3.14 to -2.52) — zero coplanar overlap!
  box(0.62, 2.44, 0.03, mats.clearGlass, -2.83, 1.22, 0.0, root);
  box(0.24, 0.1, 0.04, mats.darkWalnut, -2.83, 2.15, 0.04, root);

  // Animated Glass Entrance Door (-2.50 to -1.32)
  const entrancePivot = new THREE.Group();
  entrancePivot.position.set(-2.5, 0, 0.0);
  root.add(entrancePivot);
  const doorGlass = box(1.16, 2.4, 0.03, mats.clearGlass, 0.58, 1.2, 0, entrancePivot);
  const doorFrameTop = box(1.16, 0.055, 0.055, mats.metalSilver, 0.58, 2.41, 0, entrancePivot);
  const doorFrameBot = box(1.16, 0.075, 0.055, mats.metalSilver, 0.58, 0.04, 0, entrancePivot);
  const doorHandle = box(0.035, 0.94, 0.075, mats.metalSilver, 1.03, 1.18, 0.05, entrancePivot);

  registerHotspot({
    id: "push-entrance-door",
    station: 0,
    title: "推門進入",
    subtitle: "基督教銘恩堂粉嶺堂",
    isCta: true,
    anchor: [-1.88, 1.28, 0.14],
    meshes: [doorGlass, doorFrameTop, doorFrameBot, doorHandle],
    action: { type: "enter-church" }
  });

  // Right Storefront Large Glass Window (-1.28 to +5.54, zero overlap with right column at +5.62)
  box(6.8, 2.44, 0.025, mats.clearGlass, 2.13, 1.22, 0.0, root);
  for (const mx of [-1.29, 0.96, 3.25, 5.54]) {
    box(0.038, 2.44, 0.055, mats.metalSilver, mx, 1.22, 0.015, root);
  }

  // Hanging backlit wooden sign: "基督教銘恩堂粉嶺堂 · 銘恩園服務中心" (faces +Z corridor only)
  box(3.4, 0.48, 0.09, mats.lightOak, 1.45, 2.08, -0.2, root);
  const mingenSignFace = new THREE.Mesh(new THREE.PlaneGeometry(3.36, 0.45), mats.signMingEn);
  mingenSignFace.position.set(1.45, 2.08, -0.15);
  root.add(mingenSignFace);

  // Lower glass teal worship schedule banner
  const storefrontBanner = new THREE.Mesh(new THREE.PlaneGeometry(4.9, 0.86), mats.signStorefrontBanner);
  storefrontBanner.position.set(1.85, 0.48, 0.035);
  root.add(storefrontBanner);

  const mallLight = new THREE.PointLight(0xFFF2DC, 5.8, 11);
  mallLight.position.set(0.5, 2.85, 2.8);
  root.add(mallLight);

  /* ========================================================================
     ZONE 2: RECEPTION, 銘恩園 WAVING SOCIAL WORKER & 街坊心晴閣 CAFÉ
     ======================================================================== */
  const interiorFloor = new THREE.Mesh(new THREE.PlaneGeometry(26.5, 15.0), mats.interiorFloor);
  interiorFloor.rotation.x = -Math.PI / 2;
  interiorFloor.position.set(7.5, 0.002, -7.52);
  interiorFloor.receiveShadow = true;
  root.add(interiorFloor);

  box(9.2, 0.2, 5.65, mats.ceilingWhite, 1.2, 2.98, -2.85, root);
  // Left & Right Reception interior walls start strictly at z = -0.12 so they never intersect storefront columns!
  box(0.2, 3.0, 5.55, mats.whiteWall, -3.32, 1.5, -2.9, root);
  box(0.2, 3.0, 5.55, mats.whiteWall, 5.72, 1.5, -2.9, root);

  // Fluted Vertical Oak Back Wall (z = -5.6), split around Corridor Opening (x = -1.1 to +0.5)
  box(2.14, 2.48, 0.15, mats.flutedOak, -2.18, 1.24, -5.6, root);
  box(5.16, 2.48, 0.15, mats.flutedOak, 3.08, 1.24, -5.6, root);
  box(9.2, 0.54, 0.17, mats.whiteWall, 1.2, 2.75, -5.6, root);

  // Clean Digital "聚坊" Calligraphy Plaque (framed neatly in light oak — ZERO silver tinsel!)
  box(1.94, 0.5, 0.04, mats.lightOak, -0.3, 2.68, -5.5, root);
  const jufangPlaque = new THREE.Mesh(new THREE.PlaneGeometry(1.86, 0.44), mats.signJufang);
  jufangPlaque.position.set(-0.3, 2.68, -5.475);
  root.add(jufangPlaque);

  // 1) Left: 銘恩園服務中心 Social Worker L-Counter + Friendly Waving Figurine!
  const swCounterGrp = new THREE.Group();
  root.add(swCounterGrp);
  const swFront = box(1.48, 1.06, 0.62, mats.whiteWall, -2.25, 0.53, -2.55, swCounterGrp);
  box(1.46, 0.72, 0.64, mats.lightOak, -2.25, 0.36, -2.54, swCounterGrp);
  const swSide = box(0.58, 1.06, 1.88, mats.whiteWall, -1.78, 0.53, -3.72, swCounterGrp);
  box(0.6, 0.72, 1.86, mats.lightOak, -1.77, 0.36, -3.72, swCounterGrp);

  const socialWorker = buildWavingSocialWorker(-2.35, -3.18, mats, root);

  registerHotspot({
    id: "reception-mingen-counter",
    station: 1,
    title: "銘恩園服務中心",
    subtitle: "社工接待 · 了解活動",
    anchor: [-2.25, 1.72, -3.05],
    camFocus: { pos: [-0.7, 1.56, -1.25], look: [-2.25, 1.25, -3.1] },
    meshes: [swFront, swSide, ...socialWorker.group.children],
    action: { type: "drawer", view: "mingen", location: "接待處 · 銘恩園服務中心" }
  });

  // 2) Center-Right: Carved Wooden Cross Offering Box on White Stand
  const offerStand = box(0.76, 0.04, 0.54, mats.whiteWall, 1.02, 0.76, -4.92, root);
  box(0.06, 0.75, 0.06, mats.metalSilver, 1.02, 0.375, -4.92, root);
  const offerBox = box(0.34, 0.36, 0.26, mats.darkWalnut, 1.02, 0.96, -4.92, root);
  box(0.035, 0.2, 0.02, mats.lightOak, 1.02, 0.96, -4.78, root);
  box(0.12, 0.035, 0.02, mats.lightOak, 1.02, 1.0, -4.78, root);
  box(0.1, 0.16, 0.1, mats.chairSage, 0.78, 0.86, -4.88, root);
  box(0.1, 0.16, 0.1, mats.chairSage, 1.26, 0.86, -4.88, root);

  registerHotspot({
    id: "reception-offering-box",
    station: 1,
    title: "奉獻方法",
    subtitle: "轉數快 · 銀行 · 支票",
    anchor: [1.02, 1.28, -4.85],
    camFocus: { pos: [0.65, 1.48, -3.15], look: [1.02, 0.95, -4.92] },
    meshes: [offerStand, offerBox],
    action: { type: "drawer", view: "giving", location: "奉獻方法" }
  });

  // 3) Right: Worship Reception Desk (Weekly Bulletins, Schedule & Forms)
  const recDesk = addTableWithLegs(1.75, 0.78, 0.75, mats.lightOak, mats.darkWalnut, 2.08, -3.45, root);
  const bulletinSheet1 = box(0.32, 0.02, 0.42, mats.whiteWall, 1.78, 0.78, -3.35, root);
  const bulletinSheet2 = box(0.32, 0.02, 0.42, mats.sofaCream, 2.25, 0.78, -3.35, root);

  registerHotspot({
    id: "reception-worship-desk",
    station: 1,
    title: "崇拜程序表",
    subtitle: "聚會時間 · 表格",
    anchor: [2.08, 1.06, -3.35],
    camFocus: { pos: [0.7, 1.55, -1.85], look: [2.08, 0.82, -3.45] },
    meshes: [...recDesk.children, bulletinSheet1, bulletinSheet2],
    action: { type: "drawer", view: "bulletins", location: "崇拜程序表及聚會時間" }
  });

  // 4) Far Right: 街坊心晴閣 Café Area, Real Brushwork Scrolls, Digital Cloud Plaque & TV
  addTableWithLegs(1.3, 0.7, 0.74, mats.lightOak, mats.lightOak, 3.6, -2.55, root);
  addTableWithLegs(1.4, 0.65, 0.74, mats.lightOak, mats.lightOak, 4.5, -4.55, root);
  for (const cz of [-1.4, -2.3, -3.2]) {
    box(0.68, 0.44, 0.68, mats.sofaCream, 5.12, 0.22, cz, root);
    box(0.16, 0.78, 0.68, mats.sofaCream, 5.4, 0.39, cz, root);
  }

  // Real white-balanced brushwork calligraphy scrolls ("銘恩" & "靜寫") with top/bottom black dowels
  for (const [sz, smat] of [[-4.25, mats.scrollMingEn], [-3.0, mats.scrollJingXie]]) {
    const scrollPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 1.12), smat);
    scrollPlane.rotation.y = -Math.PI / 2;
    scrollPlane.position.set(5.59, 1.78, sz);
    root.add(scrollPlane);
    box(0.028, 0.028, 0.54, mats.metalDark, 5.58, 2.34, sz, root);
    box(0.032, 0.032, 0.56, mats.metalDark, 5.58, 1.22, sz, root);
  }

  // 2026 -> 2027 Panoramic Annual Theme Framed Artwork on right wall
  box(0.05, 0.78, 1.72, mats.lightOak, 5.59, 1.75, -1.45, root);
  const bannerArt = new THREE.Mesh(new THREE.PlaneGeometry(1.64, 0.7), mats.banner2027);
  bannerArt.rotation.y = -Math.PI / 2;
  bannerArt.position.set(5.56, 1.75, -1.45);
  root.add(bannerArt);

  // Clean Digital Organic Cloud Plaque "街坊心晴閣" floating on fluted oak wall (no boxy frame!)
  const cafeSignMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.02, 0.48), mats.signCafe);
  cafeSignMesh.position.set(3.85, 2.32, -5.5);
  root.add(cafeSignMesh);

  const recTvFrame = box(1.42, 0.84, 0.07, mats.metalDark, 3.85, 1.56, -5.5, root);
  const recTvScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.34, 0.76), mats.tvScreen2027);
  recTvScreen.position.set(3.85, 1.56, -5.46);
  root.add(recTvScreen);

  registerHotspot({
    id: "reception-news-tv",
    station: 1,
    title: "最新消息",
    subtitle: "活動報名",
    anchor: [3.85, 1.56, -5.35],
    camFocus: { pos: [2.2, 1.56, -2.8], look: [3.85, 1.56, -5.45] },
    meshes: [recTvFrame, recTvScreen, cafeSignMesh],
    action: { type: "drawer", view: "news", location: "最新消息及活動報名" }
  });

  const recLight1 = new THREE.PointLight(0xFFF0D4, 6.2, 10);
  recLight1.position.set(0.2, 2.75, -2.6);
  root.add(recLight1);
  const recLight2 = new THREE.PointLight(0xFFECC8, 5.8, 10);
  recLight2.position.set(3.8, 2.75, -3.4);
  root.add(recLight2);

  /* ========================================================================
     SHORT CORRIDOR & FROSTED SAGE GLASS DOUBLE DOORS WITH CROSS HANDLES
     ======================================================================== */
  box(1.9, 0.18, 2.9, mats.ceilingWhite, -0.3, 2.86, -7.0, root);
  box(0.16, 2.86, 2.8, mats.whiteWall, -1.16, 1.43, -7.0, root);
  box(0.16, 2.86, 2.8, mats.whiteWall, 0.56, 1.43, -7.0, root);
  box(0.05, 2.1, 0.85, mats.warmTanPartition, -1.07, 1.05, -6.9, root);
  box(0.05, 2.1, 0.85, mats.warmTanPartition, 0.47, 1.05, -6.9, root);

  // Frosted Sage Glass Double Doors with Real Cross-Shaped Black Metal Handles (打橫＋打直交錯十字架型)
  const frostedLeftPivot = new THREE.Group();
  frostedLeftPivot.position.set(-1.08, 0, -8.4);
  root.add(frostedLeftPivot);
  const flGlass = box(0.76, 2.38, 0.045, mats.frostedSageGlass, 0.38, 1.19, 0, frostedLeftPivot);
  // Horizontal push bar on corridor (+Z) side + Tall vertical pull handle intersecting it on sanctuary (-Z) side
  const flBarH = box(0.56, 0.036, 0.045, mats.metalDark, 0.44, 1.06, 0.045, frostedLeftPivot);
  const flBarV = box(0.036, 1.08, 0.045, mats.metalDark, 0.64, 0.92, -0.045, frostedLeftPivot);
  box(0.06, 0.06, 0.07, mats.metalDark, 0.04, 2.36, 0, frostedLeftPivot); // Top pivot clamp
  box(0.06, 0.06, 0.07, mats.metalDark, 0.04, 0.03, 0, frostedLeftPivot); // Bottom pivot clamp

  const frostedRightPivot = new THREE.Group();
  frostedRightPivot.position.set(0.48, 0, -8.4);
  root.add(frostedRightPivot);
  const frGlass = box(0.76, 2.38, 0.045, mats.frostedSageGlass, -0.38, 1.19, 0, frostedRightPivot);
  const frBarH = box(0.56, 0.036, 0.045, mats.metalDark, -0.44, 1.06, 0.045, frostedRightPivot);
  const frBarV = box(0.036, 1.08, 0.045, mats.metalDark, -0.64, 0.92, -0.045, frostedRightPivot);
  box(0.06, 0.06, 0.07, mats.metalDark, -0.04, 2.36, 0, frostedRightPivot);
  box(0.06, 0.06, 0.07, mats.metalDark, -0.04, 0.03, 0, frostedRightPivot);

  // Dedicated clickable button to enter the Sanctuary from Reception (per item 5!)
  registerHotspot({
    id: "enter-sanctuary-doors",
    station: 1,
    title: "進入禮堂",
    subtitle: "推開磨砂玻璃門",
    isCta: true,
    anchor: [-0.3, 1.48, -6.4],
    meshes: [flGlass, flBarH, flBarV, frGlass, frBarH, frBarV, jufangPlaque],
    action: { type: "goto-station", station: 2 }
  });

  /* ========================================================================
     ZONE 3: L304 MAIN SANCTUARY — CENTERED PULPIT & DETAILED ROLAND DRUMS
     ======================================================================== */
  // Chancel Wall (x = -4.2) + flanking light-oak vertical pilasters (z = -8.9 & z = -12.5 -> exact center z = -10.70!)
  box(0.22, 5.7, 6.0, mats.whiteWall, -4.2, 2.85, -11.3, root);
  box(0.12, 4.9, 0.42, mats.lightOak, -4.08, 2.45, -8.9, root);
  box(0.12, 4.9, 0.42, mats.lightOak, -4.08, 2.45, -12.5, root);

  // Sanctuary +Z Wall (z = -8.4) completely sealed around frosted doors
  box(3.15, 3.3, 0.2, mats.warmWall, -2.65, 1.65, -8.4, root);
  box(1.65, 0.95, 0.2, mats.warmWall, -0.3, 2.86, -8.4, root);
  box(11.6, 3.3, 0.2, mats.warmWall, 6.3, 1.65, -8.4, root);
  box(2.6, 1.25, 0.06, mats.clearGlass, 2.9, 1.72, -8.49, root);
  box(2.64, 0.06, 0.1, mats.lightOak, 2.9, 1.08, -8.49, root);
  for (let i = 0; i < 6; i++) {
    box(0.88, 2.48, 0.48, mats.lightOak, 5.4 + i * 0.91, 1.24, -8.68, root);
  }

  // Sanctuary -Z Wall (Emergency Exit + Beige Pleated Curtains)
  box(16.4, 3.3, 0.2, mats.warmWall, 3.9, 1.65, -14.2, root);
  box(1.35, 2.15, 0.08, mats.whiteWall, -3.1, 1.075, -14.08, root);
  box(0.36, 0.14, 0.06, mats.exitGreen, -3.1, 2.32, -14.06, root);
  const curtainMesh = new THREE.Mesh(new THREE.PlaneGeometry(12.4, 2.75), mats.curtain);
  curtainMesh.position.set(5.4, 1.375, -14.04);
  root.add(curtainMesh);

  // Vaulted Pitched White Ceiling + Cylindrical White Pendant Lamps
  box(16.4, 0.42, 0.85, mats.whiteWall, 3.9, 3.25, -8.78, root);
  box(16.4, 0.42, 0.85, mats.whiteWall, 3.9, 3.25, -13.82, root);
  const roofSlope1 = box(16.4, 0.16, 3.6, mats.ceilingWhite, 3.9, 4.45, -9.95, root);
  roofSlope1.rotation.x = 0.62;
  const roofSlope2 = box(16.4, 0.16, 3.6, mats.ceilingWhite, 3.9, 4.45, -12.65, root);
  roofSlope2.rotation.x = -0.62;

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

  for (const lx of [-2.2, 2.5, 7.2, 10.8]) {
    const pl = new THREE.PointLight(0xFFF1D6, 8.5, 13);
    pl.position.set(lx, 3.4, -11.3);
    root.add(pl);
  }

  // Raised Light-Oak Stage Platform (centered around z = -10.70)
  box(1.85, 0.22, 3.65, mats.lightOak, -3.15, 0.11, -10.7, root);

  // Speaker stack + Detailed Multi-Piece Roland V-Drums Kit on stage left (z = -9.55)
  box(0.46, 1.32, 0.46, mats.metalDark, -3.72, 0.88, -8.92, root);
  const drumMeshes = buildDetailedDrumKit(-3.28, 0.22, -9.58, mats, root);

  // EVANGELICAL CENTERED LIGHT-OAK PULPIT (Exact architectural center z = -10.70!)
  const pulpitGrp = new THREE.Group();
  pulpitGrp.position.set(-2.92, 0.22, -10.7);
  root.add(pulpitGrp);
  const pulpitBody = box(0.56, 1.12, 0.82, mats.lightOak, 0, 0.56, 0, pulpitGrp);
  const pulpitTop = box(0.64, 0.06, 0.88, mats.lightOak, 0, 1.14, 0, pulpitGrp);
  pulpitTop.rotation.z = 0.12;
  // Open Bible resting on center pulpit + gooseneck mic
  const bible = box(0.24, 0.03, 0.34, mats.whiteWall, 0.02, 1.18, 0, pulpitGrp);
  bible.rotation.z = 0.12;
  const micStem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.28, 8), mats.metalDark);
  micStem.position.set(-0.08, 1.28, -0.22);
  micStem.rotation.z = -0.35;
  pulpitGrp.add(micStem);

  // Centered Purple-Velvet Communion Table directly below/in front of pulpit (z = -10.70)
  box(0.78, 0.74, 1.12, mats.velvetPurple, -2.02, 0.37, -10.7, root);
  const floralBowl = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), mats.sofaCream);
  floralBowl.scale.set(1, 0.65, 1.2);
  floralBowl.position.set(-2.02, 0.84, -10.95);
  root.add(floralBowl);

  // Backlit Wooden Cross on White Chancel Wall
  const crossV = box(0.08, 1.35, 0.07, mats.lightOak, -4.03, 3.68, -9.85, root);
  const crossH = box(0.08, 0.09, 0.86, mats.lightOak, -4.03, 4.01, -9.85, root);
  const crossHalo = box(0.03, 1.45, 0.94, mats.glowWarm, -4.07, 3.71, -9.85, root);
  const crossLight = new THREE.PointLight(0xFFE4AD, 4.5, 5);
  crossLight.position.set(-3.75, 3.72, -9.85);
  root.add(crossLight);

  // Clean 2-line Sanctuary Hotspots (NO physical object prefixes per item 7!)
  registerHotspot({
    id: "sanctuary-pulpit-cross",
    station: 2,
    title: "靈修與講道",
    subtitle: "438 篇靈修 · 428 堂講道",
    anchor: [-2.92, 1.65, -10.7],
    camFocus: { pos: [0.55, 1.65, -10.7], look: [-3.3, 1.9, -10.7] },
    meshes: [pulpitBody, pulpitTop, bible, crossV, crossH, crossHalo],
    action: { type: "drawer", view: "pastoral", location: "牧聲道 · 靈修與崇拜講道" }
  });

  // Borderless White-Wall Projection (2027 Annual Theme)
  const wallProj = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.58), mats.wallProjection2027);
  wallProj.rotation.y = Math.PI / 2;
  wallProj.position.set(-4.06, 2.86, -11.35);
  root.add(wallProj);

  registerHotspot({
    id: "sanctuary-wall-projection",
    station: 2,
    title: "年度主題",
    subtitle: "主日午堂直播",
    anchor: [-4.0, 2.86, -11.35],
    camFocus: { pos: [0.85, 1.72, -11.2], look: [-4.0, 2.75, -11.35] },
    meshes: [wallProj],
    action: { type: "drawer", view: "theme-live", location: "年度主題與主日午堂直播" }
  });

  // Right-Angle Corner White Yamaha Digital Piano & Bench
  const pianoBody = box(1.36, 0.16, 0.42, mats.whiteWall, -1.85, 0.82, -13.35, root);
  const pianoKeys = box(1.22, 0.04, 0.16, mats.metalDark, -1.85, 0.91, -13.22, root);
  box(0.06, 0.76, 0.36, mats.metalDark, -2.4, 0.38, -13.35, root);
  box(0.06, 0.76, 0.36, mats.metalDark, -1.3, 0.38, -13.35, root);
  const pianoBench = box(0.68, 0.48, 0.34, mats.metalDark, -1.85, 0.24, -13.78, root);

  registerHotspot({
    id: "sanctuary-white-piano",
    station: 2,
    title: "原創詩歌",
    subtitle: "試聽 · 歌詞 · 琴譜",
    anchor: [-1.85, 1.15, -13.35],
    camFocus: { pos: [0.6, 1.55, -11.6], look: [-1.85, 0.85, -13.35] },
    meshes: [pianoBody, pianoKeys, pianoBench, ...drumMeshes],
    action: { type: "drawer", view: "hymns", location: "粉嶺堂原創詩歌" }
  });

  // Sanctuary seating + AV Sound Desk + Far Partition Sliding Door
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 3; col++) {
      const cx = 2.4 + row * 1.45;
      const cz = -12.3 - col * 0.62;
      box(0.46, 0.44, 0.46, mats.chairSage, cx, 0.22, cz, root);
      box(0.06, 0.82, 0.46, mats.chairSage, cx + 0.2, 0.41, cz, root);
    }
  }
  box(0.95, 1.05, 1.45, mats.lightOak, 11.2, 0.525, -9.55, root);

  box(0.22, 3.4, 2.15, mats.warmTanPartition, 12.0, 1.7, -9.475, root);
  box(0.22, 3.4, 2.05, mats.warmTanPartition, 12.0, 1.7, -13.175, root);
  box(0.22, 1.05, 1.6, mats.warmTanPartition, 12.0, 2.875, -11.35, root);

  const partitionSlider = new THREE.Group();
  partitionSlider.position.set(12.0, 0, -11.35);
  root.add(partitionSlider);
  box(0.08, 2.35, 1.56, mats.whiteWall, 0, 1.175, 0, partitionSlider);
  box(0.1, 0.22, 0.04, mats.metalSilver, -0.02, 1.15, -0.62, partitionSlider);

  /* ========================================================================
     ZONE 4: MULTIPURPOSE ACTIVITY ROOM & CHURCH LIBRARY (Items 10 & 11!)
     ======================================================================== */
  box(7.6, 0.2, 6.0, mats.ceilingWhite, 15.8, 3.05, -11.3, root);
  box(7.6, 3.1, 0.2, mats.whiteWall, 15.8, 1.55, -14.2, root);
  box(7.6, 3.1, 0.2, mats.whiteWall, 15.8, 1.55, -8.4, root);
  box(0.22, 3.1, 6.0, mats.whiteWall, 19.5, 1.55, -11.3, root);

  const libLight1 = new THREE.PointLight(0xFFF3DC, 6.8, 10);
  libLight1.position.set(14.8, 2.85, -11.2);
  root.add(libLight1);
  const libLight2 = new THREE.PointLight(0xFFF0D2, 6.2, 10);
  libLight2.position.set(17.8, 2.85, -11.2);
  root.add(libLight2);

  // Left Wall (-Z = -13.7): Detailed Pantry with Recessed 3D Stainless Steel Sink & Curved Chrome Faucet!
  box(3.4, 0.88, 0.65, mats.darkWalnut, 15.0, 0.44, -13.75, root);
  box(3.44, 0.045, 0.68, mats.metalSilver, 15.0, 0.895, -13.74, root);
  // Stainless steel sink basin rim + recessed dark interior + curved chrome gooseneck faucet!
  box(0.68, 0.02, 0.46, mats.sinkSteel, 15.55, 0.925, -13.72, root);
  box(0.56, 0.025, 0.36, mats.metalDark, 15.55, 0.927, -13.72, root);
  const tapBase = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 0.24, 12), mats.sinkSteel);
  tapBase.position.set(15.55, 1.04, -13.94);
  root.add(tapBase);
  const tapCurve = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.015, 8, 16, Math.PI), mats.sinkSteel);
  tapCurve.position.set(15.55, 1.15, -13.855);
  tapCurve.rotation.y = Math.PI / 2;
  root.add(tapCurve);

  // Upper walnut pantry cabinets, blue microwave, white hot water dispenser & silver fridge with handles
  box(3.4, 0.72, 0.42, mats.darkWalnut, 15.0, 2.15, -13.86, root);
  box(0.54, 0.34, 0.4, new THREE.MeshStandardMaterial({ color: 0x5CC2D6, roughness: 0.4 }), 13.78, 1.09, -13.74, root);
  box(0.32, 0.42, 0.32, mats.whiteWall, 14.52, 1.13, -13.74, root); // White water dispenser
  box(0.68, 1.72, 0.68, mats.metalSilver, 17.12, 0.86, -13.74, root); // Silver fridge
  box(0.03, 0.45, 0.04, mats.metalDark, 16.84, 1.15, -13.38, root); // Fridge handle

  // Center: Refined, Neat 2-Section Long Light-Oak Fellowship Table + 8 Symmetrically Aligned Detailed Chairs
  const longTable = new THREE.Group();
  root.add(longTable);
  const ltTop1 = box(1.88, 0.055, 1.18, mats.lightOak, 14.72, 0.75, -11.35, longTable);
  const ltTop2 = box(1.88, 0.055, 1.18, mats.lightOak, 16.64, 0.75, -11.35, longTable);
  // Subtle recessed dark-wood frame & twin T-legs
  box(3.55, 0.06, 0.96, mats.darkWalnut, 15.68, 0.7, -11.35, longTable);
  for (const lx of [14.1, 15.55, 15.82, 17.25]) {
    box(0.07, 0.7, 0.07, mats.lightOak, lx, 0.35, -11.35, longTable);
    box(0.07, 0.05, 0.86, mats.lightOak, lx, 0.03, -11.35, longTable);
  }
  // Neat open notebook/Bible accent on center table
  box(0.28, 0.025, 0.36, mats.whiteWall, 15.35, 0.79, -11.35, longTable);
  box(0.24, 0.025, 0.32, mats.sofaCream, 16.1, 0.79, -11.28, longTable);

  // 8 Neatly Aligned Detailed Chairs (4 on each long side, symmetrically spaced!)
  const chairMeshes = [];
  for (const cx of [14.25, 15.2, 16.15, 17.1]) {
    const c1 = addDetailedChair(cx, -10.52, Math.PI, mats.chairLeather, mats.lightOak, root);
    const c2 = addDetailedChair(cx, -12.18, 0, mats.chairLeather, mats.lightOak, root);
    chairMeshes.push(...c1.children, ...c2.children);
  }

  // Right Wall (+Z = -8.78): Authentic 3-Tier Dark Walnut Library Wall with Real 3D Shelf Bays & Pure Book Rows!
  const libLower = box(5.8, 0.86, 0.54, mats.darkWalnut, 15.7, 0.43, -8.78, root);
  // Drawer pulls on lower base cabinets
  for (let i = 0; i < 6; i++) {
    box(0.14, 0.02, 0.03, mats.metalSilver, 13.3 + i * 0.96, 0.68, -9.06, root);
  }
  // Open middle book bays (y = 0.86 to 1.82): recessed dark back + 3 horizontal walnut shelves + 6 vertical dividers!
  const libMiddleBack = box(5.8, 0.96, 0.08, mats.darkWalnut, 15.7, 1.34, -8.56, root);
  box(5.8, 0.04, 0.46, mats.darkWalnut, 15.7, 0.88, -8.78, root); // Bottom shelf
  box(5.8, 0.04, 0.46, mats.darkWalnut, 15.7, 1.34, -8.78, root); // Middle shelf divider
  box(5.8, 0.04, 0.46, mats.darkWalnut, 15.7, 1.8, -8.78, root);  // Top shelf
  for (let i = 0; i <= 5; i++) {
    box(0.045, 0.96, 0.46, mats.darkWalnut, 12.82 + i * 1.152, 1.34, -8.78, root);
  }
  // Pure tight book-spine rows recessed neatly inside the 2 open horizontal shelves!
  const booksTopRow = new THREE.Mesh(new THREE.PlaneGeometry(5.68, 0.4), mats.booksRowTop);
  booksTopRow.rotation.y = Math.PI;
  booksTopRow.position.set(15.7, 1.57, -8.92);
  root.add(booksTopRow);
  const booksBotRow = new THREE.Mesh(new THREE.PlaneGeometry(5.68, 0.4), mats.booksRowBot);
  booksBotRow.rotation.y = Math.PI;
  booksBotRow.position.set(15.7, 1.11, -8.92);
  root.add(booksBotRow);

  // Overhead sliding fellowship storage cabinets (y = 1.82 to 2.86) with metal sliding knobs
  const fellowshipOverhead = box(5.8, 1.04, 0.54, mats.darkWalnut, 15.7, 2.34, -8.78, root);
  for (let i = 0; i < 4; i++) {
    box(0.03, 0.03, 0.04, mats.metalSilver, 13.55 + i * 1.42, 1.94, -9.06, root);
  }

  registerHotspot({
    id: "library-fellowship-table",
    station: 3,
    title: "團契及小組",
    subtitle: "13 個群體 · 姊妹堂會",
    anchor: [15.68, 1.1, -11.35],
    camFocus: { pos: [13.2, 1.65, -11.8], look: [15.8, 1.25, -10.2] },
    meshes: [ltTop1, ltTop2, fellowshipOverhead, ...chairMeshes],
    action: { type: "drawer", view: "fellowships", location: "團契及小組" }
  });

  // Far End Wall (x = 19.35): Giant Flat-Screen TV + High-Contrast Framed Pastors' Meeting Room Door!
  box(2.1, 0.76, 0.48, mats.darkWalnut, 19.1, 0.38, -10.3, root);
  const giantTvFrame = box(0.08, 1.08, 1.92, mats.metalDark, 19.32, 1.46, -10.3, root);
  const giantTvScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.82, 0.98), mats.tvScreen2027);
  giantTvScreen.rotation.y = -Math.PI / 2;
  giantTvScreen.position.set(19.27, 1.46, -10.3);
  root.add(giantTvScreen);

  registerHotspot({
    id: "library-courses-books",
    station: 3,
    title: "神學及查經課程",
    subtitle: "30 套系列 · 圖書館借閱",
    anchor: [17.4, 1.48, -9.25],
    camFocus: { pos: [14.3, 1.62, -11.3], look: [18.4, 1.45, -9.7] },
    meshes: [libLower, libMiddleBack, booksTopRow, booksBotRow, giantTvFrame, giantTvScreen],
    action: { type: "drawer", view: "courses", location: "神學及查經課程 · 教會圖書館" }
  });

  // Pastors' Meeting Room Door with High-Contrast Warm Walnut Frame, Glass Vision Slot, Handle & Door Plate!
  const doorOuterFrameTop = box(0.11, 0.1, 1.18, mats.doorFrameAccent, 19.35, 2.24, -12.45, root);
  const doorOuterFrameL = box(0.11, 2.26, 0.1, mats.doorFrameAccent, 19.35, 1.13, -12.99, root);
  const doorOuterFrameR = box(0.11, 2.26, 0.1, mats.doorFrameAccent, 19.35, 1.13, -11.91, root);
  const pastorDoorLeaf = box(0.06, 2.18, 0.98, mats.whiteWall, 19.36, 1.09, -12.45, root);
  const pastorDoorGlass = box(0.09, 0.88, 0.18, mats.frostedSageGlass, 19.34, 1.42, -12.3, root);
  box(0.09, 0.04, 0.22, mats.doorFrameAccent, 19.34, 1.87, -12.3, root);
  box(0.09, 0.04, 0.22, mats.doorFrameAccent, 19.34, 0.97, -12.3, root);
  const doorLever = box(0.08, 0.03, 0.14, mats.metalSilver, 19.3, 1.02, -12.06, root);
  const doorPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.12), mats.doorPlate);
  doorPlate.rotation.y = -Math.PI / 2;
  doorPlate.position.set(19.32, 1.62, -12.68);
  root.add(doorPlate);

  // Warm yellow notice board beside door
  box(0.04, 0.56, 0.78, new THREE.MeshStandardMaterial({ color: 0xF3D77D, roughness: 0.8 }), 19.37, 1.52, -13.52, root);

  registerHotspot({
    id: "pastors-office-door",
    station: 3,
    title: "認識教會",
    subtitle: "牧者歡迎 · 地圖聯絡",
    anchor: [19.22, 1.44, -12.45],
    camFocus: { pos: [15.4, 1.6, -11.9], look: [19.35, 1.38, -12.45] },
    meshes: [doorOuterFrameTop, doorOuterFrameL, doorOuterFrameR, pastorDoorLeaf, pastorDoorGlass, doorLever, doorPlate],
    action: { type: "drawer", view: "about", location: "認識教會及聯絡牧者" }
  });

  return {
    doors: {
      entrancePivot,
      frostedLeftPivot,
      frostedRightPivot,
      partitionSlider
    },
    wavingArmPivot: socialWorker.wavingArmPivot,
    clickableMeshes,
    hotspots
  };
}
