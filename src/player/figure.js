// Stylised human figure shared by the player and NPCs. Smooth, jointed
// bodies (capsule limbs with knees and elbows, lathe-turned torso and coat,
// a face with eyes, brows, nose and ears) and per-character hair, clothes
// and accessories, so each character reads at a glance from the third-person
// camera. Animation is procedural: a two-joint walk/run cycle, idle
// breathing, weight shift and small head movements.
import * as THREE from 'three';
import { mat } from '../rendering/materials.js';

export const LOOKS = {
  ellis: { coat: 0x2f3439, shirt: 0x8a96a0, trousers: 0x1d2024, shoes: 0x1a1512, skin: 0xc89f82, hair: 0x2a1f19, hairStyle: 'swept', height: 1.0, coatLen: 0.62, scarf: 0x7c93a6, build: 1 },
  rafael: { coat: 0x2b3a55, shirt: 0xd8d2c4, trousers: 0x4a4640, shoes: 0x1a1a1a, skin: 0xa87a5c, hair: 0xd6d2cc, hairStyle: 'short', height: 0.97, coatLen: 0.42, cap: 0x2b3a55, belly: true, build: 1.12, moustache: true },
  tilly: { coat: 0xe0b440, shirt: 0x3a4a5a, trousers: 0x3a4a5a, shoes: 0xb4372f, skin: 0x7a5038, hair: 0x1a1210, hairStyle: 'puffs', height: 0.66, coatLen: 0.6, hood: true, build: 0.95, child: true },
  pereira: { coat: 0x6a3e46, shirt: 0xcfc6b4, trousers: 0x2a2a2a, shoes: 0x2a2420, skin: 0xb88a6a, hair: 0x5a5a5a, hairStyle: 'bun', height: 0.9, coatLen: 0.7, apron: 0xd9d0bd, build: 1.05 },
  tamsin: { coat: 0x4f5a48, shirt: 0xd9d3c4, trousers: 0x2b2b2b, shoes: 0x2a2420, skin: 0xd2ab90, hair: 0x9b9692, hairStyle: 'bob', height: 0.98, coatLen: 0.66, build: 0.95 },
  oswin: { coat: 0x5a4a3a, shirt: 0xe0d8c4, trousers: 0x3a3530, shoes: 0x2a1f18, skin: 0xd8b49a, hair: 0xe8e6e0, hairStyle: 'thin', height: 0.95, coatLen: 0.55, glasses: true, build: 0.92, tie: 0x6a2a2a },
  stranger: { coat: 0x3a3e44, shirt: 0xb8b2a6, trousers: 0x25282c, shoes: 0x1a1a1a, skin: 0xb08f78, hair: 0x2b2420, hairStyle: 'short', height: 0.98, coatLen: 0.55, build: 1 },
};

// Geometry cache (shared by every figure).
const G = new Map();
const geo = (key, make) => { if (!G.has(key)) G.set(key, make()); return G.get(key); };
const capsule = (r, len, seg = 14) => geo(`cap:${r.toFixed(3)}:${len.toFixed(3)}:${seg}`, () => new THREE.CapsuleGeometry(r, len, 5, seg));
const sphere = (r, seg = 20) => geo(`sph:${r.toFixed(3)}:${seg}`, () => new THREE.SphereGeometry(r, seg, Math.round(seg * 0.75)));
const lathe = (key, pts, seg = 24) => geo(`lathe:${key}`, () => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg));
const torus = (r, t, key) => geo(`tor:${key}:${r}:${t}`, () => new THREE.TorusGeometry(r, t, 10, 28));
const rbox = (w, h, d) => geo(`box:${w.toFixed(3)}:${h.toFixed(3)}:${d.toFixed(3)}`, () => new THREE.BoxGeometry(w, h, d, 2, 2, 2));
const cone = (r, h) => geo(`cone:${r}:${h}`, () => new THREE.ConeGeometry(r, h, 10));

export class Figure {
  constructor(look = LOOKS.ellis) {
    const L = { ...LOOKS.stranger, ...look };
    this.look = L;
    const s = L.height, b = L.build || 1;
    const root = new THREE.Group();
    const body = new THREE.Group(); root.add(body);
    this.root = root; this.body = body;
    const M = {
      coat: mat(L.coat, { rough: 0.92 }), shirt: mat(L.shirt, { rough: 0.9 }), tr: mat(L.trousers, { rough: 0.95 }),
      shoe: mat(L.shoes, { rough: 0.45, metal: 0.05 }), skin: mat(L.skin, { rough: 0.62 }), hair: mat(L.hair, { rough: 0.85 }),
      white: mat(0xf2eee6, { rough: 0.3 }), iris: mat(0x2a2018, { rough: 0.2 }), dark: mat(0x161412, { rough: 0.5 }),
      lip: mat(new THREE.Color(L.skin).multiplyScalar(0.78).getHex(), { rough: 0.6 }),
    };
    const add = (g, m, x = 0, y = 0, z = 0, parent = body) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; parent.add(o); return o; };

