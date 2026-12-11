// Chapter 3 — The House With No Owner. Written content.
import { paint } from './art.js';

export const dialogues = {
  arrive3: { start: 'a', nodes: {
    a: { who: 'thought', text: 'Inside, 17 Alder Row smells of dust sheets and cold radiators, and very faintly of toast.', next: 'b' },
    b: { who: 'thought', text: 'You grew up here. You know it the way you know your own teeth: the third stair creaks, the kitchen door sticks in wet weather, and the hall light switch is lower than it should be.', next: 'c' },
    c: { who: 'thought', text: 'On the hall table the answering machine is blinking. Two messages. The voice you heard from the doorstep was one of them.', do: [{ place: 'alder_house' }, { objective: 'Look around the house you grew up in.' }] },
  } },
  machine_warped: { start: 'a', nodes: {
    a: { who: 'machine', text: 'Message one. Thursday, six fifty-two p.m.', next: 'b' },
    b: { who: 'lorna', text: 'Ellis, love, it\'s Mum. Tell your sister she\'s still coming on Friday, whatever you say. She\'s booked the table. She\'s told everyone. So.', do: [{ person: 'lorna' }], next: 'c' },
    c: { who: 'lorna', text: 'Ring me back. Or don\'t, and I\'ll just see you both there. Bring a coat.', next: 'd' },
    d: { who: 'machine', text: 'Message two. Thursday, seven—', next: 'e' },
    e: { who: 'unknown', text: 'It\'s—<span class="faded">ẁ̷e̵l̸l̴</span>—Ellis. It\'s Mum\'s—<span class="faded">s̶i̷x̴</span>—you said—', aside: 'the tape stretches; the voice slides up and down like a record played with a finger', next: 'f' },
    f: { who: 'thought', text: 'The second voice won\'t hold still. Every time you play it, the warp lands somewhere different. Like it can\'t decide what it said.', do: [{ once: 'ch3.heard_machine', do: [{ question: 'q_tape' }, { evidence: 'ev_machine' }] }] },
  } },
  machine_clear: { start: 'a', nodes: {
    a: { who: 'machine', text: 'Message two. Thursday, seven fifteen p.m.', next: 'b' },
    b: { who: 'thought', text: 'This time the tape runs straight. No wobble. As if remembering the kitchen properly pinned something else in place too.', next: 'c' },
    c: { who: 'unknown', text: 'It\'s me. Pick up. I know you\'re there, you always let it ring twice so it looks like you were busy.', aside: 'a woman\'s voice; younger than Mum\'s; laughing at you a little', next: 'd' },
    d: { who: 'thought', text: 'You know this voice. You know it better than your own. The name is right there, behind your teeth—', do: [{ memory: 'phone_2' }, { resolve: 'q_tape' }, { objective: 'Go upstairs. The green room.' }] },
  } },
  tilly_house: { start: 'a', nodes: {
    a: { who: 'tilly', text: 'Ha! It stopped. I saw it. I was on the stairs and it stopped.', choices: [
      { text: 'Tilly — how did you get in?', to: 'b1' },
      { text: 'What stopped?', to: 'b2' },
      { text: 'You\'re very good at turning up.', tone: 'dry', to: 'b3', do: [{ inc: 'trust.tilly' }] },
    ] },
    b1: { who: 'tilly', text: 'Same as you. Through the door. You left it open, which is rude in somebody else\'s house.', next: 'b2' },
    b3: { who: 'tilly', text: 'I know. It\'s my best thing. Grandad says I\'ve got a talent for being underfoot.', next: 'b2' },
    b2: { who: 'tilly', text: 'The table. It kept shuffling, didn\'t it, every time you looked at the cooker. Now look at it. It\'s not going anywhere.', do: [{ flag: 'ch3.met_tilly' }], next: 'c' },
    c: { who: 'tilly', text: 'That\'s rule three. I nearly had it before but now I\'m sure.', next: 'd' },
    d: { who: 'tilly', text: 'If you remember something properly, it stops moving.', do: [{ rule: 3 }], next: 'e' },
    e: { who: 'tilly', text: 'Not sort-of remember. Not "I think it was like this". Properly. With the cushion and everything.', choices: [
      { text: 'Whose cushion is it?', to: 'f1' },
      { text: 'Does that work on anything?', to: 'f2' },
    ] },
    f1: { who: 'tilly', text: 'I don\'t know. Yours, probably, from when you were tiny. Or somebody\'s. It\'s got a crown on, so somebody bossy.', next: 'g' },
    f2: { who: 'tilly', text: 'Anything that\'s yours. Not mine. I tried it on my bedroom at the hospi— at home, and it didn\'t work, because it isn\'t mine, it\'s just where they put me.', aside: 'she says it fast, and doesn\'t look at you', do: [{ flag: 'ch3.tilly_slip' }, { evidence: 'ev_tilly_slip' }], next: 'g' },
    g: { who: 'tilly', text: 'That machine in the hall was wobbling too. I bet it isn\'t now. Go on. I\'ll stay here and make sure the table doesn\'t get ideas.', do: [{ objective: 'Play the answering machine again.' }] },
  } },
  tilly_house_again: { start: 'a', nodes: {
    a: { branch: [{ if: { memory: 'phone_2' }, to: 'c' }, { to: 'b' }] },
    b: { who: 'tilly', text: 'The machine. In the hall. Things you remember properly stop wobbling. That\'s the rule, I didn\'t make it up. Well, I did, but it\'s true.' },
    c: { who: 'tilly', text: 'Upstairs is humming. Like a fridge, but sad. You go first. You\'re taller, so if there\'s anything scary it gets you.' },
  } },
  name_tag: { start: 'a', nodes: {
    a: { who: 'thought', text: 'The top bunk. The mattress has been stripped, but on the side rail there\'s a name tag, the kind from a school coat, stuck on with tape gone amber.', do: [{ freeze: true }], next: 'b' },
    b: { who: 'thought', text: 'Felt-tip. Three fat letters, the middle one done twice because the pen ran out.', next: 'c' },
    c: { who: 'system', text: '<b style="font-size:1.6em;letter-spacing:0.2em;color:#b4372f">ADA</b>', next: 'd' },
    d: { who: 'ellis', text: 'Ada.', aside: 'out loud, without meaning to', do: [{ person: 'ada' }, { resolve: 'q_sister' }, { flag: 'knows.ada' }, { achievement: 'her_name' }, { sound: 'revise' }], next: 'e' },
    e: { who: 'thought', text: 'The name fits in your mouth like a key you\'ve carried for years without knowing what it opened. Ada. Your sister. Younger. Bossier. Last cinnamon knot. Top bunk. Crown cushion.', next: 'f' },
    f: { who: 'thought', text: 'The floor tilts — not much, the way a train leans into a bend — and behind you the landing goes brown and old in an instant: wallpaper peeled, the light gone dim, as if somebody just remembered how long it\'s been.', do: [{ shake: 0.4 }], next: 'g' },
    g: { who: 'thought', text: 'How do you forget a sister?', next: 'h' },
    h: { who: 'thought', text: 'Who would want you to?', do: [{ question: 'q_who' }, { fade: 'out', ms: 2000 }, { freeze: false }] },
  } },
};

