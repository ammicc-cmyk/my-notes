// App-shell cache so the PWA is installable. Only local, static assets are
// cached — weather/astro API calls always go to the network since they're
// time-sensitive.
'use strict';

const CACHE_NAME = 'astro-planner-shell-v2';
const SHELL_ASSETS = [
  './',
  './index.html',
  './css/style.css',
  './js/storage.js',
  './js/astro.js',
  './js/weather.js',
  './js/map.js',
  './js/compass.js',
  './js/app.js',
  './vendor/leaflet/leaflet.js',
  './vendor/leaflet/leaflet.css',
  './vendor/astronomy.min.js',
  './manifest.webmanifest',
  './icons/icon.svg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_ASSETS)),
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))),
    ),
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  const isSameOrigin = url.origin === self.location.origin;
  if (!isSameOrigin) return; // let network APIs (weather, tiles, geocoding) pass through untouched

  // Network-first: always prefer the latest deployed code when online, and
  // only fall back to the cached copy if the network request fails. A
  // cache-first strategy here would keep serving whatever was cached on
  // first install even after the app code changes, since this file's own
  // bytes are the only thing that makes the browser re-check for updates.
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        return response;
      })
      .catch(() => caches.match(event.request)),
  );
});
