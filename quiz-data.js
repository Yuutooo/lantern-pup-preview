/* Quiz questions, profiles and Week-1 preview content (all English).
   General educational guidance only — no outcome/time-frame promises. */
/* ---------- The puppy check (briefing "quiz que vende conversando", 2026-12-14) ----------
   One question per screen. After each answer a short reply from Hannah, your guide.
   Order: age, pains (tap all that fit), [priority, only with 2+ pains], one question for the main pain,
   doubt, weekday, name. 6 screens on the short path, 7 on the long one (22/12: guilt merged into doubt, evenings off).
   "Still waiting for the big day": age, pains, [priority], weekday, name, with the texts in each "waiting" block.
   "guilt" and "evening" stay here but are switched off: put them back in seq() in app.js to use them.
   Answer keys kept from the old quiz so the sales page, the thank-you link, the app and the sck still work:
   age (8-12w | 12-16w | 16w-6m), struggle (main pain), alone (always | part | away), crate, bite. */
window.QUIZ = {
  age: { key:"age", title:"How old is your dog right now?",
    opts:[ {v:"8-12w",em:"🍼",t:"8–12 weeks"}, {v:"12-16w",em:"🐶",t:"12–16 weeks"}, {v:"16w-6m",em:"🦴",t:"4–6 months"},
           {v:"waiting",em:"📅",t:"Still waiting for the big day"}, {v:"adult",em:"🐕",t:"Past the puppy stage (young adult dog)"},
           {v:"senior",em:"🐕‍🦺",t:"Senior dog"} ],
    reply:{ "8-12w":"Brand new. This is the stage where everything feels like a lot, and it's also a good time to start.",
            "12-16w":"Right in the teething and testing stage. That explains a lot.",
            "16w-6m":"Still very much a puppy. The right steps still stick.",
            "waiting":"Lucky you. You get to start with a plan, before the chaos.",
            "adult":"Good. The steps are the same, at your dog's pace." } },
  pains: { key:"pains", multi:true, title:"Which of these sound like your days and nights right now?", hint:"Tap all that fit.", button:"That's me",
    opts:[ {v:"biting",em:"🦷",t:"Tiny teeth on ankles, hands and sleeves"}, {v:"potty",em:"💦",t:"Another accident on the rug I just cleaned"},
           {v:"night",em:"🌙",t:"Crying in the crate, and I'm not sleeping"}, {v:"barking",em:"🌪️",t:"Barking, zoomies, chaos after 5 p.m."} ],
    replyOne:"That one wears you down, I know.",
    replyMany:"That's a lot at once. No wonder you're tired. We'll sort it one step at a time.",
    waiting:{ title:"What would you like to be ready for?", button:"Continue",
      texts:{ biting:"Tiny teeth on hands and ankles", potty:"Accidents on the rug", night:"Crying in the crate at night", barking:"Barking and evening zoomies" },
      replyOne:"Good one to prepare for.", replyMany:"Good list. You'll have a step ready for each one." } },
  struggle: { key:"struggle", title:"If you could fix just one thing first, which would it be?",
    /* options = the pains ticked in the question before, same texts */
    replyAll:"Good. We start there, and the rest gets easier once that one settles.",
    waiting:{ title:"Which one matters most to you?", replyAll:"Good. We'll keep that one in front." } },
  bite: { key:"bite", title:"When are the teeth the worst?",
    opts:[ {v:"evening",em:"🌆",t:"Evenings, after 5 p.m."}, {v:"play",em:"🧸",t:"When I'm playing with them"},
           {v:"guests",em:"👋",t:"When guests or kids are around"}, {v:"allday",em:"☀️",t:"All day long"} ],
    replyAll:"Thanks. When it happens tells me where to start." },
  accident: { key:"accident", title:"Where do the accidents happen?",
    opts:[ {v:"inside",em:"🚪",t:"Right after we come back inside"}, {v:"unwatched",em:"👀",t:"While I'm not watching"},
           {v:"door",em:"🏠",t:"Near the door, then anywhere"}, {v:"pads",em:"🧻",t:"Pads, balcony or downstairs trips"} ],
    replyAll:"Okay, that tells me where the routine slips. It's usually something small." },
  crate: { key:"crate", title:"Where does the crate sleep now?",
    opts:[ {v:"bedroom",em:"🛏️",t:"In my bedroom"}, {v:"other",em:"🚪",t:"In another room"},
           {v:"none",em:"📦",t:"No crate yet, we're improvising"}, {v:"bed",em:"🛌",t:"The puppy ends up in the bed"} ],
    replyAll:"Thanks. Where the crate sits changes the first steps." },
  trigger: { key:"trigger", title:"What sets it off?",
    opts:[ {v:"alone",em:"🚪",t:"Being left alone"}, {v:"energy",em:"⚡",t:"Boredom or too much energy"},
           {v:"noise",em:"🔔",t:"Noises outside"}, {v:"unsure",em:"🤷",t:"I can't tell"} ],
    replyAll:"Barking is your puppy talking. We'll find out what they're saying." },
  guilt: { key:"guilt", title:"You wanted this puppy so much. Does it feel like you're not keeping up?",
    opts:[ {v:"yes",em:"💛",t:"Yes, that's exactly me"}, {v:"some",em:"🌧️",t:"Sometimes, on the hard days"}, {v:"no",em:"📋",t:"Not really, I just want a plan"} ],
    reply:{ yes:"That guilt only shows how much you care. It doesn't mean you're doing it wrong. Usually, the right steps are just missing.",
            some:"That guilt only shows how much you care. It doesn't mean you're doing it wrong. Usually, the right steps are just missing.",
            no:"Good. A clear plan is exactly what we'll line up." } },
  doubt: { key:"doubt", title:"Some nights, do you wonder if you're getting this wrong?",
    opts:[ {v:"yes",em:"🌙",t:"Yes, more than once"}, {v:"maybe",em:"🌧️",t:"Sometimes, on the hard days"}, {v:"tired",em:"😴",t:"No, but I'm exhausted"},
           {v:"fine",em:"🌱",t:"No, we're doing well. I just want a plan."} ],
    reply:{ yes:"That worry only shows how much you care. You're not doing it wrong. You just need clear steps.",
            maybe:"That worry only shows how much you care. You're not doing it wrong. You just need clear steps.",
            fine:"Great. Let’s build on what’s already working.",
            tired:"Exhausted is fair. Let's lighten the load." } },
  alone: { key:"alone", title:"What does a normal weekday look like?", waiting:{ title:"What will a normal weekday look like?" },
    opts:[ {v:"always",em:"👨‍👩‍👧",t:"Someone's home most of the day"}, {v:"part",em:"⏰",t:"We're home part of the day"}, {v:"away",em:"💼",t:"Puppy is alone for long stretches"} ],
    reply:{ always:"Great, you can follow the rhythm closely.", part:"Okay, we'll plan around the gaps.",
            away:"Thanks for telling me. I'll keep your puppy's day around those stretches in mind." } },
  evening: { key:"evening", title:"If you knew exactly what to do each evening, would that change how your evenings feel?",
    opts:[ {v:"yes",em:"✨",t:"Yes, a lot"}, {v:"probably",em:"🙂",t:"Probably"}, {v:"find",em:"🔎",t:"I'd like to find out"} ],
    reply:{ yes:"Then let's find your first step.", probably:"Fair. Let's see where your puppy should start.", find:"Fair. Let's see where your puppy should start." } }
};
/* Question for the main pain (Q4) */
window.PAIN_Q = { biting:"bite", potty:"accident", night:"crate", barking:"trigger" };
/* Name step replies; {Name} = the puppy's name */
window.NAME_REPLY = { named:"{Name}. Great name. Let's get {Name}'s first steps lined up.", skip:"No problem. I'll just call them your puppy." };
/* "Senior dog": exit screen, no buy button. A young adult dog goes on with the quiz at Track C pace (15/12). */
window.EXIT_OLDER = { title:"This plan is made for puppies and young adult dogs.",
  text:"The 21-Day Puppy Plan is made for puppies and young adult dogs, so I don't want you to buy the wrong thing. For a senior dog, your vet or a qualified, positive-reinforcement trainer is the best next step.",
  button:"← Back to the questions" };

