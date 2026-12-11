// Chapter 1 — The Ordinary Day. All written content: dialogue, documents,
// evidence, people, places, memories, questions, items and puzzles.
import { paint } from './art.js';

export const dialogues = {
  // ------------------------------------------------------------- Television
  tv_forecast: { start: 'a', nodes: {
    a: { who: 'tv', text: '…and that\'s the picture for this morning. Grey, mild, and the kind of drizzle that can\'t quite commit to being rain.', next: 'b' },
    b: { who: 'tv', text: 'Looking ahead to tomorrow, Friday — and after this morning\'s accident on Linden Street, we\'re expecting things to clear by the afternoon.', next: 'c' },
    c: { who: 'thought', text: 'What accident? It\'s ten past seven. Nothing has happened on Linden Street this morning. Nothing has had time to.', next: 'd' },
    d: { who: 'tv', text: 'Overnight lows of six. A southerly breeze, nothing dramatic. If you\'re heading out—', next: 'e' },
    e: { who: 'tv', text: '…', aside: 'the presenter stops, just slightly too long, looking at something off-camera', next: 'f' },
    f: { who: 'tv', text: '—take a coat anyway.', next: 'g' },
    g: { who: 'thought', text: 'The name along the bottom of the screen has letters missing, like a sign with its bulbs out. A_A M_RR.', next: 'h' },
    h: { who: 'thought', text: 'Marr. That\'s your name.', do: [{ flag: 'ch1.watched_tv' }, { evidence: 'ev_tv' }, { person: 'presenter' }, { question: 'q_presenter' }], next: 'i' },
    i: { branch: [{ if: 'ch1.read_paper', to: 'j' }, { to: null }] },
    j: { who: 'thought', text: 'An accident on Linden Street. A newspaper from tomorrow. Two things that know something you don\'t.' },
  } },
  tv_again: { start: 'a', nodes: {
    a: { branch: [{ if: 'ch1.hall_grew', to: 'late' }, { to: 'early' }] },
    early: { who: 'thought', text: 'The forecast map again. A little cloud sits over Linden Street. The other clouds drift. That one doesn\'t.', do: [{ flag: 'ch1.saw_cloud' }] },
    late: { who: 'tv', text: '…take a coat anyway. …take a coat anyway. …take a—', aside: 'the same three words, looping', next: 'late2' },
    late2: { who: 'thought', text: 'You turn it off at the wall. The screen holds a faint grey ghost of her face for a long time after.', do: [{ flag: 'ch1.tv_off' }] },
  } },

  // ------------------------------------------------------------- Telephone
  phone_call: { start: 'a', nodes: {
    a: { who: 'phone', text: '<em>(static, then a calm voice, close to the receiver)</em> Good morning.', next: 'b' },
    b: { who: 'phone', text: 'You are safe. You are at home. Here is the weather.', next: 'c' },
    c: { who: 'ellis', text: 'Hello? Who is this?', next: 'd' },
    d: { who: 'phone', text: 'Grey this morning, clearing later. If you are feeling unsure, that is normal. Stay where you are.', next: 'e' },
    e: { who: 'phone', text: '…', aside: 'a pause, a click, a different voice — flatter, very polite', next: 'f' },
    f: { who: 'unknown', text: 'Four. One.', next: 'g' },
    g: { who: 'system', text: '<em>The line goes to dial tone.</em>', next: 'h' },
    h: { who: 'thought', text: 'That first voice. You know that voice. You know it the way you know a song you can\'t name — in your shoulders, before your head.', do: [{ question: 'q_voice' }] },
  } },

  // ------------------------------------------------------------- Rafael
  rafael_first: { start: 'a', nodes: {
    a: { who: 'rafael', text: 'Ellis! There you are, I thought you\'d—', next: 'a2' },
    a2: { who: 'rafael', text: '…', aside: 'he stops, frowns at you, then at his newspaper, as if it has let him down', next: 'b' },
    b: { who: 'rafael', text: 'Sorry. Sorry, chief. Thought you were somebody.', choices: [
      { text: 'I am somebody. Ellis. From 4C.', tone: 'warm', to: 'w1', do: [{ inc: 'trust.rafael' }, { flag: 'ch1.rafael_tone', value: 'warm' }] },
      { text: 'You just said my name.', tone: 'guarded', to: 'g1', do: [{ flag: 'ch1.rafael_tone', value: 'guarded' }] },
      { text: 'Most people are somebody.', tone: 'dry', to: 'd1', do: [{ inc: 'trust.rafael' }, { flag: 'ch1.rafael_tone', value: 'dry' }] },
    ] },
    w1: { who: 'rafael', text: '4C? Since when? 4C\'s been empty since the Hendersons went to Spain. Well. Since — no. That\'s not right either.', next: 'w2' },
    w2: { who: 'rafael', text: 'Ignore me. I\'ve had one coffee and it\'s gone straight to my memory.', next: 'm' },
    g1: { who: 'rafael', text: 'Did I? Lucky guess, then. You look like an Ellis. That\'s a compliment, before you ask.', next: 'g2' },
    g2: { who: 'rafael', text: 'Rafael. 4D. Thirty years on this landing, I\'m allowed to get names wrong. It\'s in the lease.', next: 'm' },
    d1: { who: 'rafael', text: 'Ha! Fair enough. Most people are. Rafael, 4D. I\'d shake your hand but I\'ve got the paper in it and I don\'t trust this floor.', next: 'm' },
    m: { who: 'rafael', text: 'You\'re not from the agency, are you? Only the cat\'s been crying at your door since six. Not my cat. I just feed it. That\'s how they get you.', next: 'm2' },
    m2: { who: 'rafael', text: 'Anyway. Can\'t stand here gassing. Got to do nothing all day, and it takes concentration.', do: [{ flag: 'ch1.met_rafael' }, { person: 'rafael' }, { question: 'q_rafael' }, { evidence: 'ev_rafael' }], next: 'q' },
    q: { who: 'rafael', text: 'Something on your mind, chief?', choices: [
      { text: 'There\'s a cat?', to: 'cat' },
      { text: 'What\'s the date on your paper?', if: 'ch1.read_paper', to: 'paper' },
      { text: 'Have you seen the weather this morning?', if: 'ch1.watched_tv', to: 'tv' },
      { text: 'Never mind. Have a good day.', to: 'bye' },
    ] },
    cat: { who: 'rafael', text: 'Ginger thing. Comes and goes. Mostly goes. Some mornings I\'d swear there\'s two of him, but that\'s my eyes. Or it\'s two cats. Life\'s too short.', next: 'q' },
    paper: { who: 'rafael', text: 'Thursday the fourteenth. Same as yesterday, ha — no. Same as it should be. Thursday.', next: 'paper2' },
    paper2: { who: 'rafael', text: '…', aside: 'he folds the front page under, so you can\'t see it', next: 'paper3' },
    paper3: { who: 'rafael', text: 'You get yours from Pereira\'s? She\'s been doing that lately. Selling tomorrow\'s. Says she gets them early off the van. I don\'t ask.', do: [{ flag: 'ch1.rafael_paper' }], next: 'paper4' },
    paper4: { who: 'rafael', text: 'I drove the 7:40 down Linden Street for thirty-one years, you know. You learn not to read the papers. They only tell you what you already knew, a day late.', do: [{ flag: 'ch1.rafael_tram' }], next: 'q' },
    tv: { who: 'rafael', text: 'Don\'t watch it. It\'s all the same girl now, have you noticed? Every channel. Lovely voice. Gets the weather wrong on purpose, I reckon, so you\'ll come back.', next: 'tv2' },
    tv2: { who: 'rafael', text: '…', aside: 'he seems to listen to something for a second — then shakes it off', next: 'q' },
    bye: { who: 'rafael', text: 'Go on then. Mind the stairs, they\'ve painted them. Again. Fourth time this year.' },
  } },
  rafael_again: { start: 'a', nodes: {
    a: { branch: [
      { if: { all: ['ch1.met_tilly', { not: 'ch1.found_door' }] }, to: 'tilly2' },
      { if: { all: ['ch1.hall_grew', { not: 'ch1.met_tilly' }] }, to: 'tilly1' },
      { if: 'ch1.called_back', to: 'phone' },
      { to: 'idle' },
    ] },
    tilly1: { who: 'rafael', text: 'My granddaughter\'s about. Yellow coat, opinions. If she tells you the building\'s moving, humour her. She\'s usually right, that\'s the annoying part.' },
    tilly2: { who: 'rafael', text: 'She give you one of her rules? She\'s got a whole book of them. I\'m in it. "Grandad says things twice."', next: 'tilly3' },
    tilly3: { who: 'rafael', text: 'I don\'t.', next: 'tilly4' },
    tilly4: { who: 'rafael', text: '…I don\'t.' },
    phone: { who: 'rafael', text: 'Heard your phone going. Proper old ring, that. Nobody rings anybody any more. Except Thursdays. Somebody always rings on a Thursday.', do: [{ flag: 'ch1.rafael_thursday' }] },
    idle: { who: 'rafael', text: 'Still here, chief? You look like you\'re waiting for a bus. Trams, round here. Were. Are. Whatever they are this week.' },
  } },

  // ------------------------------------------------------------- Tilly
  tilly_first: { start: 'a', nodes: {
    a: { who: 'tilly', text: 'You\'re the one whose hallway went long.', choices: [
      { text: 'How do you know about my hallway?', to: 'b1' },
      { text: 'And you are…?', to: 'b2' },
      { text: 'Hallways don\'t go long.', tone: 'dry', to: 'b3' },
    ] },
    b1: { who: 'tilly', text: 'I heard it. It creaks when it stretches. Like a trampoline when someone fat gets on it. Not being rude. Physics.', next: 'c' },
    b2: { who: 'tilly', text: 'Tilly. That\'s Grandad. Don\'t tell him about the hallway, he\'ll worry, and then he\'ll make soup, and then we\'ll all have to have soup.', next: 'c' },
    b3: { who: 'tilly', text: 'Yours did. I heard it. It creaks when it stretches.', next: 'c' },
    c: { who: 'tilly', text: 'Everyone\'s hallway does it sometimes. Yours went really long, though. That\'s a record for this floor.', do: [{ flag: 'ch1.met_tilly' }, { person: 'tilly' }], next: 'd' },
    d: { who: 'tilly', text: '<em>(opening a notebook with THINGS THAT MOVED written on the cover, and AND RULES added later in a different pen)</em> Okay. Are you listening? Properly?', choices: [
      { text: 'I\'m listening.', to: 'e', do: [{ inc: 'trust.tilly' }] },
      { text: 'Is this a game?', to: 'e0' },
    ] },
    e0: { who: 'tilly', text: 'Everything\'s a game if you\'re good at it. Listen.', next: 'e' },
    e: { who: 'tilly', text: 'Rule one. If you don\'t look, it can change. If you look, it has to stay.', do: [{ rule: 1 }], next: 'f' },
    f: { who: 'tilly', text: 'That\'s it. That\'s the main one. Everything else is just that one being complicated.', choices: [
      { text: 'That\'s not how anything works.', tone: 'dry', to: 'g1' },
      { text: 'Why does it change?', to: 'g2' },
      { text: 'Who told you that?', to: 'g3' },
    ] },
    g1: { who: 'tilly', text: 'It\'s how this works. Your hallway didn\'t stretch while you were looking at it, did it? See.', next: 'h' },
    g2: { who: 'tilly', text: 'That\'s not a rule question. Rules are <em>what</em>, not <em>why</em>. Why is for grown-ups, and grown-ups never find out, so.', next: 'h' },
    g3: { who: 'tilly', text: 'Nobody. I wrote it down. Grown-ups never write it down. That\'s rule six, but you\'re not ready for rule six.', do: [{ flag: 'ch1.heard_rule6' }], next: 'h' },
    h: { who: 'tilly', text: 'When a hallway goes long, it\'s because there\'s a door at the end of it that nobody wrote down. The hallway has to make room for it.', next: 'i' },
    i: { who: 'ellis', text: 'A door nobody wrote down.', next: 'j' },
    j: { who: 'tilly', text: 'But you can\'t see it if you look at it. Because of rule one. If you look at it, it has to stay a wall.', choices: [
      { text: 'Then how am I supposed to find it?', to: 'k' },
      { text: 'This is ridiculous.', to: 'k0' },
    ] },
    k0: { who: 'tilly', text: 'Yeah. Do you want to know or not?', next: 'k' },
    k: { who: 'tilly', text: 'Mirrors don\'t count as looking. Everybody knows that.', next: 'l' },
    l: { who: 'tilly', text: 'You\'ve got a mirror on the back of your door. I saw it when you went out. Look in the mirror and walk backwards. Don\'t turn round.', next: 'm' },
    m: { who: 'tilly', text: 'If you turn round it\'s just a wall again and you look silly. When you\'re close, reach behind you. Like when you\'re finding a light switch in the dark.', next: 'n' },
    n: { who: 'tilly', text: 'I\'d do it, but it\'s your hallway. It only works for whoever\'s hallway it is.', choices: [
      { text: 'Thank you, Tilly.', to: 'o1', do: [{ inc: 'trust.tilly' }] },
      { text: 'What\'s behind the door?', to: 'o2' },
    ] },
    o1: { who: 'tilly', text: 'You\'re welcome. You\'re quite polite for a grown-up. Grandad says thank you to the kettle.', next: 'end' },
    o2: { who: 'tilly', text: 'Don\'t know. It\'s not my door. Mine just go to the bathroom, mostly.', next: 'end' },
    end: { who: 'tilly', text: 'Go on. I\'m timing you.', do: [{ objective: 'Find the door nobody wrote down.' }, { question: 'q_door' }, { evidence: 'ev_tilly' }] },
  } },
  tilly_again: { start: 'a', nodes: {
    a: { branch: [
      { if: 'ch1.saw_door_in_mirror', to: 'seen' },
      { if: { gte: ['ch1.tilly_asks', 1] }, to: 'two' },
      { to: 'one' },
    ] },
    one: { who: 'tilly', text: 'Mirror. Backwards. Don\'t turn round. I\'m not saying it again.', do: [{ inc: 'ch1.tilly_asks' }] },
    two: { who: 'tilly', text: 'Are you turning round? You\'re turning round, aren\'t you. Keep the mirror in front of you. Walk away from it. The door\'s behind you the whole time.', do: [{ inc: 'ch1.tilly_asks' }] },
    seen: { who: 'tilly', text: 'You saw it, didn\'t you. Your face has gone all serious. Now do the backwards bit. And reach behind you when you get there.' },
  } },

  // ------------------------------------------------------------- The door
  door_open: { start: 'a', nodes: {
    a: { who: 'system', text: '<em>Your hand finds a doorknob where there was only wallpaper. Brass. Cold. Real.</em>', do: [{ sound: 'unlock', at: [0, -11.9] }], next: 'b' },
    b: { who: 'thought', text: 'You don\'t turn round. You turn the handle, and step backwards through a door you have never seen.', do: [{ flag: 'ch1.found_door' }, { achievement: 'door_nobody' }, { resolve: 'q_door' }, { sound: 'door', at: [0, -11.9] }], next: 'c' },
    c: { who: 'thought', text: 'Cold air on the back of your neck. The smell of wet concrete. Somewhere below, a long way below, a bell.', after: [{ objective: 'Go down.' }, { checkpoint: 'door' }, { travel: 'deep', spawn: 'top' }] },
  } },

  platform_end: { start: 'a', nodes: {
    a: { who: 'thought', text: 'A platform. Tiles the colour of old mint. A bench nobody has sat on in years. And a sign.', do: [{ freeze: true }, { place: 'platform' }], next: 'b' },
    b: { who: 'thought', text: 'LINDEN STREET. LAST SERVICE 07:40.', next: 'c' },
    c: { who: 'system', text: '<em>The board above you flickers: 07:40 — LINDEN ST — ON TIME.</em>', do: [{ sound: 'tramBell', at: [-6, -35] }, { caption: '!From the tunnel: a tram bell, twice' }, { shake: 0.05 }], next: 'd' },
    d: { who: 'thought', text: 'Two bells. The 7:40 always rang twice. You know that. You know that the way you know your own name.', next: 'e' },
    e: { who: 'thought', text: 'Light comes up the tunnel. You should step back from the edge.', next: 'f' },
    f: { who: 'thought', text: 'You don\'t.', do: [{ fade: 'out', ms: 1800 }, { freeze: false }] },
  } },

  wake: { start: 'a', nodes: {
    a: { who: 'thought', text: 'Seven twelve. Thursday. Rain against the window, the radiator ticking, the alarm already off.', next: 'b' },
    b: { who: 'thought', text: 'An ordinary day. You have a strong feeling you should get ready for work.', next: 'c' },
    c: { who: 'thought', text: 'You have a weaker feeling, underneath it, that you\'ve had this exact thought before. Recently. Often.' },
  } },
};

