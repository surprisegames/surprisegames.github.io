/* The Night Train: full journeys in the browser, in all 4 layouts and 7+ sizes.
   Needs a local server at the repo root: python3 -m http.server 8765
   Run: node tests/e2e.js [shotsDir] */
const { chromium } = require("playwright");
const URL = process.env.NT_URL || "http://localhost:8765/nighttrain-test/";
const SHOTS = process.argv[2] || "";
const SIZES = [
  { n: "phone-320", w: 320, h: 568, layout: "phone portrait", want: 15, goal: "450" },
  { n: "phone-390x664-safari", w: 390, h: 664, layout: "phone portrait (Safari bars)", want: 15, goal: "900" },
  { n: "phone-375x667-se", w: 375, h: 667, layout: "phone portrait (small)", want: 60, goal: "600" },
  { n: "phone-360", w: 360, h: 740, layout: "phone portrait", want: 30, goal: "1200" },
  { n: "phone-390", w: 390, h: 844, layout: "phone portrait", want: 30, goal: "3000", shots: true, extras: true },
  { n: "phone-430", w: 430, h: 932, layout: "phone portrait", want: 60, goal: "5000" },
  { n: "phone-land-844", w: 844, h: 390, layout: "phone landscape", want: 30, goal: "3000", shots: true, extras: true },
  { n: "phone-land-667x300", w: 667, h: 300, layout: "phone landscape (low)", want: 15, goal: "7.5", shots: true },
  { n: "tablet-768", w: 768, h: 1024, layout: "tablet portrait", want: 30, goal: "2500", shots: true, extras: true },
  { n: "tablet-land-1024", w: 1024, h: 768, layout: "tablet landscape", want: 60, goal: "800", shots: true, extras: true },
  { n: "desktop-1280", w: 1280, h: 800, layout: "tablet landscape (wide)", want: 60, goal: "2000" }
];
const money = s => Number(String(s).replace(/[^0-9.]/g, ""));

async function checkScreen(p, where, issues) {
  await p.evaluate(() => document.fonts.ready);
  const r = await p.evaluate(() => {
    const out = [];
    const W = innerWidth, H = innerHeight;
    if (document.documentElement.scrollWidth > W + 1) out.push("horizontal scroll " + document.documentElement.scrollWidth);
    const dlg = document.querySelector("dialog[open]");
    const root = dlg || document.getElementById("app");
    // main buttons: fully on screen, not covered
    root.querySelectorAll(".act button, .dAct button").forEach(b => {
      const r = b.getBoundingClientRect();
      if (r.width === 0) return;
      if (r.top < -1 || r.bottom > H + 1 || r.left < -1 || r.right > W + 1) out.push("button off screen: " + b.textContent.trim() + " " + JSON.stringify([r.top, r.bottom, H]));
      if (r.height < 44) out.push("button under 44px: " + b.textContent.trim() + " " + r.height);
      const el = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      if (!el || !(el === b || b.contains(el))) out.push("button covered: " + b.textContent.trim());
    });
    // every button at least 44 px tall
    root.querySelectorAll("button").forEach(b => { const r = b.getBoundingClientRect(); if (r.width && r.height < 43.5) out.push("small button: " + b.textContent.trim() + " " + r.height); });
    // text at least 16 px (svg pictures excluded)
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let t; const small = new Set();
    while ((t = walk.nextNode())) {
      if (!t.textContent.trim()) continue;
      const el = t.parentElement;
      if (el.closest("svg")) continue;
      const cs = getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") continue;
      if (parseFloat(cs.fontSize) < 15.9) small.add(t.textContent.trim().slice(0, 30) + " " + cs.fontSize);
    }
    small.forEach(s => out.push("text under 16px: " + s));
    // header, scene, panel must not overlap
    const box = id => document.getElementById(id) && document.getElementById(id).getBoundingClientRect();
    const sc = box("scene"), pn = box("panel"), hd = box("hd");
    if (!dlg && sc && pn && sc.height > 0 && pn.height > 0) {
      const ov = Math.min(sc.right, pn.right) - Math.max(sc.left, pn.left) > 1 && Math.min(sc.bottom, pn.bottom) - Math.max(sc.top, pn.top) > 1;
      if (ov) out.push("scene overlaps panel");
      if (pn.bottom > H + 1) out.push("panel below screen");
    }
    const bd = document.getElementById("body");
    const lowLand = W > H && H < 360;
    if (!dlg && bd && bd.offsetHeight && !lowLand && bd.scrollHeight > bd.clientHeight + 2) out.push("screen needs scrolling (" + bd.scrollHeight + " > " + bd.clientHeight + ")");
    const lt = document.querySelector(".letter");
    if (!dlg && lt && lt.scrollHeight > lt.clientHeight + 2) out.push("letter text cut off (" + lt.scrollHeight + " > " + lt.clientHeight + ")");
    if (/sc[a]ry/i.test(document.body.innerText)) out.push("the word scary");
    if (/SavingsSurpriseShop/i.test(document.body.innerText)) out.push("old shop name");
    return out;
  });
  r.forEach(x => issues.push(where + ": " + x));
}

