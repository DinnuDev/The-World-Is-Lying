// Animated title background: the Calloway Building at dusk in the rain.
// One window keeps changing, but only while the camera has drifted away from it.
import * as THREE from 'three';
import { mat, boxGeo, planeGeo } from './materials.js';
import { texture } from './textures.js';
import { rng } from '../utils/math.js';

export class TitleScene {
  constructor() {
    const s = this.scene = new THREE.Scene();
    s.background = new THREE.Color(0x0d1117);
    s.fog = new THREE.Fog(0x0d1117, 12, 40);
    this.cam = new THREE.PerspectiveCamera(42, 16 / 9, 0.1, 100);
    this.t = 0;
    const R = rng(7);
    s.add(new THREE.HemisphereLight(0x5b6b80, 0x101010, 0.5));
    const moon = new THREE.DirectionalLight(0x9fb2c8, 0.4); moon.position.set(-5, 10, 8); s.add(moon);
    // Building facade
    const bw = 16, bh = 14;
    const facade = new THREE.Mesh(planeGeo(bw, bh), new THREE.MeshStandardMaterial({ map: texture('brick', { base: '#5a4038' }), roughness: 1 }));
    facade.material.map = facade.material.map.clone(); facade.material.map.repeat.set(6, 5); facade.material.map.needsUpdate = true;
    facade.position.set(0, bh / 2, 0); s.add(facade);
    this.windows = [];
    const lit = mat(0xffcf8a, { emissive: 0xffb866, emissiveIntensity: 1.1 });
    const dark = mat(0x1b2230, { rough: 0.2 });
    const frame = mat(0xd8d2c6);
    for (let row = 0; row < 5; row++) for (let col = 0; col < 6; col++) {
      const x = -6.25 + col * 2.5, y = 1.8 + row * 2.6;
      const on = R() < 0.4;
      const w = new THREE.Mesh(boxGeo(1.1, 1.4, 0.05), on ? lit : dark);
      w.position.set(x, y, 0.04); s.add(w);
      const f = new THREE.Mesh(boxGeo(1.25, 0.08, 0.12), frame); f.position.set(x, y - 0.74, 0.08); s.add(f);
      this.windows.push({ mesh: w, on, x, y });
    }
    // The window of 4C (fourth floor, third column) is the one that lies.
    this.special = this.windows.find((w) => w.y > 9 && w.y < 10 && Math.abs(w.x + 1.25) < 0.1) || this.windows[20];
    this.special.mesh.material = lit;
    this.figure = new THREE.Mesh(boxGeo(0.25, 0.7, 0.02), mat(0x1a1410));
    this.figure.position.set(this.special.x, this.special.y - 0.2, 0.08); s.add(this.figure);
    this.lights = [lit, dark];
    // Street and lamps
    const street = new THREE.Mesh(planeGeo(60, 30), new THREE.MeshStandardMaterial({ color: 0x1b2026, roughness: 0.25, metalness: 0.3 }));
    street.rotation.x = -Math.PI / 2; street.position.z = 10; s.add(street);
    for (const x of [-7, 4]) {
      const p = new THREE.Mesh(boxGeo(0.12, 4, 0.12), mat(0x222428)); p.position.set(x, 2, 5); s.add(p);
      const l = new THREE.PointLight(0xffc27a, 6, 10, 2); l.position.set(x, 3.9, 5); s.add(l);
      const b = new THREE.Mesh(boxGeo(0.3, 0.2, 0.3), mat(0xffe0b0, { emissive: 0xffc27a, emissiveIntensity: 1.5 })); b.position.set(x, 3.9, 5); s.add(b);
    }
    // Rain
    const N = 1400, pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) { pos[i * 3] = (R() - 0.5) * 30; pos[i * 3 + 1] = R() * 16; pos[i * 3 + 2] = R() * 14; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.rain = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0x9fb0c0, size: 0.04, transparent: true, opacity: 0.5 }));
    s.add(this.rain);
    this.wasVisible = true;
    this.state = 0;
  }
  setAspect(a) { this.cam.aspect = a; this.cam.updateProjectionMatrix(); }
  update(dt) {
    this.t += dt;
    const t = this.t;
    // Slow drift that eventually leaves the special window out of frame.
    this.cam.position.set(Math.sin(t * 0.05) * 6 + 2, 6 + Math.sin(t * 0.07) * 1.5, 15);
    this.cam.lookAt(Math.sin(t * 0.05 + 1.2) * 5 + 1, 7, 0);
    this.cam.updateMatrixWorld();
    const p = this.rain.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) { let y = p.getY(i) - dt * 9; if (y < 0) y += 16; p.setY(i, y); }
    p.needsUpdate = true;
    // Observation rule, even on the title screen.
    const v = new THREE.Vector3(this.special.x, this.special.y, 0).project(this.cam);
    const visible = Math.abs(v.x) < 1 && Math.abs(v.y) < 1;
    if (!visible && this.wasVisible) {
      this.state = (this.state + 1) % 3;
      this.special.mesh.material = this.state === 1 ? this.lights[1] : this.lights[0];
      this.figure.visible = this.state !== 2;
    }
    this.wasVisible = visible;
  }
}