// ------------------------------------------------------------------ Documents
export const documents = {
  courier: {
    type: 'newspaper', title: 'The Merrow Courier — Friday 15 March', where: 'Kitchen table, flat 4C',
    date: 'Friday 15 March', edition: 'Late edition', price: '90p',
    headline: 'Linden Street tram line to close after 61 years',
    body: [
      'Merrow Council last night voted seven to two to close the Linden Street tramway, ending a service that has run, in one form or another, since before most of its passengers were born.',
      'Councillor Ines Haddad called the decision "a sad necessity", citing falling passenger numbers and the cost of replacing track along the river stretch. Campaigners vowed to fight on. "You don\'t close a street\'s memory to save money," said Brigid Lowe, 71, who has ridden the 7:40 every weekday for forty years. "Where am I supposed to sit and read?"',
      'The council confirmed that drivers on the route will be offered redeployment. One former driver, R. Duarte, who drove the line for thirty-one years, declined to comment.',
      'The final service is expected to run in the autumn. A commemorative timetable will be available from the depot.',
    ],
    briefs: [
      { title: 'Linden St. stop closed', text: 'Services were suspended this morning following an incident at the Linden Street stop at approximately 7:40. A Merrow Transit spokesperson said: "Our thoughts are with the family." Police have asked witnesses to come forward.' },
      { title: 'Clinic trial extended', text: 'Merrow General\'s Continuity Clinic will continue to accept long-term patients until further notice, the hospital trust confirmed.' },
      { title: 'Weather', text: 'Clearing by the afternoon. Take a coat anyway. — p.14' },
      { title: 'Lost', text: 'Ginger cat, answers to nothing. Calloway Building area. Possibly two of them.' },
    ],
    note: 'Dated tomorrow. It reports an incident at 7:40 this morning — tomorrow morning — as if it has already happened.',
  },
  calendar: {
    type: 'calendar', title: 'Kitchen calendar — March', where: 'Kitchen wall', heading: 'March', days: 31, offset: 4,
    marks: { 14: 'calibration — <i>late</i>', 15: '<b style="color:#b4372f">MUM 60 — DON\'T CANCEL</b>', 16: 'cinema w/ A. 7:30?' },
    footer: 'Two handwritings. Yours on the 14th. Someone else\'s on the 15th, pressed hard enough to dent the page. On the 16th, both of you.',
  },
  prescription: {
    type: 'note', title: 'Prescription label', where: 'Bathroom cabinet',
    heading: 'MERROW GENERAL — CONTINUITY CLINIC',
    body: ['Patient: MARR, E. &nbsp; Ward C / 7', 'One tablet at night if the dreams return.', 'Do not take with alcohol. Do not operate machinery.', 'Repeats remaining: 0 of 0'],
    sig: 'The bottle is full. The seal has never been broken.',
  },
  okoro_note: {
    type: 'note', title: 'Note under the door', where: 'Hallway floor, flat 4C',
    body: ['Dear 4C,', 'Your parcel came to mine AGAIN. I have left it with Rafael because I am not a post office.', 'Also your hallway was making That Noise again last night. Please get it seen to. Some of us have work.', 'Regards,'],
    sig: 'Mrs. Okoro, 4A',
  },
  postcard: {
    type: 'letter', title: 'Postcard on the fridge', where: 'Fridge door, flat 4C (it wasn\'t there before)',
    heading: 'Greetings from Halden Point',
    body: ['E —', 'Saw this and thought of you, mostly because it\'s grey and so are you.', 'Dinner FRIDAY. Mum\'s sixty. You promised in front of witnesses (me).', 'Don\'t you dare.'],
    sig: '— A. x',
    note: 'The magnet holding it is shaped like a tram.',
  },
  residents: {
    type: 'note', title: 'Residents\' board', where: 'Fourth-floor landing',
    heading: 'CALLOWAY BUILDING — FLOOR 4',
    body: ['4A — Okoro', '4B — (vacant)', '4C — Marr, E. <span class="faded">(+ A.)</span>', '4D — Duarte, R.', '<small>Lift out of order. Please use stairs. Stairs being painted. Please use lift.</small>'],
    note: 'Someone added "+ A." to your flat in pencil, a long time ago. It has nearly worn away.',
  },
  photo_beach: {
    type: 'photo', title: 'Photograph — Halden Point', where: 'Bedroom wall, flat 4C',
    paint: paint.beachPhoto, caption: 'Halden Point, \'09',
    back: 'You, at the edge of the sea. Beside you, someone has been scratched out of the picture — carefully, finely, as if with a fingernail, over a long time.',
  },
  photo_hall: {
    type: 'photo', title: 'Photograph — a hallway', where: 'The new end of the hallway, flat 4C',
    paint: paint.hallPhoto, caption: '<i>(no caption)</i>',
    back: 'Your hallway. The same wallpaper, the same floorboards. And at the far end, a door. In the photograph it is plainly there.',
    after: [{ flag: 'ch1.saw_hall_photo' }],
  },
  chores: {
    type: 'child', title: 'Chore chart', where: 'The green room',
    heading: 'CHORES!!',
    body: ['ELLIS — bins &nbsp; ✓ ✓ ✗', '<span class="struck">&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</span> — feed the fish &nbsp; ✓ ✓ ✓ ✓', '(she ALWAYS does it)'],
    note: 'The second name has been scribbled out so thoroughly the pen went through the paper.',
  },
};