    // Proportions (metres, before scale). Children get shorter legs and a larger head.
    const legLen = (L.child ? 0.74 : 0.86) * s;
    const thigh = legLen * 0.5, shin = legLen * 0.46;
    const hip = legLen + 0.04 * s;
    const torsoH = (L.child ? 0.56 : 0.6) * s;
    const shoulderW = 0.2 * s * b;
    const headR = (L.child ? 0.135 : 0.115) * s;

    // ---- Legs: hip -> knee -> foot
    this.legs = [-1, 1].map((side) => {
      const hipP = new THREE.Group(); hipP.position.set(side * 0.09 * s * b, hip, 0); body.add(hipP);
      add(capsule(0.068 * s * b, thigh - 0.1 * s), M.tr, 0, -thigh / 2, 0, hipP);
      const knee = new THREE.Group(); knee.position.set(0, -thigh, 0); hipP.add(knee);
      add(capsule(0.056 * s, shin - 0.08 * s), M.tr, 0, -shin / 2, 0, knee);
      const foot = new THREE.Group(); foot.position.set(0, -shin, 0); knee.add(foot);
      const boot = L.child ? 0.1 * s : 0.06 * s; // Tilly wears wellies
      if (L.child) add(capsule(0.06 * s, boot), M.shoe, 0, boot * 0.4, 0, foot);
      add(rbox(0.1 * s, 0.07 * s, 0.24 * s), M.shoe, 0, -0.035 * s, 0.045 * s, foot);
      add(sphere(0.052 * s, 12), M.shoe, 0, -0.04 * s, 0.15 * s, foot).scale.set(1, 0.65, 1.1);
      return { hip: hipP, knee, foot };
    });

    // ---- Pelvis and torso (lathe-turned, slightly flattened front to back)
    const pelvis = add(sphere(0.15 * s * b, 18), M.tr, 0, hip + 0.02 * s, 0); pelvis.scale.set(1.15, 0.6, 0.78);
    this.chest = new THREE.Group(); this.chest.position.set(0, hip, 0); body.add(this.chest);
    const belly = L.belly ? 1.18 : 1;
    const torsoPts = [[0.001, 0], [0.15 * b, 0.0], [0.155 * b * belly, 0.12], [0.15 * b * belly, 0.25], [0.165 * b, 0.4], [0.185 * b, 0.52], [0.16 * b, 0.58], [0.07, 0.62], [0.001, 0.625]]
      .map(([x, y]) => [x * s, y * s * (torsoH / (0.6 * s))]);
    const torso = add(lathe(`torso:${s}:${b}:${belly}:${torsoH}`, torsoPts), M.coat, 0, 0, 0, this.chest); torso.scale.z = 0.68;
    // Shirt V and collar, lapels.
    add(rbox(0.09 * s, 0.14 * s, 0.02 * s), M.shirt, 0, torsoH - 0.09 * s, 0.105 * s * b, this.chest).rotation.x = -0.15;
    if (L.tie) add(rbox(0.035 * s, 0.13 * s, 0.012 * s), mat(L.tie), 0, torsoH - 0.12 * s, 0.117 * s * b, this.chest);
    for (const side of [-1, 1]) {
      const lap = add(rbox(0.06 * s, 0.2 * s, 0.015 * s), M.coat, side * 0.05 * s, torsoH - 0.13 * s, 0.112 * s * b, this.chest);
      lap.rotation.set(-0.12, 0, side * 0.32);
    }
    for (let i = 0; i < 3; i++) add(sphere(0.011 * s, 8), M.dark, 0.03 * s, torsoH * (0.55 - i * 0.16), 0.112 * s * b * belly, this.chest);
    // Coat skirt: flared, open at the bottom; gives each silhouette its shape.
    if (L.coatLen > 0.4) {
      const len = L.coatLen * 0.55 * s;
      const sk = add(lathe(`skirt:${s}:${b}:${len}`, [[0.17 * s * b, 0], [0.2 * s * b, -len * 0.5], [0.235 * s * b, -len]].map(([x, y]) => [x, y])), M.coat, 0, 0.04 * s, 0, this.chest);
      sk.material = mat(L.coat, { rough: 0.92, side: THREE.DoubleSide }); sk.scale.z = 0.72;
    }
    if (L.apron) { const ap = add(rbox(0.26 * s, 0.55 * s, 0.012), mat(L.apron, { rough: 0.95 }), 0, 0.12 * s, 0.12 * s * b, this.chest); ap.rotation.x = 0.05; }

