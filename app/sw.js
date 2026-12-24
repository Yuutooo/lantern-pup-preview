/* Lantern Pup service worker: caches the app shell + text content so the plan works offline.
   Videos, audio and PDFs are never intercepted (they stream from the network; iOS needs raw Range requests). */
var VERSION = "lp-app-v6";
var CORE = ["./", "index.html", "app.css", "app.js", "config.js", "data/content.js", "data/products.js", "data/plan.js", "manifest.webmanifest",
  "fonts/Nunito.woff", "fonts/Outfit.woff", "icons/apple-touch-icon.png", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png",
  "posters/lesson-01.jpg", "posters/lesson-02.jpg", "posters/lesson-03.jpg", "posters/lesson-04.jpg", "posters/lesson-05.jpg", "posters/lesson-06.jpg", "posters/lesson-07.jpg", "posters/lesson-08.jpg", "posters/lesson-09.jpg", "posters/lesson-10.jpg", "posters/sos-pee-right-now.jpg"];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(CORE); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== VERSION && k.indexOf("lp-app-") === 0; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return;
  if (req.headers.has("range") || /\.(mp4|m4v|webm|mp3|m4a|pdf)$/i.test(url.pathname)) return;   // let the browser handle media + PDFs natively
  var isShell = req.mode === "navigate" || /\.(html|js|css|webmanifest)$/.test(url.pathname) || url.pathname.slice(-1) === "/";
  if (isShell) {   // network first (so updates show up), cache as fallback (offline)
    e.respondWith(fetch(req).then(function (res) {
      if (res && res.ok) { var cp = res.clone(); caches.open(VERSION).then(function (c) { c.put(req.mode === "navigate" ? "index.html" : req, cp); }); }
      return res;
    }).catch(function () { return caches.match(req, { ignoreSearch: true }).then(function (h) { return h || caches.match("index.html"); }); }));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(function (hit) {   // fonts, icons, posters: cache first
    return hit || fetch(req).then(function (res) { if (res && res.ok && res.type === "basic") { var cp = res.clone(); caches.open(VERSION).then(function (c) { c.put(req, cp); }); } return res; });
  }));
});
