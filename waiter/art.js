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

  /* 12 things on every menu. Saved games keep used orders by their place in these lists (see orderCode in
     ww-engine.js): add new things at the end, never reorder or remove. The first café item is not always the badge. */
  const VENUES = [
    { id: "tea", name: "Teddy Tea Room", col: "#d23a3a", badge: "tea", oops: "Spilled!", how: "Drinks slosh. Keep them flat!", items: ["tea", "cocoa", "milk", "juice", "lemonade", "smoothie", "hotchoc", "cookie", "cake", "muffin", "croissant", "jamsand"] },
    { id: "scoop", name: "Scoop Shop", col: "#ff7aa8", badge: "cone1", oops: "Oops!", how: "Scoops lean and ice cream melts. Hurry, but gently!", items: ["cone1", "conechoc", "conemint", "cone2", "cone3", "split", "sundae", "shake", "lolly", "froyo", "icesand", "sprinkle"] },
    { id: "pizza", name: "Pizza Pronto", col: "#2f9e5b", badge: "pepperoni", oops: "Slipped!", how: "Pizza slides if you tip or jerk.", items: ["pizza", "pepperoni", "veggie", "slice", "slices2", "garlic", "soda", "lemonade", "salad", "pasta", "breadsticks", "soup"] },
    { id: "cake", name: "Cake Tower", col: "#9b5de5", badge: "cupcake", oops: "Oops!", how: "Cakes wobble. Wobble too much and candles go out!", items: ["cupcake", "cupblue", "donuts", "cake2", "cake3", "pancakes", "cookietower", "macarons", "cheesecake", "jelly", "muffintower", "tart"] },
    { id: "pet", name: "Goldfish Express", col: "#3a86ff", badge: "fishbowl", oops: "Oops!", how: "Water waves, the turtle slides, sleepy pets wake up. Shh!", items: ["fishbowl", "fish2", "turtle", "hamster", "snail", "frogpond", "kitten", "treats", "nest", "tadpoles", "carrots", "guinea"] },
    { id: "farm", name: "Farm Breakfast", col: "#f4a100", badge: "eggs", oops: "Dropped!", how: "Eggs and fruit roll. Don't let them fall!", items: ["eggs", "apples", "oranges", "pancakes", "cereal", "milkjug", "porridge", "toast", "tomatoes", "berries", "honey", "cheese"] }];

  /* small drawing helpers for the menu */
  const dots = (pts, r, fill) => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`).join("");
  const eyesOpen = (x, y, g) => `<circle cx="${x - g}" cy="${y}" r="3.2" fill="#222"/><circle cx="${x + g}" cy="${y}" r="3.2" fill="#222"/>`;
  const eyesShut = (x, y, g) => `<path d="M${x - g - 4} ${y} q4 3 8 0 M${x + g - 4} ${y} q4 3 8 0" stroke="#222" stroke-width="2.5" fill="none"/>`;
  const fishy = (x, y, col, dizzy, s) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse rx="15" ry="10" fill="${col}"/><path d="M12 0 L26 -10 L26 10Z" fill="${col}"/>${dizzy ? '<path d="M-12 -5 l6 6 m0 -6 l-6 6" stroke="#222" stroke-width="2"/>' : '<circle cx="-7" cy="-2" r="3" fill="#fff"/><circle cx="-7" cy="-2" r="1.6" fill="#222"/>'}</g>`;
  const pizzaBase = `<circle r="46" fill="#d79b4a"/><circle r="39" fill="#f2c94c"/>`;
  const slicePath = `<path d="M-22 18 L0 -26 L22 18Z" fill="#f2c94c" stroke="#d79b4a" stroke-width="6" stroke-linejoin="round"/><circle cx="-4" cy="6" r="5" fill="#c0392b"/><circle cx="7" cy="-4" r="4" fill="#c0392b"/>`;

  /* type = how it moves: liquid sloshes, stack and tower lean, slide and static slip on the plate, roll rolls, sleep wakes up.
     vessel: cup (default), glass, bowl, jug, tank. float(ox, oy, m): what swims on top. on: what lies on the plate. ball(b): one rolling thing. */
  const ITEMS = {
    /* tea room */
    tea: { label: "tea", type: "liquid", fill: "url(#tea)" },
    cocoa: { label: "cocoa", type: "liquid", fill: "url(#cocoa)" },
    milk: { label: "milk", type: "liquid", fill: "url(#milk)" },
    juice: { label: "orange juice", type: "liquid", fill: "url(#juice)", vessel: "glass", straw: "#2f9e5b", rim: '<circle cx="-29" cy="-20" r="14" fill="#f08a1c"/><circle cx="-29" cy="-20" r="10.5" fill="#ffd166"/><path d="M-29 -30 V-10 M-38 -25 L-20 -15 M-38 -15 L-20 -25" stroke="#f08a1c" stroke-width="2"/>' },
    lemonade: { label: "lemonade", type: "liquid", fill: "#fff27a", vessel: "glass", straw: "#d23a3a", rim: '<circle cx="-29" cy="-20" r="13" fill="#f2cf1d"/><circle cx="-29" cy="-20" r="9.5" fill="#fff9b8"/><path d="M-29 -29 V-11 M-37 -24 L-21 -16 M-37 -16 L-21 -24" stroke="#f2cf1d" stroke-width="2"/>' },
    smoothie: { label: "strawberry smoothie", type: "liquid", fill: "#ff7c9c", vessel: "glass", straw: "#3a86ff", rim: '<path d="M-42 -26 q13 -9 25 1 q-3 20 -14 23 q-11 -7 -11 -24Z" fill="#e0234f"/><path d="M-39 -27 l6 -8 l4 7 l7 -5 l1 8Z" fill="#3a8f3a"/>' + dots([[-34, -19], [-26, -18], [-30, -11]], 1.5, "#ffe38a") },
    hotchoc: { label: "hot chocolate with marshmallows", type: "liquid", fill: "url(#cocoa)", cup: "#ff9d6e", float: (x, y) => [[-11, -8, "#fff"], [7, -11, "#ffd6e7"], [-3, 6, "#ffd6e7"], [13, 5, "#fff"]].map(([a, b, f], i) => `<rect x="${x + a - 6}" y="${y + b - 6}" width="13" height="12" rx="4" fill="${f}" stroke="#d9c3cc" stroke-width="1.5" transform="rotate(${i * 25 - 30} ${x + a} ${y + b})"/>`).join("") },
    cookie: { label: "cookie", type: "static", plate: [40], on: () => '<circle r="24" fill="#d9a066"/>' + dots([[-9, -7], [8, -3], [-2, 9], [10, 10]], 3.5, "#5a3420") },
    cake: { label: "slice of cake", type: "static", on: () => '<path d="M-26 14 L24 -16 L28 20Z" fill="#f6d9a8"/><path d="M-26 14 L24 -16 L26 -3 L-22 24Z" fill="#ff8fb1"/><circle cx="16" cy="-16" r="8" fill="#e0234f"/>' },
    muffin: { label: "muffin", type: "static", plate: [40], on: () => '<circle r="27" fill="#8ec5e8"/><path d="M-26 -8 L26 8 M-26 8 L26 -8 M-10 -25 L10 25 M10 -25 L-10 25" stroke="#6da9d1" stroke-width="2.5"/><circle r="21" fill="#c98645"/><circle cx="-4" cy="-4" r="14" fill="#dc9c5a"/>' + dots([[-9, -6], [6, -9], [9, 6], [-4, 9], [1, -1]], 3.6, "#3b4a9c") },
    croissant: { label: "croissant", type: "static", on: () => '<path d="M-33 15 C-32 -20 -10 -27 0 -27 C10 -27 32 -20 33 15 C26 20 20 14 17 7 C12 0 6 -2 0 -2 C-6 -2 -12 0 -17 7 C-20 14 -26 20 -33 15Z" fill="#e3a04a" stroke="#b9742a" stroke-width="3" stroke-linejoin="round"/><path d="M-22 -14 L-16 6 M-9 -25 L-7 -2 M9 -25 L7 -2 M22 -14 L16 6" stroke="#b9742a" stroke-width="3" stroke-linecap="round"/>' },
    jamsand: { label: "jam sandwich", type: "static", on: () => '<g transform="rotate(-8)"><path d="M-27 19 L27 19 L27 -25Z" fill="#c98a3c"/><path d="M-22 22 L31 22 L31 -20Z" fill="#d6284f" transform="translate(-1 -1)"/><path d="M-29 14 L24 14 L24 -29Z" fill="#fbe7c0" stroke="#c98a3c" stroke-width="4" stroke-linejoin="round"/></g>' },
    /* scoop shop */
    cone1: { label: "strawberry cone", type: "stack", scoops: ["#ffa3bd"] },
    conechoc: { label: "chocolate cone", type: "stack", scoops: ["#7a4a2e"] },
    conemint: { label: "mint cone", type: "stack", scoops: ["#8fdcbb"], chips: 1 },
    cone2: { label: "2-scoop cone", type: "stack", scoops: ["#ffb3c7", "#7a4a2e"] },
    cone3: { label: "3-scoop cone", type: "stack", scoops: ["#ffb3c7", "#7a4a2e", "#9be3c4"] },
    split: { label: "banana split", type: "stack", glass: 1, draw: c => `<ellipse rx="54" ry="34" fill="#eaf6ff" stroke="#b9dcf0" stroke-width="4" filter="url(#sh)"/><path d="M-46 -6 Q0 -40 46 -6 Q0 -22 -46 -6Z M-46 6 Q0 40 46 6 Q0 22 -46 6Z" fill="#ffe066" stroke="#d9ac1c" stroke-width="3" stroke-linejoin="round"/>` + ["#ffb3c7", "#fff3d6", "#7a4a2e"].map((f, i) => { const x = (i - 1) * 25 + c.sx * 14, y = c.sy * 14; return `<circle cx="${x}" cy="${y}" r="16" fill="${f}" stroke="#0002" stroke-width="1.5"/><circle cx="${x - 5}" cy="${y - 5}" r="3.5" fill="#fff" opacity=".5"/><circle cx="${x + c.sx * 6}" cy="${y + c.sy * 6}" r="5" fill="#e0234f"/>`; }).join("") },
    sundae: { label: "sundae", type: "stack", scoops: ["#fff3d6", "#ffb3c7"], glass: 1 },
    shake: { label: "milkshake", type: "liquid", fill: "#ffb3c7", vessel: "glass", straw: "#9b5de5", float: (x, y) => `<circle cx="${x - 4}" cy="${y + 2}" r="13" fill="#fff"/><circle cx="${x + 5}" cy="${y - 4}" r="9" fill="#fff"/><circle cx="${x - 3}" cy="${y}" r="5.5" fill="#e0234f"/>` },
    lolly: { label: "ice lolly", type: "slide", cold: 1, on: () => '<g transform="rotate(32)"><rect x="-4" y="14" width="8" height="26" rx="4" fill="#e9c48a" stroke="#b98a4a" stroke-width="2"/><path d="M-15 18 V-18 a15 15 0 0 1 30 0 V18 a4 4 0 0 1 -4 4 H-11 a4 4 0 0 1 -4 -4Z" fill="#ff5d73"/><path d="M-15 -4 H15 V9 H-15Z" fill="#ffd166"/><path d="M-15 9 H15 V18 a4 4 0 0 1 -4 4 H-11 a4 4 0 0 1 -4 -4Z" fill="#59c3e8"/><path d="M-7 -18 V12" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".5"/></g>' },
    froyo: { label: "frozen yogurt cup", type: "stack", glass: 1, draw: c => { const x = k => c.sx * k, y = k => c.sy * k; return `<circle r="41" fill="#7fd1c7" stroke="#4fa79d" stroke-width="4" filter="url(#sh)"/><circle cx="${x(5)}" cy="${y(5)}" r="33" fill="#fff"/><path d="M${x(10) - 22} ${y(10) + 6} a23 22 0 1 1 40 8 M${x(16) - 12} ${y(16) + 4} a13 12 0 1 1 22 5" stroke="#e3d3ee" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="${x(22)}" cy="${y(22)}" r="7" fill="#fff" stroke="#e3d3ee" stroke-width="3"/>` + dots([[x(10) - 21, y(10) - 13], [x(10) + 19, y(10) + 15], [x(10) - 8, y(10) + 23]], 5, "#5468c4") + dots([[x(10) + 17, y(10) - 16], [x(10) - 22, y(10) + 12]], 5, "#e0234f"); } },
    icesand: { label: "ice-cream sandwich", type: "static", cold: 1, on: () => '<g transform="rotate(-14)"><rect x="-29" y="-21" width="58" height="42" rx="7" fill="#5a3420"/><rect x="-32" y="-10" width="64" height="20" rx="8" fill="#fff3d6"/><rect x="-29" y="-25" width="58" height="29" rx="7" fill="#7a4a2e"/>' + dots([[-18, -17], [-6, -17], [6, -17], [18, -17], [-18, -5], [-6, -5], [6, -5], [18, -5]], 2.2, "#4a2a18") + "</g>" },
    sprinkle: { label: "sprinkle cup", type: "stack", glass: 1, draw: c => { const x = c.sx * 12, y = c.sy * 12; return `<circle r="41" fill="#ffd35c" stroke="#e0a21a" stroke-width="4" filter="url(#sh)"/><circle r="33" fill="#fff"/><circle cx="${x}" cy="${y}" r="29" fill="#fff3d6"/><circle cx="${x * 1.7}" cy="${y * 1.7}" r="19" fill="#fffaf0"/>` + [[-18, -8], [-6, -20], [12, -16], [20, 0], [10, 14], [-10, 17], [-20, 8], [0, -4], [-5, 7], [8, 2]].map(([a, b], i) => `<rect x="${x * 1.3 + a - 5}" y="${y * 1.3 + b - 2}" width="10" height="4.5" rx="2.2" fill="${["#e0234f", "#3a86ff", "#2f9e5b", "#9b5de5", "#ff8c42"][i % 5]}" transform="rotate(${i * 47} ${x * 1.3 + a} ${y * 1.3 + b})"/>`).join(""); } },
    /* pizza */
    pizza: { label: "cheese pizza", type: "slide", board: 1, on: () => pizzaBase + dots([[-14, -14], [12, -18], [20, 6], [-4, 18], [-22, 8]], 7, "#ffe89a") + dots([[2, -2], [-8, 4]], 5, "#ffe89a") + '<path d="M0 -39 V39 M-34 -20 L34 20 M-34 20 L34 -20" stroke="#d9a52e" stroke-width="2"/>' },
    pepperoni: { label: "pepperoni pizza", type: "slide", board: 1, on: () => pizzaBase + '<circle r="36" fill="#e85d3a" opacity=".5"/>' + dots([[-14, -12], [16, -6], [0, 16]], 7, "#c0392b") + dots([[-18, 14]], 6, "#c0392b") + dots([[6, -22], [22, 12]], 4, "#3a8f3a") },
    veggie: { label: "veggie pizza", type: "slide", board: 1, on: () => pizzaBase + '<g fill="none" stroke-width="5"><circle cx="-15" cy="-12" r="8" stroke="#3a8f3a"/><circle cx="17" cy="10" r="8" stroke="#3a8f3a"/><circle cx="-8" cy="19" r="8" stroke="#e8512f"/><circle cx="13" cy="-18" r="7" stroke="#e8512f"/></g>' + dots([[-25, 6], [2, -28], [28, -5], [6, 28]], 4.5, "#3b2a45") + dots([[1, 0]], 6, "#fff4e0") },
    slice: { label: "pizza slice", type: "slide", plate: [42], on: () => slicePath },
    slices2: { label: "2 pizza slices", type: "slide", plate: [48, 44], on: () => `<g transform="translate(-15 2) rotate(-16) scale(.88)">${slicePath}</g><g transform="translate(16 2) rotate(14) scale(.88)">${slicePath}</g>` },
    garlic: { label: "garlic bread", type: "slide", plate: [42], on: () => '<g transform="rotate(-20)"><rect x="-28" y="-20" width="56" height="18" rx="9" fill="#e9b46a" stroke="#b9803a" stroke-width="2.5"/><rect x="-28" y="3" width="56" height="18" rx="9" fill="#e9b46a" stroke="#b9803a" stroke-width="2.5"/>' + dots([[-16, -12], [-2, -9], [13, -13], [-10, 10], [5, 14], [18, 10]], 2.6, "#3a8f3a") + "</g>" },
    soda: { label: "soda", type: "liquid", fill: "#a8322a", vessel: "glass", straw: "#ffffff", float: (x, y) => [[-9, -6, 12], [8, 5, -20]].map(([a, b, r]) => `<rect x="${x + a - 8}" y="${y + b - 8}" width="16" height="16" rx="4" fill="#fff" opacity=".55" transform="rotate(${r} ${x + a} ${y + b})"/>`).join("") },
    salad: { label: "salad bowl", type: "slide", plate: [48, 46], on: () => '<circle r="35" fill="#a8683a"/><circle r="30" fill="#6b3f1f"/>' + [0, 60, 120, 180, 240, 300].map((a, i) => `<path d="M0 0 C-14 -10 -12 -27 0 -30 C12 -27 14 -10 0 0Z" fill="${i % 2 ? "#4caf50" : "#7ccf5a"}" transform="rotate(${a})"/>`).join("") + dots([[-12, -9], [14, -4], [-2, 15]], 6, "#e63946") + dots([[5, -17], [-17, 8]], 5, "#dff5c8") },
    pasta: { label: "pasta bowl", type: "slide", plate: [48, 46], on: () => '<circle r="35" fill="#5fa8d3"/><circle r="30" fill="#f6d77a"/><path d="M-22 -8 q11 -16 22 0 t22 0 M-24 4 q12 -14 24 0 t24 0 M-18 16 q9 -12 18 0 t18 0 M-12 -19 q8 -8 16 0" stroke="#d9a93a" stroke-width="3.5" fill="none" stroke-linecap="round"/><circle r="13" fill="#d8402b"/>' + dots([[-4, -3], [5, 3]], 4.5, "#8a4a2c") + '<path d="M2 -9 q10 -8 13 3 q-8 5 -13 -3Z" fill="#3a8f3a"/>' },
    breadsticks: { label: "breadsticks", type: "slide", plate: [44, 42], on: () => [-24, -8, 8, 24].map((r, i) => `<g transform="translate(${(i - 1.5) * 12} 0) rotate(${r / 2})"><rect x="-5.5" y="-31" width="11" height="62" rx="5.5" fill="#e5ad5c" stroke="#b9803a" stroke-width="2.5"/>${dots([[0, -20], [1, -6], [-1, 8], [1, 21]], 1.7, "#fff4d6")}</g>`).join("") + '<path d="M-26 8 H26" stroke="#d23a3a" stroke-width="7" stroke-linecap="round"/>' },
    soup: { label: "tomato soup", type: "liquid", fill: "#e0502c", vessel: "bowl", float: (x, y) => `<path d="M${x - 14} ${y} q7 -11 14 0 t14 0" stroke="#fff1dc" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M${x - 5} ${y + 13} q8 -9 15 -1 q-7 8 -15 1Z" fill="#3a8f3a"/>` },
    /* cakes */
    cupcake: { label: "pink cupcake", type: "tower", tiers: 1, candles: 0, icing: ["#ffb3c7", "#ff8fb1"] },
    cupblue: { label: "blue cupcake", type: "tower", tiers: 1, candles: 0, icing: ["#8ecdf5", "#5aa9de"], starTop: 1 },
    donuts: { label: "donut tower", type: "tower", tiers: 3, candles: 0, donut: 1 },
    cake2: { label: "party cake", type: "tower", tiers: 2, candles: 2 },
    cake3: { label: "giant cake", type: "tower", tiers: 3, candles: 3 },
    pancakes: { label: "pancake stack", type: "tower", tiers: 4, candles: 0, pancake: 1 },
    cookietower: { label: "cookie tower", type: "tower", tiers: 4, tier: (i, x, y) => `<circle cx="${x}" cy="${y}" r="${29 - i}" fill="${i % 2 ? "#d9a066" : "#c98a4c"}" stroke="#a86b2a" stroke-width="2"/>` + dots([[x - 11, y - 9], [x + 10, y - 6], [x - 4, y + 11], [x + 13, y + 9], [x, y]], 3.4, "#5a3420") },
    macarons: { label: "macaron tower", type: "tower", tiers: 4, tier: (i, x, y) => { const f = ["#b9a3f2", "#9be3c4", "#ffb3c7", "#ffe38a"][i]; return `<circle cx="${x}" cy="${y}" r="27" fill="#fff8ec" stroke="${f}" stroke-width="3" stroke-dasharray="4 3"/><circle cx="${x}" cy="${y}" r="24" fill="${f}"/><ellipse cx="${x - 8}" cy="${y - 9}" rx="7" ry="4" fill="#fff" opacity=".55"/>`; } },
    cheesecake: { label: "cheesecake", type: "slide", plate: [46, 44], on: () => '<path d="M-28 -4 L20 -26 A52 52 0 0 1 28 22Z" fill="#fff1c4" stroke="#d9a24a" stroke-width="4" stroke-linejoin="round"/><path d="M20 -26 A52 52 0 0 1 28 22" stroke="#b9742a" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M-10 -4 q8 -13 20 -8 q12 4 7 14 q-8 9 -16 3 q-10 0 -11 -9Z" fill="#7a3fa0"/>' + dots([[2, -5], [11, 0]], 5, "#4b2a78") },
    jelly: { label: "jelly", type: "tower", tiers: 3, tier: (i, x, y) => { const r = 35 - i * 8; return `<path d="${[0, 1, 2, 3, 4, 5, 6, 7].map(k => { const a = k * Math.PI / 4, b = a + Math.PI / 8, c = a + Math.PI / 4; return `${k ? "" : `M${(x + r).toFixed(1)} ${y.toFixed(1)}`} Q${(x + Math.cos(b) * r * 1.22).toFixed(1)} ${(y + Math.sin(b) * r * 1.22).toFixed(1)} ${(x + Math.cos(c) * r).toFixed(1)} ${(y + Math.sin(c) * r).toFixed(1)}`; }).join(" ")}Z" fill="${["#e0344f", "#f05a70", "#ff8a99"][i]}" opacity=".92"/>` + (i === 2 ? `<ellipse cx="${x - 7}" cy="${y - 8}" rx="7" ry="4" fill="#fff" opacity=".7"/>` : ""); } },
    muffintower: { label: "muffin tower", type: "tower", tiers: 3, tier: (i, x, y) => i < 2 ? (i ? [[-9, -9], [10, 7]] : [[-19, 12], [19, 12], [0, -21]]).map(([a, b]) => `<circle cx="${x + a}" cy="${y + b}" r="17" fill="#f2b84b"/><circle cx="${x + a}" cy="${y + b}" r="13.5" fill="${i ? "#dc9c5a" : "#b9743a"}"/>`).join("") : `<circle cx="${x}" cy="${y}" r="15" fill="#ff8fb1"/><circle cx="${x}" cy="${y}" r="12" fill="#e8b06a"/><circle cx="${x}" cy="${y}" r="5" fill="#e0234f"/>` },
    tart: { label: "fruit tart", type: "static", on: () => '<circle r="31" fill="#d79b4a" stroke="#b9742a" stroke-width="4" stroke-dasharray="7 4"/><circle r="25" fill="#fff3c4"/>' + dots([[0, -15], [13, -7], [13, 8], [0, 15], [-13, 8], [-13, -7]].filter((_, i) => i % 2 === 0), 7.5, "#e0234f") + dots([[13, -7], [0, 15], [-13, -7]], 7.5, "#7cc46a") + dots([[13, -7], [0, 15], [-13, -7]], 3, "#e9f8d8") + dots([[0, 0]], 7, "#5468c4") },
    /* pets */
    fishbowl: { label: "goldfish bowl", type: "liquid", vessel: "tank", float: (x, y, m, a) => `<g transform="rotate(${m > .5 ? a : 0} ${x} ${y})">${fishy(x, y, "#ff8c42", m > .55, 1)}</g>` },
    fish2: { label: "2 goldfish", type: "liquid", vessel: "tank", float: (x, y, m, a) => `<g transform="rotate(${m > .5 ? a : 0} ${x} ${y})">${fishy(x - 7, y - 14, "#ff8c42", m > .55, .85)}<g transform="translate(${2 * x + 6} 0) scale(-1 1)">${fishy(x, y + 14, "#ffc23c", m > .55, .85)}</g></g>` },
    turtle: { label: "turtle tub", type: "slide", tub: "#cfeef7", on: () => dots([[-16, -11], [16, -11], [-16, 12], [16, 12]], 6, "#7cc46a") + '<circle cx="0" cy="-22" r="8.5" fill="#7cc46a"/><circle cx="-3" cy="-24" r="1.6" fill="#222"/><circle cx="3" cy="-24" r="1.6" fill="#222"/><circle r="18" fill="#3a8f3a"/><path d="M-10 -6 h20 M-12 6 h24 M0 -16 v32" stroke="#2c6e2c" stroke-width="2.5"/>' },
    hamster: { label: "sleepy hamster", type: "sleep", bed: ["#c98a3c", "#e9b46a"] },
    snail: { label: "snail pot", type: "slide", tub: "#d8efc4", on: () => '<path d="M-27 14 Q-30 2 -22 -4 Q-14 4 -8 10 H20 Q29 12 27 18 H-20 Q-26 19 -27 14Z" fill="#e8c79a" stroke="#b98a55" stroke-width="2"/><path d="M-24 -3 l-5 -12 M-19 -3 l1 -13" stroke="#b98a55" stroke-width="2.5" stroke-linecap="round"/>' + dots([[-29, -16], [-18, -17]], 2.8, "#222") + '<circle cx="7" cy="-2" r="17" fill="#c86f9a"/><path d="M7 -2 a4 4 0 0 1 7 3 a8 8 0 0 1 -14 1 a11 11 0 0 1 17 -11" stroke="#8a3f68" stroke-width="3" fill="none" stroke-linecap="round"/>' },
    frogpond: { label: "frog pond", type: "liquid", vessel: "tank", float: (x, y, m) => `<circle cx="${x - 20}" cy="${y + 17}" r="9" fill="#3f9d4b"/><path d="M${x} ${y} m-21 -4 a22 21 0 1 0 14 -16 L${x} ${y}Z" fill="#4caf50"/><ellipse cx="${x + 2}" cy="${y + 5}" rx="14" ry="11" fill="#9be070"/>${dots([[x - 6, y - 5], [x + 10, y - 5]], 6.5, "#9be070")}${m > .55 ? dots([[x - 6, y - 6], [x + 10, y - 6]], 4, "#fff") : ""}${dots([[x - 6, y - 6], [x + 10, y - 6]], 2.4, "#222")}<path d="M${x - 4} ${y + 7} q6 5 12 0" stroke="#2c6e2c" stroke-width="2.4" fill="none" stroke-linecap="round"/>` },
    kitten: { label: "sleepy kitten", type: "sleep", bed: ["#7d9fd1", "#c4d8f2"], pet: aw => `<path d="M20 12 q17 -4 8 -18" stroke="#e08a3c" stroke-width="8" fill="none" stroke-linecap="round"/><ellipse cx="2" cy="6" rx="25" ry="19" fill="#f5a552"/><path d="M8 -11 v9 M16 -8 v8" stroke="#d07a2c" stroke-width="3.5" stroke-linecap="round"/><path d="M-23 -9 L-20 -25 L-9 -16Z M5 -9 L2 -25 L-8 -16Z" fill="#e08a3c"/><circle cx="-9" cy="-4" r="15" fill="#ffb868"/>${aw ? eyesOpen(-9, -6, 6) : eyesShut(-9, -6, 6)}<path d="M-11 0 h4 l-2 2.5Z" fill="#c2185b"/><path d="M-22 -1 h-6 M-22 3 h-6 M4 -1 h6 M4 3 h6" stroke="#a8642a" stroke-width="1.5"/>` },
    treats: { label: "puppy treats", type: "roll", n: 4, gap: 17, dish: ["#c23b3b", "#e86a5e"], ball: b => `<g transform="translate(${b.x} ${b.y}) rotate(${(b.x * 5).toFixed(0)})"><path d="M-7 0 H7" stroke="#f3dcae" stroke-width="7"/>${dots([[-9, -4], [-9, 4], [9, -4], [9, 4]], 5, "#f3dcae")}</g>` },
    nest: { label: "bird nest", type: "roll", n: 3, gap: 22, dish: ["#8a5a32", "#b98652"], twigs: 1, ball: b => `<ellipse cx="${b.x}" cy="${b.y}" rx="10" ry="13" fill="#9fdcea" stroke="#5fb0c4" stroke-width="2"/>${dots([[b.x - 3, b.y - 4], [b.x + 4, b.y + 2], [b.x - 2, b.y + 6]], 1.6, "#4a8ea0")}` },
    tadpoles: { label: "tadpole jar", type: "liquid", vessel: "tank", water: "#a5dcc3", float: (x, y, m) => [[-16, -13, 20], [12, -17, 150], [18, 9, 200], [-6, 6, -30], [-14, 21, 60]].map(([a, b, r], i) => `<g transform="translate(${x + a} ${y + b}) rotate(${r + (m > .55 ? i * 70 : 0)})"><path d="M5 0 q7 -6 12 0 t9 0" stroke="#33413a" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse rx="7.5" ry="6" fill="#33413a"/><circle cx="-3" cy="-2" r="1.8" fill="#fff"/></g>`).join("") },
    carrots: { label: "bunny carrots", type: "slide", plate: [46, 44], on: () => [-20, 0, 20].map((r, i) => `<g transform="translate(${(i - 1) * 16} ${i % 2 ? -3 : 3}) rotate(${r})"><path d="M0 -14 C-5 -28 -11 -26 -9 -31 M0 -14 C0 -28 0 -30 0 -34 M0 -14 C5 -28 11 -26 9 -31" stroke="#3a8f3a" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M-8 -14 Q0 -20 8 -14 Q7 10 0 31 Q-7 10 -8 -14Z" fill="#ff8c2e"/><path d="M-6 -4 h6 M1 5 h4 M-3 13 h5" stroke="#d9681a" stroke-width="2" stroke-linecap="round"/></g>`).join("") },
    guinea: { label: "guinea pig basket", type: "sleep", bed: ["#a8703a", "#8fcf7a"], pet: aw => `<ellipse rx="29" ry="20" fill="#fff"/><path d="M0 -20 A29 20 0 0 1 29 0 A29 20 0 0 1 4 20 Q-6 0 0 -20Z" fill="#8a5a3c"/><path d="M-28 -4 Q-24 -20 -8 -19 Q-12 -4 -16 4 Q-26 6 -28 -4Z" fill="#e8a04c"/><ellipse cx="-15" cy="-19" rx="7" ry="5" fill="#c97b4a" transform="rotate(-25 -15 -19)"/><ellipse cx="-3" cy="-18" rx="6" ry="4.5" fill="#6d4329" transform="rotate(20 -3 -18)"/>${aw ? eyesOpen(-14, -4, 6) : eyesShut(-14, -4, 6)}<ellipse cx="-14" cy="4" rx="3.5" ry="2.6" fill="#e07a8b"/>` },
    /* farm */
    eggs: { label: "eggs", type: "roll", n: 3, egg: 1 },
    apples: { label: "apples", type: "roll", n: 2 },
    oranges: { label: "oranges", type: "roll", n: 3, gap: 23, ball: b => `<circle cx="${b.x}" cy="${b.y}" r="12.5" fill="#ff9a1f" stroke="#e07a08" stroke-width="2"/><circle cx="${b.x - 4}" cy="${b.y - 5}" r="3" fill="#fff" opacity=".5"/><path d="M${b.x} ${b.y - 3} q3 -8 10 -7 q-2 8 -10 7Z" fill="#3a8f3a"/>` },
    cereal: { label: "cereal", type: "liquid", fill: "url(#milk)", vessel: "bowl", float: (x, y) => [[-10, -8], [9, 3], [-2, 12], [13, -11], [-16, 6], [1, -3]].map(([a, b], i) => `<circle cx="${x + a}" cy="${y + b}" r="5" fill="none" stroke="${["#e9a23b", "#e0647a", "#7cb84a"][i % 3]}" stroke-width="3.8"/>`).join("") },
    milkjug: { label: "milk jug", type: "liquid", fill: "url(#milk)", vessel: "jug" },
    porridge: { label: "porridge", type: "liquid", fill: "#ecd6a8", vessel: "bowl", float: (x, y) => `<path d="M${x - 15} ${y - 7} q10 -9 17 1 t14 2" stroke="#d98e1f" stroke-width="4" fill="none" stroke-linecap="round"/>` + dots([[x - 8, y + 8], [x + 2, y + 12], [x + 11, y + 7]], 4.6, "#4b5bb5") + dots([[x - 17, y + 2], [x + 5, y + 1]], 1.8, "#c9a968") },
    toast: { label: "toast stack", type: "tower", tiers: 4, tier: (i, x, y) => `<g transform="translate(${x} ${y}) rotate(${[-7, 6, -3, 8][i]})"><path d="M-25 26 V-8 a11 11 0 0 1 8 -17 H17 a11 11 0 0 1 8 17 V26 Q0 29 -25 26Z" fill="#f3cf8e" stroke="#b9742a" stroke-width="4" stroke-linejoin="round"/>${i === 3 ? '<rect x="-9" y="-9" width="18" height="16" rx="4" fill="#ffe96b" stroke="#e8c53a" stroke-width="2"/>' : ""}</g>` },
    tomatoes: { label: "tomatoes", type: "roll", n: 3, gap: 23, ball: b => `<circle cx="${b.x}" cy="${b.y}" r="12.5" fill="#e8432e"/><path d="M${b.x} ${b.y - 11} l3 6 l7 -1 l-5 6 l3 7 l-8 -4 l-8 4 l3 -7 l-5 -6 l7 1Z" fill="#3a8f3a"/>` },
    berries: { label: "berry bowl", type: "roll", n: 6, gap: 12, dish: ["#8fb8e0", "#dcebfa"], ball: b => b.i % 2 === 0 ? `<circle cx="${b.x}" cy="${b.y}" r="8.5" fill="#5468c4"/><circle cx="${b.x}" cy="${b.y}" r="3" fill="#34438f"/>` : `<circle cx="${b.x}" cy="${b.y}" r="8.5" fill="#e0234f"/>${dots([[b.x - 3, b.y - 2], [b.x + 3, b.y - 2], [b.x, b.y + 4]], 1.8, "#ff8fa8")}` },
    honey: { label: "honey jar", type: "liquid", fill: "#f0a51e", vessel: "jar", float: (x, y) => `<g transform="translate(${x + 2} ${y}) rotate(38)"><path d="M0 -9 V-46" stroke="#a86b2a" stroke-width="6" stroke-linecap="round"/><ellipse rx="9" ry="12" fill="#c98a3c"/><path d="M-9 -4 H9 M-9 3 H9" stroke="#8a5a24" stroke-width="2.5"/></g>` },
    cheese: { label: "cheese wheel", type: "slide", board: 1, on: () => '<path d="M0 0 L38 -15 A41 41 0 1 1 12 -39Z" fill="#ffd34d" stroke="#e08a1c" stroke-width="5" stroke-linejoin="round"/>' + dots([[-18, -14], [-8, 20], [18, 16]], 6, "#eab22c") + dots([[-24, 8], [4, -20], [6, 30]], 4, "#eab22c") }
  };

  function mkItem(k, x, y) {
    const d = ITEMS[k], it = { k, d, x: x || 0, y: y || 0, sx: 0, sy: 0, vx: 0, vy: 0, cool: 0, melt: 0, awake: 0, lit: d.candles || 0, px: 0, py: 0, pvx: 0, pvy: 0 };
    if (d.type === "roll") it.balls = Array.from({ length: d.n }, (_, i) => ({ i, x: (i - (d.n - 1) / 2) * (d.gap || 24), y: (i % 2) * 10 - 5, vx: 0, vy: 0, off: 0 }));
    return it;
  }

  const plate = (r, ry) => `<ellipse cy="5" rx="${r}" ry="${ry || r * .95}" fill="#fff" filter="url(#sh)"/>`;
  let uid = 0;
  function drawItem(c, icon) {
    // on menus and orders a tower leans a little, so all its layers show
    if (icon && ((c.d.tiers || 0) > 1 || (c.d.scoops && c.d.scoops.length > 1 && !c.d.glass))) c = Object.assign({}, c, { sx: .5, sy: -.3 });
    const d = c.d, m = Math.hypot(c.sx, c.sy), ox = c.sx * 14, oy = c.sy * 14;
    let h = "";
    if (d.type === "liquid") {
      const stretch = 1 + Math.min(.35, m * .25), ang = Math.atan2(c.sy, c.sx) * 180 / Math.PI, id = "cl" + (c.uid || (c.uid = ++uid)) + (icon ? "i" : "");
      const surf = (rx, ry, fill) => `<ellipse cx="${ox}" cy="${oy}" rx="${rx * stretch}" ry="${ry / Math.sqrt(stretch)}" transform="rotate(${ang} ${ox} ${oy})" fill="${fill}"/>`;
      const top = d.float ? d.float(ox, oy, m, ang) : "", shine = `<ellipse cx="${ox * 1.4 + 6}" cy="${oy * 1.4 - 7}" rx="8" ry="3.5" fill="#fff" opacity=".45"/>`;
      if (d.vessel === "tank") {
        return `<circle r="46" fill="#e8f6ff" stroke="#bfe3f5" stroke-width="5" filter="url(#sh)"/><clipPath id="${id}"><circle r="42"/></clipPath><g clip-path="url(#${id})">${surf(40, 36, d.water || "#7cc4f2")}<g transform="translate(${-ox * .2} ${-oy * .2})">${top}</g></g>`;
      }
      const wide = d.vessel === "bowl", glass = d.vessel === "glass", R = wide ? 36 : 31;
      if (glass) h += `<circle r="44" fill="#fff" filter="url(#sh)"/><circle r="36" fill="#dff1fb" stroke="#a9d3ea" stroke-width="4"/>`;
      else if (wide) h += `<circle cy="3" r="47" fill="#5fa8d3" filter="url(#sh)"/><circle r="42" fill="#fff"/>`;
      else if (d.vessel === "jug") h += `<path d="M34 -14 q26 2 22 20 q-4 16 -26 12" stroke="#5f9fd0" stroke-width="9" fill="none"/><path d="M-30 -20 L-54 -3 L-30 18Z" fill="#8cc4ec"/><circle r="42" fill="#8cc4ec" filter="url(#sh)"/><circle r="34" fill="#f3f0ee"/>`;
      else if (d.vessel === "jar") h += `<rect x="-41" y="-41" width="82" height="82" rx="26" fill="#ffe3a1" stroke="#d99a2b" stroke-width="4" filter="url(#sh)"/><circle r="34" fill="#fff6dc"/>`;
      else h += `${plate(48, 46)}<path d="M33 6 q18 0 16 18 q-2 11 -16 7" stroke="${d.cup || "#d9d3d0"}" stroke-width="7" fill="none"/><ellipse rx="35" ry="33" fill="${d.cup || "#f3f0ee"}"/>`;
      h += `<clipPath id="${id}"><ellipse rx="${R}" ry="${R - 2}"/></clipPath><g clip-path="url(#${id})">${surf(R - 3, R - 6, d.fill)}${wide || d.vessel === "jar" || d.float ? "" : shine}${d.vessel === "jar" ? "" : top}</g>`;
      if (d.vessel === "jar") h += top;
      if (d.rim) h += d.rim;
      if (d.straw) h += `<path d="M${ox * .5 + 4} ${oy * .5 + 2} L34 -38" stroke="#222" stroke-width="10" stroke-linecap="round" opacity=".18"/><path d="M${ox * .5 + 4} ${oy * .5 + 2} L34 -38" stroke="${d.straw}" stroke-width="7" stroke-linecap="round"/>`;
      return h;
    }
    if (d.type === "static" || d.type === "slide") {
      const base = d.board ? `<rect x="-14" y="38" width="28" height="30" rx="8" fill="#b8763c"/><circle r="56" fill="#c98a3c" filter="url(#sh)"/>`
        : d.tub ? `<circle r="44" fill="${d.tub}" stroke="#9fd6e8" stroke-width="5" filter="url(#sh)"/>` : plate(...(d.plate || [44, 40]));
      return base + `<g transform="translate(${c.px || 0} ${c.py || 0})">${d.on()}</g>`;
    }
    if (d.type === "stack") {
      if (d.draw) return d.draw(c);
      h += d.glass ? `<circle r="40" fill="#eaf6ff" stroke="#cfe6f5" stroke-width="4" filter="url(#sh)"/>` : `${plate(40)}<path d="M-20 0 L0 52 L20 0Z" fill="#e9b46a" stroke="#c98a3c" stroke-width="2"/><circle r="22" fill="#e9b46a"/><path d="M-14 -14 L14 14 M-14 14 L14 -14 M0 -20 V20 M-20 0 H20" stroke="#c98a3c" stroke-width="2.5"/>`;
      d.scoops.forEach((col, i) => { const r = (d.glass ? 30 : 27) - i * 4, k = (i + 1) * 9; h += `<circle cx="${c.sx * k}" cy="${c.sy * k}" r="${r}" fill="${col}"/><circle cx="${c.sx * k - r * .35}" cy="${c.sy * k - r * .35}" r="${r * .22}" fill="#fff" opacity=".4"/>`; if (d.chips) h += dots([[-9, 6], [5, 11], [12, -4], [-3, -15], [-15, -4]].map(([a, b]) => [c.sx * k + a, c.sy * k + b]), 2.6, "#5a3420"); });
      const top = d.scoops.length * 9; h += `<circle cx="${c.sx * top + 2}" cy="${c.sy * top - 2}" r="6" fill="#e0234f"/>`;
      if (c.melt > .5) h += `<path d="M22 10 q5 12 0 17 q-5 -5 0 -17" fill="${d.scoops[0]}" stroke="#d98aa0" stroke-width="1.5"/>`;
      if (c.melt > 1.5) h += `<path d="M-24 6 q5 12 0 17 q-5 -5 0 -17" fill="${d.scoops[0]}" stroke="#d98aa0" stroke-width="1.5"/>`;
      return h;
    }
    if (d.type === "tower") {
      h += plate(d.pancake ? 42 : 46);
      for (let i = 0; i < d.tiers; i++) {
        const k = i * 10, r = (d.donut ? 30 : d.pancake ? 34 : 40) - i * (d.donut ? 0 : d.pancake ? 1 : 9), x = c.sx * k, y = c.sy * k;
        if (d.tier) h += d.tier(i, x, y);
        else if (d.donut) h += `<circle cx="${x}" cy="${y}" r="${r}" fill="${["#ff8fb1", "#7a4a2e", "#ffd35c"][i]}"/><circle cx="${x}" cy="${y}" r="10" fill="#fff"/>`;
        else if (d.pancake) h += `<circle cx="${x}" cy="${y}" r="${r}" fill="${i % 2 ? "#e3a85a" : "#efbd72"}" stroke="#c98a3c" stroke-width="2"/>`;
        else h += `<circle cx="${x}" cy="${y}" r="${r}" fill="${["#ffd6e7", "#fff1d6", "#c7b8ff"][i]}" stroke="#ff8fb1" stroke-width="3"/>`;
      }
      const tk = (d.tiers - 1) * 10, tx = c.sx * tk, ty = c.sy * tk;
      if (d.pancake) h += `<rect x="${tx - 7}" y="${ty - 6}" width="14" height="12" rx="3" fill="#ffe38a"/>`;
      if (d.icing) h += `<circle cx="${tx}" cy="${ty}" r="26" fill="${d.icing[0]}"/>` + (d.starTop ? `<circle cx="${tx}" cy="${ty}" r="17" fill="none" stroke="${d.icing[1]}" stroke-width="4"/><g transform="translate(${tx} ${ty}) scale(.24)"><use href="#star" fill="#ffd35c" stroke="#e0a21a"/></g>` : `<circle cx="${tx}" cy="${ty}" r="7" fill="#e0234f"/>`);
      for (let i = 0; i < (d.candles || 0); i++) {
        const a = i / d.candles * Math.PI * 2, x = tx + Math.cos(a) * 10, y = ty + Math.sin(a) * 10;
        h += `<circle cx="${x}" cy="${y}" r="4" fill="#ffd35c"/>` + (i < c.lit ? `<circle cx="${x}" cy="${y - 6}" r="5" fill="#ff9f1c"/>` : `<circle cx="${x}" cy="${y - 8}" r="3" fill="#bbb" opacity=".7"/>`);
      }
      return h;
    }
    if (d.type === "roll") {
      const [rimC, inC] = d.dish || ["#e9b46a", "#f2c77b"];
      h += `<ellipse rx="52" ry="40" fill="${rimC}" filter="url(#sh)"/><ellipse rx="46" ry="34" fill="${inC}"/>`;
      if (d.twigs) h += '<path d="M-48 -8 Q-20 -42 24 -34 M-44 14 Q-14 42 30 32 M50 -10 Q52 14 26 34 M-50 4 Q-48 -26 -14 -38 M40 -22 Q20 -40 -4 -36" stroke="#6b4322" stroke-width="3" fill="none" stroke-linecap="round"/>';
      (c.balls || []).forEach(b => {
        if (b.off > 0) return;
        h += d.ball ? d.ball(b) : d.egg ? `<ellipse cx="${b.x}" cy="${b.y}" rx="11" ry="14" fill="#fffaf0" stroke="#e6d8c2" stroke-width="2"/>` : `<circle cx="${b.x}" cy="${b.y}" r="13" fill="#e63946"/><path d="M${b.x} ${b.y - 12} q2 -6 6 -8" stroke="#6b4226" stroke-width="3" fill="none"/>`;
      });
      return h;
    }
    if (d.type === "sleep") {
      h += `<circle r="44" fill="${d.bed[0]}" filter="url(#sh)"/><circle r="36" fill="${d.bed[1]}"/><g transform="translate(${c.sx * 6} ${c.sy * 6})">`;
      if (d.pet) h += d.pet(c.awake > 0);
      else h += `<ellipse rx="24" ry="20" fill="#f4c78f"/><circle cx="-14" cy="-14" r="7" fill="#f4c78f"/><circle cx="14" cy="-14" r="7" fill="#f4c78f"/>`;
      if (!d.pet) h += c.awake > 0 ? `<circle cx="-8" cy="-2" r="3.5" fill="#222"/><circle cx="8" cy="-2" r="3.5" fill="#222"/><ellipse cx="0" cy="9" rx="4" ry="5" fill="#c2185b"/>` : `<path d="M-12 -2 q4 3 8 0 M4 -2 q4 3 8 0" stroke="#222" stroke-width="2.5" fill="none"/><circle cx="0" cy="6" r="2.5" fill="#e07a8b"/>`;
      h += `</g>` + (c.awake > 0 ? `<text x="30" y="-30" font-size="22" fill="#d23a3a" font-weight="800">!</text>` : `<text x="26" y="-28" font-size="16" fill="#555" font-weight="800">z z</text>`);
      return h;
    }
    return h;
  }

  /* a café's round badge */
  function venueBadge(v) { return `<circle r="66" fill="#fff" stroke="${v.col}" stroke-width="8"/>` + drawItem(mkItem(v.badge, 0, 0), true); }
  /* the wooden tray used as the game's emblem */
  const TRAY = '<ellipse cx="100" cy="90" rx="90" ry="40" fill="url(#wood)"/><ellipse cx="70" cy="80" rx="22" ry="12" fill="#fff"/><ellipse cx="70" cy="78" rx="15" ry="8" fill="url(#tea)"/><ellipse cx="128" cy="86" rx="22" ry="12" fill="#fff"/><path d="M114 88 l26 -10 l4 10z" fill="#ff8fb1"/><circle cx="66" cy="50" r="4" fill="#c27c2c"/><circle cx="78" cy="40" r="3" fill="#c27c2c"/>';

  /* a challenge = "Walk <place> <way> and <extra>.": 15 x 12 x 12 = 2160 different ones (add at the end only) */
  const PLACES = ["around a chair", "past a window", "through a doorway", "around the table", "past the sofa", "around a pillow on the floor", "past your bed", "around a plush toy", "along the hallway", "past the front door", "around a laundry basket", "past a bookshelf", "past the kitchen", "around a rug", "past a lamp"];
  const WAYS = ["on tiptoe", "with penguin steps", "in slow motion", "with giant slow steps", "heel to toe", "marching", "like a robot", "quiet as a mouse", "with tiny steps", "with your best waiter walk", "with soft cat steps", "like a sleepy bear"];
  const EXTRAS = ["count your steps out loud", "hum a song", "say “Coming through!”", "whisper the order", "smile at every toy", "freeze when someone claps", "say the guest's name 3 times", "wave at a window", "make no sound at all", "bow at the end", "say “Enjoy!” to the guest", "nod hello to every door"];

  root.WWArt = { DEFS, CUSTOMERS, SYMS, SYM_NAMES, face, VENUES, ITEMS, mkItem, drawItem, venueBadge, TRAY, PLACES, WAYS, EXTRAS };
  if (typeof module !== "undefined") module.exports = root.WWArt;
})(typeof window !== "undefined" ? window : globalThis);
