// ─── Arcali ATS · Service Worker ────────────────────────────────────────────
// Stratégie : Cache-First pour l'app shell + CDN
// Les données sont dans localStorage/IndexedDB → pas de cache réseau pour elles
// ─────────────────────────────────────────────────────────────────────────────

const VERSION    = 'arcali-v1';
const CACHE_NAME = `arcali-cache-${VERSION}`;

// Ressources à précacher lors de l'installation
const PRECACHE = [
  './index.html',
  './manifest.json',
  // Leaflet
  'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css',
  'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/leaflet.markercluster/1.5.3/MarkerCluster.css',
  'https://cdnjs.cloudflare.com/ajax/libs/leaflet.markercluster/1.5.3/MarkerCluster.Default.css',
  'https://cdnjs.cloudflare.com/ajax/libs/leaflet.markercluster/1.5.3/leaflet.markercluster.min.js',
  // Google Fonts (en ligne seulement — ne casse pas en offline si absent)
];

// ── Install : précache de l'app shell ────────────────────────────────────────
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      // On tente le précache ; les échecs CDN n'empêchent pas l'installation
      return Promise.allSettled(
        PRECACHE.map(url =>
          cache.add(url).catch(err =>
            console.warn(`[SW] précache ignoré : ${url}`, err)
          )
        )
      );
    }).then(() => self.skipWaiting())
  );
});

// ── Activate : nettoyage des anciens caches ───────────────────────────────────
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(k => k !== CACHE_NAME)
          .map(k => {
            console.log(`[SW] suppression ancien cache : ${k}`);
            return caches.delete(k);
          })
      )
    ).then(() => self.clients.claim())
  );
});

// ── Fetch : Cache-First avec fallback réseau ──────────────────────────────────
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);

  // Ne pas intercepter : API géo publique (nécessite internet), opaque requests
  if (
    url.hostname === 'geo.api.gouv.fr'      ||
    url.hostname === 'nominatim.openstreetmap.org' ||
    url.hostname.includes('tile.openstreetmap')    ||
    url.hostname.includes('tiles.stadiamaps')      ||
    event.request.method !== 'GET'
  ) {
    return; // laisser passer tel quel
  }

  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) return cached;

      // Pas en cache → réseau puis mise en cache
      return fetch(event.request)
        .then(response => {
          // Ne mettre en cache que les réponses valides
          if (
            !response ||
            response.status !== 200 ||
            response.type === 'opaque'
          ) {
            return response;
          }
          const clone = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
          return response;
        })
        .catch(() => {
          // Hors ligne et pas en cache → retourner index.html (SPA fallback)
          if (event.request.destination === 'document') {
            return caches.match('./index.html');
          }
        });
    })
  );
});
