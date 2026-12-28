/* The 60-second puppy check and its personalized, price-first result. */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var Q = window.QUIZ, R = window.RESULT;
  var step = 0, answers = {}, general = false;
  var memoryKey = "pp_result_preferences", ttl = 30 * 86400000;
  function clearMemory() {
    try {
      [memoryKey,PP.KEY].forEach(function (key) { localStorage.removeItem(key); });
      [PP.NAME_KEY,PP.TIME_KEY,PP.ANGLE_KEY].forEach(function (key) { sessionStorage.removeItem(key); });
    } catch(e) {}
  }
  function readMemory() {
    try {
      var x = JSON.parse(localStorage.getItem(memoryKey));
      if (x && Number.isFinite(x.until) && x.until > Date.now()) return x;
      if (x) clearMemory();
    } catch(e) {}
    return {};
  }
  var memory = readMemory();
  function remember(mode) {
    if (mode) memory.mode = mode;
    if (ANGLE) memory.angle = ANGLE;
    if (!memory.until) memory.until = Date.now() + ttl;
    try { localStorage.setItem(memoryKey, JSON.stringify(memory)); } catch(e) {}
    $("forgetResult").hidden = false;
  }
  var ANGLE = PP.getAngle(), ANG = ANGLE ? window.ANGLES[ANGLE] : null;   // ad angle (?a=); the headline is swapped inline in index.html
  PP.carry();                                                             // remember the ad's utm_* params
  if (ANGLE || previousResult()) remember();
  $("forgetResult").hidden = !memory.until;
  $("forgetResult").onclick = function () {
    clearMemory();
    memory = {};
    answers = {};
    location.replace(location.pathname);
  };
  function withCarry(qs) { var c = PP.carry(); return qs + (c ? (qs ? "&" : "") + c : ""); }
  function ga(n, p) { if (typeof window.trackGA === "function") window.trackGA(n, p || {}); }
  function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]; }); }
  function store(get, k, v) { try { return get ? sessionStorage.getItem(k) : sessionStorage.setItem(k, v); } catch (e) { return null; } }
  var still = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  /* scroll without the page's smooth scrolling (and without the "instant" value older Safari rejects) */
  function jump(y) { var h = document.documentElement, b = h.style.scrollBehavior; h.style.scrollBehavior = "auto"; window.scrollTo(0, y); h.style.scrollBehavior = b; }
  // One offer impression per transition, including resume, #plan and #result.
  var offerTracked = false;
  function trackVisibleOffer() {
    if (offerTracked || document.hidden || $("result").style.display !== "block") return;
    offerTracked = true;
    try {
      track("ViewContent", { value: FUNNEL.PRICE_FRONT, currency: "USD", content_name: "21-Day Puppy Plan", content_type: "product", angle: ANGLE || "none" });
    } catch (err) { console.warn("Offer tracking unavailable"); }
  }
  document.addEventListener("visibilitychange", trackVisibleOffer);
  function show(id) {
    ["intro", "quiz", "analyzing", "result"].forEach(function (s) { $(s).style.display = (s === id ? "block" : "none"); });
    if (id === "result") trackVisibleOffer();
    else {
      offerTracked = false;
      hideSticky(true);
      if (stopReading) { stopReading(); stopReading = null; }
      if (po) po.disconnect();
    }
    if (id === "intro") $("resumePlan").hidden = !previousResult();
    jump(0);
  }

  /* ---------- Question order (branching) ---------- */
  function pains() { return answers.pains ? String(answers.pains).split(",").filter(Boolean) : []; }
  function seq() {
    var s = ["age", "pains"], p = pains();
    if (p.length >= 2) s.push("struggle");
    if (answers.stage === "waiting") return s.concat(["alone", "name"]);   // no puppy at home yet: skip the "right now" questions
    var k = answers.struggle && window.PAIN_Q[answers.struggle];
    s.push(k || "q4");
    return s.concat(["doubt", "alone", "name"]);
  }
  function total() { return answers.pains ? seq().length : (answers.stage === "waiting" ? 5 : 7); }
  /* The question as shown: someone still waiting for the puppy gets the "waiting" texts */
  function view(k) { var q = Q[k]; return answers.stage === "waiting" && q.waiting ? Object.assign({}, q, q.waiting) : q; }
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
    var q = view(k), opts = Q[k].opts, texts = answers.stage === "waiting" ? Q.pains.waiting.texts : {}, h = '<div class="slide"><h2 class="qtitle">' + esc(q.title) + '</h2>';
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
           '<span class="em" aria-hidden="true">' + o.em + '</span><span>' + esc((k === "pains" || k === "struggle") && texts[o.v] || o.t) + '</span>' + (q.multi ? '<span class="tick" aria-hidden="true"></span>' : '') + '</button>';
    });
    h += '</div>';
    if (q.multi) h += '<button type="button" class="btn multi-go" id="multiGo"' + (sel.length ? '' : ' disabled') + '>' + esc(q.button) + '</button>';
    h += '<div class="micro-slot" id="microSlot"></div></div>';
    $("qbody").innerHTML = h;
  }

  function renderName() {
    var nm = answers.name || PP.getName() || "";
    $("qbody").innerHTML =
      '<div class="slide"><h2 class="qtitle">What\'s your ' + (answers.age === "adult" ? "dog" : "puppy") + '\'s name?</h2>' +
      '<div class="namebox"><label class="sr" for="puppyName">Puppy’s name</label>' +
      '<input id="puppyName" type="text" maxlength="30" autocomplete="off" autocapitalize="words" enterkeyhint="done" value="' + esc(nm) + '">' +
      '<label for="dailyTime" style="display:block;margin:16px 0 6px;font-weight:700">Daily practice time (optional)</label>' +
      '<select id="dailyTime" style="width:100%;padding:12px;font:inherit;border:1px solid var(--line);border-radius:12px;background:white;color:var(--ink)"><option value="">I’m not sure yet</option>' +
      ["5","10","15","20","30"].map(function (t) { return '<option value="' + t + '"' + (answers.time === t ? " selected" : "") + '>' + t + ' minutes a day</option>'; }).join("") + '</select>' +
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
    if (key === "guilt" || key === "doubt") v = "answered";
    track("QuizStep", { step: step + 1, question: key, answer: v, seconds: Math.round((Date.now() - stepT) / 1000) });
  }
  function next() { go(step + 1, true); }

  function pick(v) {
    if (busy) return;
    var k = seq()[step], q = view(k);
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
    var q = view("pains");
    reply(p.length === 1 ? q.replyOne : q.replyMany, "pains", next);
  }
  function submitName(skip) {
    if (busy) return;
    var nm = PP.setName(skip ? "" : ($("puppyName") ? $("puppyName").value : ""));
    if (nm) answers.name = nm; else delete answers.name;
    var dailyTime = PP.setTime(skip ? "" : $("dailyTime").value);
    if (dailyTime) answers.time = dailyTime; else delete answers.time;
    logStep("name", nm ? "given" : "skipped");
    try { $("puppyName").blur(); } catch (e) {}
    document.querySelectorAll("#nameGo, #nameSkip").forEach(function (b) { b.disabled = true; });
    setBar(total());
    var N = window.NAME_REPLY;
    reply(nm ? N.named.replace(/\{Name\}/g, nm) : (answers.age === "adult" ? N.skip.replace("your puppy", "your dog") : N.skip), "name", finish);
  }

  /* ---------- Finish: transition (about 3 s), then the result ---------- */

  /* Young adult dog: "your dog" where the text says "your puppy" (product name and buy button keep "puppy") */
  var DOG = false;
  function pupWord() { return DOG ? "your dog" : "your puppy"; }
  function poss(nm) { return nm ? nm + "\u2019s" : pupWord() + "\u2019s"; }


  function finish() {
    delete answers.guilt; delete answers.doubt;
    PP.save(answers);
    memory.until = Date.now() + ttl;
    remember();
    track("Lead", { content_name: "puppy_quiz", struggle: answers.struggle, age: answers.age, angle: ANGLE || "none" });
    try { history.replaceState({ res: 1 }, "", "?" + withCarry(PP.qs(answers)) + "#result"); } catch (e) {}
    show("analyzing");
    DOG = answers.age === "adult";
    var nm = answers.name || "", li = document.querySelectorAll("#buildLines li"), ready = $("buildReady");
    var txt = [
      "Choosing a starting point for " + (nm || pupWord()) + "…",
      "Matching the plan to your routine…",
      "Finding your first step…"
    ];
    li.forEach(function (el, i) { el.textContent = txt[i]; el.classList.toggle("on", still); });
    ready.classList.toggle("on", still);
    var a = answers;
    if (still) { setTimeout(function () { renderResult(a, false); }, 2000); return; }
    li.forEach(function (el, i) { setTimeout(function () { el.classList.add("on"); }, 100 + i * 750); });
    setTimeout(function () { ready.classList.add("on"); }, 2350);
    setTimeout(function () { renderResult(a, false); }, 3000);
  }

  /* Product and price are stable. Only content below the fold can change. */
  var stopReading = null;
  var kit = Array.from($("fullKit").querySelectorAll("[data-kit]"));
  var faq = Array.from($("rsFaq").querySelectorAll("details"));
  function renderResult(a, gen) {
    if (stopReading) stopReading();
    general = !!gen;
    a = a || {};
    DOG = a.age === "adult";
    var prior = Object.prototype.hasOwnProperty.call(window.ANGLES,memory.angle) && window.ANGLES[memory.angle];
    var m = LanternOffer.match(a, (ANG || prior || {}).struggle);
    var nm = PP.cleanName(a.name || ""), P = poss(nm);
    var topic = m.topic;
    $("matchLabel").textContent = m.label;
    $("resTitle").textContent = m.title;
    $("matchText").textContent = m.intro;
    $("emailTitle").textContent = "Hear from us about " + P + " first steps";
    $("pageSample").src = "assets/previews/kit-" + topic.sample + ".webp";
    $("pageSample").alt = topic.label;
    $("pageLabel").textContent = topic.label;
    $("stepTitle").textContent = m.tip[0];
    $("exercise").textContent = m.tip[1];
    $("routine").textContent = m.routine;
    $("routine").hidden = !m.routine;
    $("rsStep").hidden = !m.primary && !m.waiting;
    $("faqAge").textContent = "It’s made for puppies from about 8 weeks and young adult dogs. It isn’t designed for senior dogs.";
    document.querySelectorAll("#result details").forEach(function (el) { el.open = false; });
    var q = withCarry(general ? "" : PP.qs(a));
    ["ctaPrice", "ctaBottom", "ctaSticky"].forEach(function (id) {
      $(id).textContent = nm && nm.length < 15 ? "Get " + P + " plan →" : "Get the 21-Day Plan →";
      $(id).href = PP.checkoutUrl(FUNNEL.HOTMART_CHECKOUT_URL, ANGLE, general ? null : a, q);
      PP.bindPlan($(id), general ? null : a);
    });
    function personalize(id, preference) {
      var mode = preference || m.defaultMode;
      var format = mode === "paper" ? (m.primary === "potty" ? "sheet" : "paper") : mode === "app" ? "app" : "plan";
      if (id === "plan") {
        var lines = {
          app:["Your next step on your phone", "Open the app for today’s step, check it off and pick up where you left off. Keep the guide to " + topic.focus + " handy for practice."],
          paper:["A routine you can put on the fridge", "Print the daily plan and use the trackers to compare notes on " + topic.focus + ". Anyone helping at home can follow along."],
          routine:["How the 21 days fit together", "Start with one daily step. Build a routine around " + topic.focus + ", then practice in everyday situations."]
        };
        $("planTitle").textContent = lines[mode][0];
        $("planLine").textContent = lines[mode][1];
      } else if (id === "rsInside") {
        var priority = [m.waiting ? "start" : m.primary, preference && format, m.secondary, m.primary].concat(m.chosen,[format,"app","plan","audio"]);
        var selected = Array.from(new Set(priority.filter(Boolean))).slice(0,3);
        var more = $("fullKit").querySelector("ul");
        selected.forEach(function (key) { $("highlights").appendChild(kit.find(function (li) { return li.dataset.kit === key; })); });
        kit.forEach(function (li) { if (selected.indexOf(li.dataset.kit) === -1) more.appendChild(li); });
      } else {
        var first = mode === "app" ? $("accessQuestion") : faq[0];
        $("rsFaq").appendChild(first);
        faq.forEach(function (item) { if (item !== first) $("rsFaq").appendChild(item); });
      }
    }
    var lastMode = ["paper","app","routine"].includes(memory.mode) ? memory.mode : "";
    ["plan","rsInside","rsFaq"].forEach(function (id) { personalize(id,lastMode); });
    show("result");
    document.querySelectorAll(".wrap").forEach(function (w) { w.classList.add("res"); });
    stopReading = LanternOffer.observe($("result"),personalize,remember,lastMode);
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
    var bottom = $("ctaPrice").getBoundingClientRect().bottom, st = $("resSticky");
    if (bottom < 0 && $("ctaBottom").getBoundingClientRect().top > innerHeight) { st.hidden = false; st.classList.add("show"); document.body.classList.add("has-sticky"); }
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
        es.forEach(function (en) { if (en.isIntersecting && en.intersectionRatio >= 1 && !priceSeen) { priceSeen = true; track("PriceSeen", { value: FUNNEL.PRICE_FRONT, currency: "USD", position: "result_price" }); po.disconnect(); } });
      }, { threshold: 1 });
      po.observe(document.querySelector("#resPrice .amount strong"));
    }
    onResultScroll();
  }
  var ticking = false;
  window.addEventListener("scroll", function () { if (ticking) return; ticking = true; requestAnimationFrame(function () { ticking = false; onResultScroll(); }); }, { passive: true });
  window.addEventListener("resize", onResultScroll);

  [["ctaPrice", "result_price"], ["ctaBottom", "result_bottom"], ["ctaSticky", "result_sticky"]].forEach(function (b) {
    $(b[0]).addEventListener("click", function (e) {
      if (e.defaultPrevented || this.lpPending || this.hostname !== "pay.hotmart.com") return;
      track("ClickBuy", { value: FUNNEL.PRICE_FRONT, currency: "USD", content_name: "21-Day Puppy Plan", angle: ANGLE || "none", position: b[1] });
    });
  });

  /* Real page from the kit: tap to read it larger */
  var zoom = $("pageZoom");
  $("pageOpen").addEventListener("click", function () {
    $("pageZoomImg").src = $("pageSample").src; $("pageZoomImg").alt = $("pageSample").alt;
    ga("PageSampleOpen", { content_name: $("pageLabel").textContent });
    if (zoom.showModal) { zoom.showModal(); zoom.scrollTop = 0; } else window.open($("pageSample").src);
  });
  zoom.addEventListener("click", function (e) { if (e.target === zoom || e.target.closest("button")) zoom.close(); });
  $("resultAudio").addEventListener("play", function () { track("PlaySampleAudio", { position: "result" }); }, { once: true });

  /* The direct path opens at the same offer, using only the ad topic. */
  function skipToPlan(fromLink) {
    if (fromLink) ga("SkipToPlan", { angle: ANGLE || "none" });
    try { history.pushState({ res: 1, skip: 1 }, "", location.pathname + (location.search || "") + "#plan"); } catch (e) {}
    renderResult(null, true);
    jump(0);
  }

  /* ---------- Events ---------- */
  function startQuiz() {
    answers = {}; general = false;
    var nm = PP.getName(); if (nm) answers.name = nm;     // ?name= still prefills the name step
    show("quiz"); go(0, true);
  }
  function previousResult() {
    try {
      if (localStorage.getItem("pp_bought") === "1") return null;
      var last = JSON.parse(localStorage.getItem(PP.KEY));
      return last && Object.prototype.hasOwnProperty.call(R.stage,last.age) && Object.prototype.hasOwnProperty.call(PROFILES,last.struggle) ? last : null;
    } catch(e) { return null; }
  }
  $("resumePlan").onclick = function () {
    var last = previousResult();
    if (!last) { $("resumePlan").hidden = true; return; }
    var data = withCarry(PP.qs(last));
    try { history.pushState({res:1}, "", "?" + data + "#result"); } catch(e) {}
    renderResult(last,false);
  };
  $("resumePlan").hidden = !previousResult();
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
      ["pains", "evening", "stage", "accident", "trigger"].forEach(function (k) { if (u.get(k)) saved[k] = u.get(k); });
    }
    if (saved && Object.prototype.hasOwnProperty.call(R.stage,saved.age) && Object.prototype.hasOwnProperty.call(PROFILES,saved.struggle)) renderResult(saved, false);
  }
})();
