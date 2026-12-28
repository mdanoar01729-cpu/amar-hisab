const CACHE = 'daily-life-v1';
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', 'manifest.json', 'icon.svg'])));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  const firebase = u.hostname === 'www.gstatic.com' && u.pathname.startsWith('/firebasejs/');
  if (e.request.method !== 'GET' || (u.origin !== location.origin && !firebase)) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    try {
      const r = await fetch(e.request);
      if (r.ok) e.waitUntil(c.put(e.request, r.clone()));
      return r;
    } catch {
      return (await c.match(e.request)) || Response.error();
    }
  })());
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const d = e.notification.data || {};
  e.waitUntil((async () => {
    const [app] = await clients.matchAll({ type: 'window', includeUncontrolled: true });
    if (app) {
      app.postMessage({ action: e.action, hash: d.hash, call: d.call });
      if (e.action !== 'decline') await app.focus();
    } else if (e.action !== 'decline') await clients.openWindow('./#' + (d.hash || 'message'));
  })());
});
