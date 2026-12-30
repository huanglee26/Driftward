'use strict';
/* What things are made of (the owner's wish, 30 Dec 2026): crafting, smithing, alchemy, what monsters leave behind and what grows in each land.
   Every material has virtues (CRV): what it is good for, and how strongly, 1 to 3. A recipe asks for a virtue, never for one certain thing, so a pelt can
   take the place of a cloak and a berry from Norway that of a leaf from Peru. Only data and pictures here; the rules are in craft.js, the pages in
   craftui.js. Loaded after market.js. Names start with cr. */

/* ---------- virtues ---------- [as a label, as people say it, on a weapon (LTPART), on a helmet, armor or trinket (GRPART)] */
const CRV={mend:['Mending','something that mends','Le','Wa'],wake:['Waking','something that wakes you up','Qk','Mp'],pure:['Cleansing','something clean','wa','Gu'],warm:['Warming','something with warmth in it','fi','fi'],
 cold:['Cooling','something cold','ic','ic'],bane:['Poisonous','something poisonous','dk','dk'],bind:['Binding','something that holds things together','St','En'],hard:['Hard','something hard','Hv','Hv'],
 keen:['Sharp','something sharp','Cr','Cr'],supple:['Supple','something that bends','Gu','Lo'],airy:['Airy','something as light as air','wi','Qk'],glow:['Glowing','something that shines','li','li'],dusk:['Dark','something dark','By','By']};

