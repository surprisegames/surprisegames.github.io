/* Wobbly Waiter: the game screens, motion sensors, sounds and saving. */
(function () {
  "use strict";
  const A = window.SSApp, ART = window.WWArt, E = window.WWEngine;
  const KEY = "sg-waiter-v1";
  const store = A ? A.store : { get: k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }, del: k => { try { localStorage.removeItem(k); } catch (e) {} } };
  const $ = id => document.getElementById(id);
  const app = $("app"), hd = $("hd"), scene = $("scene"), body = $("body"), act = $("act");
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const FILE = location.protocol === "file:";
  $("defs").innerHTML = ART.DEFS;

  /* ---------------- saved state ---------------- */
  const fresh = () => ({ game: "waiter", v: 1, seen: 0, safety: 0, set: { sens: "normal", snd: 1, vib: 1, ch: 1 }, prog: { shifts: 0, stamps: {}, stars: 0 }, shift: null, lastEnd: null, used: E.freshUsed() });
  let S = fresh();
  function load() {
    const s = store.get(KEY);
    if (s && s.game === "waiter" && s.prog && s.set) {
      S = Object.assign(fresh(), s);
      S.set = Object.assign(fresh().set, s.set);
      S.prog = Object.assign(fresh().prog, s.prog);
      if (!S.used || !S.used.order || !Array.isArray(S.used.ch)) S.used = E.freshUsed();
      if (S.shift && !validShift(S.shift)) S.shift = null;
    }
  }
  function validShift(sh) {
    return sh && ART.VENUES.some(v => v.id === sh.venue) && Array.isArray(sh.kids) && sh.kids.length >= 1 && sh.kids.length <= 2 &&
      typeof sh.i === "number" && sh.i >= 0 && sh.i <= sh.total && Array.isArray(sh.stars) && (sh.mode === "real" || (Array.isArray(sh.plan) && sh.plan.length === sh.total && sh.plan.every(o => o.items.every(k => ART.ITEMS[k]))));
  }
  const save = () => store.set(KEY, S);

  /* ---------------- small helpers ---------------- */
  const svg = (vb, inner, cls) => `<svg viewBox="${vb}" ${cls ? `class="${cls}"` : ""} aria-hidden="true" focusable="false">${inner}</svg>`;
  const STAR = (on) => svg("-50 -50 100 100", `<use href="#star" fill="${on ? "#ffc94d" : "#fff"}" stroke="#222"/>`, on ? "" : "off");
  const GIFT = svg("0 0 40 40", '<rect x="5" y="15" width="30" height="21" rx="3" fill="#d23a3a" stroke="#222" stroke-width="3"/><rect x="3" y="10" width="34" height="8" rx="2" fill="#ff6b6b" stroke="#222" stroke-width="3"/><path d="M20 10 V36" stroke="#ffc94d" stroke-width="5"/><path d="M20 10 C12 2 6 8 12 10 M20 10 C28 2 34 8 28 10" stroke="#222" stroke-width="3" fill="none"/>');
  const venue = id => ART.VENUES.find(v => v.id === id);
  const itemIcon = k => svg("-60 -60 120 120", ART.drawItem(ART.mkItem(k, 0, 0), true));
  const guestFace = (g, mood) => svg("-70 -84 140 150", ART.face(ART.CUSTOMERS[g], mood || "happy"), "stk");
  let toastT;
  function toast(m) { const t = $("toast"); t.textContent = m; t.style.height = document.querySelector(".top").getBoundingClientRect().bottom + "px"; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 2800); }
  function kidName(sh, k) { const n = (sh.kids[k] || "").trim(); return n || (sh.kids.length === 2 ? "Waiter " + (k + 1) : "Waiter"); }
  function plural(n, w) { return n + " " + w + (n === 1 ? "" : "s"); }

  /* ---------------- sounds (made in the browser, no files) ---------------- */
  let ac = null;
  function audio() {
    if (!S.set.snd) return null;
    try { if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ac = new C(); } if (ac.state === "suspended") ac.resume(); return ac; } catch (e) { return null; }
  }
  function noise(ctx, dur) { const b = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * dur), ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; }
  const SND = {
    splash() {
      const c = audio(); if (!c) return; const t = c.currentTime;
      const s = c.createBufferSource(); s.buffer = noise(c, .5);
      const f = c.createBiquadFilter(); f.type = "bandpass"; f.Q.value = 1.2; f.frequency.setValueAtTime(1800, t); f.frequency.exponentialRampToValueAtTime(260, t + .45);
      const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(.7, t + .03); g.gain.exponentialRampToValueAtTime(.0001, t + .48);
      s.connect(f); f.connect(g); g.connect(c.destination); s.start(t); s.stop(t + .5);
    },
    bell() {
      const c = audio(); if (!c) return; const t = c.currentTime;
      [[1318, .35], [1976, .18], [2637, .1]].forEach(([fr, v]) => {
        const o = c.createOscillator(), g = c.createGain(); o.type = "sine"; o.frequency.value = fr;
        g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + 1.4);
        o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + 1.5);
      });
    },
    applause() {
      const c = audio(); if (!c) return; const t = c.currentTime, dur = 2.6;
      const b = c.createBuffer(1, Math.ceil(c.sampleRate * dur), c.sampleRate), d = b.getChannelData(0);
      for (let k = 0; k < 140; k++) {            // many short claps
        const at = Math.floor(Math.random() * (dur - .1) * c.sampleRate), len = Math.floor(.018 * c.sampleRate), amp = .25 + Math.random() * .35;
        for (let i = 0; i < len && at + i < d.length; i++) d[at + i] += (Math.random() * 2 - 1) * amp * Math.exp(-i / (len / 4));
      }
      const s = c.createBufferSource(); s.buffer = b;
      const f = c.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 1500; f.Q.value = .6;
      const g = c.createGain(); g.gain.setValueAtTime(.8, t); g.gain.setValueAtTime(.8, t + dur - .8); g.gain.linearRampToValueAtTime(0, t + dur);
      s.connect(f); f.connect(g); g.connect(c.destination); s.start(t);
    }
  };
  function buzz(ms) { if (!S.set.vib) return; try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} }
  document.addEventListener("pointerdown", () => { if (S.set.snd) audio(); }, { once: true });

  /* ---------------- keep the screen awake ---------------- */
  let lock = null, wantAwake = false;
  async function awake(on) {
    wantAwake = on;
    if (!on) { try { lock && lock.release(); } catch (e) {} lock = null; return; }
    try { if ("wakeLock" in navigator && document.visibilityState === "visible" && !lock) { lock = await navigator.wakeLock.request("screen"); lock.addEventListener("release", () => { lock = null; }); } } catch (e) { lock = null; }
  }
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && wantAwake) awake(true); });

  /* ---------------- motion ---------------- */
  const M = {
    mode: null, why: "", last: null, lp: null, flip: 1, events: 0,
    needsAsk() { return typeof DeviceMotionEvent !== "undefined" && typeof DeviceMotionEvent.requestPermission === "function"; },
    angle() { try { if (screen.orientation && typeof screen.orientation.angle === "number") return screen.orientation.angle; } catch (e) {} return Number(window.orientation) || 0; },
    onMotion(e) {
      const a = e.accelerationIncludingGravity; if (!a || a.x == null) return;
      M.events++;
      const now = performance.now();
      // acceleration without gravity: the phone's own value, or a high-pass of the raw one
      let lin = e.acceleration && e.acceleration.x != null ? { x: e.acceleration.x, y: e.acceleration.y, z: e.acceleration.z } : null;
      if (!M.lp) M.lp = { x: a.x, y: a.y, z: a.z, t: now };
      const k = Math.min(1, (now - M.lp.t) / 1000 / 0.5); M.lp.t = now;
      M.lp.x += (a.x - M.lp.x) * k; M.lp.y += (a.y - M.lp.y) * k; M.lp.z += (a.z - M.lp.z) * k;
      if (!lin) lin = { x: a.x - M.lp.x, y: a.y - M.lp.y, z: a.z - M.lp.z };
      M.last = { a: { x: a.x, y: a.y, z: a.z }, lin };
    },
    async enable() {
      if (M.mode) return M.mode;
      if (FILE) return M.finger("file");
      if (typeof DeviceMotionEvent === "undefined") return M.finger("none");
      if (M.needsAsk()) {
        const touch = navigator.maxTouchPoints > 0;
        try { const r = await DeviceMotionEvent.requestPermission(); if (r !== "granted") return M.finger(touch ? "denied" : "none"); }
        catch (e) { return M.finger(touch ? "denied" : "none"); }
      }
      addEventListener("devicemotion", M.onMotion);
      const t0 = performance.now();
      while (!M.events && performance.now() - t0 < 1300) await new Promise(r => setTimeout(r, 100));
      if (!M.events) { removeEventListener("devicemotion", M.onMotion); return M.finger("none"); }
      M.mode = "motion"; return M.mode;
    },
    finger(why) { M.mode = "finger"; M.why = why; return M.mode; },
    input() { if (!M.last) return { tx: 0, ty: 0, ax: 0, ay: 0, jz: 0 }; return E.motionInput(M.last.a, M.last.lin, M.angle(), M.flip); },
    // the game asks the child to hold the phone flat (face up): read z for half a second to learn the sign
    async learnFlip() {
      if (M.mode !== "motion") return; let n = 0, z = 0; const t0 = performance.now();
      while (performance.now() - t0 < 450) { if (M.last) { z += M.last.a.z; n++; } await new Promise(r => setTimeout(r, 40)); }
      if (n) { const avg = z / n; if (Math.abs(avg) > 4) M.flip = E.detectFlip(avg); }
    }
  };
  /* finger (or mouse) mode: drag the tray; quick jerky drags wobble it */
  const F = {
    on: false, ox: 0, oy: 0, tx: 0, ty: 0, vx: 0, vy: 0, ax: 0, ay: 0, px: 0, py: 0, id: null,
    reset() { F.on = false; F.ox = F.oy = F.tx = F.ty = F.vx = F.vy = F.ax = F.ay = 0; F.id = null; },
    down(e) { if (F.id != null) return; F.id = e.pointerId; F.on = true; F.px = e.clientX - F.tx; F.py = e.clientY - F.ty; try { scene.setPointerCapture(e.pointerId); } catch (_) {} },
    move(e) { if (e.pointerId !== F.id) return; const lim = scene.clientWidth * .25; F.tx = Math.max(-lim, Math.min(lim, e.clientX - F.px)); F.ty = Math.max(-lim, Math.min(lim, e.clientY - F.py)); },
    up(e) { if (e.pointerId !== F.id) return; F.id = null; F.on = false; F.tx = 0; F.ty = 0; },
    input(dt) {
      // the tray follows the finger smoothly; its own acceleration is what wobbles the items
      const k = Math.min(1, dt * 14), nx = F.ox + (F.tx - F.ox) * k, ny = F.oy + (F.ty - F.oy) * k;
      const vx = (nx - F.ox) / dt, vy = (ny - F.oy) / dt, ax = (vx - F.vx) / dt, ay = (vy - F.vy) / dt;
      F.ox = nx; F.oy = ny; F.vx = vx; F.vy = vy;
      const s = Math.min(1, dt * 20); F.ax += (ax - F.ax) * s; F.ay += (ay - F.ay) * s;
      const sc = 9.81 / Math.max(300, scene.clientWidth) / 7;   // screen size independent
      return { tx: 0, ty: 0, ax: F.ax * sc, ay: F.ay * sc, jz: Math.hypot(F.ax, F.ay) * sc };
    }
  };
  scene.addEventListener("pointerdown", e => { if (app.dataset.view === "carry" && M.mode !== "motion") F.down(e); });
  scene.addEventListener("pointermove", e => { if (app.dataset.view === "carry") F.move(e); });
  ["pointerup", "pointercancel", "lostpointercapture"].forEach(ev => scene.addEventListener(ev, F.up));

  /* ---------------- views ---------------- */
  let view = "home", howI = 0, draft = null, carry = null;
  function set(v, o) {
    o = o || {};
    stopCarry();
    if (v !== "end") $("confetti").innerHTML = "";
    view = v; app.dataset.view = v;
    if (o.noscene) app.dataset.noscene = ""; else delete app.dataset.noscene;
    hd.innerHTML = o.hd || ""; scene.innerHTML = o.scene || ""; body.innerHTML = o.body || ""; act.innerHTML = o.act || "";
    body.scrollTop = 0;
    if (S.shift && ["order", "challenge", "safety", "carry", "sign", "served"].includes(v)) { S.shift.phase = v === "carry" || v === "safety" || v === "challenge" ? "order" : v; save(); }
  }
  const on = (id, fn) => { const el = $(id); if (el) el.onclick = fn; };
  const btn = (id, t, cls) => `<button class="btn ${cls || ""}" id="${id}">${t}</button>`;

  function render() {
    ({ how: vHow, home: vHome, who: vWho, cafe: vCafe, soldout: vSoldOut, open: vOpen, order: vOrder, challenge: vChallenge, safety: vSafety, carry: vCarry, sign: vSign, served: vServed, end: vEnd, stamps: vStamps, motion: vMotion }[view] || vHome)();
  }
  function go(v) { view = v; render(); }

  /* --- how to play (first time, and from the menu) --- */
  const HOW = [
    { t: "The phone is your tray", p: "Hold it flat with two hands and walk. Every wobble spills!", art: () => svg("-10 -20 220 170", `<g class="stk">${ART.TRAY}</g><g transform="translate(150 22)"><path d="M-14 -8 q14 -14 28 0" stroke="#3a86ff" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M-22 4 q22 -22 44 0" stroke="#3a86ff" stroke-width="5" fill="none" stroke-linecap="round"/></g>`) },
    { t: "Find the table", p: "Each toy has a table card. Find the secret sign and tap it.", art: () => svg("0 0 260 170", `<g class="stk"><rect x="10" y="14" width="240" height="140" rx="20" fill="#fff" stroke="#222" stroke-width="5"/><text x="58" y="112" font-family="Chewy" font-size="84" text-anchor="middle" fill="#d23a3a">1</text><g transform="translate(130 76) scale(.62)">${ART.face(ART.CUSTOMERS[0], "happy")}</g><g transform="translate(206 84) scale(.62)">${ART.SYMS.sun}</g></g>`) },
    { t: "Get stars", p: "No spills = 3 stars. After 5 orders, it's prize time!", art: () => svg("-160 -70 320 140", `<g class="stk"><g transform="translate(-100 0) scale(.95)"><use href="#star" fill="#ffc94d" stroke="#222"/></g><g transform="scale(1.25)"><use href="#star" fill="#ffc94d" stroke="#222"/></g><g transform="translate(100 0) scale(.95)"><use href="#star" fill="#ffc94d" stroke="#222"/></g></g>`) }];
  function vHow() {
    const c = HOW[howI], last = howI === HOW.length - 1;
    set("how", {
      scene: c.art(),
      body: `<p class="small center">How to play · ${howI + 1} of ${HOW.length}</p><h1 class="center">${c.t}</h1><p class="lead center">${c.p}</p>`,
      act: last ? btn("howNext", "Let's play!") + `<div class="row">${btn("howVid", "▶ Watch how to play", "sec")}</div>` : btn("howNext", "Next") + `<div class="row">${btn("howSkip", "Skip", "sec")}</div>`
    });
    on("howNext", () => { if (last) { S.seen = 1; save(); howI = 0; go("home"); } else { howI++; render(); } });
    on("howSkip", () => { S.seen = 1; save(); howI = 0; go("home"); });
    on("howVid", () => { S.seen = 1; save(); video(); });
  }

  /* --- home --- */
  function vHome() {
    awake(false);
    const p = S.prog, sh = S.shift;
    set("home", {
      scene: svg("-10 -30 220 200", `<g class="stk"><g transform="translate(0 8)">${ART.TRAY}</g></g><g class="stk"><g transform="translate(32 150) scale(.42)">${ART.face(ART.CUSTOMERS[0])}</g><g transform="translate(100 150) scale(.42)">${ART.face(ART.CUSTOMERS[1])}</g><g transform="translate(168 150) scale(.42)">${ART.face(ART.CUSTOMERS[5])}</g></g>`),
      body: `<h1 class="title">Wobbly Waiter</h1><p class="lead center">Carry the tray to the toys. Don't spill a drop!</p>
        <div class="fld"><div class="lbl">Master Waiter: ${Math.min(p.shifts, E.DIPLOMA_SHIFTS)} of ${E.DIPLOMA_SHIFTS} shifts</div><div class="meter"><i style="width:${Math.min(100, p.shifts / E.DIPLOMA_SHIFTS * 100)}%"></i></div></div>`,
      act: (sh ? btn("contBtn", `Continue shift (order ${Math.min(sh.i + 1, sh.total)} of ${sh.total})`) + `<div class="row">${btn("newBtn", "New shift", "sec")}${btn("stampBtn", "Stamps", "sec")}</div>`
        : btn("newBtn", "Start a shift") + `<div class="row">${btn("stampBtn", "Stamps", "sec")}${btn("howBtn", "How to play", "sec")}</div>`)
    });
    on("newBtn", () => { if (S.shift) confirmDlg("Start a new shift?", "The shift you started will be cleared. Stars and stamps you already have stay.", "Yes, new shift", () => { S.shift = null; save(); newDraft(); go("who"); }); else { newDraft(); go("who"); } });
    on("contBtn", () => { go(M.mode ? resumeView() : "open"); });
    on("stampBtn", () => go("stamps"));
    on("howBtn", () => { howI = 0; go("how"); });
  }
  function resumeView() { const ph = S.shift && S.shift.phase; return ph === "sign" || ph === "served" ? ph : "order"; }
  function newDraft() { const last = S.lastSetup || {}; draft = { n: last.n || 1, names: (last.names || ["", ""]).slice(0, 2), mode: last.mode || "plush", prize: "" }; }

  /* --- who is playing, guests, prize --- */
  function vWho() {
    if (!draft) newDraft();
    set("who", {
      noscene: true,
      body: `<h1>Who is the waiter today?</h1><div class="form2"><div class="fld">
        <div class="seg" id="nSeg"><button data-n="1" class="${draft.n === 1 ? "on" : ""}">1 waiter</button><button data-n="2" class="${draft.n === 2 ? "on" : ""}">2 waiters<small>taking turns</small></button></div>
        <div class="names"><input class="inp" id="nm0" maxlength="14" placeholder="Name" aria-label="Waiter name" value="${esc(draft.names[0])}" autocomplete="off">${draft.n === 2 ? `<input class="inp" id="nm1" maxlength="14" placeholder="Name 2" aria-label="Second waiter name" value="${esc(draft.names[1])}" autocomplete="off">` : ""}</div></div>
        <div class="fld"><div class="lbl">Who are the guests?</div>
        <div class="seg" id="gSeg"><button data-m="plush" class="${draft.mode === "plush" ? "on" : ""}">Toys<small>table cards</small></button><button data-m="real" class="${draft.mode === "real" ? "on" : ""}">Real guests<small>order pad</small></button></div></div>
        <div class="fld wide"><label class="lbl" for="prz">Grown-up: today's prize (say it out loud!)</label>
        <input class="inp" id="prz" maxlength="40" placeholder="A pillow fort" value="${esc(draft.prize)}" autocomplete="off"></div></div>`,
      act: `<div class="row">${btn("whoBack", "Back", "sec narrow")}${btn("whoNext", "Pick a café")}</div>`
    });
    const keep = () => { draft.names[0] = $("nm0").value; if ($("nm1")) draft.names[1] = $("nm1").value; draft.prize = $("prz").value; };
    body.querySelectorAll("#nSeg button").forEach(b => b.onclick = () => { keep(); draft.n = +b.dataset.n; render(); });
    body.querySelectorAll("#gSeg button").forEach(b => b.onclick = () => { keep(); draft.mode = b.dataset.m; render(); });
    on("whoNext", () => { keep(); go("cafe"); });
    on("whoBack", () => go("home"));
  }

  /* --- pick a café --- */
  function vCafe() {
    set("cafe", {
      noscene: true,
      body: `<h1>Pick a café</h1><div class="cafes">${ART.VENUES.map(v => `<button class="cafe" data-v="${v.id}">${svg("-74 -74 148 148", ART.venueBadge(v), "stk")}<b>${v.name}</b><span class="st" aria-label="${S.prog.stamps[v.id] || 0} stamps">${"●".repeat(Math.min(5, S.prog.stamps[v.id] || 0))}${"○".repeat(5 - Math.min(5, S.prog.stamps[v.id] || 0))}</span></button>`).join("")}</div>`,
      act: `<div class="row">${btn("cafeBack", "Back", "sec narrow")}</div>`
    });
    body.querySelectorAll(".cafe").forEach(b => b.onclick = () => startShift(b.dataset.v));
    on("cafeBack", () => go("who"));
  }
  function startShift(vid) {
    const kids = draft.n === 2 ? 2 : 1;
    const names = draft.names.slice(0, kids).map(s => s.trim().slice(0, 14));
    S.lastSetup = { n: kids, names: draft.names.slice(0, 2), mode: draft.mode };
    const total = E.ordersInShift(kids), plan = draft.mode === "plush" ? E.planShift(vid, kids, null, S.used) : null;
    if (draft.mode === "plush" && !plan) { soldOut = vid; return go("soldout"); }
    S.shift = { mode: draft.mode, venue: vid, prize: (draft.prize || "").trim().slice(0, 40) || "A big high five", kids: names, total, i: 0, stars: kids === 2 ? [[], []] : [[]],
      plan, cur: null, phase: "order" };
    save(); go("open");
  }

  /* --- every order of this café has been served (after about 70 shifts in one café) --- */
  let soldOut = null;
  function vSoldOut() {
    const v = venue(soldOut); if (!v) return go("cafe");
    set("soldout", {
      scene: svg("-80 -80 160 160", ART.venueBadge(v), "stk"),
      body: `<h1 class="center">You've served every order here!</h1><p class="lead center">${v.name} has no new orders left. Wow! Try another café, or take orders from real guests.</p>`,
      act: btn("otherBtn", "Try another café") + `<div class="row">${btn("realBtn", "Play with real guests", "sec")}</div>`
    });
    on("otherBtn", () => go("cafe"));
    on("realBtn", () => { draft.mode = "real"; startShift(v.id); });
  }

  /* --- open the café (asks for motion on iPhone / iPad) --- */
  function vOpen() {
    const sh = S.shift; if (!sh) return go("home");
    const v = venue(sh.venue);
    const ask = !M.mode && M.needsAsk();
    set("open", {
      hd: strip(sh),
      scene: svg("-80 -80 160 160", ART.venueBadge(v), "stk"),
      body: `<h1 class="center">${v.name}</h1><p class="lead center">${v.how}</p>` +
        (FILE ? `<p class="fingerNote">This copy is for a computer: you play with the mouse. For the real wobble, open <b>surprisegames.github.io/waiter</b> on a phone.</p>`
          : ask ? `<p class="small center">The phone feels every wobble. When it asks about <b>motion</b>, tap <b>Allow</b>.</p>` : ""),
      act: btn("openBtn", "Open the café")
    });
    on("openBtn", async () => {
      $("openBtn").disabled = true; $("openBtn").textContent = "Opening…";
      const m = await M.enable();
      if (m === "finger" && !M.told) { M.told = 1; return fingerInfo(() => go(resumeView())); }
      go(resumeView());
    });
  }
  function fingerInfo(next) {
    const why = M.why === "denied" ? "Motion is turned off for this page." : M.why === "file" ? "This copy has no wobble sensor." : "This device has no wobble sensor.";
    dlg(`<h2 id="dlgTitle">Play with a finger</h2><p>${why} No problem: drag the tray gently with your finger. Quick, jerky moves spill!</p>` +
      (M.why === "denied" ? `<p class="small">To use motion on iPhone or iPad: close this tab, open the link again and tap <b>Allow</b>.</p>` : ""),
      [{ t: "OK", fn: next }]);
  }

  /* --- header strip during a shift: order dots, stars, prize --- */
  function strip(sh) {
    const dots = Array.from({ length: sh.total }, (_, i) => `<i class="${i < sh.i ? "d" : i === sh.i ? "c" : ""}"></i>`).join("");
    const st = sh.stars.flat().reduce((a, b) => a + b, 0);
    return `<div class="strip"><span class="dots" aria-label="Order ${Math.min(sh.i + 1, sh.total)} of ${sh.total}">${dots}</span><span class="starN">${STAR(1)}${st}</span><span class="sp"></span><span class="prize" title="${esc(sh.prize)}">${GIFT}<span>${esc(sh.prize)}</span></span></div>`;
  }

  /* --- the order --- */
  function curOrder(sh) {
    if (sh.cur && sh.cur.i === sh.i) return sh.cur;
    const kid = sh.kids.length === 2 ? sh.i % 2 : 0;
    if (sh.mode === "real") {
      const prev = sh.cur;
      sh.cur = { i: sh.i, kid, table: prev ? (prev.table % 14) + 1 : 1, items: [venue(sh.venue).items[0]], oops: 0, wrong: 0 };
    } else {
      const o = sh.plan[sh.i];
      sh.cur = { i: sh.i, kid, guest: o.guest, table: o.table, items: o.items.slice(), oops: 0, wrong: 0, choices: E.signChoices(o.guest) };
      E.markOrder(S.used, sh.venue, o.guest, o.items);   // seen now, so it never comes back
    }
    save(); return sh.cur;
  }
  function vOrder() {
    const sh = S.shift; if (!sh) return go("home");
    if (sh.i >= sh.total) return finishShift();
    const o = curOrder(sh), two = sh.kids.length === 2, who = kidName(sh, o.kid);
    if (sh.mode === "real") return vRealOrder(sh, o, two, who);
    const g = ART.CUSTOMERS[o.guest];
    set("order", {
      hd: strip(sh),
      scene: svg("-150 -95 300 190", `<g class="stk"><g transform="translate(-40 6)">${ART.face(g, "happy")}</g><g transform="translate(78 -10)"><rect x="-44" y="-46" width="88" height="92" rx="16" fill="#d23a3a" stroke="#222" stroke-width="5"/><text y="24" font-family="Chewy" font-size="64" text-anchor="middle" fill="#fff">${g.table}</text><text y="-26" font-family="Nunito" font-weight="900" font-size="15" text-anchor="middle" fill="#fff">TABLE</text></g></g>`),
      body: `${two ? `<p class="center"><span class="tag">${esc(who)}'s turn</span></p>` : ""}<h2 class="center">${g.name} at table ${g.table} wants:</h2>
        <div class="items n${o.items.length} ${longNames(o.items) ? "long" : ""}">${o.items.map(k => `<div class="item">${itemIcon(k)}<span>${ART.ITEMS[k].label}</span></div>`).join("")}</div>`,
      act: btn("pickBtn", "Pick up the tray")
    });
    on("pickBtn", toCarry);
  }
  const longNames = items => items.length > 1 && items.reduce((n, k) => n + ART.ITEMS[k].label.length, 0) > (items.length === 3 ? 24 : 30);
  function vRealOrder(sh, o, two, who) {
    const v = venue(sh.venue);
    set("order", {
      hd: strip(sh), noscene: true,
      body: `${two ? `<p class="center"><span class="tag">${esc(who)}'s turn</span></p>` : ""}<h2>Take the order from the order pad</h2><div class="realGrid">
        <div class="tblRow"><div class="lbl">Table number</div><div class="stepper"><button id="tMinus" aria-label="Lower table number">−</button><output id="tNo" aria-live="polite">${o.table}</output><button id="tPlus" aria-label="Higher table number">+</button></div></div>
        <div class="fld"><div class="lbl">What to carry? (1 to 3)</div><div class="pick">${v.items.map(k => { const n = o.items.filter(x => x === k).length; return `<button data-k="${k}" class="${n ? "on" : ""}" aria-pressed="${n ? "true" : "false"}">${itemIcon(k)}${ART.ITEMS[k].label}</button>`; }).join("")}</div></div></div>`,
      act: btn("pickBtn", "Pick up the tray")
    });
    on("tMinus", () => { o.table = o.table <= 1 ? 14 : o.table - 1; $("tNo").textContent = o.table; save(); });
    on("tPlus", () => { o.table = o.table >= 14 ? 1 : o.table + 1; $("tNo").textContent = o.table; save(); });
    body.querySelectorAll(".pick button").forEach(b => b.onclick = () => {
      const k = b.dataset.k, has = o.items.includes(k);
      if (has && o.items.length > 1) o.items.splice(o.items.indexOf(k), 1);
      else if (!has) { o.items.push(k); if (o.items.length > 3) o.items.shift(); }
      else toast("Pick at least one thing to carry.");
      save(); const sc = body.scrollTop; render(); body.scrollTop = sc;
    });
    on("pickBtn", toCarry);
  }
  function toCarry() {
    const o = curOrder(S.shift);
    if (S.set.ch && !o.ch) { o.ch = E.newChallenge(S.used); save(); }     // each one comes once, ever
    if (S.set.ch && o.ch) { o.noCh = 0; return go("challenge"); }
    go(S.safety ? "carry" : "safety");
  }

  /* --- the challenge for this order --- */
  function vChallenge() {
    const sh = S.shift; if (!sh) return go("home");
    const o = curOrder(sh); if (!o.ch) return go("carry");
    set("challenge", {
      hd: strip(sh),
      scene: svg("-120 -90 240 180", `<g class="stk">${[-14, -4, 8].map((r, i) => `<g transform="rotate(${r}) translate(${i * 6 - 6} ${-i * 4})"><rect x="-62" y="-80" width="124" height="160" rx="16" fill="#fff" stroke="#222" stroke-width="5"/><rect x="-50" y="-68" width="100" height="136" rx="10" fill="none" stroke="#d23a3a" stroke-width="4" stroke-dasharray="10 7"/></g>`).join("")}<g transform="translate(8 -6) rotate(8)"><use href="#star" fill="#ffc94d" stroke="#222"/></g></g>`),
      body: `<h1 class="center">Your challenge</h1><p class="lead center" id="chText">${esc(E.challengeText(o.ch))}</p>`,
      act: btn("chOk", "Got it!") + `<button class="link" id="chSkip">No challenge this time</button>`
    });
    const next = skip => { o.noCh = skip; save(); go(S.safety ? "carry" : "safety"); };
    on("chOk", () => next(0)); on("chSkip", () => next(1));
  }

  /* --- safety (first carry) --- */
  function vSafety() {
    set("safety", {
      hd: S.shift ? strip(S.shift) : "",
      scene: svg("-120 -80 240 160", `<g class="stk"><rect x="-58" y="-70" width="116" height="140" rx="18" fill="#222"/><rect x="-50" y="-60" width="100" height="120" rx="10" fill="#fff8ec"/><g transform="translate(-55 -50) scale(.55)">${ART.TRAY}</g>
        <path d="M-58 -10 q-40 0 -46 30 q-4 30 24 40 l30 -10" fill="#f4c78f" stroke="#222" stroke-width="4"/><path d="M58 -10 q40 0 46 30 q4 30 -24 40 l-30 -10" fill="#f4c78f" stroke="#222" stroke-width="4"/></g>`),
      body: `<h1 class="center">Hold the phone with two hands.</h1><p class="lead center">Walk, don't run. Keep the floor clear.</p><p class="small center">Screen goes dark? Turn off Auto-Lock for a while (Settings › Display).</p>`,
      act: btn("safeOk", "I'm ready!")
    });
    on("safeOk", () => { S.safety = 1; save(); go("carry"); });
  }

  /* --- carrying the tray --- */
  function vCarry() {
    const sh = S.shift; if (!sh) return go("home");
    const o = curOrder(sh), v = venue(sh.venue), real = sh.mode === "real";
    const g = real ? null : ART.CUSTOMERS[o.guest];
    const finger = M.mode !== "motion" && !window.WW.feed;
    set("carry", {
      hd: `<div class="strip"><span class="o">Table ${o.table}</span>${g ? `<span class="small">${g.name}</span>` : ""}<span class="sp"></span><span class="wob" id="wob" aria-label="Stars for this order">${STAR(1)}${STAR(1)}${STAR(1)}</span></div>`,
      scene: svg("-240 -175 480 350", `<g id="tray"><ellipse cx="0" cy="12" rx="226" ry="160" fill="#222"/><ellipse rx="226" ry="160" fill="#fff"/><ellipse rx="214" ry="148" fill="#222"/><ellipse rx="208" ry="142" fill="url(#wood)"/><ellipse rx="186" ry="122" fill="none" stroke="#c98a3c" stroke-width="4" opacity=".6"/><g id="trayItems"></g></g>`),
      body: `<p class="lead center">${finger ? "Drag the tray gently to table " + o.table + "." : "Walk to table " + o.table + ". Slowly!"}</p>${S.set.ch && o.ch && !o.noCh ? `<p class="small center" id="chNow">${esc(E.challengeText(o.ch))}</p>` : ""}`,
      act: btn("atTable", real ? "Delivered!" : "I'm at the table!")
    });
    awake(true);
    F.reset();
    const tray = E.newTray(o.items, S.set.sens);
    const SC = { 1: 2, 2: 1.6, 3: 1.35 }[o.items.length] || 1.35;
    tray.items.forEach(c => { c.x *= 1.3; c.y *= 1.3; c.sc = SC; });
    carry = { tray, raf: 0, last: 0, live: true, oops: 0 };
    const items = $("trayItems"), trayG = $("tray"), wob = $("wob");
    const draw = () => { items.innerHTML = tray.items.map(c => `<g transform="translate(${c.x} ${c.y}) scale(${c.sc})">${ART.drawItem(c)}</g>`).join(""); trayG.setAttribute("transform", `translate(${(F.ox / Math.max(1, scene.clientWidth) * 480).toFixed(1)} ${(F.oy / Math.max(1, scene.clientWidth) * 480).toFixed(1)})`); };
    draw();
    const c0 = carry;
    (async () => {
      await M.learnFlip();
      if (!c0.live) return;
      const tick = (t) => {
        if (!c0.live) return;
        const dt = c0.last ? Math.max(.002, Math.min(.05, (t - c0.last) / 1000)) : 1 / 60; c0.last = t;
        const inp = window.WW.feed ? window.WW.feed(t) : M.mode === "motion" ? M.input() : F.input(dt);
        const ev = E.step(tray, inp, dt);
        if (ev.length) oops(ev[0], v, tray.oops, wob);
        draw();
        c0.raf = requestAnimationFrame(tick);
      };
      c0.raf = requestAnimationFrame(tick);
    })();
    on("atTable", () => {
      o.oops = tray.oops; save();
      stopCarry();
      if (real) { SND.bell(); return served(o); }
      go("sign");
    });
  }
  function oops(ev, v, total, wob) {
    const word = ev.kind === "melt" ? "Melting!" : ev.kind === "wake" ? "Woke up!" : v.oops;
    const b = document.createElement("div"); b.className = "oops"; b.textContent = word; scene.appendChild(b);
    setTimeout(() => b.remove(), 950);
    SND.splash(); buzz(140);
    const s = E.starsFor(total); if (wob) wob.innerHTML = STAR(s >= 1) + STAR(s >= 2) + STAR(s >= 3);
    if (window.WW.onOops) window.WW.onOops(ev);
  }
  function stopCarry() { if (carry) { carry.live = false; cancelAnimationFrame(carry.raf); carry = null; } }

  /* --- at the table: the secret sign --- */
  function vSign() {
    const sh = S.shift; if (!sh) return go("home");
    const o = curOrder(sh); if (sh.mode === "real") return go("order");
    if (!o.choices) { o.choices = E.signChoices(o.guest); save(); }
    const g = ART.CUSTOMERS[o.guest];
    set("sign", {
      hd: strip(sh),
      scene: guestFace(o.guest, "wow"),
      body: `<h2 class="center">Which sign is on ${g.name}'s table card?</h2>
        <div class="signs">${o.choices.map(s => `<button class="sign ${o.wrong >= 2 && s === g.sym ? "glow" : ""} ${(o.tried || []).includes(s) ? "no" : ""}" data-s="${s}" aria-label="${ART.SYM_NAMES[s]}">${svg("-50 -50 100 100", ART.SYMS[s])}</button>`).join("")}</div>
        <p class="hintBox" id="hint" ${o.wrong ? "" : "hidden"}>${o.wrong >= 2 ? "This one! It's glowing." : `Not that one. Look at ${g.name}'s card, next to the number ${g.table}.`}</p>`
    });
    body.querySelectorAll(".sign").forEach(b => b.onclick = () => {
      const s = b.dataset.s;
      if (s === g.sym) { SND.bell(); buzz(40); return served(o); }
      o.wrong = (o.wrong || 0) + 1; o.tried = (o.tried || []).concat(s); save();
      buzz(30); render();
    });
  }
  function served(o) {
    const sh = S.shift, st = E.starsFor(o.oops || 0);
    sh.stars[o.kid].push(st);
    sh.last = { stars: st, oops: o.oops || 0, guest: o.guest, table: o.table, kid: o.kid };
    sh.i++; sh.cur = null; sh.phase = "served"; save();
    go("served");
  }
  function vServed() {
    const sh = S.shift; if (!sh || !sh.last) return go("home");
    const L = sh.last, real = sh.mode === "real", g = real ? null : ART.CUSTOMERS[L.guest];
    const more = sh.i < sh.total, two = sh.kids.length === 2;
    const msg = L.oops === 0 ? "Not a drop spilled!" : L.oops <= 2 ? `Only ${plural(L.oops, "wobble")}. Well done!` : `${plural(L.oops, "wobble")}, but it got there!`;
    set("served", {
      hd: strip(sh),
      scene: g ? guestFace(L.guest, L.stars === 3 ? "wow" : "happy") : svg("-120 -60 240 120", `<g class="stk"><use href="#star" transform="translate(-80 0) scale(.9)" fill="#ffc94d" stroke="#222"/><use href="#star" transform="scale(1.1)" fill="#ffc94d" stroke="#222"/><use href="#star" transform="translate(80 0) scale(.9)" fill="#ffc94d" stroke="#222"/></g>`),
      body: `<h1 class="center">${g ? `Thank you, waiter!` : `Delivered to table ${L.table}!`}</h1>
        <div class="stars" aria-label="${plural(L.stars, "star")}">${STAR(L.stars >= 1)}${STAR(L.stars >= 2)}${STAR(L.stars >= 3)}</div>
        <p class="lead center">${two ? esc(kidName(sh, L.kid)) + ": " : ""}${msg}</p>`,
      act: more ? btn("nextBtn", two ? `${esc(kidName(sh, sh.i % 2))}'s turn!` : "Next order") : btn("nextBtn", "Finish the shift")
    });
    on("nextBtn", () => { if (sh.i >= sh.total) finishShift(); else go("order"); });
  }

  /* --- end of the shift --- */
  function finishShift() {
    const sh = S.shift; if (!sh) return go("home");
    const per = sh.stars.map(a => a.reduce((x, y) => x + y, 0));
    S.prog.shifts++; S.prog.stamps[sh.venue] = (S.prog.stamps[sh.venue] || 0) + 1; S.prog.stars += per.reduce((a, b) => a + b, 0);
    S.lastEnd = { venue: sh.venue, prize: sh.prize, kids: sh.kids.map((_, k) => kidName(sh, k)), per, max: sh.stars.map(a => a.length * 3), shifts: S.prog.shifts };
    S.shift = null; save();
    go("end");
    SND.applause(); confetti();
  }
  function vEnd() {
    const L = S.lastEnd; if (!L) return go("home");
    const v = venue(L.venue), stamps = Math.min(E.STAMPS_PER_CAFE, S.prog.stamps[L.venue] || 0), dip = L.shifts >= E.DIPLOMA_SHIFTS;
    awake(false);
    set("end", {
      scene: svg("-150 -100 300 200", `<g class="stk"><g transform="translate(0 -14) scale(1.1)">${ART.venueBadge(v)}</g></g><g transform="translate(0 74)"><rect x="-120" y="-24" width="240" height="44" rx="14" fill="#d23a3a" stroke="#222" stroke-width="4"/><text y="8" font-family="Chewy" font-size="28" text-anchor="middle" fill="#fff">SHIFT DONE!</text></g>`),
      body: `<h1 class="vh">Great shift!</h1>
        <div class="kids">${L.kids.map((n, k) => `<div class="kid"><b>${esc(n)}</b><span class="starN" style="justify-content:center">${STAR(1)} ${L.per[k]} of ${L.max[k]}</span></div>`).join("")}</div>
        <div class="hintBox center"><div class="small">Prize time!</div><div class="ch" style="font-size:1.35em;overflow-wrap:anywhere">${esc(L.prize)}</div></div>
        <p class="small center">Stamp for ${v.name}: ${stamps} of 5 · ${dip ? "Master Waiter! Print your diploma." : `Diploma: ${Math.min(L.shifts, 10)} of 10 shifts`}</p>`,
      act: `<div class="row">${btn("againBtn", "New shift", "sec")}${btn("homeBtn", "Done")}</div>`
    });
    on("homeBtn", () => go("home"));
    on("stampBtn", () => go("stamps"));
    on("againBtn", () => { newDraft(); go("who"); });
  }
  function confetti() {
    if (reduced()) return;
    const box = $("confetti"), cols = ["#d23a3a", "#2f9e5b", "#ffc94d", "#3a86ff", "#ff8fb1", "#9b5de5"];
    box.innerHTML = Array.from({ length: 90 }, () => `<i style="left:${Math.random() * 100}%;background:${cols[Math.floor(Math.random() * cols.length)]};--x:${(Math.random() * 160 - 80).toFixed(0)}px;--r:${(Math.random() * 900 - 450).toFixed(0)}deg;animation-duration:${(2.2 + Math.random() * 2).toFixed(2)}s;animation-delay:${(Math.random() * .8).toFixed(2)}s"></i>`).join("");
    setTimeout(() => { box.innerHTML = ""; }, 5200);
  }

  /* --- stamp card and diploma --- */
  function vStamps() {
    const p = S.prog, n = Math.min(p.shifts, E.DIPLOMA_SHIFTS);
    set("stamps", {
      noscene: true,
      body: `<h1>Stamp card</h1><div class="stampGrid">
        ${ART.VENUES.map(v => { const k = Math.min(5, p.stamps[v.id] || 0); return `<div class="stampRow">${svg("-74 -74 148 148", ART.venueBadge(v), "v")}<span class="nm">${v.name}</span><span class="ss" aria-label="${k} of 5">${Array.from({ length: 5 }, (_, i) => `<i class="${i < k ? "on" : ""}">${i < k ? STAR(1) : ""}</i>`).join("")}</span></div>`; }).join("")}</div>
        <div class="dip"><h2>Master Waiter: ${n} of 10</h2><div class="dipStars" aria-label="${n} of 10 shifts">${Array.from({ length: 10 }, (_, i) => STAR(i < n)).join("")}</div></div>
        <p class="small center note">${n >= 10 ? "You did it! Print the diploma and fill it in." : "One stamp for every shift. 10 shifts make a Master Waiter!"}</p>`,
      act: btn("backBtn", "Back")
    });
    on("backBtn", () => go(S.shift ? "home" : "home"));
  }

  /* --- motion check (for grown-ups: test the sensor and the walking thresholds) --- */
  let mcLoop = 0;
  function vMotion() {
    set("motion", {
      scene: svg("-240 -175 480 350", `<g><ellipse rx="226" ry="160" fill="#fff"/><ellipse rx="214" ry="148" fill="#222"/><ellipse rx="208" ry="142" fill="url(#wood)"/><g id="mcItems"></g><path id="mcArrow" d="M0 0" stroke="#d23a3a" stroke-width="10" stroke-linecap="round" fill="none"/></g>`),
      body: `<h2>Motion check</h2><p class="small">Tilt the right edge down: the tea moves right. Walk: count wobbles (${S.set.sens}).</p>
        <div class="mc" id="mcOut"></div>`,
      act: `<div class="row">${btn("mcStart", M.mode ? "Reset count" : "Start sensor")}${btn("mcBack", "Back", "sec")}</div>`
    });
    let tray = E.newTray(["tea", "pepperoni", "eggs"], S.set.sens), peakA = 0, peakT = 0, t0 = performance.now();
    tray.items.forEach(c => { c.x *= 1.3; c.y *= 1.3; });
    on("mcStart", async () => { if (!M.mode) { await M.enable(); await M.learnFlip(); } tray = E.newTray(["tea", "pepperoni", "eggs"], S.set.sens); tray.items.forEach(c => { c.x *= 1.3; c.y *= 1.3; }); peakA = peakT = 0; t0 = performance.now(); render(); });
    on("mcBack", () => { cancelAnimationFrame(mcLoop); go("home"); });
    let last = 0;
    const tick = (t) => {
      if (view !== "motion") return;
      const dt = last ? Math.max(.002, Math.min(.05, (t - last) / 1000)) : 1 / 60; last = t;
      const inp = M.mode === "motion" ? M.input() : { tx: 0, ty: 0, ax: 0, ay: 0, jz: 0 };
      const ev = E.step(tray, inp, dt); if (ev.length) { SND.splash(); buzz(100); }
      peakA = Math.max(peakA, Math.hypot(inp.ax, inp.ay)); peakT = Math.max(peakT, Math.hypot(inp.tx, inp.ty));
      const it = $("mcItems"); if (!it) return;
      it.innerHTML = tray.items.map(c => `<g transform="translate(${c.x} ${c.y}) scale(1.35)">${ART.drawItem(c)}</g>`).join("");
      $("mcArrow").setAttribute("d", `M0 0 L${(inp.tx * 600).toFixed(0)} ${(inp.ty * 600).toFixed(0)}`);
      const deg = x => (Math.asin(Math.max(-1, Math.min(1, x))) * 180 / Math.PI).toFixed(1) + "°";
      $("mcOut").innerHTML = `<span>Sensor</span><b>${M.mode === "motion" ? "on" : M.mode ? "finger (" + M.why + ")" : "not started"}</b><span>Screen angle</span><b>${M.angle()}° · sign ${M.flip}</b>
        <span>Tilt right / down</span><b>${deg(inp.tx)} / ${deg(inp.ty)}</b><span>Push (m/s²)</span><b>${Math.hypot(inp.ax, inp.ay).toFixed(1)} · max ${peakA.toFixed(1)}</b>
        <span>Wobbles</span><b>${tray.oops}</b><span>Time</span><b>${((t - t0) / 1000).toFixed(0)} s</b>`;
      mcLoop = requestAnimationFrame(tick);
    };
    mcLoop = requestAnimationFrame(tick);
  }

  /* ---------------- dialogs ---------------- */
  const dlgEl = $("dlg");
  function dlg(html, buttons, list) {
    // list: all but the last button go in the scrolling part (long menus on low screens)
    const bt = (b, i) => `<button class="btn ${b.sec ? "sec" : ""} ${b.red ? "red" : ""}" data-i="${i}">${b.t}</button>`;
    $("dlgBody").innerHTML = html + (list ? buttons.slice(0, -1).map(bt).join("") : "");
    $("dlgAct").innerHTML = list ? bt(buttons[buttons.length - 1], buttons.length - 1) : buttons.map(bt).join("");
    dlgEl.querySelectorAll("[data-i]").forEach(el => el.onclick = () => { const b = buttons[+el.dataset.i]; if (!b.keep) dlgEl.close(); b.fn && b.fn(); });
    if (!dlgEl.open) { try { dlgEl.showModal(); } catch (e) { dlgEl.setAttribute("open", ""); } }
    $("dlgBody").scrollTop = 0;
  }
  function confirmDlg(title, text, yes, fn) { dlg(`<h2 id="dlgTitle">${title}</h2><p>${text}</p>`, [{ t: yes, fn, red: 1 }, { t: "No, go back", sec: 1 }]); }
  function menu() {
    const sh = S.shift, b = [{ t: "Home", fn: () => go("home") }, { t: "How to play", sec: 1, fn: () => { howI = 0; go("how"); } }, { t: "▶ Watch how to play", sec: 1, fn: video },
      { t: "Stamps and diploma", sec: 1, fn: () => go("stamps") }, { t: "Grown-ups: settings", sec: 1, fn: settings }];
    if (sh) b.push({ t: "End this shift", sec: 1, fn: () => confirmDlg("End this shift?", "This shift will be cleared without a stamp. Stars and stamps you already have stay.", "Yes, end it", () => { S.shift = null; save(); go("home"); }) });
    b.push({ t: "Close", sec: 1 });
    dlg(`<h2 id="dlgTitle">Menu</h2><div class="menuGrid" id="menuGrid"></div>`, b, true); const mg = $("menuGrid"); $("dlgBody").querySelectorAll("[data-i]").forEach(x => mg.appendChild(x));
  }
  $("menuBtn").onclick = menu;
  function settings() {
    const s = S.set;
    const seg = (id, opts, val) => `<div class="seg" id="${id}">${opts.map(([v, t]) => `<button data-v="${v}" class="${String(val) === String(v) ? "on" : ""}">${t}</button>`).join("")}</div>`;
    dlg(`<h2 id="dlgTitle">Settings for grown-ups</h2>
      <div class="setGrid"><div class="setRow wide"><div class="lbl">How wobbly?</div>${seg("sSens", [["gentle", "Gentle"], ["normal", "Normal"], ["tricky", "Tricky"]], s.sens)}</div>
      <div class="setRow"><div class="lbl">Sounds</div>${seg("sSnd", [[1, "On"], [0, "Off"]], s.snd)}</div>
      <div class="setRow"><div class="lbl">Vibration</div>${seg("sVib", [[1, "On"], [0, "Off"]], s.vib)}</div>
      <div class="setRow"><div class="lbl">Challenges</div>${seg("sCh", [[1, "On"], [0, "Off"]], s.ch)}</div>
      <div class="setRow"><button class="btn sec" id="sMotion">Motion check</button></div><div class="setRow"><button class="btn sec" id="sReset">Reset progress</button></div></div>`, [{ t: "Close" }]);
    const bind = (id, key, num) => $(id).querySelectorAll("button").forEach(b => b.onclick = () => { s[key] = num ? +b.dataset.v : b.dataset.v; save(); $(id).querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b)); });
    bind("sSens", "sens"); bind("sSnd", "snd", 1); bind("sVib", "vib", 1); bind("sCh", "ch", 1);
    $("sMotion").onclick = () => { dlgEl.close(); go("motion"); };
    $("sReset").onclick = () => confirmDlg("Reset all progress?", "All stars, stamps and the diploma count go back to zero. New orders stay new. This can't be undone.", "Yes, reset everything", () => { const { set: keep, used } = S; S = fresh(); S.set = keep; S.used = used; S.seen = 1; save(); toast("Progress reset."); go("home"); });
  }
  function video() {
    if (FILE) return dlg(`<h2 id="dlgTitle">How to play video</h2><p>Open file 5 from your download: <b>5-Watch-How-To-Play.mp4</b>. Or watch it in the game on your phone.</p>`, [{ t: "OK" }]);
    dlg(`<h2 id="dlgTitle" class="vh">How to play</h2><video id="vid" controls playsinline preload="metadata" poster="how-to-play.jpg" src="how-to-play.mp4"></video>
      <p class="small" id="vidOff" hidden>The video needs the internet the first time you watch it.</p>`, [{ t: "Close", fn: () => { try { $("vid").pause(); } catch (e) {} } }]);
    const vEl = $("vid"); vEl.onerror = () => { $("vidOff").hidden = false; };
    try { vEl.play().catch(() => {}); } catch (e) {}
  }
  dlgEl.addEventListener("close", () => { const vEl = $("vid"); if (vEl) try { vEl.pause(); } catch (e) {} });

  /* ---------------- start ---------------- */
  load();
  view = S.seen ? "home" : "how";
  render();
  let rt;
  addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { if (["carry", "motion"].includes(view)) return; const a = document.activeElement; if (a && a.tagName === "INPUT") return; const sc = body.scrollTop; render(); body.scrollTop = sc; }, 150); });
  if (A) {
    A.registerSW("../sw.js");
    if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.ready.then(() => {
      const v = "?v=12231130";
      ["./", "waiter.css" + v, "art.js" + v, "ww-engine.js" + v, "game.js" + v, "../core/app.js" + v, "manifest.webmanifest", "icon.svg", "icon-192.png", "how-to-play.jpg", "how-to-play.mp4",
        ...["chewy-latin-400-normal", "nunito-latin-600-normal", "nunito-latin-700-normal", "nunito-latin-800-normal", "nunito-latin-900-normal"].map(f => "fonts/" + f + ".woff2")]
        .forEach(u => fetch(u).catch(() => {}));
    });
  }
  window.WW = { feed: null, onOops: null, get state() { return S; }, get view() { return view; }, motion: M, go };
})();
