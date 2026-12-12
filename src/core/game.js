// Game orchestrator: owns the main loop and wires rendering, gameplay,
// narrative and UI systems together. Systems communicate through this object
// and the event bus; none of them reach into each other's internals.
import * as THREE from 'three';
import { bus } from './events.js';
import { newState, migrate } from './state.js';
import { Renderer } from '../rendering/renderer.js';
import { TitleScene } from '../rendering/titleScene.js';
import { FollowCamera } from '../camera/camera.js';
import { Player } from '../player/player.js';
import { Location } from '../world/builder.js';
import { input, TouchControls } from '../controls/input.js';
import { RealityEngine } from '../reality/reality.js';
import { ScriptRunner } from '../narrative/script.js';
import { DialogueSystem } from '../narrative/dialogue.js';
import { Journal } from '../journal/journal.js';
import { Inventory } from '../inventory/inventory.js';
import { MemorySystem } from '../memory/memory.js';
import { PuzzleSystem } from '../puzzles/puzzles.js';
import { Achievements } from '../progression/achievements.js';
import { Endings } from '../progression/endings.js';
import { UIManager } from '../ui/ui.js';
import { Menu, openPause } from '../ui/menu.js';
import { openJournal, openInventory } from '../ui/journalUI.js';
import { audio } from '../audio/audio.js';
import { settings } from '../settings/settings.js';
import { writeSlot, readSlot, readMeta, writeMeta } from '../save/save.js';
import { openGuide } from '../ui/helpUI.js';
import { check } from '../narrative/flags.js';
import { CHAPTERS, loadChapter } from '../../data/chapters/index.js';
import { RULES } from '../../data/rules.js';
import { requestLandscape, isRotated } from '../utils/orientation.js';
import { dampAngle } from '../utils/math.js';

const tmpV = new THREE.Vector3();

export class Game {
  constructor({ canvas, uiRoot, storageMode }) {
    this.canvas = canvas;
    this.storageMode = storageMode;
    this.renderer = new Renderer(canvas);
    this.scene = new THREE.Scene();
    this.scene.environment = this.renderer.environment();
    this.scene.environmentIntensity = 0.45;
    this.camera = new FollowCamera(1);
    this.player = new Player();
    this.ui = new UIManager(uiRoot);
    this.reality = new RealityEngine(this);
    this.script = new ScriptRunner(this);
    this.dialogue = new DialogueSystem(this);
    this.journal = new Journal(this);
    this.inventory = new Inventory(this);
    this.memory = new MemorySystem(this);
    this.puzzles = new PuzzleSystem(this);
    this.achievements = new Achievements();
    this.endings = new Endings(this);
    this.menu = new Menu(this);
    this.title = new TitleScene();
    this.mode = 'title';
    this.busy = 0;
    this.state = newState();
    this.content = emptyContent();
    this.location = null;
    this.currentRoom = null;
    this.focus = null;
    this.lastSave = 0;
    this.autosaveTimer = 0;
    this.clock = new THREE.Clock();
    input.attach(canvas);
    this.touch = new TouchControls(uiRoot, isRotated);
    this.touch.setVisible(false);
    bus.on('renderer:resize', ({ w, h }) => { this.camera.setAspect(w / h); this.title.setAspect(w / h); });
    this.camera.setAspect(this.renderer.w / this.renderer.h);
    this.title.setAspect(this.renderer.w / this.renderer.h);
    bus.on('input:action', (a) => this.onAction(a));
    bus.on('hud:open', (what) => this.onAction(what, true));
    bus.on('journal:changed', () => this.ui.hud.setUnread(this.journal.unreadCount()));
    bus.on('ui:stack', (n) => { this.touch.setVisible(this.mode === 'play' && n === 0 && !this.busy); });
    bus.on('reality:revised', () => this.achievements.unlock('first_revision'));
    document.addEventListener('visibilitychange', () => { if (document.hidden && this.mode === 'play') this.save('auto'); });
    addEventListener('pagehide', () => { if (this.mode === 'play') this.save('auto'); });
  }

  async init() {
    await this.achievements.load();
    await this.menu.show();
    this.loop();
  }

