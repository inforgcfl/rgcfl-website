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

function addOakTTable(w, d, h, oakMat, x, z, parent) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  // Warm light-oak tabletop + thin recessed apron
  box(w, 0.04, d, oakMat, 0, h, 0, g);
  box(w - 0.16, 0.05, d - 0.16, oakMat, 0, h - 0.04, 0, g);
  // Twin warm light-oak T-shaped trestle legs (matching 20261215_123216.jpg)
  const ox = w / 2 - 0.16;
  for (const sx of [-1, 1]) {
    box(0.055, h - 0.06, 0.055, oakMat, sx * ox, (h - 0.04) / 2, 0, g);
    box(0.065, 0.04, d - 0.1, oakMat, sx * ox, 0.02, 0, g);
  }
  // Low oak stretcher bar
  box(w - 0.32, 0.04, 0.04, oakMat, 0, 0.18, 0, g);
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
  g.rotation.y = 0.42; // Turned warmly toward entering visitor

  // Torso (warm sage cardigan)
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.38, 8, 16), mats.figureCardigan);
  torso.position.set(0, 1.08, 0);
  torso.castShadow = true;
  g.add(torso);

  // Lower stand hidden behind counter
  const legs = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.8, 12), mats.darkWalnut);
  legs.position.set(0, 0.44, 0);
  g.add(legs);

  // Head + warm hair cap + smiling eyes
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.145, 20, 16), mats.figureSkin);
  head.position.set(0, 1.52, 0);
  head.castShadow = true;
  g.add(head);

  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.152, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.62), mats.figureHair);
  hair.position.set(0, 1.54, -0.02);
  hair.rotation.x = -0.25;
  g.add(hair);

  for (const ex of [-0.048, 0.048]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 8), mats.metalDark);
    eye.position.set(ex, 1.53, 0.132);
    g.add(eye);
  }

  // Left resting arm neatly attached to shoulder
  const leftArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.044, 0.26, 6, 10), mats.figureCardigan);
  leftArm.position.set(-0.18, 1.12, 0.04);
  leftArm.rotation.z = 0.18;
  leftArm.rotation.x = -0.22;
  g.add(leftArm);

  // Right animated waving arm pivot neatly seated at shoulder socket
  const wavingArmPivot = new THREE.Group();
  wavingArmPivot.position.set(0.16, 1.24, 0.01);
  g.add(wavingArmPivot);

  const upperArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.24, 6, 10), mats.figureCardigan);
  upperArm.position.set(0.08, 0.12, 0.02);
  upperArm.rotation.z = -0.52;
  wavingArmPivot.add(upperArm);

  const hand = new THREE.Mesh(new THREE.SphereGeometry(0.046, 12, 10), mats.figureSkin);
  hand.position.set(0.17, 0.26, 0.04);
  wavingArmPivot.add(hand);

  parent.add(g);
  return { group: g, wavingArmPivot };
}

/* Friendly static church admin staff figurine seated calmly behind the reception desk laptop */
function buildStaticStaffFigurine(x, z, mats, parent) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = -0.18; // Facing slightly toward arriving visitors

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 0.34, 8, 16), mats.figureStaffNavy);
  torso.position.set(0, 0.94, 0);
  torso.castShadow = true;
  g.add(torso);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.138, 20, 16), mats.figureSkin);
  head.position.set(0, 1.35, 0);
  head.castShadow = true;
  g.add(head);

  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.142, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.52), mats.figureHair);
  hair.position.set(0, 1.355, -0.028);
  hair.rotation.x = -0.35;
  g.add(hair);

  // Signature deep-navy baseball cap (深藍色 Cap 帽: crown + top button + forward curved visor!)
  const capNavy = new THREE.MeshStandardMaterial({ color: 0x182A56, roughness: 0.62 });
  const capCrown = new THREE.Mesh(new THREE.SphereGeometry(0.152, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.56), capNavy);
  capCrown.position.set(0, 1.378, -0.004);
  capCrown.rotation.x = -0.08;
  capCrown.castShadow = true;
  g.add(capCrown);

  const capButton = new THREE.Mesh(new THREE.SphereGeometry(0.015, 10, 8), capNavy);
  capButton.position.set(0, 1.528, -0.015);
  g.add(capButton);

  const capVisor = new THREE.Mesh(new THREE.CylinderGeometry(0.132, 0.14, 0.014, 20, 1, false, -Math.PI * 0.44, Math.PI * 0.88), capNavy);
  capVisor.scale.set(1.0, 1.0, 1.48);
  capVisor.position.set(0, 1.404, 0.092);
  capVisor.rotation.x = 0.08;
  capVisor.castShadow = true;
  g.add(capVisor);

  for (const ex of [-0.044, 0.044]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.013, 8, 8), mats.metalDark);
    eye.position.set(ex, 1.36, 0.126);
    g.add(eye);
  }

  // Calm static arms resting neatly toward the reception laptop
  for (const sx of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 0.24, 6, 10), mats.figureStaffNavy);
    arm.position.set(sx * 0.16, 0.94, 0.11);
    arm.rotation.x = -0.82;
    arm.rotation.z = sx * -0.14;
    g.add(arm);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), mats.figureSkin);
    hand.position.set(sx * 0.14, 0.84, 0.23);
    g.add(hand);
  }

  // Seated legs & shoes resting cleanly on the wooden chair and floor (visible from the glass storefront!)
  const trouserMat = new THREE.MeshStandardMaterial({ color: 0x2B3442, roughness: 0.72 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x1D1E22, roughness: 0.65 });
  // Hips / seat base
  const hips = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.15, 0.14, 14), trouserMat);
  hips.position.set(0, 0.56, 0.01);
  g.add(hips);
  for (const sx of [-0.072, 0.072]) {
    // Thigh extending forward on chair seat
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.22, 6, 10), trouserMat);
    thigh.position.set(sx, 0.52, 0.13);
    thigh.rotation.x = Math.PI / 2;
    g.add(thigh);
    // Lower leg / calf going straight down to floor
    const calf = new THREE.Mesh(new THREE.CapsuleGeometry(0.046, 0.36, 6, 10), trouserMat);
    calf.position.set(sx, 0.28, 0.24);
    g.add(calf);
    // Casual dark shoe resting on floor
    const shoe = box(0.095, 0.055, 0.17, shoeMat, sx, 0.032, 0.28, g);
    shoe.castShadow = true;
  }

  parent.add(g);
  return g;
}

/* Miniature 3D Holy Bible placed neatly at each Activity Room seat */
function buildTableBible(x, y, z, rotY, coverColor, parent) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;
  const coverMat = new THREE.MeshStandardMaterial({ color: coverColor, roughness: 0.65 });
  const pagesMat = new THREE.MeshStandardMaterial({ color: 0xFAF5E8, roughness: 0.85 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xD8B464, roughness: 0.35, metalness: 0.45 });
  const ribbonMat = new THREE.MeshStandardMaterial({ color: 0xB82B2B, roughness: 0.7 });

  // Page block + slightly larger top/bottom hardcover & spine
  box(0.155, 0.026, 0.21, pagesMat, 0.004, 0.018, 0, g);
  box(0.17, 0.006, 0.225, coverMat, 0, 0.003, 0, g);
  box(0.17, 0.006, 0.225, coverMat, 0, 0.033, 0, g);
  box(0.012, 0.036, 0.225, coverMat, -0.082, 0.018, 0, g);
  // Embossed tiny gold cross on cover
  box(0.01, 0.003, 0.055, goldMat, 0.005, 0.037, -0.01, g);
  box(0.036, 0.003, 0.01, goldMat, 0.005, 0.037, -0.022, g);
  // Subtle red ribbon bookmark peeking out
  box(0.012, 0.002, 0.045, ribbonMat, 0.02, 0.014, 0.125, g);

  parent.add(g);
  return g;
}

