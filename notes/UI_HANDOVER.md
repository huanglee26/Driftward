# UI handover

For the chat that revises the UI of Driftward. Written 29 Dec 2026 by the Vibecoding chat that builds the game. Read this first, then
`HANDOVER.md` sections 1, 2, 4 (Controls) and 8, and `PROMPT_CHECKS.md`. Keep this file true when you change a screen.

## 1. The game in short
An action RPG in pixel art on the real Earth, played on a phone with two thumbs, in a browser page (plain scripts, no build, no framework).
You walk, roll, fight with ten kinds of weapon and 16 skills, seal monsters on cards, travel with companions, trade, and hear people's stories.
The war against the grey ended last winter. The mood is warm and a little sad: lantern light, bread, old tales of every land.

The owner's vision: a top-down 2D version of Skyrim, where everything blends into the world and nothing looks slapped on.

## 2. What the owner has asked for (this outranks any general guide)
- **Improve, do not restart or restyle.** The owner likes the direction. A new look for everything needs a yes first, with a picture.
- **"No warning, keep it minimal. Let the players experience things for themselves and identify the rules."** Nothing on the play screen explains
  a rule. No hints about level gaps, sealing, traps, which skills evolve. People may hint at it in talk.
- **Controls follow Mobile Legends** (his design): big attack button at the lower right, four skill buttons around it, tap to cast, drag to aim,
  hold to fan out three reserve skills **with no panel or shade behind them**. Never overlapping buttons. Details in `HANDOVER.md`, Controls.
- **No parts may overlap**; text and buttons aligned; messages must cover no button.
- **Long sections fold** ("the options could be collapsible"): use `bgFold`.
- **A minimap** at the upper left that can be hidden.
- **Skill tree:** real node art, zoom by pinch and buttons.
- **Life bars** over companions and party monsters as well. Every skill has an icon of its own.
- **Words sound like people of this world**, never like a screen, wherever a person speaks. Buttons and labels: short, plain, with numbers.
- **Never shown anywhere:** god classes, god weapons (seven relics), hidden training, what the Undying were, what the Hollow is.
- No alarm, GPS, trip or friend-location features.

## 3. The screens, and where they live
Markup and styles are in `game/index.html`; what fills them is in the scripts. `$` is getElementById, `E(tag, class, text)` makes an element,
`open(id)` and `closeSheets()` show and hide sheets, `say(text)` is the message bar.

| Screen | Elements | Code |
|---|---|---|
| Play screen: name, level, health, mana, stamina, EXP, enemy in focus | `#hud`, `#chip`, `#tgt`, `.bar` | `slow`, `showTarget` in `rpg.js` |
| Minimap | `#miniBox` | `minimap.js` |
| Menu (Map, Skills, Cards, Hero, Gear, Setup, Fly) | `#menu`, `.shut` when folded | `bag.js`, `rpg.js` |
| Stick, attack, roll, swap, four skills, cancel | `#stick`, `#acts`, `#strike`, `#roll`, `#swap`, `#s0` to `#s3`, `#no` | `skillButtons`, `openFan`, `drawAim` in `skills.js` |
| The one action button: Seal n%, Cure, Drink, Talk, Rest... in that order | `#ctx` | `context` in `rpg.js` |
| Buttons while linked to a monster | same places, `body.linked` | `tamer.js` |
| Names, life bars, bubbles, damage numbers | drawn on the canvas, not HTML | `label`, `nlOver`, `cbDraw`, `tlOver`, `wfOver` |
| Conversation | `#talkSheet`: `#talkPic`, `#talkName`, `#talkKind`, `#talkText`, `#talkRep` (replies), `#talkMoreBox` (wares, missions) | `bonds.js` (`bdSay`, `bdHub`), `tales.js`, `oaths.js` (`adHub`), `market.js`, `learn.js` |
| Hero: look, stories, missions, stats, training, party, titles | `#heroSheet`, `#heroBox` | `heroPanel` in `rpg.js` and `tlPanel`, `lnPanel`, `bdPanel`, `statPanel` |
| Gear: figure with places, satchel, weapons, helmets, armor, trinkets, forge | `#gearSheet`, `#gearBox` | `bgPanel` in `bag.js`; `mkBag`, `hoard.js` |
| Skills: slots, tree, fusion, class choice | `#skillSheet`, `#skillBox` | `skillPanel` in `skills.js`, `classes.js`, `meld.js` |
| Cards | `#cardSheet` | `cardList` in `rpg.js`, `slInfo` in `seal.js` |
| Map with search | `#mapSheet` | `drawMap`, `showPick` in `rpg.js` |
| Look | `#lookSheet` | `look.js` |
| Setup | `#setSheet` | `rpg.js` |
| Friends: join a server, party, guild, chat | `#netSheet`, `#netBox`; `#bNet` in the menu while connected; Setup, "Friends on a private server" | `ntPanel` in `net.js` |
| Gear page, row of four tabs: Worn, Alchemy, Smithy, Materials | `.crseg`, `crTab`, `.crm` (a material tile), `.crw` (the four places to try things) | `craftui.js`, styles at the end of `ux.css` |
| Two switches: Blood in fights, Fallen monsters stay on the ground | `#blood`, `#bodies` in Settings, World | `blood.js` |
| Classes held, with Swap | `.cwr` rows in "Class" on the Hero page (Stats) and on the class page of the tree | `cwRows` in `swap.js` |
| Your hero: take along, bring here, change back | `#cyBox` in Settings; `.cya`, `.cyr`, `.cyn`, `.cyh` at the end of `ux.css` | `cyPanel` in `carry.js` |
| Party frames and invitations | `#netHud` (under the minimap), `.ntp`, `.nta` | `ntHud` in `net.js` |

