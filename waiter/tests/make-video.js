/* Wobbly Waiter: records the "Watch how to play" video from the real game (about 90 s, captions, no sound).
   Server on :8765 in the repo root. node waiter/tests/make-video.js <workdir>
   Then ffmpeg turns the recording into waiter/how-to-play.mp4 (see the end of this file). */
const { chromium } = require("playwright");
const { execFileSync } = require("child_process");
const fs = require("fs"), path = require("path");
const work = process.argv[2] || "/tmp/ww-video"; fs.mkdirSync(work, { recursive: true });
const W = 720, H = 1280;

(async () => {
  const b = await chromium.launch();
  // a picture of the printed table cards for the first step
  const pp = await b.newPage({ viewport: { width: 794, height: 1123 } });
  await pp.goto("http://localhost:8765/waiter/print.html"); await pp.evaluate(() => document.fonts.ready); await pp.waitForTimeout(300);
  const cardPng = (await (await pp.$$(".page"))[1].screenshot()).toString("base64"); await pp.close();

  const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, recordVideo: { dir: work, size: { width: W, height: H } } });
  await ctx.addInitScript(() => {
    // a pretend motion sensor: the video shows the real game reacting to tilts and bumps
    window.__mot = { tx: 0, ty: 0, ax: 0, ay: 0 };
    window.DeviceMotionEvent.requestPermission = async () => "granted";
    setInterval(() => { const m = window.__mot; window.dispatchEvent(new DeviceMotionEvent("devicemotion", { accelerationIncludingGravity: { x: -m.tx * 9.81, y: m.ty * 9.81, z: 9.6 }, acceleration: { x: m.ax, y: -m.ay, z: 0 }, interval: 16 })); }, 16);
    localStorage.setItem("sg-waiter-v1", JSON.stringify({ game: "waiter", v: 1, seen: 1, safety: 0, set: { sens: "normal", snd: 0, vib: 0, ch: 1 }, prog: { shifts: 3, stamps: { tea: 2, pizza: 1 }, stars: 40 } }));
  });
  const p = await ctx.newPage();
  await p.goto("http://localhost:8765/waiter/"); await p.evaluate(() => document.fonts.ready);
  await p.addStyleTag({ content: `#cap{position:fixed;left:24px;right:24px;top:96px;z-index:99;background:#fff;border:5px solid #222;border-radius:24px;box-shadow:6px 6px 0 #222;padding:18px 22px;font:400 40px/1.15 Chewy,sans-serif;text-align:center;color:#222}
    #cap small{display:block;font:800 26px/1.3 Nunito,sans-serif;margin-top:6px;color:#333}
    #card{position:fixed;inset:0;z-index:98;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:28px;background-color:#fff;background-image:linear-gradient(90deg,rgba(210,58,58,.55) 50%,transparent 50%),linear-gradient(rgba(210,58,58,.55) 50%,transparent 50%);background-size:84px 84px}
    #card .pn{background:#fff;border:6px solid #222;border-radius:30px;box-shadow:8px 8px 0 #222;padding:30px 36px;text-align:center;max-width:620px}
    #card h1{font:400 80px/1 Chewy;color:#d23a3a}#card p{font:800 34px/1.3 Nunito;margin-top:12px}
    #card img{width:560px;border:6px solid #222;border-radius:16px;box-shadow:8px 8px 0 #222;background:#fff}
    #tap{position:fixed;width:64px;height:64px;margin:-32px 0 0 -32px;border-radius:50%;background:#ffc94d99;border:4px solid #222;z-index:100;pointer-events:none;transition:opacity .3s;opacity:0}` });
  const cap = (t, s) => p.evaluate(([t, s]) => { let c = document.getElementById("cap"); if (!t) { c && c.remove(); return; } if (!c) { c = document.createElement("div"); c.id = "cap"; document.body.appendChild(c); } c.innerHTML = t + (s ? `<small>${s}</small>` : ""); }, [t, s || ""]);
  const card = (html) => p.evaluate(h => { let c = document.getElementById("card"); if (!h) { c && c.remove(); return; } if (!c) { c = document.createElement("div"); c.id = "card"; document.body.appendChild(c); } c.innerHTML = h; }, html);
  const wait = ms => p.waitForTimeout(ms);
  const tap = async sel => {   // show a finger tap, then click
    const bx = await (await p.$(sel)).boundingBox();
    await p.evaluate(([x, y]) => { let t = document.getElementById("tap"); if (!t) { t = document.createElement("div"); t.id = "tap"; document.body.appendChild(t); } t.style.left = x + "px"; t.style.top = y + "px"; t.style.opacity = 1; setTimeout(() => t.style.opacity = 0, 450); }, [bx.x + bx.width / 2, bx.y + bx.height / 2]);
    await wait(350); await p.click(sel);
  };
  const mot = m => p.evaluate(m => Object.assign(window.__mot, m), m);

  // 0:00 title
  await card(`<div class="pn"><h1>Wobbly Waiter</h1><p>How to play</p></div>`); await wait(4500);
  // 0:05 print and set up
  await card(`<div class="pn"><p style="margin:0">Print the table cards.<br>Put each one next to a plush toy.</p></div><img src="data:image/png;base64,${cardPng}">`); await wait(7000);
  await card(""); await cap("Start a shift");
  await wait(1500); await tap("#contBtn, #newBtn");
  await cap("A grown-up types today's prize", "Say it out loud too!"); await wait(1200);
  await p.type("#prz", "A pillow fort", { delay: 120 }); await wait(2200);
  await tap("#whoNext");
  await cap("Pick a café"); await wait(3000); await tap('.cafe[data-v="tea"]');
  await cap("Tap Open the café", "On iPhone and iPad, tap Allow."); await wait(3500); await p.evaluate(() => { WW.state.shift.plan[0].items = ["tea"]; });   // a drink, so the spill shows
  await tap("#openBtn"); await wait(1500);
  // the order
  await cap("Read the order", "Who, which table, what to carry"); await wait(5500);
  await tap("#pickBtn");
  await cap("A new challenge every time", "Do what it says on the way"); await wait(4500); await tap("#chOk");
  await cap("Hold the phone with two hands", "Walk, don't run!"); await wait(4500); await tap("#safeOk");
  // carrying: gentle walk, then a wobble
  await cap("Walk to the table", "Keep the tray flat. Slowly!");
  const t0 = Date.now(); let k = 0;
  while (Date.now() - t0 < 7000) { const t = (Date.now() - t0) / 1000; await mot({ tx: .03 * Math.sin(t * 4), ty: .02 * Math.sin(t * 5), ax: .3 * Math.sin(t * 9), ay: .4 * Math.sin(t * 11) }); await wait(40); k++; }
  await cap("Wobble too much and it spills!");
  const t1 = Date.now();
  await wait(800);
  while (Date.now() - t1 < 1500) { const t = (Date.now() - t1 - 800) / 1000; await mot({ tx: .3 * Math.sin(t * 9), ty: 0, ax: 0, ay: 0 }); await wait(30); if (await p.evaluate(() => !!document.querySelector(".oops"))) break; }
  await mot({ tx: 0, ty: 0, ax: 0, ay: 0 });
  await mot({ tx: 0, ty: 0, ax: 0, ay: 0 }); await wait(2500);
  await cap("At the table, tap the button"); await wait(2500); await tap("#atTable");
  // the sign
  await cap("Find the secret sign on the table card", "Tap the same sign on the phone"); await wait(5000);
  const right = await p.evaluate(() => window.WWArt.CUSTOMERS[WW.state.shift.cur.guest].sym);
  await tap(`.sign[data-s="${right}"]`);
  await cap("Stars!", "No spills = 3 stars. A few = 2 stars."); await wait(5000);
  // the rest of the shift, behind a card
  await card(`<div class="pn"><h1>5 orders</h1><p>make one shift.<br>Then it's prize time!</p></div>`);
  const C = sel => p.waitForSelector(sel).then(() => p.$eval(sel, el => el.click()));
  for (let n = 0; n < 4; n++) {
    await C("#nextBtn"); await C("#pickBtn"); await C("#chOk"); await p.waitForSelector("#atTable"); await wait(300); await C("#atTable");
    const r = await p.evaluate(() => window.WWArt.CUSTOMERS[WW.state.shift.cur.guest].sym); await C(`.sign[data-s="${r}"]`);
  }
  await wait(2500); await C("#nextBtn"); await wait(400);
  await card(""); await cap("Shift done!", "Time for the prize"); await wait(6000);
  await p.click("#homeBtn"); await p.click("#stampBtn");
  await cap("Collect stamps", "10 shifts = Master Waiter diploma"); await wait(6000);
  await cap("");
  await card(`<div class="pn"><h1>Have fun!</h1><p>Walk, don't run.<br>Play on a clear floor.</p><p style="font-size:28px">surprisegames.github.io/waiter</p></div>`); await wait(5000);
  const vid = p.video(); await ctx.close(); const src = await vid.path(); await b.close();
  const out = path.join(__dirname, "..", "how-to-play.mp4");
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", src, "-an", "-c:v", "libx264", "-preset", "slow", "-crf", "27", "-pix_fmt", "yuv420p", "-r", "30", "-movflags", "+faststart", out]);
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-ss", "2", "-i", out, "-frames:v", "1", "-q:v", "4", path.join(__dirname, "..", "how-to-play.jpg")]);
  console.log("video:", out);
})();
