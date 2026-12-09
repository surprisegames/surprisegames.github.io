/* Shh! Museum at Night — rules that don't depend on the screen.
   Works in the browser (window.MuseumEngine) and in Node (module.exports) for tests. */
(function (root) {
  "use strict";
  const COLS = "ABCDEFGH";
  const PLAYERS = [
    { id: "fox",    name: "Fox",    em: "🦊", color: "#f08a3c", tr: "Crown",    trEm: "👑" },
    { id: "rabbit", name: "Rabbit", em: "🐰", color: "#4a90d9", tr: "Dino",     trEm: "🦖" },
    { id: "bear",   name: "Bear",   em: "🐻", color: "#3fa66a", tr: "Vase",     trEm: "🏺" },
    { id: "owl",    name: "Owl",    em: "🦉", color: "#9b59b6", tr: "Painting", trEm: "🖼️" },
    { id: "cat",    name: "Cat",    em: "🐱", color: "#e0567a", tr: "Ring",     trEm: "💍" },
    { id: "mouse",  name: "Mouse",  em: "🐭", color: "#c9a227", tr: "Shield",   trEm: "🛡️" }
  ];
  const MOODS = [
    { id: "calm",  name: "Calm",  em: "😴", lines: 1, say: "The guard is calm" },
    { id: "alert", name: "Alert", em: "👀", lines: 3, say: "The guard is alert" },
    { id: "awake", name: "Awake", em: "😠", lines: 5, say: "The guard is wide awake" }
  ];
  const DAWN = { race: 14, team: 20 };
  const MUSEUM_COUNT = 30;

  // Small seeded random so a round can be replayed in tests.
  function rng(seed) {
    let s = (seed >>> 0) || 1;
    return function () { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  }

  // Pick the lit lines: a mix of columns and rows, never the same line twice.
  function torch(moodIndex, rand) {
    const n = MOODS[moodIndex].lines;
    const all = [];
    for (let i = 0; i < 8; i++) { all.push({ t: "c", v: i }); all.push({ t: "r", v: i + 1 }); }
    for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
    const pick = all.slice(0, n);
    pick.sort((a, b) => (a.t === b.t ? a.v - b.v : a.t === "c" ? -1 : 1));
    return pick;
  }
  function lineLabel(l) { return l.t === "c" ? "Column " + COLS[l.v] : "Row " + l.v; }
  function isLit(cell, lines, statues) {
    if (statues && statues.indexOf(cell) > -1) return false;
    const c = COLS.indexOf(cell[0]), r = +cell.slice(1);
    return lines.some(l => (l.t === "c" && l.v === c) || (l.t === "r" && l.v === r));
  }

  // Turn what the microphone heard into the guard's mood.
  // loudSec: seconds the room was clearly above the quiet baseline; peak: loudest moment in dB above baseline.
  const SENS = { gentle: 5, normal: 0, strict: -5 };
  function moodFrom(loudSec, peak, sens) {
    const k = SENS[sens] || 0;
    if (loudSec >= 1.5 || peak >= 28 + k) return 2;
    if (loudSec >= 0.3 || peak >= 18 + k) return 1;
    return 0;
  }

  function museum(n) {
    const list = (root.MuseumData || []);
    return list[n - 1] || null;
  }

  // ---------- game state ----------
  function newGame(opts) {
    const ids = PLAYERS.map(p => p.id).filter(id => opts.players.indexOf(id) > -1);
    if (ids.length < 2) throw new Error("Pick at least 2 players.");
    const m = Math.round(+opts.museum);
    if (!(m >= 1 && m <= MUSEUM_COUNT)) throw new Error("Museum number goes from 1 to " + MUSEUM_COUNT + ".");
    return {
      game: "museum", v: 1, players: ids, mode: opts.mode === "team" ? "team" : "race",
      museum: m, stake: String(opts.stake || "").trim().slice(0, 60),
      round: 1, phase: "ready", lines: [], mood: 0, seed: (opts.seed >>> 0) || (Date.now() >>> 0),
      caught: {}, row: {}, cloak: {}, home: {}, quiet: [], winners: [], result: null
    };
  }
  function dawn(st) { return DAWN[st.mode]; }
  function active(st) { return st.players.filter(id => !st.home[id]); }

  // After the torch: who was seen is decided by the players (they know their card and plan).
  function lightUp(st, moodIndex, loudSec) {
    const rand = rng(st.seed + st.round * 7919);
    st.mood = moodIndex;
    st.lines = torch(moodIndex, rand);
    st.quiet.push(Math.round((loudSec || 0) * 10) / 10);
    st.phase = "torch";
    return st.lines;
  }

  // caughtIds: players who were seen. homeIds: players who reached their treasure this round.
  function settle(st, caughtIds, homeIds) {
    const cloakNow = Object.assign({}, st.cloak);
    st.players.forEach(id => {
      if (st.home[id]) return;
      if (homeIds.indexOf(id) > -1) { st.home[id] = st.round; st.row[id] = 0; st.cloak[id] = false; return; }
      const seen = caughtIds.indexOf(id) > -1 && !cloakNow[id];
      if (seen) { st.row[id] = (st.row[id] || 0) + 1; st.caught[id] = (st.caught[id] || 0) + 1; }
      else st.row[id] = 0;
      st.cloak[id] = st.row[id] >= 2;
      if (st.cloak[id]) st.row[id] = 0;
    });
    const done = st.players.filter(id => st.home[id]);
    if (st.mode === "race" && done.length) { st.winners = done.filter(id => st.home[id] === st.round); st.result = "won"; st.phase = "won"; return st; }
    if (st.mode === "team" && done.length === st.players.length) { st.winners = st.players.slice(); st.result = "won"; st.phase = "won"; return st; }
    if (st.round >= dawn(st)) { st.phase = "dawn"; return st; }
    st.round += 1; st.lines = []; st.phase = "ready";
    return st;
  }
  function dawnRace(st, winnerIds) {
    if (!winnerIds.length) throw new Error("Tap who is closest to their treasure.");
    st.winners = winnerIds.slice(); st.result = "won"; st.phase = "won"; return st;
  }
  function dawnTeam(st) { st.result = "lost"; st.phase = "won"; st.winners = []; return st; }
  function quietestRound(st) {
    if (!st.quiet.length) return null;
    let best = 0;
    st.quiet.forEach((q, i) => { if (q < st.quiet[best]) best = i; });
    return best + 1;
  }
  // Which printed pages hold museum n (same numbers on A4 and US Letter).
  const FIRST_PLAN_PAGE = 7, LITTLE_FIRST = 97, LITTLE_COUNT = 10;
  function pagesFor(n) {
    const a = FIRST_PLAN_PAGE + (n - 1) * 3;
    const out = { plans: [a, a + 2] };
    if (n <= LITTLE_COUNT) { const b = LITTLE_FIRST + (n - 1) * 6; out.little = [b, b + 5]; }
    return out;
  }

  const api = { COLS, PLAYERS, MOODS, DAWN, MUSEUM_COUNT, rng, torch, lineLabel, isLit, moodFrom, museum,
    newGame, dawn, active, lightUp, settle, dawnRace, dawnTeam, quietestRound, pagesFor, LITTLE_COUNT };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.MuseumEngine = api;
})(typeof window !== "undefined" ? window : globalThis);