Style before 29 Dec evening (see section 9 for today's): ink `#231c3a`, paper `#fff6e0`, coral `#ff7a59`, sea `#2f8fa8`; headings Pixelify Sans, text DM Sans; 3 px ink borders, 6 px corners.
One art pixel is `K` screen pixels. Icons are 24 by 24 points shown at 48 px (`iconOf`, `ikBook`, `ikGood`, `ikMat` in `icons.js`; `.ik`).
Skill colours: `skCols`. Rarity names: `RARITY`. Portraits: `hrPaint`, `slFace`. Reuse these; do not draw second versions.

## 4. New since 27 Dec that the UI has to carry
- 62,000 towns with living people who fight, fall and are healed; friendship, discounts, rumours, lessons; bubbles in the street.
- 37 stories (ten townspeople, 27 adventurers) with a Stories part on the Hero page; adventurers in the party can be spoken to there.
- Travellers, merchants and animals on the roads; lanterns; nights that are truly dark (a light map over the canvas).
- Stalls by trade; skills as scrolls, books and tomes; a satchel of goods; "Drink 2" on the action button.
- Dungeons with a rule of the day, gifts, traps, sealed rooms with waves; the forge with 13 materials.
- Skill proficiency, evolution and fusion; class points that teach skills; party monsters with their own skills and life bars.
- **Roll and Parry** (the owner, 29 Dec: keep both; you decide how they look). Now one button: `#roll` rolls with the stick pushed and parries when standing; `paButton` in `parry.js` changes its picture to a shield when an angry enemy is near. The label sits tight in the circle. If you make two buttons, call `act('roll')` and `act('parry')` and tell the Vibecoding chat, since the tests press `#roll`.
- **Playing with friends:** party frames, names and life bars over other heroes, speech over their heads, the Friends sheet with three pages. Plain on purpose: yours to design. To see it: `node server/server.js --key moon`, two browser windows at `http://localhost:8080`.
- More EXP until level 50, so points to spend arrive often in the early hours.

## 5. Plans that need room in the layout (the owner, 29 Dec 2026; 1, 2 and 4 are built in a plain form)
The game is meant to be played online: public servers, and private servers for friends.
1. **A parry**: in, see section 4.
2. **Difficulty that follows the group**, and **loot for the whole party** (each player his own drops): needs party frames (names, health, who fell) and a drop message for several people.
3. **1v1, 3v3 and 5v5 like a MOBA** with one's own characters or set builds: team bars, a score, a clock, towers on the minimap, a build screen before the match, a result screen.
4. Friends list, server choice, quick phrases, connection state; the world does not stop while a menu is open.
Solo play must stay complete and uncluttered: show the parts for several players only when there are several.

## 6. Where the UI was weak before the new look (my view, a starting list, not a verdict)
1. The Hero page is one long column: stories, missions, stats, training and party share it. Perhaps tabs, as on Gear.
2. The open menu is eight buttons high and covers the right side of the world.
3. The health bar has no number and is small and far from the thumbs; low health is easy to miss in a fight.
4. The enemy in focus is a line of text in the top box, not a bar near the enemy or the top middle.
5. Names overlap when people and monsters stand together (canvas labels).
6. Empty skill buttons say "Empty" and take the best places on a new hero's screen.
7. The Skills page opens with four lines of explanation, against the owner's rule.
8. Gear lists are dense; what is better or worse than what is worn could be seen at a glance.
9. In a conversation the portrait stands apart from the name, and long replies push the text up.
10. Everything was only tested in simulated phones (360 x 740 and 892 x 412), never on a real one.

## 7. About the project document "RPG UI rules"
Most of it fits: touch sizes, contrast, one place for each thing, "the world speaks first", one frame for all menus. Three points need the
owner's yes before anything is built: the new dark palette (today: light paper), health low and central, and rebuilding screens from grey boxes
(his rule is to improve). The turn-based part does not apply: every fight is in real time.

## 8. Working side by side
- **The UI chat owns:** the styles and markup in `index.html`, `bag.js`, `minimap.js`, `look.js`, and how the panels of section 3 are laid out.
- **The Vibecoding chat owns:** rules, numbers, world, stories, monsters, and the data inside the panels. It adds new panels in the present style and leaves their design to you.
- **The words chat owns:** dialogue and every text a player reads, buttons and labels as well. Length matters to both of you: agree in `TASKS.md` when a label must be short.
- Shared, so make small commits and push them at once: `rpg.js` (`heroPanel`, `context`), `skills.js` (`skillPanel`), `icons.js`.
- `git pull --rebase` before you start and before every push. Claim the task in `TASKS.md`. **Every push needs the owner's own yes.** Never a release without his word.
- Every top-level name must be unique across all files: `node tools/check_globals.js`. Give yours a new prefix; `ui` is free apart from `ui()` in `rpg.js`.
- Keep the ids and the words the tests click on (`#talkRep`, `#s0`, `#bHero`, "Would you come with me?"), or change `tests/smoke.py` in the same commit.
- Before a push: `python3 tests/smoke.py` (about 18 minutes), `python3 tests/text_sweep.py` (every panel at both sizes: faint, tiny, cut off or hidden text), and look at the pictures in `test-shots/` yourself. A panel you add belongs in the sweep.
- `localStorage` key `windmere-2`: old saves must load. `G.fold` remembers what is folded.
- Drawing costs time: the canvas takes 8 to 17 ms a frame on the test machine and most at night. Keep HTML over the canvas light, no blur.
- This repo is public. Kenney's UI packs are CC0 and may be used; other packs in the project files may not go into the repo unless their licence allows it. Never Wake Me There's private art.

## 9. The new look (UI chat, 29 Dec 2026)
- **Colours:** use the variables at the top of `ux.css`, never a plain colour, or the light look breaks. `:root.uxlight` holds the light values, `UXF` in `ux.js` the frames of both. `cfg.uxtheme` is `dark` (default), `light` or `auto`.
- **Fonts:** Jersey 15 (names, numbers), Nunito Sans (text) and Jacquard 24 (a boss is named once when the fight begins, nothing else), inside `uxfont.css`; licences in `game/OFL.txt`. Pixelify Sans is gone: its 5 reads as S. Text drawn on the canvas uses "Jersey 15".
- **Action buttons** are arcs on two rings (`UXARC`): inner Roll and Parry, the changing button, Swap; outer the four skills. Ids and gestures as before. Nothing may touch: `tests/smoke.py` measures the true shapes.
- **Pages:** `UXTAB` lists the tabs. `#bMenu` opens the last page; it no longer folds anything. In tests use `page('bHero')` and `#uxShut`.
- **A new part on the Hero page:** make it with `bgFold('hero yourkey', ...)`, then add the key to `UXHK` in `ux.js` to choose its tab. Without that it lands in About.
- **Gear:** what is in use comes first, the bag below (`bgList`). A flat label (`.bgtag`) says where a thing is; a raised button says what it does. Never one control for both.
- **Friends:** a tab of its own while connected, else reached through Settings. `#netHud` stands under the minimap, beside it in landscape; messages need not move for it, so `--pty` is unused.
- **Talk:** room for 255 letters and three replies from 360 x 640 up, and in landscape from 640 x 360.
- `server/headless.js` leaves `ux.js` out: it needs a real page.
- A new panel must be looked at in both looks; add it to `tests/text_sweep.py`.
