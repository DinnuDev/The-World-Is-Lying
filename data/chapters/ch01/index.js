// Chapter 1 — The Ordinary Day.
import { calloway, deep } from './location.js';
import * as C from './content.js';
import { tex, paint } from './art.js';

// Resolve sign textures declared by name or label.
for (const loc of [calloway, deep]) {
  for (const p of loc.props) {
    if (p.type !== 'sign') continue;
    if (typeof p.tex === 'string') p.tex = tex[p.tex]();
    else if (!p.tex) p.tex = paint.numberPlate(p.label || '4C');
  }
}

// The top bunk in the green room holds the first memory.
calloway.interactables.push({
  id: 'top_bunk', x: -4.95, z: -1.4, y: 1.5, r: 1.3, label: 'Climb up', name: 'Top bunk',
  when: { all: [{ state: ['kitchen_swap', 'green'] }, { not: { memory: 'green_room' } }] },
  actions: [{ say: 'You climb up. Your knees remember the ladder before you do.', wait: true, ms: 2500 }, { memory: 'green_room' }, { achievement: 'green_room' }, { evidence: 'ev_green' }],
});
C.evidence.ev_green = { title: 'The green room', where: 'Where the kitchen was', body: ['Behind the kitchen door, after you looked away: a child\'s bedroom with green wallpaper, bunk beds and a chore chart with two names. One name scribbled out.', 'The clock in there has stopped at 7:40, like the kitchen clock.'] };

export default {
  id: 'ch01',
  locations: { calloway, deep },
  start: {
    location: 'calloway', spawn: 'bed', objective: 'Get ready for work.',
    actions: [{ give: 'keys' }, { person: 'ellis' }, { dialogue: 'wake' }],
  },
  content: {
    dialogues: C.dialogues, documents: C.documents, evidence: C.evidence, people: C.people, places: C.places,
    memories: C.memories, questions: C.questions, items: C.items, puzzles: C.puzzles, objectives: C.objectives,
  },
  hooks: {},
};
