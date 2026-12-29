'use strict';
/* What things are (the owner, 29 Dec 2026: clear to a reader of eighteen, a hook for general players, more for those who love the lore).
   DCMON: tales of monsters. Those with a real tale keep to it; the Untold (LORE.md 2.3) are sparks that found nobody telling stories and shaped
   themselves from the land. DCITEM: one line for each plain weapon, helmet, armor and trinket; the legends have theirs in legends.js, sets.js, gear.js.
   dcSay: says in plain words what a skill does. It changes the words only, never a number. Names start with dc. Loaded after meld.js, before rpg.js. */

const DCMON={
 /* ---- the Untold, who had no tale until now ---- */
 abyssangler:'It lives so deep that it has never seen the sun, so it made one, and hung it in front of its teeth. Divers who follow the light don’t come back to say how warm it was.',
 alleycat:'No old story tells of the city’s cats, so this one made itself out of moonlight, fish bones and attitude. It owns the whole street. You are allowed to walk on it.',
 barracuda:'A silver streak with a mouthful of needles. It can cross a harbour in the time it takes to say its name. Sailors take off their rings before they put a hand in the water.',
 bogwitch:'Nobody remembers who she was before the bog took her. She remembers everyone who left her there. If you smell flowers in a swamp, turn round.',
 bonehound:'A good dog that was never told its master had died. It still guards the grave, long after there was nothing left of either of them but bones.',
 bubblefish:'It blows a bubble around anything that scares it. Children on the coast say each bubble holds a secret from the bottom of the sea. Then it pops, and you’re only wet.',
 candlewraith:'When the last person who remembers a prayer dies, somewhere a candle goes on burning. After long enough, something puts on a robe and carries it. It wants somebody to pray with.',
 coralgolem:'A reef that was broken once too often. Now it has fists. Small fish still live in its shoulders, and it walks very carefully, so as not to wake them.',
 cragtroll:'Other trolls turn to stone in the sunlight. This one started out as stone, and sees no reason to change. Climbers have camped on its back without knowing.',
 crystalgolem:'It grew in the dark for ten thousand years, one drop of water at a time, and then a miner’s lamp woke it. It has been looking for that beautiful light ever since.',
 deepeel:'Long as a rope, cold as a well. Fishermen say there is only one of them, and that nobody has ever pulled up far enough to find its tail.',
 drownedsailor:'He went down with his ship, still holding the line he had been told to hold. Nobody ever gave the order to let go.',
 duneskink:'It swims through sand as if it were water, and it only comes up for two things: the evening, and your ankles.',
 duskmoth:'It drinks the last light of the day. Where many of them gather, evening comes a few minutes early, and the lamplighters start to run.',
 duskstag:'It appears between sunset and the first star. Hunters who have seen it say that they lowered their bows, and couldn’t explain why.',
 emberfox:'A spark from a campfire that ran off before anyone could put it out. It likes to sleep in warm ovens. Bakers know to knock first.',
 frostfang:'It follows blizzards the way gulls follow ships. If the wind stops suddenly and the snow keeps falling, it isn’t the wind that you heard breathing.',
 gravewarden:'Somebody has to lock the graveyard at night. This one has done it for so long that it no longer matters which side of the gate he is on.',
 gutterhound:'It was thrown out of every house in town, so it took the streets instead. It bites strangers. It remembers kindness, but it has had very little practice.',
 hammershark:'Its eyes sit so far apart that it can watch the ship and the sailor at the same time. The hammer is not for show. Ask the ship.',
 hexbinder:'He writes your name on a strip of cloth and ties a knot in it. That’s all. Then he waits, politely, until you start to feel it.',
 inkling:'It writes with its own ink on the sea floor, in a language nobody can read. When it’s frightened it crosses everything out, and that’s the black cloud.',
 ironbeetle:'It eats nails, hinges and dropped coins, and wears them afterwards. Old battlefields are full of them. In a way, they are cleaning up.',
 ironsentinel:'The last machine still guarding a city that is no longer there. It asks for the password. The people who knew it have been gone for a very long time.',
 lavapup:'It was born in a crater, and it only wants to play. Everything it has ever tried to play with has caught fire. It’s beginning to take it personally.',
 maelstrom:'A storm that drowned, and got up again as something else. In its chest you can hear every ship it ever swallowed, still ringing its bell.',
 merknight:'The kingdoms under the sea have borders, too, and somebody has to guard them. He doesn’t hate you. You’re simply on the wrong side of the water.',
 mirebeast:'A swamp swallows things slowly: a cart, a tree, a field after a battle. One day it had swallowed enough to stand up.',
 mossling:'If you leave a stone alone for a hundred years, it grows a coat of moss. If you leave it alone for a thousand, it grows curious.',
 pearlclam:'It closed its shell around something beautiful a long time ago, and has never told anyone what it is. It’s probably a pearl. Its face says that it isn’t.',
 pufferspine:'A small fish with a very low opinion of being touched. It has been swallowed four times, and spat out four times.',
 reefcrab:'It paints its shell with coral so that nobody will notice it. Then it waves its claws at everyone. It hasn’t thought this through.',
 reefserpent:'Striped like the reef, patient like the tide. Pearl divers count the bands of colour under them before they dive, and again before they come up.',
 rogueblade:'She used to guard caravans. Then she did the sums. She’ll still leave you your boots, because she remembers walking home.',
 rotwood:'The oldest tree in a forest that the grey went through. It can’t remember leaves. It knows that something has been taken from it, and it thinks that you may have it.',
 sandreaper:'The desert keeps no graves, for the wind digs everything up again. This is what the wind uses.',
 scrapgolem:'Pots, plough blades, half a clock: all the broken things a town threw out, and none of them ready to be finished. It rattles when it’s angry, and when it’s happy.',
 seaskater:'It runs across the waves on eight thin legs and never gets wet. Fishermen take it as a sign of calm weather. It takes fishermen as a sign of lunch.',
 sirenwing:'Half of a song that was never finished. It hovers over the rocks and sings its one verse, again and again, hoping that a sailor knows the rest.',
 skyroc:'Its shadow crosses a valley, and all the birds stop singing. Shepherds count their sheep when it has passed. Then they count the shepherds.',
 stormhawk:'It hatches in thunderclouds and only lands when the sky is clear, which it finds dull. Weather-watchers love it. Roofers don’t.',
 streetbrute:'He was the biggest boy in the street, and nobody ever told him that he could be anything else.',
 sunlion:'When the sun stood still over the desert at noon, one ray grew bored and went for a walk. Travellers still find its paw prints, burned into the sand.',
 thornhog:'It rolled down a hill through a rose hedge, liked how it looked, and kept the thorns. It’s friendly. That’s the dangerous part.',
 tidejelly:'It rises and sinks with the tide, even in a bucket. Old sailors used to keep one on deck, so that the moon could tell them the time.',
 tidewyrm:'The sea draws back twice a day, and harbour children are taught that this is its breath going in. They run home before it breathes out.',
 venomwasp:'Its nest hums one low note, and the air around it tastes of metal. If the note stops, that is not good news.',
 windkite:'It has never touched the ground. It sleeps on the wind, eats on the wind, and is terribly offended by hills.',
 leviathan:'The oldest books of the Near East speak of it: a beast of the deep that no hook can draw out and no spear can pierce. When it rises, they say, the sea boils like a pot.',
 manticore:'Greek travellers brought the story home from Persia, where its name means man-eater: the body of a lion, the face of a man, three rows of teeth, and a tail that throws its stings like arrows.',
 /* ---- told again, with more to them ---- */
 mada:'In Vietnam, the restless soul of someone who drowned. It waits in the river and pulls others under, for some say it is only free when another takes its place. In these waters it rises as a pale horse, and it looks so tame.',
 angler:'In the deep, dark sea, the only light you will ever see belongs to somebody who is hungry.',
 armor:'The knight left it standing in the hall and said, “Guard this until I come back.” That was three hundred years ago. It hasn’t sat down.',
 ashwraith:'After the fire, people came back to look for what they had lost. One of them never stopped looking. He’s mostly smoke now, but he still turns over every stone.',
 bandit:'He was a farmer, until the crops failed. He was a soldier, until the war ended. Now he waits at the crossroads. It’s the only job he found that was still hiring.',
 bandking:'Three towns have put a price on his head. He has paid to have it raised, twice. He thought the first sum was insulting.',
 bat:'Old Europe was sure that it turned into a vampire at night. Most bats only want fruit and insects. Most of them.',
 beetle:'It wears its armor better than most knights, and it never has to polish it. Swords slide off its shell. Knights find that embarrassing.',
 bomb:'An ember with a very short temper. It gets hotter as it gets angrier, and it gets angrier because it’s so hot. You can see where this is going.',
 boneknight:'He swore to hold the bridge until he was relieved. Then the war ended, the kingdom ended, and he ended. Nobody relieved him, so he’s still there.',
 cait:'The Cait Sith is the fairy cat of Scotland and Ireland, black with a white patch on its chest. People feared that it stole souls, and kept it busy with riddles. This one only steals coins. It thinks that’s fair.',
 coralwyrm:'It fell asleep on the reef when it was young, and the coral grew over it. Three fishing villages have named its nose, and use it as a landmark.',
 crab:'A crab that liked its rock pool so much that it took a piece along. Its shell is as hard as stone, because most of it is stone.',
 cultist:'He whispers the name of a god that everybody else has forgotten. He isn’t sure that it’s listening. He’s even less sure that he wants it to be.',
 drowned:'The sea gives back wood, and shells, and sometimes people. These it kept a little too long.',
 dunescorpion:'As big as a cart, and as patient as the desert. It lies under the sand and listens for footsteps. It can tell a camel from a man, and it prefers the man.',
 emberimp:'It lights things. Candles, hay, beards. It isn’t evil, it just loves the noise that people make afterwards.',
 frostjelly:'It drifts under the polar ice like a lost lantern. Whatever it touches freezes, and that is why it has never been able to keep a friend.',
 ghost:'It isn’t angry. It’s in the middle of a sentence. Somebody left before it had finished, and it has been waiting ever since for a person who’ll listen to the end.',
 ghostcaptain:'His ship never reached the harbour, so he can’t have arrived, so he must still be sailing. You can see his lantern in the fog. Don’t wave. He’ll think that you’re the pier.',
 gleam:'It swallowed a jewel by accident and found out that everybody loves it now. They chase it for miles. It’s so happy to be popular.',
 goldmimic:'It has learned what adventurers like best. Now and then it lets one of them win a real gold coin, so that they’ll tell their friends.',
 golemite:'A mountain dropped it, and never came back for it. It’s still walking around, asking other mountains.',
 hawk:'Its wings crack like thunder, and it’s always a little late, like thunder. By the time you hear it, it has already been here.',
 imp:'He steals one coin, one button, one sock. Never two. Two would be stealing. One makes you doubt yourself, and that’s much funnier.',
 jelly:'It has no brain, no bones and no plans, and it has been doing very well for five hundred million years.',
 lavagolem:'It cools down a little with every step, and it knows what will happen when it stops. So it doesn’t stop.',
 mimic:'Old adventurers always knock on a treasure chest. Young ones laugh at them. That’s why there are so few adventurers in the middle.',
 mirageserpent:'You see it over there, in the shimmering heat. So it isn’t over there. That leaves everywhere else.',
 mirror:'It looks just like you, but it smiled a moment before you did.',
 necro:'He began because he missed somebody. He got very good at it. Now he can wake a whole graveyard, and none of them is the one he misses.',
 obsidiandrake:'A dragon that fell asleep in a volcano, and woke up as the volcano. When it breathes in, light runs through the cracks in its scales. You’d better be gone before it breathes out.',
 octo:'Three hearts, eight arms, and a mind of its own in every arm. It can open jars, locks and ship hatches. It closes them again afterwards, and that’s what frightens people.',
 orc:'He fights because he’s good at it, and because nobody ever asked him what else he’s good at. It’s carving, by the way. Small birds.',
 sagewisp:'It was so old when it met its first human that it had already heard every question. If you can catch it, it’ll share an answer. You’ll have to find the question yourself.',
 sirenqueen:'Other sirens sing to one sailor at a time. She once sang to a whole fleet, and every man on it was sure that the song was only for him.',
 skeleton:'Somebody woke him, put a sword in his hand, and pointed. He hasn’t been told why. He would shrug, if he could remember how.',
 slime:'It rolls over things to find out what they are. So far it has found out about grass, a boot, and half a sandwich. Everyone starts with a slime. The slimes start with somebody, too.',
 spider:'It feels every step you take through a single thread. It knew how much you weigh before you had lit your torch.',
 sprite:'The village elders say that it’s a soul on its way home. It has stopped to look at something. Try not to stare. It’ll remember where it was going.',
 titan:'Twice as big as any other ogre, and twice as hungry. They made him their king after he had eaten the last one. There was no vote.',
 vampbat:'The great bat of Eastern Europe’s darkest stories. It never enters a house without being invited. It’s surprising how many people leave a window open.',
 webqueen:'Every spider in the caves is her child, and she knows all of their names. You’ve probably stepped on one. She knows that, too.',
 wraith:'The torches go down before it comes, and the cold stays after it has left. It isn’t trying to hurt you. It’s only trying to get warm.',
 wraithlord:'He gathered lost souls because nobody else would. Then he found out that they did whatever he told them. That was the end of the kindness.'};
