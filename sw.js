// Réseau d'abord : chaque mise en ligne arrive tout de suite ; le cache ne sert que hors connexion
const CACHE = 'colette-v11';
const FILES = ['./', './index.html', './confidentialite.html', './gen.js?v=11', './manifest.webmanifest',
  './assets/metz/fond.webp',
  './assets/metz/tuiles.png',
  './assets/paris/fond.webp',
  './assets/paris/tuiles.png',
  './assets/verdun/fond.webp',
  './assets/verdun/tuiles.png',
  './assets/marseille/fond.webp',
  './assets/marseille/tuiles.png',
  './assets/bordeaux/fond.webp',
  './assets/bordeaux/tuiles.png',
  './assets/qr.png',
  './assets/colette/colette_bonus_01.png',
  './assets/colette/colette_course_01.png',
  './assets/colette/colette_course_02.png',
  './assets/colette/colette_course_03.png',
  './assets/colette/colette_course_04.png',
  './assets/colette/colette_course_05.png',
  './assets/colette/colette_face_01.png',
  './assets/colette/colette_idle_01.png',
  './assets/colette/colette_marche_01.png',
  './assets/colette/colette_marche_02.png',
  './assets/colette/colette_marche_03.png',
  './assets/colette/colette_marche_04.png',
  './assets/colette/colette_marche_05.png',
  './assets/colette/colette_marche_06.png',
  './assets/colette/colette_perte_01.png',
  './assets/colette/colette_profil_01.png',
  './assets/colette/colette_saut_01.png',
  './assets/colette/colette_saut_02.png',
  './assets/colette/colette_saut_03.png',
  './assets/colette/colette_saut_04.png',
  './assets/colette/colette_saut_05.png',
  './assets/colette/colette_victoire_01.png',
  './icons/apple-touch-icon.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    // les autres jeux de joaofmsilva1979.github.io partagent ce stockage : ne vider que les anciens caches de Colette
    .then(keys => Promise.all(keys.filter(k => k.startsWith('colette-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // le classement (autre domaine) passe toujours par le réseau, jamais par le cache
  if (new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(
    // no-cache : le navigateur revalide auprès du serveur, sinon il peut servir 10 min un ancien fichier
    // (nouvelle page + ancien atlas = caisses invisibles)
    fetch(e.request, { cache: 'no-cache' })
      .then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
