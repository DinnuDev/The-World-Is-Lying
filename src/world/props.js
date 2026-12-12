// Procedural prop factory. Every prop is built from shared primitives and the
// material library, with a footprint used for collision. Props are original,
// low-poly, and readable from the third-person camera.
import * as THREE from 'three';
import { mat, boxGeo, roundBoxGeo, cylGeo, sphereGeo, planeGeo, texMat, PALETTE as P, surface } from '../rendering/materials.js';
import { textTexture, paintTexture } from '../rendering/textures.js';

function box(g, w, h, d, m, x = 0, y = 0, z = 0, cast = true) {
  // Textured faces (screens, labels) keep sharp boxes so their UVs stay exact.
  const mesh = new THREE.Mesh(m.map ? boxGeo(w, h, d) : roundBoxGeo(w, h, d), m);
  mesh.position.set(x, y, z);
  mesh.castShadow = cast; mesh.receiveShadow = true;
  g.add(mesh);
  return mesh;
}
function cyl(g, rt, rb, h, m, x = 0, y = 0, z = 0, seg = 20) {
  const mesh = new THREE.Mesh(cylGeo(rt, rb, h, seg), m);
  mesh.position.set(x, y, z); mesh.castShadow = true; mesh.receiveShadow = true;
  g.add(mesh); return mesh;
}
function plane(g, w, h, m, x, y, z, ry = 0, rx = 0) {
  const mesh = new THREE.Mesh(planeGeo(w, h), m);
  mesh.position.set(x, y, z); mesh.rotation.set(rx, ry, 0);
  g.add(mesh); return mesh;
}

// Clock face painted with a specific time — clocks are puzzle clues, so the
// time shown must be exact and legible.
export function clockFace(hh, mm, { bg = '#efe9dc', fg = '#1d1b18', key = '' } = {}) {
  return paintTexture(`clock:${hh}:${mm}:${bg}:${key}`, 256, 256, (x, w) => {
    x.fillStyle = '#2a2622'; x.fillRect(0, 0, w, w);
    x.fillStyle = bg; x.beginPath(); x.arc(128, 128, 120, 0, 7); x.fill();
    x.strokeStyle = fg; x.lineWidth = 4; x.beginPath(); x.arc(128, 128, 120, 0, 7); x.stroke();
    x.fillStyle = fg; x.font = '28px Georgia'; x.textAlign = 'center'; x.textBaseline = 'middle';
    for (let i = 1; i <= 12; i++) { const a = (i / 12) * Math.PI * 2; x.fillText(String(i), 128 + Math.sin(a) * 92, 128 - Math.cos(a) * 92); }
    const ha = ((hh % 12) + mm / 60) / 12 * Math.PI * 2, ma = mm / 60 * Math.PI * 2;
    x.lineCap = 'round';
    x.lineWidth = 9; x.beginPath(); x.moveTo(128, 128); x.lineTo(128 + Math.sin(ha) * 55, 128 - Math.cos(ha) * 55); x.stroke();
    x.lineWidth = 5; x.beginPath(); x.moveTo(128, 128); x.lineTo(128 + Math.sin(ma) * 85, 128 - Math.cos(ma) * 85); x.stroke();
    x.beginPath(); x.arc(128, 128, 7, 0, 7); x.fill();
  });
}

