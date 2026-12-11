// Action runner: executes the declarative action lists used by interactions,
// dialogue, revisions, zones and puzzles. Each action is a small object; the
// runner awaits the ones that open UI (dialogue, documents, puzzles).
import { bus } from '../core/events.js';
import { check } from './flags.js';
import { audio } from '../audio/audio.js';
import { wait } from '../utils/dom.js';

export class ScriptRunner {
  constructor(game) { this.game = game; this.depth = 0; }

  ctx() { return { state: this.game.state, reality: this.game.reality }; }
  cond(c) { return check(c, this.ctx()); }

  async run(actions, meta = {}) {
    if (!actions) return;
    if (!Array.isArray(actions)) actions = [actions];
    this.depth++;
    try {
      for (const a of actions) {
        const r = await this.exec(a, meta);
        if (r === 'stop') return 'stop';
      }
    } finally { this.depth--; }
  }

  async exec(a, meta) {
    const g = this.game, s = g.state, c = g.content;
    if (typeof a === 'string') a = { say: a };
    if (a.if !== undefined) return this.run(this.cond(a.if) ? a.then : a.else, meta);
    if (a.once !== undefined) { if (s.flags[a.once]) return; s.flags[a.once] = true; return this.run(a.do, meta); }
    if (a.say !== undefined) { g.ui.hud.thought(a.say, a.ms); if (a.wait) await wait(a.ms || Math.min(6000, 1600 + a.say.length * 45)); return; }
    if (a.dialogue) { await g.dialogue.play(a.dialogue); return; }
    if (a.doc) {
      const doc = c.documents[a.doc];
      if (!doc) { console.warn('missing doc', a.doc); return; }
      audio.sfx('paper');
      s.stats.documentsRead += 1;
      if (doc.evidence !== false) g.journal.add('evidence', a.doc);
      await g.ui.openDocument(doc, g);
      if (doc.after) await this.run(doc.after, meta);
      return;
    }
    if (a.flag !== undefined) { s.flags[a.flag] = a.value === undefined ? true : a.value; g.onFlagsChanged(); return; }
    if (a.unflag !== undefined) { delete s.flags[a.unflag]; g.onFlagsChanged(); return; }
    if (a.inc !== undefined) { s.flags[a.inc] = (Number(s.flags[a.inc]) || 0) + (a.by ?? 1); g.onFlagsChanged(); return; }
    if (a.give) { g.inventory.give(a.give); return; }
    if (a.take) { g.inventory.take(a.take); return; }
    if (a.memory) { await g.memory.recover(a.memory); return; }
    if (a.evidence) { g.journal.add('evidence', a.evidence); return; }
    if (a.person) { g.journal.add('people', a.person); return; }
    if (a.place) { g.journal.add('places', a.place); return; }
    if (a.question) { g.journal.ask(a.question); return; }
    if (a.resolve) { g.journal.resolve(a.resolve); return; }
    if (a.rule) { g.journal.addRule(a.rule); return; }
    if (a.objective !== undefined) { g.setObjective(a.objective, a); return; }
    if (a.revise) { await g.reality.advance(a.revise, a.to ?? null); return; }
    if (a.anchor) { g.reality.anchor(a.anchor); return; }
    if (a.shift) { await g.reality.shift(a.shift); return; }
    if (a.sound) { audio.sfx(a.sound, { pos: a.at ? { x: a.at[0], z: a.at[1] } : null, caption: a.caption }); return; }
    if (a.caption) { bus.emit('caption', { text: a.caption, dir: a.dir || '' }); return; }
    if (a.puzzle) {
      const ok = await g.puzzles.open(a.puzzle);
      if (ok && a.then) await this.run(a.then, meta);
      return;
    }
    if (a.checkpoint) { await g.checkpoint(a.checkpoint); return; }
    if (a.travel) { await g.travel(a.travel, a.spawn); return 'stop'; }
    if (a.chapterEnd) { await g.endChapter(a.next); return 'stop'; }
    if (a.wait) { await wait(a.wait); return; }
    if (a.notify) { bus.emit('toast', { kind: a.kind || 'info', title: a.notify.title || a.notify, text: a.notify.text || '' }); return; }
    if (a.shake) { g.camera.shake = a.shake; return; }
    if (a.fade) { await g.ui.fade(a.fade === 'out', a.ms); return; }
    if (a.music !== undefined) { audio.setMusic(a.music); return; }
    if (a.ambience) { audio.setAmbience(a.ambience); return; }
    if (a.fixedCam !== undefined) { g.camera.fixed = a.fixedCam; return; }
    if (a.freeze !== undefined) { g.player.frozen = !!a.freeze; return; }
    if (a.achievement) { await g.achievements.unlock(a.achievement); return; }
    if (a.call) { const fn = g.chapter?.hooks?.[a.call]; if (fn) await fn(g, a); else console.warn('missing hook', a.call); return; }
    if (a.teleport) { g.player.place(a.teleport[0], a.teleport[1], ((a.teleport[2] || 0) * Math.PI) / 180); g.camera.yaw = g.player.rot + Math.PI; g.camera.snap(g.player); return; }
    if (a.face) { const o = g.location.objects[a.face]; if (o) { o.obj.rotation.y = Math.atan2(g.player.x - o.obj.position.x, g.player.z - o.obj.position.z); } return; }
    if (a.ending) { await g.endings.play(a.ending); return 'stop'; }
    console.warn('[script] unknown action', a);
  }
}
