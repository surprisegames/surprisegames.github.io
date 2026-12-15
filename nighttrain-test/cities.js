/* The Night Train: 30 city skylines, our own drawings (style C: dark silhouette with lit windows).
   Space: landmarks between x 0 and 280, street level y 300. Low houses run far left and right so
   wide screens never show an empty edge. NTCities.svg(city, index, w, h) returns the whole scene. */
(function (root) {
  "use strict";
  const DARK = "#1c060d", LIT = "#ffd9b8";

  function mulberry(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const f = n => Math.round(n * 10) / 10;

  /* drawing kit */
  function Kit(seed) {
    const k = { d: [], lit: [], zones: [], top: [], back: [], r: mulberry(seed) };
    k.behind = svg => { k.back.push(svg); return k; };
    k.p = d => { k.d.push(d); return k; };
    k.rect = (x, y, w, h, z) => { k.p(`M${f(x)} ${f(y)}h${f(w)}v${f(h)}h${f(-w)}Z`); if (z !== false) k.zones.push([x, y, w, h]); return k; };
    k.box = (x, w, h, z) => k.rect(x, 300 - h, w, h + 2, z);                              // from street level
    k.tri = (x, w, y, h) => k.p(`M${f(x)} ${f(y)}L${f(x + w / 2)} ${f(y - h)}L${f(x + w)} ${f(y)}Z`);
    k.spire = (cx, y, w, h) => k.tri(cx - w / 2, w, y, h);
    k.dome = (cx, y, rx, ry) => k.p(`M${f(cx - rx)} ${f(y)}A${f(rx)} ${f(ry)} 0 0 1 ${f(cx + rx)} ${f(y)}Z`);
    k.onion = (cx, y, w, h) => k.p(`M${f(cx - w / 2)} ${f(y)}C${f(cx - w / 2)} ${f(y - h * .45)} ${f(cx - w * .9)} ${f(y - h * .55)} ${f(cx)} ${f(y - h)}C${f(cx + w * .9)} ${f(y - h * .55)} ${f(cx + w / 2)} ${f(y - h * .45)} ${f(cx + w / 2)} ${f(y)}Z`);
    k.line = (x1, y1, x2, y2, sw) => { k.top.push(`<path d="M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}" stroke="${DARK}" stroke-width="${sw || 1.5}" fill="none" stroke-linecap="round"/>`); return k; };
    k.stroke = (d, sw) => { k.top.push(`<path d="${d}" stroke="${DARK}" stroke-width="${sw || 2}" fill="none" stroke-linejoin="round"/>`); return k; };
    k.glow = svg => { k.lit.push(svg); return k; };
    k.litRect = (x, y, w, h, o) => k.glow(`<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${LIT}" opacity="${o || .85}"/>`);
    k.litArch = (x, y, w, h) => k.glow(`<path d="M${f(x)} ${f(y + h)}V${f(y + w / 2)}A${f(w / 2)} ${f(w / 2)} 0 0 1 ${f(x + w)} ${f(y + w / 2)}V${f(y + h)}Z" fill="${LIT}" opacity=".8"/>`);
    k.clock = (cx, cy, r) => k.glow(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${LIT}" opacity=".9"/><path d="M${cx} ${cy}V${cy - r * .7}M${cx} ${cy}H${cx + r * .5}" stroke="${DARK}" stroke-width="1"/>`);
    /* houses with gables, for old towns */
    k.gable = (x, w, h, roof) => { k.box(x, w, h); return k.tri(x - .5, w + 1, 300 - h + .5, roof || w * .6); };
    k.step = (x, w, h) => { k.box(x, w, h); const s = w / 6; return k.p(`M${f(x)} ${f(300 - h)}V${f(300 - h - 4)}H${f(x + s)}V${f(300 - h - 8)}H${f(x + 2 * s)}V${f(300 - h - 12)}H${f(x + 4 * s)}V${f(300 - h - 8)}H${f(x + 5 * s)}V${f(300 - h - 4)}H${f(x + w)}V${f(300 - h)}Z`); };
    k.neck = (x, w, h) => { k.box(x, w, h); const t = 300 - h; return k.p(`M${f(x)} ${f(t)}Q${f(x + w * .15)} ${f(t - 4)} ${f(x + w * .3)} ${f(t - 10)}V${f(t - 14)}Q${f(x + w / 2)} ${f(t - 19)} ${f(x + w * .7)} ${f(t - 14)}V${f(t - 10)}Q${f(x + w * .85)} ${f(t - 4)} ${f(x + w)} ${f(t)}Z`); };
    k.crenel = (x, y, w, n) => { const s = w / (2 * n - 1); for (let i = 0; i < n; i++) k.rect(x + i * 2 * s, y - 4, s, 4.5, false); return k; };
    k.palm = (x, h) => {
      const t = 300 - h;
      k.stroke(`M${x} 301Q${x - 3} ${f(300 - h / 2)} ${x + 2} ${t}`, 2.4);
      [[-14, 6], [-10, -6], [12, 6], [9, -7], [1, -10]].forEach(([dx, dy]) => k.stroke(`M${x + 2} ${t}Q${f(x + 2 + dx * .6)} ${f(t - 5 + dy * .3)} ${f(x + 2 + dx)} ${f(t + dy * .6 + 4)}`, 2));
      return k;
    };
    k.pine = (x, h) => { k.stroke(`M${x} 301V${300 - h + 6}`, 2.4); return k.p(`M${x - 16} ${300 - h + 8}Q${x - 14} ${300 - h - 4} ${x} ${300 - h - 4}Q${x + 14} ${300 - h - 4} ${x + 16} ${300 - h + 8}Z`); };
    k.cypress = (x, h) => k.p(`M${x} 301C${x - 6} 290 ${x - 6} ${300 - h * .6} ${x} ${300 - h}C${x + 6} ${300 - h * .6} ${x + 6} 290 ${x} 301Z`);
    k.tree = (x, r) => k.p(`M${x - r} 301A${r} ${r * 1.1} 0 0 1 ${x + r} 301Z`);
    k.mast = (x, h) => { k.line(x, 300, x, 300 - h, 1.6); k.line(x, 300 - h, x - h * .35, 296, .8); k.line(x, 300 - h, x + h * .3, 296, .8); return k.rect(x - 14, 293, 28, 8, false); };
    k.crane = (x, h, dir) => { const d = dir || 1; k.rect(x - 3, 300 - h, 6, h + 2, false); k.p(`M${x - 6 * d} ${300 - h}L${x + 46 * d} ${300 - h + 2}L${x + 46 * d} ${300 - h + 6}L${x - 6 * d} ${300 - h + 6}Z`); return k.rect(x - 5, 300 - h - 8, 10, 8, false); };
    k.hill = (x1, x2, top) => k.p(`M${x1} 301Q${(x1 + x2) / 2} ${2 * top - 300} ${x2} 301Z`);
    return k;
  }

  /* low old-town houses all along the street, different for every city */
  function street(k, from, to, lo, hi, style) {
    let x = from;
    while (x < to) {
      const w = 12 + Math.floor(k.r() * 18), h = lo + Math.floor(k.r() * (hi - lo));
      const s = style || "mix";
      const kind = s === "mix" ? Math.floor(k.r() * 4) : s;
      if (kind === 0 || kind === "flat") k.box(x, w, h);
      else if (kind === 1 || kind === "gable") k.gable(x, w, h, w * .45);
      else if (kind === 2 || kind === "step") k.step(x, w, h);
      else k.box(x, w, h).rect(x + 2, 300 - h - 3, w - 4, 3.5, false);
      x += w - 1;
    }
  }
  const EDGE = (k, lo, hi, style) => { street(k, -460, 4, lo, hi, style); street(k, 276, 740, lo, hi, style); };

  /* ---------------- the 30 cities ---------------- */
  const C = {};

  C.Paris = k => {
    EDGE(k, 18, 34, "flat");
    street(k, 0, 280, 16, 30, "flat");
    // Sacré-Cœur on its hill (left)
    k.hill(-50, 150, 250);
    k.rect(30, 228, 62, 26).dome(61, 228, 15, 26).rect(59, 196, 4, 8, false).spire(61, 196, 4, 7);
    k.dome(39, 230, 7, 10).dome(83, 230, 7, 10).rect(94, 214, 9, 40).dome(98.5, 214, 4.5, 7);
    // Eiffel Tower
    k.p("M152 301Q164 262 170 222L173 150L175 96L176 62L177 96L179 150L182 222Q188 262 200 301H191Q176 270 161 301Z");
    k.rect(159, 252, 34, 5, false).rect(167, 219, 18, 4, false).rect(171, 148, 10, 3, false);
    k.glow(`<path d="M171 150L176 70L181 150Z" fill="${LIT}" opacity=".18"/>`);
    // Notre-Dame towers and spire (right)
    k.box(214, 18, 66).box(246, 18, 66).box(228, 22, 40).spire(240, 260, 6, 70).litArch(234, 268, 8, 14);
  };

  C.Brussels = k => {
    EDGE(k, 20, 40, "step");
    [[0, 22, 52], [21, 18, 60], [38, 20, 48], [57, 16, 58]].forEach(([x, w, h]) => k.step(x, w, h));
    // Town Hall: long gothic front and its tall open spire
    k.box(76, 104, 54).p("M76 248L84 238H172L180 248Z");
    for (let x = 82; x < 176; x += 9) k.spire(x, 240, 4, 9);
    k.box(121, 14, 118).p("M121 184L124 176H132L135 184Z").rect(123, 150, 10, 27).spire(128, 152, 10, 46).rect(127, 92, 2, 14, false);
    for (let y = 196; y < 286; y += 14) k.litArch(125, y, 6, 9);
    // guild houses with curved tops, then the basilica dome far right
    [[184, 18, 56], [201, 20, 62], [220, 16, 52]].forEach(([x, w, h]) => k.neck(x, w, h));
    k.box(238, 40, 38).dome(258, 262, 16, 26).rect(256, 228, 4, 10, false);
  };

  C.Amsterdam = k => {
    EDGE(k, 34, 54, "gable");
    let x = 0;
    [[16, 62, "n"], [14, 70, "s"], [17, 58, "g"], [15, 74, "n"], [16, 64, "s"], [14, 68, "n"], [18, 60, "g"], [15, 72, "s"], [16, 66, "n"]].forEach(([w, h, t]) => {
      if (t === "n") k.neck(x, w, h); else if (t === "s") k.step(x, w, h); else k.gable(x, w, h, 10);
      k.rect(x + w / 2 - 1, 300 - h - 3, 2, 4, false);                // hoist beams
      x += w - 1;
    });
    // Westerkerk tower with its crown
    k.box(186, 60, 50).p("M186 252L216 236L246 252Z");
    k.rect(206, 180, 20, 70).rect(209, 150, 14, 32).rect(211.5, 128, 9, 24).onion(216, 130, 12, 16).rect(215, 100, 2, 16, false);
    k.clock(216, 196, 5);
    x = 246; [[16, 58, "n"], [15, 66, "s"], [17, 62, "g"]].forEach(([w, h, t]) => { if (t === "n") k.neck(x, w, h); else if (t === "s") k.step(x, w, h); else k.gable(x, w, h, 10); x += w - 1; });
    // canal bridge
    k.p("M-40 288H320V301H-40Z");
    k.glow(`<g fill="#5e1a2c">${[20, 90, 160, 230].map(bx => `<path d="M${bx} 301V296A14 7 0 0 1 ${bx + 28} 296V301Z"/>`).join("")}</g>`);
  };

  C.Berlin = k => {
    EDGE(k, 22, 40, "flat");
    // Brandenburg Gate
    k.rect(14, 234, 104, 12).rect(36, 222, 60, 13).p("M58 222L60 210H72L74 222Z").p("M54 212Q62 200 76 208L78 212Z");
    for (let i = 0; i < 6; i++) k.rect(18 + i * 18.4, 246, 6, 56, false);
    k.box(10, 6, 52, false).box(116, 6, 52, false);
    // TV tower
    k.p("M186 301L189 152H193L196 301Z").p("M185 160H197L195 168H187Z");
    k.glow(`<circle cx="191" cy="136" r="17" fill="${DARK}"/>`);
    k.p("M181 132H201V140H181Z").rect(189, 112, 4, 10, false).rect(190, 50, 2, 64, false);
    k.glow(`<g fill="${LIT}" opacity=".8">${[180, 186, 192, 198].map(x => `<rect x="${x}" y="135" width="3" height="2.5"/>`).join("")}</g>`);
    // Reichstag with its glass dome
    k.box(212, 66, 46).box(212, 12, 56).box(266, 12, 56);
    k.glow(`<path d="M229 254A16 18 0 0 1 261 254Z" fill="${LIT}" opacity=".45"/><path d="M229 254A16 18 0 0 1 261 254M237 254V239M245 254V236M253 254V239" stroke="${DARK}" stroke-width="1.2" fill="none"/>`);
  };

  C.Prague = k => {
    EDGE(k, 24, 44, "gable");
    // Týn Church: two towers with clusters of little spires
    k.box(60, 60, 52);
    [[64, 14], [100, 14]].forEach(([x, w]) => {
      k.rect(x, 186, w, 80).spire(x + w / 2, 188, w + 4, 46);
      [x - 1, x + w + 1].forEach(sx => k.spire(sx, 192, 5, 18)); k.spire(x + w / 2, 190, 4, 54);
      k.litArch(x + 4, 210, 6, 12);
    });
    // Castle with St Vitus on the hill (right)
    k.hill(150, 340, 236);
    k.box(176, 104, 70).rect(236, 170, 16, 60).spire(244, 172, 18, 52).spire(214, 228, 8, 44).spire(266, 230, 8, 40);
    k.p("M232 172Q244 160 256 172Z");
    // Charles Bridge with its tower, in front
    k.p("M-60 274H340V284H-60Z");
    for (let x = -50; x < 340; x += 34) k.p(`M${x} 284H${x + 34}V301H${x + 30}Q${x + 17} 286 ${x + 4} 301H${x}Z`);
    k.rect(18, 216, 24, 60).p("M16 218L30 186L44 218Z").spire(17, 218, 4, 14).spire(43, 218, 4, 14).litArch(25, 252, 10, 22);
  };

  C.Salzburg = k => {
    EDGE(k, 20, 38, "flat");
    // fortress on the hill
    k.hill(-120, 230, 210);
    k.rect(20, 176, 120, 34).rect(40, 158, 26, 20).rect(86, 150, 30, 28).rect(122, 166, 14, 12);
    k.p("M38 158L53 146L68 158Z").p("M84 150L101 136L118 150Z").rect(98, 126, 6, 12, false).onion(101, 128, 8, 10);
    k.crenel(20, 176, 120, 12);
    for (let x = 26; x < 136; x += 12) k.litRect(x, 188, 3, 4);
    // cathedral with dome and two towers
    k.box(170, 96, 64).rect(172, 196, 16, 44).rect(248, 196, 16, 44);
    k.onion(180, 198, 18, 24).onion(256, 198, 18, 24).rect(178.5, 168, 3, 8, false).rect(254.5, 168, 3, 8, false);
    k.rect(204, 212, 28, 26).dome(218, 214, 18, 30).rect(215, 172, 6, 12, false).onion(218, 174, 8, 10);
    k.litArch(212, 250, 12, 22);
  };

  C.Vienna = k => {
    EDGE(k, 22, 46, "flat");
    k.p("M0 300V250H20V240H40V255H58V236H70V230H82V246H100V301H0Z M180 301V248H200V238H222V250H240V242H260V252H280V301Z");
    k.zones.push([0, 250, 100, 50], [180, 250, 100, 50]);
    // giant wheel
    const cx = 52, cy = 205, r = 40;
    let w = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${DARK}" stroke-width="3"/><circle cx="${cx}" cy="${cy}" r="${r - 6}" fill="none" stroke="${DARK}" stroke-width="1"/>`;
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6, x = cx + r * Math.cos(a), y = cy + r * Math.sin(a);
      w += `<line x1="${cx}" y1="${cy}" x2="${f(x)}" y2="${f(y)}" stroke="${DARK}" stroke-width="1"/><rect x="${f(x - 4)}" y="${f(y - 3)}" width="8" height="6" rx="1.5" fill="#f0b192" stroke="${DARK}" stroke-width=".8"/>`;
    }
    w += `<path d="M${cx - 22} 301L${cx} ${cy}L${cx + 22} 301" fill="none" stroke="${DARK}" stroke-width="3"/>`;
    k.top.push(w);
    // Karlskirche: dome between two columns
    k.p("M150 301V250H158V200H166V250H172V232L190 220L208 232V250H214V200H222V250H230V301Z").p("M176 222Q190 186 204 222Z").rect(186, 176, 8, 12, false).p("M182 188Q190 180 198 188Z").rect(189, 162, 2, 14, false);
    k.zones.push([150, 250, 80, 50]);
    // St Stephen's Cathedral: steep roof and tall spire
    k.p("M92 301V238H100L112 198H130L138 238V301Z M128 301V176H131V160L134 150L138 70L142 150L145 160V176H148V301Z M126 176L128 168L130 176Z M146 176L148 168L150 176Z");
    k.zones.push([96, 240, 40, 60], [128, 180, 20, 70]);
    k.p("M236 301V256H244L252 236Q262 210 272 236L280 256V301Z");
  };

  C.Budapest = k => {
    EDGE(k, 18, 34, "flat");
    // Parliament on the river: long front, many small spires, a big ribbed dome
    k.box(-10, 300, 34);
    for (let x = -6; x < 290; x += 12) k.spire(x, 266, 4, 14);
    k.box(44, 40, 52).box(196, 40, 52).p("M44 248L64 230L84 248Z").p("M196 248L216 230L236 248Z");
    [46, 82, 198, 234].forEach(x => k.rect(x - 3, 220, 6, 30).spire(x, 222, 7, 20));
    k.rect(108, 206, 64, 60).p("M114 208Q140 150 166 208Z").rect(136, 150, 8, 14, false).spire(140, 152, 8, 50);
    for (let x = 116; x < 166; x += 9) k.litArch(x, 214, 4, 12);
    k.rect(-40, 298, 360, 4, false);
  };

  C["Kraków"] = k => {
    EDGE(k, 22, 40, "flat");
    // Wawel hill with a golden chapel dome (left)
    k.hill(-60, 90, 250).box(0, 60, 58).dome(30, 242, 10, 14).rect(28.5, 222, 3, 7, false);
    k.glow(`<path d="M20 242A10 14 0 0 1 40 242Z" fill="#f0b192" opacity=".55"/>`);
    // St Mary's Basilica: two towers of different heights
    k.box(84, 64, 70).p("M84 230L116 210L148 230Z");
    k.rect(86, 150, 18, 82).p("M84 152L95 140L106 152Z").spire(95, 142, 10, 54).spire(86, 150, 4, 14).spire(104, 150, 4, 14);
    k.glow(`<rect x="93" y="120" width="4" height="7" fill="#f0b192" opacity=".7"/>`);
    k.rect(126, 176, 16, 56).onion(134, 178, 14, 20).rect(133, 148, 2, 12, false);
    k.litArch(92, 176, 6, 14);
    // Cloth Hall with its decorated top edge
    k.box(158, 120, 40).rect(156, 252, 124, 8, false);
    for (let x = 158; x < 280; x += 10) k.p(`M${x} 252Q${x + 5} 240 ${x + 10} 252Z`);
    for (let x = 164; x < 278; x += 14) k.litArch(x, 270, 7, 16);
  };

  C.Warsaw = k => {
    EDGE(k, 20, 42, "gable");
    k.p("M0 301V256L10 246L20 256V246L30 236L40 246V256L50 244L60 256V301Z M200 301V258L212 246L224 258L236 244L248 258V250L262 238L276 250V301Z");
    k.zones.push([0, 256, 60, 44], [200, 258, 76, 42]);
    // Royal Castle clock tower (left)
    k.box(26, 22, 76).rect(30, 196, 14, 30).p("M28 198L37 186L46 198Z").spire(37, 188, 5, 30);
    k.clock(37, 212, 4.5);
    // Sigismund's Column
    k.rect(74, 220, 6, 81, false).rect(71, 296, 12, 6, false).p("M72 220L77 204L82 220Z");
    // Palace of Culture and Science
    k.p("M112 301V226H120V196H127V164H132V128L136 84L140 128H145V164H150V196H157V226H165V301Z");
    k.zones.push([112, 228, 53, 72], [121, 198, 35, 28], [128, 166, 21, 30]);
    k.clock(136, 145, 3.5);
  };

  C["Gdańsk"] = k => {
    EDGE(k, 30, 52, "step");
    // the old harbour crane
    k.box(28, 18, 60).box(84, 18, 60).box(44, 42, 82).rect(40, 208, 50, 14, false).p("M38 210L65 190L92 210Z");
    k.litArch(56, 260, 18, 28);
    // tall narrow houses along the river
    let x = 104; [[16, 70], [15, 78], [17, 66], [14, 74], [16, 70]].forEach(([w, h], i) => { if (i % 2) k.step(x, w, h); else k.neck(x, w, h); x += w - 1; });
    // St Mary's Church tower and the Town Hall spire
    k.box(186, 46, 116).crenel(186, 184, 46, 5).rect(186, 176, 5, 10, false).rect(227, 176, 5, 10, false);
    k.box(232, 30, 54);
    k.box(256, 12, 96).rect(254, 196, 16, 8, false).spire(262, 198, 10, 34).onion(262, 166, 6, 10).rect(261, 130, 2, 26, false);
    k.rect(-40, 298, 360, 4, false);
  };

  C.Copenhagen = k => {
    EDGE(k, 30, 46, "gable");
    // harbour houses and tall ships
    let x = 70; [[18, 52], [16, 60], [18, 48], [17, 56], [16, 50]].forEach(([w, h], i) => { if (i % 2) k.gable(x, w, h, 12); else k.box(x, w, h).rect(x + 2, 300 - h - 3, w - 4, 3, false); x += w - 1; });
    k.mast(22, 96).mast(48, 82);
    // Church of Our Saviour with its spiral spire
    k.box(170, 46, 56).rect(184, 170, 18, 76).rect(181, 166, 24, 6, false);
    k.p("M186 166L193 80L200 166Z");
    k.glow(`<path d="M187 156L199 150M188 140L198 134M189 124L197 118M190 108L196 103M191 94L195 90" stroke="#f0b192" stroke-width="1.4" opacity=".8"/>`);
    k.clock(193, 190, 4);
    x = 222; [[16, 54], [18, 46], [17, 58], [16, 50]].forEach(([w, h], i) => { if (i % 2) k.step(x, w, h); else k.gable(x, w, h, 11); x += w - 1; });
  };

  C.Stockholm = k => {
    EDGE(k, 20, 36, "flat");
    // Riddarholmen Church with its open iron spire
    k.box(30, 56, 52).rect(48, 186, 20, 66).rect(46, 182, 24, 6, false);
    k.stroke("M49 182L58 92L67 182M52 152H64M54 128H62M56 108H60", 2.2);
    // City Hall: long brick hall and tower with three crowns
    k.box(100, 160, 46).box(100, 30, 58).p("M100 242L115 232L130 242Z");
    k.rect(222, 128, 24, 126).rect(219, 124, 30, 6, false).rect(228, 104, 12, 22).dome(234, 104, 6, 7);
    k.glow(`<g fill="#f0b192">${[226, 234, 242].map(cx => `<path d="M${cx - 3} 96h6v-3l-1.5 1.5L${cx} 90l-1.5 4.5L${cx - 3} 93z"/>`).join("")}</g>`);
    for (let x = 108; x < 216; x += 12) k.litArch(x, 270, 6, 14);
    k.rect(-40, 298, 360, 4, false);
  };

  C.Oslo = k => {
    EDGE(k, 18, 34, "flat");
    // ski jump on the hill (far left)
    k.hill(-120, 60, 230);
    k.p("M-30 190L-26 186L20 246L16 250Z");
    // City Hall: two square towers
    k.box(30, 96, 44).box(36, 28, 120).box(92, 28, 120).rect(36, 176, 28, 6, false).rect(92, 176, 28, 6, false);
    k.clock(106, 196, 5);
    // Opera House: white sloping roofs from the water
    k.p("M140 301L170 262L240 254L252 236H270V258L300 262L320 301Z");
    k.glow(`<path d="M172 266L238 258V296H176Z" fill="${LIT}" opacity=".35"/>`);
    k.zones.push([180, 266, 56, 30]);
    k.rect(-40, 298, 380, 4, false);
  };

  C.Hamburg = k => {
    EDGE(k, 22, 40, "flat");
    // St Michael's Church tower
    k.box(40, 46, 60).rect(52, 170, 22, 72).rect(55, 138, 16, 34).rect(58, 116, 10, 24).onion(63, 118, 12, 18).rect(62, 84, 2, 18, false);
    k.clock(63, 186, 5);
    // concert hall on the old warehouse: wavy glass top
    k.box(118, 124, 52);
    k.p("M118 249V208L134 200Q146 214 158 192Q172 210 186 196Q202 214 216 198Q228 210 242 204V249Z");
    for (let x = 124; x < 238; x += 7) for (let y = 214; y < 244; y += 8) if (k.r() < .55) k.litRect(x, y, 3.5, 3, .75);
    // harbour cranes
    k.crane(14, 96, 1).crane(268, 104, -1);
    k.rect(-40, 298, 360, 4, false);
  };

  C.Cologne = k => {
    EDGE(k, 22, 38, "flat");
    // the cathedral: two great towers and spires
    k.box(160, 100, 66).p("M160 236L210 210L260 236Z").spire(210, 214, 6, 26);
    [[86, 30], [130, 30]].forEach(([x, w]) => {
      k.rect(x, 150, w, 152).spire(x + w / 2, 152, w + 2, 84);
      k.spire(x + 2, 152, 4, 18).spire(x + w - 2, 152, 4, 18);
      k.litArch(x + 9, 180, 12, 34);
    });
    k.rect(110, 210, 26, 92);
    // Hohenzollern Bridge arches
    k.stroke("M-60 300Q-10 246 40 300M40 300Q90 246 140 300M220 300Q270 246 320 300", 2.2);
    k.rect(-60, 284, 110, 4, false).rect(220, 284, 120, 4, false);
  };

  C.Zurich = k => {
    EDGE(k, 22, 40, "gable");
    // St Peter's with the biggest clock
    k.box(20, 26, 140).spire(33, 162, 30, 42).rect(32, 106, 2, 18, false);
    k.clock(33, 182, 10);
    // Fraumünster's slim spire
    k.box(80, 40, 50).rect(94, 170, 14, 82).spire(101, 172, 14, 64);
    // Grossmünster twin towers with round caps
    k.box(140, 76, 58);
    [146, 182].forEach(x => { k.rect(x, 170, 20, 72).rect(x + 2, 152, 16, 20).dome(x + 10, 152, 9, 16).rect(x + 9, 128, 2, 10, false); k.litArch(x + 6, 182, 8, 14); });
    k.box(232, 48, 40);
    k.rect(-40, 298, 360, 4, false);
  };

  C.Milan = k => {
    EDGE(k, 22, 40, "flat");
    // tower with the wide top (left)
    k.box(14, 22, 120).rect(8, 180, 34, 34).p("M8 180L25 170L42 180Z");
    // the cathedral front with many pinnacles and the golden statue
    k.box(64, 142, 64).p("M64 236L135 196L206 236Z");
    for (let x = 66; x < 206; x += 10) k.spire(x, 238, 4, 22 + ((x / 10) % 3) * 6);
    k.rect(130, 150, 10, 54).spire(135, 152, 10, 48);
    k.glow(`<rect x="133.5" y="96" width="3" height="8" fill="#f0b192"/>`);
    for (let x = 76; x < 200; x += 18) k.litArch(x, 256, 8, 20);
    // glass arcade dome
    k.box(220, 56, 46).dome(248, 254, 20, 24).rect(246.5, 224, 3, 8, false);
    k.glow(`<path d="M230 254A18 20 0 0 1 266 254Z" fill="${LIT}" opacity=".35"/>`);
  };

  C.Venice = k => {
    EDGE(k, 22, 40, "flat");
    // St Mark's Basilica domes
    k.box(70, 110, 56);
    [[84, 12], [104, 14], [125, 18], [146, 14], [166, 12]].forEach(([x, r]) => { k.dome(x, 246, r, r * 1.3); k.rect(x - 1, 246 - r * 1.3 - 8, 2, 9, false); });
    for (let x = 76; x < 176; x += 20) k.litArch(x, 266, 10, 22);
    // bell tower
    k.box(196, 22, 158).rect(194, 140, 26, 6, false).rect(197, 120, 20, 22).p("M196 122L207 76L218 122Z").rect(206, 64, 2, 12, false);
    k.glow(`<g fill="${LIT}" opacity=".8">${[200, 206, 212].map(x => `<rect x="${x}" y="126" width="3" height="10"/>`).join("")}</g>`);
    // gondola on the water
    k.p("M10 296Q30 302 64 296Q70 292 74 286Q66 294 46 294H18Z");
    k.line(48, 294, 50, 268, 1.6).rect(46, 262, 6, 8, false);
    k.rect(-40, 298, 360, 4, false);
  };

  C.Florence = k => {
    EDGE(k, 20, 36, "flat");
    k.hill(-140, 120, 262).hill(180, 440, 258);
    // Giotto's bell tower
    k.box(86, 20, 170).rect(84, 128, 24, 6, false);
    for (let y = 146; y < 280; y += 30) k.litArch(93, y, 6, 14);
    // the red dome
    k.box(110, 76, 66).rect(118, 206, 60, 30).p("M116 208Q118 150 148 140Q178 150 180 208Z");
    k.stroke("M132 208Q134 168 148 144M164 208Q162 168 148 144", 1.2);
    k.glow(`<path d="M132 208Q134 168 148 144M164 208Q162 168 148 144" stroke="#f0b192" stroke-width="1.2" opacity=".55" fill="none"/>`);
    k.rect(143, 124, 10, 18).p("M142 126L148 114L154 126Z").rect(147.4, 104, 1.2, 10, false);
    // Palazzo Vecchio's tower
    k.box(206, 60, 70).crenel(206, 230, 60, 7).rect(226, 140, 18, 92).rect(223, 136, 24, 8, false).crenel(223, 136, 24, 4).rect(230, 112, 10, 24).p("M228 114L235 100L242 114Z");
    k.clock(235, 160, 4);
  };

  C.Rome = k => {
    EDGE(k, 20, 34, "flat");
    // the Colosseum with arched windows, broken at one end
    k.p("M-6 301V214L96 206L110 214L112 232L118 236V301Z");
    for (let r = 0; r < 3; r++) for (let x = 2; x < 104; x += 12) k.litArch(x, 226 + r * 24, 6, 14);
    // stone pines
    k.pine(140, 64).pine(168, 54);
    // St Peter's dome
    k.box(190, 90, 52).rect(204, 216, 60, 34).p("M206 218Q206 160 234 150Q262 160 262 218Z").rect(229, 132, 10, 20).p("M228 134L234 120L240 134Z");
    for (let x = 208; x < 262; x += 10) k.litRect(x + 2, 226, 3, 8);
  };

  C.Naples = k => {
    // Vesuvius with two summits behind the city
    k.p("M-120 301L40 210Q70 172 96 178Q110 168 124 186Q150 196 300 301Z");
    EDGE(k, 18, 34, "flat");
    street(k, 0, 280, 16, 30, "flat");
    // the castle with round towers (right of the name plate)
    k.box(196, 84, 60).crenel(196, 240, 84, 9);
    [[192, 22, 86], [226, 18, 76], [262, 22, 90]].forEach(([x, w, h]) => { k.box(x, w, h).crenel(x, 300 - h, w, 3); });
    k.litArch(234, 266, 12, 24);
    k.palm(30, 66).palm(56, 56).palm(96, 72);
    k.rect(-40, 298, 360, 4, false);
  };

  C.Nice = k => {
    EDGE(k, 18, 34, "flat");
    // castle hill with trees
    k.hill(-90, 80, 232); k.tree(10, 12).tree(30, 10);
    // the grand hotel with its round dome
    k.box(150, 92, 64).box(196, 30, 72).dome(211, 228, 18, 30).rect(209.5, 190, 3, 10, false);
    for (let x = 156; x < 238; x += 10) for (let y = 244; y < 296; y += 14) k.litRect(x, y, 3, 5);
    // promenade palms and lamps
    k.palm(84, 70).palm(116, 60).palm(262, 66);
    [64, 136, 250].forEach(x => { k.line(x, 300, x, 276, 1.4); k.glow(`<circle cx="${x}" cy="274" r="3" fill="${LIT}"/>`); });
    k.rect(-40, 298, 360, 4, false);
  };

  C.Marseille = k => {
    EDGE(k, 18, 32, "flat");
    // Notre-Dame de la Garde on its hill, statue on top of the bell tower
    k.hill(110, 380, 226);
    k.box(176, 70, 92).rect(200, 150, 22, 64).rect(204, 118, 14, 34).p("M203 120L211 108L219 120Z");
    k.glow(`<path d="M208 108L211 84L214 108Z" fill="#f0b192"/><circle cx="211" cy="82" r="2.2" fill="#f0b192"/>`);
    k.dome(236, 210, 10, 14);
    // old fort tower and harbour masts
    k.box(84, 30, 66).crenel(84, 234, 30, 4).box(110, 28, 38);
    k.mast(16, 70).mast(44, 82).mast(150, 62);
    k.rect(-40, 298, 360, 4, false);
  };

  C.Barcelona = k => {
    EDGE(k, 22, 40, "flat");
    // the basilica: many spindle towers, the tallest in the middle
    k.box(70, 126, 60);
    const towers = [[78, 150, 9], [94, 132, 10], [110, 128, 10], [126, 146, 9], [146, 70, 14], [166, 108, 12], [182, 120, 11]];
    towers.forEach(([x, top, w]) => {
      k.p(`M${x - w / 2} 301V${top + 50}Q${x - w / 2} ${top + 12} ${x} ${top}Q${x + w / 2} ${top + 12} ${x + w / 2} ${top + 50}V301Z`);
      k.glow(`<circle cx="${x}" cy="${top + 4}" r="2" fill="#f0b192" opacity=".8"/>`);
      for (let y = top + 30; y < 280; y += 16) k.litRect(x - 1, y, 2.5, 6, .55);
    });
    // the bullet-shaped tower
    k.p("M226 301V196Q226 156 246 150Q266 156 266 196V301Z");
    for (let x = 230; x < 264; x += 6) for (let y = 166; y < 296; y += 8) if (k.r() < .5) k.litRect(x, y, 3, 3, .7);
  };

  C.Madrid = k => {
    EDGE(k, 20, 36, "flat");
    // Alcalá gate
    k.box(10, 92, 52).p("M44 248L56 236L68 248Z").rect(46, 230, 20, 8, false);
    k.glow(`<g fill="#5e1a2c">${[20, 44, 70].map(x => `<path d="M${x} 301V280A9 9 0 0 1 ${x + 18} 280V301Z"/>`).join("")}</g>`);
    // Metropolis building with dome and winged statue
    k.box(110, 70, 82).rect(132, 196, 34, 24).dome(149, 198, 17, 24).rect(147, 166, 4, 10, false);
    k.glow(`<path d="M149 164L139 156L147 160L149 150L151 160L159 156Z" fill="#f0b192"/>`);
    for (let x = 116; x < 176; x += 10) for (let y = 230; y < 296; y += 16) k.litRect(x, y, 3, 6);
    // the four tall towers, one an open frame
    k.box(198, 18, 168).box(220, 16, 152).box(240, 16, 160);
    k.p("M260 301V124H284V301H280V130H264V301Z");
    for (let x = 200; x < 256; x += 5) for (let y = 140; y < 296; y += 7) if (k.r() < .3) k.litRect(x, y, 2.5, 3, .7);
  };

  C.Seville = k => {
    EDGE(k, 18, 32, "flat");
    // Tower of Gold by the river
    k.box(14, 30, 64).rect(19, 220, 20, 18).rect(23, 206, 12, 16).dome(29, 206, 6, 8).crenel(14, 236, 30, 4);
    // the Giralda bell tower and the cathedral
    k.box(150, 100, 50);
    for (let x = 154; x < 250; x += 12) k.spire(x, 252, 4, 16);
    k.box(116, 26, 170).rect(119, 106, 20, 26).rect(122, 88, 14, 20).dome(129, 88, 7, 10);
    k.glow(`<path d="M129 78L127 68L131 66L132 76Z" fill="#f0b192"/>`);
    for (let y = 150; y < 290; y += 28) k.litArch(125, y, 8, 12);
    // the wooden parasols and orange trees
    k.p("M200 236Q208 226 226 230Q240 222 256 230Q270 224 290 234L288 242H202Z").rect(214, 240, 6, 62, false).rect(262, 240, 6, 62, false);
    k.tree(70, 10).tree(92, 12);
  };

  C.Granada = k => {
    // snowy mountains, the red palace on its hill, cypress trees
    k.behind(`<path d="M-200 230L-90 150L-20 196L60 132L150 200L230 140L330 210L460 150V260H-200Z" fill="#7a2c3c"/><path d="M48 142L60 132L74 144L64 140ZM218 150L230 140L244 152L232 148Z" fill="#f8e6dc" opacity=".8"/>`);
    k.hill(-160, 440, 228);
    EDGE(k, 18, 30, "flat");
    k.rect(10, 214, 230, 26);
    [[10, 20, 196], [58, 26, 186], [120, 18, 200], [170, 30, 180], [222, 22, 194]].forEach(([x, w, y]) => k.rect(x, y, w, 30).crenel(x, y, w, 3));
    for (let x = 16; x < 236; x += 13) k.litRect(x, 224, 3, 5);
    k.cypress(40, 74).cypress(100, 82).cypress(150, 70).cypress(260, 86);
  };

  C.Porto = k => {
    // houses stacked up the hill
    k.hill(-140, 200, 200);
    EDGE(k, 20, 40, "gable");
    [[0, 200], [18, 194], [34, 204], [52, 214], [70, 226], [88, 238]].forEach(([x, y]) => { k.rect(x, y, 16, 302 - y); k.tri(x, 16, y, 8); });
    // the Clérigos tower
    k.box(30, 16, 176).rect(28, 120, 20, 8, false).rect(32, 104, 12, 18).dome(38, 104, 6, 10).rect(37, 84, 2, 10, false);
    // the iron arch bridge with its top deck
    k.rect(70, 198, 200, 6, false);
    k.stroke("M90 300Q170 96 250 300", 4);
    k.stroke("M110 204V246M130 204V214M150 204V200M190 204V200M210 204V214M230 204V246", 1.4);
    k.rect(66, 198, 10, 104).rect(264, 198, 10, 104);
    k.rect(60, 262, 220, 4, false);
    // boats with sails
    [[150, 22], [200, 18]].forEach(([x, h]) => { k.p(`M${x - 14} 296Q${x} 302 ${x + 16} 294L${x + 12} 292H${x - 12}Z`).rect(x - 1, 292 - h, 2, h, false).rect(x - 8, 292 - h, 16, h * .7, false); });
    k.rect(-40, 298, 360, 4, false);
  };

  C.Lisbon = k => {
    EDGE(k, 18, 34, "flat");
    // Belém Tower
    k.box(4, 30, 64).rect(9, 196, 20, 44).crenel(4, 236, 30, 4).crenel(9, 196, 20, 3).dome(19, 192, 5, 6);
    k.litArch(14, 210, 8, 14);
    // the suspension bridge
    k.rect(-40, 252, 360, 6, false);
    [[80, 120], [230, 120]].forEach(([x, top]) => k.rect(x - 4, top, 3, 182, false).rect(x + 4, top, 3, 182, false).rect(x - 4, top + 6, 11, 3, false).rect(x - 4, top + 60, 11, 3, false));
    k.stroke("M-40 250Q20 248 81.5 120Q155 250 231.5 120Q290 248 330 250", 1.8);
    for (let x = 90; x < 226; x += 12) { const t = (x - 81.5) / 150, y = 120 + 130 * (1 - Math.pow(2 * t - 1, 2)) * .98; k.line(x, Math.min(252, y), x, 252, .7); }
    // Christ statue on the far bank
    k.hill(232, 340, 246).rect(258, 184, 12, 56).p("M256 184H272L268 176H260Z").p("M259 176H269V170H273V166H255V170H259Z").rect(262.5, 158, 3, 8, false);
    // the yellow tram
    k.p("M100 299V282Q100 276 106 276H156Q162 276 162 282V299Z").line(130, 276, 126, 262, 1.2);
    k.glow(`<g fill="${LIT}" opacity=".9">${[105, 117, 129, 141, 151].map(x => `<rect x="${x}" y="281" width="8" height="7" rx="1"/>`).join("")}</g>`);
  };

  /* fallback for any city without a drawing (never used by the route) */
  C._generic = k => { EDGE(k, 20, 40); street(k, 0, 280, 22, 60); };

  /* windows lit in the zones */
  function lights(k, density) {
    let o = "";
    k.zones.forEach(([x, y, w, h]) => {
      if (w < 7 || h < 9) return;
      const n = Math.min(14, Math.floor(w * h / (density || 210)));
      for (let i = 0; i < n; i++) {
        const lx = x + 2 + k.r() * (w - 6), ly = y + 4 + k.r() * (h - 10);
        o += `<rect x="${f(lx)}" y="${f(ly)}" width="3" height="4" fill="${LIT}" opacity="${(.55 + k.r() * .4).toFixed(2)}"/>`;
      }
    });
    return o;
  }

  /* The whole arrival scene for a box w×h (px). The view keeps the city whole: wide boxes show
     more street on both sides, tall boxes show more sky. */
  function svg(city, index, w, h, opts) {
    opts = opts || {};
    const asp = Math.max(.3, (w || 390) / Math.max(1, h || 500));
    const bottom = opts.noTrain ? 304 : 372;
    let vh = Math.max(opts.minH || 300, Math.min(900, 280 / asp));
    let vw = vh * asp;
    if (vw < 280) { vw = 280; vh = vw / asp; }
    const x0 = 140 - vw / 2, y0 = bottom - vh;
    const k = Kit(1000 + index * 97);
    (C[city] || C._generic)(k);
    const id = "s" + index + (opts.id || "");
    const moonX = Math.min(x0 + vw - 46, 236), moonY = Math.max(y0 + 50, 50);
    const stars = [];
    const r = mulberry(index + 7);
    for (let i = 0; i < 26; i++) stars.push(`<circle cx="${f(x0 + r() * vw)}" cy="${f(y0 + r() * Math.max(40, 230 - y0) )}" r="${(.5 + r() * .8).toFixed(1)}"/>`);
    const name = (opts.label || city).toUpperCase();
    const plateW = name.length * 13 + 40;
    const plate = opts.noPlate ? "" : `<g><rect x="${140 - plateW / 2}" y="262" width="${plateW}" height="30" rx="3" fill="#f8e6dc"/><rect x="${140 - plateW / 2 + 3}" y="265" width="${plateW - 6}" height="24" rx="2" fill="none" stroke="#c0704f" stroke-width=".8"/><text x="140" y="283.5" text-anchor="middle" font-family="'Playfair Display',serif" font-weight="700" font-size="17" fill="#3a0e1b" letter-spacing="2.5">${esc(name)}</text></g>`;
    const train = opts.noTrain ? "" : `<rect x="${x0 - 2}" y="300" width="${vw + 4}" height="${bottom - 298}" fill="${DARK}"/><path d="M${x0} 300H${x0 + vw}" stroke="#c0704f" stroke-width="2"/><g fill="#f0b192">${carriages(x0, vw)}</g>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${f(x0)} ${f(y0)} ${f(vw)} ${f(vh)}" preserveAspectRatio="xMidYMax slice" role="img" aria-label="${esc(city)} at night">
<defs><linearGradient id="sky${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${f(Math.min(y0, 40))}" x2="0" y2="300"><stop offset="0" stop-color="#5e1a2c"/><stop offset="1" stop-color="#d9826e"/></linearGradient>
<radialGradient id="moon${id}"><stop offset="0" stop-color="#ffe3d1"/><stop offset=".4" stop-color="#ffe3d155"/><stop offset="1" stop-color="#ffe3d100"/></radialGradient></defs>
<rect x="${f(x0 - 5)}" y="${f(y0 - 5)}" width="${f(vw + 10)}" height="${f(vh + 10)}" fill="url(#sky${id})"/>
<g fill="#fff" opacity=".5">${stars.join("")}</g>
<circle cx="${f(moonX)}" cy="${f(moonY)}" r="50" fill="url(#moon${id})"/><circle cx="${f(moonX)}" cy="${f(moonY)}" r="17" fill="#ffe3d1"/>
${k.back.join("")}<path d="${k.d.join(" ")}" fill="${DARK}"/>${k.top.join("")}${k.lit.join("")}${lights(k, opts.density)}
${train}${plate}</svg>`;
  }
  function carriages(x0, vw) {
    let o = "";
    const start = Math.floor((x0 + 6) / 46) * 46 + 14;
    for (let x = start; x < x0 + vw; x += 46) { if (Math.round((x - 14) / 46) % 4 === 3) continue; o += `<rect x="${x}" y="316" width="30" height="18" rx="3"/>`; }
    return o;
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }

  const api = { svg, names: Object.keys(C).filter(n => n[0] !== "_") };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.NTCities = api;
})(typeof window !== "undefined" ? window : globalThis);
