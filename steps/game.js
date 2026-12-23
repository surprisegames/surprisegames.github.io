/* Secret Steps: Pirate Crew. Screens, saving, sensors. Rules are in steps-engine.js, drawings in art.js. */
(function () {
  "use strict";
  const E = window.StepsEngine, { art, map, useI } = window.StepsArt, store = window.SSApp.store;
  const KEY = "sg-steps-v1", $ = (s, r) => (r || document).querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  $("#defs").innerHTML = window.StepsArt.DEFS;
  const OFFLINE = location.protocol === "file:";

  // ---------- state ----------
  /* hist belongs to the device, not to one game: it is never cleared, so orders and hiding spots do not come back */
  const fresh = () => ({ game: "steps", v: 1, screen: "title", seen: 0, stake: "", players: [{ n: "", s: "big", kid: false }, { n: "", s: "small", kid: true }], laps: 2, on: false, turn: 0, round: null, scores: [], hits: [], set: { snd: 1, sens: 1 }, hist: { orders: [], routes: [], hello: 0, seed: Math.floor(Math.random() * 1e9) } });
  let S = Object.assign(fresh(), store.get(KEY) || {});
  const save = () => store.set(KEY, S);
  let slide = 0, after = "title", asked = false;
  const P = i => S.players[i], cap = () => S.turn % S.players.length, rounds = () => S.players.length * S.laps;
  const crew = () => S.players.map((_, i) => i).filter(i => i !== cap()), nm = i => esc(P(i).n), R = () => S.round;

  // ---------- short messages: they use the prize line, so they never cover the game ----------
  let tt;
  function say(t) { const e = $("#stake"); clearTimeout(tt); e.textContent = t; e.classList.add("msg"); fit(); tt = setTimeout(() => { stake(); fit(); }, 4200); }
  function stake() { const e = $("#stake"); clearTimeout(tt); e.classList.remove("msg"); e.textContent = S.on && S.stake ? "Playing for: " + S.stake : ""; }

  // ---------- sound (made in the browser) ----------
  let ac = null;
  function tone(list) { if (!S.set.snd) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); list.forEach(([f, at, len]) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at; o.type = "triangle"; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.16, t + .015); g.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len + .05); }); } catch (e) {} }
  const SND = { turn: [[660, 0, .15]], coin: [[1050, 0, .12], [1400, .09, .3]], win: [[392, 0, .25], [523, .18, .25], [659, .36, .25], [784, .54, .6], [659, .54, .6]] };
  const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };

  // ---------- keep the screen on ----------
  let lock = null, vid = null, told = false;
  async function awake() {
    if (document.hidden || !S.on) return;
    if ("wakeLock" in navigator) { if (lock) return; try { lock = await navigator.wakeLock.request("screen"); lock.addEventListener("release", () => { lock = null; }); return; } catch (e) { lock = null; } }
    if (OFFLINE) return;
    try { if (!vid) { vid = document.createElement("video"); vid.src = "keepawake.mp4"; vid.muted = true; vid.loop = true; vid.setAttribute("playsinline", ""); vid.setAttribute("muted", ""); vid.style.cssText = "position:fixed;width:1px;height:1px;opacity:0;pointer-events:none;left:0;top:0"; document.body.appendChild(vid); } await vid.play(); }
    catch (e) { if (!told) { told = true; say("Screen goes dark? Turn off Auto-Lock while you play."); } }
  }
  document.addEventListener("visibilitychange", () => { if (!document.hidden) { awake(); if (S.screen === "record" && SEN.on) say("Welcome back! Check your steps."); } });

  // ---------- sensors ----------
  const SEN = { on: false, live: false, sc: new E.StepCounter(1), tw: new E.TurnWatch(), rel: false, cb: null, ang: 0, probe: 0 };
  const angle = () => (screen.orientation && screen.orientation.angle != null ? screen.orientation.angle : ((window.orientation || 0) + 360) % 360);
  function onMotion(e) { const a = e.accelerationIncludingGravity; if (!a || a.x == null || a.y == null || a.z == null) return; if (!SEN.live) { SEN.live = true; SEN.cb && SEN.cb.live && SEN.cb.live(); } const n = SEN.sc.feed(performance.now(), a.x, a.y, a.z); if (n && SEN.cb) SEN.cb.step(n); }
  /* The turning comes from the phone's own gyroscope angle (alpha), not from the compass: metal and speakers indoors
     pull a compass off by tens of degrees. The compass angle is used only when a phone gives nothing else. */
  function onTurnSensor(e) {
    if (e.alpha == null) return; if (e.type === "deviceorientation") SEN.rel = true; else if (SEN.rel) return;
    const s = angle(); if (s !== SEN.ang) { SEN.ang = s; SEN.tw.reset(); }
    if (SEN.cb) SEN.cb.head(performance.now(), E.heading(e.alpha, e.beta, e.gamma, s));
  }
  const needAsk = () => typeof DeviceMotionEvent !== "undefined" && typeof DeviceMotionEvent.requestPermission === "function";
  async function startSensors(cb) {
    stopSensors(); SEN.cb = cb; SEN.live = false; SEN.rel = false; SEN.sc = new E.StepCounter(S.set.sens); SEN.tw.reset(); SEN.ang = angle();
    if (typeof DeviceMotionEvent === "undefined") return false;
    try {
      if (needAsk()) { const both = [DeviceMotionEvent.requestPermission()]; if (typeof DeviceOrientationEvent !== "undefined" && DeviceOrientationEvent.requestPermission) both.push(DeviceOrientationEvent.requestPermission()); const r = await Promise.all(both); if (r[0] !== "granted") return false; }
    } catch (e) { return false; }
    asked = true; SEN.on = true;
    window.addEventListener("devicemotion", onMotion); window.addEventListener("deviceorientation", onTurnSensor); window.addEventListener("deviceorientationabsolute", onTurnSensor);
    clearTimeout(SEN.probe); SEN.probe = setTimeout(() => { if (!SEN.live) { stopSensors(); cb.none && cb.none(); } }, 2500);
    return true;
  }
  function stopSensors() { clearTimeout(SEN.probe); window.removeEventListener("devicemotion", onMotion); window.removeEventListener("deviceorientation", onTurnSensor); window.removeEventListener("deviceorientationabsolute", onTurnSensor); SEN.on = false; }
  document.addEventListener("pointerdown", () => SEN.sc.hush(performance.now(), 350), true);

  // ---------- walking with the phone ----------
  const recCb = {
    live() { if (S.screen === "record") upd(); }, none() { if (S.screen === "record") { render(); say("No step sensor here. Tap + step for every step."); } },
    step(n) { const r = R(); if (!r || S.screen !== "record" || over()) return; r.cur += n; save(); upd(); },
    head(t, h) {
      const r = R(); if (!r || S.screen !== "record" || over()) return;
      if (r.cur === 0 && !r.route.length) { SEN.tw.feed(t, h, 0); if (Math.abs(SEN.tw.facing()) > 20) SEN.tw.here(); return; }
      const ev = SEN.tw.feed(t, h, r.cur); if (!ev) return;
      if (ev.amend && r.route.length && r.auto) { const l = r.route.pop(); if (ev.turn) r.route.push({ steps: l.steps, turn: ev.turn }); else r.cur += l.steps; changed(ev.turn ? TURNED[ev.turn] : "No turn after all."); }
      else if (ev.turn) addTurn(ev.turn, ev.at, true);
    }
  };
  const TURNED = { L: "Turn left: noted!", R: "Turn right: noted!", B: "Turn around: noted!" };
  function changed(t) { save(); upd(); if (t) say(t); }
  function addTurn(dir, at, auto) {
    const r = R(), kid = P(cap()).kid;
    if (r.route.length >= E.maxTurns(kid)) { say(kid ? "2 turns is the most. Now walk straight to your spot." : "4 turns is the most. Now walk straight to your spot."); return; }
    if (at == null) at = r.cur;
    if (at < 1) { say("Walk a step first, then turn."); return; }
    r.route.push({ steps: at, turn: dir }); r.cur = Math.max(0, r.cur - at); r.auto = !!auto; if (!auto && SEN.on) SEN.tw.here(); tone(SND.turn); buzz(40); changed(TURNED[dir]);
  }
  function undoTurn() { const r = R(); if (!r.route.length) { say("No turn to take back."); return; } r.cur += r.route.pop().steps; r.auto = false; if (SEN.on) SEN.tw.here(); changed("Last turn taken back."); }
  const recMap = () => { const r = R(); return map(r.route.concat([{ steps: Math.max(1, r.cur) }]), { you: true }); };
  function upd() { const r = R(), c = $("#cur"); if (!c) return; c.textContent = r.cur; $("#trn").textContent = r.route.length; const l = $("#recSay"); if (l) l.innerHTML = recSay(); const m = $(".art.map"); if (m) m.outerHTML = recMap(); }

  // ---------- words ----------
  const FEET = { small: "little steps", medium: "medium steps", big: "big steps" };
  const steps = (n, s) => n === 1 ? FEET[s].slice(0, -1) : FEET[s];
  const WHO = { cap: n => `<div class="who cap">${useI("hatS", "0 0 120 60")}<span>Captain's turn${n ? ": " + n : ""}</span></div>`, crew: n => `<div class="who crew">${useI("foot", "0 0 40 70")}<span>Crew's turn${n ? ": " + n : ""}</span></div>` };
  const btn = (act, label, cls) => `<button class="btn ${cls || ""}" data-a="${act}">${label}</button>`;
  const scr = (vis, txt, act, cls, acls) => `<div class="vis">${vis}</div><div class="txt">${txt}</div><div class="act ${acls || ""}">${act}</div>`;
  const SLIDES = [
    ["One pirate is the Captain", "hat", "The Captain takes the phone and secretly walks to a hiding spot. There the Captain hides a paper coin. The phone counts every step and every turn."],
    ["Everyone else is the Crew", "crew", "The Crew follows the secret path, one piece at a time: <i>“9 steps straight, then turn right.”</i> Walk together, slowly. No running!"],
    ["Guess early, win more", "slips", "Know where the coin is? Write or draw it on a slip. Put the slip in the chest. Before you walk, a right guess wins 3 coins. After a clue: 2. Before the last clue: 1."],
    ["Find it, then open the slips", "chest", "When you find the coin, the Captain reads the slips. Right guesses win coins. Then someone new is Captain. Most coins at the end wins the prize!"]];
  const NEED = "You need: the printed slips and coins, or just paper and a pencil. And a box for a chest.";
  const IDEAS = ["Winner picks the film", "Breakfast in bed", "No dishes tonight"];
  const HELP = {
    title: "Secret Steps is a treasure hunt for the whole family. One pirate, the Captain, hides a paper coin. The phone remembers the Captain's steps. Everyone else, the Crew, follows those steps and tries to guess the hiding spot early.",
    intro: "Read the 4 cards together. Then you are ready!",
    prize: "Pick a prize for the winner. Say it out loud. It stays on the screen all game.",
    setup: "Type a name for each pirate. Tap the small, medium or big feet: kids often take little steps, grown-ups big steps. The phone uses this to turn the Captain's steps into yours. Tap “Under 8” for young pirates: a close guess counts for them (the same sofa, the same shelf), and their paths have 2 turns at most.",
    captain: "This is your secret order. It tells you where to hide the coin and how to walk. The Crew sees the order later, as a first clue. If you can't do it, tap “Another order”. Pick a safe spot: not near the stove, sockets or stairs.",
    ready: "The Crew must not watch. Put the START mat down. Turn its arrow the way you will walk first. No mat? Use a door as START and remember which way you went.",
    perm: "The phone feels your steps and turns with its motion sensor. Nothing is sent anywhere. If you tap “Don't Allow”, you can still play: tap + step for every step.",
    record: "Walk as you always do, with the phone flat in front of you. The big number is your steps. Missed a step? Tap + step. Turned a corner and the phone did not see it? Tap the arrow. Wrong turn on the map? Tap undo.",
    again: "The phone remembers the paths from all your games on this phone. This path looks like an old one, so some pirates may know the spot.",
    photo: "The photo is a hint for later. Take it from close up, so it is not too easy: just the corner of a cushion, for example. It stays on this phone.",
    back: "Go back to where you started. Check the arrow on the START mat: it must point the way you walked first. Then give the phone to the Crew.",
    guess: "A guess is a written or drawn slip, like “under the sofa cushion”. Write your name on it. Early guesses win more. You can put in one slip each round. You can also wait, or not guess at all.",
    clue: "The pirate with the phone is the Navigator. The Navigator walks first and counts out loud. The phone changes the steps to fit the Navigator's feet. After each clue the next pirate gets the phone.",
    search: "The clues end next to the coin. Can't find it? Tap the help button. First you get the map, then the photo, then the Captain says “warmer” or “colder”.",
    slips: "The Captain reads each slip out loud. Is the guess right? Tap the number that is on the slip. For pirates under 8 a close guess is right too: the same sofa, the same shelf.",
    result: "A right guess wins the number on the slip. The Captain gets 2 coins if nobody was right with a 3 or a 2. If someone was, the Captain gets 1.",
    chest: "All pirates had their turns. Open the chest together!",
    final: "Two pirates with the same coins? The one with more right guesses wins. Still the same? They share the prize."
  };

  // ---------- screens ----------
  const V = {};
  V.title = () => [scr(`${art.hero()}<h1>Secret Steps</h1><h2 class="red">Pirate Crew</h2>`,
    `<p class="sub opt">One pirate hides a coin. The phone turns their steps into a treasure map. The crew follows it.</p>`,
    (S.on ? btn("cont", "Continue the voyage", "main") : "") + btn("new", "New voyage", S.on ? "" : "main") + `<div class="row">${btn("how", "How to play")}${btn("film", "Watch")}</div>`), "", "col"];
  V.intro = () => { const s = SLIDES[slide], last = slide === SLIDES.length - 1; return [scr(`<div class="k">How to play · ${slide + 1} of 4</div>${art[s[1]]()}<h2>${s[0]}</h2>`,
    `<p>${s[2]}</p>${last ? `<p class="sub opt">${NEED}</p>` : ""}<div class="dots">${SLIDES.map((_, k) => `<i class="${k === slide ? "on" : ""}"></i>`).join("")}</div>`,
    `<div class="row">${slide ? btn("prev", "Back") : ""}<button class="btn main wide" data-a="next">${last ? "Got it!" : "Next"}</button></div>`)]; };
  V.prize = () => [scr(`${art.openChest()}<h2>What do you play for?</h2>`,
    `<div class="fld"><input type="text" id="stk" maxlength="40" autocomplete="off" aria-label="The prize" placeholder="Type a prize for the winner" value="${esc(S.stake)}"></div><div class="ideas opt">${IDEAS.map(t => `<button class="idea" data-a="idea" data-t="${t}">${t}</button>`).join("")}</div>`,
    btn("toCrew", "Next: pick the crew", "main"))];
  V.setup = () => [scr(`<h2>Who is playing?</h2><p class="sub opt">Tap the feet that match each pirate's steps.</p>`,
    `<div class="list">${S.players.map((p, i) => `<div class="pl"><input type="text" class="nmi" data-i="${i}" placeholder="Pirate ${i + 1}: name" maxlength="12" autocomplete="off" value="${esc(p.n)}" aria-label="Name of pirate ${i + 1}">${S.players.length > 2 ? `<button class="x" data-a="del" data-i="${i}" aria-label="Remove pirate ${i + 1}">×</button>` : ""}
<div class="l2">${[["small", 50], ["medium", 66], ["big", 84]].map(([k, z]) => `<button class="sz ${p.s === k ? "on" : ""}" data-a="size" data-i="${i}" data-k="${k}" aria-label="${FEET[k]}" aria-pressed="${p.s === k}"><svg viewBox="0 0 40 70" style="height:${z}%"><use href="#foot"/></svg></button>`).join("")}<button class="kid ${p.kid ? "on" : ""}" data-a="kid" data-i="${i}" aria-pressed="${p.kid}">${p.kid ? "Under 8 ✓" : "Under 8?"}</button></div></div>`).join("")}</div>`,
    `<div class="row">${S.players.length < 6 ? btn("add", "+ Pirate") : ""}${btn("laps", S.laps === 2 ? "Long game: 2 turns each" : "Short game: 1 turn each")}</div>${btn("start", "Start the game", "main")}`), "list1", "duo"];
  const orderCard = (cls) => { const o = E.orderText(R().order); return `<div class="order ${cls || ""}"><div class="k">Captain's Order Nº ${R().no}</div><div class="where">Hide the coin ${o.where}.</div><div>${o.how}</div></div>`; };
  V.captain = () => { const r = R(), g = E.greeting(S.hist.seed, r.hello, nm(cap())); return [scr(`${WHO.cap()}${art.hat()}<h2>${g.hail}</h2><p class="sub">${g.tail}</p>`,
    `${orderCard()}<p class="sub opt">Round ${S.turn + 1} of ${rounds()}. Only the Captain looks at the phone now.</p>`,
    btn("swap", "Can't do it? Another order") + btn("ready", "I can do it!", "main"))]; };
  V.ready = () => { const c = P(cap()); return [scr(`${WHO.cap(nm(cap()))}${art.mat()}<h2>Ready at START?</h2>`,
    `<ol><li><b>Crew:</b> go to START, cover your eyes, count slowly to 30.</li><li><b>${nm(cap())}:</b> turn the START arrow the way you will walk. Hold the phone flat.</li><li>Walk to your hiding spot. ${c.kid ? "2 turns at most." : "4 turns at most."}</li></ol>`,
    btn("rec", "I'm at START: go!", "main"))]; };
  V.perm = () => [scr(`${WHO.cap(nm(cap()))}${art.phone()}<h2>Can the phone count your steps?</h2>`,
    `<p>If the phone asks to use <b>motion</b>, tap <b>Allow</b>. Then it feels your steps and turns. Nothing leaves this phone.</p>`, btn("permNo", "No, I will tap my steps") + btn("permYes", "Yes, count for me", "main"))];
  const recSay = () => SEN.on ? "Walk slowly to your hiding spot. The phone counts for you." : R().lost ? "Tap <b>Auto count</b>: the phone counts again. Or tap + step yourself." : "Walk to your hiding spot. Tap <b>+ step</b> for every step.";
  V.record = () => { const r = R(), t = (d, id, l, f) => `<button class="btn tb" data-a="turn" data-d="${d}" aria-label="Turn ${l}">${useI(id, "0 0 60 60", f ? "transform:scaleX(-1)" : "")}<span>${l}</span></button>`; return [scr(
    `${WHO.cap(nm(cap()))}${recMap()}<div class="nums"><div><b class="sea" id="cur">${r.cur}</b>steps</div><div><b class="red" id="trn">${r.route.length}</b>turns</div></div>`,
    `<p class="opt" id="recSay">${recSay()}</p>`,
    `<div class="row">${btn("minus", "− step")}${btn("plus", "+ step")}${!SEN.on && r.lost ? btn("resume", "Auto count", "warm tb") : `<button class="btn tb" data-a="undo" aria-label="Take the last turn back">${useI("undo", "0 0 60 60")}<span>undo</span></button>`}</div><div class="row">${t("L", "turn", "left", 1)}${t("B", "back", "back")}${t("R", "turn", "right")}</div>${btn("here", "I'm at my hiding spot", "main")}`), "walk", "tri"]; };
  V.again = () => [scr(`${WHO.cap(nm(cap()))}${map(R().route)}`, `<h2>You hid the coin here in an earlier game.</h2><p>Pick a new hiding spot!</p>`, btn("keep", "Keep it anyway") + btn("redo", "Find a new spot", "main"))];
  V.photo = () => [scr(`${WHO.cap(nm(cap()))}${R().photo ? `<img class="photo" src="${R().photo}" alt="Close-up of the hiding spot">` : art.chest()}<h2>Hide the coin now</h2>`,
    `<p>Put the coin in your hiding spot. You can take a <b>close-up photo</b>. It helps the crew if they get stuck.</p>`,
    btn("snap", R().photo ? "Take the photo again" : "Take a close-up photo") + btn("hidden", R().photo ? "The coin is hidden" : "Coin hidden, no photo", "main") + `<input type="file" id="cam" accept="image/*" capture="environment" hidden>`)];
  V.back = () => [scr(`${WHO.cap(nm(cap()))}${art.compass()}<h2>Back to START</h2>`, `<p>Walk back to START. The arrow on the mat must point the way you walked first. Give the phone to the crew.</p><p class="sub opt">Crew, you can open your eyes!</p>`, btn("crew", "Crew: we have the phone", "main"))];
  const ladder = (v, end) => `<svg class="art" viewBox="0 0 230 110" role="img" aria-label="A right guess wins ${v}">${[3, 2, 1].map((n, i) => `<g opacity="${n > v || (n < v && end) ? .28 : 1}">${window.StepsArt.slip(8 + i * 76, n === v ? 10 : 24, [-7, 3, 8][i], n)}</g>${n === v ? `<path d="M${14 + i * 76} 101q24 8 54-2" stroke="#2f6f6b" stroke-width="6" stroke-linecap="round" fill="none"/>` : ""}`).join("")}</svg>`;
  V.guess = () => { const r = R(), v = E.guessValue(r.walked, r.route.length), first = r.walked === 0, nx = r.walked + 1 < r.route.length ? E.guessValue(r.walked + 1, r.route.length) : 0; return [scr(
    `${WHO.crew()}${ladder(v, !nx)}<h2>${first ? "Where is the coin?" : "Any idea now?"}</h2>`,
    `${first ? orderCard("sm") : ""}<p>Think you know? Put it on a <b>${v}</b> slip and drop it in the chest.${first ? "" : " One slip each!"}</p><p class="sub opt">${nx ? `Not sure? Wait. After the next clue a right guess wins ${nx}.` : "This is the last time you can guess."}${first ? " Little pirates can whisper to the Captain." : ""}</p>`,
    btn("clue", first ? "Show the first clue" : "Show the next clue", "main"))]; };
  const nav = () => { const c = crew(); return c[(S.turn + R().walked) % c.length]; };
  V.clue = () => { const r = R(), g = r.route[r.walked], nv = P(nav()), cp = P(cap()), n = E.scaled(g.steps, cp.s, nv.s), last = r.walked === r.route.length - 1;
    const tw = { L: "then turn left", R: "then turn right", B: "then turn around" }[g.turn] || "then stop and look around";
    const f = `<svg viewBox="0 0 40 70" aria-hidden="true"><use href="#foot"/></svg>`;
    return [scr(`${WHO.crew(nm(nav()))}<div class="k">Clue ${r.walked + 1} of ${r.route.length}</div><div class="steps">${f}${f}${g.turn ? `<svg class="t ${g.turn === "L" ? "fl" : ""}" viewBox="0 0 60 60" aria-hidden="true"><use href="#${g.turn === "B" ? "back" : "turn"}"/></svg>` : ""}</div><div class="big">${n}</div><div class="lead">${steps(n, nv.s)} straight,<br><i class="red">${tw}</i></div>`,
      `<p>${r.walked === 0 ? "Stand on START. Go the way the arrow points. " : ""}${nm(nav())} takes the phone, walks in front and counts out loud.</p>${cp.s !== nv.s ? `<p class="note opt">The Captain took ${g.steps} ${steps(g.steps, cp.s)}. With your feet that's ${n}.</p>` : ""}`,
      btn("walked", last ? "We walked it: search!" : "We walked it", "main")), "clue"]; };
  V.search = () => { const r = R(), photo = r.photo, wc = r.hints >= (photo ? 3 : 2), max = photo ? 3 : 2; const nxt = r.hints === 0 ? "show the map" : r.hints === 1 && photo ? "show the photo" : "warmer or colder"; return [scr(
    `${WHO.crew()}${r.hints ? `<div class="pair">${map(r.route)}${photo && r.hints >= 2 ? `<img class="photo" src="${photo}" alt="Close-up of the hiding spot">` : ""}</div>` : art.spyglass()}${r.hints ? "" : "<h2>Search!</h2>"}`,
    wc ? `<p class="note">Captain ${nm(cap())}, say “warmer” or “colder”!</p><p class="sub">Still stuck? The Captain can show you.</p>` : `<p>The coin is close: an arm away. Look under, behind and inside things!</p>`,
    (r.hints < max ? btn("hint", "Help: " + nxt, "warm") : "") + btn("found", "We found it!", "main"))]; };
  V.slips = () => { const r = R(), w = E.guessValues(r.route.length); return [scr(`${WHO.cap(nm(cap()))}<h2>Open the chest!</h2><p>Read each slip. Right? Tap its number. Wrong or no slip? Tap –.</p>`,
    `<div class="list">${crew().map(i => `<div class="q"><span>${nm(i)}${P(i).kid ? "<small>close counts</small>" : ""}</span><div class="chips">${[0].concat(w).map(v => `<button class="chip ${(r.sl[i] || 0) === v ? "on" : ""}" data-a="slip" data-i="${i}" data-v="${v}" aria-pressed="${(r.sl[i] || 0) === v}" aria-label="${nm(i)}: ${v || "no right slip"}">${v || "–"}</button>`).join("")}</div></div>`).join("")}</div>`,
    btn("count", "Count the coins", "main")), "list1"]; };
  const total = (i) => S.scores[i] === 1 ? "1 coin" : S.scores[i] + " coins";
  V.result = () => { const r = R(), last = S.turn + 1 >= rounds(); return [scr(`${art.openChest()}<h2>Coins this round</h2><p class="sub">${r.early ? "Someone guessed early. The Captain gets 1." : "Nobody guessed early. Sneaky Captain gets 2!"}</p>`,
    `<div class="score">${S.players.map((p, i) => `<div><span>${nm(i)}${i === cap() ? " <i>(Captain)</i>" : ""}</span><span>+${r.got[i]} · ${total(i)}</span></div>`).join("")}</div>`,
    btn("nextRound", last ? "To the final chest" : "Next Captain: " + nm((S.turn + 1) % S.players.length), "main"))]; };
  V.chest = () => [scr(`${art.chest()}<h2>The voyage is over</h2>`, `<p>Who has the most coins? Drum on the table, then open the chest!</p>`, btn("openChest", "Open the chest", "main"))];
  V.final = () => { const w = E.winners(S.scores, S.hits), o = S.players.map((_, i) => i).sort((a, b) => w.includes(b) - w.includes(a) || S.scores[b] - S.scores[a] || S.hits[b] - S.hits[a]); return [scr(
    `${art.openChest(true)}<h1 class="red">${w.map(nm).join(" & ")}</h1><h2>${w.length > 1 ? "share the prize!" : "wins the prize!"}</h2>`,
    `<div class="score">${o.map(i => `<div class="${w.includes(i) ? "win" : ""}"><span>${nm(i)}</span><span>${total(i)} · ${S.hits[i]} right</span></div>`).join("")}</div>`, btn("title", "Done", "main"))]; };

  // ---------- draw a screen and make it fit ----------
  const base = () => { const w = innerWidth, h = innerHeight; if (w >= 700 && h >= 700) return Math.round(Math.min(32, Math.min(w, h) / 27)); return h < 480 ? 20 : w < 360 ? 18 : 20; };
  function tooBig(root) { return [...root.querySelectorAll(".vis,.txt,.mid")].some(e => { if (getComputedStyle(e).display === "none" || !e.children.length) return false; if (e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1) return !(e.classList.contains("txt") && root.classList.contains("list1") && e.scrollWidth <= e.clientWidth + 1 && S.screen === "setup"); return false; }); }
  function fit() {
    const root = over() ? $("#over") : $("#scr"), d = document.documentElement; root.classList.remove("tight");
    for (let f = base(); f >= 16; f--) { d.style.setProperty("--fs", f + "px"); if (!tooBig(root)) return; }
    root.classList.add("tight");
    for (let f = Math.min(base(), 20); f >= 16; f--) { d.style.setProperty("--fs", f + "px"); if (!tooBig(root)) return; }
  }
  function render() { const [html, cls, acls] = (V[S.screen] || V.title)(); const s = $("#scr"); s.className = "scr " + (cls || ""); s.innerHTML = html; if (acls) $(".act", s).classList.add(acls); document.body.dataset.screen = S.screen; stake(); fit(); }
  function go(x) { if (S.screen === "record" && x !== "record") stopSensors(); S.screen = x; save(); render(); }
  addEventListener("resize", () => fit()); if (document.fonts) { document.fonts.ready.then(() => fit()); document.fonts.addEventListener && document.fonts.addEventListener("loadingdone", () => fit()); }

  // ---------- panels ----------
  const over = () => !$("#over").hidden;
  let back = null, chk = null;
  function panel(title, mid, act, cls) { const o = $("#over"); back = back || document.activeElement; o.hidden = false; $("#app").inert = true; o.innerHTML = `<h2 id="overT">${title}</h2><div class="mid ${cls || ""}">${mid}</div><div class="act">${act}</div>`; fit(); const b = $(".act .main", o); b && b.focus({ preventScroll: true }); }
  function close() { const o = $("#over"), v = $("video", o); if (v) { v.pause(); if (v.src.startsWith("blob:")) URL.revokeObjectURL(v.src); } o.hidden = true; o.innerHTML = ""; $("#app").inert = false; if (chk) { chk = null; stopSensors(); if (S.screen === "record") { R().lost = 1; render(); } } fit(); try { back && back.focus({ preventScroll: true }); } catch (e) {} back = null; }
  const OK = btn("close", "OK", "main"), CLOSE = btn("close", "Back to the game", "main");
  const help = () => panel("What do I do now?", `<p>${HELP[S.screen] || HELP.title}</p>`, OK);
  function menu() {
    panel("Menu", (S.on ? btn("coins", "Coins so far") : "") + btn("mHow", "How to play") + btn("film", "Watch how to play") + btn("check", "Step counter check") + btn("snd", S.set.snd ? "Sounds: on" : "Sounds: off") + (S.on ? btn("home", "Pause: title page") + btn("end", "End this game", "warm") : ""), CLOSE, "g2");
  }
  function checkView() { panel("Step counter check", `<p>${chk.on ? "Hold the phone flat. Walk 10 steps, then stop." : "There is no step sensor here. In the game, tap + step for every step."}</p><div class="nums"><div><b class="sea" id="ckS">${chk.n}</b>steps</div><div><b class="red" id="ckT">${chk.t || "–"}</b>last turn</div></div>${chk.on ? `<div class="row" style="width:100%">${btn("few", "Too few")}${btn("many", "Too many")}</div>${btn("zero", "Start again from 0")}<p class="sub opt" id="ckN">${chk.note || "Not 10? Tell the phone. It learns."}</p>` : ""}`, CLOSE); }
  async function check() {
    chk = { n: 0, t: "", on: false }; checkView();
    const ok = await startSensors({ step(n) { chk.n += n; const e = $("#ckS"); if (e) e.textContent = chk.n; }, head(t, h) { const e = SEN.tw.feed(t, h, chk.n); if (e) { chk.t = { L: "left", R: "right", B: "back" }[e.turn] || ""; const x = $("#ckT"); if (x) x.textContent = chk.t || "–"; } }, none() { if (chk) { chk.on = false; checkView(); } } });
    if (chk) { chk.on = ok; checkView(); }
  }
  function tune(k) { S.set.sens = Math.min(2.2, Math.max(.45, S.set.sens * k)); save(); SEN.sc = new E.StepCounter(S.set.sens); chk.n = 0; chk.note = k > 1 ? "Now I listen for softer steps. Try 10 again." : "Now I listen for stronger steps. Try 10 again."; checkView(); }
  async function film() {
    panel("Watch how to play", `<video controls playsinline muted poster="how-to-play.jpg" aria-label="How to play, a film with captions"></video>`, CLOSE, "v"); const v = $("#over video");
    v.addEventListener("loadedmetadata", fit);
    if (window.STEPS_FILM) { v.src = window.STEPS_FILM; } else try { const b = await (await fetch("how-to-play.mp4")).blob(); if (!v.isConnected) return; v.src = URL.createObjectURL(b); } catch (e) { if (v.isConnected) $("#over .mid").innerHTML = "<p>The film needs the internet the first time. The 4 cards in “How to play” tell you the same.</p>"; return; }
    v.play().catch(() => {});
  }

  // ---------- a new round, a new game ----------
  function newRound() { const id = E.drawOrder(S.hist.orders, P(cap()).kid); S.hist.orders.push(id); S.round = { order: id, no: S.hist.orders.length, hello: S.hist.hello++, route: [], cur: 0, photo: null, walked: 0, hints: 0, sl: {}, lost: 0 }; }
  const keepStake = () => { const e = $("#stk"); if (e) S.stake = e.value.trim(); };
  function beginRec(ok) { const r = R(); r.route = []; r.cur = 0; r.auto = false; r.lost = 0; go("record"); awake(); if (!ok) say("Tap + step for every step you take."); }
  function shrink(f) { const u = URL.createObjectURL(f), img = new Image(); img.onload = () => { const k = Math.min(1, 640 / Math.max(img.width, img.height)), c = document.createElement("canvas"); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(u); if (S.screen !== "photo") return; R().photo = c.toDataURL("image/jpeg", .7); save(); render(); }; img.onerror = () => { URL.revokeObjectURL(u); say("That photo didn't open. Try again or go on without it."); }; img.src = u; }

  const A = {
    cont() { go(S.at && V[S.at] ? S.at : "captain"); awake(); }, new() { if (S.on) panel("Start a new voyage?", `<p>The game you started will end. The phone still remembers old orders and hiding spots.</p>`, btn("close", "No, go back") + btn("newYes", "Yes, a new voyage", "main")); else A.newYes(); },
    newYes() { if (over()) close(); S.on = false; S.round = null; S.turn = 0; S.at = null; if (S.seen) go("prize"); else { slide = 0; after = "prize"; go("intro"); } },
    how() { slide = 0; after = S.screen; go("intro"); }, mHow() { close(); slide = 0; after = S.screen === "intro" ? after : S.screen; if (S.screen === "record") R().lost = 1; go("intro"); },
    prev() { slide--; render(); }, next() { if (slide < SLIDES.length - 1) { slide++; render(); } else { S.seen = 1; go(V[after] ? after : "title"); } },
    idea(b) { $("#stk").value = b.dataset.t; keepStake(); save(); }, toCrew() { keepStake(); go("setup"); },
    size(b) { P(+b.dataset.i).s = b.dataset.k; keep(); }, kid(b) { const p = P(+b.dataset.i); p.kid = !p.kid; keep(); }, del(b) { S.players.splice(+b.dataset.i, 1); keep(); }, add() { S.players.push({ n: "", s: "medium", kid: false }); keep(); const t = $("#scr .txt"); t.scrollTop = t.scrollHeight; }, laps() { S.laps = S.laps === 2 ? 1 : 2; keep(); },
    start() { S.stake = S.stake || "Glory and bragging rights"; S.players.forEach((p, i) => { p.n = p.n.trim() || "Pirate " + (i + 1); }); S.on = true; S.turn = 0; S.scores = S.players.map(() => 0); S.hits = S.players.map(() => 0); newRound(); go("captain"); awake(); },
    swap() { const id = E.drawOrder(S.hist.orders, P(cap()).kid); S.hist.orders.push(id); R().order = id; R().no = S.hist.orders.length; save(); render(); },
    ready() { go("ready"); }, async rec() { if (needAsk() && !asked) { go("perm"); return; } beginRec(await startSensors(recCb)); }, async permYes() { const ok = await startSensors(recCb); asked = true; beginRec(ok); }, permNo() { asked = true; beginRec(false); },
    async resume() { const ok = await startSensors(recCb); R().lost = 0; render(); if (!ok) say("No step sensor. Tap + step for every step."); },
    minus() { const r = R(); r.cur = Math.max(0, r.cur - 1); save(); upd(); }, plus() { R().cur++; save(); upd(); }, turn(b) { addTurn(b.dataset.d); }, undo() { undoTurn(); },
    here() { const r = R(); if (r.cur < 1 && !r.route.length) { say("Walk at least one step first."); return; } let l; if (r.cur < 1) { l = r.route.pop(); r.route.push({ steps: l.steps, turn: null }); } else r.route.push({ steps: r.cur, turn: null }); r.cur = 0; const p = E.packRoute(r.route, P(cap()).s); if (E.seenBefore(S.hist.routes, p)) { buzz([60, 60, 60]); go("again"); } else { S.hist.routes.push(p); go("photo"); } },
    redo() { const r = R(); r.route = []; r.cur = 0; go("ready"); }, keep() { S.hist.routes.push(E.packRoute(R().route, P(cap()).s)); go("photo"); },
    snap() { $("#cam").click(); }, hidden() { go("back"); }, crew() { go("guess"); }, clue() { go("clue"); },
    walked() { const r = R(); r.walked++; go(r.walked >= r.route.length ? "search" : "guess"); }, hint() { R().hints++; save(); render(); }, found() { tone(SND.coin); go("slips"); },
    slip(b) { R().sl[b.dataset.i] = +b.dataset.v; const t = $("#scr .txt").scrollTop; save(); render(); $("#scr .txt").scrollTop = t; },
    count() { const r = R(), s = E.scoreRound(cap(), r.sl, S.players.length); r.got = s.got; r.early = s.early; s.got.forEach((v, i) => { S.scores[i] += v; if (i !== cap() && v) S.hits[i]++; }); r.photo = null; tone(SND.coin); go("result"); },
    nextRound() { S.turn++; if (S.turn >= rounds()) { S.round = null; go("chest"); } else { newRound(); go("captain"); } },
    openChest() { tone(SND.win); buzz([80, 60, 80, 60, 200]); go("final"); }, title() { S.on = false; S.round = null; S.at = null; go("title"); },
    close, film, coins() { panel("Coins so far", `<div class="score">${S.players.map((_, i) => `<div><span>${nm(i)}</span><span>${total(i)}</span></div>`).join("")}</div>`, CLOSE); }, check() { check(); }, few() { tune(1.25); }, many() { tune(.8); }, zero() { chk.n = 0; chk.t = ""; checkView(); },
    snd() { S.set.snd = S.set.snd ? 0 : 1; save(); tone(SND.coin); menu(); }, home() { close(); if (S.screen !== "title") { if (S.screen === "record") R().lost = 1; S.at = S.screen === "intro" ? after : S.screen; go("title"); } },
    end() { panel("End this game?", `<p>The chest opens now, with the coins you have so far.</p>`, btn("close", "No, keep playing") + btn("endYes", "Yes, end the game", "main")); }, endYes() { close(); S.round = null; go("chest"); }
  };
  function keep() { const t = $("#scr .txt").scrollTop; save(); render(); $("#scr .txt").scrollTop = t; }
  document.addEventListener("click", e => { const b = e.target.closest("[data-a]"); if (b && A[b.dataset.a]) A[b.dataset.a](b); });
  document.addEventListener("input", e => { if (e.target.matches(".nmi")) { P(+e.target.dataset.i).n = e.target.value; save(); } else if (e.target.id === "stk") { keepStake(); save(); } });
  document.addEventListener("change", e => { if (e.target.id === "cam" && e.target.files[0]) shrink(e.target.files[0]); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && over()) close(); if (e.key === "Enter" && e.target.matches("input[type=text]")) e.target.blur(); });
  $("#helpBtn").onclick = help; $("#menuBtn").onclick = menu;

  // ---------- open where we stopped ----------
  if (!V[S.screen]) S.screen = "title";
  if (S.screen === "intro") { S.screen = S.on ? (R() ? "captain" : "title") : "title"; }
  if (S.screen === "record" && R()) R().lost = 1;
  if (S.screen === "perm") S.screen = "ready";
  if (S.on && !R() && !["title", "chest", "final"].includes(S.screen)) S.screen = "title";
  render();
  if (!store.ok) say("This browser does not save the game. Keep the page open.");
  document.addEventListener("pointerdown", () => awake(), { once: true });
  if (!OFFLINE) { window.SSApp.registerSW("../sw.js"); if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.ready.then(() => setTimeout(() => { const f = performance.getEntriesByType("resource").map(r => r.name).filter(u => u.startsWith(location.origin)); [...new Set(f.concat(["./", "how-to-play.mp4", "how-to-play.jpg", "keepawake.mp4", "icon.svg", "icon-192.png", "icon-512.png", "manifest.webmanifest", "fonts/im-fell-english-latin-400-normal.woff2", "fonts/im-fell-english-latin-400-italic.woff2", "fonts/eb-garamond-latin-500-normal.woff2", "fonts/eb-garamond-latin-ext-500-normal.woff2", "fonts/caveat-latin-600-normal.woff2"]))].forEach(u => fetch(u).catch(() => {})); }, 3000)).catch(() => {}); }
  window.SS = { get S() { return S; }, SEN, go, render, fit };
})();
