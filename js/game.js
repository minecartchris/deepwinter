/* ============================================================
   DEEPWINTER — game engine + UI  (Milestones 1 & 2)
   Plain JS, no build step. Runs from file:// in any browser.
   ============================================================ */

'use strict';

/* ---------- global state ---------- */
let META;                 // persistent: { ore, deepest }
let RUN = null;           // current run: deck, hp, map, ore, depth...
let S = null;             // current combat state
let SCREEN = 'title';
let pending = null;       // hand index awaiting an enemy target
let REWARD = null;        // { ids:[...], treasure:bool }
let EVT = null, evtResult = null, campMode = 'choose';
let pendingFx = [];      // queued floating numbers, flushed after each render

const app = () => document.getElementById('app');

/* queue a floating number; flushed once the DOM is rendered */
function pushFx(f) { pendingFx.push(f); }
const FX_COLOR = { dmg: '#ffd7c8', big: '#ff8a7a', poison: '#9fe08a', chill: '#bfe8ff', heal: '#8ff0b5', vuln: '#ffb579', weak: '#c3a9ff', leech: '#ff7f9f' };
function flushFx() {
  if (!window.spawnFloatAt) { pendingFx = []; return; }
  const stacked = {};                  // several numbers on one target sit above each other
  pendingFx.forEach(f => {
    const who = f.player ? 'p' : f.ei; stacked[who] = (stacked[who] || 0) + 1;
    const el = f.player ? document.getElementById('playerCard') : document.querySelector('[data-ei="' + f.ei + '"]');
    if (!el) return;
    spawnFloatAt(el, f.text, f.cls, stacked[who] - 1);
    if (!f.player && window.spawnParticlesAt && (f.cls === 'dmg' || f.cls === 'big' || f.cls === 'poison' || f.cls === 'leech')) {
      spawnParticlesAt(el, FX_COLOR[f.cls] || '#fff', f.cls === 'big' ? 10 : 6);
    }
  });
  pendingFx = [];
}

