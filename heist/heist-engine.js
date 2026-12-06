/* The No-Spend Heist — rules engine (no DOM). Works in the browser (window.HeistEngine) and Node.
   Promise to the player: every amount is a whole number or a half, nothing is ever negative,
   and the stash always adds up exactly to the loot on the last night. */
(function (root) {
  "use strict";

  const NIGHTS = 30;
  const BONUS = [7, 14, 21];                 // "safe inside a safe" nights
  const LOCKS = [                            // one lock per week
    { id: "dial", name: "The Dial", from: 1, to: 7 },
    { id: "lasers", name: "Laser Corridor", from: 8, to: 14 },
    { id: "keypad", name: "The Keypad", from: 15, to: 21 },
    { id: "vault", name: "The Vault Door", from: 22, to: 30 }
  ];
  const GEAR = {
    scope:  { at: 3,  icon: "🩺", name: "Stethoscope", text: "See tomorrow's event before you go to bed." },
    gloves: { at: 5,  icon: "🧤", name: "Gloves",      text: "Stops one alarm. Your streak and your route stay safe." },
    drill:  { at: 10, icon: "🔧", name: "Drill",       text: "Stash half tonight. The rest is spread over the nights ahead." },
    plans:  { at: 15, icon: "🗺️", name: "Blueprints",  text: "Unlocks a middle route every night from now on." }
  };

  const EVENTS = [
    ["The guard changes shift", "You have a minute.", "Air vent", "Main corridor"],
    ["Blueprints on the desk", "Someone left the plans out.", "Stick to your plan", "Take the shortcut"],
    ["Power cut", "The cameras are down.", "Wait in the dark", "Move while it lasts"],
    ["The dog is asleep", "Tiptoe or run?", "Tiptoe past", "Run for it"],
    ["Getaway car is late", "You have to wait somewhere.", "Hide in the lobby", "Grab a little more"],
    ["Rain on the roof", "Nobody hears a thing tonight.", "Use the side door", "Go over the roof"],
    ["Cleaning crew", "Trolleys in every hallway.", "Borrow a uniform", "Slip between trolleys"],
    ["Wrong floor", "The lift stops one level short.", "Take the stairs", "Climb the shaft"],
    ["A squeaky floorboard", "Every step counts.", "Step on the edges", "Jump it"],
    ["Inspector on site", "Someone is checking the locks.", "Lie low", "Beat him to it"],
    ["Fire drill", "Everybody heads outside.", "Leave with the crowd", "Go in as they come out"],
    ["Laser test", "The beams switch on and off.", "Count the gaps", "Dash on the beat"],
    ["The night guard is hungry", "He goes out for food.", "Wait for him to leave", "Go before he's back"],
    ["Old service tunnel", "Dusty, but nobody uses it.", "Crawl slowly", "Sprint through"],
    ["A spare key", "It's hanging by the door.", "Leave it", "Try it"],
    ["Fog outside", "Hard to see, easy to hide.", "Walk the long way", "Cut across the yard"],
    ["Clock tower strikes", "Loud enough to cover a drill.", "One quiet turn", "Drill on every chime"],
    ["The safe is warm", "Someone opened it today.", "Listen first", "Open it now"],
    ["A mirror in the hall", "You can see the guard's desk.", "Watch and wait", "Slip past now"],
    ["Delivery van", "The back door is open.", "Wait for the van to go", "Ride in with the boxes"],
    ["The crew is tired", "Long week.", "Keep it short", "One more push"],
    ["Silent alarm test", "It's only a test, probably.", "Pause and check", "Ignore it"],
    ["Snow on the skylight", "Nobody will look up tonight.", "Use the window", "Drop in from above"],
    ["Lost and found", "A security badge in the box.", "Leave it", "Borrow it"],
    ["A party upstairs", "Music covers every sound.", "Stay in the shadows", "Blend in with the guests"],
    ["Camera blind spot", "One corner the cameras can't see.", "Wait in the corner", "Sprint across"],
    ["The last train", "The station is empty tonight.", "Walk the tracks", "Ride the last carriage"]
  ];
  const BONUS_EVENTS = [
    ["Safe inside a safe", "The real loot is behind a second door.", "Open the small one", "Crack both"],
    ["The manager's safe", "Bigger, older, heavier.", "Take the top shelf", "Empty it"],
    ["The diamond room", "The best night of the heist.", "Grab what's close", "Go for the big one"]
  ];

  // ---------- small helpers ----------
  function hashSeed(str) { let h = 1779033703 ^ str.length; for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); } return h >>> 0; }
  function rng(seed) { let a = seed >>> 0; return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function stepFor(goal) { return goal < 300 ? 0.5 : 1; }
  function rnd(x, step) { return Math.round(Math.round(x / step) * step * 100) / 100; }
  function fix(x) { return Math.round(x * 100) / 100; }

  function lockFor(night) { return LOCKS.find(l => night >= l.from && night <= l.to) || LOCKS[3]; }

  function newGame(loot, goal, seedStr) {
    goal = Number(goal);
    if (!(goal >= 15)) throw new Error("The loot needs to be at least 15.");
    goal = rnd(goal, stepFor(goal));
    const seed = hashSeed(seedStr || String(Date.now()) + Math.random());
    const r = rng(seed);
    const order = EVENTS.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    return {
      game: "heist", v: 1, seed, loot: String(loot || "My loot").slice(0, 40), goal, step: stepFor(goal),
      night: 1, log: [], streak: 0, best: 0,
      gear: { scope: false, gloves: 0, drill: 0, plans: false }, gearSeen: [],
      order, started: null, last: null, done: false
    };
  }

  function saved(st) { return fix(st.log.reduce((s, e) => s + e.amt, 0)); }
  function left(st) { return fix(st.goal - saved(st)); }

  function eventFor(st, night) {
    const bi = BONUS.indexOf(night);
    if (bi > -1) return { bonus: true, e: BONUS_EVENTS[bi] };
    if (night === NIGHTS) return { bonus: false, final: true, e: ["The vault door", "Last night. Everything left is yours.", "", ""] };
    const plain = night - 1 - BONUS.filter(b => b < night).length;
    return { bonus: false, e: EVENTS[st.order[plain % st.order.length]] };
  }

  // What tonight offers. Every option already respects the "never overshoot, never negative" rule.
  function options(st) {
    const n = st.night, nightsLeft = NIGHTS - n + 1, rest = left(st), step = st.step;
    if (n >= NIGHTS || rest <= 0) return { final: true, amount: Math.max(rest, 0) };
    const base = rest / nightsLeft;
    const ev = eventFor(st, n);
    const qf = ev.bonus ? 1.0 : (nightsLeft > 5 ? 0.7 : 1.0);
    const ff = ev.bonus ? 2.2 : 1.4;
    const max = fix(rest - (nightsLeft - 1) * step);  // keep at least one step for each later night
    const clamp = x => Math.min(Math.max(x, step), max);
    return {
      final: false, bonus: ev.bonus, base: clamp(rnd(base, step)),
      quiet: clamp(rnd(base * qf, step)),
      fast: clamp(rnd(base * ff, step)),
      mid: st.gear.plans ? clamp(rnd(base * (ev.bonus ? 1.6 : 1.0), step)) : null
    };
  }

  // route: "quiet" | "fast" | "mid" | "alarm" | "final". useDrill halves tonight's stash.
  function play(st, route, today, useDrill) {
    if (st.done) return { st, amt: 0, unlocked: [] };
    const o = options(st);
    let amt, alarm = false, glovesUsed = false;
    if (o.final) { amt = o.amount; route = "final"; }
    else if (route === "alarm") {
      if (st.gear.gloves > 0) { st.gear.gloves--; glovesUsed = true; return { st, glovesUsed, amt: 0, unlocked: [], needRoute: true }; }
      amt = o.base; alarm = true;
    }
    else amt = o[route] != null ? o[route] : o.quiet;
    if (useDrill && !o.final && st.gear.drill > 0 && !alarm) {
      st.gear.drill--; amt = Math.max(st.step, rnd(amt / 2, st.step));
    }
    amt = fix(amt);
    st.log.push({ n: st.night, route, amt, alarm, date: today || null, drill: !!useDrill });
    if (!st.started) st.started = today || null;
    st.last = today || null;
    const unlocked = [];
    if (alarm) st.streak = 0;
    else if (route !== "final") {
      st.streak++; st.best = Math.max(st.best, st.streak);
      if (st.streak === GEAR.scope.at && !st.gear.scope) { st.gear.scope = true; unlocked.push("scope"); }
      if (st.streak === GEAR.gloves.at) { st.gear.gloves++; unlocked.push("gloves"); }
      if (st.streak === GEAR.drill.at) { st.gear.drill++; unlocked.push("drill"); }
      if (st.streak === GEAR.plans.at && !st.gear.plans) { st.gear.plans = true; unlocked.push("plans"); }
    }
    st.night++;
    if (st.night > NIGHTS || left(st) <= 0) { st.done = true; }
    return { st, amt, alarm, unlocked };
  }

  // Change the loot amount mid-game: the rest is simply spread over the nights still to come.
  function changeGoal(st, goal) {
    goal = rnd(Number(goal), st.step);
    const s = saved(st), nightsLeft = NIGHTS - st.night + 1;
    const min = fix(s + nightsLeft * st.step);
    if (!(goal >= min)) throw new Error("With " + nightsLeft + " nights to go, the loot needs to be at least " + min + ".");
    st.goal = goal;
    return st;
  }

  // Print version of the rules: one "share" per night.
  function share(goal) { return rnd(goal / NIGHTS, stepFor(goal)); }

  const api = { NIGHTS, BONUS, LOCKS, GEAR, EVENTS, BONUS_EVENTS, newGame, options, play, changeGoal, saved, left, eventFor, lockFor, share, stepFor };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.HeistEngine = api;
})(this);