for(const id in DCMON)if(MON_ROWS.some(r=>r[0]===id))MON_ROWS.find(r=>r[0]===id)[13]=DCMON[id];

const DCITEM={
 /* swords */
 w_bsword:'Everybody’s first sword. Somebody’s last. Take care which one you are.',w_isword:'It has no name and no story. That part is up to you.',w_ksword:'Its knight came home from the war and hung up his cloak. The sword wasn’t finished yet.',w_fsword:'The smith quenched it in lamp oil by mistake, and never told anyone it was a mistake.',
 w_mythril:'As light as a promise, and much harder to break.',w_excal:'A hand rose from the lake and lent it to Arthur. In the end he gave it back. Most kings don’t.',w_rapier:'A duel with it lasts four seconds. The apology before it takes longer.',w_masamune:'Hold it in a stream, the old tale goes, and the leaves drift around the edge. It never cuts what it doesn’t have to.',
 w_greatsword:'It isn’t too heavy. You’re just not in a hurry any more.',w_tidesaber:'Leave it in a dry room, and in the morning the floor is wet.',
 /* axes */
 w_haxe:'It was made for firewood. The wolves didn’t know that.',w_baxe:'Diplomacy, with a handle.',w_taxe:'It was struck by lightning twice. After that, it began to strike back.',w_titanaxe:'It was a giant’s letter opener.',w_waraxe:'Stand well back. That goes for your friends, too.',w_throwaxe:'The hard part isn’t throwing them. It’s asking for them back.',
 w_ragnarok:'It’s named after the end of the world. In the old northern tale, a green world rises from the sea when it’s over.',
 /* polearms */
 w_wspear:'A stick with ambition.',w_ispear:'It keeps wolves, thieves and salesmen exactly six feet away.',w_fspear:'It was carved from an icicle that nobody ever saw melt.',w_gungnir:'Dwarfs made it for Odin, the tale says, and once it is thrown it never misses.',w_trident:'It has three points. Two are for the fish, and one is for making yourself clear.',w_halberd:'An axe, a spear and a hook. Some committee must have designed it, and for once they were right.',w_javelin:'You carry five of them. It’s an optimist’s weapon.',
 /* daggers */
 w_rdagger:'It won’t win a duel. But nobody who sees it wants to be scratched by it.',w_sdagger:'It’s good for bread, rope, and changing somebody’s mind.',w_adagger:'It has never been seen in a fight. Only just afterwards.',w_kunai:'It was a gardening tool, until somebody had a very bad day in the garden.',w_viper:'It was dipped once, long ago, and it’s still wet.',w_fang:'It’s always warm, and it’s always a little thirsty.',w_needle:'You hardly feel it. That’s the cold working.',
 /* bows */
 w_sbow:'Children learn on it. So do rabbits.',w_lbow:'It’s as tall as you are, and it can hold a grudge from the far end of a field.',w_wbow:'You don’t aim it. You make a suggestion, and the wind agrees.',w_moonbow:'It has no string until the moon is up. After that, don’t touch the string.',w_hunterbow:'There are eleven notches on the grip. The hunter only ever spoke of the one that got away.',w_crossbow:'Anyone can use it. That’s what scared the knights.',w_greatbow:'It takes two people to string it, and one bad mood to draw it.',w_stormbow:'Count the seconds between the flash and the bang. There aren’t any.',
 /* staves */
 w_ostaff:'It was only a walking stick, until it answered back.',w_cstaff:'Look into the crystal, and you’ll see your own face, thinking harder.',w_hrod:'It lit a chapel through the whole of the war. It has never needed oil.',w_sstaff:'It has corrected the spelling of nine generations of mages.',w_archstaff:'It casts one spell for you, one for luck, and one because it wants to.',w_yggdrasil:'It’s a twig from the tree that holds up nine worlds. It’s still growing.',w_flamerod:'Keep it away from curtains, beards and libraries.',w_stormrod:'It’s perfectly safe to hold. It’s everything around you that should worry.',w_graverod:'It hums an old lullaby. Nobody taught it one.',
 /* guns */
 w_flintlock:'It’s loud, it smokes, and it has one good idea at a time.',w_musket:'You get one shot. Then there’s plenty of time to think about it.',w_rifle:'It belonged to a man who never wasted a word, or a bullet.',w_blaster:'There’s a very small thunderstorm inside. It would like to come out.',w_railgun:'It’s so fast that the hole is there first.',w_revolver:'Six chances. Most people only need to see the first one.',w_dbarrel:'It isn’t subtle. It has never been asked to be.',w_smg:'For people who have a lot to say.',w_pump:'Everybody knows that sound. The sound alone has ended arguments.',w_carbine:'It’s dependable, tidy and quick. It’s the best clerk you’ll ever have.',w_marksman:'Breathe out. Wait. There.',w_launcher:'It solves one problem, and it makes a much louder one.',w_gatling:'It takes a moment to wake up. After that, nobody sleeps.',
 /* whips */
 w_lwhip:'The crack you hear is the tip, breaking the speed of sound. It’s showing off.',w_thornwhip:'It was a rose, and it still flowers, if you’re gentle. Nobody is.',w_chainwhip:'It once held a gate shut. Then it once held a giant.',w_firewhip:'It writes your name in the air, and signs it on somebody else.',w_dragonlash:'It’s the tail of a dragon that wasn’t using it any more.',w_frostwhip:'It leaves a line of ice flowers wherever it lands.',w_starwhip:'Swing it on a clear night, and somebody far away will make a wish.',
 /* fists */
 w_knuckle:'For when talking hasn’t worked, and you’ve stopped trying.',w_goldfist:'Pure gold. You’ll be the best-dressed person in the brawl.',w_claws:'The tiger got away. It’s still looking for these.',w_cestus:'Stone on the outside, and very sore on the inside.',w_frostfist:'Put them on, and count your fingers. Take them off, and count again.',w_stormfist:'Never shake hands with these on.',w_dragonfist:'They were forged in dragon fire by somebody who asked nicely.',
 /* hammers */
 w_hammer:'It has made a thousand horseshoes. It’s ready for something new.',w_lhammer:'It’s small, quick, and tired of jokes about nails.',w_fhammer:'It still smells of the fire, and now and then it rings by itself.',w_runehammer:'The runes say “knock knock”.',w_starhammer:'A star fell on a smithy. The smith looked at the hole in his roof, and he saw an opportunity.',w_warmaul:'Shields were invented to stop things like this. They don’t.',w_quakemaul:'Knock on the ground, and the ground answers.',
 /* armor */
 a_cloth:'It stops the wind, and most insults.',a_leather:'It creaks when you’re sneaking, and never when you want to make an entrance.',a_robe:'It has forty pockets. Nobody has ever found the fortieth twice.',a_chain:'Thirty thousand rings, and one apprentice who never wants to see another.',a_scale:'It was copied from a fish. The fish wasn’t impressed.',a_shadow:'It isn’t black. It’s the colour of the place where you aren’t looking.',a_blessed:'Seven priests blessed it. One of them sneezed, so they started again.',a_plate:'You’ll hear it before you see it. By then it’s a bit late.',
 a_mythril:'It weighs as much as a good night’s sleep.',a_genji:'It was laced for a prince whose clan lost everything, and won it all back. The knots have never been untied.',a_dragon:'Every scale was given, not taken. Ask the dragon. It’s still alive, and it checks.',a_celestial:'It’s woven from the hour before dawn. That’s why it’s never quite finished.',
 /* helmets */
 h_cap:'Your mother would be pleased.',h_hood:'It’s warm, it’s plain, and it has survived three winters and a goat.',h_iron:'The dent was there when you bought it. That means it works.',h_mage:'The point is that it has a point.',h_coif:'It keeps your ears on.',h_scout:'You see everybody. Nobody remembers seeing you.',h_plate:'The whole world becomes a small bright slit. Oddly enough, that helps.',h_mythril:'You’ll forget that you’re wearing it, until something hits you and is sorry.',h_dragon:'It roars a little when the wind is right.',h_celestial:'It floats a finger’s breadth above your head. It’s being polite.',
 /* trinkets */
 x_copper:'It turns your finger green, and your arm stronger. That’s a fair deal.',x_charm:'It has saved eleven people. Nobody mentions how many it has belonged to.',x_beads:'One bead for every person who came home. There’s room for more.',x_band:'It was a nail once, from a house that didn’t fall down.',x_feather:'The bird was too fast to notice that it was gone.',x_amulet:'Think of a question before you go to sleep. It’ll be warm in the morning if the answer is yes.',x_bracer:'The scratches on it are a list. Every scratch is a fight that somebody walked away from.',x_heart:'There’s a tiny portrait inside, and nobody knows who it is. She looks proud of you.',x_lens:'Look through it, and you’ll see where everything hurts.',x_whistle:'You can’t hear it. Your monsters pretend that they can’t, either.'};
