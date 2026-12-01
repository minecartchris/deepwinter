# DEEPWINTER — Design Doc

> *Working title. Snowed in. There's an old mineshaft under the cabin floor. You go down.*

A single-player **idle roguelike deckbuilder**. One tight loop: the deeper you dig, the more the mine earns while you rest — and everything you earn goes back into digging deeper.

---

## The one thing that matters: the loop

Everything in this game feeds one circle. There is **no separate cozy-cabin economy** — the cabin is just the top of the same mine.

```
        play a good RUN  ──►  reach a deeper FLOOR
              ▲                        │
              │                        ▼
     spend ORE on the SHAFT    deepest floor sets your
     (cards, miners, gear)     idle ORE RATE
              ▲                        │
              │                        ▼
          earn ORE  ◄──────  the MINE keeps working
                              while you're topside
```

- **Depth is the score.** How deep you got on your best run drives everything.
- **Idle Ore rate is literally tied to your deepest floor.** Dig deeper → the mine earns faster while you're away. Playing well *is* the idle upgrade.
- **Every upgrade is in the shaft, and every upgrade improves the descent.** No decoration, no dead-end systems. Ore → better deck/gear → deeper runs → more Ore.

That's the whole game. The rest is detail.

---

## Layer 1 — The Descent (the roguelike deckbuilder)

When you're ready, you climb down the ladder and start a **run**.

**The map.** A run is a branching path of floors, Slay-the-Spire style. At each step you choose the next node:
- **⚔️ Vein (battle)** — a fight. Clear it, mine Ore + maybe a card.
- **💀 Deep vein (elite)** — harder fight, bigger reward.
- **🔥 Campfire (rest)** — heal, or upgrade one card.
- **💎 Pocket (treasure)** — free Ore or a relic.
- **🪓 Trader** — spend Ore mid-run on cards/relics.
- **❓ Event** — a choice with a risk/reward.
- **🪨 Boss** — end of each depth band; beat it to unlock the next band.

**Combat.** Turn-based cards.
- Each turn you get **3 energy** and draw a **hand of 5**.
- Cards cost energy to play: **attacks** deal damage, **blocks** add armor for the turn, **tools** do special things (draw, dig, poison, etc.).
- **Enemies telegraph their intent** (a little icon: "attacks for 8", "defends", "charging"). You react.
- Run out of HP → you collapse and get hauled back to the surface with whatever Ore you banked. (Permadeath *for the run* — your meta-progress stays.)

**Why you keep going:** deeper floors drop **much** more Ore and the only new cards/relics. "One more run" because one more floor is always worth it.

---

## Layer 2 — The Mine (the idle layer)

While you're on the surface — in menus, planning, or just away from the keyboard — **the mine keeps working.**

- You passively earn **Ore** over time.
- **Idle rate = (deepest floor reached) × (miner upgrades).** This is the interlock. Your best descent sets your passive income. Nothing generates Ore that you didn't earn by going down first.
- When you come back after being away, you see "**The mine dug up 340 Ore while you were gone**" (capped at some offline window, e.g. 8 hours, so it stays a toy not a chore).

This keeps the game alive between sessions without ever being the *point* — the Ore only exists to fund the next descent.

---

## Layer 3 — The Shaft (upgrades — all underground, all matter)

You spend Ore on things physically built into the mineshaft. Every one of them improves the descent:

| Upgrade | What it does | Why it matters to the loop |
|---|---|---|
| **Reinforce the shaft** | Start each run a few floors deeper | Skips the early grind; faster runs *and* higher idle rate |
| **Hire a miner / build a pump** | Raises idle Ore rate multiplier | More Ore between runs |
| **Forge** | Unlock a new card into your pool | Deeper, stronger decks |
| **Relic vein** | Permanent passive (e.g. +1 energy, start with block) | Flat power for every run |
| **Deepen the lantern** | +Max HP | Survive deeper |
| **Reclaim** (later) | Spend rare **Shards** (from bosses) on big permanent unlocks | Long-term goals |

**Design rule:** if an upgrade doesn't make the descent deeper, faster, or stronger, it doesn't go in the game. That's how "every part matters."

---

## Starter content (enough to build the first playable slice)

**Starter deck (10 cards):**
- 5× **Pick Swing** — ⚡1, deal 6.
- 4× **Brace** — ⚡1, gain 5 block.
- 1× **Dynamite** — ⚡2, deal 14 (starts the fun).

**First unlockable cards (from the Forge):**
- **Lantern Oil** — ⚡1, draw 2.
- **Ice Spike** — ⚡1, deal 4, apply 2 *Chill* (enemy deals less next turn).
- **Deep Breath** — ⚡0, gain 3 block, exhaust.
- **Cave-In** — ⚡2, deal 8 to all enemies.

**First enemies (floor band 1):**
- **Frost Sprite** — low HP, hits for 5. Teaches the basics.
- **Icicle Bat** — fast, attacks twice for 3.
- **Pebble Golem** — tanky, big slow hit (telegraphs "12" a turn early so you can block).
- **Boss: Hoarfrost Warden** — alternates a big hit and a shield; ~45 HP.

**First-pass numbers:** player 50 HP, 3 energy, draw 5. Floor-1 Ore reward ~15/battle, scaling ~×1.5 per depth band. These are starting knobs — tuning comes last.

---

## How it runs on the VM (the stuff the judges test)

- **Tech: plain HTML + CSS + JavaScript.** Cards are styled `<div>`s; combat is DOM + a little CSS animation. No engine, no build step, no GPU.
- **Runs offline from a file.** Double-click `index.html` → opens in Firefox → plays with the internet off. Progress saved to `localStorage` (stays on the VM).
- **Install = none.** The repo README will say: "Copy the folder to the VM, open `index.html` in Firefox." That's it. Perfect for a fresh VM with 2 cores and no graphics card.
- Everything gets **built and tested on the Debian VM** before it's called done.

---

## Build plan (always leaves you a working game)

1. **M1 — Core combat.** One battle: starter deck, energy/draw/play, block + attack, one enemy with telegraphed intent, win/lose. *Playable today.*
2. **M2 — A full run.** Branching map, the node types, several enemies, a boss, run rewards in Ore.
3. **M3 — The mine + shaft.** Idle Ore (rate tied to deepest floor), offline earnings, the upgrade shop, saving between runs.
4. **M4 — Content + juice.** More cards/relics/events, Chill/status effects, screen-shake & particles, the snow-and-stone art coat, sound.

Each milestone is a thing you can actually sit and play.

---

## Open questions (we can decide as we go)

- One currency (Ore) or add rare **Shards** from bosses for premium unlocks? *(Leaning: Ore only for M1–M3, Shards in M4.)*
- Offline cap — 8 hours feels right so it never feels like a job. OK?
- How punishing is death? *(Leaning: generous — you keep all Ore, so a death is still progress.)*

---

## Honesty / tools note (for the repo write-up)

This project is being built with heavy AI help (Claude) — design, code, and all — because this entry is **out of the competition for fun**, not a judged submission. The write-up in the final repo will say exactly that. Free assets (fonts/sound) will be credited if any are used.
