/* Réseau d'abord, copie locale en secours : une mise à jour publiée est visible dès le rechargement. */
const C = 'lfslf-app-1';
const FILES = ['./', 'app.css', 'menu.js', 'contenu.js', 'app.js', 'manifest.json', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => {
    if (r.ok) { const k = r.clone(); e.waitUntil(caches.open(C).then(c => c.put(e.request, k))); }
    return r;
  }).catch(async err => (await caches.match(e.request, { ignoreSearch: true })) || Promise.reject(err)));
});
