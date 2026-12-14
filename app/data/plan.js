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
  /* Follow-up answers from the branching quiz (one at most per person). Texts copied from quiz-data.js FOLLOW_TIPS. */
  FOLLOW: {
    crate: {
      bedroom: { em: "\uD83D\uDECF\uFE0F", t: "Crate in your bedroom", tip: "Keep it there for now. Night trips stay short and quiet: lights low, few words, straight back with a chew." },
      other:   { em: "\uD83D\uDEAA", t: "Crate in another room", tip: "For the first weeks, many puppies settle faster with the crate next to your bed. Move it back gradually once nights are calm." },
      none:    { em: "\uD83D\uDCE6", t: "No crate yet", tip: "Pick a crate or pen where your puppy can stand, turn and lie down. Day 4 turns it into a happy place before the first long night." }
    },
    bite: {
      play:    { em: "\uD83E\uDDF8", t: "Biting during play", tip: "Keep a tug toy in every room. Teeth on skin: freeze, offer the toy, praise the second they grab it." },
      evening: { em: "\uD83C\uDF06", t: "Evening bitey hour", tip: "Plan a nap in the crate or pen with a chew before the usual bitey time. Overtired puppies bite more." },
      picked:  { em: "\uD83E\uDD32", t: "Biting when handled", tip: "Short touches with a treat, then stop before the wiggles (Day 6). Pick up less for now and let them come to you." }
    },
    spot: {
      pads:    { em: "\uD83E\uDDFB", t: "Pads inside", tip: "Keep the pad in one place and use the same cue every time. When you move outside later, bring a used pad to the new spot." },
      balcony: { em: "\uD83C\uDF3F", t: "Balcony or patio", tip: "Use one corner, the same cue, and a treat the second they finish. Clean it often so the spot stays inviting." },
      down:    { em: "\uD83D\uDED7", t: "Going downstairs", tip: "Have shoes, leash and treats by the door. Carry a small puppy to the spot to avoid hallway accidents." }
    },
    hours: {
      lt2:     { em: "\uD83D\uDD50", t: "Alone under 2 hours", tip: "Practice short absences with a chew (Day 10) so the real ones feel normal." },
      "2to4":  { em: "\uD83D\uDD51", t: "Alone 2 to 4 hours", tip: "Plan a potty break in the middle if you can, and leave a chew or food toy in the pen." },
      "4plus": { em: "\uD83D\uDD53", t: "Alone more than 4 hours", tip: "Young puppies need a midday helper for this: family, neighbor, walker or daycare. Build the day around that break." }
    }
  },
  /* day number -> which tips apply on that day */
  DAYS: {
    home:  [1, 2, 3],                               // potty walk, potty routine, potty walk + name game
    alone: [2, 4, 10],                              // potty breaks, crate, little moments alone
    size:  { small: [2, 6], medium: [5, 9], large: [5, 11, 15] },  // bladder + handling / chews / mouth, jumping, leash
    crate: [4, 7],                                  // crate games, evening wind-down
    bite:  [5, 6],                                  // gentle mouths, happy handling
    spot:  [1, 2, 3],                               // replaces the home tip on the potty days
    hours: [2, 10]                                  // replaces the alone tip on potty breaks + alone time
  }
};