/* ---------- materials ---------- id: [name, picture, colours light middle dark, virtues, rarity, where it comes from, a line about it] */
const CRM={
 /* what monsters leave behind: two things for each type of monster (MOTYPE) */
 pelt:['Rough Pelt','pelt',['#e8c08a','#a9713c','#5f3a22'],{supple:1,warm:1},0,'Beasts','It still smells of rain.'],
 fang:['Long Fang','fang',['#ffffff','#e8dcc0','#a08a6a'],{keen:2,hard:1},1,'Beasts','Longer than you’d like it to be.'],
 dscale:['Shed Scale','scale',['#b8f0a0','#4f9a4a','#1f5230'],{hard:2,supple:1},0,'Dragons','Dragons drop them as trees drop leaves.'],
 dblood:['Drake Blood','drop',['#ffb08a','#d8402c','#7c1b20'],{warm:2,wake:2},1,'Dragons','It never quite cools down.'],
 bone:['Old Bone','bone',['#ffffff','#dcd4c0','#8f8672'],{hard:1,dusk:1},0,'The undead','Somebody used this once.'],
 gdust:['Grave Dust','dust',['#c8c4d8','#7d7896','#403c58'],{dusk:2,cold:1},1,'The undead','Keep the lid on.'],
 thread:['Spirit Thread','thread',['#eafcff','#a4d8e8','#4f8aa8'],{airy:1,glow:1},0,'Spirits','You can only see it from the side.'],
 breath:['Held Breath','breath',['#ffffff','#bfe4f4','#6a9ac0'],{airy:2,wake:2},1,'Spirits','Hold the jar to your ear. It’s waiting to say something.'],
 feydust:['Fey Dust','dust',['#fff0ff','#e8a0e0','#9a4a9a'],{glow:1,mend:1},0,'The fair folk','It gets into everything.'],
 ribbon:['Fey Ribbon','ribbon',['#ffe0f0','#ee7ab0','#9a2f6a'],{supple:2,glow:1},1,'The fair folk','It ties itself, if you ask politely.'],
 ghair:['Giant’s Hair','thread',['#d8a878','#8a5a34','#4a2c1c'],{bind:1,supple:1},0,'Giants','One hair makes a good rope.'],
 knuckle:['Giant’s Knuckle','knuckle',['#f4e8d0','#c8b08a','#7a6246'],{hard:2,keen:1},1,'Giants','As big as an apple, and much harder.'],
 lclay:['Living Clay','clay',['#e0b090','#a8704e','#5f3a2a'],{hard:1,bind:1},0,'Golems','Leave it alone overnight and it changes shape.'],
 core:['Warm Core','core',['#fff0a8','#f08a34','#8a3418'],{warm:2,hard:2},1,'Golems','The golem is gone. The warmth is still in it.'],
 wbark:['Walking Bark','bark',['#c8a070','#7f5a38','#443020'],{hard:1,mend:1},0,'Walking plants','It goes on growing for a day or two.'],
 sap:['Heart Sap','drop',['#fff0a0','#e0a82c','#8a5a14'],{mend:2,bind:2},1,'Walking plants','Sticky, sweet, and good for cuts.'],
 chitin:['Chitin Plate','plate',['#d0b0f0','#6a4a90','#33204c'],{hard:1,airy:1},0,'Insects','Light as a leaf. Try to break it.'],
 sting:['Stinger','sting',['#e8f088','#9aa830','#4a5414'],{bane:2,keen:2},1,'Insects','Pick it up by the wide end.'],
 sscale:['Slick Scale','scale',['#c8f4ff','#4fa0c0','#1f4f70'],{supple:1,cold:1},0,'Sea creatures','It never dries.'],
 cpearl:['Cloudy Pearl','pearl',['#ffffff','#d8dcec','#8a90b0'],{glow:2,pure:2},1,'Sea creatures','Jewellers don’t want it. Healers do.'],
 plume:['Flight Feather','feather',['#fff4d8','#d8a860','#8a5a2c'],{airy:1,keen:1},0,'Birds','Drop it, and watch how long it takes.'],
 talon:['Hooked Talon','talon',['#f0e8d8','#8a8478','#3a3834'],{keen:2,airy:1},1,'Birds','It closes when you touch the inside.'],
 rag:['Torn Cloak','cloth',['#c0a0b8','#74546c','#3c2838'],{supple:1,dusk:1},0,'Bandits and witches','There’s a name sewn into the collar.'],
 buckle:['Stolen Buckle','buckle',['#ffe8a0','#c8983c','#6e4a1a'],{bind:2,hard:1},1,'Bandits and witches','Good brass. It wasn’t theirs.'],
 dhorn:['Black Horn','horn',['#a088a8','#4c3858','#201428'],{keen:1,dusk:1},0,'Demons','Cold, even next to a fire.'],
 bile:['Smoking Bile','vialm',['#ffe080','#c0603a','#5a1c28'],{bane:2,warm:2},1,'Demons','Please don’t open it indoors.'],
 slime:['Clear Jelly','jelly',['#e8ffd8','#90d880','#3f8a50'],{bind:1,pure:1},0,'Slimes','Soap makers pay well for it.'],
 slimeh:['Slime Heart','core',['#f0ffd0','#8ae05a','#2f7a3a'],{wake:2,bind:2},1,'Slimes','It beats, a little.'],
 /* what is left of an element */
 mfire:['Cinder Mote','mote',['#fff2a4','#ff8a30','#b83218'],{warm:2},1,'Creatures of fire','It will light a candle, and forget to stop.'],
 mice:['Rime Mote','mote',['#ffffff','#90e0f8','#3f86b8'],{cold:2},1,'Creatures of ice','Winter, about a thimble of it.'],
 mwater:['Brine Mote','mote',['#d0f0ff','#4a98e8','#1f4a96'],{pure:2},1,'Creatures of water','One drop of the sea that wandered off.'],
 mthunder:['Storm Mote','mote',['#fffbd0','#f8d838','#a07a10'],{wake:2,glow:1},1,'Creatures of storm','Your hair stands up when you hold it.'],
 mwind:['Gale Mote','mote',['#f0fff8','#90e8c8','#3a9078'],{airy:2},1,'Creatures of wind','Tie it down.'],
 mearth:['Stone Mote','mote',['#f0d8b0','#b88a50','#5f4020'],{hard:2},1,'Creatures of earth','Small, and as heavy as a horseshoe.'],
 mlight:['Dawn Mote','mote',['#ffffff','#fff0a0','#d0a840'],{glow:2,mend:1},1,'Creatures of light','It is always early morning around it.'],
 mdark:['Dusk Mote','mote',['#c8a8f0','#6a40a8','#2c1650'],{dusk:2,bane:1},1,'Creatures of the dark','It eats the light of one candle.'],
 /* what grows or lies in many lands */
 yarrow:['Yarrow','umbel',['#ffffff','#f4e8f0','#c8a8c0'],{mend:1,pure:1},0,'Meadows and woods','Soldiers’ herb. It stops a cut from bleeding.'],
 flax:['Wild Flax','flower',['#d8e8ff','#6f9af0','#3a58b0'],{bind:1,supple:1},0,'Meadows and steppes','Every rope starts as a blue flower.'],
 mint:['Water Mint','leaf',['#d0ffe0','#58c890','#207050'],{wake:1,cold:1},0,'Meadows and woods','Step on it, and you’re awake.'],
 resin:['Pine Resin','gum',['#ffe8a0','#d88830','#7a4014'],{bind:1,glow:1},0,'Woods','It gets on your hands, and stays there until spring.'],
 lemongrass:['Lemongrass','spike',['#f0ffb0','#a8d050','#5a8028'],{wake:1,pure:1},0,'Jungles','Tie a knot in it before it goes in the pot.'],
 redcapm:['Redcap Mushroom','shroom',['#ff9f8c','#dc403c','#7c1b30'],{bane:1,dusk:1},0,'Woods and jungles','Pretty. Don’t.'],
 wormwood:['Wormwood','leaf',['#dce8d0','#a0b890','#5f7858'],{pure:1,bane:1},0,'Steppes and savannas','The bitterest thing that grows.'],
 lichen:['Frost Lichen','lichen',['#f0fcff','#a8d0d8','#5a8a9a'],{cold:1,bind:1},0,'Snow and tundra','It grows as wide as a thumbnail in a hundred years.'],
 pear:['Prickly Pear','cactus',['#ffb0c0','#e0486c','#8a1f40'],{mend:1,cold:1},0,'Deserts','Peel it first. Everyone learns this once.'],
 liana:['Cup Vine','leaf',['#c8f090','#62b24a','#2b693b'],{supple:1,bind:1},0,'Jungles','Tie it wet. It pulls tight as it dries.'],
 gum:['Acacia Gum','gum',['#fff0b0','#e8a840','#8a5418'],{bind:1,warm:1},0,'Savannas','Golden tears on the bark.'],
 poppy:['Arctic Poppy','flower',['#fffbd0','#f8dc60','#b89020'],{wake:1,cold:1},0,'Snow and tundra','It turns all day to look at the sun.'],
 reed:['Marsh Reed','reedm',['#e8c890','#9a6a3a','#5a3a20'],{supple:1,airy:1},0,'The water’s edge','Hollow, light, and it whistles.'],
 seaholly:['Sea Holly','flower',['#d0e8ff','#6a98d8','#34548a'],{keen:1,pure:1},0,'Beaches','Blue thorns that grow in plain sand.'],
 moonwort:['Moonwort','star',['#ffffff','#b8c8ff','#6a78c8'],{glow:2,wake:1},1,'Anywhere, but only at night','It opens when the last lamp goes out.'],
 iron:['Iron Ore','ore',['#f0c0a0','#b0664a','#5f3028'],{hard:1,keen:1},0,'The foot of cliffs','Heavy, red, and everywhere, if you look down.'],
 salt:['Rock Salt','salt',['#ffffff','#f0dce0','#b89aa8'],{pure:1,hard:1},0,'Deserts and beaches','Wars were fought over less of it.'],
 sulphur:['Sulphur','ore',['#ffffa0','#e8d830','#8a7a14'],{warm:2,bane:1},1,'Volcanoes','You’ll smell it before you see it.'],
 /* the specialties of ten lands: two plants and one thing from the ground */
 sampaguita:['Sampaguita','star',['#ffffff','#fff8e0','#c8c8a0'],{mend:2,airy:1},2,'SE','They string it into garlands and sell it at the gates.'],
 siling:['Siling Labuyo','bush',['#ffb090','#e83020','#8a1414'],{warm:2,wake:1},2,'SE','The small ones are the worst.'],
 nacre:['Mother-of-Pearl','shell',['#ffffff','#e8d8e8','#90a0c0'],{hard:2,glow:2},2,'SE','Window panes were made of it, before glass came.'],
 ginseng:['Ginseng','root',['#fff0c8','#d8b070','#8a5f30'],{wake:2,mend:2},2,'EA','A root with arms and legs. The best ones look like someone.'],
 lingzhi:['Lingzhi','shroom',['#ffb080','#b04a28','#5a1c14'],{pure:2,mend:1},2,'EA','The mushroom of long life. It tastes of wood.'],
 jade:['Jade','ore',['#d8ffd8','#6ac088','#2a6a4a'],{hard:2,pure:2},2,'EA','Cool in summer, warm in winter, they say.'],
 turmeric:['Turmeric','root',['#ffe080','#f0a020','#9a5a10'],{pure:2,warm:1},2,'SA','Everything it touches stays yellow.'],
 cardamom:['Cardamom','bush',['#e8ffc0','#98c860','#4a7830'],{wake:2,airy:1},2,'SA','Three pods, and the whole house knows.'],
 wootz:['Wootz Ore','ore',['#f0f4ff','#8a98b0','#3a4460'],{keen:2,hard:2},2,'SA','Steel with rivers in it. Smiths came from Damascus to buy it.'],
 saffron:['Saffron','flower',['#e0b0ff','#9a50d0','#4f2080'],{glow:2,warm:1},2,'ME','Three red threads in each flower. Pick before sunrise.'],
 incense:['Frankincense','gum',['#fffff0','#f0e0b0','#a89060'],{bind:2,pure:2},2,'ME','Cut the bark, wait two weeks, and gather the tears.'],
 lapis:['Lapis Lazuli','ore',['#a0b8ff','#2f50c0','#182860'],{hard:2,dusk:2},2,'ME','A piece of the night sky, with the stars still in it.'],
 baobab:['Baobab Fruit','fruit',['#fff8d8','#c8b878','#6a5c34'],{mend:2,wake:1},2,'AF','Shake it. If it rattles, it’s ripe.'],
 devilclaw:['Devil’s Claw','root',['#e0a0a0','#9a4a50','#4a1c28'],{keen:2,bane:1},2,'AF','The seed pod has hooks. The root is for old knees.'],
 gold:['River Gold','ore',['#fff8c0','#f8c830','#9a6a10'],{supple:2,glow:2},2,'AF','Panned at dawn, weighed against a little brass bird.'],
 cloudberry:['Cloudberry','bush',['#ffe8a0','#f8a030','#a85a10'],{mend:2,cold:1},2,'NE','Nobody will tell you where theirs grow.'],
 chaga:['Chaga','barkm',['#f0a860','#8a4a24','#2a1814'],{warm:2,dusk:1},2,'NE','A black lump on a birch. Inside, it’s like embers.'],
 amber:['Amber','crystal',['#fff0a0','#f0a028','#8a4a10'],{glow:2,bind:2},2,'NE','There’s a gnat in it, forty million years old.'],
 foxglove:['Foxglove','spike',['#ffd0f0','#d860b0','#7a2068'],{bane:2,wake:2},2,'WE','One leaf helps a tired heart. Two leaves stop it.'],
 mandrake:['Mandrake','root',['#e8d0b0','#9a7850','#4f3824'],{dusk:2,mend:1},2,'WE','Cover your ears when you pull.'],
 tin:['Stream Tin','ore',['#ffffff','#c0c8d0','#6a7480'],{bind:2,supple:1},2,'WE','Without it, bronze is only copper with ambitions.'],
 dittany:['Dittany','leaf',['#f0fff0','#a8d8b0','#5a8a70'],{mend:2,keen:1},2,'MD','Wounded goats go looking for it on the cliffs.'],
 laurel:['Laurel','bush',['#d8f0a0','#5a8a34','#2a4a20'],{pure:2,glow:1},2,'MD','For winners, and for soup.'],
 copper:['Island Copper','ore',['#ffd0a0','#e07a40','#7a3418'],{supple:2,warm:1},2,'MD','The metal has the name of the island, or the island has the name of the metal.'],
 cinchona:['Cinchona Bark','barkm',['#ffc090','#b0603a','#5a281c'],{pure:2,cold:1},2,'AM','It breaks a fever. It is also very, very bitter.'],
 cacao:['Cacao','fruit',['#ffd080','#c06a28','#5a2814'],{wake:2,warm:1},2,'AM','They used the beans as money, and drank their savings.'],
 obsidian:['Obsidian','crystal',['#c0b0d8','#3c3450','#14101c'],{keen:2,dusk:1},2,'AM','Volcano glass. Nothing made by hand is sharper.'],
 kava:['Kava','root',['#e8e0c0','#a89868','#5a4c30'],{cold:2,dusk:1},2,'OC','Your tongue goes numb first. Then your worries.'],
 kawakawa:['Kawakawa','leaf',['#c8f0a0','#4f9a50','#205030'],{mend:2,pure:1},2,'OC','Take the leaves with holes. The caterpillars know which are best.'],
 opal:['Opal','crystal',['#ffffff','#a0e8e0','#c870b0'],{glow:2,hard:1},2,'OC','Turn it. No, slower.']};