export const documents = {
  agent_letter: {
    type: 'letter', title: 'Letter from the estate agent', where: 'Doormat, 17 Alder Row',
    heading: 'HALDEN & CROSS — Residential',
    body: [
      'Re: 17 Alder Row, Merrow.',
      'Dear Mrs Marr, we are pleased to confirm that the sale has completed. As discussed, the furniture will remain under dust sheets until your children have had the chance to "go through it".',
      'We have left one spare key, as requested, with the elder of the two.',
    ],
    sig: 'Yours sincerely, P. Cross',
    note: 'With the elder of the two. That\'s you. The key on your keyring.',
  },
  height_chart: {
    type: 'note', title: 'Height chart', where: 'Kitchen door frame',
    heading: 'Pencil marks on the door frame',
    body: [
      'Dozens of little lines, two columns, each initialled and dated in Mum\'s handwriting.',
      '<b>E — Sept 2005 — 141 cm</b>',
      '<b>A_a — Sept 2005 — 104 cm</b> <i>"still needs her throne to reach the table!!"</i>',
      'The left column stops at 2011. The right column stops at 2010, then carries on in a different pen, in a child\'s handwriting, reaching higher than any child could: <i>"I\'LL BE TALLER THAN YOU ONE DAY."</i>',
    ],
  },
  drawing: {
    type: 'photo', title: 'A child\'s drawing', where: 'Bureau, living room',
    paint: (x, w, h) => paint.drawing(x, w, h),
    caption: '"MY FAMLY". DADS CHAIR by the window (with boats). MUM by the cooker, frying pan. ELLIS behind a cereal box. ME!! on a throne.',
    back: 'On the back, in grown-up handwriting: <i>A_a, aged 5. Breakfast. Dad still away at sea.</i> The name has been rubbed with a thumb until only the outside letters are left.',
  },
  cereal: {
    type: 'note', title: 'Note on a cereal box', where: 'Kitchen cupboard',
    heading: 'MERROW OATS (2005, stale)',
    body: [
      'A box of cereal that has been in this cupboard for a very long time. Sellotaped to the front, a note in Mum\'s writing:',
      '<i>"ELLIS — the box stays at YOUR place, by the door, so you can put it straight back. NO READING AT THE TABLE. (I mean it this time.) — Mum"</i>',
      'Underneath, in your writing, aged about eleven: <i>"the back of the box is the best book in the house"</i>.',
    ],
  },
  rota: {
    type: 'note', title: 'Washing-up rota', where: 'Kitchen wall',
    heading: 'WASHING UP',
    body: ['MON — E', 'TUE — <span class="struck">&nbsp;&nbsp;&nbsp;</span>', 'WED — E', 'THU — <span class="struck">&nbsp;&nbsp;&nbsp;</span> (and E dries)', 'FRI — Mum', 'SAT/SUN — whoever loses at cards'],
    note: 'The other name has been cut out with scissors, carefully, from every line.',
  },
  ...Object.fromEntries([5, 9, 12, 16].map((age) => [`photo_${age}`, {
    type: 'photo', title: `Photograph — you, aged ${age}`, where: 'Living room wall',
    paint: (x, w, h) => paint.familyPhoto(age, false)(x, w, h),
    caption: { 5: 'Halden Point, a windy summer.', 9: 'First day back, school uniform.', 12: 'The garden, with the paddling pool.', 16: 'The tram stop, waiting.' }[age],
    back: 'You stand a little to one side, the way people do when they\'re sharing the frame. Your arm is out, around a shoulder. There is nobody there. The background shows through where someone should be.',
  }])),
};

