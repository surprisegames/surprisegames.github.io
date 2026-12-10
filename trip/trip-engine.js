/* SurpriseGames · Are We Nearly There? · trip + case engine (no DOM).
   Times are milliseconds. The phone uses the real clock; tests pass their own "now". */
(function (root, factory) {
  if (typeof module !== "undefined" && module.exports) module.exports = factory();
  else root.TripEngine = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  const MIN = 60000;
  const PLAN_CLUES = { 3: 2, 4: 3, 5: 4, 6: 4, 7: 5, 8: 5, 9: 6, 10: 6 };
  const MIN_TRIP = 20, MAX_TRIP = 600;

  function stopsFor(minutes) { return Math.max(3, Math.min(10, Math.round(minutes / 18))); }
  function cluesFor(stops) { return PLAN_CLUES[stops]; }
  function clamp(m) { m = Math.round(Number(m) || 0); return Math.max(MIN_TRIP, Math.min(MAX_TRIP, m)); }

  // which stops hide a clue: spread out, the last stop always has the last clue
  function clueStops(stops, clues) {
    const out = [];
    for (let i = 0; i < clues; i++) out.push(Math.round((i + 1) * stops / clues) - 1);
    return out;
  }

  function newTrip(o) {
    const minutes = clamp(o.minutes), now = o.now;
    const stops = stopsFor(minutes), clues = cluesFor(stops);
    const cs = clueStops(stops, clues);
    const list = [];
    for (let k = 0; k < stops; k++) {
      const ci = cs.indexOf(k);
      list.push({ t: now + Math.round((k + 1) * minutes * MIN / (stops + 1)), kind: ci > -1 ? "clue" : "fun", clue: ci, done: false });
    }
    const players = (o.players || []).map(String).filter(Boolean).slice(0, 6);
    const stars = {}; players.forEach(p => { stars[p] = 0; });
    return {
      v: 1, caseId: o.caseId, dest: (o.dest || "").slice(0, 40), minutes, start: now,
      arrival: now + minutes * MIN, stops: list, clues, players, stars,
      crossed: [], votes: {}, status: "driving", paused: null, early: false, traffic: 0
    };
  }

  function caseOf(cases, id) { return cases.find(c => c.id === id); }
  function plan(cs, st) { return cs.plans[String(st.clues)]; }

  function matches(cl, s) {
    const a = cl[0], op = cl[1], v = cl[2];
    if (op === "is") return s[a] === v;
    if (op === "not") return s[a] !== v;
    if (op === "any") return s[a] !== "none";
    if (op === "none") return s[a] === "none";
    return true;
  }
  const HAT = v => v + " hat", PET = { dog: "a dog", cat: "a cat", parrot: "a parrot" };
  const PLACE = { bakery: "the bakery", park: "the park", library: "the library", station: "the station" };
  const SNACK_IS = { apple: "was eating an apple", biscuit: "had biscuit crumbs on their coat", sandwich: "had a sandwich in their pocket", nothing: "had nothing to eat all day" };
  const SNACK_NOT = { apple: "was not eating an apple", biscuit: "had no biscuit crumbs", sandwich: "had no sandwich" };
  function clueText(cl, cs) {
    const who = "The " + (cs.thief || "thief"), a = cl[0], op = cl[1], v = cl[2];
    if (a === "hat") {
      if (op === "any") return who + " wore a hat.";
      if (op === "none") return who + " wore no hat.";
      if (op === "is") return who + " wore a " + HAT(v) + ".";
      return who + "'s hat was not " + v + ".";
    }
    if (a === "pet") {
      if (op === "any") return who + " had a pet with them.";
      if (op === "none") return who + " didn't have a pet.";
      if (op === "is") return who + " had " + PET[v] + ".";
      return who + " didn't have " + PET[v] + ".";
    }
    if (a === "place") return who + (op === "is" ? " was seen at " : " was not at ") + PLACE[v] + ".";
    if (a === "snack") return who + " " + (op === "is" ? SNACK_IS[v] : SNACK_NOT[v]) + ".";
    return "";
  }

  // suspects still possible after the first n clues of the plan
  function alive(cs, st, n) {
    const p = plan(cs, st).slice(0, n);
    return cs.suspects.map((s, i) => i).filter(i => p.every(cl => matches(cl, cs.suspects[i])));
  }
  function rulesOut(cs, cl, among) {
    return among.filter(i => !matches(cl, cs.suspects[i]));
  }
  function cluesFound(st) { return st.stops.filter(s => s.kind === "clue" && s.done).length; }

  // the next stop that is due now (one at a time, in order)
  function due(st, now) {
    if (st.status !== "driving" || st.paused) return null;
    const s = st.stops.find(x => !x.done);
    return s && s.t <= now ? s : null;
  }
  function nextStop(st) { return st.stops.find(x => !x.done) || null; }
  function stopIndex(st, s) { return st.stops.indexOf(s); }

  function completeStop(st, spotter, now) {
    const s = st.stops.find(x => !x.done); if (!s) return null;
    s.done = true; s.doneAt = now;
    if (spotter && st.stars[spotter] != null) st.stars[spotter]++;
    if (st.early && !st.stops.some(x => !x.done)) st.status = "voting";
    return s;
  }
  // when every stop is done, the car still needs to arrive: arrive() is called by the clock or by the family
  function arrive(st) { if (st.stops.every(x => x.done)) st.status = "voting"; }
  function readyToArrive(st, now) {
    return st.status === "driving" && !st.paused && st.stops.every(x => x.done) && now >= st.arrival;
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
    left.forEach((s, i) => { s.t = Math.round(from + (i + 1) * span / (left.length + 1)); });
  }
  // "We're nearly there": every stop left becomes due now; fun stops are skipped so the clues come quickly
  function nearlyThere(st, now) {
    st.early = true; st.arrival = Math.min(st.arrival, now);
    st.stops.forEach(x => { if (!x.done) { x.t = now; if (x.kind === "fun") { x.done = true; x.doneAt = now; x.skipped = true; } } });
    if (!st.stops.some(x => !x.done)) st.status = "voting";
  }
  function pause(st, now) { if (!st.paused) st.paused = now; }
  function resume(st, now) {
    if (!st.paused) return; const d = now - st.paused; st.paused = null;
    st.arrival += d; st.stops.forEach(x => { if (!x.done) x.t += d; });
  }

  function vote(st, player, idx) { st.votes[player] = idx; }
  function allVoted(st) { return st.players.every(p => st.votes[p] != null); }
  function result(cs, st) {
    const solvers = st.players.filter(p => st.votes[p] === cs.culpritIndex);
    const top = Math.max(0, ...st.players.map(p => st.stars[p] || 0));
    const leads = top > 0 ? st.players.filter(p => st.stars[p] === top) : st.players.slice();
    return { culprit: cs.culpritIndex, solvers, leads, top };
  }

  return { MIN, stopsFor, cluesFor, clueStops, clamp, newTrip, caseOf, plan, matches, clueText, alive, rulesOut, cluesFound,
    due, nextStop, stopIndex, completeStop, arrive, readyToArrive, addTraffic, nearlyThere, pause, resume, vote, allVoted, result, respread };
});
