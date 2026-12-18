/* The Night Train · screens, for both journeys: The Night Train and The Time Train.
   Engine: nt-engine.js. Stories: story.js, tstory.js. Cities: cities.js, tcities.js. Pictures: pics.js, tpics.js. */
(function () {
  "use strict";
  const E = window.NTEngine, CITIES = window.NTCities, TC = window.NTTimeCities, A = window.SSApp;
  const KEY = "sg-nighttrain";
  /* the two journeys */
  const JR = {
    night: { id: "night", title: "The Night Train", tag: "a savings mystery by rail", story: window.NTStory, pics: window.NTPics, car: 4,
      names: { C: "the Conductor", V: "the Violinist", M: "the Cartographer" }, short: { C: "Conductor", V: "Violinist", M: "Cartographer" },
      lines: { C: "knows every timetable", V: "plays only after midnight", M: "draws maps of nowhere" },
      card: "Paris to Lisbon. Someone writes to you in violet ink.", from: "Paris" },
    time: { id: "time", title: "The Time Train", tag: "a savings mystery back in time", story: window.NTTime, pics: window.NTTimePics, car: 9,
      names: { K: "Klara, with the tea trolley", P: "Pavel, with the camera", S: "Silas, with the timetable" }, short: { K: "Klara", P: "Pavel", S: "Silas" },
      lines: { K: "pours the tea", P: "takes the photos", S: "reads the timetable" },
      card: "From 2026 back to 1925. Help people who are saving, and don't get caught.", from: "Bilbao, in 2026" }
  };
  let J = JR.night, CH = J.story.chapters, STORY = J.story, PICS = J.pics;
  const isTime = () => J.id === "time";
  function useJourney(id) { J = JR[id] || JR.night; CH = J.story.chapters; STORY = J.story; PICS = J.pics; }
  const NAMES = new Proxy({}, { get: (o, k) => J.short[k] });
  const full = k => J.names[k];
  const nbSeen = () => Object.keys((S && S.cp) || {}).some(c => +c >= 15);   // the notebook is found in chapter 15
  /* the Time Train: marks in the black notebook, what is still in your bag, and the choices on offer */
  const markTxt = () => { const m = E.marks(S); return m === 0 ? "no marks" : m === 1 ? "1 mark" : m + " marks"; };
  const fillIn = t => isTime() && S ? String(t).replace(/\{marks\}/g, markTxt()) : String(t);
  function hasItem(id) {
    const c = CH.find(x => x.item && x.item.keep === id);
    const p = c && S.cp && S.cp[c.n];
    if (!c || !p) return !!c;
    const o = c.opts.find(x => x.key === p.o);
    return !(o && o.give);
  }
  /* an option that needs a thing you gave away becomes its other way (never a block) */
  const optsOf = ch => ch.opts.map(o => o.need && !hasItem(o.need) && o.alt ? Object.assign({ key: o.key + "x" }, o.alt) : o);
  const optOf = (ch, key) => { const o = ch.opts.find(x => x.key === key[0]); return key.length > 1 && o.alt ? Object.assign({ key }, o.alt) : o; };
  const bag = () => CH.filter(c => c.item && c.item.keep && S.cp && S.cp[c.n] && hasItem(c.item.keep)).map(c => c.item.name);
  const nthOf = city => Math.max(1, CH.findIndex(c => c.city === city) + 1);
  const svgEnd = (svg, add) => { const k = svg.lastIndexOf("</svg>"); return svg.slice(0, k) + add + svg.slice(k); };
  const $ = id => document.getElementById(id);
  const app = $("app"), hd = $("hd"), scene = $("scene"), body = $("body"), act = $("act");
  /* test page only: ?preview=end (or end-C, end-V, end-M) opens a finished sample journey at the end of the line.
     Nothing is saved or deleted in preview, so a real trip on this device stays untouched. */
  const PV = /nighttrain-test/.test(location.pathname) ? (location.search.match(/[?&]preview=end(?:-([CVMKPS]))?/) || null) : null;   // sample endings: test page only
  const store = PV ? { get: () => null, set: () => {}, del: () => {} } : A ? A.store : { get: k => JSON.parse(localStorage.getItem(k) || "null"), set: (k, v) => localStorage.setItem(k, JSON.stringify(v)), del: k => localStorage.removeItem(k) };

  let S = null;
  /* one save under the same key: the Night Train's fields stay at the top (saves from before keep working),
     the Time Train rides along in "tt", and "cur" says which journey is open */
  let SN = null, ST = null, cur = null;
  /* before boarding, three screens: 1 "intro" (about the game), 2 "start" (what and how much), 3 "choose" (the story) */
  let screen = null;
  let flowPick = null;                                    // a train already chosen: the goal screen boards it at once
  let goalOK = false;                                     // the goal screen was filled in: the story screen boards the train
  let draft = { name: "", goal: "", want: 30 };
  let halfMode = false;

  /* ---------- helpers ---------- */
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const num = u => (A ? A.num(u / 2) : String(u / 2));         // units are halves
  /* test page only: ?test=1 turns on a "next station now" button for Matt's testing (?test=0 turns it off).
     Remembered on this device under its own key, never in the save. */
  const TEST = (() => {
    if (!/nighttrain-test/.test(location.pathname)) return false;
    const m = location.search.match(/[?&]test=([01])/);
    try { if (m) { if (m[1] === "1") localStorage.setItem("sg-nighttrain-testmode", "1"); else localStorage.removeItem("sg-nighttrain-testmode"); } return localStorage.getItem("sg-nighttrain-testmode") === "1"; } catch (e) { return !!(m && m[1] === "1"); }
  })();
  let dayShift = 0;                                   // tests only: pretend a day has passed
  const today = () => { const d = new Date(Date.now() + dayShift * 864e5); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  const daysBetween = (a, b) => Math.round((new Date(b + "T12:00:00") - new Date(a + "T12:00:00")) / 864e5);
  const toast = m => (A ? A.toast(m) : alert(m));
  function save() {
    if (cur === "time") ST = S; else if (cur === "night") SN = S;
    const root = SN ? Object.assign({}, SN) : (ST ? { game: "nighttrain" } : null);
    if (!root) { store.del(KEY); return; }
    delete root.tt; delete root.cur;
    if (ST) root.tt = ST;
    root.cur = cur;
    store.set(KEY, root);
  }
  function openJourney(id) {
    const st = journeyState(id);
    if (st) { cur = id; useJourney(id); S = st; screen = null; flowPick = null; }
    else { useJourney(id); S = null; flowPick = id; screen = "start"; }
    halfMode = false; render();
  }
  const saved = () => E.savedU(S);
  const pct = () => Math.min(100, Math.round(saved() / S.goalU * 100));
  const N = () => S.am.length;                    // fares
  const NS = () => Math.max(S.plan.length, S.am.length);   // stations (one more only after an early "arrive" with a page left)
  function cityOf(i) { const p = S.plan[i]; const c = p.choice || p.segs[p.segs.length - 1][0]; return CH[c - 1].city; }

  function head(k, t, right, showBar) {
    hd.innerHTML = `<div class="k">${esc(k)}</div><div class="v"><span class="t">${esc(t)}</span><span class="nn">${esc(right || "")}</span></div>` +
      (showBar ? `<div class="bar" role="progressbar" aria-label="Saved so far" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct()}"><i style="width:${pct()}%"></i></div>` : "");
  }
  const money = () => `${num(saved())} of ${num(S.goalU)}`;

  /* ---------- pictures ---------- */
  /* the arched train window, with the city ahead (or the landscape on the way) inside it */
  function windowScene(city, idx, way) {
    let inner = "";
    if (city && isTime()) {
      const n = nthOf(city), y = CH[n - 1].year;
      inner = TC.then(n, 240, 276, { year: way ? "" : y, id: "w" })
        .replace("<svg ", '<svg x="20" y="18" width="240" height="276" ');
      inner += `<g><rect x="62" y="54" width="156" height="26" rx="4" fill="#c89a52" stroke="#5a3024" stroke-width="1.5"/><text x="140" y="72.5" text-anchor="middle" font-family="'Playfair Display',serif" font-weight="700" font-size="15" letter-spacing="1" fill="#2a1208">CARRIAGE 9 · ${y}</text></g>`;
    } else if (city) {
      inner = CITIES.svg(city, idx || 0, 240, 276, { noTrain: true, noPlate: true, id: "w", way: !!way, minH: 250 })
        .replace("<svg ", '<svg x="20" y="18" width="240" height="276" ');
    }
    return `<svg viewBox="0 0 280 300" preserveAspectRatio="xMidYMid meet"><defs><clipPath id="arc"><path d="M20 292V130A120 112 0 0 1 260 130V292Z"/></clipPath><linearGradient id="ws" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b0d1d"/><stop offset="1" stop-color="#a8485a"/></linearGradient><radialGradient id="wg"><stop offset="0" stop-color="#ffe3d1"/><stop offset=".4" stop-color="#ffe3d166"/><stop offset="1" stop-color="#ffe3d100"/></radialGradient></defs>
<g clip-path="url(#arc)">${inner || `<rect width="280" height="300" fill="url(#ws)"/><circle cx="195" cy="95" r="44" fill="url(#wg)"/><circle cx="195" cy="95" r="16" fill="#ffe3d1"/><path d="M0 220L60 150L100 190L150 128L200 196L235 165L280 205V300H0Z" fill="#5e1a2c"/><path d="M0 250L80 205L135 238L205 208L280 245V300H0Z" fill="#3a0e1b"/>`}<rect y="276" width="280" height="30" fill="#1c060d"/></g>
<path d="M20 292V130A120 112 0 0 1 260 130V292" fill="none" stroke="#f0b192" stroke-width="3"/><path d="M8 292H272" stroke="#c0704f" stroke-width="3"/></svg>`;
  }
  /* Grand Tour: the first half of a chapter happens on the way, before the city itself */
  function onTheWay(i) { const sg = S.plan[i].segs; return sg.length === 1 && sg[0][1] === 1; }
  function wayLabel(i) { return S.plan[i].segs[0][0] === 1 ? (isTime() ? "Bilbao, before the train" : "Gare de l'Est") : "Towards " + cityOf(i); }
  function stationCh(i) { const p = S.plan[i]; return p.choice || p.segs[p.segs.length - 1][0]; }
  function cityScene(i, opts) {
    const r = scene.getBoundingClientRect();
    opts = Object.assign({}, opts);
    if (isTime()) {
      const n = stationCh(i), y = CH[n - 1].year;
      if (onTheWay(i)) return TC.then(n, r.width, r.height, { year: y, label: wayLabel(i), id: "a" });
      return TC.then(n, r.width, r.height, { year: y, label: CH[n - 1].city, id: "a" });
    }
    if (onTheWay(i)) { opts.way = true; opts.label = wayLabel(i); }
    return CITIES.svg(cityOf(i), S.plan[i].choice || S.plan[i].segs[0][0], r.width, r.height, opts);
  }
  function face(k) {
    const hat = k === "C" ? `<path d="M30 30h40v7H30z" fill="#c0704f"/><path d="M26 37h48v4H26z" fill="#c0704f"/>` : "";
    const bow = k === "V" ? `<path d="M64 76L80 34" stroke="#f0b192" stroke-width="3" stroke-linecap="round"/><ellipse cx="66" cy="78" rx="6" ry="9" fill="#c0704f"/>` : "";
    const gl = k === "M" ? `<circle cx="44" cy="49" r="5" fill="none" stroke="#c0704f" stroke-width="2.4"/><circle cx="56" cy="49" r="5" fill="none" stroke="#c0704f" stroke-width="2.4"/><path d="M49 49h2" stroke="#c0704f" stroke-width="2"/><path d="M32 78q18 8 36 0" stroke="#c0704f" stroke-width="5" fill="none"/>` : "";
    /* the Time Train: Klara with her bun and a teacup, Pavel with a camera, Silas in a cap with his timetable */
    const bun = k === "K" ? `<circle cx="50" cy="30" r="8" fill="#c0704f"/><path d="M62 74h16v8q0 7 -8 7q-8 0 -8 -7z" fill="#c0704f"/><path d="M78 76q5 0 5 4t-5 4" fill="none" stroke="#c0704f" stroke-width="2"/>` : "";
    const cap = k === "P" ? `<rect x="36" y="74" width="28" height="18" rx="3" fill="#c0704f"/><circle cx="50" cy="83" r="6" fill="#3a0e1b"/><circle cx="50" cy="83" r="3" fill="#f0b192"/><path d="M36 70l14 -8l14 8" fill="none" stroke="#c0704f" stroke-width="2"/>` : "";
    const fl = k === "S" ? `<path d="M33 42q17 -16 34 0z" fill="#c0704f"/><path d="M31 42h38v4h-38z" fill="#c0704f"/><rect x="60" y="72" width="20" height="24" fill="#f0b192"/><path d="M63 78h14M63 83h14M63 88h10" stroke="#3a0e1b" stroke-width="1.4"/>` : "";
    return `<svg class="face" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="47" fill="#3a0e1b" stroke="#f0b192" stroke-width="3"/><clipPath id="fc${k}"><circle cx="50" cy="50" r="45"/></clipPath><g clip-path="url(#fc${k})"><circle cx="50" cy="${k === "C" || k === "P" ? 52 : 48}" r="15" fill="#f8e6dc"/><path d="M20 100q0-30 30-30t30 30z" fill="#f8e6dc"/>${hat}${gl}${bun}${cap}${fl}</g>${bow}</svg>`;
  }
  function mapScene() {
    const r = scene.getBoundingClientRect();
    const w = Math.max(200, r.width), h = Math.max(80, r.height);
    const n = NS(), cur = Math.max(0, (S.rd || 0) - 1);
    const padX = 26, mid = h * .55, amp = Math.min(h * .26, 60), waves = n > 20 ? 2 : 1.5;
    const pts = [];
    for (let k = 0; k < n; k++) { const t = n === 1 ? .5 : k / (n - 1); pts.push([padX + t * (w - 2 * padX), mid + Math.sin(t * Math.PI * 2 * waves) * amp]); }
    const rr = n > 40 ? 3 : n > 20 ? 4 : 5.5;
    let o = `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Route map: station ${S.rd || 0} of ${n}">`;
    o += `<path d="M${pts.map(p => p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" L")}" fill="none" stroke="#f0b19266" stroke-width="2" stroke-dasharray="5 5"/>`;
    pts.forEach((p, k) => { const on = k === cur && S.rd > 0; o += `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${on ? rr + 3 : rr}" fill="${k < S.rd ? "#f0b192" : "#2a0a14"}" stroke="#f0b192" stroke-width="${on ? 3 : 1.4}"/>`; });
    const lbl = (k, txt) => { const p = pts[k]; const y = p[1] - (rr + 14) < 18 ? p[1] + rr + 22 : p[1] - (rr + 14); const hw = txt.length * 6.2 + 6; const x = Math.max(hw, Math.min(w - hw, p[0])); return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" fill="#f5ddd2" stroke="#2a0a14" stroke-width="4" paint-order="stroke" font-size="16" font-weight="700" letter-spacing="1" text-anchor="middle" font-family="Inter,sans-serif">${esc(txt)}</text>`; };
    if (S.rd > 0) o += lbl(cur, cityOf(cur).toUpperCase());
    if (cur !== n - 1) { const p = pts[n - 1]; o += `<text x="${Math.min(w - 8, p[0] + 4)}" y="${(p[1] + rr + 22).toFixed(1)}" fill="#f5ddd2aa" font-size="16" text-anchor="end" font-family="Inter,sans-serif">${esc(cityOf(n - 1))}</text>`; }
    return o + "</svg>";
  }

  /* pictures drawn to the size of their frame: redraw when the frame changes size
     (the text below can grow after the picture is drawn: bigger text settings, page zoom, browser bars) */
  let sceneDraw = null, sceneWH = "";
  function drawScene(fn) { sceneDraw = fn; sceneWH = scene.clientWidth + "x" + scene.clientHeight; scene.innerHTML = fn(); }
  if ("ResizeObserver" in window) new ResizeObserver(() => {
    if (!sceneDraw) return;
    const wh = scene.clientWidth + "x" + scene.clientHeight;
    if (wh !== sceneWH && scene.clientHeight > 0) { sceneWH = wh; scene.innerHTML = sceneDraw(); }
  }).observe(scene);

  /* ---------- screens ---------- */
  function render() {
    halfModeGuard();
    body._turn = null;
    scene.onpointerdown = scene.onpointerup = null; scene.classList.remove("tapOn", "pic");
    sceneDraw = null;
    if (screen === "intro" || (!S && !screen)) return intro();
    if (screen === "choose") return choose();
    if (screen === "start" || !S) return start();
    app.dataset.view = S.view;
    ({ prologue, ticket, arrive, chapter, reply, guess, journal, finale })[S.view]();
    body.scrollTop = 0;
    fit();
  }
  /* one screen, no scrolling: when the content is too tall, show a more compact version */
  function fit() {
    app.classList.remove("tight", "tighter", "tightest");
    if (S && (S.view === "chapter" || S.view === "reply")) return;
    const over = () => body.scrollHeight > body.clientHeight + 1;
    if (over()) app.classList.add("tight");
    if (over()) app.classList.add("tighter");
    if (over()) app.classList.add("tightest");
  }
  function halfModeGuard() { if (!S || S.view !== "ticket") halfMode = false; }
  function setView(v) { S.view = v; save(); render(); }

  /* version A: two tickets, choose a train first, then name the goal */
  let pickJ = null;
  function journeyState(id) { return id === "time" ? ST : SN; }
  function status(id) {
    const st = journeyState(id);
    if (!st) return "";
    if (st.done) return "Finished · gold ticket";
    return `On board · station ${Math.min((st.rd || 0) + 1, Math.max(st.plan.length, st.am.length))} of ${Math.max(st.plan.length, st.am.length)}`;
  }
  function choose() {
    app.dataset.view = "choose";
    app.classList.remove("tight", "tighter", "tightest");
    hd.innerHTML = ""; scene.innerHTML = "";
    if (!pickJ) pickJ = cur || (SN && !SN.done && !ST ? "time" : "night");
    const card = id => {
      const jr = JR[id], st = status(id);
      const pic = id === "time" ? `<svg viewBox="0 0 120 150" aria-hidden="true"><clipPath id="cj${id}"><path d="M4 146V58A56 54 0 0 1 116 58V146Z"/></clipPath><g clip-path="url(#cj${id})">${TC.then(1, 112, 150, { id: "cj" }).replace("<svg ", '<svg x="4" y="0" width="112" height="150" ')}</g><path d="M4 146V58A56 54 0 0 1 116 58V146" fill="none" stroke="#f0b192" stroke-width="3"/></svg>`
        : `<svg viewBox="0 0 120 150" aria-hidden="true"><clipPath id="cj${id}"><path d="M4 146V58A56 54 0 0 1 116 58V146Z"/></clipPath><g clip-path="url(#cj${id})">${CITIES.svg("Paris", 0, 112, 150, { noTrain: true, noPlate: true, id: "cj" }).replace("<svg ", '<svg x="4" y="0" width="112" height="150" ')}</g><path d="M4 146V58A56 54 0 0 1 116 58V146" fill="none" stroke="#f0b192" stroke-width="3"/></svg>`;
      return `<button class="jcard" data-j="${id}" aria-pressed="${pickJ === id}">${pic}<span class="jt"><span class="jk">Carriage ${jr.car}</span><b>${jr.title}</b><span class="jd">${esc(jr.card)}</span>${st ? `<span class="js">${esc(st)}</span>` : ""}</span></button>`;
    };
    body.innerHTML = `<div class="titleRow"><h1>Choose your story</h1><p class="tag">${goalOK && draft.name ? `saving for ${esc(draft.name)}` : "two trains leave tonight"}</p></div><div class="jcards" role="group" aria-label="Journeys">${card("night")}${card("time")}</div>`;
    const lbl = () => journeyState(pickJ) ? (journeyState(pickJ).done ? "Look at this journey" : "Back on board") : goalOK ? "Board this train" : "Choose this train";
    act.innerHTML = `<button class="btn" id="pickGo">${lbl()}</button>`;
    body.querySelectorAll(".jcard").forEach(b => b.onclick = () => { pickJ = b.dataset.j; body.querySelectorAll(".jcard").forEach(x => x.setAttribute("aria-pressed", x === b)); $("pickGo").textContent = lbl(); });
    $("pickGo").onclick = () => {
      if (!journeyState(pickJ) && goalOK && goalU() > 0) return board(pickJ);
      openJourney(pickJ);
    };
    fit();
  }

  /* screen 1: what this game is */
  function intro() {
    app.dataset.view = "intro";
    app.classList.remove("tight", "tighter", "tightest");
    hd.innerHTML = "";
    useJourney("night");
    scene.innerHTML = windowScene("Paris", 0);
    body.innerHTML = `<div class="titleRow"><h1>The Night Train</h1><p class="tag">a savings mystery by rail</p></div>
      <p class="serif center">Save for something you want, one station a day. At every station: a short chapter, one small thing to do, one choice. Then you set aside that day's fare.</p>
      <p class="small center muted">The fares add up to exactly your goal. Two stories to choose from: The Night Train and The Time Train.</p>`;
    act.innerHTML = `<button class="btn" id="introGo">Start</button>`;
    $("introGo").onclick = () => { screen = "start"; flowPick = null; render(); };
    fit();
  }
  const goalU = () => { const g = A.parseNum(draft.goal); return g > 0 ? Math.round(g * 2) : 0; };
  function board(id) {
    useJourney(id);
    S = E.newJourney({ name: draft.name || "My goal", goal: goalU() / 2, want: draft.want, today: today(), story: id });
    S.intro = 0; cur = id; screen = null; flowPick = null; goalOK = false;
    draft = { name: "", goal: "", want: 30 };
    save(); wake(); render();
  }

  /* screen 2: what you are saving for and how much */
  function start() {
    app.dataset.view = "start";
    app.classList.remove("tight", "tighter", "tightest");
    hd.innerHTML = "";
    if (flowPick) useJourney(flowPick);
    scene.innerHTML = flowPick ? windowScene(CH[0].city, 0) : windowScene("");
    body.innerHTML = `<div class="titleRow"><h1>${flowPick ? J.title : "Your goal"}</h1><p class="tag">${flowPick ? J.tag : "what are you saving for?"}</p></div>
      <div class="two"><div class="fld grow"><label for="gName">My ticket is for</label><input id="gName" maxlength="40" autocomplete="off" placeholder="a new sofa" value="${esc(draft.name)}"></div>
      <div class="fld amt"><label for="gAmt">Total</label><input id="gAmt" inputmode="decimal" autocomplete="off" placeholder="3000" value="${esc(draft.goal)}"></div></div>
      <div class="lens" role="group" aria-label="Journey">
        ${[15, 30, 60].map(n => `<button class="len" data-n="${n}" aria-pressed="${draft.want === n}"><b>${E.LENGTHS[n]}</b>${n} stations</button>`).join("")}
      </div>
      <p class="small muted center" id="preview"></p><p class="err" id="startErr" role="alert"></p>`;
    act.innerHTML = `<div class="pair"><button class="btn sec" id="otherT">Back</button><button class="btn" id="board">${flowPick ? "Board the train" : "Next: choose a story"}</button></div>`;
    $("otherT").onclick = () => { screen = flowPick || SN || ST ? "choose" : "intro"; if (flowPick) pickJ = flowPick; render(); };
    const prev = () => {
      draft.name = $("gName").value; draft.goal = $("gAmt").value;
      const g = A.parseNum(draft.goal);
      let t = "Fares change every day and add up to exactly your total.";
      if (g > 0) {
        const u = Math.round(g * 2), n = Math.min(draft.want, u);
        t = `${n} stations, a different fare at each, exactly ${num(u)} in all.` + (n < draft.want ? " A small goal makes a shorter trip." : "");
        if (Math.abs(g * 2 - u) > 1e-9) t = `Rounded to ${num(u)}: fares are whole numbers or halves.`;
      }
      $("preview").textContent = t;
    };
    $("gName").oninput = prev; $("gAmt").oninput = prev;
    body.querySelectorAll(".len").forEach(b => b.onclick = () => { draft.want = +b.dataset.n; body.querySelectorAll(".len").forEach(x => x.setAttribute("aria-pressed", x === b)); prev(); });
    prev();
    fit();
    $("board").onclick = () => {
      draft.name = $("gName").value.trim(); draft.goal = $("gAmt").value;
      const g = A.parseNum(draft.goal);
      const err = $("startErr");
      if (!(g > 0)) { err.textContent = "Write how much you want to save, like 3000 or 22.5."; $("gAmt").focus(); return; }
      if (g < 1) { err.textContent = "The smallest trip is 1. Try a bigger total."; $("gAmt").focus(); return; }
      if (g > 100000000) { err.textContent = "Try a total under 100,000,000."; $("gAmt").focus(); return; }
      if (flowPick) return board(flowPick);
      goalOK = true; screen = "choose"; render();
    };
  }

  /* the beginning, in three short pages: the envelope, the passengers, Margit */
  function prologue() {
    const pg = Math.max(0, Math.min(2, S.intro || 0));
    head("Before you board", S.name, `${N()} stations`, false);
    scene.innerHTML = pg === 0 ? windowScene(CH[0].city, 0, true) : windowScene(CH[0].city, 0);
    const dots = `<div class="dots" aria-label="Page ${pg + 1} of 3">${[0, 1, 2].map(k => `<i class="${k === pg ? "on" : ""}"></i>`).join("")}</div>`;
    if (isTime()) {
      if (pg === 0) body.innerHTML = `<p class="serif center">You come to the station with your savings. The ticket machine takes nothing, and prints a card ticket anyway.</p>
        <div class="slip"><span class="ink">Carriage 9. Runs back.</span></div>${dots}`;
      else if (pg === 1) body.innerHTML = `<p class="serif center">Each night the train goes further into the past, from 2026 to 1925. Three passengers ride all the way.</p>
        <div class="sus">${E.KEYS.time.map(k => `<div>${face(k)}${J.short[k]}<b>${J.lines[k]}</b></div>`).join("")}</div>${dots}`;
      else body.innerHTML = `<p class="serif center">At every station someone boards who is saving for something. Lost property has just the thing, with one small detail from the future.</p>
        <div class="slip"><span class="ink">Whoever is caught with a thing from the wrong year gets off in that year.</span></div>
        <p class="small center muted">One station a day: read, open lost property, choose. Then set aside the fare to ride on.</p>${dots}`;
    } else if (pg === 0) body.innerHTML = `<p class="serif center">A plain envelope arrives with your name on it. Inside: a ticket, and one line in violet ink.</p>
      <div class="slip"><span class="ink">Carriage 4.<br>Do not be late.</span></div>${dots}`;
    else if (pg === 1) body.innerHTML = `<p class="serif center">Notes in violet ink follow you across Europe. Three fellow passengers seem to know more than they say.</p>
      <div class="sus">${["C", "V", "M"].map(k => `<div>${face(k)}The ${NAMES[k]}<b>${J.lines[k]}</b></div>`).join("")}</div>${dots}`;
    else body.innerHTML = `<p class="serif center">All three knew your grandmother, Margit. Fifty years ago she rode this train and never finished her journey.</p>
      <div class="slip"><span class="ink">Finish it for her.</span></div>
      <p class="small center muted">One station a day: read a short chapter, do one small thing, make one choice. Then set aside the fare to ride on.</p>${dots}`;
    act.innerHTML = `<div class="pair">${pg ? `<button class="btn sec" id="back">Back</button>` : ""}<button class="btn" id="go">${pg < 2 ? (pg ? "Read on" : "Open the ticket") : "Take your seat"}</button></div>`;
    if (pg) $("back").onclick = () => { S.intro = pg - 1; save(); render(); };
    $("go").onclick = () => { if (pg < 2) { S.intro = pg + 1; save(); render(); } else setView("chapter"); };
    swipeTurn(body, d => { const n = pg + d; if (n >= 0 && n <= 2) { S.intro = n; save(); render(); } });
  }

  /* the ticket for the next leg: bought after the day's chapter */
  function ticket() {
    const i = S.st, a = S.am[i], j = S.rd || 0;
    const more = j < S.plan.length;
    const place = more ? (onTheWay(j) ? wayLabel(j) : cityOf(j)) : "End of the line";
    const p = more ? S.plan[j] : null;
    const tease = more ? CH[p.segs[0][0] - 1].tease : "The truth waits on the platform.";
    head("Saving for", S.name, money(), true);
    scene.innerHTML = more ? windowScene(cityOf(j), p.choice || p.segs[0][0], onTheWay(j)) : windowScene(cityOf(S.plan.length - 1), 30);
    const can = E.canHalf(S), h = E.halfOf(S);
    const pay = halfMode && can ? h : a;
    const yr = isTime() && more ? ` · ${CH[stationCh(j) - 1].year}` : "";
    body.innerHTML = `<div class="ticket" role="group" aria-label="Your next ticket"><div class="l"><div class="lab">${more ? `Ticket ${i + 1} of ${N()}${yr}` : `The last fare`}</div><div class="city">${esc(place)}</div><div class="tease">${esc(tease)}</div></div>
      <div class="r"><div class="lab">Fare</div><div class="fare${halfMode ? " half" : ""}" id="fare">${num(pay)}</div></div></div>
      ${halfMode ? `<p class="carry">Half fare today. The other ${num(a - h)} rides along to the next ticket.</p>` : ""}
      ${can ? `<button class="lnk" id="half">${halfMode ? `Pay the full fare: ${num(a)}` : `Short today? Half fare: ${num(h)}`}</button>` : ""}`;
    act.innerHTML = `<button class="btn" id="paid">I've set aside ${num(pay)}</button>`;
    if (can) $("half").onclick = () => { halfMode = !halfMode; render(); };
    $("paid").onclick = () => {
      const half = halfMode && can;
      const gap = S.lastPay ? daysBetween(S.lastPay, today()) : 0;
      E.pay(S, half, today()); halfMode = false;
      if (S.view === "finale") S.fin = 0;
      save(); render();
      if (gap >= 2) toast("Welcome back. The train waited for you, no penalty.");
    };
  }
  function chapterLabel(stn) {
    const segs = stn.segs;
    if (segs.length === 1) { const [c, pt] = segs[0]; return pt === 1 ? `chapter ${c}, part one` : pt === 2 ? `chapter ${c}, part two` : `chapter ${c}`; }
    const nums = segs.map(s => s[0]);
    return nums.length === 2 ? `chapters ${nums[0]} and ${nums[1]}` : `chapters ${nums[0]} to ${nums[nums.length - 1]}`;
  }

  /* one station a day: after today's chapter the next station opens tomorrow (never a block: journal, menu and undo stay open) */
  const resting = () => !!(S && S.readOn && S.readOn === today() && (S.rd || 0) > 0 && (S.rd || 0) < S.plan.length);
  function night() {
    const i = S.rd || 0, way = onTheWay(i);
    head("Saving for", S.name, money(), true);
    scene.innerHTML = windowScene(cityOf(i), S.plan[i].choice || S.plan[i].segs[0][0], way);
    const paidToday = S.lastPay === today() && S.last;
    body.innerHTML = `<div class="arr" id="night">${paidToday ? `<div><span class="plus">+${num(S.last)}</span></div>` : ""}
      <div class="nl1">The train rides through the night.</div>
      <div>Next: <b>${esc(way ? wayLabel(i) : cityOf(i))}</b>, tomorrow</div>
      <div class="small muted">One station a day. Skip a day? The train waits, no penalty.</div>
      ${E.canUndo(S) ? `<button class="lnk" id="undo">Tapped by mistake? Undo</button>` : ""}</div>`;
    act.innerHTML = TEST ? `<div class="pair"><button class="btn sec" id="testNext" style="flex:1 1 0">Next (test)</button><button class="btn" id="readJ" style="flex:1 1 0">Journal</button></div>` : `<button class="btn" id="readJ">Read your journal</button>`;
    $("readJ").onclick = journalDialog;
    if ($("testNext")) $("testNext").onclick = () => { S.readOn = ""; save(); render(); };
    if ($("undo")) $("undo").onclick = doUndo;
  }

  function arrive() {
    if (resting()) return night();
    const i = S.rd || 0;
    head("Saving for", S.name, money(), true);
    drawScene(() => cityScene(i));
    const left = NS() - i - 1;
    const way = onTheWay(i);
    body.innerHTML = `<div class="arr">${S.st > 0 && S.last ? `<div><span class="plus">+${num(S.last)}</span></div>` : ""}
      <div>Station ${i + 1} of ${NS()}${isTime() && !way ? " · " + CH[stationCh(i) - 1].year : ""} · ${left ? `${left} to go` : "the last station"}</div>${way ? `<div class="small muted">${S.plan[i].segs[0][0] === 1 ? (isTime() ? "The train is still waiting in Bilbao." : "The train is still waiting in Paris.") : "On the way to " + esc(cityOf(i)) + ". You arrive at the next station."}</div>` : ""}
      ${E.canUndo(S) ? `<button class="lnk" id="undo">Tapped by mistake? Undo</button>` : ""}</div>`;
    const lbl = chapterLabel(S.plan[i]);
    act.innerHTML = `<button class="btn" id="read">Read ${lbl}</button>`;
    $("read").onclick = () => setView("chapter");
    if ($("undo")) $("undo").onclick = doUndo;
  }

  /* a chapter as pieces: sentences and handwritten notes, never cut inside a sentence */
  const SENT = /[^.!?]+[.!?]+['’”"]?\s*|[^.!?]+$/g;
  function pieces(c, field) {
    const ch = CH[c - 1], out = [], txt = fillIn(ch[field] || "");
    const sentences = (t, para) => (t.match(SENT) || []).map(x => x.trim()).filter(Boolean).forEach(x => out.push({ t: "s", p: para, h: esc(x) }));
    const k = ch.note ? txt.indexOf(ch.note) : -1;
    if (k >= 0) {
      sentences(txt.slice(0, k), c + field + "a");
      out.push({ t: "b", h: `<div class="ink">${esc(ch.note)}</div>` });
      sentences(txt.slice(k + ch.note.length), c + field + "b");
    } else sentences(txt, c + field + "a");
    return out;
  }
  function chState() {
    if (!S.cs || S.cs.r !== S.rd) S.cs = { r: S.rd, seg: 0, stage: 0, taps: 0 };
    return S.cs;
  }

  /* lay pieces onto pages that fit the paper exactly: no scrolling inside a letter */
  function paginate(paper, list) {
    const pages = [];
    const fresh = () => { paper.innerHTML = ""; return { items: [], para: null, el: null }; };
    let cur = fresh();
    const put = (pc) => {
      if (pc.t === "s") {
        if (!cur.el || cur.para !== pc.p) { cur.el = document.createElement("div"); cur.el.className = "pt"; paper.appendChild(cur.el); cur.para = pc.p; }
        const sp = document.createElement("span"); sp.innerHTML = pc.h + " "; cur.el.appendChild(sp); return sp;
      }
      cur.el = null; cur.para = null;
      const d = document.createElement("div"); d.innerHTML = pc.h; const n = d.firstElementChild; paper.appendChild(n); return n;
    };
    const over = () => paper.scrollHeight > paper.clientHeight + 1;
    // on a very small screen one long sentence can be taller than a whole page: then it breaks at a comma
    const fits = pc => { fresh(); cur = { items: [], para: null, el: null }; put(pc); return !over(); };
    const split = pc => {
      const ink = pc.t === "b" && pc.h.startsWith('<div class="ink">');
      if ((pc.t !== "s" && !ink) || fits(pc)) return [pc];
      if (ink) {                                         // a long handwritten note: split between its sentences
        const inner = pc.h.slice(17, -6), ss = inner.match(SENT) || [inner];
        if (ss.length < 2) return [pc];
        const h = Math.ceil(ss.length / 2), wrap = x => ({ t: "b", h: `<div class="ink">${x.join("").trim()}</div>` });
        return split(wrap(ss.slice(0, h))).concat(split(wrap(ss.slice(h))));
      }
      const t = pc.h, mid = t.length / 2;
      let at = -1;
      for (let i = 0; i < t.length; i++) if ((t[i] === "," || t[i] === ";" || t[i] === ":") && t[i + 1] === " " && (at < 0 || Math.abs(i - mid) < Math.abs(at - mid))) at = i;
      if (at < 0) { at = t.indexOf(" ", Math.floor(mid)); if (at < 0) return [pc]; at--; }
      return split({ t: "s", p: pc.p, h: t.slice(0, at + 1) }).concat(split({ t: "s", p: pc.p, h: t.slice(at + 2) }));
    };
    list = list.reduce((a, pc) => a.concat(split(pc)), []);
    cur = fresh();
    list.forEach(pc => {
      const node = put(pc);
      if (over() && cur.items.length) {
        node.remove();
        // a heading or ornament never stays alone at the bottom of a page
        let carry = [];
        let k = cur.items.length;
        while (k > 1 && cur.items[k - 1].keep) k--;
        if (k < cur.items.length) carry = cur.items.slice(k);
        const keepHere = carry.length ? cur.items.slice(0, k) : cur.items;
        pages.push(keepHere); cur = fresh();
        carry.concat([pc]).forEach(x => { put(x); cur.items.push(x); });
        if (over() && carry.length) {           // heading + text still too tall: heading goes with the text anyway, text alone fits better
          pages[pages.length - 1] = keepHere.concat(carry); cur = fresh(); put(pc); cur.items.push(pc);
        }
        return;
      }
      cur.items.push(pc);
    });
    pages.push(cur.items);
    return pages;
  }
  /* even pages (Matt): a greedy fill can leave a word or two on the last page; move whole sentences
     from the end of a page to the start of the next one while that makes the two pages more even */
  const wordsOf = items => items.reduce((n, pc) => n + (pc.h.replace(/<[^>]*>/g, " ").match(/[\wÀ-ɏ'’]+/g) || []).length, 0);
  /* a page that holds only a heading, or a last page with only a few words: let one sentence run on
     across the page break, as in a book, cut after a comma where possible */
  const isInk = pc => pc.t === "b" && pc.h.startsWith('<div class="ink">');
  function cuts(pc) {
    if (isInk(pc)) {                                   // a handwritten note breaks only between its sentences
      const ss = pc.h.slice(17, -6).match(SENT) || [], wrap = x => ({ t: "b", h: `<div class="ink">${x.join("").trim()}</div>` }), o = [];
      for (let k = 1; k < ss.length; k++) o.push({ k, comma: true, a: wrap(ss.slice(0, k)), b: wrap(ss.slice(k)) });
      return o;
    }
    const w = pc.h.split(" "), out = [];
    for (let k = 3; k <= w.length - 3; k++) out.push({ k, comma: /[,;:]$/.test(w[k - 1]), a: { t: "s", p: pc.p, h: w.slice(0, k).join(" ") }, b: { t: "s", p: pc.p, h: w.slice(k).join(" ") } });
    return out;
  }
  function evenEnds(pages, fitsAt) {
    const last = i => i === pages.length - 1;
    for (let i = 0; i < pages.length - 1; i++) {                     // a heading alone: pull the start of the next sentence up
      const pg = pages[i], nx = pages[i + 1];
      if (!(pg.length && pg.every(x => x.keep)) || !nx.length || nx[0].t !== "s") continue;
      const ok = cuts(nx[0]).filter(c => fitsAt(pg.concat([c.a]), last(i)));
      const best = ok.filter(c => c.comma).pop() || ok.pop();
      if (best) { pages[i] = pg.concat([best.a]); pages[i + 1] = [best.b].concat(nx.slice(1)); }
    }
    const n = pages.length;
    if (n < 2) return;
    const a = pages[n - 2], b = pages[n - 1];
    if (wordsOf(b) >= 12 || !a.length || a[a.length - 1].t !== "s") return;   // the last page is short: share the sentence before it
    const pc = a[a.length - 1];
    let best = null;
    cuts(pc).forEach(c => {
      const wa = wordsOf(a) - wordsOf([pc]) + wordsOf([c.a]), wb = wordsOf(b) + wordsOf([c.b]);
      if (wb > wa + 4 || wa < 12 || !fitsAt([c.b].concat(b), true)) return;
      const score = -Math.min(wa, wb) - (c.comma ? 4 : 0);
      if (!best || score < best.score) best = { c, score };
    });
    if (best) { pages[n - 2] = a.slice(0, -1).concat([best.c.a]); pages[n - 1] = [best.c.b].concat(b); }
  }
  function balance(pages, fitsAt) {
    if (pages.length < 2) return pages;
    for (let pass = 0; pass < 4; pass++) {
      let moved = false;
      for (let i = pages.length - 1; i > 0; i--) {
        for (;;) {
          const a = pages[i - 1], b = pages[i];
          if (a.length < 2) break;
          let k = a.length - 1;
          while (k > 1 && a[k - 1].keep) k--;               // a heading travels with what follows it
          const take = a.slice(k);
          if (wordsOf(b) + wordsOf(take) > wordsOf(a) - wordsOf(take)) break;   // would only tip the balance the other way
          const nb = take.concat(b);
          if (!fitsAt(nb, i)) break;
          pages[i - 1] = a.slice(0, k); pages[i] = nb; moved = true;
        }
      }
      if (!moved) break;
    }
    return pages;
  }
  function renderPage(paper, items) {
    paper.innerHTML = ""; let el = null, para = null;
    items.forEach(pc => {
      if (pc.t === "s") { if (!el || para !== pc.p) { el = document.createElement("div"); el.className = "pt"; paper.appendChild(el); para = pc.p; } el.insertAdjacentHTML("beforeend", pc.h + " "); }
      else { el = null; para = null; paper.insertAdjacentHTML("beforeend", pc.h); }
    });
  }
  /* swipe left / right to turn a page */
  function swipeTurn(el, fn) {
    el._turn = fn;
    if (el._swipeOn) return;
    el._swipeOn = true;
    let x0 = null, y0 = 0;
    el.addEventListener("touchstart", e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    el.addEventListener("touchend", e => {
      if (x0 === null || !el._turn) return;
      const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) el._turn(dx < 0 ? 1 : -1);
    }, { passive: true });
  }

  /* show pieces as a letter on paper, page by page; lastAct goes under the last page */
  let chPage = 0, chKey = "";
  function showLetter(list, key, lastAct, bindLast, extraTop) {
    if (key !== chKey) { chKey = key; chPage = 0; }
    act.innerHTML = lastAct;
    body.innerHTML = (extraTop || "") + `<article class="paper letter" id="paper"><div class="ltIn" id="ltIn"></div></article>`;
    const paper = $("paper"), inner = $("ltIn");
    let pages = paginate(inner, list);
    if (pages.length > 1) {
      // room for the page footer; pages before the last have a short "Turn the page" button below, so they hold more text
      paper.insertAdjacentHTML("beforeend", `<div class="pgFoot" id="pgFoot"><button class="pgBack">‹ Back a page</button><span class="pgN">1 / 2</span></div>`);
      const turnAct = `<button class="btn">Turn the page ›</button>`;
      act.innerHTML = turnAct;
      const items = list.slice();                              // whole sentences; a sentence is cut only where a page really ends
      items.forEach((pc, k) => { const nx = items[k + 1]; if (pc.t === "s" && /:\s*$/.test(pc.h) && nx && isInk(nx)) items[k] = Object.assign({}, pc, { keep: true }); });   // "On the back, in violet ink:" stays with the note
      const fitsAt = (arr, last) => { act.innerHTML = last ? lastAct : turnAct; renderPage(inner, arr); return inner.scrollHeight <= inner.clientHeight + 1; };
      const cuttable = pc => pc.t === "s" || isInk(pc);
      // as few pages as possible (the last page has the bigger buttons under it), then even them out
      pages = [];
      for (let i = 0; i < items.length;) {
        const rest = items.slice(i);
        if (fitsAt(rest, true)) { pages.push(rest); break; }
        if (rest.length === 1 && cuttable(rest[0])) {           // one piece left, too big for the page above the buttons: share it over two pages
          const ok = cuts(rest[0]).filter(c => fitsAt([c.a], false) && fitsAt([c.b], true));
          const best = ok.sort((x, y) => Math.abs(wordsOf([x.a]) - wordsOf([x.b])) - Math.abs(wordsOf([y.a]) - wordsOf([y.b])))[0];
          if (best) { pages.push([best.a], [best.b]); break; }
        }
        let j = i;
        while (j < items.length && fitsAt(items.slice(i, j + 1), false)) j++;
        // the page is not full yet and the next piece does not fit: let it start here and run on to the next page
        if (j < items.length && cuttable(items[j])) {
          const have = items.slice(i, j); fitsAt(have, false);
          if (j === i || inner.scrollHeight < inner.clientHeight * .8) {
            const ok = cuts(items[j]).filter(c => fitsAt(have.concat([c.a]), false));
            // no cut if the rest would sit alone on the next page anyway (the piece after it is too big to join it)
            const nx = items[j + 1], lonely = ok.length && j > i && nx && !fitsAt([ok[ok.length - 1].b, nx], j + 2 >= items.length);
            if (ok.length && !lonely) {
              const top = ok[ok.length - 1].k, best = ok.filter(c => c.comma && c.k >= top - 4).pop() || ok[ok.length - 1];
              items.splice(j, 1, best.a, best.b); j++;
            }
          }
        }
        if (j >= items.length) j = items.length - 1;
        // a heading never ends a page, unless it could not share a page with what follows anyway
        while (j - 1 > i && items[j - 1].keep && j < items.length && fitsAt([items[j - 1], items[j]], j + 1 >= items.length)) j--;
        if (j <= i) j = i + 1;
        pages.push(items.slice(i, j)); i = j;
      }
      pages = balance(pages, (arr, i) => fitsAt(arr, i === pages.length - 1));
      evenEnds(pages, fitsAt);
      act.innerHTML = lastAct;
    }
    chPage = Math.min(chPage, pages.length - 1);
    const show = () => {
      const last = chPage === pages.length - 1;
      act.innerHTML = last ? lastAct : `<button class="btn" id="turn">Turn the page ›</button>`;
      renderPage(inner, pages[chPage]);
      if (pages.length > 1) $("pgFoot").innerHTML = `${chPage ? `<button class="pgBack" id="pgBack">‹ Back a page</button>` : "<span></span>"}<span class="pgN">${chPage + 1} / ${pages.length}</span>`;
      // last safety net: never cut a word off, shrink the type a little instead (all letter text stays 16 px or more)
      paper.style.fontSize = "";
      let fs = parseFloat(getComputedStyle(paper).fontSize), guard = 0;
      while (inner.scrollHeight > inner.clientHeight + 1 && fs > 14 && guard++ < 12) { fs -= 1; paper.style.fontSize = fs + "px"; }
      scene.classList.remove("tapOn"); scene.onpointerdown = scene.onpointerup = null;
      if (last) bindLast(); else $("turn").onclick = () => { chPage++; show(); };
      if ($("pgBack")) $("pgBack").onclick = () => { chPage--; show(); };
    };
    show();
    swipeTurn(paper, d => { const n = chPage + d; if (n >= 0 && n < pages.length) { chPage = n; show(); } });
    if (document.fonts && document.fonts.status !== "loaded") document.fonts.ready.then(() => { if (S && (S.view === "chapter" || S.view === "reply" || S.view === "finale")) render(); });
  }

  /* a chapter: the letter and its picture, one small thing to do, what you find, then the choice */
  function chapter() {
    const i = S.rd || 0, stn = S.plan[i], cs = chState();
    if (cs.seg >= stn.segs.length) cs.seg = stn.segs.length - 1;
    const [c, pt] = stn.segs[cs.seg], ch = CH[c - 1], pic = PICS.get(c);
    const stage = pt === 1 ? 0 : cs.stage;
    const lastSeg = cs.seg === stn.segs.length - 1;
    const partTxt = pt === 1 ? " · part one" : pt === 2 ? " · part two" : "";
    head(`Chapter ${c}${partTxt}`, ch.city, money(), true);
    const canAct = stage === 0 && pt !== 1;
    scene.classList.add("pic");
    scene.innerHTML = (stage ? pic.after : canAct ? svgEnd(pic.before, window.NTPics.ring(pic.tx * 3.4, pic.ty * 2.6)) : pic.before);
    const list = [];
    if (stage === 0) {
      list.push({ t: "b", keep: true, h: `<div class="ch">${esc(ch.head)}${pt === 2 ? ", continued" : ""}</div>` });
      if (pt === 2) {
        const all = pieces(c, "text").filter(x => x.t === "s");
        all.slice(-2).forEach(x => list.push({ t: "s", p: "recap", h: x.h }));
      } else pieces(c, "text").forEach(x => list.push(x));
      if (pt === 1) list.push({ t: "b", h: `<div class="cont">To be continued at the next station…</div>` });
    } else if (stage === 2) {
      // the Time Train: the three choices get a page of their own, so they never squeeze the letter
      list.push({ t: "b", keep: true, h: `<div class="ch">${esc(ch.head)}</div>` });
      list.push({ t: "s", p: "q", h: "What do you do?" });
    } else pieces(c, "after").forEach(x => list.push(x));
    let lastAct, bind;
    if (canAct) {
      lastAct = `<p class="actHint" aria-hidden="true">${esc(ch.act.hint)}</p><button class="btn" id="doAct">${esc(ch.act.btn)} ›</button>`;
      bind = () => {
        scene.classList.add("tapOn"); $("doAct").onclick = doTap;
        // a tap on the picture (pointer events: a quick touch counts even right after a page swipe)
        let down = null;
        scene.onpointerdown = e => { down = [e.clientX, e.clientY]; };
        scene.onpointerup = e => { if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 24) doTap(); down = null; };
      };
    } else if (pt === 1) {
      lastAct = `<button class="btn" id="cont">Keep this page for tomorrow</button>`;
      bind = () => { $("cont").onclick = () => { E.choose(S, "a", CH); S.readOn = today(); save(); render(); }; };
    } else if (isTime()) {
      // every Time Train chapter ends with its own choice, also when two chapters share a station (Express)
      if (stage === 1) {
        lastAct = `<button class="btn" id="toChoose">What do you do? ›</button>`;
        bind = () => { $("toChoose").onclick = () => { cs.stage = 2; chPage = 0; save(); render(); }; };
      } else {
        lastAct = `<div class="row2b three">${optsOf(ch).map(o => `<button class="choice" data-o="${o.key}">${esc(o.t)}</button>`).join("")}</div>`;
        bind = () => act.querySelectorAll(".choice").forEach(b => b.onclick = () => pickTime(c, b.dataset.o, lastSeg));
      }
    } else if (!lastSeg) {
      lastAct = `<button class="btn" id="readOn">Read on: chapter ${stn.segs[cs.seg + 1][0]} ›</button>`;
      bind = () => { $("readOn").onclick = () => { cs.seg++; cs.stage = 0; cs.taps = 0; save(); render(); }; };
    } else if (stn.choice) {
      const cc = CH[stn.choice - 1];
      lastAct = `<p class="ask">${cc.guess ? (isTime() ? "Who wrote your letter? Your guess" : "Who wrote to you? Your guess") : "What do you do?"}</p><div class="row2b"><button class="choice" data-o="a">${esc(cc.a[0])}</button><button class="choice" data-o="b">${esc(cc.b[0])}</button></div>`;
      bind = () => act.querySelectorAll(".choice").forEach(b => b.onclick = () => { const c = stn.choice, o = b.dataset.o; E.choose(S, o, CH); S.readOn = today(); S.rep = { c, o }; S.view = "reply"; save(); render(); });
    } else {
      lastAct = `<button class="btn" id="cont">Into the journal</button>`;
      bind = () => { $("cont").onclick = () => { E.choose(S, "a", CH); S.readOn = today(); save(); render(); }; };
    }
    function pickTime(c, o, endsStation) {
      const op = optOf(CH[c - 1], o);
      S.cp = S.cp || {}; S.cp[c] = { o, s: op.k, m: op.m || 0 };
      S.rep = { c, o, mid: !endsStation };
      if (endsStation) { E.choose(S, o, CH); S.readOn = today(); }
      S.view = "reply"; save(); render();
    }
    function doTap() {
      if (cs.stage !== 0 || cs.busy) return;
      cs.taps++;
      const fx = (ch.act.fx || [])[cs.taps - 1] || "";
      const svg = scene.querySelector("svg");
      if (svg) {
        svg.querySelectorAll(".ntTap").forEach(r => r.remove());
        if (fx) svg.insertAdjacentHTML("beforeend", `<text class="fx" x="${pic.tx * 3.4}" y="${pic.ty * 2.6 - 20 - cs.taps * 6}" text-anchor="middle">${esc(fx)}</text>`);
        svg.insertAdjacentHTML("beforeend", `<circle class="hit" cx="${pic.tx * 3.4}" cy="${pic.ty * 2.6}" r="22"/>`);
      }
      if (cs.taps >= (ch.act.taps || 1)) {
        cs.busy = true;
        const go = () => { cs.busy = false; cs.stage = 1; cs.taps = 0; chPage = 0; save(); render(); };
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) go(); else setTimeout(go, 650);
      } else {
        const b = $("doAct"); if (b) b.textContent = `${ch.act.btn} (${cs.taps} of ${ch.act.taps}) ›`;
        save();
      }
    }
    showLetter(list, "c" + i + ":" + cs.seg + ":" + stage + ":" + S.goalU, lastAct, bind);
  }

  /* what happens after your choice: the answer you asked for */
  function reply() {
    const r = S.rep;
    if (isTime() && r && CH[r.c - 1] && CH[r.c - 1].opts) return replyTime(r);
    if (!r || !CH[r.c - 1] || !CH[r.c - 1].reply) { S.view = "journal"; return journal(); }
    const ch = CH[r.c - 1], pic = PICS.get(r.c), opt = r.o === "b" ? ch.b : ch.a;
    app.dataset.view = "chapter";
    head(`Chapter ${r.c}`, ch.city, money(), true);
    scene.classList.add("pic");
    scene.innerHTML = pic.after;
    const list = [{ t: "b", keep: true, h: `<div class="you">${esc(opt[0])}</div>` }];
    const txt = ch.reply[r.o === "b" ? 1 : 0];
    (txt.match(SENT) || []).map(x => x.trim()).filter(Boolean).forEach(x => list.push({ t: "s", p: "rep", h: esc(x) }));
    const lastAct = `<button class="btn" id="toJournal">Into the journal ›</button>`;
    showLetter(list, "r" + S.rd + ":" + r.o + ":" + S.goalU, lastAct, () => { $("toJournal").onclick = () => { S.rep = null; setView("journal"); }; });
  }

  function replyTime(r) {
    const ch = CH[r.c - 1], pic = PICS.get(r.c), op = optOf(ch, r.o);
    app.dataset.view = "chapter";
    head(`Chapter ${r.c}`, ch.city, money(), true);
    scene.classList.add("pic");
    scene.innerHTML = pic.after;
    const list = [{ t: "b", keep: true, h: `<div class="you">${esc(op.t)}</div>` }];
    (fillIn(op.r).match(SENT) || []).map(x => x.trim()).filter(Boolean).forEach(x => list.push({ t: "s", p: "rep", h: esc(x) }));
    const notes = [];
    if (op.m) { const nb = r.c >= 15 ? " in the black notebook" : ". Someone noticed"; notes.push(op.m === 1 ? `A new mark next to your name${nb}.` : `${op.m} new marks next to your name${nb}.`); }
    if (ch.item && ch.item.keep && !op.give && !/in your bag/.test(op.r)) notes.push(`You keep the ${ch.item.name} in your bag. It may help later.`);
    if (notes.length) list.push({ t: "b", h: `<div class="cont">${esc(notes.join(" "))}</div>` });
    const guessNow = ch.guess && !(S.gs && S.gs[r.c]);
    const stn = S.plan[(S.rd || 0) - (r.mid ? 0 : 1)];
    const lbl = guessNow ? "Make your guess ›" : r.mid ? `Read on: chapter ${stn.segs[S.cs.seg + 1][0]} ›` : "Into the journal ›";
    showLetter(list, "r" + S.rd + ":" + r.c + ":" + r.o + ":" + S.goalU, `<button class="btn" id="toJournal">${lbl}</button>`, () => {
      $("toJournal").onclick = () => {
        if (guessNow) { S.view = "guess"; save(); return render(); }
        afterReply();
      };
    });
  }
  function afterReply() {
    const r = S.rep; S.rep = null;
    if (r && r.mid) { const cs = chState(); cs.seg++; cs.stage = 0; cs.taps = 0; chPage = 0; return setView("chapter"); }
    setView("journal");
  }
  /* the Time Train: after chapters 10 and 20, a guess of its own */
  function guess() {
    const r = S.rep, c = r ? r.c : 10;
    head("Your guess", c === 10 ? "After chapter 10" : "After chapter 20", money(), true);
    drawScene(() => isTime() ? TC.then(c, scene.clientWidth, scene.clientHeight, { year: CH[c - 1].year, label: CH[c - 1].city, id: "g" }) : "");
    body.innerHTML = `<p class="serif center">${esc(STORY.guess)}</p>
      <div class="sus">${E.KEYS.time.map(k => `<button class="susB guessB" data-k="${k}">${face(k)}${J.short[k]} <b>${J.lines[k]}</b></button>`).join("")}</div>
      <p class="small center muted">Only a guess: no wrong answers, nothing to lose. ${c === 10 ? "You guess again after chapter 20." : "The truth waits at the end of the line."}</p>`;
    act.innerHTML = "";
    body.querySelectorAll(".guessB").forEach(b => b.onclick = () => { S.gs = S.gs || {}; S.gs[c] = b.dataset.k; save(); afterReply(); });
  }
  function guessHint(ch) {
    const g = S.picks[(S.rd || 0) - 1];
    if (isTime()) {
      const r = S.plan[(S.rd || 0) - 1], gs = S.gs || {}, c = r && r.segs.map(x => x[0]).find(n => gs[n] && CH[n - 1].guess && E.chaptersRead(S).includes(n));
      if (!c) return "";
      const pt = E.points(S), lead = E.keysOf(S).slice().sort((a, b) => pt[b] - pt[a])[0];
      return `<div class="hintBox">Your guess: <b>${J.short[gs[c]]}</b>.<span class="hx"> No wrong answers. ${c === 10 ? "You guess again after chapter 20." : "The truth waits at the end of the line."}</span><br><span class="muted">Hint: your choices so far lean towards ${J.short[lead]}.</span></div>`;
    }
    if (!g || !CH[g.ch - 1].guess) return "";
    const pt = E.points(S);
    const lead = E.keysOf(S).slice().sort((a, b) => pt[b] - pt[a])[0];
    const later = g.ch === 10 ? "You can change your mind later." : "The truth waits at the end of the line.";
    const nm = k => isTime() ? J.short[k] : full(k);
    return `<div class="hintBox">Your guess: <b>${nm(g.s)}</b>.<span class="hx"> No wrong answers, nothing to lose. ${later}</span><br><span class="muted">Hint: your choices so far lean towards ${nm(lead)}.</span></div>`;
  }

  function journal() {
    const i = (S.rd || 0) - 1, stn = S.plan[i];
    const done = stn.segs.filter(s => s[1] !== 1).map(s => s[0]);
    const read = E.chaptersRead(S).length;
    head("Travel journal", isTime() ? `Chapter ${read} of 30` : `Clue ${read} of 30`, money(), true);
    drawScene(mapScene);
    const pt = E.points(S);
    const tNote = c => { const p = S.cp && S.cp[c]; return p ? `You chose: ${optOf(CH[c - 1], p.o).t}.` : CH[c - 1].clue; };
    const notes = isTime() && done.length ? `<div class="note">${done.map(c => `<span class="nl">${esc(CH[c - 1].city)} · ${CH[c - 1].year}</span>${esc(tNote(c))}`).join("<br>")}</div>` +
      `<div class="hintBox small">${nbSeen() ? "Black notebook" : "Marks"}: <b>${markTxt()}</b> next to your name.${bag().length ? ` In your bag: ${esc(bag().join(", "))}.` : ""}</div>`
      : done.length ? `<div class="note">${done.map(c => `<span class="nl">new clue · ${esc(CH[c - 1].city)}</span>${esc(CH[c - 1].clue)}`).join("<br>")}</div>`
      : `<div class="note"><span class="nl">${esc(cityOf(i))}</span>Half a chapter read. The rest waits at the next station.</div>`;
    body.innerHTML = notes + guessHint() +
      `${susRow(pt)}
       <button class="lnk" id="allClues">Read the whole journal</button>`;
    const lbl = S.st < N() ? (S.rd < S.plan.length ? "Buy the next ticket" : "Pay the last fare") : (S.rd < S.plan.length ? "Ride on" : "Step onto the platform");
    act.innerHTML = `<button class="btn" id="next">${lbl}</button>`;
    $("allClues").onclick = journalDialog;
    bindSus(body, false);
    $("next").onclick = () => { E.nextDay(S); if (S.view === "finale") S.fin = 0; save(); render(); };
  }

  /* the end of the line: first the truth (a letter), then the gold ticket */
  function finale() {
    const k = E.ending(S);
    const pg = S.fin || 0;
    head(pg ? "You have arrived" : "The truth", S.name, `${num(S.goalU)} of ${num(S.goalU)}`, true);
    const last = S.plan.length - 1;
    drawScene(() => isTime() ? TC.then(30, scene.clientWidth, scene.clientHeight, { label: "The end of the line", id: "f" })
      : CITIES.svg(cityOf(last), 30, scene.clientWidth, scene.clientHeight, { label: "The end of the line", id: "f" }));
    if (!pg) {
      const list = [{ t: "b", keep: true, h: `<div class="reveal ink2">${isTime() ? `The one who does the catching: ${full(k)}.` : `The stranger in Carriage 4 was ${full(k)}.`}</div>` }];
      fillIn(STORY.endings[k]).match(/[^.!?]+[.!?]+['’”"]?\s*|[^.!?]+$/g).forEach(x => list.push({ t: "s", p: "e", h: esc(x.trim()) }));
      showLetter(list, "f" + k, `<button class="btn" id="toGold">See your gold ticket</button>`, () => { $("toGold").onclick = () => { S.fin = 1; save(); render(); celebrate(); }; });
      return;
    }
    const g = E.guesses(S);
    const gl = Object.keys(g).map(c => `${isTime() ? J.short[g[c]] : full(g[c])} at ${CH[c - 1].city}`);
    const guessLine = gl.length ? `<p class="small muted center">Your guesses: ${gl.join(", then ")}. ${Object.values(g).includes(k) ? "Well read, detective." : "The clues hid it well."}</p>` : "";
    body.innerHTML = `<div class="gold" role="group" aria-label="Your gold ticket"><div class="l"><div class="lab">Gold ticket · paid in full</div><div class="city">${esc(S.name)}</div><div class="tease">${NS()} stations, every fare paid</div></div><div class="r"><div class="lab">Total</div><div class="fare">${num(S.goalU)}</div></div></div>
      <p class="reveal">You did it. Every fare, all the way to ${esc(cityOf(last))}.</p>
      ${guessLine}
      <div class="row2"><button class="lnk" id="truth">Read the ending again</button><button class="lnk" id="allClues">Your journal</button>${E.canUndo(S) ? `<button class="lnk" id="undo">Undo the last fare</button>` : ""}</div>`;
    /* after one journey, the other one is offered */
    const other = isTime() ? "night" : "time", os = journeyState(other);
    act.innerHTML = !os || !os.done ? `<button class="btn" id="otherJ">${os ? "Back to " : "Ride "}${JR[other].title}${os ? "" : " next"}</button>` : `<button class="btn" id="again">Start a new journey</button>`;
    if ($("otherJ")) $("otherJ").onclick = () => openJourney(other);
    $("truth").onclick = () => { S.fin = 0; save(); render(); };
    $("allClues").onclick = journalDialog;
    if ($("undo")) $("undo").onclick = doUndo;
    if ($("again")) $("again").onclick = () => confirmNew();
  }

  function celebrate() {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = $("confetti"); box.innerHTML = "";
    const cols = ["#f0b192", "#c0704f", "#f7d98f", "#e2b25c", "#f8e6dc"];
    for (let i = 0; i < 70; i++) {
      const e = document.createElement("i");
      e.style.left = Math.random() * 100 + "vw"; e.style.background = cols[i % cols.length];
      e.style.animationDuration = (2.2 + Math.random() * 2.4) + "s"; e.style.animationDelay = (Math.random() * .9) + "s";
      box.appendChild(e);
    }
    setTimeout(() => { box.innerHTML = ""; }, 6000);
  }

  /* ---------- dialogs ---------- */
  const dlg = $("dlg"), dBody = $("dlgBody"), dAct = $("dlgAct");
  function openDlg(html, actions) {
    dBody.innerHTML = html; dAct.innerHTML = "";
    (actions || [{ t: "Close", sec: true }]).forEach(a => {
      const b = document.createElement("button");
      b.className = "btn" + (a.sec ? " sec" : ""); b.textContent = a.t; if (a.id) b.id = a.id;
      b.onclick = () => { if (a.fn && a.fn() === false) return; if (dlg.open) dlg.close(); };
      dAct.appendChild(b);
    });
    if (!dlg.open) dlg.showModal();
    dBody.scrollTop = 0;
  }

  function menu() {
    const items = [];
    if (S && !S.done) items.push(["journal", "Travel journal", "All your clues and chapters"]);
    if (S && S.done) items.push(["journal", "Travel journal", "Read the whole story again"]);
    if (S && !S.done) items.push(["goal", "Change my goal", "New name or total, any time"]);
    if (S) items.push(["undo", "Undo the last fare", E.canUndo(S) ? `Takes back ${num(S.last)} from station ${S.st}` : "Nothing to undo right now"]);
    items.push(["how", "How to play", "The rules on one page"]);
    if (S) items.push(["code", "Save code", "Back up your trip or move it to another device"]);
    items.push(["switch", "Choose a train", "The Night Train or The Time Train"]);
    if (S) items.push(["new", "Start a new journey", "Name a new goal, then choose a story"]);
    openDlg(`<h2 id="dlgTitle">Menu</h2>` + items.map(([id, t, s]) => `<button class="mItem" data-m="${id}" ${id === "undo" && !E.canUndo(S) ? "disabled" : ""}><span>${t}<small>${s}</small></span></button>`).join(""),
      [{ t: "Close", sec: true }]);
    dBody.querySelectorAll(".mItem").forEach(b => b.onclick = () => {
      const m = b.dataset.m; dlg.close();
      ({ journal: journalDialog, goal: goalDialog, undo: doUndo, how: howTo, code: saveCode, new: confirmNew, switch: () => { screen = "choose"; pickJ = J.id; halfMode = false; render(); } })[m]();
    });
  }

  /* the three suspects: tap one to see the clues that point to them */
  function susRow(pt) {
    return `<div class="sus">${E.keysOf(S).map(k => `<button class="susB" data-k="${k}" aria-label="${full(k)}: ${pt[k]} ${pt[k] === 1 ? "clue" : "clues"}. Open the card">${face(k)}${NAMES[k]}<b>${pt[k]} ${pt[k] === 1 ? "clue" : "clues"}</b></button>`).join("")}</div>`;
  }
  function bindSus(root, fromDialog) {
    root.querySelectorAll(".susB").forEach(b => b.onclick = () => suspectCard(b.dataset.k, fromDialog));
  }
  function suspectCard(k, fromDialog) {
    const desc = (STORY.suspects[k] || "").replace(/^[^:]*:\s*/, "");
    if (isTime()) {
      const cs = Object.keys(S.cp || {}).map(Number).sort((a, b) => a - b).filter(n => S.cp[n].s === k);
      const gs = Object.keys(S.gs || {}).filter(n => S.gs[n] === k);
      const rows = cs.map(n => { const o = optOf(CH[n - 1], S.cp[n].o); return `<li><small>${esc(CH[n - 1].city)} · ${CH[n - 1].year} · you chose: ${esc(o.t)}</small>${esc(fillIn(o.r))}</li>`; }).join("")
        + gs.map(n => `<li class="guessLi"><small>Your guess · station ${n}</small>You wrote down ${J.short[k]}.</li>`).join("");
      openDlg(`<div class="susCard">${face(k)}<div><h2 id="dlgTitle">${J.short[k]}</h2><p class="small">${esc(desc.charAt(0).toUpperCase() + desc.slice(1))}</p></div></div>
        <p class="small muted">${rows ? `What points to ${J.short[k]} so far:` : `Nothing points to ${J.short[k]} yet. Keep riding.`}</p>${rows ? `<ul class="clueList">${rows}</ul>` : ""}
        <p class="small muted">Only a hunch, never a verdict: the truth waits at the end of the line.</p>`,
        [{ t: fromDialog ? "Back to the journal" : "Close", sec: true, fn: fromDialog ? () => { setTimeout(journalDialog); } : null }]);
      return;
    }
    const list = S.picks.map((p, i) => ({ p, i })).filter(x => x.p && x.p.s === k);
    const rows = list.map(({ p }) => {
      const ch = CH[p.ch - 1], k2 = p.o === "b" ? 1 : 0;
      if (ch.guess) return `<li class="guessLi"><small>Your guess · chapter ${ch.n}</small>You wrote down ${isTime() ? J.short[k] : full(k)}.</li>`;
      return `<li><small>${esc(ch.city)} · you chose: ${esc((k2 ? ch.b : ch.a)[0])}</small>${esc(ch.ev ? ch.ev[k2] : "")}</li>`;
    }).join("");
    openDlg(`<div class="susCard">${face(k)}<div><h2 id="dlgTitle">${isTime() ? J.short[k] : "The " + NAMES[k]}</h2><p class="small">${esc(desc.charAt(0).toUpperCase() + desc.slice(1))}</p></div></div>
      <p class="small muted">${list.length ? `What points to ${isTime() ? J.short[k] : full(k)} so far:` : `No clues point to ${isTime() ? J.short[k] : full(k)} yet. Keep riding.`}</p>
      ${list.length ? `<ul class="clueList">${rows}</ul>` : ""}
      <p class="small muted">Only a hunch, never a verdict: the truth waits at the end of the line.</p>`,
      [{ t: fromDialog ? "Back to the journal" : "Close", sec: true, fn: fromDialog ? () => { setTimeout(journalDialog); } : null }]);
  }

  function journalDialog() {
    const read = E.chaptersRead(S);
    const pt = E.points(S);
    let h = `<h2 id="dlgTitle">Travel journal</h2><p class="small muted">${read.length} of 30 chapters read · ${money()} saved${isTime() ? ` · ${markTxt()}${nbSeen() ? " in the black notebook" : " next to your name"}` : ""}</p>
      ${susRow(pt)}`;
    if (!read.length) h += `<p>No clues yet. Your first clue waits at the first station.</p>`;
    else h += `<ul class="clueList">${read.slice().reverse().map(c => `<li><small>Chapter ${c} · ${esc(CH[c - 1].city)}${isTime() ? " · " + CH[c - 1].year : ""}</small>${esc(isTime() && S.cp && S.cp[c] ? "You chose: " + optOf(CH[c - 1], S.cp[c].o).t + "." : CH[c - 1].clue)}<br><button data-c="${c}">Read chapter ${c} again</button></li>`).join("")}</ul>`;
    h += `<p class="small muted">Stuck on the mystery? ${isTime() ? "Watch who notices the small things: the tea, the photographs, the timetable." : "Look for who keeps appearing next to violet ink, keys and the waltz."} Nothing ever blocks the trip: every answer leads to an ending.</p>`;
    openDlg(h);
    bindSus(dBody, true);
    dBody.querySelectorAll("[data-c]").forEach(b => b.onclick = () => {
      const ch = CH[+b.dataset.c - 1];
      const part = f => { const t = fillIn(ch[f]), k = ch.note ? t.indexOf(ch.note) : -1; return k >= 0 ? `<div class="pt">${esc(t.slice(0, k))}</div><div class="ink">${esc(ch.note)}</div><div class="pt">${esc(t.slice(k + ch.note.length))}</div>` : `<div class="pt">${esc(t)}</div>`; };
      openDlg(`<h2 id="dlgTitle">Chapter ${ch.n} · ${esc(ch.city)}</h2><article class="paper"><div class="ch">${esc(ch.head)}</div>${part("text")}<div class="orn" aria-hidden="true">· · ·</div>${part("after")}${(() => { if (isTime()) { const p = S.cp && S.cp[ch.n]; if (!p) return ""; const o = optOf(ch, p.o); return `<div class="orn" aria-hidden="true">· · ·</div><div class="you">${esc(o.t)}</div><div class="pt">${esc(fillIn(o.r))}</div>`; } const pk = S.picks.find(x => x && x.ch === ch.n); return pk && ch.reply ? `<div class="orn" aria-hidden="true">· · ·</div><div class="you">${esc((pk.o === "b" ? ch.b : ch.a)[0])}</div><div class="pt">${esc(ch.reply[pk.o === "b" ? 1 : 0])}</div>` : ""; })()}</article>`,
        [{ t: "Back to the journal", sec: true, fn: () => { setTimeout(journalDialog); } }]);
    });
  }

  function goalDialog() {
    const sv = saved();
    openDlg(`<h2 id="dlgTitle">Change my goal</h2>
      <p class="small">Already set aside: <b>${num(sv)}</b>. The new total can't be lower than that. The stations ahead change to match.</p>
      <div class="fld"><label for="ngName">My ticket is for</label><input id="ngName" maxlength="40" value="${esc(S.name)}"></div>
      <div class="fld"><label for="ngAmt">New total</label><input id="ngAmt" inputmode="decimal" value="${esc(num(S.goalU).replace(/,/g, ""))}"></div>
      <p class="small muted" id="ngPrev"></p><p class="err" id="ngErr" role="alert"></p>`,
      [{ t: "Save my new goal", id: "ngSave", fn: applyGoal }, { t: "Keep it as it is", sec: true }]);
    const upd = () => {
      const g = A.parseNum($("ngAmt").value), u = Math.round(g * 2);
      let t = "";
      if (g > 0 && u >= sv && u > 0) {
        if (u === sv) t = "That is exactly what you have set aside: you can arrive now.";
        else t = `${num(u - sv)} still to go.`;
      } else if (g > 0) t = `At least ${num(sv)}, because that is already set aside.`;
      $("ngPrev").textContent = t;
      $("ngSave").textContent = u === sv && sv > 0 ? "Arrive now" : "Save my new goal";
    };
    $("ngAmt").oninput = upd; upd();
  }
  function applyGoal() {
    const g = A.parseNum($("ngAmt").value), u = Math.round(g * 2), err = $("ngErr");
    if (!(g > 0)) { err.textContent = "Write the new total, like 3000 or 22.5."; return false; }
    if (u < saved()) { err.textContent = `It can't be lower than ${num(saved())}, which is already set aside.`; return false; }
    if (u > 200000000) { err.textContent = "Try a total under 100,000,000."; return false; }
    const cs = S.cs && S.cs.r === S.rd ? S.cs : null;   // chapters already read in this station stay read
    S.keep = !cs ? 0 : S.view === "chapter" ? cs.seg : (S.view === "reply" && S.rep && S.rep.mid ? cs.seg + 1 : 0);
    const ok = E.changeGoal(S, u, $("ngName").value);
    delete S.keep;
    if (!ok) { err.textContent = "The train is already at its last station. Finish this trip, then start a new one with a bigger goal."; return false; }
    halfMode = false; save(); render();
    if (S.view === "finale") { S.fin = 0; save(); render(); toast("You have arrived!"); }
    else toast(u === saved() ? "Arriving after this station." : `New goal saved: ${N() - S.st} ${N() - S.st === 1 ? "station" : "stations"} to go.`);
  }

  function doUndo() {
    if (!S || !E.canUndo(S)) { toast("Nothing to undo right now."); return; }
    const a = S.last;
    E.undo(S); halfMode = false; save(); render();
    toast(`Undone. ${num(a)} is back on today's ticket.`);
  }

  function howTo() {
    openDlg(`<h2 id="dlgTitle">How to play</h2>
      <p class="tag" style="text-align:left">${J.tag}</p>
      <h3>Every day, about two minutes</h3>
      <ul class="rules">${isTime() ? `<li><b>Read.</b> Someone boards who is saving for something, and tells you how much is missing.</li>
      <li><b>Open lost property.</b> Tap the picture. There is just the thing, with one small detail from the future.</li>
      <li><b>Choose one of three.</b> Give the thing, give the missing amount, or keep it and help another way. Someone may notice: a mark in the black notebook. Some things you keep help later; without them there is always another way.</li>` : `<li><b>Read.</b> A short chapter at your station, with a picture.</li>
      <li><b>Do one small thing.</b> Knock, open, look closer: tap the picture.</li>
      <li><b>Choose.</b> One small choice. The clue goes into your journal.</li>`}
      <li><b>Buy the next ticket.</b> Set aside its fare in your jar or account, then tap. The train rides on.</li></ul>
      <h3>No pressure</h3>
      <ul class="rules"><li><b>One station a day.</b> After today's chapter the next station opens tomorrow.</li>
      <li><b>Skip a day?</b> The train waits. No penalty.</li>
      <li><b>Short this week?</b> Choose Half Fare: half now, the rest rides along to the next station.</li>
      <li><b>Goal changed?</b> Change it any time in the Menu. The stations ahead adjust.</li>
      <li><b>Tapped by mistake?</b> Undo the last fare in the Menu.</li>
      <li><b>Stuck on the mystery?</b> Your journal gives a hint. Nothing ever blocks the trip.</li></ul>
      <h3>The journey</h3>
      <ul class="rules"><li><b>Express</b> 15 stations, <b>Classic</b> 30, <b>Grand Tour</b> 60. A small goal makes a shorter trip.</li>
      <li>Fares are different every day: whole numbers or halves. Together they make <b>exactly</b> your total.</li>
      <li>${isTime() ? "After chapters 10 and 20: who does the catching? Make your guess." : "Halfway and later on: who is the stranger in Carriage 4? Make your guess."}</li>
      <li>The last fare: the truth, one of three endings, and your gold ticket.</li></ul>
      <p class="small muted">Your progress stays on this device. For a backup, use Save code in the Menu.</p>`);
  }

  function saveCode() {
    const d = A.saveCodeDialog(() => S, obj => { readRoot(obj); openJourney(cur || "night"); save(); }, "The Night Train");
    save();
    d._open(store.get(KEY) || Object.assign({ game: "nighttrain" }, S));
  }

  function confirmNew() {
    openDlg(`<h2 id="dlgTitle">Start a new journey?</h2><p>${S && S.done ? "Your gold ticket stays in your memories. The journal of this trip will be cleared." : "This trip and its journal will be cleared. Set aside so far: <b>" + num(saved()) + "</b>."}</p>`,
      [{ t: "Yes, start a new journey", fn: () => { S = null; if (cur === "time") ST = null; else SN = null; save(); draft = { name: "", goal: "", want: 30 }; screen = "start"; flowPick = null; goalOK = false; render(); } }, { t: "No, keep my trip", sec: true }]);
  }

  /* ---------- screen awake while playing ---------- */
  let lock = null;
  async function wake() {
    try { if ("wakeLock" in navigator && document.visibilityState === "visible" && !lock) { lock = await navigator.wakeLock.request("screen"); lock.addEventListener("release", () => { lock = null; }); } } catch (e) { lock = null; }
  }
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") wake(); });
  document.addEventListener("pointerdown", wake, { once: true });

  /* ---------- start up ---------- */
  $("menuBtn").onclick = menu;
  const okJ = s => s && Array.isArray(s.am) && s.am.length && s.plan && s.plan.length >= s.am.length;
  function fixJ(s, story) {
    s = E.migrate(s); s.story = story;
    if (!["prologue", "ticket", "arrive", "chapter", "reply", "guess", "journal", "finale"].includes(s.view)) s.view = "ticket";
    if (s.view === "ticket" && s.st >= s.am.length) { s.view = (s.rd || 0) < s.plan.length ? "arrive" : "finale"; s.done = s.view === "finale"; }
    return s;
  }
  function readRoot(s) {
    SN = ST = null; cur = null;
    if (!s || s.game !== "nighttrain") return;
    if (okJ(s)) { SN = Object.assign({}, s); delete SN.tt; delete SN.cur; SN = fixJ(SN, "night"); }
    if (okJ(s.tt)) ST = fixJ(s.tt, "time");
    cur = s.cur === "time" && ST ? "time" : s.cur === "night" && SN ? "night" : SN ? "night" : ST ? "time" : null;
  }
  function load() {
    readRoot(store.get(KEY));
    if (cur) {
      useJourney(cur); S = cur === "time" ? ST : SN;
      if (S.view === "ticket" && S.lastPay && daysBetween(S.lastPay, today()) >= 2) setTimeout(() => toast("Welcome back. The train waited for you, no penalty."), 400);
    }
  }
  load();
  if (PV) {
    const want = PV[1] || "M";
    if ("KPS".includes(want)) { useJourney("time"); cur = "time"; } else cur = "night";
    S = E.newJourney({ name: "Preview", goal: 3000, want: 30, story: cur });
    while (S.st < S.am.length) {
      const st = S.plan[S.rd], c = st && st.choice ? CH[st.choice - 1] : null;
      if (cur === "time") { S.cp = S.cp || {}; st.segs.filter(x => x[1] !== 1).forEach(x => { const ch = CH[x[0] - 1], o = ch.opts.find(y => y.k === want) || ch.opts[0]; S.cp[x[0]] = { o: o.key, s: o.k, m: o.m || 0 }; }); }
      const o = c ? (["a", "b", "c"].find(k => c[k] && c[k][1] === want) || "a") : "a";
      E.choose(S, o, CH);
      E.pay(S, false);
    }
    while ((S.rd || 0) < S.plan.length) E.choose(S, "a", CH);
    S.view = "finale"; S.fin = 0; S.done = true;
    setTimeout(() => toast("Preview of the ending. Your saved trip is untouched."), 300);
  }
  render();
  let rt;
  addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { if (!S) return; const sc = body.scrollTop; const focus = document.activeElement && document.activeElement.tagName === "INPUT"; if (!focus) { render(); body.scrollTop = sc; } }, 150); });
  if (A) {
    A.registerSW("../sw.js");
    // keep a copy of this game's files for offline play (the shared service worker stores what passes through it)
    if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.ready.then(() => {
      const v = "?v=12182000";
      ["./", "nt.css" + v, "nt-engine.js" + v, "story.js" + v, "cities.js" + v, "pics.js" + v, "tstory.js" + v, "tcities.js" + v, "tpics.js" + v, "game.js" + v, "../core/engine.js" + v, "../core/app.js" + v, "manifest.webmanifest", "icon.svg",
        ...["inter-latin-400-normal", "inter-latin-500-normal", "inter-latin-700-normal", "playfair-display-latin-400-normal", "playfair-display-latin-700-normal", "playfair-display-latin-400-italic", "cormorant-garamond-latin-500-normal", "cormorant-garamond-latin-500-italic", "caveat-latin-500-normal", "playfair-display-latin-ext-700-normal", "inter-latin-ext-400-normal"].map(f => "fonts/" + f + ".woff2")]
        .forEach(u => fetch(u).catch(() => {}));
    });
  }
  window.NTGame = { get state() { return S; }, get journey() { return J.id; }, skipDay() { dayShift++; render(); } };      // for tests
  // a new day while the game stays open: the next station opens
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && S && S.view === "arrive" && $("night") && !resting()) render(); });
})();
