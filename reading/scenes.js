/* Reading Expedition map backgrounds (Neon Glass). Our own drawings. */
(function(g){
const P={
A:{drag:{sky:['#59c9ff','#b9f0ff'],far:'#6fb4e8',mid:'#3ccf6e',near:'#20a64e',acc:'#ff6b3d',path:'#fff3b0',c:'#ffd23f',egg:['#ff9de2','#a855f7']},
   isl:{sky:['#2fb8ff','#a6ecff'],sea:['#13c3e8','#0a7fd1'],sand:'#ffd98a',grass:'#35d16a',grass2:'#1d9e4c',path:'#ffffff',c:'#ffd23f'},
   mars:{sky:['#4a2bd6','#1a1060'],p1:['#ff7ad9','#b0249b'],p2:['#5ef2ff','#1c7ad6'],mars:['#ff8a3d','#c8361b'],path:'#ffe36a',c:'#ffd23f'}},
B:{drag:{sky:['#120a2e','#2a1050'],far:'#24124a',mid:'#1b0f3c',near:'#120a2a',path:'#ff5fd2',c:'#ff5fd2',c2:'#ffb86b',egg:['#ffb3ec','#ff2fb9']},
   isl:{sky:['#04131f','#062b3a'],sea:['#05384a','#021a26'],sand:'#0f4a55',grass:'#0b6f6a',grass2:'#06413f',path:'#36f1d6',c:'#36f1d6',c2:'#8bf7ff'},
   mars:{sky:['#05060f','#120a26'],p1:['#3a2a8a','#120a3a'],p2:['#0c4a6a','#04172a'],mars:['#ff6a3d','#6a1608'],path:'#ff8a3d',c:'#ff8a3d',c2:'#ffd36a'}},
C:{drag:{sky:['#ffe3ef','#fff6e8'],far:'#f6c6d8',mid:'#a8dcb4',near:'#7cc79a',path:'#ffffff',c:'#e0679b',egg:['#ffd1e6','#c08bff']},
   isl:{sky:['#d9f4ff','#fff4e6'],sea:['#a5e3f2','#6cc3de'],sand:'#fbe2b8',grass:'#9fdc9c',grass2:'#7bc488',path:'#ffffff',c:'#2fa4c7'},
   mars:{sky:['#ffd9c7','#e9d6ff'],p1:['#f7b6d2','#d58ab7'],p2:['#b7e3ff','#8bbce8'],mars:['#ffb08a','#e2775a'],path:'#ffffff',c:'#e2775a'}}};
const OUT={A:'#1b1036',B:null,C:null};
const Y=y=>Math.round(215+(y-150)*0.70);
function pathPts(th){return pathPts0(th).map(([x,y])=>[x,Y(y)])}
function pathPts0(th){ // y from bottom (start) to top (goal)
 return th==='mars'?[[50,560],[120,520],[210,505],[235,440],[150,400],[70,360],[90,300],[190,280],[240,230],[170,190],[120,150]]
 :th==='isl'?[[60,560],[140,535],[220,520],[230,460],[150,430],[70,400],[80,340],[180,320],[235,270],[175,220],[130,175]]
 :[[60,560],[150,545],[225,515],[200,455],[110,435],[60,385],[110,335],[200,315],[230,260],[170,215],[140,170]];}
function sm(pts){let d=`M${pts[0]}`;for(let i=1;i<pts.length;i++){const [x0,y0]=pts[i-1],[x1,y1]=pts[i];const my=(y0+y1)/2;d+=` C${x0},${my} ${x1},${my} ${x1},${y1}`;}return d}
function chest(x,y,s,st,open){const o=OUT[st]||'none',sw=st==='A'?2.2:0;
 const g=st==='B'?`<ellipse cx="${x}" cy="${y+2}" rx="${16*s}" ry="${7*s}" fill="#ffd36a" opacity=".35" filter="url(#bl)"/>`:'';
 return g+`<g transform="translate(${x},${y}) scale(${s})"><ellipse cx="0" cy="9" rx="15" ry="4" fill="#0003"/><rect x="-13" y="-6" width="26" height="15" rx="3" fill="url(#chB)" stroke="${o}" stroke-width="${sw}"/><path d="M-13 -6 Q0 -18 13 -6Z" fill="url(#chT)" stroke="${o}" stroke-width="${sw}"/><rect x="-13" y="-2" width="26" height="3" fill="#ffd36a"/><rect x="-3" y="-4" width="6" height="7" rx="1.5" fill="#fff2a8" stroke="${o}" stroke-width="${sw*0.7}"/></g>`}
function scene(st,th,bg){const p=P[st][th],o=OUT[st],sw=st==='A'?3:0,pts=pathPts(th),d=sm(pts),done=4;
 let s=`<svg class="scene" viewBox="${bg?'0 138 284 404':'0 0 284 624'}" preserveAspectRatio="${bg?'xMidYMid meet':'xMidYMid slice'}"><defs>
 <linearGradient id="sk${st}${th}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.sky[1]}"/><stop offset="1" stop-color="${p.sky[0]}"/></linearGradient>
 <linearGradient id="chB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c8742c"/><stop offset="1" stop-color="#7a3d14"/></linearGradient>
 <linearGradient id="chT" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8964a"/><stop offset="1" stop-color="#a5561e"/></linearGradient>
 <filter id="bl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>
 <filter id="bl2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.5"/></filter>
 <filter id="sh"><feDropShadow dx="0" dy="10" stdDeviation="10" flood-color="#3a2a60" flood-opacity=".18"/></filter>
 <radialGradient id="glo"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
 </defs>`;
 const skyFill=st==='C'?`url(#sk${st}${th})`:`url(#sk${st}${th})`;
 if(th==='mars'){
  s+=`<defs><linearGradient id="mk${st}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.sky[1]}"/><stop offset="1" stop-color="${p.sky[0]}"/></linearGradient>
  <radialGradient id="pa${st}" cx=".35" cy=".3"><stop offset="0" stop-color="${p.p1[0]}"/><stop offset="1" stop-color="${p.p1[1]}"/></radialGradient>
  <radialGradient id="pb${st}" cx=".35" cy=".3"><stop offset="0" stop-color="${p.p2[0]}"/><stop offset="1" stop-color="${p.p2[1]}"/></radialGradient>
  <radialGradient id="pm${st}" cx=".35" cy=".3"><stop offset="0" stop-color="${p.mars[0]}"/><stop offset="1" stop-color="${p.mars[1]}"/></radialGradient></defs>
  <rect x="-300" y="-200" width="884" height="1024" fill="${st==='C'?`url(#sk${st}${th})`:`url(#mk${st})`}"/>`;
  const R=(n)=>{let a=n*9301+49297;return()=>((a=(a*9301+49297)%233280)/233280)};const r=R(7);
  for(let i=0;i<(st==='C'?18:70);i++){s+=`<circle cx="${r()*284}" cy="${r()*624}" r="${r()*1.6+.3}" fill="#fff" opacity="${st==='C'?.7:r()*.8+.2}"/>`}
  if(st==='B')s+=`<ellipse cx="200" cy="200" rx="160" ry="60" fill="#7a3cff" opacity=".25" filter="url(#bl)" transform="rotate(-25 200 200)"/><ellipse cx="60" cy="470" rx="120" ry="40" fill="#ff3d8a" opacity=".18" filter="url(#bl)" transform="rotate(-20 60 470)"/>`;
  s+=`<g filter="${st==='C'?'url(#sh)':''}"><circle cx="40" cy="${Y(455)}" r="34" fill="url(#pa${st})" stroke="${o||'none'}" stroke-width="${sw}"/><ellipse cx="40" cy="${Y(455)}" rx="52" ry="10" fill="none" stroke="${st==='B'?'#a98bff':st==='A'?'#fff':'#fff'}" stroke-width="${st==='A'?4:2}" opacity=".85" transform="rotate(-15 40 ${Y(455)})"/>
  <circle cx="250" cy="${Y(345)}" r="26" fill="url(#pb${st})" stroke="${o||'none'}" stroke-width="${sw}"/>
  <g transform="translate(0,${Y(140)-110})"><circle cx="150" cy="95" r="${st==='C'?62:58}" fill="url(#pm${st})" stroke="${o||'none'}" stroke-width="${sw}"/>
  <circle cx="132" cy="80" r="9" fill="#0002"/><circle cx="170" cy="112" r="6" fill="#0002"/><circle cx="160" cy="70" r="4" fill="#0002"/></g></g>`;
  if(st==='B')s+=`<circle cx="150" cy="${Y(140)-15}" r="70" fill="none" stroke="#ff8a3d" stroke-width="1" opacity=".6"/><circle cx="150" cy="${Y(140)-15}" r="80" fill="none" stroke="#ff8a3d" stroke-width=".6" opacity=".35" stroke-dasharray="3 5"/>`;
 } else if(th==='isl'){
  s+=`<rect x="-300" y="-200" width="884" height="1024" fill="${skyFill}"/><defs><linearGradient id="se${st}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.sea[0]}"/><stop offset="1" stop-color="${p.sea[1]}"/></linearGradient></defs>
  <rect x="-300" y="120" width="884" height="700" fill="url(#se${st})"/>`;
  if(st==='B'){for(let i=0;i<16;i++)s+=`<path d="M${(i*37)%284} ${150+i*29} q10 -4 20 0" stroke="#36f1d6" stroke-width="1" fill="none" opacity=".35"/>`;s+=`<circle cx="230" cy="70" r="22" fill="#e8fbff" opacity=".9"/><circle cx="230" cy="70" r="40" fill="#8bf7ff" opacity=".15" filter="url(#bl)"/>`}
  else {s+=`<circle cx="235" cy="70" r="${st==='A'?26:30}" fill="#fff6c0" ${st==='A'?'stroke="#1b1036" stroke-width="3"':''}/>`;for(let i=0;i<14;i++)s+=`<path d="M${(i*53)%284} ${170+i*31} q8 -5 16 0 q8 5 16 0" stroke="#fff" stroke-width="${st==='A'?2.5:1.6}" fill="none" opacity=".55"/>`}
  const isl=(x,y,rx,ry,palm)=>{let q=`<g ${st==='C'?'filter="url(#sh)"':''}><ellipse cx="${x}" cy="${y+ry*.5}" rx="${rx+8}" ry="${ry*.7}" fill="#ffffff" opacity="${st==='B'?.08:.35}"/>
   <ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${p.sand}" stroke="${o||'none'}" stroke-width="${sw}"/><ellipse cx="${x-3}" cy="${y-ry*.3}" rx="${rx*.72}" ry="${ry*.62}" fill="${p.grass}" stroke="${o||'none'}" stroke-width="${sw*.8}"/><ellipse cx="${x-8}" cy="${y-ry*.45}" rx="${rx*.35}" ry="${ry*.3}" fill="${p.grass2}"/>`;
   if(palm)q+=`<path d="M${x+6} ${y-4} q4 -22 -2 -34" stroke="${st==='B'?'#0b8f86':'#8a5a2b'}" stroke-width="4" fill="none" stroke-linecap="round"/><g fill="${p.grass2}" stroke="${o||'none'}" stroke-width="${sw*.6}"><path d="M${x+4} ${y-38} q-18 -4 -24 8 q12 -10 24 -8Z"/><path d="M${x+4} ${y-38} q18 -6 24 6 q-12 -9 -24 -6Z"/><path d="M${x+4} ${y-38} q-4 -16 8 -20 q-10 10 -8 20Z"/></g>`;
   return q+'</g>'};
  s+=isl(70,Y(560),62,22,1)+isl(220,Y(505),50,19,0)+isl(150,Y(420),66,24,1)+isl(80,Y(350),46,18,0)+isl(215,Y(285),56,20,1)+isl(140,Y(185),74,28,1);
  s+=`<path d="M138 ${Y(160)} l0 -26 l18 7 l-18 7" fill="${st==='B'?'#36f1d6':'#ff4d4d'}" stroke="${o||'none'}" stroke-width="${sw*.7}"/>`;
 } else {
  s+=`<rect x="-300" y="-200" width="884" height="1024" fill="${skyFill}"/>`;
  if(st==='B'){s+=`<circle cx="70" cy="80" r="18" fill="#ffd9f3"/><circle cx="70" cy="80" r="44" fill="#ff5fd2" opacity=".18" filter="url(#bl)"/>`;const r=(i)=>((i*7919)%284);for(let i=0;i<40;i++)s+=`<circle cx="${r(i*13+5)}" cy="${(i*97)%300}" r="${(i%3)*.5+.4}" fill="#fff" opacity=".7"/>`}
  else s+=`<circle cx="70" cy="85" r="${st==='A'?24:34}" fill="#fff4b0" ${st==='A'?'stroke="#1b1036" stroke-width="3"':'opacity=".9"'}/>`;
  if(st!=='B')s+=`<g fill="#fff" opacity="${st==='C'?.8:1}" ${st==='A'?'stroke="#1b1036" stroke-width="2.5"':''}><path d="M180 70 a14 14 0 0 1 26 -6 a12 12 0 0 1 20 10 a10 10 0 0 1 -2 18 h-42 a11 11 0 0 1 -2 -22z"/></g>`;
  s+=`<path d="M-90 260 L60 140 L120 230 L180 120 L250 220 L380 170 L380 624 L-90 624Z" fill="${p.far}" stroke="${o||'none'}" stroke-width="${sw}" ${st==='C'?'opacity=".9"':''}/>`;
  if(st!=='B')s+=`<path d="M60 140 L75 165 L60 160 L48 168Z M180 120 L196 148 L180 142 L166 150Z" fill="#fff" opacity=".9"/>`;
  s+=`<path d="M-90 380 Q60 300 130 350 T380 320 L380 624 L-90 624Z" fill="${p.mid}" stroke="${o||'none'}" stroke-width="${sw}"/>
  <path d="M-90 500 Q80 430 160 480 T380 450 L380 624 L-90 624Z" fill="${p.near}" stroke="${o||'none'}" stroke-width="${sw}"/>`;
  if(st==='B')s+=`<path d="M-90 380 Q60 300 130 350 T380 320" stroke="#ff5fd2" stroke-width="1.2" fill="none" opacity=".6"/><path d="M-90 260 L60 140 L120 230 L180 120 L250 220 L380 170" stroke="#a46bff" stroke-width="1" fill="none" opacity=".6"/>`;
  // trees
  const tr=(x,y,k)=>`<g transform="translate(${x},${y}) scale(${k})"><path d="M0 -30 L13 0 L-13 0Z" fill="${st==='B'?'#2a1660':st==='C'?'#5fb487':'#139a45'}" stroke="${o||'none'}" stroke-width="${sw*.8}"/><rect x="-2" y="0" width="4" height="6" fill="#6a3d1e"/></g>`;
  [[30,520,1],[250,470,1.2],[40,400,.8],[262,350,.8],[24,300,.7]].forEach(a=>s+=tr(...a));
  // egg at goal
  s+=`<defs><radialGradient id="eg${st}" cx=".35" cy=".3"><stop offset="0" stop-color="${p.egg[0]}"/><stop offset="1" stop-color="${p.egg[1]}"/></radialGradient></defs>
  <g transform="translate(0,${Y(170)-150})"><circle cx="140" cy="140" r="${st==='B'?50:36}" fill="${st==='B'?'#ff5fd2':'#fff'}" opacity="${st==='B'?.35:.6}" filter="url(#bl)"/>
  <ellipse cx="140" cy="160" rx="26" ry="7" fill="#0003"/><path d="M140 108 C160 108 168 135 166 148 C164 162 154 166 140 166 C126 166 116 162 114 148 C112 135 120 108 140 108Z" fill="url(#eg${st})" stroke="${o||'none'}" stroke-width="${sw}"/>
  <circle cx="132" cy="130" r="4" fill="#fff" opacity=".7"/><circle cx="150" cy="145" r="5" fill="#fff" opacity=".35"/><path d="M128 120 q4 -6 10 -6" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/></g>`;
 }
 if(bg)return s+'</svg>';
 // path
 const pc=p.path;
 if(st==='A')s+=`<path d="${d}" stroke="#1b1036" stroke-width="13" fill="none" stroke-linecap="round" opacity=".9"/><path d="${d}" stroke="#ffffff70" stroke-width="7" fill="none" stroke-dasharray="1 13" stroke-linecap="round"/>`;
 if(st==='B')s+=`<path d="${d}" stroke="${pc}" stroke-width="1.5" fill="none" opacity=".35" stroke-dasharray="4 6"/>`;
 if(st==='C')s+=`<path d="${d}" stroke="#ffffff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".55" stroke-dasharray="1 12"/>`;
 const dp=sm(pts.slice(0,done+1).concat([[ (pts[done][0]+pts[done+1][0])/2,(pts[done][1]+pts[done+1][1])/2 ]]));
 if(st==='A')s+=`<path d="${dp}" stroke="#ffd23f" stroke-width="9" fill="none" stroke-linecap="round"/><path d="${dp}" stroke="#fff6b0" stroke-width="3" fill="none" stroke-linecap="round" transform="translate(0,-2)"/>`;
 if(st==='B')s+=`<path d="${dp}" stroke="${pc}" stroke-width="10" fill="none" stroke-linecap="round" opacity=".55" filter="url(#bl2)"/><path d="${dp}" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
 if(st==='C')s+=`<path d="${dp}" stroke="${p.c}" stroke-width="6" fill="none" stroke-linecap="round" opacity=".9"/>`;
 pts.forEach(([x,y],i)=>{const isDone=i<=done,last=i===pts.length-1;if(last)return;
  if(i%3===2){s+=chest(x,y-4,st==='A'?1:.9,st);if(isDone)s+=`<text x="${x+11}" y="${y-12}" font-size="11">✅</text>`;return}
  if(st==='A')s+=`<circle cx="${x}" cy="${y}" r="9" fill="${isDone?'#ffd23f':'#fff'}" stroke="#1b1036" stroke-width="3"/>${isDone?`<circle cx="${x-2}" cy="${y-3}" r="2.5" fill="#fff9"/>`:''}`;
  if(st==='B')s+=`<circle cx="${x}" cy="${y}" r="${isDone?6:4}" fill="${isDone?'#fff':'none'}" stroke="${pc}" stroke-width="2"/>${isDone?`<circle cx="${x}" cy="${y}" r="12" fill="${pc}" opacity=".35" filter="url(#bl2)"/>`:''}`;
  if(st==='C')s+=`<circle cx="${x}" cy="${y}" r="7" fill="${isDone?p.c:'#fff'}" ${isDone?'':'opacity=".9"'} filter="url(#sh)"/>`;
 });
 // player marker
 const [mx,my]=[(pts[done][0]+pts[done+1][0])/2,(pts[done][1]+pts[done+1][1])/2];
 const ic=th==='mars'?'🚀':th==='isl'?'⛵':'🐉';
 if(st==='A')s+=`<circle cx="${mx}" cy="${my-6}" r="21" fill="#fff" stroke="#1b1036" stroke-width="3.5"/><text x="${mx}" y="${my+2}" font-size="24" text-anchor="middle">${ic}</text><path d="M${mx-6} ${my+13} l6 9 l6 -9z" fill="#fff" stroke="#1b1036" stroke-width="2.5"/>`;
 if(st==='B')s+=`<circle cx="${mx}" cy="${my-6}" r="26" fill="${pc}" opacity=".35" filter="url(#bl)"/><circle cx="${mx}" cy="${my-6}" r="19" fill="#0a0f1acc" stroke="${pc}" stroke-width="2"/><text x="${mx}" y="${my+2}" font-size="21" text-anchor="middle">${ic}</text>`;
 if(st==='C')s+=`<g filter="url(#sh)"><circle cx="${mx}" cy="${my-6}" r="20" fill="#fff"/></g><text x="${mx}" y="${my+2}" font-size="22" text-anchor="middle">${ic}</text>`;
 // goal label
 const [gx,gy]=pts[pts.length-1];
 const gl=th==='mars'?'MARS':th==='isl'?'TREASURE':'EGG';
 if(st==='A')s+=`<g transform="translate(${gx+44},${gy-6})"><rect x="-30" y="-12" width="60" height="22" rx="8" fill="#ff4d6d" stroke="#1b1036" stroke-width="3"/><text x="0" y="4" font-family="MB" font-size="11" fill="#fff" text-anchor="middle">🎁 GOAL</text></g>`;
 if(st==='B')s+=`<g transform="translate(${gx+48},${gy-4})"><rect x="-32" y="-11" width="64" height="20" rx="10" fill="#ffffff14" stroke="${pc}"/><text x="0" y="3.5" font-size="10" font-weight="800" fill="#fff" text-anchor="middle" letter-spacing="1">🎁 PRIZE</text></g>`;
 if(st==='C')s+=`<g transform="translate(${gx+48},${gy-4})" filter="url(#sh)"><rect x="-32" y="-11" width="64" height="22" rx="11" fill="#fff"/><text x="0" y="4" font-size="11" font-weight="800" fill="#2a2440" text-anchor="middle">🎁 Prize</text></g>`;
 return s+'</svg>'}

g.RQScene={scene:(th)=>scene('B',th,true),pathPts,sm,chest:(x,y,s)=>chest(x,y,s,'B'),P:P.B};
})(window);
