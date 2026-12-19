import * as THREE from 'three';

export interface ProceduralTextureSet {
  herringboneAlbedo: THREE.CanvasTexture;
  herringboneBump: THREE.CanvasTexture;
  herringboneRoughness: THREE.CanvasTexture;
  calacattaAlbedo: THREE.CanvasTexture;
  calacattaRoughness: THREE.CanvasTexture;
  travertineAlbedo: THREE.CanvasTexture;
  travertineBump: THREE.CanvasTexture;
  ivoryMarbleAlbedo: THREE.CanvasTexture;
  ivoryMarbleRoughness: THREE.CanvasTexture;
  ellementoOakPanelAlbedo: THREE.CanvasTexture;
  ellementoOakPanelBump: THREE.CanvasTexture;
  taupeFlutedAlbedo: THREE.CanvasTexture;
  taupeFlutedBump: THREE.CanvasTexture;
  walnutFlutedAlbedo: THREE.CanvasTexture;
  walnutFlutedBump: THREE.CanvasTexture;
  walnutSmoothAlbedo: THREE.CanvasTexture;
  plasterAlbedo: THREE.CanvasTexture;
  plasterBump: THREE.CanvasTexture;
  boucleAlbedo: THREE.CanvasTexture;
  boucleBump: THREE.CanvasTexture;
  rugAlbedo: THREE.CanvasTexture;
  rugBump: THREE.CanvasTexture;
  livingArtwork: THREE.CanvasTexture;
  bedroomArtwork: THREE.CanvasTexture;
  foyerArtwork: THREE.CanvasTexture;
}

let cachedTextures: ProceduralTextureSet | null = null;

