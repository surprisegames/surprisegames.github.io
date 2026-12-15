/* The Night Train · screens. Engine: nt-engine.js. Story: story.js. Cities: cities.js. */
(function () {
  "use strict";
  const E = window.NTEngine, STORY = window.NTStory, CITIES = window.NTCities, A = window.SSApp;
  const KEY = "sg-nighttrain";
  const CH = STORY.chapters;
  const NAMES = { C: "Conductor", V: "Violinist", M: "Cartographer" };
  const LINES = { C: "knows every timetable", V: "plays only after midnight", M: "draws maps of nowhere" };
  const $ = id => document.getElementById(id);
  const app = $("app"), hd = $("hd"), scene = $("scene"), body = $("body"), act = $("act");
  const store = A ? A.store : { get: k => JSON.parse(localStorage.getItem(k) || "null"), set: (k, v) => localStorage.setItem(k, JSON.stringify(v)), del: k => localStorage.removeItem(k) };

  let S = null;
  let draft = { name: "", goal: "", want: 30 };
  let halfMode = false;

  /* ---------- helpers ---------- */
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const num = u => (A ? A.num(u / 2) : String(u / 2));         // units are halves
  const today = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  const daysBetween = (a, b) => Math.round((new Date(b + "T12:00:00") - new Date(a + "T12:00:00")) / 864e5);
  const toast = m => (A ? A.toast(m) : alert(m));
  function save() { if (S) store.set(KEY, S); }
  const saved = () => E.savedU(S);
  const pct = () => Math.min(100, Math.round(saved() / S.goalU * 100));
  const N = () => S.am.length;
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
    if (city) {
      inner = CITIES.svg(city, idx || 0, 240, 276, { noTrain: true, noPlate: true, id: "w", way: !!way, minH: 250 })
        .replace("<svg ", '<svg x="20" y="18" width="240" height="276" ');
    }
    return `<svg viewBox="0 0 280 300" preserveAspectRatio="xMidYMid meet"><defs><clipPath id="arc"><path d="M20 292V130A120 112 0 0 1 260 130V292Z"/></clipPath><linearGradient id="ws" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b0d1d"/><stop offset="1" stop-color="#a8485a"/></linearGradient><radialGradient id="wg"><stop offset="0" stop-color="#ffe3d1"/><stop offset=".4" stop-color="#ffe3d166"/><stop offset="1" stop-color="#ffe3d100"/></radialGradient></defs>
<g clip-path="url(#arc)">${inner || `<rect width="280" height="300" fill="url(#ws)"/><circle cx="195" cy="95" r="44" fill="url(#wg)"/><circle cx="195" cy="95" r="16" fill="#ffe3d1"/><path d="M0 220L60 150L100 190L150 128L200 196L235 165L280 205V300H0Z" fill="#5e1a2c"/><path d="M0 250L80 205L135 238L205 208L280 245V300H0Z" fill="#3a0e1b"/>`}<rect y="276" width="280" height="30" fill="#1c060d"/></g>
<path d="M20 292V130A120 112 0 0 1 260 130V292" fill="none" stroke="#f0b192" stroke-width="3"/><path d="M8 292H272" stroke="#c0704f" stroke-width="3"/></svg>`;
  }
  /* Grand Tour: the first half of a chapter happens on the way, before the city itself */
  function onTheWay(i) { const sg = S.plan[i].segs; return sg.length === 1 && sg[0][1] === 1; }
  function wayLabel(i) { return S.plan[i].segs[0][0] === 1 ? "Gare de l'Est" : "Towards " + cityOf(i); }
  function cityScene(i, opts) {
    const r = scene.getBoundingClientRect();
    opts = Object.assign({}, opts);
    if (onTheWay(i)) { opts.way = true; opts.label = wayLabel(i); }
    return CITIES.svg(cityOf(i), S.plan[i].choice || S.plan[i].segs[0][0], r.width, r.height, opts);
  }
  function face(k) {
    const hat = k === "C" ? `<path d="M30 30h40v7H30z" fill="#c0704f"/><path d="M26 37h48v4H26z" fill="#c0704f"/>` : "";
    const bow = k === "V" ? `<path d="M64 76L80 34" stroke="#f0b192" stroke-width="3" stroke-linecap="round"/><ellipse cx="66" cy="78" rx="6" ry="9" fill="#c0704f"/>` : "";
    const gl = k === "M" ? `<circle cx="44" cy="49" r="5" fill="none" stroke="#c0704f" stroke-width="2.4"/><circle cx="56" cy="49" r="5" fill="none" stroke="#c0704f" stroke-width="2.4"/><path d="M49 49h2" stroke="#c0704f" stroke-width="2"/><path d="M32 78q18 8 36 0" stroke="#c0704f" stroke-width="5" fill="none"/>` : "";
    return `<svg class="face" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="47" fill="#3a0e1b" stroke="#f0b192" stroke-width="3"/><clipPath id="fc${k}"><circle cx="50" cy="50" r="45"/></clipPath><g clip-path="url(#fc${k})"><circle cx="50" cy="${k === "C" ? 52 : 48}" r="15" fill="#f8e6dc"/><path d="M20 100q0-30 30-30t30 30z" fill="#f8e6dc"/>${hat}${gl}</g>${bow}</svg>`;
  }
  function mapScene() {
    const r = scene.getBoundingClientRect();
    const w = Math.max(200, r.width), h = Math.max(80, r.height);
    const n = N(), cur = Math.max(0, S.st - 1);
    const padX = 26, mid = h * .55, amp = Math.min(h * .26, 60), waves = n > 20 ? 2 : 1.5;
    const pts = [];
    for (let k = 0; k < n; k++) { const t = n === 1 ? .5 : k / (n - 1); pts.push([padX + t * (w - 2 * padX), mid + Math.sin(t * Math.PI * 2 * waves) * amp]); }
    const rr = n > 40 ? 3 : n > 20 ? 4 : 5.5;
    let o = `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Route map: station ${S.st} of ${n}">`;
    o += `<path d="M${pts.map(p => p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" L")}" fill="none" stroke="#f0b19266" stroke-width="2" stroke-dasharray="5 5"/>`;
    pts.forEach((p, k) => { const on = k === cur && S.st > 0; o += `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${on ? rr + 3 : rr}" fill="${k < S.st ? "#f0b192" : "#2a0a14"}" stroke="#f0b192" stroke-width="${on ? 3 : 1.4}"/>`; });
    const lbl = (k, txt) => { const p = pts[k]; const y = p[1] - (rr + 14) < 18 ? p[1] + rr + 22 : p[1] - (rr + 14); const hw = txt.length * 6.2 + 6; const x = Math.max(hw, Math.min(w - hw, p[0])); return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" fill="#f5ddd2" stroke="#2a0a14" stroke-width="4" paint-order="stroke" font-size="16" font-weight="700" letter-spacing="1" text-anchor="middle" font-family="Inter,sans-serif">${esc(txt)}</text>`; };
    if (S.st > 0) o += lbl(cur, cityOf(cur).toUpperCase());
    if (cur !== n - 1) { const p = pts[n - 1]; o += `<text x="${Math.min(w - 8, p[0] + 4)}" y="${(p[1] + rr + 22).toFixed(1)}" fill="#f5ddd2aa" font-size="16" text-anchor="end" font-family="Inter,sans-serif">${esc(cityOf(n - 1))}</text>`; }
    return o + "</svg>";
  }

  /* ---------- screens ---------- */
  function render() {
    halfModeGuard();
    body._turn = null;
    if (!S) return start();
    app.dataset.view = S.view;
    ({ prologue, ticket, arrive, chapter, journal, finale })[S.view]();
    body.scrollTop = 0;
    fit();
  }
  /* one screen, no scrolling: when the content is too tall, show a more compact version */
  function fit() {
    app.classList.remove("tight", "tighter");
    if (S && S.view === "chapter") return;
    const over = () => body.scrollHeight > body.clientHeight + 1;
    if (over()) app.classList.add("tight");
    if (over()) app.classList.add("tighter");
  }
  function halfModeGuard() { if (!S || S.view !== "ticket") halfMode = false; }
  function setView(v) { S.view = v; save(); render(); }

  function start() {
    app.dataset.view = "start";
    app.classList.remove("tight", "tighter");
    hd.innerHTML = "";
    scene.innerHTML = windowScene("Paris", 0);
    body.innerHTML = `<div class="titleRow"><h1>The Night Train</h1><p class="tag">a savings mystery by rail</p></div>
      <div class="two"><div class="fld grow"><label for="gName">My ticket is for</label><input id="gName" maxlength="40" autocomplete="off" placeholder="a new sofa" value="${esc(draft.name)}"></div>
      <div class="fld amt"><label for="gAmt">Total</label><input id="gAmt" inputmode="decimal" autocomplete="off" placeholder="3000" value="${esc(draft.goal)}"></div></div>
      <div class="lens" role="group" aria-label="Journey">
        ${[15, 30, 60].map(n => `<button class="len" data-n="${n}" aria-pressed="${draft.want === n}"><b>${E.LENGTHS[n]}</b>${n} stations</button>`).join("")}
      </div>
      <p class="small muted center" id="preview"></p><p class="err" id="startErr" role="alert"></p>`;
    act.innerHTML = `<button class="btn" id="board">Board the train</button>`;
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
      S = E.newJourney({ name: draft.name || "My goal", goal: Math.round(g * 2) / 2, want: draft.want, today: today() });
      S.intro = 0;
      save(); wake(); render();
    };
  }

  /* the beginning, in three short pages: the envelope, the passengers, Margit */
  function prologue() {
    const pg = Math.max(0, Math.min(2, S.intro || 0));
    head("Before you board", S.name, `${N()} stations`, false);
    scene.innerHTML = pg === 0 ? windowScene("Paris", 0, true) : windowScene("Paris", 0);
    const dots = `<div class="dots" aria-label="Page ${pg + 1} of 3">${[0, 1, 2].map(k => `<i class="${k === pg ? "on" : ""}"></i>`).join("")}</div>`;
    if (pg === 0) body.innerHTML = `<p class="serif center">A plain envelope arrives with your name on it. Inside: a ticket, and one line in violet ink.</p>
      <div class="slip"><span class="ink">Carriage 4.<br>Do not be late.</span></div>${dots}`;
    else if (pg === 1) body.innerHTML = `<p class="serif center">Notes in violet ink follow you across Europe. Three fellow passengers seem to know more than they say.</p>
      <div class="sus">${["C", "V", "M"].map(k => `<div>${face(k)}The ${NAMES[k]}<b>${LINES[k]}</b></div>`).join("")}</div>${dots}`;
    else body.innerHTML = `<p class="serif center">All three knew your grandmother, Margit. Fifty years ago she rode this train and never finished her journey.</p>
      <div class="slip"><span class="ink">Finish it for her.</span></div>
      <p class="small center muted">One station a day: set aside the fare, read a one-minute chapter, make one small choice. Find out who wrote to you.</p>${dots}`;
    act.innerHTML = `<div class="pair">${pg ? `<button class="btn sec" id="back">Back</button>` : ""}<button class="btn" id="go">${pg < 2 ? (pg ? "Read on" : "Open the ticket") : "Take your seat"}</button></div>`;
    if (pg) $("back").onclick = () => { S.intro = pg - 1; save(); render(); };
    $("go").onclick = () => { if (pg < 2) { S.intro = pg + 1; save(); render(); } else setView("ticket"); };
    swipeTurn(body, d => { const n = pg + d; if (n >= 0 && n <= 2) { S.intro = n; save(); render(); } });
  }

  function ticket() {
    const i = S.st, a = S.am[i], c = cityOf(i);
    const p = S.plan[i];
    const ch = CH[(p.choice || p.segs[0][0]) - 1];
    head("Saving for", S.name, money(), true);
    scene.innerHTML = windowScene(cityOf(i), p.choice || p.segs[0][0], onTheWay(i));
    const can = E.canHalf(S), h = E.halfOf(S);
    const pay = halfMode && can ? h : a;
    body.innerHTML = `<div class="ticket" role="group" aria-label="Today's ticket"><div class="l"><div class="lab">Station ${i + 1} of ${N()}</div><div class="city">${esc(c)}</div><div class="tease">${esc(ch.tease)}</div></div>
      <div class="r"><div class="lab">Fare</div><div class="fare${halfMode ? " half" : ""}" id="fare">${num(pay)}</div></div></div>
      ${halfMode ? `<p class="carry">Half fare today. The other ${num(a - h)} rides along to the next station.</p>` : ""}
      ${can ? `<button class="lnk" id="half">${halfMode ? `Pay the full fare: ${num(a)}` : `Short today? Half fare: ${num(h)}`}</button>` : ""}`;
    act.innerHTML = `<button class="btn" id="paid">I've set aside ${num(pay)}</button>`;
    if (can) $("half").onclick = () => { halfMode = !halfMode; render(); };
    $("paid").onclick = () => {
      const half = halfMode && can;
      const gap = S.lastPay ? daysBetween(S.lastPay, today()) : 0;
      E.pay(S, half, today()); halfMode = false; save();
      render();
      if (gap >= 2) toast("Welcome back. The train waited for you, no penalty.");
    };
  }

  function chapterLabel(stn) {
    const segs = stn.segs;
    if (segs.length === 1) { const [c, pt] = segs[0]; return pt === 1 ? `chapter ${c}, part one` : pt === 2 ? `chapter ${c}, part two` : `chapter ${c}`; }
    const nums = segs.map(s => s[0]);
    return nums.length === 2 ? `chapters ${nums[0]} and ${nums[1]}` : `chapters ${nums[0]} to ${nums[nums.length - 1]}`;
  }

  function arrive() {
    const i = S.st - 1;
    head("Saving for", S.name, money(), true);
    scene.innerHTML = cityScene(i);
    const left = N() - S.st;
    body.innerHTML = `<div class="arr"><div><span class="plus">+${num(S.last)}</span></div>
      <div>Station ${S.st} of ${N()} · ${left ? `${left} to go` : "the last station"}</div>${onTheWay(i) ? `<div class="small muted">${S.plan[i].segs[0][0] === 1 ? "The train is still waiting in Paris." : "On the way to " + esc(cityOf(i)) + ". You arrive at the next station."}</div>` : ""}
      ${E.canUndo(S) ? `<button class="lnk" id="undo">Tapped by mistake? Undo</button>` : ""}</div>`;
    const lbl = chapterLabel(S.plan[i]);
    act.innerHTML = `<button class="btn" id="read">Read ${lbl}</button>`;
    $("read").onclick = () => setView("chapter");
    if ($("undo")) $("undo").onclick = doUndo;
  }

  /* a chapter as pieces: headings, sentences, handwritten notes. Halves split between pieces, never inside a sentence. */
  function pieces(c) {
    const ch = CH[c - 1], out = [];
    const sentences = (t, para) => (t.match(/[^.!?]+[.!?]+['’”"]?\s*|[^.!?]+$/g) || []).map(x => x.trim()).filter(Boolean).forEach(x => out.push({ t: "s", p: para, h: esc(x) }));
    if (ch.note) {
      const k = ch.text.indexOf(ch.note);
      sentences(ch.text.slice(0, k), c + "a");
      out.push({ t: "b", h: `<div class="ink">${esc(ch.note)}</div>` });
      sentences(ch.text.slice(k + ch.note.length), c + "b");
    } else sentences(ch.text, c + "a");
    return out;
  }
  function halfPieces(c, part) {
    const all = pieces(c), len = x => x.h.length;
    const total = all.reduce((a, x) => a + len(x), 0);
    let acc = 0, cut = 1, best = 1e9;
    for (let i = 1; i < all.length; i++) { acc += len(all[i - 1]); const d = Math.abs(acc - total / 2); if (d < best) { best = d; cut = i; } }
    return part === 1 ? all.slice(0, cut) : all.slice(cut);
  }
  function chapterPieces(stn) {
    const out = [];
    stn.segs.forEach(([c, pt], k) => {
      const ch = CH[c - 1];
      if (k) out.push({ t: "b", keep: true, h: `<div class="orn" aria-hidden="true">· · ·</div>` });
      out.push({ t: "b", keep: true, h: `<div class="ch">${esc(ch.head)}${pt === 2 ? ", continued" : ""}</div>` });
      (pt === 0 ? pieces(c) : halfPieces(c, pt)).forEach(x => out.push(x));
      if (pt === 1) out.push({ t: "b", h: `<div class="cont">To be continued at the next station…</div>` });
    });
    return out;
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
      act.innerHTML = `<button class="btn">Turn the page ›</button>`;
      pages = paginate(inner, list);
      act.innerHTML = lastAct;
      pages = pages.concat(paginate(inner, pages.pop()));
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
      if (last) bindLast(); else $("turn").onclick = () => { chPage++; show(); };
      if ($("pgBack")) $("pgBack").onclick = () => { chPage--; show(); };
    };
    show();
    swipeTurn(paper, d => { const n = chPage + d; if (n >= 0 && n < pages.length) { chPage = n; show(); } });
    if (document.fonts && document.fonts.status !== "loaded") document.fonts.ready.then(() => { if (S && (S.view === "chapter" || S.view === "finale")) render(); });
  }

  function chapter() {
    const i = S.st - 1, stn = S.plan[i];
    const c0 = stn.segs[0][0], c1 = stn.segs[stn.segs.length - 1][0];
    head(c0 === c1 ? `Chapter ${c0}` : `Chapters ${c0}–${c1}`, cityOf(i), `${stn.segs.length > 1 ? stn.segs.length + " min" : "1 min"} · ${money()}`, true);
    scene.innerHTML = cityScene(i, { noPlate: matchMedia("(orientation:portrait)").matches, id: "c" });
    const choiceHTML = stn.choice ? (() => { const ch = CH[stn.choice - 1]; return `<p class="ask">${ch.guess ? "Who wrote to you? Your guess" : "What do you do?"}</p><div class="row2b"><button class="choice" data-o="a">${esc(ch.a[0])}</button><button class="choice" data-o="b">${esc(ch.b[0])}</button></div>`; })()
      : `<button class="btn" id="cont">Keep this page for tomorrow</button>`;
    showLetter(chapterPieces(stn), "c" + S.st + ":" + S.goalU, choiceHTML, () => {
      act.querySelectorAll(".choice").forEach(b => b.onclick = () => { E.choose(S, b.dataset.o, CH); save(); render(); });
      if ($("cont")) $("cont").onclick = () => { E.choose(S, "a", CH); save(); render(); };
    });
  }

  function guessHint(ch) {
    const g = S.picks[S.st - 1];
    if (!g || !CH[g.ch - 1].guess) return "";
    const pt = E.points(S);
    const lead = ["C", "V", "M"].sort((a, b) => pt[b] - pt[a])[0];
    const later = g.ch === 10 ? "You can change your mind later." : "The truth waits at the end of the line.";
    return `<div class="hintBox">Your guess: <b>the ${NAMES[g.s]}</b>. No wrong answers, nothing to lose. ${later}<br><span class="muted">Hint: your choices so far lean towards the ${NAMES[lead]}.</span></div>`;
  }

  function journal() {
    const i = S.st - 1, stn = S.plan[i];
    const done = stn.segs.filter(s => s[1] !== 1).map(s => s[0]);
    const read = E.chaptersRead(S).length;
    head("Travel journal", `Clue ${read} of 30`, money(), true);
    scene.innerHTML = mapScene();
    const pt = E.points(S);
    const notes = done.length ? `<div class="note">${done.map(c => `<span class="nl">new clue · ${esc(CH[c - 1].city)}</span>${esc(CH[c - 1].clue)}`).join("<br>")}</div>`
      : `<div class="note"><span class="nl">${esc(cityOf(i))}</span>Half a chapter read. The rest waits at the next station.</div>`;
    body.innerHTML = notes + guessHint() +
      `<div class="sus">${["C", "V", "M"].map(k => `<div>${face(k)}${NAMES[k]}<b>${pt[k]} ${pt[k] === 1 ? "clue" : "clues"}</b></div>`).join("")}</div>
       <button class="lnk" id="allClues">Read the whole journal</button>`;
    const last = S.st >= N();
    act.innerHTML = `<button class="btn" id="next">${last ? "Step onto the platform" : "Until tomorrow"}</button>`;
    $("allClues").onclick = journalDialog;
    $("next").onclick = () => { E.nextDay(S); if (S.view === "finale") S.fin = 0; save(); render(); };
  }

  /* the end of the line: first the truth (a letter), then the gold ticket */
  function finale() {
    const k = E.ending(S);
    const pg = S.fin || 0;
    head(pg ? "You have arrived" : "The truth", S.name, `${num(S.goalU)} of ${num(S.goalU)}`, true);
    const last = N() - 1;
    scene.innerHTML = CITIES.svg(cityOf(last), 30, scene.clientWidth, scene.clientHeight, { label: "The end of the line", id: "f" });
    if (!pg) {
      const list = [{ t: "b", keep: true, h: `<div class="reveal ink2">The stranger in Carriage 4 was the ${NAMES[k]}.</div>` }];
      STORY.endings[k].match(/[^.!?]+[.!?]+['’”"]?\s*|[^.!?]+$/g).forEach(x => list.push({ t: "s", p: "e", h: esc(x.trim()) }));
      showLetter(list, "f" + k, `<button class="btn" id="toGold">See your gold ticket</button>`, () => { $("toGold").onclick = () => { S.fin = 1; save(); render(); celebrate(); }; });
      return;
    }
    const g = E.guesses(S);
    const gl = Object.keys(g).map(c => `the ${NAMES[g[c]]} at ${CH[c - 1].city}`);
    const guessLine = gl.length ? `<p class="small muted center">Your guesses: ${gl.join(", then ")}. ${Object.values(g).includes(k) ? "Well read, detective." : "The clues hid it well."}</p>` : "";
    body.innerHTML = `<div class="gold" role="group" aria-label="Your gold ticket"><div class="l"><div class="lab">Gold ticket · paid in full</div><div class="city">${esc(S.name)}</div><div class="tease">${N()} stations, every fare paid</div></div><div class="r"><div class="lab">Total</div><div class="fare">${num(S.goalU)}</div></div></div>
      <p class="reveal">You did it. Every fare, all the way to ${esc(cityOf(last))}.</p>
      ${guessLine}
      <div class="row2"><button class="lnk" id="truth">Read the ending again</button><button class="lnk" id="allClues">Your journal</button>${E.canUndo(S) ? `<button class="lnk" id="undo">Undo the last fare</button>` : ""}</div>`;
    act.innerHTML = `<button class="btn" id="again">Start a new journey</button>`;
    $("truth").onclick = () => { S.fin = 0; save(); render(); };
    $("allClues").onclick = journalDialog;
    if ($("undo")) $("undo").onclick = doUndo;
    $("again").onclick = () => confirmNew();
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
    if (S) items.push(["new", "Start a new journey", "Begins again from Paris"]);
    openDlg(`<h2 id="dlgTitle">Menu</h2>` + items.map(([id, t, s]) => `<button class="mItem" data-m="${id}" ${id === "undo" && !E.canUndo(S) ? "disabled" : ""}><span>${t}<small>${s}</small></span></button>`).join(""),
      [{ t: "Close", sec: true }]);
    dBody.querySelectorAll(".mItem").forEach(b => b.onclick = () => {
      const m = b.dataset.m; dlg.close();
      ({ journal: journalDialog, goal: goalDialog, undo: doUndo, how: howTo, code: saveCode, new: confirmNew })[m]();
    });
  }

  function journalDialog() {
    const read = E.chaptersRead(S);
    const pt = E.points(S);
    let h = `<h2 id="dlgTitle">Travel journal</h2><p class="small muted">${read.length} of 30 chapters read · ${money()} saved</p>
      <div class="sus">${["C", "V", "M"].map(k => `<div>${face(k)}${NAMES[k]}<b>${pt[k]} ${pt[k] === 1 ? "clue" : "clues"}</b></div>`).join("")}</div>`;
    if (!read.length) h += `<p>No clues yet. Your first clue waits at the first station.</p>`;
    else h += `<ul class="clueList">${read.slice().reverse().map(c => `<li><small>Chapter ${c} · ${esc(CH[c - 1].city)}</small>${esc(CH[c - 1].clue)}<br><button data-c="${c}">Read chapter ${c} again</button></li>`).join("")}</ul>`;
    h += `<p class="small muted">Stuck on the mystery? Look for who keeps appearing next to violet ink, keys and the waltz. Nothing ever blocks the trip: every answer leads to an ending.</p>`;
    openDlg(h);
    dBody.querySelectorAll("[data-c]").forEach(b => b.onclick = () => {
      const ch = CH[+b.dataset.c - 1];
      openDlg(`<h2 id="dlgTitle">Chapter ${ch.n} · ${esc(ch.city)}</h2><article class="paper letter"><div class="ch">${esc(ch.head)}</div>${ch.note ? `<div class="pt">${esc(ch.text.slice(0, ch.text.indexOf(ch.note)))}</div><div class="ink">${esc(ch.note)}</div><div class="pt">${esc(ch.text.slice(ch.text.indexOf(ch.note) + ch.note.length))}</div>` : `<div class="pt">${esc(ch.text)}</div>`}</article>`,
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
    const ok = E.changeGoal(S, u, $("ngName").value);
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
      <p class="tag" style="text-align:left">a savings mystery by rail</p>
      <h3>Every day, about two minutes</h3>
      <ul class="rules"><li><b>Your ticket.</b> The next station shows how much to set aside today.</li>
      <li><b>Set it aside.</b> Put the amount in your jar or account, then tap.</li>
      <li><b>Arrive and read.</b> A one-minute chapter. Make one small choice.</li>
      <li><b>Keep the clue.</b> It goes into your journal, and the station onto your map.</li></ul>
      <h3>No pressure</h3>
      <ul class="rules"><li><b>Skip a day?</b> The train waits. No penalty.</li>
      <li><b>Short this week?</b> Choose Half Fare: half now, the rest rides along to the next station.</li>
      <li><b>Goal changed?</b> Change it any time in the Menu. The stations ahead adjust.</li>
      <li><b>Tapped by mistake?</b> Undo the last fare in the Menu.</li>
      <li><b>Stuck on the mystery?</b> Your journal gives a hint. Nothing ever blocks the trip.</li></ul>
      <h3>The journey</h3>
      <ul class="rules"><li><b>Express</b> 15 stations, <b>Classic</b> 30, <b>Grand Tour</b> 60. A small goal makes a shorter trip.</li>
      <li>Fares are different every day: whole numbers or halves. Together they make <b>exactly</b> your total.</li>
      <li>Halfway and later on: who is the stranger in Carriage 4? Make your guess.</li>
      <li>Final station: the truth, one of three endings, and your gold ticket.</li></ul>
      <p class="small muted">Your progress stays on this device. For a backup, use Save code in the Menu.</p>`);
  }

  function saveCode() {
    const d = A.saveCodeDialog(() => S, obj => { S = obj; save(); render(); }, "The Night Train");
    d._open(S);
  }

  function confirmNew() {
    openDlg(`<h2 id="dlgTitle">Start a new journey?</h2><p>${S && S.done ? "Your gold ticket stays in your memories. The journal of this trip will be cleared." : "This trip and its journal will be cleared. Set aside so far: <b>" + num(saved()) + "</b>."}</p>`,
      [{ t: "Yes, start a new journey", fn: () => { store.del(KEY); S = null; draft = { name: "", goal: "", want: 30 }; render(); } }, { t: "No, keep my trip", sec: true }]);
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
  function load() {
    const s = store.get(KEY);
    if (s && s.game === "nighttrain" && Array.isArray(s.am) && s.am.length && s.plan && s.plan.length === s.am.length) {
      S = s;
      if (!["prologue", "ticket", "arrive", "chapter", "journal", "finale"].includes(S.view)) S.view = "ticket";
      if (S.view === "ticket" && S.st >= S.am.length) { S.view = "finale"; S.done = true; }
      if (S.view === "ticket" && S.lastPay && daysBetween(S.lastPay, today()) >= 2) setTimeout(() => toast("Welcome back. The train waited for you, no penalty."), 400);
    }
  }
  load();
  render();
  let rt;
  addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { if (!S) return; const sc = body.scrollTop; const focus = document.activeElement && document.activeElement.tagName === "INPUT"; if (!focus) { render(); body.scrollTop = sc; } }, 150); });
  if (A) {
    A.registerSW("../sw.js");
    // keep a copy of this game's files for offline play (the shared service worker stores what passes through it)
    if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.ready.then(() => {
      const v = "?v=12151800";
      ["./", "nt.css" + v, "nt-engine.js" + v, "story.js" + v, "cities.js" + v, "game.js" + v, "../core/engine.js" + v, "../core/app.js" + v, "manifest.webmanifest", "icon.svg",
        ...["inter-latin-400-normal", "inter-latin-500-normal", "inter-latin-700-normal", "playfair-display-latin-400-normal", "playfair-display-latin-700-normal", "playfair-display-latin-400-italic", "cormorant-garamond-latin-500-normal", "cormorant-garamond-latin-500-italic", "caveat-latin-500-normal", "playfair-display-latin-ext-700-normal", "inter-latin-ext-400-normal"].map(f => "fonts/" + f + ".woff2")]
        .forEach(u => fetch(u).catch(() => {}));
    });
  }
  window.NTGame = { get state() { return S; } };      // for tests
})();
