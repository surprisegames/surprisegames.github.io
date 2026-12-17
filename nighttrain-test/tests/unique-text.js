/* No text may appear twice across both journeys: chapters, after, choices, replies, clues, ticket lines,
   notes, endings, suspect-card clues and differences. Exits 1 on any repeat. */
const fs = require("fs"), vm = require("vm"), path = require("path");
function load(file, name) { const ctx = {}; ctx.window = ctx; vm.runInNewContext(fs.readFileSync(path.join(__dirname, "..", file), "utf8") + `;this.X=${name};`, ctx); return ctx.X; }
const stories = { night: load("story.js", "NTStory"), time: load("tstory.js", "NTTime") };
const seen = new Map(); let n = 0; const rep = [];
const norm = t => String(t).toLowerCase().replace(/[’']/g, "'").replace(/\s+/g, " ").trim();
function add(t, where) {
  if (t == null || t === "") return;
  n++;
  const k = norm(t);
  if (seen.has(k)) rep.push(`"${t}"\n    ${seen.get(k)}\n    ${where}`); else seen.set(k, where);
}
for (const [id, st] of Object.entries(stories)) {
  st.chapters.forEach(c => {
    const w = f => `${id} ch${c.n} ${f}`;
    add(c.text, w("text")); add(c.after, w("after"));
    if (c.opts) c.opts.forEach(o => { add(o.t, w("choice " + o.key)); add(o.r, w("reply " + o.key)); if (o.alt) { add(o.alt.t, w("choice " + o.key + "x")); add(o.alt.r, w("reply " + o.key + "x")); } });
    else { add(c.a[0], w("choice a")); add(c.b[0], w("choice b")); }
    (c.reply || []).forEach((r, i) => add(r, w("reply " + "ab"[i])));
    (c.ev || []).forEach((r, i) => add(r, w("card clue " + "ab"[i])));
    add(c.clue, w("clue")); add(c.tease, w("ticket")); add(c.head, w("heading"));
    if (c.note) add(c.note, w("note"));
    if (c.diff) { add(c.diff.then, w("difference then")); add(c.diff.now, w("difference now")); }
  });
  Object.entries(st.endings).forEach(([k, t]) => add(t, `${id} ending ${k}`));
}
console.log(`${n} texts checked across ${Object.keys(stories).length} journeys, ${rep.length} repeats`);
rep.forEach(r => console.log("REPEAT " + r));
process.exit(rep.length ? 1 : 0);
