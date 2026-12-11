// Application bootstrap.
import { settings } from './settings/settings.js';
import { db } from './save/db.js';
import { Game } from './core/game.js';
import { initOrientation } from './utils/orientation.js';
import { audio } from './audio/audio.js';
import { bus } from './core/events.js';

const bootEl = document.getElementById('boot');
const bar = document.getElementById('boot-progress');
const msg = document.getElementById('boot-msg');
const step = (p, m) => { bar.style.width = `${p}%`; if (m) msg.textContent = m; };

function fail(err) {
  console.error(err);
  msg.textContent = 'This browser could not start the game.';
  const d = document.createElement('p');
  d.style.cssText = 'max-width:40ch;margin:0 auto;color:#9aa1a8;font-size:0.85rem;line-height:1.5';
  d.textContent = /WebGL/i.test(String(err)) ? 'WebGL is unavailable or disabled. Try another browser, or enable hardware acceleration.' : String(err.message || err);
  bootEl.append(d);
}

async function boot() {
  step(10, 'Reading settings');
  const storage = await db.init();
  await settings.load();
  step(40, 'Preparing the city');
  const canvas = document.getElementById('view');
  const test = document.createElement('canvas');
  if (!(test.getContext('webgl2') || test.getContext('webgl'))) throw new Error('WebGL unavailable');
  const game = new Game({ canvas, uiRoot: document.getElementById('ui'), storageMode: storage });
  window.__game = game; // handy for debugging and automated QA
  initOrientation(() => game.renderer.resize());
  step(80, 'Almost');
  await game.init();
  step(100);
  document.getElementById('app').classList.remove('booting');
  bootEl.classList.add('done');
  setTimeout(() => bootEl.remove(), 700);
  // First user gesture unlocks audio (browser autoplay policy).
  const unlock = () => { audio.unlock(); audio.setMusic('title'); audio.setAmbience('title'); removeEventListener('pointerdown', unlock); removeEventListener('keydown', unlock); };
  addEventListener('pointerdown', unlock); addEventListener('keydown', unlock);
  if (storage === 'memory') bus.emit('toast', { kind: 'error', title: 'Saving unavailable', text: 'This browser is blocking storage (private mode?). You can play, but progress won\'t survive closing the tab.' });
  registerSW();
}

function registerSW() {
  if (!('serviceWorker' in navigator) || location.protocol === 'file:') return;
  navigator.serviceWorker.register('./service-worker.js').then((reg) => {
    reg.addEventListener('updatefound', () => {
      const nw = reg.installing;
      nw?.addEventListener('statechange', () => {
        if (nw.state === 'installed' && navigator.serviceWorker.controller) {
          bus.emit('toast', { kind: 'info', title: 'Update ready', text: 'A new version has been downloaded. It will be used next time you open the game.' });
        }
      });
    });
  }).catch((e) => console.warn('[sw] registration failed', e));
}

boot().catch(fail);
