/* SurpriseGames · Are We Nearly There? · mini-cases v2: one short case per leg of the trip (no DOM).
   Matt 11.12.2026: easy 3 suspects / medium 4 / hard 5; what tells suspects apart depends on the level. */
(function (root, factory) {
  if (typeof module !== "undefined" && module.exports) module.exports = factory();
  else root.TripCaseGen = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  const VALUES = {
    hat: ["none", "cap", "beanie", "sunhat"],
    glasses: ["no", "yes"],
    top: ["red", "blue", "green", "yellow"],
    hold: ["nothing", "umbrella", "book", "icecream", "bag"],
    hair: ["blond", "brown", "black", "red", "grey"]
  };
  const LEVELS = {
    easy: { n: 3, clues: 2, traits: () => ["hat", "top"] },
    medium: { n: 4, clues: 2, traits: () => ["hat", "glasses", "top"] },
    hard: { n: 5, clues: 3, traits: R => shuffle(["hat", "glasses", "top", "hold", "hair"], R).slice(0, 3) }
  };
  const NAMES = ["Baker Bea", "Pilot Pete", "Gardener Gus", "Nurse Nia", "Chef Charlie", "Farmer Fran", "Painter Paz", "Postie Pam", "Doctor Dot", "Builder Bo",
    "Teacher Tess", "Ranger Rob", "Singer Sam", "Captain Cleo", "Dancer Dev", "Grocer Greg", "Vet Viv", "Cook Cass", "Keeper Kim", "Driver Dan",
    "Florist Flo", "Mayor Max", "Coach Coco", "Tailor Tom", "Librarian Lu", "Plumber Pip", "Judge Jo", "Magician Mo", "Sailor Sid", "Guard Gail"];
  // item, where it happened, a short intro, and why the thief did it (never mean, always a bit silly)
  const STORIES = [
    ["🎂", "the birthday cake", "the village party", "The birthday cake has vanished from the village party, just before the candles!", "wanted to make sure it was really chocolate inside"],
    ["🔔", "the ice-cream van bell", "the beach", "The ice-cream van's bell has gone. Now nobody knows when ice cream is coming!", "wanted the whole beach to sing instead"],
    ["👑", "the carnival crown", "the town carnival", "The shiny crown for the carnival king or queen is missing!", "just wanted to feel royal for five minutes"],
    ["🪁", "the red kite", "the windy hill", "Somebody took the big red kite from the windy hill!", "wanted to fly it at sunrise, all alone"],
    ["🍪", "the cookie jar", "the farm shop", "The farm shop's cookie jar is empty, and the jar is gone too!", "was counting the cookies for a cookie world record"],
    ["🏆", "the golden trophy", "the sports day", "The golden trophy disappeared from the sports day table!", "wanted to polish it until it sparkled"],
    ["🎈", "the balloon bunch", "the fun fair", "Fifty balloons floated off from the fun fair. Or did someone take them?", "wanted to see if fifty balloons could lift a sandwich"],
    ["🗺️", "the treasure map", "the museum", "The old treasure map is missing from the museum!", "wanted to check whether the X was really there"],
    ["🎻", "the violin", "the summer concert", "The star violin vanished from the summer concert!", "wanted to practise a secret surprise song"],
    ["🥕", "the giant carrot", "the vegetable show", "The prize-winning giant carrot is gone from the vegetable show!", "wanted to feed the snowman next winter"],
    ["⛵", "the toy boat", "the duck pond", "The little toy boat has sailed away from the duck pond!", "wanted to give the ducks a ride"],
    ["📸", "the camera", "the zoo", "The zoo's camera went missing, with all the penguin photos!", "wanted a selfie with every penguin"],
    ["🧁", "the cupcakes", "the school fair", "A whole tray of cupcakes vanished from the school fair!", "wanted to see which colour icing tastes best"],
    ["🔭", "the telescope", "the observatory", "The telescope is gone from the observatory roof!", "wanted to look for a new star to name"],
    ["🦖", "the dinosaur egg", "the dinosaur park", "A (pretend) dinosaur egg is missing from the dinosaur park!", "wanted to keep it warm in case it hatched"],
    ["🎨", "the paint box", "the art club", "The art club's best paint box has disappeared!", "wanted to paint the whole garden fence rainbow"],
    ["⚽", "the match ball", "the big match", "The match ball vanished just before kick-off!", "wanted to practise one more goal"],
    ["🌻", "the tallest sunflower", "the garden show", "The tallest sunflower at the garden show is gone!", "wanted to measure it against the house"],
    ["🧸", "the teddy bear", "the toy shop window", "The giant teddy from the toy shop window is missing!", "needed a cuddle on a rainy day"],
    ["🍕", "the pizza", "the pizza contest", "The winning pizza disappeared from the pizza contest!", "wanted to check it was really the best"],
    ["🎩", "the magic hat", "the magic show", "The magician's top hat is gone, rabbit and all!", "wanted to learn the trick"],
    ["🚂", "the toy train", "the train museum", "The little toy train left the train museum by itself. Or did it?", "wanted it to run round the Christmas tree"],
    ["🐚", "the singing shell", "the seaside shop", "The shell that sings like the sea is missing from the seaside shop!", "wanted to hear the sea at home"],
    ["🥇", "the medal", "the swimming gala", "The first-place medal vanished from the swimming gala!", "wanted to see if gold floats"]
  ];
  const WORD = {
    hat: { none: "no hat", cap: "a cap", beanie: "a woolly hat", sunhat: "a sun hat" },
    glasses: { yes: "glasses", no: "no glasses" },
    top: { red: "a red top", blue: "a blue top", green: "a green top", yellow: "a yellow top" },
    hold: { nothing: "empty hands", umbrella: "an umbrella", book: "a book", icecream: "an ice cream", bag: "a bag" },
    hair: { blond: "blond hair", brown: "brown hair", black: "black hair", red: "red hair", grey: "grey hair" }
  };

  function rng(seed) { let x = (Math.floor(seed) * 2654435761) >>> 0 || 7; return () => ((x = (x * 1664525 + 1013904223) >>> 0) / 4294967296); }
  function shuffle(a, R) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const pickOne = (a, R) => a[Math.floor(R() * a.length)];

  function matches(cl, s) {
    if (cl.op === "is") return s[cl.a] === cl.v;
    if (cl.op === "not") return s[cl.a] !== cl.v;
    if (cl.op === "any") return s[cl.a] !== "none";
    if (cl.op === "none") return s[cl.a] === "none";
    return true;
  }
  function clueText(cl) {
    const a = cl.a, v = cl.v, op = cl.op;
    if (a === "hat") {
      if (op === "any") return "The thief was wearing a hat.";
      if (op === "none") return "The thief was not wearing a hat.";
      return op === "is" ? "The thief was wearing " + WORD.hat[v] + "." : "The thief was not wearing " + WORD.hat[v] + ".";
    }
    if (a === "glasses") return v === "yes" ? (op === "is" ? "The thief wears glasses." : "The thief does not wear glasses.") : (op === "is" ? "The thief does not wear glasses." : "The thief wears glasses.");
    if (a === "top") return op === "is" ? "The thief was wearing " + WORD.top[v] + "." : "The thief's top was not " + v + ".";
    if (a === "hold") {
      if (v === "nothing") return op === "is" ? "The thief's hands were empty." : "The thief was holding something.";
      return op === "is" ? "The thief was holding " + WORD.hold[v] + "." : "The thief was not holding " + WORD.hold[v] + ".";
    }
    if (a === "hair") return op === "is" ? "The thief has " + WORD.hair[v] + "." : "The thief does not have " + WORD.hair[v] + ".";
    return "";
  }
  function describe(s, traits) { return traits.map(t => WORD[t][s[t]]).join(", "); }

  // candidate clues that are true for the thief
  function candidates(sus, thief, traits) {
    const out = [], t = sus[thief];
    traits.forEach(a => {
      VALUES[a].forEach(v => {
        const c1 = { a, op: "is", v }, c2 = { a, op: "not", v };
        if (a === "glasses" && v === "no") return;          // glasses: one yes/no clue is enough
        if (a === "hat" && v === "none") return;
        if (matches(c1, t)) out.push(c1);
        if (matches(c2, t) && a !== "glasses") out.push(c2);
      });
      if (a === "hat") { const c = { a, op: t.hat === "none" ? "none" : "any" }; out.push(c); }
    });
    return out;
  }
  const aliveAfter = (sus, clues) => sus.map((s, i) => i).filter(i => clues.every(c => matches(c, sus[i])));

  function make(seed, level, opts) {
    opts = opts || {};
    const L = LEVELS[level] || LEVELS.medium;
    for (let attempt = 0; attempt < 200; attempt++) {
      const R = rng(seed * 7 + attempt * 101 + 13);
      const traits = L.traits(R);
      // visible but never in a clue: kept the same for everyone on easy/medium so there's less to remember
      const fixed = { hat: "none", glasses: "no", top: "blue", hold: "nothing", hair: "brown" };
      const names = shuffle(NAMES.filter(n => !(opts.avoidNames || []).includes(n)), R).slice(0, L.n);
      const sus = [], keys = new Set();
      for (let i = 0; i < L.n; i++) {
        let s, k, guard = 0;
        do {
          s = { name: names[i], skin: Math.floor(R() * 5), long: R() < .45 };
          Object.keys(VALUES).forEach(a => { s[a] = traits.includes(a) ? pickOne(VALUES[a], R) : (level === "hard" ? pickOne(VALUES[a], R) : (a === "hair" ? pickOne(VALUES.hair, R) : fixed[a])); });
          k = traits.map(a => s[a]).join("|");
        } while (keys.has(k) && ++guard < 50);
        keys.add(k); sus.push(s);
      }
      if (keys.size < L.n) continue;
      const thief = Math.floor(R() * L.n);
      const cand = shuffle(candidates(sus, thief, traits), R);
      // choose L.clues clues: each rules out someone new, only the last one leaves the thief alone
      const plan = [];
      let alive = sus.map((s, i) => i);
      for (const c of cand) {
        if (plan.length >= L.clues) break;
        const next = alive.filter(i => matches(c, sus[i]));
        if (next.length === alive.length || next.length === 0) continue;
        const isLast = plan.length === L.clues - 1;
        if (!isLast && next.length < 2) continue;
        if (isLast && next.length !== 1) continue;
        if (plan.some(p => p.a === c.a) && traits.length > plan.length) continue;   // prefer different traits
        plan.push(c); alive = next;
      }
      if (plan.length !== L.clues || alive.length !== 1 || alive[0] !== thief) continue;
      const st = STORIES[Math.floor(R() * STORIES.length)];
      const storyIx = opts.story != null ? opts.story % STORIES.length : STORIES.indexOf(st);
      const S = STORIES[storyIx];
      return { level, seed, n: L.n, traits, suspects: sus, thief, clues: plan, story: storyIx, emoji: S[0], item: S[1], where: S[2], intro: S[3],
        title: "Who took " + S[1] + "?", ending: sus[thief].name + " took " + S[1] + ", because " + sus[thief].name.split(" ")[1] + " " + S[4] + ". Case closed!" };
    }
    throw new Error("no case for seed " + seed);
  }

  // riddles about this case's suspects: "I wear glasses and a red top. Who am I?" with one right answer
  function riddles(cs, seed, n) {
    const R = rng(seed + 5), out = [], used = new Set();
    for (let tries = 0; tries < 300 && out.length < n; tries++) {
      const i = Math.floor(R() * cs.n), s = cs.suspects[i];
      const a = pickOne(cs.traits, R), b = pickOne(cs.traits, R);
      const ks = a === b ? [a] : [a, b];
      const hits = cs.suspects.filter(x => ks.every(k => x[k] === s[k])).length;
      if (hits !== 1 || used.has(i)) continue;
      used.add(i);
      const words = ks.map(k => k === "glasses" ? (s.glasses === "yes" ? "I wear glasses" : "I don't wear glasses") : k === "hold" ? (s.hold === "nothing" ? "my hands are empty" : "I'm holding " + WORD.hold[s.hold]) : "I have " + WORD[k][s[k]]);
      out.push({ r: "Detective riddle! " + words.join(", and ") + ". Who am I?", a: i });
    }
    return out;
  }

  return { VALUES, LEVELS, STORIES, NAMES, WORD, make, matches, clueText, describe, aliveAfter, riddles, rng };
});
