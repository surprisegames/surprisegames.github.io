/* SurpriseGames · Are We Nearly There? · trip engine v2 (no DOM).
   Matt 11.12.2026: one short case per leg. Each leg: new case (meet the suspects), road games, clues in between,
   and the case is solved at the stop. Levels: easy 3 suspects, medium 4, hard 5, or "grow" (easy → medium → hard).
   Times are milliseconds. The phone uses the real clock; tests pass their own "now". */
(function (root, factory) {
  if (typeof module !== "undefined" && module.exports) module.exports = factory(require("./case-gen.js"));
  else root.TripEngine = factory(root.TripCaseGen);
})(typeof self !== "undefined" ? self : this, function (G) {
  "use strict";
  const MIN = 60000, MIN_TRIP = 20, MAX_TRIP = 600, LEG = 15;
  function clamp(m) { m = Math.round(Number(m) || 0); return Math.max(MIN_TRIP, Math.min(MAX_TRIP, m)); }
  function legsFor(minutes) { return Math.max(1, Math.min(14, Math.round(clamp(minutes) / LEG))); }
  function levelFor(i, n, choice) {
    if (choice !== "grow") return choice || "medium";
    if (n === 1) return "easy";
    return ["easy", "medium"][i] || "hard";
  }
  // the hint Matt asked for: if the trip is long enough, grow from easy to hard
  function growFits(minutes) { return legsFor(minutes) >= 3; }

  function newTrip(o) {
    const minutes = clamp(o.minutes), now = o.now, n = legsFor(minutes), level = o.level || "medium";
    const players = (o.players || []).map(String).filter(Boolean).slice(0, 6);
    const stars = {}; players.forEach(p => { stars[p] = 0; });
    const base = Math.floor(now / 1000) % 100000 + (o.salt || 0);
    const stops = [], cases = [], used = [];
    for (let k = 0; k < n; k++) {
      stops.push({ t: now + Math.round((k + 1) * minutes * MIN / n), done: false });
      const lv = levelFor(k, n, level);
      const c = G.make(base + k * 17, lv, { avoidNames: used, story: (base + k * 7) });
      c.suspects.forEach(s => used.push(s.name)); if (used.length > 18) used.splice(0, used.length - 18);
      cases.push({ level: lv, seed: base + k * 17, story: (base + k * 7), shown: 0, met: false, crossed: [], solved: false, right: [] });
    }
    return {
      v: 2, level, paper: o.paper !== false, dest: (o.dest || "").slice(0, 40), minutes, start: now, arrival: now + minutes * MIN,
      stops, cases, players, stars, status: "driving", paused: null, early: false, traffic: 0, mission: null, mCount: 0, legM: 0, mGapUntil: 0, mLog: [], used
    };
  }
  // the full case object for a leg (rebuilt from its seed, so saves stay small)
  const cache = {};
  function caseAt(st, i) {
    const c = st.cases[i]; if (!c) return null;
    const key = c.seed + ":" + c.level + ":" + c.story + ":" + i;
    if (!cache[key]) {
      const avoid = []; for (let j = 0; j < i; j++) caseAt(st, j).suspects.forEach(s => avoid.push(s.name));
      cache[key] = G.make(c.seed, c.level, { avoidNames: avoid.slice(-18), story: c.story });
    }
    return cache[key];
  }
  function leg(st) { const i = st.stops.findIndex(s => !s.done); return i < 0 ? st.stops.length - 1 : i; }
  function current(st) { return caseAt(st, leg(st)); }
  function cluesNeeded(st, i) { return caseAt(st, i).clues.length; }
  function alive(st, i, n) { const cs = caseAt(st, i); return G.aliveAfter(cs.suspects, cs.clues.slice(0, n)); }

  function due(st, now) {
    if (st.status !== "driving" || st.paused) return null;
    const s = st.stops.find(x => !x.done);
    return s && s.t <= now ? s : null;
  }
  function nextStop(st) { return st.stops.find(x => !x.done) || null; }
  function legStart(st, i) { return i === 0 ? st.start : (st.stops[i - 1].doneAt || st.stops[i - 1].t); }

  // at the stop: show any clue not found yet, then everyone points, then the grown-up marks who was right
  function revealRest(st) { const i = leg(st), c = st.cases[i]; c.shown = cluesNeeded(st, i); }
  function solve(st, right, now) {
    const i = leg(st), c = st.cases[i], s = st.stops[i];
    c.solved = true; c.right = (right || []).filter(p => st.stars[p] != null);
    c.right.forEach(p => { st.stars[p]++; });
    s.done = true; s.doneAt = now;
    st.mission = null; st.legM = 0; st.mGapUntil = 0;
    if (st.stops.every(x => x.done)) st.status = "done";
    return c;
  }
  function result(st) {
    const top = Math.max(0, ...st.players.map(p => st.stars[p] || 0));
    const leads = top > 0 ? st.players.filter(p => st.stars[p] === top) : st.players.slice();
    const solvedBy = {}; st.players.forEach(p => { solvedBy[p] = st.cases.filter(c => c.right.includes(p)).length; });
    return { leads, top, solvedBy, cases: st.cases.filter(c => c.solved).length };
  }

  // traffic: push arrival, spread the stops still to come between now and the new arrival
  function addTraffic(st, now, mins) {
    mins = mins || 10;
    st.arrival = Math.max(st.arrival, now) + mins * MIN; st.traffic += mins;
    respread(st, now);
  }
  function respread(st, now) {
    const left = st.stops.filter(x => !x.done);
    const from = Math.max(now, st.stops.filter(x => x.done).reduce((m, x) => Math.max(m, x.doneAt || 0), 0));
    const span = st.arrival - from;
    left.forEach((s, i) => { s.t = Math.round(from + (i + 1) * span / left.length); });
  }
  // "We're nearly there": the case on the go is solved now; later legs are dropped
  function nearlyThere(st, now) {
    st.early = true; st.arrival = Math.min(st.arrival, now);
    const i = leg(st);
    st.stops.forEach((x, j) => { if (!x.done) { x.t = now; if (j > i) { x.done = true; x.doneAt = now; x.skipped = true; } } });
    st.mission = null;
  }
  function pause(st, now) { if (!st.paused) st.paused = now; }
  function resume(st, now) {
    if (!st.paused) return; const d = now - st.paused; st.paused = null;
    st.arrival += d; st.stops.forEach(x => { if (!x.done) x.t += d; }); if (st.mission) st.mission.end += d; if (st.mGapUntil) st.mGapUntil += d;
  }

  // ---------- road missions inside a leg ----------
  // case = meet the suspects (starts the leg), clue = spot something to open the next clue; the rest is fun
  const MDUR = { case: 2, clue: 2, quiz: 3, race: 4, fun: 2, count: 3, draw: 3, mini: 1 };
  const FILL = ["race", "quiz", "draw", "count", "race", "fun", "count", "quiz"];
  const GAP = 30000;
  const COUNT_THINGS = ["white cars", "red cars", "blue cars", "black cars", "lorries", "vans", "road signs", "cars with a roof box or a bike rack"];
  const RANGES = [[0, 3], [4, 8], [9, 15], [16, 999]];
  const seeded = n => G.rng(n);

  function cluesLeft(st) {
    const i = leg(st), c = st.cases[i];
    const pending = st.mission && st.mission.type === "clue" ? 1 : 0;
    return cluesNeeded(st, i) - c.shown - pending;
  }
  function nextMissionType(st, left) {
    const i = leg(st), c = st.cases[i];
    if (!c.met) return "case";
    const need = cluesLeft(st), room = t => MDUR[t] * MIN <= left - 15000;
    if (need > 0) {
      // clues come every other mission, and earlier if time is running out before the stop
      const tight = left <= need * (MDUR.clue * MIN + GAP) + 4 * MIN;
      if (st.legM % 2 === 1 || tight) return room("clue") || need > 0 ? "clue" : null;
    }
    let want = FILL[(st.mCount + i) % FILL.length];
    if (want === "draw" && st.paper === false) want = "fun";
    if (room(want)) return want;
    const fit = ["race", "count", "quiz", "fun", "mini"].filter(room);
    return fit[0] || null;
  }
  function missionDue(st, now) {
    if (st.status !== "driving" || st.paused || st.mission) return false;
    const nx = nextStop(st); if (!nx || nx.t <= now) return false;
    const c = st.cases[leg(st)];
    if (c.met && now < (st.mGapUntil || 0)) return false;
    return !!nextMissionType(st, nx.t - now);
  }
  function startMission(st, now, T) {
    const nx = nextStop(st); if (!nx) return null;
    const type = nextMissionType(st, nx.t - now); if (!type) return null;
    const i = leg(st), cs = caseAt(st, i), seed = Math.floor(st.start / 1000) + st.mCount * 31;
    const R = seeded(seed + 3), L = T ? T.spot.length : 40;
    const m = { type, n: st.mCount + 1, leg: i, start: now, end: now + MDUR[type] * MIN, stars: {} };
    if (type === "case") m.end = Math.min(now + MDUR.case * MIN, nx.t - 30000);
    if (type === "clue") { m.k = st.cases[i].shown; m.item = Math.floor(R() * L); m.swap = 0; m.end = Math.min(m.end, nx.t - 10000); }
    if (type === "quiz") { m.qs = G.riddles(cs, seed, 2); m.at = 0; }
    if (type === "race") { const a = []; while (a.length < 3) { const k = Math.floor(R() * L); if (!a.includes(k)) a.push(k); } m.items = a; m.got = [null, null, null]; m.swap = 0; }
    if (type === "mini") { m.items = [Math.floor(R() * L)]; m.got = [null]; m.swap = 0; }
    if (type === "draw") m.k = Math.floor(R() * 6);
    if (type === "fun") m.k = Math.floor(R() * (T ? T.fun.length : 20));
    if (type === "count") { m.thing = COUNT_THINGS[Math.floor(R() * COUNT_THINGS.length)]; m.guess = {}; m.counted = 0; m.countEnd = m.end - 40000; }
    st.mission = m; st.mCount++; if (type !== "case") st.legM++;
    return m;
  }
  // meet the suspects is over (the grown-up taps "Off we go" or its time runs out)
  function metCase(st) { st.cases[leg(st)].met = true; }
  // a clue is found (spotted, or opened anyway)
  function openClue(st, spotter) {
    const i = leg(st), c = st.cases[i];
    if (c.shown < cluesNeeded(st, i)) c.shown++;
    if (spotter && st.stars[spotter] != null) st.stars[spotter]++;
    return c.shown - 1;
  }
  function endMission(st, now) {
    const m = st.mission; if (!m) return null;
    const end = Math.min(now, m.end);
    if (m.type === "case") metCase(st);
    if (m.type === "count") {
      const r = RANGES.findIndex(x => m.counted >= x[0] && m.counted <= x[1]);
      Object.keys(m.guess).forEach(p => { if (m.guess[p] === r) { st.stars[p] = (st.stars[p] || 0) + 1; m.stars[p] = (m.stars[p] || 0) + 1; } });
    }
    (st.mLog = st.mLog || []).push({ type: m.type, leg: m.leg, start: m.start, end });
    st.mission = null; st.mGapUntil = end + (m.type === "case" ? 15000 : GAP);
    return m;
  }
  function missionStar(st, player) { if (player && st.stars[player] != null && st.mission) { st.stars[player]++; st.mission.stars[player] = (st.mission.stars[player] || 0) + 1; } }
  // a clue mission still open when the stop comes keeps its clue for the stop (revealRest shows it)
  function missionTick(st, now) {
    const m = st.mission; if (!m) return;
    if (now >= m.end || due(st, now) || st.early || st.status !== "driving") {
      if (m.type === "clue" && now >= m.end && !due(st, now)) openClue(st, null);
      endMission(st, now);
    }
  }

  return { MIN, LEG, MDUR, RANGES, COUNT_THINGS, GAP, clamp, legsFor, levelFor, growFits, newTrip, caseAt, leg, current, cluesNeeded, alive, due, nextStop, legStart,
    revealRest, solve, result, addTraffic, respread, nearlyThere, pause, resume, missionDue, startMission, metCase, openClue, endMission, missionStar, missionTick, cluesLeft, G };
});