// ------------------------------------------------------------------ Evidence
export const evidence = {
  ev_tv: { title: 'The weather forecast', where: 'Television, living room', body: ['The presenter described "this morning\'s accident on Linden Street" at ten past seven, before anything could have happened.', 'Her name on screen was missing letters: A_A M_RR.', 'She signed off: "Take a coat anyway."'] },
  ev_stopped_clock: { title: 'The stopped clock', where: 'Kitchen', body: ['The kitchen clock has stopped at 7:40. Not slow — stopped.', 'The bedroom alarm says 7:12. The living-room clock says 7:13 and is running.'] },
  ev_hall: { title: 'The longer hallway', where: 'Flat 4C', body: ['The hallway now runs about four metres further than it did. The wallpaper continues seamlessly.', 'It changed while you weren\'t looking at it.'] },
  ev_mirror_door: { title: 'A door in the mirror', where: 'Mirror on the front door', body: ['In the mirror, a plain dark door stands at the far end of the hallway.', 'Turning to face it directly shows only wallpaper.'] },
  ev_rafael: { title: 'Rafael knew my name', where: 'Fourth-floor landing', body: ['Rafael from 4D greeted you by name, then insisted you\'d never met.', 'He thought 4C had been empty since "the Hendersons". Then he wasn\'t sure.'] },
  ev_tilly: { title: 'Tilly\'s explanation', where: 'Fourth-floor landing', body: ['"When a hallway goes long, it\'s because there\'s a door at the end of it that nobody wrote down."', '"Mirrors don\'t count as looking."'] },
  ev_phone: { title: 'The phone call', where: 'Living room', body: ['A calm recorded voice: "Good morning. You are safe. You are at home. Here is the weather."', 'Then a second voice, flat and polite: "Four. One."'] },
  ev_peg: { title: 'Four coat pegs', where: 'Hallway', body: ['Four pegs. Three coats. The empty peg has a faint mark on the wall behind it, where a wet coat once hung often enough to stain.'] },
  ev_mug: { title: 'A second mug', where: 'Kitchen table', body: ['A red mug with a chip in the rim, still warm, on the far side of the table. It wasn\'t there before the kitchen changed.'] },
  ev_books: { title: 'Your bookshelf', where: 'Living room', body: ['Architecture monographs. Floor plans in folders. "The Grammar of Rooms", spine cracked to death, margins full of your handwriting.', 'A book about memory palaces, never opened.'] },
};