/* Interactive Openable 3D Silver Refrigerator Easter Egg (with glowing interior, glass shelves, juice boxes, fruit & cake!) */
function buildInteractiveFridge(x, z, mats, parent) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const clickable = [];

  // Lower freezer section (solid, y = 0 to 0.74)
  const freezer = box(0.68, 0.74, 0.68, mats.fridgeGreySilver, 0, 0.37, 0, g);
  box(0.03, 0.28, 0.04, mats.metalSilver, -0.28, 0.52, 0.36, g);
  clickable.push(freezer);

  // Upper hollow illuminated fridge cabinet (y = 0.74 to 1.72)
  const innerWhite = new THREE.MeshStandardMaterial({ color: 0xFAFDFD, roughness: 0.45 });
  const shelfGlass = new THREE.MeshPhysicalMaterial({ color: 0xDCF2F5, transparent: true, opacity: 0.42, roughness: 0.15 });
  box(0.68, 0.04, 0.68, mats.fridgeGreySilver, 0, 0.76, 0, g); // Bottom divider
  box(0.68, 0.05, 0.68, mats.fridgeGreySilver, 0, 1.70, 0, g); // Top roof
  box(0.04, 0.92, 0.68, mats.fridgeGreySilver, -0.32, 1.23, 0, g); // Left outer wall
  box(0.04, 0.92, 0.68, mats.fridgeGreySilver, 0.32, 1.23, 0, g);  // Right outer wall
  box(0.62, 0.90, 0.04, innerWhite, 0, 1.23, -0.31, g); // Bright inner back wall

  // Two clear glass shelves inside
  box(0.58, 0.016, 0.56, shelfGlass, 0, 1.08, -0.02, g);
  box(0.58, 0.016, 0.56, shelfGlass, 0, 1.38, -0.02, g);

  // Warm interior fridge light (turns ON brightly when kids open the door!)
  const fridgeLight = new THREE.PointLight(0xFFF9E2, 0, 3.2);
  fridgeLight.position.set(0, 1.56, 0.02);
  g.add(fridgeLight);

  // Cute 3D snacks & drinks inside!
  // Top shelf (y = 1.39): Lemon tea cartons + milk bottle + blue soda cans
  const yellowBox = new THREE.MeshStandardMaterial({ color: 0xF5C842, roughness: 0.45 });
  const greenBox = new THREE.MeshStandardMaterial({ color: 0x4EA85E, roughness: 0.45 });
  const redCan = new THREE.MeshStandardMaterial({ color: 0xD93B3B, roughness: 0.35, metalness: 0.3 });
  const blueCan = new THREE.MeshStandardMaterial({ color: 0x357EC7, roughness: 0.35, metalness: 0.3 });
  box(0.07, 0.14, 0.05, yellowBox, -0.18, 1.46, 0.06, g);
  box(0.07, 0.14, 0.05, yellowBox, -0.09, 1.46, 0.08, g);
  box(0.07, 0.14, 0.05, greenBox, 0.01, 1.46, 0.05, g);
  const milk = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.046, 0.19, 12), innerWhite);
  milk.position.set(0.14, 1.48, -0.04);
  g.add(milk);
  for (const [cx, cm] of [[0.22, redCan], [0.14, blueCan]]) {
    const can = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.11, 12), cm);
    can.position.set(cx, 1.44, 0.10);
    g.add(can);
  }

  // Middle shelf (y = 1.09): Cute celebration cake with strawberry + golden candle!
  const cakeCream = new THREE.MeshStandardMaterial({ color: 0xFFF3DC, roughness: 0.6 });
  const cakePink = new THREE.MeshStandardMaterial({ color: 0xF59FB0, roughness: 0.55 });
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.13, 0.015, 18), innerWhite);
  plate.position.set(-0.02, 1.10, 0.04);
  g.add(plate);
  const cakeBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.09, 18), cakeCream);
  cakeBase.position.set(-0.02, 1.15, 0.04);
  g.add(cakeBase);
  const cakeIcing = new THREE.Mesh(new THREE.CylinderGeometry(0.114, 0.114, 0.025, 18), cakePink);
  cakeIcing.position.set(-0.02, 1.195, 0.04);
  g.add(cakeIcing);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const berry = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), redCan);
    berry.position.set(-0.02 + Math.cos(a) * 0.065, 1.22, 0.04 + Math.sin(a) * 0.065);
    g.add(berry);
  }
  const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.06, 8), yellowBox);
  candle.position.set(-0.02, 1.24, 0.04);
  g.add(candle);

  // Bottom shelf (y = 0.78): Crisp apples & oranges bowl!
  const orangeMat = new THREE.MeshStandardMaterial({ color: 0xF28C28, roughness: 0.55 });
  for (const [fx, fz, fm] of [[-0.14, 0.06, redCan], [-0.06, 0.10, orangeMat], [0.02, 0.06, redCan], [0.11, 0.09, orangeMat], [0.19, 0.04, greenBox]]) {
    const fruit = new THREE.Mesh(new THREE.SphereGeometry(0.046, 10, 10), fm);
    fruit.position.set(fx, 0.83, fz);
    g.add(fruit);
  }

  // Animated Hinged Upper Fridge Door (pivots cleanly at right-front edge x = +0.34, z = +0.34!)
  const doorPivot = new THREE.Group();
  doorPivot.position.set(0.34, 1.23, 0.34);
  g.add(doorPivot);
  const doorSlab = box(0.68, 0.96, 0.05, mats.fridgeGreySilver, -0.34, 0, 0.01, doorPivot);
  const doorHandle = box(0.032, 0.42, 0.045, mats.metalSilver, -0.62, 0.02, 0.055, doorPivot);
  // Playful larger yellow sticky note "彩蛋" on the silver fridge door!
  const noteCard = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.24), mats.fridgeEasterNote);
  noteCard.position.set(-0.30, 0.12, 0.042);
  noteCard.rotation.z = 0.06;
  doorPivot.add(noteCard);
  clickable.push(doorSlab, doorHandle, noteCard);

  parent.add(g);
  return { group: g, doorPivot, fridgeLight, clickable };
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

/* Detailed White Yamaha Digital Piano with Real Interleaved 3D Black & White Keys, Music Stand & Bench */
function buildDetailedDigitalPiano(x, z, rotY, mats, parent) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  const meshes = [];
  const addBox = (w, h, d, mat, px, py, pz) => {
    const m = box(w, h, d, mat, px, py, pz, g);
    meshes.push(m);
    return m;
  };

  // Console legs, side cheeks, back modesty panel & pedal rail with 3 brass pedals
  addBox(0.05, 0.76, 0.38, mats.pianoWhiteGloss, -0.66, 0.38, -0.02);
  addBox(0.05, 0.76, 0.38, mats.pianoWhiteGloss, 0.66, 0.38, -0.02);
  addBox(1.28, 0.56, 0.03, mats.pianoWhiteGloss, 0, 0.44, -0.18); // Back modesty panel
  addBox(1.28, 0.08, 0.07, mats.pianoWhiteGloss, 0, 0.07, -0.08); // Bottom pedal beam
  for (const px of [-0.08, 0, 0.08]) {
    addBox(0.026, 0.022, 0.08, mats.goldFoil, px, 0.07, -0.01);
  }

  // Main upper console body — ultra-sleek modern slim top deck (flush with keybed) so black & white keys peek clearly over the back even when parallel to the right wall!
  addBox(1.38, 0.06, 0.44, mats.pianoWhiteGloss, 0, 0.75, 0.0); // Keybed base
  addBox(1.38, 0.048, 0.16, mats.pianoWhiteGloss, 0, 0.794, -0.14); // Sleek low rear deck (y_top = 0.818)
  addBox(0.05, 0.048, 0.25, mats.pianoWhiteGloss, -0.665, 0.794, 0.095); // Slim left cheek
  addBox(0.05, 0.048, 0.25, mats.pianoWhiteGloss, 0.665, 0.794, 0.095); // Slim right cheek
  // Subtle red felt strip behind keys
  addBox(1.26, 0.012, 0.014, mats.poinsettiaRed, 0, 0.812, -0.048);

  // Bright white keybed + crisp 3D raised black keys peeking cleanly above the slim rear deck!
  const keybedTop = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.032, 0.24), mats.pianoKeysTop);
  keybedTop.position.set(0, 0.796, 0.09);
  keybedTop.castShadow = true;
  g.add(keybedTop);
  meshes.push(keybedTop);

  // Individual 3D black keys (2+3 pattern across 5 octaves = 25 raised black keys!)
  const whiteCount = 36;
  const kw = 1.26 / whiteCount;
  const sharpOffsets = [0, 1, 3, 4, 5];
  for (let i = 0; i < whiteCount - 1; i++) {
    if (sharpOffsets.includes(i % 7)) {
      const kx = -0.63 + (i + 1) * kw;
      addBox(kw * 0.68, 0.032, 0.138, mats.metalDark, kx, 0.826, 0.042);
    }
  }

  // Neat compact white music rest + open sheet music hymnal (centered so keys on both left & right stay visible!)
  const musicRest = addBox(0.42, 0.20, 0.016, mats.pianoWhiteGloss, 0, 0.94, -0.15);
  musicRest.rotation.x = -0.22;
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.20), mats.sheetMusic);
  sheet.position.set(0, 0.95, -0.136);
  sheet.rotation.x = -0.22;
  g.add(sheet);
  meshes.push(sheet);

  // Matching white console piano bench with cream cushion in front (+Z) of keyboard
  addBox(0.72, 0.06, 0.34, mats.sofaCream, 0, 0.49, 0.56);
  addBox(0.70, 0.05, 0.32, mats.pianoWhiteGloss, 0, 0.44, 0.56);
  for (const bx of [-0.31, 0.31]) {
    for (const bz of [0.43, 0.69]) {
      addBox(0.04, 0.42, 0.04, mats.pianoWhiteGloss, bx, 0.21, bz);
    }
  }

  parent.add(g);
  return meshes;
}

/* Authentic Sanctuary Communion Gold-Hoop Floral Arrangement
   Matches real L304 Sanctuary centerpiece: matte antique-gold square base, double parallel gold hoops,
   sculpted ivory dahlias, apricot/cream pom-pom mums, cream-blush hydrangeas, burgundy willow leaves,
   bleached ivory & bronze fern fronds, and hanging 2027 "信仰突破" red diamond tag string.
   All petals/foliage are merged into 1 vertex-colored BufferGeometry (only ~5 draw calls total!). */
