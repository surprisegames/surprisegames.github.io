/* Reading Expedition engine: pure logic, no DOM. Works in the browser and in node (tests). */
(function (g) {
  "use strict";
  const GAME = "reading-quest";
  const DAILY = { 6: 5, 7: 5, 8: 10, 9: 10, 10: 15, 11: 15, 12: 15 };
  const CHESTS = [0.2, 0.5, 0.8];             // the most chests a quest can have, as a share of the quest
  const MIN_GAP = 3;                           // readings needed before a chest, and between two chests (Matt 10.12: not too many wins)
  // Number of big chests follows the planned number of readings: under 6 none, 6-14 one, 15-24 two, 25+ three.
  function chestPlan(planned) {
    if (planned < 6) return [];
    if (planned < 15) return [0.5];
    if (planned < 25) return [0.34, 0.67];
    return CHESTS.slice();
  }
  function plannedReads(k) { return k.mode === "reads" ? k.target : Math.ceil((k.book.pages - k.book.start + 1) / k.daily); }
  const THEMES = {
    drag: { name: "Dragon Valley", goal: "the Dragon Egg", hero: "🐉", av: "🐲", c: "#ff5fd2", c2: "#ffb86b",
      items: [["🔥", "Ember Stone"], ["🪨", "Dragon Scale"], ["🍄", "Glow Mushroom"], ["🪶", "Phoenix Feather"], ["💎", "Cave Crystal"], ["🗝️", "Tower Key"],
        ["📜", "Wizard Scroll"], ["🛡️", "Tiny Shield"], ["🌙", "Moon Drop"], ["🔔", "Silver Bell"], ["🧪", "Fizzing Potion"], ["👑", "Lost Crown"],
        ["🕯️", "Never-out Candle"], ["🪄", "Willow Wand"], ["🐾", "Giant Footprint"], ["🌋", "Volcano Pebble"]] },
    isl: { name: "Lost Island", goal: "the Buried Treasure", hero: "⛵", av: "🧭", c: "#36f1d6", c2: "#8bf7ff",
      items: [["🧭", "Old Compass"], ["🗺️", "Torn Map"], ["🐚", "Singing Shell"], ["🔭", "Spyglass"], ["🗝️", "Rusty Key"], ["💎", "Sea Crystal"],
        ["🪶", "Parrot Feather"], ["⚓", "Tiny Anchor"], ["🏺", "Clay Jar"], ["📜", "Captain's Note"], ["🦀", "Golden Crab"], ["🍾", "Message in a Bottle"],
        ["🪸", "Coral Charm"], ["🐢", "Turtle Token"], ["🌴", "Coconut Lamp"], ["🦑", "Ink Pearl"]] },
    mars: { name: "Mission to Mars", goal: "Mars Base", hero: "🚀", av: "👩‍🚀", c: "#ff8a3d", c2: "#ffd36a",
      items: [["🛰️", "Lost Satellite"], ["☄️", "Comet Dust"], ["🔋", "Power Cell"], ["🧪", "Soil Sample"], ["🌑", "Moon Rock"], ["📡", "Deep Signal"],
        ["🧲", "Space Magnet"], ["🔩", "Rocket Bolt"], ["🌌", "Star Chart"], ["🪐", "Ring Fragment"], ["🔭", "Pocket Telescope"], ["🧊", "Ice Core"],
        ["⚙️", "Rover Gear"], ["🎛️", "Control Chip"], ["🧑‍🚀", "Mission Patch"], ["🌠", "Shooting Star"]] }
  };
  const themeFor = age => age <= 7 ? "drag" : age <= 9 ? "isl" : "mars";
  const dailyFor = age => DAILY[Math.max(6, Math.min(12, age))];
  const todayISO = d => { d = d || new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  const clampInt = (x, a, b) => Math.max(a, Math.min(b, Math.round(Number(x) || 0)));

  function newState() { return { game: GAME, v: 1, active: null, kids: [] }; }

  function newKid(o) {
    const age = clampInt(o.age, 6, 12);
    const mode = o.mode === "book" ? "book" : "reads";
    const pages = clampInt(o.pages, 1, 3000);
    const start = clampInt(o.start || 1, 1, pages);
    return {
      id: "k" + Date.now().toString(36) + Math.floor(Math.random() * 1e4),
      name: String(o.name || "Explorer").trim().slice(0, 16) || "Explorer",
      age, theme: o.theme || themeFor(age),
      prize: String(o.prize || "").trim().slice(0, 40) || "A surprise",
      mode, target: mode === "reads" ? clampInt(o.target || 30, 1, 365) : 0,
      daily: clampInt(o.daily || dailyFor(age), 1, 200),
      book: { title: String(o.title || "").trim().slice(0, 50) || "My book", pages, start, page: start - 1 },
      books: [], reads: [], treasures: [], chests: [], passed: [], used: [], passes: [], perks: [], done: false, created: todayISO()
    };
  }

  // ---------- progress ----------
  function bookPagesTotal(k) { return k.book.pages - k.book.start + 1; }
  function bookPagesRead(k) { return k.book.page - k.book.start + 1; }
  function progress(k) {
    if (k.mode === "book") return Math.max(0, Math.min(1, bookPagesRead(k) / bookPagesTotal(k)));
    return Math.max(0, Math.min(1, k.reads.length / k.target));
  }
  function left(k) { // what is left until the prize, in the quest's own unit
    if (k.mode === "book") return { n: k.book.pages - k.book.page, unit: "pages" };
    return { n: Math.max(0, k.target - k.reads.length), unit: "readings" };
  }
  function nextChest(k) {
    const at = chestAt(k);
    for (let i = 0; i < at.length; i++) {
      if (k.chests.indexOf(i) > -1 || (k.passed || []).indexOf(i) > -1) continue;
      if (k.mode === "book") {
        const need = Math.ceil(at[i] * bookPagesTotal(k)) - bookPagesRead(k);
        return { i, n: Math.max(1, need), unit: "pages" };
      }
      const need = Math.ceil(at[i] * k.target) - k.reads.length;
      return { i, n: Math.max(1, need), unit: "readings" };
    }
    return null;
  }
  function hasPass(k, t) { return (k.passes || []).indexOf(t) > -1; }
  function goalToday(k) { return hasPass(k, "half") ? Math.max(1, Math.ceil(k.daily / 2)) : k.daily; }
  function todayTarget(k) {
    const from = k.book.page + 1;
    return { from, to: Math.min(k.book.pages, k.book.page + goalToday(k)) };
  }
  // ---------- chest rewards: the child picks one of 3 ----------
  const REWARDS = {
    half: { ic: "🌙", t: "Half-pages pass", d: "Next time you only read half your pages." },
    q: { ic: "🤫", t: "Question pass", d: "Next time: one question less from your grown-up." },
    prize: { ic: "🎁", t: "Prize extra", d: "Choose one small extra for your prize, like the snack, the day or who comes. Your grown-up says OK." },
    den: { ic: "🏕️", t: "Reading den", d: "Next time read wherever you like: a blanket fort, outside, in a big chair." },
    buddy: { ic: "🤝", t: "Reading buddy", d: "Next time a grown-up reads every other page with you." }
  };
  function chestOffer(k, i) { // always 3 different cards, the prize extra is always one of them
    const pool = ["half", "q", "den", "buddy"], seed = (k.id.length * 7 + i * 13 + k.reads.length) % pool.length;
    return ["prize", pool[seed], pool[(seed + 1 + (i % 3)) % pool.length]].filter((x, j, a) => a.indexOf(x) === j).slice(0, 3);
  }
  function takeReward(k, type, chest) {
    if (!REWARDS[type]) return;
    if (type === "prize") k.perks.push({ chest, d: todayISO() }); else k.passes.push(type);
    const r = k.reads[k.reads.length - 1]; if (r) (r.got = r.got || []).push(type);
  }
  function pagesTotalRead(k) { return k.reads.reduce((s, r) => s + (r.to - r.from + 1), 0); }
  function readToday(k, iso) { iso = iso || todayISO(); return k.reads.filter(r => r.d === iso).length; }

  // ---------- a reading ----------
  // check(k, toPage) -> {ok} | {err:'same'} | {err:'over', max} ; the UI asks before calling log() for 'over'
  function checkPage(k, to) {
    to = Math.floor(Number(to));
    if (!isFinite(to) || to <= k.book.page) return { err: "same", min: k.book.page + 1 };
    if (to > k.book.pages) return { err: "over", max: k.book.pages };
    return { ok: true };
  }
  // log(k, toPage, rate) rate: 'star' | 'good' | 'reread'. Returns rewards.
  function log(k, to, rate, iso) {
    const c = checkPage(k, to);
    if (!c.ok) throw new Error("bad page " + to);
    const from = k.book.page + 1;
    const goalWas = goalToday(k);
    k.book.page = Math.floor(to);
    const r = { d: iso || todayISO(), from, to: k.book.page, rate, book: k.books.length, t: null, c: [], used: [] };
    k.passes = k.passes || []; k.perks = k.perks || [];
    ["half", "q", "den", "buddy"].forEach(t => { const j = k.passes.indexOf(t); if (j > -1) { k.passes.splice(j, 1); r.used.push(t); } });
    k.reads.push(r);
    if (rate === "star") {
      const it = THEMES[k.theme].items;
      r.t = k.treasures.length % it.length;
      k.treasures.push(r.t);
    }
    const f = progress(k);
    // at most one chest per reading, and only after MIN_GAP readings since the start or the last chest; others are passed, not opened
    k.passed = k.passed || []; r.p = [];
    const lastAt = k.reads.reduce((a, x, j) => (x.c && x.c.length ? j + 1 : a), 0); // reading number of the last opened chest (0 = start)
    let opened = false;
    chestAt(k).forEach((th, i) => {
      if (f < th - 1e-9 || k.chests.indexOf(i) > -1 || k.passed.indexOf(i) > -1) return;
      if (!opened && !(k.mode === "book" && f >= 1) && k.reads.length - lastAt >= MIN_GAP) { k.chests.push(i); r.c.push(i); opened = true; }
      else { k.passed.push(i); r.p.push(i); }
    });
    if (k.mode === "book" ? k.book.page >= k.book.pages : k.reads.length >= k.target) k.done = true;
    const bookDone = k.book.page >= k.book.pages;
    return { treasure: r.t, chests: r.c, done: k.done, bookDone: bookDone && !k.done, pages: r.to - r.from + 1, goal: goalWas };
  }
  function undo(k) {
    const r = k.reads.pop();
    if (!r) return false;
    if (r.t !== null) k.treasures.pop();
    (r.used || []).forEach(t => k.passes.push(t));
    if (r.got) r.got.forEach(g => { if (g === "prize") k.perks.pop(); else { const j = k.passes.lastIndexOf(g); if (j > -1) k.passes.splice(j, 1); } });
    r.c.forEach(i => { const j = k.chests.indexOf(i); if (j > -1) k.chests.splice(j, 1); });
    (r.p || []).forEach(i => { const j = k.passed.indexOf(i); if (j > -1) k.passed.splice(j, 1); });
    if (r.book !== k.books.length) { // that reading finished the previous book: bring it back
      const b = k.books.pop(); k.book = { title: b.title, pages: b.pages, start: b.start, page: r.from - 1 };
    } else k.book.page = r.from - 1;
    k.done = false;
    return true;
  }
  // reads mode: next book once a book is finished (or swap a book early, the reading count stays)
  function newBook(k, title, pages, start) {
    pages = clampInt(pages, 1, 3000); start = clampInt(start || 1, 1, pages);
    k.books.push({ title: k.book.title, pages: k.book.pages, start: k.book.start, endPage: k.book.page });
    k.book = { title: String(title || "").trim().slice(0, 50) || "My book", pages, start, page: start - 1 };
    if (k.mode === "book") { k.done = false; k.chests = []; k.passed = []; k.chestAt = null; }
  }
  function chestAt(k) { // fixed when the quest (or, in book mode, the book) starts, so the map never jumps
    if (!k.chestAt) k.chestAt = chestPlan(plannedReads(k));
    return k.chestAt;
  }
  function replan(k) { if (!k.chests.length && !(k.passed || []).length) k.chestAt = chestPlan(plannedReads(k)); }
  function setPages(k, pages) { // fix the page count; never below what is already read
    k.book.pages = clampInt(pages, Math.max(k.book.page, k.book.start), 3000);
    if (k.mode === "book") k.done = k.book.page >= k.book.pages;
    replan(k);
  }
  function setTarget(k, n) { if (k.mode !== "reads") return; k.target = clampInt(n, Math.max(1, k.reads.length), 365); k.done = k.reads.length >= k.target; replan(k); }

  // ---------- questions ----------
  function pickQuestions(k, Qmod) {
    const band = Qmod.bandFor(k.age), pool = Qmod.Q[band], n = Math.max(0, Qmod.perCheck(k.age) - (hasPass(k, "q") ? 1 : 0));
    k.used = (k.used || []).filter(i => i < pool.length);
    if (k.used.length + n > pool.length) k.used = [];
    const free = pool.map((_, i) => i).filter(i => k.used.indexOf(i) < 0);
    const out = [];
    for (let j = 0; j < n; j++) { const i = free.splice(Math.floor(Math.random() * free.length), 1)[0]; out.push(i); }
    return out.map(i => ({ i, q: pool[i] }));
  }
  function markUsed(k, picks) { picks.forEach(p => { if (k.used.indexOf(p.i) < 0) k.used.push(p.i); }); }

  const API = { GAME, DAILY, CHESTS, MIN_GAP, chestPlan, chestAt, replan, plannedReads, THEMES, themeFor, dailyFor, todayISO, newState, newKid, progress, left, nextChest, todayTarget,
    pagesTotalRead, readToday, REWARDS, chestOffer, takeReward, hasPass, goalToday, checkPage, log, undo, newBook, setPages, setTarget, pickQuestions, markUsed, bookPagesTotal, bookPagesRead };
  g.RQ = API;
  if (typeof module !== "undefined") module.exports = API;
})(typeof window !== "undefined" ? window : globalThis);
