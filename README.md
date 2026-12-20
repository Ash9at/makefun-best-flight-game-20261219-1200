# CLOSING SKY — the front eats a field every hour; you fly mail, rescue, vaccine and lamp oil ahead of it: 48 sorties (12 fields x MAIL/RESCUE/COLD-CHAIN/BEACON), 6 aircraft, 48 refits, 36 feats, 11 mechanics, divert-or-push calls, graded landings, 6-part damage, lightning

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
lightning fries the radio, crosswind shoves you off centreline, and a 6-part damage
panel lights up under a MASTER CAUTION banner.

## What's in the game (counts are real data in `game/src/data.js`, self-tested)
- **48 sorties** — 12 named fields × 4 contract kinds (MAIL / RESCUE / COLD-CHAIN /
  BEACON lamp-oil runs), each with cargo, weather, wind, runway length, closing
  countdown and pay. Named set-piece: **THE VACCINE RUN** (sortie 23) to Lantern Isle.
- **6 aircraft** with different speed/climb/turn/fuel/hull/stall (Moth-2 to Lastlight Dart).
- **48 refits** — 8 systems × Mk.1–6 (incl. Lightning Braid, Swell Skids), each
  visibly changing handling or senses.
- **36 feats**, **11 mechanics**: closing front, divert-or-push, graded landings
  (S/A/B/C/F), 6-part damage, fuel + cold-chain melt, crosswind/gusts, stall
  discipline, refit handling, rescue loading timer, lightning strikes near the
  wall, beacon chain (dark fields vanish unless relit).
- Screens: storm-front action (rain wall with lightning forks, smoke trail,
  lighthouse beam, huge closure countdown, divert-or-push), threat map (EATEN zone,
  front teeth, CLOSED/CLOSING/OPEN countdowns), cockpit (gauges, MASTER CAUTION,
  warning lights, damage, landing grade), countable 48-sortie board + 6-aircraft hangar.

## Play
Open `game/index.html` in desktop Chrome (static, no network). Arrows roll/pitch,
Shift/Ctrl throttle, **P** push, **V** divert, **M** map, **C** cockpit, **B** board,
1–6 aircraft, Enter fly selected sortie. `node selftest.mjs` verifies every declared count.
