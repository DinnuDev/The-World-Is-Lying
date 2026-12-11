// Player settings: persisted in the meta store, applied through events.
import { bus } from '../core/events.js';
import { readMeta, writeMeta } from '../save/save.js';

export const DEFAULT_KEYS = {
  forward: 'KeyW', back: 'KeyS', left: 'KeyA', right: 'KeyD',
  run: 'ShiftLeft', interact: 'KeyE', journal: 'KeyJ', inventory: 'KeyI', pause: 'Escape',
};

export const DEFAULTS = {
  masterVolume: 0.8, musicOn: true, musicVolume: 0.6, sfxVolume: 0.8, dialogueVolume: 0.9, ambienceVolume: 0.7,
  brightness: 1, quality: 'auto', textSize: 1, subtitleSize: 1, uiScale: 1,
  cameraSensitivity: 1, invertY: false, reducedMotion: false, highContrast: false,
  captions: true, dyslexiaSpacing: false, rotatePortrait: true, touchControls: 'auto',
  textSpeed: 1, headBob: true, keys: { ...DEFAULT_KEYS },
};

class Settings {
  constructor() { this.values = structuredClone(DEFAULTS); }
  async load() {
    const stored = await readMeta('settings', null);
    if (stored) {
      this.values = { ...structuredClone(DEFAULTS), ...stored, keys: { ...DEFAULT_KEYS, ...(stored.keys || {}) } };
    }
    if (!stored && matchMedia('(prefers-reduced-motion: reduce)').matches) this.values.reducedMotion = true;
    this.apply();
  }
  get(k) { return this.values[k]; }
  set(k, v) {
    this.values[k] = v;
    this.apply();
    bus.emit('settings:changed', { key: k, value: v, values: this.values });
    clearTimeout(this._t);
    this._t = setTimeout(() => writeMeta('settings', this.values), 250);
  }
  reset() { this.values = structuredClone(DEFAULTS); this.apply(); bus.emit('settings:changed', { key: '*', values: this.values }); writeMeta('settings', this.values); }
  apply() {
    const r = document.documentElement.style;
    const v = this.values;
    r.setProperty('--text-scale', v.textSize);
    r.setProperty('--sub-scale', v.subtitleSize);
    r.setProperty('--ui-scale', v.uiScale);
    r.setProperty('--brightness', v.brightness);
    const app = document.getElementById('app');
    app.classList.toggle('reduced-motion', !!v.reducedMotion);
    app.classList.toggle('high-contrast', !!v.highContrast);
    app.classList.toggle('dyslexia-spacing', !!v.dyslexiaSpacing);
  }
}
export const settings = new Settings();
