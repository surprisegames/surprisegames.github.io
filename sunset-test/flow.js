/* Sunset Bay · the savings flow around the game.
   Day 1: play first (the pier), then the grown-up sets up the goal, then the first drop lights the city.
   Every day: one mission → (kid) Hero Pass for 3 golden sparks or a helper job, ticked with the grown-up's code
   (grown-up) a story episode → the day's coins fly into a landmark at dusk → see you tomorrow, cruise the bay.
   At the goal: the Festival parade and a certificate. Progress is paced by % saved, so 14, 30 and 60 days all work. */
(function () {
  const $ = id => document.getElementById(id);
  const KEY = 'sg-sunset-save';
  let G = null, game = null, ctx = {};
  const draft = {};
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(G)); } catch (e) {} };
  const E = () => window.SunsetEngine;
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const cur = () => ({ p: '', s: '' });   // no currency symbols: amounts are plain numbers
  const num = n => { const r = Math.round(n * 100) / 100; return r.toLocaleString('en-GB', Number.isInteger(r) ? {} : { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
  const money = n => cur().p + num(n) + cur().s;

  // ---------- missions: who asks, what for ----------
  const WELCOME = { type: 'arrival', veh: 'boat', col: '#ff2fa8', tag: 'WELCOME TO SUNSET BAY', title: 'Arriving at sunset', who: 'Rosa',
    lines: ['Rosa, on the beach: "Welcome! The whole bay has gone dark… even the pier. Come ashore by the pink ring!"', 'Hold WALK, turn with ◀ ▶. Flip the big pier switch on the sand!'] };
  const MIS = {
    escort: { who: 'Grandma Lou', col: '#ff7a2f', tag: 'HELP', title: 'Help Grandma Lou across', theme: 'kind', thanks: '"Thank you, dear. You have a kind heart."',
      lines: ['Grandma Lou: "The crossing lights went out. Could you walk me over, dear?"'], teaser: 'Grandma Lou\'s crossing has gone dark…' },
    delivery: { who: 'Rosa', veh: 'bike', col: '#ff2fa8', tag: 'DELIVERY · ROSA\'S MOTORBIKE', title: 'Flowers for Rosa', theme: 'help', thanks: '"Beautiful! The café will look lovely tonight."',
      lines: ['Rosa: "Take my fast motorbike and rush these flowers to my friend\'s stall. Follow the glowing arrows!"'], teaser: 'Rosa needs a delivery for Palm Café…' },
    follow: { who: 'Officer Mia', veh: 'sports', col: '#e8383f', tag: 'HERO · RED SPORTS CAR', title: 'Stop the getaway van', theme: 'tidy', thanks: '"Great driving! Sunset Bay is safe again."',
      lines: ['Officer Mia: "The bank on Palm Street was robbed! Borrow my red sports car and catch the van with the red light. Bump it or stay close."'], teaser: 'Officer Mia needs a fast driver…' },
    find: { who: 'Dot', col: '#d9a066', tag: 'FIND', title: 'Where is Biscuit?', theme: 'kind', thanks: '"Biscuit! You found him! Thank you so much!"',
      lines: ['Dot: "Biscuit ran off when the lights went out! Drive to the crossing, then follow his paw prints."'], teaser: 'A little dog is lost in the dark…' },
    lamprun: { who: 'Mr Ade', veh: 'van', col: '#ffb000', tag: 'LAMP RUN · THE LAMP VAN', title: 'The lamp run', theme: 'ready', thanks: '"Look at them glow! Street by street, we\'re getting there."',
      lines: ['Mr Ade the lamp keeper: "Hop in my lamp van! Six street lamps are out. Drive past each one to switch it on."', 'Drive past the dark lamps.'], teaser: 'Mr Ade has six dark street lamps…' },
    gather: { who: 'Nell', veh: 'plane', col: '#ff8a3d', tag: 'GATHER · SEAPLANE', title: 'Sky lanterns', theme: 'tidy', thanks: '"All my lanterns! The festival is getting closer."',
      lines: ['Nell: "The wind lifted my festival sky lanterns over the town! Captain Jo lends you the seaplane. Fly through them to bring them home."', 'Fly through the sky lanterns.'], teaser: 'Nell\'s lanterns are drifting into the sky…' },
    passenger: { who: 'Nell', col: '#2ad4c4', tag: 'RIDE', title: 'A ride for Nell', theme: 'learn', thanks: '"Thanks for the ride. Now you know my little secret."',
      lines: ['Nell is waiting by the road. Pick her up!'],
      talk: ['"When I was little, Sunset Bay had a Festival of Lights every summer."', '"Then one year the lights went out, and nobody could pay to fix them."', '"So I started saving. One coin, every single day."', '"A coin a day doesn\'t look like much. But look how far it goes!"', '"Don\'t tell anyone yet. The festival is coming back!"'],
      teaser: 'Nell wants to tell you a secret…' },
    parking: { who: 'Benny', col: '#8f6bff', tag: 'PARKING', title: 'Benny\'s delivery bay', theme: 'help', thanks: '"Perfect parking! The new games are in."',
      lines: ['Benny: "New arcade games are coming! Stop in my delivery box so they can unload."'], teaser: 'Benny needs a careful driver…' },
    photo: { who: 'Kai', veh: 'buggy', col: '#1f6fe0', tag: 'PHOTO · BEACH BUGGY', title: 'Kai\'s festival photo', theme: 'learn', thanks: '"What a shot! That\'s going on the festival poster."',
      lines: ['Kai the lifeguard: "Borrow my beach buggy! Drive out on the sand and take a photo for the festival poster."'], teaser: 'Kai needs a photographer…' },
    foot: { who: 'Kai', col: '#1f6fe0', tag: 'ON FOOT', title: 'The beach run', theme: 'ready', thanks: '"You found the festival bulb! Fast feet!"',
      lines: ['Kai: "A festival bulb is shining on the beach. Park by the sand, then run and grab it!"', 'Hold WALK: you speed up into a run.'], teaser: 'Something is shining on the beach…' }
  };
  const ORDER = ['escort', 'delivery', 'follow', 'find', 'lamprun', 'gather', 'passenger', 'parking', 'photo', 'foot'];
  const missionFor = day => ORDER[(day - 2 + ORDER.length * 10) % ORDER.length];
  // every mission comes in 3 versions: round 1 is the first one above, rounds 2 and 3 change the place, the person, the ride, the time of day and a twist.
  // So in a 60-day plan the same version comes back at most twice, and only after all the others.
  const VARS = {
    escort: [
      { who: 'Mrs Pim', col: '#c86bff', title: 'Mrs Pim\'s market bags', theme: 'help', tod: 'day', slow: 'Not so fast! Mrs Pim has heavy bags. Wait for her.', thanks: '"Slow and steady! My bags and I made it. Thank you!"',
        lines: ['Mrs Pim: "My market bags are so heavy today. Could you walk me across, nice and slowly?"', 'Nice and slow to the ring.'], teaser: 'Mrs Pim has very heavy shopping bags…' },
      { tod: 'night', dMin: 110, dMax: 240, title: 'Grandma Lou after dark', thanks: '"What a gentle helper. The night feels friendlier with you around."',
        lines: ['Grandma Lou: "I stayed too long at the café and now it\'s dark. Could you come and walk me over?"'], teaser: 'Grandma Lou is out late tonight…' }],
    delivery: [
      { who: 'Chef Tomo', veh: 'van', col: '#ff8fb1', tag: 'DELIVERY · THE CAKE VAN', title: 'The wobbly cake', theme: 'ready', tod: 'sunset', gentle: 'Careful! The cake wobbled!', thanks: '"Not a crumb out of place. You are a cake hero!"',
        lines: ['Chef Tomo: "This giant cake is for the festival. Drive it to the stall, gently. Try not to bump anything!"'], teaser: 'Chef Tomo baked a giant cake…' },
      { who: 'Benny', col: '#3fb8ff', tag: 'DELIVERY · 3 STOPS', title: 'Morning newspapers', theme: 'tidy', tod: 'day', stops: 3, thanks: '"Three stops, all on time! The whole bay knows the news."',
        lines: ['Benny: "The Sunset Bay News is printed! Take Rosa\'s motorbike and drop papers at three stops."', 'Next stop!'], teaser: 'Benny needs papers taken to three stops…' }],
    follow: [
      { who: 'Mr Ade', veh: 'bike', col: '#ff5fa2', tag: 'CHASE · ROSA\'S MOTORBIKE', title: 'The runaway ice cream van', theme: 'help', tod: 'sunset', noPolice: true,
        chase: 'Catch the ice cream van (red light).', meter: 'Stopping', caughtMsg: 'Got it! The van has stopped safely.', thanks: '"You stopped it! Ice cream for the whole street!"',
        lines: ['Mr Ade: "The ice cream van rolled away with nobody inside! Take the motorbike, ride close and bump it gently until it stops."'], teaser: 'Something is rolling down the street…' },
      { tod: 'night', need: 8, fast: 1.15, title: 'The night getaway', thanks: '"A night chase and you never gave up. The town is proud of you!"',
        lines: ['Officer Mia: "The getaway van is back, and this time it\'s dark! Follow its red light and bump it to stop it."'], teaser: 'Officer Mia is on night patrol…' }],
    find: [
      { tod: 'night', hint: 26, title: 'Biscuit in the dark', thanks: '"You found him in the dark! Biscuit, you silly pup!"',
        lines: ['Dot: "Biscuit slipped out after dinner! Drive to the crossing, then follow his paw prints."'], teaser: 'Biscuit has slipped out again…' },
      { who: 'Kai', pet: 'Pepper', veh: 'buggy', beach: true, col: '#2ab3ff', title: 'A pup on the beach', tod: 'day', thanks: '"There you are, Pepper! Thanks for bringing her back."',
        lines: ['Kai: "Pepper the beach pup chased a seagull and got lost! Take my buggy and follow the paw prints in the sand."'], teaser: 'Pepper the beach pup is missing…' }],
    lamprun: [
      { n: 8, tod: 'night', title: 'Night lamp run', thanks: '"Eight lamps! The old streets glow again."',
        lines: ['Mr Ade: "Eight lamps went dark tonight. Hop in the lamp van and switch them all on!"', 'Drive past the dark lamps.'], teaser: 'Eight lamps need fixing tonight…' },
      { prom: true, n: 7, tod: 'sunset', title: 'Seafront lights', thanks: '"The seafront sparkles! Everyone on the beach is cheering."',
        lines: ['Mr Ade: "The lamps along the seafront are out. Drive along the promenade and light them up!"', 'Drive past the seafront lamps.'], teaser: 'The seafront lamps are out…' }],
    gather: [
      { who: 'Captain Jo', veh: 'boat', col: '#2ad4c4', tag: 'GATHER · SPEEDBOAT', title: 'Floating lanterns', tod: 'sunset', thanks: '"Every lantern back on board! Well steered, captain."',
        lines: ['Captain Jo: "Festival lanterns fell into the bay! Take my speedboat and scoop them up."', 'Scoop up the lanterns.'], teaser: 'Lanterns are floating in the bay…' },
      { who: 'Rosa', veh: 'bike', col: '#ff2fa8', tag: 'GATHER · ROSA\'S MOTORBIKE', title: 'Café lanterns', tod: 'day', thanks: '"All my lanterns! The café looks perfect again."',
        lines: ['Rosa: "The wind blew my café lanterns into the streets! Ride my motorbike and collect them."', 'Collect the lanterns.'], teaser: 'The wind blew Rosa\'s lanterns away…' }],
    passenger: [
      { who: 'Captain Jo', col: '#2ad4c4', title: 'A lift for Captain Jo', toSea: true, tod: 'sunset', thanks: '"Thanks for the lift! Come sailing any time."',
        lines: ['Captain Jo is waiting by the road. Pick up Captain Jo!'],
        talk: ['"Thanks! My boat is waiting down by the sea."', '"I saved up for that boat for a long, long time."', '"Every week I put a little bit away. Some weeks very little."', '"But little bits add up. One day I counted, and there it was!"', '"Now I take the whole bay out on the water."'],
        teaser: 'Captain Jo needs a lift to the boat…' },
      { who: 'Kai', col: '#1f6fe0', title: 'Kai\'s night shift', tod: 'night', theme: 'ready', thanks: '"Right on time. Thanks for the ride!"',
        lines: ['Kai is waiting by the road. Pick up Kai!'],
        talk: ['"Hi! Night lifeguard shift tonight."', '"I\'m saving for a new rescue board."', '"I keep a jar by my door. Spare coins go straight in."', '"When it\'s full, I count it with my little sister."', '"She\'s saving too. For a kite!"'],
        teaser: 'Kai needs a ride to the night shift…' }],
    parking: [
      { tight: true, veh: 'sports', tod: 'sunset', title: 'A tight spot', thanks: '"Right in the middle of a tiny box! Super parking."',
        lines: ['Benny: "My new delivery box is extra small. Can you stop Mia\'s sports car right inside it?"'], teaser: 'Benny painted an extra small box…' },
      { who: 'Mr Ade', veh: 'van', col: '#ffb000', tod: 'night', title: 'Park the lamp van', thanks: '"Parked like a pro, even in the dark!"',
        lines: ['Mr Ade: "Park my big lamp van in the box. It\'s heavy, so let go of GAS early!"'], teaser: 'Mr Ade needs the lamp van parked…' }],
    photo: [
      { who: 'Rosa', veh: 'bike', col: '#ff2fa8', tag: 'PHOTO · ROSA\'S MOTORBIKE', title: 'A photo for the café wall', tod: 'sunset', thanks: '"Beautiful! That one goes right above the counter."',
        lines: ['Rosa: "Ride my motorbike to the photo spot and take a sunset picture for the café wall."'], teaser: 'Rosa wants a sunset photo…' },
      { tod: 'night', title: 'Moonlight photo', thanks: '"The bay at night! That\'s my favourite photo ever."',
        lines: ['Kai: "The bay looks magic at night. Take my buggy onto the sand and snap a moonlight photo."'], teaser: 'Kai wants a night photo of the bay…' }],
    foot: [
      { who: 'Nell', col: '#ff8a3d', title: 'Two lost festival bells', goals: 2, found: 'Found a bell! One more…', tod: 'day', thanks: '"Both bells! Now the parade can ring."',
        lines: ['Nell: "Two festival bells fell off the cart on the beach. Park by the sand and run to find them both!"', 'Hold WALK to run. Find both bells.'], teaser: 'Two festival bells are lost on the beach…' },
      { far: true, tod: 'night', title: 'The night beach run', thanks: '"You found it in the dark! Super fast feet."',
        lines: ['Kai: "A festival bulb is glowing far out on the beach. Park by the sand and run to it!"', 'Hold WALK. Follow the glow!'], teaser: 'Something is glowing far out on the beach…' }]
  };
  const variantFor = day => Math.floor(Math.max(0, day - 2) / ORDER.length) % 3;
  const missionDef = (day, type = missionFor(day), v = variantFor(day)) => Object.assign({ type, variant: v }, MIS[type], v ? VARS[type][v - 1] : {});

  // helper jobs: work in any home, safe for 7+ (no cooking, no sharp things, no cleaning sprays)
  const JOBS = [
    ['Tidy your toys for 5 minutes', 'tidy'], ['Put 5 things back where they belong', 'tidy'], ['Tidy the shoes by the door', 'tidy'],
    ['Make your bed (or make it look neat)', 'tidy'], ['Put your dirty clothes in the wash basket', 'tidy'], ['Tidy one shelf or one drawer', 'tidy'],
    ['Pick up everything on your bedroom floor', 'tidy'], ['Straighten the cushions on the sofa', 'tidy'], ['Put your books back on the shelf', 'tidy'],
    ['Put your pens and pencils back in their box', 'tidy'], ['Wipe a table with a damp cloth', 'tidy'], ['Tidy the coats and bags by the door', 'tidy'],
    ['2-minute tidy race: how much can you put away?', 'tidy'], ['Find 3 lost things around the home', 'tidy'], ['Put the remote and chargers where they live', 'tidy'],
    ['Tidy the bathroom sink (put things back)', 'tidy'],
    ['Ask a grown-up "What can I help with?" and do it', 'help'], ['Help a grown-up for 10 minutes with whatever they\'re doing', 'help'],
    ['Carry something for a grown-up', 'help'], ['Turn off lights nobody is using', 'help'], ['Take any cups lying around back to the kitchen', 'help'],
    ['Make a card or drawing for someone you love', 'kind'], ['Give someone at home a big compliment', 'kind'], ['Ask someone how their day was, and really listen', 'kind'],
    ['Do something kind without being asked', 'kind'], ['Write a thank-you note to someone', 'kind'], ['Play a game that someone else picks', 'kind'],
    ['Tell a grown-up 3 things you\'re thankful for', 'kind'], ['Read a story to someone (a toy counts!)', 'kind'], ['Share something of yours with someone', 'kind'],
    ['Get your clothes ready for tomorrow', 'ready'], ['Pack your bag for tomorrow', 'ready'], ['Brush your teeth without being asked', 'ready'],
    ['Get ready for bed with no reminders', 'ready'], ['Drink a glass of water, then put the cup away', 'ready'],
    ['Count the coins in your jar and tell a grown-up the total', 'learn'], ['Practise something for 10 minutes (reading, spelling, music)', 'learn'],
    ['Learn one new word and use it today', 'learn'], ['Draw a map of your street or your dream city', 'learn'], ['Do 20 star jumps with someone', 'learn'],
    ['Say what you\'d save up for and why, to a grown-up', 'learn'], ['Learn a fact and teach it to someone at home', 'learn']
  ];
  function jobList(theme) {
    const recent = G.recent || [], seed = (G.st ? G.st.log.length : 0) * 7919 + theme.length;
    const order = JOBS.map((j, i) => [j, (i * 2654435761 + seed * 40503) % 1000]).sort((a, b) => a[1] - b[1]).map(x => x[0]);
    const fresh = order.filter(j => !recent.includes(j[0])), pool = fresh.length >= 10 ? fresh : order;
    return [...pool.filter(j => j[1] === theme), ...pool.filter(j => j[1] !== theme)].map(j => j[0]);
  }
  const rememberJob = j => { if (!j) return; G.recent = [j, ...(G.recent || []).filter(x => x !== j)].slice(0, 14); };

  // grown-up story, paced by % saved (so 14 days keeps the main clues, 60 days gets side stories)
  const STORY = [
    ['THE PIER GOES DARK', 'The night you arrive, the pier lights flicker and die. Rosa shrugs: "Third blackout this month. Nobody knows why."'],
    ['GRANDMA LOU REMEMBERS', '"It happened once before," Grandma Lou says. "The summer of 1989. The year of the last Festival of Lights."'],
    ['A JAR OF OLD COINS', 'Rosa lowers her voice: "Someone is buying every light bulb in town. Pays in old coins. Some of them are from 1989."'],
    ['THE LIGHTHOUSE WAKES', 'For the first time in thirty years, a light moves inside the old lighthouse. Kai saw it from Tower 3.'],
    ['THE COIN TRAIL', 'Old coins turn up at the café, the arcade, the hardware shop. Always counted out exactly. Always one at a time.'],
    ['A TORN POSTER', 'In the bin behind the arcade: half a poster. "FESTIVAL OF LIGHTS · SUNSET BAY". The date is torn off.'],
    ['THE PHOTO ALBUM', 'Grandma Lou\'s album: the 1989 festival, the whole bay glowing. In the corner of one photo, a young girl holding a jar.'],
    ['BENNY AND THE CABLES', 'Benny from the arcade is seen at midnight carrying a coil of cable. Kai is sure: "It\'s him. It has to be."'],
    ['THE WRONG MAN', 'Benny goes red. "I was fixing my own neon sign!" He\'s sorry for the fuss. "But I saw who took the cables. Nell."'],
    ['NELL\'S NOTEBOOK', 'Nell\'s notebook falls open: one line a day, one coin a day, since 1989. Thousands of lines.'],
    ['THE TESTS', 'The blackouts were Nell testing old wiring, street by street. "I\'m not stealing the lights," she says. "I\'m bringing them back."'],
    ['NELL ASKS FOR HELP', '"I can\'t finish it alone," Nell says. "Will you help me bring the festival back?" You already know the answer.'],
    ['ROSA\'S LANTERNS', 'Rosa starts sewing lanterns. Benny promises neon. Kai builds a stage on the beach. The town is waking up.'],
    ['THE OLD SWITCH', 'Grandma Lou finds the festival switch in her shed, wrapped in a 1989 newspaper. "I kept it, just in case."'],
    ['GETTING READY', 'Every street you\'ve lit is buzzing. People stop to look up. "Tomorrow," Nell says, "if we\'ve saved enough…"']
  ];
  const SIDE = ['Rosa\'s café is holding a lantern contest. Grandma Lou is the judge, and she takes it very seriously.', 'Kai pulls a swimmer\'s lost sandal from the waves and returns it like a trophy.', 'Benny\'s high-score board has a new name at the top: Grandma Lou.', 'A kid on a scooter asks if you\'re "the one who brings the lights back". You might be.'];

  // ---------- money, lights ----------
  const LM0 = 6, LMREST = 54; // the pier is the welcome gift, the other 9 places share the goal
  // the saving streak: calendar days in a row with a deposit, ending today or yesterday
  const dayN = k => { const [y, m, d] = k.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); };
  function streakNow() {
    const ds = [...new Set((G.dates || []).filter(Boolean))].map(dayN).sort((a, b) => b - a); if (!ds.length) return 0;
    const t = dayN(today()); if (t - ds[0] > 1) return 0;
    let n = 1; for (let i = 1; i < ds.length && ds[i - 1] - ds[i] === 1; i++) n++; return n;
  }
  function savedU() { return G.st ? G.st.log.reduce((a, e) => a + e.u, 0) : 0; }
  function pendU() { const n = (G.pend || []).length; return n ? G.st.log.slice(-n).reduce((a, e) => a + e.u, 0) : 0; }
  // pending are always the latest drops; when ticked they turn gold in order
  // after a goal change the lights already on stay on (lb), and the rest fill up evenly to the new goal
  function lightsAt(s, goalU, lb = G.lb) {
    if (!lb) return LM0 + LMREST * s / goalU;
    if (goalU <= lb.s) return LM0 + LMREST;
    return Math.max(LM0, Math.min(LM0 + LMREST, lb.u + (LM0 + LMREST - lb.u) * (s - lb.s) / (goalU - lb.s)));
  }
  function units() { if (!G || !G.setup) return G && G.welcome ? LM0 : 0; return lightsAt(savedU(), G.st.goalU); }
  function readyUnits() { return G && G.setup ? units() - lightsAt(savedU() - pendU(), G.st.goalU) : 0; }
  // "Less today": half now, the rest is added to tomorrow (no penalty, same goal)
  const todayU = () => G.st.plan[G.st.day] + G.st.carry;
  const nowU = () => ctx.half ? Math.floor(todayU() / 2) : todayU();
  const nowAmt = () => E().fromSteps(nowU(), G.st.step);
  function lessUI() {
    if (!E().view(G.st).canHalf) { ctx.half = false; return ''; }
    const full = todayU(), now = Math.floor(full / 2), f = u => money(E().fromSteps(u, G.st.step));
    return ctx.half ? `<p class="small">Just ${f(now)} today. The other ${f(full - now)} is added to tomorrow. The goal stays the same.</p><button class="less" id="lessBtn">Save the full ${f(full)} after all</button>`
      : `<button class="less" id="lessBtn">Tight day? Save ${f(now)} today, the rest tomorrow</button>`;
  }
  function applyLights() { game.setLights(units(), readyUnits()); }
  function hudSync() {
    if (!G || !G.setup) { game.setHud({ name: 'Sunset Bay', saved: 0, goal: 0 }); game.setSavings && game.setSavings(null); return; }
    const v = E().view(G.st);
    const log = G.st.log, dates = G.dates || [];
    game.setSavings && game.setSavings({ setup: true, name: G.st.name, saved: v.saved, goal: v.goal, pct: v.pct, unit: '', unitS: '', kid: G.who === 'family',
      deposits: log.map((e, i) => ({ day: e.before ? e.before.day + 1 : i + 1, u: E().fromSteps(e.u, G.st.step), date: dates[i] || '' })), streak: streakNow(), best: G.streakBest || 0, todayDone: G.last === today(), done: G.st.done });
    game.setHud({ name: G.st.name, saved: v.saved, goal: v.goal, wait: E().fromSteps(pendU(), G.st.step), day: G.last === today() ? G.st.day : G.st.day + 1, days: G.st.days });
  }

  // ---------- screens ----------
  let body, sheet;
  function open(html, cls = '') { body.className = 'card after ' + cls; body.innerHTML = html; sheet.hidden = false; body.scrollTop = 0; }
  function close() { sheet.hidden = true; }
  const btn = (id, label, ghost) => `<button class="big${ghost ? ' ghost' : ''}" id="${id}">${label}</button>`;
  const week = () => { const d = new Date(), j = new Date(d.getFullYear(), 0, 1); return d.getFullYear() + '-' + Math.ceil(((d - j) / 864e5 + j.getDay() + 1) / 7); };
  const passesLeft = () => { const p = G.passes; return 2 - (p && p.w === week() ? p.n : 0); };
  const usePass = () => { const p = G.passes, w = week(); G.passes = { w, n: (p && p.w === w ? p.n : 0) + 1 }; };
  const fmt = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');

  // ---------- day 1: play first ----------
  function startWelcome() {
    G = G || { v: 1, welcome: false, setup: false, recent: [], pend: [], lmDay: {} }; save();
    game.begin(); hudSync(); applyLights();
    game.startMission(WELCOME, () => {
      game.lightUp({ from: 0, to: LM0, welcome: true, note: 'Every day you save, a piece of Sunset Bay comes back.' }).then(() => {
        G.welcome = true; G.lmDay[0] = 1; save();
        open(`<p class="k">THE PIER IS BACK</p><h1>Now, a grown-up!</h1><p>Sunset Bay has 9 more places to light up. Your savings switch them on, one coin at a time.</p>
          <p>Hand the phone to a grown-up for a 1-minute setup.</p>${btn('hGo', 'I\'m the grown-up')}`);
        $('hGo').onclick = () => setup(1);
      });
    });
  }

  // ---------- setup (4 screens, grown-up) ----------
  function setup(n) {
    const step = `<p class="k">FOR GROWN-UPS · ${n} OF 4</p>`;
    if (n === 1) {
      open(`${step}<h1>What are we saving for?</h1>
        <label class="lbl" for="gName">THE GOAL</label><input id="gName" class="inp" maxlength="24" placeholder="A new bike" value="${esc(draft.name || '')}">
        <label class="lbl" for="gAmt">HOW MUCH</label><input id="gAmt" class="inp" inputmode="decimal" placeholder="60" value="${draft.amt || ''}">
        <p class="err" id="sErr"></p>${btn('sNext', 'Next')}`);
      $('sNext').onclick = () => {
        const name = $('gName').value.trim() || 'My goal', amt = Number(String($('gAmt').value).replace(',', '.'));
        if (!(amt >= 7)) { $('sErr').textContent = 'Type an amount of 7 or more.'; return; }
        Object.assign(draft, { name, amt }); setup(2);
      };
    } else if (n === 2) {
      open(`${step}<h1>Who's playing?</h1>
        <button class="choice" data-v="family"><b>A child (7+)</b><span>Whole amounts. After each mission: a helper job at home, or a Hero Pass for finding all 3 golden sparks. You tick it with a code.</span></button>
        <button class="choice" data-v="grown"><b>A grown-up</b><span>Amounts can include halves. After each mission: the next part of the Sunset Bay mystery.</span></button>
        ${btn('sBack', 'Back', true)}`);
      body.querySelectorAll('.choice').forEach(b => b.onclick = () => { draft.who = b.dataset.v; setup(3); });
      $('sBack').onclick = () => setup(1);
    } else if (n === 3) {
      const mode = draft.who === 'family' ? 'family' : 'grown';
      const opts = [14, 30, 60].map(d => { const ok = draft.amt >= E().minGoal(mode, d) && Math.abs(Math.round(draft.amt / E().MODES[mode].step) * E().MODES[mode].step - draft.amt) < 1e-9; return { d, ok, per: Math.max(E().MODES[mode].step, Math.round(draft.amt / d / E().MODES[mode].step) * E().MODES[mode].step) }; });   // "about": rounded to a whole (or a half in Grown-up)
      open(`${step}<h1>How long?</h1><p>Every day has a different surprise amount. It always adds up to exactly ${money(draft.amt)}.</p>
        ${opts.map(o => `<button class="choice" data-v="${o.d}" ${o.ok ? '' : 'disabled'}><b>${o.d} days</b><span>${o.ok ? `about ${money(o.per)} a day` : (draft.who === 'family' ? 'needs a whole amount of at least ' + o.d : 'needs at least ' + o.d / 2)}</span></button>`).join('')}
        ${btn('sBack', 'Back', true)}`);
      body.querySelectorAll('.choice').forEach(b => b.onclick = () => { draft.days = +b.dataset.v; if (draft.who === 'family') setup(4); else finishSetup(); });
      $('sBack').onclick = () => setup(2);
    } else if (n === 4) {
      pinPad({ title: 'Pick a code', text: 'A 4-digit code only you know. You\'ll use it to add each day\'s money, so the jar stays honest.', setting: true, kStep: step,
        ok: code => { draft.pin = code; finishSetup(); }, back: () => setup(3) });
    }
  }
  function finishSetup() {
    const r = E().newGame({ mode: draft.who === 'family' ? 'family' : 'grown', days: draft.days, goal: draft.amt, name: draft.name });
    if (!r.ok) { setup(3); return; }
    Object.assign(G, { setup: true, st: r.st, who: draft.who, pin: draft.pin || null, started: today() }); save(); hudSync();
    firstDrop();   // the backup code lives in the menu
  }
  function firstDrop() {
    const v = E().view(G.st), kid = G.who === 'family';
    open(`<p class="k">DAY 1 OF ${G.st.days}</p><h1>${kid ? 'Welcome pass!' : 'Your first drop'}</h1>
      ${kid ? '<p>Day 1 is a gift: <b>no helper job today.</b></p>' : ''}
      <p>Grown-up: put this in the jar, then tap.</p><p class="amt">${money(nowAmt())}</p>${lessUI()}${btn('dGo', 'It\'s in the jar')}`);
    ctx.redo = firstDrop;
    $('dGo').onclick = () => drop({ ready: false });
  }

  // ---------- each day ----------
  function startDay() {
    const day = G.st.day + 1, m = missionDef(day), type = m.type;
    ctx = { day, type, m };
    game.startMission(m, missionDone);
  }
  // one-line money tips from the people of Sunset Bay, with your real numbers
  const TIPS_KID = [
    (n, p, g) => `"Small coins add up: you've saved ${n} time${n === 1 ? '' : 's'} already!"`,
    (n, p, g) => `"You're ${p}% of the way to ${g}. Every drop counts!"`,
    () => '"Saving a little every day beats saving a lot once in a while."',
    () => '"Waiting for something makes it feel even better when you get it."',
    (n, p, g) => `"A goal with a name is easier to save for. Yours is ${g}!"`,
    () => '"Can you count the coins in your money box tonight? Try it!"',
    () => '"Before you buy something, ask: do I need it, or do I just want it right now?"',
    () => '"Money you don\'t spend today is money for something bigger tomorrow."'];
  const TIPS_GROWN = [
    (n, p, g) => `"Consistency beats size: that's ${n} deposit${n === 1 ? '' : 's'} so far."`,
    (n, p, g, l) => `"${p}% there. Just ${l} to go."`,
    () => '"Saving at the same time each day turns it into a habit, not a decision."',
    () => '"Pay yourself first: put the saving aside before the spending starts."',
    () => '"Small daily amounts add up faster than you\'d guess."',
    () => '"Think of one thing you skipped this week. That\'s your saving in disguise."',
    () => '"A 24-hour pause before buying something non-essential saves more than you\'d think."',
    () => '"Name the goal, picture it, and the daily drop gets easier."'];
  const WHO = ['Rosa', 'Grandma Lou', 'Officer Mia', 'Kai', 'Nell', 'Captain Jo'];
  function tip() {
    const kid = G.who === 'family', list = kid ? TIPS_KID : TIPS_GROWN, n = G.st.log.length, v = E().view(G.st), day = G.st.day;
    const who = ctx.m && ctx.m.who ? ctx.m.who : WHO[day % WHO.length];
    return `<p class="tip"><b>${esc(who)}'s money tip:</b> ${list[day % list.length](n, v.pct, esc(G.st.name), money(v.left))}</p>`;
  }
  function missionDone(res) {
    ctx.res = res; ctx.jobs = null; ctx.jobPick = 0;
    if (G.who === 'grown') return story();
    const m = ctx.m, all3 = res.goldTotal >= 3 && res.gold >= res.goldTotal;
    const photo = res.photo ? `<img class="snap" src="${res.photo}" alt="Your photo">` : '';
    const head = `<p class="k">${m.title.toUpperCase()}</p>${photo}<p class="quote">${m.who}: ${m.thanks}</p>${tip()}
      <div class="tally"><span>✦ ${res.sparks} sparks</span><span class="${all3 ? 'win' : ''}">★ ${res.gold} of ${res.goldTotal} golden</span></div>`;
    if (all3 && passesLeft() > 0) {
      open(`${head}<h1>Hero Pass!</h1><p>You found all 3 golden sparks, so <b>no helper job today</b>. Show this screen to your grown-up.</p>
        ${btn('aGo', 'My grown-up is here')}<p class="small">Hero Passes left this week: ${passesLeft() - 1} of 2</p>`);
      const ask = () => { ctx.redo = ask; pinPad({ title: 'Hero Pass', text: `Put <b>${money(nowAmt())}</b> in the jar, then enter your code.`, extra: lessUI(),
        ok: () => { usePass(); drop({ ready: false }); }, back: () => { ctx.half = false; missionDone(res); } }); };
      $('aGo').onclick = ask;
    } else jobScreen(head, all3);
  }
  function jobScreen(head, all3) {
    const m = ctx.m; ctx.jobs = ctx.jobs || jobList(m.theme); const job = ctx.jobs[ctx.jobPick % ctx.jobs.length]; ctx.job = job;
    const why = all3 ? 'This week\'s 2 Hero Passes are used up.' : 'Find all 3 golden ★ sparks for a Hero Pass: no job that day!';
    open(`${head}<h1>Mission done!</h1><p>${m.who} says: heroes help at home too. Today's helper job:</p>
      <h2 class="job">${job}</h2>${btn('aGo', 'Ask my grown-up')}${btn('aSwap', 'Swap the job', true)}<p class="small">${why}</p>`);
    $('aSwap').onclick = () => { ctx.jobPick++; jobScreen(head, all3); };
    const ask = () => { ctx.redo = ask; pinPad({ title: 'Job done?', text: `<b>${job}</b><br>When it's done, put <b>${money(nowAmt())}</b> in the jar and enter your code.`, extra: lessUI(),
      ok: () => { rememberJob(job); drop({ ready: false }); },
      later: () => { rememberJob(job); drop({ ready: true, job }); }, back: () => { ctx.half = false; jobScreen(head, all3); } }); };
    $('aGo').onclick = ask;
  }
  function story() {
    const res = ctx.res, pctAfter = (savedU() + nowU()) / G.st.goalU, lessH = lessUI();
    let ep = Math.min(STORY.length - 1, Math.floor(pctAfter * STORY.length - 1e-9));
    let title, text;
    if (ep <= (G.lastEp === undefined ? -1 : G.lastEp)) { title = 'MEANWHILE IN SUNSET BAY'; text = SIDE[(G.st.day) % SIDE.length]; ep = G.lastEp; }
    else { [title, text] = STORY[ep]; }
    ctx.ep = ep;
    const best = G.best && G.best[ctx.type], newBest = ctx.nb !== undefined ? ctx.nb : (ctx.nb = !best || res.secs < best);
    if (newBest) { G.best = G.best || {}; G.best[ctx.type] = res.secs; save(); }
    const photo = res.photo ? `<img class="snap" src="${res.photo}" alt="Your photo">` : '';
    open(`<p class="k">DAY ${G.st.day + 1} OF ${G.st.days} · ✦ ${res.sparks} · ★ ${res.gold}/${res.goldTotal} · ${fmt(res.secs)}${newBest ? ' · NEW BEST' : ''}</p>${photo}
      <h1>${title}</h1><p class="story">${text}</p>${tip()}
      <p class="small">Today's drop</p><p class="amt">${money(nowAmt())}</p>${lessH}${btn('aGo', `I saved ${money(nowAmt())}`)}<p class="small">Put the money aside first, then tap.</p>`);
    ctx.redo = story;
    $('aGo').onclick = () => { G.lastEp = ctx.ep; drop({ ready: false }); };
  }

  // the money goes in and the city lights up
  function drop({ ready, job }) {
    close();
    const from = units(), fromReady = readyUnits(), amtNow = nowAmt(), dayNo = G.st.day + 1, how = ctx.half && E().view(G.st).canHalf ? 'half' : 'full';
    const before = game.landmarks.map((_, i) => from >= (i + 1) * game.SEGS - 1e-6);
    const pctBefore = savedU() / G.st.goalU;
    E().save(G.st, how); G.last = today(); ctx.half = false; ctx.redo = null;
    G.dates = (G.dates || []).slice(0, G.st.log.length - 1); while (G.dates.length < G.st.log.length - 1) G.dates.push(''); G.dates.push(today());
    G.streakBest = Math.max(G.streakBest || 0, streakNow());
    const pctAfter = savedU() / G.st.goalU, mile = [75, 50, 25].find(m => pctBefore < m / 100 && pctAfter >= m / 100 && pctAfter < 1 && !(G.miles || []).includes(m));
    if (mile) G.miles = [...(G.miles || []), mile];
    if (ready) G.pend = [...(G.pend || []), { job, day: dayNo }];
    save(); hudSync();
    const to = units(), rdy = readyUnits();
    const note = ready ? 'Your grown-up can tick the job later. Your light is ready and waiting.' : '';
    game.lightUp({ from, to, ready: rdy, amt: amtNow, note }).then(async info => {
      if (mile && game.milestone) await game.milestone(mile);
      const after = game.landmarks.map((_, i) => to >= (i + 1) * game.SEGS - 1e-6);
      let district = null;
      after.forEach((c, i) => { if (c && !before[i]) { G.lmDay[i] = dayNo; const d = game.landmarks[i].district; if (game.landmarks.every((L, k) => L.district !== d || after[k])) district = d; } });
      save();
      dayEnd(info, district);
    });
  }
  function dayEnd(info, district) {
    const v = E().view(G.st), done = G.st.done;
    const teaser = done ? 'The Festival of Lights is ready!' : `Tomorrow: ${missionDef(G.st.day + 1).teaser}`;
    const dn = district ? game.DISTRICTS.find(d => d.id === district).name : '';
    open(`<p class="k">${done ? `${G.st.log.length} SAVING DAY${G.st.log.length === 1 ? '' : 'S'}` : `DAY ${G.st.day} OF ${G.st.days}`} · ${money(v.saved)} OF ${money(v.goal)}</p>
      <h1>${done ? 'You did it!' : district ? dn + ' is glowing!' : 'See you tomorrow!'}</h1>
      <div class="meter"><i style="width:${v.pct}%"></i></div><p class="small">${v.pct}% of ${esc(G.st.name)} · ${info ? info.name.toLowerCase().replace(/(^|\s)\S/g, c => c.toUpperCase()) + ' ' + (info.complete ? 'is back' : info.pct + '% lit') : ''}</p>
      <p class="teaser">${teaser}</p>
      ${done ? btn('eFin', 'Drive the Festival parade') : ''}
      ${G.st.day === 1 ? btn('eRem', 'Add a daily reminder', true) : ''}
      ${btn('eGo', done ? 'Later' : 'Cruise the bay', !!done)}`);
    if ($('eFin')) $('eFin').onclick = () => { close(); game.endScene(); finale(); };
    if ($('eRem')) $('eRem').onclick = reminder;
    $('eGo').onclick = () => { close(); game.endScene(); game.cruise(done ? 'Come back any time for the Festival parade.' : G.st.day === 1 ? 'Your yellow car is waiting on the promenade. Walk to it and tap GET IN, then cruise the bay!' : 'Today\'s light is on. Cruise the bay and come back tomorrow!'); };
  }

  // ---------- change the goal (grown-up, from the menu) ----------
  function goalChange() {
    $('menuSheet').hidden = true;
    if (G.pin) pinPad({ title: 'Change the goal', text: 'Enter your code to change the goal.', ok: () => goalForm(), back: close }); else goalForm();
  }
  function goalForm(name = G.st.name, amt = '') {
    const v = E().view(G.st), left = G.st.days - G.st.day, kid = G.who === 'family';
    open(`<p class="k">FOR GROWN-UPS</p><h1>Change the goal</h1>
      <p>Saved so far: <b>${money(v.saved)}</b> of ${money(v.goal)}, with ${left} day${left === 1 ? '' : 's'} left. What you saved stays saved, and every light that's on stays on.</p>
      <label class="lbl" for="cgName">THE GOAL</label><input id="cgName" class="inp" maxlength="24" value="${esc(name)}">
      <label class="lbl" for="cgAmt">NEW AMOUNT</label><input id="cgAmt" class="inp" inputmode="decimal" placeholder="${v.goal}" value="${amt}">
      <p class="err" id="cgErr"></p>${btn('cgOk', 'See the new plan')}${btn('cgBack', 'Keep the goal', true)}`);
    $('cgBack').onclick = close;
    $('cgOk').onclick = () => {
      const nm = $('cgName').value.trim() || G.st.name, raw = String($('cgAmt').value).trim(), a = Number(raw.replace(',', '.')), step = G.st.step;
      if (!(a > 0) || Math.abs(Math.round(a / step) * step - a) > 1e-9) { $('cgErr').textContent = kid ? 'Type a whole amount, like 40.' : 'Type a whole amount or a half, like 40 or 40.5.'; return; }
      const back = () => goalForm(nm, raw);
      if (a <= v.saved) {
        open(`<p class="k">FOR GROWN-UPS</p><h1>Goal reached!</h1><p>You've already saved <b>${money(v.saved)}</b>. That covers the new goal of ${money(a)}, so ${esc(nm)} is done.</p>
          ${btn('cgYes', 'Finish and celebrate')}${btn('cgNo', 'Back', true)}`);
        $('cgYes').onclick = () => applyGoal(a, nm); $('cgNo').onclick = back; return;
      }
      const t = JSON.parse(JSON.stringify(G.st)), r = E().changeGoal(t, a), days = t.days - t.day, per = (a - v.saved) / days;
      open(`<p class="k">FOR GROWN-UPS</p><h1>The new plan</h1><p>${esc(nm)}: <b>${money(a)}</b>. Still to save: <b>${money(E().fromSteps(Math.round((a - v.saved) / step), step))}</b> over ${days} day${days === 1 ? '' : 's'}, about ${money(Math.max(step, Math.round(per / step) * step))} a day.</p>
        <p>Every day still has its own surprise amount, and it adds up to exactly ${money(a)}.</p>${r.shorter ? '<p class="small">The plan is a little shorter now, so that every day still has a drop.</p>' : ''}
        ${btn('cgYes', 'Save the new goal')}${btn('cgNo', 'Back', true)}`);
      $('cgYes').onclick = () => applyGoal(a, nm); $('cgNo').onclick = back;
    };
  }
  function applyGoal(a, nm) {
    const s = savedU(), pctBefore = s / G.st.goalU, from = units();
    const before = game.landmarks.map((_, i) => from >= (i + 1) * game.SEGS - 1e-6);
    if (!G.gx) { G.g0 = G.st.goalU; G.d0 = G.st.days; }
    G.lb = { u: from, s }; G.miles = [...new Set([...(G.miles || []), ...[25, 50, 75].filter(m => pctBefore >= m / 100)])];
    G.gx = [...(G.gx || []), [G.st.log.length, Math.round(a / G.st.step)]];
    const r = E().changeGoal(G.st, a); G.st.name = nm.slice(0, 40);
    const to = units(); game.landmarks.forEach((_, i) => { if (to >= (i + 1) * game.SEGS - 1e-6 && !before[i]) G.lmDay[i] = G.st.day; });
    save(); hudSync(); applyLights();
    if (r.finished) return dayEnd(null, null);
    open(`<p class="k">FOR GROWN-UPS</p><h1>New goal saved</h1><p>${esc(G.st.name)}: ${money(E().view(G.st).goal)} in ${G.st.days - G.st.day} more day${G.st.days - G.st.day === 1 ? '' : 's'}. Keep going!</p>${btn('cgDone', 'Great')}`);
    $('cgDone').onclick = close;
  }

  // ---------- the grown-up's 4-digit code ----------
  function pinPad({ title, text, extra = '', setting, ok, later, back, kStep }) {
    let typed = '';
    open(`${kStep || '<p class="k">FOR GROWN-UPS</p>'}<h1>${title}</h1><p>${text}</p>${extra}
      <div class="pinDots" id="pDots"><span></span><span></span><span></span><span></span></div><p class="err" id="pErr"></p>
      <div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, '⌫'].map(k => `<button data-k="${k}"${k === '' ? ' disabled' : ''}>${k}</button>`).join('')}</div>
      ${later ? btn('pLater', 'Not yet, tick it later', true) : ''}${back ? btn('pBack', 'Back', true) : ''}`);
    const dots = () => [...$('pDots').children].forEach((s, i) => s.classList.toggle('on', i < typed.length));
    body.querySelector('.pad').onclick = e => {
      const k = e.target.dataset && e.target.dataset.k; if (k === undefined || k === '') return;
      if (k === '⌫') typed = typed.slice(0, -1); else if (typed.length < 4) typed += k;
      dots(); $('pErr').textContent = '';
      if (typed.length === 4) {
        if (setting) setTimeout(() => ok(typed), 200);
        else if (typed === G.pin) setTimeout(() => ok(typed), 200);
        else { $('pErr').textContent = 'That code isn\'t right. Try again.'; typed = ''; setTimeout(dots, 300); }
      }
    };
    if (later) $('pLater').onclick = later;
    if (back) $('pBack').onclick = back;
  }

  // ---------- backup code ----------
  function codeOf() {
    const st = G.st, o = { n: st.name, g: G.g0 || st.goalU, m: st.mode, d: G.d0 || st.days, s: st.seed, k: st.log.length, w: G.who, p: G.pin || '', c: G.cur || 0, q: (G.pend || []).length, f: G.finale ? 1 : 0, e: G.lastEp === undefined ? -1 : G.lastEp, t: G.started || '', r: +(localStorage.getItem('sg-sunset-stars') || 0), v: localStorage.getItem('sg-sunset-ride') || '', b: G.streakBest || 0, sp: +(localStorage.getItem('sg-sunset-spent') || 0), wn: localStorage.getItem('sg-sunset-won') || '' };
    if (st.log.some(e => e.how === 'half')) o.h = st.log.map(e => e.how === 'half' ? 'h' : 'f').join('');   // "less today" days
    if (G.gx) { o.x = G.gx; o.lb = G.lb; o.mi = G.miles || []; }   // goal changes, replayed in order
    const b = btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    let h = 7; for (const ch of b) h = (h * 31 + ch.charCodeAt(0)) % 1679616; // 4-char check, so typos are caught
    return 'SB1-' + b + '-' + h.toString(36).toUpperCase().padStart(4, '0');
  }
  function fromCode(code) {
    const m = String(code).replace(/\s+/g, '').match(/^SB1-([A-Za-z0-9_-]+)-([A-Z0-9]{4})$/); if (!m) return null;
    let h = 7; for (const ch of m[1]) h = (h * 31 + ch.charCodeAt(0)) % 1679616; if (h.toString(36).toUpperCase().padStart(4, '0') !== m[2]) return null;
    try {
      const o = JSON.parse(decodeURIComponent(escape(atob(m[1].replace(/-/g, '+').replace(/_/g, '/')))));
      const step = E().MODES[o.m].step, r = E().newGame({ mode: o.m, days: o.d, goal: E().fromSteps(o.g, step), name: o.n, seed: o.s }); if (!r.ok) return null;
      const xs = o.x || [], h = o.h || '';
      for (let i = 0, j = 0; i <= o.k; i++) {
        while (j < xs.length && xs[j][0] === i) E().changeGoal(r.st, E().fromSteps(xs[j++][1], step));
        if (i < o.k) E().save(r.st, h[i] === 'h' ? 'half' : 'full');
      }
      const g = { v: 1, welcome: true, setup: true, st: r.st, who: o.w, pin: o.p || null, cur: o.c, pend: Array.from({ length: o.q }, () => ({ job: 'A helper job' })), finale: !!o.f, recent: [], lmDay: {}, started: o.t, lastEp: o.e < 0 ? undefined : o.e };
      if (o.x) Object.assign(g, { g0: o.g, d0: o.d, gx: o.x, lb: o.lb, miles: o.mi });
      const u = lightsAt(r.st.log.reduce((a, e) => a + e.u, 0), r.st.goalU, o.lb); game.landmarks.forEach((_, i) => { if (u >= (i + 1) * game.SEGS - 1e-6) g.lmDay[i] = 0; });
      if (o.b) g.streakBest = o.b; if (o.sp) localStorage.setItem('sg-sunset-spent', o.sp); if (o.wn) localStorage.setItem('sg-sunset-won', o.wn);
      if (o.r) { localStorage.setItem('sg-sunset-stars', Math.max(o.r, +(localStorage.getItem('sg-sunset-stars') || 0))); if (o.v) localStorage.setItem('sg-sunset-ride', o.v); }   // stars and bonus rides come back too
      return g;
    } catch (e) { return null; }
  }
  function showCode(title, text, next) {
    const code = codeOf();
    open(`<p class="k">FOR GROWN-UPS</p><h1>${title}</h1><p>${text}</p><div class="code" id="cTxt">${code}</div>
      ${btn('cCopy', 'Copy the code')}${navigator.share ? btn('cShare', 'Send it to myself', true) : ''}${btn('cNext', 'Done', true)}`);
    $('cCopy').onclick = () => { (navigator.clipboard ? navigator.clipboard.writeText(code) : Promise.reject()).then(() => { $('cCopy').textContent = 'Copied!'; }).catch(() => { const r = document.createRange(); r.selectNodeContents($('cTxt')); getSelection().removeAllRanges(); getSelection().addRange(r); $('cCopy').textContent = 'Selected: copy it now'; }); };
    if ($('cShare')) $('cShare').onclick = () => navigator.share({ title: 'Sunset Bay backup code', text: code }).catch(() => {});
    $('cNext').onclick = next;
  }
  function restore() {
    open(`<p class="k">RESTORE</p><h1>Bring your city back</h1><p>Paste the backup code you saved.</p>
      <textarea id="rTxt" class="inp code" rows="4" placeholder="SB1-…"></textarea><p class="err" id="rErr"></p>${btn('rGo', 'Restore')}${btn('rBack', 'Back', true)}`);
    $('rGo').onclick = () => { const g = fromCode($('rTxt').value); if (!g) { $('rErr').textContent = 'That code doesn\'t look right. Check every character.'; return; } G = g; save(); close(); title(); };
    $('rBack').onclick = () => close();
  }

  // ---------- daily reminder (a calendar file) ----------
  function reminder() {
    const d = new Date(), p = n => String(n).padStart(2, '0'), ymd = `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate() + 1 > 28 ? d.getDate() : d.getDate())}`;
    const tomorrow = new Date(d.getTime() + 864e5), ds = `${tomorrow.getFullYear()}${p(tomorrow.getMonth() + 1)}${p(tomorrow.getDate())}`;
    const left = Math.max(1, G.st.days - G.st.day);
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//SurpriseGames//Sunset Bay//EN', 'BEGIN:VEVENT', `UID:sunsetbay-${G.st.seed}@surprisegames`, `DTSTAMP:${ymd}T120000Z`,
      `DTSTART:${ds}T180000`, `DTEND:${ds}T181500`, `RRULE:FREQ=DAILY;COUNT=${left}`, 'SUMMARY:Sunset Bay: light up today\'s place', `DESCRIPTION:One mission, one saving. ${location.href.split('#')[0]}`,
      'BEGIN:VALARM', 'TRIGGER:PT0M', 'ACTION:DISPLAY', 'DESCRIPTION:Sunset Bay', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = 'sunset-bay-reminder.ics'; document.body.appendChild(a); a.click(); a.remove();
  }

  // ---------- finale ----------
  function finale() {
    const labels = game.landmarks.map((L, i) => G.lmDay[i] ? `${L.name} · DAY ${G.lmDay[i]}` : L.name);
    game.startMission({ type: 'finale', col: '#ffcf3f', tag: 'FESTIVAL OF LIGHTS', title: 'The parade', lmLabels: labels, lines: ['Nell: "Tonight we drive the whole route. Every place you lit!"'] }, () => {
      G.finale = true; save();
      game.lightUp({ from: units(), to: units(), amt: E().view(G.st).saved, party: true, title: `${G.st.name.toUpperCase()}!`, note: `Nell: "One coin a day. That's how you light a city. And look at you: you did it too."` }).then(certificate);
    });
  }
  function certificate(demo) {   // demo: { name, saved, days, started } for the test link
    const d = demo || { name: G.st.name, saved: E().view(G.st).saved, days: G.st.log.length, started: G.started || '' }, c = document.createElement('canvas'); c.width = 1080; c.height = 1350; const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 0, 1350); g.addColorStop(0, '#2a1a5e'); g.addColorStop(.6, '#7b2f8f'); g.addColorStop(1, '#ff7a6b'); x.fillStyle = g; x.fillRect(0, 0, 1080, 1350);
    x.strokeStyle = '#ffcf3f'; x.lineWidth = 14; x.strokeRect(40, 40, 1000, 1270); x.lineWidth = 3; x.strokeRect(66, 66, 948, 1218);
    for (let i = 0; i < 60; i++) { x.fillStyle = ['#ffe08a', '#ff9fd0', '#a6e3ff'][i % 3]; x.beginPath(); x.arc(110 + (i % 15) * 61, i < 30 ? 120 + Math.floor(i / 15) * 34 : 1150 + Math.floor((i - 30) / 15) * 34, 7, 0, 7); x.fill(); }
    x.textAlign = 'center'; x.fillStyle = '#ffe08a'; x.font = '120px Anton, Impact, sans-serif'; x.fillText('SUNSET BAY', 540, 360);
    x.font = '44px Anton, Impact, sans-serif'; x.fillText('CERTIFICATE OF LIGHTS', 540, 430);
    x.fillStyle = '#ffffff'; x.font = '40px DMS, sans-serif'; x.fillText('This certifies that the saver of', 540, 560);
    x.fillStyle = '#ffcf3f'; x.font = '110px Anton, Impact, sans-serif'; x.fillText(d.name.toUpperCase().slice(0, 18), 540, 700);
    x.fillStyle = '#ffffff'; x.font = '44px DMS, sans-serif'; x.fillText(`saved ${money(d.saved)} in ${d.days} saving days`, 540, 800);
    x.fillText('and lit up all 10 places in Sunset Bay.', 540, 860);
    x.font = '34px DMS, sans-serif'; x.fillStyle = '#ffe9f4'; x.fillText(`${d.started} → ${today()}`, 540, 960);
    x.fillStyle = '#ffffffaa'; x.font = '28px DMS, sans-serif'; x.fillText('SurpriseGames · Sunset Bay Savings Run', 540, 1260);
    const url = c.toDataURL('image/png');
    open(`<p class="k">FESTIVAL OF LIGHTS</p><h1>All of Sunset Bay is lit!</h1><img class="cert" src="${url}" alt="Your certificate">
      <a class="big" id="cSave" href="${url}" download="sunset-bay-certificate.png">Save the certificate</a>${btn('cGo', 'Cruise your city', true)}`);
    $('cGo').onclick = () => { close(); game.endScene(); game.cruise('Your city, fully lit. Cruise as long as you like.'); };
  }

  // ---------- title screen ----------
  function title() {
    const s = $('startSheet'); s.hidden = false; document.body.classList.add('starting');
    const has = G && G.setup, v = has ? E().view(G.st) : null;
    $('goBtn').textContent = !G || !G.welcome ? 'Play' : !has ? 'Continue setup' : G.st.done ? (G.finale ? 'Cruise your city' : 'The Festival of Lights') : `Continue · Day ${Math.min(G.st.days, G.last === today() ? G.st.day : G.st.day + 1)} of ${G.st.days}`;
    $('startInfo').innerHTML = has ? `<b>${esc(G.st.name)}</b> · ${money(v.saved)} of ${money(v.goal)} saved` : 'Drive, help your neighbours and light up the city with your savings.';
    $('restoreBtn').hidden = !!has;
    if (game) applyLights();
  }
  function go() {
    $('startSheet').hidden = true;
    if (!G || !G.welcome) return startWelcome();
    game.begin(); applyLights(); hudSync();
    if (!G.setup) { game.cruise('Setting up…'); return setup(1); }
    if (G.st.done) return G.finale ? game.cruise('Your city, fully lit. Cruise as long as you like.') : finale();
    if (G.last === today()) return game.cruise('Today\'s light is on. Cruise the bay and come back tomorrow!');
    startDay();
  }

  // ---------- menu ----------
  function menuOpen() {
    const n = (G && G.pend || []).length, b = $('pendBtn'); b.hidden = !n; b.textContent = `Grown-up: tick waiting job${n > 1 ? 's' : ''} (${n})`;
    $('codeBtn').hidden = !(G && G.setup);
    $('goalBtn').hidden = !(G && G.setup && !G.st.done && sheet.hidden);
    $('skipBtn').hidden = !(G && G.setup && !G.st.done);
  }
  function tickPending() {
    $('menuSheet').hidden = true;
    const p = G.pend[0];
    pinPad({ title: 'Job done?', text: `<b>${esc(p.job || 'A helper job')}</b><br>Enter your code to turn its lights gold.`, ok: () => {
      G.pend.shift(); save(); applyLights(); hudSync();
      open(`<p class="k">THANK YOU</p><h1>Lights are gold!</h1><p>The job is ticked. Those lights are fully on now.</p>${btn('tOk', 'Great')}`); $('tOk').onclick = close;
    }, back: close });
  }

  window.SBFlow = {
    boot(g) {
      if (window.SSApp) window.SSApp.registerSW('../sw.js');
      // keep the video for offline play too (the service worker saves what we fetch)
      if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.ready.then(() => setTimeout(() => ['how-to-play.mp4', 'how-to-play.jpg', 'keepawake.mp4', 'qr.svg'].forEach(u => fetch(u).catch(() => {})), 8000)).catch(() => {});   // works offline after the first visit, like the other games
      game = g; sheet = $('doneSheet'); body = $('doneBody'); G = load();
      if (G && G.setup && !G.st) G = null;
      $('goBtn').onclick = go; $('restoreBtn').onclick = restore;
      // the "Watch how to play" video: offered on the start screen (louder the first time) and in the menu
      const vid = $('howVid'), openVid = () => { $('menuSheet').hidden = true; $('vidOff').hidden = true; $('vidSheet').hidden = false; try { vid.play().catch(() => {}); } catch (e) { } };
      vid.onerror = () => {   // offline: play the saved copy from the cache as a blob (Safari can't stream it from the service worker)
        if (vid.dataset.blob || !window.caches) { $('vidOff').hidden = false; return; }
        vid.dataset.blob = 1;
        caches.match('how-to-play.mp4', { ignoreSearch: true }).then(r => r ? r.blob() : null).then(b => { if (!b) { $('vidOff').hidden = false; return; } vid.src = URL.createObjectURL(b); vid.play().catch(() => {}); }).catch(() => { $('vidOff').hidden = false; });
      };
      $('howBtn').onclick = openVid; $('howMenuBtn').onclick = openVid;
      $('vidClose').onclick = () => { try { vid.pause(); } catch (e) { } $('vidSheet').hidden = true; };
      if (G && G.setup) $('howBtn').textContent = '▶ Watch how to play';
      // TEST ONLY (removed before sale): ?try=<mission> plays one mission straight away, without touching the saved game.
      const [tryM, tryV] = (new URLSearchParams(location.search).get('try') || '').split('.');
      if (tryM === 'finale') {   // the Festival parade with every place lit, then the fireworks and a sample certificate
        $('goBtn').textContent = 'Test: The Festival parade';
        $('goBtn').onclick = () => {
          $('startSheet').hidden = true; game.begin(); game.setLights(LM0 + LMREST, 0);
          game.startMission({ type: 'finale', col: '#ffcf3f', tag: 'FESTIVAL OF LIGHTS', title: 'The parade', lmLabels: game.landmarks.map(L => L.name), lines: ['Nell: "Tonight we drive the whole route. Every place you lit!"'] }, () => {
            game.lightUp({ from: LM0 + LMREST, to: LM0 + LMREST, amt: 120, party: true, title: 'BIKE!', note: `Nell: "One coin a day. That's how you light a city. And look at you: you did it too."` })
              .then(() => certificate({ name: 'Bike', saved: 120, days: 30, started: today() }));
          });
        };
      } else if (tryM && MIS[tryM]) {
        const tdef = missionDef(0, tryM, Math.max(0, Math.min(2, (+tryV || 1) - 1)));
        $('goBtn').textContent = 'Test: ' + tdef.title;
        $('goBtn').onclick = () => {
          $('startSheet').hidden = true; game.begin();
          game.startMission(tdef, () => {
            open(`<p class="k">TEST RIDE</p><h1>Mission done!</h1><p>Your saved game was not changed.</p>${btn('tAgain', 'Play it again')}`);
            $('tAgain').onclick = () => location.reload();
          });
        };
      }
      $('pendBtn').onclick = tickPending; $('goalBtn').onclick = goalChange;
      body.addEventListener('click', e => { if (e.target.id === 'lessBtn' && ctx.redo) { ctx.half = !ctx.half; ctx.redo(); } });
      $('codeBtn').onclick = () => { $('menuSheet').hidden = true; showCode('Backup code', 'Keep the newest one somewhere safe.', close); };
      $('skipBtn').onclick = () => { $('menuSheet').hidden = true; if (!G) return; G.last = null; save(); hudSync(); if (!game.busy || !sheet.hidden) { close(); game.endScene(); startDay(); } };
      $('resetAll').onclick = () => { if (confirm('Delete all progress in this test?')) { localStorage.removeItem(KEY); localStorage.removeItem('sg-sunset-stars'); ['sg-sunset-ride', 'sg-sunset-spent', 'sg-sunset-won', 'sg-sunset-bankseen', 'sg-sunset-treat', 'sg-sunset-coin'].forEach(k => localStorage.removeItem(k)); location.reload(); } };
      title(); hudSync();
      if (tryM && (tryM === 'finale' || MIS[tryM])) $('goBtn').textContent = tryM === 'finale' ? 'Test: The Festival parade' : 'Test: ' + missionDef(0, tryM, Math.max(0, Math.min(2, (+tryV || 1) - 1))).title;   // TEST ONLY
    },
    menuOpen,
    get state() { return G; }, codeOf, fromCode, sync() { hudSync(); }
  };
})();
