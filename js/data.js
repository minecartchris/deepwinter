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
    desc: i => `Deal <b>${i.upg ? 10 : 7}</b> damage.`,
    play: (i, ti) => fxDamage(ti, i.upg ? 10 : 7),
  },
  brace: {
    name: 'Brace', cost: 1, type: 'skill', target: 'self', starter: true, block: 5,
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
    name: 'Deep Breath', cost: 0, type: 'skill', target: 'self', rarity: 'common', block: 3,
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
    name: 'Iron Brace', cost: 1, type: 'skill', target: 'self', rarity: 'common', block: 9,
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
    name: 'Second Wind', cost: 1, type: 'skill', target: 'none', rarity: 'common', block: 4,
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

  // --- status cards ---
  venom_pick: {
    name: 'Venom Pick', cost: 1, type: 'attack', target: 'enemy', rarity: 'common',
    desc: i => `Deal <b>4</b> and apply <b>${i.upg ? 4 : 3}</b> Poison.`,
    play: (i, ti) => { fxDamage(ti, 4); fxPoison(ti, i.upg ? 4 : 3); },
  },
  toxic_cloud: {
    name: 'Toxic Cloud', cost: 1, type: 'skill', target: 'all', rarity: 'uncommon',
    desc: i => `Apply <b>${i.upg ? 5 : 4}</b> Poison to ALL enemies.`,
    play: i => livingIdx().forEach(ti => fxPoison(ti, i.upg ? 5 : 4)),
  },
  detonate: {
    name: 'Detonate', cost: 1, type: 'attack', target: 'enemy', rarity: 'uncommon',
    desc: i => `Deal <b>${i.upg ? 6 : 4}</b> plus <b>2×</b> the target's Poison.`,
    play: (i, ti) => { const e = S.enemies[ti]; const p = e ? (e.poison || 0) : 0; fxDamage(ti, (i.upg ? 6 : 4) + p * 2); },
  },
  expose: {
    name: 'Expose', cost: 0, type: 'skill', target: 'enemy', rarity: 'common',
    desc: i => `Apply <b>${i.upg ? 3 : 2}</b> Vulnerable.`,
    play: (i, ti) => fxVuln(ti, i.upg ? 3 : 2),
  },
  bash: {
    name: 'Bash', cost: 2, type: 'attack', target: 'enemy', rarity: 'common',
    desc: i => `Deal <b>${i.upg ? 11 : 8}</b> and apply <b>2</b> Vulnerable.`,
    play: (i, ti) => { fxDamage(ti, i.upg ? 11 : 8); fxVuln(ti, 2); },
  },
  hamstring: {
    name: 'Hamstring', cost: 1, type: 'attack', target: 'enemy', rarity: 'common',
    desc: i => `Deal <b>5</b> and apply <b>${i.upg ? 2 : 1}</b> Weak.`,
    play: (i, ti) => { fxDamage(ti, 5); fxWeaken(ti, i.upg ? 2 : 1); },
  },
  sharpen: {
    name: 'Sharpen', cost: 1, type: 'skill', target: 'self', rarity: 'uncommon',
    desc: i => `Gain <b>${i.upg ? 3 : 2}</b> Might.`,
    play: i => fxMight(i.upg ? 3 : 2),
  },
  war_cry: {
    name: 'War Cry', cost: 1, type: 'skill', target: 'self', rarity: 'common',
    desc: i => `Gain <b>1</b> Might and draw <b>${i.upg ? 2 : 1}</b>.`,
    play: i => { fxMight(1); fxDraw(i.upg ? 2 : 1); },
  },
  mend: {
    name: 'Mend', cost: 1, type: 'skill', target: 'self', rarity: 'common',
    desc: i => `Gain <b>${i.upg ? 4 : 3}</b> Regen (heal each turn).`,
    play: i => fxRegen(i.upg ? 4 : 3),
  },
  siphon: {
    name: 'Siphon', cost: 1, type: 'attack', target: 'enemy', rarity: 'common',
    desc: i => `Deal <b>5</b> and heal <b>${i.upg ? 5 : 3}</b>.`,
    play: (i, ti) => { fxDamage(ti, 5); fxHeal(i.upg ? 5 : 3); },
  },
  surge: {
    name: 'Surge', cost: 0, type: 'skill', target: 'self', rarity: 'uncommon', exhaust: true,
    desc: i => `Gain <b>${i.upg ? 2 : 1}</b> energy. Exhaust.`,
    play: i => fxEnergy(i.upg ? 2 : 1),
  },

  // --- leech: hurts them and heals you, every turn ---
  barbed_pick: {
    name: 'Barbed Pick', cost: 1, type: 'attack', target: 'enemy', rarity: 'common',
    desc: i => `Deal <b>5</b> and apply <b>${i.upg ? 3 : 2}</b> Leech.`,
    play: (i, ti) => { fxDamage(ti, 5); fxLeech(ti, i.upg ? 3 : 2); },
  },
  leech_moss: {
    name: 'Leech Moss', cost: 1, type: 'skill', target: 'enemy', rarity: 'uncommon',
    desc: i => `Apply <b>${i.upg ? 4 : 3}</b> Leech.`,
    play: (i, ti) => fxLeech(ti, i.upg ? 4 : 3),
  },
  hungry_roots: {
    name: 'Hungry Roots', cost: 2, type: 'skill', target: 'all', rarity: 'rare',
    desc: i => `Apply <b>${i.upg ? 4 : 3}</b> Leech to ALL enemies.`,
    play: i => livingIdx().forEach(ti => fxLeech(ti, i.upg ? 4 : 3)),
  },

  // --- tricks ---
  snowball: {
    name: 'Snowball', cost: 0, type: 'attack', target: 'enemy', rarity: 'common',
    desc: i => `Deal <b>${snowballDamage(i)}</b>. Grows by <b>${i.upg ? 3 : 2}</b> each time you play one this fight.`,
    play: (i, ti) => { const d = snowballDamage(i); S.snowballs++; fxDamage(ti, d); },
  },
  blood_pact: {
    name: 'Blood Pact', cost: 0, type: 'skill', target: 'self', rarity: 'uncommon', hpCost: 4,
    desc: i => `Lose <b>4</b> HP. Gain <b>${i.upg ? 3 : 2}</b> energy.`,
    play: i => { fxLoseHp(4); fxEnergy(i.upg ? 3 : 2); },
  },
  thorn_coat: {
    name: 'Thorn Coat', cost: 1, type: 'skill', target: 'self', rarity: 'uncommon',
    desc: i => `Gain <b>${i.upg ? 4 : 3}</b> Thorns for this fight.`,
    play: i => fxThorns(i.upg ? 4 : 3),
  },
  feast: {
    name: 'Feast', cost: 1, type: 'skill', target: 'enemy', rarity: 'uncommon',
    desc: i => `Use up all the target's Leech at once.${i.upg ? ' Draw <b>1</b>.' : ''}`,
    play: (i, ti) => { fxFeast(ti); if (i.upg) fxDraw(1); },
  },
  echo: {
    name: 'Echo', cost: 1, type: 'skill', target: 'self', rarity: 'rare',
    desc: i => `Your next card is played twice.${i.upg ? ' Draw <b>1</b>.' : ''}`,
    play: i => { S.player.echo++; if (i.upg) fxDraw(1); },
  },

  // --- rare power cards ---
  reap: {
    name: 'Reap', cost: 2, type: 'attack', target: 'enemy', rarity: 'rare',
    desc: i => `Deal <b>${i.upg ? 20 : 16}</b> damage.`,
    play: (i, ti) => fxDamage(ti, i.upg ? 20 : 16),
  },
  bulwark: {
    name: 'Bulwark', cost: 2, type: 'skill', target: 'self', rarity: 'rare', block: 16,
    desc: i => `Gain <b>${i.upg ? 20 : 16}</b> block.`,
    play: i => fxBlock(i.upg ? 20 : 16),
  },
  lifedrain: {
    name: 'Lifedrain', cost: 2, type: 'attack', target: 'enemy', rarity: 'rare',
    desc: i => `Deal <b>8</b> and heal <b>${i.upg ? 8 : 6}</b>.`,
    play: (i, ti) => { fxDamage(ti, 8); fxHeal(i.upg ? 8 : 6); },
  },
  avalanche: {
    name: 'Avalanche', cost: 2, type: 'attack', target: 'all', rarity: 'rare',
    desc: i => `Deal <b>${i.upg ? 12 : 9}</b> and <b>2</b> Chill to ALL.`,
    play: i => fxDamageAll(i.upg ? 12 : 9, 2),
  },
  rampage: {
    name: 'Rampage', cost: 1, type: 'attack', target: 'enemy', rarity: 'uncommon',
    desc: i => `Deal <b>5</b> and gain <b>${i.upg ? 2 : 1}</b> Might.`,
    play: (i, ti) => { fxDamage(ti, 5); fxMight(i.upg ? 2 : 1); },
  },
};

