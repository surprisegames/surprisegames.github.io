/* Wobbly Waiter: printables to PDF (A4 and US Letter). Server on :8765 in the repo root.
   node waiter/tests/make-pdfs.js <outdir> */
const { chromium } = require("playwright");
const out = process.argv[2] || ".";
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  for (const [fmt, q, name] of [["A4", "", "2-Wobbly-Waiter-Printables-A4.pdf"], ["Letter", "?letter", "3-Wobbly-Waiter-Printables-US-Letter.pdf"]]) {
    await p.goto("http://localhost:8765/waiter/print.html" + q); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500);
    await p.pdf({ path: out + "/" + name, format: fmt, printBackground: true, preferCSSPageSize: true });
    console.log(name, await p.$$eval(".page", x => x.length), "pages");
  }
  await b.close();
})();