for(const k in CRM){const[name,pic,cols,v,rar,from,say]=CRM[k];CRM[k]={id:k,name,pic,cols,v,rar,from,say,land:''}}

/* a trophy from each great, legendary or fabled creature: one more reason to face it. Its virtues follow what the creature is */
const CRTR={amaru:'Amaru Plume',ammit:'Ammit’s Tooth',abyssangler:'Abyss Lure',anansi:'Anansi’s Thread',babayaga:'Chip of the Mortar',bakunawa:'Bakunawa Fin',basilisk:'Basilisk Eye',befana:'Befana’s Broom Twig',bennu:'Bennu Ash',bulgasari:'Half-Eaten Iron',chimera:'Chimera Mane',chipfalamfula:'River-Shutter Scale',coralwyrm:'Coral Spine',cragtroll:'Crag Troll Tusk',crystalgolem:'Crystal Heart',cupid:'Bent Arrowhead',dedmoroz:'Splinter of the Frost Staff',dragon:'Dragon’s Heart Scale',druk:'Thunder Jewel Chip',eastbunny:'Painted Eggshell',emela:'Emela-ntouka Horn',fatherxmas:'Sleigh Bell',fenrirwhelp:'Broken Fetter Link',firebird:'Firebird Down',garuda:'Golden Pinion',gashadokuro:'Giant Finger Bone',golemprague:'Word-Marked Clay',grootslang:'Grootslang Diamond',hokioi:'Hōkioi Talon',hydra:'Hydra Fang',ifrit:'Smokeless Ember',ijapa:'Cracked Shell Piece',inkanyamba:'Storm Mane',jackfrost:'Window Frost',jaderabbit:'Moon Pestle Dust',kimquy:'Golden Claw',koschei:'Needle’s Eye',kraken:'Kraken Beak',krampus:'Krampus Chain',lamassu:'Winged Bull Chip',lavagolem:'Cooling Heart',leviathan:'Leviathan Rib',lich:'Lich’s Ring',maelstrom:'Still Water',manticore:'Manticore Quill',mapinguari:'Mapinguari Claw',melusine:'Mélusine’s Comb',minokawa:'Minokawa Steel Feather',mokelembembe:'River-Stopper Hide',naga:'Naga Pearl',nessie:'Loch Scale',nian:'Nian Horn',nuckelavee:'Nuckelavee Sinew',obsidiandrake:'Glass Fang',ogopogo:'Lake Serpent Fin',papabois:'Papa Bois’s Horn',paulbunyan:'Axe Splinter',pegasus:'Pegasus Feather',qilin:'Qilin Scale',rakshasa:'Rakshasa Claw',rotwood:'Rotwood Heart',sandman:'Pinch of Sleep',serpent:'Sea Serpent Crest',shahmaran:'Shahmaran’s Bead',simurgh:'Simurgh Feather',sirenqueen:'Siren’s Last Note',skyroc:'Roc Down',sphinx:'Unasked Riddle',sunbird:'Sunlit Plume',taniwha:'Taniwha Tooth',tarasque:'Tarasque Spike',thuongluong:'Thuong Luong Crest',tidewyrm:'Tide Wyrm Fin',titan:'Ogre King’s Tooth',toothfairy:'Silver Coin',turul:'Turul Feather',umibozu:'Black Foam',unicorn:'Shed Unicorn Horn',wraithlord:'Point of a Cold Crown',yeti:'Yeti Fur',zaratan:'Island Moss'};
/* the picture of a trophy, by what its name says it is */
const CRLOOK=[[/feather|plume|pinion|down$|quill/i,'feather'],[/tooth|fang|tusk/i,'fang'],[/horn$/i,'horn'],[/scale/i,'scale'],[/fin$|crest|spine|spike/i,'fin'],[/pearl|lure/i,'pearl'],[/diamond|eye$|jewel|bead|crystal/i,'gem'],[/bone|rib$/i,'bone'],[/claw|talon|beak/i,'talon'],[/ring$|crown/i,'ring'],[/bell/i,'bell'],[/coin/i,'coin'],[/chain|fetter/i,'chain'],[/comb/i,'comb'],[/needle/i,'needle'],[/egg/i,'egg'],[/heart|ember/i,'core'],[/thread|sinew|mane/i,'thread'],[/fur|hide/i,'pelt'],[/dust|sleep|ash/i,'dust'],[/twig|splinter|arrowhead/i,'stick'],[/clay|chip|iron|piece/i,'chunk'],[/moss/i,'lichen'],[/water|foam|frost|note|riddle/i,'breath']];
/* what each type of monster leaves: [often, seldom, the picture of its trophy, colours] */
const CRTYPE={Be:['pelt','fang','fang',['#fff0d0','#d8a050','#6a3a1a']],Dr:['dscale','dblood','scale',['#ffe0a0','#d85a30','#6a1a20']],Un:['bone','gdust','bone',['#e0ffe8','#90b8a0','#3a5a50']],Sp:['thread','breath','breath',['#f0f0ff','#a0a0f0','#4a48a0']],Fe:['feydust','ribbon','trinketm',['#fff8d0','#f0c050','#8a5a18']],Gi:['ghair','knuckle','knuckle',['#fff0e0','#d89868','#6a3a24']],Go:['lclay','core','core',['#f0ffff','#70c0d8','#2a5a78']],Pl:['wbark','sap','bark',['#d8f0a0','#6a9a40','#2a4a1c']],In:['chitin','sting','thread',['#fff0c0','#e0b050','#7a4a18']],Se:['sscale','cpearl','shell',['#e0fff8','#50c0b0','#1c5a60']],Bi:['plume','talon','feather',['#fff8d0','#f0a838','#a0401c']],Fo:['rag','buckle','trinketm',['#f0e0ff','#a878d8','#4a2a78']],De:['dhorn','bile','horn',['#ffc0a0','#c03a30','#4a1018']],Sl:['slime','slimeh','jelly',['#ffffff','#e0e8a0','#7a8a30']]};
const CRMOTE={fire:'mfire',ice:'mice',water:'mwater',thunder:'mthunder',wind:'mwind',earth:'mearth',light:'mlight',dark:'mdark'},CRELV={fire:'warm',ice:'cold',water:'pure',thunder:'wake',wind:'airy',earth:'hard',light:'glow',dark:'dusk'};

