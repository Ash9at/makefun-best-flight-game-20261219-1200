# CLOSING SKY — the front eats a field every hour; you fly mail and rescue ahead of it: 36 sorties (12 fields x MAIL/RESCUE/COLD-CHAIN), 6 aircraft, 36 refits, 24 feats, 9 mechanics, divert-or-push calls, graded landings, 6-part damage

[![make.fun](https://make.fun/badge/best-flight-game-20261219-1200.svg)](https://make.fun/c/best-flight-game-20261219-1200)
[![rank](https://make.fun/badge/best-flight-game-20261219-1200/Ash9at/makefun-best-flight-game-20261219-1200/rank.svg)](https://make.fun/c/best-flight-game-20261219-1200)
[![reward](https://make.fun/badge/best-flight-game-20261219-1200/Ash9at/makefun-best-flight-game-20261219-1200/reward.svg)](https://make.fun/c/best-flight-game-20261219-1200)

An original flight game for the [make.fun](https://make.fun) "best flight game" bounty
(`best-flight-game-20261219-1200`): https://make.fun/c/best-flight-game-20261219-1200

## The hook
A storm front crosses an archipelago and **closes one of 12 island fields every hour**,
west to east, on a visible countdown. You are the last mail-and-rescue pilot ahead of it.
Every sortie is a **divert-or-push** decision: land in the squall at a closing field for
full pay, or bail east to an open strip for half — while fuel burns, vaccine ice melts,
crosswind shoves you off centreline, and a 6-part damage panel lights up.

## What's in the game (counts are real data in `game/src/data.js`, self-tested)
- **36 sorties** — 12 named fields × 3 contract kinds (MAIL / RESCUE / COLD-CHAIN),
  each with cargo, weather, wind, runway length, closing countdown and pay.
  Named set-piece: **THE VACCINE RUN** to Lantern Isle before it closes.
- **6 aircraft** with different speed/climb/turn/fuel/hull/stall (Moth-2 to Lastlight Dart).
- **36 refits** — 6 systems × Mk.1–6, each visibly changing handling or senses.
- **24 feats**, **9 mechanics**: closing front, divert-or-push, graded landings (S/A/B/C/F),
  6-part damage, fuel + cold-chain melt, crosswind/gusts, stall discipline, refit handling,
  rescue loading timer.
- Screens: storm-front action (chase view, runway + target ring, HUD alt/spd/hdg/fuel/cold),
  threat map (CLOSED/CLOSING/OPEN countdowns), cockpit (gauges, warning lights, damage,
  landing grade), countable 36-sortie board + 6-aircraft hangar.

## Play
Open `game/index.html` in desktop Chrome (static, no network). Arrows roll/pitch,
Shift/Ctrl throttle, **P** push, **V** divert, **M** map, **C** cockpit, **B** board,
1–6 aircraft, Enter fly selected sortie. `node selftest.mjs` verifies every declared count.
