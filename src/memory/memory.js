// Memory fragments: recovering one plays a short written scene, records it in
// the journal and anchors any world entities tied to it (Rule 3).
import { bus } from '../core/events.js';
import { audio } from '../audio/audio.js';

export class MemorySystem {
  constructor(game) { this.game = game; }
  has(id) { return this.game.state.journal.memories.includes(id); }
  async recover(id) {
    const g = this.game;
    if (this.has(id)) return false;
    const m = g.content.memories[id];
    if (!m) { console.warn('[memory] unknown', id); return false; }
    g.state.journal.memories.push(id);
    g.state.journal.unread[`memories:${id}`] = true;
    g.state.flags[`mem.${id}`] = true;
    audio.sfx('memory');
    bus.emit('memory:recovered', id);
    await g.ui.showMemory(m);
    for (const ent of m.anchors || []) g.reality.anchor(ent);
    bus.emit('toast', { kind: 'memory', title: 'Memory recovered', text: m.title });
    bus.emit('journal:changed');
    g.onFlagsChanged();
    if (m.do) await g.script.run(m.do);
    return true;
  }
  count() { return this.game.state.journal.memories.length; }
}
