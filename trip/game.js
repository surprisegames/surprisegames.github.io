/* SurpriseGames · Are We Nearly There? · screens v2: one short case per leg (Matt, 11.12.2026).
   Host mode: a grown-up in the front reads the phone out loud and passes it back when the kids need to look. */
(function () {
  "use strict";
  const A = window.SSApp, E = window.TripEngine, G = window.TripCaseGen, T = window.TripTasks, P = window.TripPeople;
  const $ = s => document.querySelector(s);
  const KEY = "sg-trip-v2", KEY_PLAYERS = "sg-trip-players", KEY_VOICE = "sg-trip-voice", KEY_LEVEL = "sg-trip-level";
  const LENGTHS = [20, 30, 45, 60, 75, 90, 105, 120, 150, 180, 210, 240, 300, 360, 420, 480, 600];
  const LEVELS = [["easy", "Easy", "3 suspects"], ["medium", "Medium", "4 suspects"], ["hard", "Hard", "5 suspects"], ["grow", "Easy to hard", "gets trickier as you go"]];
  const LVNAME = { easy: "Easy", medium: "Medium", hard: "Hard" };
  let st = A.store.get(KEY);
  if (st && st.v !== 2) st = null;
  let draft = { li: 7, players: A.store.get(KEY_PLAYERS) || [], dest: "", paper: true, level: A.store.get(KEY_LEVEL) || null };
  let voice = !!A.store.get(KEY_VOICE);

  const save = () => A.store.set(KEY, st);
  const now = () => Date.now();
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const fmtLen = m => m < 60 ? m + " min" : (m % 60 ? Math.floor(m / 60) + " h " + (m % 60) + " min" : m / 60 + " h");
  const legNo = () => E.leg(st) + 1;
  const cs = () => E.current(st);
  const cstate = () => st.cases[E.leg(st)];
  const traitWords = c => ({ hat: "hats", glasses: "glasses", top: "tops", hold: "things they're holding", hair: "hair" });
  const lookAt = c => c.traits.map(t => traitWords(c)[t]);
  const listWords = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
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
  function sayCard(text, cls) {
    return `<p class="cue">📣 Read this out loud</p><div class="say ${cls || ""}">${esc(text)}</div>${canSpeak ? `<button class="speak" data-say="${esc(text)}">🔊 Read it for me</button>` : ""}`;
  }
  function wireSpeak(root, auto) {
    root.querySelectorAll(".speak").forEach(b => b.onclick = () => speak(b.dataset.say));
    if (auto && voice) { const b = root.querySelector(".speak"); if (b) setTimeout(() => speak(b.dataset.say), 250); }
  }

  // ---------- suspects ----------
  function grid(el, c, opts) {
    opts = opts || {};
    const crossed = opts.crossed || [];
    el.className = c.n <= 4 ? "grid2" : "grid2 five";
    el.innerHTML = c.suspects.map((s, i) => {
      const x = crossed.includes(i);
      return `<button class="bs${x ? " x" : ""}${opts.pick === i ? " pick" : ""}" data-i="${i}" aria-pressed="${x}" aria-label="${esc(s.name)}: ${esc(G.describe(s, c.traits))}">${P.portrait(s, 160, "A")}<b>${esc(s.name)}</b></button>`;
    }).join("");
    el.querySelectorAll(".bs").forEach(b => b.onclick = () => opts.onTap && opts.onTap(+b.dataset.i));
  }
  function kidButtons(el, onPick, nobody) {
    el.className = "kids";
    el.innerHTML = st.players.map(p => `<button data-p="${esc(p)}">${esc(p)}</button>`).join("") + (nobody ? `<button class="off" data-p="">${nobody}</button>` : "");
    el.querySelectorAll("button").forEach(b => b.onclick = () => onPick(b.dataset.p));
  }
  // secret answers: hidden until tapped twice (kids often hold the phone), one tap hides again
  function twoTaps(el, showFn, hideFn) {
    let n = 0, t = 0, open = false;
    el.onclick = () => {
      if (open) { open = false; n = 0; hideFn(el); return; }
      const t2 = Date.now(); n = t2 - t < 2500 ? n + 1 : 1; t = t2;
      if (n >= 2) { open = true; n = 0; showFn(el); } else el.querySelector(".hint").textContent = "Tap once more to show";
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
      box.innerHTML = `<div class="card"><b>${c.emoji} Case ${legNo()} of ${st.stops.length}: ${esc(c.title)}</b><br><span class="hint">Trip in progress</span></div><button class="main wide" id="resumeBtn">Carry on</button>`;
      $("#resumeBtn").onclick = () => route();
      $("#newBtn").className = "ghost wide";
    } else { box.innerHTML = ""; $("#newBtn").className = "main wide"; }
    show("welcome");
  }
  function confirmEnd() { return window.confirm("End the trip in progress? Its cases and stars will be cleared."); }
  $("#newBtn").onclick = () => { if (st && st.status !== "done") { if (!confirmEnd()) return; st = null; A.store.del(KEY); } setupView(); };
  $("#bingoBtn").onclick = () => { location.href = "../spot/"; };
  $("#howBtn").onclick = () => openSheet("#howSheet");
  $("#howClose").onclick = () => closeSheet("#howSheet");
  $("#setBtn").onclick = () => $("#menuBtn").onclick();
  $("#setClose").onclick = () => closeSheet("#setSheet");
  $("#menuBtn").onclick = () => { $("#endTripBtn").hidden = !st || st.status === "done"; voiceLabel(); openSheet("#setSheet"); };
  $("#howBtn2").onclick = () => { closeSheet("#setSheet"); openSheet("#howSheet"); };
  $("#voiceBtn").onclick = () => { if (!canSpeak) return; voice = !voice; A.store.set(KEY_VOICE, voice); voiceLabel(); if (voice) speak("Read aloud is on. I'll read the cases, games and clues."); };
  $("#newTripBtn").onclick = () => { if (st && st.status !== "done" && !confirmEnd()) return; st = null; A.store.del(KEY); closeSheet("#setSheet"); setupView(); };
  $("#endTripBtn").onclick = () => { if (st && st.status !== "done" && !confirmEnd()) return; st = null; A.store.del(KEY); closeSheet("#setSheet"); welcome(); };

  // ---------- setup ----------
  function setupView() { $("#destIn").value = draft.dest; renderLen(); renderPlayers(); $("#setupErr").hidden = true; $("#topLbl").textContent = "NEW TRIP"; show("setup"); }
  function curLevel() { const m = LENGTHS[draft.li]; return draft.level || (E.growFits(m) ? "grow" : "easy"); }
  function renderLen() {
    const m = LENGTHS[draft.li], n = E.legsFor(m);
    $("#minOut").textContent = fmtLen(m) + (draft.li === LENGTHS.length - 1 ? "+" : "");
    $("#minHint").innerHTML = `That makes <b>${n} case${n === 1 ? "" : "s"}</b>, one for every part of the drive (about ${Math.round(m / n)} minutes each). Road games and clue hunts in between.`;
    renderLevels();
  }
  function renderLevels() {
    const m = LENGTHS[draft.li], lv = curLevel(), fits = E.growFits(m);
    $("#levels").innerHTML = LEVELS.map(([k, t, d]) => `<button class="lv${lv === k ? " on" : ""}" data-k="${k}" aria-pressed="${lv === k}"><b>${t}</b><small>${d}</small></button>`).join("");
    $("#levels").querySelectorAll("button").forEach(b => b.onclick = () => { draft.level = b.dataset.k; A.store.set(KEY_LEVEL, draft.level); renderLevels(); });
    const plan = Array.from({ length: E.legsFor(m) }, (x, i) => LVNAME[E.levelFor(i, E.legsFor(m), lv)]);
    $("#levelHint").innerHTML = (fits && lv !== "grow" ? "💡 This drive is long enough to start easy and get harder: try <b>Easy to hard</b>.<br>" : "") +
      (lv === "grow" ? "Cases: " + plan.join(" → ") : "");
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
  $("#toKitBtn").onclick = () => {
    addName();
    if (!draft.players.length) { $("#setupErr").textContent = "Add at least one detective."; $("#setupErr").hidden = false; return; }
    draft.dest = $("#destIn").value.trim(); A.store.set(KEY_PLAYERS, draft.players); kitView();
  };

  // ---------- what you need ----------
  function kitView() {
    const n = draft.players.length;
    $("#kitList").innerHTML = `<li>✏️ <b>A pencil for each detective</b> (${n}), for notes and drawing games.</li>
      <li>📝 <b>Some blank paper.</b></li>
      <li>📚 <b>Something hard to lean on:</b> a book or a clipboard.</li>
      <li>🙋 <b>One grown-up host</b> in the front seat to read the phone out loud. Not the driver!</li>`;
    $("#paperChk").checked = draft.paper;
    $("#topLbl").textContent = "BEFORE YOU GO"; show("kit");
  }
  $("#paperChk").onchange = () => { draft.paper = $("#paperChk").checked; };
  $("#back4").onclick = setupView;
  $("#goBtn").onclick = () => {
    st = E.newTrip({ minutes: LENGTHS[draft.li], players: draft.players, level: curLevel(), dest: draft.dest, paper: draft.paper, now: now(), salt: Math.floor(Math.random() * 9973) });
    save(); A.toast("Have a good trip! The phone rings for every game, clue and stop."); route();
  };

  // ---------- on the road ----------
  function routeSvg() {
    const n = st.stops.length, Wd = 340, pts = [];
    for (let i = 0; i <= n; i++) pts.push([16 + i * (Wd - 32) / n, 50 + Math.sin(i * 1.1) * 20]);
    const d = pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
    let c = `<circle cx="${pts[0][0]}" cy="${pts[0][1]}" r="7" fill="#12343b"/>`;
    st.stops.forEach((s, i) => {
      const p = pts[i + 1], last = i === n - 1, cur = i === E.leg(st) && !s.done;
      c += last ? `<text x="${p[0]}" y="${p[1] + 8}" font-size="22" text-anchor="middle">🏁</text>`
        : `<circle cx="${p[0]}" cy="${p[1]}" r="${cur ? 12 : 10}" fill="${s.done ? "#0f7a5c" : "#fff"}" stroke="${cur ? "#e8a21a" : "#12343b"}" stroke-width="${cur ? 3.5 : 2.5}"/><text x="${p[0]}" y="${p[1] + 4}" font-size="10" text-anchor="middle" fill="${s.done ? "#fff" : "#12343b"}" font-weight="700">${s.done ? "✔" : i + 1}</text>`;
    });
    const frac = Math.max(0, Math.min(1, (now() - st.start) / (st.arrival - st.start)));
    const seg = frac * n, k = Math.min(n - 1, Math.floor(seg)), t = seg - k, a = pts[k], b = pts[k + 1];
    return `<svg viewBox="0 0 ${Wd} 96" aria-hidden="true"><path d="${d}" fill="none" stroke="#12343b" stroke-width="4" stroke-dasharray="10 7" stroke-linecap="round"/>${c}<text x="${a[0] + (b[0] - a[0]) * t}" y="${a[1] + (b[1] - a[1]) * t - 10}" font-size="24" text-anchor="middle">🚗</text></svg><div class="legend"><span>● a case is solved at every stop</span><span>🏁 arrival</span></div>`;
  }
  function road() {
    if (st.status === "done") return finalView();
    const t = now(), i = E.leg(st), c = cs(), cst = cstate();
    const pct = Math.max(0, Math.min(99, Math.round((t - st.start) / (st.arrival - st.start) * 100)));
    $("#roadTitle").textContent = (st.dest ? "To " + st.dest : "On the road") + " · " + fmtLen(st.minutes + st.traffic);
    $("#roadSub").textContent = st.paused ? "Paused for a break" : pct + "% of the way";
    $("#route").innerHTML = routeSvg();
    const nx = E.nextStop(st), t0 = E.legStart(st, i), t1 = nx ? nx.t : st.arrival;
    if (window.TripIll) $("#roadIll").innerHTML = TripIll.road(st.paused ? 0 : (t - t0) / Math.max(1, t1 - t0));
    const need = E.cluesNeeded(st, i), left = E.alive(st, i, cst.shown).length;
    $("#caseBox").innerHTML = cst.met ? `<h3>${c.emoji} Case ${i + 1} of ${st.stops.length}: ${esc(c.title)}</h3><p class="hint">${LVNAME[c.level]} · clues ${cst.shown} of ${need} · ${left} suspect${left === 1 ? "" : "s"} left</p><button class="ghost wide" id="noteBtn">🔍 Suspects and clues</button>`
      : `<h3>🕵️ Case ${i + 1} of ${st.stops.length} is about to start</h3>`;
    if (cst.met) $("#noteBtn").onclick = notesView;
    if (st.paused) { $("#nextLbl").textContent = "Paused"; $("#nextIn").textContent = "☕"; }
    else { $("#nextLbl").textContent = i === st.stops.length - 1 ? "Arriving in about" : "Next stop in"; $("#nextIn").textContent = Math.max(0, Math.ceil((t1 - t) / 60000)) + " min"; }
    $("#pauseBtn").textContent = st.paused ? "▶ Carry on" : "☕ Pause";
    $("#nearBtn").textContent = i === st.stops.length - 1 ? "We're here!" : "We're nearly there!";
    $("#topLbl").textContent = "CASE " + (i + 1) + " OF " + st.stops.length;
    missionCard(); show("road");
  }
  $("#trafficBtn").onclick = () => { E.addTraffic(st, now(), 10); save(); A.toast("Stops moved 10 minutes later."); road(); };
  $("#pauseBtn").onclick = () => { if (st.paused) E.resume(st, now()); else E.pause(st, now()); save(); road(); };
  $("#nearBtn").onclick = () => { E.nearlyThere(st, now()); save(); route(); };

  // ---------- road games, clue hunts and new cases ----------
  const MNAME = { case: "🕵️ New case", clue: "🔎 Clue hunt", quiz: "🕵️ Detective riddles", race: "👀 Window race", fun: "🎵 Car challenge", count: "🔢 Guess & count", mini: "⚡ Quick spot", draw: "✏️ Drawing game" };
  const MDESC = { case: "Meet the suspects and look closely.", clue: "Spot something out of the window to open the next clue.", quiz: "Riddles about the suspects. First to shout the right one wins a star.",
    race: "3 things to spot out of the window. First to see each one gets a star.", fun: "A game for the whole car, just fun.", count: "Everyone guesses, then count out loud together. Right guess wins a star.",
    mini: "One thing to spot in one minute.", draw: "Paper and pencils out! Show and tell when the time is up." };
  function missionCard() {
    const el = $("#missionCard"), m = st.mission;
    if (st.paused) { el.innerHTML = ""; return; }
    if (m) {
      const left = Math.max(0, Math.ceil((m.end - now()) / 1000));
      el.innerHTML = `<div class="mis"><span class="k">${m.type === "case" ? "NEW CASE" : "ROAD GAME"} · ${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")} LEFT</span><h3>${MNAME[m.type]}</h3><p class="hint">${MDESC[m.type]}</p><button class="main wide red" id="mGo" style="margin-top:8px">Go</button></div>`;
      $("#mGo").onclick = missionView;
    } else {
      const wait = Math.max(0, Math.ceil(((st.mGapUntil || 0) - now()) / 1000));
      el.innerHTML = wait > 0 ? `<div class="mis"><span class="k">NEXT GAME IN ${wait} S</span><p class="hint">Quick breather.</p></div>` : "";
    }
  }
  function maybeStartMission() {
    if (!st || st.status !== "driving") return false;
    E.missionTick(st, now());
    if (E.missionDue(st, now())) { E.startMission(st, now(), T); save(); chime(); return true; }
    return false;
  }
  let lastKey = "", clueOpen = null;
  function missionView() {
    const m = st.mission; if (!m) return road();
    const c = cs(), b = $("#mBody"), cst = cstate();
    $("#topLbl").textContent = "CASE " + legNo() + " OF " + st.stops.length;
    if (m.type === "case") {
      const look = listWords(lookAt(c));
      b.innerHTML = `<div class="hdr"><h2>${c.emoji} New case ${legNo()} of ${st.stops.length}</h2><p>${LVNAME[c.level]} · ${c.n} suspects</p></div>` +
        sayCard(c.intro + " Here are the " + c.n + " suspects. Detectives, look very closely at the " + look + "! Then I'll hide them.") +
        `<p class="cue">Pass the phone back · look at the ${esc(look)}</p><div id="caseGrid"></div><button class="main wide" id="caseGo">We've looked closely. Off we go!</button>`;
      grid($("#caseGrid"), c);
      $("#caseGo").onclick = () => { E.endMission(st, now()); save(); A.toast("Case " + legNo() + " is on! Clue hunts are coming."); road(); };
    } else if (m.type === "clue") {
      if (clueOpen === m.n) return clueView(m);
      const text = "Clue hunt! First to spot this opens clue " + (m.k + 1) + ": " + T.spot[m.item].replace(/^\w/, x => x.toLowerCase()) + "!";
      b.innerHTML = `<div class="hdr green"><h2>🔎 Clue hunt</h2><p>Clue ${m.k + 1} of ${E.cluesNeeded(st, E.leg(st))} · ${esc(c.title)}</p></div>${sayCard(text, "green")}<p class="cue">Who saw it first?</p><div id="clKids"></div><button class="ghost wide" id="clSwap">Nothing like that here: new thing to spot</button><button class="link" id="clAnyway">Nobody spotted it: open the clue anyway</button>`;
      const open = who => { E.openClue(st, who || null); if (who) A.toast("⭐ A star for " + who + "!"); clueOpen = m.n; save(); clueView(m); };
      kidButtons($("#clKids"), p => open(p));
      $("#clSwap").onclick = () => { m.swap++; m.item = (m.item + 7 + m.swap) % T.spot.length; save(); missionView(); };
      $("#clAnyway").onclick = () => open(null);
    } else if (m.type === "quiz") {
      const q = m.qs[m.at];
      if (!q) { E.endMission(st, now()); save(); A.toast("Riddles done!"); return road(); }
      if (m.won != null) {
        b.innerHTML = `<div class="hdr"><h2>🕵️ Detective riddles</h2><p>Riddle ${m.at + 1} of ${m.qs.length}</p></div><div class="answer" style="font-size:20px">It was<b>${esc(c.suspects[q.a].name)}</b></div><div class="center pic">${P.portrait(c.suspects[q.a], 170, "A")}</div><div class="say green">${m.won ? "⭐ A star for " + esc(m.won) + "!" : "Nobody got it this time."}</div><button class="main wide" id="qNext">${m.at + 1 < m.qs.length ? "Next riddle" : "Finish"}</button>`;
        $("#qNext").onclick = () => { m.at++; m.won = null; save(); missionView(); };
      } else {
        b.innerHTML = `<div class="hdr"><h2>🕵️ Detective riddles</h2><p>Riddle ${m.at + 1} of ${m.qs.length}</p></div>${sayCard(q.r)}<button class="answer wide" id="qAns">🙈 Answer hidden<br><span class="hint">Grown-ups: tap twice to show</span></button><p class="cue">Who shouted it first?</p><div id="qKids"></div>`;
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
      b.innerHTML = `<div class="hdr ${m.type === "fun" ? "blue" : "gold"}"><h2>${MNAME[m.type]}</h2><p>${m.type === "draw" ? "Paper and pencils out" : "For the whole car"}</p></div>${sayCard(text, m.type === "fun" ? "blue" : "gold")}<button class="main wide" id="mDone">Done!</button><button class="ghost wide" id="mAnother">Another one</button>`;
      $("#mAnother").onclick = () => { m.k = (m.k + 1) % (m.type === "fun" ? T.fun.length : T.draw.length); save(); missionView(); };
      $("#mDone").onclick = () => { E.endMission(st, now()); save(); road(); };
    } else if (m.type === "count") {
      const counting = now() < m.countEnd && !m.stop;
      if (counting) {
        b.innerHTML = `<div class="hdr gold"><h2>🔢 Guess & count</h2><p>${esc(m.thing)}</p></div>${sayCard("Guess and count! Everyone, shout out a guess: how many " + m.thing + " will we see? Then count them out loud together!", "gold")}<div class="box center"><p class="hint">Counted so far</p><div class="big">${m.counted}</div><div class="row" style="margin-top:8px"><button class="ghost" id="mMinus" style="flex:0 0 72px">−1</button><button class="main" id="mPlus">+1</button></div></div><button class="link" id="mStop">Stop counting</button>`;
        $("#mPlus").onclick = () => { m.counted++; save(); $(".big", b); missionView(); };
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
    const sp = b.querySelector(".speak"), key = m.n + ":" + (sp ? sp.dataset.say : "");
    updateTimer(); show("mission"); wireSpeak(b, key !== lastKey); lastKey = key;
  }
  // the clue itself: read it, let the back seat work out who's out, hidden answer for the grown-up
  function clueView(m) {
    const i = E.leg(st), c = cs(), k = cstate().shown - 1, cl = c.clues[k], before = E.alive(st, i, k), after = E.alive(st, i, k + 1);
    const out = before.filter(x => !after.includes(x)), b = $("#mBody");
    b.innerHTML = `<div class="hdr green"><h2>🔎 Clue ${k + 1} of ${c.clues.length}</h2><p>${esc(c.title)}</p></div>${sayCard("Clue " + (k + 1) + ": " + G.clueText(cl), "green")}<p class="cue">Now ask: who can we cross out?</p><button class="answer wide" id="clAns">🙈 Answer hidden<br><span class="hint">Grown-ups: tap twice to show</span></button><button class="main wide" id="clDone">Back on the road</button><button class="ghost wide" id="clSus">🔍 Look at the suspects</button>`;
    twoTaps($("#clAns"), el => { el.innerHTML = `Cross out:<b>${out.map(x => esc(c.suspects[x].name)).join(", ")}</b><span class="hint">${after.length} suspect${after.length === 1 ? "" : "s"} left${after.length === 1 ? ". Keep it secret until the stop!" : ""} · tap to hide</span>`; out.forEach(x => { if (!cstate().crossed.includes(x)) cstate().crossed.push(x); }); save(); },
      el => { el.innerHTML = `🙈 Answer hidden<br><span class="hint">Grown-ups: tap twice to show</span>`; });
    $("#clDone").onclick = () => { clueOpen = null; if (st.mission && st.mission.type === "clue") E.endMission(st, now()); save(); route(); };
    $("#clSus").onclick = notesView;
    updateTimer(); show("mission"); const key = "clue:" + k + ":" + i; wireSpeak(b, key !== lastKey); lastKey = key;
  }
  function updateTimer() {
    const m = st && st.mission; if (!m) { $("#mBar").style.width = "0%"; $("#mLeft").textContent = ""; return; }
    const tot = m.end - m.start, left = Math.max(0, m.end - now());
    $("#mBar").style.width = (100 * left / tot).toFixed(1) + "%";
    const sL = Math.ceil(left / 1000); $("#mLeft").textContent = Math.floor(sL / 60) + ":" + String(sL % 60).padStart(2, "0");
  }
  $("#mRoad").onclick = road;
  $("#mNotes").onclick = notesView;
  function missionEndedByClock(m) {
    if (m.type === "count") { const w = Object.keys(m.stars); A.toast("Time! Counted " + m.counted + ". " + (w.length ? "⭐ " + w.join(", ") : "Nobody guessed right this time.")); }
    else if (m.type === "draw") A.toast("Time! Show and tell: hold up your drawings.");
    else if (m.type === "clue") A.toast("Time! The clue opens by itself. Look in Suspects and clues.");
    else if (m.type === "case") A.toast("Case " + legNo() + " is on!");
    else A.toast("Time's up for this game!");
  }

  // ---------- suspects and clues ----------
  function notesView() {
    const i = E.leg(st), c = cs(), cst = cstate();
    $("#notesTitle").textContent = c.emoji + " " + c.title;
    $("#notesCount").textContent = `Case ${i + 1} of ${st.stops.length} · clues ${cst.shown} of ${c.clues.length}`;
    $("#notesClues").innerHTML = c.clues.slice(0, cst.shown).map(cl => `<li>${esc(G.clueText(cl))}</li>`).join("") || "<li>No clues yet. A clue hunt is coming.</li>";
    const draw = () => grid($("#notesGrid"), c, { crossed: cst.crossed, onTap: x => { const k = cst.crossed.indexOf(x); if (k > -1) cst.crossed.splice(k, 1); else cst.crossed.push(x); save(); draw(); } });
    draw(); $("#topLbl").textContent = "SUSPECTS"; show("notes");
  }
  $("#notesBack").onclick = () => { if (st.mission) missionView(); else route(); };

  // ---------- at the stop: solve the case ----------
  let solveStep = 0, right = [];
  function solveView() {
    const i = E.leg(st), c = cs(), cst = cstate(), last = i === st.stops.length - 1;
    if (curView !== "solve") { chime(); solveStep = 0; right = []; }
    $("#solveTitle").textContent = last ? "🏁 We're here! Solve case " + (i + 1) : "🛑 Stop " + (i + 1) + ": solve the case!";
    $("#solveSub").textContent = c.emoji + " " + c.title;
    $("#topLbl").textContent = "CASE " + (i + 1) + " OF " + st.stops.length;
    const b = $("#solveBody");
    if (solveStep === 0) {
      const missing = c.clues.length - cst.shown;
      E.revealRest(st); save();
      const cl = c.clues.map((x, j) => `<li>${esc(G.clueText(x))}</li>`).join("");
      b.innerHTML = (missing > 0 ? sayCard((missing === 1 ? "One more clue before we solve it! " : "The last clues before we solve it! ") + c.clues.slice(c.clues.length - missing).map(G.clueText).join(" "), "green") : "") +
        `<div class="card"><h3>All the clues</h3><ol class="found">${cl}</ol></div>` +
        sayCard("Detectives, think hard! On 3, everyone point at the thief. One, two, three!") +
        `<div id="solveGrid"></div><button class="main wide" id="revealBtn">Reveal the thief</button>`;
      grid($("#solveGrid"), c, { crossed: cst.crossed });
      $("#revealBtn").onclick = () => { solveStep = 1; solveView(); };
    } else {
      const s = c.suspects[c.thief];
      b.innerHTML = `<div class="answer" style="font-size:22px">It was<b>${esc(s.name)}!</b></div><div class="center pic">${P.portrait(s, 190, "A")}</div>${sayCard(c.ending, "gold")}<p class="cue">Who pointed at ${esc(s.name)}? Tap everyone who got it</p><div id="rightKids" class="kids"></div><button class="main wide" id="nextCaseBtn">${last ? "See who's the detective of the trip" : "Next case!"}</button>`;
      const el = $("#rightKids");
      el.innerHTML = st.players.map(p => `<button class="${right.includes(p) ? "on" : ""}" data-p="${esc(p)}" aria-pressed="${right.includes(p)}">${right.includes(p) ? "⭐ " : ""}${esc(p)}</button>`).join("");
      el.querySelectorAll("button").forEach(x => x.onclick = () => { const p = x.dataset.p, k = right.indexOf(p); if (k > -1) right.splice(k, 1); else right.push(p); solveView(); });
      $("#nextCaseBtn").onclick = () => { E.solve(st, right, now()); save(); if (right.length) A.toast("⭐ A star for " + right.join(", ") + "!"); route(); };
    }
    show("solve"); wireSpeak(b, true);
  }

  // ---------- end of the trip ----------
  function finalView() {
    const r = E.result(st);
    $("#solvedTitle").textContent = (st.dest ? "Welcome to " + st.dest + "!" : "Trip complete!");
    $("#solvedLead").textContent = "⭐ " + r.leads.join(" & ") + (r.top ? ", " + r.top + " star" + (r.top === 1 ? "" : "s") : "");
    $("#solvedWho").textContent = r.cases + " case" + (r.cases === 1 ? "" : "s") + " solved on the way.";
    $("#solvedTable").innerHTML = `<h3>Stars</h3>` + st.players.slice().sort((a, b) => st.stars[b] - st.stars[a]).map(p => `<div class="srow2"><b>${esc(p)}</b><span>⭐ ${st.stars[p]} · cracked ${r.solvedBy[p]} case${r.solvedBy[p] === 1 ? "" : "s"}</span></div>`).join("");
    $("#topLbl").textContent = "TRIP COMPLETE"; show("solved");
  }
  $("#againBtn").onclick = () => { st = null; A.store.del(KEY); setupView(); };
  $("#homeBtn").onclick = () => { st = null; A.store.del(KEY); welcome(); };

  // ---------- where are we? ----------
  function route() {
    if (!st) return welcome();
    if (st.status === "done") return finalView();
    if (E.due(st, now())) { E.missionTick(st, now()); save(); return solveView(); }
    if (maybeStartMission() || st.mission) return missionView();
    road();
  }
  function onTick() {
    if (!st || st.status !== "driving") return;
    const v = document.querySelector(".view:not([hidden])"); if (!v || v.id === "solve") return;
    const had = st.mission;
    E.missionTick(st, now());
    if (had && !st.mission) { save(); missionEndedByClock(had); if (v.id === "mission") { clueOpen = null; return route(); } }
    if (v.id === "mission") { updateTimer(); if (E.due(st, now())) return route(); const m = st.mission; if (m && m.type === "count" && !m.stop && now() >= m.countEnd && !m.shownEnd) { m.shownEnd = true; chime(); missionView(); } return; }
    if (v.id === "road") {
      if (E.due(st, now())) return route();
      if (maybeStartMission()) return missionView();
      const y = window.scrollY;
      if (Date.now() % 5000 < 1000) road(); else missionCard();
      if (window.scrollY !== y) window.scrollTo(0, y);
    } else if (v.id === "notes" && E.due(st, now())) route();
  }
  setInterval(onTick, 1000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) onTick(); });
  if (canSpeak) { try { speechSynthesis.getVoices(); } catch (e) {} }
  window.__trip = { get st() { return st; }, set st(v) { st = v; }, route, E };
  if (window.TripIll) { [["#illWelcome", "welcome"], ["#illKit", "kit"], ["#illSolved", "solved"]].forEach(([s, k]) => { const e = $(s); if (e) e.innerHTML = TripIll[k](); }); }
  route();
  A.registerSW("../sw.js");
})();
