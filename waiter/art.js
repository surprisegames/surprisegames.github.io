/* Wobbly Waiter: shared art (guests, secret signs, cafés, tray items).
   Used by the game (index.html) and by the printables (print.html). Pure SVG strings, no DOM needed. */
(function (root) {
  "use strict";
  const DEFS = `<radialGradient id="wood" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="#f2c77b"/><stop offset=".8" stop-color="#d79b4a"/><stop offset="1" stop-color="#a86b2a"/></radialGradient>
  <radialGradient id="tea" cx="40%" cy="40%"><stop offset="0" stop-color="#e2a24f"/><stop offset="1" stop-color="#a8621d"/></radialGradient>
  <radialGradient id="cocoa" cx="40%" cy="40%"><stop offset="0" stop-color="#9c6a4a"/><stop offset="1" stop-color="#5a3420"/></radialGradient>
  <radialGradient id="juice" cx="40%" cy="40%"><stop offset="0" stop-color="#ffd166"/><stop offset="1" stop-color="#f08a1c"/></radialGradient>
  <radialGradient id="milk" cx="40%" cy="40%"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e9e2f4"/></radialGradient>
  <filter id="sh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="5" stdDeviation="5" flood-opacity=".25"/></filter>
  <g id="star"><path d="M0 -46 L13 -15 L46 -14 L20 7 L29 40 L0 21 L-29 40 L-20 7 L-46 -14 L-13 -15Z" stroke-linejoin="round" stroke-width="6"/></g>`;

  const CUSTOMERS = [
    { name: "Bruno", kind: "bear", table: 1, sym: "sun", fur: "#a8714e", ear: "#8a5a3c", muzzle: "#e8c7a6" },
    { name: "Pip", kind: "bunny", table: 2, sym: "heart", fur: "#f1ece6", ear: "#ffb3c7", muzzle: "#fff" },
    { name: "Rudi", kind: "fox", table: 3, sym: "star", fur: "#f08a3c", ear: "#d96a1c", muzzle: "#fff4e6" },
    { name: "Mila", kind: "cat", table: 4, sym: "moon", fur: "#9aa3b5", ear: "#7d869a", muzzle: "#eef0f5" },
    { name: "Ola", kind: "owl", table: 5, sym: "flower", fur: "#b99470", ear: "#94704d", muzzle: "#f4e3c8" },
    { name: "Fred", kind: "frog", table: 6, sym: "leaf", fur: "#6cc46a", ear: "#4fa34d", muzzle: "#c9f0b5" },
    { name: "Hugo", kind: "hedgehog", table: 7, sym: "cloud", fur: "#d9b48f", ear: "#7a5a3c", muzzle: "#f6e3cc" },
    { name: "Pingo", kind: "penguin", table: 8, sym: "drop", fur: "#3b3f4a", ear: "#3b3f4a", muzzle: "#ffffff" },
    { name: "Tilly", kind: "mouse", table: 9, sym: "apple", fur: "#b9b4c7", ear: "#ffc1d6", muzzle: "#ece9f2" },
    { name: "Momo", kind: "panda", table: 10, sym: "crown", fur: "#ffffff", ear: "#2f2f36", muzzle: "#ffffff" },
    { name: "Leo", kind: "lion", table: 11, sym: "bolt", fur: "#f4c04e", ear: "#d9822b", muzzle: "#fff1cf" },
    { name: "Ellie", kind: "elephant", table: 12, sym: "key", fur: "#a9b8d0", ear: "#8fa0bd", muzzle: "#c4d0e3" }];

  const SYM_NAMES = { sun: "sun", heart: "heart", star: "star", moon: "moon", flower: "flower", leaf: "leaf", cloud: "cloud", drop: "raindrop", apple: "apple", crown: "crown", bolt: "lightning", key: "key" };
  const SYMS = {
    sun: '<circle r="20" fill="#ffb703"/><g stroke="#ffb703" stroke-width="7" stroke-linecap="round">' + [0, 45, 90, 135, 180, 225, 270, 315].map(a => `<line x1="0" y1="-30" x2="0" y2="-42" transform="rotate(${a})"/>`).join("") + '</g>',
    heart: '<path d="M0 34 C-40 6 -40 -30 -14 -32 C-4 -33 0 -24 0 -20 C0 -24 4 -33 14 -32 C40 -30 40 6 0 34Z" fill="#e5487a"/>',
    star: '<use href="#star" fill="#ffc94d" stroke="#e0a21a"/>',
    moon: '<path d="M14 -38 A40 40 0 1 0 14 38 A30 30 0 1 1 14 -38Z" fill="#6c7bd9"/>',
    flower: [0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-22" rx="14" ry="20" fill="#ff8fb1" transform="rotate(${a})"/>`).join("") + '<circle r="12" fill="#ffd35c"/>',
    leaf: '<path d="M-30 30 C-34 -20 10 -40 36 -36 C40 -10 20 34 -30 30Z" fill="#4caf50"/><path d="M-30 30 L22 -22" stroke="#2e7d32" stroke-width="4"/>',
    cloud: '<path d="M-34 20 a18 18 0 0 1 4 -34 a22 22 0 0 1 40 -6 a16 16 0 0 1 24 20 a14 14 0 0 1 -4 20Z" fill="#8ecae6"/>',
    drop: '<path d="M0 -40 C0 -40 -28 -2 -28 14 a28 26 0 0 0 56 0 C28 -2 0 -40 0 -40Z" fill="#3a86ff"/>',
    apple: '<path d="M0 -18 C-14 -30 -40 -22 -38 4 C-36 30 -16 40 0 32 C16 40 36 30 38 4 C40 -22 14 -30 0 -18Z" fill="#e63946"/><path d="M0 -18 q2 -14 10 -22" stroke="#6b4226" stroke-width="5" fill="none"/><path d="M6 -30 q16 -12 24 0 q-14 8 -24 0Z" fill="#4caf50"/>',
    crown: '<path d="M-38 24 L-38 -18 L-18 2 L0 -30 L18 2 L38 -18 L38 24Z" fill="#ffc94d" stroke="#e0a21a" stroke-width="4" stroke-linejoin="round"/>',
    bolt: '<path d="M8 -42 L-26 6 L-2 6 L-10 42 L26 -8 L2 -8Z" fill="#ffb703" stroke="#e08e00" stroke-width="3" stroke-linejoin="round"/>',
    key: '<circle cx="-18" cy="0" r="18" fill="none" stroke="#9b5de5" stroke-width="9"/><path d="M0 0 H40 M28 0 V14 M38 0 V10" stroke="#9b5de5" stroke-width="9" stroke-linecap="round"/>'
  };

  function face(c, mood) {
    const f = c.fur, e = c.ear, m = c.muzzle; let ears = "";
    if (c.kind === "bear") ears = `<circle cx="-30" cy="-30" r="15" fill="${e}"/><circle cx="30" cy="-30" r="15" fill="${e}"/>`;
    if (c.kind === "bunny") ears = `<ellipse cx="-18" cy="-52" rx="11" ry="28" fill="${f}"/><ellipse cx="18" cy="-52" rx="11" ry="28" fill="${f}"/><ellipse cx="-18" cy="-50" rx="5" ry="18" fill="${e}"/><ellipse cx="18" cy="-50" rx="5" ry="18" fill="${e}"/>`;
    if (c.kind === "fox" || c.kind === "cat") ears = `<path d="M-40 -16 L-34 -54 L-8 -36Z" fill="${e}"/><path d="M40 -16 L34 -54 L8 -36Z" fill="${e}"/>`;
    if (c.kind === "hedgehog") ears = Array.from({ length: 11 }, (_, i) => `<path d="M0 -40 L-9 -64 L9 -64Z" fill="${e}" transform="rotate(${-100 + i * 20})"/>`).join("");
    if (c.kind === "mouse") ears = `<circle cx="-34" cy="-34" r="22" fill="${f}"/><circle cx="34" cy="-34" r="22" fill="${f}"/><circle cx="-34" cy="-34" r="13" fill="${e}"/><circle cx="34" cy="-34" r="13" fill="${e}"/>`;
    if (c.kind === "panda") ears = `<circle cx="-32" cy="-32" r="14" fill="${e}"/><circle cx="32" cy="-32" r="14" fill="${e}"/>`;
    if (c.kind === "lion") ears = Array.from({ length: 14 }, (_, i) => `<circle cx="0" cy="-48" r="16" fill="${e}" transform="rotate(${i * 360 / 14})"/>`).join("");
    if (c.kind === "elephant") ears = `<ellipse cx="-46" cy="-4" rx="26" ry="32" fill="${e}"/><ellipse cx="46" cy="-4" rx="26" ry="32" fill="${e}"/>`;
    if (c.kind === "owl") ears = `<path d="M-34 -26 L-30 -50 L-12 -34Z" fill="${e}"/><path d="M34 -26 L30 -50 L12 -34Z" fill="${e}"/>`;
    const eyes = c.kind === "owl" ? `<circle cx="-15" cy="-6" r="14" fill="#fff"/><circle cx="15" cy="-6" r="14" fill="#fff"/><circle cx="-15" cy="-6" r="6" fill="#2d2a32"/><circle cx="15" cy="-6" r="6" fill="#2d2a32"/>` :
      c.kind === "frog" ? `<circle cx="-18" cy="-34" r="13" fill="${f}"/><circle cx="18" cy="-34" r="13" fill="${f}"/><circle cx="-18" cy="-34" r="6" fill="#2d2a32"/><circle cx="18" cy="-34" r="6" fill="#2d2a32"/>` :
      c.kind === "panda" ? `<ellipse cx="-16" cy="-6" rx="11" ry="14" fill="#2f2f36" transform="rotate(-20 -16 -6)"/><ellipse cx="16" cy="-6" rx="11" ry="14" fill="#2f2f36" transform="rotate(20 16 -6)"/><circle cx="-15" cy="-8" r="4" fill="#fff"/><circle cx="15" cy="-8" r="4" fill="#fff"/>` :
      c.kind === "penguin" ? `<path d="M-30 6 C-34 -30 -6 -26 0 -14 C6 -26 34 -30 30 6 C30 30 -30 30 -30 6Z" fill="${m}"/><circle cx="-14" cy="-6" r="5" fill="#2d2a32"/><circle cx="14" cy="-6" r="5" fill="#2d2a32"/>` :
      `<circle cx="-15" cy="-8" r="5" fill="#2d2a32"/><circle cx="15" cy="-8" r="5" fill="#2d2a32"/>`;
    const mouth = mood === "sad" ? `<path d="M-9 26 q9 -7 18 0" stroke="#2d2a32" stroke-width="3.5" fill="none" stroke-linecap="round"/>` :
      mood === "wow" ? `<ellipse cx="0" cy="24" rx="7" ry="8" fill="#c2185b"/>` : `<path d="M-10 21 q10 10 20 0" stroke="#2d2a32" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
    const nose = c.kind === "penguin" ? `<path d="M-8 6 L8 6 L0 16Z" fill="#ffb02e"/>` : c.kind === "elephant" ? `<path d="M-8 4 C-10 30 -4 44 8 46 C12 40 6 34 8 4Z" fill="${e}"/>` : c.kind === "owl" ? `<path d="M-6 6 L6 6 L0 18Z" fill="#ffb02e"/>` : c.kind === "frog" ? "" : `<ellipse cx="0" cy="10" rx="6" ry="4.5" fill="#3a2418"/>`;
    const cheeks = `<circle cx="-30" cy="14" r="7" fill="#ff8fb1" opacity=".55"/><circle cx="30" cy="14" r="7" fill="#ff8fb1" opacity=".55"/>`;
    return `${ears}<circle r="44" fill="${f}"/>${["frog", "penguin", "elephant"].includes(c.kind) ? "" : `<ellipse cy="16" rx="22" ry="16" fill="${m}"/>`}${eyes}${nose}${mouth}${cheeks}`;
  }

  const VENUES = [
    { id: "tea", name: "Teddy Tea Room", col: "#d23a3a", oops: "Spilled!", how: "Drinks slosh. Keep them flat!", items: ["tea", "cocoa", "milk", "juice", "lemonade", "cookie", "cake"] },
    { id: "scoop", name: "Scoop Shop", col: "#ff7aa8", oops: "Oops!", how: "Scoops lean and ice cream melts. Hurry, but gently!", items: ["cone1", "cone2", "cone3", "sundae", "shake"] },
    { id: "pizza", name: "Pizza Pronto", col: "#2f9e5b", oops: "Slipped!", how: "Pizza slides if you tip or jerk.", items: ["pizza", "slice", "garlic", "soda"] },
    { id: "cake", name: "Cake Tower", col: "#9b5de5", oops: "Oops!", how: "Cakes wobble. Wobble too much and candles go out!", items: ["cupcake", "donuts", "cake2", "cake3"] },
    { id: "pet", name: "Goldfish Express", col: "#3a86ff", oops: "Oops!", how: "Water waves, the turtle slides, the hamster sleeps. Shh!", items: ["fishbowl", "turtle", "hamster"] },
    { id: "farm", name: "Farm Breakfast", col: "#f4a100", oops: "Dropped!", how: "Eggs and apples roll. Don't let them fall!", items: ["eggs", "apples", "pancakes", "cereal"] }];

  const ITEMS = {
    tea: { label: "tea", type: "liquid", fill: "url(#tea)" },
    cocoa: { label: "cocoa", type: "liquid", fill: "url(#cocoa)" },
    milk: { label: "milk", type: "liquid", fill: "url(#milk)" },
    juice: { label: "juice", type: "liquid", fill: "url(#juice)" },
    lemonade: { label: "lemonade", type: "liquid", fill: "#fff27a" },
    cookie: { label: "cookie", type: "static" },
    cake: { label: "cake", type: "static" },
    cone1: { label: "1 scoop", type: "stack", scoops: ["#ffb3c7"] },
    cone2: { label: "2 scoops", type: "stack", scoops: ["#ffb3c7", "#7a4a2e"] },
    cone3: { label: "3 scoops", type: "stack", scoops: ["#ffb3c7", "#7a4a2e", "#9be3c4"] },
    sundae: { label: "sundae", type: "stack", scoops: ["#fff3d6", "#ffb3c7"], glass: 1 },
    shake: { label: "shake", type: "liquid", fill: "#ffb3c7" },
    pizza: { label: "pizza", type: "slide", r: 46 },
    slice: { label: "slice", type: "slide", r: 26 },
    garlic: { label: "garlic bread", type: "slide", r: 24 },
    soda: { label: "soda", type: "liquid", fill: "#c0392b" },
    cupcake: { label: "cupcake", type: "tower", tiers: 1, candles: 0 },
    donuts: { label: "donut tower", type: "tower", tiers: 3, candles: 0, donut: 1 },
    cake2: { label: "party cake", type: "tower", tiers: 2, candles: 2 },
    cake3: { label: "giant cake", type: "tower", tiers: 3, candles: 3 },
    fishbowl: { label: "goldfish", type: "liquid", fill: "#7cc4f2", fish: 1 },
    turtle: { label: "turtle", type: "slide", r: 22, turtle: 1 },
    hamster: { label: "sleepy hamster", type: "sleep" },
    eggs: { label: "eggs", type: "roll", n: 3, egg: 1 },
    apples: { label: "apples", type: "roll", n: 2 },
    pancakes: { label: "pancakes", type: "tower", tiers: 4, candles: 0, pancake: 1 },
    cereal: { label: "cereal", type: "liquid", fill: "url(#milk)", cereal: 1 }
  };

  function mkItem(k, x, y) {
    const d = ITEMS[k], it = { k, d, x: x || 0, y: y || 0, sx: 0, sy: 0, vx: 0, vy: 0, cool: 0, melt: 0, awake: 0, lit: d.candles || 0, px: 0, py: 0, pvx: 0, pvy: 0 };
    if (d.type === "roll") it.balls = Array.from({ length: d.n }, (_, i) => ({ x: (i - (d.n - 1) / 2) * 24, y: (i % 2) * 10 - 5, vx: 0, vy: 0, off: 0 }));
    return it;
  }

  const plate = (r, ry) => `<ellipse cy="5" rx="${r}" ry="${ry || r * .95}" fill="#fff" filter="url(#sh)"/>`;
  let uid = 0;
  function drawItem(c, icon) {
    const d = c.d, m = Math.hypot(c.sx, c.sy), ox = c.sx * 14, oy = c.sy * 14;
    let h = "";
    if (d.type === "liquid") {
      const stretch = 1 + Math.min(.35, m * .25), ang = Math.atan2(c.sy, c.sx) * 180 / Math.PI, id = "cl" + (c.uid || (c.uid = ++uid)) + (icon ? "i" : "");
      if (d.fish) {
        h += `<circle r="46" fill="#e8f6ff" stroke="#bfe3f5" stroke-width="5" filter="url(#sh)"/><clipPath id="${id}"><circle r="42"/></clipPath><g clip-path="url(#${id})">
   <ellipse cx="${ox}" cy="${oy}" rx="${40 * stretch}" ry="${36 / Math.sqrt(stretch)}" transform="rotate(${ang} ${ox} ${oy})" fill="#7cc4f2"/>
   <g transform="translate(${ox * .8} ${oy * .8}) rotate(${m > .5 ? ang : 0})"><ellipse rx="15" ry="10" fill="#ff8c42"/><path d="M12 0 L26 -10 L26 10Z" fill="#ff8c42"/>
   ${m > .55 ? `<path d="M-9 -2 m-3 0 a3 3 0 1 0 6 0 a2 2 0 1 0 -4 0" stroke="#222" stroke-width="1.5" fill="#fff"/>` : `<circle cx="-7" cy="-2" r="3" fill="#fff"/><circle cx="-7" cy="-2" r="1.6" fill="#222"/>`}</g></g>`;
        return h;
      }
      h += `${plate(48, 46)}<ellipse rx="34" ry="32" fill="#f3f0ee"/><clipPath id="${id}"><ellipse rx="31" ry="29"/></clipPath>
  <g clip-path="url(#${id})"><ellipse cx="${ox}" cy="${oy}" rx="${28 * stretch}" ry="${25 / Math.sqrt(stretch)}" transform="rotate(${ang} ${ox} ${oy})" fill="${d.fill}"/>
  ${d.cereal ? [[-8, -6], [8, 4], [-2, 10], [12, -10], [-14, 6]].map(([a, b]) => `<circle cx="${ox + a}" cy="${oy + b}" r="5" fill="none" stroke="#e9a23b" stroke-width="3.5"/>`).join("") : ""}
  <ellipse cx="${ox * 1.4 + 6}" cy="${oy * 1.4 - 7}" rx="8" ry="3.5" fill="#fff" opacity=".45"/></g>`;
      if (!d.cereal) h += `<path d="M33 6 q18 0 16 18 q-2 11 -16 7" stroke="#fff" stroke-width="7" fill="none"/>`;
      return h;
    }
    if (d.type === "static") {
      const px = c.px || 0, py = c.py || 0;
      if (c.k === "cookie") return plate(40) + `<g transform="translate(${px} ${py})"><circle r="24" fill="#d9a066"/>` + [[-9, -7], [8, -3], [-2, 9], [10, 10]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="3.5" fill="#5a3420"/>`).join("") + `</g>`;
      return plate(44, 40) + `<g transform="translate(${px} ${py})"><path d="M-26 14 L24 -16 L28 20Z" fill="#f6d9a8"/><path d="M-26 14 L24 -16 L26 -3 L-22 24Z" fill="#ff8fb1"/><circle cx="16" cy="-16" r="8" fill="#e0234f"/></g>`;
    }
    if (d.type === "stack") {
      h += d.glass ? `<circle r="40" fill="#eaf6ff" stroke="#cfe6f5" stroke-width="4" filter="url(#sh)"/>` : `${plate(40)}<path d="M-20 0 L0 52 L20 0Z" fill="#e9b46a" stroke="#c98a3c" stroke-width="2"/><circle r="22" fill="#e9b46a"/><path d="M-14 -14 L14 14 M-14 14 L14 -14 M0 -20 V20 M-20 0 H20" stroke="#c98a3c" stroke-width="2.5"/>`;
      d.scoops.forEach((col, i) => { const r = (d.glass ? 30 : 27) - i * 4, k = (i + 1) * 9; h += `<circle cx="${c.sx * k}" cy="${c.sy * k}" r="${r}" fill="${col}"/><circle cx="${c.sx * k - r * .35}" cy="${c.sy * k - r * .35}" r="${r * .22}" fill="#fff" opacity=".4"/>`; });
      const top = d.scoops.length * 9; h += `<circle cx="${c.sx * top + 2}" cy="${c.sy * top - 2}" r="6" fill="#e0234f"/>`;
      if (c.melt > .5) h += `<path d="M22 10 q5 12 0 17 q-5 -5 0 -17" fill="${d.scoops[0]}" stroke="#d98aa0" stroke-width="1.5"/>`;
      if (c.melt > 1.5) h += `<path d="M-24 6 q5 12 0 17 q-5 -5 0 -17" fill="${d.scoops[0]}" stroke="#d98aa0" stroke-width="1.5"/>`;
      return h;
    }
    if (d.type === "slide") {
      const px = c.px || 0, py = c.py || 0;
      if (c.k === "pizza") return `<rect x="-14" y="38" width="28" height="30" rx="8" fill="#b8763c"/><circle r="56" fill="#c98a3c" filter="url(#sh)"/><g transform="translate(${px} ${py})"><circle r="46" fill="#d79b4a"/><circle r="39" fill="#f2c94c"/><circle r="36" fill="#e85d3a" opacity=".5"/><g fill="#c0392b"><circle cx="-14" cy="-12" r="7"/><circle cx="16" cy="-6" r="7"/><circle cx="0" cy="16" r="7"/><circle cx="-18" cy="14" r="6"/></g><g fill="#3a8f3a"><circle cx="6" cy="-22" r="4"/><circle cx="22" cy="12" r="4"/></g></g>`;
      if (c.k === "slice") return plate(42) + `<g transform="translate(${px} ${py})"><path d="M-22 18 L0 -26 L22 18Z" fill="#f2c94c" stroke="#d79b4a" stroke-width="6" stroke-linejoin="round"/><circle cx="-4" cy="6" r="5" fill="#c0392b"/><circle cx="7" cy="-4" r="4" fill="#c0392b"/></g>`;
      if (c.k === "garlic") return plate(42) + `<g transform="translate(${px} ${py}) rotate(-20)"><rect x="-26" y="-12" width="52" height="24" rx="10" fill="#e9b46a"/><g fill="#3a8f3a"><circle cx="-12" cy="-2" r="2.5"/><circle cx="4" cy="3" r="2.5"/><circle cx="14" cy="-4" r="2.5"/></g></g>`;
      if (d.turtle) return `<circle r="44" fill="#cfeef7" stroke="#9fd6e8" stroke-width="5" filter="url(#sh)"/><g transform="translate(${px} ${py})"><circle cx="0" cy="-20" r="8" fill="#7cc46a"/><circle r="18" fill="#3a8f3a"/><path d="M-10 -6 h20 M-12 6 h24 M0 -16 v32" stroke="#2c6e2c" stroke-width="2.5"/></g>`;
    }
    if (d.type === "tower") {
      h += plate(d.pancake ? 42 : 46);
      for (let i = 0; i < d.tiers; i++) {
        const k = i * 10, r = (d.donut ? 30 : d.pancake ? 34 : 40) - i * (d.donut ? 0 : d.pancake ? 1 : 9), x = c.sx * k, y = c.sy * k;
        if (d.donut) h += `<circle cx="${x}" cy="${y}" r="${r}" fill="${["#ff8fb1", "#7a4a2e", "#ffd35c"][i]}"/><circle cx="${x}" cy="${y}" r="10" fill="#fff"/>`;
        else if (d.pancake) h += `<circle cx="${x}" cy="${y}" r="${r}" fill="${i % 2 ? "#e3a85a" : "#efbd72"}" stroke="#c98a3c" stroke-width="2"/>`;
        else h += `<circle cx="${x}" cy="${y}" r="${r}" fill="${["#ffd6e7", "#fff1d6", "#c7b8ff"][i]}" stroke="#ff8fb1" stroke-width="3"/>`;
      }
      const tk = (d.tiers - 1) * 10, tx = c.sx * tk, ty = c.sy * tk;
      if (d.pancake) h += `<rect x="${tx - 7}" y="${ty - 6}" width="14" height="12" rx="3" fill="#ffe38a"/>`;
      if (c.k === "cupcake") h += `<circle cx="${tx}" cy="${ty}" r="26" fill="#ffb3c7"/><circle cx="${tx}" cy="${ty}" r="7" fill="#e0234f"/>`;
      for (let i = 0; i < (d.candles || 0); i++) {
        const a = i / d.candles * Math.PI * 2, x = tx + Math.cos(a) * 10, y = ty + Math.sin(a) * 10;
        h += `<circle cx="${x}" cy="${y}" r="4" fill="#ffd35c"/>` + (i < c.lit ? `<circle cx="${x}" cy="${y - 6}" r="5" fill="#ff9f1c"/>` : `<circle cx="${x}" cy="${y - 8}" r="3" fill="#bbb" opacity=".7"/>`);
      }
      return h;
    }
    if (d.type === "roll") {
      h += `<ellipse rx="52" ry="40" fill="#e9b46a" filter="url(#sh)"/><ellipse rx="46" ry="34" fill="#f2c77b"/>`;
      (c.balls || []).forEach(b => {
        if (b.off > 0) return;
        h += d.egg ? `<ellipse cx="${b.x}" cy="${b.y}" rx="11" ry="14" fill="#fffaf0" stroke="#e6d8c2" stroke-width="2"/>` : `<circle cx="${b.x}" cy="${b.y}" r="13" fill="#e63946"/><path d="M${b.x} ${b.y - 12} q2 -6 6 -8" stroke="#6b4226" stroke-width="3" fill="none"/>`;
      });
      return h;
    }
    if (d.type === "sleep") {
      h += `<circle r="44" fill="#c98a3c" filter="url(#sh)"/><circle r="36" fill="#e9b46a"/><g transform="translate(${c.sx * 6} ${c.sy * 6})"><ellipse rx="24" ry="20" fill="#f4c78f"/><circle cx="-14" cy="-14" r="7" fill="#f4c78f"/><circle cx="14" cy="-14" r="7" fill="#f4c78f"/>`;
      h += c.awake > 0 ? `<circle cx="-8" cy="-2" r="3.5" fill="#222"/><circle cx="8" cy="-2" r="3.5" fill="#222"/><ellipse cx="0" cy="9" rx="4" ry="5" fill="#c2185b"/>` : `<path d="M-12 -2 q4 3 8 0 M4 -2 q4 3 8 0" stroke="#222" stroke-width="2.5" fill="none"/><circle cx="0" cy="6" r="2.5" fill="#e07a8b"/>`;
      h += `</g>` + (c.awake > 0 ? `<text x="30" y="-30" font-size="22" fill="#d23a3a" font-weight="800">!</text>` : `<text x="26" y="-28" font-size="16" fill="#555" font-weight="800">z z</text>`);
      return h;
    }
    return h;
  }

  /* a café's round badge (first menu item on a plate) */
  function venueBadge(v) { return `<circle r="66" fill="#fff" stroke="${v.col}" stroke-width="8"/>` + drawItem(mkItem(v.items[0], 0, 0), true); }
  /* the wooden tray used as the game's emblem */
  const TRAY = '<ellipse cx="100" cy="90" rx="90" ry="40" fill="url(#wood)"/><ellipse cx="70" cy="80" rx="22" ry="12" fill="#fff"/><ellipse cx="70" cy="78" rx="15" ry="8" fill="url(#tea)"/><ellipse cx="128" cy="86" rx="22" ry="12" fill="#fff"/><path d="M114 88 l26 -10 l4 10z" fill="#ff8fb1"/><circle cx="66" cy="50" r="4" fill="#c27c2c"/><circle cx="78" cy="40" r="3" fill="#c27c2c"/>';

  const CHALLENGES = [["Around a chair", "Walk around a chair on the way."], ["Tiptoe", "Tiptoe all the way to the table."], ["Count it", "Count your steps out loud."], ["Penguin steps", "Tiny, tiny steps only."], ["Freeze!", "Stop when someone claps. Then go on."], ["Long way round", "Take the longest way you can."], ["Hum a song", "Hum a song while you carry."], ["Coming through!", "Say it at every door."], ["Wave hello", "Stop at a window and wave."], ["Pillow hop", "Step over a pillow on the floor."], ["Arm bridge", "Walk under a grown-up's arm bridge."], ["Slow motion", "Walk like a slow-motion movie."], ["Big bow", "Deliver with a smile and a bow."], ["Kitchen first", "Visit the kitchen before the table."], ["Follow the line", "Walk along a rug edge or a tape line."], ["Whisper", "Whisper the order all the way."]];

  root.WWArt = { DEFS, CUSTOMERS, SYMS, SYM_NAMES, face, VENUES, ITEMS, mkItem, drawItem, venueBadge, TRAY, CHALLENGES };
  if (typeof module !== "undefined") module.exports = root.WWArt;
})(typeof window !== "undefined" ? window : globalThis);
