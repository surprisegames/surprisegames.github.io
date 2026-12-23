/* Wobbly Waiter: the engine. No DOM. Shift and order rules, the tray physics and the
   conversion of phone motion (device axes) to screen axes. Runs in the browser and in Node (tests/sim.js). */
(function (root) {
  "use strict";
  const ART = root.WWArt || (typeof require !== "undefined" ? require("./art.js") : null);
  const G = 9.81;

  /* ---------------- shifts and orders ---------------- */
  const SHIFT_ORDERS = 5;                       // one waiter: 5 orders
  const LEVELS_ONE = [1, 1, 2, 2, 3];           // items per order
  const LEVELS_TWO = [1, 2, 3];                 // two waiters: 3 orders each, taking turns
  const DIPLOMA_SHIFTS = 10;
  const STAMPS_PER_CAFE = 5;

  function rngFrom(seed) {                      // small deterministic generator for tests
    let s = (seed >>> 0) || 1;
    return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  }
  function shuffle(a, rnd) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  /* ---------------- no order and no challenge ever comes twice ----------------
     used = { order: { <café>: [code] }, ch: [code] }, saved with the game. A code is a short text built from places in
     the lists of art.js: order "3:0a" = guest 3 with menu things 0 and 10; challenge "e5b" = place, way, extra. */
  const D36 = n => n.toString(36);
  const freshUsed = () => ({ order: {}, ch: [] });
  const cafe = id => { const v = ART.VENUES.find(x => x.id === id); if (!v) throw new Error("unknown café " + id); return v; };
  function orderCode(venueId, guest, items) {
    const menu = cafe(venueId).items;
    return D36(guest) + ":" + items.map(k => menu.indexOf(k)).sort((a, b) => a - b).map(D36).join("");
  }
  const COMBOS = {};
  function combos(n, k) {                        // all sets of k things from a menu of n, as lists of places
    const key = n + "/" + k; if (COMBOS[key]) return COMBOS[key];
    const out = []; (function add(from, pre) { if (pre.length === k) { out.push(pre); return; } for (let i = from; i < n; i++) add(i + 1, pre.concat(i)); })(0, []);
    return (COMBOS[key] = out);
  }
  function levelsFor(kids) { return kids === 2 ? [LEVELS_TWO[0], LEVELS_TWO[0], LEVELS_TWO[1], LEVELS_TWO[1], LEVELS_TWO[2], LEVELS_TWO[2]] : LEVELS_ONE; }
  function least(list, score, rnd) {             // a random one of those with the lowest score
    let best = Infinity, pool = [];
    for (const x of list) { const s = score(x); if (s < best) { best = s; pool = [x]; } else if (s === best) pool.push(x); }
    return pool[Math.floor(rnd() * pool.length)];
  }

  /* kids: 1 or 2. Returns the plan of orders for a plush-guest shift: every guest at most once, every order new in this
     café, and as few things as possible twice in one shift. null = this café has no full new shift left. */
  function planShift(venueId, kids, rnd, used) {
    rnd = rnd || Math.random;
    const venue = cafe(venueId), menu = venue.items, seen = new Set((used && used.order && used.order[venueId]) || []);
    const free = k => ART.CUSTOMERS.map((_, g) => combos(menu.length, k).filter(set => !seen.has(D36(g) + ":" + set.map(D36).join(""))));
    const byLevel = {}, busy = new Set(), onTray = new Array(menu.length).fill(0), plan = [];
    for (const n of levelsFor(kids)) {
      const sets = byLevel[n] || (byLevel[n] = free(n));
      const guests = ART.CUSTOMERS.map((_, g) => g).filter(g => !busy.has(g) && sets[g].length);
      if (!guests.length) return null;
      const g = least(guests, x => -sets[x].length, rnd);   // the guest with the most new orders left: nobody runs out early
      const set = least(sets[g], s => s.reduce((a, i) => a + onTray[i], 0), rnd);
      busy.add(g); set.forEach(i => onTray[i]++);
      plan.push({ guest: g, table: ART.CUSTOMERS[g].table, items: set.map(i => menu[i]), kid: kids === 2 ? plan.length % 2 : 0 });
    }
    return plan;
  }
  function markOrder(used, venueId, guest, items) {
    const l = used.order[venueId] || (used.order[venueId] = []), c = orderCode(venueId, guest, items);
    if (!l.includes(c)) l.push(c);
  }

  /* A new challenge (and remembers it). Neighbours never share a place, a way or an extra while there is a choice, and
     pairs that fight each other ("quiet as a mouse" + "hum a song") wait until the end. null = all 2160 are used. */
  const LOUD = [0, 1, 2, 6, 10];
  function newChallenge(used, rnd) {
    rnd = rnd || Math.random;
    const seen = new Set(used.ch), last = used.ch.slice(-6), all = [], quiet = ART.WAYS.indexOf("quiet as a mouse");
    ART.PLACES.forEach((_, p) => ART.WAYS.forEach((_, w) => ART.EXTRAS.forEach((_, x) => { const c = D36(p) + D36(w) + D36(x); if (!seen.has(c)) all.push({ c, fight: w === quiet && LOUD.includes(x) }); })));
    if (!all.length) return null;
    const near = c => last.reduce((n, l, i) => n + (i + 1) * ((l[0] === c[0]) + (l[1] === c[1]) + (l[2] === c[2])), 0);
    const pick = least(all, o => near(o.c) + (o.fight ? 100 : 0), rnd).c;
    used.ch.push(pick); return pick;
  }
  function challengeText(code) {
    const [p, w, x] = [...code].map(c => parseInt(c, 36));
    return `Walk ${ART.PLACES[p]} ${ART.WAYS[w]} and ${ART.EXTRAS[x]}.`.replace("!”.", "!”");
  }

  function ordersInShift(kids) { return kids === 2 ? LEVELS_TWO.length * 2 : SHIFT_ORDERS; }
  function itemsForOrder(i, kids) { return kids === 2 ? LEVELS_TWO[Math.floor(i / 2)] : LEVELS_ONE[i]; }

  /* 4 signs to choose from: the right one and 3 others, in random order */
  function signChoices(guestIdx, rnd) {
    rnd = rnd || Math.random;
    const right = ART.CUSTOMERS[guestIdx].sym;
    const others = shuffle(Object.keys(ART.SYMS).filter(s => s !== right), rnd).slice(0, 3);
    return shuffle([right, ...others], rnd);
  }

  function starsFor(oops) { return oops <= 0 ? 3 : oops <= 2 ? 2 : 1; }

  /* ---------------- tray physics ---------------- */
  const SENS = { gentle: 1.35, normal: 1, tricky: 0.78 };
  const MELT_EVERY = { gentle: 30, normal: 22, tricky: 18 };   // seconds per ice-cream drip
  /* Tuned with tests/sim.js (walking model); confirm on real phones with the Motion check screen. */
  const P = {
    GT: 4.3,          // tilt (sin of angle) -> slosh drive
    GA: 0.6,         // sideways acceleration (in g) -> slosh drive
    W: 2 * Math.PI * 1.05, Z: 0.22,     // slosh spring: ~1 Hz, lightly damped
    T: { liquid: 1.0, stack: 1.05, tower: 1.0, sleep: 1.15 },
    SLIDE_MU: 0.105,   // tilt + jerk needed before a pizza starts to slide
    SLIDE_G: 1100,     // svg units per s² per unit of drive
    SLIDE_LIM: 23,    // how far it can slide before it is off the plate
    ROLL_G: 950, ROLL_BOWL: 2.6, ROLL_DAMP: 1.6, ROLL_MU: 0.035,
    JERK: 6.4,        // m/s², wakes the hamster
    COOL: 1.2,        // seconds after an oops before the same item can count again
    BASE_TAU: 2.5, BASE_MAX: 0.14       // how a steady hand angle is forgiven (up to ~8 degrees)
  };

  const melts = c => c.d.type === "stack" || !!c.d.cold;      // ice cream, lollies, ice-cream sandwiches
  function newTray(itemKeys, sens) {
    const pos = TRAY_SLOTS[Math.min(3, itemKeys.length)] || TRAY_SLOTS[3];
    const items = itemKeys.map((k, i) => ART.mkItem(k, pos[i][0], pos[i][1]));
    return { items, sens: sens || "normal", t: 0, oops: 0, melt: 0, base: null, events: [] };
  }
  const TRAY_SLOTS = { 1: [[0, 0]], 2: [[-78, 0], [78, 0]], 3: [[-92, 26], [92, 26], [0, -52]] };

  /* in: {tx,ty: tilt toward screen right / screen bottom (sin of angle), ax,ay: phone acceleration on the
     screen axes (m/s²), jz: size of the whole acceleration (m/s²)}. Returns the oops events of this step. */
  function step(tray, inp, dt) {
    const out = [];
    const k = SENS[tray.sens] || 1;
    // forgive a steady hand angle, never more than BASE_MAX
    if (!tray.base) tray.base = { x: clamp(inp.tx, P.BASE_MAX), y: clamp(inp.ty, P.BASE_MAX) };
    const a = Math.min(1, dt / P.BASE_TAU);
    tray.base.x = clamp(tray.base.x + (inp.tx - tray.base.x) * a, P.BASE_MAX);
    tray.base.y = clamp(tray.base.y + (inp.ty - tray.base.y) * a, P.BASE_MAX);
    const tx = inp.tx - tray.base.x, ty = inp.ty - tray.base.y;
    const Dx = tx * P.GT - (inp.ax / G) * P.GA * P.GT, Dy = ty * P.GT - (inp.ay / G) * P.GA * P.GT;
    const Sx = tx - (inp.ax / G) * 0.9, Sy = ty - (inp.ay / G) * 0.9;   // what makes things slide / roll
    tray.t += dt;
    const n = Math.max(1, Math.ceil(dt / (1 / 120))), h = dt / n;
    for (const c of tray.items) {
      const ty_ = c.d.type;
      c.cool = Math.max(0, c.cool - dt);
      c.awake = Math.max(0, c.awake - dt);
      for (let s = 0; s < n; s++) {
        // every item sways a little (also used for drawing)
        c.vx += (P.W * P.W * (Dx - c.sx) - 2 * P.Z * P.W * c.vx) * h; c.sx += c.vx * h;
        c.vy += (P.W * P.W * (Dy - c.sy) - 2 * P.Z * P.W * c.vy) * h; c.sy += c.vy * h;
        if (ty_ === "slide" || ty_ === "static") slide(c, Sx, Sy, h);
        if (ty_ === "roll") roll(c, Sx, Sy, h);
      }
      const m = Math.hypot(c.sx, c.sy);
      if (ty_ === "liquid" || ty_ === "stack" || ty_ === "tower") {
        if (m > P.T[ty_] * k && c.cool <= 0) { hit(c, out, ty_ === "liquid" ? "spill" : ty_ === "tower" ? "topple" : "lean"); c.vx *= .3; c.vy *= .3; c.sx *= .5; c.sy *= .5; if (c.d.candles) { c.lit = 0; c.relight = 3; } }
        if (c.d.candles && c.lit < c.d.candles) { c.relight = (c.relight || 0) - dt; if (c.relight <= 0) { c.lit = c.d.candles; } }
      }
      if (ty_ === "sleep") {
        if ((inp.jz > P.JERK * k || m > P.T.sleep * k) && c.cool <= 0) { hit(c, out, "wake"); c.awake = 1.6; }
      }
      if (ty_ === "slide" || ty_ === "static") {
        const lim = P.SLIDE_LIM * k * (ty_ === "static" ? 1.15 : 1);
        if (Math.hypot(c.px, c.py) > lim) { if (c.cool <= 0) hit(c, out, "slip"); c.px = 0; c.py = 0; c.pvx = 0; c.pvy = 0; }
      }
      if (ty_ === "roll") {
        for (const b of c.balls) {
          if (b.off > 0) { b.off -= dt; if (b.off <= 0) { b.off = 0; b.x = (Math.random() - .5) * 16; b.y = (Math.random() - .5) * 10; b.vx = b.vy = 0; } continue; }
          const rx = 40 * (0.85 + 0.15 * k), ry = 28 * (0.85 + 0.15 * k);
          if ((b.x / rx) ** 2 + (b.y / ry) ** 2 > 1) { b.off = 1.2; if (c.cool <= 0) hit(c, out, "drop"); else c.cool = Math.max(c.cool, .4); }
        }
      }
      if (ty_ === "stack" && !c.d.glass) c.melt = tray.melt;
    }
    // ice cream melts: one drip every MELT_EVERY seconds while you carry it
    if (tray.items.some(melts)) {
      const every = MELT_EVERY[tray.sens] || 22;
      const drips = Math.floor(tray.t / every);
      if (drips > tray.melt) { tray.melt = drips; out.push({ kind: "melt", item: tray.items.find(melts).k }); tray.oops++; }
    }
    return out;
    function hit(c, arr, kind) { c.cool = P.COOL; tray.oops++; arr.push({ kind, item: c.k }); }
  }
  function slide(c, Sx, Sy, h) {
    const m = Math.hypot(Sx, Sy);
    if (m > P.SLIDE_MU) {
      const f = (m - P.SLIDE_MU) / m;
      c.pvx += Sx * f * P.SLIDE_G * h; c.pvy += Sy * f * P.SLIDE_G * h;
    }
    const d = Math.exp(-6 * h); c.pvx *= d; c.pvy *= d;
    c.px += c.pvx * h; c.py += c.pvy * h;
    // a resting pizza drifts back to the middle of its plate when the tray is flat
    if (m < P.SLIDE_MU * 0.5) { c.px *= Math.exp(-0.25 * h); c.py *= Math.exp(-0.25 * h); }
  }
  function roll(c, Sx, Sy, h) {
    const m = Math.hypot(Sx, Sy), eff = m > P.ROLL_MU ? (m - P.ROLL_MU) / m : 0;
    for (const b of c.balls) {
      if (b.off > 0) continue;
      b.vx += (Sx * eff * P.ROLL_G - P.ROLL_BOWL * P.ROLL_BOWL * b.x - P.ROLL_DAMP * b.vx) * h;
      b.vy += (Sy * eff * P.ROLL_G - P.ROLL_BOWL * P.ROLL_BOWL * b.y - P.ROLL_DAMP * b.vy) * h;
      b.x += b.vx * h; b.y += b.vy * h;
    }
  }
  function clamp(v, m) { return v > m ? m : v < -m ? -m : v; }

  /* ---------------- phone motion -> screen axes ----------------
     a: accelerationIncludingGravity (device axes), lin: acceleration without gravity or null,
     angle: screen orientation angle (0, 90, 180, 270), flip: 1, or -1 on browsers that report the
     opposite sign (found by reading z while the phone lies flat, see detectFlip). */
  function toScreen(x, y, angle) {           // device (x right, y up) -> screen (x right, y down)
    const r = ((angle || 0) % 360 + 360) % 360 * Math.PI / 180;
    const X = x * Math.cos(r) - y * Math.sin(r), Yup = x * Math.sin(r) + y * Math.cos(r);
    return [X, -Yup];
  }
  function motionInput(a, lin, angle, flip) {
    flip = flip || 1;
    const dx = -a.x * flip / G, dy = -a.y * flip / G;   // downhill direction, device axes, in g
    const [tx, ty] = toScreen(dx, dy, angle);
    let ax = 0, ay = 0, jz = 0;
    if (lin && lin.x != null) {
      const [X, Y] = toScreen(lin.x * flip, lin.y * flip, angle);
      ax = X; ay = Y; jz = Math.hypot(lin.x, lin.y, lin.z || 0);
    }
    return { tx: clamp(tx, 1), ty: clamp(ty, 1), ax, ay, jz };
  }
  function detectFlip(zAvg) { return zAvg < -4 ? -1 : 1; }

  const api = { SHIFT_ORDERS, DIPLOMA_SHIFTS, STAMPS_PER_CAFE, SENS, MELT_EVERY, P, rngFrom, shuffle, freshUsed, orderCode, planShift, markOrder, newChallenge, challengeText, ordersInShift, itemsForOrder, signChoices, starsFor, newTray, step, motionInput, toScreen, detectFlip, TRAY_SLOTS };
  root.WWEngine = api;
  if (typeof module !== "undefined") module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