export const evidence = {
  ev_low_peg: { title: 'The low coat peg', where: '17 Alder Row, hall', body: ['A fifth coat peg, screwed in crooked at a child\'s height. The name tape above it has been worn off.'] },
  ev_throne: { title: 'The crown cushion', where: '17 Alder Row, living room', body: ['A flat cushion with a felt crown and ties for fastening it to a chair. "Still needs her throne to reach the table" — the height chart, 2005.'] },
  ev_machine: { title: 'The answering machine', where: '17 Alder Row, hall', body: ['Message one: Mum. "Tell your sister she\'s still coming on Friday, whatever you say."', 'Message two: a second voice. The tape warps differently every time it plays.'] },
  ev_fragments: { title: 'Three breakfasts', where: '17 Alder Row, kitchen', body: [
    (s) => s.flags['ch3.frag_frag_a'] ? 'A: Mum at the stove end; you by the window; Dad\'s chair by the door.' : '<span class="faded">A version you haven\'t seen yet.</span>',
    (s) => s.flags['ch3.frag_frag_b'] ? 'B: Mum by the window; you by the door; Dad\'s chair at the stove end.' : '<span class="faded">A version you haven\'t seen yet.</span>',
    (s) => s.flags['ch3.frag_frag_c'] ? 'C: Mum at the stove end; Dad\'s chair by the window; you on the wall side.' : '<span class="faded">A version you haven\'t seen yet.</span>',
    'Every version has three chairs. The house remembers four of you.',
  ] },
  ev_tilly_slip: { title: 'Tilly\'s slip', where: '17 Alder Row', body: ['"I tried it on my bedroom at the hospi— at home."', 'She changed the word halfway through.'] },
};

