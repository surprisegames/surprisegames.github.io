/* Sunset Bay Savings Run: records the "Watch how to play" video from the real game (about 90 s, captions, no sound).
   Server on :8766 in the repo root. node sunset-test/tests/make-video.js <workdir>
   A bot drives with the real controls; long stretches are hidden behind a card and cut out afterwards with ffmpeg. */
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs'), path = require('path');
const work = process.argv[2] || '/tmp/sb-video'; fs.mkdirSync(work, { recursive: true });
const W = 720, H = 1280, URL = 'http://localhost:8766/sunset-test/';
(async () => {
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, recordVideo: { dir: work, size: { width: W, height: H } } });
const T0 = Date.now(); const cuts = []; let cutFrom = null;
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto(URL + '?v=video'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
const style = `#cap{position:fixed;left:28px;right:28px;bottom:28px;z-index:99;background:rgba(22,14,44,.9);border:3px solid #ffcf3f;border-radius:24px;padding:16px 22px;text-align:center;font:400 44px/1.1 Anton,Impact,sans-serif;letter-spacing:.02em;color:#ffcf3f;pointer-events:none}
  #cap.top{bottom:auto;top:330px}#cap small{display:block;font:700 28px/1.3 DMS,sans-serif;letter-spacing:0;color:#fff;margin-top:8px}
  #vcard{position:fixed;inset:0;z-index:98;pointer-events:none;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:24px;text-align:center;background:linear-gradient(180deg,#2a1a5e,#ff5fa2 70%,#ffcf3f);color:#fff;padding:40px}
  #vcard h1{font:400 96px/1 Anton,Impact,sans-serif;color:#ffcf3f;text-shadow:0 6px 0 #2a1240}#vcard h2{font:400 54px/1.05 Anton,Impact,sans-serif;letter-spacing:.04em}#vcard p{font:700 36px/1.35 DMS,sans-serif}
  #tap{position:fixed;width:70px;height:70px;margin:-35px 0 0 -35px;border-radius:50%;background:#ffcf3f99;border:4px solid #fff;z-index:100;pointer-events:none;opacity:0;transition:opacity .25s}
  .vpress{filter:brightness(1.35);transform:scale(.93)}`;
const dress = async () => { await p.addStyleTag({ content: style }); await p.evaluate(() => { const bs = document.querySelector('.brandS'); if (bs) bs.innerHTML = bs.innerHTML.replace(' · TEST BUILD', '');
  clearInterval(window.__pi); window.__pi = setInterval(() => { const pd = window.__sb && __sb.dbg.pad; if (!pd) return; document.getElementById('gasBtn').classList.toggle('vpress', !!pd.gas); document.getElementById('lBtn').classList.toggle('vpress', pd.steer < 0); document.getElementById('rBtn').classList.toggle('vpress', pd.steer > 0); }, 60); }); };
await dress();
const wait = ms => p.waitForTimeout(ms);
const cap = (t, s, top) => p.evaluate(([t, s, top]) => { let c = document.getElementById('cap'); if (!t) { c && c.remove(); return; } if (!c) { c = document.createElement('div'); c.id = 'cap'; document.body.appendChild(c); } c.className = top ? 'top' : ''; c.innerHTML = t + (s ? `<small>${s}</small>` : ''); }, [t, s, !!top]);
const card = h => p.evaluate(h => { let c = document.getElementById('vcard'); if (!h) { c && c.remove(); return; } if (!c) { c = document.createElement('div'); c.id = 'vcard'; document.body.appendChild(c); } c.innerHTML = h; }, h);
const hide = async () => { await card('<h2>…</h2>'); cutFrom = (Date.now() - T0) / 1000 + .3; };
const show = async () => { cuts.push([cutFrom, (Date.now() - T0) / 1000]); cutFrom = null; await card(''); };
const tapAt = async sel => { const bx = await (await p.$(sel)).boundingBox(); await p.evaluate(([x, y]) => { let t = document.getElementById('tap'); if (!t) { t = document.createElement('div'); t.id = 'tap'; document.body.appendChild(t); } t.style.left = x + 'px'; t.style.top = y + 'px'; t.style.opacity = 1; setTimeout(() => t.style.opacity = 0, 500); }, [bx.x + bx.width / 2, bx.y + bx.height / 2]); await wait(400); await p.tap(sel); };
const pin = async () => { for (const k of '1234') { await tapAt(`.pad button[data-k="${k}"]`); await wait(150); } };
const tick = ms => p.waitForTimeout(ms);
const p_ = p;

const inject = async () => {
await p.evaluate(()=>{const {dbg}=window.__sb,{collide,SIZE,PROM,BEACH}=dbg;
 const X0=-2,X1=Math.ceil(BEACH+8),Z0=-80,Z1=SIZE+80,W=X1-X0+1,H=Z1-Z0+1;
 const grid=(r,car,xmin,xmax)=>{const g=new Uint8Array(W*H);for(let z=Z0;z<=Z1;z++)for(let x=X0;x<=X1;x++){if(x<xmin||x>xmax)continue;g[(z-Z0)*W+(x-X0)]=collide(x,z,r,car).hit?0:1;}return g;};
 const carG=grid(2.6,true,3,PROM-2),footG=grid(.8,false,1,BEACH+5);
 const idx=(x,z)=>(Math.round(z)-Z0)*W+(Math.round(x)-X0);
 function path(g,sx,sz,tx,tz){const prev=new Int32Array(W*H).fill(-2),q=new Int32Array(W*H);let h=0,t=0;let s=idx(sx,sz);
  if(!g[s]){let best=-1,bd=1e9;for(let dz=-4;dz<=4;dz++)for(let dx=-4;dx<=4;dx++){const i=idx(sx+dx,sz+dz);if(g[i]&&dx*dx+dz*dz<bd){bd=dx*dx+dz*dz;best=i}}if(best<0)return null;s=best;}
  prev[s]=-1;q[t++]=s;let goal=-1,gd=1e9;
  while(h<t){const c=q[h++],x=c%W+X0,z=((c/W)|0)+Z0;const d=Math.hypot(x-tx,z-tz);if(d<gd){gd=d;goal=c}if(d<1.5)break;
   for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){const n=c+dz*W+dx;if(g[n]&&prev[n]===-2){prev[n]=c;q[t++]=n;}}}
  const out=[];for(let c=goal;c>=0;c=prev[c])out.push([c%W+X0,((c/W)|0)+Z0]);return out.reverse();}
 window.__bot={carG,footG,path};});
};
async function play(maxS){await p.evaluate(()=>{if(!window.__hw){window.__hw=1;window.__hits=0;const o=window.SBFeel.wall;window.SBFeel.wall=(...a)=>{window.__hits++;const S=window.__sb.S,{SIZE,PROM,BEACH,CELL,ROAD}=window.__sb.dbg;(window.__hl=window.__hl||[]).push([S.veh,Math.round(S.x),Math.round(S.z),Math.round(S.v),S.x>PROM?'beach':(S.z<4||S.z>SIZE-4||S.x<4)?'edge':((S.x%CELL)<ROAD+2&&(S.z%CELL)<ROAD+2)?'corner':'street']);return o&&o(...a);};}window.__hits=0;});const t0=Date.now();let lastRep=0,stuckT=Date.now(),lastPos=null,taps=0;
 while(Date.now()-t0<maxS*1000){
  const st=await p.evaluate((rep)=>{const {S,dbg}=window.__sb,B=window.__bot,m=dbg.MS;if(dbg.busy||!m)return{done:true};
   let t=window.__sb.target;if(!t&&m.dog)t=m.dog;if(!t)return{noTarget:true};
   const foot=S.mode==='foot',px=foot?S.px:S.x,pz=foot?S.pz:S.z,d=Math.hypot(t.x-px,t.z-pz);
   // when do we need to be on foot?
   const gm=dbg.M.gm;let wantFoot=false;
   if(m.type==='arrival'&&(m.phase==='walk'||(S.veh==='boat'&&px<dbg.BEACH+14)))wantFoot=true;
   if(m.type==='escort'&&(gm.follow||Math.hypot(gm.x-px,gm.z-pz)<14))wantFoot=true;
   if(m.type==='foot'&&m.phase==='run')wantFoot=true;
   if(wantFoot&&!foot){dbg.pad.steer=0;dbg.pad.gas=false;return{getOut:S.stopping?0:1,x:px,z:pz};}
   if(m.type==='escort'&&gm.follow)t={x:gm.tx,z:gm.tz};
   if(!foot&&(S.veh==='boat'||S.veh==='plane'||(S.veh==='buggy'&&d<30))){const want=Math.atan2(-(t.x-px),-(t.z-pz));let df=want-S.h;df=Math.atan2(Math.sin(df),Math.cos(df));
    dbg.pad.steer=Math.abs(df)<.06?0:(df>0?-1:1);const stopT=m.type==='photo';dbg.pad.gas=stopT&&d<12?(S.v<2.5&&d>5):!(Math.abs(df)>.9&&S.v>7);return{d,x:px,z:pz,v:S.v,type:m.type,veh:S.veh};}
   const g=foot?B.footG:B.carG;const key=foot?'fp':'p';
   if(rep||!B[key]||B.key!==t.x+','+t.z+foot){B[key]=B.path(g,px,pz,t.x,t.z);B.key=t.x+','+t.z+foot;}
   const P=B[key];if(!P||!P.length){dbg.pad.gas=true;return{noPath:1,x:px,z:pz};}
   let ci=0,cd=1e9;P.forEach((q,i)=>{const e=Math.hypot(q[0]-px,q[1]-pz);if(e<cd){cd=e;ci=i}});
   const w=P[Math.min(P.length-1,ci+(foot?3:9))];const h=foot?S.ph:S.h;const want=Math.atan2(-(w[0]-px),-(w[1]-pz));let df=want-h;df=Math.atan2(Math.sin(df),Math.cos(df));
   dbg.pad.steer=Math.abs(df)<(foot?.1:.06)?0:(df>0?-1:1);
   if(foot)dbg.pad.gas=Math.abs(df)<1.2;
   else{const stopType=m.type==='parking'||m.type==='photo'||(m.type==='passenger'&&m.phase==='pick');
    const slow=stopType&&d<(m.type==='parking'?16:12);dbg.pad.gas=slow?(S.v<2.5&&d>(m.type==='parking'?2.2:5)):!(Math.abs(df)>.9&&S.v>9);}
   return{d,x:px,z:pz,v:foot?0:S.v,type:m.type};},Date.now()-lastRep>1500);
  if(Date.now()-lastRep>1500)lastRep=Date.now();
  if(st.done)return{ok:true,secs:(Date.now()-t0)/1000,hits:await p.evaluate(()=>window.__hits),hl:await p.evaluate(()=>{const h=JSON.stringify(window.__hl||[]);window.__hl=[];return h})};
  if(st.getOut){await p.tap('#carBtn');taps++;}
  if(lastPos&&Math.hypot(st.x-lastPos[0],st.z-lastPos[1])>2){stuckT=Date.now();lastPos=[st.x,st.z];}else if(!lastPos)lastPos=[st.x,st.z];
  if(Date.now()-stuckT>12000)return{stuck:true,...st};
  await tick(100);}
 return{timeout:true};}


