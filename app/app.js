/* Lantern Pup companion app. Vanilla JS, hash routing, no build step. */
(function () {
  "use strict";
  var C = window.LP_CONFIG, CONTENT = window.LP_CONTENT, PRODUCTS = window.LP_PRODUCTS, DAYS = CONTENT.days;
  var KEY = "lp_app_v1";

  /* ---------- storage (works even if localStorage is blocked) ---------- */
  var mem = {};
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return mem[k] || null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { mem[k] = v; } }
  var S = (function () { try { return JSON.parse(lsGet(KEY)) || {}; } catch (e) { return {}; } })();
  function save() { lsSet(KEY, JSON.stringify(S)); }
  S.done = S.done || {}; S.checks = S.checks || {}; S.repeats = S.repeats || {}; S.activity = S.activity || []; S.watched = S.watched || {}; S.chat = S.chat || [];
  if (!S.current) S.current = 1;
  if (!S.firstOpen) S.firstOpen = Date.now();
  save();

  /* ---------- helpers ---------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function dstr(d) { d = d || new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function cleanName(v) { v = String(v == null ? "" : v).replace(/[^\p{L}\p{N} '\u2019.\-]/gu, "").replace(/\s+/g, " ").trim().slice(0, 30); if (v && v === v.toLowerCase()) v = v.replace(/(^|[ \-])(\p{L})/gu, function (m, a, b) { return a + b.toUpperCase(); }); return v; }
  function poss(n) { return n ? n + "\u2019s" : "your dog\u2019s"; }
  var toastT;
  function toast(msg) { var t = $("#toast"); t.textContent = msg; t.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove("on"); }, 2600); }

  /* ---------- environment ---------- */
  var UA = navigator.userAgent || "";
  var isIOS = /iPad|iPhone|iPod/.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1);
  var isAndroid = /Android/i.test(UA);
  var inAppName = (/WhatsApp/i.test(UA) && "WhatsApp") || (UA.match(/FBAN|FBAV|FB_IAB|FBIOS/) && "Facebook") || (/Instagram/i.test(UA) && "Instagram") || (/TikTok|Aweme|musical_ly|BytedanceWebview/i.test(UA) && "TikTok") ||
    (/Snapchat/i.test(UA) && "Snapchat") || (/Pinterest/i.test(UA) && "Pinterest") || (/LinkedInApp/i.test(UA) && "LinkedIn") || (/Twitter/i.test(UA) && "X") || (/MicroMessenger/i.test(UA) && "WeChat") ||
    (/\bLine\//i.test(UA) && "LINE") || (isAndroid && /; wv\)/.test(UA) && "this app") || (isIOS && !/Safari/.test(UA) && "this app") || "";
  var iosOtherBrowser = isIOS && /CriOS|FxiOS|EdgiOS|OPiOS|DuckDuckGo/.test(UA);
  /* iPhone, not the real Safari app (in-app browsers, Safari view, Chrome...): Add to Home Screen is missing or unreliable there */
  var needsSafari = isIOS && !isStandaloneNow() && (!!inAppName || iosOtherBrowser || typeof navigator.standalone === "undefined");
  var inAppBanner = needsSafari || (isAndroid && !!inAppName);
  function isStandaloneNow() { return (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || window.navigator.standalone === true; }
  function isStandalone() { return (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || window.navigator.standalone === true; }
  function wantsGuide() { return !isStandalone() && !S.guideOff; }
  function cleanSearch() { if (location.search && window.history && history.replaceState) history.replaceState(null, "", location.pathname + location.hash); }
  var deferredPrompt = null;
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); deferredPrompt = e; if (cur === "install" || cur === "start") render(); else updateBars(); });
  window.addEventListener("appinstalled", function () { deferredPrompt = null; toast("Installed! Find Lantern Pup on your Home screen."); });

  /* ---------- content tables ---------- */
  var AGES = [
    { v: "8-12w", t: "8\u201312 weeks", s: "Puppy \u00b7 Track A", em: "\ud83c\udf7c", tr: "A" },
    { v: "12-16w", t: "12\u201316 weeks", s: "Puppy \u00b7 Track B", em: "\ud83d\udc36", tr: "B" },
    { v: "16w-6m", t: "16 weeks \u2013 6 months", s: "Puppy \u00b7 Track C", em: "\ud83e\uddb4", tr: "C" },
    { v: "adult", t: "Past the puppy stage", s: "Young adult dog (not senior) \u00b7 Track C pace", em: "\ud83d\udc15", tr: "C" }
  ];
  var PROBS = [
    { v: "potty", t: "Pee and poop in the house", em: "\ud83d\udca6", short: "Potty routine" },
    { v: "biting", t: "Biting and nipping", em: "\ud83e\udd88", short: "Biting and nipping" },
    { v: "night", t: "Crying at night or in the crate", em: "\ud83c\udf19", short: "Nights and the crate" },
    { v: "barking", t: "Barking, zoomies and chaos", em: "\ud83c\udf2a\ufe0f", short: "Barking and zoomies" }
  ];
  var TRACKS = {
    A: { name: "Track A \u00b7 8\u201312 weeks", pic: "Baby stage. Safety, comfort, routine.", sess: "1\u20132 minutes", focus: "Settling in, crate comfort, potty basics", watch: "Overtiredness" },
    B: { name: "Track B \u00b7 12\u201316 weeks", pic: "Busy explorer. Prime time for gentle socialization.", sess: "2\u20133 minutes", focus: "Socialization, handling, manners", watch: "Fear of new things: go slower" },
    C: { name: "Track C \u00b7 16 weeks\u20136 months", pic: "Teen in training. More energy, more independence.", sess: "3\u20135 minutes", focus: "Impulse control, leash skills, alone time", watch: "Selective hearing: make it worth their while" }
  };
  var TIMES = { morning: ["\u2615", "morning coffee", "Open today\u2019s page while the coffee brews."], midday: ["\ud83e\udd6a", "midday break", "Do today\u2019s page on your lunch break."], evening: ["\ud83c\udf19", "evening wind-down", "Do today\u2019s page after dinner, then close it."] };
  function timeValue(raw) {
    var value = String(raw || "").trim().toLowerCase();
    if (Object.prototype.hasOwnProperty.call(TIMES,value)) return value;
    var m = /^([1-9]\d{0,2})(?:\s*(?:m|min|mins|minutes?))?$/.exec(value);
    return m ? m[1] : "";
  }
  function timeLabel(value) {
    return TIMES[value] ? TIMES[value][1] : value + (value === "1" ? " minute" : " minutes") + " a day";
  }
  var FOCUS = {
    potty: { days: [2, 1], text: "Your biggest win is a boring, predictable potty rhythm: one spot, a steady clock, and a treat the second they finish outside.", guide: "troubleshoot", lesson: 2, sos: "pee" },
    biting: { days: [5, 6], text: "Needle teeth are normal. You\u2019re teaching what\u2019s okay to bite and how to pause the fun, and protecting naps does a lot of the work.", guide: "biting", lesson: 4, sos: "bite" },
    night: { days: [4, 7], text: "Nights get easier with a calm wind-down and a crate that feels like a den. Daytime crate games are the part most people skip.", guide: "night", lesson: 3, lesson2: 5, sos: "night" },
    barking: { days: [13, 7], text: "Barking is your dog talking. Find the reason, meet the need before the noisy time, and reward the quiet moments.", guide: "troubleshoot", lesson: 8, sos: null }
  };
  var DAY2LESSON = { 1: 1, 2: 2, 3: 3, 4: 3, 5: 4, 6: 6, 7: 6, 8: 7, 9: 7, 10: 7, 11: 8, 12: 8, 13: 8, 14: 8, 15: 9, 16: 9, 17: 9, 18: 9, 19: 10, 20: 10, 21: 10 };
  var LESSONS = [
    { n: 1, t: "Welcome + Day 1: \u201cYes!\u201d Means Something Good", days: "Day 1", d: "How the plan works, then teach the word \u201cYes!\u201d with 10 easy treats." },
    { n: 2, t: "Potty Training, the Calm Way", days: "Days 1\u20132", d: "A calm potty routine: same spot, one cue, a treat right away." },
    { n: 3, t: "Name Game + The Crate Is a Happy Place", days: "Days 3\u20134", d: "Your dog\u2019s name means good things, and the crate becomes a happy place." },
    { n: 4, t: "Gentle Mouths", days: "Day 5", d: "Redirect, pause and teach calm when teeth come out." },
    { n: 5, t: "Peaceful Nights and a Happy Crate", days: "Day 4 + nights", d: "A night ritual that helps everybody sleep." },
    { n: 6, t: "Happy Handling + Settle on a Mat", days: "Days 6\u20137", d: "Gentle touch, mat settle and your Week 1 review." },
    { n: 7, t: "Sit, Trade and Little Moments Alone", days: "Days 8\u201310", d: "Lure to sit, the trade game and tiny practice absences." },
    { n: 8, t: "Calm Greetings, Recall and Quiet Moments", days: "Days 11\u201314", d: "Four on the floor, puppy ping-pong and your Week 2 review." },
    { n: 9, t: "Leash, Down, Leave It and Wait", days: "Days 15\u201318", d: "Leash indoors first, down, the closed fist game and wait." },
    { n: 10, t: "Real Life + What Comes Next", days: "Days 19\u201321", d: "Safe outings, a pretend vet visit and your dog\u2019s big day." }
  ];
  var SOSV = [
    { id: "pee", em: "\ud83d\udca6", t: "Pee right now", short: "Pee right now", d: "Calm steps from Hannah for when your dog starts to pee inside." },
    { id: "bite", em: "\ud83e\udd88", t: "Biting right now", short: "Biting right now", d: "Calm steps for when teeth are on your hands or ankles." },
    { id: "night", em: "\ud83c\udf19", t: "Crying at 3 a.m.", short: "Crying at 3 a.m.", d: "A quiet routine for the middle of the night." }
  ];


  var BONUS = [
    { id:"family", t:"Family house rules", d:"Get everyone using the same words.", page:"family" },
    { id:"gear", t:"Hannah’s gear guide", d:"What each item is for and when to use it.", page:"products" }
  ];
  var library = Object.create(null);
  function register(item, id, slot) {
    var media = (C.MEDIA || {})[slot] || {};
    item.route = id;
    if (/^[a-z0-9_-]+\.mp4$/i.test(media.file || "")) {
      item.file = "videos/" + media.file;
      if (/^[a-z0-9_-]+\.(jpg|webp|png)$/i.test(media.poster || "")) item.poster = "posters/" + media.poster;
      item.dur = media.dur || "";
    }
    library[id] = item;
  }
  LESSONS.forEach(function (item) { register(item, "lesson-" + item.n, "lesson-" + ("0" + item.n).slice(-2)); });
  SOSV.forEach(function (item) { register(item,"sos-" + item.id,"sos-" + item.id); });
  BONUS.forEach(function (item) { register(item,item.id,item.id); });
  function bonusLink(id) {
    var item = library[id];
    return item.file ? '<a class="btn teal mt" href="#/watch/' + id + '">▶ ' + esc(item.t) + '</a>' : "";
  }

  function ageObj(v) { for (var i = 0; i < AGES.length; i++) if (AGES[i].v === v) return AGES[i]; return null; }
  function probObj(v) { for (var i = 0; i < PROBS.length; i++) if (PROBS[i].v === v) return PROBS[i]; return null; }
  /* Quiz answers the app personalizes with (closed lists: anything else is ignored) */
  var PLAN = window.LP_PLAN || { PROFILES: {}, ADAPT: { alone: {}, home: {}, size: {} }, FOLLOW: {}, DAYS: { home: [], alone: [], size: {} } };
  var EXTRA_KEYS = ["alone", "home", "size", "crate", "bite", "spot", "hours"];
  function src(k) { return PLAN.ADAPT[k] || (PLAN.FOLLOW || {})[k] || {}; }
  function extra(k, v) { return v && Object.prototype.hasOwnProperty.call(src(k), v) ? v : ""; }
  function tipOf(k, p) { var v = extra(k, (p || S.plan || {})[k]); return v ? src(k)[v] : null; }
  function setPlan(p) {
    var old = S.plan || {};
    S.plan = { name: cleanName(p.name), age: p.age, problem: p.problem, time: timeValue(p.time) };
    EXTRA_KEYS.forEach(function (k) { var v = extra(k, p[k]) || (p[k] === undefined ? extra(k, old[k]) : ""); if (v) S.plan[k] = v; });
    save();
  }
  function planCode() {
    var p = S.plan; if (!p) return "";
    var ai = AGES.indexOf(ageObj(p.age)) + 1, pi = PROBS.indexOf(probObj(p.problem)) + 1;
    return "LP-" + ai + pi + (p.name ? "-" + p.name : "") + (timeValue(p.time) ? ":" + p.time : "");
  }
  function parseCode(c) {
    var m = /^\s*LP-?([1-4])([1-4])(?:-([^:]*))?(?::([a-z0-9]+))?\s*$/i.exec(c || ""); if (!m) return null;
    return { age: AGES[+m[1] - 1].v, problem: PROBS[+m[2] - 1].v, name: cleanName(m[3] || ""), time:timeValue(m[4]) };
  }
  /* Quiz handoff: URL params first (?name=Max&age=12-16w&struggle=biting&time=morning), then the funnel's own localStorage (same site), else manual setup. */
  function importPlan() {
    var q = new URLSearchParams(location.search), imported = false;
    var code = parseCode(q.get("code")), a = q.get("age"), p = q.get("struggle") || q.get("problem");
    if (ageObj(a) && probObj(p)) { var np = { name: q.get("name"), age: a, problem: p, time: q.get("time") }; EXTRA_KEYS.forEach(function (k) { np[k] = q.get(k) || ""; }); setPlan(np); imported = true; }
    else if (code) { setPlan(code); imported = true; }
    else if (!S.plan) {
      try {
        var f = JSON.parse(lsGet("pp_answers")), nm = "";
        try { nm = sessionStorage.getItem("pp_puppy_name") || ""; } catch (e) {}
        if (f && ageObj(f.age) && probObj(f.struggle)) { var fp = { name: nm || f.name, age: f.age, problem: f.struggle, time: f.time }; EXTRA_KEYS.forEach(function (k) { fp[k] = f[k] || ""; }); setPlan(fp); imported = true; }
      } catch (e) {}
    }
    if (imported) S.imported = true;
    if (!wantsGuide()) cleanSearch();
    save();
  }
  function track() { var a = S.plan && ageObj(S.plan.age); return a ? a.tr : "C"; }
  function nDone() { return Object.keys(S.done).length; }
  function activity() { var d = dstr(); if (S.activity.indexOf(d) < 0) S.activity.push(d); S.activity = S.activity.slice(-400); var s = streak(); if (s > (S.best || 0)) S.best = s; save(); }
  function streak() {
    var set = {}; S.activity.forEach(function (d) { set[d] = 1; });
    var d = new Date(); if (!set[dstr(d)]) d.setDate(d.getDate() - 1);
    var n = 0; while (set[dstr(d)]) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  function dayData(n) { return DAYS[n - 1]; }
  function focusDays() { var f = S.plan && FOCUS[S.plan.problem]; return f ? f.days : []; }

  /* Link that rebuilds this plan anywhere (works in Safari, another phone, a computer) */
  function magicLink() {
    var base = location.origin + location.pathname, p = S.plan; if (!p) return base;
    var q = new URLSearchParams(); if (p.name) q.set("name", p.name); q.set("age", p.age); q.set("struggle", p.problem); if (p.time) q.set("time", p.time);
    EXTRA_KEYS.forEach(function (k) { if (extra(k, p[k])) q.set(k, p[k]); });
    return base + "?" + q.toString();
  }
  function copyText(txt, okMsg) {
    var done = function () { toast(okMsg || "Link copied"); };
    function fallback() {
      try { var ta = document.createElement("textarea"); ta.value = txt; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;top:0;left:0;opacity:0"; document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, txt.length); var ok = document.execCommand("copy"); ta.remove(); if (ok) return done(); } catch (e) {}
      window.prompt("Copy this link:", txt);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, fallback); else fallback();
  }
  function installTrigger() { return !!(S.watched["lesson-1"] || S.done[1] || (S.checks[1] && S.checks[1].some(Boolean))); }
  function updateBars() {
    var ib = $("#inappBar"), nb = $("#instBar"); if (!ib || !nb) return;
    var standalone = isStandalone(), route = cur;
    var showIn = inAppBanner && !standalone && route !== "start" && !(S.inappOff && Date.now() - S.inappOff < 3 * 86400000);
    ib.hidden = !showIn;
    if (showIn) ib.innerHTML = '<div class="tx"><b>\ud83d\udcf2 To install, open this in ' + (isIOS ? "Safari" : "Chrome") + '</b><span>' +
      (isIOS ? 'Tap <b>\u2022\u2022\u2022</b> or <b>Share</b>, then <b>\u201cOpen in Safari\u201d</b>.' : 'Tap <b>\u22ee</b>, then <b>\u201cOpen in Chrome\u201d</b>.') +
      '</span></div><div class="bb"><button type="button" data-act="copy">Copy link</button><button type="button" data-act="how">How?</button><button type="button" class="x" data-act="x" aria-label="Dismiss">\u2715</button></div>';
    var showNudge = !standalone && !inAppBanner && !S.nudgeOff && installTrigger() && route !== "install" && route !== "setup" && route !== "watch" && route !== "start";
    nb.hidden = !showNudge;
    if (showNudge) nb.innerHTML = '<div class="tx"><b>\ud83d\udcf2 Add this app to your Home Screen</b><span>One tap to open, full screen, works offline.</span></div><div class="bb">' +
      (deferredPrompt ? '<button type="button" class="go" data-act="install">Install</button>' : '<button type="button" class="go" data-act="how">Show me how</button>') + '<button type="button" data-act="later">Not now</button></div>';
    document.body.classList.toggle("hasNudge", showNudge);
  }
  function barClick(e) {
    var b = e.target.closest && e.target.closest("[data-act]"); if (!b) return; var a = b.dataset.act;
    if (a === "copy") copyText(magicLink(), isIOS ? "Link copied. Paste it in Safari." : "Link copied. Paste it in Chrome.");
    else if (a === "how") go("#/install");
    else if (a === "x") { S.inappOff = Date.now(); save(); updateBars(); }
    else if (a === "later") { S.nudgeOff = 1; save(); updateBars(); }
    else if (a === "install" && deferredPrompt) { deferredPrompt.prompt(); deferredPrompt.userChoice.then(function () { deferredPrompt = null; updateBars(); }); }
  }
  function dismissGuide() {
    S.guideOff = 1; save(); cleanSearch();
    go(S.plan ? "#/today" : "#/setup");
  }

  /* Animated 3-tap demo (pure HTML/CSS, no video): Share -> Add to Home Screen -> Add */
  function installDemo() {
    var shareSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="#007aff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 10H6.5A1.500 1.500 0 005 11.500v8A1.500 1.500 0 006.500 21h11a1.500 1.500 0 001.500-1.500v-8A1.500 1.500 0 0017.500 10H16"/><path d="M12 15V3M8 6.500L12 3l4 3.500"/></svg>';
    var page = '<div class="dm-page"><div class="dm-h">\ud83d\udc3e Lantern Pup</div><div class="dm-blk o"></div><div class="dm-blk"></div><div class="dm-blk s"></div></div>';
    return '<div class="dm" role="img" aria-label="Animation of the three taps: Share, then Add to Home Screen, then Add"><div class="dm-phone">' +
      '<div class="dm-scene dm-a">' + page + '<div class="dm-bar"><i>\u2039</i><i>\u203a</i><span class="dm-url">lanternpup.com</span><b class="dm-share">' + shareSvg + '</b><i>\u2022\u2022\u2022</i></div><span class="dm-tap t1"></span></div>' +
      '<div class="dm-scene dm-b">' + page + '<div class="dm-dim"></div><div class="dm-sheet"><div class="dm-grab"></div><div class="dm-row">Copy <em>\u29c9</em></div><div class="dm-row">Add to Bookmarks <em>\ud83d\udd16</em></div><div class="dm-row hl">Add to Home Screen <em>\u2795</em></div><div class="dm-row">Find on Page <em>\ud83d\udd0d</em></div></div><span class="dm-tap t2"></span></div>' +
      '<div class="dm-scene dm-c">' + page + '<div class="dm-dim hard"></div><div class="dm-dlg"><div class="dm-dtop"><span>Cancel</span><b>Add to Home Screen</b><span class="dm-addb">Add</span></div><div class="dm-dbody"><img src="icons/icon-192.png" alt="" width="46" height="46"><div><small>Name</small><div class="dm-name">Lantern Pup</div></div></div></div><span class="dm-tap t3"></span></div>' +
      '<div class="dm-scene dm-d"><div class="dm-home"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><div class="dm-app"><img src="icons/icon-192.png" alt="" width="48" height="48"><small>Lantern Pup</small></div></div><div class="dm-done">\u2705 Done!</div></div>' +
      '</div><ol class="dm-chips"><li><b>1</b> Share</li><li><b>2</b> Add to Home Screen</li><li><b>3</b> Add</li></ol></div>';
  }

  /* ---------- icons ---------- */
  var IC = {
    share: '<svg viewBox="0 0 36 36" fill="none" stroke="#1f9d8f" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15H9.5A1.5 1.5 0 008 16.5v13A1.5 1.5 0 009.5 31h17a1.5 1.5 0 001.5-1.5v-13a1.5 1.5 0 00-1.5-1.5H24"/><path d="M18 22V5M12.5 10.5L18 5l5.500 5.500"/></svg>',
    plus: '<svg viewBox="0 0 36 36" fill="none" stroke="#1f9d8f" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="5" width="26" height="26" rx="6"/><path d="M18 11.500v13M11.500 18h13"/></svg>',
    add: '<svg viewBox="0 0 36 36"><rect x="3" y="9" width="30" height="18" rx="9" fill="#1f9d8f"/><text x="18" y="22.500" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="800" font-size="11" fill="#fff">Add</text></svg>',
    home: '<svg viewBox="0 0 36 36"><rect x="5" y="5" width="26" height="26" rx="7" fill="#2f5d4a"/><circle cx="18" cy="17" r="7" fill="#e8a766"/><ellipse cx="18" cy="20" rx="4" ry="3" fill="#fbe3c4"/><circle cx="15.500" cy="16" r="1.200" fill="#2b2a33"/><circle cx="20.500" cy="16" r="1.200" fill="#2b2a33"/><ellipse cx="18" cy="18.700" rx="1.500" ry="1" fill="#2b2a33"/></svg>',
    dots: '<svg viewBox="0 0 36 36" fill="#1f9d8f"><circle cx="18" cy="8" r="3"/><circle cx="18" cy="18" r="3"/><circle cx="18" cy="28" r="3"/></svg>',
    dotsH: '<svg viewBox="0 0 36 36" fill="#1f9d8f"><circle cx="8" cy="18" r="3"/><circle cx="18" cy="18" r="3"/><circle cx="28" cy="18" r="3"/></svg>',
    install: '<svg viewBox="0 0 36 36" fill="none" stroke="#1f9d8f" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="5" width="24" height="26" rx="5"/><path d="M18 12v10M13.500 18l4.500 4.500 4.500-4.500"/></svg>',
    compass: '<svg viewBox="0 0 36 36" fill="none" stroke="#1f9d8f" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="18" r="13"/><path d="M23.500 12.500l-3.500 8-8 3.500 3.500-8z" fill="#e3f6f3"/></svg>',
    check: '<svg viewBox="0 0 24 24"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>'
  };
  var PAW = '<svg class="hero-art" viewBox="0 0 200 180" aria-hidden="true"><ellipse cx="100" cy="168" rx="62" ry="8" fill="#000" opacity=".07"/><path d="M52 70c-22 6-30 40-12 58 8-2 16-14 18-26z" fill="#b9733a"/><path d="M148 70c22 6 30 40 12 58-8-2-16-14-18-26z" fill="#b9733a"/><circle cx="100" cy="92" r="58" fill="#e8a766"/><ellipse cx="100" cy="116" rx="34" ry="26" fill="#fbe3c4"/><circle cx="78" cy="84" r="9" fill="#2b2a33"/><circle cx="122" cy="84" r="9" fill="#2b2a33"/><circle cx="81" cy="81" r="3" fill="#fff"/><circle cx="125" cy="81" r="3" fill="#fff"/><ellipse cx="100" cy="104" rx="11" ry="8" fill="#2b2a33"/><path d="M100 112v8m0 0c-6 8-18 6-20-2m20 2c6 8 18 6 20-2" stroke="#2b2a33" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M96 126c0 14 8 22 8 22s8-8 8-22z" fill="#ff7a8a" transform="translate(-4 -2)"/></svg>';

  /* ---------- views ---------- */
  var cur = "", curArgs = [];
  var VIEWS = {};

  /* "For [Name]" box: time window, age-track note, and the quiz tips linked to this day */
  function dayTips(n) {
    var p = S.plan || {}, out = [], pr = PLAN.PROFILES[p.problem];
    if (focusDays().indexOf(n) >= 0 && pr) out.push(pr.emoji + " " + pr.trap);
    var D = PLAN.DAYS, on = function (k) { return (D[k] || []).indexOf(n) >= 0; }, t;
    ["crate", "bite"].forEach(function (k) { if ((t = tipOf(k, p)) && on(k)) out.push(t.em + " " + t.tip); });
    if ((t = tipOf("spot", p)) && on("spot")) out.push(t.em + " " + t.tip);
    else if (extra("home", p.home) && on("home")) out.push(PLAN.ADAPT.home[p.home].em + " " + PLAN.ADAPT.home[p.home].tip);
    if ((t = tipOf("hours", p)) && on("hours")) out.push(t.em + " " + t.tip);
    else if (extra("alone", p.alone) && on("alone")) out.push(PLAN.ADAPT.alone[p.alone].em + " " + PLAN.ADAPT.alone[p.alone].tip);
    if (extra("size", p.size) && (PLAN.DAYS.size[p.size] || []).indexOf(n) >= 0) out.push(PLAN.ADAPT.size[p.size].em + " " + PLAN.ADAPT.size[p.size].tip);
    return out;
  }
  function forBox(n, withTrack) {
    var p = S.plan || {}, d = dayData(n), tk = track(), trNote = withTrack ? d.tracks[tk] || "" : "", tips = dayTips(n), h = "";
    var tm = timeValue(p.time) ? (TIMES[p.time] ? TIMES[p.time][0] + " Best in your " + TIMES[p.time][1] : "Daily practice budget: " + timeLabel(p.time)) + "." : "";
    if (!tm && !trNote && !tips.length) return "";
    h += '<div class="forbox"><b class="forh">For ' + esc(p.name || "your dog") + "</b>";
    if (tm) h += '<p class="fortime">' + esc(tm) + "</p>";
    if (trNote) h += '<p><b>' + (p.age === "adult" ? "Track C pace" : esc(TRACKS[tk].name.split(" \u00b7 ")[0])) + ":</b> " + trNote + "</p>";
    tips.forEach(function (t) { h += "<p>" + esc(t) + "</p>"; });
    return h + "</div>";
  }
  function dayCard(n, isToday) {
    var d = dayData(n), done = !!S.done[n], ch = S.checks[n] || [], L = DAY2LESSON[n], les = LESSONS[L - 1];
    var tk = track(), trNote = d.tracks[tk] || "";
    var isFocus = focusDays().indexOf(n) >= 0;
    var h = '<div class="card"><div class="dayhead"><div class="daybadge' + (done ? " done" : "") + '"><div><small>Day</small><b>' + n + '</b></div></div><div><span class="pill">Week ' + d.week + " \u00b7 " + esc(CONTENT.weeks[d.week]) + "</span>" + (isFocus ? ' <span class="pill sun">\u2605 Focus for you</span>' : "") + (done ? ' <span class="pill brand">Done</span>' : "") + "<h2 style=\"margin:4px 0 0\">" + esc(d.title) + "</h2></div></div>";
    if (S.repeats[n]) h += '<p class="small" style="margin-top:10px">You\u2019ve repeated this day ' + S.repeats[n] + "\u00d7. Repeating is how it sticks. No deadline.</p>";
    var fb = forBox(n, true);
    h += '<div class="sect"><h3><span class="ic">\ud83c\udfaf</span>Today\u2019s goal</h3><p>' + esc(d.goal) + "</p></div>";
    if (fb) h += fb;
    h += '<div class="sect"><h3><span class="ic">\ud83d\udc15</span>Main exercise: ' + esc(d.exerciseTitle) + '</h3><div class="rich">' + d.exercise + "</div>";
    if (trNote && !fb) h += '<div class="track"><b>' + (S.plan && S.plan.age === "adult" ? "Track C pace" : esc(TRACKS[tk].name.split(" \u00b7 ")[0])) + ":</b> " + trNote + "</div>";
    h += "</div>";
    h += '<div class="sect"><h3><span class="ic">\u23f1\ufe0f</span>2-minute routine: ' + esc(d.routineTitle) + '</h3><div class="rich">' + d.routine + "</div></div>";
    h += '<div class="sect warn"><h3><span class="ic">\u26a0\ufe0f</span>Mistake to skip</h3><div class="rich">' + d.mistake + "</div></div>";
    h += '<div class="sect"><h3><span class="ic">\u2705</span>' + esc(d.checkinTitle === "Quick check-in" ? "Quick check-in" : "Check-in: " + d.checkinTitle) + '</h3><ul class="checks" id="checks">';
    d.checkin.forEach(function (c, i) { h += '<li><label><input type="checkbox" data-i="' + i + '"' + (ch[i] ? " checked" : "") + '><span class="box">' + IC.check + "</span><span>" + c + "</span></label></li>"; });
    h += '</ul><div class="rich">' + (d.checkinNote || "") + "</div></div>";
    if (d.next) h += '<div class="sect"><h3><span class="ic">\ud83c\udf1f</span>What\u2019s next?</h3><div class="rich">' + d.next + "</div></div>";
    h += '<p class="small mt">Every puppy learns at their own pace. Repeat a day if it doesn\u2019t click.</p>';
    if (les.file) h += '<a class="btn teal mt" href="#/watch/lesson-' + L + '">\u25b6 Watch Lesson ' + L + ": " + esc(les.t) + "</a>";
    h += '<div class="mt">';
    if (!done) h += '<button class="btn" id="doneBtn" type="button">Mark Day ' + n + " complete \u2713</button>";
    else h += '<div class="card tint" style="margin:0"><b>Day ' + n + ' is done. Nice work!</b><p class="small">' + (n < 21 ? "Ready when you are, no rush." : "You finished the whole plan.") + "</p></div>" + (n < 21 ? '<a class="btn mt" href="#/day/' + (n + 1) + '">Go to Day ' + (n + 1) + " \u2192</a>" : '<a class="btn mt" href="#/certificate">\ud83c\udf89 Get the certificate</a>');
    h += '<button class="btn ghost" id="repBtn" type="button">\u21bb Repeat this day</button></div></div>';
    return h;
  }
  function bindDay(n) {
    $$("#checks input").forEach(function (el) {
      el.addEventListener("change", function () { var a = S.checks[n] || []; a[+el.dataset.i] = el.checked; S.checks[n] = a; save(); if (el.checked) { activity(); updateBars(); } });
    });
    var db = $("#doneBtn"); if (db) db.addEventListener("click", function () {
      S.done[n] = Date.now(); if (S.current === n) S.current = Math.min(21, n + 1); activity(); save();
      toast(n === 21 ? "21 days complete! \ud83c\udf89" : "Day " + n + " complete \ud83c\udf89"); render();
      window.scrollTo(0, 0);
    });
    var sb = $("#startBtn"); if (sb) sb.addEventListener("click", function () { $("#exBody").hidden = false; sb.hidden = true; var d2 = $("#doneBtn"); if (d2) d2.hidden = false; $("#exBody").scrollIntoView({ block: "start" }); window.scrollBy(0, -70); });
    var rb = $("#repBtn"); if (rb) rb.addEventListener("click", function () {
      delete S.done[n]; S.checks[n] = []; S.repeats[n] = (S.repeats[n] || 0) + 1; S.current = n; activity(); save();
      toast("Repeating Day " + n + ". No rush."); render(); window.scrollTo(0, 0);
    });
  }

  /* Today: "Your plan" card built from the quiz answers (profile, age track, focus, home/routine/size/time tips) */
  function yourPlanCard(p, f, pr, tk) {
    var prof = PLAN.PROFILES[p.problem], h = '<div class="card yourplan"><span class="pill sun">\u2605 Your plan</span>';
    h += "<h2>" + esc(p.name ? "Built for " + p.name : "Built for your dog") + "</h2>";
    if (prof) h += '<p class="yp-prof">' + prof.emoji + " <b>" + esc(prof.name) + "</b> \u00b7 " + esc(prof.tag) + "</p>";
    h += '<ul class="yp-list">';
    h += "<li><b>" + esc(tk.name) + ":</b> " + esc(tk.pic) + " Sessions: " + esc(tk.sess) + ". Watch for: " + esc(tk.watch) + ".</li>";
    h += "<li><b>Main focus, " + esc(pr.short.toLowerCase()) + ":</b> " + esc(f.text) + "</li>";
    EXTRA_KEYS.forEach(function (k) { var o = tipOf(k, p); if (o) h += "<li><b>" + o.em + " " + esc(o.t) + ":</b> " + esc(o.tip) + "</li>"; });
    if (p.time && TIMES[p.time]) h += "<li><b>" + TIMES[p.time][0] + " Your " + esc(TIMES[p.time][1]) + ":</b> " + esc(TIMES[p.time][2]) + "</li>";
    else if (timeValue(p.time)) h += "<li><b>Your daily routine:</b> " + timeLabel(p.time) + ". Break it into short sessions and stop when your dog needs a rest.</li>";
    h += "</ul>";
    if (p.age === "adult") h += '<p class="small">Your dog is past the puppy stage, so use Track C\u2019s pace. The steps are the same, and a newly adopted dog may simply need more repeats. Skip puppy-only notes like baby teeth.</p>';
    h += '<p class="small"><b>Focus for you:</b> the 21 days stay in the same order, because each day builds on the last. The days marked \u2605 matter most for ' + esc(p.name || "your dog") + ".</p>";
    h += '<div class="chips">';
    f.days.slice().sort(function (a, b) { return a - b; }).forEach(function (dd) { h += '<a class="chip" href="#/day/' + dd + '">\u2605 Day ' + dd + "</a>"; });
    h += '<a class="chip" href="#/guide/' + f.guide + '">\ud83d\udcd8 ' + esc(guideById(f.guide).title) + "</a>";
    h += '<a class="chip" href="#/watch/lesson-' + f.lesson + '">' + (LESSONS[f.lesson - 1].file ? "▶ " : "") + 'Lesson ' + f.lesson + "</a>";
    if (f.lesson2 && LESSONS[f.lesson2 - 1].file) h += '<a class="chip" href="#/watch/lesson-' + f.lesson2 + '">▶ Lesson ' + f.lesson2 + '</a>';
    if (f.sos) h += '<a class="chip" href="#/sos">\ud83c\udd98 SOS help</a>';
    return h + "</div></div>";
  }
  VIEWS.today = function () {
    var p = S.plan, n = S.current || 1, f = FOCUS[p.problem], pr = probObj(p.problem), a = ageObj(p.age), tk = TRACKS[a.tr];
    var d = dayData(n), done = !!S.done[n], ch = S.checks[n] || [], L = DAY2LESSON[n], les = LESSONS[L - 1], tkk = track(), trNote = d.tracks[tkk] || "";
    var pct = Math.round(nDone() / 21 * 100), circ = 2 * Math.PI * 32;
    var h = '<div class="hello"><div class="ring"><svg viewBox="0 0 76 76"><circle cx="38" cy="38" r="32" fill="none" stroke="#f3e6d4" stroke-width="8"/><circle cx="38" cy="38" r="32" fill="none" stroke="#ff7a3d" stroke-width="8" stroke-linecap="round" stroke-dasharray="' + circ.toFixed(1) + '" stroke-dashoffset="' + (circ * (1 - pct / 100)).toFixed(1) + '"/></svg><b>' + nDone() + '<small style="font-size:.6rem;font-weight:700;color:#6b6877">/21</small></b></div><div><h1>' + esc(p.name ? "Hi, " + p.name + "\u2019s human!" : "Hi there!") + "</h1><p>" + (nDone() >= 21 ? "All 21 days done. Amazing." : "Day " + n + " of 21. No deadlines.") + "</p></div></div>";
    /* the one thing to do */
    h += '<div class="card donow"><span class="pill brand">' + (done ? "Today is done" : "Do this now") + '</span><div class="dayhead mt"><div class="daybadge' + (done ? " done" : "") + '"><div><small>Day</small><b>' + n + '</b></div></div><div><h2 style="margin:0">' + esc(d.title) + "</h2></div></div>";
    if (S.repeats[n]) h += '<p class="small" style="margin-top:8px">You\u2019ve repeated this day ' + S.repeats[n] + "\u00d7. Repeating is how it sticks.</p>";
    h += '<p class="goal">\ud83c\udfaf ' + esc(d.goal) + "</p>";
    h += forBox(n, false);
    h += '<h3 class="exh">\ud83d\udc15 ' + esc(d.exerciseTitle) + '</h3><p class="small">Short sessions, about ' + esc(tk.sess) + " each.</p>";
    if (!done) {
      h += '<div id="exBody" hidden><div class="rich">' + d.exercise + "</div>" + (trNote ? '<div class="track"><b>' + (p.age === "adult" ? "Track C pace" : esc(tk.name.split(" \u00b7 ")[0])) + ":</b> " + trNote + "</div>" : "") + "</div>";
      h += '<button class="btn mt" id="startBtn" type="button">\u25b6 Start Day ' + n + '</button><button class="btn mt" id="doneBtn" type="button" hidden>I did it: mark Day ' + n + " complete \u2713</button>";
    } else {
      h += '<div class="card tint" style="margin:12px 0 0;box-shadow:none"><b>Day ' + n + ' is done. Nice work!</b><p class="small">' + (n < 21 ? "Ready when you are, no rush." : "You finished the whole plan.") + "</p></div>" + (n < 21 ? '<a class="btn mt" href="#/day/' + (n + 1) + '">Go to Day ' + (n + 1) + " \u2192</a>" : '<a class="btn mt" href="#/certificate">\ud83c\udf89 Get the certificate</a>');
    }
    if (les.file) h += '<a class="btn ghost mt" href="#/watch/lesson-' + L + '">\u25b6 Watch Lesson ' + L + ": " + esc(les.t) + "</a>";
    h += "</div>";
    h += '<div class="card rose slim"><b>\ud83c\udd98 Something happening right now?</b>' + sosBar() + "</div>";
    /* everything else, folded away */
    h += yourPlanCard(p, f, pr, tk);
    h += '<h2 class="mt2 more-h">More for today</h2>';
    h += "<details><summary>\u23f1\ufe0f 2-minute routine: " + esc(d.routineTitle) + '</summary><div class="rich">' + d.routine + "</div></details>";
    h += '<details><summary>\u26a0\ufe0f Mistake to skip</summary><div class="rich">' + d.mistake + "</div></details>";
    h += "<details><summary>\u2705 " + esc(d.checkinTitle === "Quick check-in" ? "Quick check-in" : "Check-in: " + d.checkinTitle) + '</summary><div class="rich"><ul class="checks" id="checks">';
    d.checkin.forEach(function (c, i) { h += '<li><label><input type="checkbox" data-i="' + i + '"' + (ch[i] ? " checked" : "") + '><span class="box">' + IC.check + "</span><span>" + c + "</span></label></li>"; });
    h += "</ul>" + (d.checkinNote || "") + "</div></details>";
    if (d.next) h += "<details><summary>\ud83c\udf1f What\u2019s next?</summary><div class=\"rich\">" + d.next + "</div></details>";
    h += '<details><summary>\ud83d\udcca My progress</summary><div class="rich"><div class="stats"><div class="stat"><b>' + nDone() + "</b><span>days done</span></div><div class=\"stat\"><b>" + streak() + "</b><span>day streak</span></div><div class=\"stat\"><b>" + Object.keys(S.repeats).reduce(function (t, k) { return t + S.repeats[k]; }, 0) + "</b><span>repeats</span></div></div></div></details>";
    h += '<p class="small center mt2">Every puppy learns at their own pace. Repeat a day if it doesn\u2019t click.</p>';
    h += '<p class="center"><a class="linkbtn" href="#/days">See all 21 days</a>' + '<button class="linkbtn" id="repBtn" type="button">\u21bb Repeat this day</button></p>';
    return { title: "Lantern Pup", tab: "today", html: h, after: function () { bindDay(n); } };
  };
  function sosBar() {
    var h = '<div class="sosbar">';
    SOSV.forEach(function (s) { h += '<a href="#/watch/' + s.route + '"><span>' + s.em + '</span>' + esc(s.short) + '<em>' + (s.file ? "Watch" : "Read steps") + '</em></a>'; });
    return h + "</div>";
  }
  VIEWS.day = function (n) {
    n = +n; if (!(n >= 1 && n <= 21)) return VIEWS.days();
    return { title: "Day " + n, tab: "today", back: "#/days", html: dayCard(n), after: function () { bindDay(n); } };
  };
  VIEWS.days = function () {
    var fd = focusDays(), h = "<h1>Your 21 days</h1><p class=\"small\">Open any day, any time. Follow the plan in order or jump to what you need. There are no locks and no deadlines.</p><div class=\"weeks\">";
    [1, 2, 3].forEach(function (w) {
      h += "<h2>Week " + w + ": " + esc(CONTENT.weeks[w]) + '</h2><div class="grid">';
      for (var n = (w - 1) * 7 + 1; n <= w * 7; n++) {
        h += '<a class="tile' + (S.done[n] ? " done" : "") + (n === S.current ? " cur" : "") + '" href="#/day/' + n + '" aria-label="Day ' + n + (S.done[n] ? ", done" : "") + '">' + (S.done[n] ? IC.check.replace("<svg", '<svg style="width:22px;height:22px;stroke:#fff;fill:none;stroke-width:3.4;stroke-linecap:round;stroke-linejoin:round"') : n) + (fd.indexOf(n) >= 0 ? '<span class="st">\u2605</span>' : "") + (S.repeats[n] ? '<span class="rp">\u21bb' + S.repeats[n] + "</span>" : "") + "</a>";
      }
      h += "</div>";
    });
    h += '</div><div class="legend"><span>\u2713 done</span><span>\u2605 your focus</span><span>\u21bb repeated</span><span>orange ring = where you are</span></div>';
    var cert = S.done[21];
    h += '<div class="card ' + (cert ? "tint" : "") + '"><h3>\ud83c\udf93 Certificate</h3><p class="small">' + (cert ? "Day 21 is done. Your certificate is ready." : "Finish Day 21 to unlock your certificate. It\u2019s waiting for you whenever you get there.") + '</p><a class="btn ' + (cert ? "" : "ghost") + ' mt" href="#/certificate">' + (cert ? "Make the certificate" : "See the certificate") + "</a></div>";
    return { title: "All 21 days", tab: "today", html: h };
  };

  function mediaCard(it) {
    var label = it.n ? "Lesson " + it.n : it.page ? "Bonus" : "SOS";
    var art = it.poster ? '<img src="' + it.poster + '" alt="" loading="lazy">' : (it.em || it.n || "▶");
    var play = it.file ? '<div class="play"><i><svg viewBox="0 0 10 10"><path d="M1 0l9 5-9 5z"/></svg></i></div>' : "";
    return '<a class="lesson" href="#/watch/' + it.route + '"><div class="th' + (it.poster ? "" : " ph") + '">' + art + play +
      '</div><div class="tx"><div class="meta"><span class="pill">' + label + " · " + (it.file ? esc(it.dur || "Video") : "Read steps") + "</span>" +
      (it.file && S.watched[it.route] ? '<span class="pill sun">Watched</span>' : "") + "</div><b>" + esc(it.t) + '</b><span class="small">' +
      (it.days ? esc(it.days) + " · " : "") + esc(it.d) + "</span></div></a>";
  }
  VIEWS.lessons = function () {
    var h = '<h1>Lessons</h1><p class="small">Watch Hannah’s videos or open the written steps for your day.</p>';
    h += '<h2 class="mt2">SOS · Quick help</h2>' + SOSV.map(mediaCard).join("");
    h += '<h2 class="mt2">The 10 lessons</h2>' + LESSONS.map(mediaCard).join("");
    var clips = BONUS.filter(function (it) { return it.file; });
    if (clips.length) h += '<h2 class="mt2">More from Hannah</h2>' + clips.map(mediaCard).join("");
    return { title:"Lessons", tab:"lessons", html:h };
  };
  VIEWS.sos = function () { return {title:"SOS help",tab:"lessons",back:"#/lessons",html:"<h1>Quick help</h1>" + SOSV.map(mediaCard).join("")}; };
  VIEWS.watch = function (id) {
    var it = library[id];
    if (!it) return VIEWS.lessons();
    var h = "";
    if (it.file) {
      h += '<div class="player"><video id="vid" src="' + it.file + '" controls playsinline preload="metadata"' +
        (it.poster ? ' poster="' + it.poster + '"' : "") + ' aria-label="' + esc(it.t) + '"></video></div>' +
        '<div class="clip-error mt" id="clipError" role="status" hidden>Check your connection or use the written guide below.<button type="button" id="retryClip" class="btn ghost">Try again</button></div>';
    }
    h += '<h1 class="mt">' + esc(it.t) + '</h1><p class="mt">' + esc(it.d) + "</p>";
    if (it.n) {
      var ds = Object.keys(DAY2LESSON).map(Number).filter(function (d) {
        return DAY2LESSON[d] === it.n || (it.n === 2 && d === 1) || (it.n === 5 && d === 4);
      });
      h += '<div class="card"><h3>Practice with your dog</h3><div class="chips">' + ds.map(function (d) {
        return '<a class="chip" href="#/day/' + d + '">Day ' + d + "</a>";
      }).join("") + "</div></div>";
      if (!it.file) {
        var day = dayData(ds[0]);
        h += '<div class="card"><h3>' + esc(day.exerciseTitle) + '</h3><div class="rich">' + day.exercise + '</div></div>';
      }
      var nx = LESSONS[it.n];
      if (nx) h += '<a class="btn ghost mt" href="#/watch/' + nx.route + '">Next: Lesson ' + nx.n + ' →</a>';
    } else if (it.page) {
      h += '<a class="btn ghost mt" href="#/' + it.page + '">Open the written guide</a>';
    } else {
      var guides = { pee:"troubleshoot", night:"night", bite:"biting" };
      var tips = { pee:"Take your dog to the usual potty spot. Reward them right after they finish. Clean up calmly.", bite:"Hold still, offer a toy and praise your dog for taking it. If teeth touch skin again, pause the game.", night:"Check for a potty break first. Keep the lights low, skip play and settle back down quietly." };
      h += '<div class="card"><h3>What to do now</h3><p>' + tips[it.id] + '</p><a class="btn ghost mt" href="#/guide/' + guides[it.id] + '">Open the guide</a></div>';
      h += '<p class="small mt">If your dog seems unwell or in pain, call your vet.</p>';
    }
    return { title:it.n ? "Lesson " + it.n : it.page ? "Bonus" : "SOS help", tab:"lessons", back:"#/" + (it.page || "lessons"), html:h, after:function () {
      var v = $("#vid"); if (!v) return;
      var box = $("#clipError");
      function failed() { v.parentElement.hidden = true; box.hidden = false; }
      v.addEventListener("error",failed);
      if (v.error) failed();
      $("#retryClip").onclick = function () { box.hidden = true; v.parentElement.hidden = false; v.load(); };
      function mark() { if (!S.watched[id]) { S.watched[id] = 1; save(); toast("Watched ✓"); updateBars(); } }
      v.addEventListener("ended",mark);
      v.addEventListener("timeupdate",function () { if (v.duration && v.currentTime / v.duration > 0.9) mark(); });
    }};
  };

  function gearCategories() {
    var groups = {};
    PRODUCTS.cats.forEach(function (c) { groups[c.id] = c; });
    var food = groups.food, gear = groups.gear;
    function group(id, title, emoji, intro, items) {
      return {id:id,title:title,emoji:emoji,intro:intro,items:items,tips:[]};
    }
    function bowl(it) { return /\bbowl/i.test(it.name); }
    function chew(it) { return /KONG|chew toy/i.test(it.name); }
    return [
      Object.assign({},food,{title:"Food",items:food.items.filter(function (it) { return !bowl(it); })}),
      groups.treats,
      group("bowls","Bowls","🥣","Pick a size and shape that suit your dog.",food.items.filter(bowl).concat([
        {name:"Collapsible travel bowl",age:"All ages",for:"Water breaks on walks and day trips.",why:"Look for a stable base and a bowl that opens easily and rinses clean."}
      ])),
      group("chews","Chew toys","🦷","Choose the right size, supervise play and replace worn toys.",gear.items.filter(chew)),
      Object.assign({},gear,{items:[
        {name:"Training treat pouch",age:"All ages",for:"Keeping rewards handy while you practice.",why:"A washable pouch you can open with one hand makes it easier to reward the right moment."}
      ].concat(gear.items.filter(function (it) { return !chew(it); }))}),
      groups.cleanup
    ];
  }
  function amazonLink(it) {
    var value = (C.AMAZON_LINKS || {})[it.name];
    if (!value) return "";
    try {
      var url = new URL(value);
      return url.protocol === "https:" && /^(www\.)?(amazon\.com|amzn\.to)$/.test(url.hostname) && !url.username && !url.password ? url.href : "";
    } catch (e) { return ""; }
  }
  VIEWS.products = function (cat) {
    var adult = S.plan.age === "adult", categories = gearCategories();
    var sponsored = categories.some(function (c) { return c.items.some(amazonLink); });
    var h = '<h1>Recommended Gear</h1><p class="mt">Everyday picks for puppies and young adult dogs. Start with what fits your routine.</p>' + bonusLink("gear");
    h += '<p class="small mt">' + (sponsored ? "As an Amazon Associate I earn from qualifying purchases." : esc(PRODUCTS.note)) + '</p>';
    h += '<nav class="gear-nav" aria-label="Gear categories">' + categories.map(function (c) {
      return '<a class="chip" href="#/products/' + c.id + '"' + (cat === c.id ? ' aria-current="location"' : "") + '>' + c.emoji + ' ' + esc(c.title) + '</a>';
    }).join("") + "</nav>";
    categories.forEach(function (c) {
      h += '<section class="gear-section" id="cat-' + c.id + '"><h2 class="mt2">' + c.emoji + " " + esc(c.title) + '</h2><p class="small">' + esc(c.intro) + "</p>";
      c.items.forEach(function (it) {
        var affiliate = amazonLink(it);
        var url = affiliate || it.url;
        var fit = it.age === "All ages" || (adult ? it.age !== "Puppy" : it.age !== "Past the puppy stage");
        h += '<div class="card prod"><div class="meta"><span class="pill">' + esc(it.age === "All ages" ? "Puppies & young dogs" : it.age) + '</span>' +
          (fit ? ' <span class="pill gray">Age match</span>' : "") + '</div><h3 style="margin-top:8px">' + esc(it.name) + '</h3><div class="for"><b>What it’s for</b>' + esc(it.for) + '</div><p class="why">' + esc(it.why) + '</p>';
        if (url) h += '<a class="lnk" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer' + (affiliate ? " sponsored" : "") + '">View on ' + (affiliate ? "Amazon" : esc(it.retailer)) + " ↗</a>";
        h += "</div>";
      });
      if (c.tips.length) {
      h += '<details><summary>Tips for ' + esc(c.title.toLowerCase()) + '</summary><div class="rich"><ul>' + c.tips.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>" + (c.adult ? '<p class="small" style="margin-top:8px">' + esc(c.adult) + "</p>" : "") + (c.vet ? '<p class="small" style="margin-top:8px">' + esc(c.vet) + "</p>" : "") + "</div></details>";
      }
      h += "</section>";
    });
    h += '<p class="small mt2">' + esc(PRODUCTS.disclaimer) + '</p>';
    return {title:"Recommended Gear",tab:"products",html:h,after:function () {
      var target = cat && document.getElementById("cat-" + cat);
      if (target) target.scrollIntoView();
    }};
  };
  VIEWS.gear = VIEWS.products;

  /* ---------- guides, family, certificate, more ---------- */
  function guideById(id) { for (var i = 0; i < CONTENT.guides.length; i++) if (CONTENT.guides[i].id === id) return CONTENT.guides[i]; return CONTENT.guides[2]; }
  VIEWS.guides = function () {
    var h = "<h1>Quick guides</h1><p class=\"small\">From your kit. Open one when you need it.</p><ul class=\"menu\">";
    CONTENT.guides.forEach(function (g) { h += '<li><a href="#/guide/' + g.id + '"><span class="em">' + g.emoji + "</span><span>" + esc(g.title) + "</span><span class=\"go\">\u203a</span></a></li>"; });
    h += '<li><a href="#/tracks"><span class="em">\ud83d\udccf</span><span>Age tracks A, B and C</span><span class="go">\u203a</span></a></li></ul>';
    return { title: "Quick guides", tab: "more", back: "#/more", html: h };
  };
  VIEWS.guide = function (id) {
    var g = guideById(id), h = "<h1>" + g.emoji + " " + esc(g.title) + '</h1><div class="rich mt">' + g.intro + "</div>";
    g.parts.forEach(function (pt, i) { h += "<details" + (g.id !== "troubleshoot" && i === 0 ? " open" : "") + "><summary>" + esc(pt.t) + '</summary><div class="rich">' + pt.h + "</div></details>"; });
    h += '<p class="small mt2">General educational information, not veterinary advice. If something changes suddenly or your dog seems unwell, call your vet.</p>';
    return { title: g.title, tab: "more", back: "#/guides", html: h };
  };
  VIEWS.tracks = function () {
    var tk = track(), h = "<h1>Age tracks</h1><p class=\"small\">Same exercises for everyone. How you do them changes with age.</p><div class=\"card\"><div class=\"rich\">" + CONTENT.tracksTable + "</div></div>";
    h += '<div class="card tint"><b>Your dog: ' + esc(S.plan.age === "adult" ? "Past the puppy stage, Track C pace" : TRACKS[tk].name) + "</b></div>";
    return { title: "Age tracks", tab: "more", back: "#/guides", html: h };
  };
  VIEWS.family = function () {
    var h = '<h1>\ud83d\udc6a Family bonus</h1><p style="margin-top:6px">Same words, same rules, from everyone in the house. That\u2019s what helps a dog learn.</p>' +
      '<div class="card"><h3>Our House Rules for ' + esc(S.plan.name || "the dog") + '</h3><div class="rich"><ul><li>Pick your house words together (Yes!, Go potty, Come, Sit, Down, Leave it, Trade, Okay!).</li><li>Five simple rules for everyone.</li><li>A short \u201cwe never\u2026\u201d list.</li></ul></div><a class="btn mt" href="bonus/house-rules.pdf" target="_blank" rel="noopener">Open the house rules (PDF)</a><p class="small mt">Print it, fill it in together and put it on the fridge. On iPhone, tap Share in the PDF viewer to print or save it.</p></div>' +
      bonusLink("family");
    return { title: "Family bonus", tab: "more", back: "#/more", html: h };
  };
  function certImage(name, dateText) {
    var W = 1650, H = 1275, cv = document.createElement("canvas"); cv.width = W; cv.height = H; var g = cv.getContext("2d");
    var load = (document.fonts && document.fonts.load) ? Promise.all([document.fonts.load("800 80px Outfit"), document.fonts.load("700 30px Nunito")]).catch(function () {}) : Promise.resolve();
    return load.then(function () {
      var gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, "#fff8ef"); gr.addColorStop(1, "#e9f8f5"); g.fillStyle = "#fff"; g.fillRect(0, 0, W, H);
      function rr(x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
      rr(75, 75, W - 150, H - 150, 40); g.fillStyle = gr; g.fill(); g.strokeStyle = "#1f9d8f"; g.lineWidth = 6; g.stroke(); rr(95, 95, W - 190, H - 190, 30); g.lineWidth = 2; g.stroke();
      g.textAlign = "center"; g.textBaseline = "alphabetic";
      g.fillStyle = "#1f9d8f"; g.font = "800 46px Outfit, sans-serif"; g.fillText("\ud83d\udc3e Lantern Pup", W / 2, 240);
      g.fillStyle = "#6b6877"; g.font = "700 28px Nunito, sans-serif"; if ("letterSpacing" in g) g.letterSpacing = "8px"; g.fillText("CERTIFICATE OF", W / 2, 320); if ("letterSpacing" in g) g.letterSpacing = "0px";
      g.fillStyle = "#ff7a3d"; g.font = "800 112px Outfit, sans-serif"; g.fillText("21 Days Completed", W / 2, 460);
      g.fillStyle = "#2b2a33"; g.font = "600 36px Nunito, sans-serif"; g.fillText("This certifies that", W / 2, 560);
      var nm = name || "Your Dog", fs = 140; g.font = "800 " + fs + "px Outfit, sans-serif"; while (g.measureText(nm).width > 1100 && fs > 50) { fs -= 6; g.font = "800 " + fs + "px Outfit, sans-serif"; }
      g.fillStyle = "#2b2a33"; g.fillText(nm, W / 2, 700); g.strokeStyle = "#f0e2d0"; g.lineWidth = 4; g.beginPath(); g.moveTo(W / 2 - 560, 735); g.lineTo(W / 2 + 560, 735); g.stroke();
      g.font = "600 36px Nunito, sans-serif"; g.fillText("and their human showed up, one small step a day, and finished", W / 2, 830);
      g.font = "800 44px Outfit, sans-serif"; g.fillText("The 21-Day Puppy Plan", W / 2, 900);
      g.fillStyle = "#6b6877"; g.font = "600 32px Nunito, sans-serif"; g.fillText("Completed on " + dateText, W / 2, 990);
      g.font = "600 28px Nunito, sans-serif"; g.fillText("Every dog learns at their own pace. Keep the 2-minute routines going.", W / 2, 1110);
      return cv.toDataURL("image/png");
    });
  }
  VIEWS.certificate = function () {
    if (!S.done[21]) {
      var h = '<h1>\ud83c\udf93 Certificate</h1><div class="card center"><div class="bigok">\ud83d\udd12</div><h2>Unlocks when Day 21 is done</h2><p>You\u2019re at ' + nDone() + ' of 21. There\u2019s no deadline. Take the days you need, and repeat any day that needs it.</p><a class="btn mt" href="#/today">Back to today\u2019s card</a></div>';
      return { title: "Certificate", tab: "more", back: "#/more", html: h };
    }
    var h2 = '<h1>\ud83c\udf89 You did it!</h1><p style="margin-top:6px">21 days, done. Check the name and save your certificate.</p><label class="f" for="cname">Name on the certificate</label><input type="text" id="cname" maxlength="20" autocomplete="off" autocapitalize="words" value="' + esc(S.plan.name) + '" placeholder="Your dog\u2019s name"><div class="mt"><img class="certimg" id="certimg" alt="Certificate of 21 days completed" width="1650" height="1275"></div>' +
      '<button class="btn mt" id="certShare" type="button">Save or share the image</button><button class="btn ghost" id="certPrintBtn" type="button">Print / save as PDF</button><p class="small center mt">Tip: you can also press and hold the certificate to save it to Photos.</p>';
    return { title: "Certificate", tab: "more", back: "#/more", html: h2, after: function () {
      var img = $("#certimg"), inp = $("#cname"), url = "";
      var date = new Date(S.done[21]).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
      function draw() { certImage(cleanName(inp.value) || (S.plan.name || ""), date).then(function (u) { url = u; img.src = u; }); }
      inp.addEventListener("input", function () { clearTimeout(draw.t); draw.t = setTimeout(draw, 150); }); draw();
      $("#certShare").addEventListener("click", function () {
        if (!url) return;
        fetch(url).then(function (r) { return r.blob(); }).then(function (b) {
          var f = new File([b], "21-days-certificate.png", { type: "image/png" });
          if (navigator.canShare && navigator.canShare({ files: [f] })) return navigator.share({ files: [f], title: "21 Days Completed" });
          var a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "21-days-certificate.png"; document.body.appendChild(a); a.click(); a.remove(); toast("If nothing saved, press and hold the certificate.");
        }).catch(function () {});
      });
      $("#certPrintBtn").addEventListener("click", function () { if (!url) return; $("#certPrint").innerHTML = '<img alt="" src="' + url + '">'; setTimeout(function () { window.print(); }, 60); });
    } };
  };

  VIEWS.more = function () {
    var p = S.plan, a = ageObj(p.age), pr = probObj(p.problem), inst = isStandalone();
    function it(href, em, t, s) { return '<li><a href="' + href + '"><span class="em">' + em + "</span><span>" + t + (s ? "<small>" + s + "</small>" : "") + '</span><span class="go">\u203a</span></a></li>'; }
    var h = '<h1>More</h1><ul class="menu">' +
      it("#/days", "\ud83d\uddd3\ufe0f", "All 21 days", nDone() + " of 21 done") +
      it("#/products", "🎒", "Recommended Gear", "Food, rewards, bowls and walking essentials") +
      it("#/family", "\ud83d\udc6a", "Family bonus", "House rules sheet") +
      it("#/guides", "\ud83d\udcd8", "Quick guides", "Biting, night and crate, 15 common problems") +
      it("#/certificate", "\ud83c\udf93", "Certificate", S.done[21] ? "Ready. Make yours" : "Unlocks when Day 21 is done") +
      it("#/install", "\ud83d\udcf2", inst ? "Installed on this device \u2713" : "Install on your phone", inst ? "You\u2019re using the app" : "Add to Home Screen \u00b7 10 seconds, no App Store") +
      "</ul>" +
      '<div class="card"><h3>My plan</h3><p>' + esc(p.name || "Your dog") + " \u00b7 " + esc(a.t) + " \u00b7 " + esc(pr.short) + '</p><a class="btn ghost mt" href="#/setup">Change my plan</a><p class="small mt">Plan code: <span class="code">' + esc(planCode()) + '</span></p></div>' +
      '<div class="card"><h3>Reset</h3><p class="small">Clears your check-offs and streak on this phone. Your plan stays.</p><button class="btn ghost mt" id="reset" type="button">Reset my progress</button></div>' +
      '<p class="small center mt2">Lantern Pup \u00b7 The 21-Day Puppy Plan \u00b7 v' + esc(C.VERSION) + '<br>General educational information, not veterinary advice.</p>' +
      (C.SUPPORT_EMAIL ? '<p class="center"><a class="linkbtn" href="mailto:' + esc(C.SUPPORT_EMAIL) + '">Contact support</a></p>' : "");
    return { title: "More", tab: "more", html: h, after: function () {
      $("#reset").addEventListener("click", function () { if (confirm("Reset all your check-offs and your streak on this phone?")) { S.done = {}; S.checks = {}; S.repeats = {}; S.activity = []; S.best = 0; S.current = 1; save(); toast("Progress reset"); render(); } });
    } };
  };

  /* ---------- setup ---------- */
  VIEWS.setup = function () {
    var p = S.plan || {}, editing = !!S.plan, sel = { age: p.age || "", problem: p.problem || "" };
    var h = "<h1>" + (editing ? "Your plan" : "Let\u2019s set up your plan") + '</h1><p class="small">Takes 20 seconds. You can change it any time.</p>';
    if (S.imported && !editing) h += "";
    h += '<label class="f" for="sName">Your dog\u2019s name</label><input type="text" id="sName" maxlength="30" autocomplete="off" autocapitalize="words" placeholder="For example, Max" value="' + esc(p.name || "") + '">';
    h += '<fieldset><legend>How old is your dog?</legend><div class="opts" id="sAge">' + AGES.map(function (a) { return '<button type="button" class="opt" data-v="' + a.v + '" aria-pressed="' + (a.v === sel.age) + '"><span class="em">' + a.em + "</span><span>" + a.t + "<small>" + a.s + "</small></span></button>"; }).join("") + "</div></fieldset>";
    h += '<fieldset><legend>What\u2019s making you the most tired right now?</legend><div class="opts" id="sProb">' + PROBS.map(function (x) { return '<button type="button" class="opt" data-v="' + x.v + '" aria-pressed="' + (x.v === sel.problem) + '"><span class="em">' + x.em + "</span><span>" + x.t + "</span></button>"; }).join("") + "</div></fieldset>";
    h += '<label class="f" for="sTime">Daily practice time (optional)</label><select id="sTime"><option value="">No preference</option>' +
      Array.from(new Set(["5","10","15","20","30","morning","midday","evening",timeValue(p.time)])).filter(Boolean).map(function (t) {
        return '<option value="' + t + '"' + (p.time === t ? " selected" : "") + ">" + esc(timeLabel(t)) + "</option>";
      }).join("") + "</select>";
    h += '<p class="small mt">Works for puppies and for dogs past the puppy stage (not senior). Same steps, at your dog\u2019s pace.</p><p class="small" id="err" style="color:#c0392b;margin-top:8px" role="alert"></p><button class="btn mt" id="sGo" type="button">' + (editing ? "Save my plan" : "Set up my plan \u2192") + "</button>";
    if (!editing) h += '<details><summary>I have a plan code</summary><div class="rich" style="padding-bottom:14px"><p class="small">Did the quiz or set up the app in your browser? Paste the code from the \u201cAdd to Home Screen\u201d page.</p><input type="text" id="sCode" placeholder="LP-23-Max" autocomplete="off" autocapitalize="characters"><button class="btn ghost mt" id="sCodeGo" type="button">Use this code</button></div></details>';
    return { title: editing ? "My plan" : "Set up", tab: editing ? "more" : null, back: editing ? "#/more" : null, noTabs: !editing, html: h, after: function () {
      function pick(box, key) { $$(box + " .opt").forEach(function (b) { b.addEventListener("click", function () { sel[key] = b.dataset.v; $$(box + " .opt").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); }); }); }
      pick("#sAge", "age"); pick("#sProb", "problem");
      $("#sGo").addEventListener("click", function () {
        if (!sel.age || !sel.problem) { $("#err").textContent = "Please pick your dog\u2019s age and the main challenge."; return; }
        setPlan({ name: $("#sName").value, age: sel.age, problem: sel.problem, time: $("#sTime").value }); toast(editing ? "Plan saved" : "Your plan is ready \ud83d\udc3e"); go("#/today");
      });
      var cg = $("#sCodeGo"); if (cg) cg.addEventListener("click", function () { var c = parseCode($("#sCode").value); if (!c) { $("#err").textContent = "That code doesn\u2019t look right. It looks like LP-23-Max."; return; } setPlan(c); toast("Plan loaded \ud83d\udc3e"); go("#/today"); });
    } };
  };

  /* ---------- install ---------- */
  function safariNotice() {
    return '<div class="card tint safari-note"><strong>If you don\'t see \'Add to Home Screen\', tap \'Open in Safari\' first</strong><p class="small">In Instagram, Facebook, TikTok, WhatsApp or another app, check the share menu or the three dots. You can also copy your plan link and paste it into Safari.</p></div>';
  }
  function step(n, ico, txt, sm) { return '<li class="step"><span class="n">' + n + '</span><span class="ico">' + ico + "</span><p>" + txt + (sm ? "<small>" + sm + "</small>" : "") + "</p></li>"; }
  var installTab = null;
  VIEWS.install = function () {
    var inst = isStandalone(), os = installTab || (isAndroid ? "android" : "ios"), back = S.plan ? "#/more" : "#/setup";
    var h = '<div class="center">' + PAW + "</div>";
    if (inst) {
      h += '<div class="card tint center"><div class="bigok">\u2705</div><h1>You\u2019re all set!</h1><p>Lantern Pup is installed on this device. Open it from your Home Screen any time.</p></div><a class="btn mt" href="#/today">Continue \u2192</a>';
      return { title: "Install", tab: S.plan ? "more" : null, noTabs: !S.plan, back: back, html: h };
    }
    h += '<h1 class="center">Put Lantern Pup on your Home Screen</h1><p class="center small" style="margin-top:6px">Optional, and takes about 10 seconds. It opens like a real app: one tap, full screen, and your plan works offline. No App Store needed. You can also keep using it right here in the browser.</p>';
    if (os === "ios") h += safariNotice();
    if (inAppBanner) {
      var m = inAppName === "this app" ? "this app\u2019s browser" : inAppName ? inAppName + "\u2019s browser" : (isIOS ? "a browser that" : "a browser that");
      h += '<div class="card rose"><h2>\u26a0\ufe0f First, open this page in ' + (isIOS ? "Safari" : "Chrome") + '</h2><p>' + (inAppName ? "You\u2019re inside " + esc(m) + ", which" : "This browser") + " can\u2019t reliably add apps to your Home Screen.</p><ul class=\"steps\">" +
        (isIOS ? step(1, IC.dotsH, "Tap <b>\u2022\u2022\u2022</b> or <b>Share</b> (or the <b>compass</b> icon at the bottom right)", "") + step(2, IC.compass, "Choose <b>Open in Safari</b>", "Your plan comes with you through the link below.") :
          step(1, IC.dots, "Tap the <b>\u22ee</b> menu at the top right", "") + step(2, IC.compass, "Choose <b>Open in Chrome</b> (or <b>Open in browser</b>)", "")) +
        '</ul><button class="btn ghost mt" id="copyLink" type="button">Copy the link, then paste it in ' + (isIOS ? "Safari" : "Chrome") + "</button></div>";
    }
    h += '<div class="seg" role="tablist"><button type="button" role="tab" data-os="ios" aria-selected="' + (os === "ios") + '">iPhone</button><button type="button" role="tab" data-os="android" aria-selected="' + (os === "android") + '">Android</button></div>';
    if (os === "ios") {
      h += installDemo();
      h += '<ol class="steps">' + step(1, IC.share, "Tap the <b>Share</b> button in Safari", "The square with an arrow. Don\u2019t see it? Tap <b>\u2022\u2022\u2022</b> first.") +
        step(2, IC.plus, "Scroll down and tap <b>Add to Home Screen</b>", "You may need to scroll the menu.") +
        step(3, IC.add, "Tap <b>Add</b> at the top right", "If you see \u201cOpen as Web App\u201d, leave it on.") +
        step(4, IC.home, "Open <b>Lantern Pup</b> from your Home Screen", "Look for the little puppy icon.") + "</ol>";
      if (!inAppBanner) h += '<button class="btn ghost mt" id="copyLink2" type="button">Copy link for Safari</button>';
      if (iosOtherBrowser) h += '<p class="small center mt">You\u2019re using another browser on iPhone. <b>Safari</b> works most reliably for this.</p>';
    } else {
      if (deferredPrompt) h += '<button class="btn mt" id="installNow" type="button">\ud83d\udcf2 Install the app</button><p class="small center mt">or follow the steps below</p>';
      h += '<ol class="steps">' + step(1, IC.dots, "Tap the <b>\u22ee</b> menu at the top right of Chrome", "") +
        step(2, IC.install, "Tap <b>Install app</b> (or <b>Add to Home screen</b>)", "Then tap <b>Install</b>.") +
        step(3, IC.home, "Open <b>Lantern Pup</b> from your Home screen", "Samsung Internet: tap the \u2261 menu, then <b>Add page to</b> \u2192 <b>Home screen</b>.") + "</ol>";
    }
    if (!isIOS && !isAndroid && !inAppName) h += '<p class="small center mt">On a computer? Open this page on your phone for the best experience.</p>';
    if (S.plan) h += '<div class="card"><h3>Your plan code</h3><p class="small">The Home Screen app starts fresh on iPhone. Tap \u201cI have a plan code\u201d there and paste this to skip setup.</p><p class="mt"><span class="code">' + esc(planCode()) + '</span></p></div>';
    var contLabel = S.guideOff ? (S.plan ? "Back to the app" : "Continue in the browser") : "Continue in browser for now";
    h += '<div class="mt2"><button type="button" class="' + (S.guideOff ? "btn ghost" : "linkbtn continue-web") + '" id="continueBrowser">' + contLabel + "</button></div>";
    return { title: "Add to Home Screen", tab: S.plan ? "more" : null, back: back, noTabs: !S.plan, html: h, after: function () {
      $$(".seg button").forEach(function (b) { b.addEventListener("click", function () { installTab = b.dataset.os; render(); }); });
      var ni = $("#installNow"); if (ni) ni.addEventListener("click", function () { deferredPrompt.prompt(); deferredPrompt.userChoice.then(function () { deferredPrompt = null; render(); }); });
      ["#copyLink", "#copyLink2"].forEach(function (id) { var cl = $(id); if (cl) cl.addEventListener("click", function () { copyText(magicLink(), "Link copied. Paste it in " + (isIOS ? "Safari." : "Chrome.")); }); });
      var cb = $("#continueBrowser"); if (cb) cb.addEventListener("click", dismissGuide);
    } };
  };

  /* First open in a browser tab: friendly full-screen install guide, before lesson 1. Never shown in standalone. */
  VIEWS.start = function () {
    var h = '<div class="guide" id="installGuide"><div class="center">' + PAW + "</div>";
    h += '<h1 class="center">Add Lantern Pup to your Home Screen</h1>';
    h += '<p class="center guide-lead">Your daily plans and Hannah\u2019s lessons, one tap away.</p>';
    if (S.plan) h += '<p class="center mt"><b>' + esc(S.plan.name || "Your dog") + ' · ' + esc(ageObj(S.plan.age).t) + ' · ' + esc(probObj(S.plan.problem).short) + '</b>' + (timeValue(S.plan.time) ? '<br>' + esc(timeLabel(S.plan.time)) : "") + "</p>";
    if (isIOS || (!isAndroid && installTab !== "android")) h += safariNotice();
    if (inAppBanner) {
      var m = inAppName === "this app" ? "this app\u2019s browser" : inAppName ? inAppName + "\u2019s browser" : "this browser";
      h += '<div class="card rose"><h2>First, open this in ' + (isIOS ? "Safari" : "Chrome") + "</h2><p>" +
        (inAppName ? "You\u2019re inside " + esc(m) + ", which" : "This browser") + " can\u2019t add apps to your Home Screen.</p><ol class=\"steps\">" +
        (isIOS ? step(1, IC.dotsH, "Tap <b>\u2022\u2022\u2022</b> or <b>Share</b>", "Or the compass icon at the bottom right.") + step(2, IC.compass, "Tap <b>Open in Safari</b>", "Your plan comes with you through the link below.") :
          step(1, IC.dots, "Tap the <b>\u22ee</b> menu at the top right", "") + step(2, IC.compass, "Tap <b>Open in Chrome</b> (or <b>Open in browser</b>)", "")) +
        '</ol><button class="btn ghost mt" id="copyLink" type="button">Copy the link, then paste it in ' + (isIOS ? "Safari" : "Chrome") + "</button></div>";
      if (isIOS) h += '<p class="center small mt">Once Safari opens, add it in 3 taps:</p>';
    }
    if (isIOS) {
      h += installDemo();
      h += '<ol class="steps">' + step(1, IC.share, "Tap the <b>Share</b> button" + (inAppBanner ? " in Safari" : ""), inAppBanner ? "The square with an arrow." : "The square with an arrow at the bottom of Safari.") +
        step(2, IC.plus, "Tap <b>Add to Home Screen</b>", "Scroll the menu if you need to.") +
        step(3, IC.add, "Tap <b>Add</b> at the top right", "Then open the puppy icon on your Home Screen.") + "</ol>";
    } else if (isAndroid) {
      if (deferredPrompt) h += '<button class="btn mt" id="installNow" type="button">\ud83d\udcf2 Install the app</button><p class="small center mt">or add it in two taps:</p>';
      h += '<ol class="steps">' + step(1, IC.dots, "Tap the <b>\u22ee</b> menu at the top right of Chrome", "") +
        step(2, IC.install, "Tap <b>Install app</b> (or <b>Add to Home screen</b>)", "Then tap <b>Install</b>.") +
        step(3, IC.home, "Open <b>Lantern Pup</b> from your Home screen", "") + "</ol>";
    } else {
      h += '<div class="card sun center"><h2>Open this on your phone</h2><p>Add Lantern Pup from Safari or Chrome on your phone so it lives on your Home Screen.</p>';
      h += '<button class="btn ghost mt" id="copyLink" type="button">Copy my plan link</button></div>';
      var deskOs = installTab || "ios";
      h += '<div class="seg" role="tablist"><button type="button" role="tab" data-os="ios" aria-selected="' + (deskOs === "ios") + '">iPhone</button><button type="button" role="tab" data-os="android" aria-selected="' + (deskOs === "android") + '">Android</button></div>';
      if (deskOs === "android") {
        h += '<ol class="steps">' + step(1, IC.dots, "Tap the <b>\u22ee</b> menu at the top right of Chrome", "") +
          step(2, IC.install, "Tap <b>Install app</b> (or <b>Add to Home screen</b>)", "Then tap <b>Install</b>.") + "</ol>";
      } else {
        h += installDemo();
        h += '<ol class="steps">' + step(1, IC.share, "Tap the <b>Share</b> button in Safari", "The square with an arrow.") +
          step(2, IC.plus, "Tap <b>Add to Home Screen</b>", "Scroll the menu if you need to.") +
          step(3, IC.add, "Tap <b>Add</b> at the top right", "") + "</ol>";
      }
    }
    if (S.plan) h += '<div class="card"><h3>Your plan code</h3><p class="small">On iPhone, the Home Screen app starts fresh. Tap \u201cI have a plan code\u201d there and paste this to skip setup.</p><p class="mt"><span class="code">' + esc(planCode()) + '</span></p></div>';
    h += '<button type="button" class="linkbtn continue-web" id="continueBrowser">Continue in browser for now</button></div>';
    return { title: "Add to Home Screen", tab: null, noTabs: true, html: h, after: function () {
      $$(".seg button").forEach(function (b) { b.addEventListener("click", function () { installTab = b.dataset.os; render(); }); });
      var ni = $("#installNow"); if (ni) ni.addEventListener("click", function () { deferredPrompt.prompt(); deferredPrompt.userChoice.then(function () { deferredPrompt = null; render(); }); });
      var cl = $("#copyLink"); if (cl) cl.addEventListener("click", function () { copyText(magicLink(), "Link copied. Paste it in " + (isIOS ? "Safari." : "Chrome.")); });
      var cb = $("#continueBrowser"); if (cb) cb.addEventListener("click", dismissGuide);
    } };
  };

  /* ---------- router ---------- */
  function go(h) { if (location.hash === h) render(); else location.hash = h; }
  function parse() { var m = /^#\/([^\/]*)\/?(.*)$/.exec(location.hash || ""); return m ? [m[1] || "today", decodeURIComponent(m[2] || "")] : ["today", ""]; }
  function render() {
    var r = parse(), name = r[0], arg = r[1];
    if (!VIEWS[name]) name = "today";
    if (!S.plan && name !== "setup" && name !== "install" && name !== "start") name = "setup";
    if (wantsGuide() && name !== "install") name = "start";
    cur = name;
    var v = VIEWS[name](arg); curArgs = [arg];
    var main = $("#view"); main.innerHTML = v.html;
    document.title = (v.title && v.title !== "Lantern Pup" ? v.title + " \u00b7 " : "") + "Lantern Pup";
    $("#topTitle").textContent = v.title || "Lantern Pup";
    var back = $("#backBtn"); back.hidden = !v.back; back.onclick = function () { go(v.back); };
    $$("#tabs a").forEach(function (a) { a.classList.toggle("on", a.dataset.tab === v.tab); if (a.dataset.tab === v.tab) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    $("#tabs").classList.toggle("hide", !!v.noTabs); document.body.classList.toggle("noTabs", !!v.noTabs);
    if (v.after) v.after();
    updateBars();
    if (!(name === "products" && arg)) window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", render);

  /* ---------- boot ---------- */
  importPlan();
  if (S.plan && !location.hash) history.replaceState(null, "", location.pathname + location.search + "#/today");
  var ibEl = $("#inappBar"), nbEl = $("#instBar"); if (ibEl) ibEl.addEventListener("click", barClick); if (nbEl) nbEl.addEventListener("click", barClick);
  render();
  if (window.matchMedia) { var mq = matchMedia("(display-mode: standalone)"); if (mq.addEventListener) mq.addEventListener("change", render); }
  if ("serviceWorker" in navigator) window.addEventListener("load", function () { navigator.serviceWorker.register("sw.js", { scope: "./" }).catch(function () {}); });
  window.LP = { state: S, render: render, go: go, save: save };
})();
