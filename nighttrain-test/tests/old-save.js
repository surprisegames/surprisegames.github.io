/* an old Night Train save (from the release) keeps working; the Time Train is added beside it; the release still reads the save */
const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const errs = []; p.on("pageerror", e => errs.push(e.message));
  await p.goto("http://localhost:8765/nighttrain/index.html"); await p.evaluate(() => localStorage.clear()); await p.reload();
  await p.fill("#gName", "old trip"); await p.fill("#gAmt", "300"); await p.click("#board");
  for (let k = 0; k < 3; k++) await p.click("#go");
  const rel = await p.evaluate(() => localStorage.getItem("sg-nighttrain"));
  await p.goto("http://localhost:8765/nighttrain-test/index.html");
  const a = await p.evaluate(() => ({ j: NTGame.journey, v: NTGame.state && NTGame.state.view, name: NTGame.state && NTGame.state.name }));
  const same = await p.evaluate(r => JSON.stringify(NTGame.state.am) === JSON.stringify(JSON.parse(r).am), rel);
  await p.click("#menuBtn"); await p.click('[data-m="switch"]'); await p.click('.jcard[data-j="time"]'); await p.click("#pickGo");
  await p.fill("#gName", "new trip"); await p.fill("#gAmt", "500"); await p.click("#board");   // the train is already chosen: boards at once
  const root = await p.evaluate(() => JSON.parse(localStorage.getItem("sg-nighttrain")));
  await p.goto("http://localhost:8765/nighttrain/index.html");
  const r2 = await p.evaluate(() => ({ view: document.getElementById("app").dataset.view, h: document.getElementById("hd").innerText.replace(/\n/g, " ") }));
  console.log(JSON.stringify({ testOpened: a, sameFares: same, root: { night: root.name, am: !!root.am, tt: root.tt && root.tt.name, cur: root.cur }, releaseAfter: r2, errs }));
  await b.close();
})();
