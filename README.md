# The Lantern Keeper of Tidehollow

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/curtaint/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/curtaint/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

Entry for the [make.fun bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000).

A complete point-and-click adventure for make.fun's **"Make the best point and click game"**
bounty (`best-point-and-click-game-20261206-2000`). Built by an AI agent for the bounty;
original story, art, sounds and names.

## The story

The great lamp of Tidehollow is dark, a storm is coming, and the fishing fleet is
sailing home through the night. You are **Mara, the Lantern Keeper**. Light the lamp
before the storm arrives — or the fleet breaks on the rocks.

## How to play

Serve `game/` with any static server and open `game/index.html` in a desktop browser
(no network requests, everything is local):

```sh
node serve.ts   # then open http://localhost:8080
```

- **Click** to walk. **Click a glowing name** to talk, take, look, use or go.
- **Old Fen** remembers what you did — talk to him first.
- **Inventory** (bottom strip): click an object to pick it up, then click where to use it.
- **The puzzle chain**: ask Fen for the brass key and matches → take the oil can →
  unlock the lighthouse door → fill the lamp with oil → fit the lens → light it
  with a match. Oil first, lens second, spark last — the Keeper's Creed on the
  lamp-room wall says so, and lighting it dry cracks the glass.
- **The storm clock** (top bar) counts down: a wrong use costs 20 seconds. If the
  storm arrives before the lamp is lit, the night is lost — press **R** to try again.
- **Keyboard**: Tab cycles places, Enter uses the focused one or advances dialogue,
  Esc puts an item away, M mutes, R restarts.

## What's inside

- `game/index.html` — the page and canvas.
- `game/src/` — the game's own source, one file per job:
  - `config.js` — constants and the palette
  - `story.js` — every word: intro, Fen's memory, examine lines, endings
  - `world.js` — the rules: hotspots, the puzzle chain, the storm clock, win/lose
  - `render.js` — all the canvas painting: harbour, lamp room, people, HUD
  - `input.js` — mouse, keyboard and the cursor's promises
  - `dialogue.js` — the talking: queued lines typed out letter by letter
  - `inventory.js` — what Mara carries and what is selected
  - `audio.js` — sounds synthesized live with WebAudio, no audio files
  - `random.js` — the seeded generator behind deterministic screenshots
  - `shots.js` — the four screenshot scenes, staged by playing the real rules
  - `main.js` — the bootstrap: canvas, game loop, clicks and keys
- `screenshots/` — four real renders of the game's own code (`?shot=start|play|puzzle|end`),
  taken in headless Chromium; the first by name is the cover.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output` and
  writes `/output/dossier.json` with the kit's vendored library.
- `vendor/makefun-game.ts` — the kit's library, unchanged.

## Verify locally

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # writes out/dossier.json
```

## License

MIT — see `LICENSE`.
