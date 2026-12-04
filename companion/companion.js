/* Lantern Pup · Daily Companion — 100% static, state in localStorage. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var LS = "lp_companion_v1";
  var state = load();
  function load() { try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch (e) { return {}; } }
  function save() { try { localStorage.setItem(LS, JSON.stringify(state)); } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function cleanName(n) { return String(n || "").replace(/[<>]/g, "").replace(/\s+/g, " ").trim().slice(0, 20); }
  function toast(msg) { var t = $("toast"); t.textContent = msg; t.classList.add("on"); clearTimeout(toast._t); toast._t = setTimeout(function () { t.classList.remove("on"); }, 2200); }

  /* ---------------- Tabs (hash routing) ---------------- */
  var TABS = ["schedule", "timer", "sos", "sounds"];
  function show(tab, fromHash) {
    if (TABS.indexOf(tab) < 0) tab = "schedule";
    TABS.forEach(function (t) {
      $("p-" + t).classList.toggle("on", t === tab);
      $("tab-" + t).setAttribute("aria-selected", t === tab ? "true" : "false");
    });
    if (!fromHash && location.hash !== "#" + tab) history.replaceState(null, "", "#" + tab);
    window.scrollTo(0, 0);
  }
  document.querySelectorAll(".tab").forEach(function (b) { b.addEventListener("click", function () { show(b.dataset.tab); }); });
  document.addEventListener("click", function (e) { var a = e.target.closest("[data-goto]"); if (a) { e.preventDefault(); show(a.dataset.goto); } });
  window.addEventListener("hashchange", function () { show(location.hash.slice(1), true); });

  /* ---------------- Puppy name ---------------- */
  function initialName() {
    try { var q = new URLSearchParams(location.search).get("name"); if (q) return cleanName(q); } catch (e) {}
    if (state.name) return state.name;
    try { var s = sessionStorage.getItem("pp_puppy_name") || localStorage.getItem("pp_puppy_name"); if (s) return cleanName(s); } catch (e) {}
    return "";
  }
  function pup() { return state.name || "your puppy"; }
  function Pup() { return state.name || "Your puppy"; }
  function setChip() { var c = $("pupChip"); if (state.name) { c.textContent = "🐾 " + state.name; c.hidden = false; } else c.hidden = true; }

  /* ---------------- Tab 1: schedule generator ---------------- */
  var AGES = {
    a1: { label: "8–12 weeks", awake: 60, nap: 120, preNapPotty: true, mealPotty: 15, night: "Night potty: at this age most pups need one quiet trip outside about 3–4 hours after bedtime. Set an alarm, lights low, no play, straight back to the crate." },
    a2: { label: "12–16 weeks", awake: 75, nap: 105, preNapPotty: true, mealPotty: 15, night: "Night potty: many pups can now hold it 5–6 hours. If they wake and cry, assume potty first: quiet trip out, no play, back to bed." },
    a3: { label: "16 weeks–6 months", awake: 105, nap: 90, preNapPotty: false, mealPotty: 20, night: "Night: most pups this age sleep through. If yours still wakes, keep any trip outside short, quiet and boring." }
  };
  var PLAY = ["Play & sniff time (toy + chew)", "Sniffy explore in the yard", "Short training game + free play", "Food puzzle or lick mat", "Gentle play, then a chew", "Calm explore: new sound or surface"];

  function hm(m) { m = ((Math.round(m) % 1440) + 1440) % 1440; var h = Math.floor(m / 60), mi = m % 60, ap = h < 12 ? "AM" : "PM", h12 = h % 12 || 12; return h12 + ":" + (mi < 10 ? "0" : "") + mi + " " + ap; }
  function dur(m) { var h = Math.floor(m / 60), r = m % 60; return (h ? h + " h" : "") + (r ? (h ? " " : "") + r + " min" : ""); }
  function parseTime(v) { var p = /^(\d{1,2}):(\d{2})/.exec(v || ""); return p ? (+p[1]) * 60 + (+p[2]) : 390; }

  function buildSchedule(ageKey, wake, slot) {
    var A = AGES[ageKey], ev = [], bed = wake + 15 * 60;
    var meals = [{ t: wake + 10, n: "Breakfast" }, { t: wake + 330, n: "Lunch" }, { t: bed - 240, n: "Dinner" }], mi = 0;
    var blocks = [], t = wake;
    while (t + A.awake + A.nap <= bed - 90) { blocks.push({ s: t, e: t + A.awake, fin: false }); t += A.awake + A.nap; }
    blocks.push({ s: t, e: bed, fin: true });
    // which block gets the 10-minute session
    var calmIdx;
    if (slot === "morning") calmIdx = 0;
    else if (slot === "evening") calmIdx = blocks.length - 1;
    else { var best = 1e9; blocks.forEach(function (b, i) { var d = Math.abs(b.s - (wake + 330)); if (d < best && !b.fin) { best = d; calmIdx = i; } }); if (calmIdx == null) calmIdx = 0; }
    function add(time, k, title, sub) { ev.push({ t: Math.round(time / 5) * 5, k: k, title: title, sub: sub || "" }); }
    blocks.forEach(function (b, i) {
      var c = b.s;
      add(c, "potty", i === 0 ? "Wake up → straight outside" : "Nap's over → potty first", i === 0 ? "Carry or walk them out before coffee. Calm \u201cYes!\u201d + treat when they go." : "Puppies almost always need to go right after waking.");
      var hasMeal = false;
      while (mi < meals.length && (b.fin || meals[mi].t <= b.e)) {
        add(c + 10, "meal", meals[mi].n, mi === 2 ? "Last meal of the day, at least 3 hours before bed." : "Use some of the kibble as training treats today.");
        add(c + 10 + A.mealPotty, "potty", "After-meal potty", "Eating gets the gut moving. Out you go.");
        c = c + 10 + A.mealPotty; mi++; hasMeal = true;
        if (!b.fin) break;
      }
      var play = c + 10, napAt = b.fin ? null : b.e, prePotty = b.fin ? null : (A.preNapPotty ? b.e - 10 : null);
      var limit = prePotty || napAt || (bed - 70), calmHere = false;
      if (i === calmIdx) {
        if (play + 20 <= limit) { calmHere = true; add(play + 10, "calm", "Your 10-minute calm session", "Open the 10-Min Calm tab and follow the cards."); }
        else if (play + 10 <= limit) { calmHere = true; add(play, "calm", "Your 10-minute calm session", "Today the session is the play. Open the 10-Min Calm tab."); }
        else if (blocks[i + 1]) calmIdx = i + 1;
      }
      if (!(calmHere && play + 20 > limit)) add(play, "play", PLAY[i % PLAY.length], b.fin ? "Keep it gentle this late in the day." : "10–15 minutes is plenty. Tired pups get bitey.");
      if (prePotty) add(prePotty, "potty", "Quick potty before nap", "");
      if (napAt) add(napAt, "nap", "Enforced nap · " + dur(A.nap) + " in crate or pen", "Chew + dim corner. Naps are training: an overtired puppy bites more.");
      if (b.fin) {
        var catnapS = play + (calmHere ? 30 : 20), windS = bed - 60;
        if (windS - catnapS >= 45 && bed - b.s > A.awake + 75) {
          add(catnapS, "nap", "Short rest in crate or pen", "A 30–45 min evening catnap prevents the \u201cwitching hour\u201d.");
          add(windS - 15, "potty", "Potty after the rest", "");
        }
        add(windS, "wind", "Evening wind-down", "Lights lower, voices softer. Chew or lick mat, cuddles, no rough play. Many owners lift the water bowl around now.");
        add(bed - 10, "potty", "Last potty of the day", "Boring and quiet. \u201cYes!\u201d + treat, straight back in.");
        add(bed, "night", "Bedtime in the crate", "Crate near your bed. A chew, a soft \u201cgoodnight\u201d, lights off.");
      }
    });
    ev.sort(function (a, b) { return a.t - b.t || (a.k === "potty" ? -1 : 1); });
    return { items: ev, bed: bed, age: A };
  }

  var ageKey = state.age || "a1";
  function setAge(k) { ageKey = k; document.querySelectorAll("#ageSeg button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.age === k ? "true" : "false"); }); }
  document.querySelectorAll("#ageSeg button").forEach(function (b) { b.addEventListener("click", function () { setAge(b.dataset.age); }); });

  function todayKey() { var d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
  function sig() { return [todayKey(), state.age, state.wake, state.slot].join("|"); }

  function renderSchedule() {
    if (!state.wake) return;
    var wake = parseTime(state.wake), s = buildSchedule(state.age, wake, state.slot);
    if (!state.checks || state.checks.sig !== sig()) state.checks = { sig: sig(), done: {} };
    $("schedTitle").textContent = (state.name ? state.name + "\u2019s" : "Your puppy\u2019s") + " day";
    $("schedSub").textContent = s.age.label + " · up at " + hm(wake) + " · bed " + hm(s.bed);
    var now = new Date(), nowM = now.getHours() * 60 + now.getMinutes(), nowIdx = -1;
    s.items.forEach(function (it, i) { if (it.t <= nowM) nowIdx = i; });
    var html = s.items.map(function (it, i) {
      var id = it.t + "-" + it.k + "-" + i, done = !!state.checks.done[id];
      var tag = { potty: "Potty", meal: "Meal", nap: "Nap", calm: "10-min session", play: "Play", wind: "Wind-down", night: "Night" }[it.k];
      return '<li class="item k-' + it.k + (done ? " done" : "") + (i === nowIdx ? " now" : "") + '" data-id="' + id + '">' +
        '<span class="t">' + hm(it.t) + '</span><div class="what"><span class="tag">' + tag + '</span><b>' + esc(it.title) + '</b>' + (it.sub ? '<span>' + esc(it.sub) + '</span>' : "") + '</div>' +
        '<button class="check" type="button" role="checkbox" aria-checked="' + done + '" aria-label="Done: ' + esc(it.title) + ' at ' + hm(it.t) + '">✓</button></li>';
    }).join("");
    $("timeline").innerHTML = html;
    var calm = s.items.filter(function (x) { return x.k === "calm"; })[0];
    $("schedNote").innerHTML = "<b>🌙 " + esc(s.age.night.split(":")[0]) + ":</b>" + esc(s.age.night.slice(s.age.night.indexOf(":") + 1)) +
      "<br><br><b>Remember:</b> this is a guide, not a test. Watch " + esc(pup()) + ": sniffing, circling or wandering off usually means \u201cpotty now\u201d." + (calm ? "" : "");
    $("schedOut").hidden = false;
    updateCount();
  }
  function updateCount() {
    var all = $("timeline").querySelectorAll(".item"), d = $("timeline").querySelectorAll(".item.done").length;
    $("schedBar").style.width = (all.length ? (d / all.length) * 100 : 0) + "%";
    $("schedCount").textContent = d + " of " + all.length + " done" + (d === all.length && all.length ? " · what a day! 🎉" : "");
  }
  $("timeline").addEventListener("click", function (e) {
    var btn = e.target.closest(".check"); if (!btn) return;
    var li = btn.closest(".item"), id = li.dataset.id, on = !li.classList.contains("done");
    li.classList.toggle("done", on); btn.setAttribute("aria-checked", on);
    if (on) state.checks.done[id] = 1; else delete state.checks.done[id];
    save(); updateCount();
  });
  $("resetChecks").addEventListener("click", function () { state.checks = { sig: sig(), done: {} }; save(); renderSchedule(); toast("Ticks cleared"); });
  $("schedForm").addEventListener("submit", function (e) {
    e.preventDefault();
    state.name = cleanName($("pupName").value); state.age = ageKey; state.wake = $("wake").value || "06:30"; state.slot = $("slot").value;
    try { if (state.name) sessionStorage.setItem("pp_puppy_name", state.name); } catch (er) {}
    save(); setChip(); renderSchedule(); refreshTrackSubs();
    $("buildBtn").textContent = "Update schedule →";
    var out = $("schedOut"); if (out.scrollIntoView) out.scrollIntoView({ behavior: "smooth", block: "start" });
    toast("Schedule ready for " + pup() + " 🐾");
  });

  /* ---------------- Tab 2: calm timer ---------------- */
  var total = 600, remain = 600, running = false, endAt = 0, tick = null, wakeLock = null;
  var C = 2 * Math.PI * 52, fg = $("ringFg"); fg.style.strokeDasharray = C;
  var SPLIT = [0.2, 0.7]; // 0–2 / 2–7 / 7–10 of a 10-min session, scaled for shorter presets
  function fmt(s) { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ":" + ("0" + (s % 60)).slice(-2); }
  function phaseLabels() {
    var m = total / 60, a = m * SPLIT[0], b = m * SPLIT[1];
    function f(x) { return (Math.round(x * 2) / 2).toString(); }
    $("ph0").innerHTML = "Min<br>0–" + f(a); $("ph1").innerHTML = "Min<br>" + f(a) + "–" + f(b); $("ph2").innerHTML = "Min<br>" + f(b) + "–" + f(m);
  }
  function drawTimer() {
    $("clock").textContent = fmt(remain);
    fg.style.strokeDashoffset = C * (1 - remain / total);
    var el = (total - remain) / total, ph = el < SPLIT[0] ? 0 : el < SPLIT[1] ? 1 : 2, started = running || remain < total;
    document.querySelectorAll(".step").forEach(function (s, i) { s.classList.toggle("active", started && remain > 0 && i === ph); s.classList.toggle("past", started && (i < ph || remain <= 0)); });
    $("clockSub").textContent = remain <= 0 ? "Done. Nice work!" : running ? ["Settle & Mark", "One Calm Skill", "End on a Win"][ph] : remain < total ? "Paused" : "Ready when you are";
  }
  function chime() {
    try {
      var ctx = getCtx(); if (!ctx) return; var t0 = ctx.currentTime;
      [523.25, 659.25, 783.99].forEach(function (f, i) { var o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = f; o.type = "sine"; g.gain.setValueAtTime(0.0001, t0 + i * 0.18); g.gain.exponentialRampToValueAtTime(0.18, t0 + i * 0.18 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + i * 0.18 + 1.2); o.connect(g).connect(ctx.destination); o.start(t0 + i * 0.18); o.stop(t0 + i * 0.18 + 1.3); });
    } catch (e) {}
    if (navigator.vibrate) try { navigator.vibrate([120, 80, 120]); } catch (e) {}
  }
  function lock(on) {
    try {
      if (on && "wakeLock" in navigator) navigator.wakeLock.request("screen").then(function (l) { wakeLock = l; }).catch(function () {});
      else if (!on && wakeLock) { wakeLock.release(); wakeLock = null; }
    } catch (e) {}
  }
  function loop() {
    remain = (endAt - Date.now()) / 1000;
    if (remain <= 0) { remain = 0; stopTimer(); $("doneBox").classList.add("on"); chime(); state.sessions = (state.sessions || 0) + 1; save(); }
    drawTimer();
  }
  function startTimer() {
    if (remain <= 0) remain = total;
    running = true; endAt = Date.now() + remain * 1000; tick = setInterval(loop, 250);
    $("startBtn").textContent = "❚❚ Pause"; $("doneBox").classList.remove("on"); lock(true); getCtx(); drawTimer();
  }
  function stopTimer() { running = false; clearInterval(tick); $("startBtn").textContent = remain > 0 && remain < total ? "▶ Resume" : "▶ Start"; lock(false); }
  $("startBtn").addEventListener("click", function () { if (running) { loop(); stopTimer(); drawTimer(); } else startTimer(); });
  $("resetBtn").addEventListener("click", function () { stopTimer(); remain = total; $("startBtn").textContent = "▶ Start"; $("doneBox").classList.remove("on"); drawTimer(); });
  document.querySelectorAll(".presets button").forEach(function (b) {
    b.addEventListener("click", function () {
      stopTimer(); total = remain = (+b.dataset.min) * 60; $("startBtn").textContent = "▶ Start"; $("doneBox").classList.remove("on");
      document.querySelectorAll(".presets button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      phaseLabels(); drawTimer();
    });
  });
  document.addEventListener("visibilitychange", function () { if (!document.hidden && running) { loop(); lock(true); } });

  /* ---------------- Tab 3: SOS ---------------- */
  var SOS = [
    { id: "biting", em: "🦷", t: "Biting Right Now", s: "Sharp teeth on hands, feet or clothes",
      d: ["Freeze. Hands still, quiet voice.", "Offer a toy on the floor and wiggle it. Let them bite that instead.", "Still biting skin? Calmly step behind a gate, or pop them in their pen with a chew. It's probably nap time."],
      no: "Push them away, flap your hands, hold their mouth shut, or tap their nose.",
      nx: "Keep a toy in every room (and your pocket). Schedule naps before the usual bitey hour.",
      h: "Get help if biting is getting harder and more frequent despite naps and redirection, or comes with stiffening or growling." },
    { id: "crying", em: "🌙", t: "3 AM Crate Crying", s: "Awake, crying, you're exhausted",
      d: ["Assume they might need to potty. Carry them out quietly.", "Lights low, few words, no play.", "Calm \u201cYes!\u201d + treat for a success, then straight back to the crate with a chew.", "Still crying? Rest your fingers by the crate and speak softly. Wait for a pause."],
      no: "Turn on all the lights, play, or bring them to the living room for a party.",
      nx: "Move the crate next to your bed. Make the last hour before bed calm. Play crate games in the daytime.",
      h: "Get help if crying comes with panic (drooling, scratching, trying to escape) or your pup seems unwell." },
    { id: "accident", em: "💧", t: "Potty Accident", s: "Pee or poop inside, just happened",
      d: ["Caught them mid-pee? A calm \u201cOops!\u201d and carry them outside.", "If they finish outside: \u201cYes!\u201d + treat.", "Clean with an enzyme cleaner. Blot first, don't rub."],
      no: "Scold, yell, or rub their nose in it. They'll learn to hide, not to go outside.",
      nx: "Take them out more often for a few days. Block off rugs. Check today's schedule: was a potty break missed?",
      h: "Call your vet if your puppy pees very often, strains, has blood in the urine, or suddenly has many accidents after doing well." },
    { id: "zoomies", em: "🌀", t: "Won't Settle / Zoomies", s: "Wild laps, can't switch off",
      d: ["Move breakable things and step out of the way.", "Let the zoomies run their course in a safe space. Don't chase.", "When they slow down, offer a chew or a lick mat, or guide them to the crate for a rest. Overtired = wild."],
      no: "Chase them, or try to grab and hold them still. It turns zoomies into a bigger game.",
      nx: "Plan a calm activity (frozen chew, sniff game) before the usual zoomie time, and make sure they had an afternoon nap.",
      h: "Get help if zoomies often turn into intense biting you can't redirect, even with more rest and enrichment." },
    { id: "leash", em: "🦮", t: "Leash Pulling", s: "Pulling hard, or plopped down and refusing",
      d: ["Pulling? Stop. Stand still like a tree.", "The moment the leash loosens: \u201cYes!\u201d, treat at your side, and move on.", "Sat down and refusing? Don't drag. Wait, let them look around, then turn toward home and reward any step forward."],
      no: "Jerk or yank the leash.",
      nx: "Short walks, lots of sniffing. Practice leash walking indoors first. Consider a well-fitting harness.",
      h: "Call your vet if your puppy seems scared on walks, limps, or seems uncomfortable moving." }
  ];
  $("sosGrid").innerHTML = SOS.map(function (c) {
    return '<button class="sosbtn" type="button" data-sos="' + c.id + '"><span class="em" aria-hidden="true">' + c.em + '</span><div><b>' + c.t + '</b><span>' + c.s + '</span></div><span class="go" aria-hidden="true">›</span></button>';
  }).join("");
  var sheetTick = null, lastFocus = null;
  function openSOS(id) {
    var c = SOS.filter(function (x) { return x.id === id; })[0]; if (!c) return;
    lastFocus = document.activeElement;
    $("sheetTitle").textContent = c.em + " " + c.t;
    $("sheetDo").innerHTML = c.d.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("");
    $("sheetDont").innerHTML = "<b>Don't:</b> " + esc(c.no);
    $("sheetNext").innerHTML = "<b>Next time:</b> " + esc(c.nx);
    $("sheetHelp").textContent = c.h;
    $("sheet").classList.add("on"); $("sheet").dataset.card = id; document.body.style.overflow = "hidden";
    var end = Date.now() + 30000; clearInterval(sheetTick);
    var upd = function () { var s = Math.max(0, Math.ceil((end - Date.now()) / 1000)); $("sheetSec").textContent = s ? "0:" + ("0" + s).slice(-2) : "✓"; if (!s) clearInterval(sheetTick); };
    upd(); sheetTick = setInterval(upd, 500);
    $("sheetClose").focus();
  }
  function closeSOS() { $("sheet").classList.remove("on"); document.body.style.overflow = ""; clearInterval(sheetTick); if (lastFocus) lastFocus.focus(); }
  $("sosGrid").addEventListener("click", function (e) { var b = e.target.closest(".sosbtn"); if (b) openSOS(b.dataset.sos); });
  $("sheetClose").addEventListener("click", closeSOS);
  $("sheetOk").addEventListener("click", function () { closeSOS(); toast("You handled it. Proud of you two 💛"); });
  $("sheet").addEventListener("click", function (e) { if (e.target === $("sheet")) closeSOS(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && $("sheet").classList.contains("on")) closeSOS(); });

  /* ---------------- Tab 4: sound studio ---------------- */
  var TRACKS = [
    { id: "thunder", f: "audio/01-distant-thunder.mp3", em: "⛈️", t: "Distant Thunder", s: "Soft rolling rumbles + gentle rain" },
    { id: "doorbell", f: "audio/02-doorbell-chimes.mp3", em: "🔔", t: "Doorbell Chimes", s: "Warm ding-dong every 5 seconds" },
    { id: "vacuum", f: "audio/03-vacuum-hum.mp3", em: "🧹", t: "Vacuum Hum", s: "Steady household vacuum motor" },
    { id: "fireworks", f: "audio/04-distant-fireworks.mp3", em: "🎆", t: "Distant Fireworks", s: "Muffled pops and crackles, far away" },
    { id: "traffic", f: "audio/05-city-traffic.mp3", em: "🚗", t: "City Traffic", s: "Road hum, passing cars, a soft horn" }
  ];
  var audio = $("audio"), cur = null, ctx = null, gain = null, src = null;
  state.levels = state.levels || {};
  function getCtx() {
    if (!ctx) { var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; try { ctx = new AC(); } catch (e) { return null; } }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }
  function graph() { // GainNode volume works on iPhone, where audio.volume is read-only
    if (src || !getCtx()) return;
    try { src = ctx.createMediaElementSource(audio); gain = ctx.createGain(); src.connect(gain).connect(ctx.destination); audio.volume = 1; } catch (e) { src = null; }
  }
  function vol() { return (+$("vol").value) / 100; }
  function applyVol(ramp) {
    var v = Math.pow(vol(), 2); // perceptual curve: 10% really is quiet
    if (gain) { var t = ctx.currentTime; gain.gain.cancelScheduledValues(t); gain.gain.setValueAtTime(ramp ? 0.0001 : gain.gain.value, t); gain.gain.linearRampToValueAtTime(v, t + (ramp ? 1.5 : 0.08)); }
    else audio.volume = v;
  }
  function refreshTrackSubs() {
    $("tracks").innerHTML = TRACKS.map(function (k) {
      var lv = state.levels[k.id];
      return '<button class="track" type="button" data-track="' + k.id + '" aria-pressed="' + (cur && cur.id === k.id) + '"><span class="em" aria-hidden="true">' + k.em + '</span><div><b>' + k.t + '</b><span>' + k.s + '</span></div><span class="lv">' + (lv ? "Last: " + lv + "%" : "New") + '</span></button>';
    }).join("");
  }
  function select(id, autoplay) {
    var k = TRACKS.filter(function (x) { return x.id === id; })[0]; if (!k) return;
    cur = k; audio.src = k.f; audio.loop = $("loopTgl").checked;
    var lv = state.levels[k.id] || 10; $("vol").value = lv; $("volOut").textContent = lv + "%";
    $("nowTitle").textContent = k.em + " " + k.t; $("nowSub").textContent = "Treat ready? Calm pup = one rung up next time.";
    refreshTrackSubs();
    if (autoplay) play();
  }
  function play() {
    if (!cur) select(TRACKS[0].id, false);
    graph(); applyVol(true);
    var p = audio.play(); if (p && p.catch) p.catch(function () { toast("Tap play again to start the sound"); });
  }
  audio.addEventListener("play", function () { $("playBtn").textContent = "❚❚"; $("playBtn").setAttribute("aria-label", "Pause"); });
  audio.addEventListener("pause", function () { $("playBtn").textContent = "▶"; $("playBtn").setAttribute("aria-label", "Play"); });
  audio.addEventListener("ended", function () { $("playBtn").textContent = "▶"; });
  audio.addEventListener("timeupdate", function () { $("timeOut").textContent = fmt(audio.currentTime) + " / " + (isFinite(audio.duration) ? fmt(audio.duration) : "0:00"); });
  audio.addEventListener("loadedmetadata", function () { $("timeOut").textContent = "0:00 / " + fmt(audio.duration); });
  $("playBtn").addEventListener("click", function () { if (!audio.paused) audio.pause(); else play(); });
  $("tracks").addEventListener("click", function (e) { var b = e.target.closest(".track"); if (!b) return; if (cur && cur.id === b.dataset.track && !audio.paused) { audio.pause(); return; } select(b.dataset.track, true); });
  $("vol").addEventListener("input", function () { $("volOut").textContent = this.value + "%"; applyVol(false); if (cur) { state.levels[cur.id] = +this.value; save(); } });
  $("vol").addEventListener("change", refreshTrackSubs);
  $("loopTgl").addEventListener("change", function () { audio.loop = this.checked; state.loop = this.checked; save(); });

  /* ---------------- Init ---------------- */
  state.name = initialName();
  $("pupName").value = state.name;
  setAge(state.age || "a1");
  if (state.wake) $("wake").value = state.wake;
  if (state.slot) $("slot").value = state.slot;
  if (state.loop === false) $("loopTgl").checked = false;
  setChip(); refreshTrackSubs(); phaseLabels(); drawTimer();
  if (state.wake) { renderSchedule(); $("buildBtn").textContent = "Update schedule →"; }
  show(location.hash.slice(1) || "schedule", true);
  save();

  /* Offline: cache the app shell + audio once opened (https or localhost only) */
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
    window.addEventListener("load", function () { navigator.serviceWorker.register("sw.js").catch(function () {}); });
  }
  window.LPCompanion = { buildSchedule: buildSchedule, SOS: SOS, TRACKS: TRACKS };
})();
