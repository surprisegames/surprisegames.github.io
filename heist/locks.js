/* The No-Spend Heist — the four weekly locks. None of them can be lost:
   each miss makes the lock easier, and after 3 misses "Open it for me" appears. */
(function () {
  "use strict";
  const reduced = () => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } };
  const R = n => Math.floor(Math.random() * n);

  function common(stage, msg, skip, onDone) {
    let misses = 0, finished = false;
    skip.hidden = true;
    msg.textContent = "";
    const api = {
      miss(text) { misses++; msg.textContent = text; if (misses >= 3) skip.hidden = false; return misses; },
      say(text) { msg.textContent = text; },
      get misses() { return misses; },
      done(text) { if (finished) return; finished = true; msg.textContent = text || "Click. It's open."; skip.hidden = true; setTimeout(onDone, 900); },
      get finished() { return finished; }
    };
    skip.onclick = () => { api.done("Your crew opened it for you."); };
    return api;
  }

  // ---------- week 1: the dial ----------
  function dial(stage, msg, skip, onDone) {
    const c = common(stage, msg, skip, onDone);
    const NEED = 3;
    let got = 0, angle = R(360), speed = reduced() ? 70 : 130, zone = 34, target = R(360), raf, last = performance.now(), stopped = false;
    stage.innerHTML = `<svg class="dial" viewBox="0 0 300 300" role="img" aria-label="Combination dial">
      <circle cx="150" cy="150" r="138" fill="#0d1528" stroke="#E0B04B" stroke-width="3"/>
      <g id="ticks"></g>
      <path id="zone" fill="none" stroke="#E0B04B" stroke-width="16" stroke-linecap="round" opacity=".55"/>
      <circle cx="150" cy="150" r="22" fill="#E0B04B"/>
      <line id="needle" x1="150" y1="150" x2="150" y2="34" stroke="#e7ecf7" stroke-width="5" stroke-linecap="round"/>
    </svg>
    <div class="pins" aria-label="Pins">${"<i></i>".repeat(NEED)}</div>
    <button class="gold wide" id="dialStop">Stop</button>`;
    const ticks = stage.querySelector("#ticks");
    for (let i = 0; i < 40; i++) {
      const a = i * 9 * Math.PI / 180, r1 = i % 5 ? 122 : 114;
      ticks.insertAdjacentHTML("beforeend", `<line x1="${150 + Math.sin(a) * r1}" y1="${150 - Math.cos(a) * r1}" x2="${150 + Math.sin(a) * 132}" y2="${150 - Math.cos(a) * 132}" stroke="#4b6194" stroke-width="2"/>`);
    }
    const needle = stage.querySelector("#needle"), zoneEl = stage.querySelector("#zone"), pins = stage.querySelectorAll(".pins i");
    function arc(a0, a1, r) {
      const p = a => [150 + Math.sin(a * Math.PI / 180) * r, 150 - Math.cos(a * Math.PI / 180) * r];
      const [x0, y0] = p(a0), [x1, y1] = p(a1);
      return `M${x0} ${y0} A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}`;
    }
    function drawZone() { zoneEl.setAttribute("d", arc(target - zone / 2, target + zone / 2, 96)); }
    drawZone();
    function tick(t) {
      const dt = (t - last) / 1000; last = t;
      if (!stopped) { angle = (angle + speed * dt) % 360; needle.setAttribute("transform", `rotate(${angle} 150 150)`); }
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
    stage.querySelector("#dialStop").onclick = () => {
      if (c.finished) return;
      let d = Math.abs(((angle - target) % 360 + 540) % 360 - 180);
      if (d <= zone / 2 + 4) {
        pins[got].classList.add("on"); got++;
        if (got >= NEED) { stopped = true; c.done("Click, click, click. The dial gives."); cancelAnimationFrame(raf); return; }
        c.say(`Pin ${got} of ${NEED}. Next one.`);
        target = (target + 100 + R(160)) % 360; drawZone();
      } else {
        c.miss(d < 40 ? "So close. Try again." : "Not yet. Watch the gold mark.");
        zone = Math.min(zone + 12, 90); speed = Math.max(speed * 0.85, 45); drawZone();
      }
    };
    return () => cancelAnimationFrame(raf);
  }

  // ---------- week 2: laser corridor ----------
  function lasers(stage, msg, skip, onDone) {
    const c = common(stage, msg, skip, onDone);
    const N = 4;
    const beams = Array.from({ length: N }, (_, i) => ({ y: 79 - i * 19, on: 900 + R(500), off: 900 + R(400), ph: R(1500) }));
    let pos = 0, raf, slow = reduced() ? 1.5 : 1;
    stage.innerHTML = `<div class="corridor" aria-label="Laser corridor">
      ${beams.map((b, i) => `<div class="beam" data-i="${i}" style="top:${b.y}%"></div>`).join("")}
      <div class="gem">💎</div><div class="thief" style="bottom:2%">🥷</div></div>
      <button class="gold wide" id="stepBtn">Step forward</button>`;
    const els = stage.querySelectorAll(".beam"), thief = stage.querySelector(".thief");
    const isOn = (b, t) => ((t * 1 / slow + b.ph) % (b.on + b.off)) < b.on;
    function tick(t) { beams.forEach((b, i) => els[i].classList.toggle("off", !isOn(b, t) || i < pos)); raf = requestAnimationFrame(tick); }
    raf = requestAnimationFrame(tick);
    stage.querySelector("#stepBtn").onclick = () => {
      if (c.finished) return;
      const b = beams[pos];
      if (isOn(b, performance.now())) {
        c.miss("Zap! Beam was on. Wait for it to fade, then step.");
        slow = Math.min(slow + 0.5, 3);
        beams.forEach(x => { x.off += 400; });
        return;
      }
      pos++;
      thief.style.bottom = pos >= N ? "80%" : (100 - beams[pos - 1].y + 3) + "%";
      if (pos >= N) { cancelAnimationFrame(raf); c.done("You're through. The diamond is yours."); }
      else c.say(`${N - pos} beam${N - pos === 1 ? "" : "s"} to go.`);
    };
    return () => cancelAnimationFrame(raf);
  }

  // ---------- week 3: keypad ----------
  function keypad(stage, msg, skip, onDone) {
    const c = common(stage, msg, skip, onDone);
    const code = String(1000 + R(9000));
    let entry = "", showFor = 2600, timer;
    stage.innerHTML = `<p class="lbl" style="text-align:center">THE NOTE ON THE GUARD'S DESK</p>
      <div class="note" id="note">${code}</div>
      <div class="screen" id="scr" aria-live="polite">&nbsp;</div>
      <div class="keys">${[1,2,3,4,5,6,7,8,9].map(n => `<button data-k="${n}">${n}</button>`).join("")}<button data-k="del" aria-label="Delete">⌫</button><button data-k="0">0</button><button data-k="peek" aria-label="Look at the note again">👀</button></div>`;
    const note = stage.querySelector("#note"), scr = stage.querySelector("#scr");
    function flash() { note.classList.remove("hidden"); clearTimeout(timer); if (c.misses < 3) timer = setTimeout(() => note.classList.add("hidden"), showFor); }
    flash();
    c.say("Remember the code before the note flips over.");
    stage.querySelector(".keys").onclick = e => {
      const k = e.target.closest("button"); if (!k || c.finished) return;
      const v = k.dataset.k;
      if (v === "peek") { flash(); return; }
      if (v === "del") entry = entry.slice(0, -1); else if (entry.length < 4) entry += v;
      scr.textContent = entry.padEnd(4, "·");
      if (entry.length === 4) {
        if (entry === code) { clearTimeout(timer); c.done("Beep. Green light."); }
        else { c.miss("Red light. Have another look at the note."); entry = ""; showFor += 1500; setTimeout(() => { scr.textContent = "····"; flash(); }, 500); }
      }
    };
    scr.textContent = "····";
    return () => clearTimeout(timer);
  }

  // ---------- week 4: the vault door bolts ----------
  function vault(stage, msg, skip, onDone) {
    const c = common(stage, msg, skip, onDone);
    const seq = Array.from({ length: 4 }, () => R(4));
    let i = 0, busy = true, gap = 700, timers = [];
    stage.innerHTML = `<p class="lbl" style="text-align:center">WATCH THE BOLTS, THEN PULL THEM IN THE SAME ORDER</p>
      <div class="bolts">${[0,1,2,3].map(n => `<button data-b="${n}" aria-label="Bolt ${n + 1}"></button>`).join("")}</div>
      <button class="ghost wide" id="replay">Show me again</button>`;
    const bolts = stage.querySelectorAll(".bolts button");
    function label() { if (c.misses >= 3) bolts.forEach(b => b.textContent = seq.map((x, k) => x === +b.dataset.b ? k + 1 : null).filter(Boolean).join("·")); }
    function show() {
      busy = true; i = 0; timers.forEach(clearTimeout); timers = [];
      seq.forEach((b, k) => {
        timers.push(setTimeout(() => bolts[b].classList.add("lit"), 400 + k * gap));
        timers.push(setTimeout(() => bolts[b].classList.remove("lit"), 400 + k * gap + gap * 0.6));
      });
      timers.push(setTimeout(() => { busy = false; c.say("Your turn."); }, 400 + seq.length * gap));
    }
    stage.querySelector(".bolts").onclick = e => {
      const b = e.target.closest("button"); if (!b || busy || c.finished) return;
      const n = +b.dataset.b;
      b.classList.add("lit"); setTimeout(() => b.classList.remove("lit"), 250);
      if (n === seq[i]) { i++; if (i >= seq.length) c.done("Clunk. The vault door swings open."); else c.say(`${i} of ${seq.length}.`); }
      else { c.miss("Wrong bolt. Watch again, a little slower."); gap += 250; label(); setTimeout(show, 600); }
    };
    stage.querySelector("#replay").onclick = () => { if (!c.finished) show(); };
    c.say("Watch closely.");
    show();
    return () => timers.forEach(clearTimeout);
  }

  window.HeistLocks = { dial, lasers, keypad, vault };
})();