function buildCommunionFloralArrangement(x, y, z, mats, parent) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  // Rotate +90deg around Y so local +Z (front) faces +X (congregation) and local -X (open hoop + red tag) is screen-left (+Z)
  g.rotation.y = Math.PI / 2;
  g.scale.setScalar(1.12);

  // 1. Luminous Brushed Gold Square Pedestal Base + Beveled Rim
  // (Low metalness + warm gold emissive keeps it unmistakably bright gold in PBR without an envMap!)
  const goldBaseMat = new THREE.MeshStandardMaterial({
    color: 0xE2BA4B,
    emissive: 0x6E5110,
    emissiveIntensity: 0.38,
    roughness: 0.34,
    metalness: 0.24
  });
  const goldHoopMat = new THREE.MeshStandardMaterial({
    color: 0xF5CF5F,
    emissive: 0x8F6B18,
    emissiveIntensity: 0.48,
    roughness: 0.26,
    metalness: 0.30
  });

  const baseBox = new THREE.Mesh(new THREE.BoxGeometry(0.185, 0.068, 0.165), goldBaseMat);
  baseBox.position.set(0.02, 0.034, 0);
  baseBox.castShadow = true;
  baseBox.receiveShadow = true;
  g.add(baseBox);

  const baseRim = new THREE.Mesh(new THREE.BoxGeometry(0.196, 0.012, 0.176), goldHoopMat);
  baseRim.position.set(0.02, 0.070, 0);
  g.add(baseRim);

  // Subtle floral moss foam tucked neatly inside the gold pedestal (hidden below blooms)
  const foamMat = new THREE.MeshStandardMaterial({ color: 0x4E5C45, roughness: 0.92 });
  const foam = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.026, 0.095), foamMat);
  foam.position.set(0.02, 0.078, 0);
  g.add(foam);

  // 2. Double Parallel Slender Gold Metal Hoops rising upright from the base
  const hoopGeo = new THREE.TorusGeometry(0.212, 0.0056, 10, 44);
  for (const hz of [0.013, -0.013]) {
    const hoop = new THREE.Mesh(hoopGeo, goldHoopMat);
    hoop.position.set(0.0, 0.258, hz);
    hoop.castShadow = true;
    g.add(hoop);
  }

  // 3. Merged Vertex-Colored Botanical Geometry (1 single draw call for all dahlias, mums, hydrangeas, leaves & ferns!)
  const positions = [];
  const normals = [];
  const colors = [];
  const tmpCol = new THREE.Color();

  let seed = 202701;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const vAdd = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const vSub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const vScale = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
  const vCross = (a, b) => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0]
  ];
  const vNorm = (a) => {
    const l = Math.hypot(a[0], a[1], a[2]) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  };

  function pushTri(a, b, c, hex) {
    tmpCol.setHex(hex);
    const n = vNorm(vCross(vSub(b, a), vSub(c, a)));
    for (const p of [a, b, c]) {
      positions.push(p[0], p[1], p[2]);
      normals.push(n[0], n[1], n[2]);
      colors.push(tmpCol.r, tmpCol.g, tmpCol.b);
    }
  }

  function addPetal(origin, dir, upHint, len, wid, cup, hex) {
    const f = vNorm(dir);
    const r = vNorm(vCross(upHint, f));
    const u = vNorm(vCross(f, r));
    const pMid = vAdd(vAdd(origin, vScale(f, len * 0.48)), vScale(u, cup));
    const pL = vAdd(pMid, vScale(r, -wid * 0.5));
    const pR = vAdd(pMid, vScale(r, wid * 0.5));
    const pTip = vAdd(vAdd(origin, vScale(f, len)), vScale(u, cup * 0.35));
    pushTri(origin, pL, pTip, hex);
    pushTri(origin, pTip, pR, hex);
  }

  function addDahlia(pos, aimDir, radius, outerHex, midHex, coreHex) {
    const f = vNorm(aimDir);
    const ref = Math.abs(f[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
    const right = vNorm(vCross(ref, f));
    const up = vNorm(vCross(f, right));
    const rings = [
      { count: 11, tilt: 0.18, len: radius * 1.05, wid: radius * 0.42, cup: radius * 0.10, hex: outerHex, zOff: -radius * 0.08 },
      { count: 9,  tilt: 0.46, len: radius * 0.80, wid: radius * 0.35, cup: radius * 0.12, hex: midHex,   zOff:  radius * 0.04 },
      { count: 7,  tilt: 0.82, len: radius * 0.48, wid: radius * 0.24, cup: radius * 0.10, hex: coreHex,  zOff:  radius * 0.12 }
    ];
    rings.forEach((rg, ri) => {
      for (let i = 0; i < rg.count; i++) {
        const a = (i / rg.count) * Math.PI * 2 + ri * 0.33 + (rand() - 0.5) * 0.12;
        const radial = vAdd(vScale(right, Math.cos(a)), vScale(up, Math.sin(a)));
        const pDir = vNorm(vAdd(vScale(radial, Math.cos(rg.tilt)), vScale(f, Math.sin(rg.tilt))));
        addPetal(vAdd(pos, vScale(f, rg.zOff)), pDir, f, rg.len, rg.wid, rg.cup, rg.hex);
      }
    });
  }

  function addPomPom(pos, aimDir, radius, hexDark, hexMid, hexLight) {
    const f = vNorm(aimDir);
    const ref = Math.abs(f[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
    const right = vNorm(vCross(ref, f));
    const up = vNorm(vCross(f, right));
    const layers = [
      { count: 10, elev: 0.12, len: radius * 0.95, wid: radius * 0.34, hex: hexDark },
      { count: 9,  elev: 0.50, len: radius * 0.82, wid: radius * 0.31, hex: hexMid },
      { count: 6,  elev: 0.92, len: radius * 0.58, wid: radius * 0.26, hex: hexLight }
    ];
    layers.forEach((ly, li) => {
      for (let i = 0; i < ly.count; i++) {
        const a = (i / ly.count) * Math.PI * 2 + li * 0.45 + (rand() - 0.5) * 0.18;
        const radial = vAdd(vScale(right, Math.cos(a)), vScale(up, Math.sin(a)));
        const pDir = vNorm(vAdd(vScale(radial, Math.cos(ly.elev)), vScale(f, Math.sin(ly.elev))));
        addPetal(vAdd(pos, vScale(pDir, radius * 0.12)), pDir, f, ly.len, ly.wid, radius * 0.15, ly.hex);
      }
    });
  }

  function addHydrangeaCluster(center, aimDir, spread, count, hexA, hexB) {
    const f = vNorm(aimDir);
    const ref = Math.abs(f[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
    const right = vNorm(vCross(ref, f));
    const up = vNorm(vCross(f, right));
    for (let k = 0; k < count; k++) {
      const ang = (k / count) * Math.PI * 2 + rand() * 0.5;
      const dist = spread * (0.25 + rand() * 0.75);
      const fPos = vAdd(
        vAdd(center, vAdd(vScale(right, Math.cos(ang) * dist), vScale(up, Math.sin(ang) * dist))),
        vScale(f, (rand() - 0.3) * spread * 0.45)
      );
      const fAim = vNorm(vAdd(f, vScale(vSub(fPos, center), 1.6)));
      const fRef = Math.abs(fAim[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
      const fr = vNorm(vCross(fRef, fAim));
      const fu = vNorm(vCross(fAim, fr));
      const pSize = 0.028 + rand() * 0.01;
      const col = k % 2 === 0 ? hexA : hexB;
      for (let p = 0; p < 4; p++) {
        const pa = (p / 4) * Math.PI * 2 + k * 0.35;
        const pDir = vNorm(vAdd(vScale(fr, Math.cos(pa)), vScale(fu, Math.sin(pa))));
        addPetal(fPos, pDir, fAim, pSize, pSize * 0.85, 0.004, col);
      }
    }
  }

  function addFernFrond(base, dir, bend, length, width, pairs, hex) {
    let cur = base;
    let d = vNorm(dir);
    const sideRef = Math.abs(d[1]) > 0.88 ? [0, 0, 1] : [0, 1, 0];
    for (let i = 0; i < pairs; i++) {
      const t = (i + 0.5) / pairs;
      const next = vAdd(cur, vScale(d, length / pairs));
      const taper = Math.sin(Math.pow(t, 0.72) * Math.PI) * 0.92 + 0.14;
      const lw = width * taper;
      const right = vNorm(vCross(sideRef, d));
      const up = vNorm(vCross(d, right));
      for (const sgn of [-1, 1]) {
        const pinDir = vNorm(vAdd(vScale(right, sgn * 0.86), vScale(d, 0.52)));
        addPetal(cur, pinDir, up, lw, lw * 0.28, 0.003, hex);
      }
      cur = next;
      d = vNorm(vAdd(d, vScale(bend, 1 / pairs)));
    }
  }

  function addLeafSprig(base, dir, length, width, hex) {
    const d = vNorm(dir);
    const up = Math.abs(d[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0];
    addPetal(base, d, up, length, width, length * 0.10, hex);
  }

  // Bleached ivory / white fern fronds & warm bronze dried ferns
  addFernFrond([-0.08, 0.11,  0.03], [-0.88, -0.18,  0.34], [0.0, -0.35, 0.1], 0.21, 0.048, 8, 0xEFE8DA);
  addFernFrond([-0.06, 0.14, -0.02], [-0.85,  0.22, -0.25], [0.0, -0.22, 0.0], 0.19, 0.044, 7, 0xE8DFCE);
  addFernFrond([-0.09, 0.09,  0.05], [-0.72, -0.45,  0.42], [0.0, -0.30, 0.1], 0.17, 0.042, 7, 0xF5EFE3);
  addFernFrond([ 0.07, 0.26, -0.03], [ 0.65,  0.76, -0.18], [0.18, -0.15, 0.0], 0.20, 0.044, 8, 0xEFE7D8);
  addFernFrond([ 0.11, 0.25,  0.01], [ 0.85,  0.52,  0.15], [0.15, -0.25, 0.1], 0.20, 0.045, 7, 0xD8C5A8);
  addFernFrond([ 0.13, 0.21, -0.04], [ 0.92,  0.32, -0.22], [0.10, -0.20, 0.0], 0.19, 0.044, 7, 0xB8976F);
  addFernFrond([ 0.09, 0.09,  0.07], [ 0.62, -0.58,  0.45], [0.15, -0.35, 0.1], 0.17, 0.040, 7, 0xEFE9DC);
  addFernFrond([ 0.12, 0.13,  0.04], [ 0.88, -0.22,  0.28], [0.10, -0.30, 0.1], 0.16, 0.038, 6, 0xE5DCCB);

  // Burgundy willow leaves & sage eucalyptus filler
  for (const [p, d, l, w, c] of [
    [[0.06, 0.15, 0.07],  [0.72,  0.38,  0.48], 0.13, 0.032, 0x7A434E],
    [[0.07, 0.14, 0.08],  [0.86,  0.12,  0.42], 0.13, 0.030, 0x6A3843],
    [[0.05, 0.17, 0.05],  [0.52,  0.58,  0.36], 0.12, 0.028, 0x874F5B],
    [[0.04, 0.12, 0.09],  [0.35, -0.28,  0.65], 0.11, 0.028, 0x723E49],
    [[0.09, 0.18, -0.02], [0.80,  0.35, -0.35], 0.12, 0.030, 0x6D3A45],
    [[-0.04, 0.11, 0.06], [-0.55, -0.10, 0.65], 0.085, 0.032, 0x7E947A],
    [[-0.02, 0.10, 0.07], [-0.35, -0.25, 0.72], 0.080, 0.030, 0x6F876B],
    [[ 0.01, 0.12, -0.06],[-0.35,  0.25,-0.68], 0.090, 0.032, 0x7B9177]
  ]) addLeafSprig(p, d, l, w, c);

  // 3 large ivory sculpted dahlias (plus backside bloom for 360deg fullness)
  addDahlia([ 0.055, 0.255,  0.065], [ 0.18,  0.25,  0.94], 0.078, 0xFBF6EB, 0xF4EBD7, 0xE9D7AE);
  addDahlia([ 0.125, 0.295,  0.025], [ 0.52,  0.48,  0.70], 0.066, 0xFAF5EA, 0xF1E7D2, 0xE6D3A8);
  addDahlia([-0.025, 0.225,  0.075], [-0.25,  0.15,  0.95], 0.068, 0xFCF8EE, 0xF3EAD6, 0xE7D5AC);
  addDahlia([ 0.050, 0.240, -0.058], [ 0.20,  0.25, -0.94], 0.068, 0xF7F1E3, 0xEEE3CC, 0xE2CE9F);

  // Apricot / terracotta-peach & soft cream pom-pom mums
  for (const [p, d, r, c1, c2, c3] of [
    [[ 0.095, 0.215,  0.085], [ 0.35,  0.15,  0.92], 0.040, 0xC96949, 0xDF8463, 0xEE9F80],
    [[ 0.155, 0.245,  0.055], [ 0.68,  0.28,  0.68], 0.036, 0xCC6D4D, 0xE28969, 0xF0A689],
    [[ 0.020, 0.185,  0.098], [ 0.05, -0.05,  0.98], 0.038, 0xC86848, 0xDE8261, 0xEDA082],
    [[-0.078, 0.185,  0.068], [-0.45,  0.10,  0.88], 0.036, 0xCB6C4C, 0xE08666, 0xEFA284],
    [[-0.092, 0.105,  0.078], [-0.55, -0.25,  0.80], 0.038, 0xCC6E4E, 0xE38B6B, 0xF1A98C],
    [[-0.015, 0.095,  0.102], [-0.10, -0.28,  0.95], 0.039, 0xCA6B4A, 0xE18767, 0xF0A385],
    [[ 0.055, 0.140,  0.092], [ 0.28, -0.15,  0.94], 0.035, 0xC56444, 0xDC805F, 0xEC9B7C],
    [[-0.045, 0.165, -0.065], [-0.30,  0.10, -0.94], 0.038, 0xC96949, 0xDF8463, 0xEE9F80],
    [[ 0.095, 0.175, -0.060], [ 0.45,  0.12, -0.88], 0.037, 0xCA6B4A, 0xE18767, 0xF0A385],
    [[-0.048, 0.145,  0.096], [-0.28, -0.05,  0.96], 0.037, 0xE2D5B8, 0xF2E8D2, 0xFBF6EA],
    [[-0.095, 0.150,  0.062], [-0.58,  0.02,  0.82], 0.033, 0xE0D2B4, 0xF0E6CE, 0xFAF4E6]
  ]) addPomPom(p, d, r, c1, c2, c3);

  // Cream-blush hydrangea clusters cascading over lower-right of gold base
  addHydrangeaCluster([ 0.095, 0.105,  0.095], [ 0.45, -0.22,  0.86], 0.058, 13, 0xFAF3E3, 0xF0DFCE);
  addHydrangeaCluster([ 0.138, 0.145,  0.060], [ 0.72, -0.05,  0.68], 0.048, 10, 0xF6ECDA, 0xECD6C2);
  addHydrangeaCluster([ 0.075, 0.105, -0.078], [ 0.40, -0.18, -0.88], 0.052,  9, 0xF8F0DF, 0xEDD9C5);

  const floralGeo = new THREE.BufferGeometry();
  floralGeo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  floralGeo.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  floralGeo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  const floralMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    emissive: 0x3B3228,
    emissiveIntensity: 0.22,
    roughness: 0.54,
    metalness: 0.0,
    side: THREE.DoubleSide
  });
  const floralMesh = new THREE.Mesh(floralGeo, floralMat);
  floralMesh.castShadow = true;
  floralMesh.receiveShadow = true;
  g.add(floralMesh);

  // 4. Hanging Crimson 4-Diamond Tag String ("信仰突破" for 2027 Annual Theme) inside upper-left gold hoop!
  const tagCanvas = document.createElement("canvas");
  tagCanvas.width = 128;
  tagCanvas.height = 512;
  const tctx = tagCanvas.getContext("2d");
  tctx.clearRect(0, 0, 128, 512);
  // Crimson hanging cord
  tctx.strokeStyle = "#C61D23";
  tctx.lineWidth = 4;
  tctx.beginPath();
  tctx.moveTo(64, 16);
  tctx.lineTo(64, 496);
  tctx.stroke();
  const tagChars = ["信", "仰", "突", "破"];
  tagChars.forEach((ch, idx) => {
    const cy = 112 + idx * 96;
    const rad = 40;
    tctx.save();
    tctx.beginPath();
    tctx.moveTo(64, cy - rad);
    tctx.lineTo(64 + rad * 0.88, cy);
    tctx.lineTo(64, cy + rad);
    tctx.lineTo(64 - rad * 0.88, cy);
    tctx.closePath();
    tctx.fillStyle = "#C91A22";
    tctx.fill();
    tctx.strokeStyle = "#8C1015";
    tctx.lineWidth = 3;
    tctx.stroke();
    tctx.fillStyle = "#F7DC8C";
    tctx.font = "700 34px 'Noto Serif TC', 'Songti TC', serif";
    tctx.textAlign = "center";
    tctx.textBaseline = "middle";
    tctx.fillText(ch, 64, cy + 2);
    tctx.restore();
  });
  const tagTex = new THREE.CanvasTexture(tagCanvas);
  tagTex.colorSpace = THREE.SRGBColorSpace;
  const tagPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(0.052, 0.205),
    new THREE.MeshStandardMaterial({
      map: tagTex,
      emissive: 0x5E1216,
      emissiveIntensity: 0.36,
      transparent: true,
      alphaTest: 0.15,
      roughness: 0.42,
      side: THREE.DoubleSide
    })
  );
  tagPlane.position.set(-0.102, 0.352, 0.002);
  g.add(tagPlane);

  parent.add(g);
  return g;
}

/* 100% Pure 3D Library Bookshelf Bays (zero misaligned JPEG seams, crisp theological hardcover volumes!) */
function buildPure3DBookRows(xCenter, yStart, zWall, bayCount, totalWidth, mats, parent) {
  const g = new THREE.Group();
  const bookColors = [
    0x3B4C66, 0x7E3838, 0x43604B, 0xC9B896, 0x5A463B,
    0x8C6B43, 0x2F3B4A, 0x9C5949, 0xD8CEBC, 0x4E5B52,
    0x6A4E6E, 0xB59B72
  ];
  const bookMats = bookColors.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7 }));
  const bayW = totalWidth / bayCount;
  const xLeft = xCenter - totalWidth / 2;
  const meshes = [];

  // Deterministic pseudo-random helper so book layout looks organic & stable every load
  let seed = 137;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (const shelfY of [yStart, yStart + 0.46]) {
    for (let b = 0; b < bayCount; b++) {
      let curX = xLeft + b * bayW + 0.055;
      const maxX = xLeft + (b + 1) * bayW - 0.065;
      while (curX < maxX - 0.035) {
        // Occasional small breathing gap or commentary set grouping
        const isSet = rand() < 0.22;
        const count = isSet ? Math.min(4, Math.floor((maxX - curX) / 0.038)) : 1;
        const setColorIdx = Math.floor(rand() * bookMats.length);
        const setH = 0.24 + rand() * 0.11;
        const setD = 0.22 + rand() * 0.05;
        for (let k = 0; k < count && curX < maxX - 0.03; k++) {
          const bw = isSet ? 0.034 : 0.024 + rand() * 0.032;
          const bh = isSet ? setH : 0.21 + rand() * 0.14;
          const bd = isSet ? setD : 0.20 + rand() * 0.07;
          const mat = isSet ? bookMats[setColorIdx] : bookMats[Math.floor(rand() * bookMats.length)];
          const book = box(bw, bh, bd, mat, curX + bw / 2, shelfY + bh / 2, zWall - 0.04, g);
          meshes.push(book);
          curX += bw + 0.004;
        }
        if (rand() < 0.16) curX += 0.025;
      }
    }
  }
  parent.add(g);
  return meshes;
}

export function buildChurchWorld(scene, mats) {
  const root = new THREE.Group();
  scene.add(root);

  const clickableMeshes = [];
  const hotspots = [];

  function registerHotspot({ id, station, title, subtitle = "", isCta = false, isWhatsApp = false, isFloorArrow = false, hiddenPin = false, anchor, mobileAnchor = null, camFocus, meshes, action }) {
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
      isWhatsApp,
      isFloorArrow,
      hiddenPin,
      anchor: new THREE.Vector3(...anchor),
      mobileAnchor: mobileAnchor ? new THREE.Vector3(...mobileAnchor) : null,
      camFocus: camFocus ? { pos: new THREE.Vector3(...camFocus.pos), look: new THREE.Vector3(...camFocus.look) } : null,
      action
    });
  }

  /* Global Warm Hemisphere Fill */
  scene.add(new THREE.HemisphereLight(0xFFF6E6, 0xC9B99F, 0.88));

  /* ========================================================================
     ZONE 1: MALL CORRIDOR & L304 FULL-GLASS STOREFRONT (Zero Z-Fighting!)
     ======================================================================== */
  const mallFloor = new THREE.Mesh(new THREE.PlaneGeometry(28, 18), mats.mallFloor);
  mallFloor.rotation.x = -Math.PI / 2;
  mallFloor.position.set(1.2, 0, 9.0);
  mallFloor.receiveShadow = true;
  root.add(mallFloor);

  box(28, 0.25, 18, mats.warmWall, 1.2, 3.16, 9.0, root);
  box(11.4, 0.58, 0.36, mats.whiteWall, 1.2, 2.75, 0.24, root);

  // Cleanly separated mall columns strictly in front of glass (back face z = +0.08, strictly clear of interior walls!)
  box(0.72, 3.05, 0.52, mats.warmTanPartition, -3.66, 1.525, 0.34, root);
  box(0.72, 3.05, 0.52, mats.warmTanPartition, 5.66, 1.525, 0.34, root);

  addPoinsettiaPot(-2.98, 0.44, mats, root);
  addPoinsettiaPot(-2.58, 0.46, mats, root);
  addPoinsettiaPot(4.68, 0.44, mats, root);
  addPoinsettiaPot(5.06, 0.46, mats, root);

  // Recessed Entrance Vestibule (~2 ft / 0.65m deep alcove matching 20261215_122938.jpg — sleek frameless glass, NO top bars!)
  box(0.76, 2.44, 0.024, mats.clearGlass, -2.91, 1.22, -0.65, root);
  box(0.24, 0.1, 0.04, mats.darkWalnut, -2.91, 2.15, -0.605, root);
  // Perpendicular frameless glass return panel connecting front showcase (z = 0.0) to recessed doorway (z = -0.65)
  box(0.024, 2.42, 0.65, mats.clearGlass, -1.29, 1.21, -0.325, root);
  box(0.042, 0.04, 0.68, mats.metalSilver, -1.29, 0.02, -0.325, root);
  // Warm light-brown entrance floor mat inside the 2ft recessed entrance alcove
  const matLightBrown = new THREE.MeshStandardMaterial({ color: 0xB89B74, roughness: 0.92 });
  box(1.18, 0.012, 0.56, matLightBrown, -1.92, 0.008, -0.34, root);

  // Animated Frameless Glass Entrance Door (-2.50 to -1.34, recessed at z = -0.65, NO top horizontal bar!)
  const entrancePivot = new THREE.Group();
  entrancePivot.position.set(-2.5, 0, -0.65);
  root.add(entrancePivot);
  const doorGlass = box(1.16, 2.4, 0.024, mats.clearGlass, 0.58, 1.2, 0, entrancePivot);
  const doorFrameBot = box(1.16, 0.065, 0.055, mats.metalSilver, 0.58, 0.035, 0, entrancePivot);
  // Sleek stainless-steel vertical pull handle + top/bottom standoffs so the glass door is immediately recognizable!
  const doorHandleMat = new THREE.MeshStandardMaterial({ color: 0x3A3F45, roughness: 0.3, metalness: 0.72 });
  const doorHandle = box(0.038, 0.96, 0.042, doorHandleMat, 1.03, 1.15, 0.065, entrancePivot);
  box(0.036, 0.036, 0.06, doorHandleMat, 1.03, 1.54, 0.032, entrancePivot);
  box(0.036, 0.036, 0.06, doorHandleMat, 1.03, 0.76, 0.032, entrancePivot);

  registerHotspot({
    id: "push-entrance-door",
    station: 0,
    title: "推門進入",
    subtitle: "",
    isCta: true,
    anchor: [-1.92, 1.82, -0.45],
    meshes: [doorGlass, doorFrameBot, doorHandle],
    action: { type: "enter-church" }
  });

  // Front-door breathing diagonal floor wayfinding arrow on the mall floor tiles pointing up-right toward the entrance door!
  registerHotspot({
    id: "entrance-walking-guide",
    station: 0,
    title: "粉嶺站",
    subtitle: "3分鐘路程",
    isFloorArrow: true,
    anchor: [-2.75, 0.16, 1.35],
    mobileAnchor: [-1.08, 0.12, 2.05],
    meshes: [],
    action: { type: "drawer", view: "about", subtab: "map", location: "地址及交通地圖" }
  });

  // Right Storefront Large Glass Window (-1.28 to +5.28, mullions centered at z=0 with depth 0.062 so ZERO coplanar faces!)
  box(6.54, 2.42, 0.024, mats.clearGlass, 2.0, 1.21, 0.0, root);
  for (const mx of [-3.30, -1.29, 0.92, 3.12, 5.29]) {
    box(0.042, 2.46, 0.064, mats.metalSilver, mx, 1.23, mx === -3.30 ? -0.65 : 0.0, root);
  }

  // Translucent Green "Tree of Life" (John 10:10) Glass Decal on far-right storefront window bay (x = 3.14 to 5.26)!
  const treeDecal = new THREE.Mesh(new THREE.PlaneGeometry(2.12, 2.38), mats.treeOfLifeGlass);
  treeDecal.position.set(4.2, 1.21, 0.024);
  root.add(treeDecal);

  // Hanging backlit wooden sign: "基督教銘恩堂粉嶺堂 · 銘恩園服務中心" (faces +Z corridor only)
  box(3.4, 0.48, 0.09, mats.lightOak, 1.45, 2.08, -0.2, root);
  const mingenSignFace = new THREE.Mesh(new THREE.PlaneGeometry(3.36, 0.45), mats.signMingEn);
  mingenSignFace.position.set(1.45, 2.08, -0.15);
  root.add(mingenSignFace);

  // Lower glass teal worship schedule banner — compact, tucked near bottom-left beside entrance door, IN FRONT of mullions so zero bars block text!
  const storefrontBanner = new THREE.Mesh(new THREE.PlaneGeometry(4.15, 0.68), mats.signStorefrontBanner);
  storefrontBanner.position.set(0.84, 0.39, 0.038);
  root.add(storefrontBanner);

  const mallLight = new THREE.PointLight(0xFFF2DC, 5.2, 13);
  mallLight.position.set(1.0, 2.85, 3.4);
  root.add(mallLight);

  /* ========================================================================
     ZONE 2: RECEPTION, 銘恩園 WAVING SOCIAL WORKER & 街坊心晴閣 CAFÉ
     ======================================================================== */
  const interiorFloor = new THREE.Mesh(new THREE.PlaneGeometry(26.5, 15.0), mats.interiorFloor);
  interiorFloor.rotation.x = -Math.PI / 2;
  interiorFloor.position.set(7.5, 0.002, -7.52);
  interiorFloor.receiveShadow = true;
  root.add(interiorFloor);

  box(9.2, 0.2, 5.65, mats.ceilingWhite, 1.0, 2.98, -2.85, root);
  // Interior walls cleanly stepped outside columns (-3.48 / +5.46) and starting strictly behind glass (z = -0.06)
  box(0.2, 3.0, 5.56, mats.whiteWall, -3.48, 1.5, -2.84, root);
  box(0.2, 3.0, 5.56, mats.whiteWall, 5.46, 1.5, -2.84, root);

  // Fluted Vertical Oak Back Wall (z = -5.6), split around Corridor Opening (x = -1.1 to +0.5)
  box(2.3, 2.48, 0.15, mats.flutedOak, -2.26, 1.24, -5.6, root);
  box(4.92, 2.48, 0.15, mats.flutedOak, 2.96, 1.24, -5.6, root);
  box(9.2, 0.54, 0.17, mats.whiteWall, 1.0, 2.75, -5.6, root);

  // Clean Digital "聚坊" Calligraphy Plaque (framed neatly in light oak — ZERO silver tinsel!)
  box(1.94, 0.5, 0.04, mats.lightOak, -0.3, 2.68, -5.48, root);
  const jufangPlaque = new THREE.Mesh(new THREE.PlaneGeometry(1.86, 0.44), mats.signJufang);
  jufangPlaque.position.set(-0.3, 2.68, -5.455);
  root.add(jufangPlaque);

  // 1) Left: 銘恩園服務中心 3D Backlit Wall Sign on Corridor-Left Fluted Wall + Repositioned L-Counter & Waving Social Worker!
  const centerWallPlaqueBox = box(1.86, 0.34, 0.06, mats.lightOak, -2.18, 1.98, -5.48, root);
  const centerWallPlaqueFace = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.3), mats.signMingEn);
  centerWallPlaqueFace.position.set(-2.18, 1.98, -5.445);
  root.add(centerWallPlaqueFace);

  // Authentic Social Worker Counter matching 20261215_123131.jpg: sleek thin white+light-oak corridor counter + shorter white front display cabinet; social worker stands cleanly behind with ZERO clipping!
  const swCounterGrp = new THREE.Group();
  root.add(swCounterGrp);
  // Corridor-facing side wall (x = -1.24, z = -3.72 to -5.45): crisp thin slab — lower light oak + upper matte white!
  const swSideLower = box(0.14, 0.64, 1.72, mats.lightOak, -1.24, 0.32, -4.58, swCounterGrp);
  const swSideUpper = box(0.14, 0.38, 1.72, mats.whiteWall, -1.24, 0.83, -4.58, swCounterGrp);
  // Subtle recessed wood desk surface behind the white lip (x = -1.78, y = 0.74)
  box(0.95, 0.04, 1.62, mats.whiteWall, -1.78, 0.74, -4.58, swCounterGrp);
  // Front-facing tall white privacy return panel (z = -3.72) + shorter white display cabinet in front (z = -3.42, h = 0.74m) matching real photo!
  const swFront = box(1.22, 1.02, 0.14, mats.whiteWall, -1.92, 0.51, -3.72, swCounterGrp);
  box(1.16, 0.74, 0.44, mats.whiteWall, -1.94, 0.37, -3.43, swCounterGrp);
  // Two small warm gold trophy / display accents on front white display cabinet
  box(0.08, 0.22, 0.08, mats.goldFoil, -1.62, 0.85, -3.42, swCounterGrp);
  box(0.07, 0.18, 0.07, mats.goldFoil, -1.78, 0.83, -3.42, swCounterGrp);
  box(0.32, 0.22, 0.04, mats.lightOak, -2.06, 0.85, -3.42, swCounterGrp);

  // Social worker standing cleanly behind inner desk (x = -1.86, z = -4.52 -> completely clear of both counter panels!)
  const socialWorker = buildWavingSocialWorker(-1.86, -4.52, mats, root);

  registerHotspot({
    id: "reception-mingen-counter",
    station: 1,
    title: "銘恩園服務中心",
    subtitle: "社工接待 · Facebook · IG",
    anchor: [-2.18, 2.22, -5.44],
    mobileAnchor: [-2.18, 2.22, -5.44],
    camFocus: { pos: [-0.25, 1.56, -1.35], look: [-1.72, 1.44, -4.3] },
    meshes: [swFront, swSideLower, swSideUpper, centerWallPlaqueBox, centerWallPlaqueFace, ...socialWorker.group.children],
    action: { type: "drawer", view: "mingen", location: "銘恩園服務中心" }
  });

  // Dedicated WhatsApp shortcut pin right beside the waving social worker -> 銘恩園服務中心 WhatsApp (5404 3245)
  registerHotspot({
    id: "whatsapp-social-worker",
    station: 1,
    title: "中心社工",
    subtitle: "",
    isWhatsApp: true,
    anchor: [-1.18, 1.48, -4.35],
    mobileAnchor: [-1.18, 1.54, -4.45],
    meshes: [],
    action: { type: "external-url", url: "https://wa.me/85254043245" }
  });

  // Social Worker's RIGHT-Hand White Wall (x = -3.36): Framed 3D Center Activities Rotating Poster Bulletin Board (Full-frame poster, zero green bars!)
  const boardFrame = box(0.06, 1.18, 1.48, mats.lightOak, -3.36, 1.70, -4.35, root);
  const boardBack = box(0.04, 1.08, 1.38, mats.sofaCream, -3.34, 1.70, -4.35, root);
  const boardScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.38, 1.08), mats.centerBoardScreen);
  boardScreen.rotation.y = Math.PI / 2;
  boardScreen.position.set(-3.315, 1.70, -4.35);
  root.add(boardScreen);

  registerHotspot({
    id: "reception-center-events-board",
    station: 1,
    title: "中心活動",
    subtitle: "海報輪播 · 社區活動",
    anchor: [-3.30, 2.34, -4.35],
    mobileAnchor: [-3.30, 2.34, -4.35],
    camFocus: { pos: [-1.15, 1.62, -3.55], look: [-3.34, 1.66, -4.35] },
    meshes: [boardFrame, boardBack, boardScreen],
    action: { type: "drawer", view: "center-events", location: "銘恩園服務中心 · 中心活動" }
  });

  // 2) Center-Right: Carved Wooden Cross Offering Box on White Stand
  const offerStand = box(0.76, 0.04, 0.54, mats.whiteWall, 1.02, 0.74, -4.92, root);
  box(0.06, 0.73, 0.06, mats.metalSilver, 1.02, 0.365, -4.92, root);
  const offerBox = box(0.34, 0.36, 0.26, mats.darkWalnut, 1.02, 0.94, -4.92, root);
  box(0.035, 0.2, 0.02, mats.lightOak, 1.02, 0.94, -4.78, root);
  box(0.12, 0.035, 0.02, mats.lightOak, 1.02, 0.98, -4.78, root);
  box(0.1, 0.16, 0.1, mats.chairSage, 0.78, 0.84, -4.88, root);
  box(0.1, 0.16, 0.1, mats.chairSage, 1.26, 0.84, -4.88, root);

  registerHotspot({
    id: "reception-offering-box",
    station: 1,
    title: "奉獻方法",
    subtitle: "轉數快 · 銀行 · 支票",
    anchor: [1.02, 1.21, -4.86],
    mobileAnchor: [1.02, 1.21, -4.86],
    camFocus: { pos: [0.65, 1.48, -3.15], look: [1.02, 0.95, -4.92] },
    meshes: [offerStand, offerBox],
    action: { type: "drawer", view: "giving", location: "奉獻方法" }
  });

  // 3) Right: Refined Light-Oak Worship Reception Desk (Admin staff & laptop on LEFT side so online check-in is immediately visible!)
  const recDesk = addOakTTable(1.68, 0.78, 0.71, mats.lightOak, 2.08, -3.45, root);
  // Small silver reception laptop on LEFT side of reception table in front of admin staff
  const laptopBase = box(0.32, 0.016, 0.22, mats.metalSilver, 1.48, 0.74, -3.45, root);
  const laptopLid = box(0.32, 0.21, 0.014, mats.metalSilver, 1.48, 0.84, -3.55, root);
  laptopLid.rotation.x = -0.18;
  // Worship bulletins neatly on the right half of the reception table
  const bulletinSheet1 = box(0.28, 0.018, 0.38, mats.whiteWall, 2.18, 0.74, -3.38, root);
  const bulletinSheet2 = box(0.28, 0.018, 0.38, mats.sofaCream, 2.58, 0.74, -3.38, root);
  // Neat light-oak wooden chairs + friendly STATIC church admin staff figurine seated at the LEFT computer!
  addDetailedChair(1.52, -4.05, 0, mats.sofaCream, mats.lightOak, root);
  addDetailedChair(2.42, -4.05, 0, mats.sofaCream, mats.lightOak, root);
  const adminStaff = buildStaticStaffFigurine(1.52, -3.92, mats, root);

  // Member Online Check-in System ("信徒網上點到") right in front of the church admin staff's laptop (default open-eye guide!)
  registerHotspot({
    id: "reception-checkin-laptop",
    station: 1,
    title: "信徒網上點到",
    subtitle: "崇拜出席登記",
    anchor: [1.48, 0.84, -3.32],
    mobileAnchor: [1.38, 0.84, -3.32],
    meshes: [laptopBase, laptopLid],
    action: {
      type: "external-url",
      url: "https://script.google.com/macros/s/AKfycbw6cLWtaIJqiNjHEG-hNS8TJ-X-TeME7NGK891WGVjg0X9Gte4ZOMYfdW8cUxigBT8rFw/exec"
    }
  });

  registerHotspot({
    id: "reception-worship-desk",
    station: 1,
    title: "崇拜程序表",
    subtitle: "聚會時間 · 表格",
    anchor: [2.40, 0.78, -3.38],
    mobileAnchor: [2.40, 0.78, -3.38],
    camFocus: { pos: [0.7, 1.55, -1.85], look: [2.08, 0.8, -3.45] },
    meshes: [...recDesk.children, bulletinSheet1, bulletinSheet2],
    action: { type: "drawer", view: "bulletins", location: "崇拜程序表及聚會時間" }
  });

  // Dedicated WhatsApp shortcut pin placed cleanly ABOVE admin staff's cap (zero overlap with face, cap, laptop check-in, or TV!)
  registerHotspot({
    id: "whatsapp-church-staff",
    station: 1,
    title: "教會幹事",
    subtitle: "",
    isWhatsApp: true,
    anchor: [1.52, 1.78, -3.92],
    mobileAnchor: [1.52, 1.78, -3.92],
    meshes: [...adminStaff.children],
    action: { type: "external-url", url: "https://wa.me/85296596227" }
  });

  // 4) Far Right: 街坊心晴閣 Café Light-Oak Tables + Wooden Chairs, Both "銘恩" & "靜寫" Visible Together, & TV!
  addOakTTable(1.22, 0.66, 0.71, mats.lightOak, 3.52, -2.75, root);
  addDetailedChair(3.24, -2.25, Math.PI, mats.sofaCream, mats.lightOak, root);
  addDetailedChair(3.80, -2.25, Math.PI, mats.sofaCream, mats.lightOak, root);
  addOakTTable(1.32, 0.64, 0.71, mats.lightOak, 4.35, -4.65, root);
  addDetailedChair(4.06, -4.15, Math.PI, mats.sofaCream, mats.lightOak, root);
  addDetailedChair(4.64, -4.15, Math.PI, mats.sofaCream, mats.lightOak, root);

  for (const cz of [-1.45, -2.35, -3.25]) {
    box(0.64, 0.44, 0.66, mats.sofaCream, 4.92, 0.22, cz, root);
    box(0.16, 0.78, 0.66, mats.sofaCream, 5.18, 0.39, cz, root);
  }

  // BOTH "銘恩" & "靜寫" real brushwork scrolls spaced generously (~0.94m center-to-center) like the real Café gallery wall!
  for (const [sz, smat] of [[-5.16, mats.scrollMingEn], [-4.22, mats.scrollJingXie]]) {
    const scrollPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 1.04), smat);
    scrollPlane.rotation.y = -Math.PI / 2;
    scrollPlane.position.set(5.32, 1.78, sz);
    root.add(scrollPlane);
    box(0.026, 0.026, 0.48, mats.metalDark, 5.31, 2.30, sz, root);
    box(0.03, 0.03, 0.50, mats.metalDark, 5.31, 1.26, sz, root);
  }

  // 2026 -> 2027 Panoramic Annual Theme Framed Artwork further right on wall
  box(0.05, 0.72, 1.46, mats.lightOak, 5.32, 1.76, -2.2, root);
  const bannerArt = new THREE.Mesh(new THREE.PlaneGeometry(1.38, 0.64), mats.banner2027);
  bannerArt.rotation.y = -Math.PI / 2;
  bannerArt.position.set(5.29, 1.76, -2.2);
  root.add(bannerArt);

  // Larger Organic Cloud Plaque "街坊心晴閣" neatly above the ENLARGED Unobstructed 16:9 Big TV!
  const cafeSignMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.58, 0.58), mats.signCafe);
  cafeSignMesh.position.set(4.06, 2.48, -5.48);
  root.add(cafeSignMesh);

  const recTvFrame = box(2.02, 1.18, 0.07, mats.metalDark, 4.06, 1.54, -5.48, root);
  const recTvScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.92, 1.08), mats.receptionTvScreen);
  recTvScreen.position.set(4.06, 1.54, -5.44);
  root.add(recTvScreen);

  // "最新消息" pin placed cleanly on upper-left wood wall beside the enlarged TV (zero overlap!)
  registerHotspot({
    id: "reception-news-tv",
    station: 1,
    title: "最新消息",
    subtitle: "活動報名",
    anchor: [3.08, 2.10, -5.42],
    mobileAnchor: [3.08, 2.10, -5.42],
    camFocus: { pos: [2.35, 1.56, -2.65], look: [4.06, 1.54, -5.45] },
    meshes: [recTvFrame, recTvScreen, cafeSignMesh],
    action: { type: "drawer", view: "news", location: "最新消息及活動報名" }
  });

  const recLight1 = new THREE.PointLight(0xFFF0D4, 4.6, 10);
  recLight1.position.set(0.2, 2.75, -2.6);
  root.add(recLight1);
  const recLight2 = new THREE.PointLight(0xFFECC8, 4.4, 10);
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

  // Frosted Sage Glass Double Doors — SINGLE centered vertical black bar + horizontal push bar forming one clean cross (matching 20261215_123328.jpg!)
  const frostedLeftPivot = new THREE.Group();
  frostedLeftPivot.position.set(-1.08, 0, -8.4);
  root.add(frostedLeftPivot);
  const flGlass = box(0.76, 2.38, 0.045, mats.frostedSageGlass, 0.38, 1.19, 0, frostedLeftPivot);
  // Horizontal bar extending across left leaf + SINGLE vertical bar along center meeting edge!
  const flBarH = box(0.46, 0.036, 0.042, mats.metalDark, 0.51, 1.06, 0.044, frostedLeftPivot);
  const flBarV = box(0.038, 1.24, 0.046, mats.metalDark, 0.735, 0.82, 0.044, frostedLeftPivot);
  box(0.06, 0.06, 0.07, mats.metalDark, 0.04, 2.36, 0, frostedLeftPivot);
  box(0.06, 0.06, 0.07, mats.metalDark, 0.04, 0.03, 0, frostedLeftPivot);

  const frostedRightPivot = new THREE.Group();
  frostedRightPivot.position.set(0.48, 0, -8.4);
  root.add(frostedRightPivot);
  const frGlass = box(0.76, 2.38, 0.045, mats.frostedSageGlass, -0.38, 1.19, 0, frostedRightPivot);
  // Matching horizontal bar on right leaf (NO second vertical bar, so closed doors form ONE clean cross!)
  const frBarH = box(0.46, 0.036, 0.042, mats.metalDark, -0.51, 1.06, 0.044, frostedRightPivot);
  box(0.06, 0.06, 0.07, mats.metalDark, -0.04, 2.36, 0, frostedRightPivot);
  box(0.06, 0.06, 0.07, mats.metalDark, -0.04, 0.03, 0, frostedRightPivot);

  // Dedicated single-line button to enter the Sanctuary — placed higher (y = 2.08) so it NEVER covers the door cross handle!
  registerHotspot({
    id: "enter-sanctuary-doors",
    station: 1,
    title: "進入禮堂",
    subtitle: "",
    isCta: true,
    anchor: [-0.3, 2.08, -6.4],
    meshes: [flGlass, flBarH, flBarV, frGlass, frBarH, jufangPlaque],
    action: { type: "goto-station", station: 2 }
  });

  /* ========================================================================
     ZONE 3: L304 MAIN SANCTUARY — CENTERED PULPIT & DETAILED ROLAND DRUMS
     ======================================================================== */
  // Chancel Wall (x = -4.2) + flanking light-oak vertical pilasters (right trim flush against air-con soffit at z = -13.38!)
  box(0.22, 5.7, 6.0, mats.whiteWall, -4.2, 2.85, -11.3, root);
  box(0.12, 4.9, 0.42, mats.lightOak, -4.08, 2.45, -8.9, root);
  box(0.12, 4.9, 0.42, mats.lightOak, -4.08, 2.45, -13.22, root);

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

  for (const px of [-0.6, 1.6, 4.0, 6.4, 8.8, 10.8]) {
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

  // Raised Light-Oak Stage Platform (centered symmetrically on chancel z = -11.08!)
  box(1.85, 0.22, 4.1, mats.lightOak, -3.15, 0.11, -11.08, root);

  // Speaker stack + Detailed Multi-Piece Roland V-Drums Kit on stage left (z = -9.58)
  box(0.46, 1.32, 0.46, mats.metalDark, -3.72, 0.88, -8.92, root);
  const drumMeshes = buildDetailedDrumKit(-3.28, 0.22, -9.58, mats, root);

  // EVANGELICAL CENTERED LIGHT-OAK PULPIT (Exact screen & architectural center z = -11.08!)
  const pulpitGrp = new THREE.Group();
  pulpitGrp.position.set(-2.92, 0.22, -11.08);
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

  // Centered Purple-Velvet Communion Table directly below/in front of pulpit (z = -11.08) + Real 3D Floral Basket & Offering Bags!
  box(0.78, 0.74, 1.12, mats.velvetPurple, -2.02, 0.37, -11.08, root);
  buildCommunionFloralArrangement(-2.02, 0.74, -11.34, mats, root);
  // Two neat burgundy velvet offering bags beside the flowers
  const bagMat = new THREE.MeshStandardMaterial({ color: 0x6A1B2E, roughness: 0.85 });
  box(0.28, 0.05, 0.14, bagMat, -2.02, 0.77, -10.84, root);
  box(0.28, 0.05, 0.14, bagMat, -2.02, 0.77, -10.66, root);

  // Authentic Sleek Light-Oak Backlit Cross matching space-sanctuary.jpg:
  // Clean single-layer slender light-oak wood in front + soft warm backlit halo glowing on the wall behind (zero front overexposure!)
  const crossOakMat = new THREE.MeshStandardMaterial({
    color: 0xB89B78,
    roughness: 0.68,
    metalness: 0.02
  });
  const crossV = box(0.075, 1.16, 0.068, crossOakMat, -4.00, 2.94, -10.02, root);
  const crossH = box(0.075, 0.072, 0.72, crossOakMat, -4.00, 3.22, -10.02, root);
  const crossGlowV = box(0.018, 1.21, 0.105, mats.glowWarm, -4.075, 2.94, -10.02, root);
  const crossGlowH = box(0.018, 0.108, 0.77, mats.glowWarm, -4.075, 3.22, -10.02, root);
  // Soft warm backlit glow cast onto the wall behind the cross (placed flush behind cross face so it NEVER washes out the wood front!)
  const crossLight = new THREE.PointLight(0xFFF0CC, 1.8, 3.4);
  crossLight.position.set(-4.04, 3.06, -10.02);
  root.add(crossLight);

  // Clean 2-line Sanctuary Hotspots — dot centered right on the wooden pulpit front face!
  registerHotspot({
    id: "sanctuary-pulpit-cross",
    station: 2,
    title: "講道與靈修",
    subtitle: "崇拜講道 · 釋經靈修",
    anchor: [-2.62, 1.06, -11.08],
    mobileAnchor: [-2.62, 1.06, -11.08],
    camFocus: { pos: [0.55, 1.65, -11.08], look: [-3.3, 1.9, -11.08] },
    meshes: [pulpitBody, pulpitTop, bible, crossV, crossH, crossGlowV, crossGlowH],
    action: { type: "drawer", view: "pastoral", location: "牧聲道 · 講道與靈修" }
  });

  // Borderless White-Wall Projection (2027 Annual Theme) — cleanly spaced 45cm right of cross!
  const wallProj = new THREE.Mesh(new THREE.PlaneGeometry(1.78, 1.34), mats.wallProjection2027);
  wallProj.rotation.y = Math.PI / 2;
  wallProj.position.set(-4.06, 2.74, -11.72);
  root.add(wallProj);

  registerHotspot({
    id: "sanctuary-wall-projection",
    station: 2,
    title: "年度主題",
    subtitle: "主日午堂直播",
    anchor: [-4.02, 3.46, -11.72],
    mobileAnchor: [-4.02, 3.46, -11.72],
    camFocus: { pos: [0.85, 1.72, -11.6], look: [-4.0, 2.74, -11.72] },
    meshes: [wallProj],
    action: { type: "drawer", view: "theme-live", location: "年度主題與主日午堂直播" }
  });

  // Detailed Corner White Yamaha Digital Piano — PARALLEL to right wall (-Z) with sleek low top so black & white keys peek out naturally!
  const pianoMeshes = buildDetailedDigitalPiano(-1.42, -13.06, Math.PI, mats, root);

  registerHotspot({
    id: "sanctuary-white-piano",
    station: 2,
    title: "原創詩歌",
    subtitle: "試聽 · 歌詞 · 琴譜",
    anchor: [-1.42, 0.62, -12.84],
    mobileAnchor: [-1.42, 0.62, -12.84],
    camFocus: { pos: [0.55, 1.52, -11.55], look: [-1.42, 0.84, -13.06] },
    meshes: [...pianoMeshes, ...drumMeshes],
    action: { type: "drawer", view: "hymns", location: "粉嶺堂原創詩歌" }
  });

  // Compact, unobtrusive light grey-white sanctuary chairs set further back so the sanctuary feels airy & open!
  const addSanctuaryChair = (cx, cz) => {
    const cg = new THREE.Group();
    cg.position.set(cx, 0, cz);
    for (const lx of [-0.155, 0.155]) {
      for (const lz of [-0.155, 0.155]) {
        box(0.022, 0.36, 0.022, mats.metalSilver, lx, 0.18, lz, cg);
      }
    }
    box(0.36, 0.052, 0.36, mats.chairSage, 0, 0.37, 0, cg);
    box(0.045, 0.32, 0.35, mats.chairSage, 0.155, 0.55, 0, cg);
    root.add(cg);
  };

  // Two neat rows set further back (x = +0.28 and x = +1.05), subtle lower-edge framing with wide center aisle!
  for (const [rx, leftZs, rightZs] of [
    [0.28, [-9.02, -9.48, -9.94], [-12.26, -12.72, -13.18]],
    [1.05, [-8.92, -9.38, -9.84, -10.30], [-11.90, -12.36, -12.82, -13.28]]
  ]) {
    for (const cz of leftZs) addSanctuaryChair(rx, cz);
    for (const cz of rightZs) addSanctuaryChair(rx, cz);
  }
  // Rear sanctuary rows behind camera
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 3; col++) {
      addSanctuaryChair(3.4 + row * 1.45, -12.1 - col * 0.56);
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

  // Left Wall (-Z = -13.7): Detailed Pantry extending cleanly to fridge, with inset 3D Sink & Chrome Faucet close to fridge so it's 100% visible!
  box(3.54, 0.88, 0.65, mats.darkWalnut, 15.1, 0.44, -13.75, root);
  box(3.58, 0.045, 0.68, mats.metalSilver, 15.1, 0.895, -13.74, root);
  // Inset stainless steel sink basin (neatly inside countertop bounds, placed right beside fridge at x = 16.32!)
  const sinkRim = box(0.56, 0.018, 0.40, mats.sinkSteel, 16.32, 0.922, -13.76, root);
  const sinkBasin = box(0.46, 0.022, 0.30, mats.metalDark, 16.32, 0.924, -13.76, root);
  const tapBase = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.026, 0.25, 12), mats.sinkSteel);
  tapBase.position.set(16.32, 1.04, -13.98);
  root.add(tapBase);
  const tapCurve = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.014, 8, 16, Math.PI), mats.sinkSteel);
  tapCurve.position.set(16.32, 1.16, -13.90);
  tapCurve.rotation.y = Math.PI / 2;
  root.add(tapCurve);

  // "會友預約場地" resting neatly right on the lower-left Bible on the long tabletop (opens booking web app directly, no password needed!)
  registerHotspot({
    id: "activity-room-booking",
    station: 3,
    title: "會友預約場地",
    subtitle: "網上場地借用申請",
    anchor: [16.15, 0.82, -11.72],
    mobileAnchor: [16.15, 0.82, -11.72],
    camFocus: { pos: [13.2, 1.65, -11.8], look: [15.6, 1.0, -11.35] },
    meshes: [sinkRim, sinkBasin, tapBase, tapCurve],
    action: {
      type: "external-url",
      url: "https://script.google.com/macros/s/AKfycbzJ-hsMpRe0PLxQWaHqgputywIM3WKtwXcHlcjykT8_Vz8GU7y8azQvwU8ZZ9lRGIzy/exec"
    }
  });

  // Upper walnut pantry cabinets (ends cleanly at x = 16.15 so "CRYSTALLIZATION 凝點" is 100% unobstructed!)
  box(2.8, 0.72, 0.42, mats.darkWalnut, 14.7, 2.15, -13.86, root);
  box(0.54, 0.34, 0.4, new THREE.MeshStandardMaterial({ color: 0x5CC2D6, roughness: 0.4 }), 13.78, 1.09, -13.74, root);
  box(0.32, 0.42, 0.32, mats.whiteWall, 14.52, 1.13, -13.74, root);
  // Interactive Openable Silver Fridge Easter Egg for Kids (click fridge door to swing open & reveal glowing snacks!)
  const fridgeObj = buildInteractiveFridge(17.28, -13.74, mats, root);
  registerHotspot({
    id: "easter-egg-fridge",
    station: 3,
    title: "",
    subtitle: "",
    hiddenPin: true,
    anchor: [17.28, 1.3, -13.3],
    meshes: fridgeObj.clickable,
    action: { type: "toggle-fridge" }
  });

  // Authentic "CRYSTALLIZATION / 凝點" Plaque (1.5x larger with chunky bold Chinese characters!)
  box(1.26, 0.30, 0.035, mats.lightOak, 17.78, 2.08, -14.045, root);
  const crystallPlaque = new THREE.Mesh(new THREE.PlaneGeometry(1.32, 0.54), mats.signCrystallization);
  crystallPlaque.position.set(17.78, 2.20, -14.02);
  root.add(crystallPlaque);

  // Center: Refined, Neat 2-Section Long Light-Oak Fellowship Table + 8 Symmetrically Aligned Detailed Chairs + a 3D Bible at EVERY seat!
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

  // 8 Neatly Aligned Detailed Chairs + 8 Individual 3D Holy Bibles (1 at each seat!)
  const chairMeshes = [];
  const bibleColors = [0x26344D, 0x6B2630, 0x2F3338, 0x3A4F3E];
  const seatXs = [14.25, 15.2, 16.15, 17.1];
  seatXs.forEach((cx, idx) => {
    const c1 = addDetailedChair(cx, -10.52, Math.PI, mats.chairLeather, mats.lightOak, root);
    const c2 = addDetailedChair(cx, -12.18, 0, mats.chairLeather, mats.lightOak, root);
    chairMeshes.push(...c1.children, ...c2.children);
    // Bible placed cleanly in front of each seat on the tabletop (y = 0.778)
    buildTableBible(cx, 0.778, -10.98, Math.PI + (idx % 2 ? 0.05 : -0.05), bibleColors[idx % bibleColors.length], root);
    buildTableBible(cx, 0.778, -11.72, (idx % 2 ? -0.04 : 0.06), bibleColors[(idx + 2) % bibleColors.length], root);
  });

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
  // 100% Pure 3D Library Hardcover Books neatly arranged inside the 5 walnut bays (zero photo mismatch!)
  const book3DMeshes = buildPure3DBookRows(15.7, 0.90, -8.78, 5, 5.76, mats, root);

  // Overhead sliding fellowship storage cabinets (y = 1.82 to 2.86) with metal sliding knobs
  const fellowshipOverhead = box(5.8, 1.04, 0.54, mats.darkWalnut, 15.7, 2.34, -8.78, root);
  for (let i = 0; i < 4; i++) {
    box(0.03, 0.03, 0.04, mats.metalSilver, 13.55 + i * 1.42, 1.94, -9.06, root);
  }

  // Single clean "各團契及小組" hotspot — resting right on far-right Bible on the long tabletop (well-spaced from Booking dot!)
  registerHotspot({
    id: "library-fellowship-table",
    station: 3,
    title: "各團契及小組",
    subtitle: "",
    anchor: [17.05, 0.82, -10.98],
    mobileAnchor: [17.05, 0.82, -10.98],
    camFocus: { pos: [13.2, 1.65, -11.8], look: [15.8, 1.25, -10.2] },
    meshes: [],
    action: { type: "drawer", view: "fellowships", location: "各團契及小組" }
  });

  // Far End Wall (x = 19.35): Clean Floating Long Dark-Walnut Bar Tabletop ONLY beneath Giant TV (zero legs or clutter!)
  box(0.58, 0.06, 3.1, mats.darkWalnut, 19.06, 0.86, -10.35, root);

  const giantTvFrame = box(0.08, 1.08, 1.92, mats.metalDark, 19.32, 1.48, -10.35, root);
  const giantTvScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.82, 0.98), mats.tvScreen2027);
  giantTvScreen.rotation.y = -Math.PI / 2;
  giantTvScreen.position.set(19.27, 1.48, -10.35);
  root.add(giantTvScreen);

  // Dedicated "主內連結 / 各姊妹堂 · 主內機構" hotspot hugging top edge of Activity Room giant TV!
  registerHotspot({
    id: "activity-links-above-tv",
    station: 3,
    title: "主內連結",
    subtitle: "各姊妹堂 · 主內機構",
    anchor: [19.24, 2.10, -10.35],
    mobileAnchor: [19.24, 2.10, -10.35],
    camFocus: { pos: [15.4, 1.75, -10.65], look: [19.25, 1.95, -10.35] },
    meshes: [giantTvFrame, giantTvScreen],
    action: { type: "drawer", view: "links", location: "主內連結" }
  });

  // "學習資源 / 課程系列 · 圖書館借閱" — dot placed cleanly above the books on the dark walnut cabinet for high visibility!
  registerHotspot({
    id: "library-courses-books",
    station: 3,
    title: "學習資源",
    subtitle: "課程系列 · 圖書館借閱",
    anchor: [16.5, 1.98, -9.15],
    mobileAnchor: [16.5, 1.98, -9.15],
    camFocus: { pos: [14.3, 1.62, -11.3], look: [17.4, 1.45, -9.2] },
    meshes: [libLower, libMiddleBack, ...book3DMeshes],
    action: { type: "drawer", view: "courses", location: "學習資源" }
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
    anchor: [19.26, 2.33, -12.45],
    mobileAnchor: [19.26, 2.33, -12.45],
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
    fridge: fridgeObj,
    centerBoard: {
      canvas: mats.centerBoardCanvas,
      ctx: mats.centerBoardCtx,
      tex: mats.centerBoardScreenTex
    },
    receptionTv: {
      canvas: mats.receptionTvCanvas,
      ctx: mats.receptionTvCtx,
      tex: mats.receptionTvTex
    },
    wavingArmPivot: socialWorker.wavingArmPivot,
    clickableMeshes,
    hotspots
  };
}
