/* SurpriseGames · Sunset Bay Savings Run · savings rules engine (no DOM).
   Works in the browser (window.SunsetEngine) and in Node.
   Promises to the player:
   - every day's drop is a whole number (Family mode) or a whole number or a half (Grown-up mode),
   - every day has a drop (never zero, never negative),
   - what you saved always adds up exactly to the goal on the last day,
   - how well you play never changes the money: only stars and unlocks.
   Money is handled in "steps" (integers) inside, so there is never a rounding error. */
(function (root) {
  "use strict";

  const MODES = { family: { step: 1, label: "Family (7+)" }, grown: { step: 0.5, label: "Grown-up" } };
  const LENGTHS = [14, 30, 60];
  const WEIGHTS = [0.5, 0.75, 1, 1, 1, 1.25, 1.5, 2]; // gives each day a different size: the surprise

  function rng(seed) { // mulberry32 on a string hash
    let h = 1779033703 ^ String(seed).length;
    for (const ch of String(seed)) { h = Math.imul(h ^ ch.charCodeAt(0), 3432918353); h = (h << 13) | (h >>> 19); }
    let a = h >>> 0;
    return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const toSteps = (x, step) => Math.round(x / step);
  const fromSteps = (n, step) => Math.round(n * step * 100) / 100;

  /* Split `units` steps over `days` days: every day >= 1 step, sum exact, no day above 3x the average. */
  function split(units, days, r) {
    if (days <= 0) return [];
    if (units < days) throw new Error("too small");
    const w = []; for (let i = 0; i < days; i++) w.push(WEIGHTS[Math.floor(r() * WEIGHTS.length)]);
    const sw = w.reduce((a, b) => a + b, 0);
    const out = []; let cum = 0, prev = 0;
    for (let i = 0; i < days; i++) { cum += units * w[i] / sw; const k = i === days - 1 ? units : Math.round(cum); out.push(k - prev); prev = k; }
    // no empty days: borrow one step from the biggest day
    for (let i = 0; i < days; i++) while (out[i] < 1) { let j = 0; for (let k = 1; k < days; k++) if (out[k] > out[j]) j = k; out[j]--; out[i]++; }
    // cap: nothing above 3x the average (rounded up)
    const cap = Math.max(1, Math.ceil(3 * units / days));
    for (let i = 0; i < days; i++) while (out[i] > cap) { let j = 0; for (let k = 1; k < days; k++) if (out[k] < out[j]) j = k; out[i]--; out[j]++; }
    return out;
  }

  function minGoal(mode, days) { return fromSteps(days, MODES[mode].step); }

  function newGame(o) {
    const mode = MODES[o.mode] ? o.mode : "grown", step = MODES[mode].step;
    const days = LENGTHS.includes(o.days) ? o.days : 30;
    const units = toSteps(Number(o.goal), step);
    if (!(units >= days)) return { ok: false, reason: "min", min: minGoal(mode, days) };
    if (Math.abs(fromSteps(units, step) - Number(o.goal)) > 1e-9) return { ok: false, reason: "step", step };
    const seed = o.seed || String(Math.random()).slice(2);
    return { ok: true, st: { v: 1, mode, step, days, name: String(o.name || "My goal").slice(0, 40), goalU: units, seed, re: 0,
      plan: split(units, days, rng(seed + ":0")), day: 0, carry: 0, log: [], done: false } };
  }

  const savedU = st => st.log.reduce((a, e) => a + e.u, 0);
  function view(st) {
    const s = savedU(st);
    return { saved: fromSteps(s, st.step), goal: fromSteps(st.goalU, st.step), left: fromSteps(st.goalU - s, st.step),
      day: Math.min(st.day + 1, st.days), days: st.days, done: st.done,
      today: st.done ? 0 : fromSteps(st.plan[st.day] + st.carry, st.step),
      canHalf: !st.done && st.day < st.days - 1 && st.plan[st.day] + st.carry >= 2,
      canDouble: !st.done && st.day < st.days - 1, pct: Math.round(100 * s / st.goalU) };
  }

  /* how: "full" (the normal day), "half" (half now, the rest is added to tomorrow), "double" (today + tomorrow now) */
  function save(st, how) {
    if (st.done) return st;
    const v = view(st), todayU = st.plan[st.day] + st.carry;
    const before = { day: st.day, carry: st.carry, re: st.re };
    if (how === "half" && v.canHalf) {
      const now = Math.floor(todayU / 2);
      st.log.push({ u: now, how, before }); st.carry = 0; st.day++; st.plan[st.day] += todayU - now;
      st.log[st.log.length - 1].moved = todayU - now;
    } else if (how === "double" && v.canDouble) {
      const u = todayU + st.plan[st.day + 1];
      st.log.push({ u, how, before }); st.carry = 0; st.day += 2;
    } else {
      st.log.push({ u: todayU, how: "full", before }); st.carry = 0; st.day++;
    }
    if (st.day >= st.days) { st.day = st.days; st.done = true; }
    return st;
  }

  function canUndo(st) { const e = st.log[st.log.length - 1]; return !!e && e.before.re === st.re; }
  function undo(st) {
    if (!canUndo(st)) return st; // not across a goal change
    const e = st.log.pop();
    if (e.moved) st.plan[e.before.day + 1] -= e.moved;
    st.day = e.before.day; st.carry = e.before.carry; st.done = false;
    return st;
  }

  /* New goal amount mid-game. Already saved money stays saved; the rest is re-planned over the days left.
     If the days left can't each get a drop, the game gets shorter; if the new goal is already reached, it's done. */
  function changeGoal(st, goal) {
    const units = toSteps(Number(goal), st.step); if (!(units > 0)) return { ok: false, reason: "min" };
    const s = savedU(st), rest = units - s;
    st.goalU = units; st.re++;
    if (rest <= 0) { st.goalU = s; st.done = true; st.day = st.days; st.carry = 0; return { ok: true, finished: true }; }
    const left = st.days - st.day, useDays = Math.min(left, rest);
    const fresh = split(rest, useDays, rng(st.seed + ":" + st.re));
    st.plan = st.plan.slice(0, st.day).concat(fresh); st.days = st.day + useDays; st.carry = 0;
    return { ok: true, shorter: useDays < left };
  }

  const api = { MODES, LENGTHS, newGame, view, save, undo, canUndo, changeGoal, minGoal, fromSteps };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.SunsetEngine = api;
})(typeof self !== "undefined" ? self : this);
