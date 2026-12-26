# Riftwardens

A three-lane battle arena for phones and browsers. Two bases, three lanes, towers along each of them, and small helpers that march out every 26 seconds. Pick one of sixteen heroes, fight your way down a lane, break the towers, then the building behind them, then the heart of the enemy base.

It grew out of Rock, Bark & Bolt and shares its world of golems, treants and robots. It is plain JavaScript on a canvas: no libraries, no build step for the game itself.

## Play

- **In a browser:** serve this folder, for example `python3 -m http.server 8151`, and open `http://localhost:8151/www/`.
- **On Android:** `./build.sh` makes `build/game.apk`; `./build.sh install` also puts it on a connected phone.

| | Touch | Mouse and keys |
|---|---|---|
| Walk | drag anywhere on the left | W A S D, or click a spot |
| Attack | hold the big button, or tap an enemy | hold Space, or click an enemy |
| Abilities | tap to aim by itself, drag to aim by hand | hold Q, E or R, point, let go |
| Improve an ability | the + beside it | Shift with Q, E or R |
| Go home | the little house | B |
| Shop | the gold button (buy at home or while waiting to return) | P |
| Scoreboard, pause | top right | Tab, Escape |

## Heroes

| Golems | Treants | Robots |
|---|---|---|
| Grumble, tank | Grandpa Oak, tank | Slugger, marksman |
| Runa, mage | Weaver, control | Toasty, fighter |
| Shard, assassin | Petal, marksman | Patch, support |
| | | Ronin-7, stealth assassin |

| Wanderers | |
|---|---|
| Lyra, elf | ranged assassin with bouncing daggers |
| Skarn, warg rider | fighter who throws axes |
| Bram, dwarf on a boar | melee fighter |
| Solwin, light wizard | mage who also shields |
| Nyx, shadow mage | mage who drains life |
| Blight, plague dragon | mage with poison that adds up |

Wanderers borrow a base from one of the three peoples.

## Where things are

- `www/js/data.js` all numbers: heroes, abilities, helpers, buildings, items, difficulty
- `www/js/sim.js` the rules of a match; knows nothing of screens. Everyone acts through `cmd()`
- `www/js/bots.js` the computer players
- `www/js/map.js`, `scenery.js` the arena, and what stands wherever nobody can walk
- `www/js/render.js`, `iso.js` drawing; `ui.js`, `main.js` screens, controls and the clock
- `art/models/` every hero, helper, tree and ruin as a formula; `tools/paint.js` turns them into pictures (`node tools/paint.js draft runa` for a quick look, `look runa` for a large one in `build/look.png`, `fit` to check that nothing is cut off, `node tools/paint.js runa` for the real thing, `portraits` for the hero screen)
- `tools/land.js` paints the ground
- `tools/icon.js` draws the app icon

## Checks

- `node test/map.js` the arena is equal for both sides and every lane is open
- `node test/rules.js` every ability, item and passive does what it says
- `node test/match.js 24 3` plays whole matches between computer players and reports length, takedowns and how often each hero wins
