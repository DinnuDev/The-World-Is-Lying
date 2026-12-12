// Chapter 2 — Linden Street. A street of three arches; each arch revises
// through the same fixed order (bakery → postbox → lamps) whenever nobody is
// looking at it. Only one way through each arch leads on.
import { textTexture } from '../../../src/rendering/textures.js';

const BRICK = { kind: 'brick', opts: { base: '#8a5e4e' } };
const BRICK2 = { kind: 'brick', opts: { base: '#7d6a5e', seed: 33 } };
const ARCHES = [
  { id: 'arch1', z: -14, start: 1, correct: 'bakery', gate: 'ch2.met_tilly' },
  { id: 'arch2', z: -28, start: 2, correct: 'postbox' },
  { id: 'arch3', z: -42, start: 0, correct: 'lamps' },
];
const LEDGER = ['bakery', 'postbox', 'lamps'];
const SIGN = {
  bakery: () => textTexture([{ text: '❧  BAKERY', size: 64, weight: 'bold' }], { w: 512, h: 128, bg: '#3f2c1f', fg: '#e8c48a', font: 'Georgia', size: 64 }),
  postbox: () => textTexture([{ text: '✉  POSTBOX', size: 64, weight: 'bold' }], { w: 512, h: 128, bg: '#7a1f1a', fg: '#f2e6d0', font: 'Georgia', size: 64 }),
  lamps: () => textTexture([{ text: '☼  LAMPS', size: 64, weight: 'bold' }], { w: 512, h: 128, bg: '#1d2a3a', fg: '#ffd98a', font: 'Georgia', size: 64 }),
};
const shopSign = (t, bg, fg) => textTexture([{ text: t, size: 46, weight: 'bold' }], { w: 512, h: 96, bg, fg, font: 'Georgia', size: 46 });

const rooms = [
  { id: 'stop', rect: [-5, -14, 5, 6], exterior: true, h: 8, floor: { kind: 'cobble', tile: 1.6 }, wall: BRICK, open: ['n'], footstep: 'street', place: 'linden', tile: 2 },
  { id: 'seg1', rect: [-5, -28, 5, -14], exterior: true, h: 8, floor: { kind: 'cobble', tile: 1.6 }, wall: BRICK2, open: ['n', 's'], footstep: 'street', tile: 2 },
  { id: 'seg2', rect: [-5, -42, 5, -28], exterior: true, h: 8, floor: { kind: 'cobble', tile: 1.6 }, wall: BRICK, open: ['n', 's'], footstep: 'street', tile: 2 },
  { id: 'alder', rect: [-5, -56, 5, -42], exterior: true, h: 8, floor: { kind: 'cobble', opts: { seed: 41 }, tile: 1.6 }, wall: { kind: 'brick', opts: { base: '#7a6a58', seed: 45 } }, open: ['s'], footstep: 'street', place: 'alder_row', tile: 2 },
];

