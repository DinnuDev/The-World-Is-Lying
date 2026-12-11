// Chapter 2 — The Street That Moves.
import { linden } from './location.js';
import * as C from './content.js';

const z3 = linden.zones.find((z) => z.id === 'pass_arch3');
z3.actions[0].then.push({ achievement: 'junction_song' }, { objective: 'Find the house with the light on.' });

export default {
  id: 'ch02',
  locations: { linden },
  start: { location: 'linden', spawn: 'stop', objective: 'Find where the spare key belongs.', actions: [{ dialogue: 'arrive' }] },
  content: {
    dialogues: C.dialogues, documents: C.documents, evidence: C.evidence, people: C.people, places: C.places,
    memories: C.memories, questions: C.questions, items: C.items, puzzles: C.puzzles, objectives: C.objectives,
  },
  hooks: {},
};
