// Sunset Bay test: what happens after a mission.
// Family: Hero Pass (fast, max 2 a week) or a helper job, then the grown-up's 4-digit code.
// Grown-up: one story episode a day, then the city lights up.
(function () {
  const $ = id => document.getElementById(id);
  const LS = (k, v) => v === undefined ? JSON.parse(localStorage.getItem('sbt-' + k) || 'null') : localStorage.setItem('sbt-' + k, JSON.stringify(v));

  // helper jobs: work in any home, at any time of day, safe for 7+ (no cooking, no sharp things, no cleaning sprays)
  const JOBS = [
    ['Tidy your toys for 5 minutes', 'tidy'], ['Put 5 things back where they belong', 'tidy'], ['Tidy the shoes by the door', 'tidy'],
    ['Make your bed (or make it look neat)', 'tidy'], ['Put your dirty clothes in the wash basket', 'tidy'], ['Tidy one shelf or one drawer', 'tidy'],
    ['Pick up everything on your bedroom floor', 'tidy'], ['Straighten the cushions on the sofa', 'tidy'], ['Put your books back on the shelf', 'tidy'],
    ['Put your pens and pencils back in their box', 'tidy'], ['Wipe a table with a damp cloth', 'tidy'], ['Tidy the coats and bags by the door', 'tidy'],
    ['2-minute tidy race: how much can you put away?', 'tidy'], ['Find 3 lost things around the home', 'tidy'], ['Put the remote and chargers where they live', 'tidy'],
    ['Tidy the bathroom sink (put things back)', 'tidy'],
    ['Ask a grown-up "What can I help with?" and do it', 'help'], ['Help a grown-up for 10 minutes with whatever they\'re doing', 'help'],
    ['Carry something for a grown-up', 'help'], ['Turn off lights nobody is using', 'help'], ['Put your cup and plate in the sink after you eat', 'help'],
    ['Make a card or drawing for someone you love', 'kind'], ['Give someone at home a big compliment', 'kind'], ['Ask someone how their day was, and really listen', 'kind'],
    ['Do something kind without being asked', 'kind'], ['Write a thank-you note to someone', 'kind'], ['Play a game that someone else picks', 'kind'],
    ['Tell a grown-up 3 things you\'re thankful for', 'kind'], ['Read a story to someone (a toy counts!)', 'kind'], ['Share something of yours with someone', 'kind'],
    ['Get your clothes ready for tomorrow', 'ready'], ['Pack your bag for tomorrow', 'ready'], ['Brush your teeth without being asked', 'ready'],
    ['Get ready for bed with no reminders', 'ready'], ['Drink a glass of water, then put the cup away', 'ready'],
    ['Count the coins in your jar and tell a grown-up the total', 'learn'], ['Practise something for 10 minutes (reading, spelling, music)', 'learn'],
    ['Learn one new word and use it today', 'learn'], ['Draw a map of your street or your dream city', 'learn'], ['Do 20 star jumps with someone', 'learn'],
    ['Say what you\'d save up for and why, to a grown-up', 'learn'], ['Learn a fact and teach it to someone at home', 'learn']
  ];
  const THEME = { chase: 'tidy', grandma: 'kind', drive: 'help', foot: 'learn', night: 'ready' };
  function jobList(kind) {   // the mission's theme first, then everything else; skip jobs done in the last 14 days
    const recent = LS('recentJobs') || [], seed = (LS('days') || 0) * 7919 + kind.length;
    const order = JOBS.map((j, i) => [j, (i * 2654435761 + seed * 40503) % 1000]).sort((a, b) => a[1] - b[1]).map(x => x[0]);
    const fresh = order.filter(j => !recent.includes(j[0])), pool = fresh.length >= 10 ? fresh : order;
    return [...pool.filter(j => j[1] === THEME[kind]), ...pool.filter(j => j[1] !== THEME[kind])].map(j => j[0]);
  }
  const rememberJob = j => { if (!j) return; const r = (LS('recentJobs') || []).filter(x => x !== j); r.unshift(j); LS('recentJobs', r.slice(0, 14)); };
  const STORY = [
    ['THE VAN WITH NO PLATES', 'The robbers are caught. As the police drive off, one of them laughs: "Ask him why the pier lights keep going out." Him? Who is him?'],
    ['GRANDMA LOU REMEMBERS', '"The pier went dark once before," Grandma Lou says, "the summer of 1989. The same week a stranger moved into the old lighthouse." She winks. "Ask Rosa."'],
    ['ROSA GOES QUIET', 'Rosa loves the flowers. Then she lowers her voice: "Someone is buying every light bulb in town. Pays in coins. Always leaves a towel with a lighthouse on it."'],
    ['TOWER 3', 'The lifeguard knows that towel. "Every night at sunset someone climbs the old lighthouse. Carries boxes. Big ones."'],
    ['THE LIGHTHOUSE IS ON', 'Street by street the neon goes dark… and for the first time in 30 years, the lighthouse switches ON. Someone is up there.']
  ];
  const SPOTS = ['THE PIER', 'PALM CAFÉ', 'LIFEGUARD TOWER 3', 'THE NEON ARCADE', 'THE OLD LIGHTHOUSE', 'THE FERRIS WHEEL', 'THE MARINA', 'THE ROOFTOP POOL', 'THE SUNSET SIGN', 'THE SKATE PARK'];
  const DAYS = 30;

  const week = () => { const d = new Date(), j = new Date(d.getFullYear(), 0, 1); return d.getFullYear() + '-' + Math.ceil(((d - j) / 864e5 + j.getDay() + 1) / 7); };
  const passesLeft = () => { const p = LS('passes'); return 2 - (p && p.w === week() ? p.n : 0); };
  const usePass = () => { const p = LS('passes'), w = week(); LS('passes', { w, n: (p && p.w === w ? p.n : 0) + 1 }); };
  const fmt = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');

  let body, sheet, ctx;
  function open(html) { body.innerHTML = html; sheet.hidden = false; body.scrollTop = 0; }
  function close() { sheet.hidden = true; }
  const btn = (id, label, ghost) => `<button class="big${ghost ? ' ghost' : ''}" id="${id}">${label}</button>`;

  // ---- after a mission ----
  function show(c) {
    ctx = c; ctx.jobPick = 0; ctx.jobs = null; ctx.job = null;
    const who = LS('who') || 'family';
    const stars = c.secs <= c.par ? 3 : c.secs <= c.par * 2 ? 2 : 1;
    ctx.stars = stars;
    const starTxt = '★★★'.slice(0, stars) + '☆☆☆'.slice(0, 3 - stars);
    if (who === 'grown') return grownStory(starTxt);
    const pass = stars === 3 && passesLeft() > 0;
    ctx.pass = pass;
    if (pass) {
      open(`<p class="k">${c.m.title.toUpperCase()} · ${fmt(c.secs)}</p><div class="stars">${starTxt}</div>
        <h1>Hero Pass!</h1><p>${c.line} You were super fast, so <b>no job today</b>. Go show this screen to your grown-up.</p>
        <p class="amt">+${c.amt} to the jar</p>${btn('aGo', 'My grown-up saw it')}
        <p class="small">Hero Passes left this week: ${passesLeft() - 1} of 2</p>`);
      $('aGo').onclick = () => pin('Hero Pass', () => { usePass(); bank(); });
    } else jobScreen(starTxt);
  }
  function jobScreen(starTxt) {
    const c = ctx; c.jobs = c.jobs || jobList(c.m.kind); const job = c.jobs[c.jobPick % c.jobs.length]; c.job = job;
    const why = c.stars === 3 ? '<p class="small">Super fast! But this week\'s 2 Hero Passes are used up.</p>' : `<p class="small">Hero Pass time was under ${fmt(c.par)}. Try tomorrow!</p>`;
    open(`<p class="k">${c.m.title.toUpperCase()} · ${fmt(c.secs)}</p><div class="stars">${starTxt}</div>
      <h1>You saved the day!</h1><p>${c.line} Real heroes help at home too. Today's helper job:</p>
      <h2 class="job">${job}</h2><p>Ask your grown-up to tick it when it's done.</p>
      <p class="amt">+${c.amt} waiting</p>${btn('aGo', 'Ask my grown-up')}${btn('aSwap', 'Swap the job', true)}<p class="small">${c.jobs.length} jobs to choose from</p>${why}`);
    $('aGo').onclick = () => pin(job, bank, true);
    $('aSwap').onclick = () => { c.jobPick++; jobScreen(starTxt); };
  }

  // ---- grown-up's 4-digit code ----
  function pin(what, ok, canWait) {
    const code = LS('pin'); let typed = '';
    const setting = !code;
    open(`<p class="k">FOR GROWN-UPS</p><h1>${setting ? 'Pick a code' : (ctx.pass ? 'Hero Pass?' : 'Job done?')}</h1>
      <p>${setting ? 'Choose a 4-digit code only you know. You\'ll use it to add each day\'s money.' : `<b>${what}</b>. Enter your code to add today's money to the jar.`}</p>
      <div class="pinDots" id="pDots"><span></span><span></span><span></span><span></span></div><p class="err" id="pErr"></p>
      <div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, '⌫'].map(k => `<button data-k="${k}"${k === '' ? ' disabled' : ''}>${k}</button>`).join('')}</div>
      <p class="amt">+${ctx.amt} to the jar</p>
      ${canWait ? btn('pLater', 'Not yet, remind later', true) : btn('pBack', 'Back', true)}`);
    const dots = () => [...$('pDots').children].forEach((s, i) => s.classList.toggle('on', i < typed.length));
    body.querySelector('.pad').onclick = e => {
      const k = e.target.dataset && e.target.dataset.k; if (k === undefined || k === '') return;
      if (k === '⌫') typed = typed.slice(0, -1); else if (typed.length < 4) typed += k;
      dots(); $('pErr').textContent = '';
      if (typed.length === 4) {
        if (setting) { LS('pin', typed); setTimeout(ok, 250); }
        else if (typed === code) setTimeout(ok, 250);
        else { $('pErr').textContent = 'That code isn\'t right. Try again.'; typed = ''; setTimeout(dots, 300); }
      }
    };
    if (canWait) $('pLater').onclick = () => { const p = LS('pending') || []; p.push({ amt: ctx.amt, job: what }); LS('pending', p); rememberJob(what); ctx.onSaved(0); syncPending(); close(); ctx.onNext(); };
    else $('pBack').onclick = () => show(ctx);
  }

  // ---- grown-up: story episode ----
  function grownStory(starTxt) {
    const c = ctx, n = (LS('days') || 0) + 1, ep = STORY[(n - 1) % STORY.length];
    open(`<p class="k">EPISODE ${n} OF ${DAYS} · ${fmt(c.secs)} · ${starTxt}</p><h1>${ep[0]}</h1>
      <p class="story">${ep[1]}</p><p class="small gold">Next episode unlocks tomorrow at sunset.</p>
      <p class="amt">Today's drop: ${c.amt}</p>${btn('aGo', `I saved ${c.amt}, continue`)}
      <p class="small">Put the money aside first, then tap.</p>`);
    $('aGo').onclick = bank;
  }

  // ---- money in: light up the city ----
  function bank() {
    const days = (LS('days') || 0) + 1; LS('days', days); rememberJob(ctx.job);
    ctx.onSaved(ctx.amt);
    city(days, `+${ctx.amt} in the jar`, () => { close(); ctx.onNext(); });
  }
  function city(days, note, next) {
    const spot = SPOTS[(days - 1) % SPOTS.length], pend = (LS('pending') || []).length;
    const cells = Array.from({ length: DAYS }, (_, i) => `<i class="${i < days ? (i === days - 1 ? 'new' : 'on') : ''}" style="height:${30 + ((i * 37) % 60)}%"></i>`).join('');
    open(`<p class="k">DAY ${days} OF ${DAYS} · ${note}</p><h1>${spot} is lit!</h1>
      <div class="city">${cells}</div>
      <p>Every saved day lights up a new part of Sunset Bay. ${days} of ${DAYS} lit so far.</p>
      ${pend ? `<p class="small gold">${pend} job${pend > 1 ? 's' : ''} still waiting for a grown-up tick. Those lights stay off until then.</p>` : ''}
      ${btn('cNext', 'Next mission')}`);
    $('cNext').onclick = next;
  }

  // ---- pending jobs (from the menu) ----
  function syncPending() { const n = (LS('pending') || []).length, b = $('pendBtn'); if (b) { b.hidden = !n; b.textContent = `Grown-up: tick waiting job${n > 1 ? 's' : ''} (${n})`; } }
  function tickPending(onSaved) {
    const p = LS('pending') || []; if (!p.length) return;
    const j = p[0];
    ctx = { amt: j.amt, pass: false, onSaved, onNext: () => {} };
    $('menuSheet').hidden = true;
    pin(j.job, () => { p.shift(); LS('pending', p); syncPending(); bank(); });
  }

  window.SBAfter = {
    init(o) {
      sheet = $('doneSheet'); body = $('doneBody');
      const seg = $('whoSeg'), mark = () => seg.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.v === (LS('who') || 'family')));
      seg.onclick = e => { const v = e.target.dataset.v; if (!v) return; LS('who', v); mark(); };
      mark(); syncPending();
      $('pendBtn').onclick = () => tickPending(o.onSaved);
      $('resetAfter').onclick = () => { ['pin', 'pending', 'passes', 'days', 'recentJobs'].forEach(k => localStorage.removeItem('sbt-' + k)); syncPending(); o.onReset(); };
    },
    show
  };
})();
