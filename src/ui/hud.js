// Minimal in-game HUD: objective, contextual prompt, captions, thoughts,
// reality-state indicator, quick buttons and save indicator.
import { h } from '../utils/dom.js';
import { bus } from '../core/events.js';
import { input } from '../controls/input.js';
import { settings } from '../settings/settings.js';

const ICON = {
  journal: '<svg viewBox="0 0 24 24"><path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/></svg>',
  bag: '<svg viewBox="0 0 24 24"><path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
  pause: '<svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg>',
};

function keyName(code) {
  return code.replace(/^Key/, '').replace(/^Digit/, '').replace('ShiftLeft', 'Shift').replace('Escape', 'Esc');
}

export class HUD {
  constructor(ui) {
    this.ui = ui;
    this.el = h('div.hud',
      h('div.vignette'),
      this.flash = h('div.shift-flash'),
      this.obj = h('div.objective', h('div.label', 'Objective'), this.objText = h('div.text')),
      this.reality = h('div.reality.hidden'),
      this.promptEl = h('div.prompt', this.promptKey = h('span.kbd', 'E'), this.promptVerb = h('span.verb'), this.promptName = h('span.name')),
      this.cap = h('div.caption'),
      this.thoughtEl = h('div.thought'),
      this.saving = h('div.saving', 'Saving'),
      this.buttons = h('div.hud-buttons',
        this.bJournal = h('button', { 'aria-label': 'Journal', title: 'Journal (J)', html: ICON.journal, onclick: () => bus.emit('hud:open', 'journal') }),
        h('button', { 'aria-label': 'Inventory', title: 'Inventory (I)', html: ICON.bag, onclick: () => bus.emit('hud:open', 'inventory') }),
        h('button', { 'aria-label': 'Pause', title: 'Pause (Esc)', html: ICON.pause, onclick: () => bus.emit('hud:open', 'pause') }),
      ),
    );
    // The prompt itself is a button: tap or click it to use the thing it names.
    this.promptEl.setAttribute('role', 'button');
    this.promptEl.addEventListener('pointerdown', (e) => { if (!this.promptEl.classList.contains('on')) return; e.preventDefault(); e.stopPropagation(); input.queue.add('interact'); });
    this.badge = h('span.badge.hidden');
    this.bJournal.append(this.badge);
    bus.on('caption', ({ text, dir }) => this.caption(text, dir));
    bus.on('save:written', () => { this.saving.classList.add('on'); setTimeout(() => this.saving.classList.remove('on'), 1400); });
    bus.on('reality:revised', () => { if (!settings.values.reducedMotion) { this.flash.classList.add('on'); setTimeout(() => this.flash.classList.remove('on'), 60); } });
  }
  show() { this.el.classList.remove('hidden'); }
  hide() { this.el.classList.add('hidden'); }
  setObjective(text, revised = false) {
    this.objText.textContent = text || '';
    this.obj.classList.toggle('hidden', !text);
    if (revised) { this.objText.classList.remove('revised'); void this.objText.offsetWidth; this.objText.classList.add('revised'); }
  }
  setPrompt(it) {
    if (!it) { this.promptEl.classList.remove('on'); return; }
    const dev = input.lastDevice;
    this.promptKey.textContent = dev === 'gamepad' ? 'A' : dev === 'touch' ? 'Tap' : keyName(settings.values.keys.interact);
    this.promptVerb.textContent = it.label || 'Inspect';
    this.promptName.textContent = it.name || '';
    this.promptEl.classList.add('on');
  }
  caption(text, dir = '') {
    if (!settings.values.captions && !text.startsWith('!')) return;
    this.cap.innerHTML = '';
    if (dir) this.cap.append(h('span.dir', dir));
    this.cap.append(text.replace(/^!/, ''));
    this.cap.classList.add('on');
    clearTimeout(this.capT);
    this.capT = setTimeout(() => this.cap.classList.remove('on'), 3200);
  }
  thought(text, ms) {
    this.thoughtEl.textContent = text;
    this.thoughtEl.classList.add('on');
    clearTimeout(this.thT);
    this.thT = setTimeout(() => this.thoughtEl.classList.remove('on'), ms || Math.min(7000, 2200 + text.length * 50));
  }
  setReality(draft, drafts) {
    if (!drafts) { this.reality.classList.add('hidden'); return; }
    this.reality.classList.remove('hidden');
    this.reality.innerHTML = '';
    for (const d of drafts) this.reality.append(h(`span.dot${d === draft ? '.on' : ''}`, { title: d }));
    this.reality.append(h('span', draft));
  }
  setUnread(n) { this.badge.classList.toggle('hidden', !n); }
}
