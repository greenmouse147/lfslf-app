/* L'appli était à la racine, elle est maintenant dans app/. Ce fichier retire l'ancienne copie
   hors connexion des téléphones qui l'avaient ouverte. À supprimer dans quelques mois. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(
  Promise.all(['lfslf-1', 'lfslf-demo'].map(c => caches.delete(c))).then(() => self.registration.unregister())));
