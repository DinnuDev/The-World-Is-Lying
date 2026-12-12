// Unified input: keyboard, mouse, touch (virtual joystick + look pad +
// buttons) and gamepad all feed the same small state object.
import { settings } from '../settings/settings.js';
import { bus } from '../core/events.js';
import { h } from '../utils/dom.js';

const FIXED = { ArrowUp: 'forward', ArrowDown: 'back', ArrowLeft: 'left', ArrowRight: 'right', ShiftRight: 'run', Enter: 'interact', Space: 'interact', Tab: 'journal', KeyP: 'pause' };

class Input {
  constructor() {
    this.down = new Set();
    this.move = { x: 0, y: 0 };
    this.look = { dx: 0, dy: 0 };
    this.queue = new Set();
    this.enabled = false;
    this.touchMove = { x: 0, y: 0, active: false };
    this.runToggle = false;
    this.mouseLook = false;
    this.lastDevice = matchMedia('(pointer: coarse)').matches ? 'touch' : 'keyboard';
    this.gpPrev = {};
  }

  attach(canvas) {
    this.canvas = canvas;
    addEventListener('keydown', (e) => this.onKey(e, true));
    addEventListener('keyup', (e) => this.onKey(e, false));
    addEventListener('blur', () => { this.down.clear(); });
    canvas.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch') return;
      this.mouseLook = true; this.lastX = e.clientX; this.lastY = e.clientY;
      canvas.setPointerCapture(e.pointerId);
      this.setDevice('keyboard');
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!this.mouseLook || e.pointerType === 'touch') return;
      this.look.dx += (e.clientX - this.lastX); this.look.dy += (e.clientY - this.lastY);
      this.lastX = e.clientX; this.lastY = e.clientY;
    });
    const end = (e) => { if (e.pointerType !== 'touch') this.mouseLook = false; };
    canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    addEventListener('gamepadconnected', () => bus.emit('toast', { kind: 'info', title: 'Controller connected', text: 'Left stick moves, right stick looks, A interacts.' }));
  }

  setDevice(d) { if (this.lastDevice !== d) { this.lastDevice = d; bus.emit('input:device', d); } }

  actionFor(code) {
    const keys = settings.values.keys;
    for (const [a, k] of Object.entries(keys)) if (k === code) return a;
    if (code === 'ShiftLeft' || code === 'ShiftRight') return 'run';
    return FIXED[code] || null;
  }

  onKey(e, isDown) {
    if (e.target && /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
    if (bus.capturingKey) return;
    const a = this.actionFor(e.code);
    this.setDevice('keyboard');
    if (!a) return;
    if (['forward', 'back', 'left', 'right', 'run'].includes(a)) {
      if (isDown) this.down.add(a); else this.down.delete(a);
      if (this.enabled) e.preventDefault();
    } else if (isDown && !e.repeat) {
      bus.emit('input:action', a);
      if (this.enabled) this.queue.add(a);
      if (a !== 'pause') e.preventDefault();
    }
  }

  consume(a) { const has = this.queue.has(a); this.queue.delete(a); return has; }
  clearQueue() { this.queue.clear(); }

  // Called once per frame; returns the merged move vector and look delta.
  poll() {
    let x = 0, y = 0;
    if (this.down.has('left')) x -= 1; if (this.down.has('right')) x += 1;
    if (this.down.has('forward')) y += 1; if (this.down.has('back')) y -= 1;
    let run = this.down.has('run');
    if (this.touchMove.active) { x = this.touchMove.x; y = this.touchMove.y; run = this.runToggle || Math.hypot(x, y) > 0.95; }
    // Gamepad
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const gp of pads) {
      if (!gp) continue;
      const dz = (v) => (Math.abs(v) < 0.18 ? 0 : v);
      const lx = dz(gp.axes[0] || 0), ly = dz(gp.axes[1] || 0), rx = dz(gp.axes[2] || 0), ry = dz(gp.axes[3] || 0);
      if (lx || ly) { x = lx; y = -ly; this.setDevice('gamepad'); }
      if (rx || ry) { this.look.dx += rx * 14; this.look.dy += ry * 10; this.setDevice('gamepad'); }
      const btn = (i) => !!gp.buttons[i]?.pressed;
      if (btn(1) || btn(10) || btn(6)) run = true;
      const edges = { 0: 'interact', 9: 'pause', 3: 'journal', 2: 'inventory' };
      for (const [i, a] of Object.entries(edges)) {
        const p = btn(+i), k = `${gp.index}:${i}`;
        if (p && !this.gpPrev[k]) { bus.emit('input:action', a); if (this.enabled) this.queue.add(a); this.setDevice('gamepad'); }
        this.gpPrev[k] = p;
      }
    }
    const len = Math.hypot(x, y);
    if (len > 1) { x /= len; y /= len; }
    this.move.x = x; this.move.y = y; this.run = run;
    const sens = settings.values.cameraSensitivity;
    const out = { dx: this.look.dx * sens, dy: this.look.dy * sens * (settings.values.invertY ? -1 : 1) };
    this.look.dx = 0; this.look.dy = 0;
    return out;
  }
}

