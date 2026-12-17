/* The Night Train: buyer PDFs. Server on :8765 in the repo root.
   node nighttrain-test/tests/make-pdfs.js <outdir> [<preview dir>]
   1-START-HERE (US Letter, fits A4 too), 2 printables A4, 3 printables US Letter; optional PNG preview of every page.
   Checks that nothing spills over a page edge or into the footer and that every font loads. */
const { chromium } = require("playwright");
const out = process.argv[2] || ".", prev = process.argv[3];
const H = "http://localhost:8765/";
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  const jobs = [["Letter", "nighttrain-test/start-here.html?letter", "1-START-HERE-The-Night-Train.pdf"],
                ["A4", "nighttrain-test/print.html", "2-The-Night-Train-Printables-A4.pdf"],
                ["Letter", "nighttrain-test/print.html?letter", "3-The-Night-Train-Printables-US-Letter.pdf"]];
  let bad = 0;
  for (const [fmt, url, name] of jobs) {
    await p.goto(H + url); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500);
    const fonts = await p.evaluate(async () => { const all = [...document.fonts]; await Promise.all(all.map(f => f.load().catch(() => {}))); return all.filter(f => f.status !== "loaded").length; });
    const spill = await p.$$eval(".page", ps => ps.flatMap((pg, i) => {
      const r = pg.getBoundingClientRect(), ft = pg.querySelector(".ft").getBoundingClientRect();
      return [...pg.querySelectorAll("*")].filter(e => {
        if (e.closest(".ft") || e.closest(".frame") || e.closest("svg") && e.tagName !== "svg") return false;
        const q = e.getBoundingClientRect(); if (!q.width || !q.height) return false;
        return q.bottom > ft.top - 4 || q.right > r.right - 20 || q.left < r.left + 20;
      }).slice(0, 2).map(e => `page ${i + 1}: ${e.tagName}.${e.className.baseVal ?? e.className} "${e.textContent.slice(0, 30)}"`);
    }));
    await p.pdf({ path: out + "/" + name, format: fmt, printBackground: true, preferCSSPageSize: true });
    const n = await p.$$eval(".page", x => x.length);
    if (spill.length || fonts) bad++;
    console.log(name, n, "pages,", spill.length ? "SPILL " + spill.join(" | ") : "everything fits,", fonts ? fonts + " fonts failed" : "fonts ok");
    if (prev) { const ps = await p.$$(".page"); for (let i = 0; i < ps.length; i++) await ps[i].screenshot({ path: `${prev}/${name.replace(".pdf", "")}-${i + 1}.png` }); }
  }
  await b.close();
  process.exit(bad ? 1 : 0);
})();
