// Settings screen: audio, display, controls (with remapping), accessibility.
import { h, clear } from '../utils/dom.js';
import { settings, DEFAULT_KEYS } from '../settings/settings.js';
import { bus } from '../core/events.js';
import { audio } from '../audio/audio.js';

const ACTION_LABEL = { forward: 'Move forward', back: 'Move back', left: 'Move left', right: 'Move right', run: 'Run', interact: 'Interact', journal: 'Journal', inventory: 'Inventory', pause: 'Pause' };

function slider(key, name, desc, min, max, step, fmt = (v) => `${Math.round(v * 100)}%`) {
  const out = h('span.label', fmt(settings.get(key)));
  const inp = h('input', { type: 'range', min, max, step, value: settings.get(key), 'aria-label': name });
  inp.oninput = () => { settings.set(key, parseFloat(inp.value)); out.textContent = fmt(parseFloat(inp.value)); };
  return h('div.setting', h('div', h('div.s-name', name, ' ', out), desc ? h('div.s-desc', desc) : null), inp);
}
function toggle(key, name, desc) {
  const b = h('button.toggle', { role: 'switch', 'aria-checked': String(!!settings.get(key)), 'aria-label': name });
  b.onclick = () => { const v = !settings.get(key); settings.set(key, v); b.setAttribute('aria-checked', String(v)); audio.sfx('ui'); };
  return h('div.setting', h('div', h('div.s-name', name), desc ? h('div.s-desc', desc) : null), b);
}
function select(key, name, desc, options) {
  const s = h('select', { 'aria-label': name }, ...options.map(([v, l]) => h('option', { value: v, selected: settings.get(key) === v ? true : null }, l)));
  s.onchange = () => settings.set(key, s.value);
  return h('div.setting', h('div', h('div.s-name', name), desc ? h('div.s-desc', desc) : null), s);
}
function keyName(code) { return code.replace(/^Key/, '').replace(/^Digit/, '').replace('Left', ' (L)').replace('Right', ' (R)'); }

export function openSettings(ui) {
  const body = h('div.sheet-body');
  const tabs = ['Audio', 'Display', 'Controls', 'Accessibility'];
  let current = 'Audio';
  const tabBar = h('div.tabs', { role: 'tablist' });
  const render = () => {
    clear(tabBar);
    for (const t of tabs) tabBar.append(h('button', { role: 'tab', 'aria-selected': String(t === current), onclick: () => { current = t; render(); } }, t));
    clear(body);
    const list = h('div.settings');
    if (current === 'Audio') {
      list.append(
        toggle('musicOn', 'Music', 'Turn the background music off or on. Sound effects and voices stay on.'),
        slider('masterVolume', 'Master volume', null, 0, 1, 0.05),
        slider('musicVolume', 'Music volume', null, 0, 1, 0.05),
        slider('sfxVolume', 'Sound effects', null, 0, 1, 0.05),
        slider('dialogueVolume', 'Dialogue', 'Voices are murmured; every line is subtitled.', 0, 1, 0.05),
        slider('ambienceVolume', 'Ambience', null, 0, 1, 0.05),
      );
    } else if (current === 'Display') {
      list.append(
        select('quality', 'Graphics quality', 'Auto picks a tier from your device. High enables shadows.', [['auto', 'Auto'], ['low', 'Low'], ['medium', 'Medium'], ['high', 'High']]),
        slider('brightness', 'Brightness', null, 0.6, 1.5, 0.05),
        slider('uiScale', 'Interface scale', null, 0.8, 1.4, 0.05),
        toggle('rotatePortrait', 'Landscape view in portrait', 'If your browser cannot lock orientation, the game keeps a landscape view by rotating itself.'),
      );
    } else if (current === 'Controls') {
      list.append(
        slider('cameraSensitivity', 'Camera sensitivity', null, 0.3, 2.5, 0.05, (v) => `${v.toFixed(2)}×`),
        toggle('invertY', 'Invert vertical camera'),
        select('touchControls', 'Touch controls', null, [['auto', 'Automatic'], ['on', 'Always show'], ['off', 'Hide']]),
        h('div.label.group-title', 'Keyboard'),
      );
      for (const [action, label] of Object.entries(ACTION_LABEL)) {
        const b = h('button.keybind', keyName(settings.values.keys[action]));
        b.onclick = () => {
          b.classList.add('listening'); b.textContent = 'Press a key…';
          bus.capturingKey = true;
          const onKey = (e) => {
            e.preventDefault(); e.stopPropagation();
            removeEventListener('keydown', onKey, true);
            bus.capturingKey = false;
            if (e.code !== 'Escape' || action === 'pause') {
              const keys = { ...settings.values.keys };
              for (const [a, k] of Object.entries(keys)) if (k === e.code && a !== action) keys[a] = settings.values.keys[action];
              keys[action] = e.code;
              settings.set('keys', keys);
            }
            render();
          };
          addEventListener('keydown', onKey, true);
        };
        list.append(h('div.setting', h('div.s-name', label), b));
      }
      list.append(h('div.setting', h('div.s-desc', 'Arrow keys always move. Enter or Space also interact. Gamepads: left stick move, right stick camera, A interact, X inventory, Y journal, Start pause.'),
        h('button.btn', { onclick: () => { settings.set('keys', { ...DEFAULT_KEYS }); render(); } }, 'Reset keys')));
    } else {
      list.append(
        slider('textSize', 'Text size', 'Documents, journal and objectives.', 0.85, 1.6, 0.05),
        slider('subtitleSize', 'Subtitle size', null, 0.85, 1.8, 0.05),
        select('textSpeed', 'Subtitle speed', null, [[0.5, 'Slow'], [1, 'Normal'], [2, 'Fast'], [3, 'Instant']].map(([v, l]) => [v, l])),
        toggle('captions', 'Sound captions', 'Describe important sounds on screen, with a direction marker.'),
        toggle('reducedMotion', 'Reduced motion', 'Removes camera shake, flashes and animated transitions.'),
        toggle('highContrast', 'High contrast interface'),
        toggle('dyslexiaSpacing', 'Wider text spacing'),
      );
      // textSpeed select stores strings; normalise.
      list.querySelectorAll('select')[0].onchange = (e) => settings.set('textSpeed', parseFloat(e.target.value));
    }
    body.append(list);
  };
  render();
  const el = h('div.overlay', h('div.panel.sheet', { role: 'dialog', 'aria-label': 'Settings' },
    h('div.sheet-head', h('h2', 'Settings'), tabBar), body,
    h('div.sheet-foot', h('button.btn', { onclick: () => { settings.reset(); render(); } }, 'Restore defaults'), h('button.btn.primary', { onclick: () => ui.pop(layer) }, 'Done'))));
  const layer = ui.push(el);
  return layer;
}
