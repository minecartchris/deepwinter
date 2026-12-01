/* ============================================================
   DEEPWINTER — game data
   Cards, enemies, encounters, events, and reward pools.
   Card .play(inst, ti) functions call the fx* helpers defined
   in game.js and act on the global combat state S.
   ============================================================ */

/* ---------- CARDS ----------
   inst = { id, upg }  (an instance of a card in your deck)
   A card def has: name, cost, type, target, desc(inst), play(inst, ti)
   target: 'enemy' | 'all' | 'self' | 'none'
*/
const CARDS = {
  // --- starter deck ---
  pick_swing: {
    name: 'Pick Swing', cost: 1, type: 'attack', target: 'enemy', starter: true,
    desc: i => `Deal <b>${i.upg ? 9 : 6}</b> damage.`,
    play: (i, ti) => fxDamage(ti, i.upg ? 9 : 6),
  },
  brace: {
    name: 'Brace', cost: 1, type: 'skill', target: 'self', starter: true,
    desc: i => `Gain <b>${i.upg ? 8 : 5}</b> block.`,
    play: i => fxBlock(i.upg ? 8 : 5),
  },
  dynamite: {
    name: 'Dynamite', cost: 2, type: 'attack', target: 'enemy', starter: true,
    desc: i => `Deal <b>${i.upg ? 18 : 14}</b> damage.`,
    play: (i, ti) => fxDamage(ti, i.upg ? 18 : 14),
  },

  // --- reward / unlockable pool ---
  lantern_oil: {
    name: 'Lantern Oil', cost: 1, type: 'skill', target: 'none', rarity: 'common',
    desc: i => `Draw <b>${i.upg ? 3 : 2}</b> cards.`,
    play: i => fxDraw(i.upg ? 3 : 2),
  },
  ice_spike: {
    name: 'Ice Spike', cost: 1, type: 'attack', target: 'enemy', rarity: 'common',
    desc: i => `Deal <b>4</b> and apply <b>${i.upg ? 3 : 2}</b> Chill.`,
    play: (i, ti) => { fxDamage(ti, 4); fxChill(ti, i.upg ? 3 : 2); },
  },
  deep_breath: {
    name: 'Deep Breath', cost: 0, type: 'skill', target: 'self', rarity: 'common',
    desc: i => `Gain <b>${i.upg ? 5 : 3}</b> block. Exhaust.`,
    exhaust: true,
    play: i => fxBlock(i.upg ? 5 : 3),
  },
  heavy_pick: {
    name: 'Heavy Pick', cost: 2, type: 'attack', target: 'enemy', rarity: 'common',
    desc: i => `Deal <b>${i.upg ? 14 : 10}</b> damage.`,
    play: (i, ti) => fxDamage(ti, i.upg ? 14 : 10),
  },
  iron_brace: {
    name: 'Iron Brace', cost: 1, type: 'skill', target: 'self', rarity: 'common',
    desc: i => `Gain <b>${i.upg ? 12 : 9}</b> block.`,
    play: i => fxBlock(i.upg ? 12 : 9),
  },
  cave_in: {
    name: 'Cave-In', cost: 2, type: 'attack', target: 'all', rarity: 'uncommon',
    desc: i => `Deal <b>${i.upg ? 11 : 8}</b> to ALL enemies.`,
    play: i => fxDamageAll(i.upg ? 11 : 8),
  },
  frost_nova: {
    name: 'Frost Nova', cost: 1, type: 'attack', target: 'all', rarity: 'uncommon',
    desc: i => `Deal <b>3</b> and <b>${i.upg ? 2 : 1}</b> Chill to ALL.`,
    play: i => fxDamageAll(3, i.upg ? 2 : 1),
  },
  second_wind: {
    name: 'Second Wind', cost: 1, type: 'skill', target: 'none', rarity: 'common',
    desc: i => `Gain <b>4</b> block and draw <b>${i.upg ? 2 : 1}</b>.`,
    play: i => { fxBlock(4); fxDraw(i.upg ? 2 : 1); },
  },
  warm_coal: {
    name: 'Warm Coal', cost: 1, type: 'skill', target: 'self', rarity: 'common',
    desc: i => `Heal <b>${i.upg ? 8 : 5}</b> HP. Exhaust.`,
    exhaust: true,
    play: i => fxHeal(i.upg ? 8 : 5),
  },
  frostbite: {
    name: 'Frostbite', cost: 1, type: 'attack', target: 'enemy', rarity: 'common',
    desc: i => `Deal <b>3</b> and apply <b>${i.upg ? 4 : 3}</b> Chill.`,
    play: (i, ti) => { fxDamage(ti, 3); fxChill(ti, i.upg ? 4 : 3); },
  },
  shatter: {
    name: 'Shatter', cost: 1, type: 'attack', target: 'enemy', rarity: 'uncommon',
    desc: i => `Deal <b>6</b>. If the target is Chilled, deal <b>${i.upg ? 16 : 12}</b> instead.`,
    play: (i, ti) => { const e = S.enemies[ti]; fxDamage(ti, (e && e.chill > 0) ? (i.upg ? 16 : 12) : 6); },
  },
  overcharge: {
    name: 'Overcharge', cost: 2, type: 'attack', target: 'enemy', rarity: 'uncommon',
    desc: i => `Deal <b>4</b> damage <b>${i.upg ? 4 : 3}</b> times.`,
    play: (i, ti) => { for (let k = 0; k < (i.upg ? 4 : 3); k++) fxDamage(ti, 4); },
  },
  kindling: {
    name: 'Kindling', cost: 1, type: 'skill', target: 'self', rarity: 'common', exhaust: true,
    desc: i => `Heal <b>${i.upg ? 8 : 5}</b> and draw <b>1</b>. Exhaust.`,
    play: i => { fxHeal(i.upg ? 8 : 5); fxDraw(1); },
  },
};