    // ---- Arms: shoulder -> elbow -> hand
    const upper = 0.29 * s, fore = 0.26 * s;
    this.arms = [-1, 1].map((side) => {
      const sh = new THREE.Group(); sh.position.set(side * shoulderW, torsoH - 0.07 * s, 0); this.chest.add(sh);
      add(sphere(0.065 * s * b, 14), M.coat, 0, 0, 0, sh);
      add(capsule(0.052 * s * b, upper - 0.08 * s), M.coat, 0, -upper / 2, 0, sh);
      const elbow = new THREE.Group(); elbow.position.set(0, -upper, 0); sh.add(elbow);
      add(capsule(0.045 * s * b, fore - 0.08 * s), M.coat, 0, -fore / 2, 0, elbow);
      add(torus(0.044 * s * b, 0.008 * s, `cuff:${s}:${b}`), M.coat, 0, -fore + 0.03 * s, 0, elbow).rotation.x = Math.PI / 2;
      const hand = add(sphere(0.042 * s, 14), M.skin, 0, -fore - 0.02 * s, 0.005 * s, elbow); hand.scale.set(0.8, 1.15, 0.55);
      add(capsule(0.013 * s, 0.03 * s, 8), M.skin, side * -0.025 * s, -fore - 0.005 * s, 0.022 * s, elbow).rotation.z = side * 0.5;
      sh.rotation.z = side * 0.06;
      return { sh, elbow };
    });

