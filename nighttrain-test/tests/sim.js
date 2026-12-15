/* The Night Train: engine simulation. Thousands of journeys with half fares, skipped days,
   goal changes (up, down, "arrive now"), undo. Run: node tests/sim.js */
const E = require("../nt-engine.js");
const STORY = require("../story.js").chapters;

let runs = 0, bad = 0;
const errs = [];
const stats = { stations: {}, minAmt: Infinity, maxAmtFrac: 0, guessAligned: 0, guessTotal: 0, endings: { C: 0, V: 0, M: 0 }, goalChanges: 0, arriveNow: 0, undos: 0, halfFares: 0 };
function fail(msg, ctx) { bad++; if (errs.length < 20) errs.push(msg + " " + JSON.stringify(ctx)); }

function checkPlan(S, ctx) {
  if (S.am.length !== S.plan.length) return fail("plan/amount length differ", ctx);
  for (let i = 0; i < S.am.length; i++) {
    if (!Number.isInteger(S.am[i]) || S.am[i] < 1) return fail("dead or odd station", Object.assign({ i, a: S.am[i] }, ctx));
    if (!S.plan[i].segs.length) return fail("station without story", Object.assign({ i }, ctx));
  }
  if (S.am.length > S.want) fail("more stations than chosen", ctx);
}

function play(goal, want, rng, o) {
  const S = E.newJourney({ name: "Goal", goal, want, rng });
  const ctx = { goal, want };
  const units = Math.round(goal * 2);
  if (S.am.length !== Math.min(want, units)) fail("station count", Object.assign({ n: S.am.length }, ctx));
  checkPlan(S, ctx);
  stats.stations[want + "/" + S.am.length] = 1;
  let days = 0, changed = 0, arrivedNow = false;
  S.view = "ticket";
  let guard = 0;
  while (!S.done) {
    if (++guard > 5000) { fail("never ends", ctx); break; }
    days++;
    if (rng() < o.skip) continue;                                  // the train waits, no penalty
    // goal change at the ticket, sometimes
    if (o.change && changed < 2 && rng() < 0.08) {
      const saved = E.savedU(S);
      let ng;
      const r = rng();
      if (r < 0.15) { ng = saved; }                                    // arrive now
      else if (r < 0.2) { ng = Math.max(0, saved - 3); }              // too low: must be refused
      else ng = Math.max(1, Math.round(units * (0.3 + rng() * 2)));
      const ok = E.changeGoal(S, ng, null, rng);
      const allowed = ng >= Math.max(1, saved);
      if (ok && !allowed) fail("goal below saved accepted", ctx);
      if (ok) {
        changed++; stats.goalChanges++;
        if (ng === saved && saved > 0) { arrivedNow = true; stats.arriveNow++; }
        checkPlan(S, ctx);
        if (S.done) break;
      }
    }
    const before = S.am[S.st];
    const half = E.canHalf(S) && rng() < o.half;
    if (half) stats.halfFares++;
    const sumBefore = S.am.reduce((a, b) => a + b, 0);
    const paid = E.pay(S, half);
    if (S.am.reduce((a, b) => a + b, 0) !== sumBefore) fail("half fare changed the total", ctx);
    if (!Number.isInteger(paid) || paid < 1) fail("bad payment", ctx);
    if (!half && paid !== before) fail("paid wrong amount", ctx);
    stats.minAmt = Math.min(stats.minAmt, paid);
    // sometimes undo, then pay again
    if (rng() < o.undo) {
      E.undo(S); stats.undos++;
      if (S.view !== "ticket") fail("undo view", ctx);
      E.pay(S, false);
    }
    const stn = S.plan[S.st - 1];
    E.choose(S, rng() < 0.5 ? "a" : "b", STORY);
    if (stn.choice && !S.picks[S.st - 1]) fail("choice not recorded", ctx);
    E.nextDay(S);
  }
  const saved = E.savedU(S);
  if (saved !== S.goalU) fail("sum differs from goal", Object.assign({ saved, g: S.goalU }, ctx));
  // story: every chapter exactly once and in order (unless the player chose to arrive early)
  const read = [];
  S.plan.forEach(st => st.segs.forEach(sg => { if (sg[1] !== 1) read.push(sg[0]); }));
  for (let i = 1; i < read.length; i++) if (read[i] !== read[i - 1] + 1) { fail("chapters out of order", Object.assign({ read }, ctx)); break; }
  if (!arrivedNow && read.length !== 30) fail("not every chapter read", Object.assign({ n: read.length, st: S.am.length }, ctx));
  if (!arrivedNow && read[read.length - 1] !== 30) fail("last chapter missing", ctx);
  // halves stay together: part 1 is always followed by part 2 of the same chapter
  const flat = []; S.plan.forEach(st => st.segs.forEach(sg => flat.push(sg)));
  flat.forEach((sg, i) => { if (!arrivedNow && sg[1] === 1 && !(flat[i + 1] && flat[i + 1][0] === sg[0] && flat[i + 1][1] === 2)) fail("half chapter not continued", ctx); });
  // guesses land on a station's choice for the standard lengths
  if (!changed && [15, 30, 60].includes(S.am.length)) {
    E.GUESS.forEach(g => { stats.guessTotal++; if (S.plan.some(st => st.choice === g)) stats.guessAligned++; else fail("guess not a choice", Object.assign({ g, n: S.am.length }, ctx)); });
  }
  const end = E.ending(S);
  if (!["C", "V", "M"].includes(end)) fail("no ending", ctx);
  stats.endings[end]++;
  runs++;
}

const rng = E.mulberry(42);
const goals = [0.5, 1, 3, 7.5, 15, 22.5, 29.5, 30, 45, 100, 250.5, 1000, 3000, 12345.5, 1000000];
for (const g of goals) for (const want of [15, 30, 60]) for (let t = 0; t < 1500; t++)
  play(g, want, rng, { skip: 0.2, half: 0.15, undo: 0.05, change: false });
for (let t = 0; t < 30000; t++) {
  const want = [15, 30, 60][t % 3];
  const g = (Math.floor(rng() * 2 * 8000) + 1) / 2;
  play(g, want, rng, { skip: 0.2, half: 0.2, undo: 0.08, change: true });
}
// exact standard plans: Express pairs, Classic one each, Grand Tour halves
const ex = E.newJourney({ goal: 3000, want: 15, rng }).plan;
const cl = E.newJourney({ goal: 3000, want: 30, rng }).plan;
const gt = E.newJourney({ goal: 3000, want: 60, rng }).plan;
if (!ex.every((s, i) => s.segs.length === 2 && s.segs[0][0] === 2 * i + 1 && s.choice === 2 * i + 2)) fail("Express is not in pairs", {});
if (!cl.every((s, i) => s.segs.length === 1 && s.segs[0][0] === i + 1)) fail("Classic is not one per station", {});
if (!gt.every((s, i) => s.segs[0][0] === Math.floor(i / 2) + 1 && s.segs[0][1] === (i % 2 ? 2 : 1))) fail("Grand Tour is not in halves", {});
// a goal of 7.5 makes 15 stations even on Classic
if (E.newJourney({ goal: 7.5, want: 30, rng }).am.length !== 15) fail("small goal stations", {});

console.log(JSON.stringify({ runs, bad, minPayment: stats.minAmt / 2, guessAligned: stats.guessAligned + "/" + stats.guessTotal,
  endings: stats.endings, goalChanges: stats.goalChanges, arriveNow: stats.arriveNow, undos: stats.undos, halfFares: stats.halfFares }, null, 1));
if (errs.length) console.log(errs.join("\n"));
process.exit(bad ? 1 : 0);
