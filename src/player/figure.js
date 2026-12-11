// Stylised low-poly human figure shared by the player and NPCs. Distinct
// silhouettes and colours identify characters at a glance.
import * as THREE from 'three';
import { mat, boxGeo, sphereGeo, cylGeo } from '../rendering/materials.js';

export const LOOKS = {
  ellis: { coat: 0x2f3439, trousers: 0x1d2024, skin: 0xc89f82, hair: 0x2a1f19, height: 1.0, coatLen: 0.62, scarf: 0x7c93a6 },
  rafael: { coat: 0x2b3a55, trousers: 0x4a4640, skin: 0xa87a5c, hair: 0xd6d2cc, height: 0.97, coatLen: 0.42, cap: 0x2b3a55, belly: true },
  tilly: { coat: 0xe0b440, trousers: 0x3a4a5a, skin: 0x7a5038, hair: 0x1a1210, height: 0.66, coatLen: 0.6, hood: true },
  pereira: { coat: 0x6a3e46, trousers: 0x2a2a2a, skin: 0xb88a6a, hair: 0x5a5a5a, height: 0.9, coatLen: 0.7, apron: 0xd9d0bd },
  tamsin: { coat: 0x4f5a48, trousers: 0x2b2b2b, skin: 0xd2ab90, hair: 0x9b9692, height: 0.98, coatLen: 0.66 },
  oswin: { coat: 0x5a4a3a, trousers: 0x3a3530, skin: 0xd8b49a, hair: 0xe8e6e0, height: 0.95, coatLen: 0.55, glasses: true },
  stranger: { coat: 0x3a3e44, trousers: 0x25282c, skin: 0xb08f78, hair: 0x2b2420, height: 0.98, coatLen: 0.55 },
};

export class Figure {
  constructor(look = LOOKS.ellis) {
    const L = { ...LOOKS.stranger, ...look };
    this.look = L;
    const s = L.height;
    const root = new THREE.Group();
    const body = new THREE.Group(); root.add(body);
    this.root = root; this.body = body;
    const mCoat = mat(L.coat, { rough: 0.95 }), mTr = mat(L.trousers, { rough: 0.95 }), mSkin = mat(L.skin, { rough: 0.7 }), mHair = mat(L.hair, { rough: 1 });
    const mk = (geo, m, x, y, z, parent = body) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; parent.add(o); return o; };

    const hip = 0.85 * s;
    this.legs = [-1, 1].map((side) => {
      const pivot = new THREE.Group(); pivot.position.set(side * 0.1 * s, hip, 0); body.add(pivot);
      mk(boxGeo(0.13 * s, hip, 0.14 * s), mTr, 0, -hip / 2, 0, pivot);
      mk(boxGeo(0.14 * s, 0.07 * s, 0.24 * s), mat(0x1a1a1a), 0, -hip + 0.035 * s, 0.04 * s, pivot);
      return pivot;
    });
    const torsoH = 0.62 * s;
    const torso = mk(boxGeo(0.4 * s, torsoH, 0.24 * s), mCoat, 0, hip + torsoH / 2, 0);
    if (L.belly) mk(sphereGeo(0.17 * s, 10), mCoat, 0, hip + 0.18 * s, 0.07 * s).scale.set(1.1, 0.9, 0.7);
    // Coat skirt gives each character a distinct silhouette.
    if (L.coatLen > 0.45) mk(cylGeo(0.2 * s, 0.25 * s, L.coatLen * 0.5 * s, 10), mCoat, 0, hip - L.coatLen * 0.2 * s, 0).scale.z = 0.7;
    if (L.apron) mk(boxGeo(0.3 * s, 0.6 * s, 0.02), mat(L.apron), 0, hip + 0.05, 0.13 * s);
    if (L.scarf) mk(boxGeo(0.3 * s, 0.08 * s, 0.26 * s), mat(L.scarf), 0, hip + torsoH - 0.02, 0.0);
    this.arms = [-1, 1].map((side) => {
      const pivot = new THREE.Group(); pivot.position.set(side * 0.25 * s, hip + torsoH - 0.05 * s, 0); body.add(pivot);
      mk(boxGeo(0.11 * s, 0.58 * s, 0.12 * s), mCoat, 0, -0.27 * s, 0, pivot);
      mk(boxGeo(0.09 * s, 0.09 * s, 0.09 * s), mSkin, 0, -0.6 * s, 0, pivot);
      return pivot;
    });
    const headY = hip + torsoH + 0.17 * s;
    this.head = new THREE.Group(); this.head.position.set(0, headY, 0); body.add(this.head);
    mk(cylGeo(0.05 * s, 0.06 * s, 0.08 * s, 8), mSkin, 0, -0.12 * s, 0, this.head);
    const headScale = L.height < 0.8 ? 1.25 : 1; // children: proportionally larger head
    mk(sphereGeo(0.13 * s * headScale, 14), mSkin, 0, 0, 0, this.head).scale.set(0.95, 1.08, 1);
    mk(sphereGeo(0.135 * s * headScale, 14), mHair, 0, 0.04 * s, -0.025 * s, this.head).scale.set(1, 0.9, 1);
    if (L.cap) { mk(cylGeo(0.14 * s, 0.14 * s, 0.06 * s, 14), mat(L.cap), 0, 0.1 * s, 0, this.head); mk(boxGeo(0.18 * s, 0.015, 0.1 * s), mat(0x1a1a1a), 0, 0.08 * s, 0.13 * s, this.head); }
    if (L.hood) mk(sphereGeo(0.17 * s * headScale, 12), mCoat, 0, 0.01, -0.06 * s, this.head).scale.set(1.05, 1.05, 0.9);
    if (L.glasses) mk(boxGeo(0.2 * s, 0.035 * s, 0.02), mat(0x1a1a1a, { metal: 0.6 }), 0, 0.01, 0.125 * s, this.head);
    // Subtle eyes so facing direction reads clearly.
    for (const sx of [-1, 1]) mk(sphereGeo(0.014 * s * headScale, 6), mat(0x111111), sx * 0.045 * s * headScale, 0.01, 0.12 * s * headScale, this.head);
    this.torso = torso;
    this.height = headY + 0.15 * s;
    this.phase = 0;
    this.blend = 0;
  }
  // speed in m/s; drives a simple procedural walk cycle.
  animate(dt, speed, t = performance.now() / 1000) {
    const moving = speed > 0.15;
    this.blend += ((moving ? 1 : 0) - this.blend) * Math.min(1, dt * 8);
    this.phase += dt * (2.2 + speed * 2.4);
    const swing = Math.sin(this.phase) * 0.55 * Math.min(1, speed / 2.5 + 0.3) * this.blend;
    this.legs[0].rotation.x = swing; this.legs[1].rotation.x = -swing;
    this.arms[0].rotation.x = -swing * 0.8; this.arms[1].rotation.x = swing * 0.8;
    const breathe = Math.sin(t * 1.6) * 0.008 * (1 - this.blend);
    this.body.position.y = Math.abs(Math.cos(this.phase)) * 0.035 * this.blend + breathe;
    this.arms[0].rotation.z = 0.04; this.arms[1].rotation.z = -0.04;
  }
}
