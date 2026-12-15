/* Wobbly Waiter: full play-through in the browser, in phone and tablet sizes, both orientations.
   Run a local server in the repo root first:  python3 -m http.server 8765
   node waiter/tests/e2e.js [--shots dir]
   Checks on every screen: no JS errors, no sideways scrolling, text >= 16 px, buttons >= 44 px and not
   covered, the screen fits without scrolling (in the 6 sizes Matt asked for), a 40-letter prize. */
const { chromium } = require("playwright");
const fs = require("fs"), path = require("path");
const URL = process.env.WW_URL || "http://localhost:8765/waiter/";
const SHOTS = process.argv.includes("--shots") ? process.argv[process.argv.indexOf("--shots") + 1] : null;
const MUST_FIT = ["390x844", "844x390", "820x1180", "1180x820", "1024x768", "320x568"];
const SIZES = process.env.WW_SIZES ? process.env.WW_SIZES.split(",") : ["390x844", "844x390", "820x1180", "1180x820", "1024x768", "320x568", "360x740", "430x932", "768x1024", "1280x800", "667x300"];
const PRIZE = "A pillow fort and a story at bedtime ok!";   // 40 letters
let errors = 0; const fail = m => { errors++; console.log("  ERROR", m); };

async function check(p, size, name) {
  const r = await p.evaluate(() => {
    const out = { hscroll: document.documentElement.scrollWidth > innerWidth + 1, small: [], tiny: [], covered: [], scroll: 0 };
    const vis = el => { const s = getComputedStyle(el); if (s.display === "none" || s.visibility === "hidden" || +s.opacity === 0) return false; const b = el.getBoundingClientRect(); return b.width > 0 && b.height > 0; };
    const root = document.querySelector("dialog[open]") || document.getElementById("app");
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const t = walker.currentNode; if (!t.textContent.trim()) continue;
      const el = t.parentElement; if (!el || el.closest("svg") || !vis(el)) continue;
      const fs = parseFloat(getComputedStyle(el).fontSize); if (fs < 15.9) out.small.push(el.tagName + "." + el.className + ":" + t.textContent.trim().slice(0, 20) + "=" + fs);
    }
    root.querySelectorAll("button, input, .btn").forEach(b => {
      if (!vis(b)) return; const r = b.getBoundingClientRect();
      if (r.height < 43.5 || r.width < 43.5) out.tiny.push((b.id || b.textContent.trim().slice(0, 16)) + " " + Math.round(r.width) + "x" + Math.round(r.height));
      if (r.bottom > innerHeight + 1 || r.right > innerWidth + 1 || r.left < -1) { const sc = b.closest(".body,.dBody"); if (!sc || sc.scrollHeight <= sc.clientHeight + 2) out.covered.push("off-screen " + (b.id || b.textContent.trim().slice(0, 16))); return; }
      const sc = b.closest(".body,.dBody"); if (sc) { const s = sc.getBoundingClientRect(); if (r.top < s.top - 1 || r.bottom > s.bottom + 1) return; }
      const x = Math.min(innerWidth - 1, r.left + r.width / 2), y = Math.min(innerHeight - 1, r.top + r.height / 2);
      const hit = document.elementFromPoint(x, y); if (!hit || !(b === hit || b.contains(hit))) out.covered.push((b.id || b.textContent.trim().slice(0, 16)) + " covered by " + (hit ? hit.tagName + "." + hit.className : "nothing"));
    });
    const bd = document.querySelector("dialog[open]") ? document.getElementById("dlgBody") : document.getElementById("body");
    if (bd) out.scroll = Math.max(0, bd.scrollHeight - bd.clientHeight);
    // panel and scene must not overlap each other
    const sc = document.getElementById("scene"), pn = document.getElementById("panel");
    if (sc && pn && vis(sc) && vis(pn) && !document.querySelector("dialog[open]")) { const a = sc.getBoundingClientRect(), b = pn.getBoundingClientRect(); const ov = Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2; if (ov) out.covered.push("scene overlaps panel"); }
    return out;
  });
  const tag = `${size} ${name}`;
  if (r.hscroll) fail(`${tag}: sideways scrolling`);
  if (r.small.length) fail(`${tag}: text under 16px: ${r.small.slice(0, 3).join(" | ")}`);
  if (r.tiny.length) fail(`${tag}: buttons under 44px: ${r.tiny.slice(0, 3).join(" | ")}`);
  if (r.covered.length) fail(`${tag}: ${r.covered.slice(0, 3).join(" | ")}`);
  if (r.scroll > 2) { if (MUST_FIT.includes(size)) fail(`${tag}: needs scrolling (${r.scroll}px)`); else stats.scrolls.push(tag); }
  if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await p.screenshot({ path: path.join(SHOTS, `${size}-${String(++shotN).padStart(2, "0")}-${name}.png`) }); }
}
let shotN = 0; const stats = { scrolls: [], shifts: 0 };

