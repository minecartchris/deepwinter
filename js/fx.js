/* ============================================================
   DEEPWINTER — visual effects: falling snow, floating combat
   numbers, and screen shake. All CPU-light and motion-aware.
   ============================================================ */
(function () {
  'use strict';

  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- falling snow ---------- */
  function initSnow() {
    const cv = document.getElementById('snow');
    if (!cv) return;
    const ctx = cv.getContext('2d');
    let w = 0, h = 0, flakes = [];

    function resize() {
      w = cv.width = window.innerWidth;
      h = cv.height = window.innerHeight;
      const count = Math.min(70, Math.round(w * h / 26000));
      flakes = [];
      for (let i = 0; i < count; i++) {
        flakes.push({
          x: Math.random() * w, y: Math.random() * h,
          r: Math.random() * 1.8 + 0.6,
          s: Math.random() * 0.5 + 0.2,       // fall speed
          d: Math.random() * Math.PI * 2,     // sway phase
          o: Math.random() * 0.4 + 0.25,      // opacity
        });
      }
    }
    window.addEventListener('resize', resize);
    resize();

    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(214,236,255,' + f.o + ')';
        ctx.fill();
        f.y += f.s;
        f.x += Math.sin(f.d) * 0.3;
        f.d += 0.01;
        if (f.y > h + 4) { f.y = -4; f.x = Math.random() * w; }
      }
    }

    if (reduce) { draw(); return; }        // one static frame, no loop
    (function loop() { draw(); requestAnimationFrame(loop); })();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initSnow);
  else initSnow();

  /* ---------- floating combat numbers ---------- */
  window.spawnFloatAt = function (el, text, cls, row) {
    const fx = document.getElementById('fx');
    if (!fx || !el) return;
    const r = el.getBoundingClientRect();
    const d = document.createElement('div');
    d.className = 'float ' + (cls || 'dmg');
    d.textContent = text;
    d.style.left = (r.left + r.width / 2 + (Math.random() * 24 - 12)) + 'px';
    d.style.top = (r.top + r.height * 0.42 + (row || 0) * 34) + 'px';
    fx.appendChild(d);
    setTimeout(() => d.remove(), 1000);
  };

  /* ---------- hit particles ---------- */
  window.spawnParticlesAt = function (el, color, n) {
    const fx = document.getElementById('fx');
    if (!fx || !el || reduce) return;
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height * 0.4;
    n = n || 6;
    for (let i = 0; i < n; i++) {
      const p = document.createElement('div');
      p.className = 'particle';
      const ang = Math.random() * Math.PI * 2, dist = 18 + Math.random() * 36;
      p.style.left = cx + 'px'; p.style.top = cy + 'px';
      p.style.background = color || '#ffffff';
      p.style.setProperty('--dx', (Math.cos(ang) * dist) + 'px');
      p.style.setProperty('--dy', (Math.sin(ang) * dist) + 'px');
      fx.appendChild(p);
      setTimeout(() => p.remove(), 520);
    }
  };

  /* ---------- screen shake ---------- */
  let shakeT = null;
  window.shakeScreen = function () {
    if (reduce) return;
    document.body.classList.add('shake');
    clearTimeout(shakeT);
    shakeT = setTimeout(() => document.body.classList.remove('shake'), 360);
  };
})();
