import * as THREE from "./vendor/three.module.min.js";

function makeCanvasTex(w, h, drawFn, repeatX = 1, repeatY = 1) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  drawFn(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  return tex;
}

export function createMaterials() {
  const loader = new THREE.TextureLoader();
  const loadImg = (path) => {
    const t = loader.load(path);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };

  // 1. Interior warm beige porcelain 60x60cm tiles
  const interiorTileTex = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#EAE2D5";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#E4DBC9";
    ctx.fillRect(10, 10, w - 20, h - 20);
    ctx.strokeStyle = "#CFC4B2";
    ctx.lineWidth = 4;
    ctx.strokeRect(0, 0, w, h);
  }, 26, 26);

  // 2. Mall corridor two-tone tiles
  const mallTileTex = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#DFD4C3";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#CBBCA8";
    ctx.fillRect(0, 0, w / 2, h / 2);
    ctx.fillRect(w / 2, h / 2, w / 2, h / 2);
    ctx.strokeStyle = "#B9AA95";
    ctx.lineWidth = 4;
    ctx.strokeRect(0, 0, w, h);
    ctx.strokeRect(0, 0, w / 2, h / 2);
  }, 8, 5);

  // 3. Fluted vertical oak wood slats (Reception & Café wall)
  const flutedOakTex = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#D2B68E";
    ctx.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 16) {
      ctx.fillStyle = "#DEC39C";
      ctx.fillRect(x, 0, 11, h);
      ctx.fillStyle = "#9A7A50";
      ctx.fillRect(x + 11, 0, 5, h);
    }
  }, 6, 2);

  // 4. Natural light oak wood grain (Pulpit, tables, cabinets)
  const lightOakTex = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#D8BE98";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#C7AA80";
    ctx.lineWidth = 2;
    for (let y = 0; y < h; y += 9) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(w * 0.3, y + 3, w * 0.7, y - 3, w, y);
      ctx.stroke();
    }
  }, 2, 2);

  // 5. Dark walnut-charcoal wood grain (Library 3-tier bookshelves & pantry)
  const darkWalnutTex = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#564A42";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#463B34";
    ctx.lineWidth = 2;
    for (let y = 0; y < h; y += 8) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y + ((y % 16) - 8) * 0.2);
      ctx.stroke();
    }
  }, 2, 2);

  // 6. Pleated beige curtain fabric
  const curtainTex = makeCanvasTex(256, 256, (ctx, w, h) => {
    for (let x = 0; x < w; x += 32) {
      const g = ctx.createLinearGradient(x, 0, x + 32, 0);
      g.addColorStop(0, "#BBAE9B");
      g.addColorStop(0.5, "#DFD3C1");
      g.addColorStop(1, "#B2A490");
      ctx.fillStyle = g;
      ctx.fillRect(x, 0, 32, h);
    }
  }, 8, 1);

  // 7. Calligraphy hanging scrolls ("銘恩" & "靜寫")
  const makeScrollTex = (c1, c2) => makeCanvasTex(160, 360, (ctx, w, h) => {
    ctx.fillStyle = "#F5F0E5";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#E3A79B";
    ctx.fillRect(22, 48, w - 44, h - 96);
    ctx.fillStyle = "#241E1A";
    ctx.font = "bold 64px 'Noto Serif TC', serif";
    ctx.textAlign = "center";
    ctx.fillText(c1, w / 2, 150);
    ctx.fillText(c2, w / 2, 245);
  });

  // 8. Projected borderless 2027 theme texture (feathered warm wall projection)
  const proj2027Tex = loadImg("./assets/theme-2027.jpg");

  return {
    whiteWall: new THREE.MeshStandardMaterial({ color: 0xF7F3EC, roughness: 0.88 }),
    warmWall: new THREE.MeshStandardMaterial({ color: 0xECE4D7, roughness: 0.85 }),
    ceilingWhite: new THREE.MeshStandardMaterial({ color: 0xFCF9F3, roughness: 0.9 }),
    interiorFloor: new THREE.MeshStandardMaterial({ map: interiorTileTex, roughness: 0.35, metalness: 0.04 }),
    mallFloor: new THREE.MeshStandardMaterial({ map: mallTileTex, roughness: 0.32, metalness: 0.05 }),
    flutedOak: new THREE.MeshStandardMaterial({ map: flutedOakTex, roughness: 0.65 }),
    lightOak: new THREE.MeshStandardMaterial({ map: lightOakTex, roughness: 0.55 }),
    warmTanPartition: new THREE.MeshStandardMaterial({ color: 0xC6B094, roughness: 0.7 }),
    darkWalnut: new THREE.MeshStandardMaterial({ map: darkWalnutTex, roughness: 0.58 }),
    curtain: new THREE.MeshStandardMaterial({ map: curtainTex, roughness: 0.85 }),
    clearGlass: new THREE.MeshPhysicalMaterial({
      color: 0xEEF6F5,
      transparent: true,
      opacity: 0.24,
      roughness: 0.08,
      metalness: 0.1
    }),
    frostedSageGlass: new THREE.MeshPhysicalMaterial({
      color: 0x9BB5A8,
      transparent: true,
      opacity: 0.76,
      roughness: 0.42
    }),
    metalSilver: new THREE.MeshStandardMaterial({ color: 0xC9CDD1, roughness: 0.28, metalness: 0.78 }),
    metalDark: new THREE.MeshStandardMaterial({ color: 0x242426, roughness: 0.4, metalness: 0.6 }),
    velvetPurple: new THREE.MeshStandardMaterial({ color: 0x3D1538, roughness: 0.9 }),
    chairSage: new THREE.MeshStandardMaterial({ color: 0xBAC4BE, roughness: 0.6 }),
    sofaCream: new THREE.MeshStandardMaterial({ color: 0xF1ECE2, roughness: 0.75 }),
    poinsettiaRed: new THREE.MeshStandardMaterial({ color: 0xB81D24, roughness: 0.7 }),
    leafGreen: new THREE.MeshStandardMaterial({ color: 0x22542F, roughness: 0.7 }),
    goldFoil: new THREE.MeshStandardMaterial({ color: 0xD1A347, roughness: 0.35, metalness: 0.65 }),
    glowWarm: new THREE.MeshStandardMaterial({
      color: 0xFFF4DC,
      emissive: 0xFFE3AC,
      emissiveIntensity: 1.5,
      roughness: 0.3
    }),
    exitGreen: new THREE.MeshStandardMaterial({
      color: 0x2CE08B,
      emissive: 0x17C976,
      emissiveIntensity: 1.8
    }),
    // Real church photographic signage & artwork
    signMingEn: new THREE.MeshStandardMaterial({
      map: loadImg("./assets/textures/sign-mingen.jpg"),
      emissive: 0xFFDFA6,
      emissiveMap: loadImg("./assets/textures/sign-mingen.jpg"),
      emissiveIntensity: 0.55,
      roughness: 0.4
    }),
    signStorefrontBanner: new THREE.MeshStandardMaterial({
      map: loadImg("./assets/textures/sign-storefront-banner.jpg"),
      roughness: 0.35
    }),
    signJufang: new THREE.MeshStandardMaterial({
      map: loadImg("./assets/textures/sign-jufang.jpg"),
      roughness: 0.7
    }),
    signCafe: new THREE.MeshStandardMaterial({
      map: loadImg("./assets/textures/sign-cafe.jpg"),
      roughness: 0.6
    }),
    booksShelf: new THREE.MeshStandardMaterial({
      map: loadImg("./assets/textures/books-shelf.jpg"),
      roughness: 0.75
    }),
    wallProjection2027: new THREE.MeshBasicMaterial({
      map: proj2027Tex,
      transparent: true,
      opacity: 0.93
    }),
    tvScreen2027: new THREE.MeshStandardMaterial({
      map: proj2027Tex,
      emissive: 0xFFFFFF,
      emissiveMap: proj2027Tex,
      emissiveIntensity: 0.45,
      roughness: 0.25
    }),
    banner2027: new THREE.MeshStandardMaterial({
      map: loadImg("./assets/theme-2027-banner.jpg"),
      roughness: 0.5
    }),
    scrollMingEn: new THREE.MeshStandardMaterial({ map: makeScrollTex("銘", "恩"), roughness: 0.8 }),
    scrollJingXie: new THREE.MeshStandardMaterial({ map: makeScrollTex("靜", "寫"), roughness: 0.8 })
  };
}
