// Condition language shared by locations, dialogue, interactions and puzzles.
//  'flag'                       -> flag is truthy
//  { flag }, { not }, { all:[] }, { any:[] }
//  { gte: ['trust.rafael', 2] }, { eq: ['ch1.tone', 'warm'] }
//  { state: ['entityId', 'stateName'] }  revision ledger position
//  { draft: 'original' }  current draft of the active location
//  { has: 'itemId' }  { memory: 'id' }  { rule: 3 }  { solved: 'puzzleId' }
export function check(cond, ctx) {
  if (cond == null || cond === true) return true;
  if (cond === false) return false;
  const s = ctx.state;
  if (typeof cond === 'string') return !!s.flags[cond];
  if (Array.isArray(cond)) return cond.every((c) => check(c, ctx));
  if ('flag' in cond) return !!s.flags[cond.flag];
  if ('not' in cond) return !check(cond.not, ctx);
  if ('all' in cond) return cond.all.every((c) => check(c, ctx));
  if ('any' in cond) return cond.any.some((c) => check(c, ctx));
  if ('gte' in cond) return (Number(s.flags[cond.gte[0]]) || 0) >= cond.gte[1];
  if ('lte' in cond) return (Number(s.flags[cond.lte[0]]) || 0) <= cond.lte[1];
  if ('eq' in cond) return s.flags[cond.eq[0]] === cond.eq[1];
  if ('state' in cond) return ctx.reality ? ctx.reality.stateOf(cond.state[0]) === cond.state[1] : false;
  if ('draft' in cond) return ctx.reality ? ctx.reality.currentDraft() === cond.draft : cond.draft === 'altered';
  if ('has' in cond) return s.inventory.includes(cond.has);
  if ('memory' in cond) return s.journal.memories.includes(cond.memory);
  if ('rule' in cond) return s.journal.rules.includes(cond.rule);
  if ('solved' in cond) return !!s.puzzles[cond.solved]?.solved;
  if ('ngplus' in cond) return !!s.ngPlus === !!cond.ngplus;
  console.warn('[flags] unknown condition', cond);
  return false;
}
