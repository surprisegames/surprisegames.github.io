/* SurpriseGames · Are We Nearly There? · our own flat drawings of the suspects.
   Each portrait is built from the suspect's clues (hat, pet) plus a look picked from their name. */
(function (root) {
  "use strict";
  const HAT = { red: ["#C14A38", "#7a2c20"], blue: ["#2F6FA8", "#1d4a72"], green: ["#357A47", "#1f4d2b"] };
  const SKIN = ["#f6d2b4", "#eebf94", "#d9a27a", "#b77b55", "#8d5a3b", "#6e4630"];
  const HAIR = ["#2a1d16", "#5a3a22", "#8a5a2b", "#c46a2b", "#e0b03c", "#8a8a8a", "#121212", "#6b3b1f"];
  const SHIRT = ["#7d5ba6", "#e7a33a", "#5f8a3f", "#C14A38", "#2F6FA8", "#3b2a14", "#d46a8c", "#3a8c8c", "#8a6a3f", "#f2e1c4"];
  const PLACE = { bakery: "🥐", station: "🚉", library: "📚", park: "🌳" };
  const SNACK = { apple: "🍎", biscuit: "🍪", sandwich: "🥪", nothing: "✖" };
  const WORDS = { hat: { red: "red hat", blue: "blue hat", green: "green hat", none: "no hat" },
    pet: { dog: "dog", cat: "cat", parrot: "parrot", none: "no pet" },
    place: { bakery: "bakery", station: "station", library: "library", park: "park" },
    snack: { apple: "apple", biscuit: "biscuit", sandwich: "sandwich", nothing: "no snack" } };
  function h(s) { let x = 2166136261; for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); } return x >>> 0; }
  function pet(p) {
    const g = c => `<g transform="translate(66,74) scale(.75)">${c}</g>`;
    if (p === "dog") return g(`<ellipse cx="0" cy="4" rx="11" ry="9" fill="#a8743f"/><ellipse cx="-9" cy="-1" rx="4" ry="7" fill="#6b4524"/><ellipse cx="9" cy="-1" rx="4" ry="7" fill="#6b4524"/><circle cx="-4" cy="2" r="1.6" fill="#222"/><circle cx="4" cy="2" r="1.6" fill="#222"/><ellipse cx="0" cy="7" rx="3" ry="2" fill="#222"/>`);
    if (p === "cat") return g(`<path d="M-10 -6 L-7 -14 L-2 -8 L2 -8 L7 -14 L10 -6 Q12 10 0 11 Q-12 10 -10 -6Z" fill="#7d7d86"/><circle cx="-4" cy="1" r="1.6" fill="#222"/><circle cx="4" cy="1" r="1.6" fill="#222"/><path d="M-2 5 L0 7 L2 5" stroke="#222" stroke-width="1.2" fill="none"/>`);
    if (p === "parrot") return g(`<ellipse cx="0" cy="3" rx="8" ry="11" fill="#3fa65b"/><circle cx="0" cy="-6" r="7" fill="#e2483d"/><path d="M5 -6 Q11 -4 6 0Z" fill="#f2b632"/><circle cx="1" cy="-7" r="1.6" fill="#222"/>`);
    return "";
  }
  // the snack is held in the hand, bottom left, so kids can see it in the picture
  function snack(t) {
    const g = c => `<g transform="translate(14,76)">${c}</g>`;
    if (t === "apple") return g(`<circle cx="0" cy="1" r="7" fill="#d93a2b"/><path d="M0 -6 q1 -4 4 -5" stroke="#5a3a22" stroke-width="1.6" fill="none"/><ellipse cx="4" cy="-7" rx="3" ry="1.6" fill="#3fa65b"/>`);
    if (t === "biscuit") return g(`<circle cx="0" cy="0" r="7.5" fill="#d9a35b" stroke="#9a6516" stroke-width="1.2"/><circle cx="-3" cy="-2" r="1.2" fill="#5a3a22"/><circle cx="2.5" cy="-1" r="1.2" fill="#5a3a22"/><circle cx="0" cy="3" r="1.2" fill="#5a3a22"/>`);
    if (t === "sandwich") return g(`<path d="M-8 6 L0 -8 L8 6Z" fill="#f2d39b" stroke="#9a6516" stroke-width="1.2"/><path d="M-6 3 L6 3" stroke="#3fa65b" stroke-width="2.2"/><path d="M-5 5 L5 5" stroke="#d93a2b" stroke-width="1.6"/>`);
    return "";
  }
  function hat(t, k) {
    if (t === "none") return "";
    const c = HAT[t];
    const shape = k % 3;
    if (shape === 0) return `<path d="M18 30 Q40 6 62 30Z" fill="${c[0]}"/><rect x="12" y="28" width="56" height="6" rx="3" fill="${c[1]}"/>`;
    if (shape === 1) return `<rect x="20" y="12" width="40" height="18" rx="4" fill="${c[0]}"/><rect x="16" y="28" width="52" height="6" rx="3" fill="${c[1]}"/>`;
    return `<path d="M16 32 Q40 0 64 32Z" fill="${c[0]}"/><circle cx="58" cy="14" r="5" fill="#f2b632"/>`;
  }
  function portrait(s, size, label) {
    size = size || 80;
    const k = h(s.name), skin = SKIN[k % SKIN.length], hair = HAIR[(k >>> 3) % HAIR.length], shirt = SHIRT[(k >>> 7) % SHIRT.length];
    const long = (k >>> 11) % 2 === 0;
    const back = long ? `<path d="M17 44 Q16 30 40 30 Q64 30 63 44 L63 56 Q62 70 52 70 L28 70 Q18 70 17 56Z" fill="${hair}"/>` : "";
    const top = s.hat === "none" ? `<path d="M22 42 Q20 20 40 20 Q60 20 58 42 Q54 30 40 30 Q26 30 22 42Z" fill="${hair}"/>` : "";
    const glasses = (k >>> 13) % 4 === 0 ? `<circle cx="34" cy="46" r="5" fill="none" stroke="#2b2b2b" stroke-width="1.6"/><circle cx="46" cy="46" r="5" fill="none" stroke="#2b2b2b" stroke-width="1.6"/><path d="M39 46 h2" stroke="#2b2b2b" stroke-width="1.6"/>` : "";
    return `<svg viewBox="0 0 80 90" width="${size}" height="${Math.round(size * 90 / 80)}" role="img" aria-label="${label || s.name}">
<path d="M14 90 Q14 66 40 66 Q66 66 66 90Z" fill="${shirt}"/>${back}
<circle cx="40" cy="47" r="17" fill="${skin}"/>${top}
<circle cx="34" cy="46" r="2" fill="#1d1d1d"/><circle cx="46" cy="46" r="2" fill="#1d1d1d"/>${glasses}
<path d="M35 54 Q40 58 45 54" stroke="#1d1d1d" stroke-width="1.8" fill="none" stroke-linecap="round"/>
<circle cx="30" cy="52" r="3" fill="#e88a7a" opacity=".45"/><circle cx="50" cy="52" r="3" fill="#e88a7a" opacity=".45"/>
${hat(s.hat, k)}${pet(s.pet)}${snack(s.snack)}</svg>`;
  }
  root.TripChars = { portrait, PLACE, SNACK, WORDS, PETI: { dog: "🐕", cat: "🐈", parrot: "🦜", none: "" } };
})(typeof self !== "undefined" ? self : this);
