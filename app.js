/* The 60-second puppy check: a quiz that sells by talking (briefing 2026-12-14).
   One question per screen, a short reply from Hannah (your guide) after each answer, a ~3 s transition,
   then a result page that shows no price and no buy button until the price section, near the bottom. */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var Q = window.QUIZ, R = window.RESULT;
  var step = 0, answers = {}, current = null, general = false;
  var ANGLE = PP.getAngle(), ANG = ANGLE ? window.ANGLES[ANGLE] : null;   // ad angle (?a=); the headline is swapped inline in index.html
  PP.carry();                                                             // remember the ad's utm_* params
  function withCarry(qs) { var c = PP.carry(); return qs + (c ? (qs ? "&" : "") + c : ""); }
  function ga(n, p) { if (typeof window.trackGA === "function") window.trackGA(n, p || {}); }
  function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]; }); }
  function store(get, k, v) { try { return get ? sessionStorage.getItem(k) : sessionStorage.setItem(k, v); } catch (e) { return null; } }
  var still = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  /* scroll without the page's smooth scrolling (and without the "instant" value older Safari rejects) */
  function jump(y) { var h = document.documentElement, b = h.style.scrollBehavior; h.style.scrollBehavior = "auto"; window.scrollTo(0, y); h.style.scrollBehavior = b; }
  function show(id) {
    ["intro", "quiz", "analyzing", "result"].forEach(function (s) { $(s).style.display = (s === id ? "block" : "none"); });
    if (id !== "result") hideSticky(true);
    jump(0);
  }

  /* ---------- Question order (branching) ---------- */
  function pains() { return answers.pains ? String(answers.pains).split(",").filter(Boolean) : []; }
  function seq() {
    var s = ["age", "pains"], p = pains();
    if (p.length >= 2) s.push("struggle");
    var k = answers.struggle && window.PAIN_Q[answers.struggle];
    s.push(k || "q4");
    return s.concat(["guilt", "doubt", "alone", "evening", "name"]);
  }
  function total() { return answers.pains ? seq().length : 9; }    // 8 on the short path, 9 with the priority question
  function prune() {
    var p = pains();
    if (p.length === 1) answers.struggle = p[0];
    else if (answers.struggle && p.indexOf(answers.struggle) < 0) delete answers.struggle;
    var keep = {}; seq().forEach(function (k) { keep[k] = 1; });
    ["bite", "accident", "crate", "trigger"].forEach(function (k) { if (!keep[k]) delete answers[k]; });
  }

  /* ---------- Rendering ---------- */
  var busy = false, replyTimer = null, stepT = Date.now();
  function setBar(i) {
    var pct = Math.round(i / total() * 100);
    $("bar").style.width = pct + "%";
    document.querySelector("#quiz .progress").setAttribute("aria-valuenow", pct);
  }
  function go(i, push) {
    clearTimeout(replyTimer); busy = false; unbindTap();
    step = i; stepT = Date.now();
    if (push) { try { history.pushState({ q: i }, ""); } catch (e) {} }
    var k = seq()[i];
    jump(0);
    $("backBtn").hidden = false;
    setBar(i);
    if (k === "name") return renderName();
    var q = Q[k], opts = q.opts, h = '<div class="slide"><h2 class="qtitle">' + esc(q.title) + '</h2>';
    if (q.hint) h += '<p class="qhint">' + esc(q.hint) + '</p>';
    if (k === "struggle") { var p = pains(); opts = Q.pains.opts.filter(function (o) { return p.indexOf(o.v) >= 0; }); }
    if (k === "pains" && ANG && ANG.struggle) {   // the ad's pain goes first
      opts = opts.filter(function (o) { return o.v === ANG.struggle; }).concat(opts.filter(function (o) { return o.v !== ANG.struggle; }));
    }
    var sel = q.multi ? pains() : [k === "age" && answers.stage === "waiting" ? "waiting" : answers[k]];
    h += '<div class="opts' + (q.multi ? ' multi' : '') + '" role="group">';
    opts.forEach(function (o) {
      var on = sel.indexOf(o.v) >= 0;
      h += '<button type="button" class="opt' + (on ? ' sel' : '') + '" data-v="' + o.v + '"' + (q.multi ? ' aria-pressed="' + on + '"' : '') + '>' +
           '<span class="em" aria-hidden="true">' + o.em + '</span><span>' + esc(o.t) + '</span>' + (q.multi ? '<span class="tick" aria-hidden="true"></span>' : '') + '</button>';
    });
    h += '</div>';
    if (q.multi) h += '<button type="button" class="btn multi-go" id="multiGo"' + (sel.length ? '' : ' disabled') + '>' + esc(q.button) + '</button>';
    h += '<div class="micro-slot" id="microSlot"></div></div>';
    $("qbody").innerHTML = h;
  }

  function renderName() {
    var nm = answers.name || PP.getName() || "";
    $("qbody").innerHTML =
      '<div class="slide"><h2 class="qtitle">What\'s your puppy\'s name?</h2>' +
      '<div class="namebox"><label class="sr" for="puppyName">Puppy’s name</label>' +
      '<input id="puppyName" type="text" maxlength="30" autocomplete="off" autocapitalize="words" enterkeyhint="done" value="' + esc(nm) + '">' +
      '<button class="btn" id="nameGo" type="button">Continue</button>' +
      '<p class="center"><button class="linklike skip" id="nameSkip" type="button">Skip</button></p></div>' +
      '<div class="micro-slot" id="microSlot"></div></div>';
  }

  /* "Older than 6 months": exit screen, no quiz, no buy button */
  function renderExit() {
    var E = window.EXIT_OLDER;
    try { history.pushState({ q: 0, exit: 1 }, ""); } catch (e) {}
    $("backBtn").hidden = true;
    $("qbody").innerHTML = '<div class="slide exit"><div class="exit-ic" aria-hidden="true">🐕</div><h2 class="qtitle">' + esc(E.title) + '</h2><p class="exit-t">' + esc(E.text) + '</p>' +
      '<button type="button" class="btn alt" id="exitBack">' + esc(E.button) + '</button></div>';
    ga("QuizExitOlder", {});
  }

  /* ---------- Hannah's short reply under the answer ---------- */
  function readMs(t) { var w = String(t).split(/\s+/).length; return Math.min(3000, Math.max(1200, w * 110)); }
  function reply(text, key, then) {
    busy = true;
    var slot = $("microSlot");
    slot.innerHTML = '<div class="micro" role="status"><span class="micro-who">Hannah, your guide</span><p></p></div>';
    slot.querySelector("p").textContent = text;
    $("qbody").classList.add("replied");
    var r = slot.firstChild.getBoundingClientRect();
    if (r.bottom > window.innerHeight - 10) slot.firstChild.scrollIntoView({ block: "end", behavior: still ? "auto" : "smooth" });
    ga("MicroReplyShown", { question: key });
    var done = false, fin = function () { if (done) return; done = true; clearTimeout(replyTimer); unbindTap(); $("qbody").classList.remove("replied"); then(); };
    replyTimer = setTimeout(fin, readMs(text));
    setTimeout(function () { bindTap(fin); }, 180);     // one tap anywhere moves on sooner
  }
  var tapFn = null;
  function bindTap(fn) { unbindTap(); tapFn = function () { fn(); }; document.addEventListener("click", tapFn, true); }
  function unbindTap() { if (tapFn) document.removeEventListener("click", tapFn, true); tapFn = null; }

  function logStep(key, v) {
    track("QuizStep", { step: step + 1, question: key, answer: v, seconds: Math.round((Date.now() - stepT) / 1000) });
  }
  function next() { go(step + 1, true); }

  function pick(v) {
    if (busy) return;
    var k = seq()[step], q = Q[k];
    if (k === "age" && v === "senior") { logStep(k, v); renderExit(); return; }
    if (k === "age") { if (v === "waiting") { answers.age = "8-12w"; answers.stage = "waiting"; } else { answers.age = v; delete answers.stage; } }
    else answers[k] = v;
    prune();
    logStep(k, v);
    document.querySelectorAll("#qbody .opt").forEach(function (b) { b.classList.toggle("sel", b.dataset.v === v); b.disabled = true; });
    setBar(step + 1);
    var t = q.replyAll || (q.reply && q.reply[v]);
    if (t) reply(t, k, next); else next();
  }
  function toggle(v) {
    if (busy) return;
    var p = pains(), i = p.indexOf(v);
    if (i >= 0) p.splice(i, 1); else p.push(v);
    var order = Q.pains.opts.map(function (o) { return o.v; });
    p.sort(function (a, b) { return order.indexOf(a) - order.indexOf(b); });
    answers.pains = p.join(",");
    document.querySelectorAll("#qbody .opt").forEach(function (b) { var on = p.indexOf(b.dataset.v) >= 0; b.classList.toggle("sel", on); b.setAttribute("aria-pressed", on); });
    $("multiGo").disabled = !p.length;
  }
  function confirmPains() {
    var p = pains(); if (!p.length || busy) return;
    prune();
    logStep("pains", p.join("+"));
    document.querySelectorAll("#qbody .opt, #multiGo").forEach(function (b) { b.disabled = true; });
    setBar(step + 1);
    reply(p.length === 1 ? Q.pains.replyOne : Q.pains.replyMany, "pains", next);
  }
  function submitName(skip) {
    if (busy) return;
    var nm = PP.setName(skip ? "" : ($("puppyName") ? $("puppyName").value : ""));
    if (nm) answers.name = nm; else delete answers.name;
    logStep("name", nm ? "given" : "skipped");
    try { $("puppyName").blur(); } catch (e) {}
    document.querySelectorAll("#nameGo, #nameSkip").forEach(function (b) { b.disabled = true; });
    setBar(total());
    var N = window.NAME_REPLY;
    reply(nm ? N.named.replace(/\{Name\}/g, nm) : (answers.age === "adult" ? N.skip.replace("your puppy", "your dog") : N.skip), "name", finish);
  }

  /* ---------- Finish: transition (about 3 s), then the result ---------- */
  function qsNoName(a) { var o = {}; Object.keys(a || {}).forEach(function (k) { if (a[k] && k !== "name") o[k] = a[k]; }); return new URLSearchParams(o).toString(); }
  /* Young adult dog: "your dog" where the text says "your puppy" (product name and buy button keep "puppy") */
  var DOG = false;
  function pupWord() { return DOG ? "your dog" : "your puppy"; }
  function poss(nm) { return nm ? nm + "\u2019s" : pupWord() + "\u2019s"; }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  function finish() {
    PP.save(answers);
    track("Lead", { content_name: "puppy_quiz", struggle: answers.struggle, age: answers.age, angle: ANGLE || "none" });
    try { history.replaceState({ res: 1 }, "", "?" + withCarry(qsNoName(answers)) + "#result"); } catch (e) {}
    show("analyzing");
    DOG = answers.age === "adult";
    var nm = answers.name || "", li = document.querySelectorAll("#buildLines li"), ready = $("buildReady");
    var txt = [
      "Putting " + poss(nm) + " evenings in order…",
      "Matching your answers to the " + (R.stageOf[answers.age] || "puppy") + " stage…",
      "Writing your first step for tonight…"
    ];
    li.forEach(function (el, i) { el.textContent = txt[i]; el.classList.toggle("on", still); });
    ready.classList.toggle("on", still);
    var a = answers;
    if (still) { setTimeout(function () { renderResult(a, false); }, 2000); return; }
    li.forEach(function (el, i) { setTimeout(function () { el.classList.add("on"); }, 100 + i * 750); });
    setTimeout(function () { ready.classList.add("on"); }, 2350);
    setTimeout(function () { renderResult(a, false); }, 3000);
  }

  /* ---------- Result ---------- */
  function fillTrack(s, age) {
    var tr = TRACKS[age] || TRACKS["8-12w"];
    return String(s).replace(/\{(potty|sleep|night)\}/g, function (m, k) { return tr[k] || ""; });
  }
  function tok(s, nm) {
    return String(s).replace(/\{Name\}/g, nm || cap(pupWord())).replace(/\{name\}/g, nm || pupWord()).replace(/\{pup\}/g, pupWord());
  }
  function listJoin(a) { return a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1]; }

  function renderResult(a, gen) {
    general = !!gen;
    a = a || {};
    current = a;
    DOG = !general && a.age === "adult";
    var nm = general ? "" : (a.name ? PP.cleanName(a.name) : ""), P = poss(nm), young = DOG ? "young dog" : "young puppy";
    var s = general ? "" : a.struggle, pr = s && PROFILES[s], p = general ? [] : (a.pains ? String(a.pains).split(",").filter(function (x) { return PROFILES[x]; }) : (s ? [s] : []));
    var waiting = !general && a.stage === "waiting";

    /* 1. mirror */
    $("resTitle").textContent = general ? "Your puppy check" : (nm ? nm + "’s puppy check is ready" : "Your puppy check is ready");
    var ul = $("mirrorList"); ul.innerHTML = "";
    var add = function (t) { var el = document.createElement("li"); el.textContent = t; ul.appendChild(el); };
    if (!general) {
      if (waiting) add("You’re getting ready for " + (nm || "your puppy") + ".");
      else if (R.stage[a.age]) add((nm || cap(pupWord())) + " is " + R.stage[a.age] + ".");
      if (R.mirrorPain[s]) add(R.mirrorPain[s]);
      if (p.length >= 2) add("And it’s not just that one.");
      if (a.guilt === "yes" || a.guilt === "some") add("You wanted this puppy so much, and some days you feel like you’re not keeping up.");
      if (a.doubt === "yes" || a.doubt === "maybe") add("Some nights, you’ve even wondered if you made a mistake.");
      else if (a.doubt === "tired") add("You’re exhausted.");
    }
    $("mirrorBox").hidden = general || !ul.children.length;

    /* 2. relief */
    var doubtful = !general && (a.guilt === "yes" || a.guilt === "some" || a.doubt === "yes" || a.doubt === "maybe");
    $("reliefText").innerHTML = doubtful
      ? "<b>You didn’t make a mistake.</b> You have a " + young + " who needs small, simple steps, in the right order, and nobody gave you that order. It’s not a bad puppy, and you’re not a bad owner. The map was missing."
      : "<b>You’re not behind.</b> You have a " + young + " who needs small, simple steps, in the right order. With the right steps, your evenings get clearer.";

    /* 3. profile */
    if (pr) {
      var fr = String(pr.friction || ""), m = fr.match(/^(Your biggest trap:)\s*(.*)$/);
      $("profileCard").innerHTML = '<div class="big" aria-hidden="true">' + pr.emoji + '</div><h2 class="profile-h">' + esc(pr.name) + '</h2>' +
        '<p class="tagline">' + esc(pr.tag) + '</p><p class="blurb">' + esc(pr.blurb) + '</p>' +
        (fr ? '<p class="friction"><b>Your biggest trap:</b> ' + esc(m ? m[2] : fr) + '</p>' : '');
    } else {
      $("profileCard").innerHTML = '<div class="big" aria-hidden="true">🐾</div><p class="blurb neutral">Every puppy is different. The plan starts from your puppy’s age and what’s hardest right now.</p>';
    }
    var others = p.filter(function (x) { return x !== s; }).map(function (x) { return R.painName[x]; });
    $("alsoLine").hidden = !(pr && others.length);
    if (pr && others.length) $("alsoLine").textContent = "You also mentioned " + listJoin(others) + ". They usually ease once " + R.painName[s] + " has a routine.";

    /* 4. the light (no time frame) */
    $("sceneText").textContent = tok(general || !R.scene[s] ? R.scene.general : R.scene[s], nm);

    /* 5. first step: Day 1 of the Week 1 for the main pain (general: biting) */
    $("stepTitle").textContent = waiting ? "Here’s your first step for the big day" : "Here’s your first step for tonight";
    var d = (WEEK1[pr ? s : "biting"] || [])[0];
    $("firstStep").innerHTML = d ? '<span class="tag">Day 1</span><h3>' + esc(d.t) + '</h3><div class="step">' + esc(fillTrack(d.step, a.age)) + '</div>' +
      '<p class="why"><b>Why it works:</b> ' + esc(d.why) + '</p>' : "";

    /* 6-11. plan, objection, price, FAQ, close */
    $("planLine").textContent = "One small step a day, for 21 days, made for " + (general || !R.stageOf[a.age] ? "your puppy’s age." : P + " " + R.stageOf[a.age] + " stage.");
    $("whyNot").textContent = "There’s plenty of puppy advice out there. The hard part isn’t finding it. It’s knowing what to do first. This plan puts it in order, one step at a time, made for " + P + " age.";
    $("priceTitle").textContent = "Ready to start " + P + " first step?";
    $("faqAge").textContent = "It\u2019s made for puppies from about 8 weeks, and for young adult dogs past the puppy stage (not senior). Your plan is matched to " + P + " stage.";
    var Pbuy = nm ? P : "your puppy\u2019s";      // the buy button keeps "puppy"
    ["ctaPrice", "ctaBottom", "ctaSticky"].forEach(function (id) { $(id).textContent = "Start " + Pbuy + " plan \u2192"; });
    var q = withCarry(general ? "" : qsNoName(a));
    ["ctaPrice", "ctaBottom", "ctaSticky"].forEach(function (id) { $(id).href = PP.checkoutUrl(FUNNEL.HOTMART_CHECKOUT_URL, ANGLE, general ? null : a, q); });

    show("result");
    document.querySelectorAll(".wrap").forEach(function (w) { w.classList.add("res"); });
    watchResult();
  }

  /* Price seen, sticky bar (only from the price section down), result scroll depth */
  var priceSeen = false, scrollSent = {}, po = null;
  function hideSticky(off) {
    var st = $("resSticky"); st.classList.remove("show"); document.body.classList.remove("has-sticky");
    if (off) st.hidden = true;
  }
  function onResultScroll() {
    if ($("result").style.display !== "block") return;
    var top = $("resPrice").getBoundingClientRect().top, st = $("resSticky");
    if (top < window.innerHeight * 0.85) { st.hidden = false; st.classList.add("show"); document.body.classList.add("has-sticky"); }
    else hideSticky(false);
    var r = $("result").getBoundingClientRect(), h = r.height - window.innerHeight;
    if (h > 200) {
      var pct = (-r.top) / h * 100;
      [50, 75].forEach(function (k) { if (pct >= k && !scrollSent[k]) { scrollSent[k] = 1; ga("ResultScroll" + k, { version: general ? "general" : "quiz" }); } });
    }
  }
  function watchResult() {
    scrollSent = {}; priceSeen = false;
    if (po) po.disconnect();
    if ("IntersectionObserver" in window) {
      po = new IntersectionObserver(function (es) {
        es.forEach(function (en) { if (en.isIntersecting && !priceSeen) { priceSeen = true; track("PriceSeen", { value: FUNNEL.PRICE_FRONT, currency: "USD", position: "result_price" }); po.disconnect(); } });
      }, { threshold: 0.5 });
      po.observe(document.querySelector("#resPrice .price-card"));
    }
    onResultScroll();
  }
  var ticking = false;
  window.addEventListener("scroll", function () { if (ticking) return; ticking = true; requestAnimationFrame(function () { ticking = false; onResultScroll(); }); }, { passive: true });
  window.addEventListener("resize", onResultScroll);

  [["ctaPrice", "result_price"], ["ctaBottom", "result_bottom"], ["ctaSticky", "result_sticky"]].forEach(function (b) {
    $(b[0]).addEventListener("click", function () {
      track("ClickBuy", { value: FUNNEL.PRICE_FRONT, currency: "USD", content_name: "21-Day Puppy Plan", angle: ANGLE || "none", position: b[1] });
    });
  });

  /* ---------- "Go straight to the plan": general result, scrolled to the plan section (no price there) ---------- */
  function skipToPlan(fromLink) {
    if (fromLink) ga("SkipToPlan", { angle: ANGLE || "none" });
    try { history.pushState({ res: 1, skip: 1 }, "", location.pathname + (location.search || "") + "#plan"); } catch (e) {}
    renderResult(null, true);
    setTimeout(function () { var el = $("plan"); if (el) jump(el.getBoundingClientRect().top + window.pageYOffset - 12); }, 30);
  }

  /* ---------- Events ---------- */
  function startQuiz() {
    answers = {}; general = false;
    var nm = PP.getName(); if (nm) answers.name = nm;     // ?name= still prefills the name step
    show("quiz"); go(0, true);
  }
  $("startBtn").onclick = startQuiz;
  $("skipToPlan").addEventListener("click", function (e) { e.preventDefault(); skipToPlan(true); });
  $("backBtn").onclick = function () { ga("quiz_back", { from_step: step + 1 }); history.back(); };
  $("qbody").addEventListener("click", function (e) {
    if (e.target.closest("#exitBack")) { ga("quiz_exit_back", {}); go(0, true); return; }
    if (e.target.closest("#multiGo")) { confirmPains(); return; }
    var b = e.target.closest(".opt");
    if (b && !b.disabled) { if (seq()[step] === "pains") toggle(b.dataset.v); else pick(b.dataset.v); return; }
    if (e.target.closest("#nameGo")) submitName(false);
    else if (e.target.closest("#nameSkip")) submitName(true);
  });
  $("qbody").addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target.id === "puppyName") { e.preventDefault(); submitName(false); } });
  $("retake").onclick = function () {
    document.querySelectorAll(".wrap").forEach(function (w) { w.classList.remove("res"); });
    try { history.replaceState(null, "", location.pathname + (ANGLE ? "?a=" + ANGLE : "")); } catch (e) {}
    startQuiz();
  };

  /* Safari back / swipe: one history entry per question, so "back" stays inside the quiz */
  window.addEventListener("popstate", function (e) {
    var st = e.state;
    if (st && typeof st.q === "number" && !st.exit && $("result").style.display !== "block" && $("analyzing").style.display !== "block") {
      if (st.q >= seq().length) st.q = seq().length - 1;
      show("quiz"); go(st.q, false); return;
    }
    if (st && st.res && st.skip) { renderResult(null, true); return; }
    clearTimeout(replyTimer); unbindTap(); busy = false;
    document.querySelectorAll(".wrap").forEach(function (w) { w.classList.remove("res"); });
    show("intro");
  });

  /* Shared link or reload on the result: show it again; "#plan": the general result */
  if (location.hash === "#plan") { skipToPlan(false); }
  else if (location.hash === "#result" && new URLSearchParams(location.search).get("struggle")) {
    var saved = PP.load();
    if (saved) {
      var u = new URLSearchParams(location.search);
      ["pains", "guilt", "doubt", "evening", "stage", "accident", "trigger"].forEach(function (k) { if (u.get(k)) saved[k] = u.get(k); });
    }
    if (saved && saved.age && saved.struggle && PROFILES[saved.struggle]) renderResult(saved, false);
  }
})();
