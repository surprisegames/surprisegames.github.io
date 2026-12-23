/* The layout guard: runs inside the page and returns a list of problems on what is visible right now. */
module.exports = () => {
  const out = [], W = innerWidth, H = innerHeight, dlg = document.querySelector("dialog[open]"), root = dlg || document.querySelector("#app");
  const vis = e => { if (!e.checkVisibility({ visibilityProperty: true, opacityProperty: true })) return false; const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1; };
  const clip = (e, r, own) => { let b = { l: r.left, t: r.top, r: r.right, b: r.bottom }; for (let p = own ? e : e.parentElement; p; p = p.parentElement) { const c = getComputedStyle(p); if (/auto|scroll|hidden/.test(c.overflowY) && p !== document.body && p !== document.documentElement) { const q = p.getBoundingClientRect(); b = { l: Math.max(b.l, q.left), t: Math.max(b.t, q.top), r: Math.min(b.r, q.right), b: Math.min(b.b, q.bottom) }; } } return b; };
  const items = [];
  root.querySelectorAll("*").forEach(e => {
    if (e.closest("svg") && e.tagName !== "svg") return; if (!vis(e)) return;
    const isBox = e.matches("button,input,.btn,.scene>svg,.item svg,video,.sgLogo b,.dots i,.prize svg,.stars svg,.hintBox,.meter,.oops");
    const nm = (e.dataset.a || e.id || e.className.baseVal || e.className || e.tagName) + ":" + (e.textContent || "").trim().slice(0, 22);
    if (isBox && !(e.tagName === "I" && !e.closest(".dots"))) { const b = clip(e, e.getBoundingClientRect()); if (b.r - b.l > 1 && b.b - b.t > 1) if (!e.matches(".oops")) items.push({ e, b, nm, box: 1, but: e.matches("button,input") }); }
    if ([...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) {
      const fs = parseFloat(getComputedStyle(e).fontSize); if (fs < 15.99) out.push("small text " + fs + " " + nm);
      [...e.childNodes].forEach(n => { if (n.nodeType !== 3 || !n.textContent.trim()) return; const g = document.createRange(); g.selectNodeContents(n); [...g.getClientRects()].forEach(r => { const pad = (r.height - fs * .95) / 2; const b = clip(e, { left: r.left, right: r.right, top: r.top + Math.max(0, pad), bottom: r.bottom - Math.max(0, pad) }, 1); if (b.r - b.l > 1 && b.b - b.t > 2) items.push({ e, b, nm, text: 1 });
        const h = e.closest("button"); if (h) { const q = h.getBoundingClientRect(); if (r.left < q.left + 2 || r.right > q.right - 2 || r.top + pad < q.top || r.bottom - pad > q.bottom) out.push("text leaves its button " + nm); } }); });
    }
  });
  items.forEach(i => { if (i.b.l < -1 || i.b.r > W + 1 || i.b.t < -1 || i.b.b > H + 1) out.push("off screen " + i.nm); });
  for (let a = 0; a < items.length; a++) for (let b = a + 1; b < items.length; b++) {
    const x = items[a], y = items[b]; if (x.e === y.e) continue; if (x.e.contains(y.e) || y.e.contains(x.e)) continue;
    const ox = Math.min(x.b.r, y.b.r) - Math.max(x.b.l, y.b.l), oy = Math.min(x.b.b, y.b.b) - Math.max(x.b.t, y.b.t);
    if (ox > 1.5 && oy > 1.5) out.push(`overlap ${ox.toFixed(0)}x${oy.toFixed(0)} [${x.nm}] [${y.nm}]`);
    if (x.but && y.but) { const g = Math.max(-ox, -oy); if (g < 7.5) out.push(`gap ${g.toFixed(1)} [${x.nm}] [${y.nm}]`); }
  }
  items.filter(i => i.but).forEach(i => { const r = i.e.getBoundingClientRect(); if (r.width < 43.9 || r.height < 43.9) out.push(`small button ${r.width.toFixed(0)}x${r.height.toFixed(0)} ${i.nm}`); const cx = (i.b.l + i.b.r) / 2, cy = (i.b.t + i.b.b) / 2, h = document.elementFromPoint(cx, cy); if (!(h && (i.e === h || i.e.contains(h)))) out.push("covered button " + i.nm); });
  if (!dlg) { const t = document.querySelector(".top").getBoundingClientRect(); if (t.bottom > H / 3 + 1) out.push("top bar " + t.bottom.toFixed(0) + " of " + H); }
  const act = root.querySelector(dlg ? ".dAct .btn" : ".act .btn"); if (act) { const r = act.getBoundingClientRect(); if (r.bottom > H || r.top < 0) out.push("main button not visible"); }
  if (document.documentElement.scrollWidth > W || document.documentElement.scrollHeight > H) out.push("page scrolls");
  root.querySelectorAll(".body,.dBody").forEach(e => { if (e.scrollHeight > e.clientHeight + 1) out.push("SCROLL " + e.className + " " + e.scrollHeight + ">" + e.clientHeight); if (e.scrollWidth > e.clientWidth + 1) out.push("sideways " + e.className); });
  const sc = root.querySelector(".scene>svg"); if (sc && vis(sc) && sc.getBoundingClientRect().height < 60) out.push("tiny picture " + sc.getBoundingClientRect().height.toFixed(0));
  return [...new Set(out)];
};
