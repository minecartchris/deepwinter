/* ============================================================
   DEEPWINTER — auto-player / balance simulator (dev tool).
   Not part of normal play: it drives the real game functions
   with human-like heuristics so we can stress-test balance and
   catch crashes. Run from the browser console:
       simMany(200, { fresh: true })      // base difficulty
       simMany(100, { profile: 'mid' })   // some upgrades
   It stubs rendering/audio/saving and restores your real save
   afterwards, so running it never touches your progress.
   ============================================================ */

/* ---------- combat AI ---------- */
function _simPickTarget(def) {
  const live = livingIdx();
  if (def.target === 'attack' || def.type === 'attack') {
    return live.reduce((a, b) => (S.enemies[a].hp <= S.enemies[b].hp ? a : b)); // finish the weakest
  }
  return live.reduce((a, b) => (S.enemies[a].hp >= S.enemies[b].hp ? a : b));    // debuff the biggest
}
function _handIndexOf(pred) {
  for (let i = 0; i < S.hand.length; i++) { const d = CARDS[S.hand[i].id]; if (d && canPlay(S.hand[i]) && pred(d, S.hand[i], i)) return i; }
  return -1;
}
function _simPotions() {
  const big = S.node.type === 'boss' || S.node.type === 'elite';
  for (let i = RUN.potions.length - 1; i >= 0 && SCREEN === 'combat'; i--) {
    if (RUN.potions[i] === 'healing' ? S.player.hp < S.player.maxHp * 0.4 : big || S.player.hp < S.player.maxHp * 0.3) drinkPotion(i);
  }
}
function _simTurn() {
  let safety = 0;
  _simPotions();
  while (SCREEN === 'combat' && safety++ < 40) {
    const p = S.player;
    const inc = incomingDamage();
    const need = inc - p.block;                     // damage we'd still take
    const totalHp = S.enemies.reduce((t, e) => t + (e.hp > 0 ? e.hp : 0), 0);
    const canBurst = totalHp <= 12;                 // roughly killable this turn -> just attack

    // 1) block enough to cover a real incoming hit (unless we can just kill them)
    if (!canBurst && need > 6) {
      const bi = _handIndexOf(d => d.block && d.cost <= p.energy);
      if (bi >= 0) { playCard(bi, 0); continue; }
    }
    // 2) cheap utility: 0-cost draw/buff/debuff
    const ui = _handIndexOf(d => d.cost === 0 && d.type === 'skill' && !d.block && (!d.hpCost || p.hp > 25) && d.cost <= p.energy);
    if (ui >= 0) { const d = CARDS[S.hand[ui].id]; playCard(ui, d.target === 'enemy' ? _simPickTarget(d) : 0); continue; }
    // 3) attack the weakest living enemy
    const ai = _handIndexOf(d => d.type === 'attack' && d.cost <= p.energy);
    if (ai >= 0) { playCard(ai, _simPickTarget(CARDS[S.hand[ai].id])); continue; }
    // 4) otherwise play any remaining affordable skill (block/buff/heal)
    const si = _handIndexOf(d => d.cost <= p.energy);
    if (si >= 0) { const d = CARDS[S.hand[si].id]; playCard(si, d.target === 'enemy' ? _simPickTarget(d) : 0); continue; }
    break;                                           // nothing affordable
  }
  if (SCREEN === 'combat') endTurn();
}

/* ---------- map / reward / campfire / event choices ---------- */
function _simChooseNode(floor) {
  if (floor.length === 1) return 0;
  const hpFrac = RUN.hp / RUN.maxHp;
  if (hpFrac < 0.45) { const c = floor.findIndex(n => n.type === 'camp'); if (c >= 0) return c; }
  if (hpFrac > 0.7) { const e = floor.findIndex(n => n.type === 'elite'); if (e >= 0) return e; }
  if (RUN.ore >= traderPrice(35)) { const t = floor.findIndex(n => n.type === 'trader'); if (t >= 0) return t; }
  for (const t of ['treasure', 'battle', 'event', 'camp', 'trader']) {
    const i = floor.findIndex(n => n.type === t);
    if (i >= 0) return i;
  }
  return 0;
}
function _simReward() {
  if (REWARD.potion && RUN.potions.length < potionSlots()) takePotion();
  if (!canAddCard()) { skipReward(); return; }
  const ids = REWARD.ids;
  if (deckCount() >= 20 && Math.random() < 0.5) { skipReward(); return; }  // avoid over-diluting
  let pick = ids.findIndex(id => CARDS[id].type === 'attack');             // prefer consistent damage
  if (pick < 0) pick = ids.findIndex(id => CARDS[id].block);               // then block
  if (pick < 0) pick = 0;
  pickReward(pick);
}
function _simCamp() {
  if (RUN.hp < RUN.maxHp * 0.6) { campHeal(); return; }
  const i = RUN.deck.findIndex(c => !c.upg);
  if (i >= 0) campUpgrade(i); else campHeal();
}
function _simTrader() {
  if (RUN.hp < RUN.maxHp * 0.65) traderMeal();
  TRADER.stock.forEach((it, i) => { if (it.kind === 'potion' || CARDS[it.id].rarity !== 'common') traderBuy(i); });
  advanceFloor();
}
function _simEvent() { eventChoice(0); continueEvent(); }