const REWARD_POOL = [
  'lantern_oil', 'ice_spike', 'deep_breath', 'heavy_pick',
  'iron_brace', 'cave_in', 'frost_nova', 'second_wind', 'warm_coal',
  'frostbite', 'shatter', 'overcharge', 'kindling',
  'venom_pick', 'toxic_cloud', 'detonate', 'expose', 'bash',
  'hamstring', 'sharpen', 'war_cry', 'mend', 'siphon', 'surge',
  'reap', 'bulwark', 'lifedrain', 'avalanche', 'rampage',
  'barbed_pick', 'leech_moss', 'hungry_roots',
  'snowball', 'blood_pact', 'thorn_coat', 'feast', 'echo',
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
  frost_hexer: {
    name: 'Frost Hexer', emoji: '🧙', hp: 16,
    ai: e => (e._t % 3 === 2) ? ({ type: 'debuff', stat: 'weak', value: 1 }) : ({ type: 'attack', value: 5 }),
  },
  venom_spider: {
    name: 'Venom Spider', emoji: '🕷️', hp: 14,
    ai: e => (e._t % 3 === 2) ? ({ type: 'debuff', stat: 'vuln', value: 1 }) : ({ type: 'attack', value: 4 }),
  },
  ice_wraith: {
    name: 'Ice Wraith', emoji: '👻', hp: 18,
    ai: e => (e._t % 4 === 3) ? ({ type: 'buff', value: 2 }) : ({ type: 'attack', value: 6 }),
  },
  // elites
  frost_troll: {
    name: 'Frost Troll', emoji: '👹', hp: 42, elite: true,
    ai: e => (e._t % 3 === 2)
      ? ({ type: 'attack', value: 16, label: '🗡 16' })
      : ({ type: 'attack', value: 8, label: '🗡 8' }),
  },
  yeti: {
    name: 'Yeti', emoji: '🧌', hp: 50, elite: true,
    ai: e => {
      const m = e._t % 3;
      if (m === 1) return { type: 'buff', value: 2 };
      if (m === 2) return { type: 'attack', value: 16 };
      return { type: 'attack', value: 8 };
    },
  },
  // bosses (rotate by depth)
  hoarfrost_warden: {
    name: 'Hoarfrost Warden', emoji: '🛡️', hp: 74, boss: true,
    ai: e => {
      const cycle = [
        { type: 'attack', value: 9 },
        { type: 'block', value: 10 },
        { type: 'attack', value: 6, hits: 2 },
      ];
      return cycle[e._t % cycle.length];
    },
    rage: 'The Warden throws down its shield!',
    ai2: e => [
      { type: 'attack', value: 13 },
      { type: 'attack', value: 5, hits: 3 },
      { type: 'buff', value: 1 },
    ][e._t % 3],
  },
  frozen_titan: {
    name: 'Frozen Titan', emoji: '🗿', hp: 79, boss: true,
    ai: e => {
      const cycle = [
        { type: 'attack', value: 12 },
        { type: 'debuff', stat: 'vuln', value: 1 },
        { type: 'attack', value: 9, hits: 2 },
        { type: 'block', value: 16 },
      ];
      return cycle[e._t % cycle.length];
    },
    rage: 'The Titan starts to crack!',
    ai2: e => [
      { type: 'attack', value: 6, hits: 3 },
      { type: 'debuff', stat: 'weak', value: 1 },
      { type: 'attack', value: 18 },
    ][e._t % 3],
  },
  blizzard_serpent: {
    name: 'Blizzard Serpent', emoji: '🐍', hp: 77, boss: true,
    ai: e => {
      const cycle = [
        { type: 'attack', value: 5, hits: 3 },
        { type: 'debuff', stat: 'weak', value: 2 },
        { type: 'buff', value: 1 },
        { type: 'attack', value: 15 },
      ];
      return cycle[e._t % cycle.length];
    },
    rage: 'The Serpent coils for the kill!',
    ai2: e => [
      { type: 'attack', value: 4, hits: 4 },
      { type: 'debuff', stat: 'vuln', value: 1 },
      { type: 'attack', value: 16 },
    ][e._t % 3],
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
    ['frost_hexer'],
    ['venom_spider', 'snow_wisp'],
    ['ice_wraith'],
    ['frost_hexer', 'icicle_bat'],
    ['venom_spider', 'venom_spider'],
  ],
  elite: [
    ['frost_troll'],
    ['yeti'],
    ['pebble_golem', 'frost_hexer'],
    ['ice_wraith', 'blizzard_hound'],
  ],
  boss: [
    ['hoarfrost_warden'],
    ['frozen_titan'],
    ['blizzard_serpent'],
  ],
};