function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function configureRepeat(
  tex: THREE.CanvasTexture,
  repeatX: number,
  repeatY: number,
  isColor = true
) {
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

/** 1024px European Herringbone Oak with Albedo + Bump + Satin Roughness Variation */
function createHerringboneTextures() {
  const size = 1024;
  const [albedoCanvas, aCtx] = makeCanvas(size, size);
  const [bumpCanvas, bCtx] = makeCanvas(size, size);
  const [roughCanvas, rCtx] = makeCanvas(size, size);
  const rand = seededRandom(42);

  aCtx.fillStyle = '#b48f67';
  aCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#c8c8c8';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#7c7c7c';
  rCtx.fillRect(0, 0, size, size);

  const plankW = 64;
  const plankL = 256;

  const drawPlank = (x: number, y: number, w: number, h: number, horizontal: boolean) => {
    const tone = Math.floor((rand() - 0.5) * 32);
    const r = Math.min(255, Math.max(0, 184 + tone));
    const g = Math.min(255, Math.max(0, 147 + Math.floor(tone * 0.85)));
    const b = Math.min(255, Math.max(0, 106 + Math.floor(tone * 0.65)));

    // Subtle longitudinal gradient per plank for natural sheen variation
    const grad = horizontal
      ? aCtx.createLinearGradient(x, y, x + w, y)
      : aCtx.createLinearGradient(x, y, x, y + h);
    grad.addColorStop(0, `rgb(${Math.max(0, r - 6)},${Math.max(0, g - 5)},${Math.max(0, b - 4)})`);
    grad.addColorStop(0.5, `rgb(${r},${g},${b})`);
    grad.addColorStop(1, `rgb(${Math.max(0, r - 8)},${Math.max(0, g - 6)},${Math.max(0, b - 5)})`);
    aCtx.fillStyle = grad;
    aCtx.fillRect(x, y, w, h);

    // Satin roughness variation per plank (0.34..0.52)
    const rVal = Math.floor(96 + (rand() - 0.5) * 36);
    rCtx.fillStyle = `rgb(${rVal},${rVal},${rVal})`;
    rCtx.fillRect(x + 2, y + 2, w - 4, h - 4);

    // Organic fine wood grain fibers
    const steps = 10;
    for (let i = 0; i < steps; i++) {
      aCtx.strokeStyle =
        i % 3 === 0 ? 'rgba(82, 54, 30, 0.16)' : 'rgba(218, 188, 152, 0.08)';
      aCtx.lineWidth = 1 + rand() * 1.4;
      aCtx.beginPath();
      if (horizontal) {
        const gy = y + (i + 0.5) * (h / steps);
        aCtx.moveTo(x, gy);
        aCtx.bezierCurveTo(
          x + w * 0.33,
          gy + (rand() - 0.5) * 5,
          x + w * 0.66,
          gy + (rand() - 0.5) * 5,
          x + w,
          gy
        );
      } else {
        const gx = x + (i + 0.5) * (w / steps);
        aCtx.moveTo(gx, y);
        aCtx.bezierCurveTo(
          gx + (rand() - 0.5) * 5,
          y + h * 0.33,
          gx + (rand() - 0.5) * 5,
          y + h * 0.66,
          gx,
          y + h
        );
      }
      aCtx.stroke();
    }

    // Crisp micro-bevel plank seam
    aCtx.strokeStyle = 'rgba(58, 40, 24, 0.45)';
    aCtx.lineWidth = 2;
    aCtx.strokeRect(x + 1, y + 1, w - 2, h - 2);

    bCtx.fillStyle = `rgb(${216 + Math.floor(tone * 0.45)},${216 + Math.floor(tone * 0.45)},${216 + Math.floor(tone * 0.45)})`;
    bCtx.fillRect(x + 2, y + 2, w - 4, h - 4);
    bCtx.strokeStyle = '#2d2d2d';
    bCtx.lineWidth = 3;
    bCtx.strokeRect(x, y, w, h);

    // Matte plank groove in roughness map
    rCtx.strokeStyle = '#e5e5e5';
    rCtx.lineWidth = 3;
    rCtx.strokeRect(x, y, w, h);
  };

  for (let row = -4; row < 20; row++) {
    for (let col = -4; col < 20; col++) {
      const ox = col * (plankW * 2) + (row % 2) * plankW;
      const oy = row * plankW;
      if ((row + col) % 2 === 0) {
        drawPlank(ox, oy, plankL, plankW, true);
      } else {
        drawPlank(ox, oy, plankW, plankL, false);
      }
    }
  }

  return {
    herringboneAlbedo: configureRepeat(new THREE.CanvasTexture(albedoCanvas), 5.5, 3.8, true),
    herringboneBump: configureRepeat(new THREE.CanvasTexture(bumpCanvas), 5.5, 3.8, false),
    herringboneRoughness: configureRepeat(new THREE.CanvasTexture(roughCanvas), 5.5, 3.8, false),
  };
}

/** Book-matched Calacatta Gold Marble with polished/veined roughness map */
function createCalacattaTextures() {
  const size = 512;
  const [aCanvas, aCtx] = makeCanvas(size, size);
  const [rCanvas, rCtx] = makeCanvas(size, size);
  const rand = seededRandom(101);

  const grad = aCtx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, '#f8f6f2');
  grad.addColorStop(0.5, '#f0ece5');
  grad.addColorStop(1, '#f7f4ee');
  aCtx.fillStyle = grad;
  aCtx.fillRect(0, 0, size, size);

  rCtx.fillStyle = '#2f2f2f'; // polished honed marble base
  rCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 32; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 35 + rand() * 115;
    const rg = aCtx.createRadialGradient(x, y, 4, x, y, r);
    rg.addColorStop(0, 'rgba(196, 184, 170, 0.16)');
    rg.addColorStop(1, 'rgba(196, 184, 170, 0)');
    aCtx.fillStyle = rg;
    aCtx.beginPath();
    aCtx.arc(x, y, r, 0, Math.PI * 2);
    aCtx.fill();
  }

  for (let v = 0; v < 18; v++) {
    aCtx.beginPath();
    rCtx.beginPath();
    let x = rand() * size * 0.35 - 30;
    let y = rand() * size;
    aCtx.moveTo(x, y);
    rCtx.moveTo(x, y);

    const isGold = v % 3 === 0;
    aCtx.strokeStyle = isGold ? 'rgba(176, 140, 92, 0.38)' : 'rgba(115, 108, 102, 0.42)';
    aCtx.lineWidth = isGold ? 1.4 + rand() * 2.2 : 0.9 + rand() * 3.8;
    rCtx.strokeStyle = '#6c6c6c';
    rCtx.lineWidth = aCtx.lineWidth + 1;

    for (let s = 0; s < 14; s++) {
      x += size / 11 + (rand() - 0.3) * 28;
      y += (rand() - 0.54) * 58;
      aCtx.lineTo(x, y);
      rCtx.lineTo(x, y);
    }
    aCtx.stroke();
    rCtx.stroke();
  }

  return {
    calacattaAlbedo: configureRepeat(new THREE.CanvasTexture(aCanvas), 1.5, 1.5, true),
    calacattaRoughness: configureRepeat(new THREE.CanvasTexture(rCanvas), 1.5, 1.5, false),
  };
}

