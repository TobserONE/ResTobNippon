/* Nihon-Pass Service Worker – Cache-First für die App-Shell,
   Netz für alles Fremde (Supabase). Damit läuft die App in der U-Bahn. */
var CACHE = 'nihon-pass-v6';
var SHELL = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './data.js',
  './manifest.json',
  './icon-180.png',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      return c.addAll(SHELL.map(function (u) { return new Request(u, { cache: 'reload' }); }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; })
        .map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

/* Stale-while-revalidate: Die App startet sofort aus dem Cache – auch ohne
   Netz – und holt sich parallel im Hintergrund die neue Fassung. Ein Update
   ist damit spätestens beim übernächsten Start da, ohne dass jemand die
   Cache-Version hochzählen muss. */
self.addEventListener('fetch', function (e) {
  var url = new URL(e.request.url);
  // Supabase und alles Fremde immer übers Netz
  if (url.origin !== location.origin || e.request.method !== 'GET') { return; }
  e.respondWith(
    caches.open(CACHE).then(function (c) {
      return c.match(e.request).then(function (hit) {
        var frisch = fetch(e.request).then(function (antwort) {
          if (antwort && antwort.ok) { c.put(e.request, antwort.clone()); }
          return antwort;
        }).catch(function () { return hit; });   // offline: Cache genügt
        return hit || frisch;
      });
    })
  );
});