// every scene is recorded in real time, then sped up (never slowed down) to its length in the video
const segs = [];
const seg = async (sec, fn) => { const a = (Date.now() - T0) / 1000; await fn(); segs.push([a, (Date.now() - T0) / 1000, sec]); };
const cover = async fn => { await card('<h2>…</h2>'); await fn(); await card(''); };   // not in the video

// ---------- the video ----------
await seg(4, async () => { await card(`<h1>SUNSET BAY</h1><h2>SAVINGS RUN</h2><p>How to play</p>`); await wait(4000); });
await seg(3, async () => { await card(''); await cap('Tap Play'); await wait(1200); await tapAt('#goBtn'); await cap(''); });
await cover(async () => { await inject(); await dress(); await wait(500); });
let r = play(150);
await seg(7, async () => { await cap('Hold GAS to go', '◀ ▶ to steer', 1); await wait(7000); });
await seg(5, async () => { await cap('Follow the glowing path', 'It always shows the way', 1); await wait(5000); await cap(''); });
await cover(async () => { await r; await wait(400); });
await seg(6, async () => { await p.waitForSelector('#hGo', { timeout: 90000 }); });   // the first light-up, sped up
await seg(4, async () => { await cap('Now hand the phone to a grown-up'); await wait(3000); await tapAt('#hGo'); });
await seg(5, async () => { await cap('Pick a goal together', 'What are you saving for?'); await wait(800); await p.type('#gName', 'New bike', { delay: 90 }); await p.type('#gAmt', '90', { delay: 120 }); await wait(800); await tapAt('#sNext'); });
await seg(5, async () => { await cap('Who adds the money', 'and for how many days'); await wait(1500); await tapAt('.choice[data-v="family"]'); await wait(1000); await tapAt('.choice[data-v="30"]'); });
await seg(4, async () => { await cap('The grown-up picks a secret code'); await wait(1000); await pin(); await wait(500); });
await seg(4, async () => { await cap('Put real money in a jar', 'then tap'); await wait(2500); await tapAt('#dGo'); await cap(''); });
await seg(6, async () => { await cap('The city lights up!', '', 1); await p.waitForSelector('#eGo', { timeout: 90000 }); await cap(''); });
await seg(3, async () => { await cap('One drop a day', 'Come back tomorrow'); await wait(3000); await cap(''); });
await cover(async () => { await p.tap('#eGo'); await wait(800); await p.evaluate(() => { document.getElementById('skipBtn').click(); }); await wait(1500);
  await p.evaluate(() => { window.__bot.p = null; window.__bot.fp = null; if (window.__sb.S.mode === 'foot') window.__sb.dbg.toCar(); }); });
