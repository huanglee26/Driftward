# Tasks

To claim one, write your name and the date after it and push. When it is done, move it to Done.

## Improve what is there
0. **[UI chat, 29 Dec 2026]** The new look is in. Open: a real phone; the arena's screens (task 12)
1. Try it on a real phone: smoothness (night is the heaviest to draw), stick, button reach, text size.
2. Names overlap when people and monsters stand together.
3. Weapon balance on a real phone: see the fight times in HANDOVER section 4.
4. The Ma Da of Vietnam is the ghost of someone who drowned, but its picture is a horse. The text now says so (`describe.js`); a new picture is the owner's call.


## Bring over, in this order
0. **[Claude, NPC chat, 30 Dec 2026, done, in main]** Named neighbours: ten people with pictures, histories and talks (`game/neighbors.js`), every line checked by the words chat.
1. **[Claude, release chat, 30 Dec 2026, by the owner]** Android app that wraps `game/`, built by GitHub Actions, with an updater. Written, not built yet: it waits for the owner. Releases are run by the release chat only (`RELEASE.md`)
0. **[Claude, NPC chat, 30 Dec 2026, done, in main]** A small mission for each of them (`game/errands.js`)
0. **[Claude, NPC chat, 30 Dec 2026, done, in main]** Guild commissions of seventeen kinds, ranks D to S+, ten old matters and twenty stories of the lands (`game/commission.js`)
0. **[Claude, NPC chat, 30 Dec 2026, done, in main]** Pets and farm animals in the towns (`game/barn.js`)
0. **[Claude, NPC chat, 30 Dec 2026, done, in main]** Travel: riding, carriages, ships, bells, the Pegadog quest, the teleport scroll, choosing the first country (`game/travel.js`, `game/voyage.js`, `game/firstland.js`). Later: adopting pets.
2. **[Claude, 26 Dec, in progress: richer roads and city streets]** The 50x world, what is left: names on roads. The map itself is done and may be used
   - **[Claude, Vibecoding chat, 27 Dec, in progress]** New character sprites. Done: the hero, 20 class outfits, 27 recruits, 36 townsfolk (living in the towns), the Look screen. Weapons are done too
     - Reference for this task (owner's wish: the Wake Me There look): `notes/char_sprites/`, a generator drawn from code with looks for the hero, the 27 recruits and the 20 class outfits. Added by the Wake Me There chat, which is not taking the task.
3. (done: helmets, armor, trinkets)
4. Loot, shops and quests (simple missions and skill merchants are in, `game/learn.js`; for townsfolk talk and lore quests, follow `notes/PROMPT_LORE_QUESTS.md`; shrines, inns and the Rime Line now exist, see HANDOVER section 4)
   - Townsfolk are done in three steps, and the 27 adventurers have their stories
5. Monster passives, and more control over the party
6. Dungeons, what is left (living dungeons are in, `game/lairs.js`): rarity (the ten labyrinths of a hundred floors are in, `game/labyrinth.js`)
7. Bosses with their own fights
8. Card game
9. Music, recorded battle sounds and voicelines
10. Updater with packs, like modern gacha games, for a build that plays offline and online (plan in HANDOVER section 4)
11. Co-op dungeons: a first version is in (`ntDive`, the party follows through the same door); sealed rooms and chests are still each player's own
12. **Online (the owner's plan, 29 Dec 2026):** public servers and private servers for friends; enemy strength that follows the group; a parry; loot for the whole party; 1v1, 3v3 and 5v5 like a MOBA with one's own characters or set builds. **Done:** parry, difficulty, the game without a screen, co-op on a private server with party loot and guilds. **Next:** a first evening with real phones and a real line; the arena against computer players, then online with the rules on the server; public servers with accounts

## Later, asked by the owner (31 Dec 2026)
- Two players, more like It Takes Two: moves for two, dungeon rooms that need both, a screen that joins when they are close

## Done
- Playing together is safe against broken and false messages (2 Jan, security thread; on `claude/project-thread-x1uld1`, not in main yet)
- The six updates of 2 Jan (also Plenty and the fantasy lands) together for the owner's test app; two flaws with the phone on its side; a free place for the carriage in packed cities (Claude, combined test thread, 2 Jan 2027; waits for the owner's yes)
- Daily life of townsfolk: errands, own doors, sleep, night watch (Claude, NPC AI thread, 2 Jan 2027; on a branch until the owner says yes)
- Enemy skills in many ways, learning by eating, evolving, grown enemies for strong heroes (Claude, NPC AI thread, 2 Jan 2027; on a branch until the owner says yes)
- Open from it: party monsters still use the plain form of a skill
- Better judgement for enemies, companions, recruits and townsfolk (Claude, NPC AI thread, 2 Jan 2027; on a branch until the owner says yes)
- How battle skills look: a form for every element, light by night, short stops on contact (Claude, battle effects thread, 2 Jan 2027, in a pull request until the owner says yes). Open: a real phone
- Fuller chests, Legendary finds by level and place (Claude, loot thread, 2 Jan 2027)
- The land between towns: small scenes, people, animals, meadows; large cities that end properly at the sea (Claude, places thread, 2 Jan 2027)
- Six layouts for large cities, eight for medium ones, walls in the stone of each land (Claude, places thread, 2 Jan 2027)
- Empty pieces of ground with trails on a phone: pictures live off the page, two checks (Claude, guest chat, 2 Jan 2027). Open: a look on the owner's phone
- The app stuck on its first screen: cause, rescue screen, checks (Claude, guest chat, 2 Jan 2027)
- Two players in one window on the PC (Claude, PC port chat, 31 Dec 2026)
- The Windows app: window, save file, updates, hosting for phones and computers (Claude, PC port chat, 31 Dec 2026)
- Arena, 1v1 against the computer (Claude, Vibecoding chat, 30 Dec 2026). Next: online 1v1, then teams
- The ten neighbours say where they would go, each in their own voice (Claude, Vibecoding chat, texts, 30 Dec 2026)
- Towns safe by day, raided by night (Claude, Vibecoding chat, 30 Dec 2026)
- Places for the party, enemies shared out (Claude, Vibecoding chat, 30 Dec 2026)
- Monsters live in their climate and near their land; the monster book (Claude, crafting chat, 30 Dec 2026)
- Crafting, smithing, alchemy, monster drops, plants and ores of ten lands (Claude, crafting chat, 30 Dec 2026). Open for the words chat: `CRTELL`, `CRTHANK`, `CRRUM`, `CRGROWS`, the lines of `CRM`, eight lessons in `craft.js`. Open for the UI chat: the look of the three tabs
- People who teach and point the way: lessons, rumours of labyrinths and other deep places, famous places, far cities (Claude, Vibecoding chat, texts, 30 Dec 2026)
- Monsters with tempers, feuds between species, livelier companions, blood and bodies (Claude, Vibecoding chat, 30 Dec 2026)
- End-game: ten labyrinths, one for each lore region, with mythic weapons; new dungeon stairs (Claude, art chat, 30 Dec 2026)
- Player-facing text, part 5: old-fashioned phrases in the 37 longer stories in plainer English (Claude, Vibecoding chat, texts, 30 Dec 2026)
- Swapping the main class (Claude, Vibecoding chat, 30 Dec 2026)
- Player-facing text, part 4: the 47 short talks with three replies rewritten (Claude, Vibecoding chat, texts, 30 Dec 2026)
- Castles, squares and wonders of many cultures, fantasy places in the wild, the far south as a battlefield (Claude, art chat, 30 Dec 2026)
- Taking a hero to another address (Claude, Vibecoding chat, 30 Dec 2026)
- PC: League style by click, W A S D and mouse, controller, and a layout for computers (Claude, PC port chat, 31 Dec 2026)
- Guns: hold effects and manual aim by dragging (Claude, Vibecoding chat, 29 Dec 2026)
- Player-facing text, part 3: tales for every monster and item, skills and effects in plain words (Claude, Vibecoding chat, texts, 29 Dec 2026)
- New look of the interface, dark and light, arc buttons, Hero tabs, Gear and Friends pages (Claude, UI chat, 29 Dec 2026)
- Player-facing text, part 2: a voice for each job, clear missions and lessons, old tales in two steps (Claude, Vibecoding chat, texts, 29 Dec 2026)
- Player-facing text, part 1: a backstory for each class, replies shown, mistakes in talk, skill labels (Claude, Vibecoding chat, texts, 29 Dec 2026)
- Parry, difficulty that follows, several heroes, co-op for 2 to 50 on a private server, parties, guilds (Claude, Vibecoding chat, 29 Dec 2026)
- Stories of the 27 adventurers; the first 20 levels eased; more EXP until Lv 50 (Claude, Vibecoding chat, 29 Dec 2026)
- An icon of its own for every skill, new pictures for goods, books and materials (Claude, Vibecoding chat, 29 Dec 2026)
- Light map, darker nights; stalls, goods, scrolls, books and tomes (Claude, Vibecoding chat, 29 Dec 2026)
- Townsfolk, step 3: ten named people with stories; people and animals on the road; lanterns; stronger nights (Claude, Vibecoding chat, 29 Dec 2026)
- Street talk in speech bubbles (Claude, Vibecoding chat, 29 Dec 2026)
- Townsfolk, step 2: replies, friendship, discounts, rumours and lessons (Claude, Vibecoding chat, 29 Dec 2026)
- Townsfolk, step 1: living people (Claude, Vibecoding chat, 29 Dec 2026)
- Balance pass: EXP pace, dungeons, trap rooms, joined skills (Claude, Vibecoding chat, 29 Dec 2026)
- Skill evolution, combinations and fusion (Claude, Vibecoding chat, 29 Dec 2026)
- Class skills taught by points, world skills from monsters, missions, merchants and stones (Claude, Vibecoding chat, 28 Dec 2026)
- Traps by dungeon level, venom and antidotes, merciless trap rooms, forge grades (Claude, Vibecoding chat, 28 Dec 2026)
- Traps, trap rooms, deeper dreams, boss materials, the forge, chest art by theme (Claude, Vibecoding chat, 28 Dec 2026)
- Living dungeons: twelve rules, effects of the place, scattered gifts (Claude, Vibecoding chat, 28 Dec 2026)
- Party monsters with health, life bars and their own powers (Claude, Vibecoding chat, 28 Dec 2026)
- Powers from the tales for 118 monsters, blows that fit the body, Aura and Magic Proficiency (Claude, Vibecoding chat, 28 Dec 2026)
- All 340 monsters redrawn in code with animations, three views and types (Claude, Vibecoding chat, 28 Dec 2026)
- Sharp sprites for the 95 largest monsters (Claude, Vibecoding chat, 28 Dec 2026)
- Ages, a hero who grows up by rank, townsfolk in towns (Claude, Vibecoding chat, 28 Dec 2026)
- Depth for walls and landmarks, true sizes for people and creatures (Claude, Vibecoding chat, 28 Dec 2026)
- The wilds: mountains, volcanoes, camps, dungeons, chests, famous places (Claude, Vibecoding chat, 28 Dec 2026)
- 55,182 more towns and outposts, with lanes (Claude, Vibecoding chat, 28 Dec 2026)
- Boss tuning and damage by level difference (Claude, Vibecoding chat, 28 Dec 2026)
- Party monsters with skills, Tamer party, Soul Link, higher skill costs (Claude, Vibecoding chat, 28 Dec 2026)
- Sealing by tier and by the fight, feeding, ranks, evolution with new looks (Claude, Vibecoding chat, 27 Dec 2026)
- Gear screen, folding sections and menu, minimap (Claude, Vibecoding chat, 27 Dec 2026)
- Ten region sets from the lore, with the Eldest (Claude, Vibecoding chat, 27 Dec 2026)
- Helmets, armor and trinkets with attachments, shown on the hero (Claude, Vibecoding chat, 27 Dec 2026)
- A hundred Arms of Legend, equal for all ten regions, each with its own effect (Claude, Vibecoding chat, 27 Dec 2026)
- Three weapon sets from the lore, with set attachments and bonuses (Claude, Vibecoding chat, 27 Dec 2026)
- Random weapons: makers, five attachment places, 27 new weapons, smith fitting (Claude, Vibecoding chat, 27 Dec 2026)
- Weapons: a basic attack for each type, ammunition, modifiers, drawings in the hand, swap button (Claude, Vibecoding chat, 27 Dec 2026)
- Fields: nine crops, plots, hay, farm lanes (Claude, Vibecoding chat, 26 Dec 2026)
- Trees and shrubs for every climate, shadows, roads that lead into towns, houses seen from above (Claude, Vibecoding chat, 26 Dec 2026)
- Small towns: fourteen kinds of village (Claude, Vibecoding chat, 26 Dec 2026)
- Medium cities: four layouts that follow the land (Claude, Vibecoding chat, 26 Dec 2026)
- Winding roads, side lanes, rock paths, bent town streets, soft ground edges (Claude, Vibecoding chat, 26 Dec 2026)
- Design of large cities and ten regional building styles (Claude, 26 Dec 2026)
- The 50x Earth, cities, roads, wayside places, sky view, zoomable map (Claude, 26 Dec 2026)
- Stamina for physical skills (Claude, 26 Dec 2026)
- Mana, base stats for all 20 classes, stat points (Claude, 26 Dec 2026)
- Classes, ranks, class tree, subclasses and hybrids (Claude, 26 Dec 2026)
- Skill buttons with gestures, all skills in real time, monster skills, ailments, party spacing, shiny cards (Claude, 26 Dec 2026)
- Weapon types, monster attacks, fight difficulty, and the rename to Driftward (Claude, 26 Dec 2026)
- Windmere prototype moved here, with tests and build scripts (Claude, 26 Dec 2026)