/* ---------- lands ---------- what grows in each of the ten lore regions: two plants, one thing from the ground */
const CRLAND={SE:['sampaguita','siling','nacre'],EA:['ginseng','lingzhi','jade'],SA:['turmeric','cardamom','wootz'],ME:['saffron','incense','lapis'],AF:['baobab','devilclaw','gold'],NE:['cloudberry','chaga','amber'],WE:['foxglove','mandrake','tin'],MD:['dittany','laurel','copper'],AM:['cinchona','cacao','obsidian'],OC:['kava','kawakawa','opal']};
for(const r in CRLAND)for(const k of CRLAND[r]){CRM[k].land=r;CRM[k].from=REGIONS[r]}
/* what grows everywhere, by biome: 0 meadow, 1 deepwood, 2 steppe, 3 snow, 4 desert, 5 jungle, 6 savanna, 7 tundra */
const CRWILD=[['yarrow','flax','mint','yarrow','flax'],['yarrow','redcapm','resin','resin','mint'],['wormwood','flax','iron'],['lichen','poppy','iron'],['pear','pear','salt'],['liana','lemongrass','redcapm'],['gum','wormwood','gum'],['lichen','poppy','lichen']];

/* ---------- alchemy ---------- id: [level, [virtue, how many, how strong at least]...]. Each asks for a different set of virtues */
const CRBREW={
 antidote:[1,['pure',1,1],['mend',1,1]],red:[1,['mend',2,1],['bind',1,1]],oil:[1,['glow',1,1],['bind',1,1]],blue:[3,['wake',2,1],['cold',1,1]],ember:[4,['warm',2,1],['keen',1,1]],
 viper:[5,['bane',2,1],['bind',1,1]],ink:[5,['dusk',2,1],['bind',1,1]],stone:[6,['hard',2,1],['bind',1,1],['mend',1,1]],swift:[6,['airy',2,1],['wake',1,1]],lure:[8,['supple',2,1],['mend',1,1],['bane',1,1]],
 flame:[9,['warm',2,2],['bind',1,1]],rime:[9,['cold',2,2],['bind',1,1]],smoke:[10,['dusk',1,1],['airy',2,1]],salts:[10,['pure',2,1],['hard',1,1]],hawk:[12,['keen',1,2],['glow',1,1],['airy',1,1]],
 dawn:[14,['glow',2,2],['pure',1,1]],luck:[14,['glow',1,1],['mend',1,1],['airy',1,1]],green:[15,['mend',2,2],['wake',1,1],['pure',1,1]],charm:[18,['glow',2,2],['hard',1,2],['airy',1,1]],elixir:[28,['mend',2,2],['wake',2,2],['pure',1,2],['glow',1,2]]};