  // ---------------------------------------------------------------- loop
  loop() {
    const frame = () => {
      requestAnimationFrame(frame);
      if (document.hidden) { this.clock.getDelta(); return; }
      const dtRaw = this.clock.getDelta();
      const dt = Math.min(0.05, dtRaw);
      this.renderer.adapt(dtRaw * 1000, performance.now());
      if (this.mode === 'title') {
        this.title.update(dt);
        this.renderer.render(this.title.scene, this.title.cam);
        return;
      }
      if (this.mode === 'play' && this.location) this.tick(dt);
      this.renderer.render(this.scene, this.camera.cam);
    };
    requestAnimationFrame(frame);
  }

  tick(dt) {
    const paused = this.ui.stack.length > 0;
    const look = input.poll();
    const free = !paused && !this.busy;
    if (free) {
      input.enabled = true;
      this.player.update(dt, input.move, input.run, this.camera.forward(), this.location.collision, this.currentRoom?.footstep || 'wood', (x, z) => this.location.heightAt(x, z));
      this.state.playtime += dt;
    } else {
      input.enabled = false;
      this.player.update(dt, { x: 0, y: 0 }, false, this.camera.forward(), this.location.collision, 'wood', (x, z) => this.location.heightAt(x, z));
    }
    // Touch and gamepad: the camera drifts round behind you while you walk, so
    // you don't have to steer it with a second thumb. Any manual look input
    // pauses this for a moment.
    if (look.dx || look.dy) this.lookIdle = 0; else this.lookIdle = (this.lookIdle || 0) + dt;
    if (free && input.lastDevice !== 'keyboard' && settings.values.cameraFollow !== false && this.player.speed > 0.6 && this.lookIdle > 0.8 && !(input.move.y < -0.6 && Math.abs(input.move.x) < 0.4)) {
      this.camera.yaw = dampAngle(this.camera.yaw, this.player.rot + Math.PI, 1.4, dt);
    }
    this.camera.update(dt, this.player, this.location.collision, paused ? 0 : look.dx, paused ? 0 : look.dy);
    this.location.update(dt, this.camera.cam.position);
    this.updateNPCs(dt);
    if (free) {
      this.reality.update(dt, this.ctx());
      this.updateRoom();
      this.updateZones();
      this.updateFocus();
      if (input.consume('interact') && this.focus) this.interact(this.focus);
      // A gentle nudge if the same goal has been on screen for a while.
      const ob = this.state.objective?.text;
      if (ob !== this.objSeen) { this.objSeen = ob; this.objTimer = 0; }
      this.objTimer = (this.objTimer || 0) + dt;
      if (ob && this.objTimer > 150 && !this.state.flags[`nudge:${ob}`]) {
        this.state.flags[`nudge:${ob}`] = true;
        this.ui.toast({ kind: 'info', title: 'Stuck?', text: 'Open Pause and choose "What now?" for a hint about your current goal.' });
      }
      this.autosaveTimer += dt;
      if (this.autosaveTimer > 90) { this.autosaveTimer = 0; this.save('auto'); }
    } else {
      this.ui.hud.setPrompt(null); this.touch.setReady(false);
    }
    input.clearQueue();
    audio.setListener(this.player.x, this.player.z, this.camera.yaw);
  }

  ctx() { return { state: this.state, reality: this.reality }; }
  cond(c) { return check(c, this.ctx()); }

  setBusy(on) {
    this.busy = Math.max(0, this.busy + (on ? 1 : -1));
    this.touch.setVisible(this.mode === 'play' && !this.busy && this.ui.stack.length === 0);
  }

  onAction(a, fromHud = false) {
    if (this.mode !== 'play') return;
    if (this.ui.stack.length && !fromHud) return; // overlays handle their own keys
    if (this.busy && !fromHud) return;
    if (a === 'pause') openPause(this);
    if (a === 'journal') this.openJournal();
    if (a === 'inventory') openInventory(this);
  }
  openJournal() { openJournal(this); }

  // ---------------------------------------------------------- observation
  // A point is "observed" if it's inside the camera frustum, near enough to
  // matter, and not hidden behind a wall.
  isPointObserved(x, y, z) {
    tmpV.set(x, y, z);
    if (!this.camera.frustum.containsPoint(tmpV)) return false;
    const cp = this.camera.cam.position;
    const dx = x - cp.x, dz = z - cp.z, d = Math.hypot(dx, dz);
    if (d > 28) return false;
    const k = Math.max(0, (d - 0.35) / d);
    return !this.location.collision.blocked(cp.x, cp.z, cp.x + dx * k, cp.z + dz * k, (b) => b.wall);
  }

