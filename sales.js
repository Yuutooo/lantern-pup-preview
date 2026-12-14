(function () {
  var a = PP.load();
  var qs = a ? PP.qs(a) : "";
  var name = a && a.name ? PP.cleanName(a.name) : "";
  var $ = function (id) { return document.getElementById(id); };
  var struggle = a && window.PROFILES && PROFILES[a.struggle] ? a.struggle : "";
  var you = name || "your puppy";              // "Max" or "your puppy"
  var yourPoss = PP.possessive(name, "your puppy\u2019s");
  var angle = PP.getAngle();                   // ad angle (?a=), carried from the quiz

  function txt(el, t) { el.textContent = t; }

  // Personalised reminder of the quiz result (name with clean fallback)
  if (a && window.PROFILES && PROFILES[a.struggle]) {
    var p = PROFILES[a.struggle], tr = TRACKS[a.age];
    var box = $("yourPlan");
    box.style.display = "block";
    box.innerHTML = '<span class="planlabel" id="planLabel"></span><b>' + p.emoji + ' Your profile: ' + p.name + '</b><br><span class="small">Your plan starts with <b>' + tr.name + '</b>, with extra help for ' +
      ({potty:"potty training",biting:"biting & nipping",night:"nights & the crate",barking:"barking & calm"})[a.struggle] + '. Your Week 1 preview is waiting inside.</span>';
    txt($("planLabel"), "\uD83D\uDCCB " + PP.planTitle(name));
    var eb = document.querySelector("#price .eyebrow"); if (eb) txt(eb, PP.planTitle(name));
  }

  /* ---------- "Your plan, built for [Name]": lines from the quiz answers + the first 3 days ----------
     Only with quiz answers (age + struggle); without them the block stays hidden and the page is as before. */
  function planBuilt(t) {
    var box = $("planBuilt"), tr = a && window.TRACKS ? TRACKS[a.age] : null, pr = struggle ? PROFILES[struggle] : null;
    if (!box || !tr || !pr) return;
    var AD = window.ADAPT || {}, li = [];
    var row = function (em, label, text) { li.push('<li><span class="pb-em" aria-hidden="true">' + em + '</span><div><b>' + label + '</b> ' + text + '</div></li>'); };
    var esc = function (v) { var d = document.createElement("div"); d.textContent = v; return d.innerHTML; };
    row("\uD83C\uDF82", esc(tr.name) + ".", "Potty breaks " + esc(tr.potty) + ", and short sessions sized for this age.");
    row(pr.emoji, "Week 1 focus: " + ({ potty: "the potty rhythm", biting: "biting and nipping", night: "nights and the crate", barking: "barking and calm" })[struggle] + ".", esc(pr.friction));
    ["alone", "home", "size"].forEach(function (k) {
      var o = AD[k] && a[k] && Object.prototype.hasOwnProperty.call(AD[k], a[k]) ? AD[k][a[k]] : null;
      if (o) row({ alone: "\uD83C\uDFE0", home: "\uD83D\uDEAA", size: "\uD83D\uDCCF" }[k], esc(o.t) + ".", esc(o.tip));
    });
    if (t && PP.TIMES[t]) row(PP.TIMES[t].emoji, "Your 10 minutes: " + esc(PP.TIMES[t].label) + ".", esc(PP.TIMES[t].tip));
    var fill = function (x) { return String(x).replace(/\{(potty|sleep|night)\}/g, function (m, k) { return tr[k] || ""; }); };
    var wk = (window.WEEK1 && WEEK1[struggle]) || [];
    var days = wk.map(function (d, i) { return '<li><b>Day ' + (i + 1) + ': ' + esc(d.t) + '</b><span>' + esc(fill(d.step)) + '</span></li>'; }).join("");
    box.innerHTML = '<h2 class="pb-h"></h2><ul class="pb-list">' + li.join("") + '</ul>' +
      (days ? '<p class="pb-sub">Your first week starts like this</p><ol class="pb-days">' + days + '</ol>' : "") +
      '<p class="small pb-note">Same 21 days in the same order for every dog. These notes change what you watch for and how you fit it into your day.</p>';
    box.querySelector(".pb-h").textContent = "Your plan, built for " + (name || "your puppy");
    box.hidden = false;
  }

  /* ---------- Micro-commitment: reflect (or ask for) the 10-minute window ---------- */
  function paintTime(t) {
    document.querySelectorAll("#timeOpts .time-opt").forEach(function (b) {
      var on = b.dataset.t === t; b.classList.toggle("sel", on); b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    var ok = $("timeOk");
    if (t && PP.TIMES[t]) { ok.hidden = false; ok.textContent = "\u23F0 Built around your " + PP.TIMES[t].label + " window \u2014 just 10 minutes, then close it. " + PP.TIMES[t].tip; }
    else { ok.hidden = true; ok.textContent = ""; }
  }
  var chosenTime = PP.getTime();
  paintTime(chosenTime);
  planBuilt(chosenTime);
  $("timeOpts").addEventListener("click", function (e) {
    var b = e.target.closest(".time-opt"); if (!b) return;
    var t = PP.setTime(b.dataset.t); if (!t) return;
    chosenTime = t; paintTime(t); planBuilt(t);
    var cur = PP.load();
    if (cur) {
      cur.time = t; PP.save(cur);
      history.replaceState(null, "", "?" + PP.qs(cur));
    } else {
      var sp = new URLSearchParams(location.search); sp.set("time", t);
      history.replaceState(null, "", "?" + sp.toString());
    }
    track("TimeWindowChosen", { content_name: t });
  });

  // Name spots in the tonight block
  document.querySelectorAll("[data-pname-lc]").forEach(function (el) { txt(el, you); });
  document.querySelectorAll("[data-pposs]").forEach(function (el) { txt(el, yourPoss); });

  /* ---------- Tonight's step 3: tailored to the main struggle ---------- */
  var TONIGHT = {
    potty: '<b>Set up the potty rhythm.</b> Open Day 2, "The Potty Routine," in <code>01-The-21-Day-Puppy-Plan.pdf</code>. Tonight, take ' + you + ' to one outdoor spot after eating, after play and one last time right before bed. Stand still, say "Go potty" as they start, then "Yes!" and a tiny treat the moment they finish.',
    biting: '<b>Get ready for the bitey hour.</b> Open the Biting &amp; Nipping Guide in <code>03-Quick-Guides-Biting-Night-Troubleshooting.pdf</code>. Tonight, put a toy in every room and one in your pocket, and plan a nap with a chew before ' + yourPoss + ' usual bitey hour. When teeth touch skin: freeze, offer a toy, praise toy-biting.',
    night: '<b>Run tonight\u2019s wind-down.</b> Open the Night &amp; Crate Routine in <code>03-Quick-Guides-Biting-Night-Troubleshooting.pdf</code>. Keep the last hour calm, take ' + you + ' for a final potty break about 10 minutes before bed, then into the crate with a chew, lights low, crate next to your bed. If they cry, ask "could they need to potty?" and keep any night trip quiet and boring.',
    barking: '<b>Meet the need before the noisy time.</b> Open the troubleshooting guide in <code>03-Quick-Guides-Biting-Night-Troubleshooting.pdf</code>. Tonight, before ' + yourPoss + ' usual wild hour, scatter a few treats on a towel for a sniffing game and offer a chew. Plan ahead so you\u2019re not chasing the zoomies.',
    none: '<b>Do Day 1: "Yes!" Means Something Good.</b> Open <code>01-The-21-Day-Puppy-Plan.pdf</code> and go to Day 1. Sit on the floor with 10 tiny treats, say "Yes!" in a happy voice and give a treat within one second. Do 10 repetitions, then stop.'
  };
  $("tonightStep3").innerHTML = TONIGHT[struggle || "none"];
  if (struggle) {
    var lead = $("tonightLead");
    lead.innerHTML = 'Open the kit tonight and do three small things, matched to your biggest struggle. About ten minutes of setup and reading. It won\u2019t fix everything, but it gives ' + (name ? name + ' and you' : 'your puppy and you') + ' a calmer place to start.';
  }

  /* ---------- Order bump copy tailored to the struggle ---------- */
  var BUMP = {
    potty: { hook: 'Keep the \u201CAccident on the Rug\u201D card by the door.', text: 'Print these 20 Rescue Cards for the exact moment a puddle shows up. Card 2 tells you what to do in the next 60 seconds (a calm \u201COops!\u201D, carry ' + you + ' outside), the reaction that usually makes it worse (scolding), and when to call your vet. Cards 6 and 7 cover \u201CWon\u2019t Pee Outside\u201D and \u201CAccident in the Crate.\u201D', img: "kit-rescue-cards-1-2", cap: "Puppy Rescue Cards 1\u20132: Biting and Accident on the Rug" },
    biting: { hook: 'Keep the \u201CMy Puppy Won\u2019t Stop Biting\u201D card on the fridge for when teeth come out.', text: 'Print these 20 Rescue Cards so the next 60 seconds are already planned: freeze, offer a toy, and a calm break if teeth still touch skin, plus what not to do and what to set up for next time. Cards 9 and 10 cover biting the kids and chewing the furniture.', img: "kit-rescue-cards-1-2", cap: "Puppy Rescue Cards 1\u20132: Biting and Accident on the Rug" },
    night: { hook: 'Print these 20 Rescue Cards for the exact 3 AM crying moment.', text: 'Card 3, \u201CCrying at 3 AM,\u201D walks you through it: carry ' + you + ' out quietly, lights low, few words, no play, then straight back to the crate with a chew. Cards 7 and 8 cover accidents in the crate and barking in the pen.', img: "kit-rescue-cards-3-4", cap: "Puppy Rescue Cards 3\u20134: Crying at 3 AM and Evening Zoomies" },
    barking: { hook: 'Keep the \u201CEvening Zoomies Gone Wild\u201D and \u201CNon-Stop Barking in the Pen\u201D cards where you can grab them.', text: 'Print these 20 Rescue Cards for the chaos hour: what to do in the next 60 seconds, the reaction that usually backfires, and how to make it less likely tomorrow. Card 4 covers evening zoomies, card 8 barking in the pen, card 16 leash pulling.', img: "kit-rescue-cards-3-4", cap: "Puppy Rescue Cards 3\u20134: Crying at 3 AM and Evening Zoomies" }
  };
  var bumpCap = "Puppy Rescue Cards (optional add-on): sample cut sheet";
  var bumpImg = "kit-rescue-cards-1-2";
  if (struggle && BUMP[struggle]) {
    var B = BUMP[struggle];
    $("bumpHook").hidden = false; txt($("bumpHook"), B.hook);
    txt($("bumpText"), B.text);
    bumpImg = B.img; bumpCap = B.cap;
    $("bumpImg").src = "assets/previews/" + bumpImg + "-thumb.webp";
    $("bumpImg").alt = bumpCap;
  }

  /* ---------- Peek Inside gallery + lightbox ---------- */
  var PEEK = [
    { src: "assets/previews/kit-day1-plan.webp", cap: "Day 1 of the 21-Day Plan \u00B7 01-The-21-Day-Puppy-Plan.pdf" },
    { src: "assets/previews/kit-sample-tracker-pip.webp", cap: "Filled sample tracker (Pip) \u00B7 02-Printable-Trackers-and-Sample.pdf" },
    { src: "assets/previews/kit-fridge-cheat-sheet.webp", cap: "Fridge Cheat Sheet \u00B7 04-Fridge-Cheat-Sheet.pdf" },
    { src: "assets/previews/kit-rescue-cards-1-2.webp", cap: "Rescue Cards cut sheet \u00B7 optional add-on \u00B7 Puppy-Rescue-Cards.pdf" }
  ];
  var lb = $("lb"), lbImg = $("lbImg"), lbCap = $("lbCap"), list = PEEK, idx = 0, opener = null;
  function paint() { lbImg.src = list[idx].src; lbImg.alt = list[idx].cap; txt(lbCap, list[idx].cap); $("lbPrev").hidden = $("lbNext").hidden = list.length < 2; }
  function openLb(l, i, from) { list = l; idx = i; opener = from || null; paint(); lb.hidden = false; document.body.classList.add("lb-open"); $("lbClose").focus(); }
  function closeLb() { lb.hidden = true; document.body.classList.remove("lb-open"); lbImg.removeAttribute("src"); if (opener) opener.focus(); }
  function move(d) { idx = (idx + d + list.length) % list.length; paint(); }
  document.querySelectorAll(".peek-btn").forEach(function (b) {
    b.addEventListener("click", function () { openLb(PEEK, +b.dataset.i, b); });
  });
  $("bumpThumb").addEventListener("click", function () { openLb([{ src: "assets/previews/" + bumpImg + ".webp", cap: bumpCap }], 0, $("bumpThumb")); });
  $("lbClose").addEventListener("click", closeLb);
  $("lbPrev").addEventListener("click", function () { move(-1); });
  $("lbNext").addEventListener("click", function () { move(1); });
  lb.addEventListener("click", function (e) { if (e.target === lb) closeLb(); });
  document.addEventListener("keydown", function (e) {
    if (lb.hidden) return;
    if (e.key === "Escape") closeLb();
    else if (e.key === "ArrowLeft" && list.length > 1) move(-1);
    else if (e.key === "ArrowRight" && list.length > 1) move(1);
    else if (e.key === "Tab") {      // keep focus inside the dialog
      var f = Array.prototype.filter.call(lb.querySelectorAll("button"), function (x) { return !x.hidden; });
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  // Free sample audio: use the configured path
  if (FUNNEL.FREE_AUDIO_MP3) $("salesAudio").setAttribute("src", FUNNEL.FREE_AUDIO_MP3);
  $("salesAudio").addEventListener("play", function () { track("PlaySampleAudio", { content_name: "audio_01_sales" }); }, { once: true });

  // "Buy button clicked" event (event map approved 2026-12-14: ClickBuy; Hotmart itself fires InitiateCheckout when the checkout opens).
  var BUY_EVENT = "ClickBuy";

  // sck for Hotmart reports: "source|angle|struggle|age", max 30 chars, no underscore (Hotmart limit).
  // e.g. "fb|nights|night|12-16w". Missing parts are "-". The puppy's name is never sent.
  function sckValue() {
    var src = "", p = new URLSearchParams(location.search);
    try { src = p.get("utm_source") || (JSON.parse(sessionStorage.getItem(PP.UTM_KEY) || "{}") || {}).utm_source || ""; } catch (e) {}
    src = String(src).toLowerCase();
    src = /^(fb|facebook|meta)/.test(src) ? "fb" : /^(ig|insta)/.test(src) ? "ig" : src.replace(/[^a-z0-9]/g, "").slice(0, 3) || "org";
    var clean = function (v) { return String(v || "").replace(/[^a-zA-Z0-9-]/g, "") || "-"; };
    return [src, clean(angle), clean(a && a.struggle), clean(a && a.age)].join("|").slice(0, 30);
  }

  // Checkout link: the offer's Hotmart URL + the params the funnel already has in the page URL (utm, a, ...)
  // + sck. The puppy's name is never sent. Hotmart's own "off" param is left as-is.
  function checkoutUrl(base) {
    var u = new URL(base, location.href);
    try {
      new URLSearchParams(location.search).forEach(function (v, k) {
        if (!v || k === "off" || k === "name" || k === "sck") return;
        if (!u.searchParams.has(k)) u.searchParams.set(k, v);
      });
    } catch (e) {}
    if (!u.searchParams.has("sck")) u.searchParams.set("sck", sckValue());
    return u.toString();
  }
  function markCheckout() { try { sessionStorage.setItem("pp_went_checkout", "1"); } catch (e) {} }

  document.querySelectorAll("a.cta").forEach(function (el) {
    el.setAttribute("href", checkoutUrl(FUNNEL.HOTMART_CHECKOUT_URL));
    el.addEventListener("click", function () {
      markCheckout();
      track(BUY_EVENT, { value: FUNNEL.PRICE_FRONT, currency: "USD", content_name: "21-Day Puppy Plan", angle: angle || "none" });
    });
  });

  /* ---------- Downsell (US$19) ----------
     Off while FUNNEL.HOTMART_DOWNSELL_URL is the placeholder. Never for buyers (thanks.html sets pp_bought).
     Opens automatically at most once per session: back from the checkout, or exit intent
     (desktop: mouse leaves through the top; touch: fast scroll up after passing the price box).
     The small "Not ready yet?" link under the price box opens it any time. */
  var ds = $("downsell"), dsUrl = String(FUNNEL.HOTMART_DOWNSELL_URL || "");
  var dsOn = /^https:\/\//.test(dsUrl);
  var bought = false;
  try { bought = localStorage.getItem("pp_bought") === "1"; } catch (e) {}
  var dsOpener = null;
  function dsShownThisSession() { try { return sessionStorage.getItem("pp_ds_shown") === "1"; } catch (e) { return false; } }
  function openDs(trigger, from) {
    if (!dsOn || bought || !ds.hidden || !lb.hidden) return;
    dsOpener = from || document.activeElement;
    try { sessionStorage.setItem("pp_ds_shown", "1"); sessionStorage.removeItem("pp_went_checkout"); } catch (e) {}
    ds.hidden = false; document.body.classList.add("ds-open");
    $("dsCta").focus();
    track("DownsellView", { content_name: "21-Day Puppy Plan downsell", trigger: trigger });
  }
  function closeDs() {
    if (ds.hidden) return;
    ds.hidden = true; document.body.classList.remove("ds-open");
    if (dsOpener && dsOpener.focus) dsOpener.focus();
  }
  function autoDs(trigger) { if (!dsShownThisSession()) openDs(trigger); }
  if (dsOn && !bought) {
    $("dsOpen").hidden = false;
    $("dsOpen").addEventListener("click", function () { openDs("link", $("dsOpen")); });
    var dsCta = $("dsCta");
    dsCta.setAttribute("href", checkoutUrl(dsUrl));
    dsCta.addEventListener("click", function () {
      markCheckout();
      track(BUY_EVENT, { value: FUNNEL.PRICE_DOWNSELL, currency: "USD", content_name: "21-Day Puppy Plan downsell", angle: angle || "none" });
    });
    $("dsClose").addEventListener("click", closeDs);
    $("dsNo").addEventListener("click", function () { track("DownsellNoThanks", {}); closeDs(); });
    ds.addEventListener("click", function (e) { if (e.target === ds) closeDs(); });
    document.addEventListener("keydown", function (e) {
      if (ds.hidden) return;
      if (e.key === "Escape") { closeDs(); return; }
      if (e.key === "Tab") {      // keep focus inside the dialog
        var f = Array.prototype.slice.call(ds.querySelectorAll("a[href],button"));
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    // Trigger 1: back from the checkout (also when the page comes back from the back/forward cache)
    window.addEventListener("pageshow", function () {
      var went = false; try { went = sessionStorage.getItem("pp_went_checkout") === "1"; } catch (e) {}
      if (went) setTimeout(function () { autoDs("back_from_checkout"); }, 400);
    });
    // Trigger 2a: desktop exit intent (mouse leaves through the top), not in the first 5 seconds
    var t0 = Date.now();
    document.addEventListener("mouseout", function (e) {
      if (!e.relatedTarget && e.clientY <= 0 && Date.now() - t0 > 5000) autoDs("exit_intent");
    });
    // Trigger 2b: touch screens, a fast scroll back up after the price box has been seen
    var priceSeen = false, lastY = window.scrollY, lastT = Date.now();
    if ("IntersectionObserver" in window && $("price")) {
      new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) priceSeen = true; }); }).observe($("price"));
    }
    var coarse = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
    if (coarse) window.addEventListener("scroll", function () {
      var y = window.scrollY, t = Date.now(), dy = lastY - y, dt = Math.max(1, t - lastT);
      if (priceSeen && dy > 0 && dy / dt > 3 && y > 400) autoDs("exit_intent_scroll");
      lastY = y; lastT = t;
    }, { passive: true });
  }

  // Sticky mobile bar: shows only after the first CTA has scrolled off the top,
  // hides while the price box or the final CTA is on screen, and while the lightbox is open.
  var st = $("sticky"), first = $("ctaFirst"), seen = {}, firstGone = false;
  function upd() {
    var on = firstGone && !seen.price && !seen.finalCta && lb.hidden && ds.hidden;
    st.classList.toggle("show", on); st.setAttribute("aria-hidden", on ? "false" : "true");
    st.querySelector("a").tabIndex = on ? 0 : -1;
  }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { firstGone = !e.isIntersecting && e.boundingClientRect.bottom < 0; }); upd();
    }).observe(first);
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { seen[e.target.id] = e.isIntersecting; }); upd();
    });
    ["price", "finalCta"].forEach(function (id) { if ($(id)) io.observe($(id)); });
    new MutationObserver(upd).observe(lb, { attributes: true, attributeFilter: ["hidden"] });
    new MutationObserver(upd).observe(ds, { attributes: true, attributeFilter: ["hidden"] });
  }
})();