async function playPlushOrder(p, size, n, wobble) {
  await p.waitForSelector("#pickBtn"); if (n === 0) await check(p, size, "order");
  await p.click("#pickBtn");
  if (await p.$("#chOk")) { if (n === 0) await check(p, size, "challenge"); await p.click("#chOk"); }
  if (await p.$("#safeOk")) { await check(p, size, "safety"); await p.click("#safeOk"); }
  await p.waitForSelector("#atTable");
  if (wobble) { await p.evaluate(() => { window.__oops = 0; WW.onOops = () => window.__oops++; WW.feed = t => ({ tx: .5 * Math.sin(t / 90), ty: .4 * Math.cos(t / 70), ax: 0, ay: 0, jz: 0 }); }); await p.waitForFunction(() => window.__oops > 0, null, { timeout: 8000 }).catch(() => {}); }
  else await p.waitForTimeout(500);
  if (n === 0) await check(p, size, "carry");
  await p.click("#atTable"); await p.evaluate(() => { WW.feed = null; });
  await p.waitForSelector(".sign");
  const right = await p.evaluate(() => { const s = WW.state.shift; return window.WWArt.CUSTOMERS[s.cur.guest].sym; });
  if (n === 1) {   // two wrong answers: hint, then the right sign glows
    const wrong = await p.$$eval(".sign", (bs, r) => bs.map(b => b.dataset.s).filter(s => s !== r), right);
    await p.click(`.sign[data-s=${wrong[0]}]`); await check(p, size, "sign-hint");
    if (!(await p.$("#hint:not([hidden])"))) fail(size + ": no hint after a wrong sign");
    await p.click(`.sign[data-s=${wrong[1]}]`);
    if (!(await p.$(`.sign.glow[data-s=${right}]`))) fail(size + ": right sign does not glow after 2 mistakes");
    await check(p, size, "sign-glow");
  } else if (n === 0) await check(p, size, "sign");
  await p.click(`.sign[data-s=${right}]`);
  await p.waitForSelector("#nextBtn"); if (n === 0) await check(p, size, "served");
  const st = await p.evaluate(() => WW.state.shift && WW.state.shift.last);
  if (!st || st.stars < 1 || st.stars > 3) fail(size + ": stars out of range");
  if (wobble && st.oops === 0) fail(size + ": wobbling did not count");
  if (!wobble && st.stars !== 3) fail(size + ": no wobble should be 3 stars");
  await p.click("#nextBtn");
}

