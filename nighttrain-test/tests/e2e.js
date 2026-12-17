/* The Night Train: full journeys in the browser, both trains (The Night Train and The Time Train),
   in all 4 layouts and 7+ sizes. Needs a local server at the repo root: python3 -m http.server 8765
   Run: node tests/e2e.js [shotsDir]   (NT_J=night or NT_J=time runs one train only) */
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
  { n: "phone-land-667x225", w: 667, h: 225, layout: "phone landscape (bars)", want: 30, goal: "640", shots: true },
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
    const li = document.querySelector(".ltIn");
    if (!dlg && li && li.scrollHeight > li.clientHeight + 2) out.push("letter page cut off (" + li.scrollHeight + " > " + li.clientHeight + ") " + li.innerText.slice(0, 80).replace(/\n/g, " / "));
    const lt = document.querySelector(".letter");
    if (!dlg && lt && lt.scrollHeight > lt.clientHeight + 2) out.push("letter text cut off (" + lt.scrollHeight + " > " + lt.clientHeight + ")");
    // overlap guard: visible words, buttons and messages never sit on each other
    const vis = el => { const cs = getComputedStyle(el); return cs.display !== "none" && cs.visibility !== "hidden" && +cs.opacity > 0.05; };
    const items = [];
    const scope = dlg ? [dlg] : [document.getElementById("app"), document.getElementById("toast")].filter(Boolean);
    scope.forEach(sc => {
      // what can be seen of a box: cut to the scrolling panel it sits in
      const cut = (el, r) => {
        const c = el.closest(".body, .dBody, .ltIn"); if (!c) return r;
        const q = c.getBoundingClientRect();
        const t = Math.max(r.top, q.top), bt = Math.min(r.bottom, q.bottom);
        if (bt - t < 2) return null;
        return { left: r.left, right: r.right, top: t, bottom: bt, width: r.width, height: bt - t };
      };
      sc.querySelectorAll("button").forEach(b => { const r = cut(b, b.getBoundingClientRect()); if (r && r.width && r.height && vis(b)) items.push({ k: "button", el: b, r, name: b.textContent.trim().slice(0, 24) }); });
      const tw = document.createTreeWalker(sc, NodeFilter.SHOW_TEXT);
      let n;
      while ((n = tw.nextNode())) {
        if (!n.textContent.trim()) continue;
        const el = n.parentElement;
        if (el.closest("svg") || el.closest("button") || !vis(el)) continue;
        const rg = document.createRange(); rg.selectNodeContents(n);
        [...rg.getClientRects()].forEach(r0 => {
          if (!(r0.width > 1 && r0.height > 1)) return;
          const r = cut(el, r0); if (!r) return;                     // scrolled out of its panel: not visible
          items.push({ k: "text", el, r, name: n.textContent.trim().slice(0, 24) });
        });
      }
    });
    // line boxes of tightly set lines touch a little: count it only when glyphs would really meet
    const hit = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1.5 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > Math.max(1.5, 0.3 * Math.min(a.height, b.height));
    for (let i = 0; i < items.length; i++) {
      const a = items[i];
      if (a.r.left < -1 || a.r.right > W + 1 || a.r.top < -1 || a.r.bottom > H + 1) {
        if (!a.el.closest(".body, .dBody, .ltIn")) out.push("off screen: " + a.name);
      }
      for (let j = i + 1; j < items.length; j++) {
        const b = items[j];
        if (a.el === b.el || a.el.contains(b.el) || b.el.contains(a.el)) continue;
        if (hit(a.r, b.r)) {
          const cx = (Math.max(a.r.left, b.r.left) + Math.min(a.r.right, b.r.right)) / 2, cy = (Math.max(a.r.top, b.r.top) + Math.min(a.r.bottom, b.r.bottom)) / 2;
          const top = document.elementFromPoint(cx, cy);
          const seesA = top && (a.el === top || a.el.contains(top) || top.contains(a.el)), seesB = top && (b.el === top || b.el.contains(top) || top.contains(b.el));
          if (seesA || seesB) out.push("overlap: \"" + a.name + "\" and \"" + b.name + "\"");
        }
        if (a.k === "button" && b.k === "button" && !hit(a.r, b.r)) {
          const gx = Math.max(b.r.left - a.r.right, a.r.left - b.r.right), gy = Math.max(b.r.top - a.r.bottom, a.r.top - b.r.bottom);
          const gap = Math.max(gx, gy);
          if (gap < 7.5) out.push("buttons closer than 8px: \"" + a.name + "\" and \"" + b.name + "\" (" + gap.toFixed(1) + ")");
        }
      }
    }
    const tb = document.querySelector(".top");
    if (tb && tb.getBoundingClientRect().height > H / 3 + 1) out.push("top bar taller than a third of the screen");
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