/** Honed Roman Travertine Slabs */
function createTravertineTextures() {
  const size = 512;
  const [aCanvas, aCtx] = makeCanvas(size, size);
  const [bCanvas, bCtx] = makeCanvas(size, size);
  const rand = seededRandom(209);

  aCtx.fillStyle = '#ddd0bc';
  aCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#d4d4d4';
  bCtx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 2) {
    const shade = (rand() - 0.5) * 22;
    aCtx.fillStyle = `rgba(${196 + shade}, ${179 + shade}, ${154 + shade}, 0.44)`;
    aCtx.fillRect(0, y, size, 2 + rand() * 3.5);
    const bVal = Math.floor(195 + shade * 1.5);
    bCtx.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
    bCtx.fillRect(0, y, size, 2);
  }

  // Natural travertine micro-pores
  for (let i = 0; i < 420; i++) {
    const px = rand() * size;
    const py = rand() * size;
    const pw = 3 + rand() * 14;
    aCtx.fillStyle = 'rgba(130, 114, 94, 0.24)';
    aCtx.fillRect(px, py, pw, 1.5);
    bCtx.fillStyle = '#828282';
    bCtx.fillRect(px, py, pw, 1.5);
  }

  aCtx.strokeStyle = 'rgba(110, 98, 82, 0.28)';
  aCtx.lineWidth = 2;
  aCtx.strokeRect(1, 1, size / 2 - 2, size / 2 - 2);
  aCtx.strokeRect(size / 2 + 1, 1, size / 2 - 2, size / 2 - 2);
  aCtx.strokeRect(1, size / 2 + 1, size / 2 - 2, size / 2 - 2);
  aCtx.strokeRect(size / 2 + 1, size / 2 + 1, size / 2 - 2, size / 2 - 2);

  bCtx.strokeStyle = '#555555';
  bCtx.lineWidth = 2;
  bCtx.strokeRect(1, 1, size / 2 - 2, size / 2 - 2);
  bCtx.strokeRect(size / 2 + 1, 1, size / 2 - 2, size / 2 - 2);

  return {
    travertineAlbedo: configureRepeat(new THREE.CanvasTexture(aCanvas), 3, 3, true),
    travertineBump: configureRepeat(new THREE.CanvasTexture(bCanvas), 3, 3, false),
  };
}