/* goods that only alchemy makes: no stall sells them. [name, worth in remedies, what it does, made] */
Object.assign(MKI,{
 green:['Green vial',3,'Restores 70% HP at once. Then no vial for 25 seconds.',1],elixir:['Elixir of the Road',8,'Restores all HP, mana and stamina. Then no vial for 25 seconds.',1],
 stone:['Stoneskin draught',1.8,'DEF and MDEF +25% for 2 minutes.',1],swift:['Swallow tonic',1.8,'SPD +12% and evasion +6% for 2 minutes.',1],hawk:['Hawk-eye drops',2.4,'Critical chance +8% for 2 minutes.',1],
 luck:['Clover tea',2.6,'Monsters leave more behind for 5 minutes.',1],salts:['Warding salts',2,'Ailment resistance +50% for 3 minutes.',1],
 viper:['Viper coating',1.6,'Weapon attacks may poison for 90 seconds.',1],flame:['Ember coating',2.2,'Weapon attacks add fire and may burn for 90 seconds.',1],rime:['Rime coating',2.2,'Weapon attacks add ice and may slow for 90 seconds.',1],dawn:['Dawn coating',2.6,'Weapon attacks add light and hit critically more often for 90 seconds.',1],
 smoke:['Hush smoke',1.8,'Monsters near you lose sight of you.',1],lure:['Beast lure',1.8,'Calls four monsters of this land to you.',1]});
