# Driftward handover

Last updated 26 Dec 2026. Keep this file true: when you change how something works, change its section here in the same commit.

## 1. What the owner wants

- Recreate the **RPG side** of Wake Me There in the style of this game. **No alarm, GPS, trip or friend-location features.**
- The owner likes the current direction. **Improve it; do not restart or restyle it.**
- The map is the real world. Movement and combat follow `notes/FLUID_ANIMATION.md`; the combat look follows a pixel action RPG clip the owner shared (crescent slashes, star impacts, short freezes on contact).
- Before every test build: check text and button alignment, overlaps, contrast, and that every button works. Fix what you find without asking.
- Player text: crisp classic fantasy RPG style, cozy, short, with numbers. No tutorial chatter.
- Standing design rules from Wake Me There: hard work is properly rewarded; no maximum level; weak monsters near towns and strong ones in the wilds; god classes and god weapons are never revealed in the UI; Antarctica is the Monster Realm; townsfolk and bosses are spread over the world and move about.
- Battle sounds must be real recorded sounds, softened. The owner does not want synth tones.

## 2. State today

Working and tested: walking, rolling, ten weapon types (55 weapons) with combos, eight spell elements that unlock by level, town smithies, monster attacks by body shape, shield breaking, perfect dodges, 340 monsters with levels, danger colours and shinies, sealing, card album, 27 recruits with missions and personalities, party of three, chests, levels, Lumens, two upgrades, towns, boat, flying and fast travel, map with search, day and night, simulated weather, the Monster Realm, random worlds, saving on the device.

Not started: classes, skill tree, armor and accessories, a full loot table, quests, monster passives, dungeons, bosses with their own fights, card game, music and sound, story, Android app.

It has only been tested in a simulated phone browser, not on a real phone.

## 3. Files

| File | What it holds |
|---|---|
| `game/index.html` | Page, styles, buttons, panels. Loads the scripts in order: data, art, engine, combat, rpg |
| `game/engine.js` | Settings, noise, terrain, sprites drawn in code, chunks, collision, movement, combat timing, drawing, input |
| `game/combat.js` | Weapon types and combos, monster attacks, shots, warnings, shields, smithies, element picker |
| `game/rpg.js` | Save data, monsters, towns, recruits, chests, spawning, flying, weather and light, panels, the main loop, boot |
| `game/data.js` | Generated. Monsters, home lands, recruits, dialogue, cities |
| `game/art.js` | Generated. World map, rivers and monster atlas, as text |
| `tools/1_` to `5_` | Make the two generated files. Never edit those by hand |
| `tests/smoke.py` | Plays the game and checks it, with screenshots |

Plain scripts, no libraries and no build step. All scripts share one global scope, so **every new top-level name must be unique**. Put a new system in a new file (for example `game/classes.js`), loaded after `rpg.js`, with its own name prefix.

## 4. How it works

**Units.** One tile is 16 art pixels. Positions are in art pixels. `K` is the number of screen pixels per art pixel and is always whole. Draw with `X()`, `Y()`, `spr()` and `dot()` so everything stays on the grid.

**World.** The Earth raster is 2880 x 1440 cells, 1/8 degree each, and one cell is 48 art pixels. `xOf(lon)`, `yOf(lat)`, `lonOf(x)`, `latOf(y)` convert. The world wraps at the date line (`wrapWorld` shifts everything that has a position, so **add any new list of moving things there**). Coast distance, mountains, climate and rivers come from the raster; noise adds the fine shape.
- `height(x, y)` compared with `cfg.sea`: below `sea - WADE` is deep water (boat), up to `sea` is wading, above `peakAt()` is cliff.
- `biomeAt`: 0 meadow, 1 deepwood, 2 steppe, 3 snow, 4 desert, 5 jungle, 6 savanna, 7 tundra. The climate zones are hand-drawn approximations in `tools/3_earth.py`.
- `blocked(x, y, halfWidth, mode)`: mode 0 walkers, 1 hero, 2 swimmers, 3 fliers.

**Chunks** are 128 x 128 art pixels, made on demand and cached. Anything that changes terrain must clear `chunks`. Same seed, same world.

**Towns.** `settle(place)` must run before you read `place.x` and `place.y`: it moves a city to dry, open ground. `townsNear` does it for you.