const props = [
  // Tram stop
  { type: 'block', x: 3.0, y: 0, z: -4, w: 0.12, h: 0.04, d: 20, color: 0x2a2c2e, collide: false },
  { type: 'block', x: 4.2, y: 0, z: -4, w: 0.12, h: 0.04, d: 20, color: 0x2a2c2e, collide: false },
  { type: 'tramStopSign', x: 2.2, z: 1.2, text: 'LINDEN ST' },
  { type: 'bench', x: 1.0, z: 2.6, rot: 270 },
  { type: 'frame', x: 2.2, y: 1.5, z: 1.32, w: 0.4, h: 0.5, color: 0x1d3a4a, tex: textTexture([{ text: 'TIMETABLE', size: 40, weight: 'bold' }, { text: '07:40', size: 60 }], { w: 256, h: 320, bg: '#efe9dc', fg: '#1d3a4a', size: 50 }),
    interact: { label: 'Read', name: 'Timetable', y: 1.5, r: 1.3, actions: [{ doc: 'timetable' }] } },
  // Pereira's (west side)
  { type: 'sign', x: -4.93, y: 3.0, z: -3.5, rot: 90, w: 3.2, h: 0.6, tex: shopSign('PEREIRA\'S · NEWS & SUNDRIES', '#2b3a55', '#f2e6d0') },
  { type: 'window', x: -4.93, y: 1.4, z: -4.6, rot: 90, w: 1.6, h: 1.4, night: true },
  { type: 'door', x: -4.95, z: -2.6, rot: 90, w: 0.9, color: 0x2b3a55 },
  { type: 'block', x: -4.3, y: 0, z: -4.6, w: 0.8, h: 0.9, d: 1.4, color: 0x6b4a31, interact: { label: 'Look', name: 'Newspaper rack', y: 1, r: 1.3, actions: [{ say: 'Every paper on the rack says Friday 15 March. Every one has a different headline.' }, { evidence: 'ev_rack' }] } },
  // Bakery (east side)
  { type: 'sign', x: 4.93, y: 3.0, z: -9, rot: 270, w: 3.0, h: 0.6, tex: shopSign('HALVORSEN · BAKER', '#3f2c1f', '#e8c48a') },
  { type: 'window', x: 4.93, y: 1.4, z: -10.2, rot: 270, w: 1.6, h: 1.4, night: true },
  { type: 'door', x: 4.95, z: -8.0, rot: 270, w: 0.9, color: 0x6b4a31 },
  { type: 'block', x: 4.4, y: 0, z: -10.2, w: 0.7, h: 0.95, d: 1.6, color: 0xd9d0bd },
  // Facade windows
  ...[[-4.93, -20, 90], [4.93, -18, 270], [4.93, -24, 270], [-4.93, -34, 90], [4.93, -36, 270], [-4.93, -48, 90], [4.93, -46, 270]].flatMap(([x, z, rot]) => [
    { type: 'window', x, y: 1.6, z, rot, w: 1.2, h: 1.3 }, { type: 'window', x, y: 4.6, z, rot, w: 1.2, h: 1.3, night: z < -40 },
    { type: 'door', x: x > 0 ? 4.95 : -4.95, z: z + 2, rot, w: 0.9, color: [0x5a3a28, 0x2b3a55, 0x3d4a3f][Math.abs(z) % 3] },
  ]),
  { type: 'lamppost', x: -4.0, z: -6 }, { type: 'lamppost', x: 4.0, z: -21, rot: 180 },
  { type: 'lamppost', x: -4.0, z: -35 }, { type: 'lamppost', x: -4.0, z: -46 }, { type: 'lamppost', x: 4.0, z: -50, rot: 180 },
  { type: 'block', x: -3.6, y: 0, z: -31, w: 0.5, h: 1.2, d: 0.5, color: 0xb4372f, interact: { label: 'Look', name: 'Red postbox', y: 1.1, r: 1.2, actions: [{ say: 'A red postbox. Last collection 07:40. Someone has scratched "E + A" into the paint, low down, at a child\'s height.' }, { flag: 'ch2.postbox_ea' }] } },
  // 17 Alder Row
  { type: 'wallPanel', x: 0, z: -55.8, w: 10, h: 8, kind: 'brick', opts: { base: '#8a6a58', seed: 51 }, tile: 2, collide: false },
  { type: 'door', x: 0, z: -55.7, rot: 0, w: 1.0, color: 0x3d4a3f },
  { type: 'window', x: -2.4, y: 1.6, z: -55.7, w: 1.3, h: 1.3 }, { type: 'window', x: 2.4, y: 1.6, z: -55.7, w: 1.3, h: 1.3 },
  { type: 'window', x: -2.4, y: 4.8, z: -55.7, w: 1.3, h: 1.3, night: true }, { type: 'window', x: 2.4, y: 4.8, z: -55.7, w: 1.3, h: 1.3 },
  { type: 'sign', x: 3.6, y: 1.2, z: -55.0, w: 1.0, h: 0.6, tex: textTexture([{ text: 'SOLD', size: 72, weight: 'bold' }], { w: 256, h: 150, bg: '#b4372f', fg: '#fff', size: 72 }) },
  { type: 'block', x: 3.6, y: 0, z: -55.05, w: 0.06, h: 0.9, d: 0.06, color: 0xd8d2c6 },
];

