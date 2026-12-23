// TeamWear Scanner — cache offline per la shell dell'app.
// Il catalogo e la cronologia vivono in localStorage (gestiti da index.html), non qui.
const CACHE = 'tw-scanner-v8';
const SHELL = [
  './index.html',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
  './data/joma-catalog.json',
  './data/toptex-catalog.json',
  './data/errea-catalog.json',
  './data/macron-catalog.json',
  './data/kappa-catalog.json',
  './data/teamwear-catalog.json',
  './data/mizuno-catalog.json'
];

self.addEventListener('install', function(event){
  event.waitUntil(
    caches.open(CACHE).then(function(cache){ return cache.addAll(SHELL); })
  );
  self.skipWaiting();
});

self.addEventListener('activate', function(event){
  event.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.filter(function(k){ return k !== CACHE; }).map(function(k){ return caches.delete(k); }));
    })
  );
  self.clients.claim();
});

// Cache-first per la shell; per tutto il resto (es. la libreria da CDN) network-first
// con fallback alla cache, cosi' dopo il primo avvio online funziona anche offline.
self.addEventListener('fetch', function(event){
  if(event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then(function(cached){
      var fetchPromise = fetch(event.request).then(function(response){
        if(response && response.status === 200){
          var copy = response.clone();
          caches.open(CACHE).then(function(cache){ cache.put(event.request, copy); });
        }
        return response;
      }).catch(function(){ return cached; });
      return cached || fetchPromise;
    })
  );
});
