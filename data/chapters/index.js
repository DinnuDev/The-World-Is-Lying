// Chapter registry. Chapter data modules are loaded lazily (and cached by the
// service worker on first load) so the campaign is never downloaded up front.
export const CHAPTERS = [
  { id: 'ch01', number: 1, title: 'The Ordinary Day', subtitle: 'Thursday, 14 March. The paper says Friday.', available: true },
  { id: 'ch02', number: 2, title: 'The Street That Moves', subtitle: 'Linden Street has three ways of being. It never picks at random.', available: true },
  { id: 'ch03', number: 3, title: 'The House With No Owner', subtitle: 'Seventeen Alder Row. Sold, sheeted, and kept exactly as it was.', available: true },
  { id: 'ch04', number: 4, title: 'The Wrong Version', subtitle: '', available: false },
  { id: 'ch05', number: 5, title: 'The People Who Remember', subtitle: '', available: false },
  { id: 'ch06', number: 6, title: 'The City Below', subtitle: '', available: false },
  { id: 'ch07', number: 7, title: 'The Memory Archive', subtitle: '', available: false },
  { id: 'ch08', number: 8, title: 'The Unwritten Floor', subtitle: '', available: false },
  { id: 'ch09', number: 9, title: 'The Observer', subtitle: '', available: false },
  { id: 'ch10', number: 10, title: 'The First World', subtitle: '', available: false },
  { id: 'ch11', number: 11, title: 'The Truth Between Worlds', subtitle: '', available: false },
  { id: 'ch12', number: 12, title: 'The World Is Lying', subtitle: '', available: false },
];

const loaders = {
  ch01: () => import('./ch01/index.js'),
  ch02: () => import('./ch02/index.js'),
  ch03: () => import('./ch03/index.js'),
};
const cache = new Map();

export async function loadChapter(id, onProgress) {
  if (cache.has(id)) return cache.get(id);
  const load = loaders[id];
  if (!load) throw new Error(`Chapter ${id} is not available in this build`);
  onProgress?.({ id, state: 'loading' });
  try {
    const mod = (await load()).default;
    cache.set(id, mod);
    onProgress?.({ id, state: 'ready' });
    return mod;
  } catch (err) {
    onProgress?.({ id, state: 'error' });
    throw new Error(`Chapter ${id} could not be downloaded. Check your connection; once loaded it stays available offline.`);
  }
}
