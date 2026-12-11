// Achievements and archive unlocks (shared across save slots).
import { readMeta, writeMeta } from '../save/save.js';
import { bus } from '../core/events.js';
import { ACHIEVEMENTS } from '../../data/achievements.js';

export class Achievements {
  constructor() { this.unlocked = {}; this.archive = { documents: {}, memories: {}, endings: {}, chapters: {} }; }
  async load() {
    this.unlocked = await readMeta('achievements', {});
    this.archive = { ...this.archive, ...(await readMeta('archive', {})) };
  }
  async unlock(id) {
    if (this.unlocked[id]) return;
    const a = ACHIEVEMENTS[id];
    if (!a) return;
    this.unlocked[id] = Date.now();
    await writeMeta('achievements', this.unlocked);
    bus.emit('toast', { kind: 'achievement', title: 'Achievement', text: a.title });
  }
  async record(kind, id) {
    if (this.archive[kind][id]) return;
    this.archive[kind][id] = Date.now();
    await writeMeta('archive', this.archive);
  }
  list() { return Object.entries(ACHIEVEMENTS).map(([id, a]) => ({ id, ...a, unlocked: !!this.unlocked[id] })); }
}
