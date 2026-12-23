/* Secret Steps: Start here + printables (A4, US Letter). Server on :8765 in the repo root. node steps/tests/make-pdfs.js <outdir> */
const { chromium } = require("playwright"); const out = process.argv[2] || ".";
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  for (const [fmt, q, name] of [["A4", "start-here.html", "1-START-HERE-Secret-Steps.pdf"], ["A4", "print.html", "2-Secret-Steps-Printables-A4.pdf"], ["Letter", "print.html?letter", "3-Secret-Steps-Printables-US-Letter.pdf"]]) {
    await p.goto("http://localhost:8765/steps/" + q); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
    const over = await p.$$eval(".page", l => l.map((e, i) => e.scrollHeight > e.clientHeight + 1 || [...e.querySelectorAll("*")].some(x => !x.closest(".ft") && !x.closest("svg") && x.getBoundingClientRect().bottom > e.getBoundingClientRect().bottom - 40) ? i + 1 : 0).filter(Boolean)); if (over.length) console.log("too tall pages", over);
    await p.pdf({ path: out + "/" + name, format: fmt, printBackground: true, preferCSSPageSize: true }); console.log(name, await p.$$eval(".page", x => x.length), "pages");
  }
  await b.close();
})();
