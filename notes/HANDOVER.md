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

Working and tested: walking, rolling, ten weapon types (204 weapons, 100 of them legends from ten regions, and 95 helmets, armors and trinkets, with makers and random attachments) with combos, 907 skills in 16 slots with touch gestures, 20 classes with ranks and a skill tree, subclasses and 190 hybrids, ailments, monsters with 692 skills of their own, town smithies, monster attacks by body shape, shield breaking, perfect dodges, 7,122 real towns, 340 monsters with levels, danger colours and shinies, sealing, card album, 27 recruits with missions and personalities, party of three, chests, levels, Lumens, two upgrades, towns, boat, flying and fast travel, map with search, day and night, simulated weather, the Monster Realm, random worlds, saving on the device.

Not started: a full loot table, quests, monster passives, dungeons, bosses with their own fights, card game, music and sound, story, Android app.

It has only been tested in a simulated phone browser, not on a real phone.

## 3. Files

| File | What it holds |
|---|---|
| `game/index.html` | Page, styles, buttons, panels. Loads the scripts in order: data, towns, art, geodata, geo, engine, flora, hero, cast, roads, arms, loot, sets, lgart, legends, gear, grart, regions, evo, combat, skilldata, classdata, paths, monskills, skills, stats, aura, classes, city, fields, midtown, hamlet, wayside, wilds, dungeon, lairs, hoard, meld, depth, mob, mobs, mofolk, anim, people, learn, powers, rpg, look, bag, minimap, pals, seal, tamer |
| `game/towns.js` | 32,105 more real towns (GeoNames, CC BY 4.0, credited in Setup and README) and 23,077 outposts, added to `PLACE_ROWS`. Made by `tools/9_towns.py` |
| `game/geo.js`, `game/geodata.js` | The real Earth at 50x: shores, rivers, roads, height, climate, cities. The data is made by `tools/3b_geo.py` |
| `game/flora.js` | Trees, shrubs, and the shadow layer for everything that stands still |
| `game/hero.js` | How people move and are drawn: poses, body, hair, hats, clothes, hand positions |
| `game/cast.js` | Who people are: the hero, his 20 class outfits, 27 recruits, 36 townsfolk |
| `game/look.js` | The Look screen: the player's own skin, hair, eyes, clothes, hat and extras |
| `game/roads.js` | Road surfaces, side lanes, rock paths, bent town streets, and the soft edges between kinds of ground |
| `game/city.js` | The plan of large cities, ten regional building styles, great halls, street furniture |
| `game/fields.js` | Crops, plots, farm lanes, hay and scarecrows |
| `game/midtown.js` | Medium cities: four layouts, the market hall, piers and boats |
| `game/hamlet.js` | Small towns: fourteen kinds of village, their dwellings, animals and odds and ends |
| `game/bigart.js` | Generated. Portraits of all 340 monsters (cards, lists), made by `tools/2_monsters.py` (`bi`) |
| `game/mob.js`, `game/mobs.js` | The monster engine (bodies, textures, eyes, poses; `mo`) and the look and type of each of the 340 (`MOS`, `MOTYPE`), hit widths (`MOWIDTH`) |
| `game/mofolk.js` | Monsters shaped like people, on the characters' own drawer: mermaids, snake women, witches (`mf`) |
| `game/anim.js` | Which pose and view a monster shows, walking, sidesteps, drawing poses ahead in a worker (`an`) |
| `game/peaks.js` | Mountains, crags, passes, 66 real volcanoes, river banks, boulders (names `mt`) |
| `game/wilds.js` | Camps, caves, barrows, crypts, stones, towers, 28 famous places; how they blend into the land (`wl`) |
| `game/dungeon.js` | Dungeon floors under the south edge of the map (`dn`) |
| `game/depth.js` | Raised shapes seen from above, city walls, sizes of people and creatures (`dp`) |
| `game/paths.js` | What each class teaches as points go into it, 108 new skills, how rare a skill is, the new effects (names start with `ph`) |
| `game/learn.js` | Skills found in the world: monsters, missions, merchants, teaching stones (names start with `ln`) |
| `game/meld.js` | Skill proficiency, evolution, combined effects in battle, and joining two skills (names start with `mg`) |
| `game/people.js` | Ages, the hero growing up by rank, townsfolk and what they say (`pe`) |
| `game/wayside.js` | Inns, shrines, ruins, light veins and groves between towns, and the Drifter's start |
| `game/engine.js` | Settings, noise, terrain, sprites drawn in code, chunks, collision, movement, combat timing, drawing, input |
| `game/arms.js` | Weapons: basic attacks per type, guns and ammunition, weapon modifiers, drawings (names start with `wp`) |
| `game/loot.js` | Weapon copies: makers, attachments, random rolls, the weapon list and the smith's work (names start with `lt`) |
| `game/sets.js` | Three weapon sets from the lore: 32 weapons, 15 attachments, set bonuses, homelands (names start with `ws`) |
| `game/legends.js`, `game/lgart.js` | The 100 Arms of Legend, their effects, and their shapes (names start with `lg`) |
| `game/gear.js`, `game/grart.js` | Helmets, armor, trinkets: data, wearing, shops, panel; hats, cloth textures and pictures (names start with `gr`) |
| `game/regions.js` | Region sets: bonuses for wearing a helmet, armor, trinket and weapons of one lore region, and the Eldest who answers (names start with `rs`) |
| `game/bag.js` | The gear screen: hero with places, set bonuses, comparing, sorting, selling several; `bgFold`, the heading that folds; the menu button (names start with `bg`) |
| `game/minimap.js` | The minimap under the health panel (names start with `mm`) |
| `game/hoard.js` | Traps, trap rooms, deeper dreams, chests and their looks, materials, the forge (names start with `hd`) |
| `game/lairs.js` | Living dungeons: the rule of each ruler, what lies on the ground, gifts of the dream (names start with `lr`) |
| `game/powers.js` | Powers of 118 monsters taken from their tales: calling others, gazes, songs, burrowing, riddles, shells, rebirth (names start with `pw`) |
| `game/pals.js` | Health of party monsters, whom enemies go for, the helpers they call, powers on the hero's side, life bars (names start with `tp`) |
| `game/aura.js` | How large the hero's blows are: body size, Aura, Magic Proficiency (names start with `au`) |
| `game/evo.js` | Evolved looks, drawn by the monster engine with spines, horns and new colours (names start with `ev`) |
| `game/seal.js` | Sealing, card levels, ranks, feeding, evolution, the card page (names start with `sl`) |
| `game/tamer.js` | Party limits, how party monsters fight with their skills, Soul Link, and the computer playing the Tamer (names start with `tm`) |
| `game/combat.js` | Slashes, the stagger meter, monster attacks, shots, warnings, smithies, swapping |
| `game/skills.js` | Skills, ailments, monster casting, the 16 slots, touch gestures, icons, the Skills panel |
| `game/stats.js` | Base stats per class, stat points, mana and stamina, the Stats panel |
| `game/classes.js` | Classes, ranks, the class tree, subclasses, hybrids, off-class limits, passive effects, the Class tree panel |
| `game/skilldata.js`, `game/monskills.js`, `game/classdata.js` | Generated by `tools/6_skills.py`, `7_monster_skills.py` and `8_classes.py` |
| `game/rpg.js` | Save data, monsters, towns, recruits, chests, spawning, flying, weather and light, panels, the main loop, boot |
| `game/data.js` | Generated. Monsters, home lands, recruits, dialogue, cities |
| `game/art.js` | Generated. World map and rivers, as text |
| `tools/1_` to `8_` | Make the generated files. Never edit those by hand |
| `tests/text_sweep.py`, `tools/check_globals.js` | Text checks on every panel, and a check that no two scripts declare the same name. Both run on GitHub |
| `tests/smoke.py` | Plays the game and checks it, with screenshots |

