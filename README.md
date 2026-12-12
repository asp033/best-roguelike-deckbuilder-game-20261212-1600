# The Lantern Archive

[![make.fun bounty](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/asp033/best-roguelike-deckbuilder-game-20261212-1600/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/asp033/best-roguelike-deckbuilder-game-20261212-1600/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

A complete roguelike deckbuilder that runs offline in a desktop browser.
You are the Archivist, climbing eight floors of a burning library with a
lantern, a deck of salvaged pages, and a date with the Ashen Curator at
the top.

## Play

Open `game/index.html` in Chrome, or serve it:

```
node serve.ts        # http://localhost:8080
```

- **Deckbuilding:** win fights, draft 1 of 3 cards (attacks, skills,
  powers), buy cards and relics at the Margin Merchant, tear weak pages
  out of your deck, upgrade cards at rest alcoves.
- **Combat:** 3 Energy a turn, a hand of 5, Block, Poison, Weak,
  Vulnerable, Strength and Dexterity. Every enemy shows its intent
  before it lands — plan around it.
- **The climb:** a branching map of battles, elites, shops, rests and
  mystery rooms, ending at the boss. Death ends the run; the next climb
  is a new library.
- **Controls:** mouse, or keys 1–9 to play cards, E to end turn,
  D to view your deck, Esc to cancel. Sound is synthesized live
  (WebAudio) and can be muted in the top bar.

Everything is drawn and sounded in code — SVG silhouettes, CSS, and a
tiny synth. No image or audio files, no network requests, no build step.

## Layout

- `game/` — the playable game (static files)
  - `game/src/cards.js` — the card library (data; effects interpreted)
  - `game/src/enemies.js` — foes and their intent patterns
  - `game/src/combat.js` — turn/energy/status engine
  - `game/src/mapgen.js` — the branching climb
  - `game/src/relics.js` — relics and mystery-room events
  - `game/src/art.js` — all artwork, drawn as SVG in code
  - `game/src/audio.js` — synthesized sound effects
  - `game/src/ui.js` — screen rendering
  - `game/src/main.js` — state machine and input
- `main.ts` — hand-in program: copies `game/` + `screenshots/` to the
  output directory and writes `dossier.json`
- `vendor/makefun-game.ts` — the make.fun kit library, unchanged
- `screenshots/` — real renders of the game (see `shots.json`)

Entered in the make.fun bounty
[best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600).

MIT licensed; see `LICENSE`.
