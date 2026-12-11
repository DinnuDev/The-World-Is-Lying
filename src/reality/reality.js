// The reality engine. Independent of rendering: it owns revision ledgers,
// anchors and drafts, and asks an injected observer whether things are seen.
//
// Revision definition (location data):
// { id, ledger: ['a','b','c'], loop?: false,
//   watch: [[x,z,y?], ...],        points that count as "looking at it"
//   inside?: 'roomId' | [x0,z0,x1,z1], player inside = observed
//   when?: cond,                   global gate
//   gates?: { 0: cond, 1: cond },  gate to leave ledger index N
//   delay?: seconds unobserved before advancing (default 0.5)
//   enter?: { stateName: [actions] } }
import { bus } from '../core/events.js';
import { check } from '../narrative/flags.js';

export const DRAFTS = ['original', 'altered', 'forgotten', 'reconstructed'];

export class RealityEngine {
  constructor(game) {
    this.game = game;
    this.defs = new Map();
    this.timers = new Map();
    this.seen = new Set();
    this.location = null;
  }
  get state() { return this.game.state; }

  load(location) {
    this.location = location;
    this.defs.clear(); this.timers.clear(); this.seen.clear();
    for (const def of location.def.revisions || []) {
      this.defs.set(def.id, def);
      if (this.state.entities[def.id] === undefined) this.state.entities[def.id] = def.start ?? 0;
    }
  }

  stateOf(id) {
    const def = this.defs.get(id) || this.game.chapterRevisionDef?.(id);
    const idx = this.state.entities[id] ?? 0;
    return def ? def.ledger[idx] : idx;
  }
  isAnchored(id) { return !!this.state.anchored[id]; }
  anchor(id) { this.state.anchored[id] = true; bus.emit('reality:anchored', id); }

  currentDraft() {
    const loc = this.location?.def;
    if (!loc?.drafts) return 'altered';
    return this.state.drafts[loc.id] || loc.defaultDraft || 'altered';
  }
  availableDrafts() { return this.location?.def.drafts || null; }
  async shift(draft) {
    const loc = this.location?.def;
    if (!loc?.drafts || !loc.drafts.includes(draft)) return false;
    if (this.currentDraft() === draft) return false;
    this.state.drafts[loc.id] = draft;
    bus.emit('reality:shift', { location: loc.id, draft });
    this.game.refreshWorld();
    return true;
  }

  // Force a revision step (scripted).
  async advance(id, toState = null) {
    const def = this.defs.get(id);
    if (!def) return;
    const cur = this.state.entities[id] ?? 0;
    let next = toState != null ? def.ledger.indexOf(toState) : cur + 1;
    if (next >= def.ledger.length) next = def.loop ? 0 : def.ledger.length - 1;
    if (next === cur || next < 0) return;
    this.state.entities[id] = next;
    this.state.stats.revisionsSeen += 1;
    const name = def.ledger[next];
    bus.emit('reality:revised', { id, state: name, def });
    this.game.refreshWorld();
    const actions = def.enter?.[name];
    if (actions) await this.game.script.run(actions, { source: `revision:${id}` });
  }

  update(dt, ctx) {
    for (const def of this.defs.values()) {
      if (this.isAnchored(def.id)) continue;
      const idx = this.state.entities[def.id] ?? 0;
      const terminal = !def.loop && idx >= def.ledger.length - 1;
      if (terminal) continue;
      if (def.when && !check(def.when, ctx)) { this.timers.set(def.id, 0); continue; }
      const gate = def.gates?.[idx];
      if (gate !== undefined && !check(gate, ctx)) { this.timers.set(def.id, 0); continue; }
      if (def.trigger === 'manual') continue;
      if (this.observed(def)) { this.timers.set(def.id, 0); this.seen.add(def.id); continue; }
      // Looping ledgers advance one step per look-away: they must have been
      // seen since their last change, so they can't spin while ignored.
      if ((def.requireSeen ?? def.loop) && !this.seen.has(def.id)) continue;
      const t = (this.timers.get(def.id) || 0) + dt;
      this.timers.set(def.id, t);
      if (t >= (def.delay ?? 0.5)) { this.timers.set(def.id, 0); this.seen.delete(def.id); this.advance(def.id); }
    }
  }

  observed(def) {
    const g = this.game;
    if (def.inside) {
      const p = g.player;
      if (typeof def.inside === 'string') { const r = g.location.roomAt(p.x, p.z); if (r && r.id === def.inside) return true; }
      else { const [x0, z0, x1, z1] = def.inside; if (p.x >= x0 && p.x <= x1 && p.z >= z0 && p.z <= z1) return true; }
    }
    for (const w of def.watch || []) if (g.isPointObserved(w[0], w[2] ?? 1.2, w[1])) return true;
    return false;
  }
}