/* finger swipe on a scrollable panel (CDP touch events) */
async function swipe(p, sel) {
  const box = await p.evaluate(s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, h: r.height, can: e.scrollHeight > e.clientHeight + 2, before: e.scrollTop }; }, sel);
  if (!box || !box.can) return { needed: false };
  const c = await p.context().newCDPSession(p);
  const y0 = box.y + box.h * .3, y1 = box.y - box.h * .3;
  await c.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: box.x, y: y0 }] });
  for (let i = 1; i <= 8; i++) await c.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: box.x, y: y0 + (y1 - y0) * i / 8 }] });
  await c.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await p.waitForTimeout(350);
  const after = await p.evaluate(s => document.querySelector(s).scrollTop, sel);
  await p.evaluate(s => { document.querySelector(s).scrollTop = 0; }, sel);
  return { needed: true, moved: after > box.before };
}

/* finger swipe to the left on the letter: turns the page */
async function hswipe(p, sel) {
  const b = await p.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width }; }, sel);
  const c = await p.context().newCDPSession(p);
  const x0 = b.x + b.w * .3, x1 = b.x - b.w * .3;
  await c.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: x0, y: b.y }] });
  for (let i = 1; i <= 6; i++) await c.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: x0 + (x1 - x0) * i / 6, y: b.y }] });
  await c.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await p.waitForTimeout(200);
}