  // --------------------------------------------------------- interaction
  updateFocus() {
    const p = this.player;
    const fx = Math.sin(p.rot), fz = Math.cos(p.rot);
    let best = null, bestScore = Infinity;
    for (const it of this.location.interactables) {
      if (!it.active) continue;
      if (it.when !== undefined && !this.cond(it.when)) continue;
      if (it.onceFlag && this.state.flags[it.onceFlag]) continue;
      const dx = it.x - p.x, dz = it.z - p.z, d = Math.hypot(dx, dz);
      if (d > it.r) continue;
      const facing = d < 0.5 ? 1 : (dx * fx + dz * fz) / d;
      // On touch screens aiming is coarse, so anything roughly beside you counts.
      if (it.facing !== false && facing < (input.lastDevice === 'touch' ? -0.3 : 0.15)) continue;
      let target = it;
      if (it.unobserved) {
        const seen = this.isPointObserved(it.x, it.y, it.z);
        if (seen) { if (!it.observed) continue; target = { ...it, ...it.observed, _alt: true }; }
      }
      const score = d - facing * 0.6;
      if (score < bestScore) { bestScore = score; best = target; }
    }
    this.focus = best;
    this.ui.hud.setPrompt(best);
    this.touch.setReady(best);
  }

  async interact(it) {
    if (this.busy) return; // one interaction at a time
    this.setBusy(true);
    try {
      if (it.onceFlag) this.state.flags[it.onceFlag] = true;
      await this.script.run(it.actions, { source: it.id });
      this.onFlagsChanged();
    } finally { this.setBusy(false); }
  }

  updateZones() {
    const p = this.player;
    for (const z of this.location.zones) {
      const inside = p.x >= z.x0 && p.x <= z.x1 && p.z >= z.z0 && p.z <= z.z1;
      if (inside && !z.inside) {
        z.inside = true;
        if ((z.when === undefined || this.cond(z.when)) && !(z.once && this.state.flags[`zone.${this.location.id}.${z.id}`])) {
          if (z.once) this.state.flags[`zone.${this.location.id}.${z.id}`] = true;
          this.interact({ actions: z.actions, id: z.id });
        } else if (z.when !== undefined) z.inside = false; // re-test while standing inside
      } else if (!inside && z.inside) { z.inside = false; }
    }
  }

  updateRoom() {
    const r = this.location.roomAt(this.player.x, this.player.z);
    if (r === this.currentRoom) return;
    this.currentRoom = r;
    if (!r) return;
    if (r.ambience) audio.setAmbience(r.ambience);
    if (r.acoustics) audio.setAcoustics(r.acoustics);
    if (r.place) this.journal.add('places', r.place);
    if (r.onEnter) this.interact({ actions: r.onEnter, id: `room:${r.id}` });
  }

  updateNPCs(dt) {
    const p = this.player;
    for (const n of this.location.npcs) {
      if (!n.entry.active) continue;
      const root = n.fig.root;
      const dx = p.x - root.position.x, dz = p.z - root.position.z, d = Math.hypot(dx, dz);
      const want = d < 4 && n.def.turn !== false ? Math.atan2(dx, dz) : n.baseRot;
      let diff = want - root.rotation.y; while (diff > Math.PI) diff -= Math.PI * 2; while (diff < -Math.PI) diff += Math.PI * 2;
      root.rotation.y += diff * Math.min(1, dt * 3);
      n.fig.animate(dt, 0);
    }
  }

  // ------------------------------------------------------------ world state
  refreshWorld() {
    if (!this.location) return;
    this.location.refresh((c) => this.cond(c));
    this.syncEmitters();
    this.ui.hud.setReality(this.reality.currentDraft(), this.reality.availableDrafts());
    this.currentRoom = null;
  }
  onFlagsChanged() { this.refreshWorld(); }

  syncEmitters() {
    const want = new Map(this.location.activeEmitters().map((e) => [e.id, e]));
    for (const id of [...audio.emitters.keys()]) if (!want.has(id)) audio.stopEmitter(id);
    for (const [id, e] of want) if (!audio.emitters.has(id)) audio.emitter(id, e.kind, { x: e.x, z: e.z }, { vol: e.vol, caption: e.caption, bus: e.bus });
  }

  setObjective(o, opts = {}) {
    const text = typeof o === 'string' ? (this.content.objectives[o] || o) : o?.text;
    this.state.objective = text ? { id: typeof o === 'string' ? o : null, text } : null;
    this.ui.hud.setObjective(text, !!opts.revised);
    if (opts.revised) audio.sfx('revise');
  }

