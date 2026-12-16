/* Sunset Bay Savings Run: records the "Watch how to play" video and the 15 s Etsy video from the real game.
   Frame by frame: the game runs on virtual time (tests/vtime.js), every frame is moved on by exactly 1/30 s,
   saved, and put together with ffmpeg. So the video is smooth at 30 fps however slow the computer is.
   Scenes are joined with short cross-fades. Captions, no sound.
   Server on :8766 in the repo root. node sunset-test/tests/make-video.js <workdir> */
const { chromium } = require('playwright');
const { spawn, execFileSync } = require('child_process');
const fs = require('fs'), path = require('path');
const work = process.argv[2] || '/tmp/sb-video'; fs.mkdirSync(work, { recursive: true });
const URL = 'http://localhost:8766/sunset-test/', FPS = 30, XF = 0.4;
const outHow = path.join(__dirname, '..', 'how-to-play.mp4'), outEtsy = path.join(__dirname, 'etsy-15s.mp4');
(async () => {
const T0 = Date.now();
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const ctx = await b.newContext({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
await ctx.addInitScript({ path: path.join(__dirname, 'vtime.js') });
await ctx.addInitScript(() => { localStorage.setItem('sg-sunset-q', 'high'); localStorage.setItem('sg-sunset-tod', 'sunset'); });
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));

const style = `#cap{position:fixed;left:20px;right:20px;bottom:20px;z-index:99;background:rgba(22,14,44,.9);border:3px solid #ffcf3f;border-radius:20px;padding:12px 16px;text-align:center;font:400 33px/1.1 Anton,Impact,sans-serif;letter-spacing:.02em;color:#ffcf3f;text-transform:uppercase}
  #cap.top{bottom:auto;top:352px}#cap small{display:block;font:700 21px/1.3 DMS,sans-serif;letter-spacing:0;color:#fff;margin-top:6px;text-transform:none}
  #vcard{position:fixed;inset:0;z-index:98;pointer-events:none;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;text-align:center;background:linear-gradient(180deg,#2a1a5e,#ff5fa2 70%,#ffcf3f);color:#fff;padding:30px}
  #vcard h1{font:400 76px/1 Anton,Impact,sans-serif;color:#ffcf3f;text-shadow:0 5px 0 #2a1240;margin:0}#vcard h2{font:400 42px/1.05 Anton,Impact,sans-serif;letter-spacing:.04em;margin:0}#vcard p{font:700 27px/1.35 DMS,sans-serif;margin:0}
  #vcard .sg{display:flex;align-items:center;gap:14px;font:800 26px/1 DMS,sans-serif;letter-spacing:.14em}#vcard .sg b{display:grid;place-items:center;width:64px;height:64px;border-radius:16px;background:linear-gradient(135deg,#ff2fa8,#ffcf3f);color:#2a1240;font-size:32px;letter-spacing:0}
  #tap{position:fixed;width:56px;height:56px;margin:-28px 0 0 -28px;border-radius:50%;background:#ffcf3f99;border:4px solid #fff;z-index:100;pointer-events:none}
  .vpress{filter:brightness(1.35);transform:scale(.93)}`;
const dress = () => p.evaluate(style => { if (!document.getElementById('vstyle')) { const s = document.createElement('style'); s.id = 'vstyle'; s.textContent = style; document.head.appendChild(s); }
  const bs = document.querySelector('.brandS'); if (bs) bs.innerHTML = bs.innerHTML.replace(' · TEST BUILD', ''); }, style);
const cap = (t, s, top) => p.evaluate(([t, s, top]) => { let c = document.getElementById('cap'); if (!t) { c && c.remove(); return; } if (!c) { c = document.createElement('div'); c.id = 'cap'; document.body.appendChild(c); } c.className = top ? 'top' : ''; c.innerHTML = t + (s ? `<small>${s}</small>` : ''); }, [t, s, !!top]);
let pend = null;   // a caption waits until the cross-fade into the scene is over
const capS = (t, s, top) => { if (enc && enc.frames >= Math.round(XF * FPS)) return cap(t, s, top); pend = [t, s, top]; };
const card = h => p.evaluate(h => { let c = document.getElementById('vcard'); if (!h) { c && c.remove(); return; } if (!c) { c = document.createElement('div'); c.id = 'vcard'; document.body.appendChild(c); } c.innerHTML = h; }, h);
const pads = () => p.evaluate(() => { const pd = window.__sb && __sb.dbg.pad; if (!pd) return; const t = (id, on) => { const e = document.getElementById(id); e && e.classList.toggle('vpress', on); }; t('gasBtn', !!pd.gas); t('lBtn', pd.steer < 0); t('rBtn', pd.steer > 0); });

// ---------- frames ----------
let enc = null, scenes = [], nFrames = 0;
const scene = name => { const file = path.join(work, `s${String(scenes.length).padStart(2, '0')}-${name}.mp4`);
  enc = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '12', '-pix_fmt', 'yuv420p', file]);
  enc.done = new Promise(r => enc.on('close', r)); enc.frames = 0; scenes.push({ name, file, enc }); };
