/* SurpriseGames · Are We Nearly There? · our own flat illustrations for the in-between screens (Road Signs look). */
(function (root) {
  "use strict";
  const C = { sky1: "#dff3ec", sky2: "#f4fbf8", sun: "#ffcc33", h1: "#bfe3cf", h2: "#8fcfae", h3: "#4fae86", h4: "#2f8f6b", road: "#33444a", line: "#ffcc33", ink: "#12343b", sign: "#0f7a5c", car: "#e0483e", car2: "#b8352d", glass: "#cfe9f5", white: "#ffffff" };
  const defs = id => `<defs><linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.sky1}"/><stop offset="1" stop-color="${C.sky2}"/></linearGradient><clipPath id="${id}c"><rect width="360" height="220" rx="22"/></clipPath></defs>`;
  function car(x, y, s, flip) {
    return `<g transform="translate(${x},${y}) scale(${flip ? -s : s},${s})">
      <ellipse cx="0" cy="22" rx="34" ry="5" fill="#000" opacity=".12"/>
      <path d="M-34 10 Q-34 -2 -22 -4 L-14 -18 Q-11 -23 -5 -23 L14 -23 Q20 -23 23 -18 L30 -6 Q36 -4 36 4 L36 12 Q36 16 32 16 L-30 16 Q-34 16 -34 12Z" fill="${C.car}"/>
      <path d="M-11 -18 L-4 -18 L-4 -6 L-18 -6Z" fill="${C.glass}"/><path d="M0 -18 L13 -18 Q16 -18 18 -15 L23 -6 L0 -6Z" fill="${C.glass}"/>
      <rect x="-34" y="4" width="70" height="4" fill="${C.car2}" opacity=".5"/>
      <circle cx="-18" cy="16" r="8" fill="${C.ink}"/><circle cx="-18" cy="16" r="3.5" fill="#cfd8db"/>
      <circle cx="21" cy="16" r="8" fill="${C.ink}"/><circle cx="21" cy="16" r="3.5" fill="#cfd8db"/>
      <rect x="31" y="-1" width="5" height="4" rx="1.5" fill="${C.sun}"/>
      <rect x="-14" y="-30" width="30" height="7" rx="3" fill="${C.ink}" opacity=".85"/><rect x="-12" y="-37" width="12" height="8" rx="2" fill="${C.sun}"/><rect x="2" y="-36" width="10" height="7" rx="2" fill="#7fb7e8"/>
    </g>`;
  }
  const tree = (x, y, s) => `<g transform="translate(${x},${y}) scale(${s})"><rect x="-2" y="0" width="4" height="12" rx="2" fill="#6b4f3a"/><circle cx="0" cy="-6" r="11" fill="${C.h4}"/><circle cx="-4" cy="-9" r="5" fill="#5fbf92" opacity=".7"/></g>`;
  const cloud = (x, y, s) => `<g transform="translate(${x},${y}) scale(${s})" fill="#fff"><ellipse cx="0" cy="0" rx="18" ry="8"/><ellipse cx="-12" cy="2" rx="10" ry="6"/><ellipse cx="13" cy="2" rx="11" ry="6"/></g>`;
  const signpost = (x, y, s, txt) => `<g transform="translate(${x},${y}) scale(${s})"><rect x="-2.5" y="-6" width="5" height="46" rx="2" fill="#7c8a8f"/><path d="M-30 -30 H22 L32 -20 L22 -10 H-30Z" fill="${C.sign}"/><text x="-2" y="-16" font-family="IDs,Inter,sans-serif" font-weight="800" font-size="11" fill="#fff" text-anchor="middle">${txt}</text></g>`;
  const pin = (x, y, ic, on) => `<g transform="translate(${x},${y})"><path d="M0 0 C-10 -12 -12 -18 -12 -22 A12 12 0 0 1 12 -22 C12 -18 10 -12 0 0Z" fill="${on ? C.sign : "#fff"}" stroke="${C.sign}" stroke-width="2.5"/><text x="0" y="-18" font-size="11" text-anchor="middle">${ic}</text></g>`;

  // 1 · Welcome: a winding road into the hills, the car and a signpost
  function welcome() {
    return `<svg viewBox="0 0 360 220" role="img" aria-label="A car on a winding road into the hills">${defs("w")}<g clip-path="url(#wc)">
      <rect width="360" height="220" fill="url(#ws)"/><circle cx="276" cy="58" r="30" fill="${C.sun}"/><circle cx="276" cy="58" r="44" fill="${C.sun}" opacity=".18"/>
      ${cloud(80, 40, 1)}${cloud(190, 28, .7)}
      <path d="M0 120 Q70 80 140 108 T290 96 T360 100 V220 H0Z" fill="${C.h1}"/>
      <path d="M0 150 Q90 112 190 140 T360 130 V220 H0Z" fill="${C.h2}"/>
      <path d="M0 182 Q100 150 220 176 T360 168 V220 H0Z" fill="${C.h3}"/>
      <path d="M168 104 Q182 112 176 124 Q160 150 190 170 Q230 196 214 220 L282 220 Q300 190 252 166 Q214 146 192 126 Q186 114 174 104Z" fill="${C.road}"/>
      <path d="M176 112 Q184 122 178 134 M182 150 Q196 164 218 176 M238 190 Q252 202 250 214" stroke="${C.line}" stroke-width="3" fill="none" stroke-dasharray="7 8" stroke-linecap="round"/>
      ${tree(40, 160, 1.1)}${tree(66, 170, .8)}${tree(320, 150, 1)}${tree(300, 176, 1.2)}${tree(118, 128, .6)}
      ${signpost(96, 186, 1, "CLUES →")}
      ${car(232, 176, .95)}
    </g></svg>`;
  }
  // 2 · Before you set off: the open boot with the detective kit
  function kit() {
    return `<svg viewBox="0 0 360 220" role="img" aria-label="The car boot packed with pencils, paper and a clipboard">${defs("k")}<g clip-path="url(#kc)">
      <rect width="360" height="220" fill="url(#ks)"/><circle cx="60" cy="52" r="24" fill="${C.sun}"/>${cloud(250, 42, .9)}
      <path d="M0 170 Q120 140 240 162 T360 156 V220 H0Z" fill="${C.h2}"/><rect y="186" width="360" height="34" fill="${C.road}"/><path d="M0 203 H360" stroke="${C.line}" stroke-width="3" stroke-dasharray="14 12"/>
      <g transform="translate(180,150)">
        <path d="M-110 30 Q-112 -6 -96 -18 L-60 -40 L64 -40 L100 -18 Q114 -6 112 30Z" fill="${C.car}"/>
        <path d="M-70 -86 L70 -86 L86 -40 L-86 -40Z" fill="${C.car2}"/><path d="M-62 -80 L62 -80 L74 -46 L-74 -46Z" fill="${C.glass}" opacity=".8"/>
        <rect x="-88" y="-36" width="176" height="56" rx="8" fill="#20353b"/>
        <g transform="translate(-60,-30) rotate(-6)"><rect width="46" height="58" rx="4" fill="#fff"/><rect x="14" y="-5" width="18" height="9" rx="3" fill="#7c8a8f"/><path d="M8 16 H38 M8 26 H38 M8 36 H30" stroke="#c9d6d2" stroke-width="3"/></g>
        <g transform="translate(-6,-26) rotate(4)"><rect width="40" height="52" fill="#fff"/><rect x="5" y="5" width="40" height="52" fill="#f3f7f5" opacity=".9"/></g>
        <g transform="translate(46,-34) rotate(18)"><rect width="9" height="60" rx="2" fill="${C.sun}"/><path d="M0 60 L4.5 70 L9 60Z" fill="#e9c49a"/></g>
        <g transform="translate(60,-30) rotate(28)"><rect width="9" height="56" rx="2" fill="${C.sign}"/><path d="M0 56 L4.5 66 L9 56Z" fill="#e9c49a"/></g>
        <circle cx="-96" cy="30" r="16" fill="${C.ink}"/><circle cx="96" cy="30" r="16" fill="${C.ink}"/><circle cx="-96" cy="30" r="6" fill="#cfd8db"/><circle cx="96" cy="30" r="6" fill="#cfd8db"/>
      </g></g></svg>`;
  }
  // 3 · On the road: panorama with the car between stops (f = 0..1 of the way to the next stop)
  function road(f) {
    const x = 40 + Math.max(0, Math.min(1, f || 0)) * 250;
    return `<svg viewBox="0 0 360 150" role="img" aria-label="The car driving to the next stop">
      <defs><linearGradient id="rs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.sky1}"/><stop offset="1" stop-color="${C.sky2}"/></linearGradient><clipPath id="rc"><rect width="360" height="150" rx="22"/></clipPath></defs>
      <g clip-path="url(#rc)"><rect width="360" height="150" fill="url(#rs)"/><circle cx="300" cy="40" r="20" fill="${C.sun}"/>${cloud(70, 30, .8)}${cloud(190, 22, .6)}
      <path d="M0 84 Q70 54 150 76 T360 68 V150 H0Z" fill="${C.h1}"/><path d="M0 104 Q110 78 230 98 T360 92 V150 H0Z" fill="${C.h2}"/>
      ${tree(30, 102, .8)}${tree(200, 94, .7)}${tree(330, 96, .9)}${tree(120, 98, .6)}
      <rect y="108" width="360" height="42" fill="${C.road}"/><path d="M0 129 H360" stroke="${C.line}" stroke-width="3" stroke-dasharray="14 12"/>
      ${pin(320, 108, "🔎", false)}${car(x, 122, .62)}</g></svg>`;
  }
  // 4 · Case solved: arrived, flag and a detective badge
  function solved() {
    return `<svg viewBox="0 0 360 220" role="img" aria-label="The car has arrived and the case is solved">${defs("s")}<g clip-path="url(#sc)">
      <rect width="360" height="220" fill="url(#ss)"/>
      ${[...Array(14)].map((_, i) => `<rect x="${(i * 53) % 340 + 10}" y="${(i * 37) % 90 + 14}" width="6" height="10" rx="2" fill="${[C.sun, C.car, C.sign, "#7fb7e8"][i % 4]}" transform="rotate(${i * 27} ${(i * 53) % 340 + 13} ${(i * 37) % 90 + 19})"/>`).join("")}
      <path d="M0 150 Q100 120 200 142 T360 136 V220 H0Z" fill="${C.h2}"/><rect y="178" width="360" height="42" fill="${C.road}"/><path d="M0 199 H360" stroke="${C.line}" stroke-width="3" stroke-dasharray="14 12"/>
      <g transform="translate(70,180)"><rect x="-2" y="-96" width="4" height="96" fill="#7c8a8f"/><path d="M2 -96 L46 -86 L2 -74Z" fill="${C.car}"/></g>
      <g transform="translate(236,96)"><circle r="46" fill="${C.sun}"/><circle r="36" fill="#fff4cc"/><path d="M0 -26 L7 -8 L26 -8 L11 3 L17 22 L0 10 L-17 22 L-11 3 L-26 -8 L-7 -8Z" fill="${C.sign}"/><path d="M-30 40 L-42 72 L-24 64 L-16 80 L-6 46Z M30 40 L42 72 L24 64 L16 80 L6 46Z" fill="${C.car}"/></g>
      ${car(140, 192, .9)}</g></svg>`;
  }
  root.TripIll = { welcome, kit, road, solved };
})(typeof self !== "undefined" ? self : this);
