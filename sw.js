/* Service worker Math Academy — Algèbre.
 * - Précharge la coquille de l'application et les ressources locales.
 * - Navigation : réseau d'abord, repli sur index.html en cas de coupure.
 * - Ressources locales : cache d'abord, puis mise à jour en arrière-plan.
 * - Ne touche JAMAIS aux requêtes vers d'autres origines (iframes CoopMaths / Numbas).
 */

const VERSION = 'v1.0.2';
const CACHE = `math-academy-${VERSION}`;

const PRECACHE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './favicon.ico',
  './assets/css/fonts.css?v=1.0.2',
  './assets/css/style.css?v=1.0.2',
  './assets/js/theme-init.js?v=1.0.2',
  './assets/js/app.js?v=1.0.2',
  './assets/js/render.js?v=1.0.2',
  './assets/js/fx.js?v=1.0.2',
  './assets/js/data.js?v=1.0.2',
  './assets/js/store.js?v=1.0.2',
  './assets/js/hash.js?v=1.0.2',
  './assets/fonts/fraunces-italic-500-latin.woff2',
  './assets/fonts/fraunces-italic-500-latin-ext.woff2',
  './assets/fonts/fraunces-normal-500-800-latin.woff2',
  './assets/fonts/fraunces-normal-500-800-latin-ext.woff2',
  './assets/fonts/manrope-normal-400-800-latin.woff2',
  './assets/fonts/manrope-normal-400-800-latin-ext.woff2',
  './assets/icons/favicon.svg',
  './assets/icons/apple-touch-icon.png',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/icon-maskable-512.png',
  './assets/badges/1badgebronze.webp',
  './assets/badges/2badgeargent.webp',
  './assets/badges/2badgeargentunlock.webp',
  './assets/badges/3badgeor.webp',
  './assets/badges/3badgeorunlock.webp',
  './assets/badges/4badgeplatine.webp',
  './assets/badges/4badgeplatineunlock.webp',
  './assets/badges/5badgediamant.webp',
  './assets/badges/5badgediamantunlock.webp',
  './assets/badges/6badgechampion.webp',
  './assets/badges/6badgechampionunlock.webp',
  './assets/badges/7badgegrandchampion.webp',
  './assets/badges/7badgegrandchampionunlock.webp',
  './assets/badges/8badgelegende.webp',
  './assets/badges/8badgelegendeunlock.webp'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((key) => key.startsWith('math-academy-') && key !== CACHE)
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }
  /* Les iframes CoopMaths, Numbas et tout autre domaine passent directement par le réseau. */
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      try {
        const response = await fetch(request);
        if (response && response.ok) {
          cache.put('./index.html', response.clone()).catch(() => {});
          return response;
        }
        /* Réponse 404/5xx (chemin inconnu) : on retombe sur la coquille de l'application. */
        const fallback = await cache.match('./index.html', { ignoreSearch: true });
        return fallback || response;
      } catch {
        return (await cache.match('./index.html', { ignoreSearch: true })) ||
          (await cache.match('./', { ignoreSearch: true })) ||
          Response.error();
      }
    })());
    return;
  }

  event.respondWith(
    caches.match(request, { ignoreSearch: true }).then((cached) => {
      const network = fetch(request)
        .then((response) => {
          if (response && response.ok && response.type === 'basic') {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(request, copy)).catch(() => {});
          }
          return response;
        })
        .catch(() => cached);
      return cached || network;
    })
  );
});
