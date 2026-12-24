# Deepwinter

A single-player **idle roguelike deckbuilder**. You're snowed in, and there's an old mineshaft under the cabin floor — so you go down. Fight through a branching run of card battles, beat the boss, and bank Ore. Back at the Mine, the shaft keeps earning Ore while you're away — and you spend it down in the Shaft on upgrades that make the next descent deeper. See [DESIGN.md](DESIGN.md) for the full vision.

Built with plain HTML, CSS, and JavaScript. **No install, no build step, no graphics card, works offline.**

**[Read the wiki](https://github.com/minecartchris/deepwinter/wiki)** for every card, enemy, effect, level and upgrade.

---

## How to play on a fresh Debian VM

1. Copy this whole folder onto the VM (clone the repo, or copy the files).
2. Open **Firefox** (ships with the KDE Plasma desktop).
3. Open the file `index.html` — either:
   - double-click it in the file manager and choose "Open with Firefox", **or**
   - in Firefox press `Ctrl+O` and pick `index.html`.
4. That's it. Click **Descend** and play. The internet can be off.

Your progress (banked Ore) is saved in the browser on the VM via `localStorage`.

### Optional: run it from a little local server
Not required, but if you prefer a `http://localhost` address (identical game):
```bash
cd deepwinter
python3 -m http.server 8000
# then open http://localhost:8000 in Firefox
```

---

## How to play the game

**On the surface** (your snowy clearing above the mine):
- **Move** with **WASD** or the **arrow keys**.
- Walk into the **Mine Shaft** and press **E** to descend on a run.
- Walk into the **Workshop** (or click the Workshop button) and press **E** to spend Ore on upgrades.
- Press **B** for **build mode** — place decorations to make the place yours. Your layout is saved; **Remove** takes one back for a full refund. Some structures give **bonuses**: lanterns, torches, crates and pines raise your idle Ore rate; igloos and snowmen add Max HP for runs (shown on each palette item).
- Toggle **sound** with the 🔊 button (top-right). All audio is synthesized, so there are no files and it works offline.

Your **deck is permanent** — cards you take as rewards or forge stay with you across every run, up to a card limit you raise with the **Bigger Satchel** upgrade. Thin it out with **Remove a card** at a campfire to keep it sharp.

**In a run** (the card battles):
- Each turn you get **⚡3 energy** and a hand of cards. Play with the mouse or press **1–9**; **E** (or Space) ends your turn.
- **Attack** cards (orange) deal damage; **skill** cards (blue) give block, draw, heal, buffs, etc.
- Enemies show their **intent** above them, and the readout over your miner says exactly how much HP you will lose if you end the turn now.
- **Status effects:** Might (+your attack damage), Weak (−25% attacks), Vulnerable (+50% damage taken), Poison (ticks each turn, ignores block), Leech (like Poison, but it heals you too), Chill (weakens the next attack), Regen (heal each turn). The **How to play** screen has the full glossary.
- Clear the battle, pick a reward card, choose your path down the branching map, and beat the **boss** at the bottom (bosses rotate as you go deeper).
- Die and you're hauled back up — but you keep every Ore you banked, and your deck. Then go deeper.

---

## What works right now (honest status)

- ✅ Full card combat: energy, draw/discard/reshuffle, block, multi-hit/multi-target enemies, keyboard controls, and an incoming-damage readout.
- ✅ **Status effects:** Might, Weak, Vulnerable, Poison, Leech, Chill and Regen, used by cards, enemies and relics. 40 cards and 13 enemies in all.
- ✅ A full run: branching map with battles, elites, campfires (rest / upgrade / remove a card), treasure, a trader, events, and **three bosses that rotate by depth** and change their moves at half HP.
- ✅ **Potions** to carry and drink mid-fight, and **boss prizes**: beat a boss, pick 1 of 3, and take it deeper.
- ✅ Win/lose screens, Ore banking, and "descend deeper" with difficulty that scales by depth and ramps across a run.
- ✅ A **deck viewer**, a **How-to-play** screen with a status glossary, **stats tracking** (bosses beaten, foes slain…), and a reset-progress option.
- ✅ **The Mine (idle):** Ore earns passively at a rate set by your deepest depth, including offline earnings (capped at 8h).
- ✅ **The Shaft (upgrades):** hire miners (idle rate), reinforce the shaft (start deeper), deepen the lantern (+Max HP), bigger satchel (raise the card cap), forge cards into your deck, and buy relics (permanent passives).
- ✅ **A persistent deck:** cards carry over between runs and grow up to an upgradeable cap; curate it by upgrading or removing cards at campfires.
- ✅ **The walkable Surface:** roam a snowy clearing with WASD/arrows; the Mine Shaft starts a run, the Workshop sells upgrades, and build mode lets you place and save decorations — some of which give idle-rate or Max-HP **bonuses**.
- ✅ **Sound:** fully synthesized SFX (card plays, hits, blocks, buys, win/lose) plus a gentle wind ambience, with a mute toggle. No audio files, works offline.
- ✅ **Look & feel:** a full-screen fight with a fanned hand, drawn SVG characters and card pictures (`js/art.js`), a vertical descent map, an SVG title scene, hit particles, floating damage, and rarity-weighted rewards. A lantern-lit wood and paper look. Everything is drawn for the game as SVG, plus a few small texture images.
- ✅ **Balance-tested:** a dev-only simulator (`js/sim.js`) auto-plays hundreds of runs to tune difficulty — fresh runs clear depth 1 reliably, then the wall moves deeper as you upgrade.
- 🚧 Not built yet: a hand-drawn bitmap art pass if ever wanted, and more depth/content beyond depth ~5.

---

## Credits & AI use

Game design and code by me, built with heavy help from **Claude (Anthropic)** — this is an out-of-competition, for-fun project, so AI did the design, coding, and balance tuning here, not just bug-checking. No third-party art, fonts, or sound are used (visuals are CSS, SVG and textures generated for this game; all audio is synthesized in-browser); any assets added later will be credited here.
