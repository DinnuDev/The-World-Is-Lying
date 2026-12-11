// The complete serialisable campaign state. Everything that must survive a
// browser restart lives here; nothing in here references Three.js objects.
export const SAVE_VERSION = 3;

export function newState(slot = 0, opts = {}) {
  return {
    version: SAVE_VERSION,
    slot,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    playtime: 0,
    ngPlus: !!opts.ngPlus,
    chapter: opts.chapter || 'ch01',
    checkpoint: 'start',
    location: null,
    player: null,                // { x, z, rot } or null = location spawn
    flags: {},
    entities: {},                // revision ledger positions: { id: index }
    anchored: {},                // { id: true }
    drafts: {},                  // { locationId: draftId }
    inventory: [],
    journal: { evidence: [], people: [], places: [], memories: [], questions: {}, rules: [], unread: {} },
    puzzles: {},                 // { id: { solved, hints } }
    objective: null,             // { id, text }
    completedChapters: [],
    stats: { revisionsSeen: 0, documentsRead: 0 },
  };
}

// Migrations from older save versions. Each step must be pure and idempotent.
const MIGRATIONS = {
  1: (s) => { s.anchored = s.anchored || {}; s.drafts = s.drafts || {}; return s; },
  2: (s) => {
    s.journal = s.journal || {};
    for (const k of ['evidence', 'people', 'places', 'memories', 'rules']) s.journal[k] = s.journal[k] || [];
    s.journal.questions = s.journal.questions || {};
    s.journal.unread = s.journal.unread || {};
    s.stats = s.stats || { revisionsSeen: 0, documentsRead: 0 };
    return s;
  },
};

export function migrate(s) {
  if (!s || typeof s !== 'object') throw new Error('Save is not an object');
  let v = s.version || 1;
  while (v < SAVE_VERSION) {
    const step = MIGRATIONS[v];
    if (step) s = step(s);
    v += 1;
    s.version = v;
  }
  // Fill any missing keys from a fresh state so older saves never crash new systems.
  const fresh = newState(s.slot);
  for (const k of Object.keys(fresh)) if (s[k] === undefined) s[k] = fresh[k];
  return s;
}