async function run(size) {
  const [W, H] = size.split("x").map(Number);
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: W < 1300, isMobile: W < 700 || H < 500 });
  const p = await ctx.newPage(); const errs = [];
  p.on("pageerror", e => errs.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/favicon/.test(m.text())) errs.push(m.text()); });
  await p.goto(URL); await p.waitForTimeout(300);
  // first visit: 3 how-to-play cards
  await check(p, size, "how1"); await p.click("#howNext"); await check(p, size, "how2"); await p.click("#howNext"); await check(p, size, "how3");
  await p.click("#howNext"); await p.waitForSelector("#newBtn"); await check(p, size, "home");
  // ---- shift 1: one waiter, toy guests, Teddy Tea Room, long prize ----
  await p.click("#newBtn"); await p.fill("#prz", PRIZE); await p.fill("#nm0", "Alexandra"); await check(p, size, "who");
  await p.click("#whoNext"); await check(p, size, "cafe"); await p.click('.cafe[data-v="tea"]');
  await check(p, size, "open"); await p.click("#openBtn");
  await p.waitForSelector("dialog[open] .btn"); await check(p, size, "finger-info"); await p.click("dialog[open] .btn");
  for (let n = 0; n < 5; n++) {
    await playPlushOrder(p, size, n, n === 2);
    if (n === 1) {     // close and open again in the middle of the shift
      await p.reload(); await p.waitForSelector("#contBtn"); await check(p, size, "home-continue");
      const sh = await p.evaluate(() => WW.state.shift); if (!sh || sh.i !== 2) fail(size + ": shift lost after reload");
      await p.click("#contBtn"); await p.click("#openBtn"); await p.waitForSelector("dialog[open] .btn"); await p.click("dialog[open] .btn");
    }
  }
  await p.waitForSelector("#homeBtn"); await check(p, size, "end");
  const prizeShown = await p.evaluate(() => document.body.innerText.includes("A pillow fort and a story at bedtime ok!"));
  if (!prizeShown) fail(size + ": prize not shown at the end");
  let s = await p.evaluate(() => WW.state);
  if (s.prog.shifts !== 1 || s.prog.stamps.tea !== 1 || s.shift) fail(size + ": stamp or shift count wrong " + JSON.stringify(s.prog));
  stats.shifts++;
  // ---- shift 2: two waiters, real guests, Pizza Pronto, no challenge cards ----
  await p.click("#menuBtn"); await check(p, size, "menu");
  await p.click("dialog[open] button:has-text('settings')"); await check(p, size, "settings");
  await p.click("#sCh button[data-v='0']"); await p.click("#sSnd button[data-v='0']"); await p.click("#sSens button[data-v='tricky']");
  await p.click("dialog[open] .dAct .btn");
  s = await p.evaluate(() => WW.state.set); if (s.ch !== 0 || s.snd !== 0 || s.sens !== "tricky") fail(size + ": settings not saved");
  await p.click("#againBtn"); await p.click("#nSeg button[data-n='2']"); await p.fill("#nm0", "Ola"); await p.fill("#nm1", "Kuba");
  await p.click("#gSeg button[data-m='real']"); await p.fill("#prz", "Pancakes"); await check(p, size, "who-two");
  await p.click("#whoNext"); await p.click('.cafe[data-v="pizza"]'); await p.click("#openBtn"); if (await p.$("dialog[open] .btn")) await p.click("dialog[open] .btn");
  for (let n = 0; n < 6; n++) {
    await p.waitForSelector("#pickBtn");
    if (n === 0) { await p.click("#tMinus"); const t = await p.textContent("#tNo"); if (t !== "14") fail(size + ": table 14 not reachable"); }
    if (n === 1) { await p.click(".pick button[data-k='slice']"); await p.click(".pick button[data-k='soda']"); await p.click(".pick button[data-k='garlic']"); const k = await p.evaluate(() => WW.state.shift.cur.items.length); if (k !== 3) fail(size + ": real guest items " + k); }
    if (n <= 1) await check(p, size, "real-order" + n);
    await p.click("#pickBtn"); await p.waitForSelector("#atTable");
    if (n === 0) await check(p, size, "real-carry");
    await p.click("#atTable"); await p.waitForSelector("#nextBtn"); if (n === 0) await check(p, size, "real-served");
    await p.click("#nextBtn");
  }
  await p.waitForSelector("#homeBtn"); await check(p, size, "end-two");
  const kids = await p.$$eval(".kid b", els => els.map(e => e.textContent)); if (kids.join() !== "Ola,Kuba") fail(size + ": two waiters at the end " + kids);
  s = await p.evaluate(() => WW.state); if (s.prog.shifts !== 2 || s.prog.stamps.pizza !== 1) fail(size + ": second shift not counted");
  // ---- stamps, motion check, reset ----
  await p.click("#homeBtn"); await p.click("#stampBtn"); await check(p, size, "stamps"); await p.click("#backBtn");
  await p.click("#menuBtn"); await p.click("dialog[open] button:has-text('settings')"); await p.click("#sMotion"); await p.waitForTimeout(300); await check(p, size, "motion"); await p.click("#mcBack");
  await p.click("#menuBtn"); await p.click("dialog[open] button:has-text('Watch')"); await check(p, size, "video"); await p.click("dialog[open] .dAct .btn");
  await p.click("#menuBtn"); await p.click("dialog[open] button:has-text('settings')"); await p.click("#sReset"); await check(p, size, "reset-confirm");
  await p.click("dialog[open] .btn.red"); s = await p.evaluate(() => WW.state); if (s.prog.shifts !== 0) fail(size + ": reset did not work");
  if (await p.evaluate(() => !!document.querySelector("#howNext"))) fail(size + ": reset showed the first-visit cards again");
  if (errs.length) fail(size + ": JS errors: " + errs.slice(0, 3).join(" | "));
  await b.close();
}

