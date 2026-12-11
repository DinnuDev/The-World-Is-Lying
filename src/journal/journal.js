// Investigation journal data. The journal records; it never concludes.
import { bus } from '../core/events.js';
import { audio } from '../audio/audio.js';

const KIND_LABEL = { evidence: 'Evidence', people: 'Person', places: 'Place', memories: 'Memory' };

export class Journal {
  constructor(game) { this.game = game; }
  get j() { return this.game.state.journal; }
  lookup(kind, id) {
    const c = this.game.content;
    if (kind === 'evidence') return c.evidence[id] || c.documents[id];
    return c[kind]?.[id];
  }
  add(kind, id) {
    if (this.j[kind].includes(id)) return false;
    const entry = this.lookup(kind, id);
    if (!entry) { console.warn('[journal] unknown', kind, id); return false; }
    this.j[kind].push(id);
    this.j.unread[`${kind}:${id}`] = true;
    if (kind !== 'memories') {
      bus.emit('toast', { kind: 'journal', title: `${KIND_LABEL[kind]} noted`, text: entry.title || entry.name });
      audio.sfx('paper');
    }
    bus.emit('journal:changed');
    return true;
  }
  ask(qid) {
    if (this.j.questions[qid]) return;
    const q = this.game.content.questions[qid];
    if (!q) { console.warn('[journal] unknown question', qid); return; }
    this.j.questions[qid] = 'open';
    this.j.unread[`questions:${qid}`] = true;
    bus.emit('toast', { kind: 'journal', title: 'New question', text: q.text });
    bus.emit('journal:changed');
  }
  resolve(qid) {
    if (this.j.questions[qid] === 'resolved') return;
    this.j.questions[qid] = 'resolved';
    bus.emit('journal:changed');
  }
  addRule(n) {
    if (this.j.rules.includes(n)) return;
    this.j.rules.push(n); this.j.rules.sort((a, b) => a - b);
    this.game.state.flags[`rules.${n}`] = true;
    this.j.unread[`rules:${n}`] = true;
    const r = this.game.content.rules[n];
    bus.emit('toast', { kind: 'journal', title: `Tilly's Rule ${n}`, text: r?.text || '' });
    audio.sfx('paper');
    bus.emit('journal:changed');
  }
  unreadCount() { return Object.keys(this.j.unread).length; }
  markRead(key) { delete this.j.unread[key]; bus.emit('journal:changed'); }
}
