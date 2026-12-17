/* The Night Train: the one-file offline copy opened from disk with every network request blocked.
   node nighttrain-test/tests/offline-copy.js <offline.html>
   Plays from the start to the gold ticket (Express, 15 stations): The Night Train in portrait, The Time Train in landscape;
   closes and reopens half-way,
   and checks the fonts are inside the file and nothing asks the network. */
const { chromium } = require("playwright");
const path = require("path");
const file = "file://" + path.resolve(process.argv[2]);
(async () => {
  const b = await chromium.launch();
  const issues = [];
  for (const [w, h, J] of [[390, 844, "night"], [844, 390, "time"]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h } });
    const net = [];
    await ctx.route("**/*", r => { const u = r.request().url(); if (u.startsWith("file:") || u.startsWith("data:")) return r.continue(); net.push(u); return r.abort(); });
    let p = await ctx.newPage();
    const errs = []; const watch = pg => pg.on("pageerror", e => errs.push(e.message)); watch(p);
    await p.goto(file);
    await p.evaluate(() => document.fonts.ready);
    const fonts = await p.evaluate(async () => { const all = [...document.fonts]; await Promise.all(all.map(f => f.load().catch(() => {}))); const bad = all.filter(f => f.status !== "loaded").map(f => f.family + " " + f.weight + " " + f.style); return all.length < 18 ? ["only " + all.length + " font faces"] : bad; });
    if (fonts.length) issues.push(`${w}x${h}: fonts not loaded: ${fonts.join(", ")}`);
    await p.click("#introGo");
    await p.fill("#gName", "a weekend away"); await p.fill("#gAmt", "150");
    await p.click('.len[data-n="15"]');
    await p.click("#board");
    await p.click(`.jcard[data-j="${J}"]`); await p.click("#pickGo");
    let steps = 0, reopened = false, finale = false;
    while (steps++ < 600) {
      const v = await p.evaluate(() => NTGame.state ? (NTGame.state.view === "reply" ? "reply" : document.getElementById("app").dataset.view) : "start");
      if (v === "finale") { finale = true; break; }
      if (v === "journal" && !reopened && (await p.evaluate(() => NTGame.state.rd)) === 5) {
        const before = await p.evaluate(() => JSON.stringify(NTGame.state));
        await p.close(); p = await ctx.newPage(); watch(p); await p.goto(file); reopened = true;
        if (before !== await p.evaluate(() => JSON.stringify(NTGame.state))) issues.push(`${w}x${h}: progress lost after reopening`);
        continue;
      }
      if (await p.$("#night")) { await p.evaluate(() => NTGame.skipDay()); continue; }   // one station a day
      const btn = await p.$("#go, #turn, #doAct, #readOn, #toChoose, .choice, .guessB, #cont, #toJournal, #next, #read, #showMe, #paid");
      if (!btn) { issues.push(`${w}x${h}: stuck on ${v}`); break; }
      await btn.click(); await p.waitForTimeout(v === "chapter" ? 120 : 30);
      if (await p.$(".ntTap")) await p.waitForTimeout(0);
      await p.waitForFunction(() => !(NTGame.state && NTGame.state.cs && NTGame.state.cs.busy), null, { timeout: 3000 }).catch(() => {});
    }
    const st = await p.evaluate(() => ({ st: NTGame.state.st, n: NTGame.state.am.length, rd: NTGame.state.rd, plan: NTGame.state.plan.length }));
    if (!finale) issues.push(`${w}x${h}: did not reach the end (${JSON.stringify(st)})`);
    if (errs.length) issues.push(`${w}x${h}: JS errors: ${errs.slice(0, 3).join("; ")}`);
    if (net.length) issues.push(`${w}x${h}: asked the network: ${[...new Set(net)].slice(0, 5).join(", ")}`);
    if (await p.evaluate(() => NTGame.journey) !== J) issues.push(`${w}x${h}: played the wrong train`);
    console.log(`${J} ${w}x${h}: stations ${st.n}, read ${st.rd} of ${st.plan}, reopened ${reopened}, end ${finale}, network requests ${net.length}, JS errors ${errs.length}`);
    await ctx.close();
  }
  await b.close();
  console.log(issues.length ? "OFFLINE COPY FAILED\n" + issues.join("\n") : "OFFLINE COPY OK: plays from disk to the end with no network");
  process.exit(issues.length ? 1 : 0);
})();
