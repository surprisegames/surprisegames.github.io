/* Secret Steps: ink and watercolour drawings (own artwork). */
(function (root) {
  "use strict";
  const INK = "#3b2a1a", RED = "#a24a33", SEA = "#2f6f6b", PAPER = "#f3e6c6";
  const DEFS = `
<filter id="ink" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="3"/></filter>
<filter id="wash" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".02" numOctaves="3" seed="9"/><feDisplacementMap in="SourceGraphic" scale="9"/></filter>
<pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><path d="M0 0V6" stroke="${INK}" stroke-width="1.1" opacity=".5"/></pattern>
<symbol id="foot" viewBox="0 0 40 70"><path d="M19 23c8-1 13 7 12 17-1 6-3 8-3 14 0 8-3 13-9 13S9 61 10 53c1-6-3-9-3-15 0-9 5-14 12-15z" fill="currentColor"/><ellipse cx="7.500" cy="17" rx="3.400" ry="4" fill="currentColor"/><ellipse cx="14" cy="11" rx="3.800" ry="4.600" fill="currentColor"/><ellipse cx="22" cy="8.500" rx="4" ry="5" fill="currentColor"/><ellipse cx="29.500" cy="12" rx="3.600" ry="4.600" fill="currentColor"/><ellipse cx="35" cy="19" rx="3" ry="3.800" fill="currentColor"/></symbol>
<symbol id="turn" viewBox="0 0 60 60"><path d="M14 55V31c0-9 6-15 15-15h12" fill="none" stroke="currentColor" stroke-width="6.500" stroke-linecap="round"/><path d="M37 3l18 13-18 13c3-9 3-17 0-26z" fill="currentColor"/></symbol>
<symbol id="back" viewBox="0 0 60 60"><path d="M17 55V25a13 13 0 0 1 26 0v14" fill="none" stroke="currentColor" stroke-width="6.500" stroke-linecap="round"/><path d="M30 36l13 20 13-20c-9 3-17 3-26 0z" fill="currentColor"/></symbol>
<symbol id="undo" viewBox="0 0 60 60"><path d="M16 22h22a14 14 0 0 1 0 28H20" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/><path d="M22 7L5 22l17 15c-3-10-3-20 0-30z" fill="currentColor"/></symbol>
<symbol id="hatS" viewBox="0 0 120 60"><path d="M5 45c22-6 36-37 55-37s33 31 55 37c-18 11-92 11-110 0z" fill="currentColor"/><circle cx="60" cy="29" r="7" fill="${PAPER}"/></symbol>`;

  const compass = (cx, cy, r, o) => `<g transform="translate(${cx} ${cy}) scale(${r / 50})" filter="url(#ink)" ${o ? `opacity="${o}"` : ""}>
<circle r="47" fill="#fbf1d6" stroke="${INK}" stroke-width="2.500"/><circle r="38" fill="none" stroke="${INK}" stroke-width="1.200" stroke-dasharray="2 4"/>
${[45, 135, 225, 315].map(a => `<path transform="rotate(${a})" d="M0-30l5 25h-10z" fill="none" stroke="${INK}" stroke-width="1.500"/>`).join("")}
${[90, 180, 270].map(a => `<g transform="rotate(${a})"><path d="M0-44L8-8H0z" fill="${INK}"/><path d="M0-44L-8-8H0z" fill="${PAPER}" stroke="${INK}" stroke-width="1.500"/></g>`).join("")}
<path d="M0-46L9-8H0z" fill="${RED}"/><path d="M0-46L-9-8H0z" fill="#d98b6f"/><circle r="5" fill="${PAPER}" stroke="${INK}" stroke-width="2"/></g>`;

  const hatG = `<g filter="url(#ink)"><path d="M8 78c34-6 54-62 92-62s58 56 92 62c-30 24-154 24-184 0z" fill="${INK}"/><path d="M30 74c20-12 38-46 58-50" stroke="#7a6347" stroke-width="2" fill="none"/><path d="M20 80c44 13 116 13 160 0" stroke="${RED}" stroke-width="6" fill="none"/><path d="M38 86c36 7 88 7 124 0" stroke="#7a6347" stroke-width="1.500" stroke-dasharray="4 4" fill="none"/>
<circle cx="100" cy="52" r="15" fill="${PAPER}" stroke="${INK}" stroke-width="2"/><path d="M100 40l3.500 8.500 9 .5-7 6 2.500 9-8-5-8 5 2.500-9-7-6 9-.5z" fill="${RED}"/>
<path d="M150 58c10-22 28-40 42-44-2 20-14 40-34 52" fill="${SEA}" opacity=".85" stroke="${INK}" stroke-width="2"/><path d="M154 62c10-18 22-32 34-42" stroke="${INK}" stroke-width="1.500" fill="none"/></g>`;
  const coin = (x, y, r, t, k) => `<g transform="translate(${x} ${y}) scale(${r / 20})" ${k || ""}><circle r="19" fill="#e9c579" stroke="${INK}" stroke-width="2.200"/><circle r="14" fill="none" stroke="${INK}" stroke-width="1" stroke-dasharray="1.500 3"/>${t ? `<text y="7" text-anchor="middle" font-family="Fell" font-size="21" fill="${INK}">${t}</text>` : `<path d="M0-9l2.600 6.200 6.700.4-5.200 4.400 1.700 6.600L0 5l-5.800 3.600 1.700-6.600-5.200-4.400 6.700-.4z" fill="${INK}"/>`}</g>`;
  const chestBody = `<path d="M24 84h152v52c0 6-3 10-8 10H32c-5 0-8-4-8-10z" fill="#9a6539" stroke="${INK}" stroke-width="3.500"/><path d="M24 104h152M24 124h152" stroke="${INK}" stroke-width="1.300" opacity=".6"/><path d="M130 86h44v58h-44z" fill="url(#hatch)"/><path d="M48 84v62M152 84v62" stroke="${INK}" stroke-width="9"/><path d="M48 86v58M152 86v58" stroke="#c9a25a" stroke-width="4"/>`;
  const lock = `<path d="M86 76h28v26c0 4-6 8-14 8s-14-4-14-8z" fill="#e9c579" stroke="${INK}" stroke-width="3"/><circle cx="100" cy="89" r="4" fill="${INK}"/><path d="M100 90v9" stroke="${INK}" stroke-width="3.500"/>`;
  const chest = `<g filter="url(#ink)"><ellipse cx="100" cy="148" rx="92" ry="7" fill="${INK}" opacity=".16"/>${chestBody}<path d="M24 84c0-36 26-58 76-58s76 22 76 58z" fill="#b37a45" stroke="${INK}" stroke-width="3.500"/><path d="M40 62c10-16 30-24 52-25" stroke="#e0b27c" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M130 30c28 6 44 24 46 54h-46z" fill="url(#hatch)"/><path d="M48 84c0-24 4-40 10-48M152 84c0-24-4-40-10-48" stroke="${INK}" stroke-width="9" fill="none"/><path d="M48 84c0-24 4-40 10-48M152 84c0-24-4-40-10-48" stroke="#c9a25a" stroke-width="4" fill="none"/><path d="M24 84h152" stroke="${INK}" stroke-width="4"/>${lock}</g>`;
  const openChest = (anim) => `<g><g filter="url(#ink)"><path d="M30 70C26 34 50 14 100 14s74 20 70 56z" fill="#6f4526" stroke="${INK}" stroke-width="3.500"/><path d="M42 66c0-26 20-40 58-40s58 14 58 40z" fill="${INK}" opacity=".55"/></g>
${[[-26, 0], [26, -4], [0, -16], [-48, 6], [48, 4], [-14, 8], [14, 6]].map(([x, y]) => coin(100 + x, 76 + y, 15)).join("")}<g filter="url(#ink)">${chestBody}${lock}</g>
${anim ? [[34, 24, 0], [66, 6, .5], [100, 0, .2], [136, 8, .8], [168, 26, .35]].map(([x, y, d]) => coin(x, y + 8, 9, "", `class="fly" style="animation-delay:${d}s"`).replace("<g ", "<g ")).join("") : ""}</g>`;
  const slip = (x, y, a, n, w) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M2 3l${w || 58} -2 2 74 -62 2z" fill="${INK}" opacity=".14" transform="translate(4 5)"/><path d="M0 1l60-2 1 75-62 2z" fill="#fffaf0" stroke="${INK}" stroke-width="2.200"/><text x="30" y="46" text-anchor="middle" font-family="Fell" font-size="42" fill="${RED}">${n}</text><path d="M12 58q8-4 16 0t20-1" stroke="${INK}" stroke-width="1.500" fill="none"/></g>`;
  const feet = (list, color) => list.map(([x, y, a, o, s]) => `<use href="#foot" x="-14" y="-24" width="28" height="49" transform="translate(${x} ${y}) rotate(${a}) scale(${s || 1})" style="color:${color || INK}" opacity="${o || 1}"/>`).join("");
  const ship = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" filter="url(#ink)"><path d="M-46 14h92c-4 16-14 24-24 24h-44c-12 0-20-8-24-24z" fill="#9a6539" stroke="${INK}" stroke-width="3"/><path d="M10 16h34c-4 14-12 20-22 21H8z" fill="url(#hatch)"/><path d="M-18 14V-46M16 14V-56" stroke="${INK}" stroke-width="3"/><path d="M-20-42c-22 4-22 34-22 46 10-6 16-8 22-8z" fill="#fffaf0" stroke="${INK}" stroke-width="2"/><path d="M-16-40c14 6 20 20 20 36-8-4-14-5-20-4z" fill="${PAPER}" stroke="${INK}" stroke-width="2"/><path d="M18-50c18 8 24 28 24 54-8-6-16-8-24-7z" fill="#fffaf0" stroke="${INK}" stroke-width="2"/><path d="M16-56l18 6-18 7z" fill="${RED}" stroke="${INK}" stroke-width="1.500"/><circle cx="-22" cy="24" r="3" fill="${INK}"/><circle cx="-6" cy="24" r="3" fill="${INK}"/><circle cx="10" cy="24" r="3" fill="${INK}"/></g>`;
  const palm = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" filter="url(#ink)"><path d="M0 0c4-18 2-34-6-52" stroke="${INK}" stroke-width="6" fill="none"/><path d="M0 0c4-18 2-34-6-52" stroke="#9a6539" stroke-width="3" fill="none"/>${[[-34, -50], [-26, -74], [4, -80], [24, -62], [26, -40]].map(([a, b]) => `<path d="M-6-52Q${(a - 6) / 2 - 2} ${(b - 52) / 2 - 16} ${a} ${b + 8}Q${(a - 6) / 2} ${(b - 52) / 2 - 4} -6-52z" fill="${SEA}" stroke="${INK}" stroke-width="1.600"/>`).join("")}</g>`;
  const waves = pts => pts.map(([x, y]) => `<path d="M${x} ${y}q5-7 10 0t10 0t10 0" stroke="${SEA}" stroke-width="2" fill="none" opacity=".75"/>`).join("");

  // the island of the title screen
  const isle = `<g><path d="M66 128C60 92 96 66 142 70c30-26 96-20 116 10 34 10 36 52 6 66-26 22-70 14-96 16-44 10-92 4-102-34z" fill="${SEA}" opacity=".2" filter="url(#wash)" transform="translate(-8 -7) scale(1.050)"/>
<path d="M76 128C70 98 102 76 144 80c28-24 86-18 104 8 30 8 30 44 4 54-24 18-62 12-90 14-38 8-78 2-86-28z" fill="#ecd29a" stroke="${INK}" stroke-width="3" filter="url(#ink)"/>
<path d="M84 126c20-26 50-34 76-26 22-20 60-16 74 4" fill="none" stroke="${INK}" stroke-width="1.200" stroke-dasharray="2 5"/>
<g filter="url(#ink)"><path d="M168 104l24-36 14 18 10-12 24 32z" fill="#cdb27a" stroke="${INK}" stroke-width="2.600"/><path d="M192 68l12 38h-20zM216 74l10 32h-16z" fill="url(#hatch)"/></g>
${palm(112, 116, .52)}${palm(130, 122, .38)}
<path d="M100 140C130 124 150 150 176 134S214 118 236 126" fill="none" stroke="${INK}" stroke-width="3.600" stroke-dasharray="1 9" stroke-linecap="round"/><circle cx="98" cy="141" r="6" fill="${SEA}" stroke="${INK}" stroke-width="1.500"/><path d="M230 119l14 14M244 119l-14 14" stroke="${RED}" stroke-width="5" stroke-linecap="round"/></g>`;
  const hero = `${isle}${ship(44, 60, .62)}${compass(290, 44, 27)}${waves([[8, 96], [30, 172], [270, 178], [286, 108], [90, 34], [210, 30], [150, 188]])}`;

  const spyglass = `<g transform="rotate(-28 100 60)" filter="url(#ink)"><path d="M22 48h58v26H22z" fill="#c9a25a" stroke="${INK}" stroke-width="3"/><path d="M80 43h54v36H80z" fill="#9a6539" stroke="${INK}" stroke-width="3"/><path d="M80 64h54v15H80z" fill="url(#hatch)"/><path d="M134 37h40v48h-40z" fill="#c9a25a" stroke="${INK}" stroke-width="3"/><path d="M174 34h9v54h-9z" fill="${INK}"/><path d="M14 45h9v32h-9z" fill="${INK}"/></g>`;
  const mat = `<g filter="url(#ink)"><path d="M100 146c-48 0-86-28-86-60s38-60 86-60 86 28 86 60-38 60-86 60z" fill="#fffaf0" stroke="${INK}" stroke-width="3"/><path d="M100 136c-42 0-74-23-74-50s32-50 74-50 74 23 74 50-32 50-74 50z" fill="none" stroke="${INK}" stroke-width="1.300" stroke-dasharray="3 5"/><path d="M100 4l22 30h-13v20H91V34H78z" fill="${RED}" stroke="${INK}" stroke-width="2.500"/></g><text x="100" y="128" text-anchor="middle" font-family="Fell" font-size="25" letter-spacing="3" fill="${INK}">START</text>`;

  const A = (vb, inner, cls, label) => `<svg class="art ${cls || ""}" viewBox="${vb}" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>${inner}</svg>`;
  const art = {
    hero: () => A("0 0 330 200", hero, "wide"),
    hat: () => A("0 0 200 110", hatG), chest: () => A("10 16 180 142", chest), openChest: anim => A("10 -10 180 170", openChest(anim)),
    crew: () => A("0 0 200 120", feet([[30, 86, 14, .45], [62, 50, 4, .6], [96, 78, 12, .8], [132, 40, 6, .95], [170, 70, 16]]) + `<path d="M14 112q90 12 172-14" stroke="${RED}" stroke-width="2.500" stroke-dasharray="1 8" stroke-linecap="round" fill="none"/>`),
    slips: () => A("0 0 230 110", slip(8, 20, -7, 3) + slip(84, 14, 3, 2) + slip(160, 20, 8, 1)),
    compass: () => A("0 0 120 120", compass(60, 60, 54)), spyglass: () => A("0 0 200 130", spyglass),
    mat: () => A("0 0 200 150", mat + feet([[84, 90, -4, 1, .8], [116, 86, 4, 1, .8]])),
    phone: () => A("0 0 200 130", `<g transform="rotate(-10 100 65)"><g filter="url(#ink)"><rect x="66" y="8" width="66" height="114" rx="11" fill="${INK}"/><rect x="72" y="18" width="54" height="90" rx="3" fill="#fbf1d6"/></g><path d="M86 98V66h28V40" stroke="${INK}" stroke-width="3" stroke-dasharray="1 7" stroke-linecap="round" fill="none"/><path d="M108 30l12 12M120 30l-12 12" stroke="${RED}" stroke-width="4" stroke-linecap="round"/><circle cx="86" cy="99" r="4.500" fill="${SEA}"/></g>` + feet([[24, 90, 12, .5, .8], [44, 56, 6, .8, .8], [166, 84, 12, .8, .8], [186, 48, 8, .5, .8]])),
    paper: (small) => A("0 0 120 90", slip(28, 6, -5, "?"))
  };
  const useI = (id, vb, st) => `<svg class="i" viewBox="${vb}" aria-hidden="true" ${st ? `style="${st}"` : ""}><use href="#${id}"/></svg>`;

  // ---------- the treasure map drawn from the route ----------
  function map(route, o) {
    o = o || {}; let x = 0, y = 0, dx = 0, dy = -1; const pts = [[0, 0]];
    route.forEach(s => { x += dx * s.steps; y += dy * s.steps; pts.push([x, y]); if (s.turn === "R") [dx, dy] = [-dy, dx]; else if (s.turn === "L") [dx, dy] = [dy, -dx]; else if (s.turn === "B") { dx = -dx; dy = -dy; x += dy ? .8 : 0; y += dx ? .8 : 0; if (pts.length) pts.push([x, y]); } });
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), a = Math.min(...xs), b = Math.max(...xs), c = Math.min(...ys), d = Math.max(...ys);
    const W = 320, H = 240, L = 44, T = 40, sc = Math.min((W - 2 * L - 40) / Math.max(1, b - a), (H - 2 * T) / Math.max(1, d - c), 16);
    const ox = (W - 40 - (b - a) * sc) / 2 - a * sc, oy = (H - (d - c) * sc) / 2 - c * sc, P = p => [+(ox + p[0] * sc).toFixed(1), +(oy + p[1] * sc).toFixed(1)];
    const [sx, sy] = P(pts[0]), [ex, ey] = P(pts[pts.length - 1]);
    const end = o.you ? `<circle cx="${ex}" cy="${ey}" r="8" fill="${RED}" stroke="${INK}" stroke-width="2"/>` : `<path d="M${ex - 11} ${ey - 11}l22 22M${ex + 11} ${ey - 11}l-22 22" stroke="${RED}" stroke-width="6.500" stroke-linecap="round"/>`;
    const right = sx < W - 130;
    return A(`0 0 ${W} ${H}`, `<path d="M8 12Q70 3 160 10T312 10L307 228Q230 238 160 230T10 232Z" fill="#fdf4dc" stroke="${INK}" stroke-width="2.200" filter="url(#ink)"/><path d="M18 22Q80 14 160 20T302 20L298 218Q230 227 160 220T20 222Z" fill="none" stroke="#7a6347" stroke-width="1" stroke-dasharray="3 4"/>
${compass(276, 46, 21)}${waves([[262, 200], [30, 34], [250, 150]])}
<path d="${pts.map((p, i) => (i ? "L" : "M") + P(p).join(" ")).join("")}" fill="none" stroke="${INK}" stroke-width="4.500" stroke-dasharray=".5 9" stroke-linecap="round" stroke-linejoin="round"/>
<circle cx="${sx}" cy="${sy}" r="8" fill="${SEA}" stroke="${INK}" stroke-width="2"/><text x="${right ? sx + 14 : sx - 14}" y="${Math.min(sy + 16, 214)}" text-anchor="${right ? "start" : "end"}" font-family="Fell" font-size="17" letter-spacing="1" fill="${SEA}">START</text>${end}`, "map", "Map of the secret path");
  }
  root.StepsArt = { DEFS, art, map, useI, compass, coin, chest, openChest, hat: hatG, mat, feet, slip, ship, palm, waves, hero, A, INK, RED, SEA };
})(typeof window !== "undefined" ? window : globalThis);