const endScene = async () => { const e = enc; enc = null; e.stdin.end(); await e.done; scenes[scenes.length - 1].sec = e.frames / FPS; };
let bot = false;
let speed = 1;   // 1.5 = the game runs 1.5 times as fast in the video (still 30 frames a second)
async function frame(ms = 1000 / FPS * speed) {
  if (bot) await botStep();
  await p.evaluate(ms => window.__vt.step(ms), ms);
  if (enc) { await pads(); await p.evaluate(() => window.__vt.presented()); const buf = await p.screenshot({ type: 'jpeg', quality: 92 }); enc.frames++; nFrames++; if (!enc.stdin.write(buf)) await new Promise(r => enc.stdin.once('drain', r)); if (pend && enc.frames >= Math.round(XF * FPS)) { const c = pend; pend = null; await cap(...c); } }
}
const rec = async (sec, fn) => { const n = Math.round(sec * FPS); for (let i = 0; i < n; i++) { if (fn) await fn(i); await frame(); } };
const idle = async sec => { for (let t = 0; t < sec * 20; t++) await frame(50); };   // not recorded
const ffw = async (cond, maxSec = 240) => { for (let t = 0; t < maxSec * 20; t++) { if (await cond()) return true; await frame(50); } console.log('ffw timeout'); return false; };   // not recorded: 50 ms steps
const until = async (cond, maxSec = 60) => { for (let t = 0; t < maxSec * FPS; t++) { if (await cond()) return true; await frame(); } console.log('until timeout'); return false; };   // recorded
const vis = sel => () => p.evaluate(sel => { const e = document.querySelector(sel); return !!e && e.offsetParent !== null; }, sel);
const tapAt = async sel => {
  const bx = await (await p.$(sel)).boundingBox();
  await p.evaluate(([x, y]) => { let t = document.getElementById('tap'); if (!t) { t = document.createElement('div'); t.id = 'tap'; document.body.appendChild(t); } t.style.left = x + 'px'; t.style.top = y + 'px'; t.style.display = 'block'; }, [bx.x + bx.width / 2, bx.y + bx.height / 2]);
  if (enc) await rec(.35); else await frame();
  await p.tap(sel); await p.evaluate(() => { const t = document.getElementById('tap'); if (t) t.style.display = 'none'; });
  if (enc) await rec(.15); else await frame();
};
// a tap that changes the whole screen: the scene ends just before it and the next one fades in after it
const tapCut = async (sel, name) => {
  const bx = await (await p.$(sel)).boundingBox();
  await p.evaluate(([x, y]) => { let t = document.getElementById('tap'); if (!t) { t = document.createElement('div'); t.id = 'tap'; document.body.appendChild(t); } t.style.left = x + 'px'; t.style.top = y + 'px'; t.style.display = 'block'; }, [bx.x + bx.width / 2, bx.y + bx.height / 2]);
  await rec(.5); await endScene();
  await p.tap(sel); await p.evaluate(() => { const t = document.getElementById('tap'); if (t) t.style.display = 'none'; }); await frame();
  scene(name);
};
const pinCut = async name => { for (const k of '123') await tapAt(`.pad button[data-k="${k}"]`); await tapCut('.pad button[data-k="4"]', name); };
const pin = async () => { for (const k of '1234') await tapAt(`.pad button[data-k="${k}"]`); };
const typeIn = async (sel, text) => { for (const ch of text) { await p.evaluate(([sel, ch]) => { const e = document.querySelector(sel); e.value += ch; e.dispatchEvent(new Event('input', { bubbles: true })); }, [sel, ch]); await rec(.12); } };

