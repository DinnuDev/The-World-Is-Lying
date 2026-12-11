// Fully procedural audio (Web Audio API). No sample files: every sound is
// synthesised, so the game ships small and works offline.
import { bus } from '../core/events.js';
import { settings } from '../settings/settings.js';
import { rng } from '../utils/math.js';

const R = rng(1414);

class AudioEngine {
  constructor() {
    this.ctx = null;
    this.ready = false;
    this.emitters = new Map();
    this.listener = { x: 0, z: 0, yaw: 0 };
    this.ambience = null;
    this.musicTimer = null;
    this.musicMood = null;
    this.muted = false;
  }

  unlock() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC({ latencyHint: 'interactive' });
    const c = this.ctx;
    this.master = c.createGain();
    this.comp = c.createDynamicsCompressor();
    this.comp.threshold.value = -14; this.comp.ratio.value = 3;
    this.master.connect(this.comp).connect(c.destination);
    this.bus = {};
    for (const k of ['music', 'sfx', 'dialogue', 'ambience']) { this.bus[k] = c.createGain(); this.bus[k].connect(this.master); }
    // Shared reverb send; impulse swapped per location acoustics.
    this.reverb = c.createConvolver();
    this.reverbGain = c.createGain(); this.reverbGain.gain.value = 0.25;
    this.reverb.connect(this.reverbGain).connect(this.master);
    this.setAcoustics('room');
    this.noiseBuf = this.makeNoise(2, 'white');
    this.brownBuf = this.makeNoise(4, 'brown');
    this.applyVolumes();
    bus.on('settings:changed', () => this.applyVolumes());
    document.addEventListener('visibilitychange', () => {
      if (!this.ctx) return;
      if (document.hidden) this.ctx.suspend(); else this.ctx.resume();
    });
    this.ready = true;
  }

  applyVolumes() {
    if (!this.ctx) return;
    const s = settings.values;
    const t = this.ctx.currentTime;
    this.master.gain.setTargetAtTime(this.muted ? 0 : s.masterVolume, t, 0.05);
    this.bus.music.gain.setTargetAtTime(s.musicOn === false ? 0 : s.musicVolume * 0.5, t, 0.05);
    this.bus.sfx.gain.setTargetAtTime(s.sfxVolume, t, 0.05);
    this.bus.dialogue.gain.setTargetAtTime(s.dialogueVolume * 0.6, t, 0.05);
    this.bus.ambience.gain.setTargetAtTime(s.ambienceVolume, t, 0.05);
  }

  makeNoise(seconds, kind) {
    const c = this.ctx, len = Math.floor(c.sampleRate * seconds);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const w = R() * 2 - 1;
      if (kind === 'brown') { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; } else d[i] = w;
    }
    return buf;
  }

  setAcoustics(kind) {
    if (!this.ctx) return;
    const seconds = { room: 0.7, hall: 1.2, stair: 2.8, street: 1.6, platform: 3.4, void: 5 }[kind] || 1;
    const c = this.ctx, len = Math.floor(c.sampleRate * seconds);
    const buf = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (R() * 2 - 1) * Math.pow(1 - i / len, 2.6);
    }
    this.reverb.buffer = buf;
    this.reverbGain.gain.setTargetAtTime({ room: 0.18, hall: 0.25, stair: 0.4, street: 0.2, platform: 0.45, void: 0.55 }[kind] || 0.25, c.currentTime, 0.3);
  }

  // ---- helpers --------------------------------------------------------
  env(g, t, a, peak, d) {
    g.gain.cancelScheduledValues(t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  }
  out(node, busName = 'sfx', pos = null, wet = 0.25) {
    const c = this.ctx;
    let tail = node;
    if (pos) {
      const pan = c.createStereoPanner();
      const g = c.createGain();
      const { gain, panv } = this.spatial(pos);
      g.gain.value = gain; pan.pan.value = panv;
      node.connect(g).connect(pan); tail = pan;
    }
    tail.connect(this.bus[busName]);
    if (wet > 0) { const s = c.createGain(); s.gain.value = wet; tail.connect(s).connect(this.reverb); }
  }
  spatial(pos) {
    const dx = pos.x - this.listener.x, dz = pos.z - this.listener.z;
    const dist = Math.hypot(dx, dz);
    const gain = 1 / (1 + dist * dist * 0.06);
    // Camera yaw: forward is -z rotated by yaw. Right vector = (cos yaw, -sin yaw).
    const rx = Math.cos(this.listener.yaw), rz = -Math.sin(this.listener.yaw);
    const panv = dist < 0.01 ? 0 : Math.max(-0.9, Math.min(0.9, (dx * rx + dz * rz) / dist));
    return { gain, panv, dist };
  }
  noiseSrc(buf = this.noiseBuf, loop = false) { const s = this.ctx.createBufferSource(); s.buffer = buf; s.loop = loop; return s; }
  caption(text, pos) {
    if (!settings.values.captions) return;
    let dir = '';
    if (pos) { const { panv, dist } = this.spatial(pos); if (dist > 1.5) dir = panv < -0.35 ? '◂' : panv > 0.35 ? '▸' : '•'; }
    bus.emit('caption', { text, dir });
  }

  // ---- one-shot sound effects -----------------------------------------
  sfx(name, opts = {}) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const c = this.ctx, t = c.currentTime + 0.005, pos = opts.pos || null;
    const fn = SFX[name];
    if (!fn) return;
    fn(this, c, t, pos, opts);
    if (opts.caption) this.caption(opts.caption, pos);
  }

  footstep(material = 'wood', run = false) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const c = this.ctx, t = c.currentTime;
    const src = this.noiseSrc();
    const f = c.createBiquadFilter(); f.type = 'bandpass';
    const base = { wood: 420, tile: 1800, carpet: 260, concrete: 900, street: 1100, metal: 2400 }[material] || 600;
    f.frequency.value = base * (0.85 + R() * 0.3); f.Q.value = material === 'tile' ? 3 : 1.2;
    const g = c.createGain();
    this.env(g, t, 0.004, (material === 'carpet' ? 0.12 : 0.22) * (run ? 1.4 : 1), material === 'tile' ? 0.06 : 0.1);
    src.connect(f).connect(g);
    this.out(g, 'sfx', null, 0.15);
    src.start(t, R() * 1.5, 0.2);
    if (material === 'wood' && R() < 0.08) this.sfx('creak', { quiet: true });
  }

  // ---- positional loops ------------------------------------------------
  emitter(id, kind, pos, opts = {}) {
    if (!this.ctx) return;
    this.stopEmitter(id);
    const c = this.ctx;
    const g = c.createGain(); g.gain.value = 0;
    const pan = c.createStereoPanner();
    g.connect(pan).connect(this.bus[opts.bus || 'sfx']);
    const send = c.createGain(); send.gain.value = 0.2; pan.connect(send).connect(this.reverb);
    const em = { id, kind, pos, g, pan, nodes: [], timer: null, vol: opts.vol ?? 1, caption: opts.caption, lastCaption: 0 };
    LOOPS[kind]?.(this, c, em);
    this.emitters.set(id, em);
  }
  stopEmitter(id) {
    const em = this.emitters.get(id);
    if (!em) return;
    clearInterval(em.timer);
    try { em.g.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05); } catch { /* */ }
    setTimeout(() => em.nodes.forEach((n) => { try { n.stop?.(); n.disconnect(); } catch { /* */ } }), 300);
    this.emitters.delete(id);
  }
  stopAllEmitters() { for (const id of [...this.emitters.keys()]) this.stopEmitter(id); }

  setListener(x, z, yaw) {
    this.listener.x = x; this.listener.z = z; this.listener.yaw = yaw;
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    for (const em of this.emitters.values()) {
      const { gain, panv, dist } = this.spatial(em.pos);
      em.g.gain.setTargetAtTime(gain * em.vol, t, 0.1);
      em.pan.pan.setTargetAtTime(panv, t, 0.1);
      if (em.caption && dist < 9 && performance.now() - em.lastCaption > 9000) {
        em.lastCaption = performance.now();
        this.caption(em.caption, em.pos);
      }
    }
  }

  // ---- ambience ----------------------------------------------------------
  setAmbience(profile) {
    if (!this.ctx) { this.pendingAmbience = profile; return; }
    if (this.ambience?.profile === profile) return;
    const c = this.ctx, t = c.currentTime;
    if (this.ambience) {
      const old = this.ambience;
      old.g.gain.setTargetAtTime(0, t, 0.6);
      setTimeout(() => { old.nodes.forEach((n) => { try { n.stop?.(); n.disconnect(); } catch { /* */ } }); clearInterval(old.timer); }, 3000);
    }
    const g = c.createGain(); g.gain.value = 0; g.connect(this.bus.ambience);
    const amb = { profile, g, nodes: [], timer: null };
    AMBIENCE[profile]?.(this, c, amb);
    g.gain.setTargetAtTime(1, t, 0.8);
    this.ambience = amb;
  }

  // ---- music: sparse generative piano ------------------------------------
  setMusic(mood) {
    if (!this.ctx) { this.pendingMusic = mood; return; }
    if (this.musicMood === mood) return;
    this.musicMood = mood;
    clearInterval(this.musicTimer);
    if (!mood) return;
    const scales = {
      title: [57, 60, 64, 67, 69, 72, 76], ordinary: [60, 62, 64, 67, 69, 72, 74],
      unease: [57, 58, 62, 63, 65, 69, 70], street: [55, 57, 59, 62, 64, 67, 71], memory: [62, 64, 66, 69, 71, 74, 78],
      below: [50, 53, 55, 58, 60, 62, 65],
    };
    const scale = scales[mood] || scales.ordinary;
    let next = this.ctx.currentTime + 1;
    let step = 0;
    this.musicTimer = setInterval(() => {
      if (!this.ctx || this.ctx.state !== 'running') return;
      while (next < this.ctx.currentTime + 0.5) {
        const rest = R() < 0.3;
        if (!rest) {
          const n = scale[Math.floor(R() * scale.length)] + (R() < 0.2 ? -12 : 0);
          this.piano(n, next, 0.08 + R() * 0.05);
          if (step % 8 === 0) this.piano(scale[0] - 12, next, 0.06);
        }
        step++;
        next += [0.9, 1.4, 1.8, 2.6][Math.floor(R() * 4)];
      }
    }, 200);
  }
  piano(midi, t, vel) {
    const c = this.ctx, f = 440 * Math.pow(2, (midi - 69) / 12);
    const g = c.createGain();
    this.env(g, t, 0.01, vel, 3.5);
    for (const [mult, amp] of [[1, 1], [2, 0.35], [3, 0.12]]) {
      const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = f * mult * (1 + (R() - 0.5) * 0.002);
      const og = c.createGain(); og.gain.value = amp;
      o.connect(og).connect(g); o.start(t); o.stop(t + 4);
    }
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2400;
    g.connect(lp);
    lp.connect(this.bus.music);
    const s = c.createGain(); s.gain.value = 0.5; lp.connect(s).connect(this.reverb);
  }

  // Short murmur under dialogue lines; pitch identifies the speaker.
  voice(pitch = 1, chars = 40) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const c = this.ctx, t = c.currentTime;
    const syll = Math.min(14, Math.max(2, Math.round(chars / 9)));
    for (let i = 0; i < syll; i++) {
      const st = t + i * 0.11 + R() * 0.03;
      const o = c.createOscillator(); o.type = 'triangle';
      o.frequency.setValueAtTime(140 * pitch * (0.9 + R() * 0.25), st);
      const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 700 * pitch + R() * 500; f.Q.value = 2;
      const g = c.createGain(); this.env(g, st, 0.015, 0.05, 0.08);
      o.connect(f).connect(g); this.out(g, 'dialogue', null, 0.05);
      o.start(st); o.stop(st + 0.12);
    }
  }
}

