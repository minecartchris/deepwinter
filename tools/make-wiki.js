/* Writes the game wiki (docs/wiki) from the game's own data, so the
   numbers always match. After changing cards, enemies or upgrades run:
       node tools/make-wiki.js
   It also writes build/github-wiki, the same pages laid out for
   GitHub's Wiki tab. To publish that:  sh tools/publish-wiki.sh     */
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..'), out = path.join(root, 'docs', 'wiki'), img = path.join(out, 'img');
const noop = () => {};
const el = { addEventListener: noop, classList: { toggle: noop } };
const ctx = { console, setTimeout: noop, setInterval: noop, clearInterval: noop, localStorage: { getItem: () => null, setItem: noop },
  addEventListener: noop, document: { addEventListener: noop, getElementById: () => null, querySelector: () => null, body: el } };
ctx.window = ctx; vm.createContext(ctx);
for (const f of ['art', 'data', 'surface', 'game']) vm.runInContext(fs.readFileSync(path.join(root, 'js', f + '.js'), 'utf8'), ctx, { filename: f });
const get = code => vm.runInContext(code, ctx);
const [CARDS, ENEMIES, ENC, RELICS, UPG, EVENTS, STATUS, GLYPH, FIG, ART, DECOR, FORGE, POOL, WEIGHT] =
  ['CARDS', 'ENEMIES', 'ENCOUNTERS', 'RELICS', 'UPG', 'EVENTS', 'STATUS_INFO', 'GLYPH', 'FIG', 'CARD_ART', 'DECOR', 'FORGE_POOL', 'REWARD_POOL', 'RARITY_WEIGHT'].map(get);
const [BOONS, POTIONS, ROOMS] = ['BOONS', 'POTIONS', 'ROOM_WEIGHTS'].map(get);
get('META = defaultMeta(); META.deck = starterDeck();');
const mult = (depth, floor) => get(`RUN = { depth: ${depth}, boons: [] }; foeMult()`) * (1 + 0.02 * (floor - 1));

fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(img, { recursive: true });
const NL = '\n';
const md = s => s.replace(/<b>/g, '**').replace(/<\/b>/g, '**');
const table = (head, rows) => ['| ' + head.join(' | ') + ' |', '|' + head.map(() => '---').join('|') + '|', ...rows.map(r => '| ' + r.join(' | ') + ' |')].join(NL) + NL;
const pic = (file, w, alt) => `<img src="img/${file}.svg" width="${w}" alt="${alt || ''}">`;
function saveFig(key) {
  fs.writeFileSync(path.join(img, key + '.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -14 172 172"><rect x="-6" y="-14" width="172" height="172" rx="10" fill="#241a12"/>${FIG[key]}</svg>` + NL);
}
function saveGlyph(name, light, shade, file) {
  const body = GLYPH[name].replace(/currentColor/g, light).replace(/var\(--g2\)/g, shade);
  fs.writeFileSync(path.join(img, file + '.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -6 76 76"><rect x="-6" y="-6" width="76" height="76" rx="6" fill="#dfca9f"/>${body}</svg>` + NL);
}
const nav = '[Home](README.md) | [Cards](Cards.md) | [Enemies](Enemies.md) | [Effects](Effects.md) | [Levels](Levels.md) | [Upgrades](Upgrades.md) | [Potions and prizes](Potions-and-prizes.md) | [Surface](Surface.md)' + NL + NL;
const page = (file, title, body) => fs.writeFileSync(path.join(out, file), `# ${title}${NL}${NL}${nav}${body.trim()}${NL}`);

/* ---------- cards ---------- */
const cardIds = Object.keys(CARDS), TARGET = { enemy: 'One enemy', all: 'All enemies', self: 'You', none: 'You' };
cardIds.forEach(id => { const a = CARDS[id].type === 'attack'; saveGlyph(ART[id], a ? '#96301a' : '#21466a', a ? '#cf7340' : '#6796ba', 'card_' + id); });
const cardRow = id => { const c = CARDS[id], b = c.desc({ id, upg: false }), u = c.desc({ id, upg: true });
  return [pic('card_' + id, 44), `**${c.name}**`, c.cost, c.type === 'attack' ? 'Attack' : 'Skill', TARGET[c.target], md(b), u === b ? 'No change' : md(u)]; };
const cardHead = ['', 'Card', 'Energy', 'Type', 'Hits', 'What it does', 'Upgraded'];
const starters = {}; get('starterDeck()').forEach(c => { starters[c.id] = (starters[c.id] || 0) + 1; });
const wt = POOL.reduce((t, id) => t + WEIGHT[CARDS[id].rarity], 0);
const share = r => Math.round(100 * POOL.filter(id => CARDS[id].rarity === r).length * WEIGHT[r] / wt);
page('Cards.md', 'Cards', `There are ${cardIds.length} cards. You keep your deck between runs. It holds 14 cards to begin with, and [Bigger Satchel](Upgrades.md) raises that.

## Getting cards
- **After a fight or in a Pocket:** pick 1 of 3. The first card offered is common about ${share('common')}% of the time, uncommon ${share('uncommon')}% and rare ${share('rare')}%.
- **Workshop:** pay Ore to forge one. You can forge ${FORGE.map(id => CARDS[id].name).join(', ')}.
- **Campfires:** upgrade one card, or remove one you don't want. You can't go below 5 cards.
- **Exhaust** means the card is gone until the next fight.

## Starting deck
${table(['Copies', ...cardHead], Object.keys(starters).map(id => [starters[id], ...cardRow(id)]))}
${[['common', 'Common'], ['uncommon', 'Uncommon'], ['rare', 'Rare']].map(([r, n]) => `## ${n}${NL}${table(cardHead, cardIds.filter(id => CARDS[id].rarity === r).map(cardRow))}`).join(NL)}`);

/* ---------- enemies ---------- */
const say = it => it.type === 'attack' ? `Hits for **${it.value}**${it.hits > 1 ? `, ${it.hits} times` : ''}` : it.type === 'block' ? `Gains **${it.value}** block`
  : it.type === 'debuff' ? `Gives you **${it.value}** ${STATUS[it.stat][0]}` : `Gains **${it.value}** Might`;
function pattern(key, ai) {
  const seq = []; for (let t = 0; t < 12; t++) seq.push(say(ENEMIES[key][ai || 'ai']({ _t: t })));
  for (let n = 1; n <= 6; n++) if (seq.every((s, i) => s === seq[i % n])) return seq.slice(0, n);
  return seq;
}
Object.keys(ENEMIES).forEach(saveFig);
function enemyBlock(key) {
  const e = ENEMIES[key], p = pattern(key), boss = e.boss, floor = boss ? 9 : e.elite ? 5 : 1;
  const hp = [1, 2, 3, 4].map(d => Math.round(e.hp * mult(d, floor)));
  return `### ${e.name}${NL}${NL}${pic(key, 120, e.name)}${NL}${NL}**HP** at depth 1 / 2 / 3 / 4: ${hp.join(' / ')}${NL}${NL}` +
    (p.length === 1 ? `Every turn: ${p[0]}.${NL}` : `Repeats this order:${NL}${NL}${p.map((s, i) => `${i + 1}. ${s}`).join(NL)}${NL}`) +
    (e.ai2 ? `${NL}**At half HP:** ${e.rage} On its next move it switches to this order:${NL}${NL}${pattern(key, 'ai2').map((s, i) => `${i + 1}. ${s}`).join(NL)}${NL}` : '');
}
const names = g => g.map(k => ENEMIES[k].name).join(' + ');
const group = f => Object.keys(ENEMIES).filter(k => f(ENEMIES[k])).map(enemyBlock).join(NL);
page('Enemies.md', 'Enemies', `There are ${Object.keys(ENEMIES).length} enemies. The number above an enemy is exactly what it will hit you for this turn.

Moves below are listed at depth 1, floor 1. Everything an enemy does grows as you go deeper, see [Levels](Levels.md). HP is shown for the first floor each kind can appear on.

## Normal enemies
Found in **Veins**.

${group(e => !e.boss && !e.elite)}
**Groups you can meet:** ${ENC.battle.map(names).join('; ')}.

## Elites
Found in **Deep Veins**, from floor 5 down.

${group(e => e.elite)}
**Groups you can meet:** ${ENC.elite.map(names).join('; ')}.

## Bosses
One waits on floor 9 of every depth, and each changes its moves once it drops to half HP. The gold line on its HP bar marks the spot. They take turns: ${ENC.boss.map((g, i) => `depth ${i + 1} is the ${names(g)}`).join(', ')}, then it starts over.

${group(e => e.boss)}`);

/* ---------- effects ---------- */
const uses = w => cardIds.filter(id => new RegExp(w, 'i').test(CARDS[id].desc({ id, upg: false }))).map(id => CARDS[id].name).join(', ');
const foeUses = k => Object.values(ENEMIES).filter(e => [...Array(24).keys()].some(t => { const m = (t > 11 && e.ai2 ? e.ai2 : e.ai)({ _t: t }); return m.stat === k || (k === 'might' && m.type === 'buff'); })).map(e => e.name).join(', ');
const FX = [
  ['Block', 'Soaks damage before HP. Yours is gone at the start of your next turn; an enemy loses its block when it picks its next move.', uses('block'), ''],
  ['Poison', 'At the start of the enemy turn it loses this much HP, ignoring block. Then Poison drops by 1. So 4 Poison deals 4+3+2+1 = 10 in total.', uses('poison'), ''],
  ['Leech', 'Works like Poison, and you heal for the HP it takes. It ticks after Poison and before enemies attack, so the healing can save you.', uses('leech'), ''],
  ['Vulnerable', 'Takes 50% more attack damage, rounded up. Drops by 1 each round.', uses('vulnerable'), foeUses('vuln')],
  ['Weak', 'Attacks deal 25% less, rounded down. Drops by 1 each round.', uses('weak'), foeUses('weak')],
  ['Chill', 'Every hit from that enemy deals this much less, which is best against enemies that hit several times. Drops by 1 each round.', uses('chill'), ''],
  ['Might', 'Every hit deals this much more. Lasts the whole fight.', uses('might'), foeUses('might')],
  ['Thorns', 'Every time an enemy hits you, it loses this much HP, even if you blocked the hit. Ignores block. Lasts the whole fight.', uses('thorns'), ''],
  ['Echo', 'Your next card is played twice. If the first go defeats the target, the second picks another enemy. Echo cards themselves are not doubled.', uses('played twice'), ''],
  ['Regen', 'You heal this much at the start of your turn. Then it drops by 1.', uses('regen'), ''],
];
page('Effects.md', 'Effects', FX.map(([n, d, c, e]) => `## ${n}${NL}${d}${NL}${NL}- **Cards:** ${c}${e ? `${NL}- **Enemies that use it:** ${e}` : ''}`).join(NL + NL) + `

## Order of a round
1. Your Regen heals you, your old block goes away, energy refills and you draw 5 cards.
2. You play cards, then end your turn. Cards left in your hand are discarded.
3. Poison and Leech tick on enemies.
4. Enemies attack. After that, their debuffs and power-ups land.

The line above your miner ("You will lose 7 HP") already counts block, every effect on this page except Regen, and enemies that die before they finish attacking.

## Feast and Leech
**Feast** makes an enemy's Leech do everything it had left in one go. 4 Leech would have done 4+3+2+1, so Feast takes 10 HP and heals you 10.`);

/* ---------- levels ---------- */
const ore = (base, d) => Math.round(base * Math.pow(1.5, d - 1));
const chance = (k, f) => { const w = ROOMS(f), t = w.reduce((a, x) => a + x[1], 0), n = w.find(x => x[0] === k)[1]; return n ? Math.round(100 * n / t) + '%' : 'Never'; };
page('Levels.md', 'Levels', `A run is one **depth**: 9 floors with a boss on the last one. Beat it and you can go on to the next depth or go home. There is no last depth.

Going deeper starts a new depth at full HP. If you lose, you keep all the Ore you dug up and your whole deck.

## How it gets harder
Enemy HP, attacks, block, debuffs and Might are multiplied by depth, plus 2% for every floor after the first.

${table(['Depth', 'Floor 1', 'Floor 5', 'Floor 9 (boss)', 'Boss', 'Ore: Vein / Deep Vein / Pocket / Boss'], [1, 2, 3, 4, 5, 6].map(d => [d, ...[1, 5, 9].map(f => '×' + mult(d, f).toFixed(2)), names(ENC.boss[(d - 1) % ENC.boss.length]), [12, 26, 28, 60].map(b => ore(b, d)).join(' / ')]))}
## Rooms
Floor 1 has one room. Floors 2 to 8 offer 2 or 3, and at least one is always a fight.

${table(['Room', 'What happens', 'Floors 1 and 2', 'Floors 3 and 4', 'Floors 5 to 8'], [
  ['battle', 'Vein', 'A fight, then Ore, a card and sometimes a potion'], ['elite', 'Deep Vein', 'An elite fight for more Ore, a card and always a potion'], ['camp', 'Campfire', 'Heal 30% of your max HP, upgrade a card, or remove one'],
  ['treasure', 'Pocket', 'Free Ore and a card'], ['trader', 'Trader', 'Spend Ore from this run, see below'], ['event', 'Unknown', 'A random event']].map(([k, n, d]) => [n, d, ...[0, 2, 4].map(f => chance(k, f))]))}
The columns show how likely each single room is. Two rules nudge them: every floor needs a fight, and every depth has at least one Trader.

## Trader
Sells 3 cards, 2 potions, a hot meal (heals 30% of your max HP) and removes a card for you, once each. You can only spend Ore from this run. Prices grow with depth just like Ore does.

${table(['Depth', 'Common card', 'Uncommon card', 'Rare card', 'Potion', 'Hot meal', 'Remove a card'], [1, 2, 3, 4].map(d => [d, ...[18, 32, 55, 16, 18, 22].map(p => ore(p, d))]))}
## Events
${EVENTS.map(e => `### ${e.title}${NL}${e.text}${NL}${NL}${e.choices.map(c => '- ' + c.label).join(NL)}`).join(NL + NL)}

Ore from events grows with depth the same way as other Ore.`);

/* ---------- upgrades ---------- */
const costs = u => [...Array(u.max).keys()].map(l => u.cost(l)).join(', ');
const EFFECT = { miners: 'Idle Ore +50% of the base rate per level', shaft: 'Start your first depth 1 floor further down per level', lantern: '+8 max HP per level (you start with 58)', satchel: '+3 cards in your deck per level (you start with 14)' };
Object.keys(UPG).forEach(k => saveGlyph(UPG[k].icon, '#7a3b17', '#c98a4b', 'up_' + k));
Object.keys(RELICS).forEach(k => saveGlyph(RELICS[k].icon, '#7a3b17', '#c98a4b', 'relic_' + k));
page('Upgrades.md', 'Upgrades', `Everything here is bought with Ore at the Workshop and lasts forever.

## Workshop upgrades
${table(['', 'Upgrade', 'Max level', 'What it does', 'Cost of each level'], Object.keys(UPG).map(k => [pic('up_' + k, 44), `**${UPG[k].name}**`, UPG[k].max, EFFECT[k], costs(UPG[k])]))}
## Forge a card
Adds a card to your deck for good. The first costs 80 Ore and each one after costs 35% more: ${[...Array(6).keys()].map(n => Math.round(80 * Math.pow(1.35, n))).join(', ')} and so on.

## Relics
You can own one of each, and they all work together.

${table(['', 'Relic', 'Cost', 'What it does'], Object.keys(RELICS).map(k => [pic('relic_' + k, 44), `**${RELICS[k].name}**`, RELICS[k].cost, RELICS[k].desc]))}`);

/* ---------- potions and prizes ---------- */
Object.keys(BOONS).forEach(k => saveGlyph(BOONS[k].icon, '#8a5a10', '#d9a63c', 'prize_' + k));
Object.keys(POTIONS).forEach(k => saveGlyph('potion', '#4a3018', POTIONS[k].color, 'potion_' + k));
page('Potions-and-prizes.md', 'Potions and boss prizes', `Both last until you go home or lose. They come with you when you go on to the next depth.

## Potions
You can carry 2. Drinking one costs no energy, but it has to be your turn. The Healing Potion also works between fights.

You find one after 35% of normal fights and after every elite, and the [Trader](Levels.md) sells them. If your belt is full you can swap.

${table(['', 'Potion', 'What it does'], Object.keys(POTIONS).map(k => [pic('potion_' + k, 44), `**${POTIONS[k].name}**`, POTIONS[k].desc]))}
## Boss prizes
Beat a boss and you are offered 3 of these. Take one and go deeper, or go home instead. You can't get the same prize twice in a run, and they stack with your [relics](Upgrades.md).

${table(['', 'Prize', 'What it does'], Object.keys(BOONS).map(k => [pic('prize_' + k, 44), `**${BOONS[k].name}**`, BOONS[k].desc]))}`);

/* ---------- surface ---------- */
Object.keys(DECOR).forEach(k => saveFig('d_' + k)); ['mine', 'shop', 'miner'].forEach(saveFig);
page('Surface.md', 'Surface', `The snowy clearing above the mine is your base.

${pic('mine', 120, 'Mine Shaft')} ${pic('shop', 120, 'Workshop')}

- **Mine Shaft:** start a run.
- **Workshop:** buy [upgrades](Upgrades.md).

## Idle Ore
The mine digs while you stand on the surface, and for up to 8 hours while the game is closed. The base rate is **3 Ore a minute for each depth you have reached**. Hire Miners and the decorations below add to it.

## Decorations
Press **B** to build. Removing one gives you all its Ore back.

${table(['', 'Item', 'Cost', 'Bonus'], Object.keys(DECOR).map(k => { const d = DECOR[k], b = d.bonus || {}; return [pic('d_' + k, 60), `**${d.label}**`, d.cost, b.idle ? `+${Math.round(b.idle * 100)}% idle Ore` : b.hp ? `+${b.hp} max HP` : 'Just looks nice']; }))}
Bonuses stack up to +150% idle Ore and +60 max HP.`);

/* ---------- home ---------- */
page('README.md', 'Deepwinter wiki', `${pic('miner', 160, 'The miner')}

You're snowed in, and there's a mineshaft under the floor. Go down, win card fights, bring Ore back up, get stronger, go deeper.

- [Cards](Cards.md): all ${cardIds.length} cards and their upgrades
- [Enemies](Enemies.md): all ${Object.keys(ENEMIES).length} enemies, their HP and what they do each turn
- [Effects](Effects.md): Poison, Leech, Might and the rest
- [Levels](Levels.md): depths, floors, rooms and events
- [Upgrades](Upgrades.md): Workshop upgrades and relics
- [Potions and prizes](Potions-and-prizes.md): what you carry on a run
- [Surface](Surface.md): your base, idle Ore and decorations

## Controls
${table(['Where', 'Key', 'Does'], [['Surface', 'WASD or arrows', 'Walk'], ['Surface', 'E', 'Enter what you are standing next to'], ['Surface', 'B', 'Build mode'], ['Fight', '1 to 9', 'Play that card, or pick that enemy'], ['Fight', 'E or Space', 'End your turn'], ['Fight', 'Q and W', 'Drink a potion (R and T too, with Deep Pockets)'], ['Fight', 'Esc', 'Cancel picking a target']])}
Everything can also be done with the mouse, except walking.

---
These pages are made from the game's own data by \`tools/make-wiki.js\`, so don't edit them by hand.`);

/* ---------- the same pages for GitHub's Wiki tab ----------
   There the start page is Home, links have no .md, the menu is a sidebar,
   and pictures need full addresses (they come from docs/wiki on main). */
const tab = path.join(root, 'build', 'github-wiki'), RAW = 'https://raw.githubusercontent.com/minecartchris/deepwinter/main/docs/wiki/img/';
fs.mkdirSync(tab, { recursive: true });
const forTab = s => s.replace(/src="img\//g, 'src="' + RAW).replace(/\]\(README\.md\)/g, '](Home)').replace(/\]\(([\w-]+)\.md\)/g, ']($1)');
for (const f of fs.readdirSync(out).filter(f => f.endsWith('.md'))) {
  const text = fs.readFileSync(path.join(out, f), 'utf8').replace(/^# .*\n\n/, '').replace(nav, '');   // the tab shows its own title and menu
  fs.writeFileSync(path.join(tab, f === 'README.md' ? 'Home.md' : f), forTab(text));
}
fs.writeFileSync(path.join(tab, '_Sidebar.md'), '### Deepwinter' + NL + NL + forTab(nav).trim().split(' | ').map(l => '- ' + l).join(NL) + NL + NL + '[Play the game](https://minecartchris.github.io/deepwinter/)' + NL);

console.log('wrote', fs.readdirSync(out).length - 1, 'pages and', fs.readdirSync(img).length, 'pictures');
