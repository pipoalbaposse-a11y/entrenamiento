const CACHE = 'entreno-v9';
const SHELL = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png',
  './bjj/', './bjj/index.html', './bjj/manifest.json', './bjj/icon-192.png', './bjj/icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // Pages: network first, so updates arrive; offline, the cached copy of that same page.
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request).then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return res; })
      .catch(() => caches.match(e.request).then(hit => hit || caches.match(new URL(e.request.url).pathname.includes('/bjj') ? './bjj/index.html' : './index.html'))));
    return;
  }
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request)));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    const win = list[0]; return win ? win.focus() : self.clients.openWindow('./');
  }));
});
