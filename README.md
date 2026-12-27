# SWATMAN

A bird's eye view room-clearing game for the browser. You see all the way around yourself. Rooms you cannot see into are radio static, and ground you can never reach is plain black.

**Play:** open `index.html` in Chrome, Edge, Firefox or Safari. There is nothing to install and it works offline.

Two missions are playable: "Open Line" (City SWAT) and "The Guest House" (Night Raid, Helmand Province, 2013). The Supplier (narco house, then the trafficking ring) is listed in the chapter menu but not built yet.

## Controls

WASD move, Shift fast, C quiet, mouse look, left click fire, right click aim, F use, wheel (or comma and period) crack a door, X kick, V shout, G grenade, Q entry tool, B drone, Space team orders, R reload, 1/2 weapons, T fire mode, L light, N night vision, H stop bleeding, Esc pause.

While the drone is up, WASD and the mouse fly it, V talks through its speaker, L is its lamp and B gives you your body back. Press B again to go back to the camera, or press it with the drone beside you to pack it away. Your body stays where you left it.

Nobody can hurt you unless they are on your screen and in plain view.

On a laptop, Settings has a 30 fps mode, a lower resolution, and toggle aim for trackpads.

## Working on it

| File | What it holds |
| --- | --- |
| `js/mission-*.js` | One file per mission: map, people, voices, evidence, briefing and story choices |
| `js/chapters.js` | The chapter list |
| `js/data-gear.js` | Weapons, attachments, armor and tools |
| `js/sim.js` | Rules and AI. No drawing, so it can be tested without a browser |
| `js/drone.js` | Flying, crashing and shooting down the drone |
| `js/world.js` | Grid, line of sight, bullets, pathfinding |
| `js/bake.js`, `js/sprites.js`, `js/render.js` | Everything you see in a mission |
| `js/relief.js`, `js/weaponart.js` | The loadout pictures: guns and drones modelled in millimetres, then lit |
| `js/armory.js` | The loadout screen |
| `js/lines.js` | Every spoken line, with its subtitle |
| `js/soundbank.js` | Recorded sounds and voices, packed by `tools/make-bank.mjs` |
| `js/audio.js`, `js/music.js` | Places each sound in the room, and plays the score |
| `js/ui.js`, `js/main.js` | Menus and HUD, input and frame loop |

`npm test` checks the level and the AI. `npm run bundle` packs the game into one HTML file in `dist/`.

To change a line or a sound, edit `js/lines.js` or `tools/make-sounds.py`, run `tools/make-voices.py` or `tools/make-sounds.py`, then `node tools/make-bank.mjs`. The top of each tool says what it needs.

Where the sounds, voices and fonts came from is in `CREDITS.md`.