/* ---------- EVENTS ----------
   choices call effect helpers; each returns a short result line.
*/
/* ---------- RELICS (permanent passives, bought in the Shaft) ---------- */
const RELICS = {
  miners_grit: { name: "Miner's Grit", icon: 'bolt', desc: '+1 energy every combat.', cost: 240 },
  ember_core: { name: 'Ember Core', icon: 'coal', desc: 'Start each combat with 4 block.', cost: 180 },
  rich_veins: { name: 'Rich Veins', icon: 'ore', desc: '+50% Ore from battles.', cost: 300 },
  whetstone: { name: 'Whetstone', icon: 'whet', desc: 'Start each combat with +1 Might.', cost: 260 },
  cold_iron: { name: 'Cold Iron', icon: 'spike', desc: 'Enemies start combat with 1 Vulnerable.', cost: 230 },
  thick_hide: { name: 'Thick Hide', icon: 'ironshield', desc: 'Gain 3 block at the start of each turn.', cost: 280 },
  quick_draw: { name: 'Quick Hands', icon: 'cards', desc: 'Draw 1 extra card each turn.', cost: 300 },
  field_kit: { name: 'Field Kit', icon: 'mend', desc: 'Heal 5 at the start of each combat.', cost: 200 },
  lucky_coin: { name: 'Lucky Coin', icon: 'coin', desc: '+25% Ore from battles.', cost: 220 },
  ration: { name: 'Iron Ration', icon: 'heart', desc: '+12 Max HP.', cost: 240 },
};

