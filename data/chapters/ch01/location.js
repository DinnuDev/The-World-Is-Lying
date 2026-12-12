// Chapter 1 locations: flat 4C + the fourth-floor landing, and the stairwell
// that should not exist. Coordinates in metres; north is -z.
import { tex } from './art.js';

const notGreen = { not: { state: ['kitchen_swap', 'green'] } };
const green = { state: ['kitchen_swap', 'green'] };
const long = { state: ['hall', 'long'] };
const AMBER = { kind: 'wallpaper', opts: { base: '#b9a382', stripe: '#a48d6c', motif: '#8e7758' } };

export const calloway = {
  id: 'calloway',
  background: 0x0f1216,
  ambient: { sky: 0xc8ccd0, ground: 0x40342a, intensity: 0.55 },
  sun: { color: 0xdfe8f0, intensity: 0.7, pos: [14, 9, -3], target: [2, 0, -4], extent: 12 },
  ambience: 'apartment', acoustics: 'room', music: 'ordinary',
  cameraMaxY: 2.45,
  spawns: { bed: [2.3, -6.1, 270], door: [0, -1.2, 180], landing: [0, 1.4, 0] },
  rooms: [
    { id: 'hall', rect: [-0.6, -12, 0.6, 0], floor: { kind: 'wood', tile: 1.6 }, wall: AMBER, footstep: 'wood', place: 'flat4c',
      openings: [{ side: 's', at: 0, w: 1.0 }, { side: 'w', at: -2, w: 1.0 }, { side: 'w', at: -6, w: 0.9 }, { side: 'e', at: -2.5, w: 1.4 }, { side: 'e', at: -6.5, w: 0.9 }] },
    { id: 'kitchen', when: notGreen, rect: [-5.6, -4, -0.6, 0], floor: { kind: 'checker', tile: 1.4 }, wall: { kind: 'plaster', opts: { base: '#d8d3c4' } }, footstep: 'tile',
      openings: [{ side: 'e', at: -2, w: 1.0 }] },
    { id: 'green', when: green, rect: [-5.6, -4, -0.6, 0], floor: { kind: 'carpet', opts: { base: '#6b5a48' }, tile: 2 }, wall: { kind: 'nursery' }, footstep: 'carpet', place: 'green_room',
      openings: [{ side: 'e', at: -2, w: 1.0 }] },
    { id: 'bath', rect: [-3.6, -8, -0.6, -4], floor: { kind: 'tile', opts: { base: '#e3e3dc', size: 16 }, tile: 1 }, wall: { kind: 'tile', opts: { base: '#eceae2', size: 32 } }, footstep: 'tile',
      openings: [{ side: 'e', at: -6, w: 0.9 }] },
    { id: 'living', rect: [0.6, -5, 6.6, 0], floor: { kind: 'wood', tile: 1.6 }, wall: { kind: 'wallpaper', opts: { base: '#a9a088', stripe: '#9a917a', motif: '#7d7562', seed: 9 } }, footstep: 'wood',
      openings: [{ side: 'w', at: -2.5, w: 1.4 }] },
    { id: 'bedroom', rect: [0.6, -8, 5, -5], floor: { kind: 'carpet', opts: { base: '#5a5560' }, tile: 2 }, wall: { kind: 'plaster', opts: { base: '#c9cdd0' } }, footstep: 'carpet',
      openings: [{ side: 'w', at: -6.5, w: 0.9 }] },
    { id: 'landing', rect: [-4, 0, 6, 4], floor: { kind: 'checker', opts: { a: '#cfc9bb', b: '#3b4a42' }, tile: 1.2 }, wall: { kind: 'plaster', opts: { base: '#93a090' } }, footstep: 'tile', ambience: 'landing', acoustics: 'hall', place: 'landing', h: 3,
      openings: [{ side: 'n', at: 0, w: 1.0 }] },
  ],
  revisions: [
    {
      id: 'hall', ledger: ['short', 'long'],
      when: { all: ['ch1.read_paper', 'ch1.watched_tv'] },
      watch: [[0, -7.9, 1.3], [0.45, -7.9, 0.4], [-0.45, -7.9, 2.3]],
      inside: [-0.6, -8.4, 0.6, -6.8],
      delay: 1.2,
      enter: { long: [
        { flag: 'ch1.hall_grew' },
        { sound: 'revise', at: [0, -10] },
        { caption: '!Behind you, the hallway creaks — a long, slow stretch, like a held breath' },
        { wait: 1600 },
        { objective: 'Get ready for dinner.', revised: true },
        { say: 'Dinner? It said work. You\'re sure it said work.', wait: true },
        { question: 'q_hall' },
        { say: 'Somebody is talking on the landing. A child, bossing someone about.', ms: 4500 },
      ] },
    },
    {
      id: 'kitchen_swap', ledger: ['kitchen', 'green', 'kitchen2'],
      inside: [-5.6, -4, -0.6, 0],
      watch: [[-1.2, -2, 1.2], [-2.4, -2, 1.2], [-3.4, -1.2, 1.0], [-4.6, -3, 1.4], [-3, -3.6, 1.8], [-5.2, -1, 1.2]],
      gates: { 0: 'ch1.read_paper', 1: { memory: 'green_room' } },
      delay: 1.6,
      enter: {
        green: [{ flag: 'ch1.kitchen_changed' }, { caption: '!Behind you, the fridge stops humming' }],
        kitchen2: [{ caption: 'The low hum from the kitchen fades out' }],
      },
    },
  ],
  props: [
    // ---------------- Hall
    { id: 'false_wall', type: 'wallPanel', x: 0, z: -8.0, w: 1.2, kind: AMBER.kind, opts: AMBER.opts, blocksView: true, when: { state: ['hall', 'short'] } },
    { type: 'coatRack', x: -0.55, y: 0, z: -3.6, rot: 90, empty: [1], interact: { label: 'Look', name: 'Coat pegs', r: 1.1, actions: [{ evidence: 'ev_peg' }, { say: 'Four pegs, three coats. Behind the empty peg, a faint stain on the wallpaper where a wet coat used to hang. Often.' }] } },
    { id: 'front_door', type: 'door', x: 0, z: -0.02, rot: 180, w: 0.9, color: 0x3f3a35, openWhen: 'ch1.front_open' },
    { type: 'paperProp', x: 0.18, z: -0.55, w: 0.18, d: 0.12, color: 0xf3efe2, when: { not: 'ch1.read_okoro' }, interact: { label: 'Pick up', name: 'Folded note', r: 1.0, actions: [{ flag: 'ch1.read_okoro' }, { doc: 'okoro_note' }] } },
    { type: 'table', x: 0.32, z: -10.7, w: 0.42, d: 0.3, h: 0.8, color: 0x4a3324, when: long },
    { type: 'lamp', x: 0.32, y: 0.8, z: -10.7, standing: false, when: long },
    { type: 'frame', x: -0.53, y: 1.5, z: -10.1, rot: 90, w: 0.32, h: 0.4, tex: tex.hallPhoto(), when: long, interact: { label: 'Look', name: 'Framed photograph', y: 1.5, r: 1.2, actions: [{ doc: 'photo_hall' }, { flag: 'ch1.saw_hall_photo' }] } },
    { id: 'nobody_door', type: 'door', x: 0, z: -11.95, rot: 0, w: 0.9, color: 0x4a2f20, number: '', when: long, collide: false },
    // ---------------- Kitchen (Original / revised)
    { type: 'counter', x: -3.4, z: -3.62, w: 3.2, sink: true, stove: true, when: notGreen, interact: { label: 'Look', name: 'Kitchen counter', y: 0.9, r: 1.3, actions: [{ say: 'A clean draining board with two of everything on it. Two plates. Two forks. You live alone.' }] } },
    { type: 'fridge', x: -5.2, z: -3.6, when: notGreen, interact: { label: 'Open', name: 'Fridge', r: 1.2, actions: [{ if: { state: ['kitchen_swap', 'kitchen2'] }, then: [{ doc: 'postcard' }], else: [{ say: 'Milk, half a lemon, and a jar of something optimistic. The fridge hums like it has an opinion.' }] }] } },
    { type: 'table', x: -3.2, z: -1.6, w: 1.2, d: 0.8, color: 0x7a5a3c, when: notGreen },
    { type: 'chair', x: -3.2, z: -0.95, rot: 180, when: notGreen },
    { type: 'chair', x: -3.2, z: -2.25, rot: 0, when: notGreen },
    { type: 'chair', x: -4.0, z: -1.6, rot: 90, when: notGreen },
    { type: 'newspaper', x: -3.05, y: 0.785, z: -1.6, rot: 12, tex: tex.newspaper(), when: notGreen,
      interact: { label: 'Read', name: 'The Merrow Courier', y: 0.8, r: 1.3, actions: [{ doc: 'courier' }, { once: 'ch1.read_paper', do: [{ achievement: 'read_tomorrow' }, { question: 'q_paper' }, { objective: 'Find out what day it actually is.' }, { say: 'Friday. The paper says Friday. It\'s Thursday. It was Thursday when you went to bed, and Thursday when you woke up.', wait: true }] }] } },
    { type: 'mug', x: -3.55, y: 0.785, z: -1.45, when: notGreen },
    { type: 'mug', x: -2.78, y: 0.785, z: -1.78, color: 0xb4372f, chipped: true, when: { state: ['kitchen_swap', 'kitchen2'] }, interact: { label: 'Look', name: 'Second mug', y: 0.85, r: 1.1, actions: [{ evidence: 'ev_mug' }, { say: 'A red mug with a chip in the rim. Still warm. Whoever was drinking from it has only just stepped out of the room, or out of the world.' }] } },
    { type: 'wallClock', x: -5.53, z: -2.3, rot: 90, hh: 7, mm: 40, y: 1.9, when: notGreen, interact: { label: 'Look', name: 'Kitchen clock', y: 1.9, r: 1.6, actions: [{ flag: 'ch1.saw_stopped' }, { evidence: 'ev_stopped_clock' }, { say: 'Twenty to eight. The second hand isn\'t moving. Not slow. Stopped.' }] } },
    { type: 'frame', x: -1.6, y: 1.5, z: -0.08, rot: 180, w: 0.36, h: 0.44, tex: tex.calendar(), when: notGreen, interact: { label: 'Read', name: 'Calendar', y: 1.5, r: 1.3, actions: [{ doc: 'calendar' }] } },
    { type: 'window', x: -5.53, y: 1.5, z: -0.9, rot: 90, w: 1.0, h: 1.1, curtain: 0xc9b98a },
    { type: 'frame', x: -5.16, y: 1.35, z: -3.27, w: 0.12, h: 0.08, color: 0xd8cfb9, when: { state: ['kitchen_swap', 'kitchen2'] } },
    // ---------------- Green room (the same space, an older draft)
    { type: 'bunkbed', x: -4.95, z: -2.0, rot: 0, when: green },
    { type: 'table', x: -2.4, z: -3.5, w: 1.0, d: 0.5, h: 0.7, color: 0xc9b07a, when: green },
    { type: 'chair', x: -2.4, z: -2.95, rot: 180, color: 0xc9b07a, when: green },
    { type: 'frame', x: -3.6, y: 1.5, z: -3.92, rot: 0, w: 0.6, h: 0.35, tex: tex.chores(), color: 0xe8e4da, when: green, interact: { label: 'Read', name: 'Chore chart', y: 1.5, r: 1.4, actions: [{ doc: 'chores' }] } },
    { type: 'wallClock', x: -5.53, z: -2.3, rot: 90, hh: 7, mm: 40, y: 1.9, when: green, interact: { label: 'Look', name: 'Clock', y: 1.9, r: 1.6, actions: [{ say: 'Twenty to eight. This clock has stopped too. Different clock, same minute.' }] } },
    { type: 'rug', x: -3, z: -1.6, w: 2.2, d: 1.6, color: 0x8a7a50, when: green },
    { type: 'boxes', x: -1.3, z: -0.5, when: green, interact: { label: 'Look', name: 'Toy box', y: 0.6, r: 1.2, actions: [{ say: 'A toy tram with one wheel missing. Route 4: LINDEN ST. You remember the missing wheel. You don\'t remember losing it.' }] } },
    // ---------------- Bathroom
    { type: 'bathtub', x: -3.15, z: -6.95 },
    { type: 'toilet', x: -1.15, z: -7.55 },
    { type: 'basin', x: -2.0, z: -4.3, rot: 180 },
    { type: 'cabinet', x: -2.0, y: 1.55, z: -4.08, rot: 180, w: 0.5, h: 0.6, interact: { label: 'Open', name: 'Bathroom cabinet', y: 1.5, r: 1.3, actions: [{ doc: 'prescription' }] } },
    // ---------------- Living room
    { id: 'tv', type: 'tv', x: 3.6, z: -4.7, rot: 0, screen: tex.tv(), interact: { label: 'Watch', name: 'Television', y: 0.9, r: 1.9, actions: [{ if: { not: 'ch1.watched_tv' }, then: [{ dialogue: 'tv_forecast' }], else: [{ dialogue: 'tv_again' }] }] } },
    { type: 'sofa', x: 3.6, z: -1.2, rot: 180, color: 0x5f6f66 },
    { type: 'armchair', x: 5.85, z: -2.6, rot: 270, color: 0x8a5a44 },
    { type: 'rug', x: 3.6, z: -2.9, w: 2.6, d: 1.8, color: 0x6a3f35 },
    { type: 'bookshelf', x: 1.25, z: -4.7, rot: 0, w: 1.0, seed: 4, interact: { label: 'Browse', name: 'Bookshelf', y: 1.2, r: 1.3, actions: [{ evidence: 'ev_books' }, { say: '"The Grammar of Rooms". Spine cracked, margins full of your handwriting. You don\'t remember writing any of it, but you agree with all of it.' }] } },
    { type: 'wallClock', x: 5.0, z: -0.08, rot: 180, hh: 7, mm: 13, y: 1.9, interact: { label: 'Look', name: 'Wall clock', y: 1.9, r: 1.6, actions: [{ say: 'Thirteen minutes past seven. The second hand is moving. Good. Something is behaving.' }] } },
    { type: 'lamp', x: 6.1, z: -4.5 },
    { type: 'sideTable', x: 1.1, z: -0.4 },
    { type: 'phone', x: 1.1, y: 0.65, z: -0.4, interact: { label: 'Answer', name: 'Telephone', y: 0.7, r: 1.2, when: { all: ['ch1.hall_grew', { not: 'ch1.called_back' }] }, actions: [{ flag: 'ch1.called_back' }, { dialogue: 'phone_call' }, { achievement: 'answered_phone' }, { evidence: 'ev_phone' }] } },
    { type: 'window', x: 6.53, y: 1.5, z: -2.6, rot: 270, w: 1.6, h: 1.3, curtain: 0x7a3f35 },
    { type: 'pictureFrame', x: 3.6, y: 1.65, z: -0.07, rot: 180, w: 0.7, h: 0.5, art: 1 },
    { type: 'pictureFrame', x: 0.67, y: 1.6, z: -2.4, rot: 90, w: 0.4, h: 0.5, art: 0 },
    { type: 'plant', x: 6.15, z: -0.45 },
    // ---------------- Bedroom
    { type: 'bed', x: 3.75, z: -6.5, rot: 270, color: 0x6f7f8c, interact: { label: 'Look', name: 'Bed', y: 0.6, r: 1.6, actions: [{ say: 'One pillow is dented. The other has never been slept on. You always sleep on the left. You don\'t know how you know that.' }] } },
    { id: 'nightstand', type: 'nightstand', x: 4.55, z: -7.62, interact: { label: 'Open', name: 'Bedside drawer', y: 0.4, r: 1.3, actions: [{ if: { solved: 'drawer' }, then: [{ say: 'Empty now, apart from dust and a single hairgrip that isn\'t yours.' }], else: [{ puzzle: 'drawer' }] }] } },
    { type: 'alarmClock', x: 4.42, y: 0.55, z: -7.6, hh: 7, mm: 12, interact: { label: 'Look', name: 'Alarm clock', y: 0.6, r: 1.3, actions: [{ say: 'Twelve minutes past seven. You switched it off. It\'s still ticking, which clocks do, but it sounds smug about it.' }] } },
    { type: 'wardrobe', x: 1.4, z: -7.6, interact: { label: 'Open', name: 'Wardrobe', y: 1.0, r: 1.3, actions: [{ say: 'Your coats, your shirts. At the back, a yellow scarf that isn\'t your colour and smells faintly of cinnamon.' }, { flag: 'ch1.scarf' }] } },
    { type: 'window', x: 4.93, y: 1.5, z: -6.5, rot: 270, w: 1.2, h: 1.2, curtain: 0x5a6a7a },
    { type: 'frame', x: 2.2, y: 1.5, z: -5.08, rot: 180, w: 0.4, h: 0.3, tex: tex.beachPhoto(), interact: { label: 'Look', name: 'Photograph', y: 1.5, r: 1.3, actions: [{ doc: 'photo_beach' }, { question: 'q_photo' }] } },
    { type: 'rug', x: 2.2, z: -6.5, w: 1.3, d: 1.0, color: 0x4f5a66 },
    // ---------------- Landing
    { type: 'door', x: 4.0, z: 0.07, rot: 0, w: 0.9, color: 0x2b3a55, number: '4D', interact: { label: 'Look', name: 'Door 4D', r: 1.2, actions: [{ say: 'A sticker: NO JUNK MAIL (EXCEPT MENUS). Behind the door, a radio is doing the football.' }] } },
    { type: 'door', x: 1.9, z: 3.93, rot: 180, w: 0.9, color: 0x5a5048, number: '4B', interact: { label: 'Look', name: 'Door 4B', r: 1.2, actions: [{ say: '4B. Vacant, according to the board. The door has been painted so many times the number has gone soft at the edges.' }] } },
    { type: 'sign', x: 0.78, y: 1.6, z: 0.07, w: 0.16, h: 0.1, tex: null },
    { type: 'frame', x: -2.0, y: 1.55, z: 0.07, rot: 0, w: 0.5, h: 0.42, tex: tex.notice(), color: 0x6b4a31, interact: { label: 'Read', name: 'Residents\' board', y: 1.5, r: 1.3, actions: [{ doc: 'residents' }] } },
    { type: 'stairs', x: -3.3, z: 3.9, w: 1.3, steps: 8, rise: 0.18, run: 0.28, collide: false },
    { type: 'railing', x: -2.62, z: 2.6, len: 2.4 },
    { type: 'floorPlane', x: -3.3, y: 0.012, z: 0.8, w: 1.3, d: 1.5, kind: 'concrete', opts: { base: '#26282a' } },
    { type: 'sign', x: -3.3, y: 1.05, z: 1.62, rot: 180, w: 0.6, h: 0.26, tex: tex.wetPaint() },
    { type: 'window', x: 5.93, y: 1.6, z: 2.0, rot: 270, w: 1.2, h: 1.4 },
    { type: 'radiator', x: 5.88, z: 2.0, rot: 270 },
  ],
  mirrors: [
    { id: 'hall_mirror', attach: 'front_door', x: 0.45, y: 1.15, z: 0.04, w: 0.55, h: 1.45 },
  ],
  reflectOnly: ['nobody_door'],
  colliders: [
    { rect: [-4, 1.6, -2.62, 3.95] },                // up-flight
    { rect: [-4, 0, -2.62, 1.6] },                   // down-flight (taped off)
  ],
  lights: [
    { x: 0, y: 2.45, z: -2.5, color: 0xffd6a0, intensity: 4, distance: 6, fixture: true },
    { x: 0, y: 2.45, z: -6.2, color: 0xffd6a0, intensity: 3, distance: 6, fixture: true, minor: true },
    { x: 0.32, y: 1.25, z: -10.7, color: 0xffc070, intensity: 2.5, distance: 5, when: long },
    { x: -3.1, y: 2.45, z: -2, color: 0xf2efe6, intensity: 5, distance: 7, fixture: true, when: notGreen },
    { x: -3.1, y: 2.3, z: -2, color: 0xc8e0a8, intensity: 4.5, distance: 7, fixture: true, when: green },
    { x: -2.1, y: 2.45, z: -6, color: 0xe8f0f4, intensity: 3, distance: 5, fixture: true, minor: true },
    { x: 3.6, y: 2.45, z: -2.5, color: 0xffcf96, intensity: 5, distance: 8, fixture: true },
    { x: 6.1, y: 1.6, z: -4.5, color: 0xffb060, intensity: 2, distance: 4, minor: true },
    { x: 2.8, y: 2.45, z: -6.5, color: 0xffd6a0, intensity: 4, distance: 6, fixture: true },
    { x: 0.5, y: 2.8, z: 2, color: 0xe6eee6, intensity: 5, distance: 9, fixture: true },
    { x: 4.2, y: 2.8, z: 2, color: 0xe6eee6, intensity: 3, distance: 7, fixture: true, minor: true },
  ],
  npcs: [
    { id: 'rafael', look: 'rafael', name: 'Rafael', x: 3.0, z: 1.4, rot: 270,
      talk: [{ if: { not: 'ch1.met_rafael' }, then: [{ dialogue: 'rafael_first' }], else: [{ dialogue: 'rafael_again' }] }] },
    { id: 'tilly', look: 'tilly', name: 'Tilly', x: -2.2, z: 3.0, rot: 120, when: 'ch1.hall_grew',
      talk: [{ if: { not: 'ch1.met_tilly' }, then: [{ dialogue: 'tilly_first' }], else: [{ dialogue: 'tilly_again' }] }] },
  ],
  interactables: [
    { id: 'front_open', x: 0, z: -0.45, y: 1.0, r: 0.85, label: 'Open', name: 'Front door', when: { not: 'ch1.front_open' }, actions: [{ flag: 'ch1.front_open' }, { sound: 'door', at: [0, 0] }] },
    { id: 'front_open_out', x: 0, z: 0.45, y: 1.0, r: 0.9, label: 'Open', name: 'Door 4C', when: { not: 'ch1.front_open' }, actions: [{ flag: 'ch1.front_open' }, { sound: 'door', at: [0, 0] }] },
    { id: 'front_close', x: 0, z: 0.5, y: 1.0, r: 1.0, label: 'Close', name: 'Door 4C', when: 'ch1.front_open', actions: [{ unflag: 'ch1.front_open' }, { sound: 'door', at: [0, 0] }] },
    { id: 'front_close_in', x: 0, z: -0.7, y: 1.0, r: 0.6, label: 'Close', name: 'Front door', when: 'ch1.front_open', actions: [{ unflag: 'ch1.front_open' }, { sound: 'door', at: [0, 0] }] },
    { id: 'mirror', x: 0, z: -1.25, y: 1.2, r: 0.9, label: 'Look', name: 'Mirror', when: { not: 'ch1.front_open' },
      actions: [{ if: 'ch1.hall_grew', then: [{ flag: 'ch1.saw_door_in_mirror' }, { evidence: 'ev_mirror_door' }, { say: 'In the mirror, at the far end of the hallway, there is a door. Plain. Dark wood. No number.', wait: true }, { if: { not: 'ch1.met_tilly' }, then: [{ say: 'You turn around. Wallpaper. You turn back. Door.' }] }], else: [{ say: 'You look tired, and a little surprised to be you. Behind you the hallway runs back to the bedroom the way it always has.' }] }] },
    { id: 'nobody', x: 0, z: -11.45, y: 1.1, r: 1.35, facing: false, unobserved: true, watch: [0, 1.1, -11.9], when: long,
      label: 'Reach behind you', name: 'The door nobody wrote down',
      observed: { label: 'Look', name: 'Wallpaper', actions: [{ say: 'Wallpaper. Just wallpaper, matched perfectly at the seams. You look straight at it and it stays a wall.' }] },
      actions: [{ dialogue: 'door_open' }] },
    { id: 'stairs_down', x: -3.0, z: 1.2, y: 1.0, r: 1.3, label: 'Look', name: 'Stairs down', actions: [{ say: 'Taped off. WET PAINT. The paint looks dry and very old. Someone wants you to stay up here.' }] },
    { id: 'stairs_up', x: -3.0, z: 3.3, y: 1.0, r: 1.0, label: 'Look', name: 'Stairs up', when: { not: 'ch1.hall_grew' }, actions: [{ say: 'Stairs up to the fifth floor. You\'ve never been up there. You\'ve never wanted to.' }] },
  ],
  zones: [
    { id: 'hall_end', rect: [-0.6, -12, 0.6, -9.2], once: true, when: long, actions: [{ flag: 'ch1.walked_long_hall' }, { evidence: 'ev_hall' }, { say: 'The wallpaper is the same. The pattern repeats perfectly, all the way down. Someone took care matching it.' }] },
    { id: 'landing_tilly', rect: [-4, 0.2, 6, 4], once: true, when: { all: ['ch1.hall_grew', { not: 'ch1.met_tilly' }] }, actions: [{ say: 'On the stairs, a girl in a yellow raincoat is watching you like you\'re late.' }] },
  ],
  emitters: [
    { id: 'tv', kind: 'tv', x: 3.6, z: -4.6, vol: 0.8, when: { not: 'ch1.tv_off' } },
    { id: 'fridge', kind: 'fridge', x: -5.2, z: -3.6, vol: 0.7, when: notGreen },
    { id: 'green_hum', kind: 'hum', x: -3.0, z: -2.0, vol: 0.5, when: green, caption: 'A low hum from the kitchen. It isn\'t the fridge.' },
    { id: 'clock_living', kind: 'clock', x: 5.0, z: -0.1, vol: 0.5 },
    { id: 'clock_bed', kind: 'clock', x: 4.42, z: -7.6, vol: 0.4 },
    { id: 'phone', kind: 'phone', x: 1.1, z: -0.4, vol: 1, when: { all: ['ch1.hall_grew', { not: 'ch1.called_back' }] }, caption: 'The telephone is ringing' },
    { id: 'rafael_radio', kind: 'murmur', x: 4.0, z: -0.5, vol: 0.3, when: 'ch1.front_open' },
  ],
};

