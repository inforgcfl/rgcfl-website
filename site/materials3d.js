import * as THREE from "./vendor/three.module.min.js";

function makeCanvasTex(w, h, drawFn, repeatX = 1, repeatY = 1) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  drawFn(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  return tex;
}

export function createMaterials() {
  const loader = new THREE.TextureLoader();
  const loadImg = (path, repeatX = 1, repeatY = 1) => {
    const t = loader.load(path);
    t.colorSpace = THREE.SRGBColorSpace;
    if (repeatX !== 1 || repeatY !== 1) {
      t.wrapS = THREE.RepeatWrapping;
      t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(repeatX, repeatY);
    }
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

  // 2. Mall corridor two-tone tiles (extended cleanly for wide mobile pan with zero floor edge void!)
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
  }, 16, 12);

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

  // 4. Natural light oak wood grain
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

  // 7. Clean Digital Plaque: "街坊心晴閣" (matches TV width, bold calligraphic brush font, organic cloud shape!)
  const cafeCanvas = document.createElement("canvas");
  cafeCanvas.width = 760;
  cafeCanvas.height = 330;
  const cCtx = cafeCanvas.getContext("2d");
  const signCafeDigitalTex = new THREE.CanvasTexture(cafeCanvas);
  signCafeDigitalTex.colorSpace = THREE.SRGBColorSpace;

  function drawCafePlaque() {
    const w = cafeCanvas.width;
    const h = cafeCanvas.height;
    cCtx.clearRect(0, 0, w, h);
    cCtx.save();
    cCtx.beginPath();
    cCtx.moveTo(130, 50);
    cCtx.bezierCurveTo(250, 20, 365, 66, 495, 36);
    cCtx.bezierCurveTo(648, 4, 740, 78, 722, 186);
    cCtx.bezierCurveTo(708, 282, 588, 304, 466, 280);
    cCtx.bezierCurveTo(352, 258, 264, 316, 138, 292);
    cCtx.bezierCurveTo(24, 270, 14, 168, 46, 102);
    cCtx.bezierCurveTo(64, 66, 90, 58, 130, 50);
    cCtx.closePath();

    const bgGrad = cCtx.createLinearGradient(0, 24, 0, 304);
    bgGrad.addColorStop(0, "#F7EEDC");
    bgGrad.addColorStop(0.66, "#EFE0C2");
    bgGrad.addColorStop(1, "#D8DFB4");
    cCtx.fillStyle = bgGrad;
    cCtx.fill();
    cCtx.lineWidth = 7;
    cCtx.strokeStyle = "#C3AA80";
    cCtx.stroke();

    cCtx.clip();
    cCtx.fillStyle = "#B7C88B";
    cCtx.beginPath();
    cCtx.moveTo(0, 248);
    cCtx.quadraticCurveTo(215, 198, 422, 236);
    cCtx.quadraticCurveTo(595, 266, 760, 204);
    cCtx.lineTo(760, 330);
    cCtx.lineTo(0, 330);
    cCtx.closePath();
    cCtx.fill();

    cCtx.fillStyle = "#88A569";
    cCtx.beginPath();
    cCtx.moveTo(0, 282);
    cCtx.quadraticCurveTo(272, 232, 518, 266);
    cCtx.quadraticCurveTo(660, 284, 760, 240);
    cCtx.lineTo(760, 330);
    cCtx.lineTo(0, 330);
    cCtx.closePath();
    cCtx.fill();

    const sun = cCtx.createRadialGradient(576, 98, 8, 576, 98, 82);
    sun.addColorStop(0, "rgba(255, 236, 175, 0.88)");
    sun.addColorStop(1, "rgba(255, 236, 175, 0)");
    cCtx.fillStyle = sun;
    cCtx.fillRect(470, 14, 220, 180);

    // Bold, expressive brush calligraphy "街 坊 心 晴 閣"
    const kaiFont = "'LXGW WenKai TC', 'Kaiti TC', 'STKaiti', 'DFKai-SB', 'Noto Serif TC', serif";
    cCtx.font = `700 88px ${kaiFont}`;
    cCtx.textAlign = "center";
    cCtx.textBaseline = "middle";
    cCtx.lineJoin = "round";
    cCtx.lineWidth = 4;
    cCtx.strokeStyle = "#22301F";
    cCtx.fillStyle = "#22301F";
    cCtx.strokeText("街 坊 心 晴 閣", w / 2, 152);
    cCtx.fillText("街 坊 心 晴 閣", w / 2, 152);
    cCtx.restore();
    signCafeDigitalTex.needsUpdate = true;
  }

  drawCafePlaque();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => drawCafePlaque());
  }

  // 8. Artistic Calligraphic Banner: "聚坊 · 詩 95:6-7" with watercolor olive-vine border, brush Kaiti font & vermilion seal!
  const jufangCanvas = document.createElement("canvas");
  jufangCanvas.width = 1024;
  jufangCanvas.height = 248;
  const jCtx = jufangCanvas.getContext("2d");
  const signJufangDigitalTex = new THREE.CanvasTexture(jufangCanvas);
  signJufangDigitalTex.colorSpace = THREE.SRGBColorSpace;

  function drawJufangBanner() {
    const w = jufangCanvas.width;
    const h = jufangCanvas.height;
    // Warm handmade rice-paper wash
    const g = jCtx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#FAF6EC");
    g.addColorStop(0.5, "#F5EFE1");
    g.addColorStop(1, "#EFE6D4");
    jCtx.fillStyle = g;
    jCtx.fillRect(0, 0, w, h);

    // Subtle delicate sage frame
    jCtx.strokeStyle = "#8FA081";
    jCtx.lineWidth = 4;
    jCtx.strokeRect(10, 10, w - 20, h - 20);
    jCtx.strokeStyle = "rgba(182, 166, 138, 0.65)";
    jCtx.lineWidth = 1.5;
    jCtx.strokeRect(18, 18, w - 36, h - 36);

    // Delicate hand-drawn botanical olive vine & tiny leaves curving gracefully across top border (inspired by real banner!)
    jCtx.save();
    jCtx.strokeStyle = "rgba(122, 145, 108, 0.72)";
    jCtx.lineWidth = 2.2;
    jCtx.beginPath();
    jCtx.moveTo(28, 36);
    jCtx.bezierCurveTo(220, 16, 420, 44, 640, 26);
    jCtx.bezierCurveTo(790, 14, 910, 38, w - 28, 28);
    jCtx.stroke();
    jCtx.strokeStyle = "rgba(145, 165, 128, 0.45)";
    jCtx.lineWidth = 1.4;
    jCtx.beginPath();
    jCtx.moveTo(28, 28);
    jCtx.bezierCurveTo(260, 44, 520, 16, 780, 36);
    jCtx.bezierCurveTo(880, 42, 950, 22, w - 28, 34);
    jCtx.stroke();
    // Little sage leaves along the vine
    const leafPts = [[70, 31, -0.4], [148, 24, 0.5], [270, 29, -0.3], [360, 34, 0.4], [520, 28, -0.4], [690, 24, 0.5], [840, 31, -0.3], [940, 28, 0.4]];
    jCtx.fillStyle = "rgba(130, 154, 114, 0.75)";
    for (const [lx, ly, rot] of leafPts) {
      jCtx.save();
      jCtx.translate(lx, ly);
      jCtx.rotate(rot);
      jCtx.beginPath();
      jCtx.ellipse(0, 0, 11, 4.5, 0, 0, Math.PI * 2);
      jCtx.fill();
      jCtx.restore();
    }
    jCtx.restore();

    // Expressive brush-calligraphy "聚 坊" in LXGW WenKai TC / Kaiti TC
    const kaiFont = "'LXGW WenKai TC', 'Kaiti TC', 'STKaiti', 'DFKai-SB', 'Noto Serif TC', serif";
    jCtx.save();
    jCtx.textAlign = "center";
    jCtx.textBaseline = "middle";
    jCtx.font = `700 112px ${kaiFont}`;
    // Soft ink shadow for calligraphic richness
    jCtx.fillStyle = "rgba(92, 108, 82, 0.14)";
    jCtx.fillText("聚  坊", 184, h / 2 + 12);
    jCtx.fillStyle = "#4F6146";
    jCtx.fillText("聚  坊", 181, h / 2 + 9);
    jCtx.restore();

    // Subtle traditional vermilion calligraphy seal stamp beside "坊"
    jCtx.save();
    jCtx.fillStyle = "#B54137";
    jCtx.fillRect(322, 152, 24, 34);
    jCtx.fillStyle = "#FAF6EC";
    jCtx.font = "700 13px 'Noto Serif TC', serif";
    jCtx.textAlign = "center";
    jCtx.textBaseline = "middle";
    jCtx.fillText("銘", 334, 162);
    jCtx.fillText("恩", 334, 177);
    jCtx.restore();

    // Psalm 95:6-7 cleanly typeset in graceful Kaiti calligraphy on the right
    jCtx.fillStyle = "#3B342C";
    jCtx.font = `700 26px ${kaiFont}`;
    jCtx.textAlign = "center";
    jCtx.textBaseline = "middle";
    jCtx.fillText("來啊，我們要俯伏敬拜，在造我們的耶和華面前跪拜。", 668, 72);
    jCtx.fillText("因為祂是我們的上帝；", 668, 112);
    jCtx.fillText("我們是祂草場的百姓，是祂手中的羊。", 668, 152);
    jCtx.fillText("惟願你們今天聽祂的話！", 644, 192);
    jCtx.font = `700 20px ${kaiFont}`;
    jCtx.fillStyle = "#6C6458";
    jCtx.fillText("詩 95:6–7", 920, 198);
    signJufangDigitalTex.needsUpdate = true;
  }

  drawJufangBanner();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => drawJufangBanner());
  }

  // 9. Clean Digital Pastors' Door Plate
  const doorPlateTex = makeCanvasTex(320, 110, (ctx, w, h) => {
    ctx.fillStyle = "#564A42";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#DFC9A8";
    ctx.lineWidth = 5;
    ctx.strokeRect(6, 6, w - 12, h - 12);
    ctx.fillStyle = "#FAF5EB";
    ctx.font = "700 32px 'Noto Serif TC', serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("會議室 · 牧者間", w / 2, h / 2 + 2);
  });

  // 10. Authentic Custom Plaque above Fridge: "CRYSTALLIZATION" bold cut-out letters perched ON TOP of wooden "凝點" plank (matching 20261215_142127.jpg!)
  const signCrystallizationTex = makeCanvasTex(520, 210, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h); // Transparent upper sky so cut-out letters stand in silhouette!

    // Lower warm rustic wood plank (y = 86 to 204, NO boxy outer frame around upper letters!)
    const plankY = 86;
    const plankH = 118;
    const g = ctx.createLinearGradient(0, plankY, w, h);
    g.addColorStop(0, "#C99F6E");
    g.addColorStop(0.5, "#BC9160");
    g.addColorStop(1, "#AE8252");
    ctx.fillStyle = g;
    ctx.fillRect(10, plankY, w - 20, plankH);

    // Subtle natural horizontal wood grain on the lower plank
    ctx.strokeStyle = "rgba(82, 54, 28, 0.16)";
    ctx.lineWidth = 2;
    for (let y = plankY + 12; y < h - 10; y += 13) {
      ctx.beginPath();
      ctx.moveTo(10, y);
      ctx.lineTo(w - 10, y + 1.5);
      ctx.stroke();
    }
    // Thin bevel highlight on top edge of plank & subtle shadow along bottom
    ctx.fillStyle = "rgba(255, 235, 200, 0.35)";
    ctx.fillRect(10, plankY, w - 20, 3);
    ctx.fillStyle = "rgba(62, 40, 18, 0.28)";
    ctx.fillRect(10, plankY + plankH - 4, w - 20, 4);

    // Bold condensed dark-wood cut-out letters "CRYSTALLIZATION" perched right on top of the plank edge!
    ctx.save();
    ctx.translate(w / 2, 74);
    ctx.scale(0.84, 1.25); // Tall condensed architectural lettering matching real sign
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "900 54px 'Arial Narrow', 'Noto Sans TC', Impact, sans-serif";
    // Subtle 3D thickness shadow
    ctx.fillStyle = "#5A3F25";
    ctx.fillText("CRYSTALLIZATION", 3, 3);
    ctx.fillStyle = "#1E1610";
    ctx.fillText("CRYSTALLIZATION", 0, 0);
    ctx.restore();

    // "凝點" extra-bold carved engraving in the center of the lower wooden plank
    ctx.fillStyle = "#20150D";
    ctx.strokeStyle = "#20150D";
    ctx.lineWidth = 3.5;
    ctx.lineJoin = "round";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "900 74px 'Noto Serif TC', 'Songti TC', serif";
    ctx.strokeText("凝 點", w / 2, plankY + plankH / 2 + 4);
    ctx.fillText("凝 點", w / 2, plankY + plankH / 2 + 4);
  });

  // 11. Crisp Black & White Piano Keybed Texture (for high-contrast visible keys from afar + 3D raised keys)
  const pianoKeysTex = makeCanvasTex(1024, 180, (ctx, w, h) => {
    ctx.fillStyle = "#FCFBF7";
    ctx.fillRect(0, 0, w, h);
    const whiteCount = 36;
    const kw = w / whiteCount;
    ctx.strokeStyle = "#C8C2B8";
    ctx.lineWidth = 2;
    for (let i = 0; i < whiteCount; i++) {
      ctx.strokeRect(i * kw, 0, kw, h);
    }
    // Draw authentic 2-3 black key groups across octaves
    ctx.fillStyle = "#19191B";
    const sharpOffsets = [0, 1, 3, 4, 5]; // C#, D#, F#, G#, A#
    for (let i = 0; i < whiteCount - 1; i++) {
      if (sharpOffsets.includes(i % 7)) {
        ctx.fillRect((i + 1) * kw - kw * 0.34, 0, kw * 0.68, h * 0.63);
      }
    }
  });

  // 12. Open Sheet Music Hymnal Texture for Digital Piano Music Stand
  const sheetMusicTex = makeCanvasTex(256, 180, (ctx, w, h) => {
    ctx.fillStyle = "#FAF6EE";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#CFC5B4";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(w / 2, 0);
    ctx.lineTo(w / 2, h);
    ctx.stroke();
    ctx.strokeStyle = "#6A6258";
    ctx.lineWidth = 1.2;
    for (const px of [16, w / 2 + 12]) {
      for (let st = 0; st < 4; st++) {
        const sy = 26 + st * 36;
        for (let l = 0; l < 5; l++) {
          ctx.beginPath();
          ctx.moveTo(px, sy + l * 4.2);
          ctx.lineTo(px + 98, sy + l * 4.2);
          ctx.stroke();
        }
      }
    }
  });

  // 13. Razor-Sharp Digital Storefront Glass Worship Banner (exact real layout, zero reflection/skew, white-balanced to 3D corridor!)
  const storefrontBannerCanvas = document.createElement("canvas");
  storefrontBannerCanvas.width = 1800;
  storefrontBannerCanvas.height = 290;
  const sCtx = storefrontBannerCanvas.getContext("2d");
  const storefrontBannerTex = new THREE.CanvasTexture(storefrontBannerCanvas);
  storefrontBannerTex.colorSpace = THREE.SRGBColorSpace;

  function drawStorefrontBanner(logoImg) {
    const w = storefrontBannerCanvas.width;
    const h = storefrontBannerCanvas.height;
    // Deep teal glass frosting band
    sCtx.fillStyle = "#2E6070";
    sCtx.fillRect(0, 0, w, h);

    // Inner pale frost pill container
    const padX = 36;
    const padY = 18;
    const rw = w - padX * 2;
    const rh = h - padY * 2;
    const rad = rh / 2;
    sCtx.beginPath();
    sCtx.moveTo(padX + rad, padY);
    sCtx.lineTo(padX + rw - rad, padY);
    sCtx.arcTo(padX + rw, padY, padX + rw, padY + rad, rad);
    sCtx.arcTo(padX + rw, padY + rh, padX + rw - rad, padY + rh, rad);
    sCtx.lineTo(padX + rad, padY + rh);
    sCtx.arcTo(padX, padY + rh, padX, padY + rad, rad);
    sCtx.arcTo(padX, padY, padX + rad, padY, rad);
    sCtx.closePath();
    const pillGrad = sCtx.createLinearGradient(0, padY, 0, padY + rh);
    pillGrad.addColorStop(0, "#E3EAEB");
    pillGrad.addColorStop(1, "#D2DFDF");
    sCtx.fillStyle = pillGrad;
    sCtx.fill();

    // Left badge: 4 teal circles "崇拜時間" + "歡迎出席"
    const badgeChars = ["崇", "拜", "時", "間"];
    sCtx.textAlign = "center";
    sCtx.textBaseline = "middle";
    badgeChars.forEach((ch, idx) => {
      const cx = 188 + idx * 54;
      const cy = 78;
      sCtx.fillStyle = "#2E6070";
      sCtx.beginPath();
      sCtx.arc(cx, cy, 26, 0, Math.PI * 2);
      sCtx.fill();
      sCtx.fillStyle = "#FFFFFF";
      sCtx.font = "700 32px 'Noto Sans TC', sans-serif";
      sCtx.fillText(ch, cx, cy + 2);
    });
    sCtx.fillStyle = "#284B58";
    sCtx.font = "600 28px 'Noto Sans TC', sans-serif";
    sCtx.textAlign = "left";
    sCtx.fillText("歡迎出席", 386, 80);

    // Center church emblem + title
    if (logoImg) {
      sCtx.drawImage(logoImg, 560, 26, 78, 78);
    }
    sCtx.fillStyle = "#1E2B4D";
    sCtx.font = "700 50px 'Noto Sans TC', sans-serif";
    sCtx.textAlign = "left";
    sCtx.fillText("基督教銘恩堂粉嶺堂", 654, 62);
    sCtx.font = "600 23px 'Noto Sans TC', sans-serif";
    sCtx.fillStyle = "#24354F";
    sCtx.fillText("Remembrance of Grace Church Fanling Church", 656, 100);

    // Right WhatsApp contact
    sCtx.textAlign = "right";
    sCtx.fillStyle = "#203442";
    sCtx.font = "600 26px 'Noto Sans TC', sans-serif";
    sCtx.fillText("WhatsApp：9659 6227", 1625, 100);

    // Row 1: Friday & Saturday
    sCtx.textAlign = "center";
    sCtx.fillStyle = "#18222B";
    sCtx.font = "700 34px 'Noto Sans TC', sans-serif";
    sCtx.fillText("週五  10:00 - 11:00", 620, 146);
    sCtx.fillText("週六  19:30 - 20:45", 1210, 146);

    // Clean horizontal divider
    sCtx.strokeStyle = "#3E6E7D";
    sCtx.lineWidth = 3;
    sCtx.beginPath();
    sCtx.moveTo(395, 174);
    sCtx.lineTo(1435, 174);
    sCtx.stroke();

    // Row 2: Sunday Morning & Noon
    sCtx.font = "700 32px 'Noto Sans TC', sans-serif";
    sCtx.fillText("主日   早堂 9:00 - 10:15（第四週設感恩見證）    午堂 10:30 - 11:45（設兒童主日學）", 900, 210);
    // Row 3: Youth Worship
    sCtx.font = "700 30px 'Noto Sans TC', sans-serif";
    sCtx.fillText("青崇：12:30 - 13:30", 900, 250);
    storefrontBannerTex.needsUpdate = true;
  }

  drawStorefrontBanner(null);
  const logoImage = new Image();
  logoImage.onload = () => drawStorefrontBanner(logoImage);
  logoImage.src = "./assets/logo.png";

  // 13. Translucent Green "Tree of Life" Storefront Glass Decal (far-right window, matching 20261215_122938.jpg!)
  const treeOfLifeTex = makeCanvasTex(640, 760, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);

    // Subtle frosted translucent sage backdrop along outer edges
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "rgba(182, 206, 186, 0.24)");
    grad.addColorStop(0.55, "rgba(128, 168, 134, 0.36)");
    grad.addColorStop(1, "rgba(74, 118, 92, 0.42)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Graceful spreading dark olive-brown tree trunk & roots
    ctx.save();
    ctx.fillStyle = "rgba(62, 52, 42, 0.78)";
    ctx.beginPath();
    ctx.moveTo(w * 0.46, h);
    ctx.quadraticCurveTo(w * 0.48, h * 0.68, w * 0.44, h * 0.46);
    ctx.lineTo(w * 0.57, h * 0.46);
    ctx.quadraticCurveTo(w * 0.55, h * 0.68, w * 0.60, h);
    ctx.closePath();
    ctx.fill();

    // Spreading organic branches
    ctx.strokeStyle = "rgba(58, 48, 38, 0.82)";
    ctx.lineCap = "round";
    const branches = [
      [0.50, 0.50, 0.24, 0.32, 16],
      [0.52, 0.48, 0.78, 0.30, 16],
      [0.50, 0.47, 0.46, 0.18, 15],
      [0.53, 0.47, 0.66, 0.16, 13],
      [0.36, 0.40, 0.14, 0.24, 10],
      [0.66, 0.38, 0.88, 0.22, 10],
      [0.48, 0.32, 0.30, 0.12, 10],
      [0.56, 0.30, 0.74, 0.10, 9]
    ];
    for (const [x1, y1, x2, y2, lw] of branches) {
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(w * x1, h * y1);
      ctx.quadraticCurveTo(w * ((x1 + x2) * 0.5), h * (Math.min(y1, y2) + 0.08), w * x2, h * y2);
      ctx.stroke();
    }

    // Translucent stained-glass style green/sage/emerald leaf canopy clusters
    const leafCols = [
      "rgba(104, 156, 102, 0.66)",
      "rgba(136, 182, 118, 0.62)",
      "rgba(78, 132, 94, 0.68)",
      "rgba(168, 202, 146, 0.58)",
      "rgba(118, 168, 122, 0.64)"
    ];
    const leaves = [
      [0.16, 0.30, 56, 26, -0.5], [0.28, 0.24, 62, 28, -0.3], [0.40, 0.18, 64, 30, -0.15],
      [0.54, 0.14, 66, 30, 0.1], [0.68, 0.17, 62, 28, 0.35], [0.82, 0.22, 58, 26, 0.55],
      [0.22, 0.38, 52, 24, -0.6], [0.36, 0.34, 58, 26, -0.25], [0.50, 0.28, 60, 28, 0.0],
      [0.64, 0.30, 58, 26, 0.25], [0.78, 0.34, 54, 24, 0.45], [0.86, 0.42, 46, 22, 0.7],
      [0.14, 0.44, 48, 22, -0.75], [0.44, 0.38, 50, 24, -0.1], [0.58, 0.38, 52, 24, 0.15],
      [0.32, 0.12, 52, 24, -0.35], [0.62, 0.09, 52, 24, 0.25], [0.76, 0.11, 48, 22, 0.45]
    ];
    leaves.forEach(([lx, ly, rx, ry, rot], idx) => {
      ctx.save();
      ctx.translate(w * lx, h * ly);
      ctx.rotate(rot);
      ctx.fillStyle = leafCols[idx % leafCols.length];
      ctx.strokeStyle = "rgba(44, 56, 42, 0.55)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });

    // Handwritten John 10:10 verse on lower-left frosted panel (matching real window!)
    ctx.fillStyle = "rgba(32, 46, 38, 0.85)";
    ctx.font = "italic 600 32px Georgia, serif";
    ctx.textAlign = "left";
    ctx.fillText("I came so that", 26, h * 0.69);
    ctx.fillText("they would", 26, h * 0.745);
    ctx.fillText("have life,", 26, h * 0.80);
    ctx.fillText("and have it", 26, h * 0.855);
    ctx.fillText("abundantly.", 26, h * 0.91);
    ctx.restore();
  });

  // 14. Cute Playful Yellow Sticky Note on Fridge Door: "彩蛋"
  const fridgeNoteTex = makeCanvasTex(256, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#FFF08A");
    g.addColorStop(1, "#FCD94B");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    // Subtle adhesive top strip & soft border
    ctx.fillStyle = "rgba(235, 185, 40, 0.35)";
    ctx.fillRect(0, 0, w, 24);
    ctx.strokeStyle = "#E0B328";
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, w - 6, h - 6);
    // Cute colorful confetti sparkles around corners
    const dots = [[36, 48, "#E85D75"], [220, 52, "#43A88C"], [42, 214, "#4D88E8"], [214, 212, "#E88B38"]];
    for (const [dx, dy, col] of dots) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(dx, dy, 9, 0, Math.PI * 2);
      ctx.fill();
    }
    // Bold cute "彩蛋" text
    ctx.fillStyle = "#2E210D";
    ctx.strokeStyle = "#2E210D";
    ctx.lineWidth = 3;
    ctx.lineJoin = "round";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "900 84px 'LXGW WenKai TC', 'Noto Sans TC', sans-serif";
    ctx.strokeText("彩蛋", w / 2, h / 2 + 12);
    ctx.fillText("彩蛋", w / 2, h / 2 + 12);
  });

  // 15. Center Activities Bulletin Board Header & Dynamic Looping Poster Canvas (Social Worker's Right White Wall!)
  const centerBoardHeaderTex = makeCanvasTex(640, 100, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, "#2F665C");
    g.addColorStop(1, "#3F7D71");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#FFF8EC";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "700 40px 'Noto Sans TC', sans-serif";
    ctx.fillText("銘恩園服務中心 · 中心活動", w / 2, h / 2 + 2);
  });

  const centerBoardCanvas = document.createElement("canvas");
  centerBoardCanvas.width = 828;
  centerBoardCanvas.height = 648;
  const centerBoardCtx = centerBoardCanvas.getContext("2d");
  const centerBoardScreenTex = new THREE.CanvasTexture(centerBoardCanvas);
  centerBoardScreenTex.colorSpace = THREE.SRGBColorSpace;

  // 16. Reception Right-Hand Big TV Dynamic Slideshow Canvas (16:9 HD, Slide 0 ALWAYS 2027 Annual Theme!)
  const receptionTvCanvas = document.createElement("canvas");
  receptionTvCanvas.width = 960;
  receptionTvCanvas.height = 540;
  const receptionTvCtx = receptionTvCanvas.getContext("2d");
  const receptionTvTex = new THREE.CanvasTexture(receptionTvCanvas);
  receptionTvTex.colorSpace = THREE.SRGBColorSpace;

  const proj2027Tex = loadImg("./assets/theme-2027.jpg");
  const scrollMingEnTex = loadImg("./assets/textures/scroll-mingen.jpg");
  const scrollJingXieTex = loadImg("./assets/textures/scroll-jingxie.jpg");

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
    doorFrameAccent: new THREE.MeshStandardMaterial({ color: 0x7A5736, roughness: 0.52 }),
    curtain: new THREE.MeshStandardMaterial({ map: curtainTex, roughness: 0.85 }),
    clearGlass: new THREE.MeshPhysicalMaterial({
      color: 0xEEF6F5,
      transparent: true,
      opacity: 0.22,
      roughness: 0.08,
      metalness: 0.08,
      depthWrite: false
    }),
    frostedSageGlass: new THREE.MeshPhysicalMaterial({
      color: 0x99B4A6,
      transparent: true,
      opacity: 0.74,
      roughness: 0.42
    }),
    metalSilver: new THREE.MeshStandardMaterial({ color: 0xD2D6DC, roughness: 0.32, metalness: 0.45 }),
    fridgeGreySilver: new THREE.MeshStandardMaterial({ color: 0xDDE2E7, roughness: 0.42, metalness: 0.16 }),
    sinkSteel: new THREE.MeshStandardMaterial({ color: 0xC6CCD3, roughness: 0.28, metalness: 0.52 }),
    metalDark: new THREE.MeshStandardMaterial({ color: 0x1F2022, roughness: 0.38, metalness: 0.42 }),
    pianoWhiteGloss: new THREE.MeshStandardMaterial({ color: 0xFBF9F5, roughness: 0.24, metalness: 0.05 }),
    pianoKeysTop: new THREE.MeshStandardMaterial({ map: pianoKeysTex, roughness: 0.28 }),
    sheetMusic: new THREE.MeshStandardMaterial({ map: sheetMusicTex, roughness: 0.75 }),
    cymbalBronze: new THREE.MeshStandardMaterial({ color: 0xB6924E, roughness: 0.32, metalness: 0.76 }),
    drumMeshHead: new THREE.MeshStandardMaterial({ color: 0xEAE4D7, roughness: 0.72 }),
    velvetPurple: new THREE.MeshStandardMaterial({ color: 0x3D1538, roughness: 0.9 }),
    chairSage: new THREE.MeshStandardMaterial({ color: 0xD8D7D2, roughness: 0.62 }),
    chairLeather: new THREE.MeshStandardMaterial({ color: 0x8C5E42, roughness: 0.65 }),
    sofaCream: new THREE.MeshStandardMaterial({ color: 0xF1ECE2, roughness: 0.75 }),
    poinsettiaRed: new THREE.MeshStandardMaterial({ color: 0xB81D24, roughness: 0.7 }),
    leafGreen: new THREE.MeshStandardMaterial({ color: 0x22542F, roughness: 0.7 }),
    goldFoil: new THREE.MeshStandardMaterial({ color: 0xD1A347, roughness: 0.35, metalness: 0.65 }),
    // Friendly social worker & church staff figurine materials
    figureSkin: new THREE.MeshStandardMaterial({ color: 0xF5D9BC, roughness: 0.55 }),
    figureCardigan: new THREE.MeshStandardMaterial({ color: 0x5E8E85, roughness: 0.68 }),
    figureStaffNavy: new THREE.MeshStandardMaterial({ color: 0x3D5685, roughness: 0.66 }),
    figureHair: new THREE.MeshStandardMaterial({ color: 0x3A2E28, roughness: 0.7 }),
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
    // Authentic real backlit center photo with vertical glass seam seamlessly retouched out!
    signMingEn: new THREE.MeshStandardMaterial({
      map: loadImg("./assets/textures/sign-mingen.jpg?v=20261215r10"),
      emissive: 0xFFDFA6,
      emissiveMap: loadImg("./assets/textures/sign-mingen.jpg?v=20261215r10"),
      emissiveIntensity: 0.55,
      roughness: 0.4
    }),
    signStorefrontBanner: new THREE.MeshStandardMaterial({
      map: storefrontBannerTex,
      roughness: 0.35
    }),
    treeOfLifeGlass: new THREE.MeshStandardMaterial({
      map: treeOfLifeTex,
      transparent: true,
      opacity: 0.88,
      roughness: 0.22,
      depthWrite: false
    }),
    fridgeEasterNote: new THREE.MeshStandardMaterial({
      map: fridgeNoteTex,
      roughness: 0.62
    }),
    centerBoardHeader: new THREE.MeshStandardMaterial({
      map: centerBoardHeaderTex,
      roughness: 0.48
    }),
    centerBoardScreen: new THREE.MeshStandardMaterial({
      map: centerBoardScreenTex,
      emissive: 0xFFFFFF,
      emissiveMap: centerBoardScreenTex,
      emissiveIntensity: 0.22,
      roughness: 0.42
    }),
    centerBoardCanvas,
    centerBoardCtx,
    centerBoardScreenTex,
    receptionTvScreen: new THREE.MeshStandardMaterial({
      map: receptionTvTex,
      emissive: 0xFFFFFF,
      emissiveMap: receptionTvTex,
      emissiveIntensity: 0.28,
      roughness: 0.25
    }),
    receptionTvCanvas,
    receptionTvCtx,
    receptionTvTex,
    signJufang: new THREE.MeshStandardMaterial({ map: signJufangDigitalTex, roughness: 0.55 }),
    signCafe: new THREE.MeshStandardMaterial({
      map: signCafeDigitalTex,
      transparent: true,
      alphaTest: 0.15,
      roughness: 0.5
    }),
    doorPlate: new THREE.MeshStandardMaterial({ map: doorPlateTex, roughness: 0.45 }),
    signCrystallization: new THREE.MeshStandardMaterial({
      map: signCrystallizationTex,
      transparent: true,
      alphaTest: 0.15,
      roughness: 0.55
    }),
    // Pure tight book-spine strips (zero clutter)
    booksRowTop: new THREE.MeshStandardMaterial({ map: loadImg("./assets/textures/books-row-clean.jpg", 3, 1), roughness: 0.72 }),
    booksRowBot: new THREE.MeshStandardMaterial({ map: loadImg("./assets/textures/books-row-clean-2.jpg", 3, 1), roughness: 0.72 }),
    wallProjection2027: new THREE.MeshBasicMaterial({ map: proj2027Tex, transparent: true, opacity: 0.93 }),
    tvScreen2027: new THREE.MeshStandardMaterial({
      map: proj2027Tex,
      emissive: 0xFFFFFF,
      emissiveMap: proj2027Tex,
      emissiveIntensity: 0.45,
      roughness: 0.25
    }),
    banner2027: new THREE.MeshStandardMaterial({ map: loadImg("./assets/theme-2027-banner.jpg"), roughness: 0.5 }),
    // Real brushwork calligraphy scrolls white-balanced to 3D wall
    scrollMingEn: new THREE.MeshStandardMaterial({
      map: scrollMingEnTex,
      emissive: 0xFFFFFF,
      emissiveMap: scrollMingEnTex,
      emissiveIntensity: 0.16,
      roughness: 0.78
    }),
    scrollJingXie: new THREE.MeshStandardMaterial({
      map: scrollJingXieTex,
      emissive: 0xFFFFFF,
      emissiveMap: scrollJingXieTex,
      emissiveIntensity: 0.16,
      roughness: 0.78
    })
  };
}