/* ---------- BOSS PRIZES (pick 1 of 3 after a boss; they last until you go home or lose) ---------- */
const BOONS = {
  full_lamp: { name: 'Overfull Lamp', icon: 'lantern', desc: '+1 energy each turn, but draw 1 less card.' },
  bear_heart: { name: 'Bear Heart', icon: 'heart', desc: '+30 max HP.' },
  frozen_crown: { name: 'Frozen Crown', icon: 'crown', desc: 'Enemies start each fight with 3 Chill.' },
  root_heart: { name: 'Root Heart', icon: 'roots', desc: 'Enemies start each fight with 3 Leech.' },
  black_powder: { name: 'Black Powder', icon: 'dynamite', desc: 'Your first attack each turn deals 50% more damage.' },
  iron_skin: { name: 'Iron Skin', icon: 'ironshield', desc: 'Keep up to 10 block between turns.' },
  cursed_pick: { name: 'Cursed Pick', icon: 'heavypick', desc: 'Start each fight with 3 Might, but also 2 Vulnerable.' },
  thorn_crown: { name: 'Thorn Crown', icon: 'thorns', desc: 'Start each fight with 4 Thorns.' },
  echo_stone: { name: 'Echo Stone', icon: 'echo', desc: 'The first card you play each fight is played twice.' },
  deep_pockets: { name: 'Deep Pockets', icon: 'satchel', desc: 'Carry 4 potions, and find one after every fight.' },
};

