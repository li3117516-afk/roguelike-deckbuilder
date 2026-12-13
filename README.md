# 夜航茶寮 · Night Ferry Teahouse

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/li3117516-afk/roguelike-deckbuilder/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/li3117516-afk/roguelike-deckbuilder/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

An original, fully offline roguelike deckbuilder. You brew tea on the last
ferry across a haunted river; the spirits boarding tonight pay in trouble.
Draft a deck cup by cup, read each spirit's intent before it strikes,
choose your route through nine branching reaches — battles, elites, rests,
lantern shops and strange events — and settle the River God's unpaid tab
at the shrine.

## How to play

Open `game/index.html` in any desktop browser. No build step, no server,
no network: markup, styles, logic, art and synthesized WebAudio sound all
live under `game/`.

- **Combat** — each turn draw 5 cards and gain 3 ♨ Steam. Click a card to
  play it; attack cards then ask you to click an enemy. Keys `1`–`9` play
  cards, `E` / `Enter` ends the turn, `Esc` cancels targeting.
- **Intents** — the badge above each spirit shows exactly what it will do
  next turn (attack damage and hits, block, buff, debuff, heal, summon).
- **Statuses** — Block 🛡 absorbs damage and fades each turn; Vulnerable ◎
  takes +50% damage; Weak ☁ deals 25% less; Steep 🍃 burns its bearer
  every turn; Heat 🔥 strengthens your attacks; Thorns 🌵 punish attackers.
- **Deckbuilding** — 34 cards across common/uncommon/rare: multi-hit pours,
  steep (poison) builds, block-and-thorns, draw engines, gold-on-kill.
  After each battle draft 1 of 3 cards or skip to stay lean.
- **The chart** — nine reaches of branching rooms (⚔ battle, ☠ elite,
  🍵 rest, 🏮 shop, ? event, 神 boss). Elites always drop a curio (10
  passive relics); rests heal 30% or upgrade a card; shops sell cards and
  curios and remove cards from your deck; events trade risk for reward.
- **Runs differ** — chart, encounters, drafts, shop stock and events are
  all shuffled per run from a seed (`?seed=42&autostart` for a fixed one).

## Source layout

- `game/index.html` — page shell and all styling.
- `game/src/data-cards.js` — every card as data (cost, type, effects, upgrade).
- `game/src/data-enemies.js` — river spirits, intent patterns, curios.
- `game/src/run-map.js` — the branching river chart generator.
- `game/src/combat.js` — the turn engine (pure state, no DOM).
- `game/src/events.js` — between-reach encounters and their choices.
- `game/src/render.js` — every screen as HTML (title, chart, combat, …).
- `game/src/audio.js` — WebAudio synth sound effects and music, no files.
- `game/src/main.js` — controller: run state, screen flow, input.
- `main.ts` — hand-in program: copies `game/` + `screenshots/` to
  `/output` and writes `dossier.json` via `vendor/makefun-game.ts`
  (the competition kit's library, unchanged).

## Verify locally

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # run twice; bytes match
```
