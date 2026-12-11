// Puzzle widgets: combination dials, ordering, and assignment boards.
// Each shows the premise, gives immediate meaningful feedback and offers
// up to three escalating hints on request.
import { h, clear } from '../utils/dom.js';
import { audio } from '../audio/audio.js';

export class PuzzleUI {
  constructor(ui) { this.ui = ui; }
  open(def, rec, api) {
    return new Promise((resolve) => {
      let done = false;
      const feedback = h('div.feedback', { 'aria-live': 'polite' });
      const hints = h('div.hints');
      const showHints = (list) => { clear(hints); list.forEach((t, i) => hints.append(h('div.hint', `Hint ${i + 1}: ${t}`))); };
      if (rec.hints) showHints(api.current());
      let getAnswer;
      const widget = h('div');
      if (def.type === 'dial') {
        const vals = (def.start || Array(def.digits || 3).fill(0)).slice();
        const sym = def.symbols || ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
        const row = h('div.dials');
        vals.forEach((v, i) => {
          const val = h('div.val', { 'aria-live': 'polite' }, sym[v]);
          const bump = (d) => { vals[i] = (vals[i] + d + sym.length) % sym.length; val.textContent = sym[vals[i]]; audio.sfx('click'); };
          row.append(h('div.dial', h('button', { 'aria-label': `Dial ${i + 1} up`, onclick: () => bump(1) }, '▲'), val, h('button', { 'aria-label': `Dial ${i + 1} down`, onclick: () => bump(-1) }, '▼')));
        });
        widget.append(row);
        getAnswer = () => vals.map((v) => sym[v]).join('');
      } else if (def.type === 'order') {
        const items = def.items.map((t, i) => ({ t, i }));
        // Deterministic initial shuffle from the definition.
        const order = def.initial || items.map((_, i) => i).reverse();
        let cur = order.map((i) => items[i]);
        const list = h('div.order-cards');
        const render = () => {
          clear(list);
          cur.forEach((it, idx) => list.append(h('div.order-card', h('span.pos', String(idx + 1)), h('span', { html: it.t }),
            h('span.mv', h('button', { 'aria-label': 'Move up', disabled: idx === 0, onclick: () => { [cur[idx - 1], cur[idx]] = [cur[idx], cur[idx - 1]]; audio.sfx('click'); render(); } }, '▲'),
              h('button', { 'aria-label': 'Move down', disabled: idx === cur.length - 1, onclick: () => { [cur[idx + 1], cur[idx]] = [cur[idx], cur[idx + 1]]; audio.sfx('click'); render(); } }, '▼')))));
        };
        render(); widget.append(list);
        getAnswer = () => cur.map((x) => x.i);
      } else if (def.type === 'assign') {
        const picks = def.slots.map(() => 0);
        const grid = h('div.assign', { style: { '--cols': def.slots.length } });
        def.slots.forEach((s, i) => {
          const b = h('button', def.options[0]);
          b.onclick = () => { picks[i] = (picks[i] + 1) % def.options.length; b.textContent = def.options[picks[i]]; audio.sfx('click'); };
          grid.append(h('div.seat', h('span.sl', s), b));
        });
        widget.append(grid);
        getAnswer = () => picks.map((p) => def.options[p]);
      }
      const submit = h('button.btn.primary', def.submitLabel || 'Try it');
      const hintBtn = h('button.btn', 'Hint');
      const leave = h('button.btn', 'Step away');
      const el = h('div.overlay', { role: 'dialog', 'aria-label': def.title },
        h('div.panel.puzzle', h('div.label', def.kind || 'Puzzle'), h('h3', def.title), h('p.premise', { html: def.premise }), widget, feedback, h('div.actions', submit, hintBtn, leave), hints));
      const layer = this.ui.push(el, { onClose: () => { if (!done) resolve(false); } });
      submit.onclick = () => {
        const ans = getAnswer();
        if (api.check(ans)) {
          done = true; feedback.className = 'feedback good'; feedback.textContent = def.successText || 'It gives.';
          submit.disabled = true;
          setTimeout(() => { this.ui.pop(layer); resolve(true); }, 900);
        } else {
          feedback.className = 'feedback bad';
          feedback.textContent = api.feedback(ans) || def.failText || 'Nothing happens.';
          if (rec.attempts >= 3 && rec.hints === 0) feedback.textContent += ' (A hint is available.)';
        }
      };
      hintBtn.onclick = () => { showHints(api.hint()); audio.sfx('paper'); };
      leave.onclick = () => this.ui.pop(layer);
    });
  }
}
