// Chapter 3 — The House With No Owner.
import { alder, TABLE_TEXT } from './location.js';
import * as C from './content.js';

export default {
  id: 'ch03',
  locations: { alder },
  start: { location: 'alder', spawn: 'door', objective: 'Look around the house you grew up in.', actions: [{ dialogue: 'arrive3' }] },
  content: {
    dialogues: C.dialogues, documents: C.documents, evidence: C.evidence, people: C.people, places: C.places,
    memories: C.memories, questions: C.questions, items: C.items, puzzles: C.puzzles, objectives: C.objectives,
  },
  hooks: {
    // The table describes whichever breakfast it is currently showing, and
    // offers the reconstruction once two different versions have been seen.
    async describeTable(g) {
      const s = g.reality.stateOf('table');
      const f = g.state.flags;
      await g.script.run([{ say: TABLE_TEXT[s], wait: true, ms: 6000 }, { evidence: 'ev_fragments' }]);
      if (!f[`ch3.frag_${s}`]) { f[`ch3.frag_${s}`] = true; f['ch3.frags'] = (f['ch3.frags'] || 0) + 1; }
      if (f['ch3.frags'] >= 2) {
        await g.script.run([{ once: 'ch3.puzzle_intro', do: [{ objective: 'Work out the true breakfast.' }, { question: 'q_table' }] }, { puzzle: 'kitchen_table' }]);
      } else {
        await g.script.run([{ say: 'Look away and it will be somewhere else. You can feel it, the way you feel a step that isn\'t there.', ms: 4500 }, { objective: 'Look away from the table, then look again.' }]);
      }
      g.onFlagsChanged();
    },
  },
};
