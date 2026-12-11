// Ending sequences: each ending is a scripted final scene (actions) followed
// by a written epilogue. Unlocks are recorded in the shared archive.
import { h, wait } from '../utils/dom.js';
import { audio } from '../audio/audio.js';

export class Endings {
  constructor(game) { this.game = game; }
  async play(id) {
    const g = this.game;
    const e = g.content.endings?.[id];
    if (!e) { console.warn('[ending] unknown', id); return; }
    g.setBusy(true);
    if (e.scene) await g.script.run(e.scene);
    await g.ui.fade(true, 1600);
    audio.setMusic(e.music || 'memory');
    const root = h('div.ending');
    g.ui.root.append(root);
    for (const line of e.epilogue) {
      const p = h('p', line);
      root.append(p);
      await wait(Math.min(7000, 2200 + line.length * 40));
    }
    root.append(h('p.label', { style: { marginTop: '2rem' } }, `Ending — ${e.title}`));
    await g.achievements.record('endings', id);
    if (e.achievement) await g.achievements.unlock(e.achievement);
    await wait(2500);
    root.append(h('button.btn.primary', { onclick: () => { root.remove(); g.toTitle(); } }, 'Return to title'));
  }
}