  // ------------------------------------------------------------- chapters
  async prepareChapter(id) {
    const idx = CHAPTERS.findIndex((c) => c.id === id);
    this.content = emptyContent();
    this.content.rules = RULES;
    // Load content of every chapter up to this one so journal entries resolve.
    for (let i = 0; i <= idx; i++) {
      if (!CHAPTERS[i].available) continue;
      const mod = await loadChapter(CHAPTERS[i].id, (p) => this.loadingProgress(p));
      mergeContent(this.content, mod.content);
      if (i === idx) this.chapter = mod;
    }
  }

  loadingProgress(p) { bus.emit('loading', p); }

  async buildLocation(locId) {
    if (this.location) { audio.stopAllEmitters(); this.location.dispose(); this.scene.remove(this.location.group); }
    const def = this.chapter.locations[locId];
    if (!def) throw new Error(`Unknown location ${locId}`);
    this.location = new Location(def, { shadows: this.renderer.tier.shadows, mirrorRes: this.renderer.tier.mirrorRes, low: this.renderer.tierName === 'low' });
    this.scene.add(this.location.group);
    if (!this.player.obj.parent) this.scene.add(this.player.obj);
    this.scene.background = new THREE.Color(def.background ?? 0x0f1216);
    this.scene.environmentIntensity = def.envIntensity ?? 0.45;
    this.scene.fog = def.fog ? new THREE.Fog(def.fog.color, def.fog.near, def.fog.far) : null;
    this.camera.maxY = def.cameraMaxY ?? 2.45;
    this.camera.dist = def.cameraDist ?? 3.1;
    this.camera.fixed = null;
    this.state.location = locId;
    this.reality.load(this.location);
    // Reflect-only objects (visible only in mirrors).
    this.location.reflectOnly = (def.reflectOnly || []).map((id) => this.location.objects[id]?.obj).filter(Boolean);
    this.refreshWorld();
    this.currentRoom = null;
    if (def.music !== undefined) audio.setMusic(def.music);
    if (def.ambience) audio.setAmbience(def.ambience);
    if (def.acoustics) audio.setAcoustics(def.acoustics);
  }

  spawn(spawnId) {
    const def = this.location.def;
    const sp = def.spawns[spawnId] || def.spawns[Object.keys(def.spawns)[0]];
    this.player.place(sp[0], sp[1], ((sp[2] || 0) * Math.PI) / 180);
    this.player.y = this.location.heightAt(sp[0], sp[1]); this.player.sync();
    this.camera.yaw = this.player.rot + Math.PI;
    this.camera.pitch = 0.32;
    this.camera.snap(this.player);
  }

  async startPlay() {
    this.mode = 'play';
    this.menu.hide();
    this.ui.hud.show();
    this.touch.setVisible(true);
    this.ui.hud.setUnread(this.journal.unreadCount());
    this.ui.hud.setObjective(this.state.objective?.text || '');
    input.clearQueue();
  }

  async newGame(slot, opts = {}) {
    audio.unlock();
    requestLandscape();
    const st = newState(slot, opts);
    await this.ui.fade(true, 500);
    this.state = st;
    await this.enterChapter(st.chapter, true);
  }

  async enterChapter(id, fresh) {
    const ch = CHAPTERS.find((c) => c.id === id);
    await this.prepareChapter(id);
    this.state.chapter = id;
    this.menu.hide();
    await this.ui.chapterCard(ch);
    const start = this.chapter.start;
    await this.buildLocation(start.location);
    this.spawn(start.spawn);
    if (fresh) {
      this.state.checkpoint = 'start';
      if (start.objective) this.setObjective(start.objective);
    }
    await this.startPlay();
    await this.ui.fade(false, 900);
    await this.save('auto');
    // First time anyone starts a game on this device: show the controls guide.
    if (fresh && !(await readMeta('guideSeen', false))) { await openGuide(this.ui, { first: true }); writeMeta('guideSeen', true); }
    if (fresh && start.actions) await this.interact({ actions: start.actions, id: 'chapter-start' });
  }