async function run(size, browser, J) {
  const issues = [], errors = [], seen = new Set();
  const ctx = await browser.newContext({ viewport: { width: size.w, height: size.h }, hasTouch: true, isMobile: size.w < 800 && size.layout.startsWith("phone"), deviceScaleFactor: 1 });
  let p = await ctx.newPage();
  const watch = pg => { pg.on("pageerror", e => errors.push(e.message)); pg.on("console", m => { if (m.type() === "error") errors.push(m.text()); }); };
  watch(p);
  await p.goto(URL); await p.evaluate(() => localStorage.clear()); await p.reload();
  const shot = async name => { if (SHOTS && size.shots && !seen.has(name)) { seen.add(name); await p.waitForTimeout(200); await p.screenshot({ path: `${SHOTS}/${J}--${size.n}--${name}.png` }); } };
  const view = () => p.evaluate(() => { const S = NTGame.state; return S && S.view === "reply" ? "reply" : document.getElementById("app").dataset.view; });
  const check = async where => { await p.waitForTimeout(60); await checkScreen(p, size.n + " " + where, issues); await pageWords(where); };
  // a page of a letter is never just a word or two (Matt): every page of a longer letter holds at least a whole short sentence
  let shortPages = 0, minWords = 999;
  const pageWords = async where => {
    let w = await p.evaluate(() => { const n = document.querySelector(".pgN"), t = document.querySelector("#ltIn"); return n && t ? { n: t.innerText.split(/\s+/).filter(x => /\w/.test(x)).length, t: t.innerText.replace(/\s+/g, " ").slice(0, 90), pg: n.textContent } : { n: -1 }; });
    const txt = w.t; const pgs = w.pg; w = w.n;
    if (w < 0) return;
    minWords = Math.min(minWords, w);
    if (w < 5) { shortPages++; if (process.env.NT_WORDS && shortPages <= 8) await p.screenshot({ path: `/tmp/claude-0/s/634243632713/scratchpad/tt/sh3/short-${J}-${size.n}-${shortPages}.png` }); if (shortPages <= 8) issues.push(size.n + " " + where + ": a letter page holds only " + w + " words" + (process.env.NT_WORDS ? " (" + pgs + ") [" + txt + "]" : "")); }
  };

  // three screens before boarding (Matt): 1 about the game, 2 what and how much, 3 the story
  if (await view() !== "intro") issues.push(size.n + ": the first screen is not about the game");
  await check("intro"); await shot("00-intro");
  await p.click("#introGo");
  if (await view() !== "start") issues.push(size.n + ": the second screen is not the goal");
  await check("start");
  await p.fill("#gName", "New sofa"); await p.fill("#gAmt", size.goal);
  await p.click(`.len[data-n="${size.want}"]`);
  await shot("01-start");
  await p.click("#board");
  if (await view() !== "choose") issues.push(size.n + ": the third screen is not the choice of story");
  await check("choose"); await shot("01b-choose");
  await p.click(`.jcard[data-j="${J}"]`); await p.click("#pickGo");
  if (await p.evaluate(() => NTGame.journey) !== J || await view() !== "prologue") issues.push(size.n + ": boarding the chosen story failed");
  for (let k = 0; k < 3; k++) { await check("prologue " + (k + 1)); await shot("02-prologue-" + (k + 1)); await p.click("#go"); }

  let guesses = 0, diffs = 0, easy = 0, glows = 0, showMe = 0, acts = 0, replies = 0, susHidden = 0, nights = 0, pagesTurned = 0, wayScenes = 0, paidSum = 0, stations = 0, guard = 0, reloads = 0, didHalf = false, didUndo = false, didGoal = false, swipes = 0;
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
      if (await view() === "finale") break;
      if (size.extras && stations === 4 && !didUndo) {      // undo once, then pay again
        await p.click("#undo"); didUndo = true; paidSum -= amt;
        if (await view() !== "ticket") issues.push(size.n + ": undo did not return to the ticket");
        await p.click("#paid"); paidSum += money((await p.evaluate(() => NTGame.state.last)) / 2);
      }
      continue;
    }
    if (v === "arrive" && await p.$("#night")) {
      // one station a day: tonight the train rides on, the next station opens tomorrow
      nights++; await check("night"); await shot("05b-night");
      if (!(await p.$("#readJ"))) issues.push(size.n + ": night screen without a button");
      await p.evaluate(() => NTGame.skipDay());
      if (await p.$("#night")) issues.push(size.n + ": still night after a day passed");
      continue;
    }
    if (v === "arrive") {
      const w = await p.evaluate(() => { const S = NTGame.state, sg = S.plan[S.rd].segs; const part1 = sg.length === 1 && sg[0][1] === 1; const t = [...document.querySelectorAll("#scene svg text")].map(x => x.textContent).join(" | "); return { part1, plate: t }; });
      if (w.part1 && !/(TOWARDS |GARE DE L|BEFORE THE TRAIN)/.test(w.plate)) issues.push(size.n + ": first half of a chapter without the on-the-way scene: " + w.plate);
      if (!w.part1 && /TOWARDS /.test(w.plate)) issues.push(size.n + ": on-the-way scene in a city: " + w.plate);
      if (w.part1) wayScenes++;
      if (await p.$("#showMe")) {
        // The Time Train: spot what changed. Two misses make it glow; "Show me" always finds it.
        await check("arrive: spot the difference"); await shot("05-arrive-spot");
        const k = diffs + showMe;
        if (k % 3 === 2) { await p.click("#showMe"); showMe++; }
        else {
          if (k % 3 === 0) {
            for (let m = 0; m < 2; m++) {           // two taps on empty sky
              const bb = await (await p.$("#scene")).boundingBox();
              await p.touchscreen.tap(bb.x + 12 + m * 6, bb.y + 12); await p.waitForTimeout(80);
            }
            if (!(await p.$("#scene .dzGlow"))) issues.push(size.n + ": the difference does not glow after two misses");
            else { glows++; await check("arrive: glow"); await shot("05-arrive-glow"); }
          }
          if (k % 3 === 1 && await p.$("#scene .dzx")) {
            // an easy change (the tree, the skyline): it is named, it is not a miss, and the hunt goes on
            const e = await p.evaluate(() => { for (const el of document.querySelectorAll("#scene .dzx")) { const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; const top = document.elementsFromPoint(x, y).find(t => t.classList && (t.classList.contains("dz") || t.classList.contains("dzx"))); if (top === el && x > 0 && y > 0 && x < innerWidth && y < innerHeight) return { x, y, w: r.width, h: r.height }; } return null; });
            if (e) {
              if (e.w < 44 || e.h < 44) issues.push(size.n + `: easy change tap zone under 44px (${e.w.toFixed(0)}x${e.h.toFixed(0)})`);
              await p.touchscreen.tap(e.x, e.y); await p.waitForTimeout(120); easy++;
              if (!(await p.$("#easyNote"))) issues.push(size.n + ": tapping an easy change says nothing");
              if (await p.$("#scene .dzGlow")) issues.push(size.n + ": an easy change counted as a miss");
              await check("arrive: easy change"); await shot("05-arrive-easy");
            }
          }
          // tap the difference itself, on the then side or the now side
          const z = await p.evaluate(side => { const r = document.querySelectorAll("#scene .dz")[side].getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; }, diffs % 2);
          if (z.w < 44 || z.h < 44) issues.push(size.n + `: difference tap zone under 44px (${z.w.toFixed(0)}x${z.h.toFixed(0)})`);
          await p.touchscreen.tap(z.x, z.y); await p.waitForTimeout(120); diffs++;
        }
        if (!(await p.$("#diffNote"))) issues.push(size.n + ": finding the difference did not show it");
        await check("arrive: difference found"); await shot("05-arrive-found");
      } else { await check("arrive"); await shot("05-arrive"); }
      await p.click("#read"); continue; }
    if (v === "chapter") {
      await check("chapter"); await shot("06-chapter");
      if (!swipes && await p.$("#turn")) {
        const before = await p.textContent(".pgN");
        await hswipe(p, ".letter"); swipes++;
        if (await p.textContent(".pgN") === before) issues.push(size.n + ": swiping the letter does not turn the page");
      }
      let turns = 0;
      const maxTurns = size.h < 260 ? 14 : 7;
      while (await p.$("#turn")) { if (++turns > maxTurns) { issues.push(size.n + ": too many pages"); break; } await p.click("#turn"); await check("chapter page " + (turns + 1)); await shot("06-chapter-page-2"); }
      if (turns) pagesTurned++;
      if (await p.$("#doAct")) {
        // the hands-on moment: tap the picture (the first time) or the button, as many times as it asks
        await shot("06-chapter-action");
        const need = await p.evaluate(() => { const S = NTGame.state, c = S.plan[S.rd].segs[S.cs.seg][0]; return (NTGame.journey === "time" ? NTTime : NTStory).chapters[c - 1].act.taps; });
        for (let k = 0; k < need; k++) {
          if (acts === 0) { const bb = await (await p.$("#scene")).boundingBox(); await p.touchscreen.tap(bb.x + bb.width / 2, bb.y + bb.height / 2); await p.waitForTimeout(100); if (k === 0 && await p.evaluate(() => NTGame.state.cs.taps === 0 && NTGame.state.cs.stage === 0)) issues.push(size.n + ": tapping the picture does nothing"); }
          else await p.click("#doAct");
          await p.waitForTimeout(120);
        }
        acts++;
        await p.waitForTimeout(900);
        if (await p.$("#doAct")) issues.push(size.n + ": the action did not reveal anything");
        await check("chapter, after the action"); await shot("06-chapter-after");
        continue;
      }
      if (await p.$("#readOn")) { await p.click("#readOn"); continue; }
      if (await p.$("#toChoose")) { await p.click("#toChoose"); continue; }
      await p.waitForSelector(".choice, #cont", { timeout: 4000 }).catch(() => issues.push(size.n + ": no choice under the last page"));
      const c = await p.$(".choice");
      if (c) { await shot("06-chapter-choice"); const all = await p.$$(".choice"); if (J === "time" && all.length !== 3) issues.push(size.n + ": Time Train choice without 3 options"); await all[stations % all.length].click(); } else await p.click("#cont");
      continue;
    }
    if (v === "reply") {
      // the answer to your choice: shown before the journal
      await check("reply"); await shot("06-chapter-reply"); replies++;
      const txt = await p.textContent(".ltIn").catch(() => "");
      if (!/\w{3,}/.test(txt || "")) issues.push(size.n + ": empty reply");
      let t2 = 0;
      while (await p.$("#turn")) { if (++t2 > 6) { issues.push(size.n + ": reply too many pages"); break; } await p.click("#turn"); await check("reply page " + (t2 + 1)); }
      await p.click("#toJournal");
      if (!["journal", "chapter", "guess"].includes(await view()) || (J === "night" && await view() !== "journal")) issues.push(size.n + ": reply did not lead to the journal");
      continue;
    }
    if (v === "guess") {
      // the Time Train: who does the catching? (after stations 10 and 20)
      await check("guess"); await shot("08-guess"); guesses++;
      const gb = await p.$$(".guessB");
      if (gb.length !== 3) issues.push(size.n + ": guess without 3 faces");
      await gb[guesses % 3].click();
      if (await view() === "guess") issues.push(size.n + ": guess did not go on");
      continue;
    }
    if (v === "journal") {
      await check("journal"); await shot("07-journal");
      const guess = await p.$(".hintBox"); if (guess) await shot("08-guess-hint");
      if (size.extras && stations === 6) {
        // the link hides on a tight screen; the Menu always has the journal
        if (await p.isVisible("#allClues")) await p.click("#allClues"); else { await p.click("#menuBtn"); await p.click('[data-m="journal"]'); }
        await check("journal dialog"); await shot("11-journal-list");
        const s = await swipe(p, ".dBody"); if (s.needed && !s.moved) issues.push(size.n + ": journal list does not scroll by finger");
        await p.click(".dAct button");
      }
      // a suspect's card: tap the face, see the choices that point to them, close
      if (stations === 8) {
        const sb = await p.$("#body .susB");
        if (sb && await sb.isVisible()) {
          await sb.click(); await check("suspect card"); await shot("11b-suspect-card");
          if (!(await p.$(".susCard"))) issues.push(size.n + ": suspect card did not open");
          const s2 = await swipe(p, ".dBody"); if (s2.needed && !s2.moved) issues.push(size.n + ": suspect card does not scroll by finger");
          await p.click(".dAct button");
        } else susHidden++;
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
  if (!(J === "time" ? /The one who does the catching/ : /The stranger in Carriage 4 was/).test(truth)) issues.push(size.n + ": the ending does not name the stranger");
  let ft = 0; while (await p.$("#turn") && ft++ < 10) { await p.click("#turn"); await check("finale: the truth, page " + (ft + 1)); }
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
  if (size.extras) { await p.click("#menuBtn"); await p.click('[data-m="how"]'); await check("how to play"); await shot("13-how-to-play"); const h = await swipe(p, ".dBody"); if (h.needed && !h.moved) issues.push(size.n + ": how to play does not scroll by finger"); await p.click(".dAct button"); }
  // after one journey the game offers the other; both are kept in the same save
  const other = J === "time" ? "night" : "time";
  if (!(await p.$("#otherJ"))) issues.push(size.n + ": the other journey is not offered at the end");
  else if (size.extras) {
    await p.click("#otherJ");
    if (await view() !== "start" || !(await p.textContent("h1")).includes(other === "time" ? "Time" : "Night")) issues.push(size.n + ": the other journey did not open");
    await p.click("#otherT"); await check("choose, one journey finished"); await shot("14-choose-after");
    if (!/Finished/.test(await p.textContent(`.jcard[data-j="${J}"]`))) issues.push(size.n + ": the finished journey is not marked on the choice screen");
    await p.click(`.jcard[data-j="${J}"]`); await p.click("#pickGo");
    if (await view() !== "finale") issues.push(size.n + ": going back to the finished journey failed");
    // "Start a new journey" takes the player back to screen 2, the goal; with nothing left the game opens on screen 1
    await p.click("#menuBtn"); await p.click('[data-m="new"]'); await p.click(".dAct button");
    if (await view() !== "start" || await p.inputValue("#gAmt") !== "") issues.push(size.n + ": a new journey does not start at the goal screen");
    await check("new journey: goal"); await shot("15-new-journey-goal");
    await p.close(); p = await ctx.newPage(); watch(p); await p.goto(URL);
    if (await view() !== "intro") issues.push(size.n + ": with no journey the game does not open on screen 1");
  }
  await ctx.close();
  // Grand Tour: 30 first halves on the way; the first (Paris) is read straight after the prologue, the other 29 come after an arrival
  if (s.am.length === 60 && wayScenes !== 29) issues.push(size.n + ": Grand Tour showed " + wayScenes + " on-the-way arrivals, expected 29");
  if (acts < 15) issues.push(size.n + ": only " + acts + " hands-on moments");
  if (nights < s.plan.length - 2) issues.push(size.n + ": only " + nights + " nights for " + s.plan.length + " stations (one station a day)");
  if (replies < 15) issues.push(size.n + ": only " + replies + " replies to choices");
  if (J === "time") {
    // every chapter has its own choice; two guesses; every choice is kept in the save
    const cp = Object.keys(s.cp || {}).length;
    if (cp !== 30) issues.push(size.n + `: ${cp} Time Train choices kept, expected 30`);
    if (guesses !== 2 || Object.keys(s.gs || {}).length !== 2) issues.push(size.n + `: ${guesses} guesses, expected 2`);
  }
  return { J, guesses, diffs, easy, showMe, glows, acts, replies, nights, pagesTurned, wayScenes, shortPages, minWords, size: size.n, layout: size.layout, stations: s.am.length, paid: paidSum, goal, errors, issues };
}

(async () => {
  // no text may appear twice across both journeys
  const uniq = require("child_process").spawnSync("node", [__dirname + "/unique-text.js"], { encoding: "utf8" });
  console.log("no-repeat check: " + uniq.stdout.trim());
  const browser = await chromium.launch();
  const results = [];
  if (uniq.status !== 0) results.push({ errors: [], issues: ["repeated text across the journeys"] });
  for (const J of (process.env.NT_J ? [process.env.NT_J] : ["night", "time"])) for (const size of SIZES.filter(z => !process.env.NT_ONLY || process.env.NT_ONLY.split(",").includes(z.n))) {
    const r = await run(size, browser, J);
    results.push(r);
    console.log(`${r.J.padEnd(6)}${r.size.padEnd(20)} ${r.layout.padEnd(24)} stations ${String(r.stations).padStart(2)}  paid ${r.paid} of ${r.goal}  on the way ${r.wayScenes}  actions ${r.acts}  replies ${r.replies}  nights ${r.nights}${r.J === "time" ? `  differences ${r.diffs}+${r.showMe} shown, glow ${r.glows}, easy ${r.easy}` : ""}  page turns ${r.pagesTurned} (fewest words on a page ${r.minWords}, short pages ${r.shortPages})  JS errors ${r.errors.length}  issues ${r.issues.length}`);
    r.errors.slice(0, 5).forEach(e => console.log("   ERR " + e));
    [...new Set(r.issues)].slice(0, 12).forEach(e => console.log("   ! " + e));
  }
  await browser.close();
  const bad = results.reduce((a, r) => a + r.errors.length + r.issues.length, 0);
  console.log(bad ? `FAILED: ${bad} problems` : "ALL PASSED");
  process.exit(bad ? 1 : 0);
})();