async function run(size, browser) {
  const issues = [], errors = [], seen = new Set();
  const ctx = await browser.newContext({ viewport: { width: size.w, height: size.h }, hasTouch: true, isMobile: size.w < 800 && size.layout.startsWith("phone"), deviceScaleFactor: 1 });
  let p = await ctx.newPage();
  const watch = pg => { pg.on("pageerror", e => errors.push(e.message)); pg.on("console", m => { if (m.type() === "error") errors.push(m.text()); }); };
  watch(p);
  await p.goto(URL); await p.evaluate(() => localStorage.clear()); await p.reload();
  const shot = async name => { if (SHOTS && size.shots && !seen.has(name)) { seen.add(name); await p.waitForTimeout(200); await p.screenshot({ path: `${SHOTS}/${size.n}--${name}.png` }); } };
  const view = () => p.evaluate(() => document.getElementById("app").dataset.view);
  const check = async where => { await p.waitForTimeout(60); await checkScreen(p, size.n + " " + where, issues); };

  await check("start");
  await p.fill("#gName", "New sofa"); await p.fill("#gAmt", size.goal);
  await p.click(`.len[data-n="${size.want}"]`);
  await shot("01-start");
  await p.click("#board");
  for (let k = 0; k < 3; k++) { await check("prologue " + (k + 1)); await shot("02-prologue-" + (k + 1)); await p.click("#go"); }

  let pagesTurned = 0, wayScenes = 0, paidSum = 0, stations = 0, guard = 0, reloads = 0, didHalf = false, didUndo = false, didGoal = false, swipes = 0;
  let goal = money(size.goal);
  while (++guard < 400) {
    const v = await view();
    if (v === "finale") break;
    if (v === "ticket") {
      await check("ticket"); await shot("03-ticket");
      stations++;
      // extras: half fare, undo, goal change, menu, journal, how to play, save code
      if (size.extras && stations === 3 && !didHalf && await p.$("#half")) {
        await p.click("#half"); await check("half fare"); await shot("04-half-fare"); didHalf = true;
      }
      if (size.extras && stations === 5 && !didGoal) {
        await p.click("#menuBtn"); await check("menu"); await shot("09-menu");
        await p.click('[data-m="goal"]'); await check("goal dialog"); await shot("10-change-goal");
        goal = goal + 500;
        await p.fill("#ngAmt", String(goal)); await p.click("#ngSave"); didGoal = true;
        await p.waitForTimeout(100);
      }
      const label = await p.textContent("#paid");
      const amt = money(label.replace("I've set aside", ""));
      if (!(amt > 0) || Math.round(amt * 2) !== amt * 2) issues.push(size.n + ": odd fare " + label);
      await p.click("#paid");
      paidSum += amt;
      if (size.extras && stations === 4 && !didUndo) {      // undo once, then pay again
        await p.click("#undo"); didUndo = true; paidSum -= amt;
        if (await view() !== "ticket") issues.push(size.n + ": undo did not return to the ticket");
        await p.click("#paid"); paidSum += money((await p.evaluate(() => NTGame.state.last)) / 2);
      }
      continue;
    }
    if (v === "arrive") {
      const w = await p.evaluate(() => { const S = NTGame.state, sg = S.plan[S.st - 1].segs; const part1 = sg.length === 1 && sg[0][1] === 1; const t = document.querySelector("#scene svg text"); return { part1, plate: t ? t.textContent : "" }; });
      if (w.part1 && !/^(TOWARDS |GARE DE L)/.test(w.plate)) issues.push(size.n + ": first half of a chapter without the on-the-way scene: " + w.plate);
      if (!w.part1 && /^TOWARDS /.test(w.plate)) issues.push(size.n + ": on-the-way scene in a city: " + w.plate);
      if (w.part1) wayScenes++;
      await check("arrive"); await shot("05-arrive"); await p.click("#read"); continue; }
    if (v === "chapter") {
      await check("chapter"); await shot("06-chapter");
      if (!swipes && await p.$("#turn")) {
        const before = await p.textContent(".pgN");
        await hswipe(p, ".letter"); swipes++;
        if (await p.textContent(".pgN") === before) issues.push(size.n + ": swiping the letter does not turn the page");
      }
      let turns = 0;
      while (await p.$("#turn")) { if (++turns > 6) { issues.push(size.n + ": too many pages"); break; } await p.click("#turn"); await check("chapter page " + (turns + 1)); await shot("06-chapter-page-2"); }
      if (turns) pagesTurned++;
      await p.waitForSelector(".choice, #cont", { timeout: 4000 }).catch(() => issues.push(size.n + ": no choice under the last page"));
      const c = await p.$(".choice");
      if (c) { const all = await p.$$(".choice"); await all[stations % 2].click(); } else await p.click("#cont");
      continue;
    }
    if (v === "journal") {
      await check("journal"); await shot("07-journal");
      const guess = await p.$(".hintBox"); if (guess) await shot("08-guess-hint");
      if (size.extras && stations === 6) {
        await p.click("#allClues"); await check("journal dialog"); await shot("11-journal-list");
        const s = await swipe(p, ".dBody"); if (s.needed && !s.moved) issues.push(size.n + ": journal list does not scroll by finger");
        await p.click(".dAct button");
      }
      // close and reopen the game half-way: nothing may be lost
      if (stations === 7 && reloads === 0) {
        const before = await p.evaluate(() => JSON.stringify(NTGame.state));
        await p.close(); p = await ctx.newPage(); watch(p); await p.goto(URL); reloads++;
        const after = await p.evaluate(() => JSON.stringify(NTGame.state));
        if (before !== after) issues.push(size.n + ": progress changed after reopening");
        if (await view() !== "journal") issues.push(size.n + ": reopened on a different screen");
      }
      await p.click("#next");
      continue;
    }
    if (v === "prologue") { await p.click("#go"); continue; }
    issues.push(size.n + ": unknown view " + v); break;
  }
  await p.waitForTimeout(300);
  // the end: first the truth as a letter, then the gold ticket
  await check("finale: the truth"); await shot("12-finale-truth");
  const truth = await p.textContent("#body");
  if (!/The stranger in Carriage 4 was/.test(truth)) issues.push(size.n + ": the ending does not name the stranger");
  let ft = 0; while (await p.$("#turn") && ft++ < 5) { await p.click("#turn"); await check("finale: the truth, page " + (ft + 1)); }
  await p.click("#toGold"); await p.waitForTimeout(300);
  await check("finale: gold ticket"); await shot("12-finale-gold");
  const s = await p.evaluate(() => NTGame.state);
  if (s.view !== "finale") issues.push(size.n + ": did not reach the end");
  if (Math.abs(paidSum - goal) > 1e-9) issues.push(size.n + `: fares add up to ${paidSum}, goal ${goal}`);
  if (s.goalU / 2 !== goal) issues.push(size.n + ": goal in state differs");
  if (!/Gold ticket/i.test(await p.textContent("#body"))) issues.push(size.n + ": gold ticket missing");
  // the end survives reopening too
  await p.close(); p = await ctx.newPage(); watch(p); await p.goto(URL);
  if (await view() !== "finale") issues.push(size.n + ": finale lost after reopening");
  if (size.extras) { await p.click("#menuBtn"); await p.click('[data-m="how"]'); await check("how to play"); await shot("13-how-to-play"); const h = await swipe(p, ".dBody"); if (h.needed && !h.moved) issues.push(size.n + ": how to play does not scroll by finger"); }
  await ctx.close();
  if (s.am.length === 60 && wayScenes !== 30) issues.push(size.n + ": Grand Tour showed " + wayScenes + " on-the-way scenes, expected 30");
  return { pagesTurned, wayScenes, size: size.n, layout: size.layout, stations: s.am.length, paid: paidSum, goal, errors, issues };
}

(async () => {
  const browser = await chromium.launch();
  const results = [];
  for (const size of SIZES.filter(z => !process.env.NT_ONLY || process.env.NT_ONLY.split(",").includes(z.n))) {
    const r = await run(size, browser);
    results.push(r);
    console.log(`${r.size.padEnd(20)} ${r.layout.padEnd(24)} stations ${String(r.stations).padStart(2)}  paid ${r.paid} of ${r.goal}  on the way ${r.wayScenes}  page turns ${r.pagesTurned}  JS errors ${r.errors.length}  issues ${r.issues.length}`);
    r.errors.slice(0, 5).forEach(e => console.log("   ERR " + e));
    [...new Set(r.issues)].slice(0, 12).forEach(e => console.log("   ! " + e));
  }
  await browser.close();
  const bad = results.reduce((a, r) => a + r.errors.length + r.issues.length, 0);
  console.log(bad ? `FAILED: ${bad} problems` : "ALL PASSED");
  process.exit(bad ? 1 : 0);
})();
