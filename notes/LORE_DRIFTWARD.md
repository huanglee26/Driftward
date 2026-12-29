# Driftward edition of the lore

`notes/LORE.md` is the world's lore, shared with Wake Me There (copied from Wake-Me-There `notes/LORE.md` on
26 Dec 2026). `notes/lore_history.json` is its timeline as data (46 events, each with the townsfolk who tell it, one line
they say and a quest seed), ready for quest and dialogue code.

Driftward remasters Wake Me There without the alarm, GPS, trips or friends' locations (HANDOVER section 1). Most of the
lore carries over unchanged: the Wellspring under Antarctica, the Ring Current, sparks taking shape from each land's tales,
the tiers, the Untold, Lumens, day and night creatures, the paths and hybrids, seal cards, dungeons as dreams, the 12,026
years of history, the Rime War and the Undying. This file says what changes, and wins over LORE.md here when they disagree.

## 1. The hero is a Drifter, not a Waker
(29 Dec 2026: washed ashore without a memory is now only the Wayfarer's story. See section 4.)

In Wake Me There the player is a Waker whose spirit roams while their body rides a bus. Driftward has no bus. Instead:

- The hero is a **Drifter**: someone found washed up on a shore in the spring after the Rime War (YT 12,026), carried
  north by the Ring Current with no memory, a Waker's Mark on their hand and a single blank seal card in their pocket.
- Drifters are rare but not unique. Townsfolk say the Ring Current has been "giving people back" since the Southern Gate
  was sealed. Nobody knows where they come from. The three things people guess (and the game never settles early):
  1. survivors of the Rime Line, swept away in the battle;
  2. sparks from the Wellspring that took a human shape, because people were finally telling tales again;
  3. one of the Undying, come back without their memories.
- "Driftward" is what sailors call anything the current carries ashore: wood, sparks, and now people.
- The hero walks the hidden side in body, not in spirit. Their Mark lets them see creatures, seal them and use seal cards.

## 2. What replaces the real-world parts

| Wake Me There | Driftward | In the lore |
|---|---|---|
| The alarm, the Waking Bell | Town bells; resting at an inn | Bells still guard towns; every town's bell rings at dawn so lost travellers find their way |
| Real steps walked | Distance travelled in the world | The Mark grows stronger the farther a Drifter travels; trials ask for distance |
| Trips with the alarm | Journeys between towns | Couriers and the Wayfarer path count roads, not trips |
| Shrines found by GPS | Shrines placed in the world | Unchanged: every shrine keeps an Age of Myth pact |
| Spirit journeys (2 hours, far places) | Walking, sailing, flying and fast travel | The Drifter goes in body; Terra Incognita is reached by sea or air, and is just as dangerous |
| Friends seen on the map, co-op within 150 m | Co-op by invite (design pending, TASKS) | Two Drifters who share a dungeon share one dream |
| Real day and night, real weather, real moon | Simulated day, night and weather | Unchanged: fond tales walk by day, fear tales by night |
| Chronomancer "Chime Keeper" (alarm trips) | An in-game condition (the owner's rule: real-life conditions became in-game ones) | Chimes are echoes of town bells heard on the road |
| Pilgrim "Saved Places" | Places the Drifter marks on the map | Unchanged in spirit |
| Stargazer "Moon Phase" | The game's own moon | Unchanged in spirit |

Why the XP slows past a rank gate (HANDOVER section 4: "EXP is halved past the gate"): in Driftward the Mark has outgrown
the Drifter's bond with it, and the rank trial is how the bond catches up. Same idea as LORE.md section 4.4, without the
real steps.

## 3. Ranks
Driftward names the ranks Novice, Class, Master and Legend (Lv 10, 30, 60). Use these names in Driftward text. They match
LORE.md's Amateur, Class, Advanced and Legendary. The hidden fifth rank and the god weapons stay hidden (HANDOVER
section 1; LORE.md section 14).

## 4. The story's start
**Changed by the owner on 29 Dec 2026:** the beach below is now only the story of a hero whose first class is Wayfarer. Every other class begins
in its own way (`game/opening.js`): thrown out of the academy, brought up by a thief, asleep on an inn's bench, five years in a clock tower. They
remember their lives. Common to all: the Mark has just appeared, and nobody can say why. A **Drifter** is anyone with the Mark who travels.

Act I of the campaign (LORE.md section 11) becomes **The Drift**:
- The Drifter wakes on a beach at dawn while the town bell rings. A fisher finds them and takes them to the inn.
- The innkeeper sees the Mark and says, half hoping, "You've got the Mark. The Undying had it too."
- The first seal is with the blank card from the Drifter's pocket. It fits the first creature too well, as if it was made
  for it: the first hint that the Drifter came from the south.
- From there the acts are the same: the Thaw, the Ten Crests, the Rime Line, the Tale of the Drifter.

## 5. The Undying in Driftward
- In the story: unchanged. They came in YT 12,025, could not stay dead, sealed the Gate and vanished at the Quiet Dawn.
- Out of the story: in Wake Me There they stand for its beta players. Driftward can honour both games' testers the same way
  (titles, names carved at shrines, records shown as legends).
- The Drifter is never told outright whether they are one of the Undying. Keep that open.

## 6. Notes for writers here
- The nine monsters with no lore in TASKS ("Improve" item 5) are **Untold** creatures (LORE.md section 2.3): sparks that
  found no tale and shaped themselves from the land. Their tales can be written fresh, from where they live.
- The first prototype's name, **Windmere**, is free to use in the world, for example as the drowned capital under the
  North Sea from "The Drowning" (LORE.md Appendix A).
- Text follows the HANDOVER rule: crisp classic fantasy, cozy, short, with numbers.
- Never put the hidden training, god classes or god weapons in player text (HANDOVER section 4; LORE.md section 14).

## 7. Three families of weapons (27 Dec 2026, in the game: `game/sets.js`)
The seven relics (LORE.md section 14.1) are not part of any of these and stay secret.

**The Lost Arts of Windmere.** Windmere was the capital of the green land that sank in the Drowning (about YT 3,800). Its
people learned to keep sparks in glass and bronze, by asking and not by chains: small lights that turned wheels, rang
bells and lit the streets. They built no war machines; the weapons are tools of the last years, when the sea was coming
and other peoples came for the high ground. When the land sank, the art went with it. Smiths are taught that the First
Forge (YT 6,500) was the first to hold a spark, and only for a night. The bells under the North Sea say otherwise. The
Ring Current and later hands carried pieces all over the world, and old ruins still hold them. Green bronze, pale aqua
light, a low hum. (The real Doggerland had no such machines: this is our invention, and where the tale is silent.)

**The Arms of Legend.** Weapons whose tale was told so often that a spark took their shape, as sparks do with creatures.
That is why there can be more than one Durendal. Great monsters guard them, because a strong tale draws a strong tale.
Each keeps to its story: Roland and the rock, the nine suns, the seventh bullet, the ribbon that held Fenrir. Every one of
the ten lore regions has exactly ten, one of each weapon type, and one legendary helmet, armor and trinket: no land's tales
weigh more than another's. A few pieces are made from a tale that names no weapon (the lightning bird's gun, the golem's
hands); the tale is real, the weapon is ours.

