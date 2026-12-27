# SWATMAN

A bird's eye view room-clearing game for the browser. You see all the way around yourself. Rooms you cannot see into are radio static, and ground you can never reach is plain black.

**Play:** open `index.html` in Chrome, Edge, Firefox or Safari. There is nothing to install and it works offline.

Two missions are playable: "Open Line" (City SWAT) and "The Guest House" (Night Raid, Helmand Province, 2011). The Supplier (narco house, then the trafficking ring) is listed in the chapter menu but not built yet.

## Controls

WASD move, Shift fast, C quiet, mouse look, left click fire, right click aim, F use, wheel (or comma and period) crack a door, X kick, V shout, G grenade, Q entry tool, Space team orders, R reload, 1/2 weapons, T fire mode, L light, N night vision, H stop bleeding, Esc pause.

On a laptop, Settings has a 30 fps mode, a lower resolution, and toggle aim for trackpads.

## Working on it

| File | What it holds |
| --- | --- |
| `js/mission-*.js` | One file per mission: map, people, voices, evidence, briefing and story choices |
| `js/chapters.js` | The chapter list |
| `js/data-gear.js` | Weapons, attachments, armor and tools |
| `js/sim.js` | Rules and AI. No drawing, so it can be tested without a browser |
| `js/world.js` | Grid, line of sight, bullets, pathfinding |
| `js/bake.js`, `js/sprites.js`, `js/render.js` | Everything you see in a mission |
| `js/weaponart.js` | Armory weapon profiles |
| `js/audio.js`, `js/music.js` | Sound effects and voices, and the score. All synthesised, no audio files |
| `js/ui.js`, `js/main.js` | Menus and HUD, input and frame loop |

`npm test` checks the level and the AI. `npm run bundle` packs the game into one HTML file in `dist/`.

Fonts are Saira and B612 Mono, both under the SIL Open Font License (see `fonts/`).
