// Sunset Bay test: sound + vibration, all made in code (no audio files to download).
// Sound starts only after the player taps Start (browsers require a tap), follows the
// iPhone silent switch where Safari allows it, and pauses when the app is in the background.
(function () {
  let ac = null, master = null, eng = null, engGain = null, engFilt = null, noiseBuf = null;
  let on = localStorage.getItem('sg-sunset-sound') !== 'off';
  const shakeOn = () => localStorage.getItem('sg-sunset-shake') !== 'off';

  function unlock() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; } catch (e) {}
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ac = new AC(); master = ac.createGain(); master.gain.value = on ? .7 : 0; master.connect(ac.destination);
    // engine: two detuned saws through a low-pass, quiet
    engFilt = ac.createBiquadFilter(); engFilt.type = 'lowpass'; engFilt.frequency.value = 500;
    engGain = ac.createGain(); engGain.gain.value = 0; engFilt.connect(engGain); engGain.connect(master);
    eng = [0, 7].map(det => { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 50; o.detune.value = det; o.connect(engFilt); o.start(); return o; });
    noiseBuf = ac.createBuffer(1, ac.sampleRate * .4, ac.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  }
  function tone(freq, t0, dur, vol, type) {
    const o = ac.createOscillator(), g = ac.createGain(); o.type = type || 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + .01); g.gain.exponentialRampToValueAtTime(.001, t0 + dur);
    o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + dur + .05);
  }
  function thud(vol, cutoff) {
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noiseBuf; f.type = 'lowpass'; f.frequency.value = cutoff; g.gain.value = vol;
    s.connect(f); f.connect(g); g.connect(master); s.start();
    tone(70, ac.currentTime, .18, vol * .8, 'sine');
  }
  const buzz = ms => { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {} };
  const ready = () => ac && on && ac.state === 'running';

  window.SBFeel = {
    unlock,
    get sound() { return on; },
    get shake() { return shakeOn(); },
    setSound(v) { on = v; localStorage.setItem('sg-sunset-sound', v ? 'on' : 'off'); if (master) master.gain.value = v ? .7 : 0; },
    setShake(v) { localStorage.setItem('sg-sunset-shake', v ? 'on' : 'off'); },
    engine(speed, inCar) { // called every frame
      if (!ac) return; const t = ac.currentTime, s = Math.abs(speed);
      const target = inCar ? .035 + Math.min(1, s / 21) * .05 : 0;
      engGain.gain.setTargetAtTime(target, t, .12);
      eng.forEach(o => o.frequency.setTargetAtTime(42 + s * 4.2, t, .1));
      engFilt.frequency.setTargetAtTime(380 + s * 45, t, .1);
    },
    wall() { buzz(25); if (ready()) thud(.35, 600); },
    bump() { buzz(45); if (ready()) { thud(.5, 900); tone(330, ac.currentTime + .02, .12, .08, 'square'); } },
    done() { buzz([30, 60, 30]); if (ready()) { const t = ac.currentTime; [523, 659, 784, 1047].forEach((f, i) => tone(f, t + i * .09, .35, .12, 'triangle')); } },
    // sparks: a soft ping that climbs as you collect a run of them
    spark(n) { buzz(8); if (ready()) { const t = ac.currentTime, f = 880 * Math.pow(2, ((n % 12) / 12)); tone(f, t, .14, .05, 'triangle'); } },
    gold() { buzz([20, 30, 20]); if (ready()) { const t = ac.currentTime; [784, 1175, 1568].forEach((f, i) => tone(f, t + i * .06, .3, .09, 'triangle')); } },
    tick(k) { if (ready()) tone(600 + k * 700, ac.currentTime, .05, .05, 'square'); },
    light(k) { buzz(12); if (ready()) { const t = ac.currentTime, f = 523 * Math.pow(2, Math.round(k * 12) / 12); tone(f, t, .5, .1, 'sine'); tone(f * 2, t + .03, .4, .04, 'triangle'); } },
    pop() { if (ready()) { thud(.18, 2400); tone(1400 + Math.random() * 600, ac.currentTime + .02, .25, .03, 'sine'); } },
    snap() { buzz(30); if (ready()) { thud(.3, 5000); tone(2000, ac.currentTime, .06, .05, 'square'); } },
    coin() { if (ready()) { const t = ac.currentTime; tone(988, t, .12, .12, 'square'); tone(1319, t + .08, .4, .12, 'square'); } },
    pause() { if (ac && ac.state === 'running') ac.suspend(); },
    resume() { if (ac && ac.state === 'suspended') ac.resume(); }
  };
})();