// ---------------------------------------------------------------------------
// The stairwell that should not exist: it descends from inside flat 4C,
// past floors the building doesn't have, to a tram platform.
const SEG = 8, DROP = 1.2, RUN = 3;
const labels = ['3', '2', '1', 'G', 'B', 'B2', 'B3', 'B4'];
const deepRooms = [{ id: 'top', rect: [-0.9, -3, 0.9, 0], wall: { kind: 'wallpaper', opts: { base: '#b9a382', stripe: '#a48d6c', motif: '#8e7758' } }, floor: { kind: 'wood' }, footstep: 'wood', ceiling: 0xc8c0b0, open: ['n'], h: 2.7 }];
const deepProps = [];
const ramps = [];
const deepLights = [];
const deepZones = [];
for (let k = 1; k <= SEG; k++) {
  const z1 = -RUN * k, z0 = -RUN * (k + 1), top = -(k - 1) * DROP, bottom = -k * DROP;
  deepRooms.push({ id: `seg${k}`, rect: [-0.9, z0, 0.9, z1], y: bottom, h: 4.6, open: ['n', 's'], floor: false, ceiling: false,
    wall: { kind: k < 4 ? 'plaster' : 'concrete', opts: k < 4 ? { base: '#8e9a8c' } : { base: '#5e6563' } }, footstep: k < 4 ? 'concrete' : 'metal', acoustics: 'stair', ambience: 'stair' });
  deepProps.push({ type: 'stairs', x: 0, y: top, z: z1, w: 1.8, steps: 10, rise: DROP / 10, run: RUN / 10, down: true, color: k < 4 ? 0x6b6760 : 0x45484a, collide: false });
  deepProps.push({ type: 'sign', x: -0.83, y: top + 0.6, z: z1 - 1.2, rot: 90, w: 0.5, h: 0.5, tex: null, label: labels[k - 1] });
  ramps.push({ rect: [-0.9, z0, 0.9, z1], y0: top, y1: bottom });
  if (k % 2 === 1) deepLights.push({ x: 0, y: top + 1.8, z: z1 - 1.5, color: k < 5 ? 0xffd6a0 : 0xffb35c, intensity: 9, distance: 9, fixture: true });
}
const PY = -SEG * DROP;
deepZones.push(
  { id: 'deep_g', rect: [-0.9, -13.5, 0.9, -12], once: true, actions: [{ say: 'Ground floor. You should be in the lobby. There is no lobby.' }] },
  { id: 'deep_b2', rect: [-0.9, -19.5, 0.9, -18], once: true, actions: [{ say: 'The Calloway Building doesn\'t have a basement. It definitely doesn\'t have two.' }] },
  { id: 'deep_b4', rect: [-0.9, -25.5, 0.9, -24], once: true, actions: [{ caption: 'Ahead, something electrical hums. Under it, very faintly, a bell.' }] },
  { id: 'platform_end', rect: [-6, -33.2, 6, -31.4], once: true, actions: [{ dialogue: 'platform_end' }, { chapterEnd: true }] },
);

