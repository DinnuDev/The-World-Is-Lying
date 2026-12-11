// Chapter 2 — The Street That Moves. Written content.
export const dialogues = {
  arrive: { start: 'a', nodes: {
    a: { who: 'thought', text: 'Daylight. Drizzle. The smell of wet stone and bread.', next: 'b' },
    b: { who: 'thought', text: 'You are standing at the Linden Street tram stop with the bell still in your ears. There is no platform, no tunnel, no stairs behind you. Just the street, carrying on as if it had never been anywhere else.', next: 'c' },
    c: { who: 'thought', text: 'The key on your keyring — the one that fits nothing in the flat — is warm, as if someone has been holding it.', do: [{ objective: 'Find where the spare key belongs.' }] },
  } },
  rafael_stop: { start: 'a', nodes: {
    a: { who: 'rafael', text: 'Morning, chief! You\'re late. The 7:40\'s been and gone.', aside: 'in a tram driver\'s uniform, cap and all', next: 'b' },
    b: { who: 'rafael', text: 'I\'d know. I drove it.', choices: [
      { text: 'You told me you were retired.', to: 'c1' },
      { text: 'We met this morning. On the landing.', to: 'c2' },
      { text: 'Nice hat.', tone: 'dry', to: 'c3', do: [{ inc: 'trust.rafael' }] },
    ] },
    c1: { who: 'rafael', text: 'Retired? Me? I\'ve got eleven years to go and a pension that\'ll buy me one good sandwich. Who told you I was retired?', next: 'd' },
    c2: { who: 'rafael', text: 'Landing? I live over the depot, chief. Have done for years. You\'re thinking of somebody else. Happens. I\'ve got one of those faces. Round.', next: 'd' },
    c3: { who: 'rafael', text: 'Thirty-one years in this hat. It\'s seen things. Mostly the inside of the depot canteen.', next: 'd' },
    d: { who: 'rafael', text: 'Funny thing. This morning I had the brakes on before I came round the corner. Didn\'t know why. Just — had them on. Nothing there, course. Wet rails. Nobody on the platform.', do: [{ flag: 'ch2.met_rafael' }, { flag: 'ch2.rafael_brakes' }, { evidence: 'ev_tram_story' }], next: 'e' },
    e: { who: 'rafael', text: '…', aside: 'he looks at the rails for a while', next: 'f' },
    f: { who: 'rafael', text: 'Anyway! Pereira\'ll tell you the trams stopped in 2011. Don\'t listen. She also says her cat\'s a vegetarian.' },
  } },
  rafael_stop_again: { start: 'a', nodes: {
    a: { branch: [{ if: 'ch2.met_pereira', to: 'b' }, { to: 'c' }] },
    b: { who: 'rafael', text: 'She told you, didn\'t she. 2011. Look — rails. Bell. Me. In a hat. I rest my case.' },
    c: { who: 'rafael', text: 'Go on, I\'m on my break. Ten minutes. Same ten minutes every day, funny enough.' },
  } },
  pereira: { start: 'a', nodes: {
    a: { who: 'pereira', text: 'Paper, love? Fresh tomorrow.', next: 'b' },
    b: { who: 'ellis', text: 'Fresh… tomorrow?', next: 'c' },
    c: { who: 'pereira', text: 'They come off the van early. Don\'t ask me how, I don\'t do the van. Ninety pence. Or nothing, you look like you\'ve had a morning.', do: [{ doc: 'courier2' }, { flag: 'ch2.met_pereira' }, { person: 'pereira' }], next: 'd' },
    d: { who: 'pereira', text: 'Before you ask — no, the tram doesn\'t stop here. Hasn\'t since 2011. They left the rails in because the council couldn\'t afford the digging. Nobody\'s driven on them for years.', choices: [
      { text: 'Rafael says he drove it this morning.', to: 'e1' },
      { text: 'I heard the bell.', to: 'e2' },
    ] },
    e1: { who: 'pereira', text: 'Rafael Duarte? Lovely man. Lives over the depot. Hasn\'t driven anything since his knee went. He comes and stands at that stop every morning though. In the hat.', next: 'f' },
    e2: { who: 'pereira', text: 'Everyone hears the bell, love. It\'s in the street. Like damp.', next: 'f' },
    f: { who: 'pereira', text: '…', aside: 'she lowers her voice', next: 'g' },
    g: { who: 'pereira', text: 'If you\'re going up towards Alder Row, mind the arches. They don\'t like being stared at and they don\'t like being ignored. My late husband used to say the street\'s got a song in it. He was mostly drunk, but he was right about that.', do: [{ evidence: 'ev_tram_contradiction' }, { question: 'q_tram' }] },
  } },
  pereira_again: { start: 'a', nodes: {
    a: { who: 'pereira', text: 'Still here? The arches, love. The song. And buy something from Halvorsen, he\'s been in a mood since the last cinnamon knot went.' },
  } },
  baker: { start: 'a', nodes: {
    a: { branch: [{ if: 'ch2.bought_knot', to: 'z' }, { to: 'b' }] },
    b: { who: 'baker', text: 'You\'re in luck. Last cinnamon knot. Usually she\'s in first and takes it, the little—', next: 'c' },
    c: { who: 'baker', text: '…', aside: 'he stops with the tongs in the air', next: 'd' },
    d: { who: 'baker', text: 'Sorry. I don\'t know who I meant. I had a face in my head and now there\'s nothing in it. Seventy pence.', choices: [
      { text: 'I\'ll take it.', to: 'e' },
    ] },
    e: { who: 'thought', text: 'Warm. Sugar on your fingers. You bite it before you can stop yourself, and the street goes quiet—', do: [{ flag: 'ch2.bought_knot' }, { achievement: 'cinnamon' }, { memory: 'cinnamon' }] },
    z: { who: 'baker', text: 'That was the last one. There\'s always a last one. That\'s the trouble with them.' },
  } },
  tilly_arch: { start: 'a', nodes: {
    a: { who: 'tilly', text: 'You took your time. I\'ve been here since the bell.', choices: [
      { text: 'How did you get here before me?', to: 'b1' },
      { text: 'Tilly. What is that arch?', to: 'b2' },
    ] },
    b1: { who: 'tilly', text: 'Shortcut. Through a cupboard. Don\'t ask, it only works on Thursdays.', next: 'b2' },
    b2: { who: 'tilly', text: 'It\'s a junction. Watch the sign. Now look at me. Now look back.', do: [{ flag: 'ch2.met_tilly' }], next: 'c' },
    c: { who: 'tilly', text: 'It\'ll change when you\'re not looking, because of rule one. But here\'s the clever bit, I worked this out on my own—', next: 'd' },
    d: { who: 'tilly', text: 'Rule two. It always changes in the same order. Like a song.', do: [{ rule: 2 }], next: 'e' },
    e: { who: 'tilly', text: 'Bakery, postbox, lamps. Bakery, postbox, lamps. Every time you look away, it goes one along. Never skips. Never goes backwards.', choices: [
      { text: 'So which one do I want?', to: 'f1' },
      { text: 'What happens if I pick wrong?', to: 'f2' },
    ] },
    f1: { who: 'tilly', text: 'Depends where you\'re going. The arches only let you through to wherever you\'d actually walk. It\'s your way home, not mine. Mine\'s the bus.', next: 'g' },
    f2: { who: 'tilly', text: 'You end up back here looking stupid. It doesn\'t hurt. Grandad tried it nine times. Well — he says nine. I counted twelve.', next: 'g' },
    g: { who: 'tilly', text: 'If you don\'t know your way home, ask somebody who used to watch you walk it. Or eat something. Smells make you remember stuff. That\'s not a rule. That\'s just true.', do: [{ objective: 'Get through the arches to Alder Row.' }, { evidence: 'ev_arch' }] },
  } },
  tilly_arch_again: { start: 'a', nodes: {
    a: { branch: [{ if: { memory: 'cinnamon' }, to: 'b' }, { to: 'c' }] },
    b: { who: 'tilly', text: 'You\'ve got sugar on your chin. Did you remember? Then do what you did when you were little. One arch at a time. Look away to move it along.' },
    c: { who: 'tilly', text: 'Bakery, postbox, lamps. If you don\'t know which, go and smell the bakery. I\'m serious.' },
  } },
  alder_end: { start: 'a', nodes: {
    a: { who: 'thought', text: 'Alder Row. A short street of tall thin houses, and at the end of it, one with no number on the door — only a paler rectangle where a 17 used to be screwed on.', do: [{ freeze: true }, { place: 'alder_row' }], next: 'b' },
    b: { who: 'thought', text: 'SOLD, says the sign. A light is on upstairs. Behind the second window on the left, which you know — you know — was a green room with bunk beds.', next: 'c' },
    c: { who: 'thought', text: 'The spare key turns in the lock as if it has been waiting thirty years to.', do: [{ sound: 'unlock', at: [0, -55.6] }, { resolve: 'q_arch' }], next: 'd' },
    d: { who: 'system', text: '<em>Inside, a voice — a recording, slightly warped — says: "Tell your sister she\'s still coming on Friday, whatever you say."</em>', next: 'e' },
    e: { who: 'thought', text: 'Sister.', do: [{ question: 'q_sister' }, { fade: 'out', ms: 1800 }, { freeze: false }] },
  } },
};

