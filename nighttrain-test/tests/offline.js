/* The Night Train: offline check. Registers the shared ../sw.js (the game does this itself on https),
   lets the game warm the cache, goes offline, reloads and plays one station. */
const { chromium } = require("playwright");
const URL = process.env.NT_URL || "http://localhost:8765/nighttrain-test/";
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  const p = await ctx.newPage();
  const errs = []; p.on("pageerror", e => errs.push(e.message));
  await p.goto(URL);
  await p.evaluate(async () => { await navigator.serviceWorker.register("../sw.js"); await navigator.serviceWorker.ready; });
  await p.reload();                                   // now controlled by the service worker
  await p.evaluate(async () => {                       // same warm-up list the game uses on https
    const v = "?v=12171030";
    const files = ["./", "nt.css" + v, "nt-engine.js" + v, "story.js" + v, "cities.js" + v, "pics.js" + v, "tstory.js" + v, "tcities.js" + v, "tpics.js" + v, "game.js" + v, "../core/engine.js" + v, "../core/app.js" + v];
    await Promise.all(files.map(f => fetch(f)));
    await new Promise(r => setTimeout(r, 800));
  });
  await ctx.setOffline(true);
  await p.reload();
  await p.click("#introGo");
  await p.fill("#gName", "Offline test"); await p.fill("#gAmt", "100");
  await p.click("#board");
  await p.click('.jcard[data-j="time"]'); await p.click("#pickGo");     // the Time Train uses every file
  for (let k = 0; k < 3; k++) await p.click("#go");
  const ok = await p.evaluate(() => document.getElementById("app").dataset.view === "arrive" && !!document.querySelector("#scene .dz") && !!document.querySelector("#showMe"));
  console.log(ok && !errs.length ? "OFFLINE OK: game loads and plays with no network" : "OFFLINE FAILED " + errs.join("; "));
  await b.close();
  process.exit(ok && !errs.length ? 0 : 1);
})();
