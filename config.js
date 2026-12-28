/* ==========================================================
   FUNNEL CONFIG  — edit these before launch
   ========================================================== */
window.FUNNEL = {
  BRAND: "Lantern Pup",
  DOMAIN: "lanternpup.com",
  PRICE_FRONT: 29,
  PRICE_BUMP: 9,
  PRICE_UPSELL: 37,
  PRICE_DOWNSELL: 19,

  // Front-end offer checkout (US$29, offer azdzpyrq, confirmed by Gustavo 2026-12-13).
  HOTMART_CHECKOUT_URL: "https://pay.hotmart.com/W108780188W?off=azdzpyrq&checkoutMode=10",
  // The US$19 downsell lives only in Hotmart, after the checkout. It never shows on this site (briefing 2026-12-14).
  HOTMART_DOWNSELL_URL: "",
  // Upsell accept/decline: drawn on upsell.html by the Hotmart Sales Funnel Widget (funnel id 309414), no link here.
  // Where to send people after the upsell decision / thank-you (Hotmart members area).
  MEMBERS_AREA_URL: "https://hotmart.com/REPLACE_WITH_MEMBERS_AREA",

  SUPPORT_EMAIL: "support@lanternpup.com",

  // OPTIONAL lead capture (quiz result screen, kit extras at the bottom).
  // Leave "" to only store the email in this browser's localStorage (key: pp_leads).
  // When set, the email + quiz answers are POSTed as JSON (text/plain, no preflight) to this URL,
  // e.g. a Make/Zapier/n8n webhook, an Apps Script web app, or your email tool's form endpoint.
  // Sending the actual email (routine summary + Fridge Cheat Sheet) must be set up in that tool.
  LEAD_WEBHOOK_URL: "",

  // OPTIONAL Microsoft Clarity (session recordings + heatmaps). Leave "" until you
  // create a free project at https://clarity.microsoft.com and paste the Project ID.
  // The loader below injects the official Clarity script only when this is non-empty.
  CLARITY_PROJECT_ID: "zsofsuhjvk",

  // OPTIONAL Google Analytics 4 measurement ID ("G-..."). Leave "" to load nothing.
  GA4_MEASUREMENT_ID: "G-R8GEV4WDLY",

  // Meta Pixel ID (numbers only). Leave "" until Gustavo creates the Pixel: nothing loads while empty.
  META_PIXEL_ID: "2248801016065579",

  // Free gift files (served from this folder; no purchase needed)
  FREE_FRIDGE_PDF: "assets/free/04-Fridge-Cheat-Sheet.pdf",
  FREE_AUDIO_MP3: "assets/free/01-Welcome-Youre-Doing-Better-Than-You-Think.mp3"
};

/* Privacy: the puppy's name never stays in the page URL, so Clarity, GA4 and the Meta Pixel never see it.
   If a link brings ?name=, keep it for this tab (PP.getName reads it) and drop it from the address bar
   before any tracker loads. */
(function () {
  try {
    var u = new URL(location.href);
    var sensitive = ["name", "guilt", "doubt"];
    if (!sensitive.some(function (key) { return u.searchParams.has(key); })) return;
    if (u.searchParams.has("name")) {
      try { sessionStorage.setItem("pp_puppy_name", u.searchParams.get("name") || ""); } catch (e) {}
    }
    sensitive.forEach(function (key) { u.searchParams.delete(key); });
    history.replaceState(history.state, "", u.pathname + (u.searchParams.toString() ? "?" + u.searchParams.toString() : "") + u.hash);
  } catch (e) {}
})();

/* Microsoft Clarity — loads ONLY when FUNNEL.CLARITY_PROJECT_ID is a non-empty string.
   Empty by default: zero network requests, zero console errors. */
(function () {
  var id = (window.FUNNEL && typeof window.FUNNEL.CLARITY_PROJECT_ID === "string")
    ? window.FUNNEL.CLARITY_PROJECT_ID.trim()
    : "";
  if (!id) return;
  (function (c, l, a, r, i, t, y) {
    c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
    t = l.createElement(r); t.async = 1; t.src = "https://www.clarity.ms/tag/" + i;
    y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
  })(window, document, "clarity", "script", id);
})();

/* Google Analytics 4 — loads ONLY when FUNNEL.GA4_MEASUREMENT_ID is set.
   Sends the automatic page_view plus every track() event under the same name. */
