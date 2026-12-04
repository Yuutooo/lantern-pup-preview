/* Lantern Pup Daily Companion: offline cache (cache-first, refreshed in background) */
var CACHE = "lp-companion-v1";
var FILES = ["./", "index.html", "companion.css", "companion.js", "manifest.webmanifest",
  "fonts/Nunito.woff", "fonts/Outfit.woff", "icons/puppy.svg", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png",
  "audio/01-distant-thunder.mp3", "audio/02-doorbell-chimes.mp3", "audio/03-vacuum-hum.mp3", "audio/04-distant-fireworks.mp3", "audio/05-city-traffic.mp3"];
self.addEventListener("install", function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener("activate", function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  if (e.request.headers.get("range")) { // audio seeking: serve full cached file, the browser handles it
    e.respondWith(caches.match(e.request.url.split("#")[0], { ignoreSearch: true }).then(function (r) { return r || fetch(e.request); }));
    return;
  }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(function (hit) {
    var net = fetch(e.request).then(function (res) { if (res && res.ok && res.type === "basic") { var cp = res.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, cp); }); } return res; }).catch(function () { return hit; });
    return hit || net;
  }));
});