export const people = {
  ellis: { name: 'Ellis Marr', role: 'You', entries: [
    { text: 'Lives in flat 4C, Calloway Building, 22 Linden Street. Probably.' },
    { text: 'Has a strong sense of needing to get ready for work. Can\'t quite remember what the work is.' },
    { if: 'ch1.read_paper', text: 'Woke on Thursday 14 March. The newspaper says Friday.' },
  ] },
  presenter: { name: 'The weather presenter', role: 'Merrow Local television', entries: [
    { text: 'Name on screen: A_A M_RR. The same surname as you.' },
    { text: 'Spoke of an accident on Linden Street that hasn\'t happened yet.' },
    { if: 'ch1.rafael_tram', text: 'Rafael says every channel has "the same girl" on now.' },
    { if: 'ch1.called_back', text: 'The voice on the phone sounded like hers. Calmer. Recorded.' },
  ] },
  rafael: { name: 'Rafael Duarte', role: 'Neighbour, flat 4D', entries: [
    { text: 'Retired tram driver. Calls everyone "chief". Feeds a cat that isn\'t his.' },
    { text: 'Greeted you by name, then decided he\'d never met you.' },
    { if: 'ch1.rafael_tram', text: 'Drove the 7:40 down Linden Street for thirty-one years.' },
    { if: 'ch1.rafael_paper', text: 'His newspaper says Thursday. He wouldn\'t let you see the front page.' },
    { if: 'ch1.rafael_thursday', text: '"Somebody always rings on a Thursday."' },
  ] },
  tilly: { name: 'Tilly', role: 'Rafael\'s granddaughter', entries: [
    { text: 'About ten. Yellow raincoat. Keeps a notebook: THINGS THAT MOVED (AND RULES).' },
    { text: 'Talks about the building changing as if it were weather.' },
    { if: 'ch1.heard_rule6', text: 'Says grown-ups never write the rules down. Says that\'s rule six.' },
  ] },
};

