/* Secret Steps: engine tests. node steps/tests/sim.js */
const E = require("../steps-engine.js"), fs = require("fs"), path = require("path");
let bad = 0; const out = {}; const ok = (c, m) => { if (!c) { bad++; console.log("FAIL", m); } };
function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// 1) orders and greetings: nothing comes back
ok(E.SINGLE === 840, "840 orders"); const kidN = E.ORDERS.slice(0, 840).filter(o => o.kid).length; ok(kidN === 588, "588 kid orders");
const texts = E.ORDERS.map((_, i) => { const t = E.orderText(i); return t.where + "|" + t.how; }); ok(new Set(texts).size === texts.length, "order texts unique");
ok(new Set(E.HAILS).size === 60 && E.HAILS.length === 60, "60 hails");
const longest = [];
for (const [label, kidP, extra] of [["40% little captains", .4, 0], ["only little captains", 1, 0], ["40% little, 1 in 3 orders swapped", .4, 1 / 3], ["only little, 1 in 3 swapped", 1, 1 / 3]]) {
  const r = rng(7), used = [], greet = new Set(); let rep = 0, wrong = 0, close = 0, grep = 0;
  for (let k = 0; k < 720; k++) {
    const kid = r() < kidP;
    do { const id = E.drawOrder(used, kid, r); if (used.includes(id)) rep++; if (kid && !E.ORDERS[id].kid) wrong++; if (used.slice(-3).some(u => E.ORDERS[u].place === E.ORDERS[id].place)) close++; used.push(id); } while (r() < extra);
    const g = E.greeting(12345, k, "Dad"); const s = g.hail + g.tail; if (greet.has(s)) grep++; greet.add(s);
  }
  ok(!rep && !wrong && !grep, label); longest.push({ family: label, rounds: 720, orders: used.length, ordersRepeated: rep, greetingsRepeated: grep, joinedOrders: used.filter(i => i >= 840).length, samePlaceWithin3: close });
}
for (let lap = 0; lap < 14; lap++) { const s = new Set(); for (let k = 0; k < 60; k++) s.add(E.greeting(99, lap * 60 + k, "X").hail); ok(s.size === 60, "hails in one lap"); }
out.noRepeats_60games_x_12rounds = longest;

// 2) whole games
{ const r = rng(3); let games = 100000, rounds = 0, ties = 0, min = 99, max = 0;
  for (let g = 0; g < games; g++) {
    const n = 2 + Math.floor(r() * 5), laps = r() < .5 ? 1 : 2, P = Array.from({ length: n }, () => ({ s: ["small", "medium", "big"][Math.floor(r() * 3)], kid: r() < .5 }));
    const sc = Array(n).fill(0), hits = Array(n).fill(0), cap = Array(n).fill(0);
    for (let t = 0; t < n * laps; t++) {
      const c = t % n; cap[c]++; rounds++; const clues = 1 + Math.floor(r() * (E.maxTurns(P[c].kid) + 1)); const vals = E.guessValues(clues);
      const seen = new Set(); for (let w = 0; w < clues; w++) { const v = E.guessValue(w, clues); if (!vals.includes(v)) ok(false, "value " + v + " for " + clues); seen.add(v); const st = 1 + Math.floor(r() * 25); if (!(E.scaled(st, P[c].s, P[(c + 1) % n].s) >= 1)) ok(false, "steps"); }
      if (seen.size !== vals.length) ok(false, "slips " + clues);
      const sl = {}; for (let i = 0; i < n; i++) if (i !== c) sl[i] = r() < .5 ? 0 : vals[Math.floor(r() * vals.length)];
      const res = E.scoreRound(c, sl, n); const sum = res.got.reduce((a, b) => a + b, 0), exp = Object.values(sl).reduce((a, b) => a + b, 0) + (Object.values(sl).some(v => v >= 2) ? 1 : 2);
      if (sum !== exp || res.got[c] < 1) ok(false, "score");
      res.got.forEach((v, i) => { sc[i] += v; if (i !== c && v) hits[i]++; });
    }
    if (!cap.every(x => x === laps)) ok(false, "captain turns"); const w = E.winners(sc, hits); if (!w.length) ok(false, "winner"); if (w.length > 1) ties++; min = Math.min(min, ...sc); max = Math.max(max, ...sc);
  }
  out.games = { games, rounds, sharedWins: (100 * ties / games).toFixed(1) + "%", coins: min + " to " + max }; }
ok([1, 2, 3, 4, 5].map(n => Array.from({ length: n }, (_, w) => E.guessValue(w, n)).join("")).join() === "3,32,321,3221,32221", "guess values");

// 3) hiding spot memory
{ const p = (a, s = "big") => ({ s, r: a }); const old = [p([["R", 14], ["", 9]])];
  ok(E.seenBefore(old, p([["R", 16], ["", 7]])), "within 2"); ok(!E.seenBefore(old, p([["R", 17], ["", 9]])), "3 off"); ok(!E.seenBefore(old, p([["L", 14], ["", 9]])), "other turn");
  ok(E.seenBefore(old, p([["R", 23], ["", 15]], "small")), "same spot, smaller feet"); ok(!E.seenBefore(old, p([["R", 14], ["R", 9], ["", 3]])), "longer"); }

