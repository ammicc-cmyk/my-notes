// App-shell cache so the PWA is installable. Only local, static assets are
// cached — weather/astro API calls always go to the network since they're
// time-sensitive.
'use strict';

const CACHE_NAME = 'astro-planner-shell-v1';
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

  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request)),
  );
});
