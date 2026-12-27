# SWATMAN

A bird's eye view room-clearing game for the browser. Anything your gun is not pointed at is radio static.

**Play:** open `index.html` in Chrome, Edge, Firefox or Safari. There is nothing to install and it works offline.

This is the first playable mission, "Open Line", from the City SWAT chapter. Night Raid (Afghanistan) and The Supplier (narco house, then the trafficking ring) are listed in the chapter menu but not built yet.

## Controls

WASD move, Shift fast, C quiet, mouse look, left click fire, right click aim, F use, wheel (or comma and period) crack a door, X kick, V shout, G grenade, Q entry tool, Space team orders, R reload, 1/2 weapons, T fire mode, L light, N night vision, H stop bleeding, Esc pause.

On a laptop, Settings has a 30 fps mode, a lower resolution, and toggle aim for trackpads.

## Working on it

| File | What it holds |
| --- | --- |
| `js/mission-open-line.js` | The house, people, evidence, briefing and story choices |
| `js/data-gear.js` | Weapons, attachments, armor and tools |
| `js/sim.js` | Rules and AI. No drawing, so it can be tested without a browser |
| `js/world.js` | Grid, line of sight, bullets, pathfinding |
| `js/bake.js`, `js/sprites.js`, `js/render.js` | Everything you see in a mission |
| `js/weaponart.js` | Armory weapon profiles |
| `js/ui.js`, `js/main.js`, `js/audio.js` | Menus and HUD, input and frame loop, sound |

`npm test` checks the level and the AI. `npm run bundle` packs the game into one HTML file in `dist/`.

Fonts are Saira and B612 Mono, both under the SIL Open Font License (see `fonts/`).
