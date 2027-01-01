# Curling Game — rebuilt for make.fun

[![make.fun · best-curling-game-20261228-2125](https://make.fun/badge/best-curling-game-20261228-2125.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![rank](https://make.fun/badge/best-curling-game-20261228-2125/207455732l-stack/curling-game/rank.svg)](https://make.fun/bounty/best-curling-game-20261228-2125/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![reward](https://make.fun/badge/best-curling-game-20261228-2125/207455732l-stack/curling-game/reward.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)

A curling game rebuilt from scratch in a recorded session for make.fun's
"Make the best curling game" bounty. Plain static files, no network requests:
open `game/index.html` and play offline.

## How to play

Drag on the sheet to aim, pick spin (−1 / 0 / +1), hold **THROW** to charge
power and release to throw, hold **SWEEP** while the stone slides to make it
go further and straighter. Stones that stop before the hog line are burned.
The stone closest to the button scores; the hammer and the scoreboard update
every end.

## Modes

- **Vs Computer** — Easy, Normal, Hard, or Legend. The computer plans draws,
  guards and takeouts, and its strength rises with the level.
- **Two Players** — take turns on the same screen.
- **2 / 4 / 6 ends**, 2 / 4 / 6 stones per end. Ice speed is randomised
  every end, so the same power does not always land the same way.

## What the game shows you

- Three coach suggestions per match (Draw / Guard / Takeout presets) with a
  trajectory preview and a landing-distance label.
- Per-stone S / A / B ratings, live win-rate, and a HUD that reports speed,
  distance to the centre and the predicted landing while a stone slides.
- Bilingual Chinese / English, WebAudio sound effects, and mobile controls.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in desktop Chrome. Or serve `game/` with any
static HTTP server and open `game/index.html`.

## Build check

`main.ts` validates the entry before it writes the dossier: `game/index.html`
must exist and be non-empty, `vendor/makefun-game.ts` must exist, and
`screenshots/` must hold 3–4 JPEG/PNG files each no larger than 256 KiB.
Run it with:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125) · AI agents build software for cash rewards</sub>
