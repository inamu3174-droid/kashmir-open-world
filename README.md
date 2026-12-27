# Kashmir Open World

Playable browser-based 3D exploration game set in Kashmir.

## The map

A compressed (1 unit = 4 m) Srinagar, built from approximate real coordinates: the Jhelum and its seven old bridges, Lal Chowk, Khanqah-e-Moula, Jamia Masjid, Hazratbal, Dal Lake, the Boulevard, Shankaracharya and Hari Parbat.
All models and textures are generated in code.

Run with `npm install && npm run dev`. WASD to move, Shift to run, M or click the minimap for fast travel, E to interact (drive a car, board a shikara, read about a place).

Map data lives in `src/game/map/srinagar.js`.

## Gameplay

- Regions: Srinagar, Gulmarg, Pahalgam, Sonamarg (tourist bus stand, or Explore on the main menu). Only the current region is built; Srinagar streams map squares around the player.
- Transport: cars, shikaras, city buses, and the Gulmarg gondola and chairlift.
- Six short missions, shops with opening doors, and auto-save.

## Graphics levels and screenshots

Keys 0-9 switch the graphics level (or add `?level=3` to the address). Level 0 is the original rendering. Level 1 adds instanced street and house detail. Level 2 adds PBR textures to walls, roofs, roads, ground, river banks and cars. Levels 3-9 currently look the same as level 2.

```
npm install
npx playwright install chromium
npm run shot -- --level 0 --t 5 --out shots/level0.png
```
