const CACHE_NAME = 'jayplug-cache-v1';
const FILES_TO_CACHE = [
  '/',
  '/index.html',
  '/offline.html',
  '/style.min.css',
  '/script.js',
  '/manifest.json',
  '/pictures/343.png'
];

self.addEventListener('install', (evt) => {
  evt.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(FILES_TO_CACHE);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (evt) => {
  evt.waitUntil(
    caches.keys().then((keyList) => {
      return Promise.all(keyList.map((key) => {
        if (key !== CACHE_NAME) return caches.delete(key);
      }));
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (evt) => {
  // navigation requests: show offline page on failure
  if (evt.request.mode === 'navigate') {
    evt.respondWith(
      fetch(evt.request).catch(() => caches.match('/offline.html'))
    );
    return;
  }

  // runtime cache for images to improve offline support and speed
  if (evt.request.destination === 'image') {
    evt.respondWith(
      caches.open('images').then(cache => {
        return cache.match(evt.request).then(resp => {
          return resp || fetch(evt.request).then(networkResp => {
            cache.put(evt.request, networkResp.clone());
            return networkResp;
          });
        });
      })
    );
    return;
  }

  evt.respondWith(
    caches.match(evt.request).then((resp) => {
      return resp || fetch(evt.request);
    })
  );
});
