/* Wobbly Waiter: offline checks. Server on :8765 in the repo root.
   1) the website: after the first visit the game loads and plays with no network (shared ../sw.js)
   2) the buyer's offline copy (one HTML file) opened from disk with every network request blocked
   node waiter/tests/offline.js <offline-copy.html> */
const { chromium } = require("playwright");
const path = require("path");
const COPY = path.resolve(process.argv[2] || "4-Wobbly-Waiter-Offline-copy.html");
let bad = 0;
async function playOne(p, label) {
  await p.waitForSelector("#howNext, #newBtn");
  while (await p.$("#howNext")) await p.click("#howNext");
  await p.click("#newBtn"); await p.fill("#prz", "Ice cream"); await p.click("#whoNext"); await p.click('.cafe[data-v="farm"]');
  await p.click("#openBtn"); await p.waitForSelector("dialog[open] .btn"); const note = await p.textContent("#dlgBody"); await p.click("dialog[open] .btn");
  await p.click("#pickBtn"); await p.click("#chOk"); await p.click("#safeOk"); await p.waitForSelector("#atTable"); await p.waitForTimeout(400); await p.click("#atTable");
  const r = await p.evaluate(() => window.WWArt.CUSTOMERS[WW.state.shift.cur.guest].sym); await p.click(`.sign[data-s="${r}"]`);
  const ok = await p.evaluate(() => WW.view === "served" && WW.state.shift.i === 1);
  const fonts = await p.evaluate(() => document.fonts.check("20px Chewy") && [...document.fonts].some(f => f.family.includes("Chewy") && f.status === "loaded"));
  console.log(`${label}: ${ok ? "plays one order" : "FAILED"}; fonts ${fonts ? "loaded" : "MISSING"}`);
  if (!ok || !fonts) bad++;
  return note;
}
(async () => {
  const b = await chromium.launch();
  { // 1) website
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); const p = await ctx.newPage(); const errs = []; p.on("pageerror", e => errs.push(e.message));
    await p.goto("http://localhost:8765/waiter/");
    await p.evaluate(async () => { await navigator.serviceWorker.register("../sw.js"); await navigator.serviceWorker.ready; });
    await p.reload();
    await p.evaluate(async () => { const v = "?v=12150935"; await Promise.all(["./", "waiter.css" + v, "art.js" + v, "ww-engine.js" + v, "game.js" + v, "../core/app.js" + v, "fonts/chewy-latin-400-normal.woff2", "fonts/nunito-latin-700-normal.woff2", "fonts/nunito-latin-800-normal.woff2", "fonts/nunito-latin-900-normal.woff2", "fonts/nunito-latin-600-normal.woff2"].map(f => fetch(f))); await new Promise(r => setTimeout(r, 800)); });
    await ctx.setOffline(true); await p.reload();
    await playOne(p, "Website with no network");
    if (errs.length) { bad++; console.log("JS errors", errs); }
    await ctx.close();
  }
  { // 2) offline copy
    const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } }); const p = await ctx.newPage(); const errs = [], asked = [];
    p.on("pageerror", e => errs.push(e.message));
    await ctx.route(/^(https?|wss?):/, r => { asked.push(r.request().url()); r.abort(); });
    await ctx.setOffline(true);
    await p.goto("file://" + COPY);
    const note = await playOne(p, "Offline copy from disk");
    if (!/no wobble sensor/.test(note)) { bad++; console.log("no finger-mode note"); }
    if (asked.length) { bad++; console.log("network requests:", asked); }
    if (errs.length) { bad++; console.log("JS errors", errs); }
    await ctx.close();
  }
  await b.close();
  console.log(bad ? "OFFLINE FAILED" : "OFFLINE OK");
  process.exit(bad ? 1 : 0);
})();
