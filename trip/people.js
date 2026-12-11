/* SurpriseGames · Are We Nearly There? · suspect portraits v2 (our own drawings).
   Traits: hat (none|cap|beanie|sunhat), glasses (yes|no), hair (blond|brown|black|red|grey),
   top (red|blue|green|yellow), hold (nothing|umbrella|book|icecream|bag), skin (0-4), long (bool). */
(function (root) {
  "use strict";
  const SKIN = ["#f6d3b8", "#e9b48f", "#c98b62", "#9a5f3b", "#6e4128"];
  const HAIR = { blond: "#e9c46a", brown: "#7a4b2a", black: "#2a2220", red: "#c8552d", grey: "#b9b6b0" };
  const TOP = { red: "#e0483e", blue: "#2f6fd6", green: "#1f9d6b", yellow: "#f2bf2a" };
  const TOP2 = { red: "#b8352d", blue: "#2457ad", green: "#167a53", yellow: "#d49f12" };
  const HATC = { cap: "#12343b", beanie: "#7a3fb0", sunhat: "#e8d3a0" };
  let uid = 0;
  function shade(hex) { const n = parseInt(hex.slice(1), 16), f = v => Math.max(0, Math.round(v * .8)).toString(16).padStart(2, "0"); return "#" + f(n >> 16) + f((n >> 8) & 255) + f(n & 255); }
  const FUR = { fox: "#d9772f", bear: "#8a5a3b", rabbit: "#d8d2c8", cat: "#7c7f86" };
  function animalHead(p, id) {
    const f = p.fur || FUR[p.animal], m = p.animal === "rabbit" ? "#fff" : "#f3e2cf";
    let o = "";
    if (p.animal === "rabbit") o += `<ellipse cx="48" cy="18" rx="7" ry="20" fill="${f}"/><ellipse cx="72" cy="18" rx="7" ry="20" fill="${f}"/><ellipse cx="48" cy="20" rx="3.5" ry="14" fill="#f4b6c2"/><ellipse cx="72" cy="20" rx="3.5" ry="14" fill="#f4b6c2"/>`;
    if (p.animal === "bear") o += `<circle cx="40" cy="32" r="10" fill="${f}"/><circle cx="80" cy="32" r="10" fill="${f}"/><circle cx="40" cy="32" r="5" fill="#c99a76"/><circle cx="80" cy="32" r="5" fill="#c99a76"/>`;
    if (p.animal === "fox" || p.animal === "cat") o += `<path d="M38 40 L40 14 L56 32Z" fill="${f}"/><path d="M82 40 L80 14 L64 32Z" fill="${f}"/><path d="M42 34 L42 20 L52 31Z" fill="#2a2220" opacity=".5"/><path d="M78 34 L78 20 L68 31Z" fill="#2a2220" opacity=".5"/>`;
    o += `<rect x="52" y="70" width="16" height="16" rx="6" fill="${f}"/><ellipse cx="60" cy="52" rx="24" ry="24" fill="${f}"/>`;
    if (p.animal === "fox") o += `<path d="M36 56 Q60 92 84 56 Q72 66 60 66 Q48 66 36 56Z" fill="#fff6ea"/>`;
    else o += `<ellipse cx="60" cy="64" rx="13" ry="10" fill="${m}"/>`;
    o += `<ellipse cx="50" cy="52" rx="3" ry="3.4" fill="#2a2220"/><ellipse cx="70" cy="52" rx="3" ry="3.4" fill="#2a2220"/><circle cx="51" cy="51" r="1" fill="#fff"/><circle cx="71" cy="51" r="1" fill="#fff"/>`;
    o += `<ellipse cx="60" cy="61" rx="4" ry="3" fill="#2a2220"/><path d="M56 66 q4 4 8 0" stroke="#2a2220" stroke-width="2" fill="none" stroke-linecap="round"/>`;
    if (p.animal === "cat") o += `<path d="M40 62 h-10 M40 66 h-9 M80 62 h10 M80 66 h9" stroke="#2a2220" stroke-width="1.2"/>`;
    if (p.glasses === "yes") o += `<g fill="none" stroke="#12343b" stroke-width="2.4"><circle cx="50" cy="52" r="7"/><circle cx="70" cy="52" r="7"/><path d="M57 52 h6"/></g>`;
    return o;
  }

  function body(p, st, id) {
    const t = TOP[p.top], t2 = TOP2[p.top];
    if (st === "B") return `<defs><radialGradient id="tb${id}" cx=".35" cy=".2" r="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".35" stop-color="${t}"/><stop offset="1" stop-color="${t2}"/></radialGradient></defs><path d="M16 120 Q18 90 50 84 L70 84 Q102 90 104 120Z" fill="url(#tb${id})"/><path d="M50 84 L60 97 L70 84" fill="${t2}"/><ellipse cx="60" cy="86" rx="12" ry="3" fill="#000" opacity=".12"/>`;
    return `<path d="M18 120 Q20 92 50 86 L70 86 Q100 92 102 120Z" fill="${t}"/><path d="M50 86 L60 98 L70 86" fill="${t2}"/>`;
  }
  function hairBack(p) {
    const h = HAIR[p.hair];
    return p.long ? `<path d="M34 50 Q32 92 42 98 L78 98 Q88 92 86 50Z" fill="${h}"/>` : "";
  }
  function head(p, st, id) {
    const s = SKIN[p.skin], h = HAIR[p.hair];
    let o = `<rect x="52" y="70" width="16" height="18" rx="6" fill="${s}"/>`;
    o += `<ellipse cx="60" cy="54" rx="22" ry="25" fill="${st === "B" ? `url(#sk${id})` : s}"/>`;
    if (st === "B") o += `<ellipse cx="60" cy="74" rx="14" ry="4" fill="#000" opacity=".08"/>`;
    o += `<ellipse cx="38" cy="56" rx="4" ry="6" fill="${s}"/><ellipse cx="82" cy="56" rx="4" ry="6" fill="${s}"/>`;
    // hair top
    o += `<path d="M37 50 Q36 26 60 27 Q85 27 83 50 Q78 38 66 36 Q56 42 44 40 Q39 44 37 50Z" fill="${st === "B" ? `url(#hr${id})` : h}"/>`;
    if (st === "B") o += `<defs><linearGradient id="hr${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".3" stop-color="${h}"/><stop offset="1" stop-color="${h}"/></linearGradient></defs><ellipse cx="53" cy="55" rx="1" ry="1.1" fill="#fff"/><ellipse cx="71" cy="55" rx="1" ry="1.1" fill="#fff"/>`;
    // face
    o += `<ellipse cx="51" cy="56" rx="2.6" ry="3" fill="#2a2220"/><ellipse cx="69" cy="56" rx="2.6" ry="3" fill="#2a2220"/>`;
    o += `<path d="M47 49 q4 -3 8 0 M65 49 q4 -3 8 0" stroke="${p.hair === "grey" ? "#8d8a85" : h}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
    o += `<path d="M58 60 q2 4 4 0" stroke="#00000033" stroke-width="2" fill="none" stroke-linecap="round"/>`;
    o += `<path d="M52 68 q8 6 16 0" stroke="#7a2d2d" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
    o += `<ellipse cx="46" cy="64" rx="4" ry="2.4" fill="#e0483e" opacity=".18"/><ellipse cx="74" cy="64" rx="4" ry="2.4" fill="#e0483e" opacity=".18"/>`;
    if (p.glasses === "yes") o += `<g fill="none" stroke="#12343b" stroke-width="2.4"><circle cx="51" cy="56" r="7"/><circle cx="69" cy="56" r="7"/><path d="M58 56 h4 M44 55 l-6 -2 M76 55 l6 -2"/></g><circle cx="51" cy="56" r="7" fill="#cfe9f5" opacity=".25"/><circle cx="69" cy="56" r="7" fill="#cfe9f5" opacity=".25"/>`;
    return o;
  }
  function hat(p) {
    if (p.hat === "cap") return `<path d="M36 42 Q36 22 60 22 Q84 22 84 42Z" fill="${HATC.cap}"/><path d="M36 42 Q24 42 20 46 Q30 47 40 45Z" fill="${HATC.cap}"/><circle cx="60" cy="22" r="2.5" fill="#ffcc33"/><path d="M48 32 h24" stroke="#ffcc33" stroke-width="2.5"/>`;
    if (p.hat === "beanie") return `<path d="M35 44 Q34 16 60 16 Q86 16 85 44Z" fill="${HATC.beanie}"/><rect x="33" y="38" width="54" height="9" rx="4.5" fill="#5e2d8c"/><circle cx="60" cy="13" r="6" fill="#f2bf2a"/>`;
    if (p.hat === "sunhat") return `<ellipse cx="60" cy="38" rx="38" ry="8" fill="${HATC.sunhat}"/><path d="M40 38 Q40 18 60 18 Q80 18 80 38Z" fill="${HATC.sunhat}"/><rect x="40" y="31" width="40" height="5" fill="#e0483e"/>`;
    return "";
  }
  function holding(p) {
    const hand = SKIN[p.skin];
    let o = "";
    if (p.hold === "umbrella") o = `<path d="M96 116 V70" stroke="#12343b" stroke-width="3"/><path d="M76 72 Q96 48 116 72 Q110 66 106 72 Q101 66 96 72 Q91 66 86 72 Q81 66 76 72Z" fill="#e0483e"/><path d="M96 116 q0 5 -5 5" stroke="#12343b" stroke-width="3" fill="none"/>`;
    if (p.hold === "book") o = `<g transform="rotate(-12 94 104)"><rect x="82" y="92" width="26" height="20" rx="2" fill="#2f6fd6"/><rect x="85" y="95" width="20" height="14" fill="#fff" opacity=".9"/><path d="M95 95 v14" stroke="#2f6fd6" stroke-width="2"/></g>`;
    if (p.hold === "icecream") o = `<path d="M90 118 L96 96 L102 118Z" fill="#e2b06a"/><circle cx="96" cy="92" r="8" fill="#ff9ec4"/><circle cx="96" cy="85" r="6" fill="#fff3c4"/>`;
    if (p.hold === "bag") o = `<path d="M86 96 q8 -12 16 0" stroke="#7a4b2a" stroke-width="3" fill="none"/><rect x="82" y="96" width="24" height="20" rx="4" fill="#c07a3e"/><rect x="82" y="102" width="24" height="3" fill="#7a4b2a"/>`;
    if (p.hold !== "nothing" && p.hold) o += `<circle cx="96" cy="112" r="6" fill="${hand}"/>`;
    return o;
  }

  // style A: clean modern flat · B: ID photo with soft shading and name plate · C: line-up board (height chart)
  function portrait(p, size, style) {
    const id = "p" + (uid++), st = style || "A";
    const defs = `<defs><radialGradient id="sk${id}" cx=".38" cy=".32" r=".85"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".45" stop-color="${SKIN[p.skin]}"/><stop offset="1" stop-color="${shade(SKIN[p.skin])}"/></radialGradient></defs>`;
    let bg = "";
    if (st === "A") bg = `<rect width="120" height="120" rx="22" fill="#e6f3ee"/>`;
    if (st === "B") bg = `<rect width="120" height="120" rx="10" fill="#dfe8ec"/><rect width="120" height="120" rx="10" fill="url(#bg${id})"/><defs><linearGradient id="bg${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef4f6"/><stop offset="1" stop-color="#c9d7dc"/></linearGradient></defs>`;
    if (st === "C") { bg = `<rect width="120" height="120" rx="8" fill="#f4f1ea"/>`; for (let y = 14; y < 120; y += 14) bg += `<path d="M0 ${y} H120" stroke="#cfc8b8" stroke-width="1"/><text x="3" y="${y - 2}" font-size="6" fill="#a59c88" font-family="sans-serif">${(200 - y)}</text>`; }
    const svg = `<svg viewBox="0 0 120 120" width="${size || 120}" height="${size || 120}" role="img" aria-label="${p.name || "Suspect"}">${defs}${bg}<g clip-path="none">${p.animal ? "" : hairBack(p)}${body(p, st, id)}${p.animal ? animalHead(p, id) : head(p, st, id)}${hat(p)}${holding(p)}</g></svg>`;
    return svg;
  }
  root.TripPeople = { portrait, SKIN, HAIR, TOP };
})(typeof self !== "undefined" ? self : this);