/* ---------- POTIONS (one use each; free to drink on your turn) ---------- */
const POTIONS = {
  healing: { name: 'Healing Potion', color: '#e2483d', desc: 'Heal 20 HP.', use: () => fxHeal(20) },
  fire: { name: 'Fire Flask', color: '#ff8a2b', desc: 'All enemies lose 12 HP. Ignores block.', use: () => livingIdx().forEach(ti => bite(S.enemies[ti], 12, 'big')) },
  frost: { name: 'Frost Flask', color: '#6fc3f7', desc: 'Give all enemies 4 Chill.', use: () => livingIdx().forEach(ti => fxChill(ti, 4)) },
  leech: { name: 'Leech Brew', color: '#d9567c', desc: 'Give all enemies 4 Leech.', use: () => livingIdx().forEach(ti => fxLeech(ti, 4)) },
  stone: { name: 'Stone Tonic', color: '#8fa3b8', desc: 'Gain 16 block.', use: () => fxBlock(16) },
  might: { name: 'Miner\'s Stout', color: '#b9722c', desc: 'Gain 3 Might.', use: () => fxMight(3) },
  spark: { name: 'Spark Water', color: '#ffd35a', desc: 'Gain 2 energy.', use: () => fxEnergy(2) },
  coffee: { name: 'Hot Coffee', color: '#6b4226', desc: 'Draw 3 cards.', use: () => fxDraw(3) },
};

/* ---------- ROOMS: how likely each kind is, by floor (0 = first) ---------- */
const ROOM_WEIGHTS = f => [
  ['battle', 5], ['camp', 2], ['treasure', 2], ['event', 2],
  ['trader', f >= 2 ? 1 : 0], ['elite', f >= 4 ? 2 : 0],
];

/* ---------- FORGE (cards you can permanently add to your starting deck) ---------- */
const FORGE_POOL = ['lantern_oil', 'ice_spike', 'iron_brace', 'heavy_pick', 'cave_in', 'frostbite', 'shatter', 'venom_pick', 'bash', 'sharpen', 'war_cry', 'siphon', 'barbed_pick'];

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
  {
    title: 'Abandoned Pack',
    text: 'A climber’s pack, frozen to the rock. Someone didn’t make it back up.',
    choices: [
      { label: 'Take the tool (+a card)', run: () => evtAddCard() },
      { label: 'Just grab the Ore', run: () => `You pocket ${evtOre(24)} Ore.` },
    ],
  },
  {
    title: 'Collapsed Tunnel',
    text: 'The passage is caved in. You can dig through, but the rock is sharp and the air is thin.',
    choices: [
      { label: 'Dig through (−8 HP, +Ore)', run: () => { evtDamage(8); return `You break through, bleeding, with ${evtOre(45)} Ore.`; } },
      { label: 'Find another way', run: () => 'You backtrack and lose nothing but time.' },
    ],
  },
  {
    title: "Old Miner's Rest",
    text: 'A dry bedroll and a cold lantern sit in a carved nook. A small bone charm rests on the pillow.',
    choices: [
      { label: 'Sleep (heal 20)', run: () => { evtHeal(20); return 'You wake warmer and steadier. +20 HP.'; } },
      { label: 'Take the charm (+6 Max HP)', run: () => { evtMaxHp(6); return 'The charm hums faintly. +6 Max HP.'; } },
    ],
  },
];
