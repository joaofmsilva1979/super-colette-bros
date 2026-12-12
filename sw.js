// Réseau d'abord : chaque mise en ligne arrive tout de suite ; le cache ne sert que hors connexion
const CACHE = 'colette-v3';
const FILES = ['./', './index.html', './gen.js', './manifest.webmanifest',
  './assets/metz/fond.webp',
  './assets/metz/tuiles.png',
  './assets/colette_px/colette_bonus_01.png',
  './assets/colette_px/colette_course_01.png',
  './assets/colette_px/colette_course_02.png',
  './assets/colette_px/colette_course_03.png',
  './assets/colette_px/colette_course_04.png',
  './assets/colette_px/colette_course_05.png',
  './assets/colette_px/colette_face_01.png',
  './assets/colette_px/colette_idle_01.png',
  './assets/colette_px/colette_marche_01.png',
  './assets/colette_px/colette_marche_02.png',
  './assets/colette_px/colette_marche_03.png',
  './assets/colette_px/colette_marche_04.png',
  './assets/colette_px/colette_marche_05.png',
  './assets/colette_px/colette_marche_06.png',
  './assets/colette_px/colette_perte_01.png',
  './assets/colette_px/colette_profil_01.png',
  './assets/colette_px/colette_saut_01.png',
  './assets/colette_px/colette_saut_02.png',
  './assets/colette_px/colette_saut_03.png',
  './assets/colette_px/colette_saut_04.png',
  './assets/colette_px/colette_saut_05.png',
  './assets/colette_px/colette_victoire_01.png',
  './icons/apple-touch-icon.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
