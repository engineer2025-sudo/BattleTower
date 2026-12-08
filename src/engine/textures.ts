import * as THREE from 'three';

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

export function createWetAsphaltTextures(): {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const [c, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#181820';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle asphalt grain + micro bump canvas
  const [bc, bctx] = makeCanvas(512, 512);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 8000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const v = 18 + Math.floor(Math.random() * 24);
    ctx.fillStyle = `rgb(${v},${v},${v + 6})`;
    ctx.fillRect(x, y, 2, 2);

    const bv = 90 + Math.floor(Math.random() * 110);
    bctx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bctx.fillRect(x, y, 2, 2);
  }

  // Dark damp patches
  for (let i = 0; i < 18; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 30 + Math.random() * 85;
    const g = ctx.createRadialGradient(x, y, 4, x, y, r);
    g.addColorStop(0, 'rgba(8, 10, 18, 0.55)');
    g.addColorStop(1, 'rgba(8, 10, 18, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Roughness map (black = mirror puddle, light grey = damp matte asphalt)
  const [rc, rctx] = makeCanvas(512, 512);
  rctx.fillStyle = '#7a7a7a';
  rctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 22; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const rx = 28 + Math.random() * 90;
    const ry = 20 + Math.random() * 65;
    const g = rctx.createRadialGradient(x, y, 4, x, y, rx);
    g.addColorStop(0, 'rgba(12,12,12,0.92)');
    g.addColorStop(0.65, 'rgba(38,38,38,0.65)');
    g.addColorStop(1, 'rgba(122,122,122,0)');
    rctx.fillStyle = g;
    rctx.save();
    rctx.translate(x, y);
    rctx.scale(1, ry / rx);
    rctx.beginPath();
    rctx.arc(0, 0, rx, 0, Math.PI * 2);
    rctx.fill();
    rctx.restore();
  }

  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(16, 16);
  map.anisotropy = 8;
  map.colorSpace = THREE.SRGBColorSpace;

  const roughnessMap = new THREE.CanvasTexture(rc);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(16, 16);
  roughnessMap.anisotropy = 8;

  const bumpMap = new THREE.CanvasTexture(bc);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(16, 16);
  bumpMap.anisotropy = 8;

  return { map, roughnessMap, bumpMap };
}

export function createMarbleTexture(
  baseHex = '#efe7d6',
  veinHex = '#c9a65b',
  tileGrid = 4
): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  // Soft gold veining
  ctx.strokeStyle = veinHex;
  for (let i = 0; i < 28; i++) {
    ctx.globalAlpha = 0.08 + Math.random() * 0.14;
    ctx.lineWidth = 0.8 + Math.random() * 2.5;
    ctx.beginPath();
    let x = Math.random() * 512;
    let y = Math.random() * 512;
    ctx.moveTo(x, y);
    for (let s = 0; s < 6; s++) {
      x += (Math.random() - 0.3) * 90;
      y += (Math.random() - 0.4) * 90;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Subtle brass grout lines
  ctx.globalAlpha = 0.32;
  ctx.strokeStyle = '#9c7830';
  ctx.lineWidth = 2;
  const step = 512 / tileGrid;
  for (let i = 0; i <= tileGrid; i++) {
    ctx.beginPath();
    ctx.moveTo(i * step, 0);
    ctx.lineTo(i * step, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i * step);
    ctx.lineTo(512, i * step);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSkyscraperFacadeTexture(
  wallColor: string,
  litColor: string,
  accentColor: string,
  cols = 10,
  rows = 24
): { map: THREE.CanvasTexture; emissiveMap: THREE.CanvasTexture } {
  const [c, ctx] = makeCanvas(512, 1024);
  const [ec, ectx] = makeCanvas(512, 1024);

  ctx.fillStyle = wallColor;
  ctx.fillRect(0, 0, 512, 1024);
  ectx.fillStyle = '#000000';
  ectx.fillRect(0, 0, 512, 1024);

  // Vertical gilded ribs
  const padX = 16;
  const cellW = (512 - padX * 2) / cols;
  const cellH = 1024 / rows;

  for (let i = 0; i <= cols; i++) {
    ctx.fillStyle = accentColor;
    ctx.globalAlpha = 0.45;
    ctx.fillRect(padX + i * cellW - 2, 0, 4, 1024);
  }
  ctx.globalAlpha = 1;

  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      const wx = padX + col * cellW + 5;
      const wy = r * cellH + 7;
      const ww = cellW - 10;
      const wh = cellH - 14;
      const rnd = Math.random();
      if (rnd < 0.62) {
        const bright = 0.45 + Math.random() * 0.55;
        ctx.fillStyle = litColor;
        ctx.globalAlpha = bright;
        ctx.fillRect(wx, wy, ww, wh);
        ectx.fillStyle = litColor;
        ectx.globalAlpha = bright * 0.92;
        ectx.fillRect(wx, wy, ww, wh);
      } else {
        ctx.fillStyle = '#182132';
        ctx.globalAlpha = 0.9;
        ctx.fillRect(wx, wy, ww, wh);
      }
    }
    // Horizontal brass cornice every 6 floors
    if (r % 6 === 0) {
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = accentColor;
      ctx.fillRect(0, r * cellH, 512, 5);
    }
  }
  ctx.globalAlpha = 1;
  ectx.globalAlpha = 1;

  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 8;
  map.colorSpace = THREE.SRGBColorSpace;

  const emissiveMap = new THREE.CanvasTexture(ec);
  emissiveMap.wrapS = emissiveMap.wrapT = THREE.RepeatWrapping;
  emissiveMap.anisotropy = 8;
  emissiveMap.colorSpace = THREE.SRGBColorSpace;

  return { map, emissiveMap };
}

export function createSignTexture(
  title: string,
  subtitle: string,
  bgHex: string,
  textHex: string,
  borderHex: string,
  width = 1024,
  height = 256
): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(width, height);

  // Rich gradient backing
  const g = ctx.createLinearGradient(0, 0, width, height);
  g.addColorStop(0, bgHex);
  g.addColorStop(0.5, '#19141f');
  g.addColorStop(1, bgHex);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, width, height);

  // Double Art-Deco border
  ctx.strokeStyle = borderHex;
  ctx.lineWidth = 8;
  ctx.strokeRect(12, 12, width - 24, height - 24);
  ctx.lineWidth = 2;
  ctx.globalAlpha = 0.65;
  ctx.strokeRect(26, 26, width - 52, height - 52);
  ctx.globalAlpha = 1;

  // Title glow
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = textHex;
  ctx.shadowBlur = 26;
  ctx.fillStyle = textHex;
  ctx.font = `700 ${Math.round(height * 0.36)}px "Cinzel", Georgia, serif`;
  ctx.fillText(title, width / 2, subtitle ? height * 0.44 : height * 0.52);

  if (subtitle) {
    ctx.shadowBlur = 10;
    ctx.fillStyle = '#fff5dc';
    ctx.font = `600 ${Math.round(height * 0.14)}px "Outfit", sans-serif`;
    ctx.fillText(subtitle.toUpperCase(), width / 2, height * 0.76);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function createArenaFloorTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(1024, 1024);
  const cx = 512;
  const cy = 512;

  const bg = ctx.createRadialGradient(cx, cy, 40, cx, cy, 512);
  bg.addColorStop(0, '#1e1929');
  bg.addColorStop(0.6, '#13101b');
  bg.addColorStop(1, '#0c0a12');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 1024);

  // Art-Deco concentric gold rings
  const radii = [470, 445, 360, 250, 130, 88];
  radii.forEach((r, idx) => {
    ctx.strokeStyle = idx % 2 === 0 ? '#f4cf6a' : '#c99124';
    ctx.lineWidth = idx === 0 ? 10 : idx === 2 ? 6 : 3;
    ctx.globalAlpha = idx === 0 ? 0.95 : 0.65;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  });

  // Sunburst rays
  ctx.globalAlpha = 0.28;
  ctx.strokeStyle = '#f4cf6a';
  ctx.lineWidth = 3;
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 130, cy + Math.sin(a) * 130);
    ctx.lineTo(cx + Math.cos(a) * 445, cy + Math.sin(a) * 445);
    ctx.stroke();
  }

  // Center diamond & emblem line
  ctx.globalAlpha = 0.85;
  ctx.strokeStyle = '#fff0b8';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx - 445, cy);
  ctx.lineTo(cx - 130, cy);
  ctx.moveTo(cx + 130, cy);
  ctx.lineTo(cx + 445, cy);
  ctx.stroke();

  ctx.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function createSoftGlowTexture(hexColor: string): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, hexColor);
  g.addColorStop(0.35, hexColor + '99');
  g.addColorStop(1, hexColor + '00');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Soft radial dark ambient-occlusion contact shadow texture so landmarks, fountains,
 * supercars, and Vices sit firmly grounded instead of looking floaty.
 */
export function createContactShadowTexture(strength = 0.62): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  const g = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
  g.addColorStop(0, `rgba(4, 3, 10, ${strength})`);
  g.addColorStop(0.52, `rgba(6, 4, 14, ${(strength * 0.58).toFixed(3)})`);
  g.addColorStop(0.82, `rgba(6, 4, 14, ${(strength * 0.16).toFixed(3)})`);
  g.addColorStop(1, 'rgba(6, 4, 14, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