**The Arms of the World.** No spark and no spell: steel, wood, horn and stone, made by real peoples, each at its best in the
land that made it. They are sold and found only there, which gives a Drifter a reason to travel. Name them as their makers
do, tell one true thing about each, and never make them a joke or a costume.

## 8. When the Eldest answer (27 Dec 2026, in the game: `game/regions.js`)
A legend draws other legends of its land. A Drifter who carries four of one region wears so much of its tale that the
region's Eldest takes notice. It does not come in body: sparks gather for a breath in the shape the tale gives them, do what
the tale says, and drift apart. The Eldest is never owned or commanded by this.

| Region | Set | Who answers | From the tale |
|---|---|---|---|
| Southeast Asia | Swallower of Moons | Bakunawa | swallows the light; people beat pots and pans at night |
| East Asia | Red Lanterns | Nian | noise, fire and red |
| South Asia | Bane of Serpents | Garuda | sworn enemy of serpents |
| Middle East and Central Asia | The Feather and the Fire | Simurgh | a feather burned in need brings healing |
| Africa | Every Story in the World | Anansi | owns every story, and the web |
| Northern and Eastern Europe | Songs of the Long Winter | Kraken | rises from below and holds fast |
| Western Europe | Castles in One Night | Mélusine | built castles for the house of Lusignan |
| Mediterranean | The Labours | Pegasus | heroes who faced what others fled from |
| The Americas | Tall Tales | Paul Bunyan | a tale that grows in the telling |
| Oceania and the Pacific | Children of the Current | Taniwha | guards its people by the water |

## 9. How a card grows (27 Dec 2026, in the game: `game/seal.js`)
A card holds a tale, and a tale lives by being told. When a spare card is fed to another, its light passes over and its page
goes blank; nothing suffers, for the tale itself stays in the card that is kept. Light from any tale makes a creature stronger.
Only its own tale, told again, makes it more itself: that is rank, and with enough of it the creature takes a greater form.
The Eldest have been told so often that they already wear their greatest form. They settle into a card only when their shield
is broken, and only if three rings of light hold, one after the other.

## 10. The wilds (28 Dec 2026, in the game: `game/wilds.js`, `game/peaks.js`, `game/dungeon.js`)
The light veins run shallow under rough land. Where one nears the surface, the land dreams, and people find a cave, a barrow or
a crypt that was not there for their grandparents. Each descent is a new dream. What rules the last floor is only the strongest
part of it; when it falls, the dream lets the Drifter go. The whole dream bends to its ruler: where the Minotaur waits it is a labyrinth that will not hold still, where the Lich waits its vessel lies on another floor. Bright thoughts of the land drift through these rooms; a Drifter who touches one keeps it until waking. Near fire mountains the dreams are of embers, in the cold of ice.
Camps are made by the landless: goblins, bandits, orcs, and cults that ask no questions. A chief keeps the chest.
The famous places are where the tales of section 3 of LORE.md happened. Nobody fights over them, and no creature of a living
faith is set there as an enemy. People there repeat one line of the tale and leave the rest to the listener.