// ---------------------------------------------------------------------------
const SFX = {
  ui(a, c, t) { const o = c.createOscillator(); o.frequency.value = 880; const g = c.createGain(); a.env(g, t, 0.003, 0.05, 0.08); o.connect(g); a.out(g, 'sfx', null, 0); o.start(t); o.stop(t + 0.1); },
  uiBack(a, c, t) { const o = c.createOscillator(); o.frequency.value = 520; const g = c.createGain(); a.env(g, t, 0.003, 0.05, 0.1); o.connect(g); a.out(g, 'sfx', null, 0); o.start(t); o.stop(t + 0.12); },
  paper(a, c, t, pos) { const s = a.noiseSrc(); const f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 2500; const g = c.createGain(); a.env(g, t, 0.02, 0.2, 0.25); s.connect(f).connect(g); a.out(g, 'sfx', pos); s.start(t, R(), 0.35); },
  click(a, c, t, pos) { const s = a.noiseSrc(); const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 3200; f.Q.value = 6; const g = c.createGain(); a.env(g, t, 0.001, 0.4, 0.03); s.connect(f).connect(g); a.out(g, 'sfx', pos); s.start(t, R(), 0.05); },
  creak(a, c, t, pos, o2) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(90 + R() * 40, t); o.frequency.linearRampToValueAtTime(140 + R() * 60, t + 0.35); const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 600; f.Q.value = 8; const g = c.createGain(); a.env(g, t, 0.08, o2.quiet ? 0.015 : 0.06, 0.3); o.connect(f).connect(g); a.out(g, 'sfx', pos); o.start(t); o.stop(t + 0.5); },
  door(a, c, t, pos) { SFX.creak(a, c, t, pos, {}); const s = a.noiseSrc(); const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 300; const g = c.createGain(); a.env(g, t + 0.35, 0.005, 0.5, 0.25); s.connect(f).connect(g); a.out(g, 'sfx', pos, 0.4); s.start(t + 0.35, R(), 0.4); },
  locked(a, c, t, pos) { for (let i = 0; i < 2; i++) SFX.click(a, c, t + i * 0.09, pos); const s = a.noiseSrc(); const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 220; const g = c.createGain(); a.env(g, t + 0.05, 0.004, 0.3, 0.12); s.connect(f).connect(g); a.out(g, 'sfx', pos); s.start(t + 0.05, 0, 0.2); },
  drawer(a, c, t, pos) { const s = a.noiseSrc(); const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 500; f.Q.value = 1; const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.18, t + 0.1); g.gain.linearRampToValueAtTime(0.0001, t + 0.45); s.connect(f).connect(g); a.out(g, 'sfx', pos); s.start(t, R(), 0.5); SFX.click(a, c, t + 0.45, pos); },
  unlock(a, c, t, pos) { SFX.click(a, c, t, pos); SFX.click(a, c, t + 0.12, pos); const o = c.createOscillator(); o.frequency.value = 1320; const g = c.createGain(); a.env(g, t + 0.2, 0.005, 0.05, 0.6); o.connect(g); a.out(g, 'sfx', pos, 0.5); o.start(t + 0.2); o.stop(t + 0.9); },
  pickup(a, c, t) { [660, 990].forEach((fq, i) => { const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = fq; const g = c.createGain(); a.env(g, t + i * 0.07, 0.005, 0.06, 0.4); o.connect(g); a.out(g, 'sfx', null, 0.4); o.start(t + i * 0.07); o.stop(t + 0.6); }); },
  // The signature revision sound: a pitch that bends down while noise "rewinds".
  revise(a, c, t, pos) {
    const o = c.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(320, t); o.frequency.exponentialRampToValueAtTime(70, t + 1.4);
    const g = c.createGain(); a.env(g, t, 0.2, 0.12, 1.4);
    const s = a.noiseSrc(); const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.setValueAtTime(4000, t); f.frequency.exponentialRampToValueAtTime(300, t + 1.2); f.Q.value = 4;
    const g2 = c.createGain(); a.env(g2, t, 0.3, 0.06, 1);
    o.connect(g); s.connect(f).connect(g2);
    a.out(g, 'sfx', pos, 0.8); a.out(g2, 'sfx', pos, 0.8);
    o.start(t); o.stop(t + 1.8); s.start(t, 0, 1.6);
  },
  memory(a, c, t) {
    [0, 4, 7, 11, 14].forEach((st, i) => { const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = 440 * Math.pow(2, (st - 5) / 12); const g = c.createGain(); a.env(g, t + i * 0.12, 0.05, 0.07, 2.5); o.connect(g); a.out(g, 'sfx', null, 0.9); o.start(t + i * 0.12); o.stop(t + 3.2); });
  },
  shift(a, c, t) { SFX.revise(a, c, t, null); const o = c.createOscillator(); o.type = 'square'; o.frequency.value = 55; const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 200; const g = c.createGain(); a.env(g, t, 0.05, 0.12, 0.8); o.connect(f).connect(g); a.out(g, 'sfx', null, 0.6); o.start(t); o.stop(t + 1); },
  tramBell(a, c, t, pos) { for (let k = 0; k < 2; k++) [1, 2.76, 5.4].forEach((m, i) => { const o = c.createOscillator(); o.frequency.value = 784 * m; const g = c.createGain(); a.env(g, t + k * 0.45, 0.002, 0.12 / (i + 1), 1.8); o.connect(g); a.out(g, 'sfx', pos, 0.7); o.start(t + k * 0.45); o.stop(t + k * 0.45 + 2); }); },
  thud(a, c, t, pos) { const o = c.createOscillator(); o.frequency.setValueAtTime(90, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.3); const g = c.createGain(); a.env(g, t, 0.005, 0.5, 0.4); o.connect(g); a.out(g, 'sfx', pos, 0.5); o.start(t); o.stop(t + 0.5); },
  static(a, c, t, pos) { const s = a.noiseSrc(); const f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 1500; const g = c.createGain(); a.env(g, t, 0.01, 0.15, 0.5); s.connect(f).connect(g); a.out(g, 'sfx', pos); s.start(t, R(), 0.6); },
  success(a, c, t) { [0, 7, 12].forEach((st, i) => { const o = c.createOscillator(); o.type = 'triangle'; o.frequency.value = 523 * Math.pow(2, st / 12); const g = c.createGain(); a.env(g, t + i * 0.09, 0.01, 0.08, 1.2); o.connect(g); a.out(g, 'sfx', null, 0.5); o.start(t + i * 0.09); o.stop(t + 1.6); }); },
  fail(a, c, t) { const o = c.createOscillator(); o.type = 'triangle'; o.frequency.setValueAtTime(220, t); o.frequency.linearRampToValueAtTime(180, t + 0.25); const g = c.createGain(); a.env(g, t, 0.01, 0.08, 0.3); o.connect(g); a.out(g, 'sfx', null, 0); o.start(t); o.stop(t + 0.4); },
  heartbeat(a, c, t) { [0, 0.22].forEach((d) => SFX.thud(a, c, t + d, null)); },
};