const REWARD_POOL = [
  'lantern_oil', 'ice_spike', 'deep_breath', 'heavy_pick',
  'iron_brace', 'cave_in', 'frost_nova', 'second_wind', 'warm_coal',
  'frostbite', 'shatter', 'overcharge', 'kindling',
];

/* ---------- ENEMIES ----------
   An enemy def has: name, emoji, hp, and ai(e) -> intent.
   intent = { type:'attack'|'block'|'buff', value, hits?, label }
   e._t is a per-enemy turn counter (advanced after it acts).
*/
const ENEMIES = {
  frost_sprite: {
    name: 'Frost Sprite', emoji: '❄️', hp: 14,
    ai: e => ({ type: 'attack', value: 5, label: '🗡 5' }),
  },
  icicle_bat: {
    name: 'Icicle Bat', emoji: '🦇', hp: 11,
    ai: e => ({ type: 'attack', value: 3, hits: 2, label: '🗡 3×2' }),
  },
  snow_wisp: {
    name: 'Snow Wisp', emoji: '🌬️', hp: 9,
    ai: e => (e._t % 3 === 2)
      ? ({ type: 'block', value: 6, label: '🛡 6' })
      : ({ type: 'attack', value: 4, label: '🗡 4' }),
  },
  blizzard_hound: {
    name: 'Blizzard Hound', emoji: '🐺', hp: 16,
    ai: e => (e._t % 3 === 2)
      ? ({ type: 'block', value: 6, label: '🛡 6' })
      : ({ type: 'attack', value: 5, hits: 2, label: '🗡 5×2' }),
  },
  pebble_golem: {
    name: 'Pebble Golem', emoji: '🪨', hp: 24,
    ai: e => (e._t % 2 === 0)
      ? ({ type: 'block', value: 8, label: '🛡 8' })
      : ({ type: 'attack', value: 12, label: '🗡 12' }),
  },
  // elite
  frost_troll: {
    name: 'Frost Troll', emoji: '👹', hp: 42, elite: true,
    ai: e => (e._t % 3 === 2)
      ? ({ type: 'attack', value: 16, label: '🗡 16' })
      : ({ type: 'attack', value: 8, label: '🗡 8' }),
  },
  // boss
  hoarfrost_warden: {
    name: 'Hoarfrost Warden', emoji: '🛡️', hp: 68, boss: true,
    ai: e => {
      const cycle = [
        { type: 'attack', value: 10, label: '🗡 10' },
        { type: 'block', value: 12, label: '🛡 12' },
        { type: 'attack', value: 8, hits: 2, label: '🗡 8×2' },
      ];
      return cycle[e._t % cycle.length];
    },
  },
};

/* ---------- ENCOUNTERS (which enemies show up) ---------- */
const ENCOUNTERS = {
  battle: [
    ['frost_sprite'],
    ['icicle_bat'],
    ['snow_wisp', 'snow_wisp'],
    ['frost_sprite', 'icicle_bat'],
    ['pebble_golem'],
    ['blizzard_hound'],
    ['frost_sprite', 'blizzard_hound'],
  ],
  elite: [
    ['frost_troll'],
    ['pebble_golem', 'snow_wisp'],
  ],
  boss: [
    ['hoarfrost_warden'],
  ],
};

/* ---------- EVENTS ----------
   choices call effect helpers; each returns a short result line.
*/
/* ---------- RELICS (permanent passives, bought in the Shaft) ---------- */
const RELICS = {
  miners_grit: { name: "Miner's Grit", emoji: '💪', desc: '+1 energy every combat.', cost: 240 },
  ember_core: { name: 'Ember Core', emoji: '🔥', desc: 'Start each combat with 4 block.', cost: 180 },
  rich_veins: { name: 'Rich Veins', emoji: '💰', desc: '+50% Ore from battles.', cost: 300 },
};

/* ---------- FORGE (cards you can permanently add to your starting deck) ---------- */
const FORGE_POOL = ['lantern_oil', 'ice_spike', 'iron_brace', 'heavy_pick', 'cave_in', 'frostbite', 'shatter'];

/* ---------- EVENTS ----------
   choices call effect helpers; each returns a short result line.
*/
const EVENTS = [
  {
    title: 'Frozen Cache',
    text: 'A chest crusted in ice sits in an alcove. You could pry it open — but the cold bites.',
    choices: [
      { label: 'Pry it open (−6 HP, +Ore)', run: () => { evtDamage(6); return `You take 6 damage and dig out ${evtOre(35)} Ore.`; } },
      { label: 'Leave it', run: () => 'You move on, fingers intact.' },
    ],
  },
  {
    title: 'Warm Spring',
    text: 'Steam rises from a pool of meltwater. It smells faintly of minerals.',
    choices: [
      { label: 'Rest in it (heal 14)', run: () => { evtHeal(14); return 'Warmth seeps into your bones. +14 HP.'; } },
      { label: 'Pan for Ore (+Ore)', run: () => `You sift the silt. +${evtOre(18)} Ore.` },
    ],
  },
  {
    title: 'Pale Fungus',
    text: 'Glowing mushrooms cluster on the wall. One of the club members swore these were edible.',
    choices: [
      { label: 'Eat it (+4 Max HP, −3 HP)', run: () => { evtMaxHp(4); evtDamage(3); return 'Bitter, then bracing. +4 Max HP, −3 HP.'; } },
      { label: "Don't risk it", run: () => 'Probably wise.' },
    ],
  },
];
