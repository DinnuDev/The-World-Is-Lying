// IndexedDB key-value wrapper with a localStorage fallback and an in-memory
// last resort (private browsing modes can deny both).
const DB_NAME = 'the-world-is-lying';
const DB_VERSION = 1;
const STORES = ['saves', 'meta'];

let dbPromise = null;
let mode = 'idb';
const memory = new Map();

function openDB() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (!('indexedDB' in self)) { reject(new Error('IndexedDB unavailable')); return; }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      for (const s of STORES) if (!db.objectStoreNames.contains(s)) db.createObjectStore(s);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
    req.onblocked = () => reject(new Error('IndexedDB blocked'));
    setTimeout(() => reject(new Error('IndexedDB open timeout')), 4000);
  }).catch((err) => {
    console.warn('[db] falling back from IndexedDB:', err.message);
    mode = lsAvailable() ? 'ls' : 'memory';
    return null;
  });
  return dbPromise;
}

function lsAvailable() {
  try { localStorage.setItem('__twil', '1'); localStorage.removeItem('__twil'); return true; } catch { return false; }
}

function tx(db, store, type, fn) {
  return new Promise((resolve, reject) => {
    const t = db.transaction(store, type);
    const st = t.objectStore(store);
    const r = fn(st);
    t.oncomplete = () => resolve(r?.result);
    t.onerror = () => reject(t.error);
    t.onabort = () => reject(t.error || new Error('aborted'));
  });
}

export const db = {
  get mode() { return mode; },
  async get(store, key) {
    const d = await openDB();
    if (d) return tx(d, store, 'readonly', (s) => s.get(key));
    if (mode === 'ls') { const v = localStorage.getItem(`twil:${store}:${key}`); return v ? JSON.parse(v) : undefined; }
    return memory.get(`${store}:${key}`);
  },
  async set(store, key, value) {
    const d = await openDB();
    if (d) return tx(d, store, 'readwrite', (s) => s.put(value, key));
    if (mode === 'ls') { localStorage.setItem(`twil:${store}:${key}`, JSON.stringify(value)); return; }
    memory.set(`${store}:${key}`, structuredClone(value));
  },
  async del(store, key) {
    const d = await openDB();
    if (d) return tx(d, store, 'readwrite', (s) => s.delete(key));
    if (mode === 'ls') { localStorage.removeItem(`twil:${store}:${key}`); return; }
    memory.delete(`${store}:${key}`);
  },
  async init() {
    await openDB();
    // Ask the browser not to evict saves under storage pressure (best effort).
    try { if (navigator.storage?.persist) await navigator.storage.persist(); } catch { /* ignore */ }
    return mode;
  },
};
