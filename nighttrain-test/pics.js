/* The Night Train · chapter pictures, drawn in ink by lamplight (style A).
   NTPics.get(n) -> { before, after, tx, ty }: two SVG strings (340 x 260) and where to tap (in %). */
(function (root) {
  "use strict";
  let U = 0;
  const INK = "#1a0a05", SEP = "#3a2a22", PAP = "#f3e4c4", VIO = "#5a2a78", LAMP = "#f0b192", COP = "#c0704f";

  function rnd(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  function defs(u, lx, ly, lr) {
    return `<defs>
<filter id="w${u}" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="${u % 50 + 2}"/><feDisplacementMap in="SourceGraphic" scale="2.6"/></filter>
<filter id="v${u}" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.07" numOctaves="2" seed="${u % 50 + 40}"/><feDisplacementMap in="SourceGraphic" scale="2.2"/></filter>
<filter id="n${u}"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="3" seed="7"/><feColorMatrix values="0 0 0 0 .2  0 0 0 0 .12  0 0 0 0 .08  0 0 0 .55 0"/></filter>
<filter id="g${u}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.2"/></filter>
<filter id="b${u}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter>
<pattern id="h${u}" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><line x1="0" y1="0" x2="0" y2="4" stroke="${SEP}" stroke-width=".9"/></pattern>
<pattern id="x${u}" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(-50)"><line x1="0" y1="0" x2="0" y2="4" stroke="${SEP}" stroke-width=".8"/></pattern>
<pattern id="k${u}" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><line x1="0" y1="0" x2="0" y2="5" stroke="#000" stroke-width="1.3" opacity=".5"/></pattern>
<radialGradient id="l${u}" gradientUnits="userSpaceOnUse" cx="${lx}" cy="${ly}" r="${lr}"><stop offset="0" stop-color="${LAMP}" stop-opacity=".55"/><stop offset=".55" stop-color="${COP}" stop-opacity=".16"/><stop offset="1" stop-color="#1c060d" stop-opacity="0"/></radialGradient>
<linearGradient id="p${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6e8cc"/><stop offset=".7" stop-color="#e8d2a8"/><stop offset="1" stop-color="#c9ab7a"/></linearGradient>
<linearGradient id="sky${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14040a"/><stop offset="1" stop-color="#3a1220"/></linearGradient>
<linearGradient id="dawn${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a1424"/><stop offset=".6" stop-color="#c0704f"/><stop offset="1" stop-color="#f0b192"/></linearGradient>
<radialGradient id="vg${u}" cx="50%" cy="50%" r="72%"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".72"/></radialGradient>
</defs>`;
  }
  /* the frame: dark warm room, cross-hatched, a pool of lamplight, then the drawing, then a soft vignette */
  function frame(inner, o) {
    o = o || {};
    const u = (U = U + 1), lx = o.lx == null ? 170 : o.lx, ly = o.ly == null ? 110 : o.ly, lr = o.lr || 210;
    const body = typeof inner === "function" ? inner(u) : inner;
    return `<svg viewBox="0 0 340 260" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${o.label || ""}">${defs(u, lx, ly, lr)}
<rect width="340" height="260" fill="${o.bg || "#241008"}"/><rect width="340" height="260" fill="url(#x${u})" opacity=".3"/>
<rect width="340" height="260" fill="url(#l${u})"/>${body}<rect width="340" height="260" fill="url(#vg${u})" pointer-events="none"/></svg>`;
  }
  const W = (u, s) => `<g filter="url(#w${u})">${s}</g>`;
  /* the same lines twice, slightly apart: a pen sketch */
  const SK = (u, s) => `<g filter="url(#w${u})">${s}</g><g filter="url(#v${u})" opacity=".42" transform="translate(.8 .6)">${s}</g>`;
  const T = (x, y, s, size, col, rot, anchor) => `<text x="${x}" y="${y}" font-family="Caveat,cursive" font-size="${size || 16}" fill="${col || VIO}"${rot ? ` transform="rotate(${rot} ${x} ${y})"` : ""}${anchor ? ` text-anchor="${anchor}"` : ""}>${s}</text>`;

  /* torn paper (or a clean card), drawn at x,y,w,h, rotated; content in local coordinates */
  function paper(u, x, y, w, h, rot, content, o) {
    o = o || {};
    const r = rnd(Math.round(x * 7 + y * 13 + w));
    let d;
    if (o.clean) d = `M0 0H${w}V${h}H0Z`;
    else {
      const pts = [];
      const j = () => (r() - .5) * 4;
      for (let t = 0; t <= w; t += w / 8) pts.push([t, j()]);
      for (let t = h / 6; t <= h; t += h / 6) pts.push([w + j(), t]);
      for (let t = w; t >= 0; t -= w / 8) pts.push([t, h + j()]);
      for (let t = h - h / 6; t > 0; t -= h / 6) pts.push([j(), t]);
      d = "M" + pts.map(p => p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" L") + "Z";
    }
    const fill = o.fill || `url(#p${u})`;
    return `<g transform="translate(${x} ${y}) rotate(${rot || 0} ${w / 2} ${h / 2})">
<path d="${d}" transform="translate(4 6)" fill="#000" opacity=".45" filter="url(#g${u})"/>
<path d="${d}" fill="${fill}"/><path d="${d}" filter="url(#n${u})" opacity=".5"/>${content || ""}</g>`;
  }
  /* violet handwriting: lines of Caveat */
  function hand(lines, x, y, size, col, lh) { return lines.map((l, i) => T(x, y + i * (lh || size * 1.15), l, size, col)).join(""); }
  /* scribbled lines standing for writing too small to read */
  function scribble(u, x, y, w, rows, gap, col) {
    const r = rnd(x * 3 + y * 5 + rows);
    let s = "";
    for (let i = 0; i < rows; i++) {
      let p = `M${x} ${y + i * gap}`, cx = x;
      const end = x + w * (i === rows - 1 ? .6 : .92 + r() * .08);
      while (cx < end) { const n = 6 + r() * 9; p += ` q${(n / 2).toFixed(1)} ${(-2 - r() * 2).toFixed(1)} ${n.toFixed(1)} 0`; cx += n + 3; p += ` m3 0`; }
      s += `<path d="${p}" stroke="${col || SEP}" stroke-width="1" fill="none" opacity=".8"/>`;
    }
    return W(u, s);
  }

  /* ---------- people (silhouettes with lamplit rims) ---------- */
  function conductor(u, x, y, s, o) {
    o = o || {};
    return `<g transform="translate(${x} ${y}) scale(${s})">${W(u, `
<path d="M-34 140 Q-36 60 0 50 Q36 60 34 140Z" fill="#1c0a0e" stroke="${LAMP}" stroke-width=".8" stroke-opacity=".5"/>
<path d="M0 54 L0 140" stroke="#3a1a20" stroke-width="1"/>${[70, 86, 102, 118].map(yy => `<circle cx="5" cy="${yy}" r="2" fill="#c9a25a"/>`).join("")}
<path d="M-7 42 h14 v12 h-14z" fill="#2a1418"/>
<ellipse cx="0" cy="28" rx="13" ry="15" fill="#3a2024"/>
<path d="M-10 33 q5 5 10 1 q5 4 10 -1 q-4 7 -10 4 q-6 3 -10 -4z" fill="#d8d0c8"/>
<path d="M-17 16 q17 -16 34 0 l0 4 h-34z" fill="#1a0a0e" stroke="${LAMP}" stroke-width=".7" stroke-opacity=".6"/><path d="M-19 20 h38 q-2 5 -14 5 h-10 q-12 0 -14 -5z" fill="#2a1216"/><rect x="-5" y="8" width="10" height="5" rx="1" fill="#c9a25a"/>
${o.glove ? `<path d="M26 84 Q46 80 58 72" stroke="#1c0a0e" stroke-width="12" stroke-linecap="round" fill="none"/><ellipse cx="62" cy="70" rx="8" ry="6" fill="#f3ede4"/>` : ""}
${o.cap ? `<path d="M-30 96 q30 -14 60 0 l-4 16 h-52z" fill="#1a0a0e" stroke="${LAMP}" stroke-width=".8"/>` : ""}
${o.watch ? `<path d="M26 84 Q40 84 46 76" stroke="#1c0a0e" stroke-width="11" stroke-linecap="round" fill="none"/><circle cx="50" cy="72" r="8" fill="#c9a25a" stroke="${INK}"/>` : ""}
`)}</g>`;
  }
  function violinist(u, x, y, s, o) {
    o = o || {};
    const play = o.play !== false;
    return `<g transform="translate(${x} ${y}) scale(${s})">${W(u, `
<path d="M-30 140 Q-34 64 0 56 Q34 64 30 140Z" fill="#160810" stroke="${LAMP}" stroke-width=".8" stroke-opacity=".5"/>
<path d="M-5 44 h10 v14 h-10z" fill="#2a1418"/>
<ellipse cx="0" cy="30" rx="12" ry="14" fill="#3a2024"/>
<path d="M-12 26 q2 -16 13 -16 q12 0 12 16 q-4 -8 -12 -9 q-8 1 -13 9z" fill="#cfc6c0"/><circle cx="-9" cy="16" r="7" fill="#cfc6c0"/>
${play ? `<g transform="rotate(-24 18 62)"><ellipse cx="18" cy="62" rx="16" ry="8.5" fill="#6b3018" stroke="${INK}"/><rect x="32" y="60" width="30" height="3.6" fill="${INK}"/><circle cx="64" cy="61.8" r="3" fill="${INK}"/></g>
<path d="M4 96 L70 34" stroke="#e8dccc" stroke-width="1.6"/><path d="M24 80 Q32 76 38 70" stroke="#160810" stroke-width="9" stroke-linecap="round" fill="none"/>`
        : `<path d="M-26 116 q26 10 52 0" stroke="#6b3018" stroke-width="9" fill="none"/><path d="M-30 124 L34 104" stroke="#e8dccc" stroke-width="1.4"/>`}`)}</g>`;
  }
  function cartographer(u, x, y, s, o) {
    o = o || {};
    return `<g transform="translate(${x} ${y}) scale(${s})">${W(u, `
<path d="M-36 140 Q-38 62 0 54 Q38 62 36 140Z" fill="#2a1a12"/><path d="M-36 140 Q-38 62 0 54 Q38 62 36 140Z" fill="url(#h${u})" opacity=".7"/>
<path d="M-36 140 Q-38 62 0 54 Q38 62 36 140Z" fill="none" stroke="${LAMP}" stroke-width=".8" stroke-opacity=".5"/>
<path d="M-6 42 h12 v13 h-12z" fill="#2a1418"/>
<ellipse cx="0" cy="28" rx="13" ry="15" fill="#3a2024"/><path d="M-13 22 q13 -14 26 0 q-2 -12 -13 -12 q-11 0 -13 12z" fill="#5a4030"/>
<circle cx="-5" cy="28" r="4.2" fill="none" stroke="${LAMP}" stroke-width="1.3"/><circle cx="6" cy="28" r="4.2" fill="none" stroke="${LAMP}" stroke-width="1.3"/><path d="M-1 28 h3" stroke="${LAMP}" stroke-width="1"/>
${o.maps ? `<g transform="rotate(-30 30 90)"><rect x="14" y="84" width="58" height="11" rx="5" fill="#e8d2a8" stroke="${INK}"/><rect x="18" y="96" width="50" height="10" rx="5" fill="#d8c090" stroke="${INK}"/></g>` : ""}`)}</g>`;
  }
  /* ---------- places ---------- */
  function windowNight(u, x, y, w, h, o) {
    o = o || {};
    const sky = o.dawn ? `url(#dawn${u})` : `url(#sky${u})`;
    const st = o.dawn ? "" : [[.15, .2], [.4, .12], [.62, .3], [.8, .16], [.3, .38]].map(([a, b]) => `<circle cx="${x + a * w}" cy="${y + b * h}" r="1.2" fill="#f8e6dc" opacity=".8"/>`).join("");
    return `<g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${sky}"/>${st}
${o.moon !== false && !o.dawn ? `<circle cx="${x + w * .78}" cy="${y + h * .28}" r="${Math.min(w, h) * .09}" fill="#f8e6dc"/>` : ""}
${o.sun ? `<circle cx="${x + w * .72}" cy="${y + h * .62}" r="${h * .14}" fill="#f8e6dc" opacity=".9"/>` : ""}
<g clip-path="inset(0)">${o.scene || `<path d="M${x} ${y + h * .8} L${x + w * .2} ${y + h * .62} L${x + w * .38} ${y + h * .72} L${x + w * .6} ${y + h * .56} L${x + w * .8} ${y + h * .7} L${x + w} ${y + h * .6} V${y + h} H${x}Z" fill="#14040a"/>`}</g>
${W(u, `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="none" stroke="#5a3020" stroke-width="7"/><rect x="${x - 4}" y="${y + h - 2}" width="${w + 8}" height="9" rx="3" fill="#6b3a24"/>`)}</g>`;
  }
  function seats(u) {
    return W(u, `<rect x="-6" y="150" width="70" height="120" rx="10" fill="#7a1f30"/><rect x="-6" y="150" width="70" height="120" fill="url(#h${u})" opacity=".35"/>
<rect x="276" y="150" width="70" height="120" rx="10" fill="#7a1f30"/><rect x="276" y="150" width="70" height="120" fill="url(#h${u})" opacity=".35"/>`);
  }
  function table(u, x, y, w) {
    return W(u, `<rect x="${x}" y="${y}" width="${w}" height="12" rx="3" fill="#6b3a24" stroke="${INK}"/><rect x="${x + w / 2 - 4}" y="${y + 12}" width="8" height="${260 - y}" fill="#4a2414"/>`);
  }
  function lampShade(u, x, y) {
    return `<ellipse cx="${x}" cy="${y + 20}" rx="60" ry="40" fill="${LAMP}" opacity=".35" filter="url(#b${u})"/>` + W(u, `<path d="M${x} ${y - 30} V${y}" stroke="${INK}" stroke-width="2"/><path d="M${x - 16} ${y + 14} L${x - 8} ${y} H${x + 8} L${x + 16} ${y + 14}Z" fill="${COP}" stroke="${INK}"/>`);
  }
  function cup(u, x, y, steam) {
    return W(u, `<ellipse cx="${x}" cy="${y + 12}" rx="22" ry="6" fill="#e8dccc" stroke="${INK}"/><path d="M${x - 12} ${y - 6} h24 l-3 16 h-18z" fill="#f3ede4" stroke="${INK}"/><path d="M${x + 12} ${y - 2} q9 0 6 7 q-2 3 -7 3" stroke="${INK}" fill="none" stroke-width="1.6"/>`) +
      (steam ? W(u, `<g stroke="#f8e6dc" stroke-width="1.5" fill="none" opacity=".7"><path d="M${x - 5} ${y - 10} q-5 -9 1 -16 q6 -7 0 -14"/><path d="M${x + 5} ${y - 10} q-5 -9 1 -16 q6 -7 0 -14"/></g>`) : "");
  }
  function envelope(u, x, y, w, rot, o) {
    o = o || {};
    const h = w * .62;
    return `<g transform="translate(${x} ${y}) rotate(${rot || 0})">${W(u, `<rect x="${-w / 2 + 4}" y="${-h / 2 + 6}" width="${w}" height="${h}" fill="#000" opacity=".4" filter="url(#g${u})"/><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" fill="#efe2c8" stroke="${SEP}"/>
<path d="M${-w / 2} ${-h / 2} L0 ${h * .12} L${w / 2} ${-h / 2}" fill="none" stroke="${SEP}" stroke-width="1.2"/>${o.seal !== false ? `<circle cx="0" cy="${h * .1}" r="${w * .07}" fill="${VIO}"/>` : ""}`)}${o.text ? T(0, h * .36, o.text, w * .11, VIO, 0, "middle") : ""}</g>`;
  }
  function ticketCard(u, x, y, w, rot, o) {
    o = o || {};
    const h = w * .46;
    const holes = (o.holes || []).map(([a, b]) => `<circle cx="${w * a}" cy="${h * b}" r="${w * .03}" fill="#241008"/>`).join("");
    return paper(u, x, y, w, h, rot, `
<path d="M${w * .7} 4 V${h - 4}" stroke="${SEP}" stroke-dasharray="3 3"/>
<text x="${w * .06}" y="${h * .26}" font-family="Playfair Display,serif" font-size="${w * .07}" fill="${SEP}" letter-spacing="1">NIGHT TRAIN</text>
<text x="${w * .06}" y="${h * .44}" font-family="Inter,sans-serif" font-size="${w * .042}" fill="${SEP}">${o.from || "PARIS EST"} · CARRIAGE 4</text>
<text x="${w * .76}" y="${h * .3}" font-family="Inter,sans-serif" font-size="${w * .04}" fill="${SEP}">SEAT</text><text x="${w * .76}" y="${h * .58}" font-family="Playfair Display,serif" font-size="${w * .11}" fill="${SEP}">4B</text>
${o.ink ? T(w * .06, h * .8, o.ink, w * .075, VIO, -2) : ""}${holes}`, { clean: true, fill: "#efe0c0" });
  }
  function key(u, x, y, s, rot) {
    return `<g transform="translate(${x} ${y}) rotate(${rot || 0}) scale(${s || 1})">${W(u, `<circle cx="0" cy="0" r="9" fill="none" stroke="#c9a25a" stroke-width="4"/><path d="M9 0 H42 M34 0 v7 M40 0 v6" stroke="#c9a25a" stroke-width="4" stroke-linecap="round"/>`)}<circle cx="-3" cy="-4" r="2" fill="#fff6" /></g>`;
  }
  function musicBox(u, x, y, o) {
    o = o || {};
    const lid = o.open ? `<path d="M${x - 50} ${y - 6} L${x - 46} ${y - 64} H${x + 46} L${x + 50} ${y - 6}Z" fill="#4a2010" stroke="${INK}"/><path d="M${x - 40} ${y - 14} L${x - 37} ${y - 56} H${x + 37} L${x + 40} ${y - 14}Z" fill="#7a3a24" opacity=".6"/>`
      : `<path d="M${x - 52} ${y - 6} h104 v-14 h-104z" fill="#5a2814" stroke="${INK}"/><path d="M${x - 30} ${y - 13} h40 m-36 -0 v-3 h10 v3 m6 0 v-4 h14 v4" stroke="#c9a25a" stroke-width="2" fill="none"/><circle cx="${x - 22}" cy="${y - 11}" r="2" fill="#c9a25a"/><circle cx="${x + 6}" cy="${y - 11}" r="2" fill="#c9a25a"/>`;
    const inside = o.open ? `<rect x="${x - 44}" y="${y - 4}" width="88" height="16" fill="#2a1008"/><rect x="${x - 32}" y="${y}" width="48" height="8" rx="4" fill="#c9a25a"/>${[0, 1, 2, 3, 4, 5, 6].map(i => `<path d="M${x + 20 + i * 3} ${y - 2} v12" stroke="#d8d0c0" stroke-width="1.4"/>`).join("")}` : "";
    return W(u, `${o.open ? lid : ""}<rect x="${x - 52}" y="${y - 6}" width="104" height="48" rx="3" fill="#6b3018" stroke="${INK}"/><rect x="${x - 52}" y="${y - 6}" width="104" height="48" fill="url(#h${u})" opacity=".45"/>${inside}<path d="M${x - 52} ${y + 6} h104" stroke="${INK}" stroke-width=".8"/>${o.open ? "" : lid}
<path d="M${x + 52} ${y + 14} h4 v12 h-4" fill="#c9a25a"/><circle cx="${x + 54}" cy="${y + 20}" r="1.6" fill="${INK}"/>`);
  }
  function stationSketch(u, ink) {
    ink = ink || SEP;
    const L = `<path d="M54 74 Q110 20 166 74" stroke-width="1.7"/><path d="M54 74 Q110 30 166 74" stroke-width=".8"/>
${[62, 74, 86, 98, 122, 134, 146, 158].map(x => `<path d="M${x} ${(74 - Math.sqrt(Math.max(0, 3136 - (x - 110) ** 2)) * .85 + 2).toFixed(1)} V140" stroke-width=".8"/>`).join("")}
<path d="M54 74 Q110 26 166 74 L166 82 Q110 40 54 82Z" fill="url(#h${u})" stroke="none"/>
<path d="M14 140 V92 H54 V140 M166 140 V92 H206 V140" stroke-width="1.5"/><path d="M14 92 L34 80 L54 92 M166 92 L186 80 L206 92" stroke-width="1.3"/>
${[20, 38, 172, 190].map(x => `<path d="M${x} 136 V112 q7 -10 14 0 V136" stroke-width="1"/><path d="M${x} 136 V112 q7 -10 14 0 V136Z" fill="url(#h${u})" stroke="none"/>`).join("")}
<rect x="96" y="2" width="28" height="78" stroke-width="1.6"/><path d="M92 2 H128" stroke-width="1.6"/><path d="M96 2 L110 -22 L124 2" stroke-width="1.5"/><path d="M110 -22 V-30 M106 -27 H114" stroke-width="1.1"/>
<circle cx="110" cy="26" r="11" stroke-width="1.6" fill="${PAP}"/>${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return `<path d="M${(110 + 9.5 * Math.sin(a)).toFixed(1)} ${(26 - 9.5 * Math.cos(a)).toFixed(1)} L${(110 + 11 * Math.sin(a)).toFixed(1)} ${(26 - 11 * Math.cos(a)).toFixed(1)}" stroke-width="1"/>`; }).join("")}
<path d="M110 26 L109 17.5 M110 26 L104.5 23" stroke-width="1.6"/><rect x="96" y="2" width="28" height="78" fill="url(#h${u})" stroke="none" opacity=".45"/>
<path d="M0 140 H220" stroke-width="1.7"/><path d="M78 140 L48 196 M142 140 L172 196 M98 140 L90 196 M122 140 L130 196" stroke-width="1"/>
<path d="M36 186 H184 M50 166 H170 M62 152 H158" stroke-width=".7" opacity=".7"/>
<path d="M86 140 V116 Q110 100 134 116 V140" fill="#2a1e18" opacity=".85" stroke-width="1"/>
<g fill="${ink}" stroke-width="1"><path d="M150 176 v-20 q4 -8 8 0 v20"/><circle cx="154" cy="152" r="3.6"/></g>
<g opacity=".5" stroke-width=".8"><path d="M0 150 q30 -6 60 0 t60 0 t60 0 t40 0"/></g>`;
    return `<g stroke="${ink}" fill="none" stroke-linecap="round" stroke-linejoin="round">${SK(u, L)}</g>`;
  }
  function mapLines(u, w, h, o) {
    o = o || {};
    const r = rnd(w + h);
    let s = `<path d="M${w * .05} ${h * .3} C${w * .3} ${h * .2} ${w * .35} ${h * .55} ${w * .6} ${h * .5} S${w * .9} ${h * .7} ${w * .96} ${h * .62}" stroke="#4a6a8a" stroke-width="2" fill="none"/>`;
    s += [0, 1, 2, 3, 4].map(i => { const x = w * (.12 + i * .17), y = h * (.68 + r() * .12); return `<path d="M${x - 14} ${y + 6} l14 -14 l14 14" stroke="${SEP}" fill="none"/><path d="M${x - 6} ${y - 1} l6 -6 l6 6" stroke="${SEP}" fill="none" opacity=".6"/>`; }).join("");
    s += `<path d="M${w * .04} ${h * .86} L${w * .3} ${h * .48} L${w * .55} ${h * .42} L${w * .95} ${h * .2}" stroke="${INK}" stroke-width="1.6" stroke-dasharray="6 3" fill="none"/>`;
    s += [[.3, .48], [.55, .42], [.95, .2]].map(([a, b]) => `<circle cx="${w * a}" cy="${h * b}" r="3" fill="${INK}"/>`).join("");
    if (o.city) {
      const [cx, cy] = o.city;
      s += `<g transform="translate(${w * cx} ${h * cy})" stroke="${SEP}" fill="none"><path d="M-12 8 V-2 h5 v-8 h4 v8 h6 v-12 l3 -4 l3 4 v12 h5 v10z" fill="#d8c090"/><circle r="17" stroke-dasharray="2 3" stroke="${o.cityCol || SEP}"/></g>`;
    }
    return SK(u, s);
  }
  function tapRing(x, y) { return `<g class="ntTap" pointer-events="none"><circle cx="${x}" cy="${y}" r="18" fill="none" stroke="#f8e6dc" stroke-width="2.4"/><circle cx="${x}" cy="${y}" r="30" fill="none" stroke="#f8e6dc" stroke-width="1.4" opacity=".5"/></g>`; }

  /* ---------- the thirty chapters: [before, after, tapX, tapY] ---------- */
  const P = {};
  P[1] = [frame(u => `<rect x="0" y="0" width="340" height="260" fill="#1c0a0e" opacity=".5"/>
${SK(u, `<path d="M-10 70 Q170 -20 350 70" stroke="${LAMP}" stroke-width="1.6" fill="none" opacity=".7"/>${[30, 80, 130, 210, 260, 310].map(x => `<path d="M${x} ${70 - Math.sin((x + 10) / 360 * Math.PI) * 80 + 6} V140" stroke="${LAMP}" stroke-width=".8" opacity=".5"/>`).join("")}`)}
${W(u, `<circle cx="60" cy="54" r="20" fill="${PAP}" stroke="${INK}" stroke-width="2"/><path d="M60 54 L59 41 M60 54 L69 57" stroke="${INK}" stroke-width="2"/><path d="M60 34 V18" stroke="${INK}" stroke-width="2"/>
<rect x="110" y="96" width="240" height="120" rx="8" fill="#5e1525" stroke="${INK}" stroke-width="2"/><rect x="110" y="96" width="240" height="120" fill="url(#h${u})" opacity=".35"/>
${[130, 250].map(x => `<rect x="${x}" y="114" width="54" height="40" rx="5" fill="${LAMP}" opacity=".85" stroke="${INK}"/>`).join("")}
<rect x="196" y="110" width="40" height="100" rx="3" fill="${LAMP}" opacity=".9" stroke="${INK}" stroke-width="2"/><text x="216" y="104" text-anchor="middle" font-family="Playfair Display,serif" font-size="14" fill="${LAMP}">4</text>
<rect x="0" y="214" width="340" height="46" fill="#2a1610"/><path d="M0 214 H340" stroke="${INK}" stroke-width="2"/>`)}
<ellipse cx="216" cy="160" rx="70" ry="60" fill="${LAMP}" opacity=".25" filter="url(#b${u})"/>
${conductor(u, 150, 92, .9, { glove: true })}
${ticketCard(u, 230, 196, 96, -8, {})}`, { lx: 216, ly: 150 }),
  frame(u => ticketCard(u, 40, 46, 260, -4, { ink: "Carriage 4. Do not be late.", holes: [[.84, .78]] }) + T(250, 226, "click", 22, "#f8e6dc", -8), { lx: 170, ly: 120 }), 84, 84];

  P[2] = [frame(u => windowNight(u, 60, 18, 220, 80) + W(u, `<rect x="10" y="98" width="320" height="80" rx="16" fill="#7a1f30"/><rect x="10" y="98" width="320" height="80" fill="url(#h${u})" opacity=".3"/><rect x="10" y="166" width="320" height="94" rx="8" fill="#5e1525"/>
<rect x="148" y="104" width="44" height="18" rx="3" fill="#c9a25a" stroke="${INK}"/>`) + `<text x="170" y="118" text-anchor="middle" font-family="Inter,sans-serif" font-weight="700" font-size="12" fill="#2a0a14">4B</text>` +
    W(u, `<path d="M40 176 C70 136 170 128 240 140 C280 148 300 160 306 182 L296 210 C220 196 120 202 52 214 Z" fill="#4a3c36" stroke="${INK}" stroke-width="1.6"/><path d="M40 176 C70 136 170 128 240 140 C280 148 300 160 306 182 L296 210 C220 196 120 202 52 214 Z" fill="url(#x${u})" opacity=".55"/>
<path d="M70 182 C120 166 200 166 270 178" stroke="#2a1e18" stroke-width="2.4" fill="none"/><path d="M150 150 l10 40" stroke="#2a1e18" stroke-width="1.6"/>${[164, 178].map(y => `<circle cx="158" cy="${y}" r="3.4" fill="#6a5a4a" stroke="${INK}"/>`).join("")}
<path d="M196 170 h54 v30 h-54z" fill="#3a2e28" stroke="${INK}"/><path d="M198 174 q26 6 50 0" stroke="#8a7a6a" stroke-dasharray="3 3" fill="none"/>`) +
    paper(u, 210, 150, 34, 26, -14, `<path d="M6 8 h20 M6 14 h14" stroke="${SEP}" stroke-width=".8"/>`) +
    W(u, `<path d="M196 182 h54 v20 h-54z" fill="#3a2e28"/>`), { lx: 220, ly: 150 }),
  frame(u => `<rect width="340" height="260" fill="#2c2420" opacity=".8"/><rect width="340" height="260" fill="url(#h${u})" opacity=".35"/>` +
    paper(u, 62, 22, 220, 196, -4, stationSketch(u) + W(u, `<circle cx="138" cy="56" r="12" fill="none" stroke="${VIO}" stroke-width="1.6" opacity=".8"/><path d="M132 50 l12 12 M144 50 l-12 12" stroke="${VIO}" stroke-width="3.2" stroke-linecap="round"/>`) + T(152, 44, "11:55", 16, VIO, -6) + T(12, 190, "not on any timetable", 15, "#6a5040") , {}) +
    W(u, `<path d="M20 214 Q170 196 320 214 L330 270 L10 270Z" fill="#3a2e28"/><path d="M20 214 Q170 196 320 214 L330 270 L10 270Z" fill="url(#x${u})" opacity=".55"/><path d="M28 222 Q170 205 312 222" stroke="#8a7a6a" stroke-width="1.3" stroke-dasharray="5 4" fill="none"/>`), { lx: 170, ly: 110 }), 66, 62];

  function door7(u, o) {
    o = o || {};
    const silh = o.empty ? "" : `<g fill="#2a0a14" opacity=".8" filter="url(#g${u})"><ellipse cx="160" cy="84" rx="10" ry="12"/><circle cx="152" cy="74" r="6"/><path d="M155 94 h10 v8 h-10z"/><path d="M132 146 Q132 106 160 100 Q188 104 190 146Z"/><g transform="rotate(-28 182 102)"><ellipse cx="182" cy="102" rx="15" ry="8"/><rect x="194" y="100" width="26" height="3.4"/></g><path d="M176 128 L230 70" stroke="#2a0a14" stroke-width="2.4"/></g>`;
    return `<path d="M0 0 L70 40 L70 220 L0 260Z" fill="#3a1a10"/><path d="M0 0 L70 40 L70 220 L0 260Z" fill="url(#h${u})" opacity=".5"/>
<path d="M10 30 L56 54 L56 120 L10 104Z" fill="#06020a"/><circle cx="34" cy="70" r="5" fill="#f8e6dc" opacity=".8"/>
${W(u, `<path d="M4 22 Q22 70 8 120 L0 120 L0 20Z" fill="#7a1f30"/>`)}
<path d="M340 0 L280 40 L280 220 L340 260Z" fill="#3a1a10"/><path d="M340 0 L280 40 L280 220 L340 260Z" fill="url(#x${u})" opacity=".45"/>
<ellipse cx="170" cy="14" rx="40" ry="10" fill="${LAMP}" opacity=".5" filter="url(#b${u})"/>
<path d="M70 220 L280 220 L340 260 L0 260Z" fill="#4a1424"/><path d="M150 220 L190 220 L230 260 L110 260Z" fill="#7a1f30" opacity=".6"/>
${W(u, `<rect x="90" y="30" width="160" height="186" rx="4" fill="#5a3020" stroke="${INK}" stroke-width="3"/><rect x="90" y="30" width="160" height="186" fill="url(#h${u})" opacity=".4"/>
<rect x="108" y="48" width="124" height="96" rx="3" fill="${LAMP}" opacity=".8"/><rect x="108" y="48" width="124" height="96" filter="url(#n${u})" opacity=".6"/>`)}${silh}
${W(u, `<rect x="108" y="48" width="124" height="96" rx="3" fill="none" stroke="${INK}" stroke-width="3"/><rect x="156" y="156" width="28" height="22" rx="2" fill="#b08a40" stroke="#5a4010"/><rect x="228" y="150" width="7" height="40" rx="3" fill="#b08a40"/>`)}
<text x="170" y="172" text-anchor="middle" font-family="Playfair Display,serif" font-size="14" fill="#2a0a14">7</text>
${o.notes ? `<g font-family="Playfair Display,serif" fill="${LAMP}">${W(u, `<text x="252" y="64" font-size="22" opacity=".75">♪</text><text x="266" y="110" font-size="16" opacity=".5">♫</text><text x="56" y="160" font-size="18" opacity=".45">♪</text>`)}</g>` : ""}`;
  }
  function emptyCompartment(u, o) {
    o = o || {};
    return windowNight(u, 70, 24, 200, 110, o.win || {}) + seats(u) +
      `<ellipse cx="310" cy="200" rx="26" ry="16" fill="${LAMP}" opacity=".22"/>` + table(u, 120, 150, 100) + (o.extra || "");
  }
  P[3] = [frame(u => door7(u, { notes: true }), { lx: 170, ly: 90 }),
  frame(u => emptyCompartment(u, { extra: cup(u, 170, 140, true) + W(u, `<path d="M196 130 q36 3 64 -2" stroke="#fff" stroke-width="1.2" fill="none"/>`) + `<ellipse cx="300" cy="196" rx="34" ry="18" fill="${LAMP}" opacity=".3" filter="url(#b${u})"/>` }), { lx: 170, ly: 120 }), 50, 45];

  P[4] = [frame(u => lampShade(u, 210, 40) + W(u, `<path d="M0 170 H340 V260 H0Z" fill="#efe2cf"/><path d="M0 170 H340" stroke="${INK}" stroke-width="2"/><path d="M0 182 H340" stroke="#c9b8a0"/>`) +
    paper(u, 150, 176, 80, 46, 6, "", { fill: "#f8f2e6" }) + cup(u, 90, 166, false) + cartographer(u, 290, 70, .9, {}) +
    W(u, `<path d="M234 192 l18 -6" stroke="${SEP}" stroke-width="3" stroke-linecap="round"/>`), { lx: 200, ly: 140 }),
  frame(u => paper(u, 34, 30, 272, 196, -3, mapLines(u, 272, 196, { city: [.5, .58], cityCol: "#8a6a50" }) + `<ellipse cx="136" cy="134" rx="30" ry="12" fill="#a08060" opacity=".35" filter="url(#g${u})"/>`, { fill: "#f8f2e6" }), {}), 56, 76];

  P[5] = [frame(u => `<rect width="340" height="260" fill="#3a1a10"/><rect width="340" height="260" fill="url(#h${u})" opacity=".4"/>` +
    lampShade(u, 170, 20) + W(u, `<rect x="90" y="40" width="160" height="120" fill="#c9a25a" stroke="${INK}" stroke-width="3"/><rect x="98" y="48" width="144" height="104" fill="#e8d6b0"/>`) +
    scribble(u, 104, 66, 128, 8, 10, SEP) + `<rect x="98" y="48" width="144" height="104" fill="#fff" opacity=".12"/>` +
    envelope(u, 90, 210, 120, -8, { text: "" }) + paper(u, 160, 180, 150, 64, 4, hand(["The train you are on is the", "one she never got off.", "Look at the old timetable."], 10, 18, 12.5, VIO), {}), { lx: 170, ly: 90 }),
  frame(u => paper(u, 30, 22, 280, 210, -2, (() => {
    const st = ["PARIS EST", "BRUXELLES", "AMSTERDAM", "BERLIN", "PRAHA", "…", "SEVILLA", "GRANADA", "— — —", "PORTO", "LISBOA"];
    return st.map((s, i) => `<text x="20" y="${30 + i * 16}" font-family="Inter,sans-serif" font-size="11" fill="${SEP}" letter-spacing="1">${s}</text><text x="200" y="${30 + i * 16}" font-family="Inter,sans-serif" font-size="11" fill="${SEP}">${["23:00", "00:45", "03:10", "07:55", "11:20", "", "18:40", "21:05", "23:55", "06:30", "09:10"][i]}</text>`).join("") +
      W(u, `<path d="M14 156 L260 146 M16 150 L258 154 M20 160 L250 141" stroke="${INK}" stroke-width="3"/><path d="M120 146 l6 10 l6 -9 l5 8" stroke="#5a4030" fill="none"/>`);
  })(), { clean: true, fill: "#efe2c0" }) + W(u, `<rect x="24" y="16" width="292" height="222" fill="none" stroke="#c9a25a" stroke-width="6"/>`), {}), 50, 30];

  P[6] = [frame(u => windowNight(u, 30, 20, 280, 120, { scene: `<path d="M30 120 L80 70 L120 100 L170 50 L220 96 L260 64 L310 110 V140 H30Z" fill="#14040a"/>` }) +
    W(u, `<rect x="0" y="180" width="340" height="80" fill="#4a1424"/>`) + lampShade(u, 80, 30) + violinist(u, 150, 70, 1.15, {}) +
    W(u, `<g font-family="Playfair Display,serif" fill="${LAMP}"><text x="250" y="90" font-size="24">♪</text><text x="270" y="130" font-size="18" opacity=".6">♫</text></g>`), { lx: 150, ly: 120 }),
  frame(u => windowNight(u, 30, 20, 280, 120, { scene: `<path d="M30 120 L80 70 L120 100 L170 50 L220 96 L260 64 L310 110 V140 H30Z" fill="#14040a"/>` }) +
    W(u, `<rect x="0" y="180" width="340" height="80" fill="#4a1424"/>`) + violinist(u, 150, 80, 1.1, { play: false }) + T(200, 210, "one, two, three…", 22, "#f8e6dc", -4), { lx: 150, ly: 130 }), 52, 55];

  P[7] = [frame(u => W(u, `<path d="M0 150 H340 V260 H0Z" fill="#efe2cf"/><path d="M0 150 H340" stroke="${INK}" stroke-width="2"/>`) + lampShade(u, 120, 20) +
    W(u, `<g transform="rotate(-6 130 180)"><ellipse cx="130" cy="192" rx="40" ry="11" fill="#e8dccc" stroke="${INK}"/></g>`) + paper(u, 104, 180, 40, 14, -8, "", { fill: "#f3e8f4" }) + cup(u, 132, 176, true) +
    W(u, `<rect x="210" y="40" width="110" height="140" fill="#e8e0d0" stroke="${INK}"/><path d="M216 56 h96 M216 66 h70 M216 76 h90 M216 92 h40 v30 h-40z M264 92 h48 M264 102 h44 M264 112 h48" stroke="${SEP}" stroke-width="1"/><circle cx="262" cy="70" r="4" fill="${INK}"/>`) +
    `<text x="216" y="52" font-family="Playfair Display,serif" font-size="9" fill="${SEP}">THE EVENING POST</text>`, { lx: 140, ly: 140 }),
  frame(u => paper(u, 40, 40, 200, 110, -4, hand(["Vienna is not where", "you think it is."], 16, 44, 26, VIO), {}) +
    W(u, `<g transform="rotate(24 250 190)"><rect x="180" y="184" width="130" height="12" rx="6" fill="${VIO}" stroke="${INK}"/><path d="M180 190 l-22 0 l12 -5 z" fill="#c9a25a"/><rect x="290" y="183" width="22" height="14" rx="4" fill="#3a1a4a"/></g>`) + cup(u, 70, 214, false), {}), 39, 70];

  P[8] = [frame(u => lampShade(u, 170, 10) + W(u, `<path d="M0 160 H340 V260 H0Z" fill="#efe2cf"/><path d="M0 160 H340" stroke="${INK}" stroke-width="2"/>`) + cartographer(u, 260, 40, .95, {}) +
    W(u, `<rect x="60" y="176" width="200" height="34" rx="16" fill="#e8d2a8" stroke="${INK}" stroke-width="1.6"/><ellipse cx="60" cy="193" rx="8" ry="17" fill="#d8c090" stroke="${INK}"/><path d="M140 176 v34" stroke="${VIO}" stroke-width="5"/><path d="M140 210 q-6 14 -14 18 M140 210 q8 12 16 14" stroke="${VIO}" stroke-width="3" fill="none"/>`), { lx: 170, ly: 140 }),
  frame(u => paper(u, 20, 20, 300, 220, -1, mapLines(u, 300, 220, { city: [.62, .62] }) + `<text x="150" y="118" font-family="Playfair Display,serif" font-style="italic" font-size="12" fill="${SEP}">Budapest</text>` + T(200, 196, "?", 26, VIO), { fill: "#f3e6c8" }), {}), 44, 74];

  P[9] = [frame(u => windowNight(u, 20, 14, 300, 150, { moon: false, dawn: true, scene: W(u, `<path d="M90 164 V70 L104 40 L118 70 V164Z M150 164 V90 L160 70 L170 90 V164Z" fill="#14040a"/><path d="M60 164 h220 V140 h-220z" fill="#14040a"/>`) + W(u, `<path d="M124 60 q10 -4 20 0 M126 54 q12 -6 24 0 M130 48 q8 -4 14 -2" stroke="#2a0a14" stroke-width="1.6" fill="none"/>`) }) +
    conductor(u, 70, 120, .85, { glove: true }) + ticketCard(u, 180, 190, 110, -6, {}), { lx: 220, ly: 200 }),
  frame(u => seats(u) + windowNight(u, 70, 24, 200, 110) + ticketCard(u, 60, 140, 220, -3, { holes: [[.82, .7], [.9, .7]] }) + T(200, 128, "click, click", 22, "#f8e6dc", -6), { lx: 170, ly: 170 }), 72, 82];

  P[10] = [frame(u => windowNight(u, 20, 14, 300, 200, { moon: false, scene: W(u, `<rect x="20" y="170" width="300" height="44" fill="#2a1610"/>${[60, 260].map(x => `<path d="M${x} 170 V80" stroke="#1a0a05" stroke-width="3"/><circle cx="${x}" cy="76" r="7" fill="${LAMP}"/>`).join("")}`) + `<ellipse cx="60" cy="76" rx="40" ry="30" fill="${LAMP}" opacity=".3"/><ellipse cx="260" cy="76" rx="40" ry="30" fill="${LAMP}" opacity=".3"/>` +
      W(u, `<path d="M140 214 v-70 q30 -10 60 0 v70z" fill="#1a0a0e"/><ellipse cx="170" cy="124" rx="16" ry="18" fill="#3a2024"/><path d="M150 118 q20 -18 40 0 l2 4 h-44z" fill="#1a0a0e"/><path d="M146 120 h-12 q4 -6 14 -6z" fill="#1a0a0e"/>`) + envelope(u, 210, 150, 70, -10, {}) }), { lx: 200, ly: 150 }),
  frame(u => paper(u, 40, 24, 200, 210, -5, `<rect x="12" y="12" width="176" height="150" fill="#5a4030"/><rect x="12" y="12" width="176" height="150" fill="url(#h${u})" opacity=".5"/>` +
    W(u, `<rect x="24" y="24" width="152" height="90" rx="6" fill="#c9a888"/><path d="M60 114 v-30 q30 -14 60 0 v30z" fill="#3a2a22"/><path d="M72 66 q-2 -26 18 -28 q20 2 18 28 q0 16 6 22 h-48 q6 -6 6 -22z" fill="#3a2a22"/><ellipse cx="90" cy="64" rx="13" ry="15" fill="#e8d0b0"/><path d="M76 58 q14 -18 28 0 q-4 -14 -14 -14 q-10 0 -14 14z" fill="#3a2a22"/><path d="M84 70 q6 5 12 0" stroke="#3a2a22" stroke-width="1.6" fill="none"/><text x="150" y="44" font-family="Playfair Display,serif" font-size="18" fill="#3a2a22">4</text>`) +
    hand(["Who do you think wrote to you?", "Write it down."], 14, 182, 14, VIO), { clean: true, fill: "#f3ebe0" }) +
    paper(u, 222, 120, 96, 70, 8, hand(["You may", "change", "your mind."], 10, 20, 15, VIO), {}), {}), 56, 60];

  P[11] = [frame(u => windowNight(u, 20, 14, 300, 200, { moon: false, scene: `<rect x="20" y="14" width="300" height="200" fill="#5a4a50"/>` + [80, 170, 260].map(x => `<circle cx="${x}" cy="90" r="34" fill="${LAMP}" opacity=".45" filter="url(#b${u})"/><circle cx="${x}" cy="90" r="6" fill="${LAMP}"/>`).join("") }) +
    `<rect x="20" y="14" width="300" height="200" fill="#d8d0d0" opacity=".35"/>` + W(u, `<path d="M120 120 h40 v20 h-40z M126 140 a4 4 0 1 0 1 0 M154 140 a4 4 0 1 0 1 0 M110 150 h60" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/><path d="M220 100 q10 -14 20 0 q10 -14 20 0 q0 16 -20 26 q-20 -10 -20 -26z" stroke="#fff" stroke-width="2" fill="none" opacity=".6"/>`) + violinist(u, 30, 110, .8, { play: false }), { lx: 170, ly: 90 }),
  frame(u => windowNight(u, 20, 14, 300, 200, { moon: false, scene: `<rect x="20" y="14" width="300" height="200" fill="#5a4a50"/><circle cx="170" cy="70" r="40" fill="${LAMP}" opacity=".4" filter="url(#b${u})"/><rect x="20" y="170" width="300" height="44" fill="#2a1610"/>` }) +
    `<rect x="20" y="14" width="300" height="200" fill="#d8d0d0" opacity=".45"/><ellipse cx="170" cy="120" rx="95" ry="80" fill="#3a3038"/>` + conductor(u, 170, 62, .82, { cap: true }) +
    `<ellipse cx="170" cy="120" rx="95" ry="80" fill="none" stroke="#e8e0e0" stroke-width="10" opacity=".25" filter="url(#g${u})"/>` + T(250, 236, "squeak", 22, "#f8e6dc", -6), { lx: 170, ly: 110 }), 50, 45];

  P[12] = [frame(u => `<rect width="340" height="150" fill="url(#sky${u})"/><circle cx="270" cy="44" r="14" fill="#f8e6dc"/><rect y="120" width="340" height="70" fill="#1a2030"/>` +
    W(u, `${[132, 146, 160].map(y => `<path d="M0 ${y} q20 -5 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0" stroke="#4a5a70" fill="none"/>`).join("")}<rect y="186" width="340" height="74" fill="#3a2a22"/><path d="M0 186 H340 M0 164 H340" stroke="${INK}" stroke-width="3"/>${[20, 70, 120, 170, 220, 270, 320].map(x => `<path d="M${x} 164 v22" stroke="${INK}" stroke-width="3"/>`).join("")}`) +
    cartographer(u, 70, 90, .8, {}) + paper(u, 200, 70, 40, 30, 28, `<path d="M6 8 h26 M6 14 h20 M6 20 h24" stroke="${SEP}" stroke-width=".8"/>`, { fill: "#f8f2e6" }) +
    W(u, `<path d="M150 90 q20 -12 40 -4 M160 104 q20 -8 34 -2" stroke="#f8e6dc" stroke-width="1.4" fill="none" opacity=".7"/>`), { lx: 220, ly: 90, lr: 160 }),
  frame(u => paper(u, 60, 10, 220, 240, -2, (() => {
    const c = ["Paris", "Brussels", "Amsterdam", "Berlin", "Prague", "Salzburg", "Vienna", "Budapest", "Kraków", "Warsaw", "Gdańsk", "Copenhagen", "Stockholm", "Oslo", "Hamburg"];
    const d = ["Cologne", "Zurich", "Milan", "Venice", "Florence", "Rome", "Naples", "Nice", "Marseille", "Barcelona", "Madrid", "Seville", "Granada", "Porto", "Lisbon"];
    const col = (arr, x, o) => arr.map((s, i) => T(x, 22 + i * 14.6, (i + 1 + o) + ". " + s, 12.5, SEP)).join("");
    return col(c, 10, 0) + col(d, 114, 15) + W(u, `<circle cx="196" cy="199" r="15" fill="none" stroke="${VIO}" stroke-width="1.4"/>`) + key(u, 182, 220, .45, -10);
  })(), { fill: "#f8f2e6" }) + T(16, 240, "got it!", 22, "#f8e6dc", -6), {}), 64, 32];

  P[13] = [frame(u => emptyCompartment(u, { extra: musicBox(u, 170, 130, {}) }), { lx: 170, ly: 140 }),
  frame(u => emptyCompartment(u, { extra: musicBox(u, 170, 130, { open: true }) + W(u, `<g font-family="Playfair Display,serif" fill="#f8e6dc"><text x="150" y="44" font-size="20" opacity=".9">♪</text><text x="176" y="30" font-size="18" opacity=".7">♪</text><text x="200" y="52" font-size="16" opacity=".5">♪</text></g>`) + `<circle cx="224" cy="150" r="10" fill="none" stroke="${LAMP}" stroke-width="2" stroke-dasharray="3 3"/>` }) + T(30, 230, "ting", 24, "#f8e6dc", -6), { lx: 170, ly: 140 }), 50, 52];

  function snow(u) { const r = rnd(u); let s = ""; for (let i = 0; i < 60; i++) s += `<circle cx="${(r() * 340).toFixed(0)}" cy="${(r() * 260).toFixed(0)}" r="${(0.8 + r() * 1.6).toFixed(1)}" fill="#f8f2f0" opacity="${(.4 + r() * .5).toFixed(2)}"/>`; return s; }
  P[14] = [frame(u => `<rect width="340" height="260" fill="#141a24"/><rect y="190" width="340" height="70" fill="#d8dce4"/>` + W(u, `<path d="M240 190 V40" stroke="${INK}" stroke-width="4"/><path d="M226 40 h28 l-6 -14 h-16z" fill="${INK}"/>`) + `<ellipse cx="240" cy="60" rx="80" ry="70" fill="${LAMP}" opacity=".35" filter="url(#b${u})"/><circle cx="240" cy="46" r="6" fill="${LAMP}"/>` +
    W(u, `<rect x="140" y="150" width="120" height="10" fill="#6b4a30" stroke="${INK}"/><rect x="140" y="120" width="120" height="24" fill="#6b4a30" stroke="${INK}"/><path d="M150 160 v30 M250 160 v30" stroke="${INK}" stroke-width="5"/><path d="M140 118 q60 -6 120 0" stroke="#f8f2f0" stroke-width="4" fill="none"/>`) + conductor(u, 70, 70, .9, {}) + snow(u), { lx: 240, ly: 60, bg: "#141a24" }),
  frame(u => `<rect width="340" height="260" fill="#4a3020"/>` + W(u, `<rect x="0" y="40" width="340" height="180" fill="#7a5638"/>${[60, 90, 120, 150, 180].map(y => `<path d="M0 ${y} q80 -6 170 0 t170 0" stroke="#4a3020" fill="none" opacity=".6"/>`).join("")}<path d="M0 40 H340 M0 220 H340" stroke="${INK}" stroke-width="3"/>
<path d="M110 160 V100 L130 132 L150 100 V160" stroke="#2a1a10" stroke-width="7" fill="none" stroke-linejoin="round"/><path d="M180 160 V100 q24 0 24 18 q0 14 -18 14" stroke="#2a1a10" stroke-width="6" fill="none" opacity=".55"/>`) + snow(u), { lx: 170, ly: 120 }), 59, 52];

  P[15] = [frame(u => W(u, `<rect x="70" y="20" width="200" height="190" rx="90" fill="#8a6a40" stroke="${INK}" stroke-width="3"/><rect x="84" y="34" width="172" height="162" rx="80" fill="#3a3038"/><rect x="84" y="34" width="172" height="162" rx="80" fill="#fff" opacity=".08"/>`) +
    `<path d="M120 50 l40 120 M150 40 l40 120" stroke="#fff" stroke-width="10" opacity=".05"/>` + envelope(u, 230, 70, 70, 18, {}) + W(u, `<path d="M0 214 H340 V260 H0Z" fill="#5a2814"/>`), { lx: 170, ly: 110 }),
  frame(u => paper(u, 30, 30, 200, 130, -3, hand(["Halfway home. She saved for this", "journey for three years, one coin", "at a time. You are doing the same."], 12, 30, 15, VIO, 22), {}) +
    W(u, `<circle cx="250" cy="180" r="44" fill="#b08a4a" stroke="${INK}" stroke-width="2"/><circle cx="250" cy="180" r="36" fill="none" stroke="#7a5a2a" stroke-width="1.4"/><circle cx="250" cy="180" r="10" fill="#241008" stroke="${INK}"/>${Array.from({ length: 16 }, (_, i) => { const a = i * Math.PI / 8; return `<path d="M${250 + 38 * Math.cos(a)} ${180 + 38 * Math.sin(a)} L${250 + 42 * Math.cos(a)} ${180 + 42 * Math.sin(a)}" stroke="#7a5a2a"/>`; }).join("")}`) + `<ellipse cx="238" cy="166" rx="14" ry="8" fill="#fff" opacity=".25"/>` + T(60, 230, "clink", 24, "#f8e6dc", -6), {}), 70, 28];

  P[16] = [frame(u => windowNight(u, 30, 14, 280, 150, { moon: false, scene: W(u, `<path d="M110 164 V70 L124 20 L138 70 V164Z M200 164 V70 L214 20 L228 70 V164Z M138 164 V90 H200 V164Z" fill="#06020a"/><path d="M150 120 q19 -20 38 0 v44 h-38z" fill="#1a0a10"/>`) }) +
    violinist(u, 90, 120, .9, { play: false }) + W(u, `<path d="M150 210 h150 l-10 30 h-130z" fill="#2a1008" stroke="${INK}"/><path d="M168 216 h120 l-6 18 h-110z" fill="#6b3018"/>`), { lx: 200, ly: 200 }),
  frame(u => W(u, `<g transform="rotate(-20 170 130)"><rect x="40" y="114" width="200" height="28" rx="6" fill="#2a1008"/><path d="M60 128 h170" stroke="#d8d0c0" stroke-width=".8"/><path d="M60 124 h170 M60 132 h170" stroke="#d8d0c0" stroke-width=".6"/>
<rect x="230" y="112" width="34" height="32" rx="4" fill="#6b3018" stroke="${INK}"/><path d="M264 128 q24 -24 46 -4 q12 14 -4 24 q-14 8 -18 -6 q-2 -10 10 -8" fill="#7a3a1c" stroke="${INK}" stroke-width="1.6"/>
<path d="M240 118 v20 M248 116 v24 M256 118 v20" stroke="${INK}"/><circle cx="242" cy="114" r="3" fill="${INK}"/><circle cx="252" cy="112" r="3" fill="${INK}"/></g>`) +
    W(u, `<path d="M262 92 V60 L276 80 L290 60 V92" stroke="${PAP}" stroke-width="2.4" fill="none"/>`) + `<circle cx="276" cy="76" r="26" fill="none" stroke="${LAMP}" stroke-dasharray="3 3" stroke-width="1.6"/>`, { lx: 230, ly: 110 }), 70, 86];

  function bigClock(u, x, y, r) {
    return W(u, `<circle cx="${x}" cy="${y}" r="${r + 6}" fill="#3a2a20" stroke="${INK}" stroke-width="2"/><circle cx="${x}" cy="${y}" r="${r}" fill="${PAP}" stroke="${INK}" stroke-width="2"/>${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return `<path d="M${x + r * .78 * Math.sin(a)} ${y - r * .78 * Math.cos(a)} L${x + r * .92 * Math.sin(a)} ${y - r * .92 * Math.cos(a)}" stroke="${INK}" stroke-width="2.4"/>`; }).join("")}
<path d="M${x} ${y} L${x - r * .1} ${y - r * .55} M${x} ${y} L${x + r * .6} ${y + r * .1}" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="3" fill="${INK}"/><path d="M${x} ${y - r - 6} V${y - r - 40}" stroke="${INK}" stroke-width="3"/>`);
  }
  P[17] = [frame(u => `<rect width="340" height="260" fill="#2a1810"/>` + bigClock(u, 110, 90, 54) + conductor(u, 240, 70, .95, { watch: true }) + W(u, `<rect y="216" width="340" height="44" fill="#2a1610"/>`), { lx: 290, ly: 140 }),
  frame(u => W(u, `<path d="M170 20 v20" stroke="#c9a25a" stroke-width="6"/><circle cx="170" cy="18" r="10" fill="none" stroke="#c9a25a" stroke-width="4"/><circle cx="170" cy="140" r="98" fill="#c9a25a" stroke="${INK}" stroke-width="3"/><circle cx="170" cy="140" r="86" fill="${PAP}" stroke="${INK}"/>`) +
    Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return `<text x="${(170 + 70 * Math.sin(a)).toFixed(1)}" y="${(146 - 70 * Math.cos(a)).toFixed(1)}" text-anchor="middle" font-family="Playfair Display,serif" font-size="13" fill="${SEP}">${["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"][i]}</text>`; }).join("") +
    W(u, `<rect x="140" y="170" width="60" height="22" fill="#fff" stroke="${INK}"/><path d="M170 140 L166 86 M170 140 L210 152" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`) + `<text x="170" y="186" text-anchor="middle" font-family="Inter,sans-serif" font-size="13" font-weight="700" fill="#7a1f30">1976</text>` + T(260, 236, "tick", 22, "#f8e6dc", -6), { lx: 170, ly: 140 }), 85, 54];

  P[18] = [frame(u => windowNight(u, 20, 14, 300, 130, { moon: false, scene: W(u, `<path d="M40 144 V90 Q170 10 300 90 V144Z" fill="#1a0a10"/>${[60, 100, 140, 180, 220, 260].map(x => `<path d="M${x} 144 V${90 - Math.sin((x - 40) / 260 * Math.PI) * 60}" stroke="${LAMP}" stroke-width=".8" opacity=".5"/>`).join("")}<path d="M40 90 Q170 10 300 90" stroke="${LAMP}" fill="none" opacity=".7"/>`) + `<ellipse cx="170" cy="100" rx="120" ry="50" fill="${LAMP}" opacity=".3" filter="url(#b${u})"/>` }) +
    W(u, `<rect x="70" y="170" width="200" height="70" rx="6" fill="#5a2a14" stroke="${INK}" stroke-width="2"/><rect x="70" y="170" width="200" height="70" fill="url(#h${u})" opacity=".4"/><rect x="120" y="164" width="16" height="30" rx="3" fill="#c9a25a"/><rect x="204" y="164" width="16" height="30" rx="3" fill="#c9a25a"/>`), { lx: 170, ly: 190 }),
  frame(u => paper(u, 24, 20, 292, 220, 1, mapLines(u, 292, 220, {}) + `<rect width="292" height="220" fill="#a08060" opacity=".2"/>` + `<text x="200" y="196" font-family="Playfair Display,serif" font-size="14" fill="${SEP}">L.</text>` + T(222, 200, "M", 36, "#3a2a22", -4), { fill: "#e8d8b8" }), {}), 50, 78];

  P[19] = [frame(u => windowNight(u, 20, 14, 300, 120, { moon: false, dawn: true, sun: true, scene: `<rect x="20" y="104" width="300" height="30" fill="#c0704f" opacity=".7"/>` + W(u, `<path d="M20 110 H320" stroke="#14040a" stroke-width="5"/>${[50, 100, 150, 200, 250, 300].map(x => `<path d="M${x} 110 v20 q6 -8 12 0 v-20" fill="#14040a"/>`).join("")}`) }) +
    W(u, `<rect y="160" width="340" height="100" fill="#4a1424"/>`) + violinist(u, 210, 80, 1, {}) + envelope(u, 80, 210, 100, -8, { text: "Almost there." }), { lx: 210, ly: 130 }),
  frame(u => W(u, `<rect y="160" width="340" height="100" fill="#4a1424"/>`) + violinist(u, 110, 60, 1.05, { play: false }) +
    paper(u, 180, 40, 140, 90, 4, `${[20, 28, 36, 44, 52].map(y => `<path d="M8 ${y} H132" stroke="${SEP}" stroke-width=".7"/>`).join("")}${W(u, `<path d="M30 40 v-14 M54 36 v-14 M78 44 v-14 M102 32 v-14" stroke="${SEP}" stroke-width="1.4"/><ellipse cx="27" cy="41" rx="4" ry="3" fill="${SEP}"/><ellipse cx="51" cy="37" rx="4" ry="3" fill="${SEP}"/><ellipse cx="75" cy="45" rx="4" ry="3" fill="${SEP}"/><ellipse cx="99" cy="33" rx="4" ry="3" fill="${SEP}"/><path d="M120 20 v32 M126 20 v32" stroke="${INK}" stroke-width="2.6"/>`)}`, {}) +
    envelope(u, 90, 220, 90, -8, { text: "Almost there." }), { lx: 160, ly: 120 }), 62, 50];

  P[20] = [frame(u => windowNight(u, 20, 14, 300, 160, { moon: false, scene: W(u, `<path d="M90 174 V120 H250 V174Z" fill="#14040a"/><path d="M130 120 Q170 50 210 120Z" fill="#14040a"/><path d="M164 62 h12 v-14 h-12z" fill="#14040a"/>`) + `<circle cx="170" cy="80" r="70" fill="${LAMP}" opacity=".18" filter="url(#b${u})"/>` }) +
    W(u, `<rect y="180" width="340" height="80" fill="#6b3a24"/>`) + paper(u, 200, 110, 90, 110, 10, `<rect x="8" y="8" width="74" height="74" fill="#5a4030"/>`, { clean: true, fill: "#f3ebe0" }), { lx: 240, ly: 160 }),
  frame(u => paper(u, 30, 16, 280, 230, -2, `<rect x="12" y="12" width="256" height="170" fill="#c9a888"/>` + `<g transform="translate(40 4) scale(.86)">${stationSketch(u, "#3a2a22")}</g>` +
    W(u, [[70, "C"], [120, "M2"], [170, "V"], [220, "M"]].map(([x, k]) => `<path d="M${x - 14} 180 v-36 q14 -10 28 0 v36z" fill="#3a2a22"/><ellipse cx="${x}" cy="134" rx="8" ry="10" fill="#e8d0b0"/>${k === "C" ? `<path d="M${x - 11} 128 h22 v-6 h-22z" fill="#3a2a22"/>` : ""}${k === "V" ? `<rect x="${x + 10}" y="150" width="10" height="28" rx="3" fill="#2a1008"/>` : ""}${k === "M" ? `<rect x="${x - 26}" y="150" width="18" height="6" rx="3" fill="#e8d2a8"/>` : ""}${k === "M2" ? `<path d="M${x - 8} 132 q8 -14 16 0" fill="#3a2a22"/>` : ""}`).join("")) +
    hand(["Who wrote to you? Change your answer if you like."], 14, 206, 14.5, VIO), { clean: true, fill: "#f3ebe0" }), {}), 72, 62];

  P[21] = [frame(u => W(u, `<rect width="340" height="260" fill="#3a2a20"/><ellipse cx="170" cy="190" rx="150" ry="50" fill="#6a5a50" stroke="${INK}" stroke-width="3"/><ellipse cx="170" cy="186" rx="134" ry="40" fill="#2a3a48"/><path d="M150 186 V80 q20 -20 40 0 V186" fill="#6a5a50" stroke="${INK}"/><path d="M170 70 q-30 40 -60 110 M170 70 q30 40 60 110" stroke="#a8c0d0" stroke-width="2" fill="none" opacity=".7"/>`) +
    (() => { const r = rnd(21); let s = ""; for (let i = 0; i < 40; i++) s += `<ellipse cx="${(60 + r() * 220).toFixed(0)}" cy="${(170 + r() * 34).toFixed(0)}" rx="3" ry="1.6" fill="#c9a25a" opacity=".8"/>`; return s; })() +
    conductor(u, 60, 70, .9, {}) + W(u, `<circle cx="280" cy="220" r="16" fill="#b08a4a" stroke="${INK}"/><circle cx="280" cy="220" r="4" fill="#241008"/>`), { lx: 280, ly: 200, lr: 180 }),
  frame(u => `<rect width="340" height="260" fill="url(#dawn${u})"/><circle cx="170" cy="120" r="60" fill="#f8e6dc" opacity=".6" filter="url(#b${u})"/>` +
    W(u, `<circle cx="170" cy="120" r="70" fill="#b08a4a" stroke="${INK}" stroke-width="2.4"/><circle cx="170" cy="120" r="60" fill="none" stroke="#7a5a2a" stroke-width="1.6"/><circle cx="170" cy="120" r="16" fill="#fff8e8" stroke="${INK}"/>`) +
    Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5; return `<path d="M${170 + 20 * Math.cos(a)} ${120 + 20 * Math.sin(a)} L${170 + 130 * Math.cos(a)} ${120 + 130 * Math.sin(a)}" stroke="#fff8e8" stroke-width="1.4" opacity=".25"/>`; }).join(""), {}), 82, 85];

  P[22] = [frame(u => windowNight(u, 20, 14, 300, 120, { moon: false, dawn: true, scene: `<rect x="20" y="100" width="300" height="34" fill="#3a6080"/>` + W(u, `<path d="M150 104 L200 50 L216 54 L262 104Z" fill="#14040a"/><path d="M204 50 q4 -14 12 -4" stroke="#8a8090" stroke-width="3" fill="none" opacity=".6"/>`) }) +
    W(u, `<rect y="150" width="340" height="110" fill="#4a1424"/>`) + paper(u, 50, 160, 240, 90, -2, mapLines(u, 240, 90, { city: [.55, .5] }), { fill: "#f3e6c8" }) +
    W(u, `<circle cx="190" cy="196" r="26" fill="#fff" fill-opacity=".15" stroke="#c9a25a" stroke-width="5"/><path d="M208 214 l34 30" stroke="#5a2814" stroke-width="9" stroke-linecap="round"/>`), { lx: 190, ly: 200 }),
  frame(u => `<rect width="340" height="260" fill="#2a1408"/>` + W(u, `<circle cx="170" cy="126" r="104" fill="#f3e6c8" stroke="#c9a25a" stroke-width="12"/>`) +
    `<g opacity=".5">${mapLines(u, 340, 260, {})}</g>` + hand(["next time,", "together"], 104, 118, 34, VIO) + W(u, `<path d="M244 200 l60 54" stroke="#5a2814" stroke-width="16" stroke-linecap="round"/>`), { lx: 170, ly: 126 }), 56, 75];

  P[23] = [frame(u => `<rect width="340" height="260" fill="#3a1a10"/>` + W(u, `<rect x="60" y="0" width="220" height="220" fill="#5a3020" stroke="${INK}" stroke-width="3"/><rect x="60" y="0" width="220" height="220" fill="url(#h${u})" opacity=".4"/><rect x="250" y="100" width="8" height="40" rx="3" fill="#b08a40"/>`) +
    `<rect x="60" y="214" width="220" height="6" fill="${LAMP}" opacity=".9"/><path d="M40 220 L300 220 L340 260 L0 260Z" fill="#7a1f30"/><path d="M60 220 L280 220 L320 260 L20 260Z" fill="${LAMP}" opacity=".18" filter="url(#b${u})"/>` +
    paper(u, 120, 214, 90, 34, -6, `<path d="M10 14 h60 M10 22 h44" stroke="${VIO}" stroke-width="1"/>`, { fill: "#f8f2e6" }), { lx: 170, ly: 230, lr: 160 }),
  frame(u => paper(u, 30, 24, 280, 200, 2, hand(["She did not stop because she was afraid.", "She stopped because she wanted to", "come back with someone.", "", "Look in your own pocket."], 14, 34, 18, VIO, 30), { fill: "#f8f2e6" }), {}), 48, 88];

  P[24] = [frame(u => emptyCompartment(u, { extra: musicBox(u, 140, 130, {}) + key(u, 220, 140, .9, -16) }), { lx: 190, ly: 140 }),
  frame(u => emptyCompartment(u, { extra: musicBox(u, 170, 130, { open: true }) + W(u, `<rect x="146" y="76" width="48" height="30" rx="3" fill="#5a2814" stroke="${INK}"/><circle cx="170" cy="88" r="3" fill="#241008"/><path d="M170 90 v6" stroke="#241008" stroke-width="2"/>`) + `<circle cx="170" cy="90" r="18" fill="none" stroke="${LAMP}" stroke-dasharray="3 3" stroke-width="1.6"/>` + key(u, 260, 120, .7, 20) }) + T(30, 230, "click, click, click", 22, "#f8e6dc", -6), { lx: 170, ly: 120 }), 70, 54];

  P[25] = [frame(u => windowNight(u, 20, 14, 300, 160, { dawn: true, scene: W(u, `${[110, 140, 170, 200].map((x, i) => `<path d="M${x} 174 V${70 + i % 2 * 20} q8 -24 16 0 V174Z" fill="#14040a"/>`).join("")}<path d="M250 174 V40 M250 46 h-60 M250 46 l-30 30" stroke="#14040a" stroke-width="3" fill="none"/>`) }) +
    W(u, `<rect y="180" width="340" height="80" fill="#4a1424"/>`) + paper(u, 140, 190, 70, 50, -10, `<path d="M35 0 v50" stroke="${SEP}" stroke-dasharray="3 2"/>`, {}), { lx: 170, ly: 200 }),
  frame(u => paper(u, 20, 40, 300, 170, -1, [40, 90].map(y => [0, 1, 2, 3, 4].map(k => `<path d="M14 ${y + k * 7} H286" stroke="${SEP}" stroke-width=".8"/>`).join("") + W(u, (() => { const r = rnd(y); let s = ""; for (let x = 40; x < 230; x += 18) { const yy = y + 4 + Math.floor(r() * 5) * 3.5; s += `<ellipse cx="${x}" cy="${yy}" rx="4" ry="3" fill="${SEP}"/><path d="M${x + 4} ${yy} v-16" stroke="${SEP}" stroke-width="1.2"/>`; } return s; })())).join("") +
    W(u, `<g stroke="${VIO}" fill="${VIO}"><ellipse cx="246" cy="104" rx="4" ry="3"/><ellipse cx="262" cy="97" rx="4" ry="3"/><path d="M250 104 v-16 M266 97 v-16" stroke-width="1.4"/><path d="M276 90 v28 M282 90 v28" stroke-width="3"/></g>`) + `<rect x="232" y="80" width="56" height="46" fill="none" stroke="${VIO}" stroke-dasharray="3 3"/>` + T(20, 154, "the last bar", 18, VIO), { fill: "#f3e6c8" }), {}), 52, 84];

  P[26] = [frame(u => lampShade(u, 170, 10) + conductor(u, 70, 64, .8, {}) + violinist(u, 170, 54, .8, { play: false }) + cartographer(u, 270, 64, .8, {}) +
    W(u, `<path d="M0 170 H340 V260 H0Z" fill="#efe2cf"/><path d="M0 170 H340" stroke="${INK}" stroke-width="2"/><rect x="140" y="196" width="70" height="44" rx="6" fill="#5a2814" stroke="${INK}" stroke-width="2"/><path d="M140 214 h70" stroke="${INK}"/>`) + cup(u, 70, 196, false) + cup(u, 270, 196, false), { lx: 170, ly: 140 }),
  frame(u => `<rect width="340" height="260" fill="#efe2cf"/>` + Array.from({ length: 14 }, (_, i) => ticketCard(u, 30 + (i % 7) * 34, 40 + Math.floor(i / 7) * 90 + (i % 2) * 6, 110, -20 + i * 3, { holes: [[.84, .7]] })).join(""), { lx: 170, ly: 130 }), 51, 84];

  P[27] = [frame(u => W(u, `<rect width="340" height="260" fill="#7a1f30"/><rect width="340" height="260" fill="url(#h${u})" opacity=".3"/>`) + paper(u, 40, 30, 260, 190, -3, mapLines(u, 260, 190, { city: [.72, .78] }), { fill: "#f3e6c8" }) +
    W(u, `<g transform="rotate(30 280 210)"><rect x="220" y="204" width="110" height="9" fill="#c9a25a" stroke="${INK}"/><path d="M220 204 l-16 4.5 l16 4.5z" fill="#e8d2a8"/></g>`) +
    W(u, [[30, 220], [300, 40], [40, 50]].map(([x, y]) => `<path d="M${x} ${y} q10 -6 20 0" stroke="#3a5a30" stroke-width="2" fill="none"/>${[0, 1, 2].map(k => `<circle cx="${x + 4 + k * 6}" cy="${y - 4}" r="3.6" fill="#fff8f0"/>`).join("")}`).join("")), { lx: 170, ly: 120 }),
  frame(u => W(u, `<rect width="340" height="260" fill="#7a1f30"/>`) + paper(u, 40, 30, 260, 190, -3, mapLines(u, 260, 190, { city: [.72, .78] }) + W(u, `<path d="M143 91 Q170 140 187 148" stroke="#3a3a3a" stroke-width="2.4" fill="none" stroke-dasharray="7 3"/>`) + `<text x="120" y="80" font-family="Playfair Display,serif" font-style="italic" font-size="12" fill="${SEP}">Granada</text>`, { fill: "#f3e6c8" }), {}), 50, 50];

  P[28] = [frame(u => windowNight(u, 20, 14, 300, 140, { moon: false, dawn: true, scene: W(u, `<path d="M20 154 L120 90 L260 80 L320 120 V154Z" fill="#3a1414"/><path d="M110 92 H280 V70 H110Z M130 70 v-14 h14 v14 M200 70 v-20 h16 v20 M250 70 v-12 h12 v12" fill="#7a2a24"/>`) }) +
    conductor(u, 170, 80, .95, { cap: true }), { lx: 170, ly: 160 }),
  frame(u => `<rect width="340" height="260" fill="#2a1418"/>` + W(u, `<ellipse cx="170" cy="130" rx="130" ry="96" fill="#1a0a0e" stroke="${LAMP}" stroke-width="1.4" stroke-opacity=".6"/><ellipse cx="170" cy="130" rx="110" ry="78" fill="#5e1525"/><ellipse cx="170" cy="130" rx="110" ry="78" fill="url(#x${u})" opacity=".4"/><path d="M150 108 l40 40 M190 108 l-40 40" stroke="#c9a25a" stroke-width="1.6" stroke-dasharray="3 2"/>`) + key(u, 140, 128, 1.3, 0), { lx: 170, ly: 130 }), 50, 60];

  P[29] = [frame(u => windowNight(u, 20, 14, 300, 120, { moon: false, dawn: true, scene: W(u, (() => { let s = ""; const r = rnd(29); for (let i = 0; i < 12; i++) { const x = 30 + i * 24, h = 20 + r() * 30; s += `<path d="M${x} 134 V${134 - h} l12 -10 l12 10 V134Z" fill="${["#a84a2a", "#c0704f", "#7a2a24"][i % 3]}" stroke="#14040a"/>`; } return s; })()) }) +
    W(u, `<rect y="150" width="340" height="110" fill="#6b3a24"/>`) + musicBox(u, 130, 190, {}) + key(u, 236, 200, .8, -10) + key(u, 250, 226, .8, 8), { lx: 170, ly: 190 }),
  frame(u => W(u, `<rect y="150" width="340" height="110" fill="#6b3a24"/>`) + musicBox(u, 110, 200, { open: true }) + ticketCard(u, 186, 120, 120, 8, { from: "GRANADA" }) +
    paper(u, 160, 30, 160, 84, -4, hand(["For whoever finishes", "my journey."], 12, 34, 19, "#3a2a22"), { fill: "#f8f2e6" }), {}), 71, 84];

  P[30] = [frame(u => windowNight(u, 20, 14, 300, 160, { moon: false, dawn: true, sun: true, scene: `<rect x="20" y="130" width="300" height="44" fill="#a85a3a" opacity=".6"/>` + W(u, `<rect x="20" y="154" width="300" height="20" fill="#2a1610"/><path d="M220 154 v-34 q8 -8 16 0 v34z" fill="#14040a"/><circle cx="228" cy="114" r="7" fill="#14040a"/>`) }) +
    W(u, `<rect y="180" width="340" height="80" fill="#4a1424"/>`) + paper(u, 60, 190, 90, 56, -8, `<path d="M45 0 v56" stroke="${SEP}" stroke-dasharray="3 2"/>`, { fill: "#f8f2e6" }), { lx: 228, ly: 120 }),
  frame(u => paper(u, 26, 14, 288, 232, 1, hand(["I saved for this one coin at a time,", "and so did you. The journey was", "never about the last station.", "It was about the one who keeps going."], 16, 40, 19, "#3a2a22", 30) + T(190, 200, "Margit", 26, "#3a2a22", -4), { fill: "#f8f2e6" }), {}), 31, 84];

  function get(n) { const p = P[n]; return p ? { before: p[0], after: p[1], tx: p[2], ty: p[3] } : null; }
  const api = { get, ring: tapRing };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.NTPics = api;
})(typeof window !== "undefined" ? window : globalThis);
