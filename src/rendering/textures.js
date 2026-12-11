// Procedural canvas textures, generated once and cached. Deterministic seeds
// keep the look identical across sessions.
import * as THREE from 'three';
import { rng } from '../utils/math.js';

const cache = new Map();

function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }

function finish(c, { repeat = [1, 1], srgb = true } = {}) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat[0], repeat[1]);
  t.anisotropy = 4;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function grain(ctx, w, h, amount, seed) {
  const r = rng(seed);
  const img = ctx.getImageData(0, 0, w, h);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (r() - 0.5) * amount;
    img.data[i] += n; img.data[i + 1] += n; img.data[i + 2] += n;
  }
  ctx.putImageData(img, 0, 0);
}

const GEN = {
  wallpaper({ base = '#b9a382', stripe = '#a48d6c', motif = '#8e7758', seed = 3 }) {
    const [c, x] = canvas(256, 256);
    x.fillStyle = base; x.fillRect(0, 0, 256, 256);
    x.fillStyle = stripe; for (let i = 0; i < 256; i += 64) x.fillRect(i + 26, 0, 12, 256);
    x.fillStyle = motif; x.globalAlpha = 0.35;
    for (let yy = 0; yy < 256; yy += 32) for (let xx = 0; xx < 256; xx += 64) { x.beginPath(); x.ellipse(xx + 8, yy + (xx % 128 ? 16 : 0), 3, 6, 0, 0, Math.PI * 2); x.fill(); }
    x.globalAlpha = 1; grain(x, 256, 256, 10, seed);
    return finish(c);
  },
  nursery({ seed = 5 }) {
    const [c, x] = canvas(256, 256);
    x.fillStyle = '#7f9580'; x.fillRect(0, 0, 256, 256);
    x.fillStyle = '#93a893';
    for (let yy = 0; yy < 256; yy += 64) for (let xx = 0; xx < 256; xx += 64) {
      x.save(); x.translate(xx + 32 + (yy % 128 ? 32 : 0), yy + 32);
      for (let k = 0; k < 5; k++) { x.rotate(Math.PI * 2 / 5); x.beginPath(); x.ellipse(0, 7, 3, 7, 0, 0, Math.PI * 2); x.fill(); }
      x.restore();
    }
    grain(x, 256, 256, 12, seed); return finish(c);
  },
  plaster({ base = '#d9d3c7', seed = 7 }) {
    const [c, x] = canvas(256, 256); x.fillStyle = base; x.fillRect(0, 0, 256, 256);
    const r = rng(seed); x.globalAlpha = 0.025;
    for (let i = 0; i < 160; i++) { x.fillStyle = r() < 0.5 ? '#000' : '#fff'; x.beginPath(); x.arc(r() * 256, r() * 256, 2 + r() * 6, 0, 7); x.fill(); }
    x.globalAlpha = 1; grain(x, 256, 256, 7, seed); return finish(c);
  },
  wood({ base = '#6b4a31', seed = 11 }) {
    const [c, x] = canvas(512, 512); const r = rng(seed);
    for (let i = 0; i < 8; i++) {
      const l = 0.85 + r() * 0.3;
      x.fillStyle = shade(base, l); x.fillRect(0, i * 64, 512, 64);
      x.strokeStyle = shade(base, 0.7); x.globalAlpha = 0.25;
      for (let k = 0; k < 14; k++) { x.beginPath(); const yy = i * 64 + r() * 64; x.moveTo(0, yy); x.bezierCurveTo(170, yy + r() * 6 - 3, 340, yy + r() * 6 - 3, 512, yy); x.stroke(); }
      x.globalAlpha = 1; x.fillStyle = 'rgba(0,0,0,0.45)'; x.fillRect(0, i * 64, 512, 2);
      const cut = r() * 512; x.fillRect(cut, i * 64, 2, 64);
    }
    grain(x, 512, 512, 10, seed); return finish(c);
  },
  tile({ base = '#d8d6cf', grout = '#8f8c84', size = 32, seed = 13 }) {
    const [c, x] = canvas(256, 256); const r = rng(seed);
    x.fillStyle = grout; x.fillRect(0, 0, 256, 256);
    for (let yy = 0; yy < 256; yy += size) for (let xx = 0; xx < 256; xx += size) { x.fillStyle = shade(base, 0.94 + r() * 0.1); x.fillRect(xx + 1, yy + 1, size - 2, size - 2); }
    grain(x, 256, 256, 6, seed); return finish(c);
  },
  checker({ a = '#d9d4c8', b = '#2d3036', seed = 17 }) {
    const [c, x] = canvas(256, 256);
    for (let yy = 0; yy < 8; yy++) for (let xx = 0; xx < 8; xx++) { x.fillStyle = (xx + yy) % 2 ? a : b; x.fillRect(xx * 32, yy * 32, 32, 32); }
    grain(x, 256, 256, 10, seed); return finish(c);
  },
  carpet({ base = '#5d4a4a', seed = 19 }) {
    const [c, x] = canvas(256, 256); x.fillStyle = base; x.fillRect(0, 0, 256, 256); grain(x, 256, 256, 26, seed); return finish(c);
  },
  concrete({ base = '#7d7f80', seed = 23 }) {
    const [c, x] = canvas(256, 256); x.fillStyle = base; x.fillRect(0, 0, 256, 256);
    const r = rng(seed); x.globalAlpha = 0.07;
    for (let i = 0; i < 200; i++) { x.fillStyle = r() < 0.5 ? '#000' : '#fff'; x.fillRect(r() * 256, r() * 256, r() * 40, r() * 3); }
    x.globalAlpha = 1; grain(x, 256, 256, 18, seed); return finish(c);
  },
  cobble({ seed = 29 }) {
    const [c, x] = canvas(256, 256); const r = rng(seed);
    x.fillStyle = '#2b2f33'; x.fillRect(0, 0, 256, 256);
    for (let yy = 0; yy < 256; yy += 21) for (let xx = (yy / 21) % 2 ? -10 : 0; xx < 256; xx += 26) {
      x.fillStyle = shade('#56606a', 0.75 + r() * 0.4); x.beginPath(); x.roundRect(xx + 2, yy + 2, 22, 17, 5); x.fill();
    }
    grain(x, 256, 256, 14, seed); return finish(c);
  },
  brick({ base = '#6e4b3f', seed = 31 }) {
    const [c, x] = canvas(256, 256); const r = rng(seed);
    x.fillStyle = '#4a4440'; x.fillRect(0, 0, 256, 256);
    for (let yy = 0; yy < 256; yy += 16) for (let xx = (yy / 16) % 2 ? -16 : 0; xx < 256; xx += 32) { x.fillStyle = shade(base, 0.8 + r() * 0.35); x.fillRect(xx + 1, yy + 1, 30, 14); }
    grain(x, 256, 256, 14, seed); return finish(c);
  },
};

