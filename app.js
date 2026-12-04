(function () {
  var $ = function (id) { return document.getElementById(id); };
  var step = 0, answers = {}, puppyName = "", lastName = "";
  var Q = window.QUIZ;
  var NAME_STEP = Q.length;            // optional last step, after the 5 questions

  function show(id) { ["intro","quiz","analyzing","result"].forEach(function (s) { $(s).style.display = (s === id ? "block" : "none"); }); window.scrollTo({top:0}); }
  function fill(s, a) {
    var tr = TRACKS[a.age];
    return s.replace("{potty}", tr.potty).replace("{sleep}", tr.sleep).replace("{night}", tr.night);
  }
  function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]; }); }
  function labelFor(key, v) { var q = Q.filter(function (x) { return x.key === key; })[0]; return (q.opts.filter(function (o) { return o.v === v; })[0] || {}).t || v; }

  function renderQ() {
    if (step >= NAME_STEP) { renderNameStep(); return; }
    var q = Q[step];
    $("qcount").textContent = "Question " + (step + 1) + " of " + Q.length;
    $("bar").style.width = ((step) / Q.length * 100) + "%";
    $("backBtn").hidden = step === 0;
    var h = '<div class="slide"><div class="qemoji">' + q.emoji + '</div><h2 class="qtitle">' + q.title + '</h2><p class="qhint">' + q.hint + '</p><div class="opts">';
    q.opts.forEach(function (o) {
      h += '<button class="opt' + (answers[q.key] === o.v ? ' sel' : '') + '" data-v="' + o.v + '"><span class="em">' + o.em + '</span><span>' + o.t + (o.s ? '<small>' + o.s + '</small>' : '') + '</span></button>';
    });
    h += '</div></div>';
    $("qbody").innerHTML = h;
    var pb = document.querySelector(".progress"); pb.setAttribute("aria-valuenow", step);
  }

  /* Optional last step: puppy name (with Skip) */
  function renderNameStep() {
    $("qcount").textContent = "Last step · optional";
    $("bar").style.width = "100%";
    $("backBtn").hidden = false;
    $("qbody").innerHTML =
      '<div class="slide"><div class="qemoji">🐾</div><h2 class="qtitle">What\'s your puppy\'s name? <span class="opt-tag">(optional)</span></h2>' +
      '<p class="qhint">We\'ll use it to personalize your plan. Skip it if you\'d rather not say.</p>' +
      '<div class="namebox"><label class="sr" for="puppyName">Puppy\'s name</label>' +
      '<input id="puppyName" type="text" maxlength="20" autocomplete="off" autocapitalize="words" placeholder="e.g. Max" value="' + esc(lastName) + '">' +
      '<button class="btn" id="nameGo" type="button">See my puppy\'s profile →</button>' +
      '<button class="btn ghost" id="nameSkip" type="button">Skip this step</button></div></div>';
    $("puppyName").focus({ preventScroll: true });
  }

  function pick(v) {
    answers[Q[step].key] = v;
    var btns = document.querySelectorAll(".opt");
    btns.forEach(function (b) { if (b.dataset.v === v) b.classList.add("sel"); });
    $("bar").style.width = ((step + 1) / Q.length * 100) + "%";
    setTimeout(function () { step++; renderQ(); }, 260);
  }

  function submitName(skip) {
    var raw = skip ? "" : ($("puppyName") ? $("puppyName").value : "");
    puppyName = PP.setName(raw);
    lastName = puppyName;
    if (puppyName) answers.name = puppyName; else delete answers.name;
    finish();
  }

  function finish() {
    PP.save(answers);
    show("analyzing");
    // Meta Pixel: Lead on quiz complete
    track("Lead", { content_name: "puppy_quiz", struggle: answers.struggle, age: answers.age });
    var qs = PP.qs(answers);
    history.replaceState(null, "", "?" + qs + "#result");
    setTimeout(function () { renderResult(answers); }, 1300);
  }

  function renderResult(a) {
    var p = PROFILES[a.struggle], tr = TRACKS[a.age];
    puppyName = a.name ? PP.cleanName(a.name) : "";
    var who = PP.possessive(puppyName, "Your puppy\u2019s");
    $("profileCard").innerHTML =
      '<div class="big">' + p.emoji + '</div><span class="eyebrow" style="margin:12px 0 0">' + esc(puppyName ? puppyName + "\u2019s profile" : "Your puppy\u2019s profile") + '</span>' +
      '<h1>' + p.name + '</h1><p style="font-weight:700;color:var(--teal)">' + p.tag + '</p>' +
      '<p class="lead" style="font-size:1rem">' + p.blurb + '</p>' +
      (p.friction ? '<p class="friction">' + p.friction + '</p>' : '') +
      '<p class="planlabel">📋 ' + esc(PP.planTitle(puppyName)) + '</p>' +
      '<div class="chips"><span class="chip">🎂 ' + labelFor("age", a.age) + '</span><span class="chip">🏠 ' + (ADAPT.alone[a.alone] || {}).t + '</span><span class="chip">' + (ADAPT.home[a.home] || {}).t + '</span><span class="chip">📏 ' + (ADAPT.size[a.size] || {}).t + '</span></div>';
    var tips = '';
    [ADAPT.alone[a.alone], ADAPT.home[a.home], ADAPT.size[a.size]].forEach(function (x) { if (x) tips += '<div class="card"><b>' + x.t + ':</b> ' + x.tip + '</div>'; });
    $("tipsBox").innerHTML = tips;
    $("trackName").textContent = tr.name;
    $("lockTrack").textContent = tr.name;
    $("week1Title").textContent = "🗓️ " + (puppyName ? puppyName + "\u2019s free Week 1 preview" : "Your free Week 1 preview");
    $("giftTitle").textContent = "🎁 Your Free Starter Gift (No Purchase Needed)";
    $("giftSub").textContent = (puppyName ? "Made for " + puppyName + "\u2019s first days. " : "") + "Two small things from the full kit, yours to keep. No email needed to download or listen.";
    $("giftFridgeNote").textContent = "One printable page: potty rhythm by age track, a 2-minute routine checklist, biting and crate reminders. Print it at 100% on US Letter and stick it on the fridge" + (puppyName ? ", then write " + puppyName + "\u2019s name in the \u201CPuppy\u201D box at the top." : ".");
    var days = WEEK1[a.struggle], h = '';
    days.forEach(function (d, i) {
      h += '<article class="day"><span class="tag">Day ' + (i + 1) + '</span><span class="time">⏱ ' + d.time + '</span><h3>' + d.t + '</h3>' +
           '<div class="step"><b>Today\'s one step:</b> ' + fill(d.step, a) + '</div><p class="why"><b>Why it helps:</b> ' + d.why + '</p></article>';
    });
    $("dayCards").innerHTML = h;
    $("dayCards").className = "days three";
    var t0 = a.time && PP.TIMES[a.time] ? a.time : PP.getTime();
    if (t0) { answers.time = t0; a.time = t0; }
    paintTime(t0);
    $("ctaResult").href = "sales.html?" + PP.qs(a);
    $("ctaResult").textContent = p.cta || "See my full plan →";
    show("result");
    document.querySelector(".wrap").classList.add("res");
  }

  /* ---------- Micro-commitment: "When can you spare 10 calm minutes a day?" ---------- */
  function paintTime(t) {
    document.querySelectorAll("#timeOpts .time-opt").forEach(function (b) {
      var on = b.dataset.t === t; b.classList.toggle("sel", on); b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    var ok = $("timeOk");
    if (t && PP.TIMES[t]) { ok.hidden = false; ok.textContent = "Got it. Your plan is built around your " + PP.TIMES[t].label + " window: " + PP.TIMES[t].tip + " Just 10 minutes, then close it."; }
    else { ok.hidden = true; ok.textContent = ""; }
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
      history.replaceState(null, "", "?" + qs2 + "#result");
      $("ctaResult").href = "sales.html?" + qs2;
      track("TimeWindowChosen", { content_name: t });
    });
  }

  /* ---------- Free gift: wiring + optional email lead capture ---------- */
  function initGift() {
    var F = window.FUNNEL || {};
    if (F.FREE_FRIDGE_PDF) $("giftDownload").setAttribute("href", F.FREE_FRIDGE_PDF);
    if (F.FREE_AUDIO_MP3) $("giftAudio").setAttribute("src", F.FREE_AUDIO_MP3);
    $("giftDownload").addEventListener("click", function () { track("DownloadFreeGift", { content_name: "fridge_cheat_sheet" }); });
    $("giftAudio").addEventListener("play", function () { track("PlayFreeAudio", { content_name: "audio_01_welcome" }); }, { once: true });

    var form = $("leadForm");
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
        gift: "fridge-cheat-sheet+audio-01", source: "quiz-result", ts: new Date().toISOString()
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
      track("EmailCaptured", { content_name: "free_gift" });
      form.hidden = true;
      var ok2 = $("leadOk");
      ok2.hidden = false;
      ok2.innerHTML = '';
      ok2.appendChild(document.createTextNode("✅ Thank you! We saved " + email + " and will send your puppy\u2019s routine summary and the Fridge Cheat Sheet there. You don\u2019t have to wait: the sheet and the audio above are ready right now. "));
      var b = document.createElement("button"); b.type = "button"; b.className = "linklike"; b.textContent = "Use a different email";
      b.onclick = function () { ok2.hidden = true; form.hidden = false; $("leadEmail").value = ""; $("leadEmail").focus(); };
      ok2.appendChild(b);
    });
    $("leadEmail").addEventListener("input", function () { $("leadErr").hidden = true; this.removeAttribute("aria-invalid"); });
  }

  $("startBtn").onclick = function () { step = 0; answers = {}; show("quiz"); renderQ(); };
  $("backBtn").onclick = function () { if (step > 0) { if (step === NAME_STEP) lastName = PP.cleanName($("puppyName").value); step--; renderQ(); } };
  $("qbody").addEventListener("click", function (e) {
    var b = e.target.closest(".opt"); if (b) { pick(b.dataset.v); return; }
    if (e.target.closest("#nameGo")) submitName(false);
    else if (e.target.closest("#nameSkip")) submitName(true);
  });
  $("qbody").addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target.id === "puppyName") { e.preventDefault(); submitName(false); } });
  $("retake").onclick = function () { lastName = puppyName; history.replaceState(null, "", location.pathname); document.querySelector(".wrap").classList.remove("res"); step = 0; answers = {}; show("quiz"); renderQ(); };

  initGift();
  initTime();

  // Meta Pixel: PageView fires from the base code in config.js once enabled.
  // Returning visitor / shared link with params -> go straight to result
  var saved = new URLSearchParams(location.search).get("struggle") ? PP.load() : null;
  if (saved && saved.age && saved.struggle && saved.alone && saved.home && saved.size) { renderResult(saved); }
})();
