(function () {
  var $ = function (id) { return document.getElementById(id); };
  var step = 0, answers = {}, puppyName = "", lastName = "", pendingTime = "";
  var Q = window.QUIZ;
  var FU = window.FOLLOWUPS || {}, NODS = window.NODS || {};
  /* Branching: the question order depends on the answers so far. At most ONE follow-up (6-7 screens in all). */
  function seq(a) {
    a = a || answers;
    var s = ["age", "struggle"], fu = "";
    if (a.struggle === "night" && FU.crate) fu = "crate";
    else if (a.struggle === "biting" && FU.bite) fu = "bite";
    if (fu) s.push(fu);
    s.push("alone");
    if (!fu && a.alone === "away" && a.struggle !== "potty" && FU.hours) { fu = "hours"; s.push(fu); }
    s.push("home");
    if (!fu && a.struggle === "potty") {
      if (a.home === "apartment" && FU.spot) { fu = "spot"; s.push(fu); }
      else if (a.home && a.alone === "away" && FU.hours) { fu = "hours"; s.push(fu); }
    }
    s.push("size");
    return s;
  }
  /* Questions still to come might add a follow-up: count it until we know (the bar never jumps back) */
  function totalQs() {
    var s = seq(), known = s.some(function (k) { return !!FU[k]; });
    var open = !known && (!answers.struggle || !answers.alone || (answers.struggle === "potty" && !answers.home));
    return s.length + (open ? 1 : 0);
  }
  function qdef(k) { return Q.filter(function (x) { return x.key === k; })[0] || FU[k]; }
  function prune() { var keep = {}; seq().forEach(function (k) { keep[k] = 1; }); ["age","struggle","alone","home","size","crate","bite","spot","hours"].forEach(function (k) { if (!keep[k]) delete answers[k]; }); }
  var nodTimer = null, NOD_MS = 1400;
  var ANGLE = PP.getAngle(), ANG = ANGLE ? window.ANGLES[ANGLE] : null;   // ad angle (?a=); the headline is swapped inline in index.html
  PP.carry();                                                             // remember the ad's utm_* params for the sales page
  function withCarry(qs) { var c = PP.carry(); return qs + (c ? (qs ? "&" : "") + c : ""); }

  function show(id) { ["intro","quiz","analyzing","result"].forEach(function (s) { $(s).style.display = (s === id ? "block" : "none"); }); window.scrollTo({top:0}); }
  function fill(s, a) {
    var tr = TRACKS[a.age];
    return s.replace("{potty}", tr.potty).replace("{sleep}", tr.sleep).replace("{night}", tr.night);
  }
  function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]; }); }
  function labelFor(key, v) { var q = Q.filter(function (x) { return x.key === key; })[0]; return (q.opts.filter(function (o) { return o.v === v; })[0] || {}).t || v; }

  function renderQ() {
    clearTimeout(nodTimer);
    var S = seq(), T = totalQs();
    if (step >= S.length) { renderNameStep(); return; }
    var q = qdef(S[step]);
    $("qcount").textContent = "Question " + (step + 1) + " of " + T;
    $("bar").style.width = (step / (T + 1) * 100) + "%";
    $("backBtn").hidden = step === 0;
    var h = '<div class="slide"><div class="qemoji">' + q.emoji + '</div><h2 class="qtitle">' + q.title + '</h2><p class="qhint">' + q.hint + '</p><div class="opts">';
    var opts = q.opts;
    if (q.key === "struggle" && ANG && ANG.struggle) {   // the ad's pain goes first
      opts = q.opts.filter(function (o) { return o.v === ANG.struggle; }).concat(q.opts.filter(function (o) { return o.v !== ANG.struggle; }));
    }
    opts.forEach(function (o) {
      h += '<button class="opt' + (answers[q.key] === o.v ? ' sel' : '') + '" data-v="' + o.v + '"><span class="em">' + o.em + '</span><span>' + o.t + (o.s ? '<small>' + o.s + '</small>' : '') + '</span></button>';
    });
    h += '</div></div>';
    $("qbody").innerHTML = h;
    var pb = document.querySelector(".progress"); pb.setAttribute("aria-valuemax", T + 1); pb.setAttribute("aria-valuenow", step);
  }

  /* Optional last step: puppy name (with Skip) */
  function renderNameStep() {
    clearTimeout(nodTimer);
    $("qcount").textContent = "Last step · optional";
    $("bar").style.width = (totalQs() / (totalQs() + 1) * 100) + "%";
    document.querySelector(".progress").setAttribute("aria-valuenow", totalQs());
    $("backBtn").hidden = false;
    $("qbody").innerHTML =
      '<div class="slide"><div class="qemoji">🐾</div><h2 class="qtitle">What\'s your puppy\'s name? <span class="opt-tag">(optional)</span></h2>' +
      '<p class="qhint">We\'ll use it to personalize your plan. Skip it if you\'d rather not say.</p>' +
      '<div class="namebox"><label class="sr" for="puppyName">Puppy\'s name</label>' +
      '<input id="puppyName" type="text" maxlength="20" autocomplete="off" autocapitalize="words" placeholder="e.g. Max" value="' + esc(lastName) + '">' +
      '<p class="tp-q q-time-q" id="qTimeQ">When can you spare 10 calm minutes a day? <span class="opt-tag">(optional)</span></p>' +
      '<div class="time-opts" id="qTimeOpts" role="group" aria-labelledby="qTimeQ">' + timeBtns(pendingTime) + '</div>' +
      '<button class="btn" id="nameGo" type="button">See my puppy\'s routine →</button>' +
      '<button class="btn ghost" id="nameSkip" type="button">Skip this step</button></div></div>';
    $("puppyName").focus({ preventScroll: true });
  }

  function timeBtns(sel) {
    return Object.keys(PP.TIMES).map(function (k) {
      var T = PP.TIMES[k], on = k === sel;
      return '<button type="button" class="time-opt' + (on ? ' sel' : '') + '" data-t="' + k + '" aria-pressed="' + on + '"><span aria-hidden="true">' + T.emoji + '</span>' + T.label + '</button>';
    }).join('');
  }

  var stepT = Date.now();
  function pick(v) {
    var key = seq()[step];
    answers[key] = v; prune();
    track("QuizStep", { step: step + 1, question: key, answer: v, seconds: Math.round((Date.now() - stepT) / 1000) });
    var btns = document.querySelectorAll(".opt");
    btns.forEach(function (b) { if (b.dataset.v === v) b.classList.add("sel"); });
    var T = totalQs();
    $("bar").style.width = ((step + 1) / (T + 1) * 100) + "%";
    var nod = NODS[key] && NODS[key][v];
    setTimeout(function () { if (nod) showNod(nod); else next(); }, 260);
  }
  /* Micro-agreement: a short line that validates the answer and ties it to the plan, then moves on */
  function showNod(text) {
    $("qbody").innerHTML = '<div class="slide nod" role="status"><div class="nod-ic" aria-hidden="true">✓</div><p class="nod-t"></p>' +
      '<button class="btn nod-next" id="nodNext" type="button">Next →</button><div class="nod-bar" aria-hidden="true"><i></i></div></div>';
    $("qbody").querySelector(".nod-t").textContent = text;
    $("nodNext").focus({ preventScroll: true });
    nodTimer = setTimeout(next, NOD_MS);
  }
  function next() { clearTimeout(nodTimer); step++; stepT = Date.now(); renderQ(); }

  function submitName(skip) {
    var raw = skip ? "" : ($("puppyName") ? $("puppyName").value : "");
    puppyName = PP.setName(raw);
    track("QuizStep", { step: seq().length + 1, question: "name", answer: puppyName ? "given" : "skipped", seconds: Math.round((Date.now() - stepT) / 1000) });
    lastName = puppyName;
    if (puppyName) answers.name = puppyName; else delete answers.name;
    if (pendingTime && PP.setTime(pendingTime)) answers.time = pendingTime;
    prune();
    finish();
  }

  function finish() {
    PP.save(answers);
    show("analyzing");
    // Meta Pixel: Lead on quiz complete
    track("Lead", { content_name: "puppy_quiz", struggle: answers.struggle, age: answers.age, angle: ANGLE || "none" });
    var qs = PP.qs(answers);
    history.replaceState(null, "", "?" + withCarry(qs) + "#result");
    buildScreen(answers, function () { renderResult(answers); });
  }

  /* "Building [Name]'s plan…": 3 short steps tick off in about 3.4 s, then the result.
     The steps only describe what the page does with the answers (no numbers, no promises).
     With prefers-reduced-motion nothing moves: the steps are all shown at once. */
  var STRUGGLE_FOCUS = { potty: "potty training", biting: "biting", night: "calm nights", barking: "barking" };
  function buildScreen(a, done) {
    var nm = a.name ? PP.cleanName(a.name) : "";
    $("buildTitle").textContent = "Building " + PP.possessive(nm, "your puppy\u2019s") + " plan\u2026";
    var tr = TRACKS[a.age], items = document.querySelectorAll("#buildSteps li");
    var txt = [
      "Matching your answers to " + (tr ? "the " + tr.name.replace(/^Track [A-C]: /, "").toLowerCase() + " track" : "the right age track"),
      "Choosing the Week 1 focus: " + (STRUGGLE_FOCUS[a.struggle] || "the daily routine"),
      "Fitting it into 10 minutes a day"
    ];
    items.forEach(function (li, i) { li.querySelector(".bs-t").textContent = txt[i]; li.classList.remove("on"); });
    try { primeVideo(); } catch (e) {}
    var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) { items.forEach(function (li) { li.classList.add("on"); }); setTimeout(done, 3000); return; }
    items.forEach(function (li, i) { setTimeout(function () { li.classList.add("on"); }, 700 + i * 900); });
    setTimeout(done, 3400);
  }

  var STRUGGLE_TXT = { potty: "potty accidents", biting: "biting", night: "nights in the crate", barking: "barking" };

  function renderResult(a) {
    var p = PROFILES[a.struggle], tr = TRACKS[a.age];
    puppyName = a.name ? PP.cleanName(a.name) : "";
    var poss = PP.possessive(puppyName, "Your puppy\u2019s");
    var possLow = PP.possessive(puppyName, "your puppy\u2019s");

    /* 1. result + offer, right under the video */
    $("resEyebrow").textContent = "Your result: " + p.name;
    $("resTitle").textContent = poss + " plan is ready";
    $("resIntro").textContent = "Based on your answers, the hardest part right now is " + (STRUGGLE_TXT[a.struggle] || "the daily chaos") + ". That\u2019s common with puppies, and it\u2019s easier when you know the one thing to do today.";
    paintSummary(a, possLow);
    var cta = "Start " + possLow + " Day 1 \u2192";
    ["ctaResult", "ctaResult2"].forEach(function (id) { $(id).textContent = cta; });

    /* 2. Week 1 routine preview (age track + 10-minute window) */
    $("week1Title").textContent = "\uD83D\uDDD3\uFE0F " + poss + " Week 1 routine";
    $("week1Sub").textContent = "Matched to " + possLow + " age (" + tr.name + "). Here\u2019s how Week 1 starts: Days 1 to 3 are below.";
    $("lockTrack").textContent = tr.name;
    var days = WEEK1[a.struggle], h = '';
    days.forEach(function (d, i) {
      h += '<article class="day"><span class="tag">Day ' + (i + 1) + '</span><span class="time">⏱ ' + d.time + '</span><h3>' + d.t + '</h3>' +
           '<div class="step"><b>Today\'s one step:</b> ' + fill(d.step, a) + '</div><p class="why"><b>Why it helps:</b> ' + d.why + '</p></article>';
    });
    $("dayCards").innerHTML = h;
    $("dayCards").className = "days three";

    /* 3. profile details, lower on the page */
    $("profileCard").innerHTML =
      '<div class="big">' + p.emoji + '</div><span class="eyebrow" style="margin:12px 0 0">' + esc(puppyName ? puppyName + "\u2019s profile" : "Your puppy\u2019s profile") + '</span>' +
      '<h2 class="profile-h">' + p.name + '</h2><p style="font-weight:700;color:var(--teal)">' + p.tag + '</p>' +
      '<p class="lead" style="font-size:1rem">' + p.blurb + '</p>' +
      (p.friction ? '<p class="friction">' + p.friction + '</p>' : '') +
      '<div class="chips"><span class="chip">🎂 ' + labelFor("age", a.age) + '</span><span class="chip">🏠 ' + (ADAPT.alone[a.alone] || {}).t + '</span><span class="chip">' + (ADAPT.home[a.home] || {}).t + '</span><span class="chip">📏 ' + (ADAPT.size[a.size] || {}).t + '</span></div>';
    var tips = '';
    var FT = window.FOLLOW_TIPS || {};
    [ADAPT.alone[a.alone], ADAPT.home[a.home], ADAPT.size[a.size]].concat(["crate", "bite", "spot", "hours"].map(function (k) { return FT[k] && FT[k][a[k]]; }))
      .forEach(function (x) { if (x) tips += '<div class="card"><b>' + x.t + ':</b> ' + x.tip + '</div>'; });
    $("tipsBox").innerHTML = tips;
    $("giftFridgeNote").textContent = "One printable page: potty rhythm by age track, a 2-minute routine checklist, biting and crate reminders. Print it at 100% on US Letter and stick it on the fridge" + (puppyName ? ", then write " + puppyName + "\u2019s name in the \u201CPuppy\u201D box at the top." : ".");

    var t0 = a.time && PP.TIMES[a.time] ? a.time : PP.getTime();
    if (t0) { answers.time = t0; a.time = t0; }
    current = a;
    paintTime(t0);
    setCtaHref(PP.qs(a));
    show("result");
    document.querySelectorAll(".wrap").forEach(function (w) { w.classList.add("res"); });
    var st = $("resSticky"); st.hidden = false; st.classList.add("show"); document.body.classList.add("has-sticky");
    startVideo();
  }

  /* "Here's what your first week looks like": 3 points from the answers (age, main problem, home) */
  function paintSummary(a, possLow) {
    var tr = TRACKS[a.age], FT = window.FOLLOW_TIPS || {}, w1 = (WEEK1[a.struggle] || [])[0], li = [];
    var ft = function (k) { return a[k] && FT[k] && FT[k][a[k]] ? FT[k][a[k]] : null; };
    li.push(["\uD83C\uDF82", tr.name + ".", "Potty breaks " + tr.potty + ", and short sessions sized for " + possLow + " age."]);
    var fu = ft("crate") || ft("bite");
    li.push([PROFILES[a.struggle].emoji, ({ potty: "Potty", biting: "Biting", night: "Nights", barking: "Barking and zoomies" })[a.struggle] + (fu ? " (" + fu.t.toLowerCase() + ")" : "") + ".",
      (w1 ? "Day 1 starts with \u201C" + w1.t + ".\u201D " : "") + (fu ? fu.tip : "")]);
    var hm = ft("spot") || ADAPT.home[a.home], al = ft("hours");
    if (hm) li.push([a.home === "apartment" ? "\uD83C\uDFE2" : "\uD83C\uDFE1", hm.t + ".", hm.tip + (al ? " " + al.tip : "")]);
    var ul = $("resSummaryList"); ul.innerHTML = "";
    li.forEach(function (r) {
      var el = document.createElement("li"), em = document.createElement("span"), d = document.createElement("div"), b = document.createElement("b");
      em.className = "sm-em"; em.setAttribute("aria-hidden", "true"); em.textContent = r[0]; b.textContent = r[1];
      d.appendChild(b); d.appendChild(document.createTextNode(" " + r[2])); el.appendChild(em); el.appendChild(d); ul.appendChild(el);
    });
  }

  var current = null;
  // Result buttons show the price, so they go straight to the Hotmart checkout (Gustavo, 2026-12-14).
  // The small "See my full plan first" links keep the sales page one tap away.
  function setCtaHref(qs) {
    var q = withCarry(qs);
    ["ctaResult", "ctaResult2", "ctaSticky"].forEach(function (id) { $(id).href = PP.checkoutUrl(FUNNEL.HOTMART_CHECKOUT_URL, ANGLE, current, q); });
    ["moreResult", "moreResult2"].forEach(function (id) { if ($(id)) $(id).href = "sales.html?" + q; });
  }
  [["ctaResult", "quiz_result"], ["ctaResult2", "quiz_result_bottom"], ["ctaSticky", "quiz_sticky"]].forEach(function (b) {
    $(b[0]).addEventListener("click", function () {
      track("ClickBuy", { value: FUNNEL.PRICE_FRONT, currency: "USD", content_name: "21-Day Puppy Plan", angle: ANGLE || "none", position: b[1] });
    });
  });

  /* ---------- Result video: muted autoplay, "Tap for sound" restarts with audio ---------- */
  var vid = $("resultVideo"), soundBtn = $("soundBtn"), vidPrimed = false, vidSound = false;
  function primeVideo() { if (vidPrimed) return; vidPrimed = true; vid.preload = "auto"; try { vid.load(); } catch (e) {} }
  function startVideo() {
    primeVideo();
    vidSound = false; vid.muted = true; vid.controls = false; soundBtn.hidden = false;
    soundBtn.innerHTML = '<span aria-hidden="true">🔊</span> Tap for sound';
    try { vid.currentTime = 0; } catch (e) {}
    var pr = vid.play(); if (pr && pr.catch) pr.catch(function () {});
  }
  function playWithSound() {
    vidSound = true; vid.muted = false; vid.controls = true; soundBtn.hidden = true;
    try { vid.currentTime = 0; } catch (e) {}
    var pr = vid.play(); if (pr && pr.catch) pr.catch(function () {});
    track("ResultVideoSoundOn", { content_name: "hannah_result" });
  }
  soundBtn.addEventListener("click", playWithSound);
  vid.addEventListener("click", function () { if (!vidSound) playWithSound(); });
  vid.addEventListener("ended", function () {
    track("ResultVideoEnded", { content_name: vidSound ? "sound" : "muted" });
    if (!vidSound) { soundBtn.hidden = false; soundBtn.innerHTML = '<span aria-hidden="true">▶</span> Watch with sound'; }
  });

  /* ---------- Micro-commitment: "When can you spare 10 calm minutes a day?" ---------- */
  function paintTime(t) {
    document.querySelectorAll("#timeOpts .time-opt").forEach(function (b) {
      var on = b.dataset.t === t; b.classList.toggle("sel", on); b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    var ok = $("timeOk");
    if (t && PP.TIMES[t]) { ok.hidden = false; ok.textContent = "Got it. Your routine is built around your " + PP.TIMES[t].label + " window. You can change it anytime."; }
    else { ok.hidden = true; ok.textContent = ""; }
    $("resWindow").textContent = t && PP.TIMES[t] ? "Fits your " + PP.TIMES[t].label + " window: 10 minutes a day" : "Fits the 10 calm minutes you pick each day";
    paintRhythm(t);
  }
  function paintRhythm(t) {
    var a = current; if (!a || !TRACKS[a.age]) return;
    var tr = TRACKS[a.age], T = PP.TIMES[t];
    var head = T ? T.emoji + " Your 10 minutes: " + T.label : "⏰ Your 10 minutes a day";
    $("rhythm").innerHTML =
      '<h3>' + esc(head) + '</h3>' +
      (T ? '<p class="small rh-tip">' + esc(T.tip) + '</p>' : '<p class="small rh-tip">Pick a time above and your routine is built around it.</p>') +
      '<ol class="rh-steps"><li>Open today’s page and read the one step</li><li>Do the main exercise with your puppy</li><li>Run the 2-minute routine</li><li>Tick today’s quick check-in</li></ol>' +
      '<p class="rh-age"><b>For ' + esc(tr.name) + ':</b> potty breaks ' + esc(tr.potty) + '. At night, ' + esc(tr.night) + '.</p>';
  }
  function initTime() {
    $("timeOpts").addEventListener("click", function (e) {
      var b = e.target.closest(".time-opt"); if (!b) return;
      var t = PP.setTime(b.dataset.t); if (!t) return;
      var cur = PP.load() || {};
      Object.keys(cur).forEach(function (k) { if (answers[k] == null) answers[k] = cur[k]; });
      answers.time = t;
      PP.save(answers);
      paintTime(t);
      var qs2 = PP.qs(answers);
      history.replaceState(null, "", "?" + withCarry(qs2) + "#result");
      setCtaHref(qs2);
      track("TimeWindowChosen", { content_name: t });
    });
  }

  /* ---------- Kit extras (bottom of result): wiring + optional email lead capture ---------- */
  function initGift() {
    var F = window.FUNNEL || {};
    if (F.FREE_FRIDGE_PDF) $("giftDownload").setAttribute("href", F.FREE_FRIDGE_PDF);
    if (F.FREE_AUDIO_MP3) $("giftAudio").setAttribute("src", F.FREE_AUDIO_MP3);
    $("giftDownload").addEventListener("click", function () { track("DownloadKitExtra", { content_name: "fridge_cheat_sheet" }); });
    $("giftAudio").addEventListener("play", function () { track("PlayKitAudio", { content_name: "audio_01_welcome" }); }, { once: true });

    var form = $("leadForm");
    /* The email box only shows when a webhook is set (FUNNEL.LEAD_WEBHOOK_URL): without one nothing would be sent,
       so we don't ask. It sits right under the result video. */
    var hook = String((window.FUNNEL || {}).LEAD_WEBHOOK_URL || "").trim();
    $("leadBox").hidden = !hook;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var email = $("leadEmail").value.trim();
      var ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 120;
      $("leadErr").hidden = ok;
      $("leadEmail").setAttribute("aria-invalid", ok ? "false" : "true");
      if (!ok) { $("leadEmail").focus(); return; }
      var a = PP.load() || answers || {};
      var lead = {
        email: email, puppyName: a.name || "", age: a.age || "", struggle: a.struggle || "", alone: a.alone || "", home: a.home || "", size: a.size || "",
        profile: (PROFILES[a.struggle] || {}).name || "", track: (TRACKS[a.age] || {}).name || "",
        gift: "fridge-cheat-sheet+audio-01", source: "quiz-result-extras", ts: new Date().toISOString()
      };
      // 1) always keep a local copy (dedupe by email)
      try {
        var list = JSON.parse(localStorage.getItem(PP.LEADS_KEY) || "[]").filter(function (l) { return l.email !== email; });
        list.push(lead); localStorage.setItem(PP.LEADS_KEY, JSON.stringify(list));
      } catch (err) {}
      // 2) optional webhook; never blocks the UI, errors are swallowed
      var url = (window.FUNNEL || {}).LEAD_WEBHOOK_URL;
      if (url) {
        try { fetch(url, { method: "POST", mode: "no-cors", keepalive: true, headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify(lead) }).catch(function () {}); } catch (err) {}
      }
      if (window.setTrackingEmail) setTrackingEmail(email);
      track("EmailCaptured", { content_name: "kit_extras" });
      form.hidden = true;
      var ok2 = $("leadOk");
      ok2.hidden = false;
      ok2.innerHTML = '';
      ok2.appendChild(document.createTextNode("✅ Thanks! Your puppy\u2019s routine summary and the Fridge Cheat Sheet are on their way to " + email + ". "));
      var b = document.createElement("button"); b.type = "button"; b.className = "linklike"; b.textContent = "Use a different email";
      b.onclick = function () { ok2.hidden = true; form.hidden = false; $("leadEmail").value = ""; $("leadEmail").focus(); };
      ok2.appendChild(b);
    });
    $("leadEmail").addEventListener("input", function () { $("leadErr").hidden = true; this.removeAttribute("aria-invalid"); });
  }

  $("startBtn").onclick = function () { stepT = Date.now(); step = 0; answers = {}; pendingTime = PP.getTime(); show("quiz"); renderQ(); primeVideo(); };
  $("backBtn").onclick = function () { if (step > 0) { if (window.trackGA) trackGA("quiz_back", { from_step: step + 1 }); if (step >= seq().length && $("puppyName")) lastName = PP.cleanName($("puppyName").value); step--; renderQ(); } };
  $("qbody").addEventListener("click", function (e) {
    if (e.target.closest("#nodNext")) { next(); return; }
    var b = e.target.closest(".opt"); if (b) { pick(b.dataset.v); return; }
    var tb = e.target.closest("#qTimeOpts .time-opt");
    if (tb) {
      pendingTime = pendingTime === tb.dataset.t ? "" : tb.dataset.t;
      document.querySelectorAll("#qTimeOpts .time-opt").forEach(function (b) { var on = b.dataset.t === pendingTime; b.classList.toggle("sel", on); b.setAttribute("aria-pressed", on ? "true" : "false"); });
      return;
    }
    if (e.target.closest("#nameGo")) submitName(false);
    else if (e.target.closest("#nameSkip")) submitName(true);
  });
  $("qbody").addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target.id === "puppyName") { e.preventDefault(); submitName(false); } });
  $("retake").onclick = function () {
    lastName = puppyName; pendingTime = (current && current.time) || ""; history.replaceState(null, "", location.pathname);
    document.querySelectorAll(".wrap").forEach(function (w) { w.classList.remove("res"); }); try { vid.pause(); } catch (e) {}
    var st = $("resSticky"); st.classList.remove("show"); st.hidden = true; document.body.classList.remove("has-sticky");
    step = 0; answers = {}; show("quiz"); renderQ();
  };

  initGift();
  initTime();

  // Meta Pixel: PageView fires from the base code in config.js once enabled.
  // Returning visitor / shared link with params -> go straight to result
  var saved = new URLSearchParams(location.search).get("struggle") ? PP.load() : null;
  if (saved && saved.age && saved.struggle && saved.alone && saved.home && saved.size) { renderResult(saved); }
})();