// ---------- the driving bot (same logic as the play tests, one decision per frame) ----------
const inject = () => p.evaluate(() => { const { dbg } = window.__sb, { collide, SIZE, PROM, BEACH } = dbg;
  const X0 = -2, X1 = Math.ceil(BEACH + 8), Z0 = -80, Z1 = SIZE + 80, W = X1 - X0 + 1, H = Z1 - Z0 + 1;
  const grid = (r, car, xmin, xmax) => { const g = new Uint8Array(W * H); for (let z = Z0; z <= Z1; z++) for (let x = X0; x <= X1; x++) { if (x < xmin || x > xmax) continue; g[(z - Z0) * W + (x - X0)] = collide(x, z, r, car).hit ? 0 : 1; } return g; };
  const idx = (x, z) => (Math.round(z) - Z0) * W + (Math.round(x) - X0);
  function path(g, sx, sz, tx, tz) { const prev = new Int32Array(W * H).fill(-2), q = new Int32Array(W * H); let h = 0, t = 0; let s = idx(sx, sz);
    if (!g[s]) { let best = -1, bd = 1e9; for (let dz = -4; dz <= 4; dz++) for (let dx = -4; dx <= 4; dx++) { const i = idx(sx + dx, sz + dz); if (g[i] && dx * dx + dz * dz < bd) { bd = dx * dx + dz * dz; best = i; } } if (best < 0) return null; s = best; }
    prev[s] = -1; q[t++] = s; let goal = -1, gd = 1e9;
    while (h < t) { const c = q[h++], x = c % W + X0, z = ((c / W) | 0) + Z0; const d = Math.hypot(x - tx, z - tz); if (d < gd) { gd = d; goal = c; } if (d < 1.5) break;
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = c + dz * W + dx; if (g[n] && prev[n] === -2) { prev[n] = c; q[t++] = n; } } }
    const out = []; for (let c = goal; c >= 0; c = prev[c]) out.push([c % W + X0, ((c / W) | 0) + Z0]); return out.reverse(); }
  window.__bot = { carG: grid(2.6, true, 3, PROM - 2), footG: grid(.8, false, 1, BEACH + 5), path, n: 0 }; });
async function botStep() {
  const st = await p.evaluate(() => { const { S, dbg } = window.__sb, B = window.__bot, m = dbg.MS; if (!B || dbg.busy || !m) return { done: true };
    let t = window.__sb.target; if (!t && m.dog) t = m.dog; if (!t) return {};
    const foot = S.mode === 'foot', px = foot ? S.px : S.x, pz = foot ? S.pz : S.z, d = Math.hypot(t.x - px, t.z - pz), gm = dbg.M.gm;
    let wantFoot = false;
    if (m.type === 'arrival' && (m.phase === 'walk' || (S.veh === 'boat' && px < dbg.BEACH + 14))) wantFoot = true;
    if (m.type === 'escort' && (gm.follow || Math.hypot(gm.x - px, gm.z - pz) < 14)) wantFoot = true;
    if (m.type === 'foot' && m.phase === 'run') wantFoot = true;
    if (wantFoot && !foot) { dbg.pad.steer = 0; dbg.pad.gas = false; return { getOut: S.stopping ? 0 : 1 }; }
    if (m.type === 'escort' && gm.follow) t = { x: gm.tx, z: gm.tz };
    if (!foot && (S.veh === 'boat' || S.veh === 'plane' || (S.veh === 'buggy' && d < 30))) { const want = Math.atan2(-(t.x - px), -(t.z - pz)); let df = want - S.h; df = Math.atan2(Math.sin(df), Math.cos(df));
      dbg.pad.steer = Math.abs(df) < .06 ? 0 : (df > 0 ? -1 : 1); dbg.pad.gas = !(Math.abs(df) > .9 && S.v > 7); return {}; }
    const g = foot ? B.footG : B.carG, key = foot ? 'fp' : 'p';
    if (++B.n % 45 === 0 || !B[key] || B.key !== t.x + ',' + t.z + foot) { B[key] = B.path(g, px, pz, t.x, t.z); B.key = t.x + ',' + t.z + foot; }
    const P = B[key]; if (!P || !P.length) { dbg.pad.gas = true; return {}; }
    let ci = 0, cd = 1e9; P.forEach((q, i) => { const e = Math.hypot(q[0] - px, q[1] - pz); if (e < cd) { cd = e; ci = i; } });
    const w = P[Math.min(P.length - 1, ci + (foot ? 3 : 9))], h = foot ? S.ph : S.h, want = Math.atan2(-(w[0] - px), -(w[1] - pz)); let df = want - h; df = Math.atan2(Math.sin(df), Math.cos(df));
    dbg.pad.steer = Math.abs(df) < (foot ? .1 : .06) ? 0 : (df > 0 ? -1 : 1);
    if (foot) dbg.pad.gas = Math.abs(df) < 1.2;
    else { const stopType = m.type === 'parking' || m.type === 'photo' || (m.type === 'passenger' && m.phase === 'pick'); const slow = stopType && d < (m.type === 'parking' ? 16 : 12);
      dbg.pad.gas = slow ? (S.v < 2.5 && d > (m.type === 'parking' ? 2.2 : 5)) : !(Math.abs(df) > .9 && S.v > 9); }
    return {}; });
  if (st.done) { bot = false; await p.evaluate(() => { const pd = __sb.dbg.pad; pd.gas = false; pd.steer = 0; }); }
  if (st.getOut) await p.tap('#carBtn');
}
const missionOver = () => p.evaluate(() => !__sb.dbg.MS || __sb.dbg.busy);
const save = () => p.evaluate(() => JSON.parse(localStorage.getItem('sg-sunset-save')));
async function jumpTo(day) {   // the next day's mission, as on a new day (not recorded)
  await p.evaluate(d => { const k = 'sg-sunset-save', G = JSON.parse(localStorage.getItem(k)); G.st.day = d - 1; G.last = null; localStorage.setItem(k, JSON.stringify(G)); }, day);
  await p.reload(); await dress(); for (let i = 0; i < 40; i++) await frame(50);
  await p.tap('#goBtn'); await ffw(() => p.evaluate(() => !!(__sb.dbg.MS && !__sb.dbg.busy)), 60);
  await inject(); bot = true; await idle(1.5);
}

