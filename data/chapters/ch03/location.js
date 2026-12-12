// Chapter 3 — 17 Alder Row. The house Ellis grew up in, sold and sheeted.
// The kitchen table cannot settle on one breakfast: every time nobody is
// looking it rearranges itself into another remembered version. Remembering
// the true one properly makes it stop (Rule 3). Upstairs is the green room.
import { tex } from './art.js';

const UP = 2.8; // first-floor height
const solved = { solved: 'kitchen_table' };
const unsolved = { not: { solved: 'kitchen_table' } };
const frag = (s) => ({ all: [unsolved, { state: ['table', s] }] });
const remembered = { memory: 'breakfast' };
const FADED = { kind: 'wallpaper', opts: { base: '#a8a48c', stripe: '#9a957c', motif: '#8a836a', seed: 17 } };
const SHEET = 0xdcd8cf;

// Kitchen table, seats and the three conflicting breakfasts.
const T = { x: 3.8, z: -3.6 };
const SEAT = {
  stove: { x: T.x, z: T.z - 0.75, rot: 0 },
  wall: { x: T.x, z: T.z + 0.75, rot: 180 },
  window: { x: T.x + 1.0, z: T.z, rot: 270 },
  door: { x: T.x - 1.0, z: T.z, rot: 90 },
};
// Where each thing sits in each version: [chairs], ellis's mug, dad's paper.
const VERSIONS = {
  frag_a: { chairs: ['stove', 'window', 'door'], mug: 'window', paper: 'door' },
  frag_b: { chairs: ['stove', 'window', 'door'], mug: 'door', paper: 'stove' },
  frag_c: { chairs: ['stove', 'window', 'wall'], mug: 'wall', paper: 'window' },
  true: { chairs: ['stove', 'window', 'door', 'wall'], mug: 'door', paper: 'window' },
};
const toward = (s, k) => ({ x: T.x + (SEAT[s].x - T.x) * k, z: T.z + (SEAT[s].z - T.z) * k });
const tableProps = [];
for (const [v, d] of Object.entries(VERSIONS)) {
  const when = v === 'true' ? solved : frag(v);
  for (const s of d.chairs) tableProps.push({ type: 'chair', ...SEAT[s], color: v === 'true' && s === 'wall' ? 0xc9b07a : 0x7a5a3c, when });
  const m = toward(d.mug, 0.45);
  tableProps.push({ type: 'mug', x: m.x, y: 0.785, z: m.z, color: 0x3a6ea5, when });
  tableProps.push({ type: 'paperProp', x: SEAT[d.paper].x, y: 0.48, z: SEAT[d.paper].z, w: 0.3, d: 0.22, color: 0xe6dfcf, when });
}
// The true breakfast also has her cushion, her bowl and Mum's teapot.
tableProps.push(
  { type: 'block', x: SEAT.wall.x, y: 0.475, z: SEAT.wall.z, w: 0.4, h: 0.09, d: 0.4, color: 0xd08a2a, collide: false, when: solved },
  { type: 'mug', x: toward('wall', 0.42).x, y: 0.785, z: toward('wall', 0.42).z, color: 0xe0b440, when: solved },
  { type: 'mug', x: toward('stove', 0.42).x, y: 0.785, z: toward('stove', 0.42).z, color: 0xe8e2d6, when: solved },
);

