# Effects

[Home](README.md) | [Cards](Cards.md) | [Enemies](Enemies.md) | [Effects](Effects.md) | [Levels](Levels.md) | [Upgrades](Upgrades.md) | [Potions and prizes](Potions-and-prizes.md) | [Surface](Surface.md)

## Block
Soaks damage before HP. Yours is gone at the start of your next turn; an enemy loses its block when it picks its next move.

- **Cards:** Brace, Deep Breath, Iron Brace, Second Wind, Bulwark

## Poison
At the start of the enemy turn it loses this much HP, ignoring block. Then Poison drops by 1. So 4 Poison deals 4+3+2+1 = 10 in total.

- **Cards:** Venom Pick, Toxic Cloud, Detonate

## Leech
Works like Poison, and you heal for the HP it takes. It ticks after Poison and before enemies attack, so the healing can save you.

- **Cards:** Barbed Pick, Leech Moss, Hungry Roots, Feast

## Vulnerable
Takes 50% more attack damage, rounded up. Drops by 1 each round.

- **Cards:** Expose, Bash
- **Enemies that use it:** Venom Spider, Frozen Titan, Blizzard Serpent

## Weak
Attacks deal 25% less, rounded down. Drops by 1 each round.

- **Cards:** Hamstring
- **Enemies that use it:** Frost Hexer, Frozen Titan, Blizzard Serpent

## Chill
Every hit from that enemy deals this much less, which is best against enemies that hit several times. Drops by 1 each round.

- **Cards:** Ice Spike, Frost Nova, Frostbite, Shatter, Avalanche

## Might
Every hit deals this much more. Lasts the whole fight.

- **Cards:** Sharpen, War Cry, Rampage
- **Enemies that use it:** Ice Wraith, Yeti, Hoarfrost Warden, Blizzard Serpent

## Thorns
Every time an enemy hits you, it loses this much HP, even if you blocked the hit. Ignores block. Lasts the whole fight.

- **Cards:** Thorn Coat

## Echo
Your next card is played twice. If the first go defeats the target, the second picks another enemy. Echo cards themselves are not doubled.

- **Cards:** Echo

## Regen
You heal this much at the start of your turn. Then it drops by 1.

- **Cards:** Mend

## Order of a round
1. Your Regen heals you, your old block goes away, energy refills and you draw 5 cards.
2. You play cards, then end your turn. Cards left in your hand are discarded.
3. Poison and Leech tick on enemies.
4. Enemies attack. After that, their debuffs and power-ups land.

The line above your miner ("You will lose 7 HP") already counts block, every effect on this page except Regen, and enemies that die before they finish attacking.

## Feast and Leech
**Feast** makes an enemy's Leech do everything it had left in one go. 4 Leech would have done 4+3+2+1, so Feast takes 10 HP and heals you 10.