window.TRACKS = {
  "8-12w":  { name:"Track A: 8–12 Weeks",
              potty:"often every 1–2 hours while awake",
              sleep:"Baby-stage pups need a lot of sleep, often way more than new owners expect.",
              night:"puppies this age usually need at least one night potty trip, sometimes more" },
  "12-16w": { name:"Track B: 12–16 Weeks",
              potty:"frequently, with gaps getting a little longer as your puppy shows you they're ready",
              sleep:"Biting often peaks around this age and teething may begin, so protecting naps matters even more.",
              night:"many puppies this age need fewer night trips, and some start sleeping longer stretches" },
  "16w-6m": { name:"Track C: 16 Weeks–6 Months",
              potty:"on a schedule with longer gaps for many pups, but always after naps, meals and play",
              sleep:"Teething plus \"I'm bored\" energy is common now, so mix naps with sniffing and chew time.",
              night:"many puppies this age can sleep through, but every puppy is different" },
  /* Young adult dog (not senior): Track C pace, same steps (Gustavo, 15/12; the app has the same option) */
  "adult":  { name:"Past the puppy stage · Track C pace",
              potty:"on a steady schedule, always after naps, meals and play",
              sleep:"Young dogs still need good rest, so mix naps with sniffing and chew time.",
              night:"many young dogs can sleep through, but every dog is different" }
};