async function allCafes() {     // every café, every item, drawn while wobbling, without errors
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage(); const errs = [];
  p.on("pageerror", e => errs.push(e.message));
  await p.goto(URL); await p.evaluate(() => { localStorage.setItem("sg-waiter-v1", JSON.stringify({ game: "waiter", v: 1, seen: 1, safety: 1, set: { sens: "normal", snd: 0, vib: 0, ch: 0 }, prog: { shifts: 0, stamps: {}, stars: 0 } })); }); await p.reload();
  for (const v of ["tea", "scoop", "pizza", "cake", "pet", "farm"]) {
    await p.click("#newBtn"); await p.click("#gSeg button[data-m='real']"); await p.click("#whoNext"); await p.click(`.cafe[data-v="${v}"]`); await p.click("#openBtn");
    await p.waitForSelector("#pickBtn, dialog[open] .btn"); if (await p.$("dialog[open] .btn")) await p.click("dialog[open] .btn");
    const items = await p.$$eval(".pick button", bs => bs.map(b => b.dataset.k));
    for (let i = 0; i < 5; i++) {
      await p.waitForSelector("#pickBtn");
      const sel = await p.evaluate(() => WW.state.shift.cur.items.slice());
      for (const k of items.slice(i % items.length, i % items.length + 3)) if (!sel.includes(k)) await p.click(`.pick button[data-k="${k}"]`);
      await p.click("#pickBtn"); await p.waitForSelector("#atTable");
      await p.evaluate(() => { WW.feed = t => ({ tx: .35 * Math.sin(t / 120), ty: .3 * Math.cos(t / 100), ax: 6 * Math.sin(t / 60), ay: 0, jz: 9 }); });
      await p.waitForTimeout(1200); await p.click("#atTable"); await p.evaluate(() => { WW.feed = null; }); await p.click("#nextBtn");
    }
    await p.click("#homeBtn");
  }
  const st = await p.evaluate(() => WW.state.prog);
  if (st.shifts !== 6 || Object.keys(st.stamps).length !== 6) fail("all cafés: " + JSON.stringify(st));
  if (errs.length) fail("all cafés: JS errors " + errs.join(" | "));
  await b.close();
  console.log("All 6 cafés: every item carried while wobbling, stamps 6/6");
}

(async () => {
  for (const s of SIZES) { console.log("size " + s); await run(s); }
  await allCafes();
  if (stats.scrolls.length) console.log("Screens that scroll (allowed, only in extra sizes): " + stats.scrolls.join(", "));
  console.log(errors ? `\nE2E: ${errors} ERRORS` : `\nE2E OK: ${SIZES.length} sizes, ${stats.shifts * 2} shifts played, 0 errors`);
  process.exit(errors ? 1 : 0);
})();
