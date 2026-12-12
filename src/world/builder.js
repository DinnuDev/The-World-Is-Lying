// Builds a playable location from declarative data (see data/chapters/*).
// Every element may carry a `when` condition; Location.refresh() re-evaluates
// them so the reality engine can revise rooms without rebuilding geometry.
import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { Collision } from './collision.js';
import { buildProp } from './props.js';
import { surface, mat, scaleUV, boxGeo } from '../rendering/materials.js';
import { Figure, LOOKS } from '../player/figure.js';

const WALL_T = 0.12;

function rectOf(r) {
  if (r.rect) return { x0: r.rect[0], z0: r.rect[1], x1: r.rect[2], z1: r.rect[3] };
  return { x0: r.x0, z0: r.z0, x1: r.x1, z1: r.z1 };
}

export class Location {
  constructor(def, opts) {
    this.def = def;
    this.id = def.id;
    this.group = new THREE.Group();
    this.collision = new Collision();
    this.entries = [];          // { cond, objects[], boxes[], lights[], interactables[], emitters[] }
    this.rooms = [];
    this.interactables = [];
    this.npcs = [];
    this.zones = [];
    this.emitters = [];
    this.objects = {};
    this.doors = [];
    this.mirrors = [];
    this.jambs = new Set();
    this.opts = opts;
    this.build();
  }

  entry(cond) { const e = { cond, objects: [], boxes: [], lights: [], interactables: [], emitters: [], npcs: [], active: true }; this.entries.push(e); return e; }

  add(obj, e) { this.group.add(obj); e.objects.push(obj); return obj; }
  addBox(b, e, wall = true) { const box = this.collision.add({ ...b, wall }); e.boxes.push(box); return box; }

  build() {
    const d = this.def;
    for (const r of d.rooms || []) this.buildRoom(r);
    for (const p of d.props || []) this.buildPropDef(p);
    for (const l of d.lights || []) this.buildLight(l);
    for (const n of d.npcs || []) this.buildNPC(n);
    for (const i of d.interactables || []) this.addInteractable(i, this.entry(i.when));
    for (const z of d.zones || []) this.zones.push({ ...z, ...rectOf(z), inside: false });
    for (const em of d.emitters || []) { const e = this.entry(em.when); e.emitters.push(em); this.emitters.push({ def: em, entry: e }); }
    for (const m of d.mirrors || []) this.buildMirror(m);
    for (const b of d.colliders || []) this.addBox(rectOf(b), this.entry(b.when), b.wall !== false);
    if (d.sky) this.buildSky(d.sky);
    if (d.rain) this.buildRain(d.rain);
    // Global light.
    const amb = d.ambient || { sky: 0xbfc8d0, ground: 0x3a3028, intensity: 0.6 };
    this.group.add(new THREE.HemisphereLight(amb.sky, amb.ground, amb.intensity));
    if (d.sun) {
      const s = new THREE.DirectionalLight(d.sun.color || 0xfff1dc, d.sun.intensity ?? 1);
      s.position.set(...(d.sun.pos || [6, 10, 4]));
      s.target.position.set(...(d.sun.target || [0, 0, 0]));
      s.castShadow = this.opts.shadows;
      s.shadow.mapSize.set(1024, 1024);
      const ext = d.sun.extent || 14;
      Object.assign(s.shadow.camera, { left: -ext, right: ext, top: ext, bottom: -ext, near: 0.5, far: 40 });
      s.shadow.bias = -0.0005; s.shadow.normalBias = 0.03;
      this.group.add(s, s.target);
    }
  }