// Arches: pillars, lintel, and one sign per ledger state.
const revisions = [], zones = [], lights = [];
for (const a of ARCHES) {
  props.push(
    { type: 'block', x: -4.5, y: 0, z: a.z, w: 1.0, h: 5, d: 0.8, color: 0x8a8378 },
    { type: 'block', x: 4.5, y: 0, z: a.z, w: 1.0, h: 5, d: 0.8, color: 0x8a8378 },
    { type: 'block', x: 0, y: 4.6, z: a.z, w: 10, h: 0.8, d: 0.8, color: 0x8a8378, collide: false },
  );
  for (const st of LEDGER) props.push({ type: 'sign', x: 0, y: 4.0, z: a.z + 0.42, w: 2.6, h: 0.65, tex: SIGN[st](), when: { state: [a.id, st] } });
  revisions.push({
    id: a.id, ledger: LEDGER, loop: true, start: a.start, delay: 0.6,
    watch: [[0, a.z + 0.45, 4.0], [-1.1, a.z + 0.45, 4.0], [1.1, a.z + 0.45, 4.0]],
    inside: [-5, a.z - 2.5, 5, a.z + 1.5],
    when: a.gate,
    enter: { bakery: [{ sound: 'revise', at: [0, a.z] }], postbox: [{ sound: 'revise', at: [0, a.z] }], lamps: [{ sound: 'revise', at: [0, a.z] }] },
  });
  zones.push({
    id: `pass_${a.id}`, rect: [-5, a.z - 2.2, 5, a.z - 1.0],
    actions: [{ if: { state: [a.id, a.correct] },
      then: [{ once: `ch2.passed_${a.id}`, do: [{ sound: 'success' }, { say: a.id === 'arch1' ? 'The street holds still. The bakery smell follows you through.' : a.id === 'arch2' ? 'Left at the postbox. Your feet knew before you did.' : 'Lamps. All the way down. Alder Row.' }] }],
      else: [{ sound: 'revise', at: [0, a.z] }, { fade: 'out', ms: 400 }, { teleport: [0, a.z + 3.2, 180] }, { fade: 'in', ms: 600 }, { inc: 'ch2.wrong_turns' },
        { say: 'You walk through the arch — and step out of it again, facing it, as if the street had folded you back. Wrong way.' },
        { if: { gte: ['ch2.wrong_turns', 3] }, then: [{ once: 'ch2.hint_song', do: [{ say: 'Bakery, postbox, lamps. Always that order. One step along each time you look away.', ms: 6000 }] }] }] }],
  });
  lights.push({ x: 0, y: 3.6, z: a.z + 1.2, color: 0xffd9a8, intensity: 3, distance: 6, minor: true });
}