Plain scripts, no libraries and no build step. All scripts share one global scope, so **every new top-level name must be unique**. Put a new system in a new file (for example `game/gear.js`), loaded before `rpg.js` because that file starts the game, with its own name prefix.

## 4. How it works

**Units.** One tile is 16 art pixels. Positions are in art pixels. `K` is the number of screen pixels per art pixel and is always whole. Draw with `X()`, `Y()`, `spr()` and `dot()` so everything stays on the grid.

**World: 50 times the first map (`geo.js`).** One tile is about 93 m at the equator; walking around the planet takes a day. The world is `WW` x `WH` = 6,912,000 x 3,456,000 art pixels. `xOf(lon)`, `yOf(lat)`, `lonOf(x)`, `latOf(y)` convert. It wraps at the date line (`wrapWorld` shifts everything that has a position, so **add any new list of moving things there**).
- *Exact lines:* shores, lakes, rivers and roads are Natural Earth 1:10m lines in `geodata.js`. `shoreAt(x, y)` is the distance to the shore in art pixels (positive on land, at most 640), `riverAt` and `roadAt` the distance to the nearest edge (negative on it, 999 when far). They look things up in cached 256-pixel buckets, so they are cheap to call. The tool joins towns to the road network.
- *Coarse raster* (`art.js`, 1/8 degree, one cell is `CELL` = 2400 pixels): climate `RB`, mountains `RM`, and a rough shore distance `RS` used far from any coast and in the sky view.
- `height(x, y)` compared with `cfg.sea`: below `sea - WADE` is deep water (boat), up to `sea` is wading, above `peakAt()` is cliff. Roads cut through mountains and bridge rivers. Noise adds streams, ponds, valleys and passes. It is called thousands of times a frame: keep it fast.
- `biomeAt`: 0 meadow, 1 deepwood, 2 steppe, 3 snow, 4 desert, 5 jungle, 6 savanna, 7 tundra, with pockets of a neighbouring kind.
- `blocked(x, y, halfWidth, mode)`: mode 0 walkers, 1 hero, 2 swimmers, 3 fliers.

**Chunks** are 128 x 128 art pixels, built in small steps (`chunkWork` yields) within `budget` milliseconds a frame, and cached. Anything that changes terrain must clear `chunks` and `work`. Same seed, same world.

**Towns.** 62,304: 7,122 from Natural Earth, 32,105 from GeoNames, 23,077 outposts in the empty lands (named after the nearest town). From a random spot on land the nearest is about 4,100 pixels away, half a minute on foot. **Their order can never change**; a test checks it. `settle(place)` must run before you read `place.x` and `place.y`; `townsNear(x, y, r)` does it and returns towns whose ground comes within `r`. `nearTown` returns `{t, d, e}`: distance to the middle and to the edge (negative inside). `t.rad` is the city's radius (84 to 2300), `t.core` the square's. `cityPart` gives square, avenue, street or yard; `cityProps` the houses, made block by block. The heart of a town is free of monsters, the outskirts are not. **Never change the order of `PLACE_ROWS`**: saves refer to towns by number.

**Large cities (`city.js`).** Towns of size 5 and up (about 1,900) follow one plan, from the middle out: the square with the region's great hall and market stalls; the walled old town with four gates (radius `R1`); a boulevard; six quarters (market, craft, scholars, garden, temple, travellers), each with its own square, and a harbour near water; the ring road (`R2`); farms and windmills. `cityPlan(t)` holds the plan, `bigPart` says what a spot is, `cityGround` colours it, `bigProps` builds the blocks, `districtAt(t, x, y)` names the quarter (shown under the city's name).
- *Styles:* `loreRegion(t)` gives a town one of the ten lore regions (`REGIONS`), and **townsfolk and quests should use it too**. `STYLES` holds each region's roof shape, walls, roofs and paving; `cityHouse` draws and caches a house, `greatHall` the landmark, `CITYART` stalls, fountains, cranes, walls and so on. All drawn in code. Medium and small towns use the same houses.
- Quests can point at a quarter, a great hall or a gate. Keep the four avenues free: they are the only sure way through the wall.

