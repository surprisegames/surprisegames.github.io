/* The Time Train: 30 cities, each drawn twice: "then" (sepia, the year of the chapter) and "now" (style C, night).
   Our own drawings. Same space as cities.js: landmarks between x 0 and 280, street level y 300.
   Each city marks ONE difference with k.dz(x, y, w, h): the thing the player taps on the arrival picture.
   NTTimeCities.split(n, w, h, opts)  the arrival scene: then on the left, now on the right
   NTTimeCities.then(n, w, h, opts)   only the past (on the way, and behind the chapter pictures) */
(function (root) {
  "use strict";
  const K = (root.NTCities || require("./cities.js")).kit;
  const DARK = "#1c060d", LIT = "#ffd9b8";
  const f = n => Math.round(n * 10) / 10;
  /* colour words inside a drawing, swapped for each era */
  const ERA = {
    then: { "#1c060d": "#7a4a3a", "#ffd9b8": "#fbeedd", "@W": "#d8b791", "@w": "#c49c76", "@A": "#a8432c", "@G": "#8a5a48", "@L": "#5a3024", "@P": "#e9cfae" },
    now: { "#1c060d": "#1c060d", "#ffd9b8": "#ffd9b8", "@W": "#3b1222", "@w": "#5e1a2c", "@A": "#ffd9b8", "@G": "#6d6a72", "@L": "#ffd9b8", "@P": "#2a0a14" }
  };
  function paint(s, era) { const m = ERA[era]; return s.replace(/#1c060d|#ffd9b8|@[WwAGLP]/g, x => m[x]); }

  function kit(n) {
    const k = K.Kit(5000 + n * 131);
    k.diff = null;
    k.dz = (x, y, w, h) => { k.diff = [x, y, w, h]; return k; };
    k.out = d => { k.top.push(`<path d="${d}" fill="${DARK}" stroke="@P" stroke-width="1.4" stroke-linejoin="round"/>`); return k; };   // outlined: stands out against buildings
    k.fill = (d, col, extra) => { k.top.push(`<path d="${d}" fill="${col}"${extra || ""}/>`); return k; };
    k.water = (y, col) => k.behind(`<rect x="-480" y="${y}" width="1240" height="${304 - y}" fill="${col || "@W"}"/>`);
    k.minaret = (cx, h, w) => { w = w || 5; k.rect(cx - w / 2, 300 - h, w, h + 2, false); k.rect(cx - w / 2 - 1.5, 300 - h * .72, w + 3, 2.5, false); return k.spire(cx, 300 - h, w, h * .16); };
    k.person = (x, hat, s, base) => {
      s = s || 1.6; const b = base || 301, P = (dx, dy) => `${f(x + dx * s)} ${f(b + dy * s)}`;
      let d = `M${P(-3, 0)}V${f(b - 15 * s)}Q${P(0, -19)} ${P(3, -15)}V${f(b)}ZM${P(-2.6, -20)}a${f(2.6 * s)} ${f(2.6 * s)} 0 1 0 ${f(5.2 * s)} 0a${f(2.6 * s)} ${f(2.6 * s)} 0 1 0 ${f(-5.2 * s)} 0Z`;
      k.out(d);
      if (hat) k.out(`M${P(-4.4, -21.8)}H${f(x + 4.4 * s)}V${f(b - 20.4 * s)}H${f(x - 4.4 * s)}ZM${P(-2.6, -21.6)}V${f(b - 25.4 * s)}H${f(x + 2.6 * s)}V${f(b - 21.6 * s)}Z`);
      return k;
    };
    k.cat = (x, y, s) => { s = s || 1; return k.p(`M${f(x)} ${f(y)}q${f(2 * s)} ${f(-7 * s)} ${f(7 * s)} ${f(-6 * s)}l${f(1 * s)} ${f(-3 * s)}l${f(1.5 * s)} ${f(2.5 * s)}l${f(1.5 * s)} ${f(-2.5 * s)}l${f(1 * s)} ${f(3.5 * s)}q${f(1 * s)} ${f(4 * s)} ${f(-1 * s)} ${f(5.5 * s)}Z`).stroke(`M${f(x)} ${f(y)}q${f(-5 * s)} ${f(-1 * s)} ${f(-4 * s)} ${f(-7 * s)}`, 1.3); };
    k.lamp = (x, h, kind, s, base) => {                         // kind: gas (a lantern) or el (a modern lamp)
      s = s || 1.3; const b = base || 300, t = b - h;
      k.line(x, b, x, t, 1.8);
      if (kind === "gas") { k.p(`M${f(x - 4 * s)} ${f(t + s)}L${f(x - 3 * s)} ${f(t - 9 * s)}H${f(x + 3 * s)}L${f(x + 4 * s)} ${f(t + s)}Z`).spire(x, t - 9 * s, 9 * s, 4 * s); k.glow(`<path d="M${f(x - 2 * s)} ${f(t - s)}q${f(2 * s)} ${f(-7 * s)} ${f(4 * s)} 0z" fill="@A"/>`); }
      else { k.line(x, t, x + 9 * s, t - 3 * s, 1.8); k.p(`M${f(x + 6 * s)} ${f(t - 4 * s)}h${f(9 * s)}v${f(3 * s)}h${f(-9 * s)}Z`); k.glow(`<path d="M${f(x + 7 * s)} ${f(t - s)}l${f(-3 * s)} ${f(11 * s)}h${f(14 * s)}l${f(-3 * s)} ${f(-11 * s)}z" fill="${LIT}" opacity=".45"/>`); }
      return k;
    };
    k.clockHands = (cx, cy, r, hh, mm, col) => {
      const a1 = (hh % 12 + mm / 60) / 12 * Math.PI * 2, a2 = mm / 60 * Math.PI * 2;
      k.glow(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${LIT}" opacity=".95"/><path d="M${cx} ${cy}L${f(cx + Math.sin(a1) * r * .55)} ${f(cy - Math.cos(a1) * r * .55)}M${cx} ${cy}L${f(cx + Math.sin(a2) * r * .85)} ${f(cy - Math.cos(a2) * r * .85)}" stroke="${col || DARK}" stroke-width="${r > 6 ? 1.6 : 1.1}" stroke-linecap="round"/>`);
      return k;
    };
    return k;
  }
  const EDGE = K.EDGE, street = K.street;

  /* ---------------- the 30 cities: c(k, then) ---------------- */
  const C = [];

  // 1 Bilbao 2026: a museum of curved silver petals, the red-arched bridge, the station clock
  C[1] = (k, then) => {
    EDGE(k, 20, 40, "flat"); k.water(286);
    k.p("M40 300C40 262 70 250 92 262C96 232 128 226 140 248C150 222 182 222 186 250C204 238 226 252 220 300Z");
    k.stroke("M70 300C76 276 100 268 118 280M150 300C150 270 176 262 196 276", 1.6);
    k.p("M150 248L158 226L164 250Z").rect(228, 286, 60, 4, false).p("M232 288Q258 258 284 288Z");
    street(k, 0, 40, 18, 34, "flat");
    k.box(236, 30, 70).rect(240, 196, 22, 40).spire(251, 196, 24, 16);
    k.clockHands(251, 214, 9, then ? 23 : 9, then ? 59 : 15); k.dz(238, 200, 26, 28);
  };
  // 2 Bordeaux 2023: the long stone square by the river; a crane, later a new tower
  C[2] = (k, then) => {
    EDGE(k, 22, 34, 3); k.water(288);
    k.box(10, 150, 34).p("M10 266L22 258H148L160 266Z").dome(85, 258, 16, 12).rect(83, 238, 4, 8, false);
    for (let x = 18; x < 155; x += 14) k.litRect(x, 272, 6, 10, .55);
    k.p("M176 288L200 276L224 288Z").p("M190 288V300H210V288Z");
    if (then) { k.crane(238, 120, -1); k.box(224, 30, 26); }
    else { k.box(226, 26, 118).p("M226 182L239 168L252 182Z").rect(232, 190, 4, 70, false); }
    k.dz(206, 168, 52, 132);
  };
  // 3 Lyon 2019: the white basilica on its hill above two rivers; a café on the platform
  C[3] = (k, then) => {
    EDGE(k, 18, 32, 1); k.hill(-40, 200, 210);
    k.rect(52, 182, 64, 34).rect(48, 168, 10, 48).rect(110, 168, 10, 48).crenel(48, 168, 10, 2).crenel(110, 168, 10, 2).tri(58, 52, 182, 14);
    k.p("M162 196L166 140L170 196Z").rect(164, 140, 4, 6, false);
    street(k, 120, 290, 20, 40, "flat");
    if (then) { k.p("M188 272H252L246 262H194Z").rect(192, 272, 3, 28, false).rect(245, 272, 3, 28, false).p("M206 292h14v2h-14ZM212 294v6h2v-6ZM226 292h14v2h-14ZM232 294v6h2v-6Z"); k.glow(`<path d="M194 264h52" stroke="@A" stroke-width="2" stroke-dasharray="4 3"/>`); }
    k.dz(184, 254, 72, 46);
  };
  // 4 Geneva 2015: the lake fountain, the cathedral towers, a clock on the quay
  C[4] = (k, then) => {
    EDGE(k, 18, 30, "flat"); k.water(278);
    k.glow(`<path d="M150 278Q146 180 152 96Q158 180 154 278Z" fill="${LIT}" opacity=".7"/><path d="M140 278Q150 260 166 278" stroke="${LIT}" stroke-width="2" fill="none" opacity=".6"/>`);
    k.rect(30, 214, 26, 70).rect(70, 214, 26, 70).rect(52, 196, 22, 88).p("M52 196L63 176L74 196Z").p("M30 214L43 204L56 214ZM70 214L83 204L96 214Z");
    k.p("M0 286H130V300H0Z").p("M170 286H290V300H170Z");
    k.rect(222, 214, 22, 74).p("M220 214L233 198L246 214Z");
    k.glow(`<circle cx="233" cy="232" r="8" fill="${then ? LIT : "#120308"}" stroke="${LIT}" stroke-width="1.4"/><path d="M233 232V226M233 232H237" stroke="${then ? DARK : LIT}" stroke-width="1.3"/>`);
    k.dz(220, 220, 26, 24);
  };
  // 5 Strasbourg 2011: the cathedral with its single spire, timbered houses, tram lines in the square
  C[5] = (k, then) => {
    EDGE(k, 22, 40, 1);
    k.rect(90, 150, 70, 150).p("M90 150L125 132L160 150Z").rect(130, 96, 22, 56).p("M128 96L141 30L154 96Z");
    k.litArch(112, 184, 26, 34); k.litRect(136, 112, 3, 10, .7);
    street(k, 0, 86, 34, 60, 1); street(k, 166, 280, 30, 56, 1);
    for (let x = 6; x < 80; x += 16) k.line(x, 300 - 40, x + 10, 300 - 30, 1);
    if (then) k.top.push(`<path d="M-20 297L300 289M-20 302L300 294" stroke="@A" stroke-width="2.6"/><path d="M-20 299.5L300 291.5" stroke="@A" stroke-width="1" stroke-dasharray="3 6"/>`);
    else k.top.push(`<path d="M-20 296L300 288" stroke="#2a0a14" stroke-width=".5"/>`);
    k.dz(20, 280, 240, 22);
  };
  // 6 Luxembourg 2007: the old stone arches over the valley, the cliff, a high bridge that changes colour
  C[6] = (k, then) => {
    EDGE(k, 18, 30, "flat");
    k.p("M-470 300V226L-10 222L30 240L30 300Z").p("M250 300V236L290 224L740 228V300Z");
    k.p("M30 240H250V250H232Q212 300 192 250H182Q160 300 140 250H128Q108 300 88 250H78Q58 300 40 250H30Z");
    k.rect(-30, 196, 20, 30).p("M-32 196L-20 182L-8 196Z").rect(270, 200, 18, 30).spire(279, 200, 18, 22);
    k.fill("M30 176H250V181H30ZM60 181V240M110 181V240M160 181V240M210 181V240", then ? "@A" : "@G", ` stroke="${then ? "@A" : "@G"}" stroke-width="4"`);
    k.dz(26, 168, 228, 22);
  };
  // 7 Bruges 2003: the tall belfry, stepped gables, the canal, a windmill on the bank
  C[7] = (k, then) => {
    EDGE(k, 24, 44, 2); k.water(290);
    k.rect(118, 140, 40, 150).rect(124, 96, 28, 46).rect(130, 66, 16, 32).crenel(118, 140, 40, 4).crenel(124, 96, 28, 3).spire(138, 66, 16, 12);
    k.clock(138, 118, 6);
    street(k, 0, 116, 40, 66, "step"); street(k, 160, 214, 36, 60, "step");
    if (then) { k.rect(244, 230, 14, 60).p("M240 230L251 212L262 230Z"); k.stroke("M251 214L231 192M251 214L273 196M251 214L229 234M251 214L271 236", 3.2); }
    else street(k, 214, 280, 32, 48, "step");
    k.dz(224, 188, 54, 104);
  };
  // 8 Ghent 1999: the castle by the water, three towers in a row; fireworks over the castle
  C[8] = (k, then) => {
    EDGE(k, 24, 40, 2); k.water(292);
    k.rect(56, 220, 110, 72).crenel(56, 220, 110, 9).rect(96, 176, 34, 46).crenel(96, 176, 34, 4);
    k.rect(176, 150, 22, 142).spire(187, 150, 22, 30).rect(214, 170, 26, 122).p("M212 170L227 136L242 170Z");
    k.litArch(106, 196, 12, 18); k.litRect(184, 180, 6, 10);
    street(k, 0, 56, 30, 52, "step"); street(k, 240, 280, 30, 52, "step");
    if (then) k.top.push(`<g stroke="@A" stroke-width="1.6" stroke-linecap="round">${[[86, 112], [134, 92], [160, 124]].map(([x, y]) => [0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path d="M${f(x + Math.cos(a * Math.PI / 180) * 5)} ${f(y + Math.sin(a * Math.PI / 180) * 5)}L${f(x + Math.cos(a * Math.PI / 180) * 13)} ${f(y + Math.sin(a * Math.PI / 180) * 13)}"/>`).join("")).join("")}</g>`);
    k.dz(66, 72, 112, 70);
  };
  // 9 Rotterdam 1995: tilted cube houses, the wide river; later a bridge with a white bent pylon
  C[9] = (k, then) => {
    EDGE(k, 24, 60, "flat"); k.water(270);
    [[14, 236], [40, 236], [66, 236]].forEach(([x, y]) => k.p(`M${x} ${y}L${x + 13} ${y - 13}L${x + 26} ${y}L${x + 13} ${y + 13}Z`).rect(x + 11, y + 12, 4, 300 - y - 10, false));
    k.box(0, 92, 40); k.box(214, 26, 120).box(244, 20, 86).box(266, 26, 140);
    if (!then) { k.p("M96 262H210V266H96Z"); k.p("M140 264L150 168L156 170L150 264Z"); k.stroke("M151 176L104 262M151 176L118 262M151 176L132 262M152 186L196 262M152 196L182 262", 1); }
    else k.p("M120 266q10 -4 20 0z");
    k.dz(98, 162, 114, 104);
  };
  // 10 Bremen 1991: the town hall with its green roof, the cathedral's two spires, four musicians in bronze
  C[10] = (k, then) => {
    EDGE(k, 22, 38, 2);
    k.rect(10, 236, 110, 64).p("M10 236L65 214L120 236Z"); for (let x = 18; x < 116; x += 16) k.litArch(x, 250, 8, 16);
    k.rect(146, 140, 20, 160).rect(184, 140, 20, 160).spire(156, 140, 20, 56).spire(194, 140, 20, 56).rect(146, 196, 58, 104);
    k.p("M120 300V292h10v-6h-2l2 -8l4 2l2 -6l3 5l3 -4l1 6l-3 3v8h4v8Z");
    k.box(214, 62, 66);
    if (then) k.top.push(`<g fill="@P" stroke="@A" stroke-width="1">${[[218, 240, 16, 20], [236, 238, 14, 18], [252, 242, 18, 22], [220, 264, 17, 18], [240, 262, 15, 20], [258, 268, 14, 16]].map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}"/>`).join("")}</g>`);
    k.dz(212, 234, 66, 66);
  };
  // 11 Leipzig 1987: a tall tower like an open book, the old town hall, a long row of windows
  C[11] = (k, then) => {
    EDGE(k, 20, 36, "flat");
    k.p("M190 300V110Q214 100 236 116V300Z").rect(208, 96, 6, 14, false);
    k.rect(20, 236, 100, 64).p("M20 236L70 222L120 236Z").rect(62, 186, 16, 52).spire(70, 186, 16, 18);
    k.box(120, 66, 70); k.box(240, 44, 50);
    for (let x = 126; x < 182; x += 11) for (let y = 240; y < 290; y += 14) {
      if (then) k.glow(`<rect x="${x}" y="${y}" width="5" height="8" fill="#2a1208" opacity=".55"/><path d="M${x + 2.5} ${y + 7}v-3" stroke="@A" stroke-width="1.6"/><circle cx="${x + 2.5}" cy="${y + 3}" r="1.2" fill="@A"/>`);
      else k.litRect(x, y, 5, 8, .95);
    }
    k.dz(120, 232, 68, 64);
  };
  // 12 Dresden 1983: the great stone dome by the river (in 1983 only a heap of stones), the palace spire
  C[12] = (k, then) => {
    EDGE(k, 20, 36, 3); k.water(290);
    k.rect(20, 210, 26, 80).rect(26, 170, 14, 42).p("M24 170L33 120L42 170Z").rect(50, 236, 70, 54).dome(85, 236, 18, 10);
    if (then) k.p("M140 300Q150 270 166 276Q176 254 190 268Q204 260 214 280Q226 278 232 300Z").rect(176, 246, 8, 24, false);
    else { k.rect(146, 220, 80, 80).dome(186, 220, 38, 54).rect(182, 156, 8, 12, false).spire(186, 156, 8, 10); k.rect(140, 230, 8, 70).rect(224, 230, 8, 70); k.litArch(180, 254, 12, 20); }
    street(k, 236, 280, 24, 40, 3);
    k.dz(136, 150, 100, 150);
  };
  // 13 Wrocław 1979: the town hall with its gothic gables and tall tower; a horse and cart, later a car
  C[13] = (k, then) => {
    EDGE(k, 24, 46, 2);
    k.rect(40, 210, 120, 80).tri(40, 40, 210, 34).tri(80, 40, 210, 34).tri(120, 40, 210, 34).rect(150, 150, 22, 140).p("M148 150L161 104L174 150Z");
    k.clock(161, 166, 6); for (let x = 50; x < 150; x += 20) k.litArch(x, 236, 9, 18);
    street(k, 176, 280, 30, 58, "step");
    if (then) { k.out("M190 300l3-20l11 -6l8 3l3 -9l6 3l-3 11l-6 3v15h-4v-11h-9v11Z").out("M222 284h34v10h-34ZM226 300a6 6 0 1 1 12 0ZM242 300a6 6 0 1 1 12 0Z").stroke("M218 284l-8 4", 1.6); }
    else { k.out("M192 300v-11q2 -7 12 -9l8 -8h28l10 8q10 1 12 9v11Z"); k.out("M200 300a6 6 0 1 1 12 0ZM242 300a6 6 0 1 1 12 0Z"); k.glow(`<rect x="214" y="280" width="9" height="5" fill="${LIT}" opacity=".7"/><rect x="225" y="280" width="9" height="5" fill="${LIT}" opacity=".7"/>`); }
    k.dz(186, 262, 80, 40);
  };
  // 14 Poznań 1975: the town hall with three arched storeys and a tower; at noon two goats come out to butt heads
  C[14] = (k, then) => {
    EDGE(k, 24, 40, 1);
    k.rect(70, 200, 140, 100).crenel(70, 200, 140, 11).rect(124, 120, 32, 82).rect(132, 70, 16, 52).dome(140, 70, 9, 12).spire(140, 58, 4, 12);
    for (let r = 0; r < 3; r++) for (let x = 76; x < 206; x += 16) k.litArch(x, 218 + r * 26, 9, 16);
    k.clock(140, 140, 8);
    street(k, 0, 70, 26, 50, 1); street(k, 210, 280, 26, 50, 1);
    k.rect(110, 164, 60, 6, false);
    if (!then) { k.top.push(`<g fill="@A"><path d="M112 164h16l2 -8l5 -2l2 5l-3 4v1h-22zM168 164h-16l-2 -8l-5 -2l-2 5l3 4v1h22z"/><path d="M134 154l3 -5M146 154l-3 -5" stroke="@A" stroke-width="1.6"/></g>`); }
    else k.glow(`<rect x="124" y="152" width="32" height="12" fill="#5a3024"/><path d="M140 152v12" stroke="@A" stroke-width="1.2"/>`);
    k.dz(110, 144, 60, 26);
  };
  // 15 Vilnius 1971: the red brick tower on the hill, the white bell tower, a stone gate
  C[15] = (k, then) => {
    EDGE(k, 20, 36, 3); k.hill(-30, 120, 214);
    k.rect(30, 172, 22, 44).crenel(30, 172, 22, 3).rect(38, 162, 6, 10, false);
    k.rect(140, 170, 20, 130).rect(143, 140, 14, 32).p("M141 140L150 120L159 140Z");
    street(k, 100, 196, 22, 40, 3);
    k.rect(196, 216, 70, 84).crenel(196, 216, 70, 6); k.glow(`<path d="M218 300V262A13 13 0 0 1 244 262V300Z" fill="#2a0a14"/>`);
    k.litRect(224, 230, 18, 12, .8);
    if (!then) { k.line(231, 216, 231, 184, 1.6); k.fill("M231 184h22l-5 6l5 6h-22Z", "@A"); }
    k.dz(204, 176, 60, 72);
  };
  // 16 Riga 1967: the tall church spire, the house with a black cat on its turret
  C[16] = (k, then) => {
    EDGE(k, 24, 44, 1);
    k.rect(36, 160, 32, 140).rect(42, 104, 20, 58).p("M40 104L52 30L64 104Z").rect(46, 120, 3, 3, false);
    k.rect(110, 210, 70, 90).p("M106 210L145 190L184 210Z").rect(170, 176, 18, 40).spire(179, 176, 20, 22);
    street(k, 180, 280, 34, 52, 1); street(k, 70, 110, 30, 46, 1);
    k.cat(176, 154, 1.5);
    if (then) { k.cat(124, 196, 1.4); k.cat(212, 248, 1.4); k.cat(80, 264, 1.4); k.cat(250, 250, 1.4); }
    k.dz(66, 228, 206, 72);
  };
  // 17 Tallinn 1963: the hill with red-roof towers, a tall church spire, a lighthouse by the harbour
  C[17] = (k, then) => {
    EDGE(k, 18, 32, 1); k.water(290); k.hill(-20, 160, 230);
    k.rect(20, 196, 16, 40).spire(28, 196, 18, 26).rect(50, 204, 14, 30).spire(57, 204, 16, 22).rect(80, 120, 22, 116).p("M78 120L91 40L104 120Z");
    street(k, 110, 200, 26, 44, 1);
    k.p("M226 290L230 186H242L246 290Z").rect(228, 178, 16, 10).spire(236, 178, 18, 10);
    if (then) k.glow(`<path d="M244 182L292 170V196Z" fill="@A" opacity=".55"/><circle cx="236" cy="183" r="4" fill="@A"/>`);
    else k.glow(`<rect x="231" y="180" width="10" height="6" fill="#2a0a14"/>`);
    k.dz(216, 162, 50, 128);
  };
  // 18 Helsinki 1959: the white cathedral with a green dome and four small ones, a ship in the harbour
  C[18] = (k, then) => {
    EDGE(k, 18, 30, "flat"); k.water(286);
    k.rect(-10, 220, 116, 66).p("M-10 220L48 206L106 220Z").rect(26, 170, 44, 50).dome(48, 170, 24, 34).rect(46, 128, 4, 10, false);
    [8, 88].forEach(x => k.rect(x - 5, 200, 10, 20).dome(x, 200, 5, 8));
    for (let x = 0; x < 100; x += 12) k.rect(x, 270, 4, 16, false);
    k.rect(176, 220, 30, 66).onion(191, 220, 18, 26).onion(176, 240, 10, 14).onion(206, 240, 10, 14);
    if (then) { k.p("M118 286L126 300H170L176 286Z").rect(138, 262, 10, 24).p("M136 262h14v-4h-14Z"); k.stroke("M143 254q-6 -8 2 -14q8 -6 0 -14", 2.6); }
    else { k.p("M110 286L118 300H176L182 286Z").rect(122, 272, 54, 14).rect(130, 262, 34, 10).rect(152, 250, 8, 12, false); for (let x = 126; x < 172; x += 8) k.litRect(x, 276, 4, 4); }
    k.dz(110, 222, 74, 78);
  };
  // 19 Bratislava 1955: the castle on the hill, a square with four corner towers, the river and its bridge
  C[19] = (k, then) => {
    EDGE(k, 20, 34, 3); k.water(288); k.hill(10, 270, 210);
    k.rect(90, 150, 100, 62);
    [90, 182].forEach(x => k.rect(x - 4, 126, 16, 86));
    if (!then) { k.p("M88 150L140 120L192 150Z"); [90, 182].forEach(x => k.p(`M${x - 6} 126L${x + 4} 108L${x + 14} 126Z`)); }
    else { k.crenel(90, 150, 100, 9); [90, 182].forEach(x => k.crenel(x - 4, 126, 16, 2)); }
    for (let x = 100; x < 178; x += 16) k.litRect(x, 166, 6, 10, then ? .3 : .85);
    k.p("M-20 284H300V288H-20Z").rect(60, 236, 8, 52).p("M64 236L10 284M64 236L120 284").stroke("M64 236L10 284M64 236L120 284", 1.2);
    k.dz(80, 100, 120, 58);
  };
  // 20 Ljubljana 1951: the castle on its hill, the pink church, three bridges side by side with lamps
  C[20] = (k, then) => {
    EDGE(k, 20, 36, 1); k.water(288); k.hill(120, 300, 200);
    k.rect(196, 150, 50, 30).rect(226, 128, 16, 54).crenel(226, 128, 16, 2).crenel(196, 150, 50, 4);
    k.rect(30, 210, 60, 80).p("M30 210L60 196L90 210Z").rect(40, 170, 14, 42).dome(47, 170, 7, 10).rect(68, 170, 14, 42).dome(75, 170, 7, 10);
    k.p("M90 280H230V286H90Z").p("M110 272H210V276H110Z");
    [112, 140, 168, 196].forEach(x => k.lamp(x, 30, then ? "gas" : "el", 1.6));
    k.dz(100, 256, 124, 32);
  };
  // 21 Zagreb 1947: the cathedral's two spires, the little church with a chequered tile roof
  C[21] = (k, then) => {
    EDGE(k, 20, 38, 1);
    k.rect(170, 170, 70, 130).rect(176, 80, 18, 92).rect(216, 80, 18, 92).p("M174 80L185 18L196 80ZM214 80L225 18L236 80Z");
    k.rect(30, 232, 100, 68).p("M24 234L80 188L136 234Z").rect(110, 194, 20, 40).spire(120, 194, 20, 28);
    k.glow(`<g fill="@A" opacity=".85"><path d="M60 222l8-6l8 6l-8 6zM76 210l8-6l8 6l-8 6zM92 222l8-6l8 6l-8 6zM76 226l8-6l8 6l-8 6z"/></g>`);
    street(k, 0, 30, 26, 44, 1); street(k, 240, 280, 26, 44, 1); street(k, 130, 170, 26, 40, 1);
    if (then) k.top.push(`<g stroke="@A" stroke-width="1.1" opacity=".9">${[30, 46, 62, 78, 94, 110, 126].map(x => `<path d="M${x} 150l-6 28M${x + 8} 186l-5 22"/>`).join("")}</g>`);
    k.dz(20, 146, 124, 92);
  };
  // 22 Split 1943: the old palace courtyard with its columns, the bell tower, palms by the sea
  C[22] = (k, then) => {
    EDGE(k, 20, 34, "flat"); k.water(292);
    k.rect(138, 120, 30, 180).rect(144, 84, 18, 38).spire(153, 84, 22, 24); k.litArch(146, 132, 14, 20);
    k.rect(20, 214, 116, 10).p("M18 214L78 198L138 214Z");
    for (let x = 24; x < 136; x += 18) k.rect(x, 224, 6, 76, false);
    k.palm(200, 64).palm(232, 52).palm(264, 70);
    if (then) { k.stroke("M30 236Q57 246 84 236M84 236Q111 246 136 236", 1); k.top.push(`<g fill="@P" stroke="@A" stroke-width=".8"><rect x="40" y="238" width="8" height="10"/><rect x="58" y="240" width="10" height="8"/><rect x="94" y="238" width="9" height="11"/><rect x="114" y="239" width="8" height="9"/></g>`); }
    k.dz(20, 226, 118, 30);
  };
  // 23 Dubrovnik 1939: the round fort, the walls along the sea, a ship in the old harbour
  C[23] = (k, then) => {
    EDGE(k, 18, 30, 3); k.water(282);
    k.p("M-20 282V236L120 232L150 282Z").crenel(-10, 236, 120, 10).rect(16, 190, 40, 48).crenel(16, 190, 40, 4).rect(80, 210, 16, 26).spire(88, 210, 16, 20);
    k.rect(240, 214, 50, 70).crenel(240, 214, 50, 5).dome(264, 214, 18, 14);
    street(k, 20, 120, 26, 44, 3);
    if (then) { k.p("M164 282L172 294H220L226 282Z").line(194, 282, 194, 210, 2).fill("M196 214L224 270H196Z", "@P", ` stroke="#1c060d" stroke-width="1.2"`).fill("M192 222L168 270H192Z", "@P", ` stroke="#1c060d" stroke-width="1.2"`); }
    else { k.p("M168 282L174 294H218L224 282Z").rect(186, 270, 22, 12).rect(200, 262, 4, 8, false); k.litRect(190, 274, 4, 4); k.litRect(197, 274, 4, 4); }
    k.dz(160, 202, 70, 96);
  };
  // 24 Belgrade 1935: the fortress walls above two rivers, the column with its statue, people on the promenade
  C[24] = (k, then) => {
    EDGE(k, 20, 34, "flat"); k.water(292);
    k.p("M-470 292V230L60 222L112 232V292Z").crenel(0, 230, 100, 8).rect(140, 150, 8, 84).p("M138 150h12v-6h-12ZM144 144l-3 -16l6 0l-3 16ZM144 128l-5 -6l10 -4z");
    k.rect(214, 220, 56, 72).dome(242, 220, 20, 24).rect(240, 188, 4, 10, false);
    k.top.push(`<path d="M110 292H200" stroke="@P" stroke-width="2"/>`);
    [122, 146, 170, 192].forEach(x => k.person(x, then, 1.9, 292));
    k.dz(108, 240, 98, 54);
  };
  // 25 Bucharest 1932: the round concert hall with its dome, the triumphal arch, a letter on the café table
  C[25] = (k, then) => {
    EDGE(k, 20, 36, "flat");
    k.rect(30, 220, 90, 80).dome(75, 220, 34, 40).rect(73, 172, 4, 8, false);
    for (let x = 36; x < 120; x += 14) k.rect(x, 230, 4, 70, false);
    k.rect(150, 196, 80, 104); k.glow(`<path d="M176 300V256A14 14 0 0 1 204 256V300Z" fill="#2a0a14"/>`); k.rect(146, 190, 88, 8, false);
    street(k, 266, 290, 26, 46, "flat");
    k.p("M200 300V280H262V300H257V284H205V300Z");
    k.top.push(`<g transform="rotate(-6 230 268)"><rect x="210" y="252" width="40" height="28" fill="@P" stroke="@A" stroke-width="1"/><path d="M215 260h28M215 265h30M215 270h20" stroke="#1c060d" stroke-width="1.2"/></g>`);
    if (then) k.top.push(`<path d="M238 278q2.5 8 0 15q-2.5 -7 0 -15z" fill="#1c060d"/><circle cx="240" cy="272" r="3.6" fill="#1c060d"/><circle cx="241" cy="271" r="1.1" fill="#fff"/>`);
    k.dz(204, 246, 56, 52);
  };
  // 26 Sofia 1929: the great cathedral with golden domes; in front of the door, candles, later a street lamp
  C[26] = (k, then) => {
    EDGE(k, 20, 34, 3);
    k.rect(40, 220, 160, 80).dome(120, 220, 40, 46).rect(117, 166, 6, 10, false).dome(70, 226, 18, 20).dome(170, 226, 18, 20);
    k.rect(214, 166, 22, 134).dome(225, 166, 11, 16).rect(223, 146, 4, 6, false);
    k.glow(`<path d="M108 300V262A12 12 0 0 1 132 262V300Z" fill="${then ? "@A" : "#2a0a14"}" opacity="${then ? .55 : 1}"/>`);
    street(k, 236, 280, 24, 40, 3); street(k, 0, 40, 24, 40, 3);
    if (then) { k.p("M80 300V288H108V300Z"); [84, 94, 104].forEach((x, j) => { const top = 288 - 12 - (j === 1 ? 8 : 0); k.rect(x - 1.6, top, 3.2, 288 - top, false); k.glow(`<path d="M${x} ${top - 1}q-3 -4 0 -9q3 5 0 9z" fill="@A"/>`); }); }
    else k.lamp(94, 40, "el", 1.6);
    k.dz(76, 244, 40, 58);
  };
  // 27 Plovdiv 1927: the old Roman theatre in a half circle on the hill, houses with jutting upper floors
  C[27] = (k, then) => {
    EDGE(k, 20, 36, 1); k.hill(-20, 300, 214);
    k.p("M40 300V262Q140 214 240 262V300Z");
    for (let r = 0; r < 4; r++) k.stroke(`M${48 + r * 8} ${270 + r * 5}Q140 ${226 + r * 9} ${232 - r * 8} ${270 + r * 5}`, 1);
    k.top.push(`<path d="M86 300V292H194V300Z" fill="@P"/>`);
    k.p("M0 214h34v-8h-38v-14l20 -8l22 8v14Z").p("M246 214h34v-8h-38v-14l20 -8l22 8v14Z");
    if (then) [104, 122, 140, 158, 176].forEach((x, j) => k.person(x, j % 2 === 0, 1.5, 292));
    k.dz(84, 252, 112, 50);
  };
  // 28 Thessaloniki 1926: the round white tower by the sea, the promenade, a tram on the street
  C[28] = (k, then) => {
    EDGE(k, 20, 40, "flat"); k.water(294);
    k.rect(30, 170, 50, 124).crenel(30, 170, 50, 5).rect(42, 140, 26, 32).crenel(42, 140, 26, 3);
    for (let y = 190; y < 280; y += 24) k.litRect(52, y, 6, 9, .75);
    street(k, 90, 280, 30, 60, "flat");
    if (then) { k.p("M112 294V270Q112 264 118 264H186Q192 264 192 270V294Z").line(152, 264, 152, 246, 1.4).line(110, 246, 220, 246, 1); for (let x = 118; x < 188; x += 12) k.glow(`<rect x="${x}" y="270" width="8" height="9" fill="@P"/>`); }
    k.dz(104, 240, 94, 56);
  };
  // 29 Edirne 1925: the great mosque with four slender minarets, a platform lamp at the station
  C[29] = (k, then) => {
    EDGE(k, 20, 34, 3);
    k.rect(70, 230, 140, 70).dome(140, 230, 50, 46).rect(138, 176, 4, 10, false).dome(98, 234, 18, 14).dome(182, 234, 18, 14);
    [64, 84, 196, 216].forEach((x, j) => k.minaret(x, j === 1 || j === 2 ? 170 : 150));
    street(k, 0, 54, 22, 40, 3); street(k, 226, 280, 22, 40, 3);
    k.p("M232 300V292H290V300Z");
    if (then) k.lamp(250, 56, "gas", 1.8); else { k.line(250, 300, 250, 236, 2.4); k.p("M244 236h14v-4h-14Z"); k.glow(`<path d="M244 236l-6 20h26l-6 -20z" fill="${LIT}" opacity=".35"/>`); }
    k.dz(232, 222, 40, 78);
  };
  // 30 Istanbul 1925: domes and minarets over the water, the round stone tower, the station clock
  C[30] = (k, then) => {
    EDGE(k, 20, 36, "flat"); k.water(286);
    k.p("M-20 286V250H150V286Z").dome(40, 250, 30, 30).dome(10, 254, 12, 10).dome(70, 254, 12, 10).minaret(-2, 116).minaret(82, 116);
    k.dome(120, 250, 22, 22).minaret(100, 96).minaret(140, 96);
    k.rect(204, 186, 22, 100).p("M202 186L215 160L228 186Z");
    k.rect(238, 214, 40, 72).rect(250, 186, 16, 30).p("M248 186L258 174L268 186Z");
    k.clockHands(258, 198, 6, 9, 15);
    if (then) k.top.push(`<g stroke="@A" stroke-width="1.6" fill="none" stroke-linecap="round"><path d="M268 190q6 8 0 16M273 186q9 12 0 24M244 194q-4 4 0 8"/></g>`);
    k.dz(240, 176, 44, 42);
  };

  /* ---------------- easy changes ----------------
     Besides the one change the chapter is about, every city from ten years back on has two changes anyone can see:
     a tree that has grown, and a new glass building on the skyline (where a factory chimney smoked, up to 1975). */
  const STORY = root.NTTime || (typeof require !== "undefined" ? require("./tstory.js") : null);
  const yearOf = n => (STORY && STORY.chapters[n - 1] ? STORY.chapters[n - 1].year : 2026);
  const NOW = 2026;
  /* where the easy changes stand, per city: the side away from the chapter's own change */
  function slots(n, diff) {
    const fx = diff ? diff[0] + diff[2] / 2 : 140, right = fx < 140;
    return { tree: right ? 262 : 18, tower: right ? 232 : 48 };
  }
  function easy(n, era, diff) {
    const y = yearOf(n), gap = NOW - y, out = { back: "", top: "", zones: [] };
    if (gap < 10) return out;
    const s = slots(n, diff), then = era === "then";
    // 1 the tree: a young one then, a big one now
    const tx = s.tree;
    const ol = then ? `stroke="@P" stroke-width="1.4"` : `stroke="#f0b192" stroke-width="1.6"`;
    if (then) out.top += `<g fill="${DARK}" ${ol}><path d="M${tx - 1.6} 301V278h3.2V301Z"/><circle cx="${tx}" cy="272" r="9"/></g><path d="M${tx - 1.6} 280h3.2" stroke="${DARK}" stroke-width="3"/>`;
    else out.top += `<g fill="${DARK}" ${ol}><path d="M${tx - 3.5} 301V258h7V301Z"/><circle cx="${tx - 13}" cy="258" r="12"/><circle cx="${tx + 13}" cy="258" r="12"/><circle cx="${tx}" cy="244" r="19"/></g><g fill="${DARK}"><circle cx="${tx - 12}" cy="258" r="10.4"/><circle cx="${tx + 12}" cy="258" r="10.4"/><circle cx="${tx}" cy="245" r="17.4"/><path d="M${tx - 2.7} 262h5.4v10h-5.4Z"/></g>`;
    out.zones.push({ id: "tree", box: [tx - 24, 228, 48, 73], then: "a young tree", now: "the tree has grown tall" });
    // 2 the skyline: a glass building now; a smoking factory chimney up to 1975
    const bx = s.tower;
    if (then) {
      if (y <= 1975) {
        out.back += `<path d="M${bx - 5} 300L${bx - 3.5} 120H${bx + 3.5}L${bx + 5} 300Z" fill="@G"/><g fill="@G" opacity=".55"><circle cx="${bx + 4}" cy="108" r="7"/><circle cx="${bx + 14}" cy="96" r="9"/><circle cx="${bx + 28}" cy="86" r="11"/></g>`;
        out.zones.push({ id: "sky", box: [bx - 16, 76, 58, 224], then: "a factory chimney, smoking", now: "a glass tower" });
      } else out.zones.push({ id: "sky", box: [bx - 16, 110, 32, 190], then: "no tower yet", now: "a glass tower" });
    } else {
      let w = "";
      for (let yy = 124; yy < 290; yy += 9) for (let xx = bx - 11; xx < bx + 10; xx += 6) w += `<rect x="${xx}" y="${yy}" width="3" height="4"/>`;
      out.back += `<path d="M${bx - 15} 300V118L${bx + 15} 108V300Z" fill="#4a1a2c" stroke="#f0b192" stroke-width="1.2" stroke-opacity=".7"/><g fill="${LIT}" opacity=".7">${w}</g>`;
      out.zones.push({ id: "sky", box: [bx - 16, 104, 32, 196], then: y <= 1975 ? "a factory chimney, smoking" : "no tower yet", now: "a glass tower" });
    }
    return out;
  }

  /* ---------------- drawing ---------------- */
  /* one city in one era, as SVG markup in city space (no outer svg) */
  function draw(n, era) {
    const k = kit(n);
    (C[n] || C[1])(k, era === "then");
    const e = easy(n, era, k.diff);
    let o = k.back.join("") + e.back + `<path d="${k.d.join(" ")}" fill="${DARK}"/>` + k.top.join("") + e.top + k.lit.join("");
    if (era === "now") o += K.lights(k);
    return { svg: paint(o, era), diff: k.diff, easy: e.zones };
  }
  /* a narrow frame shows less sky and comes closer to the difference, so it is big enough to see and tap */
  function viewFor(w, h, opts, d) {
    const asp = Math.max(.3, (w || 200) / Math.max(1, h || 300));
    const minW = d ? 196 : 280;
    let vh = Math.max(opts.minH || 250, Math.min(d ? 330 : 900, minW / asp)), vw = vh * asp;
    if (vw < (d ? 150 : 280)) { vw = d ? 150 : 280; vh = vw / asp; }
    let x0 = 140 - vw / 2;
    if (d && vw < 290) { const fx = d[0] + d[2] / 2; x0 = Math.max(-6, Math.min(286 - vw, fx - vw / 2)); }
    return { x0, y0: 304 - vh, vw, vh };
  }
  function sky(era, v, id) {
    const { x0, y0, vw, vh } = v;
    if (era === "then") {
      const sx = Math.max(x0 + 40, Math.min(70, x0 + vw - 40)), sy = Math.max(y0 + 42, 60);
      return `<defs><linearGradient id="t${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${f(y0)}" x2="0" y2="300"><stop offset="0" stop-color="#e9c9a6"/><stop offset="1" stop-color="#f6e3cc"/></linearGradient></defs>
<rect x="${f(x0 - 5)}" y="${f(y0 - 5)}" width="${f(vw + 10)}" height="${f(vh + 10)}" fill="url(#t${id})"/>
<circle cx="${f(sx)}" cy="${f(sy)}" r="15" fill="#fff6e8"/><g stroke="#8a5a48" stroke-width="1.3" fill="none" stroke-linecap="round"><path d="M${f(sx + 30)} ${f(sy + 18)}q5 -4 10 0q5 -4 10 0"/><path d="M${f(sx + 58)} ${f(sy + 6)}q4 -3 8 0q4 -3 8 0"/></g>`;
    }
    const r = K.mulberry(id.length * 17 + 3), stars = [];
    for (let i = 0; i < 18; i++) stars.push(`<circle cx="${f(x0 + r() * vw)}" cy="${f(y0 + r() * Math.max(40, 220 - y0))}" r="${(.5 + r() * .8).toFixed(1)}"/>`);
    const mx = Math.min(x0 + vw - 40, 230), my = Math.max(y0 + 44, 52);
    return `<defs><linearGradient id="n${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${f(Math.min(y0, 40))}" x2="0" y2="300"><stop offset="0" stop-color="#5e1a2c"/><stop offset="1" stop-color="#d9826e"/></linearGradient></defs>
<rect x="${f(x0 - 5)}" y="${f(y0 - 5)}" width="${f(vw + 10)}" height="${f(vh + 10)}" fill="url(#n${id})"/><g fill="#fff" opacity=".5">${stars.join("")}</g>
<circle cx="${f(mx)}" cy="${f(my)}" r="15" fill="#ffe3d1"/>`;
  }
  /* the tap zone, at least ~48 px on screen whatever the scale */
  function zone(d, v, pxW, cls) {
    const s = pxW / v.vw, m = 48 / s;
    let [x, y, w, h] = d;
    if (w < m) { x -= (m - w) / 2; w = m; }
    if (h < m) { y -= (m - h) / 2; h = m; }
    return `<rect class="${cls}" x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${f(Math.min(w, h) / 2)}" fill="#fff" fill-opacity="0"/>`;
  }
  function ring(d, era, cls) {
    const [x, y, w, h] = d, col = era === "then" ? "#a8432c" : "#f7d98f";
    return `<ellipse class="${cls}" cx="${f(x + w / 2)}" cy="${f(y + h / 2)}" rx="${f(w / 2 + 6)}" ry="${f(h / 2 + 6)}" fill="none" stroke="${col}" stroke-width="3" stroke-dasharray="${cls === "dzGlow" ? "6 4" : "none"}"/>`;
  }
  function half(n, era, x, y, w, h, opts, id) {
    const d = draw(n, era), zoom = opts.zoom, v = viewFor(w, h, opts, zoom ? draw(n, "now").diff : null);
    let extra = (opts.found ? ring(d.diff, era, "dzRing") : opts.glow ? ring(d.diff, era, "dzGlow") : "");
    (opts.seen || []).forEach(id2 => { const z = d.easy.find(e => e.id === id2); if (z) extra += ring(z.box, era, "dzSeen"); });
    if (opts.tap) {
      // the easy changes first, so the chapter's own change lies on top where they meet
      d.easy.forEach(z => { extra += zone(z.box, v, w, "dzx").replace("<rect ", `<rect data-e="${z.id}" `); });
      extra += zone(d.diff, v, w, "dz");
    }
    return `<svg x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" viewBox="${f(v.x0)} ${f(v.y0)} ${f(v.vw)} ${f(v.vh)}" preserveAspectRatio="xMidYMax slice">${sky(era, v, id + era)}${d.svg}${extra}</svg>`;
  }
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  /* stacked (the year on top, today below) when that gives each half a shape closer to a whole city */
  function stacked(w, h, opts) {
    if (opts.stack != null) return opts.stack;
    const good = a => Math.abs(Math.log(a / 1.45));
    return good(w / (h / 2)) < good((w / 2) / h);
  }
  function split(n, w, h, opts) {
    opts = opts || {};
    w = Math.max(120, w || 390); h = Math.max(80, h || 300);
    const st = stacked(w, h, opts), id = "tc" + n + (opts.id || "");
    const year = opts.year != null ? String(opts.year) : "";
    const fs = Math.max(16, Math.min(22, w / 18)), ls = Math.max(16, fs * .78);
    const A = st ? [0, 0, w, h / 2] : [0, 0, w / 2, h], B = st ? [0, h / 2, w, h / 2] : [w / 2, 0, w / 2, h];
    const today = opts.today || "Today"; opts.today = today;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${f(w)} ${f(h)}" width="100%" height="100%" preserveAspectRatio="none" role="img" aria-label="${esc(opts.label || "")}: ${esc(year)} ${st ? "above" : "on the left"}, today ${st ? "below" : "on the right"}">
${half(n, "then", ...A, opts, id)}${half(n, "now", ...B, opts, id)}
<path d="${st ? `M0 ${f(h / 2)}H${f(w)}` : `M${f(w / 2)} 0V${f(h)}`}" stroke="#f6e3cc" stroke-width="2" stroke-dasharray="5 4"/>
${year ? `<rect x="4" y="5" width="${f(Math.min(w - 8, year.length * fs * .62 + (st && opts.sub ? (opts.sub.length + 3) * 8.6 : 0) + 14))}" height="${f(fs + 12)}" rx="6" fill="#f6e3cc" opacity=".88"/>` : ""}
${opts.noNow || !st ? "" : `<rect x="4" y="${f(h / 2 + 5)}" width="${f(opts.today ? opts.today.length * ls * .66 + 16 : 60)}" height="${f(ls + 12)}" rx="6" fill="#2a0a14" opacity=".55"/>`}
${year ? `<text x="10" y="${f(fs + 8)}" font-family="'Playfair Display',serif" font-weight="700" font-size="${f(fs)}" fill="#5a3024">${esc(year)}${st && opts.sub ? `<tspan font-family="Inter,sans-serif" font-weight="600" font-size="16" fill="#7a4a3a"> · ${esc(opts.sub)}</tspan>` : ""}</text>` : ""}
${opts.noNow ? "" : `<text x="${f(st ? 10 : w - 10)}" y="${f((st ? h / 2 : 0) + ls + 8)}" ${st ? "" : 'text-anchor="end" '}font-family="Inter,sans-serif" font-weight="700" font-size="${f(ls)}" letter-spacing="1" fill="#f8e6dc">${esc(today)}</text>`}</svg>`;
  }
  function then(n, w, h, opts) {
    opts = opts || {};
    w = Math.max(120, w || 390); h = Math.max(80, h || 300);
    const v = viewFor(w, h, opts), d = draw(n, "then"), id = "th" + n + (opts.id || "");
    const year = opts.year != null ? String(opts.year) : "", fs = Math.max(16, Math.min(22, w / 18));
    const lbl = opts.label ? opts.label.toUpperCase() : "";
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${f(w)} ${f(h)}" width="100%" height="100%" preserveAspectRatio="none" role="img" aria-label="${esc(opts.label || "The city")} in ${esc(year)}">
<svg x="0" y="0" width="${f(w)}" height="${f(h)}" viewBox="${f(v.x0)} ${f(v.y0)} ${f(v.vw)} ${f(v.vh)}" preserveAspectRatio="xMidYMax slice">${sky("then", v, id)}${d.svg}</svg>
${year ? `<text x="10" y="${f(fs + 8)}" font-family="'Playfair Display',serif" font-weight="700" font-size="${f(fs)}" fill="#5a3024">${esc(year)}</text>` : ""}
${lbl ? `<text x="${f(w - 10)}" y="${f(fs + 8)}" text-anchor="end" font-family="Inter,sans-serif" font-weight="700" font-size="16" letter-spacing="1.5" fill="#5a3024">${esc(lbl)}</text>` : ""}</svg>`;
  }
  /* the easy changes of a city, for the words under the picture */
  const easyOf = n => draw(n, "now").easy;
  const api = { split, then, draw, easyOf, count: 30 };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.NTTimeCities = api;
})(typeof window !== "undefined" ? window : globalThis);
