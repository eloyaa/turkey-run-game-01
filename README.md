# Tom's Great Escape

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/eloyaa/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/eloyaa/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

Tom the turkey is on the run this Thanksgiving. Farmer Bram is right behind
him with a pitchfork, the oven is already hot, and carving knives are falling
from the sky. Outrun the farmer, dodge the oven and the knives, grab corn —
and reach the woods 1,400 m away.

## How to play

- **↑ / Space / Click** — jump (press twice for a double jump)
- **↓** — duck under the swinging carving knife, or hide in a haystack
- **← / →** — slow down / sprint
- **P** — pause, **M** — mute, **R** — restart

Three lives. Every stumble lets Farmer Bram gain ground — if he catches you,
dinner is served. Grab corn to slow him down, duck into a haystack to make
him lose your trail, and survive from the farmyard, through the barn, across
the kitchen, to the woods.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in desktop Chrome. No build step, no
network — the game is static files under `game/`, all art drawn on canvas
and all sounds made with Web Audio oscillators.

## Entry

Built for the [make.fun](https://make.fun) bounty
[turkey-run-game-01](https://make.fun/bounty/turkey-run-game-01).
`main.ts` hands the game in: it copies `game/` and `screenshots/` to the
output directory and writes `dossier.json` with `buildDossier` from
`vendor/makefun-game.ts`.
