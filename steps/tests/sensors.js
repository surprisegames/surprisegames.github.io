/* Secret Steps: the real page with a pretend walk (motion + turning events in real time), iPhone-like and Android-like.
   It proves the wiring, not the accuracy on a real phone. Server on :8765 in the repo root. node steps/tests/sensors.js */
const { chromium } = require("playwright"); let bad = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) bad++; };
(async () => {
  const b = await chromium.launch();
  await Promise.all([["iPhone-like", -1, "granted"], ["Android-like", 1, null], ["iPhone, Don't Allow", -1, "denied"], ["no sensor", 0, null]].map(async ([name, sign, perm]) => {
    const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })).newPage(); p.on("pageerror", e => ok(false, name + " " + e.message));
    await p.addInitScript(([sign, perm]) => {
      window.__asked = 0; if (perm) { const f = async () => { window.__asked++; return perm; }; DeviceMotionEvent.requestPermission = f; DeviceOrientationEvent.requestPermission = f; } else { try { delete DeviceMotionEvent.requestPermission; delete DeviceOrientationEvent.requestPermission; } catch (e) {} }
      const W = window.__w = { walk: false, face: 40, ph: 0 }; let t = performance.now();
      if (sign && perm !== "denied") setInterval(() => { const n = performance.now(), d = (n - t) / 1000; t = n; if (W.walk) W.ph += d * 1.8; const a = W.walk ? 2.4 * Math.sin(6.283 * W.ph) : 0, G = 9.81 + a, k = .5;
        window.dispatchEvent(new DeviceMotionEvent("devicemotion", { accelerationIncludingGravity: { x: .1, y: sign * G * Math.sin(k), z: sign * G * Math.cos(k) }, interval: 16 }));
        const alpha = ((360 - W.face - (W.walk ? 6 * Math.sin(3.14 * W.ph) : 0)) % 360 + 360) % 360; window.dispatchEvent(new DeviceOrientationEvent("deviceorientation", { alpha, beta: 30, gamma: 2 }));
        window.dispatchEvent(new DeviceOrientationEvent("deviceorientationabsolute", { alpha: Math.random() * 360, beta: 30, gamma: 2, absolute: true })); }, 16);
    }, [sign, perm]);
    await p.goto("http://localhost:8765/steps/"); const a = x => p.tap(`[data-a="${x}"]`), T = s => p.textContent(s);
    await a("new"); for (let i = 0; i < 4; i++) await a("next"); await a("toCrew"); await a("start"); await a("ready"); await a("rec");
    if (perm) { ok(await p.isVisible('[data-a="permYes"]') && await p.evaluate(() => window.__asked) === 0, name + ": explains before asking"); await a("permYes"); }
    await p.waitForSelector("#cur"); const walk = async n => { const g = await p.evaluate(() => window.__w.ph); await p.evaluate(() => { window.__w.walk = true; }); await p.waitForFunction(x => window.__w.ph >= x, g + n, { polling: 16 }); await p.evaluate(() => { window.__w.walk = false; }); };
    const turn = async d => { for (let i = 0; i < 20; i++) { await p.evaluate(x => { window.__w.face += x; }, d / 20); await p.waitForTimeout(40); } await p.waitForTimeout(1300); };
    if (sign && perm !== "denied") {
      await p.waitForTimeout(700); await turn(120); ok(await T("#trn") === "0", name + ": turning on START is not a turn");
      await walk(9); await turn(90); await walk(6); await turn(-90); await walk(4); await p.waitForTimeout(500);
      const r = await p.evaluate(() => SS.S.round.route.map(x => x.steps + x.turn).join() + "," + SS.S.round.cur); ok(r === "9R,6L,4", name + ": 9 right 6 left 4 -> " + r);
      await turn(-90); const u = await p.evaluate(() => SS.S.round.route.map(x => x.steps + x.turn).join() + "," + SS.S.round.cur); ok(u === "9R,6L,4L,0" || /2 turns/.test(await T("#stake")), name + ": third turn -> " + u);
      await p.reload(); await p.waitForTimeout(300); ok(await T("#trn") === "2" || await T("#trn") === "3", name + ": route kept after reload"); await a("resume"); await p.waitForTimeout(800); const c0 = +(await T("#cur")); await walk(5); await p.waitForTimeout(500); ok(+(await T("#cur")) === c0 + 5, name + ": counts again after reload " + c0 + "+5 = " + await T("#cur"));
    } else { await p.waitForTimeout(2800); await a("plus"); await a("plus"); await p.tap('[data-d="L"]'); await a("plus"); ok(await T("#cur") === "1" && await T("#trn") === "1" && /\+ step/.test(await T("#recSay")), name + ": plays by tapping"); await a("here"); await a("hidden"); ok(await p.isVisible('[data-a="crew"]'), name + ": goes on"); }
  }));
  await b.close(); console.log(bad ? bad + " FAILED" : "SENSORS OK"); process.exit(bad ? 1 : 0);
})().catch(e => { console.log("CRASH", e.message.slice(0, 400)); process.exit(2); });
