/* The No-Spend Heist — screens and flow. Rules live in heist-engine.js, locks in locks.js. */
(function () {
  "use strict";
  const E = window.SSEngine, A = window.SSApp, F = window.SSFun, H = window.HeistEngine, L = window.HeistLocks;
  const $ = s => document.querySelector(s);
  const KEY = "heist.v1", TITLE = "The No-Spend Heist";
  let st = A.store.get(KEY);
  let pending = null, gearQueue = [], stopLock = null;

  const today = () => E.todayISO();
  const n = x => A.num(x);
  function save() { if (st) A.store.set(KEY, st); }

  function show(id) {
    document.querySelectorAll(".view").forEach(v => { v.hidden = v.id !== id; });
    $("#stake").classList.toggle("compact", ["lock", "event", "stash", "alarm"].includes(id));
    if (stopLock && id !== "lock") { stopLock(); stopLock = null; }
    window.scrollTo(0, 0);
  }

  function header() {
    const on = !!st;
    $("#stake").hidden = !on;
    if (!on) { $("#nightLbl").textContent = ""; return; }
    const s = H.saved(st);
    $("#lootName").textContent = `${st.loot} · ${n(st.goal)}`;
    $("#bagLbl").textContent = `IN THE BAG: ${n(s)} / ${n(st.goal)}`;
    $("#barFill").style.width = Math.min(100, s / st.goal * 100) + "%";
    $("#streakLbl").textContent = st.streak ? `🔥 ${st.streak}` : "";
    $("#nightLbl").textContent = st.done ? "HEIST COMPLETE" : `NIGHT ${Math.min(st.night, H.NIGHTS)} / ${H.NIGHTS}`;
    const g = st.gear;
    $("#gearRow").textContent = (g.scope ? "🩺" : "") + "🧤".repeat(g.gloves) + "🔧".repeat(g.drill) + (g.plans ? "🗺️" : "");
    $("#gearRow").title = "Your gear";
  }

  function dots() {
    let h = '<div class="dots" aria-label="30 nights">';
    for (let i = 1; i <= H.NIGHTS; i++) {
      const e = st.log[i - 1];
      h += `<i class="${e ? (e.alarm ? "a" : "q") : (i === st.night ? "now" : "")}" title="Night ${i}"></i>`;
    }
    return h + "</div>";
  }

  // ---------- render ----------
  function render() {
    header();
    if (!st) { show("setup"); return; }
    if (st.done) { finale(); return; }
    const lock = H.lockFor(st.night);
    const playedToday = st.last === today();
    if (!playedToday && st.round && st.round.night === st.night && st.round.lockDone) { eventView(); return; }
    show("home");
    $("#lockWeek").textContent = `LOCK ${H.LOCKS.indexOf(lock) + 1} OF 4 · ${lock.name.toUpperCase()}`;
    const body = $("#homeBody");
    if (playedToday) {
      $("#homeTitle").textContent = "Done for tonight";
      let tip = "";
      if (st.gear.scope) {
        const ev = H.eventFor(st, st.night);
        tip = `<div class="tonight">🩺 <b>Stethoscope:</b> tomorrow night it's “${ev.e[0]}”.${ev.bonus ? " A safe inside a safe: bigger loot." : ""}</div>`;
      }
      body.innerHTML = `<p class="lead">Night ${st.night - 1} is in the bag. Come back tomorrow for night ${st.night}.</p>${tip}${dots()}`;
    } else {
      const back = st.last && E.dayIndex(st.last, today()) > 1 ? `<p class="lead">Welcome back. The vault waited for you, nothing was lost.</p>` : "";
      $("#homeTitle").textContent = st.night === H.NIGHTS ? "Night 30: the vault" : `Night ${st.night}`;
      body.innerHTML = `${back}<div class="tonight">Tonight: crack <b>${lock.name}</b>, pick your route and stash your share. About 2 minutes.</div>
        ${dots()}<button class="gold wide" id="goBtn">Crack tonight's lock</button>`;
      $("#goBtn").onclick = startLock;
      const ih = A.installHint(KEY); if (ih) body.prepend(ih);
    }
  }

  // ---------- setup ----------
  $("#startBtn").onclick = () => {
    const loot = $("#lootIn").value.trim() || "My loot";
    const goal = A.parseNum($("#goalIn").value);
    const err = $("#setupErr");
    if (!isFinite(goal) || goal < 15) { err.textContent = "Type the amount as a number, 15 or more."; err.hidden = false; return; }
    if (goal > 100000000) { err.textContent = "That's a big heist. Try a number under 100,000,000."; err.hidden = false; return; }
    err.hidden = true;
    st = H.newGame(loot, goal);
    st.meta = { created: today(), lastBackup: today() };
    save(); render();
  };

  // ---------- lock ----------
  function startLock() {
    const lock = H.lockFor(st.night);
    show("lock");
    $("#lockLbl").textContent = `NIGHT ${st.night} · LOCK ${H.LOCKS.indexOf(lock) + 1} OF 4`;
    $("#lockTitle").textContent = lock.name;
    $("#lockHelp").textContent = {
      dial: "Tap Stop when the white needle is on the gold mark. Three pins and it opens.",
      lasers: "Beams flash on and off. Step forward when the next beam fades.",
      keypad: "Remember the code on the note, then type it in.",
      vault: "Watch the bolts light up, then tap them in the same order."
    }[lock.id];
    stopLock = L[lock.id]($("#lockStage"), $("#lockMsg"), $("#lockSkip"), () => {
      st.round = { night: st.night, lockDone: true }; save(); eventView();
    });
  }

  // ---------- event + routes ----------
  function eventView() {
    show("event");
    const ev = H.eventFor(st, st.night), o = H.options(st);
    $("#evLbl").textContent = ev.bonus ? `NIGHT ${st.night} · SAFE INSIDE A SAFE` : ev.final ? "NIGHT 30 · THE LAST LOCK" : `EVENT · NIGHT ${st.night}`;
    $("#evTitle").textContent = ev.e[0];
    $("#evLine").textContent = ev.e[1] + (ev.final ? "" : " Which way?");
    const r = $("#routes");
    const drillOn = () => $("#drillChk").checked;
    const half = a => Math.max(st.step, Math.round(a / 2 / st.step) * st.step);
    function draw() {
      if (o.final) {
        r.innerHTML = `<button data-r="final"><b>🔓 Open the vault</b><span>stash the last <em>${n(o.amount)}</em></span></button>`;
      } else {
        const a = x => n(drillOn() ? half(x) : x);
        r.innerHTML = `<button data-r="quiet"><b>🤫 Quiet · ${ev.e[2]}</b><span>stash <em>${a(o.quiet)}</em>${ev.bonus ? "" : " tonight, a bit more later"}</span></button>
          ${o.mid != null ? `<button data-r="mid"><b>🗺️ Middle · follow the blueprints</b><span>stash <em>${a(o.mid)}</em></span></button>` : ""}
          <button data-r="fast"><b>🏃 Fast · ${ev.e[3]}</b><span>stash <em>${a(o.fast)}</em>${ev.bonus ? "" : " tonight, a bit less later"}</span></button>`;
      }
    }
    $("#drillRow").hidden = o.final || !(st.gear.drill > 0);
    $("#drillChk").checked = false;
    $("#drillChk").onchange = draw;
    $("#spentBtn").hidden = !!o.final;
    draw();
    r.onclick = e => {
      const b = e.target.closest("button"); if (!b) return;
      const route = b.dataset.r;
      const base = o.final ? o.amount : o[route];
      pending = { route, drill: route !== "final" && drillOn(), amt: route !== "final" && drillOn() ? half(base) : base };
      stashView();
    };
  }

  $("#spentBtn").onclick = () => {
    show("alarm");
    const o = H.options(st);
    if (st.gear.gloves > 0) {
      $("#alarmText").innerHTML = `🧤 Your gloves stop the alarm. Nobody heard a thing, your streak is safe and you still pick your route.`;
      $("#alarmBtn").textContent = "Use my gloves";
      $("#alarmBtn").onclick = () => { H.play(st, "alarm", today()); save(); header(); A.toast("Gloves used. Pick your route."); eventView(); };
    } else {
      $("#alarmText").innerHTML = `No problem. Crews regroup. Tonight you stash the plain amount: <b class="gold">${n(o.base)}</b>. Your streak starts again tomorrow.`;
      $("#alarmBtn").textContent = `Stashed ${n(o.base)}`;
      $("#alarmBtn").onclick = () => { finishNight(H.play(st, "alarm", today())); };
    }
  };
  $("#alarmBack").onclick = eventView;

  // ---------- stash ----------
  function stashView() {
    show("stash");
    $("#stashLbl").textContent = `NIGHT ${st.night} · ${pending.route === "final" ? "THE VAULT" : pending.route.toUpperCase() + " ROUTE"}`;
    $("#stashAmt").textContent = n(pending.amt);
    $("#stashText").textContent = `Put ${n(pending.amt)} in your ${st.loot} envelope, jar or savings account. Then tap the button.`;
  }
  $("#stashBtn").onclick = () => {
    if (!pending) return;
    const res = H.play(st, pending.route, today(), pending.drill);
    pending = null;
    finishNight(res);
  };
  $("#stashBack").onclick = () => { pending = null; eventView(); };

  function finishNight(res) {
    st.round = null; save(); header();
    const fill = document.querySelector("#barFill");
    if (fill && !F.reduced()) F.burst(fill.parentElement);
    gearQueue = (res.unlocked || []).slice();
    if (gearQueue.length) gearView(); else render();
  }

  function gearView() {
    const id = gearQueue.shift(), g = H.GEAR[id];
    show("gear");
    $("#gearLbl").textContent = `${g.at} NIGHTS IN A ROW`;
    $("#gearIcon").textContent = g.icon;
    $("#gearTitle").textContent = "New gear: " + g.name;
    $("#gearText").textContent = g.text;
    $("#gearBtn").onclick = () => { gearQueue.length ? gearView() : render(); };
  }

  // ---------- finale ----------
  function finale() {
    show("final");
    const q = st.log.filter(e => e.route === "quiet").length, f = st.log.filter(e => e.route === "fast").length,
      m = st.log.filter(e => e.route === "mid").length, a = st.log.filter(e => e.alarm).length;
    $("#finalText").innerHTML = `You stole back <b class="gold">${n(H.saved(st))}</b> for ${esc(st.loot)}.<br>30 nights: ${q} quiet, ${f} fast${m ? `, ${m} middle` : ""}${a ? `, ${a} alarm${a === 1 ? "" : "s"}` : ""}. Longest streak: ${st.best}.`;
    if (!st.celebrated) { st.celebrated = true; save(); setTimeout(() => F.burst(document.querySelector("#final .icon")), 200); }
  }
  $("#againBtn").onclick = () => {
    const b = $("#againBtn");
    if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = "Tap again: this clears the finished heist"; setTimeout(() => { delete b.dataset.sure; b.textContent = "Plan the next job"; }, 4000); return; }
    A.store.del(KEY); st = null; $("#lootIn").value = ""; $("#goalIn").value = ""; render();
  };

  function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }

  // ---------- log, how to play ----------
  function openLog() {
    if (!st || !st.log.length) { F.sheet("The heist so far", "<p>Nothing stashed yet. Night 1 is waiting.</p>"); return; }
    const names = { quiet: "🤫 Quiet", fast: "🏃 Fast", mid: "🗺️ Middle", alarm: "🚨 Alarm", final: "🔓 The vault" };
    F.sheet("The heist so far", `<ul class="loglist">${st.log.map(e => `<li><span>Night ${e.n} · ${names[e.route] || e.route}${e.drill ? " · 🔧" : ""}</span><span>${n(e.amt)}</span></li>`).join("")}</ul>
      <p style="margin-top:12px">In the bag: <b class="gold">${n(H.saved(st))}</b> of ${n(st.goal)}</p>`);
  }
  $("#logBtn").onclick = openLog; $("#logBtn2").onclick = openLog;
  function how() {
    F.sheet("How to play", `
      <p><b>The loot.</b> Pick what you're saving for and how much. Any currency, just the number.</p>
      <p><b>Every night (about 2 minutes):</b> crack the lock of the week, read tonight's event and pick a route. Quiet stashes less tonight and a bit more later. Fast stashes more tonight and a bit less later. Then put the amount in your envelope or savings account.</p>
      <p><b>Spent something today?</b> Tap “I spent something today”. The alarm goes off, you stash the plain amount and your streak starts again. No other penalty.</p>
      <p><b>Gear.</b> Nights in a row earn gear: 🩺 3 nights shows tomorrow's event, 🧤 5 nights stops one alarm, 🔧 10 nights lets you stash half on a tough night, 🗺️ 15 nights opens a middle route.</p>
      <p><b>Missed a day?</b> Nothing is lost. The next night waits for you.</p>
      <p><b>Night 30.</b> The vault opens. Everything you stashed adds up to your loot, exactly.</p>
      <p class="hint">Your progress is saved on this device. Use Settings to get a backup code.</p>`);
  }
  $("#howBtn1").onclick = how; $("#howBtn2").onclick = how;

  // ---------- settings ----------
  $("#setBtn").onclick = () => {
    $("#setLoot").value = st.loot; $("#setGoal").value = st.goal; $("#setErr").hidden = true;
    const min = H.saved(st) + (H.NIGHTS - st.night + 1) * st.step;
    $("#setHint").textContent = `Change it any time. The rest is spread over the nights still to come (lowest possible now: ${n(min)}).`;
    $("#settings").showModal();
  };
  $("#setSave").onclick = () => {
    try {
      st.loot = ($("#setLoot").value.trim() || st.loot).slice(0, 40);
      const g = A.parseNum($("#setGoal").value);
      if (isFinite(g) && g !== st.goal) H.changeGoal(st, g);
      save(); $("#settings").close(); render(); A.toast("Saved.");
    } catch (e) { $("#setErr").textContent = e.message; $("#setErr").hidden = false; }
  };
  $("#setClose").onclick = () => $("#settings").close();
  $("#reset").onclick = () => {
    const b = $("#reset");
    if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = "Tap again to delete this heist"; setTimeout(() => { delete b.dataset.sure; b.textContent = "Delete and plan a new heist"; }, 4000); return; }
    A.store.del(KEY); st = null; $("#settings").close(); render();
  };
  const codeDlg = A.saveCodeDialog(() => st, obj => { st = obj; save(); render(); }, TITLE);
  function openCode() { codeDlg._open(st, () => { st.meta = st.meta || {}; st.meta.lastBackup = today(); save(); }); }
  F.backupBlock($("#settings"), openCode);

  document.addEventListener("visibilitychange", () => { if (!document.hidden && st && document.querySelector("#home:not([hidden])")) render(); });
  render();
  A.registerSW("../sw.js");
  window.__heist = { get st() { return st; }, set st(v) { st = v; save(); render(); }, render };
})();
