// Title screen and its sub-screens: slots, chapter select, investigation
// archive, credits, install prompt.
import { h, clear } from '../utils/dom.js';
import { audio } from '../audio/audio.js';
import { listSlots, deleteSlot, SLOT_COUNT } from '../save/save.js';
import { openSettings } from './settingsUI.js';
import { settings } from '../settings/settings.js';
import { openGuide, openHint } from './helpUI.js';
import { CHAPTERS } from '../../data/chapters/index.js';

function fmtTime(sec) { const m = Math.floor(sec / 60); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`; }
function chapterName(id) { const c = CHAPTERS.find((x) => x.id === id); return c ? `Chapter ${c.number}: ${c.title}` : id; }

export class Menu {
  constructor(game) { this.game = game; this.ui = game.ui; this.installEvt = null;
    addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); this.installEvt = e; if (this.el) this.render(); });
  }

  async show() {
    const ui = this.ui;
    this.slots = await listSlots();
    this.el?.remove();
    this.el = h('div.screen.title');
    ui.menuEl = this.el;
    ui.root.prepend(this.el);
    this.render();
  }
  hide() { this.el?.remove(); this.el = null; this.ui.menuEl = null; }

  render() {
    const g = this.game;
    const hasSave = this.slots.some((s) => s && !s.corrupted);
    const latest = this.slots.filter((s) => s && !s.corrupted).sort((a, b) => b.updatedAt - a.updatedAt)[0];
    const anyChapter = Object.keys(g.achievements.archive.chapters).length > 0;
    const btn = (label, sub, fn, disabled = false) => h('button', { onclick: () => { audio.unlock(); audio.sfx('ui'); fn(); }, disabled }, label, sub ? h('span.sub', sub) : null);
    const logo = h('h1.logo', h('span.l1', 'THE WORLD'), h('span.l2', 'IS ', this.rev = h('span.rev', 'LYING')), h('span.tag', 'A mystery in twelve chapters'));
    const menu = h('nav.menu', { 'aria-label': 'Main menu' },
      latest ? btn('Continue', `${chapterName(latest.chapter)} · ${fmtTime(latest.playtime)}`, () => g.loadState(latest)) : null,
      btn('New Game', null, () => this.slotScreen('new')),
      hasSave ? btn('Load Game', null, () => this.slotScreen('load')) : null,
      btn('Chapter Select', anyChapter ? null : 'Complete a chapter to unlock', () => this.chapterSelect(), !anyChapter),
      btn('Investigation Archive', null, () => this.archive()),
      btn('Settings', null, () => openSettings(this.ui)),
      musicToggle(),
      btn('Credits', null, () => this.credits()),
      this.installEvt ? btn('Install App', 'Play offline, full screen', async () => { this.installEvt.prompt(); await this.installEvt.userChoice; this.installEvt = null; this.render(); }) : null,
    );
    clear(this.el).append(h('div', logo, menu), h('div'), h('div.title-foot', 'v0.5 · Chapters 1–3 playable · Original work'));
    // The logo revises itself while you aren't looking at it.
    clearInterval(this.revTimer);
    this.revTimer = setInterval(() => { if (!this.el) return clearInterval(this.revTimer); if (!this.el.matches(':hover')) this.rev.classList.toggle('shifted'); }, 4200);
    requestAnimationFrame(() => menu.querySelector('button:not([disabled])')?.focus({ preventScroll: true }));
  }

  slotScreen(mode) {
    const ui = this.ui;
    const grid = h('div.slots');
    const render = async () => {
      this.slots = await listSlots();
      clear(grid);
      for (let i = 0; i < SLOT_COUNT; i++) {
        const s = this.slots[i];
        const empty = !s;
        const corrupt = s?.corrupted;
        const card = h(`div.slot${empty ? '.empty' : ''}`,
          h('div.label', `Slot ${i + 1}`),
          h('div.s-title', empty ? 'Empty' : corrupt ? 'Damaged save' : chapterName(s.chapter)),
          !empty && !corrupt ? h('div.s-meta', `${fmtTime(s.playtime)} · ${new Date(s.updatedAt).toLocaleString()}`) : null,
          !empty && !corrupt ? h('div.s-meta', `${s.journal.memories.length} memories · ${s.journal.evidence.length} evidence${s.ngPlus ? ' · New Game+' : ''}`) : null,
          h('div.slot-actions',
            mode === 'new' ? h('button.btn.primary', { onclick: () => { if (!empty && !confirmInline(card, 'Overwrite this slot?', () => { ui.pop(layer); this.game.newGame(i); }, render)) return; if (empty) { ui.pop(layer); this.game.newGame(i); } } }, empty ? 'Start here' : 'Overwrite') : null,
            mode === 'load' && !empty && !corrupt ? h('button.btn.primary', { onclick: () => { ui.pop(layer); this.game.loadState(s); } }, 'Load') : null,
            !empty ? h('button.btn', { onclick: () => confirmInline(card, 'Delete this save?', async () => { await deleteSlot(i); render(); this.show(); }, render) }, 'Delete') : null,
          ));
        grid.append(card);
      }
    };
    render();
    const el = h('div.overlay', h('div.panel.sheet', { role: 'dialog', 'aria-label': 'Save slots' },
      h('div.sheet-head', h('h2', mode === 'new' ? 'New Game' : 'Load Game'), h('span.label', 'Progress saves automatically at checkpoints')),
      h('div.sheet-body', grid), h('div.sheet-foot', h('button.btn', { onclick: () => ui.pop(layer) }, 'Back'))));
    const layer = ui.push(el);
  }

  chapterSelect() {
    const ui = this.ui, arch = this.game.achievements.archive.chapters;
    const grid = h('div.grid-cards');
    for (const c of CHAPTERS) {
      const unlocked = c.available && (c.number === 1 || arch[c.id] || arch[CHAPTERS[c.number - 2]?.id]);
      const card = h(`button.card${unlocked ? '' : '.locked'}`, { disabled: !unlocked, onclick: () => { ui.pop(layer); this.pickSlotThen((slot) => this.game.newGame(slot, { chapter: c.id })); } },
        h('span.c-num', `Chapter ${c.number}`), h('span.c-title', c.title), h('span.c-desc', !c.available ? 'Not yet built in this version.' : unlocked ? c.subtitle : 'Locked'));
      grid.append(card);
    }
    const el = h('div.overlay', h('div.panel.sheet', { role: 'dialog', 'aria-label': 'Chapter select' },
      h('div.sheet-head', h('h2', 'Chapter Select'), h('span.label', 'Replaying starts a fresh run in a slot you choose')),
      h('div.sheet-body', grid), h('div.sheet-foot', h('button.btn', { onclick: () => ui.pop(layer) }, 'Back'))));
    const layer = ui.push(el);
  }

  pickSlotThen(fn) {
    const ui = this.ui;
    const grid = h('div.slots');
    for (let i = 0; i < SLOT_COUNT; i++) {
      const s = this.slots[i];
      grid.append(h('button.slot', { onclick: () => { ui.pop(layer); fn(i); } }, h('div.label', `Slot ${i + 1}`), h('div.s-title', s && !s.corrupted ? chapterName(s.chapter) : 'Empty'), s ? h('div.s-meta', 'Will be overwritten') : null));
    }
    const el = h('div.overlay', h('div.panel.sheet', h('div.sheet-head', h('h2', 'Choose a slot')), h('div.sheet-body', grid), h('div.sheet-foot', h('button.btn', { onclick: () => ui.pop(layer) }, 'Cancel'))));
    const layer = ui.push(el);
  }

  archive() {
    const ui = this.ui, g = this.game;
    const body = h('div.sheet-body');
    let tab = 'Achievements';
    const tabs = h('div.tabs');
    const render = () => {
      clear(tabs);
      for (const t of ['Achievements', 'Endings', 'Chapters']) tabs.append(h('button', { 'aria-selected': String(t === tab), onclick: () => { tab = t; render(); } }, t));
      clear(body);
      const grid = h('div.grid-cards');
      if (tab === 'Achievements') for (const a of g.achievements.list()) grid.append(h(`div.card${a.unlocked ? '' : '.locked'}`, h('span.c-title', a.unlocked ? a.title : '— — —'), h('span.c-desc', a.desc)));
      if (tab === 'Endings') {
        const endings = [['restored', 'The Restored World'], ['false_exit', 'The False Exit'], ['observer', 'The Observer\'s Choice'], ['forgotten', 'The Forgotten World'], ['unwritten', 'The Unwritten Ending']];
        for (const [id, t] of endings) { const got = g.achievements.archive.endings[id]; grid.append(h(`div.card${got ? '' : '.locked'}`, h('span.c-title', got ? t : 'Unknown ending'), h('span.c-desc', got ? `Reached ${new Date(got).toLocaleDateString()}` : 'Not yet reached'))); }
      }
      if (tab === 'Chapters') for (const c of CHAPTERS) { const got = g.achievements.archive.chapters[c.id]; grid.append(h(`div.card${got ? '' : '.locked'}`, h('span.c-num', `Chapter ${c.number}`), h('span.c-title', got ? c.title : '???'), h('span.c-desc', got ? 'Completed' : c.available ? 'Not completed' : 'Not yet built in this version'))); }
      body.append(grid);
    };
    render();
    const el = h('div.overlay', h('div.panel.sheet', { role: 'dialog', 'aria-label': 'Investigation archive' },
      h('div.sheet-head', h('h2', 'Investigation Archive'), tabs), body, h('div.sheet-foot', h('button.btn', { onclick: () => ui.pop(layer) }, 'Back'))));
    const layer = ui.push(el);
  }

  credits() {
    const ui = this.ui;
    const el = h('div.overlay', h('div.panel.sheet', { role: 'dialog', 'aria-label': 'Credits' },
      h('div.sheet-head', h('h2', 'Credits')),
      h('div.sheet-body', h('div.credits',
        h('p', 'THE WORLD IS LYING is an original work. Story, characters, places, puzzles, code, procedural art and synthesised audio were made for this game.'),
        h('h3', 'Design, writing, code'), h('p', 'Made with Claude (Anthropic) for DineshRoy.'),
        h('h3', 'Technology'), h('p', 'Three.js (MIT licence) · Web Audio API · IndexedDB · Service Workers'),
        h('h3', 'Fonts'), h('p', 'Your system\'s own serif and sans-serif faces. Nothing to download.'),
        h('h3', 'Thanks'), h('p', 'To everyone who has ever been sure a room was different yesterday.'))),
      h('div.sheet-foot', h('button.btn.primary', { onclick: () => ui.pop(layer) }, 'Back'))));
    const layer = ui.push(el);
  }
}

function confirmInline(card, question, onYes, onNo) {
  const acts = card.querySelector('.slot-actions');
  clear(acts).append(h('span.s-meta', question), h('button.btn.primary', { onclick: onYes }, 'Yes'), h('button.btn', { onclick: onNo }, 'No'));
  acts.querySelector('.btn.primary').focus();
  return false;
}

// One-tap music switch, shared by the title menu and the pause menu.
export function musicToggle() {
  const label = () => `Music: ${settings.get('musicOn') === false ? 'Off' : 'On'}`;
  const btn = h('button', { 'aria-pressed': String(settings.get('musicOn') !== false) }, label());
  btn.onclick = () => { settings.set('musicOn', settings.get('musicOn') === false); btn.textContent = label(); btn.setAttribute('aria-pressed', String(settings.get('musicOn') !== false)); audio.sfx('ui'); };
  return btn;
}

export function openPause(game) {
  const ui = game.ui;
  const s = game.state;
  const status = h('div.p-status', `${chapterName(s.chapter)}`, h('br'), `Played ${fmtTime(s.playtime)}`, h('br'), game.lastSave ? `Last saved ${new Date(game.lastSave).toLocaleTimeString()}` : 'Not saved yet', h('br'), `Storage: ${game.storageMode === 'idb' ? 'IndexedDB' : game.storageMode === 'ls' ? 'local storage (fallback)' : 'memory only, progress will not survive closing the tab'}`);
  const b = (label, fn) => h('button', { onclick: () => { audio.sfx('ui'); fn(); } }, label);
  const menu = h('nav.menu',
    b('Resume', () => ui.pop(layer)),
    b('Journal', () => game.openJournal()),
    b('Save now', async () => { await game.save('manual'); ui.toast({ kind: 'info', title: 'Saved', text: `Slot ${s.slot + 1}` }); ui.pop(layer); }),
    b('Restart from checkpoint', () => { ui.pop(layer); game.restartCheckpoint(); }),
    b('What now? (hint)', () => { ui.pop(layer); openHint(game); }),
    b('How to play', () => { ui.pop(layer); openGuide(ui); }),
    musicToggle(),
    b('Settings', () => openSettings(ui)),
    b('Quit to title', async () => { ui.pop(layer); await game.save('auto'); game.toTitle(); }),
  );
  const el = h('div.overlay', h('div.pause', h('div', h('div.p-title', 'Paused'), status), menu));
  const layer = ui.push(el);
  return layer;
}