export const deep = {
  id: 'deep',
  background: 0x07090b,
  fog: { color: 0x07090b, near: 8, far: 26 },
  ambient: { sky: 0x8a93a0, ground: 0x2a2018, intensity: 0.7 },
  ambience: 'stair', acoustics: 'stair', music: 'unease',
  cameraMaxY: 3.4, cameraDist: 3.2,
  spawns: { top: [0, -0.8, 180] },
  rooms: [
    ...deepRooms,
    { id: 'platform', rect: [-6, -37, 6, -27], y: PY, h: 5, floor: { kind: 'tile', opts: { base: '#d9d4c4', size: 32 }, tile: 1.5 }, wall: { kind: 'tile', opts: { base: '#a9b8a8', grout: '#5d665c', size: 24 } }, ceiling: 0x2a2d30, footstep: 'tile', acoustics: 'platform', place: 'platform',
      openings: [{ side: 's', at: 0, w: 1.8, h: 4.4, frame: false }] },
  ],
  ramps: [...ramps, { rect: [-6, -37, 6, -27], y0: PY, y1: PY }],
  props: [
    ...deepProps,
    { type: 'floorPlane', x: 0, y: PY + 0.01, z: -35.2, w: 12, d: 3.6, kind: 'concrete', opts: { base: '#1c1e20' } },
    { type: 'block', x: 0, y: PY, z: -33.15, w: 12, h: 0.06, d: 0.3, color: 0xd8c040 },
    { type: 'sign', x: 0, y: PY + 3.2, z: -36.9, w: 3.2, h: 1.0, tex: 'platform' },
    { type: 'sign', x: 2.5, y: PY + 2.6, z: -29.5, w: 1.6, h: 0.4, tex: 'board', emissive: true },
    { type: 'bench', x: -3.5, y: PY, z: -28.6, rot: 0 },
    { type: 'wallClock', x: 5.93, y: PY, z: -30, rot: 270, hh: 7, mm: 40 },
    { type: 'tramStopSign', x: 4, y: PY, z: -32.6, text: 'LINDEN ST' },
  ],
  lights: [
    ...deepLights,
    { x: -3, y: PY + 4.3, z: -30, color: 0xffb35c, intensity: 16, distance: 14, fixture: true },
    { x: 3, y: PY + 4.3, z: -30, color: 0xffb35c, intensity: 16, distance: 14, fixture: true },
    { x: 0, y: PY + 4.3, z: -35, color: 0xffc98a, intensity: 10, distance: 12 },
    { id: 'tunnel_light', x: -7, y: PY + 1, z: -35, color: 0xfff2d0, intensity: 0, distance: 14 },
  ],
  colliders: [{ rect: [-6, -37, 6, -33.0] }],
  zones: deepZones,
  emitters: [
    { id: 'deep_hum', kind: 'hum', x: 0, z: -30, vol: 0.6 },
    { id: 'deep_clock', kind: 'clock', x: 5.9, z: -30, vol: 0.5 },
  ],
};
