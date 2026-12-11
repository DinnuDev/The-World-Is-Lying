// UI manager: owns the DOM overlay, the HUD, toasts, overlays stack and the
// shared modal widgets (documents, memories, puzzles, dialogue).
import { h, clear, wait } from '../utils/dom.js';
import { bus } from '../core/events.js';
import { audio } from '../audio/audio.js';
import { settings } from '../settings/settings.js';
import { HUD } from './hud.js';
import { DialogueUI } from './dialogueUI.js';
import { renderDocument } from './documentUI.js';
import { PuzzleUI } from './puzzleUI.js';

export class UIManager {
  constructor(root) {
    this.root = root;
    this.stack = [];
    this.toasts = h('div.toasts.passthrough');
    this.fadeEl = h('div.fade');
    this.hud = new HUD(this);
    this.dialogue = new DialogueUI(this);
    this.puzzleUI = new PuzzleUI(this);
    root.append(this.hud.el, this.toasts, this.fadeEl);
    this.hud.hide();
    bus.on('toast', (t) => this.toast(t));
    addEventListener('keydown', (e) => this.onKey(e));
    bus.on('input:action', (a) => this.onPadAction(a));
  }

  toast({ kind = 'info', title, text = '' }) {
    const label = { info: 'Note', journal: 'Journal', memory: 'Memory', item: 'Inventory', error: 'Problem', achievement: 'Achievement' }[kind] || 'Note';
    const el = h(`div.toast.t-${kind}`, h('span.t-kind', label), h('div', h('strong', title)), text ? h('div', text) : null);
    this.toasts.append(el);
    while (this.toasts.children.length > 4) this.toasts.firstChild.remove();
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 320); }, kind === 'error' ? 7000 : 4200);
  }

  // ---- overlay stack ----------------------------------------------------
  push(el, { onClose = null, closable = true } = {}) {
    const layer = { el, onClose, closable, prevFocus: document.activeElement };
    this.stack.push(layer);
    this.root.append(el);
    requestAnimationFrame(() => { const f = el.querySelector('[autofocus], button:not([disabled]), [tabindex="0"]'); f?.focus({ preventScroll: true }); });
    bus.emit('ui:stack', this.stack.length);
    return layer;
  }
  pop(layer = this.stack[this.stack.length - 1]) {
    if (!layer) return;
    const i = this.stack.indexOf(layer);
    if (i < 0) return;
    this.stack.splice(i, 1);
    layer.el.remove();
    layer.onClose?.();
    layer.prevFocus?.focus?.({ preventScroll: true });
    bus.emit('ui:stack', this.stack.length);
  }
  popAll() { while (this.stack.length) this.pop(); }
  get top() { return this.stack[this.stack.length - 1]; }

  onKey(e) {
    if (bus.capturingKey) return;
    const top = this.top;
    if (top && (e.code === 'Escape' || e.code === settings.values.keys.pause) && top.closable) {
      e.preventDefault(); e.stopPropagation(); audio.sfx('uiBack'); this.pop(top); return;
    }
    // Arrow-key focus navigation inside menus and overlays.
    const scope = top?.el || this.menuEl;
    if (scope && (e.code === 'ArrowDown' || e.code === 'ArrowUp') && !this.dialogue.open_) {
      const items = [...scope.querySelectorAll('button:not([disabled]), input, select')].filter((x) => x.offsetParent);
      if (!items.length) return;
      const idx = items.indexOf(document.activeElement);
      const next = e.code === 'ArrowDown' ? (idx + 1) % items.length : (idx - 1 + items.length) % items.length;
      items[next].focus(); e.preventDefault();
    }
  }
  onPadAction(a) {
    if (!this.top && !this.menuEl) return;
    if (a === 'pause' && this.top?.closable) this.pop();
  }

  async fade(out, ms = 700) {
    this.fadeEl.style.transitionDuration = `${ms}ms`;
    this.fadeEl.classList.toggle('on', out);
    await wait(ms);
  }

  // ---- documents --------------------------------------------------------
  openDocument(doc, game) {
    return new Promise((resolve) => {
      const close = h('button.btn.doc-close', { onclick: () => this.pop(layer) }, 'Close');
      const body = renderDocument(doc, game);
      const wrap = h('div.overlay', { role: 'dialog', 'aria-label': doc.title || 'Document', onclick: (e) => { if (e.target === wrap) this.pop(layer); } }, h('div.doc', close, body));
      const layer = this.push(wrap, { onClose: resolve });
    });
  }

  // ---- memories ---------------------------------------------------------
  showMemory(m) {
    return new Promise((resolve) => {
      const lines = m.scene.map((t, i) => h('p', { style: { animationDelay: `${0.4 + i * 1.1}s` } }, t));
      const btn = h('button.btn.primary', { style: { animationDelay: `${0.6 + lines.length * 1.1}s` } }, 'Remember');
      const el = h('div.overlay.memory-view', { role: 'dialog', 'aria-label': `Memory: ${m.title}` },
        h('div.memory-inner', h('div.label', 'Memory recovered'), h('h2', m.title), ...lines, btn));
      const layer = this.push(el, { onClose: resolve });
      btn.onclick = () => this.pop(layer);
    });
  }

  openPuzzle(def, rec, api) { return this.puzzleUI.open(def, rec, api); }

  chapterCard(ch, { cont = true } = {}) {
    return new Promise((resolve) => {
      const btn = h('button.btn.primary', 'Begin');
      const el = h('div.chapter-card', h('div.num', `Chapter ${ch.number}`), h('div.name', ch.title), h('div.sub', ch.subtitle || ''), cont ? h('div.cont', btn) : null);
      this.root.append(el);
      const done = () => { el.remove(); resolve(); };
      btn.onclick = () => { audio.sfx('ui'); done(); };
      btn.focus();
      if (!cont) setTimeout(done, 3500);
    });
  }

  clearScreens() { clear(this.root); this.root.append(this.hud.el, this.toasts, this.fadeEl); this.stack = []; }
}
