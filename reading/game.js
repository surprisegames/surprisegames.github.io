/* Reading Expedition: screens and taps. Logic lives in rq-engine.js. */
(function () {
  "use strict";
  const A = window.SSApp, R = window.RQ, QM = window.RQ_Q, SC = window.RQScene;
  const $ = s => document.querySelector(s), $$ = s => Array.from(document.querySelectorAll(s));
  const KEY = "sg-reading-expedition";
  let S = A.store.get(KEY);
  if (!S || S.game !== R.GAME || !Array.isArray(S.kids)) S = R.newState();
  const save = () => A.store.set(KEY, S);
  const kid = () => S.kids.find(k => k.id === S.active) || null;
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const plural = (n, one, many) => n + " " + (n === 1 ? one : many);
  const CH = (w, id) => `<svg class="chI" width="${w}" height="${w}" viewBox="-17 -21 34 34" aria-hidden="true"><defs><linearGradient id="cb${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9873a"/><stop offset="1" stop-color="#7a3d14"/></linearGradient><linearGradient id="ct${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f2a65a"/><stop offset="1" stop-color="#a5561e"/></linearGradient></defs><rect x="-14" y="-6" width="28" height="16" rx="3" fill="url(#cb${id})"/><path d="M-14 -6 Q0 -19 14 -6Z" fill="url(#ct${id})"/><rect x="-14" y="-2" width="28" height="3" fill="#ffd36a"/><rect x="-3.5" y="-4.5" width="7" height="8" rx="1.6" fill="#fff2a8"/></svg>`;
  const PRIZE_ICONS = ["🎁", "🎬", "🍕", "🍦", "🎮", "🧸", "⚽", "🎨", "🏊", "🎳", "🛹", "📚", "🦖", "🎢", "🍿", "🧁", "🏕️", "🎟️"];

  // ---------- views ----------
  let cur = null;
  function show(id) {
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    $$(".view").forEach(v => v.hidden = v.id !== id);
    if (cur !== id) { window.scrollTo(0, 0); requestAnimationFrame(() => window.scrollTo(0, 0)); setTimeout(() => window.scrollTo(0, 0), 250); }
    cur = id;
    const k = kid();
    document.body.className = "t-" + ((k && id !== "s1") ? k.theme : draft.theme || "isl");
  }
  function openSheet(id) { $("#" + id).hidden = false; document.body.classList.add("lock"); }
  function closeSheet(id) { $("#" + id).hidden = true; if (!$$(".sheet").some(s => !s.hidden)) document.body.classList.remove("lock"); }
  $$(".sheet").forEach(s => s.addEventListener("click", e => { if (e.target === s) closeSheet(s.id); }));

  // ---------- setup ----------
  let draft = {};
  function newDraft(base) {
    draft = { name: base ? base.name : "", age: base ? base.age : 8, theme: base ? base.theme : "isl", themeSet: !!base,
      prize: "", icon: "🎁", mode: "reads", target: 30, own: false, daily: base ? base.daily : R.dailyFor(base ? base.age : 8), keepId: base ? base.id : null, history: base ? (base.history || []) : [] };
  }
  function renderS1() {
    $("#nameIn").value = draft.name;
    $("#ageChips").innerHTML = [6, 7, 8, 9, 10, 11, 12].map(a => `<button role="radio" aria-checked="${a === draft.age}" data-a="${a}">${a}</button>`).join("");
    const T = R.THEMES;
    $("#themeTiles").innerHTML = ["drag", "isl", "mars"].map(t => `<button class="tl" role="radio" aria-checked="${t === draft.theme}" data-t="${t}" style="background:linear-gradient(${t === "drag" ? "#2a1050,#120a2e" : t === "isl" ? "#0b6f6a,#04131f" : "#4a1e10,#05060f"})"><span aria-hidden="true">${T[t].hero}</span>${T[t].name}</button>`).join("");
    document.body.className = "t-" + draft.theme;
  }
  $("#ageChips").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; draft.age = +b.dataset.a; if (!draft.themeSet) draft.theme = R.themeFor(draft.age); draft.daily = R.dailyFor(draft.age); draft.name = $("#nameIn").value; renderS1(); });
  $("#themeTiles").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; draft.theme = b.dataset.t; draft.themeSet = true; draft.name = $("#nameIn").value; renderS1(); });
  $("#s1Next").onclick = () => {
    draft.name = $("#nameIn").value.trim();
    if (!draft.name) { err("#s1Err", "Type the explorer's name."); $("#nameIn").focus(); return; }
    err("#s1Err"); renderS2(); show("s2");
  };
  $("#s1Back").onclick = () => kid() ? goHome() : show("welcome");

  function renderS2() {
    $("#prizeIn").value = draft.prize; $("#prizeIcon").textContent = draft.icon;
    $("#modeBook").setAttribute("aria-pressed", draft.mode === "book");
    $("#modeReads").setAttribute("aria-pressed", draft.mode === "reads");
    $("#readsChips").innerHTML = [20, 30, 50].map(n => `<button role="radio" aria-checked="${draft.mode === "reads" && !draft.own && draft.target === n}" data-n="${n}">${n}</button>`).join("") + `<button role="radio" aria-checked="${draft.mode === "reads" && draft.own}" data-n="own">Own</button>`;
    $("#ownRow").hidden = !(draft.mode === "reads" && draft.own);
    $("#dailyLbl").textContent = "DAILY GOAL (SUGGESTED FOR AGE " + draft.age + ")";
    $("#dIn").value = draft.daily;
  }
  $("#prizeIcon").onclick = () => {
    const L = $("#iconList"); L.hidden = !L.hidden;
    L.innerHTML = PRIZE_ICONS.map(i => `<button class="${i === draft.icon ? "on" : ""}" data-i="${i}">${i}</button>`).join("");
  };
  $("#iconList").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; draft.icon = b.dataset.i; $("#prizeIcon").textContent = draft.icon; $("#iconList").hidden = true; });
  $("#modeBook").onclick = () => { draft.prize = $("#prizeIn").value; draft.mode = "book"; renderS2(); };
  $("#modeReads").addEventListener("click", e => {
    draft.prize = $("#prizeIn").value;
    if (e.target.closest("#ownRow")) return;
    draft.mode = "reads";
    const b = e.target.closest("button");
    if (b && b.dataset.n === "own") draft.own = true;
    else if (b && b.dataset.n) { draft.own = false; draft.target = +b.dataset.n; }
    renderS2();
    if (draft.own) $("#ownIn").focus();
  });
  $("#modeReads").addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && e.target.id === "modeReads") { e.preventDefault(); draft.mode = "reads"; renderS2(); } });
  const clampD = v => Math.max(1, Math.min(200, Math.round(Number(v) || 1)));
  $("#dMinus").onclick = () => { draft.prize = $("#prizeIn").value; draft.daily = clampD(Number($("#dIn").value) - 1); $("#dIn").value = draft.daily; };
  $("#dPlus").onclick = () => { draft.prize = $("#prizeIn").value; draft.daily = clampD(Number($("#dIn").value) + 1); $("#dIn").value = draft.daily; };
  $("#dIn").addEventListener("change", () => { draft.daily = clampD($("#dIn").value); $("#dIn").value = draft.daily; });
  $("#s2Next").onclick = () => {
    draft.prize = $("#prizeIn").value.trim(); draft.daily = clampD($("#dIn").value);
    if (!draft.prize) { err("#s2Err", "Write the prize, for example: Cinema with Dad."); $("#prizeIn").focus(); return; }
    if (draft.mode === "reads" && draft.own) {
      const n = Math.round(Number($("#ownIn").value));
      if (!(n >= 1 && n <= 365)) { err("#s2Err", "Choose between 1 and 365 readings."); return; }
      draft.target = n;
    }
    err("#s2Err"); s3Mode = "new"; renderS3(); show("s3");
  };
  $("#s2Back").onclick = () => { draft.prize = $("#prizeIn").value; renderS1(); show("s1"); };

  // book approval
  const CHECKS = {
    young: ["Mostly words to read, not just pictures", "Your child can read most words alone, with a few tricky ones", "Not a book they already know by heart"],
    mid: ["Normal size text, not big picture‑book letters", "A few new or harder words on most pages", "A real story with chapters, or a proper non‑fiction book (usually 80–250 pages)"],
    old: ["Normal size text, no big picture‑book letters", "Some new or harder words on most pages", "A longer story or non‑fiction book (usually 150–400 pages)"]
  };
  let s3Mode = "new", ticks = [false, false, false];
  function renderS3() {
    const age = s3Mode === "new" ? draft.age : kid().age;
    const band = QM.bandFor(age);
    ticks = [false, false, false];
    $("#s3Kick").textContent = "FOR THE GROWN-UP";
    $("#s3Title").textContent = s3Mode === "new" ? "Approve the book" : "Approve the next book";
    $("#s3Lead").hidden = s3Mode === "new";
    if (s3Mode === "next") $("#s3Lead").textContent = "Great work finishing the book! Pick the next one. The expedition and the prize carry on.";
    if (s3Mode === "swap") { $("#s3Lead").hidden = false; $("#s3Lead").textContent = "Switching books keeps the prize" + (kid().mode === "reads" ? " and every reading so far." : ". The map starts again with the new book."); }
    $("#titleIn").value = ""; $("#pagesIn").value = ""; $("#startIn").value = 1;
    $("#checks").innerHTML = `<div class="ttl">RIGHT FOR AGE ${age}?</div>` + CHECKS[band].map((t, i) => `<button class="chk" role="checkbox" aria-checked="false" data-i="${i}"><i>✓</i>${t}</button>`).join("");
    $("#s3Note").textContent = "Tick all three, or use the link below if you're happy with an easier or shorter book this time.";
    err("#s3Err");
  }
  $("#checks").addEventListener("click", e => { const b = e.target.closest(".chk"); if (!b) return; const i = +b.dataset.i; ticks[i] = !ticks[i]; b.setAttribute("aria-checked", ticks[i]); });
  function bookInput() {
    const title = $("#titleIn").value.trim(), pages = Math.round(Number($("#pagesIn").value)), start = Math.round(Number($("#startIn").value) || 1);
    $$("#s3 .fld").forEach(x => x.classList.remove("bad")); err("#s3Err"); err("#s3FErr");
    if (!title) return bad("#titleIn", "First type the book's title here.");
    if (!(pages >= 1 && pages <= 3000)) return bad("#pagesIn", "Type how many pages the book has (look at the last page number).");
    if (!(start >= 1 && start <= pages)) return bad("#startIn", "The start page must be between 1 and " + pages + ".");
    return { title, pages, start };
  }
  function approve(force) {
    const b = bookInput(); if (!b) return;
    if (!force && ticks.some(t => !t)) { err("#s3Err", "Tick all three boxes to approve, or tap “This book is right for us anyway”."); $("#checks").scrollIntoView({ block: "center" }); return; }
    err("#s3Err");
    if (s3Mode === "new") {
      const k = R.newKid({ name: draft.name, age: draft.age, prize: draft.prize, mode: draft.mode, target: draft.target, daily: draft.daily, title: b.title, pages: b.pages, start: b.start, theme: draft.theme });
      k.icon = draft.icon; k.history = draft.history;
      if (draft.keepId) { k.id = draft.keepId; S.kids = S.kids.filter(x => x.id !== draft.keepId); }
      S.kids.push(k); S.active = k.id; save(); goHome();
      A.toast("Expedition started. Good luck, " + k.name + "!");
    } else {
      const k = kid(); R.newBook(k, b.title, b.pages, b.start); save(); goHome();
      A.toast("New book: " + b.title);
    }
  }
  $("#s3Go").onclick = () => approve(false);
  $("#s3Anyway").onclick = () => approve(true);
  $("#s3Back").onclick = () => { if (s3Mode === "new") { renderS2(); show("s2"); } else goHome(); };

  function bad(sel, msg) {
    const f = $(sel); f.classList.add("bad"); err("#s3FErr", msg);
    f.scrollIntoView({ block: "center", behavior: reduced() ? "auto" : "smooth" }); setTimeout(() => f.focus({ preventScroll: true }), 300);
    return null;
  }
  function err(sel, msg) { const e = $(sel); if (!msg) { e.hidden = true; return; } e.textContent = msg; e.hidden = false; }

  // ---------- home ----------
  function passChips(k) { return (k.passes || []).map(t => { const w = R.REWARDS[t]; return `<span>${w.ic} ${w.t}</span>`; }).join(""); }
  function goHome() {
    const k = kid();
    if (!k) { show("welcome"); return; }
    if (k.done && !finishAfter) { renderFinish(true); show("finish"); return; }
    renderHome(); show("home");
  }
  function renderHome() {
    const k = kid(), T = R.THEMES[k.theme];
    $("#avBtn").textContent = T.av; $("#hName").textContent = k.name; $("#hWorld").textContent = T.name.toUpperCase();
    $("#trBtn").innerHTML = "⭐ " + k.treasures.length;
    $("#hPrizeIc").textContent = k.icon || "🎁"; $("#hPrize").textContent = k.prize;
    const pk = (k.perks || []).length; $("#hPerk").hidden = !pk; $("#hPerk").textContent = "+ " + plural(pk, "prize extra", "prize extras") + " won: you choose " + (pk === 1 ? "one small extra" : pk + " small extras");
    $("#hPasses").hidden = !(k.passes || []).length; $("#hPasses").innerHTML = passChips(k);
    const f = R.progress(k), L = R.left(k);
    if (k.mode === "reads") {
      $("#hCount").textContent = k.reads.length; $("#hUnit").textContent = "/ " + k.target + " readings";
      $("#hBook").textContent = "📗 " + k.book.title + " · p. " + Math.max(k.book.page, k.book.start - 1) + " / " + k.book.pages;
    } else {
      $("#hCount").textContent = "p. " + Math.max(k.book.page, 0); $("#hUnit").textContent = "/ " + k.book.pages;
      $("#hBook").textContent = "📗 " + k.book.title + " · " + Math.round(f * 100) + "% read";
    }
    $("#hLeft").textContent = L.n + " to go";
    $("#hBar").style.width = Math.round(f * 100) + "%";
    const nc = R.nextChest(k);
    $("#hChest").innerHTML = nc ? CH(18, "h") + ` next chest in <b>${nc.n}</b> ${nc.unit === "pages" ? (nc.n === 1 ? "page" : "pages") : (nc.n === 1 ? "reading" : "readings")}` : (R.chestAt(k).length ? CH(18, "h") + " " + plural(k.chests.length, "chest", "chests") + " opened" : "🏁 short expedition: no chests");
    $("#hPrizeIn").innerHTML = `🎁 prize in <b>${L.n}</b> ${L.unit === "pages" ? (L.n === 1 ? "page" : "pages") : (L.n === 1 ? "reading" : "readings")}`;
    const bookOver = k.book.page >= k.book.pages;
    if (bookOver) $("#readBtn").innerHTML = "📗 Add the next book<small>This one is finished. Well done!</small>";
    else { const t = R.todayTarget(k); $("#readBtn").innerHTML = `📖 Start reading<small>Today: ${plural(R.goalToday(k), "page", "pages")} · p. ${t.from} → ${t.to}</small>`; }
    const fromV = animFrom; animFrom = null;
    if (k.done) { $("#readBtn").innerHTML = "🏁 You reached the prize!"; $("#readBtn").disabled = true; } else $("#readBtn").disabled = false;
    drawMap(k, f, fromV, finishAfter ? () => { finishAfter = false; renderFinish(false); show("finish"); } : null);
    const hint = A.installHint("rq"); if (hint && !$("main .banner")) $("main").insertBefore(hint, $("#home"));
  }
  let animFrom = null, finishAfter = false;
  const reduced = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function drawMap(k, f, from, onDone) {
    const th = k.theme, pts = SC.pathPts(th), d = SC.sm(pts), T = R.THEMES[th], c = T.c, CA = R.chestAt(k);
    const box = $("#map");
    box.innerHTML = SC.scene(th) + `<svg viewBox="0 138 284 404" preserveAspectRatio="xMidYMid meet" aria-label="Map: ${Math.round(f * 100)} percent of the expedition done"><path id="mp" d="${d}" fill="none" stroke="${c}" stroke-width="1.6" opacity=".4" stroke-dasharray="4 6"/><g id="mg"></g><g id="mm"></g></svg>`;
    const p = box.querySelector("#mp"), L = p.getTotalLength(), g = box.querySelector("#mg"), mm = box.querySelector("#mm");
    const at = t => p.getPointAtLength(Math.max(0, Math.min(1, t)) * L);   // the route runs start (bottom) -> goal
    let s = `<path id="mGlow" d="${d}" fill="none" stroke="${c}" stroke-width="10" stroke-linecap="round" opacity=".5" filter="url(#bl2)"/><path id="mLine" d="${d}" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>`;
    const dots = [];
    for (let i = 1; i < 10; i++) { const t = i / 10; if (CA.some(x => Math.abs(x - t) < .06)) continue; const q = at(t); dots.push(t); s += `<circle class="dot" data-t="${t}" cx="${q.x}" cy="${q.y}" r="4" fill="none" stroke="${c}" stroke-width="2"/>`; }
    CA.forEach((t, i) => { const q = at(t), open = k.chests.indexOf(i) > -1, gone = (k.passed || []).indexOf(i) > -1;
      s += `<g opacity="${gone ? .35 : 1}">${SC.chest(q.x, q.y - 4, .95)}</g>`; if (open) s += `<text x="${q.x + 11}" y="${q.y - 12}" font-size="11">✅</text>`; });
    const gq = at(1);
    s += `<g transform="translate(${Math.min(240, gq.x + 46)},${gq.y - 4})"><rect x="-34" y="-11" width="68" height="21" rx="10.5" fill="#0a0f1acc" stroke="${c}"/><text x="0" y="4" font-size="10.5" font-weight="800" fill="#fff" text-anchor="middle" letter-spacing="1">${esc(k.icon || "🎁")} PRIZE</text></g>`;
    g.innerHTML = s;
    const glow = g.querySelector("#mGlow"), line = g.querySelector("#mLine"), dEls = Array.from(g.querySelectorAll(".dot"));
    function paint(v) {
      const da = (v * L).toFixed(1) + " " + (L + 1).toFixed(1);
      glow.setAttribute("stroke-dasharray", da); line.setAttribute("stroke-dasharray", da);
      dEls.forEach(el => { const on = v >= +el.dataset.t - 1e-9; el.setAttribute("r", on ? 5.5 : 4); el.setAttribute("fill", on ? "#fff" : "none"); });
      const m = at(v);
      mm.innerHTML = `<circle cx="${m.x}" cy="${m.y - 6}" r="26" fill="${c}" opacity=".35" filter="url(#bl)"/><circle cx="${m.x}" cy="${m.y - 6}" r="19" fill="#0a0f1acc" stroke="${c}" stroke-width="2"/><text x="${m.x}" y="${m.y + 2}" font-size="21" text-anchor="middle">${T.hero}</text>`;
    }
    if (from === null || from === undefined || from >= f || reduced()) { paint(f); if (onDone) setTimeout(onDone, 400); return; }
    // move the explorer along the route: longer jumps take a little longer, never more than 3 s
    const dur = Math.min(3000, 900 + (f - from) * 3000), t0 = performance.now();
    paint(from);
    (function step(now) {
      const x = Math.min(1, (now - t0) / dur), e = x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
      paint(from + (f - from) * e);
      if (x < 1) requestAnimationFrame(step); else if (onDone) setTimeout(onDone, 700);
    })(t0);
  }
  $("#readBtn").onclick = () => {
    const k = kid();
    if (k.book.page >= k.book.pages) { s3Mode = "next"; renderS3(); show("s3"); return; }
    const t = R.todayTarget(k);
    $("#rWho").textContent = k.name + " is reading";
    $("#rTarget").textContent = "p. " + t.to;
    $("#rFrom").textContent = "start on p. " + t.from;
    $("#rTip").innerHTML = `Put the phone down and read your book.<br>Come back when you reach <b>page ${t.to}</b> or more.`;
    $("#rPasses").hidden = !(k.passes || []).length; $("#rPasses").innerHTML = passChips(k);
    show("read");
  };
  $("#rLater").onclick = goHome;
  $("#avBtn").onclick = openKids;
  $("#trBtn").onclick = () => { renderTreasures(); openSheet("trSheet"); };

  // ---------- page entry ----------
  let typed = "", pendingTo = 0;
  $("#pad").innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9, "⌫", 0, "✓"].map(k => `<button data-k="${k}" class="${k === "✓" ? "ok" : ""}" aria-label="${k === "⌫" ? "Delete" : k === "✓" ? "Done" : k}">${k}</button>`).join("");
  $("#rDone").onclick = () => { typed = ""; renderPage(); show("page"); };
  function renderPage() {
    const k = kid(), t = R.todayTarget(k);
    $("#pOut").textContent = typed || " ";
    const n = typed ? Number(typed) - k.book.page : 0, gl = R.goalToday(k);
    $("#pInfo").innerHTML = typed && n > 0 ? `<span>📄 <b>${plural(n, "page", "pages")}</b> today</span><span class="${n >= k.daily ? "ok" : ""}">${n >= gl ? "Goal " + gl + " ✓" + (n > gl ? " +" + (n - gl) + " bonus" : "") : "Goal " + gl + " · still counts"}</span>` : `<span>You started on page <b>${t.from}</b></span><span>Goal: p. ${t.to}</span>`;
    $("#pNote").textContent = "Finished the book? Type the last page (" + k.book.pages + ").";
    err("#pErr");
  }
  $("#pad").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return; const v = b.dataset.k;
    if (v === "⌫") typed = typed.slice(0, -1);
    else if (v === "✓") return submitPage();
    else if (typed.length < 4) typed = (typed + v).replace(/^0+/, "");
    renderPage();
  });
  document.addEventListener("keydown", e => {
    if (cur !== "page" || $$(".sheet").some(s => !s.hidden)) return;
    if (/^[0-9]$/.test(e.key) && typed.length < 4) { typed = (typed + e.key).replace(/^0+/, ""); renderPage(); }
    else if (e.key === "Backspace") { typed = typed.slice(0, -1); renderPage(); }
    else if (e.key === "Enter") submitPage();
  });
  function submitPage() {
    const k = kid(), to = Number(typed);
    const c = R.checkPage(k, to);
    if (c.err === "same") { err("#pErr", "Type the page you stopped on. It's after page " + k.book.page + "."); return; }
    if (c.err === "over") {
      $("#oTitle").textContent = "Page " + to + "? The book has " + k.book.pages + " pages.";
      $("#oText").textContent = "Did you finish the book, or does it have more pages than we wrote down?";
      $("#oEnd").textContent = "✓ I finished the book (page " + k.book.pages + ")";
      $("#oMore").textContent = "The book has " + to + " pages, fix it";
      pendingTo = to; openSheet("overSheet"); return;
    }
    pendingTo = to; toCheck();
  }
  $("#oEnd").onclick = () => { closeSheet("overSheet"); pendingTo = kid().book.pages; toCheck(); };
  $("#oMore").onclick = () => { closeSheet("overSheet"); R.setPages(kid(), pendingTo); save(); toCheck(); };
  $("#oCancel").onclick = () => closeSheet("overSheet");
  $("#pBack").onclick = () => show("read");

  // ---------- explorer check ----------
  let picks = [];
  function toCheck() {
    const k = kid();
    picks = R.pickQuestions(k, QM);
    $("#cAsk").textContent = "Ask " + k.name + " out loud";
    $("#qList").innerHTML = picks.map((p, i) => `<div class="glass q"><small>${picks.length > 1 ? "QUESTION " + (i + 1) : "QUESTION"}</small>${esc(p.q)}</div>`).join("");
    $("#cHow").textContent = "HOW DID " + k.name.toUpperCase() + " DO?";
    const none = !picks.length;
    $("#cPass").hidden = !none; $("#cSkip").hidden = !none; $("#rate").hidden = none; $("#cHow").hidden = none; $("#cNote").hidden = none;
    $("#cAsk").textContent = none ? "Well done, " + k.name + "!" : "Ask " + k.name + " out loud";
    $("#cNote").textContent = "Every answer moves " + k.name + " forward. A great answer also finds a treasure.";
    show("check");
  }
  $("#cBack").onclick = () => { renderPage(); show("page"); };
  $("#rate").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return; const r = b.dataset.r, k = kid();
    R.markUsed(k, picks);
    if (r === "reread") { $("#rrQ").textContent = QM.REREAD; show("reread"); return; }
    finishReading(r);
  });
  $("#rrDone").onclick = () => finishReading("reread");
  $("#cSkip").onclick = () => finishReading("good");

  // ---------- rewards ----------
  let queue = [];
  function finishReading(rate) {
    const k = kid(); animFrom = R.progress(k);
    const res = R.log(k, pendingTo, rate); save();
    queue = [];
    if (res.treasure !== null && res.treasure !== undefined) queue.push({ t: "treasure", i: res.treasure });
    res.chests.forEach(i => queue.push({ t: "chest", i }));
    if (res.done) queue.push({ t: "done" });
    else if (res.bookDone) queue.push({ t: "book" });
    if (!queue.length) { goHome(); A.toast(res.pages >= res.goal ? "Reading saved. Goal reached! 👏" : "Reading saved. Every page counts!"); return; }
    nextReward();
  }
  function nextReward() {
    const k = kid(), it = queue.shift();
    if (!it) { goHome(); return; }
    if (it.t === "done") { finishAfter = true; goHome(); return; }
    if (it.t === "book") { s3Mode = "next"; renderS3(); show("s3"); return; }
    const L = R.left(k), T = R.THEMES[k.theme];
    $("#wPick").hidden = true; $("#wNext").hidden = false; $("#reward").classList.remove("picking");
    if (it.t === "treasure") {
      const [ic, nm] = T.items[it.i];
      $("#wKick").textContent = "GREAT ANSWERS · TREASURE " + k.treasures.length;
      $("#wTitle").textContent = "You found the " + nm + "!";
      $("#wIc").textContent = ic;
      $("#wText").innerHTML = `It's in your collection now (⭐ ${k.treasures.length}).<br><b>${L.n}</b> ${L.unit} to: ${esc(k.prize)}`;
    } else {
      const nC = R.chestAt(k).length, fr = R.chestAt(k)[it.i];
      $("#wKick").textContent = "BIG CHEST " + (it.i + 1) + " OF " + nC;
      $("#wTitle").textContent = "You reached a big chest!";
      $("#wIc").innerHTML = CH(120, "w");
      const offer = R.chestOffer(k, it.i);
      $("#wPick").hidden = false; $("#wNext").hidden = true; $("#reward").classList.add("picking");
      $("#wText").innerHTML = (fr < .4 ? "A great start!" : fr < .6 ? "Halfway there!" : "Only the last part left!") + ` <b>${L.n}</b> ${L.unit} to: ${esc(k.prize)}`;
      $("#wPick").innerHTML = `<p class="lbl" style="margin:0 0 2px">PICK ONE REWARD</p>` + offer.map(t => { const w = R.REWARDS[t]; return `<button data-w="${t}"><span class="pi">${w.ic}</span><span><b>${w.t}</b>${w.d}</span></button>`; }).join("");
      $("#wPick").onclick = e => { const b = e.target.closest("button"); if (!b) return; const w = R.REWARDS[b.dataset.w];
        R.takeReward(k, b.dataset.w, it.i); save();
        $("#wPick").hidden = true; $("#wNext").hidden = false; $("#wIc").textContent = w.ic; $("#reward").classList.remove("picking");
        $("#wTitle").textContent = w.t + "!";
        $("#wText").innerHTML = w.d + (b.dataset.w === "prize" ? "<br><b>Tell your grown-up what you choose.</b>" : "<br><b>It's saved for your next reading.</b>") + `<br>${L.n} ${L.unit} to: ${esc(k.prize)}`; };
    }
    const ic = $("#wIc"); ic.style.animation = "none"; void ic.offsetWidth; ic.style.animation = "";
    show("reward");
  }
  $("#wNext").onclick = nextReward;

  // ---------- finish ----------
  function renderFinish(already) {
    const k = kid();
    $("#fKick").textContent = (k.mode === "reads" ? k.target + " / " + k.target + " READINGS" : "LAST PAGE") + " · EXPEDITION COMPLETE";
    $("#fTitle").textContent = "You made it, " + k.name + "!";
    $("#fPrizeTxt").textContent = (k.icon || "🎁") + " " + k.prize;
    $("#fPerks").hidden = !(k.perks || []).length; $("#fPerks").textContent = "+ " + plural((k.perks || []).length, "prize extra", "prize extras") + " won on the way";
    $("#fStats").innerHTML = `<div><b>${R.pagesTotalRead(k)}</b>pages read</div><div><b>${k.reads.length}</b>readings</div><div><b>${k.treasures.length}</b>treasures</div>`;
    const open = !!already;
    if (open) $("#fIc").textContent = k.icon || "🎁"; else $("#fIc").innerHTML = CH(130, "f");
    $("#fOpen").classList.toggle("chestBtn", !open);
    $("#fTap").hidden = open; $("#fPrize").hidden = !open; $("#fStats").hidden = !open; $("#fNew").hidden = !open; $("#fCert").hidden = !open;
  }
  $("#fOpen").onclick = () => {
    const k = kid(); if (!$("#fPrize").hidden) return;
    $("#fIc").textContent = k.icon || "🎁"; $("#fOpen").classList.remove("chestBtn");
    const ic = $("#fIc"); ic.style.animation = "none"; void ic.offsetWidth; ic.style.animation = "";
    $("#fTap").hidden = true; ["#fPrize", "#fStats", "#fNew", "#fCert"].forEach(s => $(s).hidden = false);
    if (navigator.vibrate) try { navigator.vibrate([60, 40, 120]); } catch (e) {}
  };
  $("#fNew").onclick = () => {
    const k = kid();
    const hist = (k.history || []).concat([{ prize: k.prize, pages: R.pagesTotalRead(k), reads: k.reads.length, end: R.todayISO() }]);
    newDraft(Object.assign({}, k, { history: hist }));
    renderS2(); show("s2");
  };
  $("#fCert").onclick = () => {
    const k = kid();
    $("#cert").innerHTML = `<div class="certIn"><p style="letter-spacing:.2em;font-weight:800">READING EXPEDITION · ${esc(R.THEMES[k.theme].name.toUpperCase())}</p><h1>Certificate of Reading</h1><p>This is to say that</p><div class="nm2">${esc(k.name)}</div><p>completed a reading expedition: <b>${R.pagesTotalRead(k)} pages</b> in <b>${k.reads.length} readings</b>, and found <b>${k.treasures.length} treasures</b> on the way.</p><p>Books: ${esc(k.books.map(b => b.title).concat([k.book.title]).join(", "))}</p><p>Prize earned: <b>${esc(k.prize)}</b></p><p style="margin-top:40px">${new Date().toLocaleDateString()} &nbsp;·&nbsp; Signed: ____________________</p><p style="font-size:12px;margin-top:30px">SurpriseGames · Reading Expedition</p></div>`;
    window.print();
  };

  // ---------- sheets ----------
  $("#menuBtn").onclick = () => { const k = kid(); ["#mEdit", "#mUndo", "#mDel", "#mRestart"].forEach(s => $(s).hidden = !k); if (k) $("#mRestart").textContent = "🔄 Start a new expedition for " + k.name; $("#mUndo").hidden = !k || !k.reads.length; openSheet("menuSheet"); };
  $("#mClose").onclick = () => closeSheet("menuSheet");
  $("#mHow").onclick = () => { closeSheet("menuSheet"); openSheet("howSheet"); };
  $("#howBtn").onclick = () => openSheet("howSheet");
  $("#howClose").onclick = () => closeSheet("howSheet");
  $("#mKids").onclick = () => { closeSheet("menuSheet"); openKids(); };
  $("#mRestart").onclick = () => {
    const k = kid(); if (!confirmTap("#mRestart", "Tap again: new expedition for " + k.name + " (this one ends)")) return;
    closeSheet("menuSheet");
    newDraft(Object.assign({}, k, { history: (k.history || []).concat(k.reads.length ? [{ prize: k.prize, pages: R.pagesTotalRead(k), reads: k.reads.length, end: R.todayISO(), stopped: true }] : []) }));
    renderS2(); show("s2");
  };
  $("#mUndo").onclick = () => {
    const k = kid(), r = k.reads[k.reads.length - 1];
    if (!r || !confirmTap("#mUndo", "Tap again to undo the reading of p. " + r.from + "–" + r.to)) return;
    R.undo(k); save(); closeSheet("menuSheet"); goHome(); A.toast("Last reading undone.");
  };
  $("#mDel").onclick = () => {
    const k = kid(); if (!confirmTap("#mDel", "Tap again to delete " + k.name + " and all progress")) return;
    S.kids = S.kids.filter(x => x.id !== k.id); S.active = S.kids.length ? S.kids[0].id : null; save(); closeSheet("menuSheet"); goHome();
  };
  const armed = {};
  function confirmTap(sel, msg) {
    const b = $(sel);
    if (armed[sel] && Date.now() - armed[sel] < 4000) { armed[sel] = 0; b.textContent = b.dataset.t; return true; }
    b.dataset.t = b.dataset.t || b.textContent; armed[sel] = Date.now(); b.textContent = msg;
    setTimeout(() => { if (armed[sel]) { armed[sel] = 0; b.textContent = b.dataset.t; } }, 4000);
    return false;
  }
  $("#mSave").onclick = () => {
    closeSheet("menuSheet");
    A.saveCodeDialog(() => S, obj => { S = obj; save(); goHome(); }, "Reading Expedition")._open(S);
  };

  function openKids() {
    $("#kidList").innerHTML = S.kids.map(k => { const L = R.left(k); return `<button class="kidRow" data-id="${k.id}" aria-current="${k.id === S.active}"><span class="av">${R.THEMES[k.theme].av}</span><span><b>${esc(k.name)}</b><small>${k.done ? "Expedition complete 🏆" : L.n + " " + L.unit + " to: " + esc(k.prize)}</small></span></button>`; }).join("") || `<p class="note">No explorers yet.</p>`;
    openSheet("kidsSheet");
  }
  $("#kidList").addEventListener("click", e => { const b = e.target.closest(".kidRow"); if (!b) return; S.active = b.dataset.id; save(); closeSheet("kidsSheet"); goHome(); });
  $("#kAdd").onclick = () => { closeSheet("kidsSheet"); newDraft(null); renderS1(); show("s1"); };
  $("#kClose").onclick = () => closeSheet("kidsSheet");

  function renderTreasures() {
    const k = kid(), T = R.THEMES[k.theme];
    $("#trTitle").textContent = "Treasures: " + k.treasures.length;
    const have = new Set(k.treasures);
    $("#trGrid").innerHTML = T.items.map((it, i) => `<div class="${have.has(i) ? "" : "no"}"><span>${have.has(i) ? it[0] : "❔"}</span>${have.has(i) ? it[1] : "???"}</div>`).join("");
  }
  $("#trClose").onclick = () => closeSheet("trSheet");

  let eDaily = 10;
  $("#mEdit").onclick = () => {
    const k = kid(); closeSheet("menuSheet");
    $("#ePrize").value = k.prize; eDaily = k.daily; $("#eIn").value = eDaily;
    $("#eReadsBox").hidden = k.mode !== "reads"; $("#eTarget").value = k.target; $("#eTarget").min = Math.max(1, k.reads.length);
    $("#ePages").value = k.book.pages; err("#eErr"); openSheet("editSheet");
  };
  $("#eMinus").onclick = () => { eDaily = clampD(Number($("#eIn").value) - 1); $("#eIn").value = eDaily; };
  $("#ePlus").onclick = () => { eDaily = clampD(Number($("#eIn").value) + 1); $("#eIn").value = eDaily; };
  $("#eSave").onclick = () => {
    eDaily = clampD($("#eIn").value);
    const k = kid(), prize = $("#ePrize").value.trim(), pages = Math.round(Number($("#ePages").value)), tgt = Math.round(Number($("#eTarget").value));
    if (!prize) return err("#eErr", "The prize can't be empty.");
    if (!(pages >= Math.max(1, k.book.page) && pages <= 3000)) return err("#eErr", "Pages must be at least " + Math.max(1, k.book.page) + " (already read).");
    if (k.mode === "reads" && !(tgt >= Math.max(1, k.reads.length) && tgt <= 365)) return err("#eErr", "Readings must be at least " + Math.max(1, k.reads.length) + " (already done).");
    k.prize = prize.slice(0, 40); k.daily = eDaily; R.setPages(k, pages); if (k.mode === "reads") R.setTarget(k, tgt);
    save(); closeSheet("editSheet"); goHome(); A.toast("Saved.");
  };
  $("#eBook").onclick = () => { closeSheet("editSheet"); s3Mode = "swap"; renderS3(); show("s3"); };
  $("#eClose").onclick = () => closeSheet("editSheet");

  // ---------- start ----------
  $("#startBtn").onclick = () => { newDraft(null); renderS1(); show("s1"); };
  newDraft(null);
  A.registerSW("../sw.js");
  goHome();
})();
