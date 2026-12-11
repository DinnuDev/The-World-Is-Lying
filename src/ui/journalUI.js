// Investigation journal UI: evidence, people, places, memories, open
// questions and Tilly's rules. Records what was found; draws no conclusions.
import { h, clear } from '../utils/dom.js';
import { renderDocument } from './documentUI.js';
import { check } from '../narrative/flags.js';

const TABS = [
  ['evidence', 'Evidence'], ['people', 'People'], ['places', 'Places'], ['memories', 'Memories'], ['questions', 'Questions'], ['rules', 'Rules'],
];

export function openJournal(game, startTab = 'evidence') {
  const ui = game.ui, s = game.state, c = game.content, j = s.journal;
  const ctx = { state: s, reality: game.reality };
  let tab = startTab, sel = null;
  const nav = h('nav', h('h2', 'Journal'));
  const list = h('div.list', { role: 'listbox' });
  const detail = h('div.detail');
  const ids = () => tab === 'questions' ? Object.keys(j.questions) : tab === 'rules' ? j.rules.map(String) : j[tab];
  const title = (id) => {
    if (tab === 'evidence') return (c.evidence[id] || c.documents[id])?.title || id;
    if (tab === 'questions') return c.questions[id]?.text || id;
    if (tab === 'rules') return `Rule ${id}`;
    return c[tab][id]?.name || c[tab][id]?.title || id;
  };
  const showDetail = (id) => {
    clear(detail);
    if (id == null) { detail.append(h('div.empty', emptyText())); return; }
    game.journal.markRead(`${tab}:${id}`);
    if (tab === 'evidence') {
      const d = c.evidence[id] || c.documents[id];
      detail.append(h('h3', d.title), h('div.src', d.where || ''));
      if (d.type) detail.append(renderDocument(d, game));
      else for (const p of d.body || [d.text]) detail.append(h('p', { html: typeof p === 'function' ? p(game.state) : p }));
      if (d.note) detail.append(h('p.note', { html: d.note }));
    } else if (tab === 'people') {
      const p = c.people[id];
      detail.append(h('h3', p.name), h('div.src', p.role || ''));
      for (const e of p.entries) if (!e.if || check(e.if, ctx)) detail.append(h('p', { html: e.text }));
    } else if (tab === 'places') {
      const p = c.places[id];
      detail.append(h('h3', p.name), h('div.src', p.where || ''));
      for (const e of p.entries) if (!e.if || check(e.if, ctx)) detail.append(h('p', { html: e.text }));
    } else if (tab === 'memories') {
      const m = c.memories[id];
      detail.append(h('h3', m.title), h('div.src', m.when || 'Recovered memory'));
      for (const line of m.scene) detail.append(h('p', line));
    } else if (tab === 'questions') {
      const q = c.questions[id];
      detail.append(h('div', { class: j.questions[id] === 'resolved' ? 'q-done' : 'q-open' }, j.questions[id] === 'resolved' ? 'Followed up' : 'Open'), h('h3', q.text));
      for (const e of q.notes || []) if (!e.if || check(e.if, ctx)) detail.append(h('p.note', { html: e.text }));
    } else if (tab === 'rules') {
      const r = c.rules[id];
      detail.append(h('div.rule-num', `Rule ${id}`), h('p.child-hand', r.text), r.note ? h('p.note', { html: r.note }) : null);
    }
  };
  const emptyText = () => ({
    evidence: 'Nothing written down yet. Read what you find.',
    people: 'You haven\'t met anyone. Or you don\'t remember meeting them.',
    places: 'No places recorded.',
    memories: 'No memories recovered.',
    questions: 'No questions yet. That will change.',
    rules: 'Someone has been keeping rules. You don\'t have them.',
  }[tab]);
  const render = () => {
    clear(nav).append(h('h2', 'Journal'));
    for (const [k, label] of TABS) {
      const count = k === 'questions' ? Object.keys(j.questions).length : j[k].length;
      nav.append(h('button', { role: 'tab', 'aria-selected': String(k === tab), onclick: () => { tab = k; sel = null; render(); } }, label, h('span.count', String(count))));
    }
    nav.append(h('button.close', { onclick: () => ui.pop(layer) }, 'Close'));
    clear(list);
    const all = ids();
    if (!all.length) { list.append(h('div.empty', '—')); showDetail(null); return; }
    if (sel == null || !all.includes(sel)) sel = all[all.length - 1];
    for (const id of [...all].reverse()) {
      const unread = j.unread[`${tab}:${id}`];
      list.append(h(`button${unread ? '.new' : ''}`, { role: 'option', 'aria-selected': String(id === sel), onclick: () => { sel = id; render(); } }, title(id)));
    }
    showDetail(sel);
  };
  const el = h('div.overlay', h('div.journal', { role: 'dialog', 'aria-label': 'Journal' }, nav, h('main', list, detail)));
  const layer = ui.push(el);
  render();
  return layer;
}

export function openInventory(game) {
  const ui = game.ui;
  const items = game.state.inventory.map((id) => ({ id, ...game.content.items[id] }));
  const grid = h('div.inv-grid', items.length ? items.map((it) => h('div.inv-item', h('div.i-name', it.name), h('div.i-desc', it.desc || ''))) : h('div.s-desc', 'Your pockets are empty. Keys, a receipt for something you don\'t remember buying. Nothing useful.'));
  const el = h('div.overlay', h('div.panel.sheet.inventory', { role: 'dialog', 'aria-label': 'Inventory' },
    h('div.sheet-head', h('h2', 'Carrying')), h('div.sheet-body', grid), h('div.sheet-foot', h('button.btn.primary', { onclick: () => ui.pop(layer) }, 'Close'))));
  const layer = ui.push(el);
  return layer;
}
