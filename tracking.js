/* ==========================================================
   FUNNEL TRACKING — loaded right after config.js on the quiz, sales, upsell and thanks pages.
   - Keeps the ad click id (fbclid) for 7 days and adds it to the Hotmart checkout link on click,
     so Hotmart's own Pixel can tie the sale to the ad.
   - Sends attention signals: page events, scroll depth, time on page, price seen, sections seen,
     video/audio progress. Standard/Meta events go through track(); detail-only events go
     through trackGA() (GA4 only, so the Meta Pixel stays clean).
   Nothing here reads what a visitor types, and no puppy name or e-mail is sent as a parameter.
   ========================================================== */
(function () {
  var F = window.FUNNEL || {};
  var T = function (n, p) { if (typeof window.track === "function") window.track(n, p || {}); };
  var G = function (n, p) { if (typeof window.trackGA === "function") window.trackGA(n, p || {}); };
  var page = document.body ? (document.body.getAttribute("data-page") || "") : "";
  if (!page) {
    var path = location.pathname;
    page = /sales\.html$/.test(path) ? "sales" : /upsell\.html$/.test(path) ? "upsell" : /thanks\.html$/.test(path) ? "thanks" : "quiz";
  }

  /* ---------- 1. Ad click id (fbclid -> _fbc), kept 7 days ---------- */
  var FBC_KEY = "pp_fbclid", WEEK = 7 * 864e5, clickId = "";
  var incoming = new URLSearchParams(location.search);
  var current = incoming.get("fbclid");
  var valid = function (v) { return typeof v === "string" && /^[\w.-]{10,500}$/.test(v); };
  var optOut = navigator.globalPrivacyControl || navigator.doNotTrack === "1";
  var newCampaign = incoming.has("utm_source") || incoming.has("utm_content") || incoming.has("utm_campaign");
  if (!optOut && valid(current)) {
    clickId = current;
    try { localStorage.setItem(FBC_KEY, JSON.stringify({v:current,t:Date.now(),creative:incoming.get("utm_content") || ""})); } catch (_) {}
  } else if (!optOut && !incoming.has("fbclid")) {
    try {
      var saved = JSON.parse(localStorage.getItem(FBC_KEY) || "null");
      if (saved && valid(saved.v) && Date.now() >= saved.t && Date.now() - saved.t < WEEK &&
          (!newCampaign || (saved.creative && saved.creative === incoming.get("utm_content") &&
            /^(meta|facebook|instagram|fb|ig)$/i.test(incoming.get("utm_source") || "") && location.hash === "#result"))) clickId = saved.v;
      else if (newCampaign) localStorage.removeItem(FBC_KEY);
    } catch (_) {}
  }
  // Let the Meta Pixel manage its own first-party cookies.
  window.PP = window.PP || {};
  window.PP.fbclid = function () { return clickId; };
  // Hotmart links: add fbclid at click time (does not touch how the page builds the link).
  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href*="pay.hotmart.com"]') : null;
    if (!a) return;
    var id = window.PP.fbclid();
    try {
      var u = new URL(a.href);
      if (u.origin !== "https://pay.hotmart.com") return;
      if (id) u.searchParams.set("fbclid", id);
      else u.searchParams.delete("fbclid");
      a.href = u.toString();
    } catch (err) {}
  }, true);

  function angle() { try { return (window.PP.getAngle && window.PP.getAngle()) || "none"; } catch (e) { return "none"; } }

  /* ---------- 2. Page events ---------- */
  function onReady(fn) { if (document.readyState !== "loading") fn(); else document.addEventListener("DOMContentLoaded", fn); }
  onReady(function () {
    if (page === "sales") {
      T("ViewContent", { value: F.PRICE_FRONT, currency: "USD", content_name: "21-Day Puppy Plan", content_type: "product", angle: angle() });
    } else if (page === "upsell") {
      T("UpsellView", { value: F.PRICE_UPSELL, currency: "USD" });
    }
    var start = document.getElementById("startBtn");
    if (start) start.addEventListener("click", function () { T("QuizStart", { angle: angle() }); });

    /* ---------- 3. Scroll depth (25/50/75/100) ---------- */
    var marks = [25, 50, 75, 100], sent = {};
    function onScroll() {
      var h = document.documentElement, max = h.scrollHeight - h.clientHeight;
      if (max < 200) return;
      var pct = Math.round((h.scrollTop || document.body.scrollTop) / max * 100);
      marks.forEach(function (m) {
        if (pct >= m && !sent[m]) {
          sent[m] = 1;
          G("scroll_depth", { page: page, percent: m });
          if (page === "sales" && m === 50) T("SalesScroll50", {});
        }
      });
    }
    window.addEventListener("scroll", onScroll, { passive: true });

    /* ---------- 4. Time on page (30 s, 60 s, 120 s, visible time only) ---------- */
    var shown = 0, last = Date.now(), tmarks = [30, 60, 120], tsent = {};
    setInterval(function () {
      var now = Date.now();
      if (document.visibilityState === "visible") shown += (now - last) / 1000;
      last = now;
      tmarks.forEach(function (s) { if (shown >= s && !tsent[s]) { tsent[s] = 1; G("time_on_page", { page: page, seconds: s }); } });
    }, 5000);

    /* ---------- 5. Price seen + sections seen (sales page) ---------- */
    if ("IntersectionObserver" in window) {
      var prices = document.querySelectorAll(".hero-trust [data-price=front], #price .price");
      if (prices.length) {
        var po = new IntersectionObserver(function (es) {
          es.some(function (en) { if (en.isIntersecting && en.intersectionRatio >= 1) { T("PriceSeen", { value: F.PRICE_FRONT, currency: "USD" }); po.disconnect(); return true; } });
        }, { threshold: 1 });
        prices.forEach(function (price) { po.observe(price); });
      }
      var timers = {}, seen = {};
      var so = new IntersectionObserver(function (es) {
        es.forEach(function (en) {
          var id = en.target.id;
          if (en.isIntersecting && !seen[id]) {
            timers[id] = setTimeout(function () { seen[id] = 1; G("section_view", { page: page, section: id }); }, 2000);
          } else if (!en.isIntersecting) { clearTimeout(timers[id]); }
        });
      }, { threshold: 0.4 });
      document.querySelectorAll("main section[id], section[id]").forEach(function (s) { so.observe(s); });
    }

    /* ---------- 6. Buy buttons: which one was tapped (GA4 detail; the Meta event comes from the page) ---------- */
    document.querySelectorAll("a.cta").forEach(function (el, i) {
      el.addEventListener("click", function () { G("cta_click", { page: page, position: el.id || (el.closest("#sticky") ? "sticky" : "cta_" + (i + 1)) }); });
    });

    /* ---------- 7. Video and audio progress ---------- */
    document.querySelectorAll("video, audio").forEach(function (m) {
      var name = m.id || m.tagName.toLowerCase(), q = {};
      if (name === "hannah_intro") {
        function checkSound() {
          if (q.sound || m.paused || m.muted || !m.volume || m.readyState < 2) return;
          q.sound = true;
          G("media_sound_on", { page: page, media: name });
        }
        m.addEventListener("playing", checkSound);
        m.addEventListener("volumechange", checkSound);
        m.addEventListener("timeupdate", checkSound);
      }
      m.addEventListener("playing", function () { if (!q.play) { q.play = 1; G("media_play", { page: page, media: name, muted: m.muted ? "yes" : "no" }); } });
      m.addEventListener("timeupdate", function () {
        if (!m.duration || !isFinite(m.duration)) return;
        var p = m.currentTime / m.duration * 100;
        [25, 50, 75].forEach(function (k) { if (p >= k && !q[k]) { q[k] = 1; G("media_progress", { page: page, media: name, percent: k }); } });
      });
      m.addEventListener("ended", function () { if (!q[100]) { q[100] = 1; G("media_progress", { page: page, media: name, percent: 100 }); } });
    });
  });
})();