export const places = {
  flat4c: { name: 'Flat 4C', where: 'Calloway Building, Linden Street', entries: [
    { text: 'Your flat. Bedroom, bathroom, kitchen, living room, a hallway with amber wallpaper.' },
    { if: 'ch1.hall_grew', text: 'The hallway is longer than it was this morning.' },
    { if: 'ch1.kitchen_changed', text: 'The kitchen door once opened onto a green bedroom with bunk beds.' },
  ] },
  landing: { name: 'Fourth-floor landing', where: 'Calloway Building', entries: [{ text: 'Four flats. Stairs up, and stairs down that are taped off for painting.' }] },
  green_room: { name: 'The green room', where: 'Where the kitchen was', entries: [{ text: 'A child\'s bedroom with bunk beds and a chore chart. Two children slept here.' }, { text: 'It is the same size and shape as your kitchen.' }] },
  platform: { name: 'Linden Street platform', where: 'Below the Calloway Building — far below', entries: [{ text: 'A tram platform at the bottom of a stairwell that shouldn\'t exist. Last service: 07:40.' }] },
};

export const memories = {
  green_room: {
    title: 'The Top Bunk', when: 'Childhood',
    scene: [
      'Two kids, one bunk bed. The argument is about the top bunk, because it is always about the top bunk.',
      '"You had it last year." "I\'m older." "You\'re older every year. That\'s not a reason, that\'s just a fact."',
      'You give in. You always give in to her, and she knows it, and she hangs upside down off the top bunk to say thank you with her hair hanging like a curtain.',
      'You can\'t see her face. The memory keeps her turned towards the window, the way a photograph keeps its secrets.',
    ],
    do: [{ flag: 'ch1.green_memory' }, { say: 'Her. Whoever she is, there was a her. You shared a room.', ms: 4500 }],
  },
  phone_1: {
    title: 'The Phone (1 of 4)', when: 'A Thursday night',
    scene: [
      'A lab at night. Fluorescent hum. Floor plans everywhere, held down with mugs.',
      'Your phone buzzes face-down on the desk. You let it ring. You\'re nearly finished, it\'s late, and you know who it is.',
      'It rings again.',
      'You pick it up.',
      'The memory ends there, cleanly, like a page cut out with a ruler.',
    ],
  },
};

