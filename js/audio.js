/* ============================================================
   DEEPWINTER — audio. All sound is synthesized with the Web
   Audio API, so there are no audio files and it works fully
   offline. A gentle wind loop + punchy SFX, with a mute toggle.
   ============================================================ */
(function () {
  'use strict';

  let actx = null, master = null, windOn = false;
  let muted = false;
  try { muted = localStorage.getItem('deepwinter_muted') === '1'; } catch (e) {}

  const AC = window.AudioContext || window.webkitAudioContext;

  function ensure() {
    if (actx || !AC) return;
    actx = new AC();
    master = actx.createGain();
    master.gain.value = muted ? 0 : 0.9;
    master.connect(actx.destination);
    startWind();
  }
  function wake() { ensure(); if (actx && actx.state === 'suspended') actx.resume(); }
  // browsers need a gesture before audio; wake on the first interaction
  window.addEventListener('pointerdown', wake);
  window.addEventListener('keydown', wake);

  /* ---------- primitives ---------- */
  function tone(freq, dur, type, gain, slideTo) {
    if (!actx || muted) return;
    const t = actx.currentTime;
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain || 0.2, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + dur + 0.03);
  }
  function noise(dur, gain, lp) {
    if (!actx || muted) return;
    const t = actx.currentTime;
    const buf = actx.createBuffer(1, Math.max(1, (actx.sampleRate * dur) | 0), actx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const n = actx.createBufferSource(); n.buffer = buf;
    const f = actx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp || 1200;
    const g = actx.createGain();
    g.gain.setValueAtTime(gain || 0.2, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    n.connect(f); f.connect(g); g.connect(master);
    n.start(t); n.stop(t + dur);
  }

  /* ---------- gentle wind ambience ---------- */
  function startWind() {
    if (windOn || !actx) return;
    windOn = true;
    const buf = actx.createBuffer(1, actx.sampleRate * 2, actx.sampleRate);
    const d = buf.getChannelData(0); let last = 0;
    for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2; }
    const src = actx.createBufferSource(); src.buffer = buf; src.loop = true;
    const f = actx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 480;
    const g = actx.createGain(); g.gain.value = 0.014;
    const lfo = actx.createOscillator(); lfo.frequency.value = 0.07;
    const lg = actx.createGain(); lg.gain.value = 0.01;
    lfo.connect(lg); lg.connect(g.gain); lfo.start();
    src.connect(f); f.connect(g); g.connect(master); src.start();
  }

  /* ---------- the sound set ---------- */
  window.sfx = {
    click: () => tone(430, 0.05, 'triangle', 0.10, 360),
    card: (type) => type === 'attack'
      ? (tone(230, 0.1, 'sawtooth', 0.12, 150), noise(0.06, 0.08, 2500))
      : tone(520, 0.11, 'sine', 0.11, 720),
    hit: () => { noise(0.1, 0.22, 2000); tone(150, 0.09, 'square', 0.12, 90); },
    block: () => { tone(320, 0.1, 'square', 0.09, 440); noise(0.05, 0.08, 3000); },
    hurt: () => { noise(0.18, 0.28, 900); tone(130, 0.18, 'sawtooth', 0.16, 70); },
    buy: () => { tone(680, 0.07, 'triangle', 0.13, 1020); setTimeout(() => tone(1020, 0.09, 'triangle', 0.12), 70); },
    place: () => { tone(300, 0.07, 'triangle', 0.11, 210); noise(0.05, 0.08, 1400); },
    remove: () => tone(420, 0.09, 'sine', 0.1, 190),
    descend: () => { tone(300, 0.55, 'sine', 0.18, 80); noise(0.5, 0.1, 600); },
    win: () => { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.16, 'triangle', 0.14), i * 90)); },
    lose: () => { tone(300, 0.7, 'sawtooth', 0.16, 90); setTimeout(() => tone(180, 0.6, 'sawtooth', 0.14, 70), 120); },
  };

  /* ---------- mute toggle (a persistent button) ---------- */
  function setLabel() { const b = document.getElementById('muteBtn'); if (b) b.innerHTML = glyph(muted ? 'mute' : 'sound'); }
  window.toggleMute = function () {
    muted = !muted;
    try { localStorage.setItem('deepwinter_muted', muted ? '1' : '0'); } catch (e) {}
    if (master) master.gain.value = muted ? 0 : 0.9;
    setLabel();
    if (!muted) wake();
  };

  /* ---------- generic UI clicks ---------- */
  document.addEventListener('click', e => {
    if (e.target.closest('#muteBtn')) return;
    if (e.target.closest('.btn, .node, .modal-close, .pal-item')) { if (window.sfx) sfx.click(); }
  });
  document.addEventListener('DOMContentLoaded', setLabel);
  setLabel();
})();
