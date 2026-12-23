/* Secret Steps: a whole game in the browser on every layout, with the layout guard on every screen.
   Server on :8765 in the repo root. node steps/tests/e2e.js [shots dir] [only size, e.g. 390x844] */
const { chromium } = require("playwright"), fs = require("fs"), guard = require("./guard.js");
const URL = "http://localhost:8765/steps/", shots = process.argv[2] || "/tmp/steps-shots", only = process.argv[3];
if (shots !== "-") fs.mkdirSync(shots, { recursive: true });
const SIZES = [[390, 844], [844, 390], [820, 1180], [1180, 820], [768, 1024], [1024, 768], [320, 568], [360, 740], [430, 932], [1280, 800], [667, 300], [667, 225]];
(async () => {
  const b = await chromium.launch(); let bad = 0; const scrolls = [];
  for (const [w, h] of SIZES) {
    const size = w + "x" + h; if (only && only !== size) continue;
    const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: w < 1200, deviceScaleFactor: 2 });
    const p = await ctx.newPage(); global.page = p; p.setDefaultTimeout(8000); const errs = [], seen = new Set(); let n = 0;
    p.on("pageerror", e => errs.push("JS " + e.message)); p.on("console", m => { if (m.type() === "error") errs.push("console " + m.text()); });
    const look = async (name, shot = true) => {
      await p.waitForTimeout(60); const r = await p.evaluate(guard);
      for (const x of r) { const k = name + x; if (seen.has(k)) continue; seen.add(k); if (x.startsWith("SCROLL")) { scrolls.push(`${size} ${name}: ${x}`); continue; } bad++; console.log(`${size} ${name}: ${x}`); }
      if (shot && shots !== "-") await p.screenshot({ path: `${shots}/${size}-${String(++n).padStart(2, "0")}-${name}.png` });
    };
    const tap = s => p.tap(s), a = x => tap(`[data-a="${x}"]`);
    await p.goto(URL); await p.evaluate(() => document.fonts.ready); await look("title");
    await a("film"); await p.waitForTimeout(300); await look("film"); await a("close");
    await a("new"); for (let i = 0; i < 4; i++) { await look("intro" + (i + 1)); await a("next"); }
    await look("prize-empty", false); if (await p.isVisible(".idea")) await a("idea"); await p.fill("#stk", "Winner picks the film for Saturday night"); await look("prize"); await a("toCrew");
    await look("setup2", false); for (let i = 0; i < 4; i++) { await a("add"); await look("setup" + (i + 3), false); }
    const names = [["Zosia", "small", 1], ["Dad", "big", 0], ["Bartholomew", "medium", 0], ["Mum", "medium", 0], ["Granny Wanda", "medium", 0], ["Leo", "small", 1]];
    for (let i = 0; i < 6; i++) { await p.fill(`.nmi[data-i="${i}"]`, names[i][0]); await tap(`.sz[data-i="${i}"][data-k="${names[i][1]}"]`); if ((await p.getAttribute(`.kid[data-i="${i}"]`, "aria-pressed") === "true") !== !!names[i][2]) await tap(`.kid[data-i="${i}"]`); }
    { // the list scrolls under a finger, start stays visible
      const s = await p.evaluate(() => { const t = document.querySelector("#scr .txt"); t.scrollTop = 0; return t.scrollHeight > t.clientHeight + 1; }); if (s) { const bx = await (await p.$("#scr .txt")).boundingBox(); const c = await ctx.newCDPSession(p), x = bx.x + bx.width / 2, y = bx.y + bx.height - 12, T = (type, yy) => c.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y: yy }] }); await T("touchStart", y); for (let i = 1; i <= 8; i++) { await T("touchMove", y - i * (bx.height - 24) / 8); await p.waitForTimeout(16); } await T("touchEnd"); await p.waitForTimeout(900); /* the list glides on; a tap during the glide only stops it */ if (!(await p.evaluate(() => document.querySelector("#scr .txt").scrollTop > 5))) { bad++; console.log(size, "crew list does not scroll by finger"); } await p.evaluate(() => { document.querySelector("#scr .txt").scrollTop = 0; }); } }
    await look("setup6"); await a("start");
    const orders = new Set(), hellos = new Set(); let R = 0;
    const routes = [[14, "R", 9, "L", 6], [8], [5, "B", 4], [7, "L", 7, "L", 7, "R", 7, "R", 3], [21, "R", 11], [3, "L", 2]];
    for (R = 0; R < 12; R++) {
      const show = R < 6, tag = "r" + (R + 1) + "-";
      if (R === 1) { await a("swap"); }
      await look(tag + "captain", show); orders.add(await p.textContent(".order .where") + await p.textContent(".order div:last-child")); hellos.add(await p.textContent("#scr h2") + await p.textContent("#scr .sub"));
      if (R === 0) { await tap("#helpBtn"); await look("help"); await a("close"); await tap("#menuBtn"); await look("menu"); await a("coins"); await look("coins"); await a("close"); await tap("#menuBtn"); await a("check"); await look("check", false); await p.waitForTimeout(2700); await look("check"); await a("close"); }
      await a("ready"); await look(tag + "ready", show); await tap("#helpBtn"); await look(tag + "help-ready", false); await a("close");
      if (R === 0) { await p.evaluate(() => SS.go("perm")); await look("perm"); await a("permNo"); } else { await a("rec"); await p.waitForTimeout(40); if (await p.$('[data-a="permYes"]')) { await look("perm-ask", false); await a("permYes"); } } await p.waitForSelector("#cur");
      await look(tag + "record0", false); if (R === 0) { await a("here"); await look("msg-nostep", false); }
      const rt = routes[R % 6].map((x, i) => typeof x === "number" ? x + (R >= 6 ? 4 : 0) : x);
      const walk = async route => { for (const x of route) if (typeof x === "number") for (let k = 0; k < x; k++) await p.evaluate(() => document.querySelector('[data-a="plus"]').click()); else { await tap(`[data-d="${x}"]`); await look(tag + "msg-turn", false); } };
      if (R === 2) { await walk([3, "L"]); await a("undo"); await look("msg-undo", false); for (let k = 0; k < 3; k++) await a("minus"); await p.waitForTimeout(40); }
      await walk(rt); await look(tag + "record", show);
      if (R === 1) { await p.reload(); await p.evaluate(() => document.fonts.ready); await look("record-after-reload"); if (await p.textContent("#cur") !== "8") { bad++; console.log(size, "steps lost after reload"); } }
      await a("here");
      if (R === 6) { /* the same path as an earlier one */ }
      await look(tag + "photo", show);
      if (R === 0) { await p.setInputFiles("#cam", __dirname + "/../icon-512.png"); await p.waitForSelector(".photo"); await look("photo-taken"); }
      await a("hidden"); await look(tag + "back", show); await a("crew");
      const clues = (rt.length + 1) / 2;
      for (let c = 0; c < clues; c++) { await look(tag + "guess" + (c + 1), show && c < 3); await a("clue"); await look(tag + "clue" + (c + 1), show && c < 2); if (c === 0 && R === 0) { await p.reload(); await look("clue-after-reload", false); } await a("walked"); }
      await look(tag + "search", show); while (await p.$('[data-a="hint"]')) { await a("hint"); await look(tag + "hint", show); }
      await a("found"); await look(tag + "slips0", false); const chips = await p.$$('.chip[aria-pressed="false"]'); for (let i = 0; i < chips.length; i += 3) { const v = await p.$$(".q"); const q = v[(i / 3) % v.length]; await (await q.$$(".chip"))[1].tap(); } await look(tag + "slips", show);
      await a("count"); await look(tag + "result", show); const t = await p.evaluate(() => { const r = SS.S.round; return r.got.reduce((x, y) => x + y, 0); }); if (!(t > 0)) { bad++; console.log(size, "no coins"); }
      if (R === 3) { await tap("#menuBtn"); await a("home"); await look("title-continue"); await p.reload(); await a("cont"); await look("continued", false); }
      await a("nextRound");
    }
    await look("chest"); await a("openChest"); await look("final"); for (let i = 0; i < 6; i++) { await p.waitForTimeout(150); await look("final-moving", false); }
    if (orders.size !== 12 || hellos.size !== 12) { bad++; console.log(size, "repeated order or greeting", orders.size, hellos.size); }
    await a("title"); const before = await p.evaluate(() => [SS.S.hist.orders.length, SS.S.hist.routes.length]);
    // second game: history stays after a reload; an old hiding spot is recognised; new game while one is on
    await p.reload(); if ((await p.evaluate(() => [SS.S.hist.orders.length, SS.S.hist.routes.length])).join() !== before.join() || before.join() !== "13,12") { bad++; console.log(size, "history lost", before); }
    await a("new"); await a("toCrew"); await a("start"); if ((await p.evaluate(() => new Set(SS.S.hist.orders).size)) !== 14) { bad++; console.log(size, "order repeated in game 2"); }
    await a("ready"); await a("rec"); await p.waitForTimeout(60); if (await p.$('[data-a="permYes"]')) await a("permYes"); await p.waitForSelector("#cur"); for (let k = 0; k < 8; k++) await a("plus"); await tap('[data-d="R"]'); await a("undo"); for (let k = 0; k < 7; k++) await a("plus"); await tap('[data-d="R"]'); for (let k = 0; k < 5; k++) await a("plus"); await a("here"); await look("again-check", false);
    await p.evaluate(() => { const S = SS.S; S.screen = "record"; S.round.route = [{ steps: 14, turn: "R" }, { steps: 9, turn: "L" }]; S.round.cur = 6; SS.S.players[0].s = "small"; SS.render(); }); await a("here"); if (!(await p.$('[data-a="keep"]'))) { bad++; console.log(size, "old hiding spot not recognised"); } await look("again"); await a("redo"); await a("rec"); await p.waitForSelector("#cur"); await p.evaluate(() => { const S = SS.S; S.round.route = [{ steps: 14, turn: "R" }, { steps: 9, turn: "L" }]; S.round.cur = 6; }); await a("here"); await a("keep"); await look("kept", false);
    await tap("#menuBtn"); await a("end"); await look("end"); await a("endYes"); await look("chest-early", false); await a("openChest"); await a("title");
    if (errs.length) { bad += errs.length; console.log(size, errs); }
    console.log(size, "done"); await ctx.close();
  }
  await b.close(); console.log("Screens where a part scrolls inside:\n" + [...new Set(scrolls)].join("\n")); console.log(bad ? bad + " PROBLEMS" : "E2E OK"); process.exit(bad ? 1 : 0);
})().catch(async e => { try { console.log("at", await page.evaluate(() => [SS.S.screen, SS.S.turn, document.querySelector("#over").hidden, document.querySelector("#scr").innerText.slice(0, 200)])); await page.screenshot({ path: "/tmp/crash-" + only + ".png" }); } catch (x) {} console.log("CRASH", e.message.slice(0, 600)); process.exit(2); });
