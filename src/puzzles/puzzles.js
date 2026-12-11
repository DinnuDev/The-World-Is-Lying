// Puzzle framework. Puzzle definitions are data: premise, clue references,
// solution, three escalating hints and success actions. Widgets live in
// ui/puzzleUI.js. Puzzles never accept random guessing as the path: dial
// puzzles reject brute force with escalating hints, not punishment.
import { audio } from '../audio/audio.js';
import { bus } from '../core/events.js';

export class PuzzleSystem {
  constructor(game) { this.game = game; }
  rec(id) { const p = this.game.state.puzzles; if (!p[id]) p[id] = { solved: false, hints: 0, attempts: 0 }; return p[id]; }
  solved(id) { return !!this.game.state.puzzles[id]?.solved; }
  async open(id) {
    const g = this.game;
    const def = g.content.puzzles[id];
    if (!def) { console.warn('[puzzle] unknown', id); return false; }
    const rec = this.rec(id);
    if (rec.solved) return true;
    g.setBusy(true);
    const ok = await g.ui.openPuzzle(def, rec, {
      check: (answer) => {
        rec.attempts++;
        const good = def.check ? def.check(answer, g.state) : JSON.stringify(answer) === JSON.stringify(def.solution);
        audio.sfx(good ? 'success' : 'fail');
        return good;
      },
      hint: () => {
        const hints = (def.hints || []).filter((h) => !h.if || g.script.cond(h.if));
        if (rec.hints < hints.length) rec.hints++;
        return hints.slice(0, rec.hints).map((h) => h.text || h);
      },
      current: () => (def.hints || []).filter((h) => !h.if || g.script.cond(h.if)).slice(0, rec.hints).map((h) => h.text || h),
      feedback: (answer) => def.feedback?.(answer, g.state) || null,
    });
    g.setBusy(false);
    if (ok) {
      rec.solved = true;
      g.state.flags[`solved.${id}`] = true;
      bus.emit('puzzle:solved', id);
      if (def.onSolve) await g.script.run(def.onSolve);
      g.onFlagsChanged();
    }
    return ok;
  }
}
