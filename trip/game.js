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

  // full-screen sheets: lock the page behind so scrolling never bounces it
  let lockY = 0;
  function openSheet(id) { lockY = window.scrollY; document.body.style.top = -lockY + "px"; document.body.classList.add("lock"); const el = $(id); el.hidden = false; el.scrollTop = 0; }
  function closeSheet(id) { $(id).hidden = true; document.body.classList.remove("lock"); document.body.style.top = ""; window.scrollTo(0, lockY); }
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
  function confirmEnd() { return window.confirm("End the trip in progress? Its clues and stars will be cleared."); }
  $("#bingoBtn").onclick = () => { location.href = "../spot/"; };
  $("#howBtn").onclick = () => openSheet("#howSheet");
  $("#howClose").onclick = () => closeSheet("#howSheet");
  $("#setBtn").onclick = () => $("#menuBtn").onclick();
  $("#setClose").onclick = () => closeSheet("#setSheet");
  $("#menuBtn").onclick = () => { $("#endTripBtn").hidden = !st || st.status === "done"; openSheet("#setSheet"); };
  $("#howBtn2").onclick = () => { closeSheet("#setSheet"); openSheet("#howSheet"); };
  $("#newTripBtn").onclick = () => {
    if (st && st.status !== "done" && !confirmEnd()) return;
    st = null; A.store.del(KEY); draft.caseId = null; closeSheet("#setSheet"); setupView();
  };
  $("#endTripBtn").onclick = () => { if (st && st.status !== "done" && !confirmEnd()) return; st = null; A.store.del(KEY); closeSheet("#setSheet"); welcome(); };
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
    $("#briefPlan").textContent = `${E.cluesFor(s)} clues on the way, and road missions in between. The last clue settles it.`;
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
    missionCard();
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


  // ---------- road missions ----------
  const MNAME = { quiz: "🕵️ ", race: "👀 Window race", fun: "🎵 Car challenge", count: "🔢 Guess & count", mini: "⚡ Quick spot" };
  const MDESC = { quiz: "3 quick questions about the 8 suspects. First to tap the right one wins a star.", race: "3 things to spot out of the window. First to see each one gets a star.",
    fun: "A game for the whole car, no stars, just fun.", count: "Everyone guesses, then count together. Right guess wins a star.", mini: "One thing to spot, one minute. First to see it gets a star." };
  const mTitle = m => m.type === "quiz" ? "🕵️ " + m.title : MNAME[m.type];
  function missionCard() {
    const el = $("#missionCard"), m = st.mission;
    if (st.paused) { el.innerHTML = ""; return; }
    if (m) {
      const left = Math.max(0, Math.ceil((m.end - now()) / 1000));
      el.innerHTML = `<div class="mis"><span class="k">ROAD MISSION ${m.n} · ${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")} LEFT</span><h3>${mTitle(m)}</h3><p class="hint">${MDESC[m.type]}</p><button class="main wide red" id="mGo" style="margin-top:8px">Go to the mission</button></div>`;
      $("#mGo").onclick = missionView;
    } else {
      const wait = Math.max(0, Math.ceil(((st.mGapUntil || 0) - now()) / 1000));
      el.innerHTML = wait > 0 ? `<div class="mis"><span class="k">NEXT MISSION IN ${wait} S</span><p class="hint">Quick breather. Who has spotted the most so far?</p></div>` : "";
    }
  }
  function maybeStartMission() {
    if (!st || st.status !== "driving") return false;
    E.missionTick(st, now());
    if (E.missionDue(st, now())) { E.startMission(st, now(), cs(), T); save(); chime(); return true; }
    return false;
  }
  function missionView() {
    const m = st.mission; if (!m) return road();
    const c = cs(), b = $("#mBody");
    $("#topLbl").textContent = "MISSION " + m.n;
    if (m.type === "quiz") {
      const q = m.qs[m.at];
      if (!q) { E.endMission(st, now()); save(); A.toast("Quiz done! You know the suspects now."); return road(); }
      b.innerHTML = `<p class="lbl">${esc(m.title)} · question ${m.at + 1} of ${m.qs.length}</p><div class="clue">${esc(q.q)}</div><div id="qGrid"></div><div id="qWho"></div>`;
      const draw = (pk) => grid($("#qGrid"), { pick: pk, noCross: true, onTap: i => {
        if (m.right) return;
        if (i !== q.a) { A.toast("Not that one. Look at the hats, pets, places and snacks."); return; }
        m.right = true; save(); draw(i);
        $("#qWho").innerHTML = `<p class="hint center">✔ Right! Who got it first?</p><div class="chips" style="justify-content:center">${st.players.map(p => `<button class="chip" data-p="${esc(p)}">${esc(p)}</button>`).join("")}<button class="chip" data-p="">Nobody</button></div>`;
        $("#qWho").querySelectorAll(".chip").forEach(x => x.onclick = () => { E.missionStar(st, x.dataset.p); m.at++; m.right = false; save(); missionView(); });
      } });
      draw(null);
    } else if (m.type === "race" || m.type === "mini") {
      b.innerHTML = `<div class="hdr green"><h2>${MNAME[m.type]}</h2><p>First to spot each one gets a star</p></div>` + m.items.map((k, j) => `<div class="card"><b>${esc(T.spot[k])}</b><div class="chips" style="margin-top:6px">${m.got[j] ? `<span class="chip on">${esc(m.got[j])} ✔</span>` : st.players.map(p => `<button class="chip" data-j="${j}" data-p="${esc(p)}">${esc(p)}</button>`).join("")}</div></div>`).join("") + `<button class="link" id="mSwap">Can't see any of these: swap one</button>`;
      b.querySelectorAll("button.chip").forEach(x => x.onclick = () => { m.got[+x.dataset.j] = x.dataset.p; E.missionStar(st, x.dataset.p); save();
        if (m.got.every(Boolean)) { E.endMission(st, now()); save(); A.toast("All spotted! Well done, detectives."); return road(); } missionView(); });
      $("#mSwap").onclick = () => { const j = m.got.findIndex(g => !g); if (j < 0) return; m.swap++; m.items[j] = (m.items[j] + 7 + m.swap) % T.spot.length; save(); missionView(); };
    } else if (m.type === "fun") {
      b.innerHTML = `<div class="hdr blue"><h2>🎵 Car challenge</h2><p>For the whole car</p></div><div class="clue big blue">${esc(T.fun[m.k])}</div><button class="ghost wide" id="mAnother">Another challenge</button><button class="main wide" id="mDone">Done!</button>`;
      $("#mAnother").onclick = () => { m.k = (m.k + 1) % T.fun.length; save(); missionView(); };
      $("#mDone").onclick = () => { E.endMission(st, now()); save(); road(); };
    } else if (m.type === "count") {
      const labels = E.RANGES.map(r => r[1] > 100 ? r[0] + "+" : r[0] + "–" + r[1]);
      const allG = st.players.every(p => m.guess[p] != null);
      b.innerHTML = `<div class="hdr gold"><h2>🔢 Guess & count</h2><p>Count ${esc(m.thing)} until the time runs out</p></div>` +
        (allG ? `<p class="hint">Guesses: ${st.players.map(p => esc(p) + " " + labels[m.guess[p]]).join(" · ")}</p><div class="box center"><p class="hint">Counted so far</p><div class="big">${m.counted}</div><div class="row" style="margin-top:8px"><button class="ghost" id="mMinus" style="flex:0 0 64px">−1</button><button class="main" id="mPlus">+1</button></div></div><p class="hint center">The right guess wins a star when the time runs out.</p>`
          : `<p class="hint">First, everyone guesses how many:</p>` + st.players.map(p => `<div class="card"><b>${esc(p)}</b><div class="rng">${labels.map((l, i) => `<button data-p="${esc(p)}" data-i="${i}" class="${m.guess[p] === i ? "on" : ""}">${l}</button>`).join("")}</div></div>`).join("") + `<button class="link" id="mSkipG">Skip guessing and start counting</button>`);
      if (allG) { $("#mPlus").onclick = () => { m.counted++; save(); missionView(); }; $("#mMinus").onclick = () => { m.counted = Math.max(0, m.counted - 1); save(); missionView(); }; }
      else { b.querySelectorAll(".rng button").forEach(x => x.onclick = () => { m.guess[x.dataset.p] = +x.dataset.i; save(); missionView(); });
        $("#mSkipG").onclick = () => { st.players.forEach(p => { if (m.guess[p] == null) m.guess[p] = -1; }); save(); missionView(); }; }
    }
    updateTimer(); show("mission");
  }
  function updateTimer() {
    const m = st && st.mission; if (!m) return;
    const tot = m.end - m.start, left = Math.max(0, m.end - now());
    $("#mBar").style.width = (100 * left / tot).toFixed(1) + "%";
    const sL = Math.ceil(left / 1000); $("#mLeft").textContent = Math.floor(sL / 60) + ":" + String(sL % 60).padStart(2, "0");
  }
  $("#mRoad").onclick = road;
  $("#mNotes").onclick = notesView;
  function missionEndedByClock(m) {
    if (m.type === "count") { const w = Object.keys(m.stars); A.toast("Time! Counted " + m.counted + ". " + (w.length ? "⭐ " + w.join(", ") : "Nobody guessed right this time.")); }
    else A.toast("Time's up for this mission!");
  }

  // ---------- notebook ----------
  function notesView() {
    const c = cs(), found = E.cluesFound(st), p = E.plan(c, st);
    $("#notesCount").textContent = `Clues found: ${found} of ${st.clues}. Tap a suspect to cross them out.`;
    $("#notesClues").innerHTML = p.slice(0, found).map(cl => `<li>${esc(E.clueText(cl, c))}</li>`).join("") || "<li>No clues yet. The first stop is coming.</li>";
    const draw = () => grid($("#notesGrid"), { onTap: i => { crossTap(i); draw(); } });
    draw(); $("#topLbl").textContent = "NOTEBOOK"; show("notes");
  }
  $("#notesBack").onclick = () => { if (st.mission) missionView(); else route(); };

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
    if (maybeStartMission() || st.mission) return missionView();
    road();
  }
  function onTick() {
    if (!st || st.status !== "driving") return;
    const v = document.querySelector(".view:not([hidden])");
    if (!v) return;
    const had = st.mission;
    E.missionTick(st, now());
    if (had && !st.mission) { save(); missionEndedByClock(had); if (v.id === "mission") return route(); }
    if (v.id === "mission") { updateTimer(); if (E.due(st, now())) route(); return; }
    if (v.id === "road") {
      if (E.due(st, now()) || E.readyToArrive(st, now())) return route();
      if (maybeStartMission()) return missionView();
      if (Date.now() % 5000 < 1000) road(); else missionCard();
    }
    else if (v.id === "notes" && E.due(st, now())) route();
  }
  tick = setInterval(onTick, 1000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) onTick(); });
  window.__trip = { get st() { return st; }, set st(v) { st = v; }, route, E };
  route();
  A.registerSW("../sw.js");
})();
