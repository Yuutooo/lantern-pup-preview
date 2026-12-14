/* Personal plan texts for the app, copied from the funnel's quiz-data.js (PROFILES + ADAPT),
   because the app does not load quiz-data.js. Keep both in sync if the quiz copy changes.
   DAYS says which of the 21 days show which tip in the "For [Name]" box. The order of the days never changes. */
window.LP_PLAN = {
  PROFILES: {
    potty:   { emoji: "💦", name: "The Puddle Explorer", tag: "Curious nose, tiny bladder, still mapping where “the spot” is.",
               trap: "Your biggest trap: going outside, coming back in, and finding a puddle five minutes later. Week 1 fixes the routine around that moment." },
    biting:  { emoji: "🦈", name: "The Little Shark", tag: "All teeth, all energy, all love.",
               trap: "Your biggest trap: the evening “witching hour.” A lot of wild biting is an overtired puppy who needs a nap, not more play." },
    night:   { emoji: "🦉", name: "The Night Owl Pup", tag: "Big feelings when the lights go out.",
               trap: "Your biggest trap: only using the crate at bedtime. Daytime crate practice is the part most people skip." },
    barking: { emoji: "🌪️", name: "The Tiny Tornado", tag: "Big voice, bigger personality.",
               trap: "Your biggest trap: reacting to every bark. Calm, quiet moments are the ones that need your attention." }
  },
  ADAPT: {
    alone: {
      always: { em: "👨‍👩‍👧", t: "Someone’s home most of the day", tip: "Lucky pup. You can follow the daily rhythm closely. Still build in short “puppy alone” moments with a chew (the plan covers this on Day 10), so being with you isn’t the only way they know how to relax." },
      part:   { em: "⏰", t: "Home part of the day", tip: "Plan who covers the gaps. Young puppies can’t hold it for long, so line up a family member, neighbor or dog walker for midday potty breaks and company." },
      away:   { em: "💼", t: "Alone for long stretches", tip: "Young puppies shouldn’t be alone for long stretches yet. Arrange a midday helper (family, neighbor, walker or daycare), and use the Daily Routine Chart to build the day around those breaks." }
    },
    home: {
      apartment: { em: "🏢", t: "Apartment / condo", tip: "Use the same door-to-spot route every time, elevator or stairs included. Carrying a small pup to the spot is fine and saves hallway accidents." },
      yard:      { em: "🏡", t: "House with a yard", tip: "A yard only helps if you’re out there too. Go out with your puppy every time, on leash, to the same corner, and reward right where they go." }
    },
    size: {
      small:  { em: "🐩", t: "Small / toy", tip: "Tiny pups have tiny bladders. Lean toward more frequent potty trips, and watch for falls from couches and stairs." },
      medium: { em: "🐕", t: "Medium", tip: "Medium pups usually fit the standard rhythm well. Plenty of chew options and short sessions go a long way." },
      large:  { em: "🐕‍🦺", t: "Large / giant", tip: "Big pups grow fast and their mouths get stronger every week, so the habits you shape now count. Keep play gentle on growing joints (no long runs or repetitive jumping), and ask your vet what exercise is right." }
    }
  },
  /* day number -> which tips apply on that day */
  DAYS: {
    home:  [1, 2, 3],                               // potty walk, potty routine, potty walk + name game
    alone: [2, 4, 10],                              // potty breaks, crate, little moments alone
    size:  { small: [2, 6], medium: [5, 9], large: [5, 11, 15] }   // bladder + handling / chews / mouth, jumping, leash
  }
};