export const linden = {
  id: 'linden',
  background: 0x8d99a3,
  fog: { color: 0x8d99a3, near: 14, far: 52 },
  ambient: { sky: 0xd0dae2, ground: 0x5a5650, intensity: 1.7 },
  sun: { color: 0xeef2f6, intensity: 1.5, pos: [-8, 16, 4], target: [0, 0, -20], extent: 30 },
  ambience: 'street', acoustics: 'street', music: 'street',
  cameraMaxY: 6, cameraDist: 3.6,
  spawns: { stop: [2.0, 3.6, 180] },
  rooms,
  props,
  revisions,
  colliders: [{ rect: [-5, 5.8, 5, 6.2] }, { rect: [-5, -56, 5, -55.6] }, { rect: [2.8, -14, 4.4, 0.6], wall: false }],
  lights: [
    ...lights,
    { x: -3.5, y: 3.8, z: -6, color: 0xffc77a, intensity: 4, distance: 8 },
    { x: -3.5, y: 3.8, z: -46, color: 0xffc77a, intensity: 5, distance: 9 },
    { x: 3.5, y: 3.8, z: -50, color: 0xffc77a, intensity: 5, distance: 9 },
    { x: -2.4, y: 4.8, z: -54.8, color: 0xffcf8a, intensity: 3, distance: 5 },
  ],
  npcs: [
    { id: 'rafael', look: 'rafael', name: 'Rafael', x: 1.6, z: -0.4, rot: 0, talk: [{ if: { not: 'ch2.met_rafael' }, then: [{ dialogue: 'rafael_stop' }], else: [{ dialogue: 'rafael_stop_again' }] }] },
    { id: 'pereira', look: 'pereira', name: 'Mrs. Pereira', x: -3.7, z: -3.4, rot: 90, talk: [{ if: { not: 'ch2.met_pereira' }, then: [{ dialogue: 'pereira' }], else: [{ dialogue: 'pereira_again' }] }] },
    { id: 'baker', look: 'stranger', name: 'The baker', x: 3.8, z: -9.2, rot: 270, talk: [{ dialogue: 'baker' }] },
    { id: 'tilly', look: 'tilly', name: 'Tilly', x: -2.4, z: -11.6, rot: 0, talk: [{ if: { not: 'ch2.met_tilly' }, then: [{ dialogue: 'tilly_arch' }], else: [{ dialogue: 'tilly_arch_again' }] }] },
  ],
  zones: [
    ...zones,
    { id: 'see_arch', rect: [-5, -11, 5, -9], once: true, actions: [{ say: 'An arch across the street. You don\'t remember an arch. Its sign says one thing now; you have a feeling it won\'t for long.' }, { question: 'q_arch' }] },
    { id: 'alder_end', rect: [-2, -55.4, 2, -53.6], once: true, actions: [{ dialogue: 'alder_end' }, { chapterEnd: true }] },
  ],
  emitters: [
    { id: 'bakery_radio', kind: 'murmur', x: 4.8, z: -9, vol: 0.4 },
    { id: 'house_hum', kind: 'hum', x: 0, z: -55, vol: 0.4, caption: 'From 17 Alder Row: a hum, like the green room' },
  ],
  onArrive: null,
};

// ---- Dressing: weather, awnings, street furniture.
linden.sky = { top: 0x6b7c8c, horizon: 0xb9c3ca, center: [0, 0, -25] };
linden.rain = { count: 1100, area: 20, height: 9 };
linden.envIntensity = 0.6;
linden.props.push(
  { type: 'awning', x: -4.85, y: 2.55, z: -3.6, rot: 90, w: 3.2, d: 1.2, color: 0x2b3a55, stripe: 0xd9d0bd },
  { type: 'awning', x: 4.85, y: 2.55, z: -9.0, rot: 270, w: 3.0, d: 1.2, color: 0x7a1f1a, stripe: 0xe8c48a },
  { type: 'planter', x: -4.5, z: -6.2, rot: 90, w: 1.0 },
  { type: 'planter', x: 4.5, z: -11.6, rot: 270, w: 1.0, leaves: 0x5a7a40 },
  { type: 'bin', x: 4.4, z: -5.4 }, { type: 'bin', x: -4.4, z: -24.5 }, { type: 'bin', x: 4.4, z: -45.5 },
  ...[-17, -20, -23, -31.5, -34.5, -38, -47, -51].map((z, i) => ({ type: 'bollard', x: i % 2 ? 3.7 : -3.7, z })),
  { type: 'puddle', x: 1.2, z: -2.4, w: 1.6, d: 1.0 }, { type: 'puddle', x: -1.6, z: -12.0, w: 1.2, d: 0.8 },
  { type: 'puddle', x: 0.8, z: -21.5, w: 1.8, d: 1.1 }, { type: 'puddle', x: -1.0, z: -36.0, w: 1.4, d: 0.9 }, { type: 'puddle', x: 1.5, z: -49.0, w: 1.3, d: 0.8 },
  { type: 'planter', x: -1.6, z: -55.2, w: 1.1 }, { type: 'planter', x: 1.6, z: -55.2, w: 1.1, leaves: 0x5a7a40 },
);
