/* SurpriseGames · Are We Nearly There? · screens (host mode: a grown-up reads, the back seat plays on paper) */
(function () {
  "use strict";
  const A = window.SSApp, E = window.TripEngine, CASES = window.TripCases, T = window.TripTasks, CH = window.TripChars;
  const $ = s => document.querySelector(s);
  const KEY = "sg-trip-v1", KEY_SOLVED = "sg-trip-solved", KEY_PLAYERS = "sg-trip-players", KEY_VOICE = "sg-trip-voice";
  const LENGTHS = [20, 30, 45, 60, 75, 90, 105, 120, 150, 180, 210, 240, 300, 360, 420, 480, 600];
  let st = A.store.get(KEY);
  let draft = { li: 7, players: A.store.get(KEY_PLAYERS) || [], dest: "", caseId: null, paper: true };
  let spotIdx = 0, voter = 0, pick = null, studyT = null, shownClue = 0, showAns = false;
  let voice = !!A.store.get(KEY_VOICE);

  const save = () => A.store.set(KEY, st);
  const cs = () => E.caseOf(CASES, st ? st.caseId : draft.caseId);
  const now = () => Date.now();
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const fmtLen = m => m < 60 ? m + " min" : (m % 60 ? Math.floor(m / 60) + " h " + (m % 60) + " min" : m / 60 + " h");
  const W = CH.WORDS;
  const attrs = s => `${W.hat[s.hat]}, ${W.pet[s.pet]}, ${W.snack[s.snack]}`;
  const pagesOf = c => { const i = CASES.indexOf(c); return [3 + i * 2, 4 + i * 2]; };
  let curView = "";
  function show(id) { if (id !== curView) { stopSpeak(); window.scrollTo(0, 0); } curView = id; document.querySelectorAll(".view").forEach(v => { v.hidden = v.id !== id; }); }
  function chime() { try { navigator.vibrate && navigator.vibrate([120, 60, 120]); const c = new (window.AudioContext || window.webkitAudioContext)(); [660, 880].forEach((f, i) => { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f; g.gain.setValueAtTime(.0001, c.currentTime + i * .18); g.gain.exponentialRampToValueAtTime(.18, c.currentTime + i * .18 + .02); g.gain.exponentialRampToValueAtTime(.0001, c.currentTime + i * .18 + .25); o.connect(g).connect(c.destination); o.start(c.currentTime + i * .18); o.stop(c.currentTime + i * .18 + .3); }); } catch (e) {} }

  // ---------- read aloud ----------
  const canSpeak = "speechSynthesis" in window;
  function speak(text) {
    if (!canSpeak) return;
    try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text.replace(/[“”]/g, "")); u.lang = "en-GB"; u.rate = .95;
      const vs = speechSynthesis.getVoices(), v = vs.find(x => /^en-GB/i.test(x.lang)) || vs.find(x => /^en/i.test(x.lang)); if (v) u.voice = v; speechSynthesis.speak(u); } catch (e) {}
  }
  function stopSpeak() { try { canSpeak && speechSynthesis.cancel(); } catch (e) {} }
  // a card to read out loud: big text, a speaker button, and it reads itself when Read aloud is on
  function sayCard(text, cls) {
    return `<p class="cue">📣 Read this out loud</p><div class="say ${cls || ""}">${esc(text)}</div>${canSpeak ? `<button class="speak" data-say="${esc(text)}">🔊 Read it for me</button>` : ""}`;
  }
  function wireSpeak(root, auto) {
    root.querySelectorAll(".speak").forEach(b => b.onclick = () => speak(b.dataset.say));
    if (auto && voice) { const b = root.querySelector(".speak"); if (b) setTimeout(() => speak(b.dataset.say), 250); }
  }

  // ---------- suspects as big rows ----------
  function rows(el, opts) {
    const c = cs(), order = opts.order || c.suspects.map((s, i) => i);
    el.className = "bgrid";
    el.innerHTML = order.map(i => {
      const s = c.suspects[i], x = st && st.crossed.includes(i) && !opts.noCross;
      return `<button class="bs${x ? " x" : ""}${opts.pick === i ? " pick" : ""}" data-i="${i}" aria-pressed="${x}" aria-label="${esc(s.name)}: ${attrs(s)}">${CH.portrait(s, 118)}<b>${esc(s.name)}</b></button>`;
    }).join("");
    el.querySelectorAll(".bs").forEach(b => b.onclick = () => opts.onTap && opts.onTap(+b.dataset.i));
  }
  function crossTap(i) { const k = st.crossed.indexOf(i); if (k > -1) st.crossed.splice(k, 1); else st.crossed.push(i); save(); }
  function kidButtons(el, onPick, nobody) {
    el.className = "kids";
    el.innerHTML = st.players.map(p => `<button data-p="${esc(p)}">${esc(p)}</button>`).join("") + (nobody ? `<button class="off" data-p="">${nobody}</button>` : "");
    el.querySelectorAll("button").forEach(b => b.onclick = () => onPick(b.dataset.p));
  }

  // secret answers: hidden until tapped twice (kids often hold the phone), one tap hides again
  function twoTaps(el, show, hide) {
    let n = 0, t = 0, open = false;
    el.onclick = () => {
      if (open) { open = false; n = 0; hide(el); return; }
      const now2 = Date.now(); n = now2 - t < 2500 ? n + 1 : 1; t = now2;
      if (n >= 2) { open = true; n = 0; show(el); } else el.querySelector(".hint").textContent = "Tap once more to show";
    };
  }
  // ---------- sheets ----------
  let lockY = 0;
  function openSheet(id) { lockY = window.scrollY; document.body.style.top = -lockY + "px"; document.body.classList.add("lock"); const el = $(id); el.hidden = false; el.scrollTop = 0; }
  function closeSheet(id) { $(id).hidden = true; document.body.classList.remove("lock"); document.body.style.top = ""; window.scrollTo(0, lockY); }
  function voiceLabel() { $("#voiceBtn").textContent = canSpeak ? "🔊 Read aloud: " + (voice ? "on" : "off") : "Read aloud isn't available in this browser"; }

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
  function confirmEnd() { return window.confirm("End the trip in progress? Its clues and stars will be cleared."); }
  $("#newBtn").onclick = () => { if (st && st.status !== "done") { if (!confirmEnd()) return; st = null; A.store.del(KEY); } setupView(); };
  $("#bingoBtn").onclick = () => { location.href = "../spot/"; };
  $("#howBtn").onclick = () => openSheet("#howSheet");
  $("#howClose").onclick = () => closeSheet("#howSheet");
  $("#setBtn").onclick = () => $("#menuBtn").onclick();
  $("#setClose").onclick = () => closeSheet("#setSheet");
  $("#menuBtn").onclick = () => { $("#endTripBtn").hidden = !st || st.status === "done"; voiceLabel(); openSheet("#setSheet"); };
  $("#howBtn2").onclick = () => { closeSheet("#setSheet"); openSheet("#howSheet"); };
  $("#voiceBtn").onclick = () => { if (!canSpeak) return; voice = !voice; A.store.set(KEY_VOICE, voice); voiceLabel(); if (voice) speak("Read aloud is on. I'll read the missions and clues."); };
  $("#newTripBtn").onclick = () => { if (st && st.status !== "done" && !confirmEnd()) return; st = null; A.store.del(KEY); draft.caseId = null; closeSheet("#setSheet"); setupView(); };
  $("#endTripBtn").onclick = () => { if (st && st.status !== "done" && !confirmEnd()) return; st = null; A.store.del(KEY); closeSheet("#setSheet"); welcome(); };
  $("#resetSolvedBtn").onclick = () => { A.store.del(KEY_SOLVED); A.toast("Done. All cases are fresh again."); };

  // ---------- setup ----------
  function setupView() { $("#destIn").value = draft.dest; renderLen(); renderPlayers(); $("#setupErr").hidden = true; $("#topLbl").textContent = "NEW TRIP"; show("setup"); }
  function renderLen() {
    const m = LENGTHS[draft.li], s = E.stopsFor(m), c = E.cluesFor(s);
    $("#minOut").textContent = fmtLen(m) + (draft.li === LENGTHS.length - 1 ? "+" : "");
    $("#minHint").innerHTML = `That makes <b>${s} stops</b>, about ${Math.round(m / (s + 1))} minutes apart. <b>${c}</b> of them hide a clue. Road missions in between.`;
  }
  $("#minMinus").onclick = () => { if (draft.li > 0) draft.li--; renderLen(); };
  $("#minPlus").onclick = () => { if (draft.li < LENGTHS.length - 1) draft.li++; renderLen(); };
  function renderPlayers() {
    $("#players").innerHTML = draft.players.map((p, i) => `<button class="chip on" data-i="${i}" aria-label="Remove ${esc(p)}">${esc(p)} ✕</button>`).join("") || `<span class="hint">Add the kids' names.</span>`;
    $("#players").querySelectorAll("button").forEach(b => b.onclick = () => { draft.players.splice(+b.dataset.i, 1); renderPlayers(); });
    $("#addBtn").disabled = draft.players.length >= 6; $("#nameIn").disabled = draft.players.length >= 6;
  }
  function addName() {
    const v = $("#nameIn").value.trim(); if (!v) return;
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
    $("#caseList").querySelectorAll(".case").forEach(b => b.onclick = () => { draft.caseId = b.dataset.id; kitView(); });
    $("#topLbl").textContent = "NEW TRIP"; show("pick");
  }
  $("#surpriseBtn").onclick = () => {
    const solved = A.store.get(KEY_SOLVED) || [], fresh = CASES.filter(c => !solved.includes(c.id)), pool = fresh.length ? fresh : CASES;
    draft.caseId = pool[Math.floor(Math.random() * pool.length)].id; kitView();
  };
  $("#back2").onclick = setupView;

  // ---------- what you need ----------
  function kitView() {
    const c = E.caseOf(CASES, draft.caseId), pg = pagesOf(c), n = draft.players.length;
    $("#kitList").innerHTML = `<li>✏️ <b>A pencil for each detective</b> (${n}), to cross out suspects.</li>
      <li>📝 <b>Some blank paper</b> for drawing missions and notes.</li>
      <li>📚 <b>Something hard to lean on:</b> a book or a clipboard.</li>
      <li>🙋 <b>One grown-up host</b> in the front seat to read the phone out loud. Not the driver!</li>`;
    $("#paperChk").checked = draft.paper;
    $("#topLbl").textContent = "BEFORE YOU GO"; show("kit");
  }
  $("#paperChk").onchange = () => { draft.paper = $("#paperChk").checked; };
  $("#back4").onclick = pickView;
  $("#kitGo").onclick = briefView;

  // ---------- look closely ----------
  function briefView() {
    const c = E.caseOf(CASES, draft.caseId), m = LENGTHS[draft.li], s = E.stopsFor(m);
    $("#briefHdr").innerHTML = `<h2>${c.emoji} ${esc(c.title)}</h2>`;
    $("#briefText").textContent = c.intro;
    $("#briefSpeak").hidden = !canSpeak;
    $("#briefSpeak").onclick = () => speak(c.intro + " Detectives, look very closely at the eight suspects: their hats, their pets, and what they are holding. The clues will test you!");
    $("#briefWhere").textContent = "Pass the phone to the back seat. Look at the hats, the pets and what they're holding";
    rows($("#briefRows"), { noCross: true });
    $("#briefPlan").textContent = `${E.cluesFor(s)} clues on the way, road missions in between. The last clue settles it.`;
    $("#topLbl").textContent = "LOOK CLOSELY";
    studyLeft = 120; tickStudy(); clearInterval(studyT); studyT = setInterval(() => { studyLeft--; tickStudy(); }, 1000);
    show("brief");
    if (voice) setTimeout(() => $("#briefSpeak").onclick(), 300);
  }
  let studyLeft = 120;
  function tickStudy() { $("#studyT").textContent = studyLeft > 0 ? Math.floor(studyLeft / 60) + ":" + String(studyLeft % 60).padStart(2, "0") : "Ready? 🔍"; if (studyLeft <= 0) clearInterval(studyT); }
  $("#moreTime").onclick = () => { studyLeft = Math.max(studyLeft, 0) + 60; tickStudy(); clearInterval(studyT); studyT = setInterval(() => { studyLeft--; tickStudy(); }, 1000); };
  $("#back3").onclick = () => { clearInterval(studyT); kitView(); };
  $("#goBtn").onclick = () => {
    clearInterval(studyT);
    st = E.newTrip({ minutes: LENGTHS[draft.li], players: draft.players, caseId: draft.caseId, dest: draft.dest, paper: draft.paper, now: now() });
    save(); A.toast("Have a good trip! The phone rings for every mission and stop."); route();
  };

  // ---------- on the road ----------
  function routeSvg() {
    const n = st.stops.length, Wd = 340, pts = [];
    for (let i = 0; i <= n + 1; i++) pts.push([16 + i * (Wd - 32) / (n + 1), 50 + Math.sin(i * 1.1) * 20]);
    const d = pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
    let c = `<circle cx="${pts[0][0]}" cy="${pts[0][1]}" r="7" fill="#12343b"/>`;
    st.stops.forEach((s, i) => {
      const p = pts[i + 1], col = s.done ? "#0f7a5c" : "#fff8ea";
      c += s.kind === "clue" ? `<circle cx="${p[0]}" cy="${p[1]}" r="10" fill="${col}" stroke="#12343b" stroke-width="2.5"/><text x="${p[0]}" y="${p[1] + 4}" font-size="10" text-anchor="middle" fill="${s.done ? "#fff8ea" : "#12343b"}" font-weight="700">${s.done ? "✔" : "🔎"}</text>`
        : `<rect x="${p[0] - 8}" y="${p[1] - 8}" width="16" height="16" rx="4" fill="${s.done ? "#1d5fbf" : "#fff8ea"}" stroke="#12343b" stroke-width="2.5"/>`;
    });
    const f = pts[n + 1]; c += `<text x="${f[0]}" y="${f[1] + 8}" font-size="22" text-anchor="middle">🏁</text>`;
    const frac = Math.max(0, Math.min(1, (now() - st.start) / (st.arrival - st.start)));
    const seg = frac * (n + 1), k = Math.min(n, Math.floor(seg)), t = seg - k, a = pts[k], b = pts[k + 1];
    return `<svg viewBox="0 0 ${Wd} 96" aria-hidden="true"><path d="${d}" fill="none" stroke="#12343b" stroke-width="4" stroke-dasharray="10 7" stroke-linecap="round"/>${c}<text x="${a[0] + (b[0] - a[0]) * t}" y="${a[1] + (b[1] - a[1]) * t - 10}" font-size="24" text-anchor="middle">🚗</text></svg><div class="legend"><span>🔎 clue stop</span><span>▢ car challenge</span></div>`;
  }
  function road() {
    if (st.status === "voting") return voteView();
    const c = cs(), t = now(), found = E.cluesFound(st), alive = E.alive(c, st, found).length;
    const pct = Math.max(0, Math.min(99, Math.round((t - st.start) / (st.arrival - st.start) * 100)));
    $("#roadTitle").textContent = (st.dest ? "To " + st.dest : "On the road") + " · " + fmtLen(st.minutes + st.traffic);
    $("#roadSub").textContent = st.paused ? "Paused for a break" : pct + "% of the way";
    $("#route").innerHTML = routeSvg();
    if (window.TripIll) { const nx0 = st.stops.find(x => !x.done), done0 = st.stops.filter(x => x.done), t0 = done0.length ? done0[done0.length - 1].t : st.start, t1 = nx0 ? nx0.t : st.arrival;
      $("#roadIll").innerHTML = TripIll.road(st.paused ? 0 : (now() - t0) / Math.max(1, t1 - t0)); }
    $("#roadCase").textContent = c.emoji + " " + c.title;
    $("#roadCount").textContent = `Clues found: ${found} of ${st.clues} · ${alive} suspect${alive === 1 ? "" : "s"} left`;
    const nx = E.nextStop(st);
    if (st.paused) { $("#nextLbl").textContent = "Paused"; $("#nextIn").textContent = "☕"; }
    else if (nx) { $("#nextLbl").textContent = "Next stop in"; $("#nextIn").textContent = Math.max(0, Math.ceil((nx.t - t) / 60000)) + " min"; }
    else { $("#nextLbl").textContent = "All clues found. Arriving in about"; $("#nextIn").textContent = Math.max(0, Math.ceil((st.arrival - t) / 60000)) + " min"; }
    $("#pauseBtn").textContent = st.paused ? "▶ Carry on" : "☕ Pause";
    $("#nearBtn").textContent = nx ? "We're nearly there!" : "We're here!";
    $("#topLbl").textContent = nx ? "STOP " + (E.stopIndex(st, nx) + 1) + " OF " + st.stops.length : "ARRIVING";
    missionCard(); show("road");
  }
  $("#trafficBtn").onclick = () => { E.addTraffic(st, now(), 10); save(); A.toast("Stops moved 10 minutes later."); road(); };
  $("#pauseBtn").onclick = () => { if (st.paused) E.resume(st, now()); else E.pause(st, now()); save(); road(); };
  $("#nearBtn").onclick = () => { if (!E.nextStop(st)) { E.arrive(st); save(); return voteView(); } E.nearlyThere(st, now()); save(); route(); };
  $("#noteBtn").onclick = notesView;

  // ---------- a stop ----------
  function stopView(s) {
    chime();
    const i = E.stopIndex(st, s);
    $("#topLbl").textContent = "STOP " + (i + 1) + " OF " + st.stops.length;
    if (s.kind === "fun") {
      let k = (i * 7 + (st.start / 60000 | 0)) % T.fun.length;
      const put = () => { $("#funTask").className = ""; $("#funTask").innerHTML = sayCard("Car challenge! " + T.fun[k], "blue"); wireSpeak($("#funTask"), true); };
      $("#funSub").textContent = "Stop " + (i + 1) + " of " + st.stops.length + " · no clue here, just fun";
      $("#funNewBtn").onclick = () => { k = (k + 1) % T.fun.length; put(); };
      show("fun"); put(); return;
    }
    spotIdx = (i * 11 + (st.start / 60000 | 0)) % T.spot.length;
    $("#spotTitle").textContent = "🔎 Stop " + (i + 1) + "!";
    $("#spotSub").textContent = "Spot this to open clue " + (s.clue + 1) + " of " + st.clues;
    show("spot"); renderSpot(true);
  }
  function renderSpot(auto) {
    $("#spotTask").className = ""; $("#spotTask").innerHTML = sayCard("Clue stop! First to spot this out of the window wins a star: " + T.spot[spotIdx].replace(/^\w/, c => c.toLowerCase()) + "!");
    wireSpeak($("#spotTask"), auto);
    kidButtons($("#spotChips"), p => openClue(p));
  }
  $("#newTaskBtn").onclick = () => { spotIdx = (spotIdx + 1) % T.spot.length; renderSpot(true); };
  $("#openClueBtn").hidden = true;
  function openClue(who) { if (who) A.toast("⭐ A star for " + who + "!"); const s = E.completeStop(st, who || null, now()); save(); showAns = false; clueView(s.clue); }
  $("#skipSpotBtn").onclick = () => openClue(null);
  function clueView(k) {
    shownClue = k; const c = cs(), text = E.clueText(E.plan(c, st)[k], c);
    $("#clueLbl").textContent = "Clue " + (k + 1) + " of " + st.clues + (k === st.clues - 1 ? " · the last one!" : "");
    $("#clueText").className = ""; $("#clueText").innerHTML = sayCard("Clue " + (k + 1) + ": " + text) + `<p class="cue" style="margin-top:10px">Then ask: who can we cross out?</p>`;
    renderClueAnswer();
    $("#topLbl").textContent = "CLUE " + (k + 1) + " OF " + st.clues;
    $("#backRoadBtn").textContent = st.status === "voting" ? "Go to the vote" : (E.due(st, now()) ? "Next stop" : "Back on the road");
    show("clue"); wireSpeak($("#clueText"), true);
  }
  function renderClueAnswer() {
    const c = cs(), cl = E.plan(c, st)[shownClue], before = E.alive(c, st, shownClue), out = E.rulesOut(c, cl, before), left = before.filter(i => !out.includes(i));
    $("#clueGrid").className = "";
    if (!showAns) {
      $("#clueGrid").innerHTML = `<p class="hint center">Let the back seat think and answer first. Then:</p>`;
      $("#hintBtn").hidden = false; $("#hintBtn").textContent = "🙈 Show the answer (grown-ups: tap twice)"; hintTaps = 0;
    } else {
      $("#clueGrid").innerHTML = `<div class="answer">Cross out:<b>${out.map(i => esc(c.suspects[i].name)).join(", ")}</b><span class="hint">${left.length} suspect${left.length === 1 ? "" : "s"} left${left.length === 1 ? ". Keep it secret until the vote!" : ""}</span></div>`;
      out.forEach(i => { if (!st.crossed.includes(i)) st.crossed.push(i); }); save();
      $("#hintBtn").hidden = true;
    }
  }
  let hintTaps = 0, hintT = 0;
  $("#hintBtn").onclick = () => { const t = Date.now(); hintTaps = t - hintT < 2500 ? hintTaps + 1 : 1; hintT = t;
    if (hintTaps < 2) { $("#hintBtn").textContent = "Tap once more to show the answer"; return; }
    showAns = true; renderClueAnswer(); };
  $("#backRoadBtn").onclick = () => route();
  $("#funDoneBtn").onclick = () => { E.completeStop(st, null, now()); save(); route(); };

  // ---------- road missions ----------
  const MNAME = { quiz: "🕵️ Detective riddles", race: "👀 Window race", fun: "🎵 Car challenge", count: "🔢 Guess & count", mini: "⚡ Quick spot", draw: "✏️ Drawing mission" };
  const MDESC = { quiz: "3 riddles to read out. First to shout the right suspect wins a star.", race: "3 things to spot out of the window. First to see each one gets a star.",
    fun: "A game for the whole car, just fun.", count: "Everyone guesses, then count out loud together. Right guess wins a star.", mini: "One thing to spot in one minute.", draw: "Paper and pencils out! Show and tell when the time is up." };
  function missionCard() {
    const el = $("#missionCard"), m = st.mission;
    if (st.paused) { el.innerHTML = ""; return; }
    if (m) {
      const left = Math.max(0, Math.ceil((m.end - now()) / 1000));
      el.innerHTML = `<div class="mis"><span class="k">ROAD MISSION ${m.n} · ${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")} LEFT</span><h3>${MNAME[m.type]}</h3><p class="hint">${MDESC[m.type]}</p><button class="main wide red" id="mGo" style="margin-top:8px">Go to the mission</button></div>`;
      $("#mGo").onclick = missionView;
    } else {
      const wait = Math.max(0, Math.ceil(((st.mGapUntil || 0) - now()) / 1000));
      el.innerHTML = wait > 0 ? `<div class="mis"><span class="k">NEXT MISSION IN ${wait} S</span><p class="hint">Quick breather.</p></div>` : "";
    }
  }
  function maybeStartMission() {
    if (!st || st.status !== "driving") return false;
    E.missionTick(st, now());
    if (E.missionDue(st, now())) { E.startMission(st, now(), cs(), T); save(); chime(); return true; }
    return false;
  }
  let lastMissionKey = "";
  function missionView() {
    const m = st.mission; if (!m) return road();
    const c = cs(), b = $("#mBody");
    $("#topLbl").textContent = "MISSION " + m.n;
    if (m.type === "quiz") {
      const q = m.qs[m.at];
      if (!q) { E.endMission(st, now()); save(); A.toast("Riddles done!"); return road(); }
      if (m.won != null) {
        b.innerHTML = `<div class="hdr"><h2>🕵️ ${esc(m.title)}</h2><p>Riddle ${m.at + 1} of ${m.qs.length}</p></div><div class="answer" style="font-size:20px">It was <b>${esc(c.suspects[q.a].name)}</b></div><div class="center">${CH.portrait(c.suspects[q.a], 150)}</div><div class="say green">${m.won ? "⭐ A star for " + esc(m.won) + "!" : "Nobody got it this time."}</div><button class="main wide" id="qNext">${m.at + 1 < m.qs.length ? "Next riddle" : "Finish"}</button>`;
        $("#qNext").onclick = () => { m.at++; m.won = null; save(); missionView(); };
      } else {
        b.innerHTML = `<div class="hdr"><h2>🕵️ ${esc(m.title)}</h2><p>Riddle ${m.at + 1} of ${m.qs.length}</p></div>${sayCard(q.r)}<button class="answer wide" id="qAns" data-n="0">🙈 Answer hidden<br><span class="hint">Grown-ups: tap twice to show</span></button><p class="cue">Who shouted it first?</p><div id="qKids"></div>`;
        kidButtons($("#qKids"), p => { if (p) E.missionStar(st, p); m.won = p; save(); missionView(); }, "Nobody");
        twoTaps($("#qAns"), el => { el.innerHTML = `Answer (don't say it!)<b>${esc(c.suspects[q.a].name)}</b><span class="hint">Tap to hide</span>`; }, el => { el.innerHTML = `🙈 Answer hidden<br><span class="hint">Grown-ups: tap twice to show</span>`; });
      }
    } else if (m.type === "race" || m.type === "mini") {
      const list = m.items.map(k => T.spot[k]);
      const text = (m.type === "mini" ? "Quick spot! First one wins a star. " : "Window race! First to see each one wins a star. ") + list.join(". ") + ".";
      b.innerHTML = `<div class="hdr green"><h2>${MNAME[m.type]}</h2></div>${sayCard(text, "green")}` + m.items.map((k, j) => `<div class="card"><b style="font-size:18px">${esc(T.spot[k])}</b>${m.got[j] ? `<div class="kids"><button>${esc(m.got[j])} ✔</button></div>` : `<div class="kids" data-j="${j}"></div>`}</div>`).join("") + `<button class="link" id="mSwap">Can't see any of these: swap one</button>`;
      b.querySelectorAll(".kids[data-j]").forEach(el => kidButtons(el, p => { const j = +el.dataset.j; m.got[j] = p; E.missionStar(st, p); save(); A.toast("⭐ A star for " + p + "!");
        if (m.got.every(Boolean)) { E.endMission(st, now()); save(); A.toast("All spotted! Well done, detectives."); return road(); } missionView(); }));
      $("#mSwap").onclick = () => { const j = m.got.findIndex(g => !g); if (j < 0) return; m.swap++; m.items[j] = (m.items[j] + 7 + m.swap) % T.spot.length; save(); missionView(); };
    } else if (m.type === "fun" || m.type === "draw") {
      const text = m.type === "fun" ? "Car challenge! " + T.fun[m.k % T.fun.length] : T.draw[m.k % T.draw.length].replace(/ITEM/g, c.item);
      b.innerHTML = `<div class="hdr ${m.type === "fun" ? "blue" : "gold"}"><h2>${MNAME[m.type]}</h2><p>${m.type === "draw" ? "Paper and pencils out" : "For the whole car"}</p></div>${sayCard(text, m.type === "fun" ? "blue" : "gold")}<button class="ghost wide" id="mAnother">Another one</button><button class="main wide" id="mDone">Done!</button>`;
      $("#mAnother").onclick = () => { m.k = (m.k + 1) % (m.type === "fun" ? T.fun.length : T.draw.length); save(); missionView(); };
      $("#mDone").onclick = () => { E.endMission(st, now()); save(); road(); };
    } else if (m.type === "count") {
      const counting = now() < m.countEnd && !m.stop;
      if (counting) {
        b.innerHTML = `<div class="hdr gold"><h2>🔢 Guess & count</h2><p>${esc(m.thing)}</p></div>${sayCard("Guess and count! Everyone, shout out a guess: how many " + m.thing + " will we see? Then count them out loud together!", "gold")}<div class="box center"><p class="hint">Counted so far</p><div class="big">${m.counted}</div><div class="row" style="margin-top:8px"><button class="ghost" id="mMinus" style="flex:0 0 64px">−1</button><button class="main" id="mPlus">+1</button></div></div><button class="link" id="mStop">Stop counting</button>`;
        $("#mPlus").onclick = () => { m.counted++; save(); missionView(); };
        $("#mMinus").onclick = () => { m.counted = Math.max(0, m.counted - 1); save(); missionView(); };
        $("#mStop").onclick = () => { m.stop = true; save(); missionView(); };
      } else if (m.won === undefined) {
        b.innerHTML = `<div class="hdr gold"><h2>🔢 Time!</h2></div>${sayCard("Time's up! We counted " + m.counted + " " + m.thing + ". Who guessed closest?", "gold")}<div id="cKids"></div>`;
        kidButtons($("#cKids"), p => { if (p) E.missionStar(st, p); m.won = p; save(); missionView(); }, "Nobody");
      } else {
        b.innerHTML = `<div class="hdr gold"><h2>🔢 ${m.counted} ${esc(m.thing)}</h2></div><div class="say green">${m.won ? "⭐ A star for " + esc(m.won) + "!" : "Nobody was close. Next time!"}</div><button class="main wide" id="cDone">Done</button>`;
        $("#cDone").onclick = () => { E.endMission(st, now()); save(); road(); };
      }
    }
    // read aloud only when the text changes, not on every +1 tap
    const sp = b.querySelector(".speak"), key = m.n + ":" + (sp ? sp.dataset.say : "");
    updateTimer(); show("mission"); wireSpeak(b, key !== lastMissionKey); lastMissionKey = key;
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
    else if (m.type === "draw") A.toast("Time! Show and tell: hold up your drawings.");
    else A.toast("Time's up for this mission!");
  }

  // ---------- notebook ----------
  function notesView() {
    const c = cs(), found = E.cluesFound(st), p = E.plan(c, st);
    $("#notesCount").textContent = `Clues found: ${found} of ${st.clues}. Tap a suspect to cross them out or bring them back.`;
    $("#notesClues").innerHTML = p.slice(0, found).map(cl => `<li>${esc(E.clueText(cl, c))}</li>`).join("") || "<li>No clues yet. The first stop is coming.</li>";
    const draw = () => { const order = c.suspects.map((s, i) => i).sort((a, b) => st.crossed.includes(a) - st.crossed.includes(b)); rows($("#notesGrid"), { order, onTap: i => { crossTap(i); draw(); } }); };
    draw(); $("#topLbl").textContent = "NOTEBOOK"; show("notes");
  }
  $("#notesBack").onclick = () => { if (st.mission) missionView(); else route(); };

  // ---------- vote ----------
  function voteView() {
    if (st.status !== "voting") { st.status = "voting"; save(); }
    voter = st.players.findIndex(p => st.votes[p] == null);
    if (voter < 0) return solvedView();
    const p = st.players[voter], c = cs(); pick = null;
    $("#voteSub").textContent = "Time to vote!";
    $("#voteWho").innerHTML = sayCard(voter === 0 ? "We're here! Detectives, who did it? " + p + ", you go first: who is the thief?" : p + ", who do you think did it?");
    const order = c.suspects.map((s, i) => i).sort((a, b) => st.crossed.includes(a) - st.crossed.includes(b));
    const draw = () => rows($("#voteGrid"), { order, pick, onTap: i => { pick = i; draw(); $("#voteNext").disabled = false; } });
    draw();
    $("#voteChips").innerHTML = st.players.map(q => `<span class="chip${st.votes[q] != null ? " on" : ""}">${esc(q)}${st.votes[q] != null ? " ✔" : ""}</span>`).join("");
    $("#voteNext").disabled = true;
    $("#voteNext").textContent = voter < st.players.length - 1 ? "Next: " + st.players[voter + 1] : "Reveal the answer";
    $("#topLbl").textContent = "ARRIVAL"; show("vote"); wireSpeak($("#voteWho"), true);
  }
  $("#voteNext").onclick = () => { if (pick == null) return; E.vote(st, st.players[voter], pick); save(); voteView(); };

  function solvedView() {
    const c = cs(), r = E.result(c, st), s = c.suspects[c.culpritIndex];
    $("#solvedTitle").textContent = "It was " + s.name + "!";
    $("#solvedPic").innerHTML = CH.portrait(s, 130);
    $("#solvedStory").className = ""; $("#solvedStory").innerHTML = sayCard("It was " + s.name + "! " + c.ending);
    $("#solvedLead").textContent = "⭐ " + r.leads.join(" & ") + (r.top ? ", " + r.top + " star" + (r.top === 1 ? "" : "s") : "");
    $("#solvedWho").textContent = r.solvers.length === st.players.length ? (st.players.length > 1 ? "Everyone solved the case!" : "You solved the case!")
      : r.solvers.length ? "Solved the case: " + r.solvers.join(", ") + "." : "The thief fooled everyone this time. Try another case on the way home!";
    const solved = A.store.get(KEY_SOLVED) || []; if (!solved.includes(c.id)) { solved.push(c.id); A.store.set(KEY_SOLVED, solved); }
    st.status = "done"; save();
    $("#topLbl").textContent = "CASE SOLVED"; show("solved"); wireSpeak($("#solvedStory"), true);
  }
  $("#againBtn").onclick = () => { st = null; A.store.del(KEY); draft.caseId = null; setupView(); };
  $("#homeBtn").onclick = () => { st = null; A.store.del(KEY); welcome(); };

  // ---------- where are we? ----------
  function route() {
    if (!st || st.status === "done") return welcome();
    if (st.status === "voting") return voteView();
    const s = E.due(st, now());
    if (s) { E.missionTick(st, now()); save(); return stopView(s); }
    if (E.readyToArrive(st, now())) { E.arrive(st); save(); return voteView(); }
    if (maybeStartMission() || st.mission) return missionView();
    road();
  }
  function onTick() {
    if (!st || st.status !== "driving") return;
    const v = document.querySelector(".view:not([hidden])"); if (!v) return;
    const had = st.mission;
    E.missionTick(st, now());
    if (had && !st.mission) { save(); missionEndedByClock(had); if (v.id === "mission") return route(); }
    if (v.id === "mission") { updateTimer(); if (E.due(st, now())) return route(); const m = st.mission; if (m && m.type === "count" && !m.stop && now() >= m.countEnd && !m.shownEnd) { m.shownEnd = true; chime(); missionView(); } return; }
    if (v.id === "road") {
      if (E.due(st, now()) || E.readyToArrive(st, now())) return route();
      if (maybeStartMission()) return missionView();
      const y = window.scrollY;   // refresh in place: never move the page under the reader's finger
      if (Date.now() % 5000 < 1000) road(); else missionCard();
      if (window.scrollY !== y) window.scrollTo(0, y);
    } else if (v.id === "notes" && E.due(st, now())) route();
  }
  setInterval(onTick, 1000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) onTick(); });
  if (canSpeak) { try { speechSynthesis.getVoices(); } catch (e) {} }
  window.__trip = { get st() { return st; }, set st(v) { st = v; }, route, E };
  route();
  A.registerSW("../sw.js");
  // static illustrations on the in-between screens
  if (window.TripIll) { [["#illWelcome", "welcome"], ["#illKit", "kit"], ["#illSolved", "solved"]].forEach(([s, k]) => { const e = $(s); if (e) e.innerHTML = TripIll[k](); }); }
})();
