// Painted textures for Chapter 1 props and photographs (all procedural).
import { paintTexture, textTexture } from '../../../src/rendering/textures.js';

export const paint = {
  // Two figures at Halden Point; the second has been scratched away.
  beachPhoto(x, w, h) {
    const sky = x.createLinearGradient(0, 0, 0, h * 0.55);
    sky.addColorStop(0, '#9fb2c2'); sky.addColorStop(1, '#d6dadb');
    x.fillStyle = sky; x.fillRect(0, 0, w, h * 0.55);
    x.fillStyle = '#5f7383'; x.fillRect(0, h * 0.5, w, h * 0.12);
    x.fillStyle = '#c9b996'; x.fillRect(0, h * 0.6, w, h * 0.4);
    const fig = (cx, col, hgt) => { x.fillStyle = col; x.fillRect(cx - w * 0.04, h * 0.88 - hgt, w * 0.08, hgt * 0.75); x.beginPath(); x.arc(cx, h * 0.88 - hgt - w * 0.03, w * 0.035, 0, 7); x.fill(); };
    fig(w * 0.4, '#2f3439', h * 0.38);
    fig(w * 0.56, '#8a3b33', h * 0.34);
    // Scratches over the second figure, done patiently.
    x.strokeStyle = 'rgba(245,240,230,0.9)'; x.lineWidth = 2;
    for (let i = 0; i < 70; i++) { const yy = h * 0.4 + (i / 70) * h * 0.5; x.beginPath(); x.moveTo(w * 0.5 + Math.sin(i) * 6, yy); x.lineTo(w * 0.63 + Math.cos(i * 1.7) * 6, yy + 4); x.stroke(); }
    x.fillStyle = 'rgba(255,250,240,0.12)'; x.fillRect(0, 0, w, h);
  },
  // A photo of the hallway with a door at the end that isn't there.
  hallPhoto(x, w, h) {
    x.fillStyle = '#2a241d'; x.fillRect(0, 0, w, h);
    const cx = w / 2, cy = h * 0.48;
    x.fillStyle = '#b39c78';
    x.beginPath(); x.moveTo(0, 0); x.lineTo(cx - w * 0.08, cy - h * 0.12); x.lineTo(cx - w * 0.08, cy + h * 0.16); x.lineTo(0, h); x.fill();
    x.beginPath(); x.moveTo(w, 0); x.lineTo(cx + w * 0.08, cy - h * 0.12); x.lineTo(cx + w * 0.08, cy + h * 0.16); x.lineTo(w, h); x.fill();
    x.fillStyle = '#6b4a31'; x.beginPath(); x.moveTo(0, h); x.lineTo(cx - w * 0.08, cy + h * 0.16); x.lineTo(cx + w * 0.08, cy + h * 0.16); x.lineTo(w, h); x.fill();
    x.fillStyle = '#c8b28c'; x.fillRect(cx - w * 0.08, cy - h * 0.12, w * 0.16, h * 0.28);
    x.fillStyle = '#4a2f20'; x.fillRect(cx - w * 0.035, cy - h * 0.07, w * 0.07, h * 0.23);
    x.fillStyle = '#c9a76a'; x.beginPath(); x.arc(cx + w * 0.022, cy + h * 0.05, 2, 0, 7); x.fill();
    x.fillStyle = 'rgba(255,220,160,0.15)'; x.fillRect(0, 0, w, h);
  },
  tv(x, w, h) {
    x.fillStyle = '#20384a'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#4f6e57';
    x.beginPath(); x.moveTo(w * 0.1, h * 0.2); x.lineTo(w * 0.7, h * 0.12); x.lineTo(w * 0.85, h * 0.45); x.lineTo(w * 0.6, h * 0.7); x.lineTo(w * 0.15, h * 0.62); x.closePath(); x.fill();
    x.strokeStyle = '#7c93a6'; x.lineWidth = 6; x.beginPath(); x.moveTo(w * 0.12, h * 0.45); x.bezierCurveTo(w * 0.3, h * 0.3, w * 0.5, h * 0.6, w * 0.84, h * 0.32); x.stroke();
    const cloud = (cx, cy, s) => { x.fillStyle = '#e8edf0'; for (const [dx, dy, r] of [[0, 0, 1], [0.9, 0.1, 0.8], [-0.8, 0.15, 0.7]]) { x.beginPath(); x.arc(cx + dx * s, cy + dy * s, r * s, 0, 7); x.fill(); } };
    cloud(w * 0.3, h * 0.3, 18); cloud(w * 0.65, h * 0.28, 16); cloud(w * 0.48, h * 0.52, 14);
    x.fillStyle = '#ece7dd'; x.font = 'bold 26px Helvetica, Arial'; x.fillText('12°', w * 0.28, h * 0.42); x.fillText('11°', w * 0.6, h * 0.4);
    x.fillStyle = '#b4372f'; x.fillRect(0, h * 0.76, w, h * 0.08);
    x.fillStyle = '#0f1216'; x.fillRect(0, h * 0.84, w, h * 0.16);
    x.fillStyle = '#ece7dd'; x.font = 'bold 22px Helvetica, Arial'; x.fillText('MERROW LOCAL · WEATHER', 16, h * 0.81);
    x.font = '26px Helvetica, Arial'; x.fillText('A_a  M_rr', 16, h * 0.93);
  },
  chores(x, w, h) {
    x.fillStyle = '#f6f1e2'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#b4372f'; x.font = 'bold 34px "Comic Sans MS", "Segoe Print", sans-serif'; x.fillText('CHORES!!', 20, 46);
    x.fillStyle = '#24211c'; x.font = '24px "Comic Sans MS", "Segoe Print", sans-serif';
    x.fillText('ELLIS — bins   ✓ ✓ ✗', 20, 100);
    x.fillText('             — fish   ✓ ✓ ✓ ✓', 20, 150);
    x.strokeStyle = '#24211c'; x.lineWidth = 3; for (let i = 0; i < 12; i++) { x.beginPath(); x.moveTo(22 + i * 6, 132); x.lineTo(40 + i * 6, 158); x.stroke(); }
    x.fillStyle = '#5d7380'; x.fillText('(she ALWAYS does it)', 20, 200);
  },
  calendar(x, w, h) {
    x.fillStyle = '#f2eee4'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#7f9580'; x.fillRect(0, 0, w, h * 0.32);
    x.fillStyle = '#f2eee4'; x.font = 'bold 34px Georgia'; x.textAlign = 'center'; x.fillText('MARCH', w / 2, h * 0.22);
    x.strokeStyle = '#ccc4b2'; x.lineWidth = 1;
    for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) x.strokeRect(10 + c * (w - 20) / 7, h * 0.36 + r * h * 0.12, (w - 20) / 7, h * 0.12);
    x.strokeStyle = '#b4372f'; x.lineWidth = 4; x.beginPath(); x.ellipse(10 + 4.5 * (w - 20) / 7, h * 0.36 + 2.5 * h * 0.12, 22, 16, 0, 0, 7); x.stroke();
  },
  numberPlate(text) { return textTexture(text, { w: 256, h: 256, bg: '#1f2a24', fg: '#d9d2c4', size: 150, font: 'Helvetica, Arial', weight: 'bold' }); },
};