function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, ((n >> 16) & 255) * f), g = Math.min(255, ((n >> 8) & 255) * f), b = Math.min(255, (n & 255) * f);
  return `rgb(${r | 0},${g | 0},${b | 0})`;
}

export function texture(kind, opts = {}) {
  const key = kind + JSON.stringify(opts);
  if (!cache.has(key)) cache.set(key, GEN[kind](opts));
  return cache.get(key);
}

// Text/label textures for signs, screens, paper props.
export function textTexture(lines, { w = 512, h = 256, bg = '#e6dfcf', fg = '#24211c', font = 'Georgia', size = 48, align = 'center', pad = 20, weight = '' } = {}) {
  const key = 'txt' + JSON.stringify([lines, w, h, bg, fg, font, size, align, weight]);
  if (cache.has(key)) return cache.get(key);
  const [c, x] = canvas(w, h);
  if (bg) { x.fillStyle = bg; x.fillRect(0, 0, w, h); }
  x.fillStyle = fg; x.textAlign = align; x.textBaseline = 'middle';
  const arr = Array.isArray(lines) ? lines : [lines];
  arr.forEach((ln, i) => {
    const sz = typeof ln === 'object' ? ln.size : size;
    const txt = typeof ln === 'object' ? ln.text : ln;
    x.font = `${(typeof ln === 'object' && ln.weight) || weight} ${sz}px ${font}`;
    const yy = h / 2 + (i - (arr.length - 1) / 2) * size * 1.25;
    x.fillText(txt, align === 'center' ? w / 2 : pad, yy);
  });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  cache.set(key, t);
  return t;
}

// Arbitrary painted texture via callback (photos, posters, TV frames).
export function paintTexture(key, w, h, paint) {
  if (cache.has(key)) return cache.get(key);
  const [c, x] = canvas(w, h); paint(x, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  cache.set(key, t);
  return t;
}

export function disposeTextureCache() { for (const t of cache.values()) t.dispose(); cache.clear(); }
