/* =============================================================================
   Pigeon, Please!  —  js/audio.js
   Procedural Web Audio sound effects. No audio files.
   Exposes global: Sfx  (play, blip, unlock, toggleMute, isMuted)
   ============================================================================= */
(function (global) {
  'use strict';

  let ac = null, master = null, noiseBuf = null, muted = false;

  function ctx() {
    if (ac) return ac;
    try {
      const AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return null;
      ac = new AC();
      master = ac.createGain(); master.gain.value = 0.55; master.connect(ac.destination);
      noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    } catch (e) { ac = null; }
    return ac;
  }

  function env(g, t0, a, peak, dur) {
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t0 + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + Math.max(a + 0.01, dur));
  }

  // one oscillator note
  function tone(freq, dur, o) {
    const a = ctx(); if (!a) return;
    o = o || {};
    const t0 = a.currentTime + (o.delay || 0);
    const osc = a.createOscillator(), g = a.createGain();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.to), t0 + dur);
    env(g, t0, o.attack || 0.006, o.vol || 0.25, dur);
    osc.connect(g); g.connect(master);
    osc.start(t0); osc.stop(t0 + dur + 0.05);
  }

  // filtered noise burst
  function noise(dur, o) {
    const a = ctx(); if (!a) return;
    o = o || {};
    const t0 = a.currentTime + (o.delay || 0);
    const src = a.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
    const f = a.createBiquadFilter(); f.type = o.filter || 'lowpass';
    f.frequency.setValueAtTime(o.freq || 1200, t0);
    if (o.to) f.frequency.exponentialRampToValueAtTime(Math.max(30, o.to), t0 + dur);
    f.Q.value = o.q || 0.8;
    const g = a.createGain();
    env(g, t0, o.attack || 0.004, o.vol || 0.25, dur);
    src.connect(f); f.connect(g); g.connect(master);
    src.start(t0, Math.random() * 0.5); src.stop(t0 + dur + 0.05);
  }

  const SOUNDS = {
    stamp() { noise(0.18, { freq: 900, to: 120, vol: 0.5 }); tone(90, 0.16, { type: 'triangle', to: 45, vol: 0.45 }); },
    ding() { tone(1568, 1.1, { vol: 0.22 }); tone(3136, 0.7, { vol: 0.06 }); tone(2093, 0.9, { vol: 0.05 }); },
    whoosh() { noise(0.45, { filter: 'bandpass', freq: 400, to: 2400, q: 1.2, vol: 0.22, attack: 0.08 }); },
    rustle() { for (let i = 0; i < 4; i++) noise(0.07, { filter: 'highpass', freq: 2500, vol: 0.09, delay: i * 0.06 }); },
    paper() { noise(0.16, { filter: 'bandpass', freq: 3000, to: 1500, q: 0.7, vol: 0.14 }); },
    coo() { tone(420, 0.16, { type: 'sine', to: 330, vol: 0.18 }); tone(380, 0.22, { type: 'sine', to: 300, vol: 0.16, delay: 0.17 }); },
    bonk() { tone(160, 0.18, { type: 'square', to: 70, vol: 0.16 }); noise(0.08, { freq: 600, vol: 0.2 }); },
    coin() { tone(1320, 0.09, { type: 'square', vol: 0.07 }); tone(1980, 0.22, { type: 'square', vol: 0.06, delay: 0.07 }); },
    clunk() { tone(110, 0.14, { type: 'triangle', to: 70, vol: 0.3 }); noise(0.06, { freq: 500, vol: 0.18 }); },
    pop() { tone(500, 0.08, { to: 900, vol: 0.18 }); },
    flap() { for (let i = 0; i < 3; i++) noise(0.06, { filter: 'bandpass', freq: 900, q: 1.5, vol: 0.16, delay: i * 0.07 }); },
    chalk() { noise(0.22, { filter: 'bandpass', freq: 4200, q: 3, vol: 0.06 }); },
    meow() { tone(700, 0.35, { type: 'sawtooth', to: 500, vol: 0.06 }); },
    purr() { tone(45, 0.6, { type: 'sawtooth', vol: 0.08 }); },
    sip() { noise(0.25, { filter: 'bandpass', freq: 1800, to: 900, q: 2, vol: 0.08 }); },
    tick() { tone(1800, 0.03, { type: 'square', vol: 0.06 }); },
    clack() { noise(0.035, { filter: 'highpass', freq: 1800, vol: 0.2 }); tone(700, 0.04, { type: 'triangle', vol: 0.1 }); },
    tap() { noise(0.05, { freq: 1400, vol: 0.18 }); },
    sad() { tone(392, 0.28, { type: 'triangle', vol: 0.14 }); tone(370, 0.28, { type: 'triangle', vol: 0.14, delay: 0.26 }); tone(330, 0.55, { type: 'triangle', to: 300, vol: 0.14, delay: 0.52 }); },
    win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, { type: 'triangle', vol: 0.14, delay: i * 0.09 })); },
    chime() { [1047, 1319, 1568].forEach((f, i) => tone(f, 0.6, { vol: 0.1, delay: i * 0.08 })); },
    zap() { tone(1200, 0.18, { type: 'sawtooth', to: 200, vol: 0.08 }); },
    slide() { noise(0.3, { filter: 'bandpass', freq: 700, to: 1500, q: 1, vol: 0.12 }); },
    tear() { noise(0.25, { filter: 'highpass', freq: 2000, to: 5000, vol: 0.14 }); },
    pin() { tone(2200, 0.05, { type: 'square', vol: 0.06 }); noise(0.05, { freq: 2400, vol: 0.1 }); },
    jingle() { [1568, 1976, 2349, 1976].forEach((f, i) => tone(f, 0.35, { vol: 0.07, delay: i * 0.07 })); },
    steam() { noise(0.6, { filter: 'highpass', freq: 3000, vol: 0.06, attack: 0.1 }); }
  };

  const Sfx = {
    unlock() { const a = ctx(); if (a && a.state === 'suspended') a.resume(); },
    play(name) {
      if (muted || !SOUNDS[name]) return;
      if (!ctx()) return;
      try { SOUNDS[name](); } catch (e) { /* audio must never break the game */ }
    },
    blip(freq) {
      if (muted || !ctx()) return;
      try { tone(freq * (0.92 + Math.random() * 0.16), 0.055, { type: 'square', vol: 0.045, attack: 0.003 }); } catch (e) { /* ignore */ }
    },
    toggleMute() { muted = !muted; return muted; },
    setMuted(m) { muted = !!m; },
    isMuted() { return muted; },
    names: Object.keys(SOUNDS)
  };

  global.Sfx = Sfx;
})(window);
