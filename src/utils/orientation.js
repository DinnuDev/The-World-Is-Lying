// Landscape-first presentation.
// 1) On a user gesture, try fullscreen + Screen Orientation lock (Android
//    Chrome, installed PWAs). 2) Where locking is unsupported (iOS Safari),
//    keep a landscape-composed game by rotating the root container while the
//    device is held in portrait — no blocking "rotate your phone" screen.
import { settings } from '../settings/settings.js';
import { bus } from '../core/events.js';

const coarse = () => matchMedia('(pointer: coarse)').matches;
let rotated = false;

export async function requestLandscape() {
  if (!coarse()) return;
  try {
    const el = document.documentElement;
    if (!document.fullscreenElement && el.requestFullscreen) await el.requestFullscreen({ navigationUI: 'hide' });
  } catch { /* fullscreen denied or unsupported: fine */ }
  try { await screen.orientation?.lock?.('landscape'); } catch { /* lock unsupported: CSS fallback below handles it */ }
  update();
}

export function isRotated() { return rotated; }

export function update() {
  const app = document.getElementById('app');
  const portrait = innerHeight > innerWidth;
  const want = portrait && coarse() && settings.values.rotatePortrait;
  if (want !== rotated) {
    rotated = want;
    app.classList.toggle('rotated', rotated);
  }
  // Short screens (including a rotated portrait phone, whose usable height is
  // its width) get the compact layout. Media queries can't see the rotation.
  const effH = rotated ? innerWidth : innerHeight;
  document.documentElement.classList.toggle('compact', effH <= 520);
  bus.emit('layout:changed', { rotated });
}

export function initOrientation(onResize) {
  const handler = () => { update(); onResize(); };
  addEventListener('resize', handler);
  screen.orientation?.addEventListener?.('change', handler);
  bus.on('settings:changed', ({ key }) => { if (key === 'rotatePortrait' || key === '*') handler(); });
  visualViewport?.addEventListener('resize', handler);
  update();
}