window.PROFILES = {
  potty:   { emoji:"💦", name:"The Puddle Explorer",
             tag:"Curious nose, tiny bladder, still mapping where \"the spot\" is.",
             blurb:"Your puppy isn't being stubborn, and you're not failing. Their bladder is small and their mental map of your home is still a rough draft. Right now every room smells like a possible bathroom. What helps most isn't another hack. It's a boring, predictable rhythm: one spot, a steady clock, and a reward the second they finish outside.",
             friction:"Your biggest trap: going outside, coming back in, and finding a puddle five minutes later. Week 1 fixes the routine around that moment.",
             cta:"Get my full potty routine →" },
  biting:  { emoji:"🦈", name:"The Little Shark",
             tag:"All teeth, all energy, all love.",
             blurb:"Those needle teeth on your hands, ankles and sleeves are normal. Puppies explore the world with their mouths. That's not aggression, and it doesn't mean you got a \"bad\" puppy. The goal isn't a puppy who never uses their mouth. It's a puppy who knows what's okay to bite, and a human who knows what to do in the moment instead of yelping, flapping and hoping.",
             friction:"Your biggest trap: the evening \"witching hour.\" A lot of wild biting is an overtired puppy who needs a nap, not more play.",
             cta:"Get my full biting plan →" },
  night:   { emoji:"🦉", name:"The Night Owl Pup",
             tag:"Big feelings when the lights go out.",
             blurb:"Until now, your puppy slept in a warm pile of littermates. Now it's a new room, new smells and a box. Of course they cry. It isn't a sign something's wrong with your puppy, or with you. Nights tend to get easier with a predictable wind-down, a crate that feels like a den, and night potty trips so boring nobody wants to stay up.",
             friction:"Your biggest trap: only using the crate at bedtime. Daytime crate practice is the part most people skip.",
             cta:"Get my full night & crate routine →" },
  barking: { emoji:"🌪️", name:"The Tiny Tornado",
             tag:"Big voice, bigger personality.",
             blurb:"Barking and zoomies are your puppy talking. They may need to potty, be bored or overtired, want attention, or have heard a noise. Yelling \"Quiet!\" just sounds like you're barking along. Find the reason, meet the need before the noisy time hits, and pay for the quiet moments. One step at a time.",
             friction:"Your biggest trap: reacting to every bark. Calm, quiet moments are the ones that need your attention.",
             cta:"Get my full calm-puppy plan →" }
};

