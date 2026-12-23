/* Wobbly Waiter: engine simulation. node waiter/tests/sim.js
   1) rules: thousands of shifts (orders, levels, unique guests, signs, stars)
   2) sensor axes: tilting the screen's right edge down moves things right in all 4 orientations
   3) walking model: careful / normal / fast walk / run, every café and every item, Gentle/Normal/Tricky
   The walking model is an estimate. Real phones must confirm it (Motion check screen in the game). */
const path = require("path");
const ART = require("../art.js");
const E = require("../ww-engine.js");
let errors = 0;
const fail = m => { errors++; if (errors < 20) console.log("ERROR", m); };

/* ---------- 1. rules ---------- */
let shifts = 0;
for (let seed = 1; seed <= 3000; seed++) {
  const rnd = E.rngFrom(seed);
  for (const v of ART.VENUES) for (const kids of [1, 2]) {
    const plan = E.planShift(v.id, kids, rnd); shifts++;
    if (plan.length !== E.ordersInShift(kids)) fail("orders " + plan.length);
    const g = new Set(plan.map(o => o.guest)); if (g.size !== plan.length) fail("guest twice");
    plan.forEach((o, i) => {
      if (o.items.length !== E.itemsForOrder(i, kids)) fail("items count");
      if (o.items.some(k => !v.items.includes(k))) fail("item not on menu");
      if (o.table !== ART.CUSTOMERS[o.guest].table) fail("table");
      if (kids === 2 && o.kid !== i % 2) fail("turns");
      const ch = E.signChoices(o.guest, rnd);
      if (ch.length !== 4 || new Set(ch).size !== 4 || !ch.includes(ART.CUSTOMERS[o.guest].sym)) fail("signs");
    });
    if (kids === 2) { const a = plan.filter(o => o.kid === 0).map(o => o.items.length).join(), b = plan.filter(o => o.kid === 1).map(o => o.items.length).join(); if (a !== b || a !== "1,2,3") fail("two kids not fair " + a + " " + b); }
  }
}
[[0, 3], [1, 2], [2, 2], [3, 1], [9, 1]].forEach(([o, s]) => { if (E.starsFor(o) !== s) fail("stars " + o); });
console.log(`Rules: ${shifts} shifts checked`);

/* ---------- 2. axes ---------- */
for (const angle of [0, 90, 180, 270]) for (const flip of [1, -1]) {
  // the screen's right edge goes down by 10 degrees: gravity in device axes points to "screen right"
  const s = Math.sin(10 * Math.PI / 180);
  const r = -angle * Math.PI / 180;                        // screen axes -> device axes
  const dRight = [Math.cos(r), Math.sin(r)];               // screen right (y up) in device axes
  const aRight = { x: -dRight[0] * s * 9.81 * flip, y: -dRight[1] * s * 9.81 * flip, z: 9.7 * flip };
  const iR = E.motionInput(aRight, null, angle, E.detectFlip(aRight.z));
  if (!(iR.tx > 0.15 && Math.abs(iR.ty) < 0.01)) fail(`tilt right, angle ${angle} flip ${flip}: ${JSON.stringify(iR)}`);
  // the screen's bottom edge goes down (top up): things move to the bottom of the screen
  const dDown = [Math.sin(r) * 1, -Math.cos(r)];           // screen "down" (y up = -1) in device axes
  const aDown = { x: -dDown[0] * s * 9.81 * flip, y: -dDown[1] * s * 9.81 * flip, z: 9.7 * flip };
  const iD = E.motionInput(aDown, null, angle, E.detectFlip(aDown.z));
  if (!(iD.ty > 0.15 && Math.abs(iD.tx) < 0.01)) fail(`tilt down, angle ${angle} flip ${flip}: ${JSON.stringify(iD)}`);
  // pushing the phone to the screen's right: liquid lags to the left
  const lin = { x: dRight[0] * 3 * flip, y: dRight[1] * 3 * flip, z: 0 };
  const iA = E.motionInput({ x: 0, y: 0, z: 9.8 * flip }, lin, angle, flip);
  if (!(iA.ax > 2.9)) fail(`push right, angle ${angle}`);
}
{ // a real tray: tilt right -> the drink's surface moves right
  const tr = E.newTray(["tea"], "normal");
  E.step(tr, { tx: 0, ty: 0, ax: 0, ay: 0, jz: 0 }, 0.016);
  for (let i = 0; i < 20; i++) E.step(tr, { tx: 0.12, ty: 0, ax: 0, ay: 0, jz: 0 }, 0.016);
  if (!(tr.items[0].sx > 0.05)) fail("tea does not move right on a right tilt");
}
console.log("Axes: tilt right moves things right in 4 orientations (both sign conventions)");