  buildRoom(r) {
    const e = this.entry(r.when);
    const { x0, z0, x1, z1 } = rectOf(r);
    const h = r.h ?? 2.7;
    const by = r.y ?? 0;
    const room = { ...r, x0, z0, x1, z1, h, entry: e };
    this.rooms.push(room);
    const w = x1 - x0, dpt = z1 - z0;
    const tile = r.tile ?? 1.2;
    // Floor
    if (r.floor !== false) {
      const f = r.floor || { kind: 'wood' };
      const geo = scaleUV(new THREE.PlaneGeometry(w, dpt), w / (f.tile ?? 2), dpt / (f.tile ?? 2));
      const m = new THREE.Mesh(geo, f.color != null ? mat(f.color, { rough: 0.9 }) : surface(f.kind, f.opts || {}, { rough: f.rough ?? 0.8 }));
      m.rotation.x = -Math.PI / 2; m.position.set((x0 + x1) / 2, by, (z0 + z1) / 2); m.receiveShadow = true;
      this.add(m, e);
    }
    if (r.ceiling !== false && !r.exterior) {
      const geo = new THREE.PlaneGeometry(w, dpt);
      const m = new THREE.Mesh(geo, mat(r.ceiling ?? 0xd8d2c6, { rough: 1 }));
      m.rotation.x = Math.PI / 2; m.position.set((x0 + x1) / 2, by + h, (z0 + z1) / 2);
      this.add(m, e);
    }
    const wallMat = r.wall?.color != null ? mat(r.wall.color, { rough: 0.95 }) : surface(r.wall?.kind || 'plaster', r.wall?.opts || {}, { rough: 0.95 });
    const skirt = mat(r.skirting ?? 0xe8e4da, { rough: 0.6 });
    const open = new Set(r.open || []);
    for (const side of ['n', 's', 'w', 'e']) {
      if (open.has(side)) continue;
      const horiz = side === 'n' || side === 's';
      const a0 = horiz ? x0 : z0, a1 = horiz ? x1 : z1;
      const ops = (r.openings || []).filter((o) => o.side === side).map((o) => ({ ...o, w: o.w ?? 1, oh: o.h ?? 2.15 })).sort((a, b) => a.at - b.at);
      const segs = []; let cur = a0;
      for (const o of ops) { segs.push([cur, o.at - o.w / 2, 0, h]); segs.push([o.at - o.w / 2, o.at + o.w / 2, o.oh, h]); cur = o.at + o.w / 2; }
      segs.push([cur, a1, 0, h]);
      for (const [s0, s1, y0, y1] of segs) {
        const len = s1 - s0, hh = y1 - y0;
        if (len <= 0.001 || hh <= 0.001) continue;
        const geo = scaleUV(new THREE.PlaneGeometry(len, hh), len / tile, hh / tile);
        // Offset the UVs so patterns line up across segments.
        const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) + s0 / tile, uv.getY(i) + y0 / tile);
        const m = new THREE.Mesh(geo, wallMat); m.receiveShadow = true; m.castShadow = true;
        const mid = (s0 + s1) / 2, ym = by + (y0 + y1) / 2, inset = WALL_T / 2;
        if (side === 'n') { m.position.set(mid, ym, z0 + inset); }
        if (side === 's') { m.position.set(mid, ym, z1 - inset); m.rotation.y = Math.PI; }
        if (side === 'w') { m.position.set(x0 + inset, ym, mid); m.rotation.y = Math.PI / 2; }
        if (side === 'e') { m.position.set(x1 - inset, ym, mid); m.rotation.y = -Math.PI / 2; }
        this.add(m, e);
        if (y0 === 0) {
          // Skirting board and collider for full-height segments.
          const sk = new THREE.Mesh(boxGeo(1, 1, 1), skirt);
          sk.scale.set(horiz ? len : 0.03, 0.13, horiz ? 0.03 : len);
          sk.position.set(horiz ? mid : (side === 'w' ? x0 + inset + 0.01 : x1 - inset - 0.01), by + 0.065, horiz ? (side === 'n' ? z0 + inset + 0.015 : z1 - inset - 0.015) : mid);
          this.add(sk, e);
          const box = horiz
            ? { x0: s0, x1: s1, z0: side === 'n' ? z0 - 0.02 : z1 - WALL_T, z1: side === 'n' ? z0 + WALL_T : z1 + 0.02 }
            : { z0: s0, z1: s1, x0: side === 'w' ? x0 - 0.02 : x1 - WALL_T, x1: side === 'w' ? x0 + WALL_T : x1 + 0.02 };
          this.addBox(box, e, true);
        }
      }
      // Cornice along the top of interior walls.
      if (!r.exterior && r.cornice !== false && !r.open?.includes(side)) {
        const len = a1 - a0, cm = mat(r.cornice ?? 0xe6e1d6, { rough: 0.55 });
        const cn = new THREE.Mesh(boxGeo(1, 1, 1), cm);
        const off = WALL_T / 2 + 0.035;
        cn.scale.set(horiz ? len : 0.07, 0.09, horiz ? 0.07 : len);
        cn.position.set(horiz ? (a0 + a1) / 2 : (side === 'w' ? x0 + off : x1 - off), by + h - 0.045, horiz ? (side === 'n' ? z0 + off : z1 - off) : (a0 + a1) / 2);
        this.add(cn, e);
        const cn2 = new THREE.Mesh(boxGeo(1, 1, 1), cm);
        cn2.scale.set(horiz ? len : 0.035, 0.035, horiz ? 0.035 : len);
        cn2.position.set(horiz ? (a0 + a1) / 2 : (side === 'w' ? x0 + off + 0.05 : x1 - off - 0.05), by + h - 0.012, horiz ? (side === 'n' ? z0 + off + 0.05 : z1 - off - 0.05) : (a0 + a1) / 2);
        this.add(cn2, e);
      }
      // Door frames (jambs) cover the gap between neighbouring rooms' walls.
      for (const o of ops) {
        if (o.frame === false) continue;
        const key = `${horiz ? o.at.toFixed(2) : (side === 'w' ? x0 : x1).toFixed(2)}:${horiz ? (side === 'n' ? z0 : z1).toFixed(2) : o.at.toFixed(2)}`;
        if (this.jambs.has(key)) continue;
        this.jambs.add(key);
        const fm = mat(r.frame ?? 0xe8e4da, { rough: 0.6 });
        const edge = horiz ? (side === 'n' ? z0 : z1) : (side === 'w' ? x0 : x1);
        const depth = WALL_T * 2 + 0.06;
        for (const sgn of [-1, 1]) {
          const jm = new THREE.Mesh(boxGeo(1, 1, 1), fm);
          const c = o.at + sgn * (o.w / 2 + 0.03);
          if (horiz) { jm.scale.set(0.07, o.oh, depth); jm.position.set(c, by + o.oh / 2, edge); } else { jm.scale.set(depth, o.oh, 0.07); jm.position.set(edge, by + o.oh / 2, c); }
          jm.castShadow = true; this.add(jm, e);
        }
        const top = new THREE.Mesh(boxGeo(1, 1, 1), fm);
        if (horiz) { top.scale.set(o.w + 0.13, 0.07, depth); top.position.set(o.at, by + o.oh, edge); } else { top.scale.set(depth, 0.07, o.w + 0.13); top.position.set(edge, by + o.oh, o.at); }
        this.add(top, e);
      }
    }
  }

  buildPropDef(p) {
    const e = this.entry(p.when);
    const res = buildProp(p);
    this.add(res.obj, e);
    res.obj.traverse((o) => { if (o.isMesh) { o.castShadow = o.castShadow && this.opts.shadows; } });
    if (p.id) this.objects[p.id] = { obj: res.obj, parts: res.parts || {}, def: p };
    if (res.foot && p.collide !== false) {
      const rot = Math.round(((p.rot || 0) % 360 + 360) % 360 / 90) % 2;
      const [fw, fd] = rot ? [res.foot[1], res.foot[0]] : res.foot;
      const pad = p.pad ?? 0;
      this.addBox({ x0: p.x - fw / 2 - pad, x1: p.x + fw / 2 + pad, z0: p.z - fd / 2 - pad, z1: p.z + fd / 2 + pad }, e, !!p.blocksView);
    }
    if (p.type === 'door') {
      const door = { def: p, pivot: res.parts.pivot, openAmt: p.open || 0, box: null, entry: e };
      // Closed doors block movement and sight.
      const w = p.w || 0.9, horiz = Math.round(((p.rot || 0) % 180 + 180) % 180) === 0;
      door.box = this.addBox(horiz ? { x0: p.x - w / 2, x1: p.x + w / 2, z0: p.z - 0.08, z1: p.z + 0.08 } : { x0: p.x - 0.08, x1: p.x + 0.08, z0: p.z - w / 2, z1: p.z + w / 2 }, e, true);
      this.doors.push(door);
    }
    if (p.interact) this.addInteractable({ x: p.x, z: p.z, ...p.interact, id: p.interact.id || p.id }, e);
  }

  buildLight(l) {
    if (l.minor && this.opts.low) return;
    const e = this.entry(l.when);
    let light;
    if (l.type === 'spot') {
      light = new THREE.SpotLight(l.color ?? 0xffe2b8, l.intensity ?? 8, l.distance ?? 10, l.angle ?? 0.7, 0.5, 2);
      light.position.set(l.x, l.y ?? 2.5, l.z);
      light.target.position.set(l.tx ?? l.x, 0, l.tz ?? l.z);
      this.add(light.target, e);
    } else {
      light = new THREE.PointLight(l.color ?? 0xffd9a8, l.intensity ?? 6, l.distance ?? 8, 2);
      light.position.set(l.x, l.y ?? 2.4, l.z);
    }
    light.castShadow = false;
    this.add(light, e); e.lights.push(light);
    if (l.fixture) {
      const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.17, 0.13, 14, 1, true), mat(0xc9bba0, { emissive: l.color ?? 0xffd9a8, emissiveIntensity: 0.22, side: THREE.DoubleSide }));
      shade.position.set(l.x, (l.y ?? 2.4) + 0.08, l.z);
      this.add(shade, e);
    }
    if (l.id) this.objects[l.id] = { obj: light, def: l };
  }

  buildNPC(n) {
    const e = this.entry(n.when);
    const fig = new Figure(LOOKS[n.look] || LOOKS.stranger);
    fig.root.position.set(n.x, n.y ?? 0, n.z);
    fig.root.rotation.y = ((n.rot || 0) * Math.PI) / 180;
    this.add(fig.root, e);
    const npc = { def: n, fig, baseRot: fig.root.rotation.y, entry: e };
    this.npcs.push(npc); e.npcs.push(npc);
    this.addBox({ x0: n.x - 0.25, x1: n.x + 0.25, z0: n.z - 0.25, z1: n.z + 0.25 }, e, false);
    if (n.talk) this.addInteractable({ id: `talk_${n.id}`, x: n.x, z: n.z, y: fig.height * 0.85, r: 1.6, label: 'Talk', name: n.name, actions: n.talk, facing: true, when: n.talkWhen }, e);
    this.objects[n.id] = { obj: fig.root, fig, def: n };
  }

  buildMirror(m) {
    const e = this.entry(m.when);
    const res = this.opts.mirrorRes || 512;
    const geo = new THREE.PlaneGeometry(m.w || 0.6, m.h || 1.5);
    const refl = new Reflector(geo, { textureWidth: res, textureHeight: Math.round(res * ((m.h || 1.5) / (m.w || 0.6))), color: 0xb8c0c4, multisample: 0 });
    refl.position.set(m.x, m.y ?? 1.1, m.z);
    refl.rotation.y = ((m.rot || 0) * Math.PI) / 180;
    const frame = new THREE.Mesh(boxGeo((m.w || 0.6) + 0.08, (m.h || 1.5) + 0.08, 0.03), mat(0x2a2622, { rough: 0.5 }));
    frame.position.copy(refl.position); frame.rotation.copy(refl.rotation); frame.translateZ(-0.02);
    const parent = m.attach ? this.objects[m.attach]?.parts?.pivot : null;
    if (parent) { parent.add(refl, frame); e.objects.push(refl, frame); } else { this.add(refl, e); this.add(frame, e); }
    // Objects flagged reflectOnly are visible only inside the reflection.
    const orig = refl.onBeforeRender;
    refl.onBeforeRender = (renderer, scene, camera, ...rest) => {
      const hidden = [];
      for (const o of this.reflectOnly || []) if (o.userData.reflectAllowed !== false) { hidden.push([o, o.visible]); o.visible = true; }
      orig.call(refl, renderer, scene, camera, ...rest);
      for (const [o, v] of hidden) o.visible = v;
    };
    this.mirrors.push(refl);
    if (m.id) this.objects[m.id] = { obj: refl, def: m };
  }

  addInteractable(i, e) {
    const it = { ...i, y: i.y ?? 1, r: i.r ?? 1.3, onceFlag: i.once, entry: e, active: true };
    this.interactables.push(it); e.interactables.push(it);
    return it;
  }

  // Re-evaluate all conditions. Returns true if anything changed.
  refresh(evalCond) {
    this.evalCond = evalCond;
    let changed = false;
    for (const e of this.entries) {
      const on = evalCond(e.cond);
      if (on === e.active) continue;
      e.active = on; changed = true;
      for (const o of e.objects) o.visible = on;
      for (const b of e.boxes) b.enabled = on;
      for (const i of e.interactables) i.active = on;
    }
    for (const door of this.doors) {
      const isOpen = door.def.openWhen ? evalCond(door.def.openWhen) : !!door.def.open;
      door.target = isOpen ? 1 : 0;
      if (door.box) door.box.enabled = door.entry.active && !isOpen;
    }
    return changed;
  }

  activeEmitters() { return this.emitters.filter((x) => x.entry.active).map((x) => x.def); }

  // Floor height (ramps and raised floors). Default is 0.
  heightAt(x, z) {
    for (const r of this.def.ramps || []) {
      const [x0, z0, x1, z1] = r.rect;
      if (x < x0 || x > x1 || z < z0 || z > z1) continue;
      if (r.when && !this.evalCond?.(r.when)) continue;
      const t = r.axis === 'x' ? (x - x0) / (x1 - x0) : (z1 - z) / (z1 - z0);
      return r.y0 + (r.y1 - r.y0) * t;
    }
    return 0;
  }

  roomAt(x, z) {
    for (const r of this.rooms) if (r.entry.active && x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1) return r;
    return null;
  }

  // Gradient sky dome for exterior locations (not fogged, so it stays clear).
  buildSky({ top = 0x6d7f90, horizon = 0xc4ccd2, center = [0, 0, 0] }) {
    const g = new THREE.SphereGeometry(90, 24, 12);
    const col = []; const a = new THREE.Color(top), b = new THREE.Color(horizon), c = new THREE.Color();
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) { const t = Math.max(0, pos.getY(i) / 90); c.copy(b).lerp(a, Math.pow(t, 0.6)); col.push(c.r, c.g, c.b); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
    m.position.set(...center); m.renderOrder = -1;
    this.group.add(m);
  }
  // Light rain: streaks recycled inside a box that follows the camera.
  buildRain({ count = 900, area = 18, height = 10, color = 0xc8d2dc } = {}) {
    const n = this.opts.low ? Math.round(count * 0.4) : count;
    const pos = new Float32Array(n * 6);
    this.rainSeeds = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { this.rainSeeds[i * 3] = Math.random() * area - area / 2; this.rainSeeds[i * 3 + 1] = Math.random() * height; this.rainSeeds[i * 3 + 2] = Math.random() * area - area / 2; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.rain = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.35, depthWrite: false }));
    this.rain.frustumCulled = false; this.rainArea = area; this.rainH = height;
    this.group.add(this.rain);
  }
  updateRain(dt, cx, cz) {
    if (!this.rain) return;
    const p = this.rain.geometry.attributes.position.array, sd = this.rainSeeds, A = this.rainArea, H = this.rainH;
    for (let i = 0; i < sd.length / 3; i++) {
      sd[i * 3 + 1] -= dt * 9; if (sd[i * 3 + 1] < 0) sd[i * 3 + 1] += H;
      let x = sd[i * 3] + cx, z = sd[i * 3 + 2] + cz;
      x = cx + ((((x - cx) + A / 2) % A) + A) % A - A / 2; z = cz + ((((z - cz) + A / 2) % A) + A) % A - A / 2;
      const y = sd[i * 3 + 1];
      p.set([x, y, z, x - 0.03, y + 0.35, z], i * 6);
    }
    this.rain.geometry.attributes.position.needsUpdate = true;
  }

  update(dt, cam) {
    if (cam) this.updateRain(dt, cam.x, cam.z);
    for (const door of this.doors) {
      const t = door.target ?? 0;
      if (Math.abs(door.openAmt - t) > 0.001) {
        door.openAmt += Math.sign(t - door.openAmt) * Math.min(Math.abs(t - door.openAmt), dt * 1.6);
        door.pivot.rotation.y = -door.openAmt * Math.PI * 0.5 * (door.def.swing ?? 1);
      }
    }
  }

  dispose() {
    this.group.traverse((o) => {
      if (o.isReflector) { o.getRenderTarget?.().dispose(); o.dispose?.(); }
      if (o.geometry && !o.geometry.parameters?.shared) o.geometry.dispose?.();
    });
    this.group.removeFromParent();
  }
}