/* helper copy that adapts to the answers */
window.ADAPT = {
  alone: {
    always:{ t:"Someone's home most of the day", tip:"Lucky pup. You can follow the daily rhythm closely. Still build in short \"puppy alone\" moments with a chew (the plan covers this on Day 10), so being with you isn't the only way they know how to relax." },
    part:  { t:"Home part of the day",           tip:"Plan who covers the gaps. Young puppies can't hold it for long, so line up a family member, neighbor or dog walker for midday potty breaks and company." },
    away:  { t:"Alone for long stretches",       tip:"Young puppies shouldn't be alone for long stretches yet. Arrange a midday helper (family, neighbor, walker or daycare), and use the Daily Routine Chart to build the day around those breaks." }
  },
  home: {
    apartment:{ t:"Apartment / condo", tip:"Use the same door-to-spot route every time, elevator or stairs included. Carrying a small pup to the spot is fine and saves hallway accidents." },
    yard:     { t:"House with a yard", tip:"A yard only helps if you're out there too. Go out with your puppy every time, on leash, to the same corner, and reward right where they go." }
  },
  size: {
    small:  { t:"Small / toy",    tip:"Tiny pups have tiny bladders. Lean toward more frequent potty trips, and watch for falls from couches and stairs." },
    medium: { t:"Medium",         tip:"Medium pups usually fit the standard rhythm well. Plenty of chew options and short sessions go a long way." },
    large:  { t:"Large / giant",  tip:"Big pups grow fast and their mouths get stronger every week, so the habits you shape now count. Keep play gentle on growing joints (no long runs or repetitive jumping), and ask your vet what exercise is right." }
  }
};