**Houses (the owner's rule, 26 Dec): seen partly from above, as in Wake Me There: mostly roof, a short front wall, a door.** `topRoof` in `city.js` draws every roof in the region's own shape (`ROOFV`: long, front, hip, round thatch, terrace, dome); `bHouse` adds the wall. Light comes from the left, and `SHD` is the shadow colour: eaves, chimneys and roof windows cast one, and `drawTownProp` lays the ground shadow to the right. New buildings should use `topRoof`. Only the great halls of large cities (`greatHall`) and towers are tall and seen from the front, as landmarks. All drawn in code here; nothing copied from Wake Me There's private packs.

**Medium cities (`midtown.js`, sizes 3 and 4, about 3,900 of them, names start with `md`).** `mdPlan(t)` makes and keeps a list of street pieces. `kind` is one of four: `quay` (when water is near: promenade, piers, boats, terraces), `high` (a long high street with back lanes), `green` (ring lanes around a village green) and `fork` (a market where roads fork). Main streets start where country roads come in.
- `mdPart` gives the part of a spot (as in `city.js`, plus 11 for a pier), `mdNear` the distance to the nearest street, `mdDry` keeps main streets and piers above water. **Plans must not call `height()`**, because `height()` asks them.
- `mdBlock` packs houses along every lane in squares of 150 pixels, `mdProps` adds the market hall, stalls, lamps and boats. The kind shows under the city's name ("Harbour town") and the main streets show on the map. Quests can use `mdPlan(t).kind`.

**Small towns (`hamlet.js`, sizes 0 to 2, about 1,300 of them, names start with `hm`).** `mdPlan(t)` hands these to `hmPlan`. Fourteen kinds: `fish stilt row green ring farm oasis camp winter fort mill shrine mine wood`.
- `hmPick` gives each kind a chance from the land, climate, water, mountains and lore region. Each layout then turns, mirrors, sizes and colours itself from the town's number. To add a kind: `HMNAME`, a chance in `hmPick`, a layout in `hmPlan`.
- Keep `HMOPEN` (just below the middle) free: people stand and arrive there. Part 12 is a trodden yard.
- `cityPart` and `cityProps` in `geo.js` only choose the right file by town size.

**Characters (`hero.js`, names start with `hr`; `cast.js`, names start with `ct`).** The Wake Me There look of `notes/char_sprites/` (read its README for the build and every field), drawn live in code. `hrPose(h)` turns movement and actions into a pose in whole pixels (8 walk steps, breathing, blinking, strike, cast, roll, hurt, wade), `hrPaint` draws it back to front, and `hrCompose` keeps finished drawings. `hrHand` gives both hands of the last drawing, for weapons. `ctMe()` is the hero in the outfit of his class; his streaming scarf takes the outfit's colour. `CTFOLK` holds the recruits. `CTOWN` holds Wake Me There's 36 townsfolk (the owner's own designs from `tools/npc/npcs.json` there), not placed in the world yet. Looks were copied from `looks.json` once: change them in `cast.js` now. No pack pixels, ever.

**The Look screen (`look.js`, names start with `lk`).** Opened from the Hero screen. `G.look` is null (the usual hero) or holds only what the player chose; anything else follows the class outfit. Always replace `G.look`, never edit it in place: `ctMe` watches for a new object. `lkClean` drops anything it does not know, so to add a choice, add it to `LKC` and its name to `LKN`. Free to use, cosmetic only.

**Plants and shadows (`flora.js`, names start with `fl`).** `TREES[biome]` and `BUSH[biome]` list the kinds of each climate and `FLW` how common they are. Get one with `flTree(biome, x, y)` or `flBush(...)`, never by index. A crown may carry its own trunk (`tr`, `lift`).
- `flShade` draws one shadow layer before anything that stands: each sprite's own outline, flattened and slanted to the right (`flShadow`). New standing props get a shadow by themselves; put flat ones (ponds) in `flNone`.
- `cityProps` turns a tree into a shrub where its crown would hide a house or a street.

**Fields (`fields.js`, names start with `fd`).** `fdAt(t, x, y)` gives the plot at a spot of part 8 (nine crops, chosen by region and climate in `fdCrop`), `fdPix` colours it plant by plant, `fdDirt` colours farm lanes, `fdProps` sets bales, stacks, sheaves and scarecrows. Quests can ask `fdAt` which crop grows where.

**Banks (the owner's rule, 26 Dec): sand or dirt surrounds every body of water.** `rxBank` in `roads.js` measures the distance to water and `rxBankC` colours the bank: sand by the sea and in open country, earth in woods and cold lands. Paving by the water gets a stone edge; fields and yards stop before the bank.
**Whole fields (the owner's rule):** `fdPlots` fits each plot to the largest rectangle of good ground in its cell and leaves it out when there is none, and only whole plants are drawn. New ground patterns must not be cut off by a town's edge, a cliff or water either.

**Roads reach towns.** The road data ends where a town is on the map, but `settle` moves towns. `roadLink(t)` in `geo.js` adds a lane from a town no road reaches to the nearest road over land; `roadAt` includes it, so ground, streets and houses follow. In large cities the country road runs through the farms to the ring road. Where no road is near, the lane goes to the nearest town with a lower number (`LINKT`), so far lands have a net of lanes. Small islands have none.

**Roads and soft edges (`roads.js`, names start with `rx`).**
- *Country roads:* `roadBend` (in `geo.js`) gives roads their curves; use it for anything that must meet a road. Surface follows size: paved, packed earth with ruts, or a lane. `rxSide` sends a lane out that joins again.
- *Rock paths:* `rxTrail` winds over the land, `rxBranch(site)` leads from a wayside place to the nearest road or trail, `rxPath` is the distance to either. They are only drawn: they change neither height nor collision.
- *Large-city streets:* `rxBend` bends the street plan and `rxUnbend` goes back, so houses follow. `rxStreet` closes some streets (T-junctions), turns some into rock footpaths (part 10) and makes small roundabouts. The avenues of large cities stay straight.
- *Fades:* `rxGround` builds a chunk's roads and paving with a 4-pixel margin, `rxBlend` fades their edges, `rxLand` mixes biomes and `rxMix` sand and grass. Give any new ground its own kind in `rxGround` and it fades too. Everything must depend on the spot, never on the chunk, or seams appear (the test checks).

**Between towns (`wayside.js`, from the lore).** One place may stand in each 1920-pixel square: inn (Rest), shrine (Pray: heal and +20% damage for 2 minutes, every 10 minutes), light vein (Touch: mana and stamina, every 5 minutes), old ruins (a weekly chest) and blighted grove. `siteAt(i, j)`, `sitesNear(x, y, r)`, `siteUse(site)`; `G.sites` remembers them and `G.found` counts them. Lore quests can use these now. Monsters keep away from inns and shrines.

**Lore in the land:** a new hero wakes on a beach by a town bell (`drifterStart`); the Rime Line is 60 degrees south; the aurora shows south of 48 (`drawAurora`); sparks drift on the Ring Current (`sparkStep`); Windmere lies under the North Sea (`overWindmere`).

**Flying** speeds up the longer it goes. Above 420 pixels a second it rises (`sky` 0 to 1) and `drawSky` shows the world as a map instead of chunks. Long trips take about 25 seconds. The map panel (`paintEarth`) draws exact shores, rivers and roads at ten zoom levels.

**Loop.** `step(dt)` runs rules and animation, `slow()` runs five times a second (spawning, on-screen info, the Seal and Talk button), `draw()` only draws. Smoothing is always `value += (target - value) * ease(rate, dt)`, so 30 and 60 fps feel the same.

**Controls (the owner's design, from Mobile Legends).** Keep these gestures.
- *Skill button:* tap casts at the nearest or locked monster; dragging aims, with range and area on the ground and an X to cancel; holding for 0.3 s fans that button's three reserve skills out in its own part of the ring around the attack button, with no panel behind them (`openFan`, the owner's sketch and wish of 27 Dec), and sliding toward one swaps it in.
- *Attack button:* shows the weapon in hand and a gun's rounds. The small button above it swaps the two weapons (R on a keyboard). Except with a bow, holding keeps attacking and shows the other weapon and up to three nearby monsters; sliding toward one swaps the weapon or locks on.
- Choices are picked by direction, not by reaching the bubble, so a short flick works.
- Four buttons x 4 skills = 16 slots (`G.skills[button][0 active, 1, 2, 3 reserve]`; `fixSlots` widens old saves). The fourth button takes ultimates only. Every skill keeps its own cooldown, also in reserve.

**Skills.** `SKILLS` joins 36 made by hand (`SKILL_ROWS`), 135 converted ones (`SKILL_MORE`) and 627 class and hybrid ones (`SKILL_CLASS`). `shape` decides what a skill does (`castSkill`) and how it is aimed (`drawAim`). A skill is known from the start (`PHBASE`), from the tree, from the points in a class, or because it was found (`known`). Hybrid skills have level 999, so only the tree gives them. `boons` applies what a skill grants you, whatever its shape. `skHit` deals the damage and applies ailments (`ail`, `AIL`).

**How skills are learned (the owner, 28 Dec: points in a class teach its skills, more points teach rarer ones; all others come from the world).**
- *Class (`paths.js`):* `PHPATH` has ten skills for each class, in line with its specialty and besides the tree's six, taught at `PHPTS` points spent in that class (10 to 80 by tens, then 100 and 120), from Common to Legendary; steps 3, 7 and 10 are ultimates. `phPts(c)` counts the main class's own side of the tree, or a subclass's lanes and the hybrid's. Resetting the tree takes them away until the points are back.
- *Rarity:* every skill has `rar` (0 to 5, `RARITY`). Rarer ones are up to 26% stronger (`PHMUL`); the tree's six grow by rank instead.
- *New effects, read when the button is pressed (`phCast`):* `wardx` (Guardian), `night` (Stargazer), `stride` (Wayfarer), `still` (Hermit), `vow` (Pilgrim), `land` (Geomancer); also `chart` (Cartographer, in `skHit`), `echo` (Chronomancer) and `song` (Bard, Tamer). Say "ward", not "shield", for the hero's own: "shield" means a monster's.
- *World (`learn.js`):* `G.learnt` keeps what was found, whatever the class. `lnPool` leaves out what the hero's own class will teach. Sources: monsters (`LNDROP`, 1% to 30%, bosses 45%, mostly of their element), chests, missions (`LNJOB`, up to 3 in `G.jobs`, given by about 6 in 10 grown-ups in towns), merchants (four a day, never Legendary; every town has one about), and teaching stones (`lnAt`, at most one in each 1728-pixel square, once each). `LNMAX` caps rarity by level.
- *Limits stay:* skills outside your classes are weaker, as before. Saves from when skills came by level keep the skills on their buttons (`lnClean`).
- Measure all classes with `tools/classbench.py`.

**How skills grow (the owner, 29 Dec: evolution comes from full proficiency plus the right skills used in succession; two skills also combine in battle and in the menu; joining uses both up).** All in `game/meld.js`.
- *Proficiency:* `G.prof[id]` counts uses near an enemy, up to `mgNeed` (30 to 64 by rarity, 10 for ultimates). A full skill is 10% stronger.
- *Evolution:* each family of damage has two right partners (`MGNEXT`, `MGSTEEL` for weapons, `MGCALM` for support), and each leads to another form (`MGFORM`). A full skill used before or after a partner within 3 seconds, three times with no gap over 25 seconds, evolves (`mgPair`, `mgGrow`). `G.evo[id]` is 0 or 1. *The game never says which partner is right*; elders hint at it (`PET.elder`). Keep it that way.
- *Read skills through `mgV(id)`* where a name or icon is shown, and `effSkill(id)` where it is cast. `SKILLS[id]` is only the plain row.
- *Combined effects:* two different attacking skills within 3 seconds make one of 55 effects (`MGPAIR`, `mgCombo`), each resting 6 seconds. `G.combos` remembers those seen.
- *Joining (Fusion page):* `mgFuse(a, b)` needs both full, both ultimates or neither, Dream Dust and Lumens. The first gives the shape, the second its element, boons and a second strike (`tail`). The new skill `fz<k>` is rebuilt from `G.fused` at load (`mgClean`), so changing `mgBuild` changes skills players already made. `G.spent` marks the two as used up until they are found in the world again. A joined skill cannot be joined again, but it can evolve.
- `mgText` writes the words of evolved and joined skills from their numbers; add a line there for every new effect.
- `drain` on a skill did nothing until 29 Dec; `mgCast` now gives the HP back when an enemy is near.
- *Measured (Warrior, middling gear, bosses, 60% dodged):* Lv 40 58 s before, 58 s with an untrained hero, 50 s with every skill full and evolved (`bossbench.py ... '#done'`).

**Classes (`classes.js`).** The owner's rule: **anyone can use any skill, with limits.**
- *Limits:* a skill outside your classes has 75% strength and a 25% longer cooldown, a weapon 60%. Tree nodes raise that to 88% and 80%, then full. `inClass`, `skMul`, `skCd` and `armMul` decide this. With a hybrid open, both parents are at full strength.
- *Progress:* `G.cls`, `G.subs[class]`, `G.tree[class]` (bought node ids), `G.ranks[class]`, `G.forks[skill]`. Each class keeps its own tree. Ranks are Novice, Class (Lv 10), Master (30) and Legend (60), each with a trial (`TRIALS`); EXP is halved past the gate until it is taken. Points: 2 a level to 100, then 1 every 2, plus up to 100 from `FEATS`, at most 300.
- *Tree:* `treeNodes(main, sub)` builds it. Any node next to an owned one can be bought. A subclass needs Spirit Anchor and a town; its Bonded Path opens the hybrid.
- *Effects:* `readTree` turns nodes into `MODS`, and `M('crit')` reads one total, with conditions such as night or low HP. Call `changed()` after any change. New passive keys need a use in battle and a text in `MTXT`.
- Real-life conditions from Wake Me There (steps, saved places) became in-game ones.

**Stats, mana and stamina (`stats.js`).**
- *Base stats:* `BASE_ROWS`, 100 is average. Every class has the same budget: eight stats plus 5 per critical point above 5 make 800, and MP plus ST is always 200. The test enforces it, so to raise one number, lower another.
- *Stat points:* 5 at the start, 3 a level, 5 more every 10 levels, 10 per rank. Each adds 1% of the average (CRIT 0.3%). The price rises by 1 every 10 steps, every 15 for the class's three main stats. `G.pts[class]`; each class keeps its own.
- *Damage:* `powOf` is two thirds the attack stat (ATK or MAG) and one third the class's main stats, so tanks and healers can win alone. Staff attacks use the better of ATK and MAG. Healing grows with MAG.
- *Mana and stamina (the owner's rule):* magic skills cost mana, physical skills cost stamina, a basic attack costs a little stamina (about 1 to 2, `payStrike`) and rolling nothing. `isPhys` decides: weapon skills, stances, traps and tricks are physical; spells, healing and magical wards are not. `skCost` comes from the cooldown, 25% less for physical skills.
- *Tired (the owner's rule):* a skill you cannot afford still works. It takes what is left, everything it does is halved (damage, healing, wards), and it recharges 25% slower. `pay` returns a copy with `tired: 1`. Its button shows ½. Basic attacks without stamina keep full damage.
- *Hard work (hidden, the owner's rule):* spending a pool while it is low trains it, and its skills cost less for good: 10% after 1 hour of nonstop boss fighting on an empty bar, 20% after 4, 30% after 13, 40% after 40, and 50%, the most, after 5 days (120 h). The owner set the first and last; players should feel it over time, not see it. `TOIL_H` is one such hour, measured by simulation: measure it again if costs, cooldowns or regeneration change. `G.toil`, `toil`, `toilOff`. Tired skills train 1.5 times as well. **Never show, name or explain it in the game or in player-facing text.** Class changes and resets must not touch it.
- *Stamina* returns 24% a second, starting 0.8 s after the last attack or skill, and **never while attacking**. Its maximum is 70% ST and 30% HP.
- *Mana* returns 1.8% a second in a fight, 13% outside, plus 3 per weapon hit and 10 for a perfect dodge. Its maximum is 70% MP and 30% MAG. The tree's old SP nodes are now mana.

**Monster skills.** `FOESK` holds each monster's own abilities from Wake Me There. `foeCast` starts one with its name and a warning, `foeRelease` lets it go. The hero's ailments are in `hail`; cure skills clear them.

**Combat.** `act('strike' | 'roll')` starts a move and `useSkill(id, aim)` a skill. `WT` in `arms.js` holds each weapon type: its combo, and per hit the length `d`, the moment it lands `h`, reach, width, damage and knockback. All damage to monsters goes through `strikeFoe`, all damage to the hero through `hitHero`.
- *Monster attacks:* `MOVES` lists them by body shape and `pickMove` chooses by distance. Each one warns first (a "!", a marked circle, line or cone), and at most two monsters wind up at once. To add one: name it in `MOVES`, `FAR` and the times in `pickMove`, then give it an effect in `releaseMove` or as a `zone`.
- *Weapons (the owner's rules, 27 Dec):* every type has a basic attack of its own (`kind` in `WT`, carried out by `swing`): sword wide fast slashes; axe +35% below 40% HP; polearm pierces a line, +20% at the tip; daggers hit twice per stab, bleed, and land ailments more often (skills 1.3x); staff magic bolts, the third bursts; whip pulls enemies in; fists +3% per hit in a row up to 30%; hammer slams around the impact, +25% on broken monsters. All basic hits go through `wpHit`, all missiles through `wpShoot` and `wpFly` (hit set, `pierce`, 15% less per monster passed).
- *Bow:* tap for one arrow; hold for a wide volley of 3, then 5; hold and drag for the same arrows in a line, which pierce one monster. `hero.draw` is the draw, `wpDown` and `wpUp` the button.
- *Guns:* `WGUN` has each gun's magazine (as in the real weapon), damage a shot, reload time and pierce. About 1.2 times a bow's damage on one monster with the reload counted. Ammunition is not saved. An idle gun tops itself up; an empty one reloads at once. The Gunner's Quick Reload (tree node t4, `rollReload`) reloads on a roll, then waits 3 s + 0.35 s per round loaded.
- *Weapons that change the attack:* `WMOD` (waves, thrown kunai, extra arrows, bursts, chains, drain...) with the text the player reads. A new weapon needs a row in `WEAPON_ROWS`, colours in `WPCOL`, and if wanted a shape in `WPSHAPE` and a line in `WMOD`.
- *Attachments and makers (the owner's wish, 27 Dec, after Borderlands):* every found or bought weapon is a copy, stored as text in `G.weapons`, `G.main` and `G.side`: `base~` maker letter, then two letters and a grade for each attachment (`w_rifle~oLo1Hm3`). Plain ids still work, so old saves load. Always read a weapon with `ltGet(id)`, never `WEAP[id]`, and use `W.base` for tables, `W.id` for the copy. At most five attachments, one in each place (`LTSLOT`: barrel, magazine, grip, sight, core; other names for other types). `LTPART` holds the 35 attachments, `LTMAKER` the 8 makers (our own names; do not use Borderlands names or art). `ltMods` merges the weapon's own effect, its maker and attachments into the one object that `wpMod(W)` returns. They change basic attacks, plus damage taken (`tough`) and Lumens (`lum`), not skills.
- *Finding them:* monsters of tier 1 to 3 drop a weapon 3 to 5% of the time, bigger ones as before; chests 30%. Shops change every day. A smith in any town fits or changes one attachment at a time (`ltFit`). The bag holds 60; more are sold on the spot. A median roll adds about 15% damage with one attachment, 35% with three and 60% with five.
- *Sets (the owner's wish, 27 Dec; the tale is in `LORE_DRIFTWARD.md` section 7):* `WSTALE` gives a weapon its set, one line of its tale and its home countries. Windmere (`wm`, Epic) comes from ruin chests, 50%. Arms of Legend (`lg`, Unique) come from great monsters and realm chests like other rare weapons. Arms of the World (`rw`, Rare) are sold in every town of their own country and are a quarter of the finds there; +15% damage at home (`wsCountry`: the nearest town's country). Set points: one for each of the two carried weapons of the set, one for each set attachment on the weapon in hand; bonuses at 2, 4 and 6 (`wsNow`, set by `wsCheck` on every weapon change). A set weapon has no maker; 45% of its attachments are its set's, and 3% of all others are too.
- *The hundred legends (the owner's wish, 27 Dec: every part of the world equally, ten for each type, all with different effects):* the ten lore regions by the ten weapon types, one each (`LGROWS`, `LGOLD`). An effect is `when:what`, such as `nth6:ward`: `LGWHEN` has the moments, `LGDO` the 25 things that can happen (buff, debuff, damage over time, healing). Within a type all ten effects differ, and no pair is used twice; a test checks both. At most one effect every 0.35 s. Half of the legends you win come from the region you are in (`LGLAND`). Real tales only; no weapon of a god of a living faith.
- *Gear (the owner's wish, 27 Dec):* `G.gear` is worn (head, body, t1, t2), `G.pack` owned, `G.bare` hides a piece on the hero. Copies work like weapons (`grGet`, `grRoll`, five places, `GRPART`, the same makers and grades). Bonuses use the class tree's keys (`MTXT`): `grSum` holds them and `M(k)` and `maxHp0` add them, so call `grSet()` after every change. Legendary pieces carry the same `when:what` effects, once a second at most. Each region has one legendary helmet, armor and trinket. Worn pieces and their set attachments count for weapon sets (`wsAll`). `grDress` puts the look on the hero: `tex` is a cloth texture (`grTex`), new hats are in `grHat`. Skin, hair and face always stay the player's.
- *Gear screen, folding, minimap (the owner's wish, 27 Dec):* weapons and gear are on their own page (`bgOpen`, `bgPanel`), no longer on the Hero page. For a new long part use `bgFold(key,title,open)`; it remembers its state in `G.fold`. `bgTry(w)` puts a thing on for a moment to read the stats and must put back everything it touches. `say` shows its message under the health panel in play and as a bar at the bottom while a page is open; pages shrink by `--say`, so nothing is covered and nothing moves under the finger. The minimap paints a few rows a frame and shows only wayside places already found.
- *Sealing and cards (the owner's wish, 27 Dec):* one tap, no second tap, and no help after a failed try: the owner chose both. `slChance` has the odds: HP, level gap, tier (`SLTIER`), and what the fight did (`slWhy`). Legendary monsters and bosses only while broken, with three rings. `G.cards[id]` counts all copies; `G.mon[id]` is the kept card {lv, xp, rank, ate, st, sp: levels of the spares}; always read it with `slCard(id)`, which also makes one for old saves. Any spare gives levels, its own kind also rank (`SLEAT`: each rank takes more than the last, by the owner's wish; `ate` counts towards the next); the kept card is never eaten. `slPow` is its strength; the owner asked for strong final forms (about 3 times); `tmTop` marks them. Clean-up in `populate` must keep a monster that is inside a flying card (`slHeld`), or it cannot come back when the seal fails. Looks: `evStages(m)` says 3, 2 or 1; draw with `evSprite(m, look, shiny)`.
- *Party and Tamer (the owner's wishes, 27 Dec):* `tmMax`: a Tamer leads 4 monsters and 2 adventurers, everyone else 1 and 3; the bonus `summon` (Pack Whistle) adds one, never more than one. `tmFit` sends the rest home. Party monsters walk to the enemy and use their own skills (`tmMate`, `tmCast`); adventurers still shoot from `mateStep`. Soul Link (`tm_link`, Tamer only): `tmL` holds the link, buttons and keys go to the monster, `tmBrain` plays the hero by filling `aim` for one step and calling the normal `act` and `useSkill`; the camera follows `tmEye()`. Enemies still aim at the Tamer, not at the monster. The Tamer's stats come to 720 instead of 800, and sealing gets +15%. Skills cost 1.5 times as much (`SKCOST`); hidden training counts the old cost, so its pace has not changed.
- *Bosses and the level gap (28 Dec, the owner's wish that damage follows the level difference):* `lvBlow(lv)` in `game/combat.js`: a monster hits 5% harder for each level above the hero (three times at most), 3% softer for each level below (40% at least). `BOSS` holds the boss numbers; HP grows by half for each party member after the first, each break makes the next shield larger (`s.shm`), and a boss always drops something. Measure with `python3 tools/bossbench.py GAMEDIR fights out.json levels dodge-rates heroes [level gap]`, for example `... game 1 /tmp/a.json 65 0.5 full,mid,new 0`, before changing any of it. At level 65, a player who dodges half the attacks: full Tamer about 35 s, normal Warrior about 50 s, starter gear nearly always loses.
- *The wilds (the owner, 28 Dec: "a top down, 2d version of skyrim", seamless, nothing slapped on):*
  - Terrain: `height()` over `peakAt()` is rock, drawn in terraces `MTS` apart by `mtTop` and `mtFace`; scree, boulders and firs tie it to the grass; snow by height and latitude (`mtSnow`). `mtRise` adds crags in open country and cuts a walkable pass along the rock trails. Volcanoes `MTV` move to clear ground once (`mtSettle`); every crater has a way in; lava (`mtLava`) blocks walkers.
  - Places: `wlAt(i,j)`, one per 1536-pixel square at most, joined into `sitesNear()`, so paths, ground, minimap and discovery work as for wayside places. `WLF` are the famous places. While places are chosen, cave hills are left out of `height()` (`wlRaw`): keep that, or the choice depends on itself. Guards stand at `wlPosts`, chests at `wlChestAt`; a cleared camp stays empty for a day.
  - Blending rules: take stone, moss, snow or sand from the land (`wlSpr`, `wlTint`), worn ground with ragged edges (`wlGround`), plants against the foot (`wlDress`).
  - Dungeons: one floor at a time at y > `DNY`, a new random dream at each descent, 2 or 3 floors, a ruler and a large chest at the end. `dn` is null outside. Saves keep the entrance.
  - *Living dungeons (the owner, 28 Dec: "living dungeons are nice, with environmental effects; the buffs scattered in the map" instead of a choice between floors):* the ruler is drawn at the entrance (`dn.ruler`) and gives the whole dream its rule (`LRLAW`): webs that wake spiders and burn, a labyrinth whose far walls move (`lrShift`, never cuts anything off), falling stones, a bell that raises bones you did not scatter, a wail that dims the light and calls everyone, a vessel hidden on an earlier floor, chests that wake guardians, gusts with shelter behind pillars, three stairs with one clue, ice, fire vents, bogs. Things on the ground are `dn.haz`; the dream never takes the last health (`lrHurt`) and hurts monsters too. Three gifts lie on each floor (`LRGIFT`, `dn.gifts`), counted by `M()` through `lrM` until the dream ends. The game explains none of it. New rulers: Minotaur, Banshee, and from Lv 15 Lich and Sphinx.
  - *Traps and treasure (the owner, 28 Dec):* `game/hoard.js`. Traps by theme in `HDTRAP` (spikes, dart plates, swinging blades, fire jets, root snares, gas pods, floors that give way), all in `dn.haz` with `trap:1`; they hurt monsters too. *They depend on the level of the dungeon* (`hdLv`: hero, floor, depth): how many (`hdMany`), how hard (`hdPow`), how quick (`hdQuick`), another kind from Lv 30. From Lv 8 some carry *venom* (green): `hail.venom`, up to three doses, does not wear off; only an antidote (`G.items.antidote`, button `Cure n`, sold by smiths, found in chests) or a skill with `cure` ends it. Never make anything else clear it (fainting does).
  - *Trap rooms show no mercy (the owner):* four floors in five hold one. A sealed room (`dn.seal`) sends 4 to 9 waves by level, the next comes after 15 s even if the last still stands, five may strike at once (`hdCrowd`), blows and health by `HDR`, elites from the third wave, a champion in the last; it opens only when all have fallen. Then materials and three chests, one always a relic (`hdFree`). Measured with `tools/roombench.py` (60% dodged): basic gear 0%, middling gear 50% at Lv 5, 43% at Lv 20, 68% at Lv 60. Others stand in a circle that pulls the hero deeper (`dn.deep`, at most 3, +5 levels and better loot each, gifts stay).
  - *Bosses beaten or sealed* leave materials (`HDMAT`, one for each rule, and Dream Dust; world bosses by element) and three different chests (`hdSummon`).
  - *Forge:* in the Gear sheet, at any smith. The cost follows the grade of the piece (`HDGRADE`: Rare 3, Epic 5, Unique 7 and 10 others, Legend 10 and 22 others, with Dream Dust and Lumens): one run gives about 3 of a kind, more at higher level and depth, so about 1, 2, 5 and 10 runs. The material always adds its own attachment.
  - *Chests (the owner: better design, one of its own for every dungeon theme):* `hdOwn(theme, kind, open)` for dungeons, `hdMake` elsewhere, all drawn in code. The sign on the lid tells what is inside.
- *Depth and size (the owner, 28 Dec: walls had no dimension; everything must look seen from above; characters fit through doors; creatures sized by their tales):* draw anything solid with `dpRaise(w, d, height, plan, colour)`, never as a flat front. City walls are `dpWall`. Sizes: `DPL` puts every creature in one of 8 sizes (`DPS`), `dpW`/`dpH` give its drawn size (use these, never `m.box`, which is the picture's size), `peSize` a person's. Sprites with `.z` are drawn smaller (stones, shrubs). Doors are 12 high; a person is 8 to 13.
- *Monsters (the owner, 28 Dec: walking, attack, damage, dodge and casting animations; real front, side and back; drawn like the game's characters, not cut from pictures):* all 340 are drawn in code, `MO.pose(MOS[id], animation, time, view)`; people-shaped ones (`f:'P'`) by `mfPose`. Animations: idle, walk, run, wind, hit, cwind, chit, hurt, stun, dodge, die. Views: 0 front, 1 side (faces right), 2 back.
  - Look: big head, flat clean colours, near-black outline, a texture and eyes that fit the species, eyes set toward the way it faces, none from behind, one from the side.
  - Joins must blend (the owner: "not a slap on sprite"): scales, feathers or fur climb the waist and meet the skin; no straight seam or black line between two halves. Mermaids and their kin wear no dress, only a top of shells or feathers (`shells`).
  - Art never changes a fight: the hit size comes from `MOWIDE`, not the picture. Sidesteps are rare (`anDodge`, 5% + 2% per tier, small monsters only); fights last as long as before.
  - Types: `anType(m)` gives "Dragon, water" for the card and the target line. Types do not change damage.
  - After changing a look run `python3 tools/2_monsters.py`.
- *Ages (the owner, 28 Dec):* child, teen, adult, elder (`PEA`). The hero starts as a teen and grows with the highest rank of any class (`PEH`). Townsfolk are `folk` with `vil`; recruits have none, so use `folk.find(f=>!f.vil)` for a recruit.
- *Powers from the tales (the owner, 28 Dec: "special unique abilities, look into their lore"):* table `PW` in `game/powers.js`, monster to `[kind, name, options]`. `PWK` kinds are begun like an attack (`pwTry` from `pickMove`, released by `pwGo`) and a break stops them; the others work by themselves in `pwStep`, `pwHurt`, `pwFell`, `pwBite`. From Lv 3 on. The called (`s.kin`) have 30% HP, hit at 60%, give nothing, cannot be sealed and fall with their master. False shapes (`fake`) have no shadow. Things (`prop`): the lich's vessel, Koschei's egg, the manananggal's lower half. The game never explains the answers.
- *Size of blows (the owner, 28 Dec: the hitboxes were still made for the old, taller sprite):* everything the hero swings, casts or bursts is scaled by `auSize` to the body (`peSize`), in `startStrike`, `wpBurst` and `effSkill`. Never read `SKILLS[id].size` in a fight, use `effSkill(id)`. Aura (physical) and Magic Proficiency (magic), five nodes each in the tree lane "Size", bring the old large look back, make single blows spread (`auNear`) and shots pierce (`auPierce`). Distances of shots stay. Small monsters mark smaller circles (`auMark`), and all stop a little closer (`s.r+11`).
- *Party monsters (the owner, 28 Dec: they use their powers too, and have life bars):* `game/pals.js`. Health from level, tier, rank and form (`tpFull`), kept by card in `tpKeep`. Enemies choose with `tpPrey(s)`: in monster code aim at that, never at `hero`, except in powers. Blows, circles and shots reach party monsters (`tpHurt`). At 0 HP one faints for 14 s of fighting (a third of that in peace), rests back 5% a second out of danger, and is full after `refill`. Its power is the last of its skills (`tpSkills`, form `power`, done by `tpPower`). `tpPals` holds helpers (three at most, 22% of the caller's HP) and false shapes that draw blows. Bars: green for the hero's side, slim and nameless for what an enemy calls.
- *Bosses measured again after powers, blow sizes and party health (Lv 20, middling gear, 60% dodged):* won 96%, 39 s, HP lost 0.61 bars; before all three 96%, 42 s, 0.69. A full Tamer party at Lv 60: 100%, 34 s, 0.34 (before 29 s, 0.28). `BOSS.hp` 3.2, `BOSS.dmg` 2.3, boss powers eased by `PWBOSS`.
- *Do not explain the rules in a fight (the owner, 28 Dec):* keep the play screen minimal and let players find out for themselves. No warnings about level differences, no hints on what makes sealing easier; the seal button shows only its number (0% for an unbroken Eldest).
- *Region sets (the owner's wish, 27 Dec: set effects from the lore for armor, helmet, weapon and trinket together):* `RSET`, one for each lore region; any legend of the region counts, five pieces at most (weapon in hand, second weapon, helmet, armor, trinket). Two pieces give stats, three a rule from the region's tales, four call its Eldest: after 30 direct hits, then 15 s of rest (`rsStrike`, `RSDO`). Bonuses go through `rsSum`, which `grM` adds; `wsCheck` calls `rsCheck`. The Eldest is drawn under everything that stands (`rsDraw`). The three big sets have a fourth step at eight points.
- *Gear strength:* at Lv 20 a plain shop set lets the hero take 12 hits instead of 9, a shop set with three attachments on each piece 14, a legendary set with five each 16.5; damage goes from 76 to 81, 113 and 118.
- *Drawing:* `WPART` holds the pixel shapes pointing right, `wpTurn` turns them to 32 directions and adds the outline, `drawWeapon` puts them in the hand (`hrHand`) while walking and attacking, `wpIcon` makes the button and list pictures.
- *Stagger meter (the owner's rules, 27 Dec):* the blue bar under a health bar. While it lasts the monster is shielded and takes 50% damage. Every hit wears it down (`stagOf`): magic half as much as physical, a weakness twice as much, party 0.6, "heavy stagger" weapons and skills (`brk`) more. Empty, the monster is broken for 3.5 s (bosses 5): it cannot act and takes 1.5x damage, +0.3 from magic, +0.2 from a weakness. Stagger dealt while it is broken keeps it down longer (a full meter's worth adds half the time), up to twice the time in all. *Shield bypass* (`byp`, 0 to 1) ignores part of the halving: `SKBYP` for skills, `WBYP` for the attacks of Unique (half) and Legendary (all) weapons. Sizes come from Wake Me There's `sh`; all numbers are in `STAG` in `combat.js`.
- *Perfect dodge:* rolling through an attack removes a fifth of the stagger meter and makes the next hit a sure crit.
- *Balance, from simulated even-level fights with skills:* ordinary monsters 1 to 7 s with a class, bosses 15 to 45 s for damage classes and up to 90 s for tanks and healers (Hermit about 2.5 minutes at Lv 30). `growth` in `rpg.js` toughens monsters with level to match the tree. A player who never dodges loses to Great and Legendary monsters; one who rolls away from most attacks wins. Keep that.

**Numbers.** XP for a level is `40 * level^1.6`, as in Wake Me There. Monster HP grows 22% a level and attack 14%. `levelFor` and `zoneOf` set levels by place; `slChance` sets the seal odds.

**Saving.** `scale: 50` marks saves from this map; older ones are moved once at start. `G` is the player's progress, `cfg` the settings, both in localStorage under `windmere-2`. A new field needs a default in `G`, and old saves must still load. Do not rename the key without converting old saves.

**Size, updates, offline and online (the owner's plan, 26 Dec 2026; not built yet).** The game may grow large as long as it is optimized. It should update the way modern gacha games do, and the future build plays both offline and online. How to get there:
- *Small app, separate packs:* the app holds the player code and a starter pack that plays offline at once. Everything else is packs: code, monsters, map by region, music, voices.
- *Manifest:* one small file lists every pack with its version, size and SHA-256. At start the app compares it with what is stored, shows the total size, asks before using mobile data, then downloads only what changed, with progress, resume and a check of each file. A new version is switched in only when it is complete, so a broken download never breaks the game.
- *Offline:* with no connection the stored version starts as it is. Saves live on the device and must never depend on a download.
- *Online:* accounts, cloud saves, co-op and events come later and must be optional. Anything competitive has to be checked by a server.
- *Rules now:* keep data in its own files, away from code; load what is needed when it is needed; never put secrets or signing keys in a pack. Updates to code must follow the store's rules if the game is sold there.
- The other AI owns the Android app, so agree on the pack format in this section before building either side.

## 5. Making the data again

Needs Python with numpy, scipy, opencv and Pillow, plus Node, and clones of `huanglee26/Wake-Me-There` and `nvkelso/natural-earth-vector`.

```
export WMT=../wake-me-there NE=../natural-earth-vector
for f in 1_catalog 2_monsters 3_earth 3b_geo 4_data 5_pack 6_skills 7_monster_skills 8_classes; do python3 tools/$f.py; done
```

Checked on 26 Dec against Wake Me There `2948362` (v0.71): the result was identical to the files here.

## 6. Art and licences

**This repo is public.** The monster sprites are the owner's own (made with Gemini) and already public. Wake Me There also has licence-restricted packs (the `private-art*.enc` files, such as `srw.png`): never put those here, even as a crop or a recolour. Recruits, houses, trees and items here are drawn in code. New art must be the owner's own or CC0, and noted here.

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

- 29 Dec 2026, Claude (Vibecoding chat), asked by the owner: skill proficiency, evolution, combined effects and fusion (`game/meld.js`); new in the save: `prof`, `evo`, `combos`, `spent`, `fused`. Draining skills now restore HP as they say. Tests that compare damage must reset ailments and known weaknesses before each hit.
- 28 Dec 2026, Claude (Vibecoding chat), asked by the owner: class skills come from the points spent in a class, all others from monsters, missions, merchants and teaching stones. New files `paths.js` and `learn.js`; new in the save: `learnt`, `jobs`, `cleared`; new tool `classbench.py`.
- 28 Dec 2026, Claude (Vibecoding chat): the venom check failed on GitHub by luck, because forged gear can resist ailments (`M('ailRes')`). A test of ailments must take the gear off first.
- 28 Dec 2026, Claude (Vibecoding chat): dungeon traps by level and venom that only an antidote or a curing skill ends; trap rooms with 4 to 9 waves, elites and a champion; forge costs by grade. New: `tools/roombench.py`, `f.base` (size a monster returns to) and `f.rage` (its blows).
- 28 Dec 2026, Claude (Vibecoding chat), asked by the owner: traps, trap rooms, deeper dreams, boss materials, three chests, the forge, new chest art for every dungeon theme.
- 28 Dec 2026, Claude (Vibecoding chat), asked by the owner: living dungeons with twelve rules, effects of the place and scattered gifts.
- 28 Dec 2026, Claude (Vibecoding chat), asked by the owner: party monsters have health and life bars, draw enemies away, faint and return, and use their own powers.
- 28 Dec 2026, Claude (Vibecoding chat), asked by the owner: powers from the tales for 118 monsters; blows fit the hero's body; Aura and Magic Proficiency in the class tree.
- 28 Dec 2026, Claude (Vibecoding chat), asked by the owner: all 340 monsters drawn again in code, with animations (walk, attack, cast, hurt, stagger, dodge, fall) from the front, side and back, and monster types. The old monster pictures are gone.
- 28 Dec 2026, Claude (Vibecoding chat), asked by the owner: sharp new sprites for the 95 largest monsters, from the owner's own pictures.
- 28 Dec 2026, Claude (Vibecoding chat), asked by the owner: mountains, volcanoes, crags, river plants, camps, dungeons, chests and famous places; walls and landmarks with real depth; people and creatures in true sizes; four ages, a hero who grows up by rank, and townsfolk in every town.
- 28 Dec 2026, Claude (Vibecoding chat), asked by the owner: 55,182 more towns and outposts, with lanes between them; map names are drawn over the dots.
- 28 Dec 2026, Claude (Vibecoding chat): bosses are real fights now, monster damage follows the level difference, bosses always drop something; `tools/bossbench.py`.
- 28 Dec 2026, Claude (Vibecoding chat): party monsters fight with their own skills; Tamers lead four, others one, a whistle adds one; Soul Link; skills cost half as much again (`game/tamer.js`).
- 27 Dec 2026, Claude (Vibecoding chat): sealing depends on tier and on the fight; cards have levels and ranks, eat spares, and evolve; 562 evolved looks (`game/seal.js`, `game/evo.js`).
- 27 Dec 2026, Claude (Vibecoding chat): gear screen with comparing, sorting and selling several; sections and menu that fold; messages that cover no button; minimap (`game/bag.js`, `game/minimap.js`).
- 27 Dec 2026, Claude (Vibecoding chat): ten region sets for helmet, armor, weapon and trinket, each with its Eldest (`game/regions.js`), and a fourth step for the three big weapon sets. Lesson: `tests/smoke.py` reused the name `bad` near its end, which wiped the list of failures, so a run (and GitHub's check) could say All good with failed checks above it. Fixed, and the run now stops with an error if the list is ever lost. Loot found while testing is worn by itself, so checks that look at the hero start with `J(PLAIN)`.
- 27 Dec 2026, Claude (Vibecoding chat): the Arms of Legend grew from 10 to 100, ten for each weapon type and ten for each lore region, each with its own effect (`game/legends.js`). Helmets (a new slot), armor and trinkets with the weapons' attachment system, drawn on the hero (`game/gear.js`, `game/grart.js`); chests and monsters give weapons or gear evenly, smithies sell both.
- 27 Dec 2026, Claude (Vibecoding chat): three weapon sets in `game/sets.js`: the Lost Arts of Windmere, the Arms of Legend, the Arms of the World (32 weapons, 114 in all; 15 attachments, 50 in all). New lore in `LORE_DRIFTWARD.md` section 7. A test keeps the secret relics' names out of the game.
- 27 Dec 2026, Claude (Vibecoding chat): loot. New file `game/loot.js`: random weapon copies with 8 makers and up to 5 of 35 attachments, smith fitting, selling, and a new weapon list. 27 new weapons (82 in all), 8 of them guns. Attacks carry over the time left from the last blow, so fast weapons are equally fast at 30 and 60 fps. Lesson: a copy made with `{...base}` also copies values stored on the base (`mod`, `gun`), so clear them.
- 27 Dec 2026, Claude (Vibecoding chat): weapons. New file `game/arms.js`: a basic attack of its own for each type, bow volleys, guns with magazines and reloads, a Gunner passive that reloads on a roll, 33 weapons that change the attack, a swap button, and all 55 weapons drawn and held in the hands. Gunner's Quick Reload and Armour Piercer changed places in the tree, so the reload comes early.
- 27 Dec 2026, Claude (Vibecoding chat), asked by the owner: shield points became a stagger meter, with half damage while shielded, extra damage when broken, and shield bypass. Measured on even-level fights: ordinary ones about 10 to 30% longer, bosses about 10%; mages, who were the fastest, are now level with the others.
- 27 Dec 2026, Claude (Vibecoding chat), asked by the owner after playing on his phone: a fourth skill per button, reserves that fan out from their button, and a new class tree view (`treeView` in `classes.js`): colored lanes, pixel signs, diamond waystones, no overlaps, pinch and button zoom, after Wake Me There's tree. Nodes, costs and rules did not change.
- 27 Dec 2026, Claude (Vibecoding chat), asked by the owner: character customization, the Look screen (`game/look.js`, `G.look` in the save).
- 27 Dec 2026, Claude (Vibecoding chat): the `notes/char_sprites/` look is in the game (`game/hero.js`, `game/cast.js`): the orange-haired hero with an outfit for each of the 20 classes, all 27 recruits, and 36 townsfolk ready to place. Added on top: smoother walk, action poses, solid hair at the cheeks, fuller hats. The old `makeLook` drawings are gone. Weapons are next.
- 26 Dec 2026, Claude (Vibecoding chat): two new rules from the owner, both tested: banks around all water, and no cut-off fields. Added to `notes/PROMPT_CHECKS.md`.
- 26 Dec 2026, Claude (Vibecoding chat), asked by the owner: fields with nine crops, smaller plots, hay, sheaves and better farm lanes (`game/fields.js`).
- 26 Dec 2026, Claude (Vibecoding chat), asked by the owner: new trees and shrubs for every climate, one shadow layer for all ground props, and roads that lead into towns (about 900 links).
- 27 Dec 2026, Claude (Wake Me There chat), asked by the owner ("not how the character sprites from Wake Me There look"): `notes/char_sprites/gen.py` is now version 2, built on measurements of those characters: the head is most of the sprite (a hair mass rows 2-11 nearly full width, puffing to the edges at the cheeks; the face a small window, rows 8-12), 3 x 3 eyes low in the face, hair edged in its own dark tone with strands and sheen dashes, a short wide body with the hands out at the sides, black outlines, hue-shifted ramps, a one-pixel bob on step frames; a new `cap` hat and side elf ears. `looks.json` gives each of the 27 recruits their Wake Me There colours and features. Still a reference only; nothing in `game/` changed. The `#talkJoin` stop noted earlier did not happen again: tests/smoke.py passed in full ("All good").
- 27 Dec 2026, Claude (Wake Me There chat), asked by the owner: added `notes/char_sprites/` (gen.py, looks.json, chars.png, preview.png, README.md), a reference for the claimed task "New character sprites": original code that draws characters in the Wake Me There look (16 x 20 chibi, big shaded hair, 2 x 3 eyes, tinted outlines, 3 walk frames in 4 directions, the srw.png sheet layout), with looks for the hero, a heroine, the 27 recruits and the hero in all 20 class outfits. No pack pixels; nothing in `game/` changed. Note: `tests/smoke.py` stops at `#talkJoin` ("recruit and card join the party": the button is never visible) on main at 1960f3a, with or without these notes; left for the owner of the talk panel.
- 26 Dec 2026, Claude (Wake Me There chat): added check 18a to `notes/PROMPT_CHECKS.md`: depth order (what stands higher is drawn behind what stands lower, also across texture seams) and spacing of houses, which never cover a road, river or water. No code changed.
- 26 Dec 2026, Claude (Vibecoding chat): all houses, market halls, barns and shrines are drawn partly from above, after the owner's sketch in Wake Me There.
- 26 Dec 2026, Claude (Vibecoding chat): small towns come in fourteen kinds of village (`game/hamlet.js`), chosen by the land; the old street grid for small towns is gone. Snow on mountains now fades in instead of ending at a chunk border.
- 26 Dec 2026, Claude (Vibecoding chat): medium cities have a design of their own, in four layouts that follow the land (`game/midtown.js`).
- 26 Dec 2026, Claude (Vibecoding chat), asked by the owner: winding roads with side lanes, rock paths, bent town streets with T-junctions and roundabouts, and faded edges between all kinds of ground (`game/roads.js`). Building a chunk takes about a quarter longer, in the same small steps.
- 26 Dec 2026, Claude: large cities have a plan (walled old town, six quarters, harbour, farms) and every town is built in the style of its lore region.
- 26 Dec 2026, Claude: closed the two gaps in `notes/PROMPT_CHECKS.md`: GitHub now checks every script and looks for clashing names. Added the text sweep.
- 26 Dec 2026, Claude: the world is 50 times bigger, with exact shores, rivers and roads, 7,122 towns with streets, places between towns from the lore, and flight above the map. Added the owner's plan for updates, offline and online (section 4).
- 26 Dec 2026, Claude (Wake Me There chat): added `notes/PROMPT_CHECKS.md`, the owner's 27-point bug and UI checklist filled in for Driftward, and a line in `CLAUDE.md` to follow it before every push. It lists two gaps to close: CI's syntax check names files one by one, and nothing checks for duplicate global names.
- 26 Dec 2026, Claude (Wake Me There chat): added `notes/PROMPT_LORE_QUESTS.md`, a step-by-step prompt for building townsfolk, lore talk and quests from `notes/lore_history.json`. No code changed.
- 26 Dec 2026, Claude (Wake Me There chat): added the world's lore: `notes/LORE.md` (shared with Wake Me There), `notes/lore_history.json` (46 timeline events with tellers, NPC lines and quest seeds) and `notes/LORE_DRIFTWARD.md` (what changes here: the hero is a Drifter washed ashore, no alarm or GPS). Story and quest work should start from these.
- 26 Dec 2026, Claude: hidden training now follows the owner's pace: 10% in an hour, 50% in 5 days of nonstop boss fighting.
- 26 Dec 2026, Claude: basic attacks use a little stamina; skills still work without mana or stamina, at half power.
- 26 Dec 2026, Claude: stamina for physical skills, mana for magic skills only, and hidden training that lowers skill costs.
- 26 Dec 2026, Claude: mana, calibrated base stats for all 20 classes, and stat points. All classes were simulated at Lv 1, 10, 30, 60 and 100.
- 26 Dec 2026, Claude: classes, ranks, class tree, subclasses, 190 hybrids and 627 more skills. Any skill works for anyone, weaker outside your classes. Monsters toughen with level to match.
- 26 Dec 2026, Claude: skill buttons with aim, hold-to-switch and cancel; 171 skills and 692 monster skills in real time; ailments for both sides; lock-on; party members now stand apart from the hero; shiny cards keep their colours.
- 26 Dec 2026, Claude: renamed the game to Driftward on screen (the save key stays `windmere-2`, so progress is kept). Added weapons, monster attacks, shields, perfect dodge, four more elements and smithies. Fly moved to the menu; its old button now swaps weapons.
- 26 Dec 2026, Claude: first commit from the Windmere prototype. Removed the wake-up bell and screen; flying is now plain travel. Fixed: the Talk button replaced Seal when an adventurer stood near a weakened monster.