export const questions = {
  q_paper: { text: 'Why is the newspaper dated tomorrow?', notes: [{ if: 'ch1.rafael_paper', text: 'Rafael\'s paper says Thursday. He says Mrs. Pereira sells "tomorrow\'s".' }] },
  q_presenter: { text: 'Why does the weather presenter share my surname?', notes: [{ if: 'ch1.called_back', text: 'The voice on the phone sounded like hers.' }] },
  q_hall: { text: 'Was the hallway always this long?', notes: [{ if: 'ch1.met_tilly', text: 'Tilly: hallways go long to make room for a door that nobody wrote down.' }] },
  q_rafael: { text: 'Why did Rafael know my name?' },
  q_door: { text: 'What is the door nobody wrote down?', notes: [{ if: 'ch1.found_door', text: 'It opened onto stairs. Down.' }] },
  q_voice: { text: 'Whose voice was on the phone?' },
  q_photo: { text: 'Who was scratched out of the photograph?', notes: [{ if: 'ch1.green_memory', text: 'You shared a bedroom with someone once. "She always does it."' }] },
};

export const items = {
  keys: { name: 'House keys', desc: 'Three keys on a tram-shaped keyring. One of them doesn\'t fit anything in the flat.' },
  cinema_stub: { name: 'Cinema ticket', desc: 'Merrow Picturehouse. Saturday 16 March, 19:30. Two seats, row F. Unused.' },
  hairband: { name: 'Hairband', desc: 'Yellow, stretched, a long dark hair still wound round it. Not yours.' },
};

export const puzzles = {
  drawer: {
    type: 'dial', digits: 3, kind: 'Lock', title: 'Bedside drawer',
    premise: 'A cheap three-digit combination lock. A strip of masking tape across the drawer, in your own handwriting: <b>THE TIME IT STOPPED.</b>',
    solution: '740',
    check: (a) => a === '740',
    feedback: (a) => (a === '712' || a === '713' ? 'That clock is still running. Something here has stopped.' : null),
    hints: [
      'The tape doesn\'t mean when you stopped. It means when something in this flat stopped.',
      'Every clock in the flat tells a different time. Only one of them isn\'t moving.',
      'The kitchen clock stopped at twenty to eight.',
    ],
    successText: 'The lock drops open.',
    onSolve: [
      { sound: 'drawer', at: [4.55, -7.6] },
      { achievement: 'drawer_740' },
      { give: 'cinema_stub' }, { give: 'hairband' },
      { say: 'A cinema ticket for two, never used. A yellow hairband. And under them, your phone. An old one, cracked, switched off. It won\'t switch on. Holding it, you remember—', wait: true },
      { memory: 'phone_1' },
    ],
  },
};

export const objectives = {};
