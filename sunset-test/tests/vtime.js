/* Virtual time for frame-by-frame video capture (test tool, not part of the game).
   Replaces the page's clock, timers and requestAnimationFrame. window.__vt.step(ms) moves time
   forward by ms: due timers run in order, CSS/Web animations are set to the same moment,
   then every waiting animation frame callback runs once (one rendered frame per step). */
(() => {
  const yieldReal = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = () => r(); c.port2.postMessage(0); });
  // keep the last drawn WebGL picture, so a screenshot never catches an empty canvas
  const gc = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (t, o) { if (/webgl/.test(t)) o = Object.assign({}, o, { preserveDrawingBuffer: true }); return gc.call(this, t, o); };
  const realRAF = window.requestAnimationFrame.bind(window);
  const base = Date.now(); let vt = 0, id = 1, timers = [], rafs = [];
  performance.now = () => vt; Date.now = () => base + vt;
  window.setTimeout = (f, ms, ...a) => { const i = id++; timers.push({ i, t: vt + Math.max(0, +ms || 0), f, a }); return i; };
  window.setInterval = (f, ms, ...a) => { const i = id++, r = Math.max(1, +ms || 1); timers.push({ i, t: vt + r, f, a, r }); return i; };
  window.clearTimeout = window.clearInterval = i => { timers = timers.filter(x => x.i !== i); };
  window.requestAnimationFrame = f => { const i = id++; rafs.push({ i, f }); return i; };
  window.cancelAnimationFrame = i => { rafs = rafs.filter(x => x.i !== i); };
  const seen = new WeakMap();
  const syncAnims = () => { for (const a of document.getAnimations()) { let s = seen.get(a); if (s === undefined) { s = vt; seen.set(a, s); try { a.pause(); } catch (e) {} } try { a.currentTime = (vt - s) * (a.playbackRate || 1); } catch (e) {} } };
  const run = (f, a) => { try { typeof f === 'function' ? f(...a) : (0, eval)(f); } catch (e) { console.error(e); } };
  window.__vt = {
    async step(ms) {
      const end = vt + ms;
      for (let guard = 0; guard < 500; guard++) {
        timers.sort((x, y) => x.t - y.t || x.i - y.i); const n = timers[0];
        if (!n || n.t > end) break;
        vt = n.t; if (n.r) n.t += n.r; else timers.shift();
        run(n.f, n.a); await yieldReal();
      }
      vt = end; syncAnims(); await yieldReal();
      const r = rafs; rafs = []; r.forEach(x => run(x.f, [vt])); await yieldReal(); syncAnims();
    },
    presented() { return new Promise(r => realRAF(() => realRAF(() => r()))); },   // the screen has really shown this frame
    get now() { return vt; }
  };
})();