export const people = {
  lorna: { name: 'Lorna Marr', role: 'Your mother', entries: [
    { text: 'Left a message on the machine at Alder Row: "Tell your sister she\'s still coming on Friday, whatever you say."' },
    { text: 'Sold the house. Asked for the furniture to stay sheeted until "the children" could go through it.' },
  ] },
  ada: { name: 'Ada Marr', role: 'Your sister', entries: [
    { text: 'Younger. Top bunk. Crown cushion. The last cinnamon knot, every time.' },
    { text: 'Her name was on the top bunk at 17 Alder Row. You had forgotten it completely.' },
  ] },
};
export const places = {
  alder_house: { name: '17 Alder Row (inside)', where: 'Alder Row, Merrow', entries: [{ text: 'The house you grew up in. Sold, sheeted, and kept exactly as it was — which nobody does.' }] },
  alder_kitchen: { name: 'The Alder Row kitchen', where: '17 Alder Row', entries: [{ text: 'A table that couldn\'t settle on one breakfast until it was remembered properly.' }] },
};
export const memories = {
  breakfast: {
    title: 'Breakfast, 2005', when: 'A school morning',
    scene: [
      'Mum at the stove end, half-standing, because she never sits down until everyone else has eaten. The frying pan spits. The radio says it will rain.',
      'Dad\'s chair by the window, empty. His paper still folded on the seat, because Mum puts it there every morning while he\'s away at sea. Nobody is allowed to move it.',
      'You by the door, behind the cereal box, reading the back of it for the hundredth time.',
      'And on the wall side, kneeling up on a crown cushion so she can reach, your sister, aged five, flicking oats at you one at a time until you look up.',
      'You look up. She grins with her whole face. The table stops being three tables and becomes one.',
    ],
    do: [{ flag: 'ch3.breakfast_memory' }],
  },
  phone_2: {
    title: 'The Phone (2 of 4)', when: 'Thursday night, the lab',
    scene: [
      'The lab again. The same night. You picked up.',
      '"It\'s me," she says, as if that\'s a name. And to you, it is.',
      '"It\'s Mum\'s sixtieth, Ellis. Tomorrow. Seven-thirty, the place at Halden Point with the terrible lobster. You promised. I\'ve told her you\'re coming, so now you have to."',
      'You open your mouth to answer.',
      'The memory stops there, mid-breath, as if whatever you said next has been filed somewhere else.',
    ],
    do: [{ flag: 'mem.phone_2' }, { say: 'Her voice. You were going to say something. You don\'t know what.', ms: 4500 }],
  },
};
export const questions = {
  q_tape: { text: 'Why won\'t the second message play properly?', notes: [{ if: { rule: 3 }, text: 'Rule 3: if you remember something properly, it stops moving.' }] },
  q_gap: { text: 'Who is missing from the photographs?', notes: [{ if: 'ch3.breakfast_memory', text: 'A younger girl. Your sister.' }] },
  q_who: { text: 'Who would want me to forget her?' },
  q_table: { text: 'Where did everyone really sit?', notes: [{ if: { solved: 'kitchen_table' }, text: 'Mum at the stove, Dad\'s empty chair by the window, you by the door, her on the wall side.' }] },
};
export const items = {};
const OPTIONS = ['—', 'Mum', 'Dad\'s empty chair', 'Ellis', 'The girl'];
export const puzzles = {
  kitchen_table: {
    type: 'assign', kind: 'Reconstruction', title: 'The Kitchen Table',
    premise: 'Three versions of the same breakfast, and each one is sure of itself. The house kept other records: things measured, drawn and written down. Put everyone back where they really sat.',
    slots: ['Stove end', 'Window side', 'Door side', 'Wall side'],
    options: OPTIONS,
    solution: ['Mum', 'Dad\'s empty chair', 'Ellis', 'The girl'],
    feedback: (a) => {
      if (a.includes('—')) return 'Every seat had somebody in it. Even the empty one was somebody\'s.';
      if (new Set(a).size < a.length) return 'Nobody sat in two places at once. Not even Mum.';
      if (a[1] === 'Ellis') return 'Not the window. Whatever you remember, the window had boats in it, and the boats were for somebody else.';
      if (a[0] !== 'Mum') return 'Who was always up and down, cooking? Look at the drawing.';
      if (a[2] !== 'Ellis') return 'The cereal box note is very clear about where you sat.';
      return 'Close. The table shivers and doesn\'t settle.';
    },
    hints: [
      'Three versions can\'t all be true. Look for what the house wrote down: the drawing in the bureau, the height chart on the door frame, and the cupboard.',
      'The drawing puts Mum by the cooker and Dad\'s chair by the window. The note on the cereal box says where you sat.',
      'Mum at the stove end. Dad\'s empty chair by the window. You by the door. That leaves the wall side for the girl on the crown cushion.',
    ],
    successText: 'The chairs settle. The table becomes one table.',
    onSolve: [
      { anchor: 'table' },
      { sound: 'success' },
      { achievement: 'kitchen_table' },
      { place: 'alder_kitchen' },
      { say: 'A fourth chair. It wasn\'t there. It was always there.', wait: true, ms: 3500 },
      { memory: 'breakfast' },
      { say: 'Someone small is clapping, slowly, from the hall.', ms: 4000 },
      { objective: 'See who\'s clapping in the hall.' },
    ],
  },
};
export const objectives = {};