const LOOPS = {
  // Clock: ticks at 1 Hz with tick/tock alternation.
  clock(a, c, em) {
    let tock = false;
    em.timer = setInterval(() => {
      if (c.state !== 'running') return;
      const t = c.currentTime;
      const s = a.noiseSrc(); const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = tock ? 2600 : 3400; f.Q.value = 10;
      const g = c.createGain(); a.env(g, t, 0.001, 0.5, 0.03);
      s.connect(f).connect(g).connect(em.g); s.start(t, R(), 0.05);
      tock = !tock;
    }, 1000);
  },
  // TV: muffled voice band + crowd hum.
  tv(a, c, em) {
    const s = a.noiseSrc(a.noiseBuf, true);
    const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 1.4;
    const lfo = c.createOscillator(); lfo.frequency.value = 3.3; const lg = c.createGain(); lg.gain.value = 0.05;
    const vg = c.createGain(); vg.gain.value = 0.06;
    lfo.connect(lg).connect(vg.gain);
    s.connect(f).connect(vg).connect(em.g);
    s.start(); lfo.start(); em.nodes.push(s, lfo);
  },
  fridge(a, c, em) {
    const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 50;
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 140;
    const g = c.createGain(); g.gain.value = 0.05; o.connect(f).connect(g).connect(em.g); o.start(); em.nodes.push(o);
  },
  phone(a, c, em) {
    em.timer = setInterval(() => {
      if (c.state !== 'running') return;
      const t = c.currentTime;
      for (let i = 0; i < 2; i++) {
        const o = c.createOscillator(); o.type = 'square'; o.frequency.value = 440; const m = c.createOscillator(); m.frequency.value = 20; const mg = c.createGain(); mg.gain.value = 0.5;
        const g = c.createGain(); g.gain.value = 0; g.gain.setValueAtTime(0.06, t + i * 0.5); g.gain.setValueAtTime(0, t + i * 0.5 + 0.4);
        m.connect(mg).connect(g.gain);
        o.connect(g).connect(em.g); o.start(t + i * 0.5); o.stop(t + i * 0.5 + 0.42); m.start(t + i * 0.5); m.stop(t + i * 0.5 + 0.42);
      }
    }, 3000);
  },
  hum(a, c, em) {
    const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = 110;
    const o2 = c.createOscillator(); o2.type = 'sine'; o2.frequency.value = 111.5;
    const g = c.createGain(); g.gain.value = 0.08; o.connect(g); o2.connect(g); g.connect(em.g); o.start(); o2.start(); em.nodes.push(o, o2);
  },
  murmur(a, c, em) {
    em.timer = setInterval(() => { if (c.state === 'running' && R() < 0.6) { const save = a.bus.dialogue; a.voice(0.8 + R() * 0.5, 30 + R() * 60); void save; } }, 2600);
  },
};

