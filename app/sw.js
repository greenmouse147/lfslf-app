/* Réseau d'abord, copie locale en secours : une mise à jour publiée est visible dès le rechargement. */
const C = 'lfslf-app-2';
const FILES = ['./', 'app.css', 'app.js', 'manifest.json', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png',
  '../cahier.css', '../polices/atkinson.woff2', '../polices/playwrite.woff2', '../commun.js', '../lecons.json', '../glossaire.json']
  .map(f => new URL(f, self.registration.scope).href);
self.addEventListener('install', e => e.waitUntil(
  caches.open(C).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
/* Le stockage est commun à tout le domaine : on n'efface que les anciennes versions de l'appli. */
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('lfslf-app-') && k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = e.request.url.split(/[?#]/)[0];
  if (e.request.method !== 'GET' || !(u.startsWith(self.registration.scope) || FILES.includes(u))) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => {
    if (r.ok) { const k = r.clone(); e.waitUntil(caches.open(C).then(c => c.put(e.request, k))); }
    return r;
  }).catch(async err => (await (await caches.open(C)).match(e.request, { ignoreSearch: true })) || Promise.reject(err)));
});