/* Week 1 preview — 3 sample days per struggle. {potty} {sleep} {night} are filled from the age track. */
window.WEEK1 = {
  potty: [
    { t:"Pick the spot, start the clock", time:"5 min setup",
      step:"Choose ONE outdoor potty spot and start a Potty Log. Take your puppy there {potty}, plus right after naps, meals and play. Stand still, say \"Go potty\" once, and wait up to 5 minutes.",
      why:"Same spot + steady rhythm = fewer guesses. The log shows your puppy's personal pattern fast." },
    { t:"\"Yes!\" at the spot", time:"2 min, every trip",
      step:"The second your puppy finishes, say \"Yes!\" and give a tiny treat right there, before you head back in. Nothing happened? Back inside to the crate or right next to you for 10–15 minutes, then try again.",
      why:"A reward that lands within a second or two teaches \"this exact spot pays off.\" Potty first, fun second." },
    { t:"Supervise or contain", time:"All day",
      step:"If you can't watch your puppy, they're in the crate, pen or a puppy-safe area. Clean any accident with an enzyme cleaner and skip the scolding.",
      why:"Most accidents happen when nobody's looking. Scolding teaches puppies to hide when they need to go, not to go outside." } ],
  biting: [
    { t:"Freeze, then swap", time:"Anytime",
      step:"Keep a toy in every room (and your pocket). When teeth touch skin, freeze: hands still, quiet voice. Wiggle a toy on the floor and praise the second they grab it.",
      why:"Moving hands are a game. Still hands are boring. You're not stopping mouthing, you're teaching what's okay to mouth." },
    { t:"Spot the overtired shark", time:"Plan nap blocks",
      step:"{sleep} Today, plan nap blocks in the crate or pen with a chew, especially before your puppy's usual bitey hour.",
      why:"A lot of wild evening biting is a puppy who needs a nap, not more play." },
    { t:"Pause, don't punish", time:"30–60 sec breaks",
      step:"Still biting skin after the toy? Calm \"Oops,\" then stand up and turn away or step behind a gate for 30 seconds to 1 minute. Come back calmly with a toy.",
      why:"Teeth on skin means the fun pauses. Teeth on the toy means the fun keeps going. No yelling, no nose taps." } ],
  night: [
    { t:"The evening wind-down", time:"Last 1–2 hours",
      step:"Last big play 2 hours before bed, calm chew time in the last hour, final potty break right before bed. Then into the crate with a chew, lights low, crate next to your bed.",
      why:"Rough play right before bed makes settling harder. A predictable routine tells their body it's sleep time." },
    { t:"Make the crate a happy place", time:"A few minutes, daytime",
      step:"Toss a treat into the crate, say \"Yes!\" as they go in, let them come right out. Repeat 5–10 times. Feed a meal in the crate and drop surprise treats inside for them to find.",
      why:"If the crate only means \"you're leaving me,\" puppies dread it. Daytime crate fun is the part most people skip." },
    { t:"Boring night trips", time:"As needed",
      step:"Heads-up for your track: {night}. If they cry and might need to go, carry them out: lights low, few words, no play, then straight back to the crate with a chew. Ask your vet if you're unsure about timing.",
      why:"Respond to real needs, but keep night trips dull, so nighttime means sleep and not party time." } ],
  barking: [
    { t:"Find the \"why\"", time:"Notes all day",
      step:"For one day, jot down every bark: time, place and what happened right before (potty, boredom, being tired, wanting attention, a noise).",
      why:"Barking always has a reason. Once you see your puppy's top two, you know what to plan for." },
    { t:"Meet the need first", time:"2 min, before noisy times",
      step:"Before the usual noisy time, run the 2-minute \"Sniff & Find\": scatter 10 treats or kibble on a towel or in the grass and let your puppy sniff them out. Then offer a chew.",
      why:"Sniffing is calming and tiring for a puppy's brain. A puppy whose needs are met has less to bark about." },
    { t:"Pay for the quiet", time:"Whenever it happens",
      step:"Attention barking? Turn away and wait. The instant there's a pause, \"Yes!\" and a treat. A noise outside? Say a calm \"Thank you!\" and toss a treat behind them.",
      why:"Yelling \"Quiet!\" sounds like you're barking too. Quiet that gets noticed shows up more often." } ]
};

/* Ad angles: the ad link carries ?a=nights|biting|overwhelmed|potty.
   The quiz headline repeats the ad's pain, that pain is listed first in question 2,
   and the angle is carried to the sales page and to the checkout (sck). No ?a= keeps the default headline. */
window.ANGLES = {
  nights:      { struggle: "night",  h1: "Puppy crying in the crate at night?",           h1b: "Let's find where your puppy should start.", sub: "A few quick taps. One question at a time." },
  biting:      { struggle: "biting", h1: "Tiny teeth on your ankles and sleeves?",        h1b: "Let's find where your puppy should start.", sub: "A few quick taps. One question at a time." },
  overwhelmed: { struggle: "",       h1: "New puppy, running on empty?",                  h1b: "Let's find where your puppy should start.", sub: "A few quick taps. One question at a time." },
  potty:       { struggle: "potty",  h1: "Another accident on the rug you just cleaned?", h1b: "Let's find where your puppy should start.", sub: "A few quick taps. One question at a time." }
};

/* Sales page H1, first part, by the struggle picked in the quiz (or the ad's angle).
   Rest of the H1: "You're not doing it wrong. You just need one clear step a day."
   No struggle and no angle -> the general pain-first H1 written in sales.html. */
window.SALES_H1 = {
  potty:   "Puddles right after going outside?",
  biting:  "Hands, ankles, sleeves?",
  night:   "Crying at 2 a.m.?",
  barking: "Barking and zoomies all evening?"
};