// ---------- the video ----------
if (process.env.ASSEMBLE) {   // put an earlier recording together again
  scenes = fs.readdirSync(work).filter(f => /^s\d\d-.*\.mp4$/.test(f)).sort().map(f => ({ name: f.slice(4, -4), file: path.join(work, f), sec: +execFileSync('ffprobe', ['-v', 'error', '-count_frames', '-select_streams', 'v:0', '-show_entries', 'stream=nb_read_frames', '-of', 'csv=p=0', path.join(work, f)]).toString() / FPS }));
} else {
await p.goto(URL + '?v=video'); await p.evaluate(() => localStorage.clear()); await p.reload(); await dress();
for (let i = 0; i < 40; i++) await frame(50);
// 1. logo and title
await card(`<div class="sg"><b>SG</b>SURPRISEGAMES</div><h1>SUNSET BAY</h1><h2>SAVINGS RUN</h2><p>How to play</p>`);
scene('logo'); await rec(2.8); await endScene();
// 2. straight into the game: the boat to Sunset Bay
await p.tap('#goBtn'); await card(''); await inject(); bot = true; await idle(1.2);
scene('boat'); await rec(6, i => i === 0 && capS('Hold GAS to go', '◀ ▶ to steer', 1)); await rec(6, i => i === 0 && capS('Follow the glowing path', 'It always shows the way', 1)); await cap(''); await endScene();
await ffw(missionOver, 200);
// 3. the pier lights up
scene('pier'); speed = 1.5; await rec(.4, i => i === 0 && capS('The city lights up!', 'Your savings switch it on', 1)); await until(vis('#hGo'), 30); speed = 1; await endScene(); await cap('');
// 4. the grown-up sets it up
scene('setup'); await rec(1.6, i => i === 0 && capS('Now a grown-up joins in')); await tapCut('#hGo', 'goal');
await rec(.5, i => i === 0 && capS('Pick a goal together', 'What are you saving for?')); await typeIn('#gName', 'New bike'); await typeIn('#gAmt', '90'); await rec(.5); await tapCut('#sNext', 'who');
await rec(1, i => i === 0 && capS('Who is playing?', 'and for how many days')); await tapCut('.choice[data-v="family"]', 'days'); await rec(.8); await tapCut('.choice[data-v="30"]', 'code');
await rec(.6, i => i === 0 && capS('The grown-up picks a secret code')); await pinCut('jar'); await cap('');
// 5. the first drop
await rec(2, i => i === 0 && capS('Put real money in a jar', 'then tap')); await cap(''); await tapCut('#dGo', 'lightup1');
await rec(.3, i => i === 0 && capS('Every drop lights up more', '', 1)); speed = 1.5; await until(vis('#eGo'), 30); speed = 1; await endScene(); await cap('');
// 6. a new mission every day
await jumpTo(4);
scene('chase'); await rec(7, i => i === 0 && capS('Every day: a new mission', 'Chase, deliver, fly, find…', 1)); await endScene();
await jumpTo(6);
scene('lamps'); await rec(5.5, i => i === 0 && capS('Drive the lamp van', 'Switch the street lamps back on', 1)); await endScene();
await jumpTo(7); await ffw(async () => p.evaluate(() => __sb.S.alt > 25), 40);
scene('plane'); await rec(6.5, i => i === 0 && capS('Fly the seaplane', 'Collect the sky lanterns', 1)); await endScene();
await jumpTo(3);
scene('bike'); await rec(6.5, i => i === 0 && capS('Grab sparks on the way', 'Find all 3 golden ★ for a bonus', 1)); await cap(''); await endScene();
await ffw(async () => (await missionOver()) && await vis('#aGo')(), 240); await idle(.5);
// 7. the helper job and the code
scene('job'); await rec(2.2, i => i === 0 && capS('Then a real helper job at home')); await tapCut('#aGo', 'pin');
await rec(.6, i => i === 0 && capS('The grown-up checks it', 'and types the secret code')); await cap(''); await pinCut('lightup2');
await rec(.3, i => i === 0 && capS('More of the bay lights up', '', 1)); speed = 1.5; await until(vis('#eGo'), 30); speed = 1; await endScene();
// 8. free driving and the bank
await cap(''); await p.tap('#eGo'); await idle(1);
await p.evaluate(() => { if (__sb.S.mode === 'foot') __sb.dbg.toCar(); const S = __sb.S, st = __sb.dbg.stars.find(s => s.on); if (st) { S.x = st.x; S.z = st.z + 30; S.h = 0; S.v = 0; S.camCut = true; } __sb.dbg.pad.gas = true; });
await idle(1.5);
scene('free'); await rec(4.5, async i => { if (i === 0) await capS('Free drive', 'Find stars to win new rides', 1); if (i === 75) await p.evaluate(() => { __sb.dbg.pad.gas = false; }); }); await cap(''); await endScene();
await p.evaluate(() => __sb.dbg.openGarage()); await idle(.4);
scene('garage'); await rec(4.5, i => i === 0 && capS('Pick a ride in your Garage', 'Win new ones with stars')); await cap(''); await endScene();
await p.evaluate(() => { document.getElementById('garSheet').hidden = true; __sb.dbg.openBank(); }); await idle(.3);
scene('bank'); await rec(4, i => i === 0 && capS('Visit the Savings Bank', 'Watch your savings grow')); await cap(''); await endScene();
// 9. the end
await card(`<div class="sg"><b>SG</b>SURPRISEGAMES</div><h2>ONE DROP A DAY</h2><p>lights up the whole bay.</p><p style="font-size:21px">surprisegames.github.io/sunset</p>`);
scene('end'); await rec(3.5); await endScene();
}
console.log('frames', nFrames, 'errors', errs.join(' | ') || 'none', 'recorded in', Math.round((Date.now() - T0) / 1000), 's');