(function () {
  var id = (window.FUNNEL && typeof window.FUNNEL.GA4_MEASUREMENT_ID === "string")
    ? window.FUNNEL.GA4_MEASUREMENT_ID.trim()
    : "";
  if (!id) return;
  var s = document.createElement("script");
  s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(id);
  document.head.appendChild(s);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag("js", new Date());
  window.gtag("config", id);
})();

// Only these exact labels may be sent to the first-party event counter.
function isFunnelCreative(value) {
  return ["hannah-53s", "sem-hannah-25s", "c1-hannah", "c2-app", "c3-tapete"].includes(value);
}

function sendFunnelPixel(method, name, params) {
  var mirror = window.LP_CAPI_ENABLED !== false && location.origin === "https://lanternpup.com" &&
    ["/","/index.html","/sales.html","/upsell.html","/thanks.html"].includes(location.pathname) &&
    ["PageView","ViewContent","Lead","QuizStart","ClickBuy"].includes(name) &&
    !navigator.globalPrivacyControl && navigator.doNotTrack !== "1" && window.crypto && typeof crypto.randomUUID === "function";
  var id = mirror ? crypto.randomUUID() : "";
  try {
    if (id) window.fbq(method, name, params, {eventID:id});
    else window.fbq(method, name, params);
  } catch (_) { /* Keep eligible delivery independent of an SDK exception. */ }
  if (!id) return;
  var payload = {id:id, name:name, path:location.pathname};
  if (name === "ViewContent" || name === "ClickBuy") payload.value=params.value;
  try {
    var creative = new URLSearchParams(location.search).get("utm_content");
    if (!creative) creative=JSON.parse(sessionStorage.getItem("pp_utm")||"{}").utm_content;
    if (isFunnelCreative(creative)) payload.creative = creative;
  } catch (_) {}
  var checks = 0, sent = false;
  function deliver() {
    try {
      if (sent || window.LP_CAPI_ENABLED === false || navigator.globalPrivacyControl || navigator.doNotTrack === "1") return;
      if (!/(^|;\s*)_fb[pc]=fb\./.test(document.cookie)) {
        if (++checks < 4) setTimeout(deliver, 250 * checks);
        return;
      }
      sent = true;
      fetch("/api/funnel-event", {method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify(payload),keepalive:true,credentials:"same-origin",referrerPolicy:"no-referrer",redirect:"error"}).catch(function(){});
    } catch (_) {}
  }
  // Existing first-party identifiers allow delivery before the SDK finishes.
  // New visitors wait briefly for a cookie. Never manufacture tracking IDs.
  deliver();
}

/* ----------------------------------------------------------
   META PIXEL — loads ONLY when FUNNEL.META_PIXEL_ID is set.
   Events from this site (see the event map):
     standard: PageView (every page), Lead (quiz finished), ViewContent (quiz result and sales page)
     custom:   QuizStart, QuizStep, ClickBuy, PriceSeen, SalesScroll50, UpsellView, ...
   InitiateCheckout and Purchase come ONLY from Hotmart's own Pixel + Conversions API
   (checkout and sale), so this site never sends them.
   Advanced matching uses only the e-mail the visitor typed in the quiz (Meta hashes it).
   ---------------------------------------------------------- */
(function () {
  var id = (window.FUNNEL && typeof window.FUNNEL.META_PIXEL_ID === "string") ? window.FUNNEL.META_PIXEL_ID.trim() : "";
  if (!/^\d{6,20}$/.test(id)) return;
  !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
  n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
  n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
  t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
  document,'script','https://connect.facebook.net/en_US/fbevents.js');
  var em = "";
  try { var l = JSON.parse(localStorage.getItem("pp_leads") || "[]"); if (l.length && l[l.length - 1].email) em = String(l[l.length - 1].email).trim().toLowerCase(); } catch (e) {}
  window.fbq("init", id, em ? { em: em } : {});
  sendFunnelPixel("track", "PageView", {});
  window.__metaPixelId = id;
})();

var META_STANDARD = { PageView: 1, ViewContent: 1, Lead: 1, CompleteRegistration: 1, Contact: 1, Search: 1 };