export const tex = {
  tv: () => paintTexture('ch1:tv', 512, 300, paint.tv),
  tvOff: () => paintTexture('ch1:tvoff', 64, 64, (x, w, h) => { x.fillStyle = '#0c0e10'; x.fillRect(0, 0, w, h); }),
  beachPhoto: () => paintTexture('ch1:beach', 320, 240, paint.beachPhoto),
  hallPhoto: () => paintTexture('ch1:hall', 240, 300, paint.hallPhoto),
  chores: () => paintTexture('ch1:chores', 400, 230, paint.chores),
  calendar: () => paintTexture('ch1:calendar', 256, 300, paint.calendar),
  newspaper: () => paintTexture('ch1:paper', 420, 300, (x, w, h) => {
    x.fillStyle = '#e6dfcf'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#24211c'; x.font = 'bold 34px Georgia'; x.textAlign = 'center'; x.fillText('The Merrow Courier', w / 2, 42);
    x.font = '14px Helvetica'; x.fillText('FRIDAY 15 MARCH', w / 2, 66);
    x.font = 'bold 22px Georgia'; x.fillText('LINDEN ST. TRAM LINE TO CLOSE', w / 2, 100);
    x.fillStyle = '#8f887a'; for (let i = 0; i < 10; i++) { x.fillRect(20, 120 + i * 16, w / 2 - 30, 6); x.fillRect(w / 2 + 10, 120 + i * 16, w / 2 - 30, 6); }
  }),
  notice: () => textTexture([{ text: 'CALLOWAY BUILDING', size: 26, weight: 'bold' }, { text: '4A  Okoro', size: 24 }, { text: '4B  —', size: 24 }, { text: '4C  Marr E. (+ A.)', size: 24 }, { text: '4D  Duarte R.', size: 24 }], { w: 320, h: 260, bg: '#efe9dc', fg: '#2a2622', size: 34 }),
  wetPaint: () => textTexture([{ text: 'WET PAINT', size: 40, weight: 'bold' }, { text: 'Sorry! — The Management', size: 20 }], { w: 320, h: 140, bg: '#e8d44a', fg: '#1a1a1a', size: 40 }),
  board: () => textTexture([{ text: 'DEPARTURES', size: 28, weight: 'bold' }, { text: '07:40   LINDEN ST   ON TIME', size: 30 }], { w: 512, h: 128, bg: '#0b0d0e', fg: '#e0b04a', font: 'Courier New, monospace', size: 30 }),
  platform: () => textTexture([{ text: 'LINDEN STREET', size: 56, weight: 'bold' }, { text: 'LAST SERVICE 07:40', size: 30 }], { w: 512, h: 160, bg: '#1d3a4a', fg: '#ece7dd', font: 'Helvetica, Arial', size: 50 }),
};
