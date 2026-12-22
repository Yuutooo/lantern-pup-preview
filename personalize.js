/* Local rules, no remote scoring. The quiz sets the subject. The ad can add a
   secondary benefit. Reading signals only rank formats, never change price. */
window.LanternOffer = (function () {
  "use strict";
  var topics = {
    potty: {
      title:"A steadier potty routine", focus:"potty breaks", extra:"a printable potty log",
      product:"Use the potty log to spot patterns and plan the next trip outside.",
      field:"accident", sample:"fixes-potty", label:"What to do when there’s an accident", noun:"potty routine", told:"the accidents",
      tips:{
        inside:["Back inside, then a puddle?", "If the trip outside was quiet, stay close together indoors and try the same spot again in 10–15 minutes. Reward your dog right there after they go."],
        unwatched:["Find the gap in your routine", "Write down what you were doing just before the last accident. Plan a potty break before that activity next time."],
        door:["Make the trip out easier", "Put treats and the leash by the door. When your dog heads that way, go straight to the same potty spot and reward them there."],
        pads:["Choose one easy-to-reach spot", "Use the same spot after the next nap. Record the time and place so everyone at home can follow the same routine."]
      }
    },
    biting: {
      title:"A plan for playful biting", focus:"nipping during play", extra:"the Biting & Nipping Guide",
      product:"The Biting & Nipping Guide shows you what to do the moment teeth touch skin.",
      field:"bite", sample:"biting-guide", label:"The Biting & Nipping Guide", noun:"biting", told:"the biting",
      tips:{
        evening:["Get ahead of the evening rush", "Before the usual burst of biting, switch from lively play to a quiet rest break. Have a toy ready for the next game."],
        play:["Give those teeth a new target", "When teeth touch skin, hold your hands still. Offer a toy at floor level and praise your dog for grabbing it."],
        guests:["Set up a calmer greeting", "Before visitors arrive, have an adult put a favorite toy by the door. Keep greetings short and give your dog room to take a break."],
        allday:["Make the swap easy", "Keep a toy in each room you use together. Pause play when teeth touch skin and restart with a toy."]
      }
    },
    night: {
      title:"A calmer bedtime routine", focus:"settling at bedtime", extra:"the Night & Crate Routine",
      product:"The Night & Crate Routine walks you through bedtime and those middle-of-the-night wake-ups.",
      field:"crate", sample:"night-routine", label:"The Night & Crate Routine", noun:"nights", told:"the crying at night",
      tips:{
        bedroom:["Keep nighttime trips quiet", "Leave the crate nearby. If your dog wakes up needing a potty trip, keep the lights low and return quietly afterward."],
        other:["Try settling closer together", "Try placing the crate near your bed. Once your dog settles comfortably, move it toward the usual spot in small stages."],
        none:["Choose a resting spot first", "Set up a quiet, puppy-safe sleeping area near you. Let your dog explore it during the day before trying it at bedtime."],
        bed:["Practice before lights out", "Pick a resting spot near your bed. During the day, reward your dog for choosing it and let them move away whenever they want."]
      }
    },
    barking: {
      title:"A plan for the noisy moments", focus:"barking and zoomies", extra:"the Troubleshooting guide",
      product:"Use the troubleshooting guide to connect what happens before the barking with what you can try next.",
      field:"trigger", sample:"fixes-barking", label:"What to do about barking, and more", noun:"noisy moments", told:"the barking",
      tips:{
        alone:["Start with a tiny separation", "Practice stepping out of sight briefly and returning while your dog is still relaxed. If being alone causes distress, ask a qualified trainer for help."],
        energy:["Try a quiet search game", "Before the usual noisy stretch, hide a few pieces of kibble on a towel. Supervise while your dog sniffs them out."],
        noise:["Notice the quiet moment", "When a sound draws your dog’s attention, calmly reward a pause in barking. Try a quieter spot away from the window."],
        unsure:["Track one noisy moment", "Write down where you were and what happened right before the barking. Compare that with the next noisy moment."]
      }
    }
  };
  var base = { title:"One clear step a day", focus:"daily routines", product:"Follow a daily step on your phone, print the guides or listen to a short lesson.", sample:"day1-plan", label:"Day 1 of the plan" };
  var household = {
    always:"Choose who will handle this today so everyone uses the same cues.",
    part:"When you hand off care, leave a quick note about what worked.",
    away:"Arrange a daytime helper for breaks and share this routine with them."
  };
  var pace = {
    "8-12w":"Keep practice brief and leave plenty of time for naps.",
    "12-16w":"Try this after a nap, while your puppy is rested.",
    "16w-6m":"Practice in a familiar place before adding distractions.",
    adult:"Build on a routine your dog already knows."
  };
  function list(a) { return a.length < 2 ? a.join("") : a.slice(0,-1).join(", ") + " and " + a[a.length-1]; }
  // "your dog" in the tips: first the name, then "your puppy" (or "your dog" for a young adult)
  function call(text, name, pup) {
    var first = true;
    return text.replace(/your dog/g, function () { var w = first && name ? name : pup; first = false; return w; });
  }
  function own(o,k) { return Object.prototype.hasOwnProperty.call(o,k) ? o[k] : null; }
  function match(a, origin) {
    var ad = own(topics, origin) ? origin : "";
    var primary = own(topics,a.struggle) ? a.struggle : ad;
    var chosen = String(a.pains || "").split(",").filter(function (k) { return k !== primary && own(topics,k); });
    var secondary = ad && ad !== primary ? ad : chosen[0];
    var t = topics[primary] || base, waiting = a.stage === "waiting";
    var tip = t.tips && own(t.tips, a[t.field]);
    var context = waiting ? "Before your puppy arrives" : (own(RESULT.stage,a.age) || "Your starting point");
    var label = a.name ? PP.cleanName(a.name) : "", short = label && label.length < 15 ? label : "";
    var pup = a.age === "adult" ? "your dog" : "your puppy", who = short || pup;
    // Only what the person ticked goes after "You told us". An ad topic alone never does.
    var told = topics[a.struggle] ? [a.struggle].concat(chosen) : [];
    var title = waiting ? "Be ready before " + (short || "your puppy") + " comes home."
      : t.noun ? "Let’s start with " + who + "’s " + t.noun + "." : t.title;
    var stage = (own(RESULT.stage,a.age) || "").replace("–","\u2060–\u2060").replace(/ (?=\w+$)/,"\u00a0");
    var notes = a.age === "adult" ? ", at a pace for dogs past the puppy stage." : stage ? ", with notes for " + stage + " on every daily page." : ".";
    var intro;
    if (waiting) {
      intro = "Your plan starts with the first 24 hours: what to set up, the first arrival and the first night." +
        (told.length ? " For later, there’s " + list(told.slice(0,2).map(function (k) { return topics[k].extra; })) + "." : "");
    } else if (told.length) {
      intro = (told.length === 1 ? "You told us about " + topics[told[0]].told + "."
        : "You picked " + topics[told[0]].told + " to fix first, and told us about " + list(told.slice(1).map(function (k) { return topics[k].told; })) + " too.") +
        " Your plan has " + list(told.slice(0,2).map(function (k) { return topics[k].extra; })) + notes;
    } else {
      intro = t.product + (secondary ? " The kit also includes " + topics[secondary].extra + "." : "");
    }
    var routine = [waiting ? "" : own(pace,a.age), own(household,a.alone)].filter(Boolean).join(" ");
    if (waiting) tip = ["Get ready for day one", "Pick a quiet sleeping spot and a potty spot before your puppy arrives. Agree on who will handle the first trip outside."];
    return {
      primary:primary, secondary:secondary, chosen:chosen, waiting:waiting, topic:t,
      label:(label ? label + " · " : "") + context,
      title:title, intro:intro,
      tip:tip ? [tip[0], call(tip[1], short, pup)] : ["Choose one small change", "Start with one part of your daily routine. Write down what happens today, then use that note to plan tomorrow."],
      routine:call(routine, "", pup), defaultMode:primary === "potty" ? "paper" : "routine"
    };
  }

  // Only unpublished sections can be personalized. A fast jump freezes all
  // sections passed, even if the visitor immediately scrolls back up.
  function observe(root, render, remember, lastMode) {
    var signals = Array.from(root.querySelectorAll("[data-interest]"));
    var seen = new Set(), points = {app:0,paper:0,routine:0}, choice = "", last = 0;
    var sections = ["plan","rsInside","rsFaq"].map(function (id) { return document.getElementById(id); });
    var timer, frame, previous = window.scrollY, lastMove = 0, fast = false;
    function freeze() {
      sections.forEach(function (s) { if (!seen.has(s.id) && s.getBoundingClientRect().top <= innerHeight + 12) seen.add(s.id); });
    }
    function update() {
      freeze();
      var best = Object.keys(points).sort(function (a,b) { return points[b]-points[a]; });
      var mode = choice || (points[best[0]] >= 3 && points[best[0]] >= points[best[1]]+2 ? best[0] : lastMode);
      if (mode === last) return;
      last = mode;
      if (mode) remember(mode);
      sections.forEach(function (s) {
        if (seen.has(s.id) || s.contains(document.activeElement)) return;
        render(s.id,mode);
        freeze();
      });
    }
    function sample() {
      if (document.hidden || !document.hasFocus() || !root.offsetHeight || seen.size === sections.length) return;
      if (fast && performance.now()-lastMove < 400) return;
      // Count only an unambiguous, centrally visible item. Ties remain neutral.
      var middle = innerHeight * .48;
      var target = signals.find(function (el) {
        var r = el.getBoundingClientRect();
        return r.top <= middle && middle < r.bottom;
      });
      if (!target) return;
      var key = target.dataset.interest;
      if (points[key] < 6) { points[key]++; update(); }
    }
    function scroll() {
      if (frame) return;
      frame = requestAnimationFrame(function () {
        frame = 0;
        var now = performance.now(), travel = Math.abs(window.scrollY - previous);
        fast = travel > 12 && travel / Math.max(1,now-lastMove) > .65;
        previous = window.scrollY; lastMove = now;
        freeze();
      });
    }
    function click(e) {
      var detail = e.target.closest(".samples summary");
      if (!detail || detail.parentElement.open) return;
      choice = detail.parentElement.dataset.interest;
      update();
    }
    // Capture intent before the native details expansion moves the next section.
    root.addEventListener("click",click);
    window.addEventListener("scroll",scroll,{passive:true});
    window.addEventListener("resize",freeze);
    freeze();
    timer = setInterval(sample,700);
    return function () {
      clearInterval(timer); cancelAnimationFrame(frame);
      root.removeEventListener("click",click);
      window.removeEventListener("scroll",scroll);
      window.removeEventListener("resize",freeze);
    };
  }
  return {match:match, observe:observe};
})();