// 4) sensors on a model of a walk (NOT a measurement on a phone)
const TAU = Math.PI * 2;
function walk(r, o) {   // o: parts [{steps, turn}], f = steps per second, A = strength, hz, sign, tilt
  const S = [], dt = 1000 / o.hz; let t = 0, face = r() * 360, ph = 0; const tilt = o.tilt * Math.PI / 180, hand = r() * 6;
  const push = (acc, f) => { const n = () => (r() + r() + r() - 1.5) * o.noise; const G = 9.81 + acc; const tl = tilt + Math.sin(t / 900 + hand) * .07;
    S.push({ t, x: o.sign * (G * Math.sin(Math.sin(t / 1300) * .06) + n()), y: o.sign * (G * Math.sin(tl) + n()), z: o.sign * (G * Math.cos(tl) + n()), h: (f + 7 * Math.sin(TAU * o.f / 2 * t / 1000) + 3 * Math.sin(t / 1700) + 7200) % 360 }); t += dt; };
  const still = ms => { for (const e = t + ms; t < e;) push(0, face); };
  still(1500); if (o.bump) { for (const e = t + 160; t < e;) push(3, face); still(2500); }
  o.parts.forEach(p => {
    const f0 = o.f * (0.92 + r() * .16); for (let s = 0; s < p.steps; s++) { const f = f0 * (0.93 + r() * .14), A = o.A * (0.75 + r() * .5); for (let q = 0; q < 1; q += f * dt / 1000) push(A * Math.sin(TAU * q) + A * .35 * Math.sin(2 * TAU * q + 1), face); }
    if (p.turn) { const d = { L: -90, R: 90, B: 180 }[p.turn] * (0.85 + r() * .3), ms = (p.turn === "B" ? 1500 : 900) * (0.8 + r() * .5), from = face; for (const s = t, e = t + ms; t < e;) push(.2 * Math.sin(t / 200), from + d * (t - s) / ms); face = from + d; still(200 + r() * 500); }
  }); still(900); return S;
}
function read(S, sens) { const sc = new E.StepCounter(sens), tw = new E.TurnWatch(); let cur = 0, route = [];
  for (const s of S) { cur += sc.feed(s.t, s.x, s.y, s.z); if (cur === 0 && !route.length) { tw.feed(s.t, s.h, 0); if (Math.abs(tw.facing()) > 20) tw.here(); continue; } const e = tw.feed(s.t, s.h, cur);
    if (e && e.amend) { if (route.length) { const l = route.pop(); if (e.turn) route.push({ steps: l.steps, turn: e.turn }); else cur += l.steps; } } else if (e) { route.push({ steps: Math.max(1, e.at), turn: e.turn }); cur = Math.max(0, cur - e.at); } }
  route.push({ steps: cur, turn: null }); return route; }
const table = [];
for (const [label, f, A] of [["tiptoe", 1.1, 1.0], ["slow, careful", 1.4, 1.5], ["normal walk", 1.8, 2.4], ["quick walk", 2.2, 3.6]]) {
  const r = rng(11); let segErr = 0, segs = 0, within1 = 0, turnsOK = 0, N = 400;
  for (let i = 0; i < N; i++) {
    const k = Math.floor(r() * 5), parts = Array.from({ length: k + 1 }, (_, j) => ({ steps: 3 + Math.floor(r() * 12), turn: j < k ? "LRB"[Math.floor(r() * 2.3)] : null }));
    const got = read(walk(r, { parts, f, A, hz: r() < .5 ? 60 : 100, sign: r() < .5 ? 1 : -1, tilt: 10 + r() * 50, noise: .25, bump: r() < .3 }), 1);
    if (got.map(x => x.turn).join() === parts.map(x => x.turn).join()) { turnsOK++; got.forEach((x, j) => { segs++; const e = Math.abs(x.steps - parts[j].steps); segErr += e; if (e <= 1) within1++; }); }
  }
  table.push({ walk: label, turnsRight: (100 * turnsOK / N).toFixed(0) + "%", stepsWithin1: (100 * within1 / segs).toFixed(0) + "%", meanStepError: (segErr / segs).toFixed(2) });
}
out.sensorModel = table;
{ const r = rng(5); let f = 0; for (let i = 0; i < 200; i++) { const g = read(walk(r, { parts: [], f: 1, A: 0, hz: 60, sign: 1, tilt: 30, noise: .3, bump: true }), 1); if (g[0].steps) f++; } out.falseStepsWhenOnlyTapped = f + " of 200"; ok(f === 0, "tap is not a step"); }
// heading: rotating clockwise raises it, however the phone is held
for (const s of [0, 90, 270]) for (const b of [0, 30, 60, 85]) { const g = s ? 0 : 0, h = a => s === 0 ? E.heading(a, b, 0, 0) : E.heading(a, 0, s === 90 ? -b : b, s); const d = E.norm(h(300) - h(30)); ok(Math.abs(d - 90) < 1, `heading ${s} ${b}: ${d}`); }
ok(+table[2].turnsRight.slice(0, -1) >= 97 && +table[2].stepsWithin1.slice(0, -1) >= 95, "normal walk model");
console.log(JSON.stringify(out, null, 1)); fs.writeFileSync(path.join(__dirname, "sim-results.json"), JSON.stringify(out, null, 1));
console.log(bad ? bad + " FAILED" : "ALL OK"); process.exit(bad ? 1 : 0);