/* Tips from the follow-up answers (sales page "Your plan" block, quiz summary, app). */
window.FOLLOW_TIPS = {
  crate: {
    bedroom: { t:"Crate in your bedroom", tip:"Keep it there for now. Night trips stay short and quiet: lights low, few words, straight back with a chew." },
    other:   { t:"Crate in another room", tip:"For the first weeks, many puppies settle faster with the crate next to your bed. Move it back gradually once nights are calm." },
    none:    { t:"No crate yet", tip:"Pick a crate or pen where your puppy can stand, turn and lie down. Day 4 turns it into a happy place before the first long night." }
  },
  bite: {
    play:    { t:"Biting during play", tip:"Keep a tug toy in every room. Teeth on skin: freeze, offer the toy, praise the second they grab it." },
    evening: { t:"Evening bitey hour", tip:"Plan a nap in the crate or pen with a chew before the usual bitey time. Overtired puppies bite more." },
    picked:  { t:"Biting when handled", tip:"Short touches with a treat, then stop before the wiggles (Day 6). Pick up less for now and let them come to you." }
  },
  spot: {
    pads:    { t:"Pads inside", tip:"Keep the pad in one place and use the same cue every time. When you move outside later, bring a used pad to the new spot." },
    balcony: { t:"Balcony or patio", tip:"Use one corner, the same cue, and a treat the second they finish. Clean it often so the spot stays inviting." },
    down:    { t:"Going downstairs", tip:"Have shoes, leash and treats by the door. Carry a small puppy to the spot to avoid hallway accidents." }
  },
  hours: {
    lt2:    { t:"Alone under 2 hours", tip:"Practice short absences with a chew (Day 10) so the real ones feel normal." },
    "2to4": { t:"Alone 2 to 4 hours", tip:"Plan a potty break in the middle if you can, and leave a chew or food toy in the pen." },
    "4plus":{ t:"Alone more than 4 hours", tip:"Young puppies need a midday helper for this: family, neighbor, walker or daycare. Build the day around that break." }
  }
};

/* ---------- Result page copy (briefing 4.3 to 4.6) ----------
   {Name} = the puppy's name or "Your puppy" (start of a sentence), {name} = the name or "your puppy". */
window.RESULT = {
  stage: { "8-12w":"8–12 weeks", "12-16w":"12–16 weeks", "16w-6m":"4–6 months", "adult":"past the puppy stage" },
  stageOf: { "8-12w":"8–12 week", "12-16w":"12–16 week", "16w-6m":"4–6 month", "adult":"young adult" },
  mirrorPain: {
    biting:  "Tiny teeth on ankles, hands and sleeves.",
    potty:   "Another accident on the rug you just cleaned.",
    night:   "Crying in the crate, and you're not sleeping.",
    barking: "Barking, zoomies and chaos after 5 p.m."
  },
  painName: { biting:"biting", potty:"potty accidents", night:"crate nights", barking:"barking and zoomies" },
  scene: {
    biting:  "It's evening. {Name} starts to get wild, and you don't flap, yell or panic. You know the next step. A toy comes out, the biting turns into a game, and the evening settles. You sit on the floor with {pup} and smile instead of sighing.",
    potty:   "You come back inside from the walk, and there's nothing on the rug. You know why, because you know the rhythm. You stop checking the floor every few minutes, and you start enjoying {pup} again.",
    night:   "The lights go low, the crate feels like a den, and the crying fades into quiet. Night trips are calm and boring, and you go back to bed knowing what to do. Your evenings feel lighter, and you start enjoying {pup} again.",
    barking: "The evening gets loud, and you don't shout back. You know what {name} is asking for, and you meet it before the noise builds. The quiet moments get noticed, and the room gets calmer.",
    general: "It's evening, and you know the next step. No guessing, no searching for advice. You follow one small step, and the evening settles. You start enjoying {pup} again."
  }
};