// a landscape title card for the Etsy video
const lp = await (await b.newContext({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 2 })).newPage();
await lp.goto(URL + 'tests/'); await lp.setContent(`<html><head><style>@font-face{font-family:Anton;src:url(${URL}fonts/Anton-Regular.woff)}@font-face{font-family:DMS;src:url(${URL}fonts/DMSans.woff);font-weight:100 900}body{margin:0}${style}</style></head>
  <body><div id="vcard"><div class="sg"><b>SG</b>SURPRISEGAMES</div><h1>SUNSET BAY</h1><h2>SAVINGS RUN</h2><p>A saving game for phones and tablets</p></div></body></html>`);
await lp.evaluate(() => document.fonts.ready); await lp.waitForTimeout(800); const etsyCard = path.join(work, 'etsy-card.png'); await lp.screenshot({ path: etsyCard });
await lp.evaluate(() => { document.getElementById('vcard').innerHTML = `<div style="position:absolute;left:40px;width:270px;top:0;bottom:0;display:flex;flex-direction:column;justify-content:center;gap:14px;text-align:center;align-items:center"><div class="sg"><b>SG</b></div><h1 style="font-size:54px">SUNSET BAY</h1><h2 style="font-size:30px">SAVINGS RUN</h2></div>
  <div style="position:absolute;right:40px;width:270px;top:0;bottom:0;display:flex;flex-direction:column;justify-content:center;gap:18px;text-align:center"><p style="font-size:24px">Drive, help, explore</p><p style="font-size:24px">One drop a day lights up the bay</p><p style="font-size:18px">Phones and tablets</p></div>`; });
