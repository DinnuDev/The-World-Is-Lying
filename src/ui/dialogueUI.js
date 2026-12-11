// Dialogue presentation: speaker identity, typewriter subtitles that respect
// text speed and reduced motion, numbered choices (keys 1-4, click, pad).
import { h, clear } from '../utils/dom.js';
import { bus } from '../core/events.js';
import { settings } from '../settings/settings.js';
import { audio } from '../audio/audio.js';

export class DialogueUI {
  constructor(ui) {
    this.ui = ui;
    this.el = h('div.dialogue', { role: 'dialog', 'aria-live': 'polite' },
      h('div.box', this.speaker = h('div.speaker'), this.line = h('div.line'), this.choices = h('div.choices'), this.more = h('div.more', 'Continue ▸')));
    this.resolve = null;
    this.typing = false;
    this.sel = 0;
    this.el.addEventListener('click', (e) => { if (!e.target.closest('.choice')) this.advance(); });
    addEventListener('keydown', (e) => this.onKey(e));
    bus.on('input:action', (a) => { if (this.open_ && a === 'interact') this.advance(true); });
  }
  open() { if (!this.open_) { this.ui.root.append(this.el); this.open_ = true; } }
  close() { this.el.remove(); this.open_ = false; clearInterval(this.timer); }

  show({ speaker, aside, who, text, choices }) {
    this.el.className = `dialogue speaker-${who}`;
    clear(this.speaker).append(speaker || '');
    if (aside) this.speaker.append(h('span.aside', aside));
    clear(this.choices);
    this.current = { text, choices };
    this.more.classList.add('hidden');
    return new Promise((resolve) => {
      this.resolve = resolve;
      const speed = settings.values.textSpeed;
      if (settings.values.reducedMotion || speed >= 3) { this.line.innerHTML = text; this.finish(); return; }
      this.typing = true;
      let i = 0;
      const plain = text;
      clearInterval(this.timer);
      this.line.innerHTML = '';
      this.timer = setInterval(() => {
        i += Math.max(1, Math.round(speed * 1.5));
        // Keep HTML tags intact while typing.
        while (i < plain.length && plain[i - 1] === '<') { const close = plain.indexOf('>', i); i = close < 0 ? plain.length : close + 1; }
        this.line.innerHTML = plain.slice(0, i);
        if (i >= plain.length) this.finish();
      }, 22);
    });
  }
  finish() {
    clearInterval(this.timer);
    this.typing = false;
    this.line.innerHTML = this.current.text;
    const { choices } = this.current;
    if (choices.length) {
      this.sel = 0;
      choices.forEach((c, i) => {
        const b = h('button.choice', { onclick: (e) => { e.stopPropagation(); this.pick(i); } }, h('span.n', String(i + 1)), h('span', c.text), c.tone ? h('span.tone', c.tone) : null);
        this.choices.append(b);
      });
      this.highlight();
    } else this.more.classList.remove('hidden');
  }
  highlight() { [...this.choices.children].forEach((c, i) => c.classList.toggle('sel', i === this.sel)); }
  pick(i) { if (!this.resolve) return; audio.sfx('ui'); const r = this.resolve; this.resolve = null; r(i); }
  advance(fromPad = false) {
    if (!this.resolve) return;
    if (this.typing) { this.finish(); return; }
    if (this.current.choices.length) { if (fromPad) this.pick(this.sel); return; }
    const r = this.resolve; this.resolve = null; r(-1);
  }
  onKey(e) {
    if (!this.open_ || !this.resolve) return;
    const n = parseInt(e.key, 10);
    if (n >= 1 && n <= this.current.choices.length && !this.typing) { e.preventDefault(); this.pick(n - 1); return; }
    if (this.current.choices.length && !this.typing && (e.code === 'ArrowDown' || e.code === 'ArrowUp' || e.code === 'KeyS' || e.code === 'KeyW')) {
      e.preventDefault();
      const len = this.current.choices.length;
      this.sel = (this.sel + (e.code === 'ArrowDown' || e.code === 'KeyS' ? 1 : -1) + len) % len;
      this.highlight(); return;
    }
    if (['Space', 'Enter', settings.values.keys.interact].includes(e.code)) {
      e.preventDefault();
      if (this.current.choices.length && !this.typing) this.pick(this.sel); else this.advance();
    }
  }
}
