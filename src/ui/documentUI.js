// Renders in-world documents: newspapers, letters, notes, a child's notebook,
// terminal printouts, photographs and calendars. Content is authored data.
import { h } from '../utils/dom.js';

export function renderDocument(doc, game) {
  const body = (arr) => (arr || []).map((p) => h('p', { html: typeof p === 'function' ? p(game.state) : p }));
  switch (doc.type) {
    case 'newspaper':
      return h('article.paper.newspaper',
        h('div.mast', h('div.name', doc.masthead || 'The Merrow Courier'), h('div.meta', h('span', doc.edition || 'Est. 1888'), h('span.date', doc.date), h('span', doc.price || '90p'))),
        h('h1.head', doc.headline),
        h('div.cols', body(doc.body)),
        ...(doc.briefs || []).map((b) => h('div.brief', h('b', b.title), h('p', { html: b.text }))));
    case 'letter':
    case 'note':
    case 'child':
      return h(`article.paper.${doc.type}`, doc.heading ? h('h2', { class: doc.type === 'child' ? 'ttl' : '' }, doc.heading) : null, body(doc.body), doc.sig ? h('div.sig', { html: doc.sig }) : null);
    case 'terminal':
      return h('article.paper.terminal', ...(doc.body || []).map((l) => h('div', { html: l || '&nbsp;' })));
    case 'photo': {
      const c = document.createElement('canvas'); c.width = 640; c.height = 480;
      doc.paint?.(c.getContext('2d'), 640, 480, game.state);
      return h('article.paper.photo', h('div.img', c), h('div.cap', { html: doc.caption || '' }), doc.back ? h('p', { style: { fontSize: '0.85em', marginTop: '0.8rem' }, html: doc.back }) : null);
    }
    case 'calendar': {
      const grid = h('div.cal');
      for (const d of ['M', 'T', 'W', 'T', 'F', 'S', 'S']) grid.append(h('div.cal-h', d));
      for (let i = 0; i < (doc.offset || 0); i++) grid.append(h('div.cal-d.empty'));
      for (let d = 1; d <= (doc.days || 31); d++) {
        const mark = doc.marks?.[d];
        grid.append(h(`div.cal-d${mark ? '.marked' : ''}`, h('span.n', String(d)), mark ? h('span.m', { html: mark }) : null));
      }
      return h('article.paper.letter', h('h2', doc.heading), grid, doc.footer ? h('p', { html: doc.footer, style: { marginTop: '1rem' } }) : null);
    }
    default:
      return h('article.paper', h('h2', doc.title || ''), body(doc.body));
  }
}