/* ---------- small utilities ---------- */
function rint(n) { return Math.floor(Math.random() * n); }
function pick(arr) { return arr[rint(arr.length)]; }
function shuffle(a) {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = rint(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
function esc(s) { return String(s).replace(/</g, '&lt;'); }

/* ---------- save / load ---------- */
function defaultMeta() {
  return { ore: 0, deepest: 0, lastSeen: Date.now(), miners: 0, shaft: 0, lantern: 0, satchel: 0, forgeBought: 0, relics: [], surface: [], stats: defaultStats() };
}
function defaultStats() { return { runsWon: 0, runsLost: 0, foesSlain: 0, cardsPlayed: 0 }; }
function saveMeta() {
  META.lastSeen = Date.now();
  try { localStorage.setItem('deepwinter_meta', JSON.stringify(META)); } catch (e) {}
}
function loadMeta() {
  META = defaultMeta();
  try {
    const raw = localStorage.getItem('deepwinter_meta');
    if (raw) {
      const m = JSON.parse(raw);
      if (m && typeof m.ore === 'number') META = Object.assign(defaultMeta(), m);
    }
  } catch (e) {}
  // make sure fields exist even on older saves
  if (!Array.isArray(META.relics)) META.relics = [];
  if (!Array.isArray(META.surface)) META.surface = [];
  if (typeof META.satchel !== 'number') META.satchel = 0;
  // the deck now persists between runs; build it once, migrating old forged cards
  if (!Array.isArray(META.deck)) {
    META.deck = starterDeck();
    if (Array.isArray(META.forged)) META.forged.forEach(id => { if (CARDS[id]) META.deck.push({ id: id, upg: false }); });
  }
  if (typeof META.forgeBought !== 'number') META.forgeBought = Array.isArray(META.forged) ? META.forged.length : 0;
  META.stats = Object.assign(defaultStats(), META.stats || {});
  delete META.forged;
}

/* ============================================================
   COMBAT EFFECT HELPERS  (called by card .play functions)
   ============================================================ */
function livingIdx() {
  const out = [];
  S.enemies.forEach((e, i) => { if (e.hp > 0) out.push(i); });
  return out;
}
/* attack damage from the player, factoring Might (+flat), Weak (×0.75) and the target's Vulnerable (×1.5) */
function fxDamage(ti, n) {
  const e = S.enemies[ti];
  if (!e || e.hp <= 0) return;
  let dmg = n + (S.player.might || 0);
  if (S.player.weak > 0) dmg = Math.floor(dmg * 0.75);
  if (S.powderHit) dmg = Math.floor(dmg * 1.5);     // Black Powder
  if (e.vuln > 0) dmg = Math.ceil(dmg * 1.5);
  dmg = Math.max(0, dmg);
  if (e.block > 0) { const a = Math.min(e.block, dmg); e.block -= a; dmg -= a; }
  e.hp = Math.max(0, e.hp - dmg);
  markDead(e);
  if (dmg > 0) { pushFx({ ei: ti, text: '-' + dmg, cls: dmg >= 14 ? 'big' : 'dmg' }); e._flash = true; if (window.sfx) sfx.hit(); }
  else if (n > 0) { pushFx({ ei: ti, text: 'Blocked', cls: 'chill' }); if (window.sfx) sfx.block(); }
}
function fxDamageAll(n, chill) {
  livingIdx().forEach(i => { fxDamage(i, n); if (chill) fxChill(i, chill); });
}
function fxBlock(n) { S.player.block += n; if (window.sfx) sfx.block(); }
function fxChill(ti, n) {
  const e = S.enemies[ti];
  if (e && e.hp > 0) { e.chill += n; pushFx({ ei: ti, text: 'Chill +' + n, cls: 'chill' }); }
}
function fxPoison(ti, n) {
  const e = S.enemies[ti];
  if (e && e.hp > 0) { e.poison = (e.poison || 0) + n; pushFx({ ei: ti, text: 'Poison +' + n, cls: 'poison' }); }
}
function fxLeech(ti, n) {
  const e = S.enemies[ti];
  if (e && e.hp > 0) { e.leech = (e.leech || 0) + n; pushFx({ ei: ti, text: 'Leech +' + n, cls: 'leech' }); }
}
function fxVuln(ti, n) {
  const e = S.enemies[ti];
  if (e && e.hp > 0) { e.vuln = (e.vuln || 0) + n; pushFx({ ei: ti, text: 'Vulnerable +' + n, cls: 'vuln' }); }
}
function fxWeaken(ti, n) {
  const e = S.enemies[ti];
  if (e && e.hp > 0) { e.weak = (e.weak || 0) + n; pushFx({ ei: ti, text: 'Weak +' + n, cls: 'weak' }); }
}
function fxMight(n) { S.player.might = (S.player.might || 0) + n; pushFx({ player: true, text: 'Might +' + n, cls: 'heal' }); }
function fxRegen(n) { S.player.regen = (S.player.regen || 0) + n; pushFx({ player: true, text: 'Regen +' + n, cls: 'heal' }); }
function fxDraw(n) { drawCards(n); }
function fxHeal(n) {
  const before = S.player.hp;
  S.player.hp = Math.min(S.player.maxHp, S.player.hp + n);
  const g = S.player.hp - before;
  if (g > 0) pushFx({ player: true, text: '+' + g, cls: 'heal' });
}
function fxEnergy(n) { S.player.energy += n; }
function fxLoseHp(n) {
  const lost = Math.min(n, S.player.hp - 1);
  S.player.hp -= lost; S._phurt = true;
  if (lost > 0) pushFx({ player: true, text: '-' + lost, cls: 'dmg' });
}
function fxThorns(n) { S.player.thorns += n; pushFx({ player: true, text: 'Thorns +' + n, cls: 'vuln' }); }
/* everything the Leech would still have done, right now */
function fxFeast(ti) {
  const e = S.enemies[ti];
  if (!e || !(e.leech > 0)) return;
  const all = e.leech * (e.leech + 1) / 2;
  e.leech = 0;
  fxHeal(bite(e, all, 'leech'));
}
function snowballDamage(inst) {
  const grown = S && SCREEN === 'combat' ? S.snowballs : 0;
  return inst.upg ? 4 + 3 * grown : 2 + 2 * grown;
}

/* ============================================================
   EVENT EFFECT HELPERS  (act on the current RUN)
   ============================================================ */
function evtDamage(n) { RUN.hp = Math.max(1, RUN.hp - n); }
function evtHeal(n) { RUN.hp = Math.min(RUN.maxHp, RUN.hp + n); }
function evtMaxHp(n) { RUN.maxHp += n; RUN.hp += n; }
function evtOre(n) { const g = Math.round(n * runMult()); RUN.ore += g; return g; }
function evtAddCard() {
  if (!canAddCard()) { return `Your satchel is full — you sell it for ${evtOre(22)} Ore instead.`; }
  const id = pick(REWARD_POOL);
  RUN.deck.push({ id: id, upg: false }); saveMeta();
  return `You found a ${CARDS[id].name} and tucked it into your deck.`;
}

/* ============================================================
   RUN / META LIFECYCLE
   ============================================================ */
function runMult() { return Math.pow(1.5, RUN.depth - 1); }     // ore scaling
function foeMult() { return 1 + 0.35 * (RUN.depth - 1); }        // enemy hp/dmg scaling

function starterDeck() {
  const d = [];
  for (let i = 0; i < 5; i++) d.push({ id: 'pick_swing', upg: false });
  for (let i = 0; i < 4; i++) d.push({ id: 'brace', upg: false });
  d.push({ id: 'dynamite', upg: false });
  return d;
}

/* the deck persists in META and grows up to an upgradeable cap */
function deckCap() { return 14 + 3 * (META.satchel || 0); }
function deckCount() { return META.deck.length; }
function canAddCard() { return META.deck.length < deckCap(); }

function newRun(depth, carry) {
  RUN = {
    depth: depth,
    maxHp: 0, hp: 0,
    ore: 0,
    deck: META.deck,          // the persistent deck carries between runs
    boons: carry ? carry.boons : [],       // boss prizes and potions come along when you go deeper
    potions: carry ? carry.potions : [],
    map: null,
    floorIndex: 0,
    currentNode: null,
    chosenPath: {},
  };
  RUN.maxHp = RUN.hp = 58 + 8 * META.lantern + surfBonus('hp') + (hasRelic('ration') ? 12 : 0) + (hasRelic('bear_heart') ? 30 : 0);
  RUN.map = generateMap();
  // reinforce shaft: skip the first floors on the opening descent
  if (depth === 1 && META.shaft > 0) {
    RUN.floorIndex = Math.min(META.shaft, RUN.map.length - 2);
  }
  SCREEN = 'map';
  pending = null;
  render();
}

function victory() {
  META.ore += RUN.ore;
  META.deepest = Math.max(META.deepest, RUN.depth);
  META.stats.runsWon++;
  RUN.prizes = shuffle(Object.keys(BOONS).filter(id => !hasRelic(id))).slice(0, 3);
  saveMeta();
  if (window.sfx) sfx.win();
  SCREEN = 'victory';
  render();
}
function loseRun() {
  META.ore += RUN.ore;                 // generous: you keep everything you banked
  META.deepest = Math.max(META.deepest, RUN.depth);
  META.stats.runsLost++;
  saveMeta();
  if (window.sfx) sfx.lose();
  SCREEN = 'over';
  render();
}

/* ============================================================
   THE MINE (idle) + THE SHAFT (upgrades)
   ============================================================ */
/* owned for good (Workshop) or for this run (boss prize) */
function hasRelic(id) { return META.relics.indexOf(id) !== -1 || !!(RUN && RUN.boons.indexOf(id) !== -1); }
function forgedCount() { return META.forgeBought || 0; }

/* idle Ore per second = base x deepest depth x miner multiplier */
function minerMult() { return 1 + 0.5 * META.miners; }
function surfBonus(kind) { return (window.surfaceBonus ? surfaceBonus(kind) : 0); }
function idleRate() { return 0.05 * (META.deepest || 0) * minerMult() * (1 + surfBonus('idle')); }

/* upgrade definitions (cost + effect scale by current level) */
const UPG = {
  miners: {
    name: 'Hire Miners', icon: 'pick', max: 10,
    desc: l => `Idle rate ×${(1 + 0.5 * l).toFixed(1)} → <b>×${(1 + 0.5 * (l + 1)).toFixed(1)}</b>`,
    cost: l => Math.round(100 * Math.pow(1.6, l)),
  },
  shaft: {
    name: 'Reinforce Shaft', icon: 'ladder', max: 5,
    desc: l => `Start runs <b>${l + 1}</b> floor(s) deeper (now ${l})`,
    cost: l => Math.round(150 * Math.pow(1.9, l)),
  },
  lantern: {
    name: 'Deepen Lantern', icon: 'lantern', max: 12,
    desc: l => `Max HP ${58 + 8 * l} → <b>${58 + 8 * (l + 1)}</b>`,
    cost: l => Math.round(120 * Math.pow(1.5, l)),
  },
  satchel: {
    name: 'Bigger Satchel', icon: 'satchel', max: 10,
    desc: l => `Card limit ${14 + 3 * l} → <b>${14 + 3 * (l + 1)}</b>`,
    cost: l => Math.round(130 * Math.pow(1.7, l)),
  },
};
function ore(n) { return glyph('ore', 'gold') + ' ' + Math.floor(n); }   // an Ore amount with its icon
function forgeCost() { return Math.round(80 * Math.pow(1.35, forgedCount())); }

function buyUpg(key) {
  const u = UPG[key]; const lvl = META[key] || 0;
  if (lvl >= u.max) return;
  const c = u.cost(lvl);
  if (META.ore < c) return;
  META.ore -= c; META[key] = lvl + 1; if (window.sfx) sfx.buy(); saveMeta(); refreshShop();
}
function buyForge(id) {
  if (!canAddCard()) return;
  const c = forgeCost();
  if (META.ore < c) return;
  META.ore -= c; META.deck.push({ id: id, upg: false }); META.forgeBought++; shopView = 'shop';
  if (window.sfx) sfx.buy(); saveMeta(); refreshShop();
}
function buyRelic(id) {
  if (hasRelic(id)) return;
  const c = RELICS[id].cost;
  if (META.ore < c) return;
  META.ore -= c; META.relics.push(id); if (window.sfx) sfx.buy(); saveMeta(); refreshShop();
}

/* offline earnings since last save, capped at 8h */
let offlineGain = 0;
function applyOffline() {
  const now = Date.now();
  if (META.lastSeen) {
    const dt = Math.min((now - META.lastSeen) / 1000, 8 * 3600);
    const g = idleRate() * dt;
    if (g >= 1) { META.ore += g; offlineGain = Math.floor(g); }
  }
  META.lastSeen = now;
}

/* live ticking while on the hub */
let idleTimer = null;
function startIdle() {
  if (idleTimer) clearInterval(idleTimer);
  let acc = 0;
  idleTimer = setInterval(() => {
    if (SCREEN !== 'hub') return;
    META.ore += idleRate() * 0.5;      // tick every 500ms
    const el = document.getElementById('oreCount');
    if (el) el.textContent = Math.floor(META.ore);
    acc += 0.5;
    if (acc >= 10) { acc = 0; saveMeta(); }   // autosave every 10s
  }, 500);
}

function gotoHub() {
  offlineGain = 0;
  applyOffline();
  SCREEN = 'hub';
  render();
}

/* ============================================================
   MAP GENERATION
   ============================================================ */
const NODE_ICON = { battle: 'sword', elite: 'skull', camp: 'flame', treasure: 'gem', event: 'unknown', trader: 'coin', boss: 'crown' };
const NODE_NAME = { battle: 'Vein', elite: 'Deep Vein', camp: 'Campfire', treasure: 'Pocket', event: 'Unknown', trader: 'Trader', boss: 'Boss' };

function generateMap() {
  const FLOORS = 9;                     // 0..7 choices, 8 = boss
  const m = [];
  for (let f = 0; f < FLOORS - 1; f++) {
    const count = f === 0 ? 1 : (Math.random() < 0.5 ? 2 : 3);
    const floor = [];
    for (let k = 0; k < count; k++) floor.push(makeNode(f));
    // guarantee at least one fight after floor 0
    if (f > 0 && !floor.some(n => n.type === 'battle' || n.type === 'elite')) {
      floor[0] = makeNode(f, 'battle');
    }
    m.push(floor);
  }
  // every depth has at least one trader, never in place of a floor's only fight
  if (!m.some(fl => fl.some(n => n.type === 'trader'))) {
    const fl = m[3 + rint(4)], t = makeNode(0, 'trader');
    if (fl.length < 3) fl.push(t); else fl[1 + rint(2)] = t;
    if (!fl.some(n => n.type === 'battle' || n.type === 'elite')) fl[0] = makeNode(3, 'battle');
  }
  m.push([makeBossNode()]);
  return m;
}
function makeNode(f, forceType) {
  const type = forceType || weightedType(ROOM_WEIGHTS(f));
  const node = { type: type, ore: 0 };
  if (type === 'battle') { node.encounter = pick(ENCOUNTERS.battle); node.ore = Math.round(12 * runMult()); }
  else if (type === 'elite') { node.encounter = pick(ENCOUNTERS.elite); node.ore = Math.round(26 * runMult()); }
  else if (type === 'treasure') { node.ore = Math.round(28 * runMult()); }
  return node;
}
function makeBossNode() {
  const bosses = ENCOUNTERS.boss;
  const enc = bosses[(RUN.depth - 1) % bosses.length];   // bosses rotate as you descend
  return { type: 'boss', encounter: enc, ore: Math.round(60 * runMult()) };
}
function weightedType(weights) {
  const total = weights.reduce((s, w) => s + w[1], 0);
  let r = Math.random() * total;
  for (const [t, w] of weights) { if ((r -= w) < 0) return t; }
  return 'battle';
}

/* ============================================================
   MAP NAVIGATION
   ============================================================ */
function chooseNode(idx) {
  if (SCREEN !== 'map') return;
  const node = RUN.map[RUN.floorIndex][idx];
  RUN.currentNode = node;
  RUN.chosenPath[RUN.floorIndex] = idx;
  switch (node.type) {
    case 'battle':
    case 'elite':
    case 'boss':
      startCombat(node);
      break;
    case 'treasure':
      RUN.ore += node.ore;
      showReward(true);
      break;
    case 'camp':
      campMode = 'choose';
      SCREEN = 'camp';
      render();
      break;
    case 'trader':
      openTrader();
      break;
    case 'event':
      EVT = pick(EVENTS);
      evtResult = null;
      SCREEN = 'event';
      render();
      break;
  }
}
function advanceFloor() {
  RUN.floorIndex++;
  SCREEN = 'map';
  pending = null;
  render();
}

/* ============================================================
   COMBAT
   ============================================================ */
function startCombat(node) {
  // enemies scale with depth, and ramp up a little across a run's floors
  const mult = foeMult() * (1 + 0.02 * RUN.floorIndex);
  const enemies = node.encounter.map(key => {
    const base = ENEMIES[key];
    const hp = Math.round(base.hp * mult);
    return { key, name: base.name, emoji: base.emoji, hp, maxHp: hp, block: 0, chill: 0, poison: 0, leech: 0, might: 0, weak: 0, vuln: 0, _t: 0, intent: null };
  });
  const maxEnergy = 3 + (hasRelic('miners_grit') ? 1 : 0) + (hasRelic('full_lamp') ? 1 : 0);
  S = {
    player: { hp: RUN.hp, maxHp: RUN.maxHp, block: 0, energy: maxEnergy, maxEnergy: maxEnergy, might: 0, weak: 0, vuln: 0, regen: 0, thorns: 0, echo: 0 },
    enemies,
    drawPile: shuffle(RUN.deck),
    hand: [], discard: [], exhaust: [],
    depthMult: mult,
    node, turnNo: 0, snowballs: 0,
  };
  if (hasRelic('whetstone')) S.player.might += 1;               // relic: start with +1 Might
  if (hasRelic('field_kit')) fxHeal(5);                         // relic: heal at combat start
  if (hasRelic('cold_iron')) livingIdx().forEach(ti => { S.enemies[ti].vuln += 1; });
  if (hasRelic('frozen_crown')) S.enemies.forEach(e => { e.chill += 3; });
  if (hasRelic('root_heart')) S.enemies.forEach(e => { e.leech += 3; });
  if (hasRelic('cursed_pick')) { S.player.might += 3; S.player.vuln += 2; }
  if (hasRelic('thorn_crown')) S.player.thorns += 4;
  if (hasRelic('echo_stone')) S.player.echo += 1;
  pending = null;
  newRound();          // set first intents
  startPlayerTurn();   // energy + draw
  if (hasRelic('ember_core')) S.player.block += 4;             // relic: start with block
  SCREEN = 'combat';
  render();
}

function effAtk(e) {   // one hit from an enemy: its attack plus Might, then Weak
  const v = e.intent.value + (e.might || 0);
  return e.weak > 0 ? Math.floor(v * 0.75) : v;
}
function newRound() {
  S.enemies.forEach(e => {
    if (e.hp <= 0) { e.intent = null; return; }
    e.block = 0;
    const def = ENEMIES[e.key];
    if (def.ai2 && !e.raging && e.hp <= e.maxHp / 2) {   // bosses change their moves at half HP
      e.raging = true; e._t = 0; S._rage = def.rage;
    }
    const raw = (e.raging ? def.ai2 : def.ai)(e);
    const val = Math.round((raw.value || 0) * S.depthMult);
    e.intent = { type: raw.type, value: val, hits: raw.hits || 1, stat: raw.stat };
    if (raw.type === 'block') e.block += val;
  });
}
function startPlayerTurn() {
  S.turnNo++;
  if (S.player.regen > 0) { fxHeal(S.player.regen); S.player.regen--; }
  S._deal = true;                     // the hand animates in once
  S.player.block = hasRelic('iron_skin') ? Math.min(10, S.player.block) : 0;
  S.powder = hasRelic('black_powder');
  if (hasRelic('thick_hide')) S.player.block += 3;             // relic: block each turn
  S.player.energy = S.player.maxEnergy;
  drawCards(5 + (hasRelic('quick_draw') ? 1 : 0) - (hasRelic('full_lamp') ? 1 : 0));
}
function drawCards(n) {
  for (let k = 0; k < n; k++) {
    if (S.hand.length >= 10) break;
    if (S.drawPile.length === 0) {
      if (S.discard.length === 0) break;
      S.drawPile = shuffle(S.discard);
      S.discard = [];
    }
    S.hand.push(S.drawPile.pop());
  }
}

function canPlay(inst) {
  const def = CARDS[inst.id];
  return def.cost <= S.player.energy && S.player.hp > (def.hpCost || 0);
}
function onCardClick(i) {
  if (SCREEN !== 'combat') return;
  const inst = S.hand[i]; if (!inst) return;
  const def = CARDS[inst.id];
  if (!canPlay(inst)) return;
  if (def.target === 'enemy') {
    const live = livingIdx();
    if (live.length === 1) playCard(i, live[0]);
    else { pending = (pending === i ? null : i); render(); }
  } else {
    playCard(i, 0);
  }
}
function onEnemyClick(ti) {
  if (SCREEN !== 'combat') return;
  if (pending === null) return;
  const e = S.enemies[ti]; if (!e || e.hp <= 0) return;
  const i = pending; pending = null;
  playCard(i, ti);
}
function playCard(i, ti) {
  const inst = S.hand[i]; if (!inst) return;
  const def = CARDS[inst.id];
  if (!canPlay(inst)) return;
  S.player.energy -= def.cost;
  META.stats.cardsPlayed++;
  if (window.sfx) sfx.card(def.type);
  S.hand.splice(i, 1);                 // remove before effect (effect may draw)
  let times = 1;
  if (S.player.echo > 0 && inst.id !== 'echo') { S.player.echo--; times = 2; }
  if (def.type === 'attack' && S.powder) { S.powderHit = true; S.powder = false; }
  for (let k = 0; k < times && livingIdx().length > 0; k++) {
    if (def.target === 'enemy' && S.enemies[ti].hp <= 0) ti = livingIdx()[0];   // the echo finds a new target
    def.play(inst, ti);
  }
  S.powderHit = false;
  if (def.exhaust) S.exhaust.push(inst); else S.discard.push(inst);
  const won = livingIdx().length === 0;
  if (!won) render();
  flushFx();
  if (won) { winBattle(); return; }
}

/* ---------- potions ---------- */
function potionSlots() { return hasRelic('deep_pockets') ? 4 : 2; }
function drinkPotion(i) {
  const id = RUN && RUN.potions[i];
  if (!id) return;
  if (SCREEN === 'combat') {
    pending = null;
    RUN.potions.splice(i, 1);
    if (window.sfx) sfx.buy();
    POTIONS[id].use();
    const won = livingIdx().length === 0;
    if (!won) render();
    flushFx();
    if (won) winBattle();
  } else if (id === 'healing' && RUN.hp < RUN.maxHp) {     // the only one that helps outside a fight
    RUN.potions.splice(i, 1);
    RUN.hp = Math.min(RUN.maxHp, RUN.hp + 20);
    if (window.sfx) sfx.buy();
    render();
  }
}

function endTurn() {
  if (SCREEN !== 'combat') return;
  pending = null;
  S.hand.forEach(c => S.discard.push(c));
  S.hand = [];
  if (S.player.weak > 0) S.player.weak--;     // Weak has done its work on this turn's attacks
  enemyTurn();
}
function enemyTurn() {
  // poison and leech bite before the enemies act
  S.enemies.forEach(e => {
    if (e.hp > 0 && e.poison > 0) drainEnemy(e, 'poison');
    if (e.hp > 0 && e.leech > 0) fxHeal(drainEnemy(e, 'leech'));
  });
  if (livingIdx().length === 0) { render(); flushFx(); winBattle(); return; }

  const wasVuln = S.player.vuln > 0;
  const acting = S.enemies.filter(e => e.hp > 0 && e.intent);
  // every attack lands before any new debuff, so the HP preview is always right
  acting.filter(e => e.intent.type === 'attack').forEach(e => {
    const per = Math.max(0, effAtk(e) - e.chill);
    for (let h = 0; h < (e.intent.hits || 1) && e.hp > 0; h++) {
      damagePlayer(per);
      if (S.player.thorns > 0) bite(e, S.player.thorns, 'vuln');
    }
  });
  if (wasVuln) S.player.vuln--;        // wears off only after it has mattered for a round
  acting.filter(e => e.hp > 0).forEach(e => {
    const it = e.intent;
    if (it.type === 'debuff') {
      S.player[it.stat] += it.value; S._phurt = true;
      pushFx({ player: true, text: STATUS_INFO[it.stat][0] + ' +' + it.value, cls: it.stat });
    } else if (it.type === 'buff') {
      e.might = (e.might || 0) + it.value;   // added to its attacks in effAtk
    }
  });
  S.enemies.forEach(e => {
    if (e.hp > 0) { e.chill = Math.max(0, e.chill - 1); if (e.weak > 0) e.weak--; if (e.vuln > 0) e.vuln--; e._t++; }
  });
  if (S.player.hp <= 0) { RUN.hp = 0; flushFx(); loseRun(); return; }
  if (livingIdx().length === 0) { render(); flushFx(); winBattle(); return; }     // thorns got the last one
  newRound();
  startPlayerTurn();
  render();
  flushFx();
}
function markDead(e) {
  if (e.hp === 0 && !e._dead) { e._dead = true; e._justDied = true; META.stats.foesSlain++; }
}
/* HP loss that ignores block and Might. Returns what was really lost. */
function bite(e, n, cls) {
  const dmg = Math.min(e.hp, n);
  if (dmg <= 0) return 0;
  e.hp -= dmg; markDead(e);
  pushFx({ ei: S.enemies.indexOf(e), text: '-' + dmg, cls: cls }); e._flash = true;
  return dmg;
}
/* poison / leech tick, then it drops by 1 */
function drainEnemy(e, kind) {
  const dmg = bite(e, e[kind], kind);
  e[kind]--;
  return dmg;
}
function damagePlayer(n) {
  let dmg = n;
  if (S.player.vuln > 0) dmg = Math.ceil(dmg * 1.5);
  if (S.player.block > 0) { const a = Math.min(S.player.block, dmg); S.player.block -= a; dmg -= a; }
  S.player.hp = Math.max(0, S.player.hp - dmg);
  if (dmg > 0) {
    pushFx({ player: true, text: '-' + dmg, cls: dmg >= 10 ? 'big' : 'dmg' });
    S._phurt = true;
    if (window.sfx) sfx.hurt();
    if (dmg >= 8 && window.shakeScreen) shakeScreen();
  }
}

function winBattle() {
  RUN.hp = S.player.hp;
  let mult = 1;
  if (hasRelic('rich_veins')) mult += 0.5;                     // relic: +50% Ore
  if (hasRelic('lucky_coin')) mult += 0.25;                    // relic: +25% Ore
  RUN.ore += Math.round((S.node.ore || 0) * mult);
  if (S.node.type === 'boss') { victory(); return; }
  showReward(false);
}

/* ============================================================
   REWARDS
   ============================================================ */
const RARITY_WEIGHT = { common: 1, uncommon: 0.4, rare: 0.12 };
function rewardWeight(id) { return RARITY_WEIGHT[CARDS[id].rarity] || 1; }   // base/starter cards count as common
function pickWeightedCards(n) {
  const pool = REWARD_POOL.slice(), out = [];
  for (let k = 0; k < n && pool.length; k++) {
    let total = 0; pool.forEach(id => { total += rewardWeight(id); });
    let r = Math.random() * total, idx = 0;
    for (let i = 0; i < pool.length; i++) { if ((r -= rewardWeight(pool[i])) < 0) { idx = i; break; } }
    out.push(pool[idx]); pool.splice(idx, 1);
  }
  return out;
}
function showReward(isTreasure) {
  const type = RUN.currentNode && RUN.currentNode.type;
  const chance = isTreasure ? 0 : hasRelic('deep_pockets') || type === 'elite' ? 1 : 0.35;
  REWARD = { ids: pickWeightedCards(3), treasure: isTreasure, potion: Math.random() < chance ? pick(Object.keys(POTIONS)) : null };
  SCREEN = 'reward';
  render();
}
/* take the found potion; swapFor = the slot to empty when the belt is full */
function takePotion(swapFor) {
  if (!REWARD.potion) return;
  if (swapFor !== undefined) RUN.potions.splice(swapFor, 1);
  if (RUN.potions.length >= potionSlots()) return;
  RUN.potions.push(REWARD.potion);
  REWARD.potion = null;
  if (window.sfx) sfx.buy();
  render();
}
function pickReward(i) {
  if (!canAddCard()) return;
  RUN.deck.push({ id: REWARD.ids[i], upg: false });
  saveMeta();
  advanceFloor();
}
function skipReward() { advanceFloor(); }

/* ============================================================
   TRADER  (spends the Ore from this run only)
   ============================================================ */
let TRADER = null;
function traderPrice(base) { return Math.round(base * runMult()); }
function openTrader() {
  const cost = { common: 18, uncommon: 32, rare: 55 };
  TRADER = {
    stock: pickWeightedCards(3).map(id => ({ kind: 'card', id: id, price: traderPrice(cost[CARDS[id].rarity]) }))
      .concat(shuffle(Object.keys(POTIONS)).slice(0, 2).map(id => ({ kind: 'potion', id: id, price: traderPrice(16) }))),
    meal: traderPrice(18), remove: traderPrice(22), mealDone: false, removeDone: false, removing: false,
  };
  SCREEN = 'trader';
  render();
}
function traderCan(price) { return RUN.ore >= price; }
function traderPay(price) { RUN.ore -= price; if (window.sfx) sfx.buy(); }
function traderBuy(i) {
  const it = TRADER.stock[i];
  if (!it || it.sold || !traderCan(it.price)) return;
  if (it.kind === 'card') { if (!canAddCard()) return; RUN.deck.push({ id: it.id, upg: false }); saveMeta(); }
  else { if (RUN.potions.length >= potionSlots()) return; RUN.potions.push(it.id); }
  it.sold = true; traderPay(it.price); render();
}
function traderMeal() {
  if (TRADER.mealDone || !traderCan(TRADER.meal) || RUN.hp >= RUN.maxHp) return;
  RUN.hp = Math.min(RUN.maxHp, RUN.hp + Math.round(0.3 * RUN.maxHp));
  TRADER.mealDone = true; traderPay(TRADER.meal); render();
}
function traderRemoving(on) { TRADER.removing = on; render(); }
function traderRemove(i) {
  if (TRADER.removeDone || !traderCan(TRADER.remove) || RUN.deck.length <= 5) return;
  RUN.deck.splice(i, 1); saveMeta();
  TRADER.removeDone = true; TRADER.removing = false; traderPay(TRADER.remove); render();
}

/* ============================================================
   CAMPFIRE
   ============================================================ */
function campHeal() {
  RUN.hp = Math.min(RUN.maxHp, RUN.hp + Math.round(0.3 * RUN.maxHp));
  advanceFloor();
}
function campUpgradeStart() { campMode = 'upgrade'; render(); }
function campUpgrade(i) {
  const c = RUN.deck[i];
  if (c && !c.upg) { c.upg = true; saveMeta(); advanceFloor(); }
}
function campRemoveStart() { campMode = 'remove'; render(); }
function campRemove(i) {
  if (RUN.deck.length <= 5) return;      // keep a playable minimum
  RUN.deck.splice(i, 1); saveMeta(); advanceFloor();
}
function campBack() { campMode = 'choose'; render(); }

/* ============================================================
   EVENTS
   ============================================================ */
function eventChoice(i) {
  evtResult = EVT.choices[i].run();
  render();
}
function continueEvent() { advanceFloor(); }

/* ============================================================
   RENDERING
   ============================================================ */
function render() {
  document.body.classList.toggle('in-combat', SCREEN === 'combat');
  document.body.classList.toggle('in-mine', SCREEN !== 'title' && SCREEN !== 'hub');
  if (SCREEN === 'title') return renderTitle();
  if (SCREEN === 'hub') return startSurface();
  if (SCREEN === 'map') return renderMap();
  if (SCREEN === 'combat') return renderCombat();
  if (SCREEN === 'reward') return renderReward();
  if (SCREEN === 'camp') return renderCamp();
  if (SCREEN === 'trader') return renderTrader();
  if (SCREEN === 'event') return renderEvent();
  if (SCREEN === 'victory') return renderVictory();
  if (SCREEN === 'over') return renderOver();
}

function renderTitle() {
  app().innerHTML = `
    <div class="screen center">
      <svg class="hero" viewBox="0 0 400 150" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <radialGradient id="glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="rgba(255,170,80,.75)"/>
            <stop offset="100%" stop-color="rgba(255,170,80,0)"/>
          </radialGradient>
        </defs>
        <polygon points="-10,150 80,54 180,150" fill="#18233c"/>
        <polygon points="230,150 330,66 410,150" fill="#18233c"/>
        <polygon points="110,150 215,30 325,150" fill="#263a63"/>
        <polygon points="215,30 192,62 238,62" fill="#d6ecff"/>
        <polygon points="130,54 118,74 142,74" fill="#cfe8ff"/>
        <rect y="140" width="400" height="12" fill="#0d1424"/>
        <ellipse cx="208" cy="142" rx="30" ry="15" fill="url(#glow)"/>
        <path d="M188,150 L188,118 Q208,100 228,118 L228,150 Z" fill="#090d16"/>
        <rect x="205" y="120" width="6" height="7" rx="1" fill="#ffce5e"/>
        <circle cx="208" cy="124" r="3.2" fill="#ffe09a"/>
      </svg>
      <h1 class="logo">DEEP<span>WINTER</span></h1>
      <p class="tagline">Snowed in. There's a mineshaft under the floor. Go down.</p>
      <div class="meta-line">${statLine([['ore', 'gold', Math.floor(META.ore) + ' Ore'], ['stairs', 'steel', 'Depth ' + META.deepest], ['crown', 'gold', META.stats.runsWon + ' bosses beaten']])}</div>
      <button class="btn big" onclick="gotoHub()">Enter the mine</button>
      <div class="choices">
        <button class="btn ghost" onclick="openHelp()">How to play</button>
        <button class="btn ghost" onclick="openDeck()">Your deck</button>
        <a class="btn ghost" href="https://github.com/minecartchris/deepwinter/wiki" target="_blank" rel="noopener">Wiki</a>
      </div>
      <p class="hint">Turn-based card combat. Spend energy, attack, block, survive the boss.</p>
    </div>`;
}
function startRun() { if (window.sfx) sfx.descend(); if (window.stopSurface) stopSurface(); saveMeta(); newRun(1); }

/* ---- the Workshop: the Shaft shop, now opened as a modal from the surface ---- */
let shopOpen = false, shopView = 'shop';
function openWorkshop() { shopOpen = true; shopView = 'shop'; renderShopModal(); }
function closeWorkshop() { shopOpen = false; const m = document.getElementById('shopModal'); if (m) m.remove(); }
function backToShop() { shopView = 'shop'; renderShopModal(); }
function refreshShop() { if (shopOpen) renderShopModal(); }

function renderShopModal() {
  const rate = idleRate();

  // upgrade rows
  const upgRows = Object.keys(UPG).map(key => {
    const u = UPG[key]; const lvl = META[key] || 0;
    const maxed = lvl >= u.max;
    const c = maxed ? 0 : u.cost(lvl);
    const can = !maxed && META.ore >= c;
    return `
      <div class="shop-row">
        <div class="shop-ic">${glyph(u.icon)}</div>
        <div class="shop-txt"><b>${u.name}</b> <span class="lvl">Lv ${lvl}${maxed ? ' (max)' : ''}</span>
          <div class="shop-desc">${u.desc(lvl)}</div></div>
        <button class="btn buy ${can ? '' : 'off'}" ${can ? `onclick="buyUpg('${key}')"` : 'disabled'}>
          ${maxed ? 'Maxed' : ore(c)}</button>
      </div>`;
  }).join('');

  // forge row
  const fc = forgeCost();
  const deckFull = !canAddCard();
  const canForge = !deckFull && META.ore >= fc;
  const forgeRow = `
    <div class="shop-row">
      <div class="shop-ic">${glyph('hammer')}</div>
      <div class="shop-txt"><b>Forge a Card</b> <span class="lvl">deck ${deckCount()}/${deckCap()}</span>
        <div class="shop-desc">${deckFull ? 'Your satchel is full. Make it bigger above.' : 'Permanently add a card to your deck.'}</div></div>
      <button class="btn buy ${canForge ? '' : 'off'}" ${canForge ? '' : 'disabled'} onclick="openForge()">
        ${deckFull ? 'Full' : ore(fc)}</button>
    </div>`;

  // relic rows
  const relicRows = Object.keys(RELICS).map(id => {
    const r = RELICS[id]; const owned = hasRelic(id);
    const can = !owned && META.ore >= r.cost;
    return `
      <div class="shop-row ${owned ? 'owned' : ''}">
        <div class="shop-ic">${glyph(r.icon)}</div>
        <div class="shop-txt"><b>${r.name}</b> <div class="shop-desc">${r.desc}</div></div>
        <button class="btn buy ${can ? '' : 'off'}" ${owned ? 'disabled' : (can ? `onclick="buyRelic('${id}')"` : 'disabled')}>
          ${owned ? 'Owned' : ore(r.cost)}</button>
      </div>`;
  }).join('');

  // forge picker sub-view
  const forgeCards = FORGE_POOL.map(id => cardButton(id, false, `buyForge('${id}')`)).join('');

  const body = shopView === 'forge'
    ? `<h3 class="shaft-h" style="margin:4px 0 12px">Forge a card into your deck for ${ore(fc)}</h3>
       <div class="reward-cards">${forgeCards}</div>
       <div class="center"><button class="btn ghost" onclick="backToShop()">Back</button></div>`
    : `<div class="shop">${upgRows}${forgeRow}${relicRows}</div>`;

  let m = document.getElementById('shopModal');
  if (!m) { m = document.createElement('div'); m.id = 'shopModal'; app().appendChild(m); }
  m.innerHTML = `
    <div class="modal-backdrop" onclick="closeWorkshop()"></div>
    <div class="modal-card">
      <button class="modal-close" onclick="closeWorkshop()" aria-label="Close">✕</button>
      <h2>Workshop</h2>
      <div class="rate">${ore(META.ore)} Ore${META.deepest > 0 ? `, earning ${(rate * 60).toFixed(1)} a minute` : '. Descend once to start earning more.'}</div>
      ${body}
    </div>`;
}

/* forge: switch the workshop modal to the card picker */
function cardFace(id, upg, extra) {
  const def = CARDS[id];
  return `
    <span class="card-art">${glyph(CARD_ART[id])}</span>
    <span class="card-cost">${def.cost}</span>${extra || ''}
    <span class="card-name">${esc(def.name)}${upg ? '<span class="up">+</span>' : ''}</span>
    <span class="card-desc">${def.desc({ id: id, upg: upg })}</span>
    <span class="card-foot">${def.type === 'attack' ? 'Attack' : 'Skill'}</span>`;
}
function cardClass(id) { const d = CARDS[id]; return `card ${d.type} r-${d.rarity || 'common'}`; }
/* a card you can click: a real button, so Tab and Enter work too */
function cardButton(id, upg, onclick, cls, extra) {
  return `<button class="${cardClass(id)} ${cls || ''}" ${onclick ? `onclick="${onclick}"` : 'disabled'}>${cardFace(id, upg, extra)}</button>`;
}
function openForge() {
  if (!canAddCard() || META.ore < forgeCost()) return;
  shopView = 'forge';
  renderShopModal();
}

/* ---------- info modals: deck viewer + help/settings ---------- */
function closeInfo() { const m = document.getElementById('infoModal'); if (m) m.remove(); }
function infoModal(title, bodyHTML) {
  let m = document.getElementById('infoModal');
  if (!m) { m = document.createElement('div'); m.id = 'infoModal'; app().appendChild(m); }
  m.innerHTML = `
    <div class="modal-backdrop" onclick="closeInfo()"></div>
    <div class="modal-card">
      <button class="modal-close" onclick="closeInfo()" aria-label="Close">✕</button>
      <h2>${title}</h2>
      ${bodyHTML}
    </div>`;
}
function openDeck() {
  const groups = {};
  META.deck.forEach(c => { const k = c.id + '|' + (c.upg ? 1 : 0); (groups[k] = groups[k] || { id: c.id, upg: c.upg, n: 0 }).n++; });
  const list = Object.values(groups)
    .sort((a, b) => (CARDS[a.id].type + a.id).localeCompare(CARDS[b.id].type + b.id))
    .map(g => `<div class="${cardClass(g.id)} still">${cardFace(g.id, g.upg, g.n > 1 ? `<span class="card-ct">×${g.n}</span>` : '')}</div>`).join('');
  const inRun = document.body.classList.contains('in-mine') && RUN && RUN.boons.length;
  const boons = inRun ? `<h3 class="gloss-h">Prizes this run</h3><div class="gloss-list">${RUN.boons.map(id => `<div class="gloss"><span class="badge">${BOONS[id].name}</span><span>${BOONS[id].desc}</span></div>`).join('')}</div>` : '';
  infoModal(`Your deck: ${deckCount()} of ${deckCap()} cards`, `<div class="reward-cards deck-view">${list}</div>${boons}`);
}
function openHelp() {
  const names = Object.assign({ block: ['Block', 'Soaks damage before your HP does. Gone next turn'] }, STATUS_INFO);
  const gloss = Object.keys(names).map(k => `<div class="gloss"><span class="badge ${k}">${names[k][0]}</span><span>${names[k][1]}.</span></div>`).join('');
  infoModal('How to play', `
    <p class="tagline">Descend the mine, win card battles, and bank Ore. Spend it at the Workshop and build up your surface. Your deck and all progress are permanent.</p>
    <h3 class="gloss-h">Combat</h3>
    <p class="help-p">Each turn you get 3 energy and draw 5 cards. Play them by clicking or pressing <b>1–9</b>, then press <b>E</b> to end your turn. The number above an enemy is what it will hit you for. Get through the floors and beat the boss at the bottom. Bosses change their moves at half HP.</p>
    <h3 class="gloss-h">Along the way</h3>
    <p class="help-p">Carry up to 2 potions and drink them on your turn (<b>Q</b> and <b>W</b>); they cost no energy. The Trader sells cards, potions and a hot meal for Ore from this run. Beat a boss and you can take a prize and go deeper, or go home and keep your Ore.</p>
    <h3 class="gloss-h">Surface</h3>
    <p class="help-p">Move with <b>WASD / arrows</b>. Walk into the Mine Shaft (<b>E</b>) to descend, the Workshop (<b>E</b>) to buy upgrades, and press <b>B</b> to build. Some structures boost your idle Ore or Max HP.</p>
    <h3 class="gloss-h">Statuses</h3>
    <div class="gloss-list">${gloss}</div>
    <p class="help-p">Every card, enemy and effect is on the <a class="link" href="https://github.com/minecartchris/deepwinter/wiki" target="_blank" rel="noopener">wiki</a>.</p>
    <h3 class="gloss-h">Your record</h3>
    <div class="record">
      ${statLine([['crown', 'gold', META.stats.runsWon + ' bosses beaten'], ['skull', 'cream', META.stats.foesSlain + ' enemies beaten'], ['cards', 'cream', META.stats.cardsPlayed + ' cards played'], ['stairs', 'steel', 'Deepest: ' + META.deepest], ['heart', 'red', META.stats.runsLost + ' runs lost']])}
    </div>
    <div class="center" style="margin-top:20px"><button class="btn ghost danger" onclick="resetSave()">Reset all progress</button></div>
  `);
}
function resetSave() {
  if (!confirm('Erase ALL progress — Ore, deck, upgrades, relics and your surface? This cannot be undone.')) return;
  try { localStorage.removeItem('deepwinter_meta'); } catch (e) {}
  if (window.stopSurface) stopSurface();
  location.reload();
}

/* a row of stats, each icon in its own colour */
function statLine(items) { return items.map(i => `<span class="stat">${glyph(i[0], i[1])} ${i[2]}</span>`).join(''); }
function runHeader() {
  const floor = Math.min(RUN.floorIndex + 1, RUN.map.length);
  return `<div class="runbar">
    <span>${glyph('stairs', 'steel')} Depth ${RUN.depth}, floor ${floor} of ${RUN.map.length}</span>
    <span class="rb-hp">${glyph('heart', 'red')} ${RUN.hp}/${RUN.maxHp}</span>
    <button class="rb-deck" onclick="openDeck()" title="View your deck">${glyph('cards', 'cream')} Deck ${deckCount()}/${deckCap()}</button>
    <span class="rb-ore">${glyph('ore', 'gold')} ${RUN.ore} Ore</span>
    <span class="belt">${potionBelt()}</span>
    ${RUN.boons.length ? `<span class="boons">${RUN.boons.map(id => `<span title="${BOONS[id].name}: ${BOONS[id].desc}">${glyph(BOONS[id].icon, 'gold')}</span>`).join('')}</span>` : ''}
  </div>`;
}
const POTION_KEYS = ['Q', 'W', 'R', 'T'];
function potionIcon(id) { return `<span class="flask" style="--g2:${POTIONS[id].color}">${glyph('potion')}</span>`; }
function potionBelt() {
  const fight = SCREEN === 'combat';
  let out = '';
  for (let i = 0; i < potionSlots(); i++) {
    const id = RUN.potions[i], p = POTIONS[id];
    if (!p) { out += '<span class="flask-slot" title="Empty potion slot"></span>'; continue; }
    const can = fight || (id === 'healing' && RUN.hp < RUN.maxHp);
    out += `<button class="potion" ${can ? '' : 'disabled'} onclick="drinkPotion(${i})" title="${p.name}: ${p.desc}${can ? '' : ' (use it in a fight)'}">${potionIcon(id)}<span class="pname">${p.name}</span>${fight ? `<kbd>${POTION_KEYS[i]}</kbd>` : ''}</button>`;
  }
  return out;
}

function renderMap() {
  const cur = RUN.floorIndex;
  const last = RUN.map.length - 1;
  const rows = RUN.map.map((floor, f) => {
    const state = f < cur ? 'done' : (f === cur ? 'current' : 'future');
    const nodes = floor.map((n, i) => {
      const chosen = state === 'done' && RUN.chosenPath[f] === i;
      const base = `mnode node-${n.type} ${chosen ? 'chosen' : (state === 'done' ? 'faded' : '')}`;
      if (state === 'current') {
        return `<button class="mnode node-${n.type} live" onclick="chooseNode(${i})" title="${NODE_NAME[n.type]}${n.ore ? ' · up to ' + n.ore + ' Ore' : ''}">
          <span class="mn-ic">${glyph(NODE_ICON[n.type])}</span>
          <span class="mn-name">${NODE_NAME[n.type]}</span></button>`;
      }
      return `<div class="${base}" title="${NODE_NAME[n.type]}"><span class="mn-ic">${glyph(NODE_ICON[n.type])}</span></div>`;
    }).join('');
    return `<div class="map-floor ${state}">
      <div class="map-flabel">${f === last ? 'Boss' : 'Floor ' + (f + 1)}</div>
      <div class="map-row">${nodes}</div>
    </div>`;
  }).join('');
  app().innerHTML = `
    <div class="screen">
      ${runHeader()}
      <h2 class="floor-title">${cur === last ? 'The way down ends here…' : 'Choose your path down'}</h2>
      <div class="run-map">${rows}</div>
    </div>`;
  const live = document.querySelector('.map-floor.current');
  if (live) live.scrollIntoView({ block: 'center' });
}

/* what one hit from this enemy will really do, after Weak, Chill and your Vulnerable.
   Shown live above the enemy. */
function hitValue(e) {
  let per = Math.max(0, effAtk(e) - e.chill);
  if (S.player.vuln > 0) per = Math.ceil(per * 1.5);
  return per;
}
function incomingDamage() {   // total attack damage headed at the player this turn
  let t = 0;
  S.enemies.forEach(e => {
    if (e.hp <= 0 || (e.poison || 0) + (e.leech || 0) >= e.hp) return;   // these die before they act
    if (e.intent && e.intent.type === 'attack') t += hitValue(e) * (e.intent.hits || 1);
  });
  return t;
}
/* HP you will be down once the enemies have acted (negative = you end up healthier).
   A dry run of enemyTurn, so it is right even when poison or thorns kill something. */
function comingLoss() {
  const p = S.player;
  let hp = p.hp, block = p.block;
  const foes = S.enemies.filter(e => e.hp > 0).map(e => {
    let left = e.hp - Math.min(e.hp, e.poison);
    const drunk = Math.min(left, e.leech); left -= drunk; hp = Math.min(p.maxHp, hp + drunk);
    return { e: e, left: left };
  });
  foes.forEach(f => {
    const it = f.e.intent;
    if (f.left <= 0 || !it || it.type !== 'attack') return;
    for (let h = 0; h < it.hits && f.left > 0; h++) {
      const hit = hitValue(f.e), soaked = Math.min(block, hit);
      block -= soaked; hp -= hit - soaked; f.left -= p.thorns;
    }
  });
  return p.hp - Math.max(0, hp);
}
const STATUS_INFO = {
  poison: ['Poison', 'Loses this much HP at the start of its turn'],
  leech: ['Leech', 'Loses this much HP at the start of its turn, and you heal the same'],
  vuln: ['Vulnerable', 'Takes 50% more attack damage'],
  weak: ['Weak', 'Attacks deal 25% less'],
  chill: ['Chill', 'Each hit deals this much less'],
  might: ['Might', 'Each attack deals this much more'],
  thorns: ['Thorns', 'Enemies lose this much HP every time they hit you'],
  echo: ['Echo', 'This many of your next cards are played twice'],
  regen: ['Regen', 'Heals this much at the start of the turn'],
};
function statusBadges(c) {
  return Object.keys(STATUS_INFO).filter(k => c[k] > 0)
    .map(k => `<span class="badge ${k}" title="${STATUS_INFO[k][1]}">${STATUS_INFO[k][0]} ${c[k]}</span>`).join('');
}
function hpBar(c, foe, loss, half) {
  const pct = 100 * c.hp / c.maxHp, lost = Math.min(pct, 100 * (loss || 0) / c.maxHp);
  return `<span class="hpline">
    ${c.block > 0 ? `<span class="blockchip" title="Block soaks damage before HP">${glyph('shield')}${c.block}</span>` : ''}
    <span class="hpbar ${c.block > 0 ? 'blocked' : ''}"><span class="hpfill ${foe ? 'foe' : ''}" style="width:${pct}%"></span>
      ${lost ? `<span class="hploss" style="left:${pct - lost}%;width:${lost}%"></span>` : ''}
      ${half ? '<span class="halfway" title="It changes its moves at half HP"></span>' : ''}
      <span class="hpnum">${c.hp}/${c.maxHp}</span></span></span>`;
}
function intentHTML(e) {
  const it = e.intent; if (!it) return '';
  if (it.type === 'attack') return `<span class="intent atk" title="Will attack for this much">${glyph('sword')}<b>${hitValue(e)}${it.hits > 1 ? `<i>×${it.hits}</i>` : ''}</b></span>`;
  if (it.type === 'block') return `<span class="intent def" title="Is defending this turn">${glyph('shield')}<b>Guard</b></span>`;
  if (it.type === 'debuff') return `<span class="intent hex" title="Will weaken you">${glyph('down')}<b>${STATUS_INFO[it.stat][0]} ${it.value}</b></span>`;
  return `<span class="intent hex" title="Is powering up">${glyph('up')}<b>Might ${it.value}</b></span>`;
}
function renderCombat() {
  const p = S.player;
  let liveN = 0;
  const foes = S.enemies.map((e, i) => {
    const dead = e.hp <= 0, def = ENEMIES[e.key];
    if (!dead) liveN++;
    const cls = ['foe', def.boss ? 'boss' : def.elite ? 'elite' : '', e.raging ? 'raging' : '', dead ? (e._justDied ? 'dying' : 'gone') : '',
      e._flash && !dead ? 'hit' : '', pending !== null && !dead ? 'targetable' : ''].join(' ');
    return `
      <button class="${cls}" data-ei="${i}" onclick="onEnemyClick(${i})" ${pending === null || dead ? 'tabindex="-1"' : ''} aria-label="${esc(e.name)}, ${e.hp} HP">
        ${intentHTML(e)}
        <span class="stand">${figure(e.raging && FIG[e.key + '_rage'] ? e.key + '_rage' : e.key)}</span>
        <span class="plate">
          <span class="cname">${pending !== null && !dead ? `<span class="tnum">${liveN}</span>` : ''}${esc(e.name)}</span>
          ${hpBar(e, true, 0, def.ai2 && !e.raging)}
          <span class="badges">${statusBadges(e)}</span>
        </span>
      </button>`;
  }).join('');

  const n = S.hand.length;
  const hand = S.hand.map((inst, i) => {
    const k = i - (n - 1) / 2;
    const cls = [canPlay(inst) ? '' : 'unaffordable', pending === i ? 'selected' : ''].join(' ');
    return `<button class="slot ${S._deal ? 'deal' : ''} ${cls}" style="--k:${k};--n:${Math.max(1, n - 1)};--f:${Math.min(1, 5 / n).toFixed(2)};--i:${i}" onclick="onCardClick(${i})">
      <span class="${cardClass(inst.id)}">${cardFace(inst.id, inst.upg, i < 9 ? `<span class="card-key">${i + 1}</span>` : '')}</span></button>`;
  }).join('');

  const net = comingLoss(), loss = Math.max(0, net);
  const coming = net < 0 ? `<span class="coming safe">You will gain ${-net} HP</span>`
    : incomingDamage() === 0 ? '<span class="coming none">No attack coming</span>'
    : loss === 0 ? '<span class="coming safe">No HP lost</span>'
      : `<span class="coming hurt">You will lose ${loss} HP</span>`;
  const anyPlay = S.hand.some(canPlay);

  app().innerHTML = `
    <div class="screen combat ${pending !== null ? 'aiming' : ''}" style="--gloom:${Math.min(1, 0.55 + 0.12 * (RUN.depth - 1))}">
      ${runHeader()}
      ${pending !== null ? '<div class="target-hint">Choose a target: click an enemy or press its number. Esc cancels.</div>' : ''}
      ${S._rage ? `<div class="rage">${S._rage}</div>` : ''}
      <div class="stage">
        <div class="hero-side ${S._phurt ? 'hurt' : ''}" id="playerCard">
          ${coming}
          <span class="stand">${figure('miner')}</span>
          <span class="plate"><span class="cname">You</span>${hpBar(p, false, loss)}<span class="badges">${statusBadges(p)}</span></span>
        </div>
        <div class="foes">${foes}</div>
      </div>
      <div class="table">
        <div class="side left">
          <div class="orb ${p.energy > 0 ? '' : 'empty'}" title="Energy left this turn"><b>${p.energy}</b><span>of ${p.maxEnergy}</span></div>
          <div class="pile" title="Cards left to draw">${glyph('cards')} Draw ${S.drawPile.length}</div>
        </div>
        <div class="hand">${hand}</div>
        <div class="side right">
          <button class="btn end ${anyPlay ? '' : 'ready'}" onclick="endTurn()">End turn <kbd>E</kbd></button>
          <div class="pile" title="Cards you have used">${glyph('cards')} Discard ${S.discard.length}</div>
        </div>
      </div>
    </div>`;
  // one-shot flags consumed by the animations
  S.enemies.forEach(e => { e._flash = false; e._justDied = false; });
  S._phurt = false; S._deal = false; S._rage = '';
}

function potionFound() {
  const p = POTIONS[REWARD.potion], full = RUN.potions.length >= potionSlots();
  const act = full
    ? `<span class="found-full">Your belt is full. Swap it for:</span>${RUN.potions.map((id, i) => `<button class="btn buy" onclick="takePotion(${i})">${POTIONS[id].name}</button>`).join('')}`
    : '<button class="btn buy" onclick="takePotion()">Take it</button>';
  return `<div class="found">${potionIcon(REWARD.potion)}<span class="found-txt"><b>${p.name}</b>${p.desc}</span>${act}</div>`;
}
/* the trader's stall */
function renderTrader() {
  const t = TRADER;
  if (t.removing) {
    app().innerHTML = `<div class="screen">${runHeader()}<h2>Which card do you want to leave behind?</h2>
      <div class="deck-grid">${RUN.deck.map((c, i) => cardButton(c.id, c.upg, `traderRemove(${i})`)).join('')}</div>
      <div class="center"><button class="btn ghost" onclick="traderRemoving(false)">Back</button></div></div>`;
    return;
  }
  const tag = (price, ok, call, sold, why) => sold ? '<span class="tag sold">Sold</span>'
    : `<button class="btn buy ${ok && traderCan(price) ? '' : 'off'}" ${ok && traderCan(price) ? `onclick="${call}"` : 'disabled'}>${ok ? ore(price) : why}</button>`;
  const cards = t.stock.map((it, i) => it.kind !== 'card' ? '' : `<div class="ware ${it.sold ? 'gone' : ''}"><div class="${cardClass(it.id)} still">${cardFace(it.id, false)}</div>${tag(it.price, canAddCard(), `traderBuy(${i})`, it.sold, 'Deck full')}</div>`).join('');
  const row = (icon, name, desc, btn) => `<div class="shop-row"><div class="shop-ic">${icon}</div><div class="shop-txt"><b>${name}</b><div class="shop-desc">${desc}</div></div>${btn}</div>`;
  const rows = t.stock.map((it, i) => it.kind !== 'potion' ? '' : row(potionIcon(it.id), POTIONS[it.id].name, POTIONS[it.id].desc, tag(it.price, RUN.potions.length < potionSlots(), `traderBuy(${i})`, it.sold, 'Belt full'))).join('')
    + row(glyph('flame'), 'Hot meal', `Heal ${Math.round(0.3 * RUN.maxHp)} HP.`, tag(t.meal, RUN.hp < RUN.maxHp, 'traderMeal()', t.mealDone, 'Full HP'))
    + row(glyph('trash'), 'Leave a card behind', 'Remove one card from your deck for good.', tag(t.remove, RUN.deck.length > 5, 'traderRemoving(true)', t.removeDone, 'Deck too small'));
  app().innerHTML = `
    <div class="screen center">
      ${runHeader()}
      <h2>Trader</h2>
      <p class="tagline">"Cold down here. Ore's as good as gold to me."</p>
      <div class="stall">
        <div class="keeper">${figure('trader')}</div>
        <div class="wares">${cards}</div>
        <div class="shop">${rows}</div>
      </div>
      <p class="hint">You can only spend Ore from this run.</p>
      <button class="btn" onclick="advanceFloor()">Move on</button>
    </div>`;
}
function renderReward() {
  const full = !canAddCard();
  const cards = REWARD.ids.map((id, i) => cardButton(id, false, full ? '' : `pickReward(${i})`, full ? 'unaffordable' : '')).join('');
  const note = full
    ? `<p class="result">Your satchel is full (${deckCount()}/${deckCap()}). Expand it in the Workshop, or remove a card at a campfire.</p>`
    : `<p class="hint">Satchel ${deckCount()}/${deckCap()}</p>`;
  app().innerHTML = `
    <div class="screen center">
      ${runHeader()}
      <h2>${REWARD.treasure ? `You found ${RUN.currentNode.ore} Ore. Take a card too` : 'You won. Take a card'}</h2>
      ${REWARD.potion ? potionFound() : ''}
      <div class="reward-cards">${cards}</div>
      ${note}
      <button class="btn ghost" onclick="skipReward()">Skip the card</button>
    </div>`;
}

function renderCamp() {
  if (campMode === 'upgrade') {
    const list = RUN.deck.map((c, i) => cardButton(c.id, true, c.upg ? '' : `campUpgrade(${i})`, c.upg ? 'unaffordable' : '')).join('');
    app().innerHTML = `
      <div class="screen">
        ${runHeader()}
        <h2>Upgrade which card?</h2>
        <p class="hint center">Shown as they will be after upgrading.</p>
        <div class="deck-grid">${list}</div>
        <div class="center"><button class="btn ghost" onclick="campBack()">Back</button></div>
      </div>`;
    return;
  }
  if (campMode === 'remove') {
    const canRemove = RUN.deck.length > 5;
    const list = RUN.deck.map((c, i) => cardButton(c.id, c.upg, canRemove ? `campRemove(${i})` : '', canRemove ? '' : 'unaffordable')).join('');
    app().innerHTML = `
      <div class="screen">
        ${runHeader()}
        <h2>Remove which card?</h2>
        ${canRemove ? '<p class="hint center">Thinning your deck makes the good cards come up more often.</p>' : '<p class="result">You can’t go below 5 cards.</p>'}
        <div class="deck-grid">${list}</div>
        <div class="center"><button class="btn ghost" onclick="campBack()">Back</button></div>
      </div>`;
    return;
  }
  const heal = Math.round(0.3 * RUN.maxHp);
  app().innerHTML = `
    <div class="screen center">
      ${runHeader()}
      <h2>Campfire</h2>
      <p class="tagline">A moment of warmth before you press on.</p>
      <div class="choices">
        <button class="btn" onclick="campHeal()">${glyph('flame', 'fire')} Rest and heal ${heal} HP</button>
        <button class="btn" onclick="campUpgradeStart()">${glyph('hammer', 'cream')} Upgrade a card</button>
        <button class="btn" onclick="campRemoveStart()">${glyph('trash', 'cream')} Remove a card</button>
      </div>
      <div class="scene">${figure('miner')}${figure('fire')}</div>
    </div>`;
}

function renderEvent() {
  const body = evtResult === null
    ? `<div class="choices">${EVT.choices.map((c, i) => `<button class="btn" onclick="eventChoice(${i})">${esc(c.label)}</button>`).join('')}</div>`
    : `<p class="result">${esc(evtResult)}</p><button class="btn" onclick="continueEvent()">Continue</button>`;
  app().innerHTML = `
    <div class="screen center">
      ${runHeader()}
      <h2>${esc(EVT.title)}</h2>
      <p class="tagline">${esc(EVT.text)}</p>
      ${body}
      <div class="scene">${figure('miner')}</div>
    </div>`;
}

function renderVictory() {
  const prizes = RUN.prizes.length
    ? `<p class="pick">Take one prize and go on to depth ${RUN.depth + 1}. Prizes and potions last until you go home or lose.</p>
       <div class="prizes">${RUN.prizes.map(id => `<button class="prize" onclick="descendAgain('${id}')">${glyph(BOONS[id].icon)}<b>${BOONS[id].name}</b><span>${BOONS[id].desc}</span></button>`).join('')}</div>`
    : `<button class="btn big" onclick="descendAgain()">Descend to depth ${RUN.depth + 1}</button>`;
  app().innerHTML = `
    <div class="screen center">
      <h1 class="logo win">Depth ${RUN.depth} cleared</h1>
      <p class="tagline">You banked ${ore(RUN.ore)} Ore this run, ${ore(META.ore)} in total.</p>
      <div class="choices">
        ${prizes}
        <button class="btn ghost" onclick="gotoHub()">Back to the surface</button>
      </div>
    </div>`;
}
function descendAgain(id) {            // go deeper, taking a boss prize along
  if (id && RUN.prizes.indexOf(id) !== -1) RUN.boons.push(id);
  newRun(RUN.depth + 1, RUN);
}
function toTitle() { if (window.stopSurface) stopSurface(); SCREEN = 'title'; render(); }

function renderOver() {
  app().innerHTML = `
    <div class="screen center">
      <h1 class="logo lose">You collapse</h1>
      <p class="tagline">The mine hauls you up. You keep the ${ore(RUN.ore)} Ore you dug up, ${ore(META.ore)} in total.</p>
      <div class="choices">
        <button class="btn big" onclick="startRun()">Try again</button>
        <button class="btn ghost" onclick="gotoHub()">Back to the surface</button>
      </div>
      <div class="scene">${figure('miner')}</div>
    </div>`;
}

/* ---------- keyboard controls in combat ---------- */
function combatKey(e) {
  if (SCREEN !== 'combat') return;
  const k = e.key;
  if (document.getElementById('infoModal')) { if (k === 'Escape') closeInfo(); return; }
  if ((k === 'Enter' || k === ' ') && e.target.closest && e.target.closest('button')) return;
  if (k >= '1' && k <= '9') {
    const n = +k - 1;
    if (pending !== null) { const live = livingIdx(); if (live[n] !== undefined) onEnemyClick(live[n]); }
    else onCardClick(n);
    e.preventDefault(); return;
  }
  const flask = POTION_KEYS.indexOf(k.toUpperCase());
  if (flask !== -1) { drinkPotion(flask); e.preventDefault(); return; }
  if (k === 'e' || k === 'E' || k === 'Enter' || k === ' ') { endTurn(); e.preventDefault(); return; }
  if (k === 'Escape' && pending !== null) { pending = null; render(); e.preventDefault(); }
}
window.addEventListener('keydown', combatKey);

/* ---------- boot ---------- */
window.addEventListener('DOMContentLoaded', () => {
  loadMeta();
  startIdle();
  SCREEN = 'title';
  render();
});
// save on exit so idle/offline timing stays accurate
window.addEventListener('beforeunload', () => { try { saveMeta(); } catch (e) {} });