    // ---- Neck and head
    const neckY = torsoH;
    add(capsule(0.045 * s, 0.05 * s, 12), M.skin, 0, neckY + 0.02 * s, 0, this.chest);
    if (L.scarf) {
      const sc = mat(L.scarf, { rough: 0.95 });
      add(torus(0.07 * s, 0.03 * s, `scarf:${s}`), sc, 0, neckY - 0.005 * s, 0.005 * s, this.chest).rotation.x = Math.PI / 2;
      const tail = add(rbox(0.06 * s, 0.24 * s, 0.025 * s), sc, 0.06 * s, neckY - 0.13 * s, 0.11 * s * b, this.chest); tail.rotation.z = 0.08;
    }
    this.head = new THREE.Group(); this.head.position.set(0, neckY + 0.075 * s + headR * 0.9, 0.005 * s); this.chest.add(this.head);
    const skull = add(sphere(headR, 28), M.skin, 0, 0, 0, this.head); skull.scale.set(0.9, 1.06, 0.98);
    add(sphere(headR * 0.62, 18), M.skin, 0, -headR * 0.5, headR * 0.28, this.head).scale.set(1.05, 0.75, 0.95); // jaw
    // Face
    const eyeY = headR * 0.08, eyeX = headR * 0.36, eyeZ = headR * 0.84;
    for (const side of [-1, 1]) {
      add(sphere(headR * 0.13, 12), M.white, side * eyeX, eyeY, eyeZ, this.head).scale.set(1, 0.8, 0.5);
      add(sphere(headR * 0.075, 10), M.iris, side * eyeX, eyeY, eyeZ + headR * 0.06, this.head).scale.set(1, 1, 0.5);
      const brow = add(rbox(headR * 0.32, headR * 0.07, headR * 0.06), M.hair, side * eyeX, eyeY + headR * 0.22, eyeZ + headR * 0.02, this.head); brow.rotation.z = side * -0.12;
      add(sphere(headR * 0.2, 10), M.skin, side * headR * 0.88, eyeY - headR * 0.05, -headR * 0.05, this.head).scale.set(0.45, 1, 0.75); // ears
    }
    const nose = add(cone(headR * 0.12, headR * 0.34), M.skin, 0, eyeY - headR * 0.2, headR * 0.98, this.head); nose.rotation.x = Math.PI / 2 - 0.35;
    add(rbox(headR * 0.36, headR * 0.06, headR * 0.05), M.lip, 0, -headR * 0.45, headR * 0.86, this.head);
    if (L.moustache) add(rbox(headR * 0.5, headR * 0.1, headR * 0.08), M.hair, 0, -headR * 0.33, headR * 0.92, this.head);
    // Hair styles
    // Hair: a cap from the crown, tilted back so the forehead shows.
    const hairCap = (cover = 0.56, tilt = -0.42, grow = 1.08) => {
      const g = geo(`hair:${headR}:${cover}:${grow}`, () => new THREE.SphereGeometry(headR * grow, 28, 14, 0, Math.PI * 2, 0, Math.PI * cover));
      const h = add(g, M.hair, 0, headR * 0.04, -headR * 0.02, this.head); h.rotation.x = tilt; h.scale.set(0.93, 1.05, 1.0); return h;
    };
    if (L.cap) { const nape = add(sphere(headR * 0.9, 16), M.hair, 0, -headR * 0.05, -headR * 0.28, this.head); nape.scale.set(1.0, 0.7, 0.8); }
    else switch (L.hairStyle) {
      case 'swept': hairCap(0.55, -0.45); add(sphere(headR * 0.5, 14), M.hair, headR * 0.25, headR * 0.72, headR * 0.45, this.head).scale.set(1.3, 0.5, 0.8); break;
      case 'bun': hairCap(0.58, -0.4); add(sphere(headR * 0.42, 16), M.hair, 0, headR * 0.55, -headR * 0.85, this.head); break;
      case 'bob': { hairCap(0.6, -0.35, 1.12); const back = add(sphere(headR * 1.0, 20), M.hair, 0, -headR * 0.2, -headR * 0.22, this.head); back.scale.set(1.02, 0.85, 0.9); break; }
      case 'puffs': hairCap(0.5, -0.4); for (const side of [-1, 1]) add(sphere(headR * 0.42, 14), M.hair, side * headR * 0.82, headR * 0.55, -headR * 0.2, this.head); break;
      case 'thin': hairCap(0.36, -0.7, 1.04); break;
      default: hairCap(0.52, -0.45);
    }
    if (L.cap) {
      const cm = mat(L.cap, { rough: 0.8 });
      add(geo(`capcrown:${headR}`, () => new THREE.CylinderGeometry(headR * 0.98, headR * 1.02, headR * 0.45, 24)), cm, 0, headR * 0.62, -headR * 0.05, this.head);
      add(rbox(headR * 1.6, headR * 0.06, headR * 0.7), M.dark, 0, headR * 0.42, headR * 0.75, this.head).rotation.x = 0.12;
      add(rbox(headR * 0.5, headR * 0.16, headR * 0.03), mat(0xc9a76a, { metal: 0.7, rough: 0.35 }), 0, headR * 0.62, headR * 0.98, this.head);
    }
    if (L.hood) { const hd = add(sphere(headR * 1.28, 22), mat(L.coat, { rough: 0.6, side: THREE.DoubleSide }), 0, headR * 0.05, -headR * 0.42, this.head); hd.scale.set(1.02, 1.02, 0.85); }
    if (L.glasses) {
      const gm = mat(0x1a1a1a, { metal: 0.6, rough: 0.3 });
      for (const side of [-1, 1]) add(torus(headR * 0.2, headR * 0.025, `gl:${headR}`), gm, side * eyeX, eyeY, eyeZ + headR * 0.1, this.head);
      add(rbox(headR * 0.18, headR * 0.03, headR * 0.03), gm, 0, eyeY, eyeZ + headR * 0.12, this.head);
    }
    this.height = hip + torsoH + 0.075 * s + headR * 2;
    this.phase = Math.random() * 6;
    this.blend = 0;
    this.idleSeed = Math.random() * 10;
  }

  // speed in m/s; drives a two-joint walk/run cycle and an idle.
  animate(dt, speed, t = performance.now() / 1000) {
    const moving = speed > 0.15;
    this.blend += ((moving ? 1 : 0) - this.blend) * Math.min(1, dt * 8);
    const run = Math.min(1, Math.max(0, (speed - 2.2) / 1.2));
    this.phase += dt * (2.4 + speed * 2.3);
    const a = this.blend, p = this.phase;
    const amp = (0.5 + run * 0.25) * Math.min(1, speed / 2 + 0.35) * a;
    for (let i = 0; i < 2; i++) {
      const ph = p + i * Math.PI;
      const L = this.legs[i];
      L.hip.rotation.x = Math.sin(ph) * amp;
      L.knee.rotation.x = Math.max(0, Math.sin(ph + 1.3)) * (0.9 + run * 0.5) * a + 0.04;
      L.foot.rotation.x = -L.hip.rotation.x * 0.3 - L.knee.rotation.x * 0.35;
      const A = this.arms[i];
      A.sh.rotation.x = -Math.sin(ph) * amp * 0.85;
      A.elbow.rotation.x = -(0.15 + run * 0.9 + Math.max(0, Math.sin(ph)) * 0.25 * a);
    }
    // Idle: breathing, weight shift, a slow look around.
    const idle = 1 - a, k = t + this.idleSeed;
    this.chest.scale.set(1 + Math.sin(k * 1.7) * 0.012 * idle, 1, 1 + Math.sin(k * 1.7) * 0.02 * idle);
    this.chest.rotation.y = Math.sin(p) * 0.12 * a;
    this.chest.rotation.x = 0.04 * a + run * 0.12;
    this.body.position.y = Math.abs(Math.cos(p)) * (0.03 + run * 0.03) * a;
    this.body.position.x = Math.sin(k * 0.45) * 0.012 * idle;
    this.body.rotation.z = Math.sin(k * 0.45) * 0.015 * idle;
    this.head.rotation.y = Math.sin(k * 0.31) * 0.22 * idle - this.chest.rotation.y * 0.8;
    this.head.rotation.x = Math.sin(k * 0.23) * 0.05 * idle;
  }
}
