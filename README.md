[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Rhcuan69/best-roguelike-deckbuilder/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Rhcuan69/best-roguelike-deckbuilder/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

# The Drowned Conservatory

A roguelike deckbuilder built for the
[best roguelike deckbuilder game](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
bounty on make.fun. The glasshouse flooded a century ago; its plants
learned to hunt and Mother Root is drinking the last of the light. You
are the keeper, and your deck is your garden.

## Play

Serve `game/` and open it in a desktop browser:

```sh
node serve.ts
# game/ is on http://localhost:8080
```

No network, no install, no build step — plain static files. Add
`?seed=123` to the URL for a shareable conservatory: same seed, same
map, same shuffles, same rewards.

## How it plays

- **Eight floors of branching rooms** under a glass dome: overgrown
  halls, elite guardians with relics, potting benches, strange shrines,
  the keeper's stall — and Mother Root at the top.
- **Combat is a planning problem.** Every enemy shows its intent
  (⚔ attack, 🛡 defend, ⬆ bloom, ☠ curse) before it acts, and the
  incoming-damage counter tells you exactly what your Block must cover.
- **Energy, hand, deck.** 3 Energy a turn, draw 5, discard the rest.
  Cards combine: Rot ticks through Block, Exposed multiplies hits,
  Bloom and Rooted grow your attacks and defenses, Thorns punish
  swarms, powers take root for the whole fight.
- **The deck grows as you climb.** Win a card after every battle,
  upgrade at benches, buy at the stall, gamble at shrines, collect
  relics from elites — then prune the boss.
- Mouse or keyboard: click a card (then a target), or press 1–9;
  Space ends the turn, Esc cancels.

## Layout

- `game/` — the playable game (static files, ES modules, no dependencies)
  - `game/src/cards.js` — the 27-card pool and reward rolls
  - `game/src/enemies.js` — creatures, intent patterns, encounters
  - `game/src/combat.js` — the turn engine: piles, statuses, intents
  - `game/src/mapgen.js` — the branching conservatory map
  - `game/src/run.js` — run state, rewards, shrines, shop
  - `game/src/render.js` — every screen, cards, creature art
  - `game/src/fx.js` — floating numbers, shake, synthesized sound
  - `game/src/main.js` — boot, input wiring, screenshot staging
- `main.ts` — hand-in program: copies `game/` + `screenshots/` to the
  output and writes `dossier.json` with the kit's `buildDossier`
- `serve.ts` — tiny static server for play-testing
- `screenshots/` — real renders of the game (see `shots.json`)

## License

MIT — see `LICENSE`.
