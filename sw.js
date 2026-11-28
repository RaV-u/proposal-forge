/* ProposalForge offline shell. No dependencies, no build step. */
(function () {
  'use strict';

  var CACHE = 'proposalforge-v1.4.0';
  var SHELL = [
    './',
    './index.html',
    './app/',
    './app/index.html',
    './assets/auth.js',
    './assets/logo.svg',
    './assets/preview.png',
    './assets/icon-192.png',
    './assets/icon-512.png',
    './manifest.webmanifest'
  ];

  self.addEventListener('install', function (event) {
    event.waitUntil(
      caches.open(CACHE).then(function (cache) {
        return cache.addAll(SHELL);
      }).then(function () {
        return self.skipWaiting();
      })
    );
  });

  self.addEventListener('activate', function (event) {
    event.waitUntil(
      caches.keys().then(function (keys) {
        return Promise.all(keys.map(function (key) {
          return key === CACHE ? null : caches.delete(key);
        }));
      }).then(function () {
        return self.clients.claim();
      })
    );
  });

  self.addEventListener('fetch', function (event) {
    var request = event.request;
    if (request.method !== 'GET') return;
    var url = new URL(request.url);
    if (url.origin !== self.location.origin) return;

    event.respondWith(
      caches.match(request).then(function (cached) {
        if (cached) return cached;
        return fetch(request).then(function (response) {
          if (response && response.status === 200) {
            var copy = response.clone();
            caches.open(CACHE).then(function (cache) { cache.put(request, copy); });
          }
          return response;
        }).catch(function () {
          if (request.mode === 'navigate') return caches.match('./index.html');
          return Response.error();
        });
      })
    );
  });
})();
