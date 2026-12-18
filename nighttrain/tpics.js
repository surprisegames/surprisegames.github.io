/* The Time Train · chapter pictures: the city in the station's year, the passenger who boards,
   and the box from lost property to tap; after the tap, the thing itself with its one detail from the future ringed in red. Our own drawings.
   NTTimePics.get(n) -> { before, after, tx, ty }: two SVG strings (340 x 260) and where to tap (in %). */
(function (root) {
  "use strict";
  const TC = root.NTTimeCities || require("./tcities.js");
  const STORY = root.NTTime || require("./tstory.js");
  const INK = "#3a2a22", PAP = "#f6ead2", BR = "#c89a52", WOOD = "#6b3a28", RED = "#a8432c", GL = "#fff3d6";
  const S = (d, w, fill) => `<path d="${d}" fill="${fill || "none"}" stroke="${INK}" stroke-width="${w || 2}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const glow = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r || 46}" fill="${GL}" opacity=".45"/><circle cx="${x}" cy="${y}" r="${(r || 46) * .55}" fill="${GL}" opacity=".45"/>`;
  const T = (x, y, s, size, rot, col) => `<text x="${x}" y="${y}" font-family="Caveat,cursive" font-size="${size || 18}" fill="${col || INK}" text-anchor="middle"${rot ? ` transform="rotate(${rot} ${x} ${y})"` : ""}>${s}</text>`;
  const ledge = `<path d="M0 206Q170 196 340 206V260H0Z" fill="${WOOD}"/><path d="M0 206Q170 196 340 206" stroke="#4a2418" stroke-width="2" fill="none"/>`;

  /* things to tap: o(after) -> svg; each sits on the ledge or in the frame */
  const card = (x, y, w, h, rot, inner, fill) => `<g transform="rotate(${rot || 0} ${x + w / 2} ${y + h / 2})"><rect x="${x + 3}" y="${y + 4}" width="${w}" height="${h}" fill="#000" opacity=".3"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill || PAP}" stroke="${INK}" stroke-width="1.6"/>${inner || ""}</g>`;
  const coin = (x, y, r, hole) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${BR}" stroke="${INK}" stroke-width="1.8"/><circle cx="${x}" cy="${y}" r="${r * .72}" fill="none" stroke="${INK}" stroke-width=".8"/>${hole ? `<circle cx="${x}" cy="${y}" r="${r * .22}" fill="${WOOD}" stroke="${INK}" stroke-width="1.2"/>` : ""}`;
  const clockFace = (x, y, r, h, m, fill) => {
    const a1 = (h % 12 + m / 60) / 12 * Math.PI * 2, a2 = m / 60 * Math.PI * 2;
    let ticks = ""; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; ticks += `M${(x + Math.sin(a) * r * .82).toFixed(1)} ${(y - Math.cos(a) * r * .82).toFixed(1)}L${(x + Math.sin(a) * r * .92).toFixed(1)} ${(y - Math.cos(a) * r * .92).toFixed(1)}`; }
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill || PAP}" stroke="${INK}" stroke-width="2.4"/>${S(ticks, 1.4)}${S(`M${x} ${y}L${(x + Math.sin(a1) * r * .5).toFixed(1)} ${(y - Math.cos(a1) * r * .5).toFixed(1)}M${x} ${y}L${(x + Math.sin(a2) * r * .78).toFixed(1)} ${(y - Math.cos(a2) * r * .78).toFixed(1)}`, 2.4)}<circle cx="${x}" cy="${y}" r="2.4" fill="${INK}"/>`;
  };
  const tin = (x, y, open, coins) => `<rect x="${x}" y="${y}" width="70" height="46" rx="6" fill="#8a6a4a" stroke="${INK}" stroke-width="2"/><path d="M${x + 6} ${y + 14}h58M${x + 6} ${y + 32}h58" stroke="${INK}" stroke-width=".8"/>` +
    (open ? `<path d="M${x - 4} ${y - 2}l18 -30h70l-12 30z" fill="#a07a52" stroke="${INK}" stroke-width="2"/>${coins ? coin(x + 20, y + 4, 9, true) + coin(x + 40, y + 2, 9, true) + coin(x + 56, y + 6, 8, true) : ""}` : `<rect x="${x - 3}" y="${y - 8}" width="76" height="12" rx="4" fill="#a07a52" stroke="${INK}" stroke-width="2"/>`);
  const env = (x, y, open, rot) => card(x, y, 110, 70, rot, open ? S(`M${x} ${y}l55 -40l55 40`, 1.6, PAP) + card(x + 14, y - 34, 82, 50, 0, S(`M${x + 22} ${y - 22}h60M${x + 22} ${y - 14}h52M${x + 22} ${y - 6}h40`, 1)) : S(`M${x} ${y}l55 38l55 -38`, 1.6) + `<rect x="${x + 82}" y="${y + 8}" width="20" height="16" fill="${RED}" opacity=".7"/>`);
  const bell = (x, y, s, swing) => `<g transform="rotate(${swing || 0} ${x} ${y - 20 * s})"><path d="M${x - 14 * s} ${y}q0 -26 14 -28q14 2 14 28z" fill="${BR}" stroke="${INK}" stroke-width="1.8"/><circle cx="${x}" cy="${y + 3}" r="${3 * s}" fill="${INK}"/></g>`;

  /* who boards: coat and hair colour, and the line of the figure (x) */
  const WHO = { 2: ["#c46a3a", "#5a2a1a"], 3: ["#4a6a3a", "#2a1a1a"], 4: ["#5a5a6a", "#d8d0c0"], 5: ["#3a5a6a", "#c9a27a"], 6: ["#2f5d9a", "#6a4a2a"], 7: ["#7a3a5a", "#e0b070"], 9: ["#2a4a6a", "#8a6a4a"],
    10: ["#a8432c", "#e0c080"], 11: ["#5a4a3a", "#3a2a1a"], 12: ["#7a6a5a", "#4a2a1a"], 13: ["#6a3a4a", "#e8e0d8"], 14: ["#2f6a3a", "#c08040"], 16: ["#4a5a4a", "#9a7a5a"], 17: ["#3a4a7a", "#e8c070"],
    18: ["#1f3050", "#6a5a4a"], 20: ["#3a3a5a", "#5a4a3a"], 21: ["#e8e0d0", "#3a2a1a"], 23: ["#a85a3a", "#2a1a10"], 24: ["#2a2a2a", "#1a1a1a"], 25: ["#8a4a6a", "#2a1a1a"], 27: ["#3a2a4a", "#4a3020"], 28: ["#2a3a5a", "#2a2a2a"] };
  const fig = (x, coat, hair) => `<g><rect x="${x - 26}" y="134" width="52" height="72" rx="18" fill="${coat}" stroke="${INK}" stroke-width="1.8"/><circle cx="${x}" cy="114" r="20" fill="#e8c4a0" stroke="${INK}" stroke-width="1.8"/><path d="M${x - 21} 110q21 -30 42 0q-4 -14 -21 -16q-17 2 -21 16z" fill="${hair}" stroke="${INK}" stroke-width="1.2"/></g>`;
  const ring = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 4"/>`;
  const tag = (x, y, t) => { const hw = t.length * 4.6 + 8; x = Math.max(hw + 4, Math.min(336 - hw, x)); return tagAt(x, y, t); };
  const tagAt = (x, y, t) => `<rect x="${x - t.length * 4.6 - 8}" y="${y - 17}" width="${t.length * 9.2 + 16}" height="24" rx="5" fill="${PAP}" stroke="#c0392b" stroke-width="1.6"/>` + T(x, y, t, 19, 0, "#a02a1c");
  const box = (x, y) => `<rect x="${x - 42}" y="${y - 30}" width="84" height="60" fill="#a07a52" stroke="${INK}" stroke-width="2"/>${S(`M${x - 42} ${y - 12}h84`, 1.4)}` + card(x - 36, y - 4, 72, 22, -4, T(x, y + 13, "lost property", 13));
  const wheel = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${INK}" stroke-width="4"/>${S(`M${x - r} ${y}h${2 * r}M${x} ${y - r}v${2 * r}`, 1)}`;
  /* each thing from lost property: svg, where the detail from the future is [x, y, r] */
  const IT = {
    2: [card(190, 118, 100, 62, -3, `<rect x="190" y="118" width="100" height="62" fill="#3d6aa8"/><text x="200" y="140" font-family="Inter,sans-serif" font-weight="700" font-size="10.5" fill="#fff">MONTHLY PASS</text>${S("M200 152h40", 2).replace(INK, "#fff")}`, "#3d6aa8"), [268, 170, 18]],
    3: [`<rect x="206" y="112" width="64" height="48" rx="20" fill="#fff" stroke="${INK}" stroke-width="2"/>${S("M206 132h64", 1.2)}<circle cx="238" cy="146" r="3" fill="#5a5"/>` + card(196, 166, 86, 30, 6, S("M204 176h60M204 184h40", 1)), [262, 184, 18]],
    4: [`<rect x="214" y="122" width="40" height="34" rx="4" fill="#3a3a3a" stroke="${INK}" stroke-width="2"/><ellipse cx="234" cy="122" rx="20" ry="7" fill="#9ab" stroke="${INK}" stroke-width="2"/>` + card(256, 150, 40, 24, 10, S("M262 162h26", 1)), [276, 162, 18]],
    5: [`<circle cx="236" cy="146" r="38" fill="#2a2a2a" stroke="${INK}" stroke-width="2"/><circle cx="236" cy="146" r="26" fill="#4a6a8a"/><circle cx="236" cy="146" r="12" fill="#8ab"/><path d="M204 128a38 38 0 0 1 28 -20" stroke="#ddd" stroke-width="3" fill="none"/>`, [214, 120, 16]],
    6: [`<rect x="210" y="96" width="56" height="100" rx="10" fill="#1a1a1a" stroke="${INK}" stroke-width="2"/><rect x="215" y="104" width="46" height="84" rx="6" fill="#4a7ab8"/><circle cx="238" cy="140" r="10" fill="#cde"/>`, [238, 192, 16]],
    7: [`<path d="M196 150l46 -14v32z" fill="#ffffff" opacity=".7"/><rect x="242" y="136" width="46" height="30" rx="5" fill="#3a3a3a" stroke="${INK}" stroke-width="2"/><rect x="284" y="145" width="5" height="12" fill="#888"/>`, [286, 151, 14]],
    9: [`<path d="M214 96h34v74h28q10 0 10 14v10h-72z" fill="#2f4f2f" stroke="${INK}" stroke-width="2"/>${S("M214 108h34", 1.4)}`, [232, 110, 14]],
    10: [wheel(206, 168, 28) + wheel(286, 168, 28) + S("M206 168l30 -40h40l10 40M236 128l14 40h36M246 120h14M276 128l-6 -12h12", 3), [262, 136, 15]],
    11: [`<rect x="208" y="100" width="58" height="90" rx="6" fill="#3a3a3a" stroke="${INK}" stroke-width="2"/><rect x="214" y="106" width="46" height="18" fill="#9b9"/>${[0, 1, 2, 3].map(r => [0, 1, 2].map(c => `<rect x="${216 + c * 15}" y="${130 + r * 14}" width="11" height="9" rx="2" fill="#ddd"/>`).join("")).join("")}<rect x="264" y="140" width="5" height="12" fill="#888"/>`, [267, 146, 14]],
    12: [`<path d="M210 196v-40l-6 -30q-2 -8 6 -8l8 30l2 -42q0 -8 7 -8t7 8l2 40l4 -44q0 -8 7 -8t7 8l-2 46l8 -34q3 -7 8 -4t3 10l-10 40v34z" fill="#8a8a8a" stroke="${INK}" stroke-width="2"/><circle cx="227" cy="112" r="5" fill="#cfd8dc"/><circle cx="245" cy="108" r="5" fill="#cfd8dc"/>`, [236, 110, 18]],
    13: [`<circle cx="214" cy="148" r="20" fill="#dde8ee" stroke="#5a3a2a" stroke-width="5"/><circle cx="264" cy="148" r="20" fill="#dde8ee" stroke="#5a3a2a" stroke-width="5"/>${S("M234 146q5 -6 10 0", 4).replace(INK, "#5a3a2a")}<path d="M206 140l8 6" stroke="#88a" stroke-width="2"/>`, [264, 148, 22]],
    14: [`<circle cx="240" cy="150" r="38" fill="#fff" stroke="${INK}" stroke-width="2"/><path d="M240 134l14 10l-6 16h-16l-6 -16z" fill="#222"/><path d="M240 112v22M254 144l20 -8M248 160l12 18M232 160l-12 18M226 144l-20 -8" stroke="#bbb" stroke-width="1.5"/>`, [264, 172, 15]],
    16: [card(194, 112, 96, 74, -4, S("M206 130q20 10 34 -4q20 -12 40 4M206 156q30 -10 60 6", 1.6) + `<rect x="262" y="156" width="20" height="20" fill="#fff" stroke="${INK}"/>${[0, 1, 2].map(r => [0, 1, 2].map(c => (r + c) % 2 ? "" : `<rect x="${264 + c * 6}" y="${158 + r * 6}" width="5" height="5" fill="${INK}"/>`).join("")).join("")}`), [270, 166, 16]],
    17: [`<rect x="230" y="96" width="20" height="104" rx="9" fill="#9be15d" stroke="${INK}" stroke-width="2"/><circle cx="240" cy="148" r="20" fill="#ddd" stroke="${INK}" stroke-width="3"/>${S("M240 148v-12M240 148l8 4", 2)}<rect x="232" y="184" width="16" height="8" fill="#555"/>`, [240, 188, 13]],
    18: [`<circle cx="240" cy="150" r="36" fill="#555" stroke="${INK}" stroke-width="2"/>${[0, 1, 2, 3, 4].map(r => S(`M${214 + r * 2} ${136 + r * 7}h${52 - r * 4}`, 1).replace(INK, "#999")).join("")}<circle cx="270" cy="126" r="4" fill="#4ab0ff"/>`, [270, 126, 13]],
    20: [wheel(204, 168, 30) + wheel(286, 168, 30) + S("M204 168l32 -42h40l10 42M236 126l14 42h36", 4), [204, 196, 16]],
    21: [`<path d="M200 176q0 -24 20 -26l26 -4q20 0 34 20l12 10v6h-92z" fill="#fff" stroke="${INK}" stroke-width="2"/><rect x="212" y="164" width="16" height="12" fill="#eee" stroke="#888"/>`, [220, 168, 15]],
    23: [S("M200 196L290 104", 4).replace(INK, "#3a7a3a") + S("M290 104q8 30 4 60", 1) + `<circle cx="224" cy="172" r="12" fill="#888" stroke="${INK}" stroke-width="2"/>`, [224, 172, 18]],
    24: [card(200, 116, 84, 60, -3, `<circle cx="242" cy="146" r="18" fill="none" stroke="#bbb" stroke-width="3"/><circle cx="242" cy="146" r="12" fill="none" stroke="#bbb" stroke-width="2"/>`) + card(236, 162, 46, 16, 0, ""), [258, 170, 16]],
    25: [`<rect x="200" y="140" width="80" height="44" rx="6" fill="#b0b8c0" stroke="${INK}" stroke-width="2"/><rect x="222" y="112" width="20" height="30" fill="#c0392b" stroke="${INK}" stroke-width="1.6"/>${S("M242 120q30 10 30 50", 1.4)}`, [262, 140, 15]],
    27: [`<path d="M206 98h64l14 100h-92z" fill="#2a2a3a" stroke="${INK}" stroke-width="2"/>${[120, 140, 160, 180].map(y => `<circle cx="244" cy="${y}" r="3.5" fill="${BR}"/>`).join("")}<rect x="212" y="140" width="22" height="34" fill="#5a4a6a" stroke="#888"/>`, [223, 157, 18]],
    28: [`<circle cx="240" cy="110" r="16" fill="#f1d2b0" stroke="${INK}" stroke-width="2"/><path d="M220 196l8 -66h24l8 66z" fill="#4a7ab8" stroke="${INK}" stroke-width="2"/><rect x="246" y="192" width="18" height="10" fill="#fff" stroke="#888"/>`, [255, 197, 13]]
  };
  /* the detail from the future, drawn on the thing itself (not only named): readable text, a port, a light */
  const tx = (x, y, t, size, col, w) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Inter,sans-serif" font-weight="${w || 700}" font-size="${size}" fill="${col}">${t}</text>`;
  const lab = (x, y, w, h, inner) => `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="2" fill="#fff" stroke="${INK}" stroke-width="1.2"/>${inner}`;
  const DET = {
    2: [tx(244, 173, "VALID TO 2027", 9, "#fff"), [244, 170, 30]],
    3: [tx(240, 189, "03.2026", 12, "#c0392b"), [240, 185, 26]],
    4: [lab(276, 162, 40, 16, tx(276, 166, "11.2025", 9, "#c0392b")), [276, 162, 24]],
    5: [lab(236, 196, 52, 16, tx(236, 200, "No. 2026", 10, "#c0392b")), [236, 196, 30]],
    6: [tx(238, 128, "12:00", 13, "#fff") + `<rect x="226" y="176" width="24" height="3" rx="1.5" fill="#fff"/>`, [238, 186, 22]],
    7: [`<rect x="286" y="144" width="8" height="14" rx="3" fill="#111" stroke="#c0392b" stroke-width="2"/>`, [290, 151, 16]],
    9: [lab(232, 112, 30, 14, tx(232, 116, "2024", 10, "#c0392b")), [232, 112, 20]],
    10: [lab(262, 134, 44, 14, tx(262, 138, "SINCE 2022", 7.5, "#c0392b")), [262, 134, 26]],
    11: [`<rect x="263" y="138" width="8" height="16" rx="3" fill="#111" stroke="#c0392b" stroke-width="2"/>`, [267, 146, 16]],
    12: [`<circle cx="227" cy="112" r="7" fill="#e8eef2" stroke="#9ab" stroke-width="1.5"/><circle cx="245" cy="108" r="7" fill="#e8eef2" stroke="#9ab" stroke-width="1.5"/>` + lab(236, 186, 50, 14, tx(236, 190, "for screens", 8, "#c0392b")), [236, 112, 22]],
    13: [`<circle cx="264" cy="148" r="20" fill="#9fd0ff" opacity=".55"/>` + tx(264, 152, "blue light", 7.5, "#1a4a8a"), [264, 148, 24]],
    18: [`<circle cx="270" cy="126" r="6" fill="#4ab0ff"/><path d="M254 92h64v22h-40l-8 8z" fill="#fff" stroke="${INK}" stroke-width="1.2"/>` + tx(286, 107, "Connected", 10, "#1a4a8a"), [270, 126, 14]],
    21: [lab(220, 170, 20, 16, `<path d="M213 166l2 8h10l2 -8M212 166q4 -3 8 0q4 3 8 0" fill="none" stroke="#1a4a8a" stroke-width="1.4"/>`), [220, 170, 18]],
    24: [lab(259, 170, 50, 16, tx(259, 174, "synthetic core", 6.5, "#c0392b")), [259, 170, 28]],
    27: [lab(223, 150, 20, 10, tx(223, 153, "phone", 6, "#c0392b")), [223, 156, 20]],
    28: [lab(255, 202, 52, 12, tx(255, 205, "no battery incl.", 6, "#c0392b")), [255, 200, 28]]
  };
  const ZOOM = { 14: 1.4, 20: 1.5, 2: 1.6, 3: 2.2, 4: 2.4, 5: 1.9, 10: 2.1, 12: 2.4, 24: 1.9, 28: 1.8 };
  for (const k in DET) { IT[k][0] += DET[k][0]; IT[k][1] = DET[k][1]; }
  /* the stations without a thing in lost property */
  const EX = {
    1: a => card(200, 130, 100, 46, -6, `<circle cx="226" cy="153" r="10" fill="none" stroke="${BR}" stroke-width="5"/>${S("M236 153h40v8M268 153v8", 4).replace(INK, BR)}`) + (a ? tag(250, 112, "for whoever is saving") : ""),
    8: a => `<path d="M206 180q-10 -46 34 -50q44 4 34 50z" fill="#c9a06a" stroke="${INK}" stroke-width="2"/><path d="M274 150q20 -6 20 16" fill="none" stroke="${INK}" stroke-width="4"/><path d="M234 136q4 8 -4 12" stroke="${INK}" stroke-width="1.6" fill="none"/>` + (a ? S("M226 110q-6 -10 0 -20M246 112q-6 -10 0 -20", 1.6) : ""),
    15: a => a ? card(188, 112, 110, 76, -2, S("M198 128h40M198 140h44M198 152h36M198 164h40M250 128h36M250 140h32", 1) + S("M266 162l4 4l8 -10M282 162l4 4l8 -10", 2).replace(INK, "#c0392b")) : `<rect x="206" y="120" width="70" height="80" fill="#1a1a1a" stroke="${INK}" stroke-width="2"/>`,
    19: a => `<rect x="196" y="90" width="90" height="110" fill="#6b3a28" stroke="${INK}" stroke-width="2"/>` + clockFace(241, 76, 16, a ? 10 : 9, a ? 41 : 39) + `<rect x="206" y="120" width="70" height="40" fill="${PAP}" stroke="${INK}"/>` + (a ? fig(150, "#2a2a3a", "#3a3a3a") : ""),
    22: a => `<rect x="0" y="0" width="340" height="260" fill="#120806" opacity="${a ? .55 : .85}"/>` + (a ? glow(170, 150, 70) : ""),
    26: a => `<rect x="120" y="164" width="200" height="12" fill="${WOOD}" stroke="${INK}" stroke-width="2"/>` + [150, 200, 250, 300].map(x => `<path d="M${x - 10} 150h20v10q0 6 -10 6q-10 0 -10 -6z" fill="${PAP}" stroke="${INK}" stroke-width="1.4"/>` + (a ? S(`M${x} 144q-4 -8 0 -14`, 1.2) : "")).join(""),
    29: a => card(196, 128, 100, 50, -5, `<text x="246" y="150" text-anchor="middle" font-family="'Playfair Display',serif" font-weight="700" font-size="13" fill="${INK}">CARRIAGE 9</text>${a ? `<circle cx="278" cy="140" r="4" fill="${WOOD}"/>` : ""}`) + (a ? T(246, 112, "Tickets, please", 20) : ""),
    30: a => a ? card(182, 110, 120, 80, -2, S("M192 128h46M192 140h40M252 128h40", 1) + T(242, 172, "still drying", 16)) : `<rect x="210" y="120" width="70" height="80" fill="#1a1a1a" stroke="${INK}" stroke-width="2"/>`
  };
  const O = {};
  for (let n = 1; n <= 30; n++) {
    if (EX[n]) { O[n] = EX[n]; continue; }
    const w = WHO[n] || ["#5a4a3a", "#3a2a1a"], it = IT[n];
    const lbl = (STORY.stations ? STORY.stations[n - 1].item : STORY.chapters[n - 1].item) || {};
    O[n] = a => !a ? fig(110, w[0], w[1]) + box(240, 170) : glitchView(n, w, it, lbl.tag || "");
  }
  /* after the tap: the thing, and its one detail from the future made easy to see */
  let STYLE = "A";                    // "" = as published; A, B, C = options for Matt to choose from
  function glitchView(n, w, it, t) {
    const [gx, gy, gr] = it[1];
    if (!STYLE) return fig(110, w[0], w[1]) + it[0] + `<circle cx="${gx}" cy="${gy}" r="${gr + 6}" fill="#ffd34d" opacity=".28"/>` + ring(gx, gy, gr) + tag(250, gy < 120 ? 232 : 94, t);
    if (STYLE === "B") {             // the thing fills the picture, the detail ringed
      const k = 1.75, tx = 170 - 240 * k, ty = 150 - 150 * k;
      const X = gx * k + tx, Y = gy * k + ty;
      return `<g transform="translate(${tx} ${ty}) scale(${k})">${it[0]}</g>` + `<circle cx="${X}" cy="${Y}" r="${gr * k}" fill="none" stroke="#c0392b" stroke-width="5" stroke-dasharray="9 5"/>` + bigTag(Math.max(110, Math.min(230, X)), Y < 120 ? Math.min(244, Y + gr * k + 30) : Math.max(28, Y - gr * k - 14), t);
    }
    if (STYLE === "C") {             // everything else dims, a spotlight on the detail
      return fig(110, w[0], w[1]) + it[0] + `<defs><mask id="sp${n}"><rect width="340" height="260" fill="#fff"/><circle cx="${gx}" cy="${gy}" r="${gr + 10}" fill="#000"/></mask></defs><rect width="340" height="260" fill="#1a0a06" opacity=".62" mask="url(#sp${n})"/>` +
        `<circle cx="${gx}" cy="${gy}" r="${gr + 10}" fill="none" stroke="#ffd34d" stroke-width="5"/>` + bigTag(Math.max(110, Math.min(230, gx)), gy < 130 ? gy + gr + 44 : gy - gr - 26, t);
    }
    /* A: a magnifying glass shows the detail three times bigger */
    const Lx = 150, Ly = 80, Lr = 58, z = ZOOM[n] || 3;
    return fig(44, w[0], w[1]) + it[0] + ring(gx, gy, gr) +
      `<path d="M${Lx + Lr * .7} ${Ly + Lr * .7}L${gx - gr * .7} ${gy - gr * .7}" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>` +
      `<defs><clipPath id="lz${n}"><circle cx="${Lx}" cy="${Ly}" r="${Lr}"/></clipPath></defs><g clip-path="url(#lz${n})"><rect x="${Lx - Lr}" y="${Ly - Lr}" width="${2 * Lr}" height="${2 * Lr}" fill="${PAP}"/><g transform="translate(${Lx} ${Ly}) scale(${z}) translate(${-gx} ${-gy})">${it[0]}</g></g>` +
      `<circle cx="${Lx}" cy="${Ly}" r="${Lr}" fill="none" stroke="${INK}" stroke-width="6"/><circle cx="${Lx}" cy="${Ly}" r="${Lr - 4}" fill="none" stroke="#c0392b" stroke-width="3"/>` + bigTag(170, 250, t);   // the label sits on the ground, under the thing and its ring
  }
  const bigTag = (x, y, t) => { const hw = t.length * 5.6 + 10; x = Math.max(hw + 4, Math.min(336 - hw, x)); return `<rect x="${x - hw}" y="${y - 21}" width="${2 * hw}" height="30" rx="6" fill="${PAP}" stroke="#c0392b" stroke-width="2.4"/>` + T(x, y, t, 23, 0, "#a02a1c"); };
  /* where to tap: the box on the shelf (or the thing itself) */
  const TAP = {};
  for (let n = 1; n <= 30; n++) TAP[n] = EX[n] ? ({ 1: [250, 153], 8: [240, 160], 15: [240, 160], 19: [241, 140], 22: [170, 150], 26: [220, 160], 29: [246, 153], 30: [240, 160] })[n] : [240, 170];

  const cache = {};
  function pic(n, after) {
    const ch = STORY.chapters[n - 1];
    const city = TC.then(n, 340, 260, { year: ch.year, id: "p" + (after ? "a" : "b") }).replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "");
    const flat = n === 22 ? "" : ledge;
    return `<svg viewBox="0 0 340 260" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${ch.city} in ${ch.year}"><defs><radialGradient id="tv${n}${after ? "a" : "b"}" cx="50%" cy="50%" r="72%"><stop offset=".6" stop-color="#3a2014" stop-opacity="0"/><stop offset="1" stop-color="#3a2014" stop-opacity=".55"/></radialGradient></defs>
<svg x="0" y="0" width="340" height="260" viewBox="0 0 340 260">${city}</svg>${flat}${O[n](after)}<rect width="340" height="260" fill="url(#tv${n}${after ? "a" : "b"})" pointer-events="none"/></svg>`;
  }
  function get(n) {
    if (!O[n]) return null;
    if (!cache[n]) cache[n] = { before: pic(n, false), after: pic(n, true), tx: TAP[n][0] / 3.4, ty: TAP[n][1] / 2.6 };
    return cache[n];
  }
  const api = { get, style(x) { STYLE = x; for (const k in cache) delete cache[k]; }, item: n => IT[n] };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.NTTimePics = api;
})(typeof window !== "undefined" ? window : globalThis);