/* what a good that lasts adds while it lasts (craft.js reads it through M): [seconds, colour, bonuses, words] */
const CRBUFF={stone:[120,'#c8b8a0',{def:.25,mdef:.25},'Stoneskin'],swift:[120,'#a8f0e0',{spd:.12,eva:.06},'Swallow-light'],hawk:[120,'#ffe27a',{crit:.08},'Hawk-eyed'],luck:[300,'#a8e080',{drops:.4},'Lucky'],salts:[180,'#e8f4ff',{ailRes:.5},'Warded']};
const CRCOAT={viper:['#9be04a',{ails:[['poison',.3]]},'Coated with venom'],flame:['#ff9c30',{el3:'fire',ails:[['burn',.2]]},'Coated with embers'],rime:['#90e0f8',{el3:'ice',ails:[['slow',.25]]},'Coated with rime'],dawn:['#fff0a0',{el3:'light',crit:.06},'Coated with dawn']};

/* ---------- smithing ---------- what each kind of thing is made of. A name can ask for more (CRNAME), an arm of the world for something of its land */
const CRSMITH={sword:['hard','keen','bind'],axe:['hard','keen','supple'],spear:['keen','supple','bind'],dagger:['keen','hard','supple'],bow:['supple','airy','bind'],staff:['mend','wake','bind'],whip:['supple','bind','keen'],fist:['hard','supple','bind'],hammer:['hard','bind','warm'],gun:['hard','warm','bind']};
const CRNAME=[[/flame|fire|ember/i,'warm'],[/frost|ice/i,'cold'],[/thunder|storm/i,'wake'],[/tide|sea|trident/i,'pure'],[/viper|venom|assassin/i,'bane'],[/wind|swift|light /i,'airy'],[/blood|grave|shadow|night/i,'dusk'],[/holy|crystal|golden|sage|rune|blessed|glow/i,'glow'],[/thorn|needle|claw|hunter/i,'keen'],[/lucky|heart|prayer/i,'mend']];
/* armor and trinkets are made of what they give */
const CRGIVE={def:'hard',mdef:'pure',hp:'mend',mag:'glow',mp:'wake',atk:'keen',crit:'keen',eva:'airy',spd:'airy',st:'bind',drops:'glow',ailRes:'pure',heal:'mend',pet:'supple',summon:'wake',lum:'glow',regen:'mend',counter:'keen',shop:'glow',reveal:'glow'};
