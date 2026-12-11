// Painted textures for Chapter 3: family photographs with a gap in them,
// a child's drawing, the height chart and the cereal box. All procedural.
import { paintTexture, textTexture } from '../../../src/rendering/textures.js';

// A child figure (or adult) drawn as a simple silhouette.
function figure(x, cx, base, hgt, col) {
  x.fillStyle = col;
  x.fillRect(cx - hgt * 0.12, base - hgt * 0.78, hgt * 0.24, hgt * 0.62);
  x.beginPath(); x.arc(cx, base - hgt * 0.88, hgt * 0.1, 0, 7); x.fill();
  x.fillRect(cx - hgt * 0.09, base - hgt * 0.18, hgt * 0.07, hgt * 0.18);
  x.fillRect(cx + hgt * 0.02, base - hgt * 0.18, hgt * 0.07, hgt * 0.18);
}

export const paint = {
  // Ellis at a given age, standing slightly off-centre. Where a second child
  // should be there is only background — unless she has been remembered.
  familyPhoto(age, remembered) {
    return (x, w, h) => {
      const scenes = {
        5: ['#c9b996', '#9fb2c2'], 9: ['#6f8a5a', '#a9c0d0'], 12: ['#b8a58a', '#d5d0c4'], 16: ['#5f7383', '#c7cdd2'], 21: ['#8a6a58', '#e0d6c4'],
      }[age] || ['#aaa', '#ddd'];
      const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, scenes[1]); g.addColorStop(1, scenes[0]);
      x.fillStyle = g; x.fillRect(0, 0, w, h);
      const scale = 0.35 + Math.min(age, 18) / 30;
      figure(x, w * 0.36, h * 0.95, h * 0.75 * scale, '#2f3439');
      if (remembered) {
        x.globalAlpha = 0.45;
        figure(x, w * 0.62, h * 0.95, h * 0.75 * scale * (age > 12 ? 0.95 : 0.8), '#8a3b33');
        x.globalAlpha = 1;
      } else {
        // An arm around nobody.
        x.strokeStyle = '#2f3439'; x.lineWidth = Math.max(3, w * 0.025);
        x.beginPath(); x.moveTo(w * 0.42, h * 0.95 - h * 0.6 * scale); x.lineTo(w * 0.56, h * 0.95 - h * 0.58 * scale); x.stroke();
      }
      x.fillStyle = 'rgba(255,248,235,0.14)'; x.fillRect(0, 0, w, h);
      x.fillStyle = 'rgba(40,30,20,0.55)'; x.font = `${Math.round(h * 0.08)}px Georgia`; x.fillText(`E., ${age}`, w * 0.05, h * 0.12);
    };
  },
  drawing(x, w, h) {
    x.fillStyle = '#f4efe2'; x.fillRect(0, 0, w, h);
    x.lineWidth = 4; x.lineCap = 'round';
    // Table
    x.strokeStyle = '#8a5a2a'; x.beginPath(); x.moveTo(w * 0.15, h * 0.62); x.lineTo(w * 0.85, h * 0.62); x.stroke();
    // Window with boats, left
    x.strokeStyle = '#3a6ea5'; x.strokeRect(w * 0.04, h * 0.12, w * 0.2, h * 0.28);
    x.beginPath(); x.moveTo(w * 0.08, h * 0.32); x.lineTo(w * 0.2, h * 0.32); x.stroke();
    x.strokeStyle = '#555'; x.strokeRect(w * 0.08, h * 0.48, w * 0.1, h * 0.12);
    // Mum with pan, right
    x.strokeStyle = '#b4372f'; x.beginPath(); x.arc(w * 0.82, h * 0.3, h * 0.07, 0, 7); x.stroke();
    x.beginPath(); x.moveTo(w * 0.82, h * 0.37); x.lineTo(w * 0.82, h * 0.55); x.moveTo(w * 0.82, h * 0.42); x.lineTo(w * 0.93, h * 0.36); x.stroke();
    x.strokeStyle = '#333'; x.beginPath(); x.arc(w * 0.95, h * 0.34, h * 0.03, 0, 7); x.stroke();
    // Ellis behind a box
    x.strokeStyle = '#2f3439'; x.beginPath(); x.arc(w * 0.36, h * 0.38, h * 0.06, 0, 7); x.stroke();
    x.fillStyle = '#e0b440'; x.fillRect(w * 0.3, h * 0.42, w * 0.12, h * 0.18);
    // Her, on a throne
    x.strokeStyle = '#d08a2a'; x.beginPath(); x.moveTo(w * 0.54, h * 0.24); x.lineTo(w * 0.57, h * 0.18); x.lineTo(w * 0.6, h * 0.24); x.lineTo(w * 0.63, h * 0.18); x.lineTo(w * 0.66, h * 0.24); x.stroke();
    x.strokeStyle = '#8a3b33'; x.beginPath(); x.arc(w * 0.6, h * 0.31, h * 0.06, 0, 7); x.stroke();
    x.beginPath(); x.moveTo(w * 0.6, h * 0.37); x.lineTo(w * 0.6, h * 0.5); x.stroke();
    x.fillStyle = '#d08a2a'; x.fillRect(w * 0.53, h * 0.5, w * 0.14, h * 0.05);
    x.fillStyle = '#3a3a3a'; x.font = `bold ${Math.round(h * 0.07)}px "Comic Sans MS", "Chalkboard SE", cursive`;
    x.fillText('MY FAMLY', w * 0.3, h * 0.1);
    x.font = `${Math.round(h * 0.05)}px "Comic Sans MS", "Chalkboard SE", cursive`;
    x.fillText('DADS CHAIR', w * 0.03, h * 0.7); x.fillText('MUM', w * 0.76, h * 0.62); x.fillText('ME!!', w * 0.55, h * 0.66); x.fillText('ELLIS', w * 0.3, h * 0.7);
  },
  heightChart(x, w, h) {
    x.fillStyle = '#e8e2d2'; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#6b5a48'; x.lineWidth = 2;
    for (let i = 0; i < 12; i++) { const y = h * 0.05 + i * h * 0.08; x.beginPath(); x.moveTo(w * 0.1, y); x.lineTo(w * 0.5, y); x.stroke(); }
    x.fillStyle = '#2a2622'; x.font = `${Math.round(w * 0.12)}px Georgia`;
    x.fillText('E 05', w * 0.55, h * 0.22); x.fillText('a 05', w * 0.55, h * 0.52);
  },
  cereal(x, w, h) {
    x.fillStyle = '#e0b440'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#7a1f1a'; x.font = `bold ${Math.round(h * 0.14)}px Georgia`; x.textAlign = 'center';
    x.fillText('MERROW', w / 2, h * 0.2); x.fillText('OATS', w / 2, h * 0.36);
    x.fillStyle = '#f4efe2'; x.beginPath(); x.arc(w / 2, h * 0.62, w * 0.28, 0, 7); x.fill();
    x.fillStyle = '#c9a76a'; for (let i = 0; i < 18; i++) { x.beginPath(); x.arc(w / 2 + Math.cos(i * 2.4) * w * 0.18 * (i % 3) / 2, h * 0.62 + Math.sin(i * 2.4) * w * 0.15 * (i % 3) / 2, w * 0.03, 0, 7); x.fill(); }
  },
};

export const tex = {
  photo: (age, remembered) => paintTexture(`ch3:photo${age}${remembered ? 'r' : ''}`, 240, 300, paint.familyPhoto(age, remembered)),
  drawing: () => paintTexture('ch3:drawing', 400, 280, paint.drawing),
  heightChart: () => paintTexture('ch3:height', 120, 600, paint.heightChart),
  cereal: () => paintTexture('ch3:cereal', 200, 280, paint.cereal),
  houseNumber: () => textTexture([{ text: '17', size: 120, weight: 'bold' }], { w: 256, h: 200, bg: '#1f2a24', fg: '#d9d2c4', size: 120, font: 'Georgia' }),
  nameTag: (name) => textTexture([{ text: name, size: 90, weight: 'bold' }], { w: 320, h: 140, bg: '#f4efe2', fg: '#b4372f', size: 90, font: '"Comic Sans MS", "Chalkboard SE", cursive' }),
  agentLetter: () => textTexture([{ text: 'HALDEN & CROSS', size: 28, weight: 'bold' }, { text: 'Estate agents', size: 22 }], { w: 256, h: 160, bg: '#f2efe8', fg: '#2a2622', size: 28 }),
};
