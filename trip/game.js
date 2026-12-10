/* SurpriseGames · Are We Nearly There? · screens */
(function () {
  "use strict";
  const A = window.SSApp, E = window.TripEngine, CASES = window.TripCases, T = window.TripTasks, CH = window.TripChars;
  const $ = s => document.querySelector(s);
  const KEY = "sg-trip-v1", KEY_SOLVED = "sg-trip-solved", KEY_PLAYERS = "sg-trip-players";
  const LENGTHS = [20, 30, 45, 60, 75, 90, 105, 120, 150, 180, 210, 240, 300, 360, 420, 480, 600];
  let st = A.store.get(KEY);
  let draft = { li: 7, players: A.store.get(KEY_PLAYERS) || [], dest: "", caseId: null };
  let spotIdx = 0, funIdx = 0, spotter = null, hintOn = false, voter = 0, pick = null, lastView = "road", tick;

  const save = () => A.store.set(KEY, st);
  const cs = () => E.caseOf(CASES, st.caseId);
  const now = () => Date.now();
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const fmtLen = m => m < 60 ? m + " min" : (m % 60 ? Math.floor(m / 60) + " h " + (m % 60) + " min" : m / 60 + " h");
  function show(id) {
    document.querySelectorAll(".view").forEach(v => { v.hidden = v.id !== id; });
    window.scrollTo(0, 0);
    if (["road", "notes"].includes(id)) lastView = id;
  }
  function chime() { try { navigator.vibrate && navigator.vibrate([120, 60, 120]); const c = new (window.AudioContext || window.webkitAudioContext)(); [660, 880].forEach((f, i) => { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f; g.gain.setValueAtTime(.0001, c.currentTime + i * .18); g.gain.exponentialRampToValueAtTime(.18, c.currentTime + i * .18 + .02); g.gain.exponentialRampToValueAtTime(.0001, c.currentTime + i * .18 + .25); o.connect(g).connect(c.destination); o.start(c.currentTime + i * .18); o.stop(c.currentTime + i * .18 + .3); }); } catch (e) {} }

  // ---------- suspects grid ----------
  function grid(el, opts) {
    const c = cs(), ruled = opts.hint || [];
    el.className = "grid" + (opts.two ? " two" : "");
    const idx = opts.only || c.suspects.map((s, i) => i);
    el.innerHTML = idx.map(i => {
      const s = c.suspects[i], x = st && st.crossed.includes(i) && !opts.noCross;
      return `<button class="sus${x ? " x" : ""}${ruled.includes(i) ? " hint" : ""}${opts.pick === i ? " pick" : ""}" data-i="${i}" aria-pressed="${x}">${CH.portrait(s, opts.size || 56)}<br>${esc(s.name)}<span class="tags" aria-label="${CH.WORDS.place[s.place]}, ${CH.WORDS.snack[s.snack]}">${CH.PLACE[s.place]}${CH.SNACK[s.snack]}</span></button>`;
    }).join("");
    el.querySelectorAll(".sus").forEach(b => b.onclick = () => opts.onTap && opts.onTap(+b.dataset.i, b));
  }
  function crossTap(i) {
    const k = st.crossed.indexOf(i);
    if (k > -1) st.crossed.splice(k, 1); else st.crossed.push(i);
    save();
  }

  // ---------- welcome ----------
  function welcome() {
    $("#topLbl").textContent = "";
    const box = $("#resumeBox");
    if (st && st.status !== "done") {
      const c = cs();
      box.innerHTML = `<div class="card"><b>${c.emoji} ${esc(c.title)}</b><br><span class="hint">${st.status === "voting" ? "Time to vote" : "Trip in progress · clues found: " + E.cluesFound(st) + " of " + st.clues}</span></div><button class="main wide" id="resumeBtn">Carry on</button>`;
      $("#resumeBtn").onclick = () => route();
      $("#newBtn").className = "ghost wide";
    } else { box.innerHTML = ""; $("#newBtn").className = "main wide"; }
    show("welcome");
  }
  $("#newBtn").onclick = () => {
    if (st && st.status !== "done" && !confirmEnd()) return;
    setupView();
  };
  function confirmEnd() { return window.confirm("Start a new trip? The one in progress will end."); }
  $("#bingoBtn").onclick = () => { location.href = "../spot/"; };
  $("#howBtn").onclick = () => { $("#howSheet").hidden = false; };
  $("#howClose").onclick = () => { $("#howSheet").hidden = true; };
  $("#setBtn").onclick = () => { $("#setSheet").hidden = false; };
  $("#setClose").onclick = () => { $("#setSheet").hidden = true; };
  $("#endTripBtn").onclick = () => { if (st && confirmEnd()) { st = null; A.store.del(KEY); } $("#setSheet").hidden = true; welcome(); };
  $("#resetSolvedBtn").onclick = () => { A.store.del(KEY_SOLVED); A.toast("Done. All cases are fresh again."); };

  // ---------- setup ----------
  function setupView() {
    $("#destIn").value = draft.dest;
    renderLen(); renderPlayers(); $("#setupErr").hidden = true;
    $("#topLbl").textContent = "NEW TRIP"; show("setup");
  }
  function renderLen() {
    const m = LENGTHS[draft.li], s = E.stopsFor(m), c = E.cluesFor(s);
    $("#minOut").textContent = fmtLen(m) + (draft.li === LENGTHS.length - 1 ? "+" : "");
    $("#minHint").innerHTML = `That makes <b>${s} stops</b>, about ${Math.round(m / (s + 1))} minutes apart. <b>${c}</b> of them hide a clue${s > c ? ", the rest are car challenges" : ""}.`;
  }
  $("#minMinus").onclick = () => { if (draft.li > 0) draft.li--; renderLen(); };
  $("#minPlus").onclick = () => { if (draft.li < LENGTHS.length - 1) draft.li++; renderLen(); };
  function renderPlayers() {
    $("#players").innerHTML = draft.players.map((p, i) => `<button class="chip on" data-i="${i}" aria-label="Remove ${esc(p)}">${esc(p)} ✕</button>`).join("") || `<span class="hint">Add at least one name.</span>`;
    $("#players").querySelectorAll("button").forEach(b => b.onclick = () => { draft.players.splice(+b.dataset.i, 1); renderPlayers(); });
    $("#addBtn").disabled = draft.players.length >= 6; $("#nameIn").disabled = draft.players.length >= 6;
  }
  function addName() {
    const v = $("#nameIn").value.trim();
    if (!v) return;
    if (draft.players.some(p => p.toLowerCase() === v.toLowerCase())) { A.toast("That name is already in the car."); return; }
    if (draft.players.length >= 6) return;
    draft.players.push(v); $("#nameIn").value = ""; renderPlayers();
  }
  $("#addBtn").onclick = addName;
  $("#nameIn").onkeydown = e => { if (e.key === "Enter") addName(); };
  $("#back1").onclick = welcome;
  $("#toCaseBtn").onclick = () => {
    addName();
    if (!draft.players.length) { $("#setupErr").textContent = "Add at least one detective."; $("#setupErr").hidden = false; return; }
    draft.dest = $("#destIn").value.trim(); A.store.set(KEY_PLAYERS, draft.players); pickView();
  };

  // ---------- pick a case ----------
  function pickView() {
    const solved = A.store.get(KEY_SOLVED) || [];
    $("#caseList").innerHTML = CASES.map((c, i) => `<button class="case${draft.caseId === c.id ? " on" : ""}" data-id="${c.id}"><span class="em">${c.emoji}</span><span><span class="t">${esc(c.title)}</span><small>Case ${i + 1} of 12${solved.includes(c.id) ? " · ✔ solved" : ""}</small></span></button>`).join("");
    $("#caseList").querySelectorAll(".case").forEach(b => b.onclick = () => { draft.caseId = b.dataset.id; briefView(); });
    show("pick");
  }
  $("#surpriseBtn").onclick = () => {
    const solved = A.store.get(KEY_SOLVED) || [];
    const fresh = CASES.filter(c => !solved.includes(c.id)), pool = fresh.length ? fresh : CASES;
    draft.caseId = pool[Math.floor(Math.random() * pool.length)].id; briefView();
  };
  $("#back2").onclick = setupView;

  function briefView() {
    const c = E.caseOf(CASES, draft.caseId), m = LENGTHS[draft.li], s = E.stopsFor(m);
    $("#briefHdr").innerHTML = `<h2>${c.emoji} ${esc(c.title)}</h2>`;
    $("#briefText").textContent = c.intro;
    const tmp = st; st = { crossed: [], caseId: c.id };
    grid($("#briefGrid"), { size: 56 });
    st = tmp;
    $("#briefPlan").textContent = `${E.cluesFor(s)} clues on the way. The last one settles it.`;
    $("#topLbl").textContent = "CASE " + (CASES.indexOf(c) + 1) + " OF 12";
    show("brief");
  }
  $("#back3").onclick = pickView;
  $("#goBtn").onclick = () => {
    st = E.newTrip({ minutes: LENGTHS[draft.li], players: draft.players, caseId: draft.caseId, dest: draft.dest, now: now() });
    save(); A.toast("Have a good trip! The phone will ring at each stop."); road();
  };

  // ---------- on the road ----------
  function routeSvg() {
    const n = st.stops.length, W = 340, pts = [];
    for (let i = 0; i <= n + 1; i++) pts.push([16 + i * (W - 32) / (n + 1), 50 + Math.sin(i * 1.1) * 20]);
    const d = pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
    let c = `<circle cx="${pts[0][0]}" cy="${pts[0][1]}" r="7" fill="#7a2c20"/>`;
    st.stops.forEach((s, i) => {
      const p = pts[i + 1], col = s.done ? "#C14A38" : "#fff8ea";
      c += s.kind === "clue" ? `<circle cx="${p[0]}" cy="${p[1]}" r="10" fill="${col}" stroke="#7a2c20" stroke-width="2.5"/><text x="${p[0]}" y="${p[1] + 4}" font-size="10" text-anchor="middle" fill="${s.done ? "#fff8ea" : "#7a2c20"}" font-weight="700">${s.done ? "✔" : "🔎"}</text>`
        : `<rect x="${p[0] - 8}" y="${p[1] - 8}" width="16" height="16" rx="4" fill="${s.done ? "#2F6FA8" : "#fff8ea"}" stroke="#1d4a72" stroke-width="2.5"/>`;
    });
    const f = pts[n + 1]; c += `<text x="${f[0]}" y="${f[1] + 8}" font-size="22" text-anchor="middle">🏁</text>`;
    const total = st.arrival - st.start, frac = Math.max(0, Math.min(1, (now() - st.start) / total));
    // car position: along the path by time
    const seg = frac * (n + 1), k = Math.min(n, Math.floor(seg)), t = seg - k, a = pts[k], b = pts[k + 1];
    const cx = a[0] + (b[0] - a[0]) * t, cy = a[1] + (b[1] - a[1]) * t;
    return `<svg viewBox="0 0 ${W} 96" aria-hidden="true"><path d="${d}" fill="none" stroke="#7a2c20" stroke-width="4" stroke-dasharray="10 7" stroke-linecap="round"/>${c}<text x="${cx}" y="${cy - 10}" font-size="24" text-anchor="middle">🚗</text></svg><div class="legend"><span>🔎 clue stop</span><span>▢ car challenge</span></div>`;
  }
  function road() {
    if (st.status === "voting") return voteView();
    const c = cs(), t = now(), found = E.cluesFound(st), alive = E.alive(c, st, found).length;
    const pct = Math.max(0, Math.min(99, Math.round((t - st.start) / (st.arrival - st.start) * 100)));
    $("#roadTitle").textContent = (st.dest ? "To " + st.dest : "On the road") + " · " + fmtLen(st.minutes + st.traffic);
    $("#roadSub").textContent = st.paused ? "Paused for a break" : pct + "% of the way";
    $("#route").innerHTML = routeSvg();
    $("#roadCase").textContent = c.emoji + " " + c.title;
    $("#roadCount").textContent = `Clues found: ${found} of ${st.clues} · ${alive} suspect${alive === 1 ? "" : "s"} left`;
    const nx = E.nextStop(st);
    if (st.paused) { $("#nextLbl").textContent = "Paused"; $("#nextIn").textContent = "☕"; }
    else if (nx) { const m = Math.max(0, Math.ceil((nx.t - t) / 60000)); $("#nextLbl").textContent = "Next stop in"; $("#nextIn").textContent = m + " min"; }
    else { const m = Math.max(0, Math.ceil((st.arrival - t) / 60000)); $("#nextLbl").textContent = "All clues found. Arriving in about"; $("#nextIn").textContent = m + " min"; }
    $("#pauseBtn").textContent = st.paused ? "▶ Carry on" : "☕ Pause";
    $("#nearBtn").textContent = nx ? "We're nearly there!" : "We're here!";
    $("#topLbl").textContent = nx ? "STOP " + (E.stopIndex(st, nx) + 1) + " OF " + st.stops.length : "ARRIVING";
    show("road");
  }
  $("#trafficBtn").onclick = () => { E.addTraffic(st, now(), 10); save(); A.toast("Stops moved 10 minutes later."); road(); };
  $("#pauseBtn").onclick = () => { if (st.paused) E.resume(st, now()); else E.pause(st, now()); save(); road(); };
  $("#nearBtn").onclick = () => {
    if (!E.nextStop(st)) { E.arrive(st); save(); return voteView(); }
    E.nearlyThere(st, now()); save(); route();
  };
  $("#noteBtn").onclick = notesView;

  // ---------- a stop ----------
  function stopView(s) {
    chime();
    const i = E.stopIndex(st, s);
    if (s.kind === "fun") {
      funIdx = (i * 7 + st.start / 60000 | 0) % T.fun.length;
      $("#funTask").textContent = T.fun[funIdx]; $("#funSub").textContent = "Stop " + (i + 1) + " of " + st.stops.length + " · no clue here, just fun";
      $("#topLbl").textContent = "STOP " + (i + 1) + " OF " + st.stops.length; return show("fun");
    }
    spotIdx = (i * 11 + (st.start / 60000 | 0)) % T.spot.length; spotter = null;
    $("#spotTitle").textContent = "🔎 Stop " + (i + 1) + "!";
    $("#spotSub").textContent = "Spot this to open clue " + (s.clue + 1) + " of " + st.clues;
    $("#spotTask").textContent = T.spot[spotIdx];
    renderSpotChips(); $("#openClueBtn").disabled = true;
    $("#topLbl").textContent = "STOP " + (i + 1) + " OF " + st.stops.length;
    show("spot");
  }
  function renderSpotChips() {
    $("#spotChips").innerHTML = st.players.map(p => `<button class="chip${spotter === p ? " on" : ""}" data-p="${esc(p)}">${esc(p)} ⭐ ${st.stars[p] + (spotter === p ? 1 : 0)}</button>`).join("");
    $("#spotChips").querySelectorAll(".chip").forEach(b => b.onclick = () => { spotter = spotter === b.dataset.p ? null : b.dataset.p; renderSpotChips(); $("#openClueBtn").disabled = !spotter; });
  }
  $("#newTaskBtn").onclick = () => { spotIdx = (spotIdx + 1) % T.spot.length; $("#spotTask").textContent = T.spot[spotIdx]; };
  function openClue(who) {
    const s = E.completeStop(st, who, now()); save();
    hintOn = false; clueView(s.clue);
  }
  $("#openClueBtn").onclick = () => openClue(spotter);
  $("#skipSpotBtn").onclick = () => openClue(null);
  let shownClue = 0;
  function clueView(k) {
    shownClue = k; const c = cs(), cl = E.plan(c, st)[k];
    $("#clueLbl").textContent = "Clue " + (k + 1) + " of " + st.clues + (k === st.clues - 1 ? " · the last one!" : "");
    $("#clueText").textContent = "📜 “" + E.clueText(cl, c) + "”";
    renderClueGrid();
    $("#topLbl").textContent = "CLUE " + (k + 1) + " OF " + st.clues;
    $("#backRoadBtn").textContent = st.status === "voting" ? "Go to the vote" : (E.due(st, now()) ? "Next stop" : "Back on the road");
    show("clue");
  }
  function renderClueGrid() {
    const c = cs(), cl = E.plan(c, st)[shownClue];
    const alive = E.alive(c, st, shownClue);
    grid($("#clueGrid"), { hint: hintOn ? E.rulesOut(c, cl, alive) : [], onTap: i => { crossTap(i); renderClueGrid(); } });
  }
  $("#hintBtn").onclick = () => { hintOn = true; renderClueGrid(); A.toast("Glowing suspects can be crossed out."); };
  $("#backRoadBtn").onclick = route;
  $("#funNewBtn").onclick = () => { funIdx = (funIdx + 1) % T.fun.length; $("#funTask").textContent = T.fun[funIdx]; };
  $("#funDoneBtn").onclick = () => { E.completeStop(st, null, now()); save(); route(); };

  // ---------- notebook ----------
  function notesView() {
    const c = cs(), found = E.cluesFound(st), p = E.plan(c, st);
    $("#notesCount").textContent = `Clues found: ${found} of ${st.clues}. Tap a suspect to cross them out.`;
    $("#notesClues").innerHTML = p.slice(0, found).map(cl => `<li>${esc(E.clueText(cl, c))}</li>`).join("") || "<li>No clues yet. The first stop is coming.</li>";
    const draw = () => grid($("#notesGrid"), { onTap: i => { crossTap(i); draw(); } });
    draw(); $("#topLbl").textContent = "NOTEBOOK"; show("notes");
  }
  $("#notesBack").onclick = route;

  // ---------- vote ----------
  function voteView() {
    if (st.status !== "voting") { st.status = "voting"; save(); }
    voter = st.players.findIndex(p => st.votes[p] == null);
    if (voter < 0) return solvedView();
    const p = st.players[voter], c = cs(); pick = null;
    $("#voteSub").textContent = "Time to vote. Who did it?";
    $("#voteWho").innerHTML = `<b>${esc(p)}'s vote.</b> ${st.players.length > 1 ? "Pass the phone after you tap." : ""}`;
    const draw = () => grid($("#voteGrid"), { pick, onTap: i => { pick = i; draw(); $("#voteNext").disabled = false; } });
    draw();
    $("#voteChips").innerHTML = st.players.map((q, i) => `<span class="chip${st.votes[q] != null ? " on" : ""}">${esc(q)}${st.votes[q] != null ? " ✔" : ""}</span>`).join("");
    $("#voteNext").disabled = true;
    $("#voteNext").textContent = voter < st.players.length - 1 ? "Next voter: " + st.players[voter + 1] : "Reveal the answer";
    $("#topLbl").textContent = "ARRIVAL"; show("vote");
  }
  $("#voteNext").onclick = () => { if (pick == null) return; E.vote(st, st.players[voter], pick); save(); voteView(); };

  function solvedView() {
    const c = cs(), r = E.result(c, st), s = c.suspects[c.culpritIndex];
    $("#solvedTitle").textContent = "It was " + s.name + "!";
    $("#solvedPic").innerHTML = CH.portrait(s, 130);
    $("#solvedStory").textContent = c.ending;
    $("#solvedLead").textContent = "⭐ " + r.leads.join(" & ") + (r.top ? ", " + r.top + " star" + (r.top === 1 ? "" : "s") : "");
    $("#solvedWho").textContent = r.solvers.length === st.players.length ? (st.players.length > 1 ? "Everyone solved the case!" : "You solved the case!")
      : r.solvers.length ? "Solved the case: " + r.solvers.join(", ") + "." : "The thief fooled everyone this time. Try another case on the way home!";
    const solved = A.store.get(KEY_SOLVED) || []; if (!solved.includes(c.id)) { solved.push(c.id); A.store.set(KEY_SOLVED, solved); }
    st.status = "done"; save();
    $("#topLbl").textContent = "CASE SOLVED"; show("solved");
  }
  $("#againBtn").onclick = () => { st = null; A.store.del(KEY); draft.caseId = null; setupView(); };
  $("#homeBtn").onclick = () => { st = null; A.store.del(KEY); welcome(); };

  // ---------- where are we? ----------
  function route() {
    if (!st) return welcome();
    if (st.status === "done") return welcome();
    if (st.status === "voting") return voteView();
    const s = E.due(st, now());
    if (s) return stopView(s);
    if (E.readyToArrive(st, now())) { E.arrive(st); save(); return voteView(); }
    road();
  }
  function onTick() {
    if (!st || st.status !== "driving") return;
    const v = document.querySelector(".view:not([hidden])");
    if (!v) return;
    if (v.id === "road") { if (E.due(st, now()) || E.readyToArrive(st, now())) route(); else road(); }
    else if (v.id === "notes" && E.due(st, now())) route();
  }
  tick = setInterval(onTick, 5000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) onTick(); });
  window.__trip = { get st() { return st; }, set st(v) { st = v; }, route, E };
  route();
  A.registerSW("../sw.js");
})();