export const input = new Input();

// ---------------------------------------------------------------------------
// Touch controls: dynamic joystick on the left, look pad on the right,
// and large action buttons. Works in the CSS-rotated portrait fallback by
// remapping deltas into the game's landscape frame.
export class TouchControls {
  constructor(root, isRotated) {
    this.isRotated = isRotated;
    this.el = h('div.touch',
      this.moveZone = h('div.zone-move'),
      this.lookZone = h('div.zone-look'),
      this.stick = h('div.stick', this.knob = h('div.knob')),
      this.btnInteract = h('button.tbtn.interact', { 'aria-label': 'Interact' }, 'Use'),
      this.btnRun = h('button.tbtn.run', { 'aria-label': 'Run toggle', 'aria-pressed': 'false' }, 'Run'),
    );
    root.append(this.el);
    this.stick.style.left = '18%'; this.stick.style.top = '72%';
    this.bindMove(); this.bindLook();
    const tap = (el, fn) => el.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); fn(); });
    tap(this.btnInteract, () => { bus.emit('input:action', 'interact'); input.queue.add('interact'); });
    tap(this.btnRun, () => { input.runToggle = !input.runToggle; this.btnRun.classList.toggle('on', input.runToggle); this.btnRun.setAttribute('aria-pressed', String(input.runToggle)); });
    this.updateVisibility();
    bus.on('settings:changed', () => this.updateVisibility());
    bus.on('input:device', () => this.updateVisibility());
  }
  updateVisibility() {
    const mode = settings.values.touchControls;
    const show = mode === 'on' || (mode === 'auto' && (input.lastDevice === 'touch' || matchMedia('(pointer: coarse)').matches) && input.lastDevice !== 'gamepad' && input.lastDevice !== 'keyboard');
    this.el.classList.toggle('off', !show);
    document.getElementById('app').classList.toggle('is-touch', show);
  }
  setVisible(v) { this.el.style.visibility = v ? '' : 'hidden'; }
  // The big button names what it will do (Talk, Open, Read...).
  setReady(it) { this.btnInteract.classList.toggle('ready', !!it); const t = it ? (it.label || 'Use') : 'Use'; if (this.btnInteract.textContent !== t) this.btnInteract.textContent = t; }
  local(e) {
    // Convert client coordinates into the (possibly rotated) app frame.
    const app = document.getElementById('app');
    if (!this.isRotated()) return { x: e.clientX, y: e.clientY, w: app.clientWidth, h: app.clientHeight };
    return { x: e.clientY, y: innerWidth - e.clientX, w: app.clientWidth, h: app.clientHeight };
  }
  bindMove() {
    let id = null, ox = 0, oy = 0;
    const R = 52;
    this.moveZone.addEventListener('pointerdown', (e) => {
      if (id !== null) return;
      id = e.pointerId; this.moveZone.setPointerCapture(id);
      const p = this.local(e); ox = p.x; oy = p.y;
      this.stick.style.left = `${p.x}px`; this.stick.style.top = `${p.y}px`;
      this.stick.classList.add('active'); input.touchMove.active = true; input.setDevice('touch');
    });
    this.moveZone.addEventListener('pointermove', (e) => {
      if (e.pointerId !== id) return;
      const p = this.local(e);
      let dx = p.x - ox, dy = p.y - oy; const len = Math.hypot(dx, dy);
      if (len > R) { dx = dx / len * R; dy = dy / len * R; }
      this.knob.style.transform = `translate(${dx}px, ${dy}px)`;
      input.touchMove.x = dx / R; input.touchMove.y = -dy / R;
    });
    const end = (e) => {
      if (e.pointerId !== id) return;
      id = null; this.knob.style.transform = ''; this.stick.classList.remove('active');
      input.touchMove.active = false; input.touchMove.x = 0; input.touchMove.y = 0;
    };
    this.moveZone.addEventListener('pointerup', end); this.moveZone.addEventListener('pointercancel', end);
  }
  bindLook() {
    let id = null, lx = 0, ly = 0;
    this.lookZone.addEventListener('pointerdown', (e) => { if (id !== null) return; id = e.pointerId; this.lookZone.setPointerCapture(id); const p = this.local(e); lx = p.x; ly = p.y; input.setDevice('touch'); });
    this.lookZone.addEventListener('pointermove', (e) => {
      if (e.pointerId !== id) return;
      const p = this.local(e);
      input.look.dx += (p.x - lx) * 1.6; input.look.dy += (p.y - ly) * 1.6; lx = p.x; ly = p.y;
    });
    const end = (e) => { if (e.pointerId === id) id = null; };
    this.lookZone.addEventListener('pointerup', end); this.lookZone.addEventListener('pointercancel', end);
  }
}