/** Fluted American Walnut Millwork + Smooth Figured Walnut */
function createWalnutTextures() {
  const size = 512;
  const [fCanvas, fCtx] = makeCanvas(size, size);
  const [bCanvas, bCtx] = makeCanvas(size, size);
  const [sCanvas, sCtx] = makeCanvas(size, size);
  const rand = seededRandom(305);

  const slatW = 16;
  for (let x = 0; x < size; x += slatW) {
    const tone = Math.floor((rand() - 0.5) * 22);
    const g = fCtx.createLinearGradient(x, 0, x + slatW, 0);
    g.addColorStop(0, `rgb(${54 + tone},${35 + Math.floor(tone * 0.7)},${22 + Math.floor(tone * 0.5)})`);
    g.addColorStop(0.28, `rgb(${110 + tone},${74 + Math.floor(tone * 0.7)},${48 + Math.floor(tone * 0.5)})`);
    g.addColorStop(0.72, `rgb(${94 + tone},${62 + Math.floor(tone * 0.7)},${40 + Math.floor(tone * 0.5)})`);
    g.addColorStop(1, `rgb(${38 + tone},${24 + Math.floor(tone * 0.7)},${15 + Math.floor(tone * 0.5)})`);
    fCtx.fillStyle = g;
    fCtx.fillRect(x, 0, slatW, size);

    const bg = bCtx.createLinearGradient(x, 0, x + slatW, 0);
    bg.addColorStop(0, '#222222');
    bg.addColorStop(0.3, '#f2f2f2');
    bg.addColorStop(0.7, '#cfcfcf');
    bg.addColorStop(1, '#181818');
    bCtx.fillStyle = bg;
    bCtx.fillRect(x, 0, slatW, size);
  }

  // Smooth figured walnut for dining table, credenza, desk, doors
  sCtx.fillStyle = '#5c3d28';
  sCtx.fillRect(0, 0, size, size);
  for (let i = 0; i < 120; i++) {
    const y = (i / 120) * size;
    sCtx.strokeStyle = i % 2 === 0 ? 'rgba(42, 24, 14, 0.28)' : 'rgba(132, 92, 62, 0.18)';
    sCtx.lineWidth = 2 + rand() * 4;
    sCtx.beginPath();
    sCtx.moveTo(0, y);
    sCtx.bezierCurveTo(
      size * 0.35,
      y + (rand() - 0.5) * 18,
      size * 0.65,
      y + (rand() - 0.5) * 18,
      size,
      y
    );
    sCtx.stroke();
  }

  return {
    walnutFlutedAlbedo: configureRepeat(new THREE.CanvasTexture(fCanvas), 2, 1, true),
    walnutFlutedBump: configureRepeat(new THREE.CanvasTexture(bCanvas), 2, 1, false),
    walnutSmoothAlbedo: configureRepeat(new THREE.CanvasTexture(sCanvas), 1.5, 1.5, true),
  };
}

/** Warm Venetian Limewash Architectural Plaster for realistic walls */
function createPlasterTextures() {
  const size = 512;
  const [aCanvas, aCtx] = makeCanvas(size, size);
  const [bCanvas, bCtx] = makeCanvas(size, size);
  const rand = seededRandom(888);

  aCtx.fillStyle = '#efeae1';
  aCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#c8c8c8';
  bCtx.fillRect(0, 0, size, size);

  // Soft trowel limewash tonal clouds
  for (let i = 0; i < 65; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 45 + rand() * 110;
    const rg = aCtx.createRadialGradient(x, y, 5, x, y, r);
    const warm = i % 2 === 0;
    rg.addColorStop(0, warm ? 'rgba(222, 212, 198, 0.14)' : 'rgba(252, 249, 244, 0.16)');
    rg.addColorStop(1, 'rgba(239, 234, 225, 0)');
    aCtx.fillStyle = rg;
    aCtx.beginPath();
    aCtx.arc(x, y, r, 0, Math.PI * 2);
    aCtx.fill();

    const bg = bCtx.createRadialGradient(x, y, 4, x, y, r * 0.7);
    bg.addColorStop(0, warm ? 'rgba(170,170,170,0.16)' : 'rgba(230,230,230,0.16)');
    bg.addColorStop(1, 'rgba(200,200,200,0)');
    bCtx.fillStyle = bg;
    bCtx.beginPath();
    bCtx.arc(x, y, r * 0.7, 0, Math.PI * 2);
    bCtx.fill();
  }

  return {
    plasterAlbedo: configureRepeat(new THREE.CanvasTexture(aCanvas), 2, 1, true),
    plasterBump: configureRepeat(new THREE.CanvasTexture(bCanvas), 2, 1, false),
  };
}

function createBoucleTextures() {
  const size = 256;
  const [aCanvas, aCtx] = makeCanvas(size, size);
  const [bCanvas, bCtx] = makeCanvas(size, size);
  const rand = seededRandom(512);

  aCtx.fillStyle = '#ece5d8';
  aCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#909090';
  bCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 5200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 1.0 + rand() * 2.2;
    const v = Math.floor((rand() - 0.5) * 28);
    aCtx.fillStyle = `rgb(${236 + v}, ${228 + v}, ${214 + v})`;
    aCtx.beginPath();
    aCtx.arc(x, y, r, 0, Math.PI * 2);
    aCtx.fill();

    const bv = Math.floor(140 + v * 3.2);
    bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bCtx.beginPath();
    bCtx.arc(x, y, r, 0, Math.PI * 2);
    bCtx.fill();
  }

  return {
    boucleAlbedo: configureRepeat(new THREE.CanvasTexture(aCanvas), 4.5, 4.5, true),
    boucleBump: configureRepeat(new THREE.CanvasTexture(bCanvas), 4.5, 4.5, false),
  };
}

