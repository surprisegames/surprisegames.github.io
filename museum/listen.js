/* Shh! Museum at Night — the phone's ears and the screen that stays on.
   Only loudness is measured, a few times a second. No sound is recorded, kept or sent anywhere. */
(function () {
  "use strict";
  let ctx = null, stream = null, analyser = null, buf = null, baseline = -60, timer = null;

  function supported() {
    return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && (window.AudioContext || window.webkitAudioContext));
  }
  async function start() {
    if (analyser) { if (ctx.state === "suspended") await ctx.resume(); return true; }
    if (!supported()) throw new Error("This browser can't use the microphone.");
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    const AC = window.AudioContext || window.webkitAudioContext;
    ctx = new AC();
    const src = ctx.createMediaStreamSource(stream);
    analyser = ctx.createAnalyser();
    analyser.fftSize = 1024;
    buf = new Float32Array(analyser.fftSize);
    src.connect(analyser);
    if (ctx.state === "suspended") await ctx.resume();
    return true;
  }
  function on() { return !!analyser && stream && stream.getAudioTracks().some(t => t.readyState === "live"); }
  function level() {
    if (!analyser) return -100;
    if (analyser.getFloatTimeDomainData) analyser.getFloatTimeDomainData(buf);
    else { const b = new Uint8Array(analyser.fftSize); analyser.getByteTimeDomainData(b); for (let i = 0; i < b.length; i++) buf[i] = (b[i] - 128) / 128; }
    let s = 0; for (let i = 0; i < buf.length; i++) s += buf[i] * buf[i];
    const rms = Math.sqrt(s / buf.length);
    return 20 * Math.log10(rms + 1e-9);
  }
  // Listen for `sec` seconds. onTick(fraction, current dB above quiet) every 50 ms.
  function listen(sec, onTick) {
    stopListen();
    return new Promise(res => {
      const t0 = performance.now(), samples = [];
      let loud = 0, peak = 0, last = t0, smooth = 0;
      timer = setInterval(() => {
        const now = performance.now(), dt = (now - last) / 1000; last = now;
        const above = Math.max(0, level() - baseline);
        samples.push(level());
        smooth = smooth * 0.6 + above * 0.4;
        if (above >= 10) loud += dt;
        if (above > peak) peak = above;
        const f = Math.min(1, (now - t0) / (sec * 1000));
        onTick && onTick(f, smooth, loud, peak);
        if (f >= 1) { stopListen(); res({ loud, peak, samples }); }
      }, 50);
    });
  }
  function stopListen() { if (timer) { clearInterval(timer); timer = null; } }
  // Calibration: the room's normal hum becomes "quiet".
  async function calibrate(sec, onTick) {
    const keep = baseline; baseline = 0;
    const r = await listen(sec, onTick ? (f) => onTick(f) : null);
    baseline = keep;
    const s = r.samples.filter(x => isFinite(x) && x > -140).sort((a, b) => a - b);
    if (s.length) baseline = Math.max(-90, s[Math.floor(s.length * 0.8)]);
    return baseline;
  }
  function stop() {
    stopListen();
    try { stream && stream.getTracks().forEach(t => t.stop()); } catch (e) {}
    try { ctx && ctx.close(); } catch (e) {}
    ctx = stream = analyser = null;
  }
  // A soft chime for STOP. Played only after listening has finished.
  function chime(on) {
    if (!on) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      const c = ctx || new AC();
      [660, 880].forEach((f, i) => {
        const o = c.createOscillator(), g = c.createGain();
        o.type = "sine"; o.frequency.value = f;
        const t = c.currentTime + i * 0.16;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
        o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + 0.4);
      });
    } catch (e) {}
    try { navigator.vibrate && navigator.vibrate([120, 60, 120]); } catch (e) {}
  }

  // ---------- keep the screen on ----------
  let lock = null, video = null, wanted = false, how = "none";
  async function awake() {
    wanted = true;
    if ("wakeLock" in navigator) {
      try { lock = await navigator.wakeLock.request("screen"); how = "wakelock"; lock.addEventListener("release", () => { lock = null; }); return how; }
      catch (e) { /* fall through to the video */ }
    }
    try {
      if (!video) {
        video = document.createElement("video");
        video.src = "keepawake.mp4"; video.muted = true; video.loop = true;
        video.setAttribute("playsinline", ""); video.setAttribute("muted", "");
        video.style.cssText = "position:fixed;width:1px;height:1px;opacity:0;pointer-events:none;left:0;top:0";
        document.body.appendChild(video);
      }
      await video.play(); how = "video"; return how;
    } catch (e) { how = "none"; return how; }
  }
  function sleep() { wanted = false; try { lock && lock.release(); } catch (e) {} lock = null; try { video && video.pause(); } catch (e) {} }
  document.addEventListener("visibilitychange", () => { if (!document.hidden && wanted && !lock) awake(); });

  window.MuseumEars = { supported, start, on, listen, stopListen, calibrate, stop, chime, awake, sleep, get keepAwake() { return how; } };
})();
