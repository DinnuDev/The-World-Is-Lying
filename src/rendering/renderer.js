// WebGL renderer setup, quality tiers and adaptive resolution.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { bus } from '../core/events.js';
import { settings } from '../settings/settings.js';

const QUALITY = {
  low: { maxRatio: 0.85, shadows: false, antialias: false, mirrorRes: 256 },
  medium: { maxRatio: 1.25, shadows: false, antialias: true, mirrorRes: 512 },
  high: { maxRatio: 2, shadows: true, antialias: true, mirrorRes: 1024 },
};

export function detectQuality() {
  const mem = navigator.deviceMemory || 4;
  const cores = navigator.hardwareConcurrency || 4;
  const coarse = matchMedia('(pointer: coarse)').matches;
  if (coarse && (mem <= 3 || cores <= 4)) return 'low';
  if (coarse) return 'medium';
  return mem >= 8 && cores >= 8 ? 'high' : 'medium';
}

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.tierName = settings.get('quality') === 'auto' ? detectQuality() : settings.get('quality');
    this.tier = QUALITY[this.tierName];
    this.r = new THREE.WebGLRenderer({ canvas, antialias: this.tier.antialias, powerPreference: 'high-performance', stencil: false });
    this.r.outputColorSpace = THREE.SRGBColorSpace;
    this.r.toneMapping = THREE.ACESFilmicToneMapping;
    this.r.toneMappingExposure = 1.08;
    this.r.shadowMap.enabled = this.tier.shadows;
    this.r.shadowMap.type = THREE.PCFSoftShadowMap;
    this.scale = 1;
    this.frameTimes = [];
    this.lastAdapt = 0;
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); bus.emit('toast', { kind: 'error', title: 'Graphics reset', text: 'The graphics context was lost. Restoring…' }); });
    canvas.addEventListener('webglcontextrestored', () => bus.emit('renderer:restored'));
    bus.on('settings:changed', ({ key }) => { if (key === 'quality' || key === '*') this.applyQuality(); });
    this.resize();
  }
  applyQuality() {
    this.tierName = settings.get('quality') === 'auto' ? detectQuality() : settings.get('quality');
    this.tier = QUALITY[this.tierName];
    this.r.shadowMap.enabled = this.tier.shadows;
    this.scale = 1;
    this.resize();
    bus.emit('quality:changed', this.tierName);
  }
  size() {
    const app = document.getElementById('app');
    return { w: app.clientWidth || innerWidth, h: app.clientHeight || innerHeight };
  }
  resize() {
    const { w, h } = this.size();
    const ratio = Math.min(devicePixelRatio || 1, this.tier.maxRatio) * this.scale;
    this.r.setPixelRatio(Math.max(0.5, ratio));
    this.r.setSize(w, h, false);
    this.w = w; this.h = h;
    bus.emit('renderer:resize', { w, h });
  }
  // Called every frame with the frame duration; lowers resolution when slow.
  adapt(dtMs, now) {
    this.frameTimes.push(dtMs);
    if (this.frameTimes.length > 90) this.frameTimes.shift();
    if (now - this.lastAdapt < 2500 || this.frameTimes.length < 60) return;
    const avg = this.frameTimes.reduce((a, b) => a + b, 0) / this.frameTimes.length;
    if (avg > 26 && this.scale > 0.55) { this.scale = Math.max(0.55, this.scale - 0.15); this.lastAdapt = now; this.resize(); }
    else if (avg < 15 && this.scale < 1) { this.scale = Math.min(1, this.scale + 0.1); this.lastAdapt = now; this.resize(); }
  }
  // A soft studio environment map: gives every material gentle reflections and
  // bounce light, so surfaces read as wood, cloth, metal and tile instead of
  // flat colour. Generated once, procedurally (no image files).
  environment() {
    if (!this.env) { const pm = new THREE.PMREMGenerator(this.r); this.env = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose(); }
    return this.env;
  }
  render(scene, camera) { this.r.render(scene, camera); }
}