  async loadState(saved) {
    audio.unlock();
    requestLandscape();
    await this.ui.fade(true, 500);
    try {
      this.state = migrate(structuredClone(saved));
      if (this.state.completedChapters.includes(this.state.chapter)) {
        const idx = CHAPTERS.findIndex((c) => c.id === this.state.chapter);
        const next = CHAPTERS[idx + 1];
        if (next?.available) {
          // The save finished a chapter that was the last one in an older build: carry on.
          this.state.chapter = next.id;
          this.state.location = null; this.state.player = null; this.state.objective = null;
          this.state.checkpoint = 'start';
          await this.enterChapter(next.id, true);
          return;
        }
        await this.ui.chapterCard({ number: next ? next.number : idx + 2, title: next ? next.title : 'The end', subtitle: 'This chapter is not built yet in this version. Your save will continue here when it is added. You can replay earlier chapters from Chapter Select.' });
        await this.ui.fade(false, 300);
        return;
      }
      await this.prepareChapter(this.state.chapter);
      await this.buildLocation(this.state.location || this.chapter.start.location);
      if (this.state.player) {
        this.player.place(this.state.player.x, this.state.player.z, this.state.player.rot);
        this.player.y = this.location.heightAt(this.player.x, this.player.z); this.player.sync();
        this.camera.yaw = this.player.rot + Math.PI; this.camera.snap(this.player);
      } else this.spawn(this.chapter.start.spawn);
      await this.startPlay();
      await this.ui.fade(false, 700);
    } catch (err) {
      console.error(err);
      this.ui.toast({ kind: 'error', title: 'Could not load', text: 'That save could not be opened. It has been left untouched.' });
      this.toTitle();
    }
  }

  async save(kind = 'auto') {
    if (this.mode !== 'play' || !this.location) return false;
    this.state.player = { x: this.player.x, z: this.player.z, rot: this.player.rot };
    const ok = await writeSlot(this.state.slot, this.state, { kind });
    if (ok) this.lastSave = Date.now();
    return ok;
  }

  async checkpoint(id) {
    this.state.checkpoint = id;
    await this.save('checkpoint');
  }

  async restartCheckpoint() {
    const s = await readSlot(this.state.slot);
    if (s && !s.corrupted) await this.loadState(s);
  }

  async travel(locId, spawnId) {
    this.setBusy(true);
    await this.ui.fade(true, 600);
    await this.buildLocation(locId);
    this.spawn(spawnId);
    this.state.player = null;
    await this.ui.fade(false, 700);
    this.setBusy(false);
    await this.save('auto');
    const arrive = this.location.def.onArrive;
    if (arrive) await this.interact({ actions: arrive, id: 'arrive' });
  }

  async endChapter() {
    const ch = CHAPTERS.find((c) => c.id === this.state.chapter);
    this.setBusy(true);
    await this.achievements.record('chapters', ch.id);
    await this.achievements.unlock(`chapter${ch.number}`);
    if (!this.state.completedChapters.includes(ch.id)) this.state.completedChapters.push(ch.id);
    await this.ui.fade(true, 1400);
    const next = CHAPTERS[CHAPTERS.indexOf(ch) + 1];
    this.setBusy(false);
    if (next && next.available) {
      this.state.chapter = next.id;
      this.state.location = null; this.state.player = null; this.state.objective = null;
      this.state.checkpoint = 'start';
      await writeSlot(this.state.slot, this.state, { kind: 'chapter' });
      await this.enterChapter(next.id, true);
    } else {
      this.state.chapter = ch.id;
      await this.save('chapter');
      await this.ui.chapterCard({ number: next ? next.number : ch.number + 1, title: next ? next.title : 'To be continued', subtitle: 'This chapter is not built yet in this version of the game. Your progress is saved; it will continue from here when the next chapter is added.' });
      this.toTitle();
    }
  }

  async toTitle() {
    this.mode = 'title';
    audio.stopAllEmitters();
    audio.setMusic('title'); audio.setAmbience('title');
    this.ui.popAll();
    this.ui.hud.hide();
    this.touch.setVisible(false);
    if (this.location) { this.location.dispose(); this.location = null; }
    await this.menu.show();
    await this.ui.fade(false, 600);
  }
}

function emptyContent() {
  return { dialogues: {}, documents: {}, items: {}, memories: {}, evidence: {}, people: {}, places: {}, questions: {}, puzzles: {}, objectives: {}, rules: {}, endings: {} };
}
function mergeContent(into, from) {
  for (const k of Object.keys(from || {})) into[k] = { ...(into[k] || {}), ...from[k] };
}
