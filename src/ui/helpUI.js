// Player help: a "How to play" guide (shown once at the first new game, and
// any time from the pause menu) and "What now?" hints for the current
// objective, revealed one at a time.
import { h } from '../utils/dom.js';
import { input } from '../controls/input.js';
import { settings } from '../settings/settings.js';
import { HINTS } from '../../data/hints.js';

const key = (k) => (settings.values.keys[k] || '').replace(/^Key/, '').replace(/^Digit/, '').replace('ShiftLeft', 'Shift');

function controlRows() {
  const dev = input.lastDevice;
  if (dev === 'touch') return [
    ['Walk', 'Put your left thumb anywhere on the left side of the screen and drag.'],
    ['Look around', 'Drag anywhere on the right side. While you walk, the camera also turns to follow you.'],
    ['Use, talk, read', 'When a prompt appears, tap the big round button, or tap the prompt itself. The button says what it will do.'],
    ['Run', 'Tap Run to switch running on or off.'],
    ['Journal, bag, pause', 'The three buttons at the top right. Pause has Help, hints and the Music switch.'],
  ];
  if (dev === 'gamepad') return [
    ['Walk / look', 'Left stick / right stick'],
    ['Use, talk, read', 'A'], ['Journal / bag', 'Y / X'], ['Pause', 'Start'],
  ];
  return [
    ['Walk', `${key('forward')} ${key('left')} ${key('back')} ${key('right')} or the arrow keys`],
    ['Look around', 'Click and drag with the mouse'],
    ['Use, talk, read', `${key('interact')}, Enter or Space, or click the prompt`],
    ['Run', `Hold ${key('run')}`],
    ['Journal / bag / pause', `${key('journal')} / ${key('inventory')} / ${key('pause')}`],
  ];
}

export function openGuide(ui, { first = false } = {}) {
  return new Promise((resolve) => {
    const rows = controlRows().map(([a, b]) => h('div.help-row', h('div.help-k', a), h('div.help-v', b)));
    const el = h('div.overlay', h('div.panel.sheet.help', { role: 'dialog', 'aria-label': 'How to play' },
      h('div.sheet-head', h('h2', first ? 'Before you start' : 'How to play')),
      h('div.sheet-body',
        h('div.help-grid', ...rows),
        h('h3.help-h', 'The one rule that matters'),
        h('p', 'This world only changes while nobody is looking. If something seems wrong, look away from it and then look back. Rooms, signs and furniture can rearrange themselves when they are out of view.'),
        h('h3.help-h', 'If you get stuck'),
        h('p', 'Your current goal is always shown at the top left. Open Pause and choose What now? for a hint about it. Each time you ask, the hint gets more specific.'),
        h('p', 'Everything you find goes into the Journal: evidence, people, places, memories and open questions.'),
      ),
      h('div.sheet-foot', h('button.btn.primary', { onclick: () => ui.pop(layer) }, first ? 'Start playing' : 'Got it')),
    ));
    const layer = ui.push(el, { onClose: () => resolve() });
  });
}

export function openHint(game) {
  const ui = game.ui;
  const obj = game.state.objective?.text;
  const list = (obj && HINTS[obj]) || ['Look closely at everything near you, and remember the rule: things change while you are not looking at them. Check your Journal for open questions.'];
  const seen = game.state.hintsSeen || (game.state.hintsSeen = {});
  let n = Math.max(1, seen[obj] || 1);
  const body = h('div.sheet-body');
  const more = h('button.btn', 'Another hint');
  const render = () => {
    body.replaceChildren(h('div.label', 'Current goal'), h('p.help-goal', obj || 'No goal right now'),
      ...list.slice(0, n).map((t, i) => h('p.help-hint', h('b', `${i + 1}. `), t)));
    more.disabled = n >= list.length;
    more.textContent = n >= list.length ? 'That\'s every hint' : 'Another hint';
  };
  more.onclick = () => { n = Math.min(list.length, n + 1); seen[obj] = n; render(); };
  seen[obj] = n;
  render();
  const el = h('div.overlay', h('div.panel.sheet.help', { role: 'dialog', 'aria-label': 'What now?' },
    h('div.sheet-head', h('h2', 'What now?')), body,
    h('div.sheet-foot', more, h('button.btn.primary', { onclick: () => ui.pop(layer) }, 'Back'))));
  const layer = ui.push(el);
  return layer;
}
