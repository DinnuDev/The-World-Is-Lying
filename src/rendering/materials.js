// Shared material library. Materials are cached by key and reused across
// every prop and location to keep draw state changes and memory low.
import * as THREE from 'three';
import { texture } from './textures.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const cache = new Map();

export function mat(color, { rough = 0.85, metal = 0, emissive = null, emissiveIntensity = 1, transparent = false, opacity = 1, side = THREE.FrontSide, flat = false } = {}) {
  const key = `c:${color}:${rough}:${metal}:${emissive}:${emissiveIntensity}:${opacity}:${side}:${flat}`;
  if (cache.has(key)) return cache.get(key);
  const m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, transparent: transparent || opacity < 1, opacity, side, flatShading: flat });
  if (emissive) { m.emissive = new THREE.Color(emissive); m.emissiveIntensity = emissiveIntensity; }
  cache.set(key, m);
  return m;
}

// Surface materials use textures that tile once per `tile` metres; UVs are
// scaled per geometry (see scaleUV), so one texture serves every wall.
export function surface(kind, opts = {}, { rough = 0.9, side = THREE.FrontSide, color = 0xffffff } = {}) {
  const key = `s:${kind}:${JSON.stringify(opts)}:${rough}:${side}:${color}`;
  if (cache.has(key)) return cache.get(key);
  const m = new THREE.MeshStandardMaterial({ map: texture(kind, opts), roughness: rough, side, color });
  cache.set(key, m);
  return m;
}

export function basic(color, opts = {}) {
  const key = `b:${color}:${JSON.stringify(opts)}`;
  if (cache.has(key)) return cache.get(key);
  const m = new THREE.MeshBasicMaterial({ color, ...opts });
  cache.set(key, m);
  return m;
}

export function texMat(tex, { emissive = false, rough = 0.8, transparent = false, side = THREE.FrontSide } = {}) {
  const key = `t:${tex.uuid}:${emissive}:${rough}:${transparent}:${side}`;
  if (cache.has(key)) return cache.get(key);
  const m = emissive
    ? new THREE.MeshBasicMaterial({ map: tex, transparent, side, toneMapped: false })
    : new THREE.MeshStandardMaterial({ map: tex, roughness: rough, transparent, side });
  cache.set(key, m);
  return m;
}

export function scaleUV(geo, su, sv) {
  const uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv);
  uv.needsUpdate = true;
  return geo;
}

// Shared geometries.
const geoCache = new Map();
export function boxGeo(w, h, d) {
  const key = `box:${w}:${h}:${d}`;
  if (!geoCache.has(key)) geoCache.set(key, new THREE.BoxGeometry(w, h, d));
  return geoCache.get(key);
}
// Boxes with softly rounded edges: catch highlights along every edge, which
// makes furniture read as built objects rather than blocks.
export function roundBoxGeo(w, h, d, r = null) {
  const rad = r ?? Math.min(0.03, Math.min(w, h, d) * 0.22);
  const key = `rbox:${w}:${h}:${d}:${rad}`;
  if (!geoCache.has(key)) geoCache.set(key, rad < 0.004 ? new THREE.BoxGeometry(w, h, d) : new RoundedBoxGeometry(w, h, d, 2, rad));
  return geoCache.get(key);
}
export function cylGeo(rt, rb, h, seg = 12) {
  const key = `cyl:${rt}:${rb}:${h}:${seg}`;
  if (!geoCache.has(key)) geoCache.set(key, new THREE.CylinderGeometry(rt, rb, h, seg));
  return geoCache.get(key);
}
export function sphereGeo(r, seg = 12) {
  const key = `sph:${r}:${seg}`;
  if (!geoCache.has(key)) geoCache.set(key, new THREE.SphereGeometry(r, seg, Math.max(6, seg * 0.75 | 0)));
  return geoCache.get(key);
}
export function planeGeo(w, h) {
  const key = `pl:${w}:${h}`;
  if (!geoCache.has(key)) geoCache.set(key, new THREE.PlaneGeometry(w, h));
  return geoCache.get(key);
}

export const PALETTE = {
  charcoal: 0x2a2d31, concrete: 0x8a8c8e, amber: 0xd8a35a, blue: 0x7c93a6, green: 0x7f9580, crimson: 0xb4372f,
  paper: 0xece7dd, wood: 0x6b4a31, woodDark: 0x3f2c1f, woodLight: 0x9a7650, brass: 0xb08d57, steel: 0x9aa0a6, fabric: 0x5a6670,
  cream: 0xd9d0bd, black: 0x15171a,
};
