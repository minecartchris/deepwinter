/* ============================================================
   DEEPWINTER — the Surface: a walkable snowy clearing above the
   mine. Roam with WASD/arrows, walk into the Mine Shaft to
   descend, visit the Workshop to buy upgrades, and press B to
   build — place decorations and make the place yours. Saved.
   (Shares global scope with game.js: META, idleRate, startRun,
   openWorkshop, saveMeta, offlineGain are all reachable here.)
   ============================================================ */
(function () {
  'use strict';

  const SPEED = 2.7;
  const RANGE = 74;            // interaction distance
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* placeable decorations — cosmetic, full refund on remove */
  const DECOR = {
    lantern: { label: 'Lantern', cost: 10, w: 30, h: 44, solid: false, bonus: { idle: 0.08 } },
    torch:   { label: 'Torch',   cost: 6,  w: 30, h: 42, solid: false, bonus: { idle: 0.06 } },
    crate:   { label: 'Crate',   cost: 7,  w: 38, h: 38, solid: true,  bonus: { idle: 0.04 } },
    tree:    { label: 'Pine',    cost: 8,  w: 46, h: 46, solid: true,  bonus: { idle: 0.03 } },
    igloo:   { label: 'Igloo',   cost: 28, w: 62, h: 52, solid: true,  bonus: { hp: 4 } },
    snowman: { label: 'Snowman', cost: 12, w: 44, h: 46, solid: true,  bonus: { hp: 2 } },
    rock:    { label: 'Rock',    cost: 5,  w: 42, h: 38, solid: true },
    flag:    { label: 'Flag',    cost: 6,  w: 30, h: 42, solid: false },
    bush:    { label: 'Shrub',   cost: 4,  w: 36, h: 32, solid: false },
    sign:    { label: 'Sign',    cost: 6,  w: 34, h: 40, solid: false },
  };

  window.DECOR = DECOR;        // the wiki generator reads this

  /* total bonus of a kind ('idle' as a fraction, 'hp' flat) from everything placed */
  window.surfaceBonus = function (kind) {
    let b = 0;
    (META.surface || []).forEach(p => { const d = DECOR[p.t]; if (d && d.bonus && d.bonus[kind]) b += d.bonus[kind]; });
    if (kind === 'idle') return Math.min(b, 1.5);   // cap at +150%
    if (kind === 'hp') return Math.min(b, 60);
    return b;
  };
  function bonusLabel(d) {
    if (!d.bonus) return '';
    if (d.bonus.idle) return `<span class="pb idle">+${Math.round(d.bonus.idle * 100)}% Ore</span>`;
    if (d.bonus.hp) return `<span class="pb hp">+${d.bonus.hp} HP</span>`;
    return '';
  }
  function runMaxHp() { return 58 + 8 * META.lantern + window.surfaceBonus('hp'); }
  function rateText() { return META.deepest > 0 ? (idleRate() * 60).toFixed(1) + ' Ore a minute' : 'Descend to start earning'; }
  function refreshMeta() {
    const h = document.getElementById('surfHp'); if (h) h.textContent = runMaxHp();
    const r = document.getElementById('surfRate'); if (r) r.textContent = rateText();
  }

  /* module state */
  let on = false, raf = null;
  let W = 900, H = 520;
  let player = { x: 450, y: 380 };
  let playerEl = null, world = null, wrap = null, promptEl = null;
  let anchors = [];            // mine + workshop (fixed, solid, interactive)
  let solids = [];             // collision rects (centre + half-extents)
  let curInteract = null;      // {kind, x, y, label} currently in range
  let keys = {};
  let buildMode = false, placing = null, removeMode = false;
  let bob = 0;

  /* ---------- lifecycle ---------- */
  window.startSurface = function () {
    stopSurface();
    on = true;
    buildMode = false; placing = null; removeMode = false;
    if (!Array.isArray(META.surface)) META.surface = [];
    buildShell();
    layoutAnchors();
    player = { x: W / 2, y: H * 0.72 };
    renderBuildings();
    bindKeys();
    loop();
  };
  window.stopSurface = function () {
    on = false;
    if (raf) cancelAnimationFrame(raf), raf = null;
    unbindKeys();
  };

  /* ---------- build the DOM shell ---------- */
  function buildShell() {
    const off = (typeof offlineGain !== 'undefined' && offlineGain > 0)
      ? `<div class="offline surf-offline">The mine dug up <b>${ore(offlineGain)}</b> Ore while you were away.</div>` : '';
    const palette = Object.keys(DECOR).map(t => {
      const d = DECOR[t];
      return `<button class="pal-item" data-decor="${t}"><span class="pe">${figure('d_' + t)}</span><span class="pl">${d.label}</span><span class="pc">${ore(d.cost)}</span>${bonusLabel(d)}</button>`;
    }).join('');

    document.getElementById('app').innerHTML = `
      <div class="surface-hud">
        <div class="ore-big surf-ore">${glyph('ore', 'gold')} <span id="oreCount">${Math.floor(META.ore)}</span></div>
        <div class="surf-meta"><span class="stat">${glyph('stairs', 'steel')} Depth ${META.deepest}</span><span class="stat">${glyph('heart', 'red')} <span id="surfHp">${runMaxHp()}</span> HP</span><span class="stat">${glyph('gear', 'cream')} <span id="surfRate">${rateText()}</span></span></div>
        <div class="surf-controls"><kbd>WASD</kbd> move <kbd>E</kbd> enter <kbd>B</kbd> build</div>
      </div>
      ${off}
      <div class="surface-wrap" id="surfWrap">
        <div class="surface-world" id="surfWorld"></div>
        <div class="prompt" id="surfPrompt" hidden></div>
        <div class="build-bar" id="buildBar" hidden>
          <div class="pal-head">Pick something, then click the snow to place it.</div>
          <div class="pal-items">${palette}</div>
          <div class="pal-foot">
            <button class="btn ghost pal-remove" id="palRemove">Remove</button>
            <button class="btn ghost" id="palDone">Done</button>
          </div>
        </div>
      </div>
      <div class="center">
        <button class="btn ghost" onclick="openWorkshop()">Workshop</button>
        <button class="btn ghost" onclick="openDeck()">Deck</button>
        <button class="btn ghost" onclick="openHelp()">Help</button>
        <a class="btn ghost" href="https://github.com/minecartchris/deepwinter/wiki" target="_blank" rel="noopener">Wiki</a>
        <button class="btn ghost" onclick="toTitle()">Title screen</button>
      </div>
    `;

    wrap = document.getElementById('surfWrap');
    world = document.getElementById('surfWorld');
    promptEl = document.getElementById('surfPrompt');
    W = Math.max(320, wrap.clientWidth);
    H = Math.min(560, Math.max(380, Math.round(W * 0.56)));
    world.style.height = H + 'px';

    // build-mode controls
    wrap.querySelectorAll('.pal-item').forEach(b => {
      b.addEventListener('click', () => { placing = b.getAttribute('data-decor'); removeMode = false; syncPalette(); });
    });
    document.getElementById('palRemove').addEventListener('click', () => { removeMode = !removeMode; placing = null; syncPalette(); });
    document.getElementById('palDone').addEventListener('click', () => toggleBuild(false));
    world.addEventListener('click', onWorldClick);
  }

  function layoutAnchors() {
    anchors = [
      { kind: 'mine', label: 'Mine Shaft', sub: 'Descend', x: W * 0.5, y: H * 0.26, w: 92, h: 84, solid: true },
      { kind: 'shop', label: 'Workshop', sub: 'Upgrades', x: W * 0.17, y: H * 0.5, w: 84, h: 78, solid: true },
    ];
  }

  /* ---------- render buildings (only when placements change) ---------- */
  function renderBuildings() {
    const parts = [];
    anchors.forEach(a => {
      parts.push(`<div class="building anchor anchor-${a.kind}" style="left:${a.x}px;top:${a.y}px">
        <div class="bart" style="width:${a.w * 1.5}px">${figure(a.kind)}</div>
        <div class="blabel">${a.label}</div></div>`);
    });
    META.surface.forEach((p, i) => {
      const d = DECOR[p.t]; if (!d) return;
      parts.push(`<div class="building decor ${removeMode ? 'removable' : ''}" data-i="${i}" style="left:${p.x}px;top:${p.y}px">
        <div class="bart" style="width:${d.w * 1.25}px">${figure('d_' + p.t)}</div></div>`);
    });
    parts.push(`<div class="splayer" id="splayer"><div class="pe-fig">${figure('miner')}</div><div class="pe-shadow"></div></div>`);
    world.innerHTML = parts.join('');
    playerEl = document.getElementById('splayer');
    placePlayer();

    // rebuild collision rects
    solids = [];
    anchors.forEach(a => { if (a.solid) solids.push({ x: a.x, y: a.y + a.h * 0.18, hw: a.w * 0.42, hh: a.h * 0.30 }); });
    META.surface.forEach(p => { const d = DECOR[p.t]; if (d && d.solid) solids.push({ x: p.x, y: p.y + d.h * 0.18, hw: d.w * 0.42, hh: d.h * 0.28 }); });
  }

  function placePlayer() {
    if (!playerEl) return;
    playerEl.style.left = player.x + 'px';
    playerEl.style.top = player.y + 'px';
    const b = reduce ? 0 : Math.sin(bob) * 2;
    playerEl.querySelector('.pe-fig').style.transform = `translateY(${b}px)`;
  }

  /* ---------- the loop ---------- */
  function loop() {
    if (!on) return;
    if (!shopOpen) {
      let dx = 0, dy = 0;
      if (keys['arrowleft'] || keys['a']) dx -= 1;
      if (keys['arrowright'] || keys['d']) dx += 1;
      if (keys['arrowup'] || keys['w']) dy -= 1;
      if (keys['arrowdown'] || keys['s']) dy += 1;
      if (dx || dy) {
        const m = (dx && dy) ? 0.7071 : 1;
        moveBy(dx * SPEED * m, dy * SPEED * m);
        bob += 0.25;
      }
      updateInteract();
    }
    placePlayer();
    raf = requestAnimationFrame(loop);
  }

  function moveBy(dx, dy) {
    const pad = 13;
    let nx = clamp(player.x + dx, 16, W - 16);
    if (!hits(nx, player.y, pad)) player.x = nx;
    let ny = clamp(player.y + dy, 24, H - 10);
    if (!hits(player.x, ny, pad)) player.y = ny;
  }
  function hits(x, y, pad) {
    for (const s of solids) {
      if (Math.abs(x - s.x) < s.hw + pad && Math.abs(y - s.y) < s.hh + pad) return true;
    }
    return false;
  }

  function updateInteract() {
    let best = null, bd = RANGE;
    for (const a of anchors) {
      const d = Math.hypot(player.x - a.x, player.y - a.y);
      if (d < bd) { bd = d; best = a; }
    }
    curInteract = best;
    if (best && !buildMode) {
      promptEl.hidden = false;
      promptEl.innerHTML = `<kbd>E</kbd> ${best.sub}`;
      promptEl.style.left = best.x + 'px';
      promptEl.style.top = (best.y - best.h * 0.75) + 'px';
    } else {
      promptEl.hidden = true;
    }
  }

  /* ---------- interaction ---------- */
  function interact() {
    if (!curInteract) return;
    if (curInteract.kind === 'mine') startRun();
    else if (curInteract.kind === 'shop') openWorkshop();
  }

  /* ---------- build mode ---------- */
  function toggleBuild(force) {
    buildMode = (typeof force === 'boolean') ? force : !buildMode;
    if (!buildMode) { placing = null; removeMode = false; }
    document.getElementById('buildBar').hidden = !buildMode;
    wrap.classList.toggle('building-on', buildMode);
    syncPalette();
    renderBuildings();
  }
  function syncPalette() {
    const bar = document.getElementById('buildBar'); if (!bar) return;
    bar.querySelectorAll('.pal-item').forEach(b => b.classList.toggle('sel', b.getAttribute('data-decor') === placing));
    const rm = document.getElementById('palRemove'); if (rm) rm.classList.toggle('sel', removeMode);
    renderBuildings();
  }
  function onWorldClick(e) {
    if (!buildMode) return;
    const r = world.getBoundingClientRect();
    const x = clamp(e.clientX - r.left, 20, W - 20);
    const y = clamp(e.clientY - r.top, 20, H - 20);
    if (removeMode) {
      const el = e.target.closest('.decor');
      if (el) {
        const i = +el.getAttribute('data-i');
        const p = META.surface[i];
        if (p && DECOR[p.t]) { META.ore += DECOR[p.t].cost; META.surface.splice(i, 1); saveMeta(); updateOre(); refreshMeta(); renderBuildings(); if (window.sfx) sfx.remove(); }
      }
      return;
    }
    if (!placing) return;
    const d = DECOR[placing];
    if (META.ore < d.cost) { flashOre(); return; }
    META.ore -= d.cost; META.surface.push({ t: placing, x: Math.round(x), y: Math.round(y) });
    saveMeta(); updateOre(); refreshMeta(); renderBuildings(); if (window.sfx) sfx.place();
  }

  function updateOre() { const el = document.getElementById('oreCount'); if (el) el.textContent = Math.floor(META.ore); }
  function flashOre() { const el = document.querySelector('.surf-ore'); if (!el) return; el.classList.remove('nope'); void el.offsetWidth; el.classList.add('nope'); }

  /* ---------- keys ---------- */
  function kd(e) {
    if (!on) return;
    const k = e.key.toLowerCase();
    if (shopOpen) { if (k === 'escape') closeWorkshop(); return; }
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].indexOf(k) !== -1) e.preventDefault();
    if (k === 'e' || k === ' ' || k === 'enter') { interact(); return; }
    if (k === 'b') { toggleBuild(); return; }
    if (k === 'escape' && buildMode) { toggleBuild(false); return; }
    keys[k] = true;
  }
  function ku(e) { keys[e.key.toLowerCase()] = false; }
  function bindKeys() { window.addEventListener('keydown', kd); window.addEventListener('keyup', ku); keys = {}; }
  function unbindKeys() { window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); keys = {}; }

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
})();