const AMBIENCE = {
  apartment(a, c, amb) {
    const s = a.noiseSrc(a.brownBuf, true); const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 260;
    const g = c.createGain(); g.gain.value = 0.22; s.connect(f).connect(g).connect(amb.g); s.start(); amb.nodes.push(s);
    // Rain against glass.
    const r = a.noiseSrc(a.noiseBuf, true); const rf = c.createBiquadFilter(); rf.type = 'bandpass'; rf.frequency.value = 5200; rf.Q.value = 0.5;
    const rg = c.createGain(); rg.gain.value = 0.035; r.connect(rf).connect(rg).connect(amb.g); r.start(); amb.nodes.push(r);
    amb.timer = setInterval(() => { if (c.state !== 'running') return; const t = c.currentTime; for (let i = 0; i < 4; i++) { const d = a.noiseSrc(); const df = c.createBiquadFilter(); df.type = 'bandpass'; df.frequency.value = 2000 + R() * 4000; df.Q.value = 8; const dg = c.createGain(); a.env(dg, t + R() * 0.5, 0.001, 0.05, 0.02); d.connect(df).connect(dg).connect(amb.g); d.start(t, R(), 0.05); } }, 500);
  },
  landing(a, c, amb) {
    const s = a.noiseSrc(a.brownBuf, true); const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 180;
    const g = c.createGain(); g.gain.value = 0.3; s.connect(f).connect(g).connect(amb.g); s.start(); amb.nodes.push(s);
    const o = c.createOscillator(); o.frequency.value = 100; const og = c.createGain(); og.gain.value = 0.012; o.connect(og).connect(amb.g); o.start(); amb.nodes.push(o);
  },
  street(a, c, amb) {
    const s = a.noiseSrc(a.noiseBuf, true); const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 700;
    const lfo = c.createOscillator(); lfo.frequency.value = 0.08; const lg = c.createGain(); lg.gain.value = 300; lfo.connect(lg).connect(f.frequency);
    const g = c.createGain(); g.gain.value = 0.08; s.connect(f).connect(g).connect(amb.g); s.start(); lfo.start(); amb.nodes.push(s, lfo);
    const r = a.noiseSrc(a.noiseBuf, true); const rf = c.createBiquadFilter(); rf.type = 'highpass'; rf.frequency.value = 3000;
    const rg = c.createGain(); rg.gain.value = 0.05; r.connect(rf).connect(rg).connect(amb.g); r.start(); amb.nodes.push(r);
  },
  stair(a, c, amb) {
    const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = 41;
    const o2 = c.createOscillator(); o2.type = 'sine'; o2.frequency.value = 61.7;
    const g = c.createGain(); g.gain.value = 0.12; o.connect(g); o2.connect(g); g.connect(amb.g); o.start(); o2.start(); amb.nodes.push(o, o2);
    const s = a.noiseSrc(a.brownBuf, true); const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 120; const sg = c.createGain(); sg.gain.value = 0.3; s.connect(f).connect(sg).connect(amb.g); s.start(); amb.nodes.push(s);
  },
  title(a, c, amb) { AMBIENCE.street(a, c, amb); },
  silence() {},
};

export const audio = new AudioEngine();
