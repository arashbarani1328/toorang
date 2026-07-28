/* باغ تورنگ — Service Worker (PWA offline shell) */
const CACHE_NAME = "toorang-v1";
const PRECACHE = [
  "./",
  "./index.html",
  "./shop.html",
  "./pesticides.html",
  "./calendar-print.html",
  "./css/styles.css",
  "./js/main.js",
  "./js/night-sky.js",
  "./js/shop.js",
  "./js/pesticides.js",
  "./manifest.webmanifest",
  "./images/icon-192.png",
  "./images/icon-512.png",
  "./images/garden-orchard.jpg",
  "./images/garden-flowers.jpg",
  "./images/garden-hero.jpg"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(PRECACHE.map(function (url) {
        return new Request(url, { cache: "reload" });
      })).catch(function () {
        /* ignore individual failures on first install */
        return Promise.resolve();
      });
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.filter(function (k) { return k !== CACHE_NAME; }).map(function (k) {
          return caches.delete(k);
        })
      );
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener("fetch", function (event) {
  if (event.request.method !== "GET") return;
  var url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(event.request).then(function (cached) {
      var network = fetch(event.request).then(function (response) {
        if (response && response.status === 200 && response.type === "basic") {
          var clone = response.clone();
          caches.open(CACHE_NAME).then(function (cache) {
            cache.put(event.request, clone);
          });
        }
        return response;
      }).catch(function () {
        return cached || caches.match("./index.html");
      });
      return cached || network;
    })
  );
});
