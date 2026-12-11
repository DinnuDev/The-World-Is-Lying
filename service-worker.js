// Service worker: versioned offline caching.
// - Core files (engine, UI, styles, Three.js) are precached on install.
// - Chapter data is cached the first time it is downloaded (or prefetched),
//   so the full campaign is never downloaded up front.
// - Old caches are removed on activate; the page is told an update is ready.
importScripts('./asset-manifest.js');
const { version, core, chapters } = self.TWIL_ASSETS;
const CORE = `twil-core-${version}`;
const CHAPTERS = `twil-chapters-${version}`;

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CORE).then((c) => c.addAll(core)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key.startsWith('twil-') && key !== CORE && key !== CHAPTERS) await caches.delete(key);
    await self.clients.claim();
  })());
});

const chapterFiles = new Set(Object.values(chapters).flat().map((p) => new URL(p, self.registration.scope).href));

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith((async () => {
    const hit = await caches.match(req, { ignoreSearch: true });
    if (hit) return hit;
    try {
      const res = await fetch(req);
      if (res.ok && chapterFiles.has(new URL(req.url).href)) (await caches.open(CHAPTERS)).put(req, res.clone());
      return res;
    } catch (err) {
      if (req.mode === 'navigate') { const shell = await caches.match('./index.html'); if (shell) return shell; }
      throw err;
    }
  })());
});

// Asset availability: the page can ask which chapters are fully cached and
// request a chapter to be downloaded for offline play.
self.addEventListener('message', (event) => {
  const { type, id } = event.data || {};
  const reply = (msg) => event.ports[0]?.postMessage(msg);
  if (type === 'status') {
    (async () => {
      const out = {};
      for (const [ch, files] of Object.entries(chapters)) {
        let n = 0; for (const f of files) if (await caches.match(new URL(f, self.registration.scope).href)) n++;
        out[ch] = { cached: n, total: files.length };
      }
      reply({ version, chapters: out });
    })();
  }
  if (type === 'prefetch' && chapters[id]) {
    caches.open(CHAPTERS).then((c) => c.addAll(chapters[id])).then(() => reply({ ok: true }), (e) => reply({ ok: false, error: String(e) }));
  }
});