/* ---------- 3. walking model ---------- */
// amplitudes from a held phone while walking (estimates): forward/sideways acceleration (m/s²),
// vertical bounce, hand tilt wobble (degrees), steps per second, plus start/stop pushes and turns.
const WALKS = {
  careful: { f: 1.3, af: 0.45, al: 0.30, az: 1.2, tilt: 1.8, start: 0.6, turn: 0.25 },
  normal: { f: 1.8, af: 1.25, al: 0.75, az: 2.6, tilt: 3.6, start: 1.4, turn: 0.6 },
  fast: { f: 2.3, af: 2.6, al: 1.4, az: 4.5, tilt: 7, start: 2.6, turn: 1.2 },
  run: { f: 2.9, af: 5, al: 2.6, az: 9, tilt: 12, start: 4, turn: 2 }
};
function walkInputs(w, dur, rnd) {
  const dt = 1 / 60, out = [];
  const ph = rnd() * 6, ph2 = rnd() * 6; let drx = 0, dry = 0;
  const turnAt = 3 + rnd() * (dur - 6);
  for (let t = 0; t < dur; t += dt) {
    const g = (a) => a * (rnd() * 2 - 1);
    drx += g(0.004) - drx * 0.02; dry += g(0.004) - dry * 0.02;       // slow hand drift
    const deg = w.tilt * Math.PI / 180;
    const tx = deg * (0.6 * Math.sin(Math.PI * w.f * t + ph) + 0.4 * Math.sin(2.7 * t + ph2)) + drx;
    const ty = deg * (0.5 * Math.sin(2 * Math.PI * w.f * t + ph2) + 0.3 * Math.sin(1.9 * t)) + dry + 0.05;  // a little held angle
    let ay = -w.af * Math.sin(2 * Math.PI * w.f * t + ph) + g(w.af * 0.25);
    let ax = w.al * Math.sin(Math.PI * w.f * t + ph) + g(w.al * 0.25);
    if (t < 0.6) ay += -w.start * Math.sin(Math.PI * t / 0.6);              // set off
    if (t > dur - 0.6) ay += w.start * Math.sin(Math.PI * (t - dur + 0.6) / 0.6);   // stop at the table
    if (t > turnAt && t < turnAt + 0.8) ax += w.turn * 3 * Math.sin(Math.PI * (t - turnAt) / 0.8);  // a turn round a corner
    const az = w.az * Math.sin(2 * Math.PI * w.f * t * 1) + g(w.az * 0.2);
    out.push({ tx, ty, ax, ay, jz: Math.hypot(ax, ay, az) });
  }
  return out;
}
function deliver(items, walk, sens, dur, rnd) {
  const tr = E.newTray(items, sens);
  for (const inp of walkInputs(WALKS[walk], dur, rnd)) E.step(tr, inp, 1 / 60);
  return tr.oops;
}
const RUNS = 300, rows = [];
const want = { careful: [0, 0], normal: [0, 1], fast: [3, 99], run: [5, 99] };
for (const sens of ["gentle", "normal", "tricky"]) for (const v of ART.VENUES) {
  const row = { sens, cafe: v.name };
  for (const walk of Object.keys(WALKS)) {
    const rnd = E.rngFrom(walk.length * 999 + v.id.length * 7);
    let tot = 0, zero = 0, le1 = 0;
    for (let r = 0; r < RUNS; r++) {
      const items = E.planShift(v.id, 1, rnd)[2 + (r % 3)].items;   // 2 or 3 items, the harder orders
      const dur = v.id === "scoop" ? 12 + rnd() * 8 : 12 + rnd() * 10;   // 12-22 s to a table
      const o = deliver(items, walk, sens, dur, rnd); tot += o; if (o === 0) zero++; if (o <= 1) le1++;
    }
    row[walk] = { avg: +(tot / RUNS).toFixed(2), zero: Math.round(zero / RUNS * 100), le1: Math.round(le1 / RUNS * 100) };
  }
  rows.push(row);
}
/* every single thing on its own, Normal: nothing on the menu may be much harder than the rest */
console.log("\nEvery thing alone, normal walk: % with 0-1 oops / fast walk: average");
for (const v of ART.VENUES) console.log("  " + v.name + ": " + v.items.map(k => {
  const rnd = E.rngFrom(k.length * 131 + 7); let ok = 0, care = 0, fast = 0; const N = 80;
  for (let r = 0; r < N; r++) { const dur = 12 + rnd() * 8; if (deliver([k], "normal", "normal", dur, rnd) <= 1) ok++; if (deliver([k], "careful", "normal", dur, rnd) === 0) care++; fast += deliver([k], "fast", "normal", dur, rnd); }
  if (care / N < .95) fail(`${k}: careful walk ${care}/${N} without oops`); if (ok / N < .85) fail(`${k}: normal walk ${ok}/${N} with 0-1 oops`); if (fast / N < .5) fail(`${k}: never spills, fast walk avg ${fast / N}`);
  return `${k} ${Math.round(ok / N * 100)}%/${(fast / N).toFixed(1)}`; }).join(", "));
console.log("\nWalking model, oops per delivery (2-3 items, 12-22 s). avg | % with 0 | % with 0-1");
console.log("sens    café              careful          normal           fast             run");
for (const r of rows) {
  const f = w => `${String(r[w].avg).padStart(4)} ${String(r[w].zero).padStart(3)}% ${String(r[w].le1).padStart(3)}%`;
  console.log(`${r.sens.padEnd(7)} ${r.cafe.padEnd(17)} ${f("careful")}   ${f("normal")}   ${f("fast")}   ${f("run")}`);
  if (r.sens === "normal") {
    if (r.careful.zero < 90) fail(`${r.cafe}: careful walk should be 0 oops (got ${r.careful.zero}% at 0)`);
    if (r.normal.le1 < 75) fail(`${r.cafe}: normal walk should be 0-1 oops (got ${r.normal.le1}% at 0-1)`);
    if (r.fast.avg < 2.5) fail(`${r.cafe}: fast walk should give many oops (avg ${r.fast.avg})`);
    if (r.run.avg < 4) fail(`${r.cafe}: running should give many oops (avg ${r.run.avg})`);
  }
}
if (process.argv.includes("--json")) require("fs").writeFileSync(path.join(__dirname, "sim-results.json"), JSON.stringify(rows, null, 1));
console.log(errors ? `\n${errors} ERRORS` : "\nSIM OK: 0 errors");
process.exit(errors ? 1 : 0);