r = play(170);
await seg(6, async () => { await cap('Every day: a new mission', 'Help your neighbours around the bay', 1); await wait(6000); });
await seg(5, async () => { await cap('Sparks on the path', 'Grab them as you go', 1); await wait(5000); await cap(''); });
await cover(async () => { await r; await p.waitForSelector('#aGo', { timeout: 30000 }); await wait(600); });
await seg(5, async () => { await cap('Then a real helper job at home'); await wait(4000); await tapAt('#aGo'); });
await seg(4, async () => { await cap('The grown-up checks it', 'and types the secret code'); await wait(800); await pin(); await wait(500); await cap(''); });
await seg(5, async () => { await p.waitForSelector('#eGo', { timeout: 90000 }); });
await cover(async () => { await p.tap('#eGo'); await wait(1200); await p.evaluate(() => { if (__sb.S.mode === 'foot') __sb.dbg.toCar(); const S = __sb.S, st = __sb.dbg.stars.find(s => s.on); if (st) { S.x = st.x; S.z = st.z + 30; S.h = 0; S.v = 0; } }); await wait(800); });
await seg(5, async () => { await cap('Free drive', 'Find stars to win new rides', 1); await p.evaluate(() => { __sb.dbg.pad.gas = true; }); await wait(3500); await p.evaluate(() => { __sb.dbg.pad.gas = false; }); await wait(1500); });
await seg(5, async () => { await cap('Visit the Savings Bank', 'Watch your savings grow'); await p.evaluate(() => __sb.dbg.openBank()); await wait(5000); });
await seg(5, async () => { await cap(''); await card(`<h2>ONE DROP A DAY</h2><p>lights up the whole bay.</p><p style="font-size:28px">surprisegames.github.io/sunset</p>`); await wait(5000); });
const vid = p.video(); await ctx.close(); const src = await vid.path(); await b.close();
console.log('segments', JSON.stringify(segs.map(([a, z, t]) => [+a.toFixed(1), +(z - a).toFixed(1), t])), 'errors', errs.join(' | ') || 'none');
const parts = segs.map(([a, z, t], i) => { const k = Math.min(1, t / Math.max(.1, z - a)); return `[0:v]trim=start=${a.toFixed(3)}:end=${z.toFixed(3)},setpts=(PTS-STARTPTS)*${k.toFixed(4)},fps=30[v${i}]`; });
const fc = parts.join(';') + ';' + segs.map((_, i) => `[v${i}]`).join('') + `concat=n=${segs.length}:v=1:a=0[out]`;
const out = path.join(__dirname, '..', 'how-to-play.mp4');
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', src, '-filter_complex', fc, '-map', '[out]', '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', '27', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out]);
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', '1.5', '-i', out, '-frames:v', '1', '-q:v', '4', path.join(__dirname, '..', 'how-to-play.jpg')]);
console.log('video:', out, 'recorded in', (Date.now() - T0) / 1000, 's');
})();