const dcTale=w=>w.set?'':DCITEM[w.base||w.id]||'';

/* ---------- what a skill does, in plain words ---------- */
const DCWAY={'in an area':'an area','to enemies around you':'everything around you','all around you':'everything around you','to every enemy in a line':'every enemy in a line','in front of you':'enemies in front of you','to one enemy':'one enemy'};
const DCRULE=[
 [/Fire and Ice, Storm damage/,'Fire, Ice and Storm damage'],[/^Deals elemental and (\w+) damage with/,'Deals $1 damage and the element each enemy fears, with'],[/^Elemental damage in an area for (\S+) seconds\./,'Strikes an area for $1 seconds with the element each enemy fears.'],
 [/^Deals weapon damage in an area for (\S+) seconds\./,'Strikes an area with your weapon for $1 seconds.'],[/^Deals weapon damage with (\d+) shots in a spread\./,'Your weapon sends out $1 shots in a spread.'],
 [/^Deals weapon damage (in an area|to enemies around you|all around you|to every enemy in a line|in front of you|to one enemy)\./,(_,w)=>'Strikes '+DCWAY[w]+' with your weapon.'],
 [/^Deals elemental damage in an area for (\S+) seconds\./,'Strikes an area for $1 seconds with the element each enemy fears.'],[/^Deals elemental damage with (\d+) shots in a spread\./,'$1 shots in a spread, each with the element its target fears.'],[/^Deals elemental damage in an area after a moment\./,'A moment later, strikes an area with the element each enemy fears.'],
 [/^Deals elemental damage to one enemy\./,'Strikes one enemy with the element it fears.'],[/^Deals elemental damage (in an area|to enemies around you|all around you|to every enemy in a line|in front of you)\./,(_,w)=>w==='to every enemy in a line'?'Strikes a line of enemies with the element they fear.':'Strikes '+DCWAY[w]+' with the element each enemy fears.'],
 [/^Casts on (an area|enemies around you)\./,(_,w)=>'Deals a little damage '+(w==='an area'?'in an area.':'to enemies around you.')],[/^Appear behind an enemy\./,'Appear behind an enemy and strike.'],
 [/(^|[.] )(\d+) rapid hits in front of you\./,'$1Lands $2 rapid hits in front of you.'],[/^(\d+) (shots|stars|knives) seek nearby enemies\./,(_,n,w)=>(w==='shots'?'Fires ':w==='knives'?'Throws ':'Sends out ')+n+' '+w+' that seek out nearby enemies.'],
 [/(Restores [\d.]+% of your HP)\. Restores ([\d.]+)% HP over (\S+) seconds\./,'$1 at once, and $2% more over $3 seconds.'],[/Restores ([\d.]+)% HP over/,'Restores $1% of your HP over'],
 [/(^|[.!] )Absorbs damage up to/,'$1A ward absorbs damage up to'],[/while your ward holds/,'while a ward protects you'],[/(^|[.!] )Damage \+([\d.]+)% for (\S+) seconds\./,'$1You deal $2% more damage for $3 seconds.'],
 [/(Your next skill deals [\d.]+% more)\./,'$1 damage.'],[/For (\S+) seconds, survive one deadly blow with ([\d.]+)% HP\./,'For $1 seconds, a blow that would defeat you leaves you with $2% HP instead.'],
 [/Readies every other skill, except ultimates\./,'All your other skills are ready again at once, except ultimates.'],[/(^|[.!] )(Attackers take damage back|Attackers are hurt)\./,'$1Whoever hits you is hurt, too.'],
 [/(Massive|Very heavy|Heavy) stagger\./,(_,w)=>w+' stagger: breaks through guards '+({Massive:'faster than anything else',Heavy:'faster'}[w]||'much faster')+'.'],[/(^|[.!] )Always a critical hit\./,'$1It is always a critical hit.'],[/Takes the element of the ground you stand on\./,'Its element depends on the ground under your feet.']];
const dcSay=t=>{for(const[a,b]of DCRULE)t=t.replace(a,b);return t};
SKILLS.smokestep.text+=' Move and attack faster for '+SKILLS.smokestep.haste+' seconds.';
for(const s of Object.values(SKILLS)){if(s.shape==='heal'&&s.pow)s.text=s.text.replace(/^Restores 76% of/,'Restores '+round(s.pow*100)+'% of');if(s.mend&&s.drain)s.text=s.text.replace(/Restores [\d.]+% of your HP\. Restores [\d.]+% of your HP\./,'Restores '+round((s.mend+s.drain)*100)+'% of your HP.');s.text=dcSay(s.text)}