export const documents = {
  courier2: {
    type: 'newspaper', title: 'The Merrow Courier — Friday 15 March (Pereira\'s)', where: 'Pereira\'s, Linden Street',
    date: 'Friday 15 March', edition: 'Morning edition', price: '90p',
    headline: 'Ten years without the tram: Linden Street remembers',
    body: [
      'It is ten years this spring since the last tram ran down Linden Street, and residents say they still hear the bell.',
      '"You don\'t lose a sound like that," said Constance Pereira, who has run the newsagent opposite the old stop since 1994. "It just goes somewhere you can\'t see it."',
      'The rails remain in place. The council says removal "is not a priority". The stop sign, unofficially, has been kept clean by a former driver who visits every morning.',
    ],
    briefs: [{ title: 'Weather', text: 'Bright later. Take a coat anyway.' }],
    note: 'Same date as the paper in your kitchen. A completely different front page. In this one, the tram has been gone for ten years.',
  },
  timetable: {
    type: 'note', title: 'Tram timetable', where: 'Linden Street stop',
    heading: 'ROUTE 4 · LINDEN ST → HALDEN INSTITUTE',
    body: ['Weekdays: <b>07:40</b>', '<span class="faded">07:55 · 08:10 · 08:25 · …</span>', 'A sticker over the whole thing reads: <b>NO SERVICE — LINE CLOSED</b>. It has been peeled back, carefully, from the 07:40 line only.'],
  },
};

