/* Secret Steps: Pirate Crew. Rules and sensor maths, no page code (also runs in node for tests/sim.js). */
(function (root) {
  "use strict";

  // ---------- Captain's Orders: where + how, every order once per device ----------
  const PLACES = ["something blue", "something red", "something green", "something yellow", "something soft", "something made of wood", "something made of metal", "something round", "something square", "something you can sit on", "a plant", "a book", "a shoe", "a cup or mug", "a window", "a door", "something that makes a sound", "something with a picture on it", "something with stripes", "something you use every day", "a pillow or cushion", "a basket or box", "a toy", "something taller than you"];
  const POS = ["under", "behind", "inside", "next to"];
  const NO_INSIDE = new Set(["a window", "a door", "a plant", "something taller than you", "something with stripes", "something with a picture on it", "something you can sit on", "a pillow or cushion", "something soft"]);
  const NO_UNDER = new Set(["a window", "a door", "something taller than you"]);
  // group: two rules of one group never meet in a double order
  const HOWS = [
    { t: "Use exactly 1 turn.", g: "turn", kid: 1 }, { t: "Use exactly 2 turns.", g: "turn", kid: 0 }, { t: "Walk straight, no turns.", g: "turn", kid: 1 },
    { t: "Make your path at least 15 steps.", g: "len", kid: 0 }, { t: "Make your path under 10 steps.", g: "len", kid: 1 },
    { t: "Take your first turn left.", g: "turn", kid: 1 }, { t: "Take your first turn right.", g: "turn", kid: 1 },
    { t: "Pass a door on the way.", g: "door", kid: 0 }, { t: "Hide it at knee height or lower.", g: "high", kid: 1 }, { t: "Hide it at table height.", g: "high", kid: 1 }];
  const ORDERS = [];      // {pos, place, hows:[i], kid}
  const spots = [];
  POS.forEach(pos => PLACES.forEach(place => { if (!(pos === "inside" && NO_INSIDE.has(place)) && !(pos === "under" && NO_UNDER.has(place))) spots.push({ pos, place }); }));
  spots.forEach(s => HOWS.forEach((h, i) => ORDERS.push({ ...s, hows: [i], kid: !!h.kid })));
  const SINGLE = ORDERS.length;   // 840
  // After hundreds of rounds, when the single orders run out, two rules are joined, so the next order is still a new one.
  spots.forEach(s => HOWS.forEach((h, i) => HOWS.forEach((k, j) => { if (j > i && h.g !== k.g) ORDERS.push({ ...s, hows: [i, j], kid: !!(h.kid && k.kid) }); })));

  function drawOrder(used, kid, rnd) {
    rnd = rnd || Math.random;
    const u = new Set(used), free = (a, b) => { const r = []; for (let i = a; i < b; i++) if (!u.has(i) && (!kid || ORDERS[i].kid)) r.push(i); return r; };
    let pool = free(0, SINGLE); if (!pool.length) pool = free(SINGLE, ORDERS.length);
    if (!pool.length) return used[0];   // thousands of rounds later: the oldest one
    // keep the last few orders far apart from the new one, when there is a choice
    const last = used.slice(-10).map(i => ORDERS[i]), near = last.slice(-3);
    const a = pool.filter(i => !last.some(o => o.place === ORDERS[i].place) && !near.some(o => o.hows[0] === ORDERS[i].hows[0]));
    const b = a.length ? a : pool.filter(i => !near.some(o => o.place === ORDERS[i].place));
    const p = b.length ? b : pool;
    return p[Math.floor(rnd() * p.length)];
  }
  const orderText = id => { const o = ORDERS[id]; return { where: `${o.pos} ${o.place}`, how: o.hows.map(i => HOWS[i].t).join(" ") }; };

  // ---------- pirate greetings: 60 hails, shuffled; with 14 endings the first 840 rounds all differ ----------
  const HAILS = ["Ahoy, {n}!", "All hands on deck, {n}!", "Hoist the flag, {n}!", "Shiver me timbers, it's {n}!", "Make way for Captain {n}!", "Drop the anchor, {n} is here!", "Yo-ho-ho, {n}!", "Land ahoy, {n}!", "Up you get, Captain {n}!", "The ship is yours, {n}!",
    "Take the wheel, {n}!", "Raise the sails, {n}!", "Three cheers for {n}!", "Salute Captain {n}!", "Ring the ship's bell for {n}!", "Blow the horn, {n} is Captain!", "Your hat, Captain {n}!", "Your spyglass, Captain {n}!", "Your map, Captain {n}!", "Here comes {n} the Bold!",
    "Here comes {n} the Clever!", "Here comes {n} the Sneaky!", "Here comes {n} the Quiet!", "Here comes {n} the Quick!", "Beware of {n}, terror of teaspoons!", "Hats off to {n}!", "Arrr, {n}!", "Avast, {n}!", "Heave ho, {n}!", "Anchors up, {n}!",
    "Cast off, {n}!", "Ship shape, {n}!", "Batten down, {n}!", "Climb aboard, {n}!", "The crew needs you, {n}!", "The sea is calling, {n}!", "The parrot shouts: {n}!", "The parrot picked you, {n}!", "The compass points at {n}!", "The stars chose {n}!",
    "The dolphins wave at {n}!", "The whales sing for {n}!", "The gulls cry: {n}!", "The crab bows to {n}!", "The cook saved you a biscuit, {n}!", "The cabin is ready, {n}!", "The drum rolls for {n}!", "Polish your boots, {n}!", "Straighten your hat, {n}!", "Tie your bandana, {n}!",
    "Roll up your sleeves, {n}!", "Sharpen your wits, {n}!", "Tiptoe time, {n}!", "Secret time, {n}!", "Your hour has come, {n}!", "Fortune smiles on {n}!", "Welcome on deck, {n}!", "Steady now, {n}!", "Look lively, {n}!", "Hush, crew! {n} has a plan!"];
  const TAILS = ["The tide is high.", "The wind is with you.", "The coin is in your hands.", "Nobody saw a thing.", "The deck is quiet.", "The crew is waiting.", "Fog is rolling in.", "The moon is up.", "A good day to be sneaky.", "The map is still empty.", "Keep a straight face.", "Every step counts.", "The chest is hungry.", "Adventure starts at START."];
  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function greeting(seed, k, name) {
    const r = mulberry(seed), perm = HAILS.map((_, i) => i);
    for (let i = perm.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; }
    const h = perm[k % HAILS.length], lap = Math.floor(k / HAILS.length);
    return { hail: HAILS[h].replace("{n}", name), tail: TAILS[(h + lap) % TAILS.length] };
  }

  // ---------- steps ----------
  const STEP = { small: 0.45, medium: 0.6, big: 0.75 };
  const scaled = (n, from, to) => Math.max(1, Math.round(n * STEP[from] / STEP[to]));

  // ---------- guesses: 3 before the walk, then 2, and 1 only before the last clue ----------
  function guessValue(walked, clues) {
    if (walked === 0) return 3;
    if (walked >= clues) return 0;
    return clues > 2 && walked === clues - 1 ? 1 : 2;
  }
  const guessValues = clues => clues < 2 ? [3] : clues === 2 ? [3, 2] : [3, 2, 1];

  function scoreRound(captain, slips, n) {
    const got = Array(n).fill(0); let early = false;
    for (let i = 0; i < n; i++) { if (i === captain) continue; const v = slips[i] || 0; got[i] = v; if (v >= 2) early = true; }
    got[captain] = early ? 1 : 2;
    return { got, early };
  }
  function winners(scores, hits) {
    const m = Math.max(...scores); let w = scores.map((_, i) => i).filter(i => scores[i] === m);
    if (w.length > 1) { const h = Math.max(...w.map(i => hits[i])); w = w.filter(i => hits[i] === h); }
    return w;
  }

  // ---------- memory of hiding spots: same turns, every part within 2 steps ----------
  const packRoute = (route, size) => ({ s: size, r: route.map(x => [x.turn || "", x.steps]) });
  function sameRoute(a, b) {
    if (a.r.length !== b.r.length) return false;
    return a.r.every((x, i) => x[0] === b.r[i][0] && Math.abs(x[1] - scaled(b.r[i][1], b.s, a.s)) <= 2);
  }
  const seenBefore = (hist, p) => hist.some(h => sameRoute(p, h));

  // ---------- step counter ----------
  /* Works on the up-and-down part of the movement: the acceleration along gravity. That is the same on iPhone and
     Android (they report opposite signs) and does not care how the phone is held. A lone bump (a tap, picking the
     phone up) is not a step: the first step counts together with the second one. */
  class StepCounter {
    constructor(sens) { this.sens = sens || 1; this.reset(); }
    reset() { this.g = null; this.f = 0; this.t = null; this.t0 = 0; this.armed = true; this.last = -1e9; this.lone = null; this.walking = false; this.amp = 0; this.peak = 0; this.mute = -1e9; }
    hush(t, ms) { this.mute = t + ms; }        // a finger on the screen shakes the phone
    feed(t, x, y, z) {
      if (this.g === null) { this.g = [x, y, z]; this.t = this.t0 = t; return 0; }
      const dt = Math.min(0.1, Math.max(0.001, (t - this.t) / 1000)); this.t = t;
      const kg = 1 - Math.exp(-dt / 0.8), g = this.g; g[0] += (x - g[0]) * kg; g[1] += (y - g[1]) * kg; g[2] += (z - g[2]) * kg;
      const G = Math.hypot(g[0], g[1], g[2]) || 1, v = (x * g[0] + y * g[1] + z * g[2]) / G - G;
      this.f += (v - this.f) * (1 - Math.exp(-dt / 0.06));
      const base = 0.5 / this.sens, th = Math.min(1.8, Math.max(base, this.amp * 0.4));
      this.amp *= Math.exp(-dt / 3);
      if (t - this.t0 < 400) return 0;
      if (this.armed && this.f > th && t - this.last > 290) {
        this.armed = false; this.peak = this.f;
        if (t < this.mute) return 0;
        const gap = t - this.last; this.last = t;
        if (this.walking && gap < 2200) return 1;
        this.walking = false;
        if (this.lone !== null && t - this.lone < 1700) { this.lone = null; this.walking = true; return 2; }
        this.lone = t; return 0;
      }
      if (!this.armed) {
        if (this.f > this.peak) this.peak = this.f;
        if (this.f < -0.15 * th) { this.armed = true; this.amp = Math.max(this.amp, 0.6 * this.amp + 0.4 * this.peak); }
      }
      return 0;
    }
  }

  // ---------- which way the phone points (degrees, clockwise) ----------
  /* The horizontal direction of "the top of the screen" and "away from the screen" added together:
     steady from lying flat to standing upright, in portrait and landscape. */
  function heading(alpha, beta, gamma, screen) {
    const R = Math.PI / 180, a = alpha * R, b = (beta || 0) * R, c = (gamma || 0) * R, s = (screen || 0) * R;
    const X = [Math.cos(a) * Math.cos(c) - Math.sin(a) * Math.sin(b) * Math.sin(c), Math.sin(a) * Math.cos(c) + Math.cos(a) * Math.sin(b) * Math.sin(c)];
    const Y = [-Math.sin(a) * Math.cos(b), Math.cos(a) * Math.cos(b)];
    const Z = [Math.cos(a) * Math.sin(c) + Math.sin(a) * Math.sin(b) * Math.cos(c), Math.sin(a) * Math.sin(c) - Math.cos(a) * Math.sin(b) * Math.cos(c)];
    const e = Y[0] * Math.cos(s) + X[0] * Math.sin(s) - Z[0], n = Y[1] * Math.cos(s) + X[1] * Math.sin(s) - Z[1];
    return (Math.atan2(e, n) / R + 360) % 360;
  }
  const norm = d => { d = ((d + 180) % 360 + 360) % 360 - 180; return d === -180 ? 180 : d; };
  const turnOf = d => Math.abs(d) < 50 ? null : Math.abs(d) > 135 ? "B" : d > 0 ? "R" : "L";

  // ---------- turn detector ----------
  /* A turn counts when the phone points a clearly new way and stays there. Steps made while turning go to the next
     part. Two turns with no walking between them are one turn (left and left again = turn around). */
  class TurnWatch {
    constructor() { this.reset(); }
    reset() { this.raw = null; this.H = 0; this.s = null; this.ref = null; this.prev = null; this.lastAt = 0; this.buf = []; this.cross = null; this.t = null; this.diagT = null; }
    /* steps = steps walked in this part so far. Returns null or {turn, at, amend}: at = steps before the turn began. */
    feed(t, h, steps) {
      if (this.raw === null) { this.raw = h; this.H = h; this.s = h; this.ref = h; this.t = t; return null; }
      const dt = Math.min(0.2, Math.max(0.001, (t - this.t) / 1000)); this.t = t;
      this.H += norm(h - this.raw); this.raw = h; this.s += (this.H - this.s) * (1 - Math.exp(-dt / 0.2));
      this.buf.push([t, this.s]); while (this.buf.length && t - this.buf[0][0] > 600) this.buf.shift();
      let lo = 1e9, hi = -1e9; for (const b of this.buf) { if (b[1] < lo) lo = b[1]; if (b[1] > hi) hi = b[1]; }
      const calm = this.buf.length > 5 && t - this.buf[0][0] > 480 && hi - lo < 18, d = norm(this.s - this.ref);
      if (Math.abs(d) < 35) { this.cross = null; this.diagT = null; if (calm) this.ref += d * dt / 4; return null; }
      if (this.cross === null) this.cross = steps;
      if (!calm) return null;
      const turn = turnOf(d);
      if (!turn) { if (this.diagT === null) this.diagT = t; if (t - this.diagT > 2500) { this.ref = this.s; this.cross = null; this.diagT = null; } return null; }
      const at = this.cross; this.cross = null; this.diagT = null;
      if (this.prev !== null && at <= this.lastAt) {       // no walking since the last turn: join the two
        const all = turnOf(norm(this.s - this.prev)); this.ref = this.s;
        const ev = { turn: all, at: 0, amend: true }; if (!all) this.prev = null; this.lastAt = Math.max(0, steps); return ev;
      }
      this.prev = this.ref; this.ref = this.s; this.lastAt = Math.max(0, steps - at);
      return { turn, at, amend: false };
    }
    facing() { return this.s === null ? 0 : norm(this.s - this.ref); }
    here() { this.ref = this.s; this.prev = null; this.cross = null; }   // this is straight ahead now
  }

  const E = { PLACES, POS, HOWS, ORDERS, SINGLE, drawOrder, orderText, HAILS, TAILS, greeting, STEP, scaled, guessValue, guessValues, scoreRound, winners, packRoute, sameRoute, seenBefore, StepCounter, TurnWatch, heading, norm, maxTurns: kid => kid ? 2 : 4 };
  if (typeof module !== "undefined" && module.exports) module.exports = E; else root.StepsEngine = E;
})(this);
