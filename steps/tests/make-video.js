/* Secret Steps: the "Watch how to play" film (about 90 s, captions, no sound), made from the real game picture by picture.
   Server on :8765 in the repo root. node steps/tests/make-video.js  ->  steps/how-to-play.mp4 + .jpg */
const { chromium } = require("playwright"), { execFileSync } = require("child_process"), fs = require("fs"), path = require("path");
const work = "/tmp/steps-film", dir = path.join(__dirname, ".."); fs.rmSync(work, { recursive: true, force: true }); fs.mkdirSync(work, { recursive: true });
const HOST = `<!DOCTYPE html><style>@font-face{font-family:Fell;src:url(fonts/im-fell-english-latin-400-normal.woff2)}@font-face{font-family:Fell;font-style:italic;src:url(fonts/im-fell-english-latin-400-italic.woff2)}@font-face{font-family:Fell;src:url(fonts/eb-garamond-latin-500-normal.woff2);unicode-range:U+0030-0039,U+002B}
*{margin:0;box-sizing:border-box}body{width:720px;height:1280px;background:#3b2a1a;font-family:Fell;overflow:hidden;position:relative}#cap{height:220px;color:#f3e6c6;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 30px;gap:8px}#cap b{font-weight:400;font-size:50px;line-height:1.05}#cap i{font-size:32px;line-height:1.1;color:#e9c579}
iframe{position:absolute;left:0;top:220px;width:480px;height:707px;border:0;transform:scale(1.5);transform-origin:0 0;background:#f3e6c6}#full{position:absolute;inset:220px 0 0;background:radial-gradient(ellipse at 35% 20%,#fbf4e2,#f1e2bd 55%,#e2c993);display:none;flex-direction:column;align-items:center;justify-content:center;gap:30px;color:#3b2a1a;font-size:42px;text-align:center;padding:30px}#full svg.art{width:620px;height:auto}#full img{width:560px;border:3px solid #3b2a1a;box-shadow:8px 10px 0 #3b2a1a33}
#tap{position:absolute;width:86px;height:86px;margin:-43px 0 0 -43px;border-radius:50%;border:6px solid #a24a33;background:#a24a3344;display:none}</style><div id="cap"></div><iframe id="g" src="./"></iframe><div id="full"></div><div id="tap"></div>`;
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 720, height: 1280 }, reducedMotion: "reduce" });
  await ctx.addInitScript(() => { try { localStorage.setItem("sg-steps-v1", JSON.stringify({ game: "steps", v: 1, screen: "title", seen: 1, stake: "", players: [{ n: "", s: "big", kid: false }, { n: "", s: "small", kid: true }], laps: 1, on: false, turn: 0, round: null, scores: [], hits: [], set: { snd: 0, sens: 1 }, hist: { orders: [], routes: [], hello: 0, seed: 7 } })); } catch (e) {} });
  const pp = await ctx.newPage(); await pp.setViewportSize({ width: 794, height: 1123 }); await pp.goto("http://localhost:8765/steps/print.html"); await pp.evaluate(() => document.fonts.ready); const pg = await pp.$$(".page"); const pics = []; for (const i of [0, 1, 4]) pics.push("data:image/jpeg;base64," + (await pg[i].screenshot({ type: "jpeg", quality: 80 })).toString("base64")); await pp.close();
  const p = await ctx.newPage(); await p.route("**/steps/film-host", r => r.fulfill({ contentType: "text/html", body: HOST })); await p.goto("http://localhost:8765/steps/film-host"); await p.waitForTimeout(800); await p.evaluate(() => document.fonts.ready);
  const f = p.frames().find(x => x !== p.mainFrame()); let n = 0, total = 0; const list = [];
  const shot = async sec => { const name = `f${String(++n).padStart(4, "0")}.jpg`; await p.screenshot({ path: work + "/" + name, type: "jpeg", quality: 92 }); list.push(`file '${name}'\nduration ${sec}`); total += sec; };
  const cap = (t, s) => p.evaluate(([t, s]) => { document.getElementById("cap").innerHTML = `<b>${t}</b>` + (s ? `<i>${s}</i>` : ""); }, [t, s]);
  const full = h => p.evaluate(h => { const e = document.getElementById("full"); e.style.display = h ? "flex" : "none"; e.innerHTML = h || ""; }, h);
  const art = k => f.evaluate(k => `<svg width="0" height="0" style="position:absolute"><defs>${StepsArt.DEFS}</defs></svg>` + StepsArt.art[k](), k);
  const tap = async (sel, sec = .5) => { const r = await f.$eval(sel, e => { const q = e.getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; }); await p.evaluate(([x, y]) => { const t = document.getElementById("tap"); t.style.display = "block"; t.style.left = x * 1.5 + "px"; t.style.top = y * 1.5 + 220 + "px"; }, r); await shot(sec); await p.evaluate(() => { document.getElementById("tap").style.display = "none"; }); await f.$eval(sel, e => e.click()); await p.waitForTimeout(80); };
  const a = (x, s) => tap(`[data-a="${x}"]`, s), hush = () => f.evaluate(() => { const s = document.getElementById("stake"); if (s.classList.contains("msg")) { s.classList.remove("msg"); s.textContent = "Playing for: " + SS.S.stake; } });

  await cap("Secret Steps", "How to play"); await full(await art("hero") + "<div>One pirate hides a coin.<br>The crew follows the secret steps.</div>"); await shot(4.5);
  await cap("Print and cut", "START mat, guess slips, coins"); for (const x of pics) { await full(`<img src="${x}">`); await shot(1.7); } await full("");
  await cap("Start a voyage", "Pick a prize for the winner"); await shot(1.2); await a("new"); await shot(.8); await tap(".idea"); await shot(1.6); await a("toCrew");
  await cap("Who is playing?", "Tap the feet that match your steps"); await f.fill('.nmi[data-i="0"]', "Dad"); await f.fill('.nmi[data-i="1"]', "Zosia"); await a("add"); await f.fill('.nmi[data-i="2"]', "Kuba"); await shot(1.5); await tap('.sz[data-i="2"][data-k="medium"]'); await shot(2.2);
  await cap("Under 8?", "A close guess counts for little pirates"); await shot(2.6); await a("start");
  await f.evaluate(() => { const S = SS.S; S.round.order = StepsEngine.ORDERS.findIndex(o => o.pos === "behind" && o.place === "something soft" && o.hows[0] === 0); S.hist.orders = [S.round.order]; SS.render(); });
  await cap("The Captain gets a secret order", "Can't do it? Tap for another one"); await shot(5); await a("ready");
  await cap("Turn the START arrow", "It shows the way you walk first"); await shot(4.5); await f.evaluate(() => { SS.S.round.route = []; SS.S.round.cur = 0; SS.go("record"); SS.SEN.on = true; SS.render(); });
  await cap("Walk to a hiding spot", "The phone counts your steps and turns"); await shot(1.2);
  const step = async k => { for (let i = 0; i < k; i++) { await f.evaluate(() => document.querySelector('[data-a="plus"]').click()); await hush(); await shot(.42); } };
  await step(8); await f.evaluate(() => document.querySelector('[data-d="R"]').click()); await shot(1.6); await step(5); await hush();
  await cap("Did it miss something?", "Fix it with these buttons"); await shot(3); await a("here");
  await cap("Hide the coin", "A close-up photo can help later"); await shot(3.8); await a("hidden"); await cap("Go back to START", "Give the phone to the crew"); await shot(3); await a("crew");
  await cap("Guess early, win more!", "Before you walk: 3 coins"); await shot(5);
  await cap("Write your guess on a slip", "Then put it in the chest"); await full(await art("slips") + "<div><i>“behind the sofa cushion”</i></div>" + await art("chest")); await shot(4.5); await full(""); await a("clue");
  await cap("Follow the clue together", "Steps change to fit your feet. No running!"); await shot(5.5); await a("walked");
  await cap("Any idea now?", "A right guess is worth 2"); await shot(3); await a("clue"); await cap("Next clue, next pirate", "Pass the phone on"); await shot(3.5); await a("walked");
  await cap("Search!", "The coin is an arm away"); await shot(2.6); await cap("Stuck?", "First the map, then the photo or “warmer, colder”"); await a("hint"); await shot(3.5); await a("found");
  await cap("Open the chest", "Right guess? Tap the number on the slip"); await shot(1.8); await tap('.chip[data-i="1"][data-v="3"]'); await shot(2); await a("count");
  await cap("Coins!", "Nobody right early? The Captain gets 2"); await shot(4.2);
  await cap("Everyone gets to be Captain", "Most coins wins the prize"); await f.evaluate(() => { const S = SS.S; S.scores = [5, 9, 7]; S.hits = [2, 3, 3]; S.round = null; SS.go("final"); }); await shot(5);
  await cap("Have fun, pirates!", "surprisegames.github.io/steps"); await full(await art("openChest") + "<div>Walk, don't run.<br>Hide only in safe places.</div>"); await shot(4.5);
  await b.close(); list.push(`file 'f${String(n).padStart(4, "0")}.jpg'`); fs.writeFileSync(work + "/list.txt", list.join("\n"));
  const out = path.join(dir, "how-to-play.mp4"); execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "concat", "-i", work + "/list.txt", "-vf", "fps=15,format=yuv420p", "-c:v", "libx264", "-preset", "slow", "-tune", "stillimage", "-crf", "24", "-an", "-movflags", "+faststart", out]);
  fs.copyFileSync(work + "/f0001.jpg", work + "/p.jpg"); execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", work + "/p.jpg", "-q:v", "5", path.join(dir, "how-to-play.jpg")]); console.log("film", total.toFixed(1), "s", n, "pictures", Math.round(fs.statSync(out).size / 1024), "KB");
})().catch(e => { console.log(e); process.exit(1); });
