/* Wobbly Waiter: no order and no challenge ever comes twice. node waiter/tests/no-repeats.js
   The save goes through JSON after every shift, like closing and opening the game. */
const ART = require("../art.js"), E = require("../ww-engine.js");
let errors = 0; const fail = m => { errors++; if (errors < 20) console.log("ERROR", m); };
const FAMILIES = 40, ids = ART.VENUES.map(v => v.id);
for (const v of ART.VENUES) if (v.items.length !== 12 || new Set(v.items).size !== 12 || v.items.some(k => !ART.ITEMS[k])) fail(v.id + ": menu is not 12 different things");
const labels = v => v.items.map(k => ART.ITEMS[k].label); ART.VENUES.forEach(v => { if (new Set(labels(v)).size !== 12) fail(v.id + ": same name twice"); });

/* a family: what the players really read is compared (guest, café, names of things / the challenge sentence) */
function family(seed) {
  const rnd = E.rngFrom(seed * 7919), f = { used: E.freshUsed(), orders: new Set(), texts: new Set(), chOver: 0, sameThing: 0, shifts: 0, near: 0, rnd };
  let lastCh = null;
  f.play = (venue, kids, challenges) => {
    f.used = JSON.parse(JSON.stringify(f.used));
    const plan = E.planShift(venue, kids, rnd, f.used); if (!plan) return false;
    if (plan.length !== E.ordersInShift(kids) || new Set(plan.map(o => o.guest)).size !== plan.length) fail("shift is not whole");
    const things = plan.flatMap(o => o.items); if (new Set(things).size !== things.length) f.sameThing++;
    plan.forEach((o, i) => {
      if (o.items.length !== E.itemsForOrder(i, kids) || new Set(o.items).size !== o.items.length) fail("wrong things in an order");
      const text = `${venue} | ${ART.CUSTOMERS[o.guest].name} | ${o.items.map(k => ART.ITEMS[k].label).sort().join(", ")}`;
      if (f.orders.has(text)) fail(`family ${seed}: order twice: ${text}`); f.orders.add(text);
      E.markOrder(f.used, venue, o.guest, o.items);
      if (!challenges) return;
      const c = E.newChallenge(f.used, rnd); if (!c) { f.chOver++; return; }
      const t = E.challengeText(c); if (/undefined|NaN/.test(t)) fail(t);
      if (f.texts.has(t)) fail(`family ${seed}: challenge twice: ${t}`); f.texts.add(t);
      if (lastCh && [0, 1, 2].some(k => lastCh[k] === c[k])) f.near++; lastCh = c;
    });
    f.shifts++; return true;
  };
  return f;
}

/* 1) 60 shifts in every café, one waiter, a challenge with each of the first 1800 orders */
{ let o = 0, c = 0, near = 0, same = 0;
  const n = 6;                     // challenges make this the slow part, 6 families = 2160 shifts
  for (let s = 1; s <= n; s++) { const f = family(s); for (const v of ids) for (let i = 0; i < 60; i++) if (!f.play(v, 1, true)) fail(`${v}: ran out at shift ${i}`); if (f.orders.size !== 1800 || f.texts.size !== 1800) fail("not 1800 orders and challenges"); o += f.orders.size; c += f.texts.size; near += f.near; same += f.sameThing; }
  console.log(`60 shifts x 6 cafés x ${n} families: ${o} orders and ${c} challenges, repeats: ${errors}. Neighbouring challenges sharing a part: ${near}. Shifts with one thing twice: ${same}.`); }

/* 2) until each café is sold out, one waiter / two waiters / mixed */
const cap = {};
for (const [name, kids] of [["1 waiter", () => 1], ["2 waiters", () => 2], ["mixed", r => r() < .5 ? 1 : 2]]) for (let s = 1; s <= FAMILIES; s++) {
  const f = family(s + 100); for (const v of ids) { let n = 0; while (f.play(v, kids(f.rnd), false)) n++; const k = name + " " + v; cap[k] = Math.min(cap[k] || 1e9, n); if (n < 68) fail(`${k}: only ${n} shifts`); if (E.planShift(v, 1, f.rnd, f.used)) fail("sold out café still plans"); }
}
for (const name of ["1 waiter", "2 waiters", "mixed"]) console.log(`Sold out, ${name}: ` + ids.map(v => `${v} ${cap[name + " " + v]}`).join(", ") + ` shifts (fewest of ${FAMILIES} families)`);

/* 3) all challenges to the last one, then none (the game goes on without) */
{ const u = E.freshUsed(), rnd = E.rngFrom(5), t = new Set(); let c; while ((c = E.newChallenge(u, rnd))) t.add(E.challengeText(c)); if (t.size !== 2160) fail("challenges " + t.size); console.log(`Challenges until the end: ${t.size} different, then none`);
  const all = E.freshUsed(); all.ch = u.ch; for (const v of ids) { let p; while ((p = E.planShift(v, 1, rnd, all))) p.forEach(o => E.markOrder(all, v, o.guest, o.items)); } console.log(`Biggest possible save of used orders and challenges: ${Math.round(JSON.stringify(all).length / 1024)} KB`); }
console.log(errors ? `\n${errors} ERRORS` : "\nNO REPEATS OK: 0 repeats"); process.exit(errors ? 1 : 0);
