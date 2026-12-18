/* The Night Train: game engine (no screen code).
   Amounts are kept in halves ("units"): 1 unit = 0.5, so every sum is exact.
   Works in the browser (window.NTEngine) and in Node (module.exports) for the simulation. */
(function (root) {
  "use strict";
  const CHAPTERS = 30;
  const GUESS = [10, 20];                 // chapters where the reader names a suspect
  const LENGTHS = { 15: "Express", 30: "Classic", 60: "Grand Tour" };
  /* two journeys share the engine; each has its own three suspects */
  const KEYS = { night: ["C", "V", "M"], time: ["K", "P", "S"] };
  const keysOf = S => KEYS[(S && S.story) || "night"] || KEYS.night;

  function mulberry(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* Split `units` halves into n amounts, each at least 1 half, varied, sum exact.
     Same method as the approved sim.py. Large goals prefer whole numbers. */
  function split(units, n, rng) {
    rng = rng || Math.random;
    if (!(n >= 1) || units < n) throw new Error("split: need at least one half per station");
    const pick = [1, 1, 1, 2, 2, 3, 4];
    const w = [];
    for (let i = 0; i < n; i++) w.push(pick[Math.floor(rng() * pick.length)] * (0.8 + rng() * 0.45));
    const s = w.reduce((a, b) => a + b, 0);
    const b = w.map(x => Math.max(1, Math.floor(units * x / s)));
    let diff = units - b.reduce((a, c) => a + c, 0);
    let guard = 0;
    while (diff !== 0) {
      const j = Math.floor(rng() * n);
      if (diff > 0) { b[j]++; diff--; }
      else if (b[j] > 1) { b[j]--; diff++; }
      if (++guard > 1e7) throw new Error("split: no progress");
    }
    if (units >= 4 * n) {                 // nudge odd halves into pairs: mostly whole numbers
      const odd = [];
      b.forEach((x, i) => { if (x % 2) odd.push(i); });
      for (let i = 0; i + 1 < odd.length; i += 2) {
        const a = odd[i], c = odd[i + 1];
        if (b[c] >= 3) { b[a]++; b[c]--; } else if (b[a] >= 3) { b[a]--; b[c]++; }
      }
    }
    return b;
  }

  /* Story plan: which chapter (or half a chapter) is read at each station.
     items: [{ch, p}] where p=0 a whole chapter, p=2 the second half of a chapter already begun.
     Returns L stations, each {segs:[[ch,part]], choice: ch or 0}. part 0 whole, 1 first half, 2 second half. */
  function planStory(items, L) {
    const n = items.length;
    const out = [];
    if (L <= n) {
      const end = [];
      for (let k = 0; k < L; k++) end.push(Math.round((k + 1) * n / L));
      // try to end a station on each guess chapter, so the guess is that station's choice
      GUESS.forEach(g => {
        const gi = items.findIndex(it => it.ch === g);
        if (gi < 0) return;
        let k = 0; while (end[k] <= gi) k++;
        if (end[k] === gi + 1) return;
        const prevEnd = k ? end[k - 1] : 0;
        if (k < L - 1 && gi + 1 > prevEnd) end[k] = gi + 1;
        else if (k > 0 && gi + 1 < end[k] && (k < 2 || end[k - 2] < gi + 1)) end[k - 1] = gi + 1;
      });
      let s = 0;
      for (let k = 0; k < L; k++) {
        out.push({ segs: items.slice(s, end[k]).map(it => [it.ch, it.p]) });
        s = end[k];
      }
    } else {
      const full = [];
      items.forEach((it, i) => { if (it.p === 0) full.push(i); });
      const extra = L - n;
      if (extra > full.length) throw new Error("planStory: too many stations");
      const splitSet = new Set();
      for (let j = 0; j < extra; j++) splitSet.add(full[Math.floor((j + 0.5) * full.length / extra)]);
      items.forEach((it, i) => {
        if (splitSet.has(i)) { out.push({ segs: [[it.ch, 1]] }); out.push({ segs: [[it.ch, 2]] }); }
        else out.push({ segs: [[it.ch, it.p]] });
      });
    }
    out.forEach(stn => {
      const done = stn.segs.filter(sg => sg[1] !== 1).map(sg => sg[0]);
      const g = done.filter(c => GUESS.includes(c));
      stn.choice = g.length ? g[g.length - 1] : (done.length ? done[done.length - 1] : 0);
    });
    return out;
  }

  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function sum(a) { return a.reduce((x, y) => x + y, 0); }
  function savedU(S) { return sum(S.am.slice(0, S.st)); }

  /* Each day: read the station's chapter first, then set aside its fare to ride on.
     S.rd = stations read, S.st = fares paid. Normally rd is st (about to read) or st+1 (read, fare still to pay).
     Saves from the first version paid first and read after (rd = st-1 while reading); both orders work. */
  function fixedStations(S) { return Math.max(S.rd || 0, S.st); }

  /* Chapters not yet given to a station: [{ch,p}] */
  function remainingItems(S) {
    let lastCh = 0, mid = 0;
    for (let i = 0; i < fixedStations(S); i++) S.plan[i].segs.forEach(sg => { lastCh = sg[0]; mid = sg[1] === 1 ? sg[0] : 0; });
    keptSegs(S).forEach(sg => { lastCh = sg[0]; mid = sg[1] === 1 ? sg[0] : 0; });
    const items = [];
    if (mid) items.push({ ch: mid, p: 2 });
    for (let c = lastCh + 1; c <= CHAPTERS; c++) items.push({ ch: c, p: 0 });
    return items;
  }
  function capacity(items) { return items.reduce((a, it) => a + (it.p === 0 ? 2 : 1), 0); }

  /* Chapters already read inside the station being read now (S.keep of them, set by the game before a goal change).
     They stay at the start of that station, so nothing is read twice. */
  function keptSegs(S) {
    const k = S.keep | 0, i = S.rd || 0;
    return k > 0 && i === fixedStations(S) && S.plan[i] ? S.plan[i].segs.slice(0, k) : [];
  }
  function setChoice(stn) {
    const done = stn.segs.filter(sg => sg[1] !== 1).map(sg => sg[0]);
    const g = done.filter(c => GUESS.includes(c));
    stn.choice = g.length ? g[g.length - 1] : (done.length ? done[done.length - 1] : 0);
    return stn;
  }

  /* Re-plan the stations still ahead so they add up to restU halves. */
  function replanAhead(S, restU, rng) {
    const fx = fixedStations(S), owed = fx - S.st;      // owed: stations already fixed whose fare is still to pay (0 or 1)
    if (restU <= 0) {                                    // arrive now
      delete S.keep;
      S.am = S.am.slice(0, S.st); S.plan = S.plan.slice(0, fx);   // a station already read stays in the story
      return;
    }
    const kept = keptSegs(S);
    delete S.keep;
    const items = remainingItems(Object.assign({}, S, { keep: kept.length }));
    const P = Math.max(0, Math.min(S.want - fx, restU - owed, capacity(items)));
    const F = owed + P;
    S.am = S.am.slice(0, S.st).concat(F > 0 ? split(restU, F, rng) : []);
    S.plan = S.plan.slice(0, fx).concat(P > 0 ? planStory(items, P) : []);
    // only the fare of a page already read is left, but chapters remain: they are read together after that fare
    if (P === 0 && items.length) S.plan.push(planStory(items, 1)[0]);
    if (kept.length) {
      const at = S.plan[fx];
      if (at) { at.segs = kept.concat(at.segs); setChoice(at); }
      else S.plan.push(setChoice({ segs: kept.slice() }));
    }
  }
  function canRaise(S) { return (fixedStations(S) - S.st) + Math.min(S.want - fixedStations(S), capacity(remainingItems(S))) >= 1; }

  function newJourney(opts) {
    const goalU = Math.round(Number(opts.goal) * 2);
    const want = Number(opts.want);
    if (!(goalU >= 1)) throw new Error("Goal must be at least 0.5");
    if (!LENGTHS[want]) throw new Error("Journey length must be 15, 30 or 60");
    const S = {
      game: "nighttrain", v: 2, story: opts.story === "time" ? "time" : "night", rd: 0, name: String(opts.name || "My goal").slice(0, 40), goalU, want,
      am: [], plan: [], st: 0, view: "prologue", picks: [], last: 0, prev: null,
      started: opts.today || "", lastPay: "", done: false
    };
    replanAhead(S, goalU, opts.rng);
    return S;
  }

  function stationCount(S) { return S.am.length; }
  function canHalf(S) { return S.st < S.am.length - 1 && S.am[S.st] >= 2; }
  function halfOf(S) { return Math.max(1, Math.floor(S.am[S.st] / 2)); }

  /* Pay today's fare (or half of it). Returns the units paid. */
  function pay(S, half, today) {
    if (S.st >= S.am.length) throw new Error("pay: journey already complete");
    const snap = clone(S); snap.prev = null;
    let a = S.am[S.st];
    if (half) {
      if (!canHalf(S)) throw new Error("pay: half fare not possible here");
      const p = halfOf(S);
      S.am[S.st + 1] += a - p; S.am[S.st] = p; a = p;
    }
    S.prev = snap;
    S.st++; S.last = a; S.lastPay = today || S.lastPay;
    if ((S.rd || 0) < S.plan.length) S.view = "arrive";
    else { S.done = true; S.view = "finale"; }
    return a;
  }

  /* Choice at the station just paid: 'a' or 'b'. story = chapters array (n, a:[text,suspect], b:[...]) */
  function choose(S, opt, story) {
    const i = S.rd || 0;
    const stn = S.plan[i];
    if (!stn) throw new Error("choose: no station");
    if (stn.choice) {
      const ch = story[stn.choice - 1];
      const pick = ch[opt];
      S.picks[i] = { ch: stn.choice, o: opt, s: pick[1] };
    }
    S.rd = i + 1;
    S.view = "journal";
  }

  /* After the journal: on to the next ticket, or the end of the line. */
  function nextDay(S) {
    if (S.st < S.am.length) S.view = "ticket";
    else if ((S.rd || 0) < S.plan.length) S.view = "arrive";
    else { S.done = true; S.view = "finale"; }
  }
  /* Bring a save from the first version (pay first, read after) into this one. */
  function migrate(S) {
    if (S.rd == null) {
      if (S.st === 0) { S.rd = 0; if (S.view === "ticket") S.view = "prologue"; }
      else S.rd = (S.view === "arrive" || S.view === "chapter") ? S.st - 1 : S.st;
      S.v = 2;
    }
    return S;
  }

  /* Change the goal (and its name). Never lower than what is already set aside.
     Equal to it means "arrive now". Returns false when the amount is not allowed. */
  function changeGoal(S, newGoalU, name, rng) {
    newGoalU = Math.round(newGoalU);
    const saved = savedU(S);
    if (!(newGoalU >= Math.max(1, saved))) return false;
    if (newGoalU > saved && !canRaise(S)) return false;
    if (name != null && String(name).trim()) S.name = String(name).trim().slice(0, 40);
    S.goalU = newGoalU;
    replanAhead(S, newGoalU - saved, rng);
    S.prev = null;                         // undo covers the last payment only, not a goal change
    if (S.st >= S.am.length && S.view === "ticket") E_end(S);
    return true;
  }

  function E_end(S) { if ((S.rd || 0) < S.plan.length) S.view = "arrive"; else { S.done = true; S.view = "finale"; } }
  function canUndo(S) { return !!S.prev; }
  function undo(S) {
    if (!S.prev) return S;
    const p = S.prev;
    Object.keys(S).forEach(k => delete S[k]);
    Object.assign(S, p);
    S.view = "ticket"; S.done = false; S.prev = null;
    return S;
  }

  /* The choices that count, in story order. The Time Train keeps one per chapter in S.cp ({chapter: {o, s, m}}),
     so a station with two chapters (Express) counts both; the Night Train keeps one per station in S.picks. */
  function chosen(S) {
    if (S.cp) return Object.keys(S.cp).map(Number).sort((a, b) => a - b).map(n => S.cp[n]);
    return S.picks.filter(Boolean);
  }
  function points(S) {
    const pt = {};
    keysOf(S).forEach(k => { pt[k] = 0; });
    chosen(S).forEach(p => { if (p && p.s in pt) pt[p.s]++; });
    return pt;
  }
  /* Ending = suspect with most points; tie goes to the one chosen most recently. */
  function ending(S) {
    const pt = points(S);
    const ks = keysOf(S), last = {};
    ks.forEach(k => { last[k] = -1; });
    chosen(S).forEach((p, i) => { if (p && p.s in last) last[p.s] = i; });
    let best = ks[0];
    ks.forEach(k => {
      if (pt[k] > pt[best] || (pt[k] === pt[best] && last[k] > last[best])) best = k;
    });
    return best;
  }
  /* the Time Train asks its guess as a separate question (S.gs: {chapter: suspect}) */
  function guesses(S) {
    if (S.gs) return Object.assign({}, S.gs);
    const g = {};
    S.picks.forEach(p => { if (p && GUESS.includes(p.ch)) g[p.ch] = p.s; });
    return g;
  }
  /* The Time Train: marks next to your name in the black notebook */
  function marks(S) { return S.cp ? Object.keys(S.cp).reduce((a, n) => a + (S.cp[n].m || 0), 0) : 0; }
  /* Story progress: chapters finished so far (whole or second half read). */
  function chaptersRead(S) {
    const r = [];
    for (let i = 0; i < (S.rd || 0); i++) S.plan[i].segs.forEach(sg => { if (sg[1] !== 1) r.push(sg[0]); });
    return r;
  }

  const api = { CHAPTERS, GUESS, LENGTHS, KEYS, keysOf, mulberry, split, planStory, newJourney, savedU, stationCount,
    canHalf, halfOf, pay, choose, nextDay, migrate, changeGoal, canUndo, undo, points, ending, guesses, chosen, marks,
    chaptersRead, remainingItems };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.NTEngine = api;
})(typeof window !== "undefined" ? window : globalThis);
