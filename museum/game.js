/* Tiptoe Treasure — screens and flow. Rules: museum-engine.js. Microphone and screen: listen.js. */
(function () {
  "use strict";
  const A = window.SSApp, F = window.SSFun, M = window.MuseumEngine, Ears = window.MuseumEars;
  const $ = s => document.querySelector(s);
  const KEY = "museum.v1", SET = "museum.settings", PREF = "museum.prefs";
  const P = id => M.PLAYERS.find(p => p.id === id);
  let st = A.store.get(KEY);
  let cfg = Object.assign({ sec: 12, sens: "normal", snd: 1 }, A.store.get(SET) || {});
  let pref = Object.assign({ players: ["fox", "rabbit", "bear"], mode: "race", museum: 1, stake: "" }, A.store.get(PREF) || {});
  let micReady = false, busy = false;
  let marks = {}, fins = {}, dawnPick = {};

  function save() { if (st) A.store.set(KEY, st); else A.store.del(KEY); }
  function saveCfg() { A.store.set(SET, cfg); }
  function show(id) {
    document.querySelectorAll(".view").forEach(v => { v.hidden = v.id !== id; });
    window.scrollTo(0, 0);
    const inGame = st && !["welcome", "setup"].includes(id);
    $("#topLbl").textContent = inGame ? `MUSEUM ${st.museum}${st.phase !== "won" ? ` · ROUND ${st.round}/${M.dawn(st)}` : ""}` : "";
  }
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  // ---------- welcome ----------
  function welcome() {
    const box = $("#resumeBox"); box.innerHTML = "";
    if (st && st.phase !== "won") {
      box.innerHTML = `<div class="note" style="background:var(--plum-3)">A game is waiting: <b>Museum ${st.museum}, round ${st.round}</b> · ${st.players.map(id => P(id).em).join(" ")}</div>
        <button class="main wide" id="resumeBtn">Continue the game</button>`;
      $("#resumeBtn").onclick = resume;
      $("#newBtn").className = "ghost wide";
    } else $("#newBtn").className = "main wide";
    show("welcome");
  }
  function resume() {
    if (st.phase === "mic") { micView(false); return; }
    if (st.micMode === "mic" && !micReady) { micView(true); return; }
    Ears.awake(); ready();
  }

  // ---------- setup ----------
  let pick = pref.players.slice(), mode = pref.mode;
  function setup() {
    pick = pref.players.slice(); mode = pref.mode;
    const ch = $("#chips");
    ch.innerHTML = M.PLAYERS.map(p => `<button data-id="${p.id}" style="background:${p.color}" aria-pressed="false"><span>${p.em}</span>${p.name}</button>`).join("");
    ch.querySelectorAll("button").forEach(b => b.onclick = () => {
      const id = b.dataset.id, i = pick.indexOf(id);
      if (i > -1) pick.splice(i, 1); else pick.push(id);
      paintChips();
    });
    paintChips();
    document.querySelectorAll("#modeSeg button").forEach(b => { b.classList.toggle("on", b.dataset.mode === mode); b.onclick = () => { mode = b.dataset.mode; document.querySelectorAll("#modeSeg button").forEach(x => x.classList.toggle("on", x === b)); }; });
    $("#musIn").value = pref.museum; musHint();
    $("#stakeIn").value = pref.stake || "";
    $("#setupErr").hidden = true;
    show("setup");
  }
  function paintChips() {
    document.querySelectorAll("#chips button").forEach(b => { const on = pick.includes(b.dataset.id); b.classList.toggle("off", !on); b.setAttribute("aria-pressed", on); });
    $("#pickHint").textContent = pick.length < 2 ? "Tap 2 to 6 players. Each player's plan shows their animal at the top." : `${pick.length} players: ${M.PLAYERS.filter(p => pick.includes(p.id)).map(p => p.name).join(", ")}.`;
  }
  function musVal() { let n = parseInt($("#musIn").value, 10); if (!(n >= 1)) n = 1; if (n > M.MUSEUM_COUNT) n = M.MUSEUM_COUNT; return n; }
  function musHint() {
    const n = musVal(), p = M.pagesFor(n);
    $("#musHint").innerHTML = `Print museum ${n}: pages <b>${p.plans[0]}–${p.plans[1]}</b> of the printables${p.little ? ` (big “little sneakers” plans: pages ${p.little[0]}–${p.little[1]})` : ""}. You only need the plans for the animals playing.`;
  }
  $("#musIn").addEventListener("input", musHint);
  $("#musIn").addEventListener("change", () => { $("#musIn").value = musVal(); musHint(); });
  $("#musMinus").onclick = () => { $("#musIn").value = musVal() > 1 ? musVal() - 1 : M.MUSEUM_COUNT; musHint(); };
  $("#musPlus").onclick = () => { $("#musIn").value = musVal() < M.MUSEUM_COUNT ? musVal() + 1 : 1; musHint(); };
  $("#musRand").onclick = () => { let n; do { n = 1 + Math.floor(Math.random() * M.MUSEUM_COUNT); } while (n === musVal()); $("#musIn").value = n; musHint(); };
  $("#goBtn").onclick = () => {
    try {
      st = M.newGame({ players: pick, mode, museum: musVal(), stake: $("#stakeIn").value });
      st.phase = "mic";
      pref = { players: st.players.slice(), mode, museum: st.museum, stake: st.stake }; A.store.set(PREF, pref);
      save();
      if (micReady) { st.micMode = "mic"; Ears.awake(); ready(); } else micView(false);
    } catch (e) { $("#setupErr").textContent = e.message; $("#setupErr").hidden = false; }
  };

  // ---------- microphone ----------
  function micView(again) {
    $("#micBtn").textContent = again ? "Turn the microphone back on" : "Turn on the microphone";
    $("#micErr").hidden = true;
    show("mic");
  }
  $("#micBtn").onclick = async () => {
    const aw = Ears.awake();
    try {
      await Ears.start(); micReady = true; st.micMode = "mic"; save();
      await aw; calibrate(() => ready());
    } catch (e) {
      $("#micErr").innerHTML = "The microphone is blocked. Allow it for this page in your browser settings (tap the icon next to the web address), then try again. Or play without it below.";
      $("#micErr").hidden = false;
    }
  };
  $("#noMicBtn").onclick = () => { Ears.awake(); st.micMode = "honest"; save(); ready(); };

  async function calibrate(then) {
    show("calib");
    const how = Ears.keepAwake;
    $("#awakeNote").textContent = how === "none" ? "Tip: turn off auto-lock in your phone settings while you play, so the screen stays on." : "☀️ The screen stays on while you play.";
    $("#calNum").textContent = "5";
    await Ears.calibrate(5, f => { $("#calNum").textContent = Math.max(1, Math.ceil(5 - f * 5)); });
    then();
  }

  // ---------- a round ----------
  function ready() {
    if (!st) { welcome(); return; }
    if (st.phase === "torch") { torch(); return; }
    if (st.phase === "dawn") { dawn(); return; }
    if (st.phase === "won") { won(); return; }
    st.phase = "ready"; save();
    $("#rdLbl").textContent = `ROUND ${st.round} OF ${M.dawn(st)} · DAWN AFTER ROUND ${M.dawn(st)}`;
    $("#rdTitle").textContent = st.round === 1 ? "Doors open. Pieces on your doors 🚪" : `Round ${st.round}`;
    const notes = [];
    if (st.round === 1) notes.push(`Everyone draws <b>3 move cards</b>. Say out loud what you're playing for${st.stake ? `: <b>${esc(st.stake)}</b>` : ""}.`);
    if (st.sneaking) notes.push("The last sneak didn't finish. Put your pieces back where they were and sneak again.");
    st.players.forEach(id => { if (st.cloak[id] && !st.home[id]) notes.push(`${P(id).em} <b>${P(id).name}</b> has the shadow cloak 🦇: the guard can't see them this round.`); });
    const left = M.dawn(st) - st.round + 1;
    if (left <= 3) notes.push(`🌅 Only ${left} round${left > 1 ? "s" : ""} until dawn!`);
    if (st.mode === "team") { const h = st.players.filter(id => st.home[id]).length; if (h) notes.push(`🤝 ${h} of ${st.players.length} are home already.`); }
    $("#rdNotes").innerHTML = notes.map(n => `<div class="note" style="background:var(--plum-3)">${n}</div>`).join("");
    show("ready");
  }
  $("#sneakBtn").onclick = () => sneak();

  function paintMood(i) {
    $("#moods").innerHTML = M.MOODS.map((m, k) => `<span class="${k === i ? "on m" + k : ""}">${m.em} ${m.name}</span>`).join("");
    const g = $("#guardFace"), was = g.textContent; g.textContent = M.MOODS[i].em;
    if (was !== g.textContent && i > 0) { g.classList.remove("jolt"); void g.offsetWidth; g.classList.add("jolt"); }
  }
  async function sneak() {
    if (busy) return; busy = true;
    st.sneaking = true; save();
    const sec = cfg.sec;
    show("sneak");
    $("#sneakNum").textContent = sec; $("#meterFill").style.width = "0"; paintMood(0);
    $("#noMicAsk").hidden = true;
    let mood = 0, loudSec = 0;
    if (st.micMode === "mic" && Ears.on()) {
      document.querySelector("#sneak .meter").hidden = false; $("#moods").hidden = false; document.querySelector("#sneak .lbl.left").hidden = false;
      const r = await Ears.listen(sec, (f, now, loud, peak) => {
        $("#sneakNum").textContent = Math.max(0, Math.ceil(sec - f * sec));
        const m = M.moodFrom(loud, peak, cfg.sens);
        if (m > mood) { mood = m; paintMood(mood); }
        $("#meterFill").style.width = Math.min(100, now / 30 * 100) + "%";
        $("#meterFill").style.background = mood === 2 ? "var(--coral)" : mood === 1 ? "var(--amber)" : "var(--mint)";
      });
      mood = M.moodFrom(r.loud, r.peak, cfg.sens); loudSec = r.loud;
      await stopBeat();
    } else {
      document.querySelector("#sneak .meter").hidden = true; $("#moods").hidden = true; document.querySelector("#sneak .lbl.left").hidden = true;
      $("#guardFace").textContent = "🦉";
      const t0 = performance.now();
      await new Promise(res => { const iv = setInterval(() => { const f = (performance.now() - t0) / (sec * 1000); $("#sneakNum").textContent = Math.max(0, Math.ceil(sec - f * sec)); if (f >= 1) { clearInterval(iv); res(); } }, 100); });
      await stopBeat();
      mood = await honestAsk(); loudSec = mood;
    }
    M.lightUp(st, mood, loudSec); st.sneaking = false; save();
    busy = false;
    torch(true);
  }
  function stopBeat() {
    show("stop"); Ears.chime(cfg.snd);
    return new Promise(r => setTimeout(r, 1300));
  }
  function honestAsk() {
    return new Promise(res => {
      show("sneak");
      $("#sneakNum").textContent = "?"; $("#guardFace").textContent = "🦉";
      const box = $("#noMicAsk"); box.hidden = false;
      box.innerHTML = `<p class="lead">No microphone, so you are the guard's ears. How quiet was that?</p>
        <div class="plist">${M.MOODS.map((m, i) => `<button class="main wide" data-m="${i}" style="margin-top:0">${m.em} ${["Silent", "Some little sounds", "Noisy"][i]}</button>`).join("")}</div>`;
      box.querySelectorAll("button").forEach(b => b.onclick = () => { box.hidden = true; res(+b.dataset.m); });
    });
  }

  function torch(animate) {
    st.phase = "torch"; save();
    const mood = M.MOODS[st.mood];
    $("#torchSay").innerHTML = `${mood.say} ${mood.em} and lights <b>${mood.lines} line${mood.lines > 1 ? "s" : ""}</b>.`;
    $("#lines").innerHTML = st.lines.map((l, i) => `<div class="paper ${animate ? "pop" : ""}" style="animation-delay:${i * 180}ms">${M.lineLabel(l)}</div>`).join("");
    drawMap();
    show("torch");
  }
  function drawMap() {
    const mus = M.museum(st.museum); if (!mus) { $("#map").innerHTML = ""; return; }
    let h = '<div class="lb"></div>' + [...M.COLS].map(c => `<div class="lb">${c}</div>`).join("");
    for (let r = 8; r >= 1; r--) {
      h += `<div class="lb">${r}</div>`;
      for (const c of M.COLS) {
        const k = c + r;
        let cls = "", t = "";
        if (mus.statues.includes(k)) cls = "st";
        else if (M.isLit(k, st.lines)) cls = "lit";
        st.players.forEach(id => { const i = M.PLAYERS.findIndex(p => p.id === id); if (mus.treasures[i] === k && !st.home[id]) t = P(id).trEm; });
        h += `<div class="${cls}">${t}</div>`;
      }
    }
    $("#map").innerHTML = h;
  }
  $("#checkBtn").onclick = () => check();

  function check() {
    marks = {}; fins = {};
    const rows = st.players.map(id => {
      const p = P(id);
      if (st.home[id]) return `<div class="prow home"><span class="em">${p.em}</span><span class="nm">${p.name}<small>home with the ${p.tr.toLowerCase()} ${p.trEm}</small></span></div>`;
      const cloak = st.cloak[id];
      return `<div class="prow" data-id="${id}"><span class="em">${p.em}</span><span class="nm">${p.name}<small>${cloak ? "🦇 shadow cloak: can't be seen" : `going for the ${p.tr.toLowerCase()} ${p.trEm}`}</small></span>
        ${cloak ? "" : `<button class="tg" aria-pressed="false">Safe</button>`}<button class="fin" aria-label="${p.name} reached the treasure" aria-pressed="false">🏁</button></div>`;
    }).join("");
    $("#plist").innerHTML = rows;
    $("#plist").querySelectorAll(".prow[data-id]").forEach(r => {
      const id = r.dataset.id, tg = r.querySelector(".tg"), fin = r.querySelector(".fin");
      if (tg) tg.onclick = () => { marks[id] = !marks[id]; tg.classList.toggle("caught", marks[id]); tg.textContent = marks[id] ? "Caught" : "Safe"; tg.setAttribute("aria-pressed", !!marks[id]); if (marks[id] && fins[id]) { fins[id] = false; fin.classList.remove("on"); fin.setAttribute("aria-pressed", false); } };
      fin.onclick = () => { fins[id] = !fins[id]; fin.classList.toggle("on", fins[id]); fin.setAttribute("aria-pressed", !!fins[id]); if (fins[id] && marks[id] && tg) { marks[id] = false; tg.classList.remove("caught"); tg.textContent = "Safe"; } };
    });
    show("check");
  }
  $("#nextBtn").onclick = () => {
    const caught = Object.keys(marks).filter(k => marks[k]), home = Object.keys(fins).filter(k => fins[k]);
    const before = Object.assign({}, st.cloak);
    M.settle(st, caught, home); save();
    const newCloak = st.players.filter(id => st.cloak[id] && !before[id]);
    if (newCloak.length) A.toast(`${newCloak.map(id => P(id).em + " " + P(id).name).join(" and ")}: caught twice, so the shadow cloak 🦇 hides you next round.`);
    if (st.phase === "won") won(); else if (st.phase === "dawn") dawn(); else ready();
  };

  // ---------- dawn and the end ----------
  function dawn() {
    dawnPick = {};
    if (st.mode === "race") {
      $("#dawnText").textContent = "Nobody reached their treasure. Everyone counts the squares from their piece to their treasure. Tap who is closest (tap more than one for a tie).";
      $("#dawnList").innerHTML = st.players.map(id => `<div class="prow pick" data-id="${id}" role="button" tabindex="0" aria-pressed="false"><span class="em">${P(id).em}</span><span class="nm">${P(id).name}<small>to the ${P(id).tr.toLowerCase()} ${P(id).trEm}</small></span></div>`).join("");
      $("#dawnList").querySelectorAll(".prow").forEach(r => { const f = () => { dawnPick[r.dataset.id] = !dawnPick[r.dataset.id]; r.classList.toggle("on", dawnPick[r.dataset.id]); r.setAttribute("aria-pressed", !!dawnPick[r.dataset.id]); }; r.onclick = f; r.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); f(); } }; });
      $("#dawnBtn").textContent = "They win";
    } else {
      const h = st.players.filter(id => st.home[id]).length;
      $("#dawnText").textContent = `${h} of ${st.players.length} made it home before the museum opened. Not everyone, so the guard wins this night.`;
      $("#dawnList").innerHTML = "";
      $("#dawnBtn").textContent = "See the result";
    }
    show("dawn");
  }
  $("#dawnBtn").onclick = () => {
    try {
      if (st.mode === "race") M.dawnRace(st, Object.keys(dawnPick).filter(k => dawnPick[k])); else M.dawnTeam(st);
      save(); won();
    } catch (e) { A.toast(e.message); }
  };
  function won() {
    const w = st.winners.map(P);
    let art, title, who;
    if (st.result === "lost") { art = "🌅🔦"; title = "The guard wins this time"; who = ""; }
    else if (st.mode === "team") { art = st.players.map(id => P(id).em).join(""); title = "Everyone made it home!"; who = "Team wins"; }
    else if (w.length === 1) { art = w[0].em + w[0].trEm; title = st.home[w[0].id] ? `${w[0].name} reached the ${w[0].tr}!` : `${w[0].name} was closest at dawn!`; who = `${w[0].name} wins`; }
    else { art = w.map(p => p.em).join(""); title = `${w.map(p => p.name).join(" and ")} win!`; who = `${w.map(p => p.name).join(" and ")} win`; }
    $("#wonArt").textContent = art; $("#wonTitle").textContent = title;
    $("#wonStake").hidden = !(st.stake && st.result !== "lost");
    $("#wonStake").innerHTML = `<small>${esc(who)}:</small><b>${esc(st.stake)}</b>`;
    const q = M.quietestRound(st);
    $("#wonStats").textContent = st.result === "lost" ? "Quieter rounds mean fewer lit lines. Try again?" : `${st.round} round${st.round > 1 ? "s" : ""}${q && st.micMode === "mic" ? ` · quietest round: ${q}` : ""}${st.result === "won" && st.mode === "race" && w.length === 1 && st.home[w[0].id] && !st.caught[w[0].id] ? " · the guard never saw them once" : ""}.`;
    $("#againBtn").textContent = st.result === "lost" ? "Try again" : "Play again";
    $("#nextMusBtn").textContent = `Next museum (${st.museum % M.MUSEUM_COUNT + 1})`;
    show("won");
    if (st.result !== "lost") setTimeout(() => F.burst($("#wonArt"), ["#ffb38a", "#8fd9c0", "#fff3e6", "#ff8f7a"]), 150);
  }
  function restart(museum) {
    const n = M.newGame({ players: st.players, mode: st.mode, museum, stake: st.stake });
    n.micMode = st.micMode; st = n;
    pref.museum = museum; A.store.set(PREF, pref); save();
    if (st.micMode === "mic" && !micReady) { micView(true); return; }
    ready();
  }
  $("#againBtn").onclick = () => restart(st.museum);
  $("#nextMusBtn").onclick = () => restart(st.museum % M.MUSEUM_COUNT + 1);
  $("#homeBtn").onclick = () => { st = null; save(); Ears.sleep(); welcome(); };

  // ---------- rules, video, settings ----------
  function rules() {
    F.sheet("How to play", `
      <p><b>Goal.</b> Sneak from your door 🚪 to your own treasure before dawn. The guard can't see in the dark, but hears everything.</p>
      <p><b>Set up.</b> Pick a museum number and print its plans. Each player takes the plan with their animal, a piece on their door and 3 move cards. Say what you're playing for. Stay silent for 5 seconds so the phone learns your quiet.</p>
      <p><b>1 · Sneak (${cfg.sec} s).</b> Put one card face up next to your plan. Do its task without a sound. Move up to the number on the card (stopping early is fine, for example on your treasure or a statue). Then freeze. One card and one move per round.</p>
      <p><b>2 · Noise.</b> The phone hears the whole room. Calm guard: 1 lit line. Alert: 3. Wide awake: 5.</p>
      <p><b>3 · Torch.</b> The phone names the lit columns and rows.</p>
      <p><b>4 · Who did the guard see?</b> Look at the card you played. 🗿 On a statue: safe. 🌑 Shadow, 🦇 Bat Hop or the shadow cloak: safe, even in the light. 🐭 Mouse or 🦉 Owl: seen only if you stop on a lit square and the guard is 👀 alert or 😠 awake. 🐈 Cat or 🐇 Hare: running is noisy, so you're seen if you ran through ANY lit square, even if you stopped in the dark.</p>
      <p><b>Caught?</b> 🐭🦉 go back 1 square. 🐈🐇 go back to the last statue you stood on, or to your door. Caught 2 rounds in a row? The shadow cloak hides you next round.</p>
      <p><b>Hare Dash</b> is tiring: skip your next move (leave the hare card in front of you as a reminder).</p>
      <p><b>Cards.</b> Played card goes on the pile, then draw one. Deck empty? Shuffle the pile.</p>
      <p><b>Winning.</b> Race: first to their treasure wins. At dawn (after round 14) the closest player wins. Team: everyone home by round 20.</p>
      <p class="hint">The phone only measures loudness. Nothing is recorded, kept or sent.</p>`);
  }
  $("#howBtn1").onclick = rules; $("#howBtn2").onclick = rules;
  function video() { $("#vidOff").hidden = navigator.onLine !== false; $("#video").showModal(); }
  $("#vidBtn1").onclick = video; $("#vidBtn2").onclick = video;
  $("#vidClose").onclick = () => { try { $("#vid").pause(); } catch (e) {} $("#video").close(); };
  $("#video").addEventListener("close", () => { try { $("#vid").pause(); } catch (e) {} });

  function seg(id, key, cast) {
    document.querySelectorAll(`#${id} button`).forEach(b => {
      b.classList.toggle("on", String(cfg[key]) === b.dataset.v);
      b.onclick = () => { cfg[key] = cast(b.dataset.v); saveCfg(); seg(id, key, cast); };
    });
  }
  function settings() {
    seg("secSeg", "sec", Number); seg("sensSeg", "sens", String); seg("sndSeg", "snd", Number);
    $("#recal").hidden = !(st && st.micMode === "mic" && micReady && st.phase === "ready");
    $("#endGame").hidden = !st;
    $("#settings").showModal();
  }
  $("#setBtn1").onclick = settings; $("#setBtn2").onclick = settings;
  $("#setClose").onclick = () => { $("#settings").close(); if (st && st.phase === "ready" && !$("#ready").hidden) ready(); };
  $("#recal").onclick = () => { $("#settings").close(); calibrate(() => ready()); };
  $("#endGame").onclick = () => {
    const b = $("#endGame");
    if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = "Tap again to end the game"; setTimeout(() => { delete b.dataset.sure; b.textContent = "End this game"; }, 4000); return; }
    delete b.dataset.sure; b.textContent = "End this game";
    st = null; save(); $("#settings").close(); Ears.sleep(); welcome();
  };

  $("#newBtn").onclick = setup;
  $("#backBtn1").onclick = welcome;

  welcome();
  A.registerSW("../sw.js");
  window.__museum = { get st() { return st; }, set st(v) { st = v; save(); }, ready, torch, check, won, dawn, welcome, setup, cfg, set micReady(v) { micReady = v; } };
})();