export const PROPS = {
  block({ w = 1, h = 1, d = 1, color = P.concrete }) {
    const g = new THREE.Group(); box(g, w, h, d, mat(color), 0, h / 2, 0); return { obj: g, foot: [w, d] };
  },
  bed({ color = 0x6f7f8c }) {
    const g = new THREE.Group();
    box(g, 1.5, 0.3, 2.1, mat(P.woodDark), 0, 0.2, 0);
    box(g, 1.45, 0.2, 2.0, mat(0xe8e2d6), 0, 0.45, 0.02);
    box(g, 1.47, 0.08, 1.3, mat(color), 0, 0.58, 0.35);
    box(g, 0.55, 0.12, 0.35, mat(0xf0ece4), -0.35, 0.6, -0.75);
    box(g, 0.55, 0.12, 0.35, mat(0xf0ece4), 0.35, 0.6, -0.75);
    box(g, 1.6, 0.9, 0.08, mat(P.woodDark), 0, 0.5, -1.06);
    return { obj: g, foot: [1.6, 2.2] };
  },
  bunkbed({ color1 = 0x8a5a44, color2 = 0x5d7380 }) {
    const g = new THREE.Group();
    const w = mat(P.woodLight);
    for (const [x, z] of [[-0.48, -1], [0.48, -1], [-0.48, 1], [0.48, 1]]) box(g, 0.08, 1.8, 0.08, w, x, 0.9, z);
    for (const y of [0.3, 1.3]) {
      box(g, 1.0, 0.1, 2.05, w, 0, y, 0);
      box(g, 0.92, 0.12, 1.95, mat(0xe8e2d6), 0, y + 0.11, 0);
      box(g, 0.94, 0.05, 1.2, mat(y < 1 ? color2 : color1), 0, y + 0.2, 0.35);
    }
    box(g, 1.0, 0.08, 0.06, w, 0, 1.75, -1);
    for (let i = 0; i < 4; i++) box(g, 0.05, 0.05, 0.5, w, 0.53, 0.5 + i * 0.32, 0.6);
    return { obj: g, foot: [1.05, 2.1] };
  },
  table({ w = 1.2, d = 0.8, h = 0.76, color = P.wood, legs = true }) {
    const g = new THREE.Group();
    box(g, w, 0.05, d, mat(color, { rough: 0.6 }), 0, h, 0);
    if (legs) for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, 0.05, h, 0.05, mat(color), sx * (w / 2 - 0.06), h / 2, sz * (d / 2 - 0.06));
    return { obj: g, foot: [w, d] };
  },
  chair({ color = P.wood }) {
    const g = new THREE.Group(); const m = mat(color);
    box(g, 0.44, 0.05, 0.44, m, 0, 0.45, 0);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, 0.04, 0.45, 0.04, m, sx * 0.19, 0.225, sz * 0.19);
    box(g, 0.44, 0.5, 0.04, m, 0, 0.72, -0.2);
    return { obj: g, foot: [0.46, 0.46] };
  },
  sofa({ color = 0x5f6f66, w = 2 }) {
    const g = new THREE.Group(); const m = mat(color, { rough: 1 });
    box(g, w, 0.4, 0.85, m, 0, 0.25, 0);
    box(g, w, 0.5, 0.2, m, 0, 0.6, -0.33);
    box(g, 0.18, 0.55, 0.85, m, -w / 2 + 0.09, 0.4, 0); box(g, 0.18, 0.55, 0.85, m, w / 2 - 0.09, 0.4, 0);
    box(g, w / 2 - 0.2, 0.12, 0.6, mat(color + 0x080808, { rough: 1 }), -w / 4 + 0.05, 0.5, 0.05);
    box(g, w / 2 - 0.2, 0.12, 0.6, mat(color + 0x080808, { rough: 1 }), w / 4 - 0.05, 0.5, 0.05);
    return { obj: g, foot: [w, 0.9] };
  },
  armchair({ color = 0x8a5a44 }) { const r = PROPS.sofa({ color, w: 0.95 }); return { obj: r.obj, foot: [0.95, 0.9] }; },
  tv({ screen = null }) {
    const g = new THREE.Group();
    box(g, 1.1, 0.5, 0.45, mat(P.woodDark), 0, 0.25, 0);
    box(g, 0.95, 0.6, 0.12, mat(P.black, { rough: 0.4 }), 0, 0.83, 0);
    const scr = plane(g, 0.85, 0.5, screen ? texMat(screen, { emissive: true }) : mat(0x101214, { rough: 0.2 }), 0, 0.83, 0.062);
    scr.name = 'screen';
    return { obj: g, foot: [1.1, 0.5], parts: { screen: scr } };
  },
  wallClock({ hh = 7, mm = 12, y = 1.9 }) {
    const g = new THREE.Group();
    cyl(g, 0.2, 0.2, 0.05, mat(P.woodDark), 0, y, 0.025, 24).rotation.x = Math.PI / 2;
    const face = plane(g, 0.34, 0.34, texMat(clockFace(hh, mm)), 0, y, 0.052);
    face.name = 'face';
    return { obj: g, foot: null, parts: { face } };
  },
  alarmClock({ hh = 7, mm = 12 }) {
    const g = new THREE.Group();
    box(g, 0.16, 0.12, 0.07, mat(P.crimson, { rough: 0.5 }), 0, 0.06, 0);
    const face = plane(g, 0.1, 0.1, texMat(clockFace(hh, mm)), 0, 0.065, 0.036); face.name = 'face';
    for (const sx of [-1, 1]) cyl(g, 0.025, 0.025, 0.02, mat(P.brass, { metal: 0.6, rough: 0.4 }), sx * 0.05, 0.135, 0, 10);
    return { obj: g, foot: null, parts: { face } };
  },
  nightstand({ color = P.wood }) {
    const g = new THREE.Group();
    box(g, 0.5, 0.55, 0.42, mat(color), 0, 0.275, 0);
    box(g, 0.44, 0.16, 0.02, mat(color + 0x101010), 0, 0.4, 0.215);
    box(g, 0.08, 0.02, 0.03, mat(P.brass, { metal: 0.7, rough: 0.3 }), 0, 0.4, 0.235);
    return { obj: g, foot: [0.5, 0.42] };
  },
  lamp({ y = 0, shade = 0xe8d6b0, standing = true }) {
    const g = new THREE.Group();
    const h = standing ? 1.5 : 0.45;
    cyl(g, 0.14, 0.16, 0.04, mat(P.charcoal), 0, y + 0.02, 0);
    cyl(g, 0.015, 0.015, h, mat(P.brass, { metal: 0.6 }), 0, y + h / 2, 0, 6);
    const s = cyl(g, 0.14, 0.2, 0.24, mat(shade, { emissive: 0xffc98a, emissiveIntensity: 0.55 }), 0, y + h + 0.05, 0, 16);
    s.castShadow = false;
    return { obj: g, foot: standing ? [0.3, 0.3] : null };
  },
  fridge() {
    const g = new THREE.Group();
    box(g, 0.68, 1.75, 0.65, mat(0xdcd8cc, { rough: 0.35 }), 0, 0.875, 0);
    box(g, 0.02, 0.4, 0.04, mat(P.steel, { metal: 0.8, rough: 0.3 }), 0.28, 1.2, 0.34);
    box(g, 0.68, 0.01, 0.01, mat(0x8f8a80), 0, 1.15, 0.33);
    return { obj: g, foot: [0.7, 0.66] };
  },
  counter({ w = 2, sink = false, stove = false }) {
    const g = new THREE.Group();
    box(g, w, 0.86, 0.6, mat(0x5b6b62), 0, 0.43, 0);
    box(g, w + 0.02, 0.04, 0.62, mat(0xcfc8b8, { rough: 0.4 }), 0, 0.88, 0);
    for (let i = 0; i < Math.round(w / 0.6); i++) box(g, 0.08, 0.02, 0.02, mat(P.steel, { metal: 0.7 }), -w / 2 + 0.3 + i * 0.6, 0.75, 0.31);
    if (sink) { box(g, 0.5, 0.05, 0.4, mat(P.steel, { metal: 0.7, rough: 0.25 }), -w / 4, 0.885, 0); cyl(g, 0.015, 0.015, 0.25, mat(P.steel, { metal: 0.8 }), -w / 4, 1.0, -0.22, 6); }
    if (stove) for (const [x, z] of [[0.15, -0.12], [0.45, -0.12], [0.15, 0.14], [0.45, 0.14]]) cyl(g, 0.09, 0.09, 0.01, mat(0x1d1f22), w / 4 + x - 0.3, 0.905, z, 16);
    return { obj: g, foot: [w, 0.6] };
  },
  bathtub() {
    const g = new THREE.Group();
    box(g, 0.8, 0.55, 1.7, mat(0xf0eee8, { rough: 0.3 }), 0, 0.275, 0);
    box(g, 0.62, 0.05, 1.5, mat(0xc6d4da, { rough: 0.1 }), 0, 0.5, 0);
    return { obj: g, foot: [0.8, 1.7] };
  },
  basin() {
    const g = new THREE.Group();
    cyl(g, 0.08, 0.1, 0.8, mat(0xf0eee8, { rough: 0.3 }), 0, 0.4, 0);
    box(g, 0.55, 0.12, 0.42, mat(0xf0eee8, { rough: 0.3 }), 0, 0.84, 0);
    return { obj: g, foot: [0.55, 0.42] };
  },
  toilet() {
    const g = new THREE.Group(); const m = mat(0xf0eee8, { rough: 0.3 });
    box(g, 0.38, 0.4, 0.5, m, 0, 0.2, 0.05); box(g, 0.42, 0.4, 0.18, m, 0, 0.6, -0.2);
    return { obj: g, foot: [0.42, 0.65] };
  },
  bookshelf({ w = 1, h = 1.9, seed = 1 }) {
    const g = new THREE.Group(); const m = mat(P.woodDark);
    box(g, w, h, 0.05, m, 0, h / 2, -0.15);
    box(g, 0.04, h, 0.32, m, -w / 2, h / 2, 0); box(g, 0.04, h, 0.32, m, w / 2, h / 2, 0);
    const cols = [0x7a3b33, 0x34465a, 0x5d6b4f, 0x8c7a5a, 0x4c3f5a, 0xb5a588];
    let s = seed;
    for (let i = 0; i < 5; i++) {
      const y = 0.05 + i * (h / 5);
      box(g, w, 0.03, 0.32, m, 0, y, 0);
      let x = -w / 2 + 0.05;
      while (x < w / 2 - 0.08) {
        s = (s * 9301 + 49297) % 233280; const r = s / 233280;
        const bw = 0.03 + r * 0.04, bh = h / 5 * (0.6 + r * 0.3);
        if (r > 0.12) box(g, bw, bh, 0.22, mat(cols[(s >> 3) % cols.length]), x + bw / 2, y + bh / 2 + 0.015, 0, false);
        x += bw + 0.005;
      }
    }
    return { obj: g, foot: [w, 0.34] };
  },
  wardrobe({ color = P.wood }) {
    const g = new THREE.Group();
    box(g, 1.1, 2.0, 0.58, mat(color), 0, 1.0, 0);
    box(g, 0.005, 1.9, 0.01, mat(0x2a1e15), 0, 1.0, 0.295);
    for (const sx of [-1, 1]) box(g, 0.02, 0.12, 0.03, mat(P.brass, { metal: 0.7 }), sx * 0.06, 1.05, 0.3);
    return { obj: g, foot: [1.1, 0.6] };
  },
  coatRack({ pegs = 4, empty = [] }) {
    const g = new THREE.Group();
    box(g, 0.9, 0.08, 0.03, mat(P.woodDark), 0, 1.65, 0.015);
    const coats = [0x2a2d31, 0x7c5a3a, 0x3d4a3f, 0x6a2f2a];
    for (let i = 0; i < pegs; i++) {
      const x = -0.33 + i * 0.22;
      cyl(g, 0.012, 0.012, 0.08, mat(P.brass, { metal: 0.6 }), x, 1.63, 0.06, 6).rotation.x = Math.PI / 2;
      if (!empty.includes(i)) box(g, 0.2, 0.75, 0.1, mat(coats[i % coats.length], { rough: 1 }), x, 1.24, 0.09);
    }
    return { obj: g, foot: null };
  },
  rug({ w = 2, d = 1.4, color = 0x7a4a3c }) {
    const g = new THREE.Group();
    const m = new THREE.Mesh(planeGeo(w, d), mat(color, { rough: 1 }));
    m.rotation.x = -Math.PI / 2; m.position.y = 0.006; m.receiveShadow = true; g.add(m);
    const b = new THREE.Mesh(planeGeo(w - 0.2, d - 0.2), mat(color + 0x181008, { rough: 1 }));
    b.rotation.x = -Math.PI / 2; b.position.y = 0.008; b.receiveShadow = true; g.add(b);
    return { obj: g, foot: null };
  },
  plant() {
    const g = new THREE.Group();
    cyl(g, 0.16, 0.12, 0.3, mat(0x9a5a3a), 0, 0.15, 0);
    for (let i = 0; i < 7; i++) { const l = new THREE.Mesh(sphereGeo(0.16, 6), mat(P.green, { flat: true })); l.position.set(Math.sin(i * 2.4) * 0.12, 0.45 + (i % 3) * 0.12, Math.cos(i * 2.4) * 0.12); l.scale.set(0.7, 1.3, 0.7); l.castShadow = true; g.add(l); }
    return { obj: g, foot: [0.35, 0.35] };
  },
  phone() {
    const g = new THREE.Group();
    box(g, 0.22, 0.07, 0.18, mat(0xd8cfb9, { rough: 0.5 }), 0, 0.035, 0);
    box(g, 0.24, 0.05, 0.06, mat(0xd8cfb9, { rough: 0.5 }), 0, 0.09, 0);
    return { obj: g, foot: null };
  },
  sideTable({ color = P.wood }) { const r = PROPS.table({ w: 0.5, d: 0.45, h: 0.62, color }); return r; },
  newspaper({ tex }) {
    const g = new THREE.Group();
    const m = new THREE.Mesh(planeGeo(0.42, 0.3), texMat(tex, { rough: 0.95 }));
    m.rotation.x = -Math.PI / 2; m.position.y = 0.004; m.receiveShadow = true; g.add(m);
    return { obj: g, foot: null };
  },
  paperProp({ w = 0.21, d = 0.28, color = 0xf2efe6 }) {
    const g = new THREE.Group();
    const m = new THREE.Mesh(planeGeo(w, d), mat(color, { rough: 1 }));
    m.rotation.x = -Math.PI / 2; m.position.y = 0.004; g.add(m);
    return { obj: g, foot: null };
  },
  frame({ w = 0.4, h = 0.3, tex = null, color = P.woodDark }) {
    const g = new THREE.Group();
    box(g, w + 0.06, h + 0.06, 0.03, mat(color), 0, 0, 0.015, false);
    const p = plane(g, w, h, tex ? texMat(tex) : mat(0x777777), 0, 0, 0.032); p.name = 'picture';
    return { obj: g, foot: null, parts: { picture: p } };
  },
  sign({ tex, w = 1, h = 0.5, emissive = false }) {
    const g = new THREE.Group();
    plane(g, w, h, texMat(tex, { emissive }), 0, 0, 0.01);
    return { obj: g, foot: null };
  },
  window({ w = 1.2, h = 1.3, night = false, curtain = null }) {
    const g = new THREE.Group();
    const glassTex = paintTexture(`window:${night}`, 128, 128, (x, W, H) => {
      const gr = x.createLinearGradient(0, 0, 0, H);
      if (night) { gr.addColorStop(0, '#1a2330'); gr.addColorStop(1, '#2b3442'); } else { gr.addColorStop(0, '#9fb0bf'); gr.addColorStop(1, '#c7cfd3'); }
      x.fillStyle = gr; x.fillRect(0, 0, W, H);
      x.strokeStyle = 'rgba(255,255,255,0.25)';
      for (let i = 0; i < 40; i++) { const xx = (i * 37) % W, yy = (i * 53) % H; x.beginPath(); x.moveTo(xx, yy); x.lineTo(xx + 1, yy + 8); x.stroke(); }
      x.fillStyle = night ? 'rgba(216,163,90,0.6)' : 'rgba(60,70,80,0.5)';
      for (let i = 0; i < 6; i++) x.fillRect(10 + i * 20, H * 0.55 + (i % 2) * 10, 10, 6);
    });
    const glass = plane(g, w, h, texMat(glassTex, { emissive: true }), 0, 0, 0.005);
    glass.material.color = new THREE.Color(night ? 0x8090a0 : 0xd0d8de);
    const fm = mat(0xe8e4da, { rough: 0.6 });
    box(g, w + 0.1, 0.06, 0.08, fm, 0, h / 2, 0.02, false); box(g, w + 0.1, 0.08, 0.14, fm, 0, -h / 2, 0.05, false);
    box(g, 0.06, h, 0.08, fm, -w / 2, 0, 0.02, false); box(g, 0.06, h, 0.08, fm, w / 2, 0, 0.02, false);
    box(g, 0.04, h, 0.05, fm, 0, 0, 0.02, false); box(g, w, 0.04, 0.05, fm, 0, 0, 0.02, false);
    // Curtains (interior windows): two soft folded panels and a rail.
    if (curtain != null) {
      const cm = mat(curtain, { rough: 1, side: THREE.DoubleSide });
      const folds = (cx) => { const pg = new THREE.PlaneGeometry(w * 0.32, h + 0.35, 8, 1); const pp = pg.attributes.position; for (let i = 0; i < pp.count; i++) pp.setZ(i, Math.sin(pp.getX(i) / (w * 0.32) * Math.PI * 6) * 0.025); pg.computeVertexNormals(); const m = new THREE.Mesh(pg, cm); m.position.set(cx, -0.08, 0.1); m.castShadow = true; g.add(m); };
      folds(-w / 2 - 0.02); folds(w / 2 + 0.02);
      cyl(g, 0.015, 0.015, w + 0.7, mat(P.brass, { metal: 0.7, rough: 0.35 }), 0, h / 2 + 0.12, 0.1, 8).rotation.z = Math.PI / 2;
    }
    return { obj: g, foot: null };
  },
  // ---- Street furniture and dressing
  awning({ w = 3, d = 1.1, color = 0x7a1f1a, stripe = 0xece7dd }) {
    const g = new THREE.Group();
    const t = paintTexture(`awning:${color}:${stripe}`, 128, 32, (x, W, H) => { for (let i = 0; i < 8; i++) { x.fillStyle = `#${(i % 2 ? stripe : color).toString(16).padStart(6, '0')}`; x.fillRect(i * W / 8, 0, W / 8, H); } });
    const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.9, side: THREE.DoubleSide });
    const top = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m); top.rotation.x = -Math.PI / 2 + 0.38; top.position.set(0, -0.2, d / 2 - 0.05); top.castShadow = true; g.add(top);
    const val = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.22), m); val.position.set(0, -0.52, d * 0.92); g.add(val);
    return { obj: g, foot: null };
  },
  bin({ color = 0x2d3a32 }) {
    const g = new THREE.Group(); const m = mat(color, { rough: 0.5, metal: 0.3 });
    cyl(g, 0.24, 0.21, 0.85, m, 0, 0.425, 0, 18); cyl(g, 0.26, 0.26, 0.05, m, 0, 0.87, 0, 18);
    for (const y of [0.25, 0.6]) cyl(g, 0.245, 0.245, 0.03, mat(0x1d2621, { rough: 0.5 }), 0, y, 0, 18);
    return { obj: g, foot: [0.5, 0.5] };
  },
  bollard({ color = 0x1d1f21 }) {
    const g = new THREE.Group(); const m = mat(color, { rough: 0.4, metal: 0.4 });
    cyl(g, 0.08, 0.1, 0.9, m, 0, 0.45, 0, 16); const cap = new THREE.Mesh(sphereGeo(0.085, 14), m); cap.position.set(0, 0.92, 0); g.add(cap);
    cyl(g, 0.105, 0.105, 0.04, mat(P.brass, { metal: 0.7, rough: 0.4 }), 0, 0.75, 0, 16);
    return { obj: g, foot: [0.22, 0.22] };
  },
  puddle({ w = 1.4, d = 0.9 }) {
    const g = new THREE.Group();
    const geo = new THREE.CircleGeometry(0.5, 28); const pp = geo.attributes.position;
    for (let i = 1; i < pp.count; i++) { const a = Math.atan2(pp.getY(i), pp.getX(i)); const k = 1 + Math.sin(a * 3 + w) * 0.12 + Math.sin(a * 5) * 0.06; pp.setXY(i, pp.getX(i) * k, pp.getY(i) * k); }
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0x161b20, roughness: 0.12, metalness: 0, envMapIntensity: 0.5, transparent: true, opacity: 0.75 }));
    m.rotation.x = -Math.PI / 2; m.scale.set(w, d, 1); m.position.y = 0.012; g.add(m);
    return { obj: g, foot: null };
  },
  planter({ w = 0.9, color = 0x6b4a31, leaves = 0x4f6a3a }) {
    const g = new THREE.Group();
    box(g, w, 0.45, 0.4, mat(color, { rough: 0.8 }), 0, 0.225, 0);
    const lm = mat(leaves, { rough: 0.9 });
    for (let i = 0; i < 7; i++) { const l = new THREE.Mesh(sphereGeo(0.13 + (i % 3) * 0.03, 12), lm); l.position.set(-w / 2 + 0.1 + i * (w - 0.2) / 6, 0.5 + (i % 2) * 0.06, (i % 3 - 1) * 0.08); l.castShadow = true; g.add(l); }
    for (let i = 0; i < 4; i++) { const f = new THREE.Mesh(sphereGeo(0.035, 8), mat([0xb4372f, 0xe0b440, 0xece7dd][i % 3], { rough: 0.7 })); f.position.set(-w / 2 + 0.2 + i * (w - 0.4) / 3, 0.66, 0.08); g.add(f); }
    return { obj: g, foot: [w, 0.42] };
  },
  pictureFrame({ w = 0.5, h = 0.4, color = P.woodDark, art = 0 }) {
    const g = new THREE.Group();
    const t = paintTexture(`art:${art}`, 128, 100, (x, W, H) => {
      const pal = [['#6f8a5a', '#a9c0d0', '#d9cfb0'], ['#5f7383', '#c7cdd2', '#8a6a58'], ['#8a3b33', '#d6c7a8', '#3f2c1f'], ['#3a5a6a', '#e0d6c4', '#9a7650']][art % 4];
      x.fillStyle = pal[1]; x.fillRect(0, 0, W, H); x.fillStyle = pal[0]; x.fillRect(0, H * 0.55, W, H * 0.45);
      x.fillStyle = pal[2]; x.beginPath(); x.moveTo(0, H * 0.6); x.quadraticCurveTo(W * 0.4, H * 0.3, W, H * 0.62); x.lineTo(W, H); x.lineTo(0, H); x.fill();
    });
    box(g, w + 0.08, h + 0.08, 0.035, mat(color, { rough: 0.5 }), 0, 0, 0.0175, false);
    box(g, w, h, 0.01, mat(0xf2eee6, { rough: 0.9 }), 0, 0, 0.035, false);
    plane(g, w * 0.8, h * 0.78, texMat(t), 0, 0, 0.041);
    return { obj: g, foot: null };
  },
  door({ color = 0x5a3a28, w = 0.9, h = 2.05, open = 0, number = null }) {
    const g = new THREE.Group();
    const frame = mat(0xe8e4da, { rough: 0.6 });
    box(g, 0.08, h + 0.06, 0.16, frame, -w / 2 - 0.04, (h + 0.06) / 2, 0, false);
    box(g, 0.08, h + 0.06, 0.16, frame, w / 2 + 0.04, (h + 0.06) / 2, 0, false);
    box(g, w + 0.16, 0.08, 0.16, frame, 0, h + 0.04, 0, false);
    const pivot = new THREE.Group(); pivot.position.set(-w / 2, 0, 0); g.add(pivot);
    const leaf = box(pivot, w, h, 0.05, mat(color, { rough: 0.7 }), w / 2, h / 2, 0);
    box(pivot, w - 0.2, h * 0.38, 0.01, mat(color + 0x0a0a0a, { rough: 0.7 }), w / 2, h * 0.7, 0.03, false);
    box(pivot, w - 0.2, h * 0.38, 0.01, mat(color + 0x0a0a0a, { rough: 0.7 }), w / 2, h * 0.27, 0.03, false);
    const knob = new THREE.Mesh(sphereGeo(0.035, 8), mat(P.brass, { metal: 0.8, rough: 0.3 }));
    knob.position.set(w - 0.1, 1.0, 0.06); pivot.add(knob);
    if (number) {
      const t = textTexture(number, { w: 128, h: 64, bg: null, fg: '#c9a76a', size: 44, font: 'Georgia' });
      const n = new THREE.Mesh(planeGeo(0.18, 0.09), texMat(t, { transparent: true })); n.position.set(w / 2, 1.6, 0.03); pivot.add(n);
    }
    pivot.rotation.y = -open * Math.PI * 0.5;
    leaf.name = 'leaf';
    return { obj: g, foot: null, parts: { pivot } };
  },
  mailboxes({ labels = [] }) {
    const g = new THREE.Group();
    box(g, 1.2, 0.7, 0.2, mat(P.brass, { metal: 0.5, rough: 0.5 }), 0, 1.3, 0.1);
    labels.forEach((l, i) => {
      const col = i % 2, row = Math.floor(i / 2);
      const t = textTexture(l, { w: 256, h: 64, bg: '#efe9dc', fg: '#2a2622', size: 30 });
      plane(g, 0.42, 0.1, texMat(t), -0.27 + col * 0.54, 1.52 - row * 0.2, 0.205);
    });
    return { obj: g, foot: null };
  },
  stairs({ w = 1.2, steps = 8, rise = 0.18, run = 0.28, down = false, color = 0x6b6760 }) {
    const g = new THREE.Group(); const m = mat(color, { rough: 0.9 });
    for (let i = 0; i < steps; i++) {
      const y = down ? -rise * (i + 1) : rise * i;
      box(g, w, rise, run, m, 0, y + rise / 2, -i * run - run / 2);
    }
    return { obj: g, foot: null };
  },
  railing({ len = 2 }) {
    const g = new THREE.Group(); const m = mat(P.charcoal, { metal: 0.5, rough: 0.5 });
    box(g, 0.05, 0.05, len, m, 0, 1.0, 0);
    for (let i = 0; i <= len / 0.25; i++) box(g, 0.02, 1.0, 0.02, m, 0, 0.5, -len / 2 + i * 0.25);
    return { obj: g, foot: [0.1, len] };
  },
  lamppost({ on = true }) {
    const g = new THREE.Group(); const m = mat(P.charcoal, { metal: 0.4, rough: 0.6 });
    cyl(g, 0.06, 0.09, 4, m, 0, 2, 0, 8);
    box(g, 0.6, 0.05, 0.05, m, 0.28, 3.95, 0);
    cyl(g, 0.12, 0.18, 0.18, mat(0xf3d9a4, on ? { emissive: 0xffc77a, emissiveIntensity: 1.2 } : {}), 0.55, 3.86, 0, 10);
    return { obj: g, foot: [0.2, 0.2] };
  },
  bench() {
    const g = new THREE.Group(); const w = mat(P.woodLight), m = mat(P.charcoal);
    box(g, 1.6, 0.05, 0.4, w, 0, 0.45, 0); box(g, 1.6, 0.3, 0.04, w, 0, 0.7, -0.2);
    for (const sx of [-0.7, 0.7]) box(g, 0.05, 0.45, 0.4, m, sx, 0.225, 0);
    return { obj: g, foot: [1.6, 0.45] };
  },
  boxes() {
    const g = new THREE.Group(); const m = mat(0xa58a63, { rough: 1 });
    box(g, 0.5, 0.4, 0.4, m, 0, 0.2, 0); box(g, 0.4, 0.3, 0.35, m, 0.05, 0.55, 0.02).rotation.y = 0.3;
    return { obj: g, foot: [0.5, 0.42] };
  },
  radiator() {
    const g = new THREE.Group(); const m = mat(0xe6e1d6, { rough: 0.5 });
    for (let i = 0; i < 10; i++) box(g, 0.06, 0.6, 0.1, m, -0.36 + i * 0.08, 0.45, 0);
    return { obj: g, foot: [0.8, 0.12] };
  },
  mug({ color = 0xe8e2d6, chipped = false }) {
    const g = new THREE.Group();
    cyl(g, 0.04, 0.035, 0.09, mat(color, { rough: 0.4 }), 0, 0.045, 0, 12);
    if (chipped) box(g, 0.02, 0.015, 0.01, mat(0x6b6359), 0.035, 0.085, 0, false);
    return { obj: g, foot: null };
  },
  cabinet({ w = 0.6, h = 0.7, color = 0xe6e1d6 }) {
    const g = new THREE.Group(); box(g, w, h, 0.15, mat(color, { rough: 0.5 }), 0, 0, 0.075); return { obj: g, foot: null };
  },
  tramStopSign({ text = 'LINDEN ST' }) {
    const g = new THREE.Group(); const m = mat(P.charcoal, { metal: 0.4 });
    cyl(g, 0.04, 0.04, 2.6, m, 0, 1.3, 0, 8);
    const t = textTexture([{ text: 'TRAM', size: 34, weight: 'bold' }, { text, size: 44 }], { w: 256, h: 192, bg: '#1d3a4a', fg: '#ece7dd', font: 'Helvetica, Arial', size: 44 });
    const s = new THREE.Mesh(new THREE.CircleGeometry(0.32, 24), texMat(t)); s.position.set(0, 2.5, 0.05); g.add(s);
    const s2 = s.clone(); s2.rotation.y = Math.PI; s2.position.z = 0.03; g.add(s2);
    return { obj: g, foot: [0.15, 0.15] };
  },
  // A free-standing wall section (used for walls that reality can remove).
  wallPanel({ w = 1.2, h = 2.7, kind = 'plaster', opts = {}, tile = 1.2, color = null }) {
    const g = new THREE.Group();
    const geo = new THREE.PlaneGeometry(w, h);
    const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / tile, uv.getY(i) * h / tile);
    const m = new THREE.Mesh(geo, color != null ? mat(color, { side: THREE.DoubleSide }) : surface(kind, opts, { side: THREE.DoubleSide, rough: 0.95 }));
    m.position.y = h / 2; m.receiveShadow = true; m.castShadow = true; g.add(m);
    box(g, w, 0.1, 0.03, mat(0xe8e4da, { rough: 0.6 }), 0, 0.05, 0.02);
    return { obj: g, foot: [w, 0.14] };
  },
  floorPlane({ w = 1, d = 1, kind = 'tile', opts = {} }) {
    const g = new THREE.Group();
    const geo = new THREE.PlaneGeometry(w, d);
    const m = new THREE.Mesh(geo, surface(kind, opts)); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; g.add(m);
    return { obj: g, foot: null };
  },
};

export function buildProp(def) {
  const fn = PROPS[def.type];
  if (!fn) throw new Error(`Unknown prop type: ${def.type}`);
  const res = fn(def);
  res.obj.position.set(def.x || 0, def.y || 0, def.z || 0);
  res.obj.rotation.y = ((def.rot || 0) * Math.PI) / 180;
  return res;
}