function createRugTextures() {
  const size = 256;
  const [aCanvas, aCtx] = makeCanvas(size, size);
  const [bCanvas, bCtx] = makeCanvas(size, size);
  const rand = seededRandom(777);

  aCtx.fillStyle = '#dfd7ca';
  aCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#a0a0a0';
  bCtx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 3) {
    for (let x = 0; x < size; x += 3) {
      const d = Math.floor((rand() - 0.5) * 20);
      aCtx.fillStyle = `rgb(${222 + d}, ${214 + d}, ${201 + d})`;
      aCtx.fillRect(x, y, 2.5, 2.5);
      const bv = 130 + d * 4;
      bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
      bCtx.fillRect(x, y, 2.5, 2.5);
    }
  }

  return {
    rugAlbedo: configureRepeat(new THREE.CanvasTexture(aCanvas), 9, 7, true),
    rugBump: configureRepeat(new THREE.CanvasTexture(bCanvas), 9, 7, false),
  };
}

function createTerracottaArtwork(variant: 'living' | 'foyer' | 'bedroom') {
  const [canvas, ctx] = makeCanvas(512, 640);

  if (variant === 'living') {
    const bg = ctx.createLinearGradient(0, 0, 0, 640);
    bg.addColorStop(0, '#c8421b');
    bg.addColorStop(0.52, '#df5c24');
    bg.addColorStop(1, '#942812');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 640);

    const g1 = ctx.createRadialGradient(256, 185, 30, 256, 185, 220);
    g1.addColorStop(0, 'rgba(246, 134, 48, 0.92)');
    g1.addColorStop(1, 'rgba(205, 64, 24, 0.0)');
    ctx.fillStyle = g1;
    ctx.fillRect(36, 40, 440, 290);

    const g2 = ctx.createLinearGradient(0, 350, 0, 595);
    g2.addColorStop(0, 'rgba(132, 24, 14, 0.82)');
    g2.addColorStop(1, 'rgba(68, 12, 10, 0.94)');
    ctx.fillStyle = g2;
    ctx.fillRect(42, 355, 428, 240);
  } else if (variant === 'foyer') {
    const bg = ctx.createLinearGradient(0, 0, 512, 640);
    bg.addColorStop(0, '#d76322');
    bg.addColorStop(0.55, '#b63918');
    bg.addColorStop(1, '#58160c');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 640);

    ctx.fillStyle = 'rgba(245, 165, 76, 0.42)';
    ctx.fillRect(45, 70, 422, 260);
    ctx.fillStyle = 'rgba(54, 14, 10, 0.5)';
    ctx.fillRect(45, 380, 422, 190);
  } else {
    ctx.fillStyle = '#efeae0';
    ctx.fillRect(0, 0, 512, 640);

    ctx.fillStyle = '#25211e';
    ctx.beginPath();
    ctx.arc(210, 275, 128, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#b9552c';
    ctx.fillRect(245, 295, 195, 235);

    ctx.strokeStyle = '#efeae0';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(95, 420);
    ctx.quadraticCurveTo(255, 240, 430, 175);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/** Signature ELLEMENTO Large-Format Creamy Italian Travertine / Marble Salon Floor (Ellemento-14/15/16) */
function createIvoryMarbleFloorTextures() {
  const size = 1024;
  const [aCanvas, aCtx] = makeCanvas(size, size);
  const [rCanvas, rCtx] = makeCanvas(size, size);
  const rand = seededRandom(404);

  aCtx.fillStyle = '#e7e0d3';
  aCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#3a3a3a'; // silky honed-polished stone reflection
  rCtx.fillRect(0, 0, size, size);

  // Soft cloudy ivory mineral bands
  for (let i = 0; i < 60; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 60 + rand() * 180;
    const rg = aCtx.createRadialGradient(x, y, 8, x, y, r);
    rg.addColorStop(0, i % 2 === 0 ? 'rgba(246, 242, 234, 0.22)' : 'rgba(205, 194, 178, 0.18)');
    rg.addColorStop(1, 'rgba(231, 224, 211, 0)');
    aCtx.fillStyle = rg;
    aCtx.beginPath();
    aCtx.arc(x, y, r, 0, Math.PI * 2);
    aCtx.fill();
  }

  // Subtle linear travertine veins
  for (let v = 0; v < 24; v++) {
    aCtx.beginPath();
    let x = 0;
    let y = rand() * size;
    aCtx.moveTo(x, y);
    aCtx.strokeStyle = 'rgba(182, 170, 152, 0.24)';
    aCtx.lineWidth = 1.5 + rand() * 3.5;
    for (let s = 0; s < 10; s++) {
      x += size / 10;
      y += (rand() - 0.5) * 32;
      aCtx.lineTo(x, y);
    }
    aCtx.stroke();
  }

  // Large-format 2x2 architectural slab grout lines
  aCtx.strokeStyle = 'rgba(165, 154, 138, 0.34)';
  aCtx.lineWidth = 2;
  aCtx.strokeRect(1, 1, size / 2 - 2, size / 2 - 2);
  aCtx.strokeRect(size / 2 + 1, 1, size / 2 - 2, size / 2 - 2);
  aCtx.strokeRect(1, size / 2 + 1, size / 2 - 2, size / 2 - 2);
  aCtx.strokeRect(size / 2 + 1, size / 2 + 1, size / 2 - 2, size / 2 - 2);

  rCtx.strokeStyle = '#999999';
  rCtx.lineWidth = 3;
  rCtx.strokeRect(1, 1, size / 2 - 2, size / 2 - 2);
  rCtx.strokeRect(size / 2 + 1, 1, size / 2 - 2, size / 2 - 2);

  return {
    ivoryMarbleAlbedo: configureRepeat(new THREE.CanvasTexture(aCanvas), 5.5, 4.0, true),
    ivoryMarbleRoughness: configureRepeat(new THREE.CanvasTexture(rCanvas), 5.5, 4.0, false),
  };
}

/** Signature ELLEMENTO Geometric Chevron/Diagonal Grooved Oak Wall Paneling (Ellemento-12/14/15) */
function createEllementoOakPanelTextures() {
  const size = 1024;
  const [aCanvas, aCtx] = makeCanvas(size, size);
  const [bCanvas, bCtx] = makeCanvas(size, size);
  const rand = seededRandom(505);

  aCtx.fillStyle = '#c4a684';
  aCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#dedede';
  bCtx.fillRect(0, 0, size, size);

  // Subtle vertical oak veneer strips
  const panelCount = 8;
  const pw = size / panelCount;
  for (let i = 0; i < panelCount; i++) {
    const tone = Math.floor((rand() - 0.5) * 16);
    aCtx.fillStyle = `rgb(${194 + tone}, ${164 + Math.floor(tone * 0.85)}, ${130 + Math.floor(tone * 0.7)})`;
    aCtx.fillRect(i * pw, 0, pw, size);

    // Fine vertical wood grain
    for (let g = 0; g < 18; g++) {
      const gx = i * pw + rand() * pw;
      aCtx.strokeStyle = 'rgba(110, 82, 54, 0.08)';
      aCtx.lineWidth = 1;
      aCtx.beginPath();
      aCtx.moveTo(gx, 0);
      aCtx.lineTo(gx, size);
      aCtx.stroke();
    }
  }

  // Signature architectural dark-bronze inlaid geometric vertical + 45° chevron groove lines
  const drawGroove = (x1: number, y1: number, x2: number, y2: number, w = 4) => {
    aCtx.strokeStyle = '#3b2c20';
    aCtx.lineWidth = w;
    aCtx.beginPath();
    aCtx.moveTo(x1, y1);
    aCtx.lineTo(x2, y2);
    aCtx.stroke();

    bCtx.strokeStyle = '#202020';
    bCtx.lineWidth = w + 2;
    bCtx.beginPath();
    bCtx.moveTo(x1, y1);
    bCtx.lineTo(x2, y2);
    bCtx.stroke();
  };

  for (let i = 0; i <= panelCount; i++) {
    const x = i * pw;
    drawGroove(x, 0, x, size, 4);
  }
  // Diagonal architectural chevron accents matching Ellemento-14.jpeg
  for (let i = 0; i < panelCount; i += 2) {
    const x0 = i * pw;
    const x1 = (i + 1) * pw;
    const x2 = (i + 2) * pw;
    drawGroove(x0, 220, x1, 90, 3.5);
    drawGroove(x1, 90, x2, 220, 3.5);
    drawGroove(x0, 620, x1, 490, 3.5);
    drawGroove(x1, 490, x2, 620, 3.5);
    // Fine ribbed mini-slats inside top chevron pocket
    for (let s = 1; s <= 5; s++) {
      const sx = x0 + (pw / 6) * s;
      drawGroove(sx, 220, sx, 380, 2);
    }
  }

  return {
    ellementoOakPanelAlbedo: configureRepeat(new THREE.CanvasTexture(aCanvas), 1.6, 1, true),
    ellementoOakPanelBump: configureRepeat(new THREE.CanvasTexture(bCanvas), 1.6, 1, false),
  };
}

/** Signature ELLEMENTO Warm Taupe/Greige Vertical Fluted Slat Wall (Ellemento-14 left wall) */
function createTaupeFlutedTextures() {
  const size = 512;
  const [aCanvas, aCtx] = makeCanvas(size, size);
  const [bCanvas, bCtx] = makeCanvas(size, size);

  const slatW = 12;
  for (let x = 0; x < size; x += slatW) {
    const g = aCtx.createLinearGradient(x, 0, x + slatW, 0);
    g.addColorStop(0, '#8d847a');
    g.addColorStop(0.3, '#cdc5bb');
    g.addColorStop(0.75, '#bfb6ab');
    g.addColorStop(1, '#7a7268');
    aCtx.fillStyle = g;
    aCtx.fillRect(x, 0, slatW, size);

    const bg = bCtx.createLinearGradient(x, 0, x + slatW, 0);
    bg.addColorStop(0, '#303030');
    bg.addColorStop(0.35, '#f0f0f0');
    bg.addColorStop(0.75, '#d5d5d5');
    bg.addColorStop(1, '#222222');
    bCtx.fillStyle = bg;
    bCtx.fillRect(x, 0, slatW, size);
  }

  return {
    taupeFlutedAlbedo: configureRepeat(new THREE.CanvasTexture(aCanvas), 3.5, 1, true),
    taupeFlutedBump: configureRepeat(new THREE.CanvasTexture(bCanvas), 3.5, 1, false),
  };
}

export function getProceduralTextures(): ProceduralTextureSet {
  if (cachedTextures) return cachedTextures;

  const { herringboneAlbedo, herringboneBump, herringboneRoughness } = createHerringboneTextures();
  const { calacattaAlbedo, calacattaRoughness } = createCalacattaTextures();
  const { travertineAlbedo, travertineBump } = createTravertineTextures();
  const { ivoryMarbleAlbedo, ivoryMarbleRoughness } = createIvoryMarbleFloorTextures();
  const { ellementoOakPanelAlbedo, ellementoOakPanelBump } = createEllementoOakPanelTextures();
  const { taupeFlutedAlbedo, taupeFlutedBump } = createTaupeFlutedTextures();
  const { walnutFlutedAlbedo, walnutFlutedBump, walnutSmoothAlbedo } = createWalnutTextures();
  const { plasterAlbedo, plasterBump } = createPlasterTextures();
  const { boucleAlbedo, boucleBump } = createBoucleTextures();
  const { rugAlbedo, rugBump } = createRugTextures();

  cachedTextures = {
    herringboneAlbedo,
    herringboneBump,
    herringboneRoughness,
    calacattaAlbedo,
    calacattaRoughness,
    travertineAlbedo,
    travertineBump,
    ivoryMarbleAlbedo,
    ivoryMarbleRoughness,
    ellementoOakPanelAlbedo,
    ellementoOakPanelBump,
    taupeFlutedAlbedo,
    taupeFlutedBump,
    walnutFlutedAlbedo,
    walnutFlutedBump,
    walnutSmoothAlbedo,
    plasterAlbedo,
    plasterBump,
    boucleAlbedo,
    boucleBump,
    rugAlbedo,
    rugBump,
    livingArtwork: createTerracottaArtwork('living'),
    foyerArtwork: createTerracottaArtwork('foyer'),
    bedroomArtwork: createTerracottaArtwork('bedroom'),
  };

  return cachedTextures;
}