export const evidence = {
  ev_rack: { title: 'The newspaper rack', where: 'Pereira\'s', body: ['Every paper on the rack is dated Friday 15 March. Every one has a different headline.'] },
  ev_tram_story: { title: 'Rafael\'s brakes', where: 'Linden Street stop', body: ['Rafael, in uniform, says he drove the 7:40 this morning.', '"I had the brakes on before I came round the corner. Didn\'t know why."'] },
  ev_tram_contradiction: { title: 'Two tram stories', where: 'Linden Street', body: ['Rafael: he drove the 7:40 this morning, and has eleven years left before retiring.', 'Mrs. Pereira: the tram stopped running in 2011; Rafael hasn\'t driven since his knee went.', 'This morning, on the landing, Rafael said he was retired and lived in 4D.'] },
  ev_arch: { title: 'The arches', where: 'Linden Street', body: ['Each arch shows one of three signs: BAKERY, POSTBOX, LAMPS.', 'It changes only when no one is looking at it, and always in that order.', 'Tilly: "The arches only let you through to wherever you\'d actually walk."'] },
};

export const people = {
  pereira: { name: 'Constance Pereira', role: 'Newsagent, Linden Street', entries: [
    { text: 'Sells tomorrow\'s paper. "They come off the van early."' },
    { text: 'Says the tram stopped running in 2011.' },
  ] },
};
export const places = {
  linden: { name: 'Linden Street', where: 'Merrow', entries: [{ text: 'Tram stop, Pereira\'s newsagent, Halvorsen\'s bakery. Three arches that the street rearranges.' }] },
  alder_row: { name: '17 Alder Row', where: 'End of Linden Street', entries: [{ text: 'A tall thin house with no number on the door and a SOLD sign. Your spare key fits it.' }] },
};
export const memories = {
  cinnamon: {
    title: 'Cinnamon Knot', when: 'School years',
    scene: [
      'Every afternoon, the walk home from Halden Street Primary. You\'re older, so you\'re in charge. She is younger, so she is in charge of you.',
      'Past the bakery first, where she always gets the last cinnamon knot and eats it before you can argue.',
      'Left at the red postbox — she makes you touch it for luck, every time, both hands.',
      'Then follow the lamps all the way down to Alder Row, counting them out loud. She always gets the number wrong on purpose so you have to start again.',
    ],
    do: [{ say: 'Bakery. Postbox. Lamps. That\'s the way home.', ms: 5000 }, { flag: 'ch2.knows_route' }],
  },
};
export const questions = {
  q_tram: { text: 'Does the tram still run?', notes: [{ if: 'ch2.rafael_brakes', text: 'Rafael had his brakes on "before he came round the corner".' }] },
  q_arch: { text: 'Which way through the arches?', notes: [{ if: 'ch2.knows_route', text: 'Bakery, then postbox, then lamps.' }] },
  q_sister: { text: 'Do I have a sister?' },
};
export const items = {};
export const puzzles = {};
export const objectives = {};
