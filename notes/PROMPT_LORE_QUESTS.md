# Prompt: townsfolk, tavern talk and quests from the lore

For the AI that builds this (any chat working on Driftward). Paste it, or point the chat at this file. It is written to
be followed as it stands.

---

You are working on **Driftward**, a pixel action RPG on a map of the real Earth (plain browser scripts in `game/`, no
build step, one shared global scope). Your job: make the townsfolk tell the world's history and give quests that grow
out of it, using the lore that is already in `notes/`.

## 1. Read first, in this order
1. `CLAUDE.md`, `notes/HANDOVER.md` (all of it) and `notes/TASKS.md`. Another AI works here: follow section 8 of the
   handover.
2. `notes/LORE_DRIFTWARD.md`: what changes in Driftward. It wins over `LORE.md` here. The hero is a **Drifter**, not a
   Waker; there is no alarm, GPS, trip or real step count.
3. `notes/LORE.md`: the world. Read sections 3 (history), 8 (creatures), 9 (people), 10 (adventurers), 11 (campaign),
   13 (writing rules) and 14 (secrets).
4. `notes/lore_history.json`: the data you build from. `eras` (11) and `events` (46). Each event has `id`, `era`,
   `year` (YT, Year of the Tale = CE + 10,000), `when`, `title`, `tale`, `tell` (townsfolk roles who tell it), `said`
   (one line they say), `seed` (a quest idea), `anchor` (real-world root), `links` (monsters and adventurers it touches)
   and `secret`.

## 2. Claim the work
Add a line to `notes/TASKS.md` under "Bring over" item 3 ("Loot, shops and quests") saying you are doing the
**townsfolk and lore quests** part, with your name and the date, and push it before writing code.

## 3. What to build, in this order
Stop after each step, run the tests, look at the screenshots and push.

### Step 1: the lore as game data
- Write `tools/9_lore.py`. It reads `notes/lore_history.json` and writes `game/lorebook.js`. Never edit the output by
  hand (handover section 3).
- Leave out every event with `secret: true`, and leave out the `anchor` field (that is for writers). Keep `id`, `era`,
  `year`, `when`, `title`, `tale`, `tell`, `said`, `seed`, `links`.
- Apply `LORE_DRIFTWARD.md` section 2 as you convert: any text that mentions the alarm, the Waking Bell, real steps,
  trips, spirit journeys or GPS becomes its Driftward form (town bells, distance travelled, journeys between towns,
  sailing and flying). Print every line you changed so the owner can check it.
- Pick one name prefix for every new global, for example `LB_` and `lb`. Check that no other file uses it.
- Load `lorebook.js` and your new script **before** `rpg.js` in `game/index.html`.

### Step 2: townsfolk who talk
Today the only people in towns are the 27 recruits (`FOLK` in `rpg.js`). Add ordinary townsfolk:
- Roles: the townsfolk roles in `LORE.md` section 9.1 (villager, farmer, town guard, merchant, priest, scholar,
  blacksmith, bard, child, elder, noble, ranger, sister, innkeeper, card duelist, miner, sailor, monk, hedge witch,
  knight, courier, cook, gardener, fisher, wandering mage, traveller, dancer, hunter, healer, card sharp, pilgrim).
- Spawn a few in each town near the hero, the same way recruits appear: deterministic by town and time period, so the same
  town shows the same people for a while. Draw them in code like the recruits (no new art unless it is the owner's or CC0).
  Coastal towns get more sailors and fishers; mountain towns more miners and hunters.
- **Talk** opens the existing talk panel with the person's role as its kind, and one line:
  - pick an event whose `tell` includes the role;
  - prefer events tied to the hero's lore region (map each country to one of the 10 lore regions in `LORE.md`
    section 6.5, in a small table in your tool) and to the land type nearby (sea, mountain, desert, city);
  - **rank gate**: Novice hears the recent past (the Stirring, the Rime War, the Great Thaw); Class opens the Age of
    Voyages and the Long Forgetting; Master opens the Pact Wars and the Age of Heroes; Legend opens everything older.
    An elder only trusts an old tale to a proven traveller;
  - first time with an event: show the `said` line; a second talk offers the `tale` itself;
  - remember which events the hero has heard (`G.lore`, with a default, and old saves must still load).
- An innkeeper who meets the Drifter for the first time says the Mark line from `LORE_DRIFTWARD.md` section 4.

### Step 3: quests from the seeds
- Turn each event's `seed` into one quest of a few kinds. Use only kinds the game can already check:
  - **go**: reach a place (a town, a land type, a lore region, the Rime Line at 60° South);
  - **seal**: seal a named monster (from `links`) or any monster of a tier or area;
  - **defeat**: beat a number of monsters of a kind or place;
  - **travel**: travel a distance (Driftward's stand-in for real steps);
  - **bring**: bring a sealed card to a person.
  Seeds that need systems Driftward does not have yet (dungeons, duels, shrines, bosses with their own fights) wait:
  list them in your tool's output and in the handover, don't fake them.
- A townsperson offers the quest after telling its tale. One active lore quest per town; a quest log in the menu.
- Rewards: XP, Lumens and, for bigger quests, a card. Hard work is properly rewarded (handover section 1): scale by
  distance and monster level. Show the numbers in the quest text.
- Save quest state in `G` with defaults; old saves must still load (handover "Saving").

## 4. Writing rules (from LORE.md section 13 and the handover)
- Crisp classic fantasy, cozy, short, with numbers. No tutorial chatter. Lines under about 120 characters on screen.
- Keep each tale's real details; respect living cultures and faiths; gods are never villains.
- **Never in the game**: anything from `LORE.md` section 14 (the seven relics, the hidden fifth rank, the truth of the
  Hollow), god classes or god weapons, the hidden training, or the fact that the Undying stand for beta players. The
  Hollow is only ever "the Grey" or "the thing under the ice" in townsfolk talk.
- Never tell the Drifter whether they are one of the Undying.

## 5. Checks (add to `tests/smoke.py`)
Go through the full checklist in `notes/PROMPT_CHECKS.md` too. These are the checks this work adds:
- Every non-secret event can be told by at least one spawned role at some rank.
- No secret text reaches the game: a test that searches `game/` for the secret events' titles and the words in
  `LORE.md` section 14 and fails if it finds them.
- Talk and the quest log at 360 x 740, 390 x 760, 892 x 412 and 740 x 360: no overlaps, nothing cut off, contrast at least
  4.5 : 1, no text under 10.5 px, every panel closes.
- An old save (from before this work) still loads, and a quest survives a reload.
- No script errors.
Then look at the screenshots in `test-shots/` yourself, as `CLAUDE.md` says.

## 6. When you finish
- Update the handover: a section on townsfolk, lore talk and quests (files, names, rules), and one log line.
- Move the task to Done in `TASKS.md`.
- Tell the owner in plain words what townsfolk now say and do, which seeds are waiting for other systems, and every
  line you changed for Driftward.

## 7. Keeping the lore in step with Wake Me There
`notes/LORE.md` and `notes/lore_history.json` are shared with the Wake Me There repo (`huanglee26/Wake-Me-There`,
same paths). Story changes go into **both** repos, in the same words, with a line in each handover saying what changed.
Driftward-only changes go into `notes/LORE_DRIFTWARD.md`, not into the shared files.