await lp.waitForTimeout(300); const etsyBg = path.join(work, 'etsy-bg.png'); await lp.screenshot({ path: etsyBg });
await b.close();

// ---------- put it together ----------
const ff = a => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...a], { stdio: 'inherit' });
function xfadeChain(inputs, durs, label) {   // cross-fades scene after scene
  let f = '', last = '[0:v]', t = durs[0];
  for (let i = 1; i < inputs.length; i++) { const o = i === inputs.length - 1 ? `[${label}]` : `[x${i}]`; f += `${last}[${i}:v]xfade=transition=fade:duration=${XF}:offset=${(t - XF).toFixed(3)}${o};`; last = o; t += durs[i] - XF; }
  return { f: f.replace(/;$/, ''), len: t };
}
const ins = scenes.map(s => ['-i', s.file]).flat(), durs = scenes.map(s => s.sec);
let x = xfadeChain(scenes, durs, 'out');
const enc1 = crf => ff([...ins, '-filter_complex', x.f, '-map', '[out]', '-an', '-r', String(FPS), '-c:v', 'libx264', '-preset', 'slow', '-crf', String(crf), '-pix_fmt', 'yuv420p', '-movflags', '+faststart', outHow]);
let crf = 22; enc1(crf); while (fs.statSync(outHow).size > 19.5e6 && crf < 30) { crf += 2; enc1(crf); }
ff(['-ss', '3.4', '-i', outHow, '-frames:v', '1', '-q:v', '3', path.join(__dirname, '..', 'how-to-play.jpg')]);
console.log('how-to-play', x.len.toFixed(1), 's, crf', crf, (fs.statSync(outHow).size / 1e6).toFixed(1), 'MB');

// Etsy: 15 s, 1920x1080, title card then the best moments; the phone picture sits on a brand background.
// Still pictures are looped at 30 fps too: at ffmpeg's default 25 fps the overlay drops game frames and every 6th frame repeats.
const pick = [['boat', 1.2, 3.2], ['pier', 1.5, 3], ['chase', 1, 2.6], ['lamps', 1.5, 2.2], ['plane', .8, 2.6], ['lightup2', 1.2, 2.6]];
const ein = ['-framerate', String(FPS), '-loop', '1', '-t', '1.8', '-i', etsyCard, '-framerate', String(FPS), '-loop', '1', '-t', '20', '-i', etsyBg], fs2 = ['[0:v]scale=1920:1080,format=yuv420p[e0];[1:v]scale=1920:1080,format=yuv420p,split=' + pick.length + pick.map((_, i) => `[bg${i}]`).join('')];
pick.forEach(([n, ss, d], i) => { const s = scenes.find(s => s.name === n); ein.push('-ss', String(Math.min(ss, Math.max(0, s.sec - d))), '-t', String(d), '-i', s.file);
  fs2.push(`[${i + 2}:v]scale=-2:1000,pad=iw+12:ih+12:6:6:color=0xffcf3f,setpts=PTS-STARTPTS[fg${i}];[bg${i}][fg${i}]overlay=(W-w)/2:(H-h)/2:shortest=1,format=yuv420p,setpts=PTS-STARTPTS[e${i + 1}]`); });
const ed = [1.8, ...pick.map(q => q[2])]; let f2 = '', last = '[e0]', t = ed[0];
for (let i = 1; i < ed.length; i++) { const o = i === ed.length - 1 ? '[eo]' : `[y${i}]`; f2 += `;${last}[e${i}]xfade=transition=fade:duration=${XF}:offset=${(t - XF).toFixed(3)}${o}`; last = o; t += ed[i] - XF; }
ff([...ein, '-filter_complex', fs2.join(';') + f2, '-map', '[eo]', '-an', '-t', '15', '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', outEtsy]);
console.log('etsy', t.toFixed(1), 's', (fs.statSync(outEtsy).size / 1e6).toFixed(1), 'MB; all done in', Math.round((Date.now() - T0) / 1000), 's');
})();
