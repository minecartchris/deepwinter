# Deepwinter

A single-player **idle roguelike deckbuilder**. You're snowed in, and there's an old mineshaft under the cabin floor — so you go down. Fight through a branching run of card battles, beat the boss, and bank Ore. Back at the Mine, the shaft keeps earning Ore while you're away — and you spend it down in the Shaft on upgrades that make the next descent deeper. See [DESIGN.md](DESIGN.md) for the full vision.

Built with plain HTML, CSS, and JavaScript. **No install, no build step, no graphics card, works offline.**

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
- Each turn you get **⚡3 energy** and a hand of cards.
- **Attack** cards (red top) deal damage; **skill** cards (blue top) give block, draw, heal, etc.
- Enemies show their **intent** (🗡 attack / 🛡 defend) above them — react before they strike.
- **Block** (🛡) soaks damage but resets each turn. **Chill** (❄) weakens an enemy's next attack.
- Clear the battle, pick a reward card, choose your path down the branching map, and beat the **boss** at the bottom.
- Die and you're hauled back up — but you keep every Ore you banked. Then go deeper.

---

## What works right now (honest status)

- ✅ Full card combat: energy, draw/discard/reshuffle, block, multi-hit and multi-target enemies, Chill.
- ✅ A full run: branching map with battles, elites, campfires (rest / upgrade a card), treasure, events, and a boss.
- ✅ Win/lose screens, Ore banking, and "descend deeper" with scaling difficulty.
- ✅ **The Mine (idle):** Ore earns passively at a rate set by your deepest depth, including offline earnings (capped at 8h).
- ✅ **The Shaft (upgrades):** hire miners (idle rate), reinforce the shaft (start deeper), deepen the lantern (+Max HP), bigger satchel (raise the card cap), forge cards into your deck, and buy relics (permanent passives).
- ✅ **A persistent deck:** cards carry over between runs and grow up to an upgradeable cap; curate it by upgrading or removing cards at campfires.
- ✅ **The walkable Surface:** roam a snowy clearing with WASD/arrows; the Mine Shaft starts a run, the Workshop sells upgrades, and build mode lets you place and save decorations — some of which give idle-rate or Max-HP **bonuses**.
- ✅ **Sound:** fully synthesized SFX (card plays, hits, blocks, buys, win/lose) plus a gentle wind ambience, with a mute toggle. No audio files, works offline.
- 🚧 Not built yet: the final art pass, and more balance tuning.

---

## Credits & AI use

Game design and code by me, built with heavy help from **Claude (Anthropic)** — this is an out-of-competition, for-fun project, so AI did design and coding here, not just bug-checking. No third-party art, fonts, or sound are used yet (visuals are CSS + system emoji); any that get added later will be credited here.
