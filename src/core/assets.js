// Asset availability manager: asks the service worker which chapters are
// cached for offline play, and downloads a chapter on request.
function ask(msg) {
  return new Promise((resolve) => {
    const ctl = navigator.serviceWorker?.controller;
    if (!ctl) { resolve(null); return; }
    const ch = new MessageChannel();
    const t = setTimeout(() => resolve(null), 8000);
    ch.port1.onmessage = (e) => { clearTimeout(t); resolve(e.data); };
    ctl.postMessage(msg, [ch.port2]);
  });
}
export const assets = {
  status: () => ask({ type: 'status' }),
  prefetch: (id) => ask({ type: 'prefetch', id }),
  get online() { return navigator.onLine; },
};
