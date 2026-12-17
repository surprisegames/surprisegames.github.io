/* The Time Train · chapter pictures: an old sepia photograph of the city in the chapter's year,
   and in front of it the one thing to tap (a ticket, a coin, a bell...). Our own drawings.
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

  const O = {
    1: a => card(110, 140, 130, 62, -6, `<text x="175" y="166" text-anchor="middle" font-family="'Playfair Display',serif" font-weight="700" font-size="15" fill="${INK}">CARRIAGE 9</text>${T(175, 188, "The train runs back.", 16)}${a ? `<circle cx="226" cy="152" r="5" fill="${WOOD}"/>` : ""}`),
    2: a => S(`M250 206V60M228 60H${a ? 330 : 310}M250 60L${a ? 320 : 300} 60M262 60V${a ? 150 : 120}`, 4) + `<rect x="${a ? 300 : 278}" y="${a ? 150 : 120}" width="22" height="14" fill="${WOOD}" stroke="${INK}" stroke-width="1.6"/>` + S("M242 206l8 -16l8 16", 2),
    3: a => `<path d="M100 206V100H240V206Z" fill="${a ? GL : "#8a6a4a"}" stroke="${INK}" stroke-width="2.4"/>${S("M170 100V206M100 150H240", 2)}<path d="M90 100L110 74H230L250 100Z" fill="${RED}" stroke="${INK}" stroke-width="2"/>${S("M110 100v10M130 100v10M150 100v10M170 100v10M190 100v10M210 100v10M230 100v10", 1.4)}${a ? `<circle cx="140" cy="176" r="9" fill="${PAP}" stroke="${INK}" stroke-width="1.4"/>${T(210, 180, "♪", 26)}` : ""}`,
    4: a => (a ? glow(170, 128, 60) : "") + S("M170 40V70", 2) + `<path d="M146 76h48l-6 92h-36z" fill="${a ? GL : "#8a6a4a"}" stroke="${INK}" stroke-width="2.4"/><path d="M140 76l30 -12l30 12z" fill="${BR}" stroke="${INK}" stroke-width="2"/><rect x="146" y="168" width="48" height="10" fill="${BR}" stroke="${INK}" stroke-width="2"/>${a ? `<path d="M170 148q-8 -12 0 -26q8 14 0 26z" fill="#e2b25c"/>` : ""}`,
    5: a => (a ? glow(170, 160, 44) : "") + coin(170, 168, 26, true) + (a ? T(170, 126, "one coin a day", 20) : ""),
    6: a => `<path d="M80 200L170 186L260 200V120L170 108L80 120Z" fill="${PAP}" stroke="${INK}" stroke-width="2"/>${S("M170 108V186", 1.6)}${S("M96 134h60M96 146h56M96 158h62M184 132h60M184 144h54", 1)}${a ? `<path d="M170 108Q210 60 250 96L250 120L170 108Z" fill="#efe0c0" stroke="${INK}" stroke-width="1.6"/>${S("M190 106q20 -24 46 -10", 1)}` : ""}`,
    7: a => S("M70 80H270", 5) + [100, 150, 200, 250].map((x, j) => S(`M${x} 80V100`, 2) + bell(x, 140, 1.4, a ? (j % 2 ? 12 : -12) : 0)).join("") + (a ? S("M84 150q-8 8 0 16M266 150q8 8 0 16", 2) : ""),
    8: a => env(116, 140, a, -4),
    9: a => `<path d="M0 170Q170 150 340 170V260H0Z" fill="#c49c76"/>${S("M30 196q30 -8 60 0M150 214q30 -8 60 0M240 190q30 -8 60 0", 1.4)}${a ? `<ellipse cx="170" cy="186" rx="40" ry="8" fill="none" stroke="${INK}" stroke-width="1.6"/><ellipse cx="170" cy="186" rx="70" ry="14" fill="none" stroke="${INK}" stroke-width="1" opacity=".6"/>` : ""}`,
    10: a => card(a ? 92 : 128, a ? 110 : 140, a ? 156 : 84, a ? 92 : 56, a ? -3 : 8, a ? `<text x="170" y="142" text-anchor="middle" font-family="Caveat,cursive" font-size="17" fill="${INK}">Who wrote to you?</text><text x="170" y="164" text-anchor="middle" font-family="Caveat,cursive" font-size="17" fill="${INK}">Choose.</text>` + coin(226, 186, 9, true) : S("M140 160h60M140 172h48M140 184h56", 1)),
    11: a => [92, 152, 212].map(x => `<rect x="${x}" y="100" width="40" height="60" fill="${a ? GL : "#8a6a4a"}" stroke="${INK}" stroke-width="2.2"/>${S(`M${x + 20} 100V160M${x} 130H${x + 40}`, 1.4)}${a ? `<path d="M${x + 20} 152v-10" stroke="${INK}" stroke-width="3"/><path d="M${x + 20} 140q-3 -5 0 -9q3 4 0 9z" fill="#e2b25c"/>` : ""}`).join(""),
    12: a => `<path d="M120 204q-6 -40 30 -50q40 -6 56 18q14 30 -6 34z" fill="#b8a48a" stroke="${INK}" stroke-width="2"/>${S("M140 170l10 6M176 164l-6 10", 1.2)}${a ? T(166, 192, "1945", 22) : ""}`,
    13: a => tin(134, 150, a, a),
    14: a => `<rect x="196" y="40" width="70" height="56" fill="${a ? GL : "#8a6a4a"}" stroke="${INK}" stroke-width="2.4"/>${S("M231 40V96", 1.6)}` + S("M150 206L210 100M176 206L236 100M156 194h26M166 176h26M176 158h26M186 140h26M196 122h26", 3) + (a ? T(232, 80, "baa", 20) : ""),
    15: a => `<rect x="116" y="150" width="108" height="50" fill="${WOOD}" stroke="${INK}" stroke-width="2"/>` + (a ? `<path d="M116 150l10 -44h108l-10 44z" fill="#8a5a3a" stroke="${INK}" stroke-width="2"/>${card(140, 134, 60, 22, -4, T(170, 150, "1971", 16))}` : `<rect x="112" y="138" width="116" height="14" fill="#8a5a3a" stroke="${INK}" stroke-width="2"/><rect x="164" y="146" width="12" height="10" fill="${BR}" stroke="${INK}" stroke-width="1.4"/>`),
    16: a => `<ellipse cx="170" cy="176" rx="74" ry="24" fill="#2a1a14" stroke="${INK}" stroke-width="2"/><ellipse cx="170" cy="176" rx="24" ry="8" fill="${RED}"/><ellipse cx="170" cy="176" rx="3" ry="1.4" fill="${PAP}"/>${S("M110 176q60 -22 120 0", .8)}` + (a ? T(122, 128, "♪", 30) + T(220, 118, "♫", 30) : ""),
    17: a => `<path d="M100 120h140v80h-140z" fill="#7a5034" stroke="${INK}" stroke-width="2.2"/><path d="M100 120q70 ${a ? -40 : 46} 140 0" fill="#8a5a3a" stroke="${INK}" stroke-width="2.2"/>${S("M110 120q-20 -40 60 -60q80 20 60 60", 3)}${a ? card(144, 92, 54, 30, -10, S("M152 104h36", 1)) : ""}`,
    18: a => S("M30 150H310M30 176H310M60 150V206M120 150V206M180 150V206M240 150V206M300 150V206", 4) + (a ? S("M180 140q-6 -6 0 -12M190 138q-6 -10 0 -18", 1.6) : ""),
    19: a => clockFace(170, 150, 46, a ? 9 : 11, a ? 15 : 59, a ? GL : PAP) + `<rect x="162" y="96" width="16" height="10" fill="${BR}" stroke="${INK}" stroke-width="1.6"/>`,
    20: a => a ? card(110, 112, 120, 84, -3, `<rect x="122" y="122" width="96" height="62" fill="#b8a48a"/>${S("M130 176q20 -30 40 -10q16 -24 40 4", 1.4)}<circle cx="146" cy="138" r="6" fill="${PAP}"/>`) + S("M86 196q30 -20 40 6M244 196q-30 -18 -44 6", 1.6, "#f3ece0") : `<path d="M110 200q-10 -60 60 -70q74 6 60 70z" fill="#f3ece0" stroke="${INK}" stroke-width="1.6"/>${S("M130 180q20 -20 40 -6q20 -18 40 6", 1)}`,
    21: a => card(a ? 90 : 96, 130, 80, 50, a ? 0 : -10, T(a ? 130 : 136, 160, "No. 9", 18)) + card(a ? 170 : 180, 130, 80, 50, a ? 0 : 12, T(a ? 210 : 220, 160, "No. 9", 18)) + (a ? S("M170 124v62", 1.4) : ""),
    22: a => a ? `<path d="M130 190a40 26 0 0 1 80 0z" fill="#e8c94a" stroke="${INK}" stroke-width="2"/><path d="M138 190a32 18 0 0 1 64 0z" fill="#f6e48a"/>${S("M170 190v-16M150 186l10 -12M190 186l-10 -12", 1)}` + `<path d="M216 194a20 12 0 0 1 40 0z" fill="#e8c94a" stroke="${INK}" stroke-width="2"/>` : `<ellipse cx="170" cy="176" rx="40" ry="28" fill="#e8c94a" stroke="${INK}" stroke-width="2"/>${S("M206 168l10 -6", 2)}`,
    23: a => `<rect x="60" y="70" width="220" height="130" fill="#5a4034"/>` + [[100, 110], [170, 150], [240, 104]].map(([x, y]) => S(`M${x - 12} ${y}l24 0M${x} ${y - 12}l0 24`, 3).replace(INK, a ? "#f6e48a" : "#e9dcc6")).join("") + (a ? S("M112 116Q170 200 228 110", 2).replace(INK, "#f6e48a") : ""),
    24: a => `<rect x="110" y="60" width="120" height="140" fill="${a ? "#e9d2ae" : "#5a4034"}" stroke="${INK}" stroke-width="3"/>${S("M170 60V200M110 130H230", 2.4)}${a ? S("M128 168q20 -30 40 -12", 1.4) + T(200, 110, "hello", 18) : ""}`,
    25: a => card(96, 104, 150, 96, -4, S("M110 126h118M110 140h110M110 154h120M110 168h70", 1.1) + `<circle cx="200" cy="172" r="${a ? 4 : 7}" fill="${INK}"/>${a ? "" : `<circle cx="202" cy="170" r="2" fill="#fff"/><path d="M200 179q2 10 0 16q-2 -6 0 -16z" fill="${INK}"/>`}`),
    26: a => (a ? glow(170, 150, 40) : "") + `<path d="M148 110h44l-6 70h-32z" fill="#efe4cc" fill-opacity=".7" stroke="${INK}" stroke-width="2"/><path d="M152 140h36l-3 40h-30z" fill="#c9a06a" opacity=".7"/><rect x="152" y="180" width="36" height="8" fill="${PAP}" stroke="${INK}" stroke-width="1.6"/>` + (a ? S("M130 120q-8 10 0 20M210 120q8 10 0 20M122 112q-12 18 0 36M218 112q12 18 0 36", 1.6) : ""),
    27: a => clockFace(170, 148, 40, a ? 6 : 3, a ? 0 : 45) + `<rect x="164" y="98" width="12" height="12" fill="${BR}" stroke="${INK}" stroke-width="1.6"/>` + S("M150 104q20 -20 40 0", 2) + (a ? T(230, 120, "tick", 18) : ""),
    28: a => tin(104, 150, a, false) + tin(176, 150, a, false).replace(/x="(\d+)"/, 'x="$1"') + (a ? card(132, 104, 76, 34, -4, T(170, 126, "for the 9.15", 16)) : ""),
    29: a => `<path d="M0 200H340V260H0Z" fill="#8a7466"/><path d="M0 200H340" stroke="${PAP}" stroke-width="5" stroke-dasharray="${a ? "0" : "22 10"}"/>${a ? S("M120 224q10 -6 20 0M160 236q10 -6 20 0M200 224q10 -6 20 0", 2) : ""}`,
    30: a => (a ? glow(170, 120, 70) : "") + `<rect x="160" y="150" width="20" height="56" fill="${WOOD}" stroke="${INK}" stroke-width="2"/>` + clockFace(170, 112, 46, 9, a ? 15 : 14, a ? GL : PAP) + (a ? S("M226 90q12 22 0 44M240 80q18 32 0 64M114 90q-12 22 0 44M100 80q-18 32 0 64", 2) : "")
  };
  /* where to tap, in % of the picture */
  const TAP = { 1: [175, 170], 2: [290, 120], 3: [170, 150], 4: [170, 120], 5: [170, 168], 6: [170, 150], 7: [175, 135], 8: [171, 175], 9: [170, 200], 10: [170, 168],
    11: [172, 130], 12: [162, 182], 13: [170, 168], 14: [205, 150], 15: [170, 160], 16: [170, 176], 17: [170, 150], 18: [180, 170], 19: [170, 150], 20: [170, 172],
    21: [175, 155], 22: [170, 176], 23: [170, 135], 24: [170, 130], 25: [171, 150], 26: [170, 150], 27: [170, 148], 28: [175, 172], 29: [170, 214], 30: [170, 112] };

  const cache = {};
  function pic(n, after) {
    const ch = STORY.chapters[n - 1];
    const city = TC.then(n, 340, 260, { year: ch.year, id: "p" + (after ? "a" : "b") }).replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "");
    const flat = n === 2 || n === 9 || n === 29 || n === 30 ? "" : ledge;
    return `<svg viewBox="0 0 340 260" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${ch.city} in ${ch.year}"><defs><radialGradient id="tv${n}${after ? "a" : "b"}" cx="50%" cy="50%" r="72%"><stop offset=".6" stop-color="#3a2014" stop-opacity="0"/><stop offset="1" stop-color="#3a2014" stop-opacity=".55"/></radialGradient></defs>
<svg x="0" y="0" width="340" height="260" viewBox="0 0 340 260">${city}</svg>${flat}${O[n](after)}<rect width="340" height="260" fill="url(#tv${n}${after ? "a" : "b"})" pointer-events="none"/></svg>`;
  }
  function get(n) {
    if (!O[n]) return null;
    if (!cache[n]) cache[n] = { before: pic(n, false), after: pic(n, true), tx: TAP[n][0] / 3.4, ty: TAP[n][1] / 2.6 };
    return cache[n];
  }
  const api = { get };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.NTTimePics = api;
})(typeof window !== "undefined" ? window : globalThis);