## 11. Growing up
The Drifter washes ashore as a teen. Every rank is a stage of growing up: Novice, Class, Master, Legend. The world does not
remark on it, except for the elders, who notice.

## 12. The peoples (29 Dec 2026, in the game: `game/lives.js`)
The tales of every land speak of elves, dwarves, people of the tide and people of the fire. Here they are neighbours, in every
town, and nobody finds it strange. The catfolk, foxfolk, wolfkin, rabbitfolk and hornkin are the *pact-kin*: families who say
their ancestors kept the First Pact so closely that it shows. The foxes carved on the old pillars are, they say, a family portrait.
No people is good or evil, and none is tied to one real country or faith. A trait is a person's gift, never a rule of a people.
Healers call the fallen back while the light is still in them. The old do not speak of those it was too late for.

## 13. Ten people (29 Dec 2026, in the game: `game/tales.js`)
Amparo (Iloilo) rings the bell for the moon; Shinobu (Kyoto) carves a mask for a fox; Meera (Jaipur) keeps a puppet king who
will not dance; Shirin (Isfahan) weaves a carpet with a hole where the Simurgh belongs; Nana Abena (Kumasi) has lost her stories
to the grey; Sigrid (Bergen) builds her father's ship again; Tom Marsh (Norwich) is followed by a black dog; Eleni (Iraklio)
holds the thread of a brother in the maze; Itzel (Oaxaca) has a painted donkey that walked off; Teremoana (Avarua) reads the
swells and sails south, as in the old story, and comes home. None of them knows what lies under the ice, and none may tell it.

## 14. Night and lanterns
Fear tales walk by night, and the light in them runs stronger then. After the war people lit the roads again; the light of a
lantern is a small promise, and most creatures would rather not look at it.

## 15. The adventurers' stories (29 Dec 2026, in the game: `game/oaths.js`)
Each grows out of its row in `LORE.md` section 10. New names: Lira's brother Wen; Oswin's student Perrin; Garran's successor Oren; little
Bea of Ilse's quilt; Hob's daughter Tilda; Maud, who learned beside Fenna; Vladislav's friends Irina and Anton; Hana's hawk Suzu; the
Magpie, Kit's ship. The road home on Sela's atlas page, the lady who left Lumi's lantern, what raced the Magpie and what Tala
heard at the bottom of the world are only hinted at: nobody in these stories knows what lies under the ice.

## 16. The ten labyrinths (30 Dec 2026, in the game: `game/labyrinth.js`)
Where a light vein comes up under a place whose tale was never finished, the dream does not end after three floors. It goes on
down for a hundred. Every land has one. Nobody marks them on maps, but everybody has an uncle who has been there. The lamps on
every fifth floor were lit by those who went first; a lamp remembers whoever lights it. What waits on every tenth floor is a
tale of that land, older and stronger the deeper it lives. At the bottom lies what the tale was about.

| Region | Labyrinth | Where | The tale (real) | At the bottom |
|---|---|---|---|---|
| Southeast Asia | The Well of Seven Moons | Samar | Bakunawa swallowed six of seven moons | The Seventh Moon, dagger |
| East Asia | The Unpainted Door | Wulingyuan, Hunan | red doors keep Nian out | First Thunder of the Year, gun |
| South Asia | The Upside-Down Palace | Rajasthan | stepwells; the serpent people under the earth | Jewel of the Lowest Court, staff |
| Middle East and Central Asia | The Valley of Thirty Birds | Nishapur | Attar's birds look for the Simurgh and find themselves | The Tamarisk Bow |
| Africa | The Box of Every Story | east of the Volta | Anansi bought all stories | The First Thread, whip |
| Northern and Eastern Europe | The Chest under the Oak | Karelia | Koschei's death in a needle, egg, duck, hare, chest | Kladenets, sword |
| Western Europe | The Castle Built in One Night | near Lusignan | Mélusine built unseen | Mason of One Night, hammer |
| Mediterranean | The Second Labyrinth | Sicily | Daedalus fled there from Crete | Horns of Asterion, fists |
| The Americas | The Whispering Galleries | near Huaraz | galleries and canals under old temples; the two-headed Amaru | Axe of Two Dawns |
| Oceania and the Pacific | The River Under the Stars | North Island | glow-worm caves; the taniwha guards his river | Tooth of the River Guardian, spear |

The labyrinths themselves are ours, and so are the mythic weapons, though each grows out of a tale. Nobody at the bottom is
slain: the serpent lets the moons go, Koschei is almost friendly, the guardian only wanted to know who was coming. The Eldest
among them test, they do not hate. These weapons are not the seven relics, which nobody may speak of.