export const alder = {
  id: 'alder',
  background: 0x0e1013,
  ambient: { sky: 0xc4c8cc, ground: 0x3e342a, intensity: 0.75 },
  sun: { color: 0xe6ecf2, intensity: 0.8, pos: [12, 10, 4], target: [0, 0, -6], extent: 14 },
  ambience: 'apartment', acoustics: 'room', music: 'unease',
  cameraMaxY: 2.45,
  spawns: { door: [0, -1.0, 180], kitchen: [2.2, -3.5, 90], landing: [0, -14.6, 180] },
  rooms: [
    { id: 'hall', rect: [-1, -8, 1, 0], floor: { kind: 'wood', tile: 1.6 }, wall: FADED, footstep: 'wood', place: 'alder_house',
      openings: [{ side: 's', at: 0, w: 1.0 }, { side: 'w', at: -2.5, w: 1.0 }, { side: 'e', at: -3.6, w: 1.0 }, { side: 'n', at: 0, w: 1.9, h: 2.4, frame: false }] },
    { id: 'living', rect: [-6.5, -6, -1, 0], floor: { kind: 'wood', opts: { seed: 23 }, tile: 1.6 }, wall: { kind: 'wallpaper', opts: { base: '#9aa28c', stripe: '#8d957e', motif: '#7a826a', seed: 29 } }, footstep: 'wood',
      openings: [{ side: 'e', at: -2.5, w: 1.0 }] },
    { id: 'kitchen', rect: [1, -6.5, 6.5, -1], floor: { kind: 'checker', opts: { a: '#e6e0cf', b: '#7a1f1a' }, tile: 1.4 }, wall: { kind: 'tile', opts: { base: '#e8e4d6', size: 24 } }, footstep: 'tile', place: 'alder_kitchen',
      openings: [{ side: 'w', at: -3.6, w: 1.0 }] },
    { id: 'stair', rect: [-1, -14, 1, -8], h: UP + 2.7, floor: false, open: ['n', 's'], wall: FADED, footstep: 'wood', acoustics: 'stair' },
    { id: 'landing', rect: [-1, -17, 1, -14], y: UP, floor: { kind: 'wood', tile: 1.6 }, wall: FADED, footstep: 'wood', open: ['s'],
      openings: [{ side: 'w', at: -15.5, w: 0.9 }, { side: 'e', at: -15.5, w: 0.9 }] },
    { id: 'green', rect: [-5.5, -17.5, -1, -13.5], y: UP, floor: { kind: 'carpet', opts: { base: '#6b5a48' }, tile: 2 }, wall: { kind: 'nursery' }, footstep: 'carpet', place: 'green_room',
      openings: [{ side: 'e', at: -15.5, w: 0.9 }] },
  ],
  ramps: [
    { rect: [-1, -14, 1, -8], y0: 0, y1: UP },
    { rect: [-1, -17, 1, -14], y0: UP, y1: UP },
    { rect: [-5.5, -17.5, -1, -13.5], y0: UP, y1: UP },
  ],
  revisions: [
    {
      id: 'table', ledger: ['frag_a', 'frag_b', 'frag_c'], loop: true, delay: 0.8,
      when: { all: ['ch3.saw_table', unsolved] },
      watch: [[T.x, T.z, 0.9], [T.x - 0.9, T.z, 0.6], [T.x + 0.9, T.z, 0.6], [T.x, T.z - 0.6, 0.6], [T.x, T.z + 0.6, 0.6]],
      enter: {
        frag_a: [{ sound: 'revise', at: [T.x, T.z] }, { caption: '!Behind you, chair legs scrape across tiles' }],
        frag_b: [{ sound: 'revise', at: [T.x, T.z] }, { caption: '!Behind you, chair legs scrape across tiles' }],
        frag_c: [{ sound: 'revise', at: [T.x, T.z] }, { caption: '!Behind you, chair legs scrape across tiles' }, { once: 'ch3.saw_third', do: [{ say: 'Three versions now. Every one of them sure of itself.', ms: 4000 }] }],
      },
    },
  ],
  props: [
    // ---------------- Hall
    { id: 'front_door', type: 'door', x: 0, z: -0.02, rot: 180, w: 0.9, color: 0x3d4a3f },
    { type: 'paperProp', x: 0.2, z: -0.6, w: 0.24, d: 0.16, color: 0xf2efe8, when: { not: 'ch3.read_agent' },
      interact: { label: 'Pick up', name: 'Letter on the mat', r: 1.0, actions: [{ flag: 'ch3.read_agent' }, { doc: 'agent_letter' }] } },
    { type: 'coatRack', x: 0.95, y: 0, z: -1.2, rot: 270, empty: [0, 1, 2, 3], interact: { label: 'Look', name: 'Coat pegs', r: 1.1, actions: [{ say: 'Four pegs at grown-up height and one lower down, screwed in crooked by somebody who wasn\'t allowed the drill. Above the low one, a strip of tape with the name worn off.' }, { evidence: 'ev_low_peg' }] } },
    { type: 'sideTable', x: -0.72, z: -5.6 },
    { type: 'phone', x: -0.72, y: 0.65, z: -5.6, interact: { label: 'Play', name: 'Answering machine', y: 0.7, r: 1.2, actions: [
      { if: { not: remembered }, then: [{ dialogue: 'machine_warped' }],
        else: [{ if: { not: { memory: 'phone_2' } }, then: [{ dialogue: 'machine_clear' }], else: [{ say: 'The tape has run out. The little red light blinks anyway, patiently, as if there might be more.' }] }] },
    ] } },
    { type: 'frame', x: 0.93, y: 1.25, z: -2.95, rot: 270, w: 0.1, h: 0.62, tex: tex.heightChart(), color: 0xe8e4da,
      interact: { label: 'Look', name: 'Height chart', y: 1.2, r: 1.2, actions: [{ doc: 'height_chart' }, { once: 'ch3.clue_height', do: [{ inc: 'ch3.clues' }] }] } },
    { type: 'frame', x: -0.93, y: 1.5, z: -6.9, rot: 90, w: 0.5, h: 0.4, tex: tex.photo(21, false), when: { not: remembered } },
    { type: 'frame', x: -0.93, y: 1.5, z: -6.9, rot: 90, w: 0.5, h: 0.4, tex: tex.photo(21, true), when: remembered },
    // ---------------- Living room (sheeted)
    { type: 'sofa', x: -3.8, z: -0.9, rot: 180, color: SHEET, interact: { label: 'Look', name: 'Sheeted sofa', y: 0.6, r: 1.4, actions: [{ say: 'Dust sheets over everything, tucked in neatly. Somebody wanted the furniture kept for later. Under the sheet, the sofa still has the dip in the left cushion where you used to read.' }] } },
    { type: 'armchair', x: -5.8, z: -3.0, rot: 90, color: SHEET, interact: { label: 'Lift the sheet', name: 'Sheeted armchair', y: 0.6, r: 1.3, actions: [{ say: 'Under the sheet: a flat cushion with a crown sewn on in yellow felt, and ties to fasten it to a chair. Somebody small sat on this to reach the table.' }, { once: 'ch3.found_throne', do: [{ evidence: 'ev_throne' }] }] } },
    { type: 'rug', x: -3.8, z: -3.0, w: 2.6, d: 1.8, color: 0x6a5a45 },
    { type: 'block', x: -3.6, y: 0, z: -5.6, w: 1.4, h: 0.9, d: 0.6, color: SHEET, interact: { label: 'Look', name: 'Sheeted bureau', y: 0.9, r: 1.3, actions: [{ say: 'The bureau drawers are empty except for one thing, slid flat at the back where a child would hide treasure.' }, { doc: 'drawing' }, { once: 'ch3.clue_drawing', do: [{ inc: 'ch3.clues' }] }] } },
    { type: 'block', x: -1.6, y: 0, z: -5.7, w: 0.9, h: 1.0, d: 0.5, color: 0x5a4a3a },
    { type: 'window', x: -4.2, y: 1.5, z: -0.08, rot: 180, w: 1.4, h: 1.2, curtain: 0x8a7a50 },
    { type: 'pictureFrame', x: -1.07, y: 1.6, z: -4.4, rot: 270, w: 0.5, h: 0.4, art: 3 },
    ...[5, 9, 12, 16].flatMap((age, i) => [
      { type: 'frame', x: -6.43, y: 1.55, z: -1.4 - i * 1.0, rot: 90, w: 0.4, h: 0.5, tex: tex.photo(age, false), when: { not: remembered },
        interact: { label: 'Look', name: `Photograph (age ${age})`, y: 1.55, r: 1.1, actions: [{ doc: `photo_${age}` }, { once: 'ch3.saw_photos', do: [{ question: 'q_gap' }] }] } },
      { type: 'frame', x: -6.43, y: 1.55, z: -1.4 - i * 1.0, rot: 90, w: 0.4, h: 0.5, tex: tex.photo(age, true), when: remembered,
        interact: { label: 'Look', name: `Photograph (age ${age})`, y: 1.55, r: 1.1, actions: [{ say: 'The gap beside you has filled in, faintly. A girl, younger, mid-laugh. Not sharp yet. Remembered, not seen.' }] } },
    ]),
    // ---------------- Kitchen
    { type: 'counter', x: 4.0, z: -6.12, w: 3.6, sink: true, stove: true, interact: { label: 'Look', name: 'Cooker', y: 0.9, r: 1.3, actions: [{ say: 'An old gas cooker, disconnected. A frying pan still on the back ring, washed and dry, waiting for somebody to come down and do the eggs.' }] } },
    { type: 'table', x: T.x, z: T.z, w: 1.4, d: 0.9, color: 0x7a5a3c, interact: { label: 'Look', name: 'Kitchen table', y: 0.8, r: 1.7, actions: [{ flag: 'ch3.saw_table' }, { if: unsolved, then: [{ call: 'describeTable' }], else: [{ say: 'Four chairs. Mum by the stove, Dad\'s by the window with the paper on it, yours by the door, hers on the wall side with the crown cushion. It stays.' }] }] } },
    ...tableProps,
    { type: 'cabinet', x: 1.6, y: 1.55, z: -6.42, rot: 0, w: 0.9, h: 0.6, color: 0xd8cfb9, interact: { label: 'Open', name: 'Cupboard', y: 1.5, r: 1.3, actions: [{ doc: 'cereal' }, { once: 'ch3.clue_cereal', do: [{ inc: 'ch3.clues' }] }] } },
    { type: 'frame', x: 1.6, y: 1.45, z: -6.3, rot: 0, w: 0.2, h: 0.28, tex: tex.cereal(), color: 0xe0b440 },
    { type: 'wallClock', x: 6.43, z: -5.4, rot: 270, hh: 7, mm: 40, y: 1.9, interact: { label: 'Look', name: 'Kitchen clock', y: 1.9, r: 1.6, actions: [{ say: 'Twenty to eight. Stopped. Every clock you own has learned the same trick.' }] } },
    { type: 'window', x: 6.43, y: 1.5, z: -3.6, rot: 270, w: 1.4, h: 1.2, curtain: 0xd9c9a0 },
    { type: 'radiator', x: 6.38, z: -2.0, rot: 270 },
    { type: 'frame', x: 3.0, y: 1.5, z: -1.08, rot: 180, w: 0.4, h: 0.5, color: 0xd8cfb9, tex: tex.agentLetter(), interact: { label: 'Read', name: 'Note on the wall', y: 1.5, r: 1.2, actions: [{ doc: 'rota' }] } },
    // ---------------- Stairs and landing
    { type: 'stairs', x: 0, y: 0, z: -8, w: 1.9, steps: 16, rise: UP / 16, run: 6 / 16, collide: false, color: 0x6b4a31 },
    { type: 'door', x: 1.0, y: UP, z: -15.5, rot: 270, w: 0.9, color: 0xe8e4da, interact: { label: 'Try', name: 'Bathroom door', y: UP + 1, r: 1.1, actions: [{ say: 'Painted shut. Layers and layers of white gloss. You remember queueing outside it every morning.' }] } },
    { id: 'green_door', type: 'door', x: -1.0, y: UP, z: -15.5, rot: 90, w: 0.9, color: 0x5d7a4a, openWhen: 'ch3.green_open' },
    { type: 'frame', x: 0, y: UP + 1.5, z: -16.93, rot: 0, w: 0.6, h: 0.45, tex: tex.photo(12, false), when: { not: remembered } },
    { type: 'frame', x: 0, y: UP + 1.5, z: -16.93, rot: 0, w: 0.6, h: 0.45, tex: tex.photo(12, true), when: remembered },
    // ---------------- Green room (upstairs, original)
    { type: 'bunkbed', x: -5.0, y: UP, z: -15.4, rot: 0 },
    { type: 'sign', x: -4.48, y: UP + 1.5, z: -16.0, rot: 90, w: 0.3, h: 0.13, tex: tex.nameTag('ADA') },
    { type: 'table', x: -2.6, y: UP, z: -17.1, w: 1.0, d: 0.5, h: 0.7, color: 0xc9b07a },
    { type: 'chair', x: -2.6, y: UP, z: -16.5, rot: 180, color: 0xc9b07a },
    { type: 'rug', x: -3.2, y: UP + 0.005, z: -15.5, w: 2.0, d: 1.6, color: 0x8a7a50 },
    { type: 'window', x: -3.2, y: UP + 1.5, z: -13.58, rot: 180, w: 1.2, h: 1.1, curtain: 0xe0b440 },
    { type: 'wallClock', x: -5.43, y: UP + 1.9, z: -17.0, rot: 90, hh: 7, mm: 40 },
    { type: 'boxes', x: -1.6, y: UP, z: -14.1 },
  ],
  lights: [
    { x: 0, y: 2.45, z: -2.5, color: 0xffd6a0, intensity: 4, distance: 6, fixture: true },
    { x: 0, y: 2.45, z: -6.2, color: 0xffd6a0, intensity: 3, distance: 6, fixture: true, minor: true },
    { x: -3.8, y: 2.45, z: -3, color: 0xe8e2d2, intensity: 4.5, distance: 8, fixture: true },
    { x: 3.8, y: 2.45, z: -3.6, color: 0xf2efe6, intensity: 6, distance: 8, fixture: true },
    { x: 3.8, y: 1.6, z: -3.6, color: 0xffcf96, intensity: 2.5, distance: 4, when: solved },
    { x: 0, y: UP + 2.2, z: -11, color: 0xffd6a0, intensity: 4, distance: 7, fixture: true },
    { x: 0, y: UP + 2.45, z: -15.5, color: 0xffd6a0, intensity: 3.5, distance: 6, fixture: true },
    { x: -3.2, y: UP + 2.3, z: -15.5, color: 0xc8e0a8, intensity: 5, distance: 7, fixture: true },
  ],
  npcs: [
    { id: 'tilly', look: 'tilly', name: 'Tilly', x: -0.3, z: -7.3, rot: 200, when: solved,
      talk: [{ if: { not: 'ch3.met_tilly' }, then: [{ dialogue: 'tilly_house' }], else: [{ dialogue: 'tilly_house_again' }] }] },
  ],
  interactables: [
    { id: 'green_try', x: -0.55, z: -15.5, y: UP + 1.0, r: 0.9, label: 'Open', name: 'Green door', when: { not: 'ch3.green_open' },
      actions: [{ if: { memory: 'phone_2' }, then: [{ flag: 'ch3.green_open' }, { sound: 'door', at: [-1, -15.5] }, { say: 'It opens the way it always did: stiff at the top, then all at once.' }],
        else: [{ say: 'It won\'t give. Not locked — held. From the other side, very quietly, someone small says, "Not yet. You haven\'t listened properly."' }, { once: 'ch3.door_held', do: [{ objective: 'Listen to the answering machine again.' }] }] }] },
    { id: 'top_bunk', x: -4.45, z: -15.2, y: UP + 1.4, r: 1.4, label: 'Look', name: 'Top bunk', when: { not: 'ch3.read_tag' },
      actions: [{ flag: 'ch3.read_tag' }, { dialogue: 'name_tag' }, { chapterEnd: true }] },
  ],
  zones: [
    { id: 'kitchen_first', rect: [1.2, -6.5, 6.5, -1], once: true, actions: [{ say: 'The kitchen is exactly as it was. That is the first wrong thing. Nobody keeps a kitchen exactly as it was.' }] },
    { id: 'stairs_first', rect: [-1, -10, 1, -8.6], once: true, when: { not: 'ch3.green_open' }, actions: [{ caption: 'Upstairs, something low and steady hums. Like the green room.' }] },
  ],
  emitters: [
    { id: 'green_hum', kind: 'hum', x: -3.2, z: -15.5, vol: 0.5, caption: 'A low hum from upstairs' },
    { id: 'kitchen_clock', kind: 'clock', x: 6.4, z: -5.4, vol: 0.4, when: solved },
    { id: 'machine', kind: 'phone', x: -0.72, z: -5.6, vol: 0.5, when: { all: [remembered, { not: { memory: 'phone_2' } }] }, caption: 'The answering machine is beeping: one new message' },
  ],
};

export const TABLE_TEXT = {
  frag_a: 'Three chairs. Mum at the stove end, getting up and down. You by the window with your mug. Dad\'s chair by the door, his paper folded on the seat. Nobody on the wall side. It looks completely right.',
  frag_b: 'Three chairs again, moved. Mum by the window. You by the door. Dad\'s chair at the stove end, paper on it. Nobody on the wall side. It also looks completely right.',
  frag_c: 'Three chairs. Mum at the stove end. Dad\'s chair by the window, paper on the seat. You on the wall side, with your mug. Nobody by the door. Right, too. They can\'t all be right.',
};