/* track(): same event name to the Meta Pixel (when on) and GA4 (when on). */
window.track = function (eventName, params) {
  params = params || {};
  if (window.__metaPixelId || typeof window.fbq === "function") {
    sendFunnelPixel(META_STANDARD[eventName] ? "track" : "trackCustom", eventName, params);
  }
  if (typeof window.gtag === "function") { window.gtag("event", eventName, params); }
  if (typeof window.fbq !== "function" && window.console) { console.debug("[pixel placeholder]", eventName, params); }
};
/* trackGA(): detail events for GA4 only (scroll, time, sections, media), kept out of Meta. */
window.trackGA = function (eventName, params) {
  if (typeof window.gtag === "function") { window.gtag("event", eventName, params || {}); }
};
/* Advanced matching after the visitor types their e-mail (quiz result screen). */
window.setTrackingEmail = function (email) {
  email = String(email || "").trim().toLowerCase();
  if (!email || typeof window.fbq !== "function" || !window.__metaPixelId) return;
  window.fbq("init", window.__metaPixelId, { em: email });
};

/* Shared helpers for quiz answers + optional puppy name (URL params, localStorage, sessionStorage) */
window.PP = {
  KEY: "pp_answers",
  NAME_KEY: "pp_puppy_name",
  LEADS_KEY: "pp_leads",
  TIME_KEY: "pp_time",
  /* Micro-commitment: "When can you spare 10 calm minutes a day?" */
  TIMES: {
    morning: { label: "Morning coffee", emoji: "\u2615", tip: "Open today\u2019s page while the coffee brews." },
    midday: { label: "Midday break", emoji: "\uD83E\uDD6A", tip: "Do today\u2019s page on your lunch break." },
    evening: { label: "Evening wind-down", emoji: "\uD83C\uDF19", tip: "Do today\u2019s page after dinner, then close it." }
  },
  cleanTime: function (v) {
    v = String(v || "").trim().toLowerCase();
    if (Object.prototype.hasOwnProperty.call(this.TIMES, v)) return v;
    var m = /^([1-9]\d{0,2})(?:\s*(?:m|min|mins|minutes?))?$/.exec(v);
    return m ? m[1] : "";
  },
  getTime: function () {
    var p = new URLSearchParams(location.search);
    if (p.has("time")) return this.cleanTime(p.get("time"));
    try { var s = this.cleanTime(sessionStorage.getItem(this.TIME_KEY)); if (s) return s; } catch (e) {}
    try { var a = JSON.parse(localStorage.getItem(this.KEY)); return this.cleanTime(a && a.time); } catch (e) {}
    return "";
  },
  setTime: function (t) {
    var value = this.cleanTime(t);
    try { if (value) sessionStorage.setItem(this.TIME_KEY, value); else sessionStorage.removeItem(this.TIME_KEY); } catch (e) {}
    return value;
  },
  /* Clean a typed puppy name: letters/digits/space/apostrophe/hyphen/period only, max 30 chars. */
  cleanName: function (v) {
    v = String(v == null ? "" : v).replace(/[^\p{L}\p{N} '\u2019.\-]/gu, "").replace(/\s+/g, " ").trim().slice(0, 30);
    if (v && v === v.toLowerCase()) v = v.replace(/(^|[ \-])(\p{L})/gu, function (m, a, b) { return a + b.toUpperCase(); });
    return v;
  },
  getName: function () {
    var p = new URLSearchParams(location.search);
    if (p.has("name")) return this.cleanName(p.get("name"));
    try { var s = sessionStorage.getItem(this.NAME_KEY); if (s != null) return this.cleanName(s); } catch (e) {}
    try { var a = JSON.parse(localStorage.getItem(this.KEY)); if (a && a.name) return this.cleanName(a.name); } catch (e) {}
    return "";
  },
  setName: function (n) {
    n = this.cleanName(n);
    try { if (n) sessionStorage.setItem(this.NAME_KEY, n); else sessionStorage.removeItem(this.NAME_KEY); } catch (e) {}
    return n;
  },
  /* "Max" -> "Max's 21-Day Calm Routine"; "" -> "Your Puppy's 21-Day Calm Routine" */
  planTitle: function (n) { return (n ? n + "\u2019s" : "Your Puppy\u2019s") + " 21-Day Calm Routine"; },
  possessive: function (n, fallback) { return n ? n + "\u2019s" : (fallback || "Your puppy\u2019s"); },
  /* ---------- Ad angle (?a=) + ad params carried from the quiz to the sales page ---------- */
  ANGLE_KEY: "pp_angle",
  UTM_KEY: "pp_utm",
  getAngle: function () {
    var A = window.ANGLES || {}, v = new URLSearchParams(location.search).get("a");
    if (v && Object.prototype.hasOwnProperty.call(A, v)) { try { sessionStorage.setItem(this.ANGLE_KEY, v); } catch (e) {} return v; }
    try { var s = sessionStorage.getItem(this.ANGLE_KEY); if (s && Object.prototype.hasOwnProperty.call(A, s)) return s; } catch (e) {}
    return "";
  },
  /* "a=nights&utm_source=..." : the angle + any utm_* params from the ad link (remembered for this tab) */
  carry: function () {
    var o = new URLSearchParams(), u = {};
    try { u = JSON.parse(sessionStorage.getItem(this.UTM_KEY) || "{}") || {}; } catch (e) { u = {}; }
    // Start a fresh set of tags on each new campaign landing.
    var incoming = new URLSearchParams(location.search);
    if (incoming.has("utm_source") || incoming.has("utm_campaign") || incoming.has("utm_content") || incoming.has("fbclid")) u = {};
    incoming.forEach(function (v, k) { if (/^utm_[a-z_]{1,20}$/.test(k) && v) u[k] = v.slice(0, 100); });
    try { sessionStorage.setItem(this.UTM_KEY, JSON.stringify(u)); } catch (e) {}
    var a = this.getAngle(); if (a) o.set("a", a);
    Object.keys(u).forEach(function (k) { o.set(k, u[k]); });
    return o.toString();
  },
  /* Quiz landing: headline + subtitle for the ad's angle. Called inline right after the hero (no flash). */
  applyAngle: function () {
    var k = this.getAngle(), A = k && window.ANGLES ? window.ANGLES[k] : null;
    var h = document.getElementById("introH1"), s = document.getElementById("introSub");
    if (!A || !h || !s) return;
    h.textContent = A.h1 + " ";
    var sp = document.createElement("span"); sp.style.color = "var(--brand)"; sp.textContent = A.h1b; h.appendChild(sp);
    s.textContent = A.sub;
  },
  /* Sales page: H1 with the pain picked in the quiz (or the ad's angle). Called inline right after the H1. */
  applySalesH1: function () {
    var S = window.SALES_H1 || {}, a = this.load(), k = a && S[a.struggle] ? a.struggle : "";
    if (!k) { var g = this.getAngle(), A = g && window.ANGLES ? window.ANGLES[g] : null; if (A && S[A.struggle]) k = A.struggle; }
    var h = document.getElementById("salesH1");
    if (!k || !h) return;
    h.textContent = S[k] + " You're not doing it wrong. ";
    var sp = document.createElement("span"); sp.style.color = "var(--brand)"; sp.textContent = "You just need one clear step a day."; h.appendChild(sp);
  },
  save: function (a) { try { localStorage.setItem(this.KEY, JSON.stringify(a)); } catch (e) {} },
  load: function () {
    var p = new URLSearchParams(location.search), keys = ["age","struggle","alone","home","size","crate","bite","spot","hours"], a = {}, ok = false;
    keys.forEach(function (k) { if (p.get(k)) { a[k] = p.get(k); ok = true; } });
    if (ok && a.age && a.struggle) { var n = this.getName(); if (n) a.name = n; var t = this.getTime(); if (t) a.time = t; return a; }
    try { var s = JSON.parse(localStorage.getItem(this.KEY)); if (s && s.age && s.struggle) { var n2 = this.getName(); if (n2) s.name = n2; else delete s.name; var t2 = this.getTime(); if (t2) s.time = t2; else delete s.time; return s; } } catch (e) {}
    return null;
  },
  /* Query string for funnel links. Never includes the puppy's name (it stays in this browser's storage). */
  qs: function (a) { var o = {}; Object.keys(a || {}).forEach(function (k) { if (a[k] && !["name","guilt","doubt"].includes(k)) o[k] = a[k]; }); return new URLSearchParams(o).toString(); },
  /* sck for Hotmart reports: "source|angle|struggle|age", max 30 chars, no underscore (Hotmart limit).
     e.g. "fb|nights|night|12-16w". Missing parts are "-". The puppy's name is never sent. */
  sck: function (angle, a) {
    var campaign = new URLSearchParams(this.carry());
    var src = campaign.get("utm_source") || "";
    var creative = campaign.get("utm_content");
    src = String(src).toLowerCase();
    src = /^(fb|facebook|meta)/.test(src) ? "fb" : /^(ig|insta)/.test(src) ? "ig" : src.replace(/[^a-z0-9]/g, "").slice(0, 3) || "org";
    // Keep the full creative name visible in Hotmart’s SCK report.
    if (src === "fb" && (isFunnelCreative(creative) || creative === "hannah-avatar" || creative === "hannah-sem-avatar")) {
      return [src, creative].join("|");
    }
    var clean = function (v) { return String(v || "").replace(/[^a-zA-Z0-9-]/g, "") || "-"; };
    return [src, clean(angle), clean(a && a.struggle), clean(a && a.age)].join("|").slice(0, 30);
  },
  /* Checkout link: the offer's Hotmart URL + the funnel params (page URL, plus extraQs if given: utm, a, quiz answers)
     + sck. The puppy's name is never sent. Hotmart's own "off" param is left as-is. */
  checkoutUrl: function (base, angle, a, extraQs) {
    var u = new URL(base, location.href);
    var add = function (v, k) { if (!v || (k === "fbclid" && (navigator.globalPrivacyControl || navigator.doNotTrack === "1")) || k === "off" || ["name","guilt","doubt"].includes(k) || k === "sck") return; if (!u.searchParams.has(k)) u.searchParams.set(k, v); };
    try { new URLSearchParams(location.search).forEach(add); if (extraQs) new URLSearchParams(extraQs).forEach(add); } catch (e) {}
    // Recover campaign parameters if the visitor continued to a URL without UTMs.
    new URLSearchParams(this.carry()).forEach(function (v, k) {
      if (k.indexOf("utm_") === 0) add(v, k);
    });
    if (!u.searchParams.has("sck")) u.searchParams.set("sck", this.sck(angle, a));
    return u.toString();
  }
};

/* Price + brand rendering: data-price / data-brand / data-domain / data-support */
document.addEventListener("DOMContentLoaded", function () {
  var map = { front: FUNNEL.PRICE_FRONT, bump: FUNNEL.PRICE_BUMP, upsell: FUNNEL.PRICE_UPSELL, downsell: FUNNEL.PRICE_DOWNSELL };
  document.querySelectorAll("[data-price]").forEach(function (el) {
    var v = map[el.getAttribute("data-price")];
    if (v != null) el.textContent = el.getAttribute("data-price-fmt") === "num" ? v : "$" + v;
  });
  document.querySelectorAll("[data-brand]").forEach(function (el) { el.textContent = FUNNEL.BRAND; });
  document.querySelectorAll("[data-domain]").forEach(function (el) { el.textContent = FUNNEL.DOMAIN; });
  document.querySelectorAll("[data-support]").forEach(function (el) {
    el.textContent = FUNNEL.SUPPORT_EMAIL;
    if (el.tagName === "A") el.setAttribute("href", "mailto:" + FUNNEL.SUPPORT_EMAIL);
  });
});

// Registered only for the checkout buttons on quiz and sales pages.
PP.bindPlan = function (el, answers) {
  el.lpAnswers = answers;
  if (el.lpBound) return;
  el.lpBound = true;
  el.addEventListener("click", function (event) {
    var a = el.lpAnswers;
    if (!a || !a.age || !a.struggle || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button > 0) return;
    if (el.lpPending) {event.preventDefault();return;}
    try {
      if (new URL(el.href).hostname !== "pay.hotmart.com") return;
      var data = {name: PP.getName() || a.name || "", time: a.time || PP.getTime() || ""};
      ["age","struggle","alone","home","size","crate","bite","spot","hours"].forEach(function(k){if(a[k]) data[k]=a[k];});
      var request = fetch("/api/plan", {method:"POST",credentials:"omit",referrerPolicy:"no-referrer",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});
    } catch (_) {return;}
    event.preventDefault();
    el.lpPending = true;
    var finish = function (code) {
      if (!el.lpPending) return;
      el.lpPending=false;
      var u=new URL(el.href);
      if (typeof code==="string" && /^[a-f0-9]{24}$/.test(code)) {
        ["name","age","struggle","time","alone","home","size","crate","bite","spot","hours"].forEach(function(k){u.searchParams.delete(k);});
        u.searchParams.set("xcod",code);
      }
      location.assign(u.href);
    };
    var timer=setTimeout(function(){finish(null);},1400);
    request.then(function(r){return r.ok?r.json():null;}).then(function(r){clearTimeout(timer);finish(r && r.code);},function(){clearTimeout(timer);finish(null);});
  });
};