/* ---------- one full run ---------- */
function simRun(maxDepth) {
  maxDepth = maxDepth || 8;
  const log = { depth: 1, floors: 0, turns: 0, won: false, died: false };
  newRun(1);
  let guard = 0;
  while (guard++ < 6000) {
    if (SCREEN === 'map') { log.floors++; chooseNode(_simChooseNode(RUN.map[RUN.floorIndex])); }
    else if (SCREEN === 'combat') { log.turns++; _simTurn(); }
    else if (SCREEN === 'reward') _simReward();
    else if (SCREEN === 'camp') _simCamp();
    else if (SCREEN === 'event') _simEvent();
    else if (SCREEN === 'trader') _simTrader();
    else if (SCREEN === 'victory') { log.won = true; log.depth = RUN.depth; if (RUN.depth >= maxDepth) break; descendAgain(RUN.prizes[0]); }
    else if (SCREEN === 'over') { log.died = true; log.depth = RUN.depth; break; }
    else break;
  }
  if (RUN) log.depth = RUN.depth;
  return log;
}

/* ---------- many runs, aggregated ---------- */
function simMany(n, opts) {
  n = n || 100; opts = opts || {};
  const saved = JSON.stringify(META);
  const keep = { render: window.render, spawn: window.spawnFloatAt, shake: window.shakeScreen, sfx: window.sfx, save: window.saveMeta };
  window.render = function () {};
  window.spawnFloatAt = null; window.shakeScreen = null; window.sfx = null;
  window.saveMeta = function () {};
  const results = [];
  try {
    for (let k = 0; k < n; k++) {
      META = JSON.parse(saved);
      META.deck = starterDeck();
      META.miners = 0; META.shaft = 0; META.lantern = 0; META.satchel = 0; META.forgeBought = 0; META.relics = []; META.surface = [];
      if (opts.profile === 'mid') { META.lantern = 2; META.relics = ['ember_core']; META.deck.push({ id: 'heavy_pick', upg: false }, { id: 'iron_brace', upg: false }); }
      if (opts.profile === 'strong') { META.lantern = 4; META.relics = ['ember_core', 'whetstone', 'thick_hide']; ['heavy_pick', 'bash', 'iron_brace', 'sharpen', 'siphon'].forEach(id => META.deck.push({ id, upg: false })); }
      if (opts.add) opts.add.forEach(id => META.deck.push({ id: id, upg: false }));   // try a build
      results.push(simRun(opts.maxDepth || 8));
    }
  } finally {
    window.render = keep.render; window.spawnFloatAt = keep.spawn; window.shakeScreen = keep.shake; window.sfx = keep.sfx; window.saveMeta = keep.save;
    META = JSON.parse(saved);
    SCREEN = 'title'; RUN = null; S = null;
    try { render(); } catch (e) {}
  }
  const depths = results.map(r => r.depth);
  const hist = {};
  depths.forEach(d => { hist[d] = (hist[d] || 0) + 1; });
  return {
    n,
    profile: opts.profile || 'fresh',
    clearedDepth1: results.filter(r => r.depth >= 1 && (r.won || r.depth > 1)).length,
    bossWinsSomewhere: results.filter(r => r.won).length,
    avgDepth: +(depths.reduce((a, b) => a + b, 0) / n).toFixed(2),
    maxDepth: Math.max.apply(null, depths),
    depthHistogram: hist,
    avgTurns: +(results.reduce((a, b) => a + b.turns, 0) / n).toFixed(1),
    avgFloors: +(results.reduce((a, b) => a + b.floors, 0) / n).toFixed(1),
  };
}