**Loop.** `step(dt)` runs rules and animation, `slow()` runs five times a second (spawning, on-screen info, the Seal and Talk button), `draw()` only draws. Smoothing is always `value += (target - value) * ease(rate, dt)`, so 30 and 60 fps feel the same.

**Combat.** `act('strike' | 'cast' | 'roll')` starts a move. `WT` in `combat.js` holds each weapon type: its combo, and per hit the length `d`, the moment it lands `h`, reach, width, damage and knockback. All damage to monsters goes through `strikeFoe`, all damage to the hero through `hitHero`.
- *Monster attacks:* `MOVES` lists them by body shape and `pickMove` chooses by distance. Each one warns first (a "!", a marked circle, line or cone), and at most two monsters wind up at once. To add one: name it in `MOVES`, `FAR` and the times in `pickMove`, then give it an effect in `releaseMove` or as a `zone`.
- *Shields:* the blue pips under a health bar, from Wake Me There's `sh`. A weakness hit removes one (axe, gun and hammer two). At zero the monster is stunned for 2.6 s and takes 1.5x damage.
- *Perfect dodge:* rolling through an attack removes a shield point and makes the next hit a sure crit.
- *Balance, from simulated even-level fights:* Common 2 to 4 s, Dangerous 4 s, Great and Legendary about 70 s. A player who never dodges loses to Great and Legendary monsters; one who rolls away from most attacks wins. Keep that.

**Numbers.** XP for a level is `40 * level^1.6`, as in Wake Me There. Monster HP grows 22% a level and attack 14%. `levelFor` and `zoneOf` set levels by place; `sealChance` sets the seal odds.

**Saving.** `G` is the player's progress, `cfg` the settings, both in localStorage under `windmere-2`. A new field needs a default in `G`, and old saves must still load. Do not rename the key without converting old saves.

## 5. Making the data again

Needs Python with numpy, scipy, opencv and Pillow, plus Node, and clones of `huanglee26/Wake-Me-There` and `nvkelso/natural-earth-vector`.

```
export WMT=../wake-me-there NE=../natural-earth-vector
for f in 1_catalog 2_sprites 3_earth 4_data 5_pack; do python3 tools/$f.py; done
```

Checked on 26 Dec against Wake Me There `2948362` (v0.71): the result was identical to the files here.

## 6. Art and licences

**This repo is public.** The monster sprites are the owner's own and already public. Wake Me There also has licence-restricted packs (the `private-art*.enc` files, such as `srw.png`): never put those here, even as a crop or a recolour. Recruits, houses, trees and items here are drawn in code. New art must be the owner's own or CC0, and noted here.

Never commit signing keys.

## 7. Moving a system over from Wake Me There

Treat v0.71 as the fixed source, so the target does not move. Most rules are in `Hero.java`; the class tree is in `assets/classtree-data.js` and gear in `assets/gear.js`.
1. Read the original and list its rules and numbers.
2. Copy names, numbers and text as data, with a script in `tools/`.
3. Redesign what was turn-based: speed order and BP become cooldowns, cast times, dodging and stagger. Ask the owner when a skill has no clear real-time form.
4. Add a check to `tests/smoke.py`.

## 8. Working with the other AI

1. `git pull --rebase` before you start and before every push. One topic per commit.
2. Claim a task in `notes/TASKS.md` and push that line **before** you write code. Do not touch a task someone else has claimed.
3. If you need to change a shared function in `engine.js` or `rpg.js`, make it a small commit of its own and push it at once.
4. Run the tests and look at the screenshots. The tests miss off-centre text and ugly overlaps.
5. Add one line to the log below.
6. Releases happen only when the owner says so.

## 9. Log (newest first)

- 26 Dec 2026, Claude: renamed the game to Driftward on screen (the save key stays `windmere-2`, so progress is kept). Added weapons, monster attacks, shields, perfect dodge, four more elements and smithies. Fly moved to the menu; its old button now swaps weapons.
- 26 Dec 2026, Claude: first commit from the Windmere prototype. Removed the wake-up bell and screen; flying is now plain travel. Fixed: the Talk button replaced Seal when an adventurer stood near a weakened monster.
