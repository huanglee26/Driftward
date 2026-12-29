'use strict';
/* The Arms of Legend: a hundred weapons from the tales of the whole world. The lore divides the world into ten regions (notes/LORE.md, 6.5);
   each region has one weapon of every type, so no land's tales count for more than another's. Each weapon has an effect of its own: a buff,
   a debuff, damage over time or healing. Loaded after sets.js, before combat.js. Names start with lg.
   Tales are real ones. Weapons that belong to a god of a living faith are left out, and so are the lore's secret relics. */
const LGREG={sea:'Southeast Asia',eas:'East Asia',sas:'South Asia',mea:'the Middle East and Central Asia',afr:'Africa',nee:'Northern and Eastern Europe',weu:'Western Europe',med:'the Mediterranean',ame:'the Americas',oce:'Oceania and the Pacific'};
/* id, type, region, name, the tale, element, effect (when:what), small extras, shape, colours [metal, fittings, wood or grip, gem] */
const LGROWS=[
 ['w_heavenswill','sword','sea','Heaven’s Will','Lê Lợi’s sword, lent by the golden turtle Kim Quy and given back to the lake.','light','nth6:ward',{},'jian',['#e8dca0','#d8b04a','#2f6a4a','#7ff0c0']],
 ['w_moye','sword','eas','Moye','Moye gave her hair to the furnace so that the steel would melt.','','nth5:regen',{spd:.08},'jian',['#cfd8e4','#b03a4a','#2e2a3a','#ff8a8a']],
 ['w_chandrahasa','sword','sas','Chandrahasa','The sword of Ravana, bright and curved like the moon.','dark','chance10:sleep',{},'scimitar',['#d8dcf8','#c9a25a','#5a3a7a','#b79cff']],
 ['w_emerald','sword','mea','Emerald Shamshir','Nothing else could wound the horned demon Fulad-zereh.','','nth4:sunder',{},'scimitar',['#a8e8c0','#d8b04a','#2a5a4a','#3fd08a']],
 ['w_sundiata','sword','afr','Sundiata’s Sword','The lion prince of Mali could not walk as a child. Then he stood up.','','kill:might',{},'broad',['#d8c8a8','#e0a838','#7a3a24','#ffb84a']],
 ['w_tyrfing','sword','nee','Tyrfing','Dwarfs forged it against their will, and cursed it to kill whenever it is drawn.','dark','chance20:curse',{},'broad',['#9aa0c8','#5a4a8a','#2a2438','#b48cff']],
 ['w_durendal'],
 ['w_harpe','sword','med','Harpe of Perseus','It took the Gorgon’s head. Do not look at the blade too long.','','nth7:freeze',{},'harpe',['#dfe6ee','#f0bf3a','#3a5a8a','#8fdcf4']],
 ['w_blackbeard','sword','ame','Blackbeard’s Cutlass','He tied burning fuses into his beard so that ships gave up at once.','fire','crit:burn',{crit:.1},'cutlass',['#a8b0b8','#c98a43','#2a2430','#ff8a4a']],
 ['w_nanaue','sword','oce','Nanaue’s Jaw','The shark man of Hawaii hid a second mouth between his shoulders.','water','chance15:bite',{},'sawtooth',['#f0ece0',,'#8a5a3a']],

 ['w_thachsanh','axe','sea','Thạch Sanh’s Axe','A poor woodcutter killed the great python of the temple with it.','','chance18:poison',{},'axe',['#b8c8a0','#7a9a4a','#7a5234']],
 ['w_kintaro','axe','eas','Kintarō’s Axe','The golden boy of Mount Ashigara wrestled bears before breakfast.','','nth4:might',{},'axe',['#f0c84a','#c03a3a','#8a4a2a']],
 ['w_kumbha','axe','sas','Kumbhakarna’s Cleaver','The giant slept for six months at a time and always woke hungry.','','chance10:sleep2',{},'cleaver',['#b8a8c8','#8a5a9a','#4a3444']],
 ['w_mightheroes','axe','mea','Might of Heroes','Gilgamesh had it cast before he walked into the Cedar Forest.','','kill:haste',{},'axe2',['#d09a50','#8a5a34','#5a3a28','#6fc4d8']],
 ['w_sasabonsam','axe','afr','Sasabonsam’s Hook','It hangs from the tallest trees of the Ashanti forest by feet of iron hooks.','dark','crit:bleed',{crit:.1},'hook',['#8a94a2','#a83a3a','#3a2a2a']],
 ['w_rimmugyg','axe','nee','Rimmugýgr','The axe of Skarphéðinn. Its name means the ogress of war.','ice','nth5:fear',{},'beard',['#a8bcd0','#6a7a9a','#5a4a44']],
 ['w_greenknight','axe','weu','Green Knight’s Axe','He lost his head to it, picked the head up and rode away.','','fall:revive',{},'axe',['#6fc07a','#d8b04a','#2f5a3a','#c8ffa0']],
 ['w_labrys','axe','med','Labrys of Minos','The double axe of Crete, from the halls where the Minotaur walks.','','nth6:stun',{},'labrys',['#d8a85a','#a83a4a','#6a3a2a','#ffe27a']],
 ['w_bunyan'],
 ['w_rata','axe','oce','Rata’s Adze','Rata felled a tree without asking. Overnight the forest stood it up again.','earth','kill:heal',{},'adze',['#5a9a7a','#e0c890','#8a5a34']],

 ['w_handiong','spear','sea','Handiong’s Spear','Handiong cleared the land of Ibalong of its monsters, one after another.','','crit:haste',{crit:.1,dmg:-.2},'leaf',['#c4ced9','#d8b04a','#7a4a2a']],
 ['w_tonbokiri','spear','eas','Tonbokiri','A dragonfly landed on its edge and fell in two.','','nth4:bleed',{},'yari',['#dfe8f0','#c03a3a','#2a2430']],
 ['w_karna','spear','sas','Karna’s Dart','Karna could throw it only once. He saved it for one man, and lost it on another.','light','nth9:sunder',{},'yari',['#f4d070','#e8823a','#5a3a5a']],
 ['w_antarah','spear','mea','Antarah’s Lance','Antarah was born a slave. He became a knight and the poet of the desert.','','low:might',{},'leaf',['#d8c8a0','#2f6a6a','#4a3a34']],
 ['w_lwanda','spear','afr','Lwanda Magere’s Bane','His body was stone. A spear through his shadow brought him down.','dark','nth8:curse',{},'iklwa',['#7a7a90','#c9a25a','#3a2a34']],
 ['w_dobrynya','spear','nee','Dobrynya’s Lance','He fought the dragon for three days, and then for three hours more.','','nth10:regen',{},'spear',['#c8d0dc','#c03a3a','#8a6a48']],
 ['w_gaebulg'],
 ['w_achilles','spear','med','Spear of Achilles','Only its own rust could heal the wound it made.','','nth3:heal',{},'leaf',['#d8a85a','#c9a25a','#6a4a34']],
 ['w_popoca','spear','ame','Popocatépetl’s Torch','The warrior stands guard with a torch beside his sleeping princess. Both are mountains now.','fire','nth6:burn',{dmg:-.2},'torch',['#ff9a4a','#6a5a54','#5a4034','#ffe27a']],
 ['w_hatupatu','spear','oce','Hatupatu’s Taiaha','Chased by the bird woman, Hatupatu asked a rock to open, and it did.','wind','roll:blind',{},'taiaha',['#a9763f','#e84a3a','#8a5a34','#fff0dc']],

 ['w_gandring','dagger','sea','Keris Mpu Gandring','Its smith was killed with it before it was finished. He cursed it to kill seven.','dark','nth7:curse',{},'kris',['#8a8aa8','#c9a25a','#4a2a34']],
 ['w_fishbelly','dagger','eas','Fish-Belly Dagger','It reached a king inside a cooked fish.','','swap:edge',{},'dagger',['#dfe8e4','#6a9ab0','#3a4a5a']],
 ['w_nagafang','dagger','sas','Naga’s Fang','The serpent people guard the treasures under the earth, and their manners.','','crit:poison',{crit:.08},'fang',['#d8f0a0','#3f8a5a','#2f4a3a']],
 ['w_alamut','dagger','mea','Dagger of Alamut','The Old Man of the Mountain needed no army. He left this on a pillow.','','roll:silence',{},'scimdag',['#c4ccd8','#d8b04a','#7a2a34']],
 ['w_liongo','dagger','afr','Liongo’s Needle','Only a copper needle could kill Liongo, the poet hero of the Swahili coast.','','crit:sunder',{crit:.1},'needle',['#e08a50','#c9a25a','#5a3a2a']],
 ['w_koschei','dagger','nee','Koschei’s Needle','His death is in a needle, in an egg, in a duck, in a hare.','','kill:regen',{},'needle',['#d8dce8','#8fd0a0','#4a4a5a','#c8ffa0']],
 ['w_carnwennan'],
 ['w_medea','dagger','med','Medea’s Knife','With it, a cauldron and some herbs, the witch Medea made an old ram young.','','nth8:heal',{},'dagger',['#c8a8d8','#5aa862','#5a2a4a']],
 ['w_bowie','dagger','ame','The Forgotten Bowie','Its smith lost the memory of how he made it. Nobody has managed since.','','nth5:bleed',{},'bowie',['#c4ced9','#c98a43','#4a3028']],
 ['w_jawbone','dagger','oce','Māui’s Jawbone','His grandmother’s jawbone. With it Māui beat the sun until it slowed down.','light','nth4:slow',{},'jaw',['#f0e8d0','#c9a25a','#a85a34']],

 ['w_sangkuriang','bow','sea','Sangkuriang’s Bow','The hunter of Java kicked over his boat, and it became a mountain.','earth','crit:stun',{crit:.1},'bow',[,'#d8b04a','#6a4030']],
 ['w_tensuns'],
 ['w_gandiva','bow','sas','Gandiva','The bow of Arjuna. Armies lost heart at the sound of its string.','','nth4:silence',{},'recurve',[,'#ffd24a','#a83a6a']],
 ['w_arash','bow','mea','Arash’s Bow','Arash put his life into one arrow, and where it fell Iran began.','light','low:regen',{dmg:.05},'recurve',[,'#7fd8c0','#3a5a8a']],
 ['w_abatwa','bow','afr','Bow of the Abatwa','They ride on ants and hide under a blade of grass. You only notice the arrow.','','nth3:poison',{spd:.12},'bow',[,'#a8dc4e','#8a6a3a']],
 ['w_joukah','bow','nee','Joukahainen’s Crossbow','He waited by the rapids with it, all for one old singer.','ice','chance20:slow',{},'crossbow',['#a8bcd0','#6ab8ea','#5a4a44']],
 ['w_robin','bow','weu','Robin Hood’s Longbow','He took from the rich, and the poor never said where he slept.','','crit:bite',{lum:.3},'longbow',[,'#5aa862','#8a5a34']],
 ['w_odysseus','bow','med','Bow of Odysseus','A hundred men tried to string it. The beggar at the door did.','','nth8:might',{},'recurve',[,'#e8d8b0','#4a3a5a']],
 ['w_curupira','bow','ame','Curupira’s Bow','His feet point backwards, so hunters follow him the wrong way.','','chance12:charm',{},'bow',[,'#ff7a3a','#3f8a4a']],
 ['w_pikoi','bow','oce','Pikoi’s Bow','The rat shooter of Hawaii strung his catch on one arrow, by the whiskers.','','nth7:haste',{pierce:1},'longbow',[,'#fff0dc','#a85a34']],

 ['w_antinganting','gun','sea','Anting-Anting Musket','An amulet hangs from its barrel. Bullets forget who carries it.','','hurt:ward',{},'w_musket',['#8a949f','#f0c84a','#6a3a2a']],
 ['w_wakasa','gun','eas','Wakasa’s Matchlock','The smith of Tanegashima learned its secret, and his daughter Wakasa paid for it.','fire','nth4:burn',{},'matchlock',['#59657a','#c03a3a','#8a4a2a','#ff8a4a']],
 ['w_zamzama','gun','sas','Zamzama’s Daughter','Who holds the great gun Zamzama, people said, holds the Punjab.','','nth5:sunder',{},'blunder',['#d8a85a','#c9a25a','#7a3a2a']],
 ['w_koroglu','gun','mea','Köroğlu’s Rifle','The bandit poet cursed the day it was invented, and learned to shoot anyway.','','swap:regen',{},'w_jezail',['#8a949f','#4fa8c8','#6a4a34']],
 ['w_lightbird','gun','afr','Lightning Bird’s Gun','Where the impundulu strikes, it leaves an egg in the ground. This was dug up beside one.','thunder','chance12:stun',{},'w_rifle',['#6a6a8a','#ffe04a','#4a3a34','#ffe04a']],
 ['w_munch','gun','nee','Munchausen’s Musket','The Baron shot a stag with a cherry stone. A tree grew between its horns.','','crit:heal',{crit:.12},'w_musket',['#9aa4b0','#e84a5a','#8a5a34']],
 ['w_freeshooter'],
 ['w_tempranillo','gun','med','El Tempranillo’s Blunderbuss','The king ruled Spain. The bandit ruled the mountains.','','chance15:blind',{lum:.3},'blunder',['#b4a88f','#c9a25a','#5a3428']],
 ['w_pecosbill','gun','ame','Pecos Bill’s Six-Shooter','He shot the stars out of the sky, all but one.','','swap:haste',{},'w_revolver',['#c4ced9','#f0c84a','#f0e8d8','#8fdcf4']],
 ['w_nedkelly','gun','oce','Ned Kelly’s Rifle','The bushranger beat his armour out of iron ploughs.','','low:guard',{},'w_rifle',['#4a525c','#8a949f','#6a4430','#59657a']],

 ['w_makiling','staff','sea','Maria Makiling’s Branch','The lady of the mountain lends freely. She only wants it back.','','nth5:heal',{},'branch',[,'#8fd06a','#7a5234','#fff0a0']],
 ['w_ruyi','staff','eas','The Monkey King’s Staff','It held up the sea until Sun Wukong asked for something heavier.','','crit:might',{crit:.12,dmg:-.25},'ruyi',['#c03a3a','#ffd24a','#c03a3a','#ffd24a']],
 ['w_vetala','staff','sas','Vetala’s Riddle','It hangs upside down in a tree and asks King Vikram one more riddle.','dark','chance15:silence',{},'skull',['#e8e0d0','#8a5a9a','#3a2a34','#9af07a']],
 ['w_simurghplume','staff','mea','Simurgh’s Feather','Burn a little of it, and the bird that raised Zal will come.','light','hurt:regen',{},'plume',['#ffb04a','#d8b04a','#5a3a5a','#ff7ab0']],
 ['w_mwindo','staff','afr','Mwindo’s Scepter','Mwindo was born holding it. He went to the underworld and came home again.','','swap:ward',{},'tassel',['#f0ece0','#c9a25a','#6a4030','#ffffff']],
 ['w_vainam','staff','nee','Väinämöinen’s Song','He sang his young rival into a swamp, up to the chin.','water','crit:slow',{crit:.12},'kantele',['#e8d8b0','#c9a25a','#8a6a48','#8fdcf4']],
 ['w_merlin'],
 ['w_circe','staff','med','Circe’s Wand','One tap, and the sailors were pigs.','','nth8:charm',{},'staff',[,'#d8b04a','#6a3a6a','#ff9ad5']],
 ['w_papabois','staff','ame','Papa Bois’s Horn Staff','The old man of the woods in Trinidad blows his horn, and every animal knows where you are.','','nth10:swarm',{},'horns',['#e8d8b0','#5a8a3a','#5a4030']],
 ['w_ngatoro','staff','oce','Ngātoro’s Fire','Freezing on the mountain, he called for fire from his old home. It came under the sea.','fire','nth4:pool',{dmg:-.3},'torchstaff',['#ff8a4a','#e84a3a','#5a3a2a','#ffe27a']],

 ['w_buntotpagi','whip','sea','Buntot Pagi','No aswang comes near a house with a stingray’s tail by the door.','','nth4:ward',{},'',[,'#c8c0d8','#5a5470']],
 ['w_ninetails','whip','eas','Nine-Tail Lash','A fox earns a new tail for every hundred years, and a trick for every tail.','','crit:charm',{crit:.12},'',[,'#ffffff','#e8823a']],
 ['w_vasuki','whip','sas','Vasuki’s Coil','Gods and demons once churned the sea with this serpent as their rope.','','nth6:poison',{},'',[,'#d8f0a0','#2f8a6a']],
 ['w_zahhak','whip','mea','Serpents of Zahhak','They grew from the tyrant’s shoulders, and they were always hungry.','dark','nth4:bite',{},'',[,'#e84a5a','#3a3444']],
 ['w_inkanyamba','whip','afr','Inkanyamba’s Tail','The great serpent of Howick Falls travels as a storm.','wind','nth5:haste',{},'',[,'#d8f5e4','#4a8a9a']],
 ['w_gleipnir'],
 ['w_krampus','whip','weu','Krampus’s Birch','For everyone who was not good this year.','','nth3:mark',{},'',[,'#c03a3a','#6a4a34']],
 ['w_furies','whip','med','Scourge of the Furies','They never sleep, and they never forget a broken oath.','','swap:curse',{},'',[,'#b48cff','#7a1f34']],
 ['w_boitata','whip','ame','Boitatá’s Tail','The fire snake of Brazil guards the fields from those who would burn them.','fire','roll:burn',{dmg:-.25},'',[,'#ffe27a','#ff6a2a']],
 ['w_sinaeel','whip','oce','Sina’s Eel','Sina buried the eel that loved her, and the first coconut tree grew there.','water','nth9:regen',{},'',[,'#a8dc4e','#5a4a3a']],

 ['w_carpio','fist','sea','Bernardo Carpio’s Hands','He holds two mountains apart. When he moves, the earth shakes.','earth','nth8:stun',{},'stone',['#a08a70','#c9a25a','#5a4034']],
 ['w_ibaraki','fist','eas','Ibaraki’s Arm','A samurai cut it off. The oni came back in disguise to fetch it.','','kill:bite',{},'claw',['#d84a4a','#f0e8d0','#5a2a34']],
 ['w_yeti','fist','sas','Yeti’s Mitts','Climbers find its footprints above the last village.','ice','chance12:freeze',{},'fur',['#e8f4fa','#a8c8d8','#7a8a9a']],
 ['w_whitediv','fist','mea','Hands of the White Div','Rostam’s last labour. The demon’s blood gave a blind king his sight.','','nth9:heal',{},'claw',['#f0f0ea','#c03a4a','#5a5a6a']],
 ['w_anansihands','fist','afr','Anansi’s Eight Hands','A python, a leopard and a swarm of hornets: he paid it all for every story.','','nth6:swarm',{},'web',['#4a3a5a','#ffb84a','#2a2438']],
 ['w_beowulf','fist','nee','Beowulf’s Grip','The monster had no sword, so Beowulf put his down.','','nth7:might',{},'mail',['#aeb8c4','#c9a25a','#5a4a44']],
 ['w_golemhands','fist','weu','Hands of the Golem','Clay from the river of Prague, and one word to wake it.','earth','kill:ward',{},'stone',['#b88a60','#ffe27a','#6a4a34']],
 ['w_nemean'],
 ['w_mapinguari','fist','ame','Mapinguari’s Claws','The Amazon giant has one eye and a mouth in its belly. You smell it first.','','nth5:poison',{},'claw',['#8a5a3a','#d8e0a0','#4a3428']],
 ['w_menehune','fist','oce','Menehune’s Hands','The little builders of Hawaii finish in one night, or never.','','nth6:haste',{},'stone',['#7a8a6a','#e0c890','#5a4a34']],

 ['w_gatot','hammer','sea','Gatotkaca’s Mace','Muscles of wire and bones of iron, say the puppet masters of Java.','','swap:guard',{},'gada',['#e0b048','#c03a3a','#3a3a5a']],
 ['w_kozuchi','hammer','eas','The Lucky Mallet','One swing made Issun-bōshi, the one-inch boy, as tall as any man.','','nth5:might',{},'mallet',['#f0c84a','#c03a3a','#7a3a2a']],
 ['w_bhima','hammer','sas','Bhima’s Mace','He swore to break one enemy’s thigh with it, and thirteen years later he did.','','chance18:sunder',{},'gada',['#c8a060','#8a5a34','#5a3a2a']],
 ['w_oxmace','hammer','mea','Ox-Headed Mace','Kaveh’s smiths made it for Fereydun, who chained the serpent king.','','nth4:stun',{},'oxhead',['#8a94a2','#d8b04a','#5a4034','#ff6a4a']],
 ['w_ijapa','hammer','afr','Ijapa’s Shell','The tortoise fell from the sky and broke his shell. You can still see where it was mended.','earth','nth6:regen',{},'shell',['#7a9a5a','#d8c070','#6a4a34']],
 ['w_pestle'],
 ['w_dagda','hammer','weu','Club of the Dagda','One end killed nine men at a blow. The other end brought them back.','','nth4:heal',{},'club',['#8a6a40','#c9a25a','#6a4a30']],
 ['w_talos','hammer','med','Fist of Talos','The bronze giant walked around Crete three times a day and threw rocks at ships.','fire','crit:pool',{crit:.1,dmg:-.3},'w_drownbell',['#c98a50','#8a5a34','#5a4034','#ff8a4a']],
 ['w_johnhenry','hammer','ame','John Henry’s Hammer','He raced a steam drill through the mountain, and he won.','','nth7:edge',{},'sledge',['#6a7480','#8a94a2','#a9763f']],
 ['w_moai','hammer','oce','Moai Maul','The statues walked to the shore by themselves, say the old people of Rapa Nui.','earth','nth8:fear',{},'moai',['#8a8a80','#c03a3a','#6a5a4a']]];
/* the ten that were here before: their region, their effect and a different small extra */
const LGOLD={w_durendal:['weu','nth3:edge'],w_bunyan:['ame','nth3:guard'],w_gaebulg:['weu','chance15:mark'],w_carnwennan:['weu','roll:guard'],w_tensuns:['eas','nth5:pool'],w_freeshooter:['weu','crit:curse'],w_merlin:['weu','nth3:mana'],w_gleipnir:['nee','nth7:stun'],w_nemean:['med','hurt:guard'],w_pestle:['nee','nth6:curse']};
/* a hundred weapons of ten types: what each type needs to stand beside the other Unique weapons */
const LGBASE={sword:[40,0,.3],axe:[40,0,.25],spear:[39,0,.25],dagger:[36,0,.1],bow:[38,0,.55],gun:[40,0,0],staff:[11,27,.35],whip:[38,0,.55],fist:[39,0,.6],hammer:[38,0,.45]};

/* ---------- the effects ---------- [kind, what the player reads, what happens to the hero (h), the monster (f)] */
const LGDO={
 might:['buff','you deal 25% more damage for 5 seconds',()=>{hero.might=max(hero.mightT>0?hero.might:1,1.25);hero.mightT=max(hero.mightT||0,5)}],
 haste:['buff','you attack and move faster for 4 seconds',()=>{hero.haste=max(hero.haste||0,4)}],
 ward:['buff','a ward absorbs damage up to 12% of your HP',()=>{hero.ward=max(hero.wardT>0?hero.ward:0,maxHp()*.12);hero.wardT=max(hero.wardT||0,8)}],
 guard:['buff','you take 25% less damage for 5 seconds',()=>{hero.lgGuard=time+5}],
 edge:['buff','your next hit is certain to be critical',()=>{hero.edge=max(hero.edge||0,2.5)}],
 mana:['buff','you get back 6% of your mana',()=>addMp(maxMp()*.06)],
 heal:['heal','you heal 2.5% of your HP',()=>lgHeal(.025)],
 regen:['heal','you heal 6% of your HP over 5 seconds',()=>{hero.lgRegen=5}],
 bite:['heal','you heal half of the damage, up to 4% of your HP',(f,m,d)=>lgHeal(min(.04,d*.5/maxHp()))],
 revive:['heal','you stand up again with 30% HP, once every 60 seconds',()=>{}],
 slow:['debuff','slows the enemy',f=>ail(f,'slow',1)],freeze:['debuff','freezes the enemy',f=>ail(f,'freeze',1,1.3)],stun:['debuff','stuns the enemy',f=>ail(f,'stun',1,1)],
 sleep:['debuff','puts the enemy to sleep',f=>ail(f,'sleep',1,3)],sleep2:['debuff','puts the enemy to sleep, and everyone around it',f=>{for(const q of lgNear(f,46))ail(q,'sleep',1,2.5)}],
 blind:['debuff','blinds the enemy',f=>ail(f,'blind',1)],silence:['debuff','silences the enemy',f=>ail(f,'silence',1)],charm:['debuff','charms the enemy, so that it fights the others',f=>ail(f,'charm',1,3.5)],
 mark:['debuff','marks the enemy, which takes 30% more damage for 4 seconds',f=>{f.mark=max(f.mark||0,4)}],
 sunder:['debuff','strikes the shield with great force',f=>chipShield(f,maxShield(f.m)*.14)],
 fear:['debuff','drives enemies back and stops their attack',f=>{for(const q of lgNear(f,46)){const x=q.x-hero.x,y=q.y-hero.y,d=hypot(x,y)||1,k=q.m.tier>3?.4:1;q.kx=x/d*210*k;q.ky=y/d*210*k;if(q.wind>0&&q.m.area!=='boss'){q.wind=0;q.cd=max(q.cd,.8);zones=zones.filter(z=>z.s!==q)}}}],
 burn:['dot','sets the enemy on fire',(f,m)=>ail(f,'burn',max(1.2,m*1.3))],poison:['dot','poisons the enemy',(f,m)=>ail(f,'poison',max(1.3,m*1.4))],bleed:['dot','makes the enemy bleed',(f,m)=>ail(f,'bleed',max(1.3,m*1.4))],
 curse:['dot','curses the enemy, and the weaker it gets, the more that hurts',(f,m)=>ail(f,'curse',max(1.3,m*1.4))],
 swarm:['dot','hornets sting up to three enemies',(f,m)=>{for(const q of lgNear(f,80).slice(0,3)){ail(q,'poison',max(1,m));fx.push({k:'zap',x:f.x,y:f.y-10,x1:q.x,y1:q.y-8,t:0,l:.25,c:['#fff6d0','#ffb84a','#8a5a24'],s:floor(random()*999)})}}],
 pool:['dot','sets the ground on fire for 3 seconds',f=>{lgPools.push({x:f.x,y:f.y,t:0,n:.3});if(lgPools.length>5)lgPools.shift()}]};
const LGWHEN={nth:n=>'Every '+n+(n===3?'rd':'th')+' hit',chance:n=>'On '+n+'% of your hits',crit:()=>'Every critical hit',kill:()=>'Whenever you defeat an enemy',roll:()=>'The first hit after a roll',swap:()=>'The first hit after you switch weapons',low:()=>'Every hit while you are below 40% HP',hurt:()=>'When you are hurt',fall:()=>'When you would fall'};
const lgOf=W=>WEAP[W.base]?.lg;
const lgRead=e=>{const[w,k]=e.split(':'),m=w.match(/^([a-z]+)(\d*)$/);return{on:m[1],n:+m[2]||0,k,do:LGDO[k],kind:LGDO[k][0]}};
const LGKIND={buff:'Buff',debuff:'Debuff',dot:'Damage over time',heal:'Healing'};
const lgText=e=>LGWHEN[e.on](e.n)+': '+LGDO[e.k][1];

for(const r of LGROWS)if(r[1]){const[id,type,reg,name,tale,elem,eff,mod,shape,col]=r,b=LGBASE[type];
  WEAP[id]={id,base:id,name,type,atk:b[0],mag:b[1],elem,price:0,rar:4};WSTALE[id]=['lg',tale];WMOD[id]={...mod,dmg:(mod.dmg||0)+b[2]};WPCOL[id]=col;if(WPART[shape])WPART[id]=WPART[shape];else if(shape)WPSHAPE[id]=shape;LGOLD[id]=[reg,eff];
  if(type==='gun')WGUN[id]={w_antinganting:{mag:1,m:5.6,d:.4,h:.08,re:1.8,pierce:3,kb:150},w_wakasa:{mag:1,m:3.1,d:.34,h:.12,re:1.3,pierce:2},w_zamzama:{mag:1,m:.56,pel:9,sp:.5,d:.45,h:.1,re:1.9,pierce:1,far:115,kb:200},w_koroglu:{mag:1,m:5.4,d:.4,h:.08,re:1.7,pierce:3,far:260,kb:140},w_lightbird:{mag:8,m:2.3,d:.6,h:.06,re:2,pierce:2,far:220},w_munch:{mag:2,m:3.7,d:.5,h:.08,re:2.1,pierce:2,kb:120},w_tempranillo:{mag:1,m:.44,pel:8,sp:.6,d:.36,h:.06,re:1.35,pierce:0,far:100,kb:170},w_pecosbill:{mag:6,m:1.75,d:.36,h:.04,re:1.5,pierce:1},w_nedkelly:{mag:15,m:1.6,d:.44,h:.05,re:2.6,pierce:1,far:210}}[id]}
for(const id in LGOLD){const w=WEAP[id],[reg,eff]=LGOLD[id];[w.set,w.tale]=WSTALE[id];w.reg=reg;w.lg=lgRead(eff);const t=lgText(w.lg),g=WGUN[id];if(WMOD[id].t)WMOD[id].t+='. '+t;else WMOD[id].t=t;if(g&&!g.t)g.t=g.pel?g.pel+' pellets a shot':'Strong and steady'}

/* ---------- running them ---------- */
let lgPools=[],lgHits=0,lgAt=-9,lgFellAt=-999;
const lgNear=(f,r)=>foes.filter(q=>q.hp>0&&!q.gone&&hypot(q.x-f.x,q.y-f.y)<r).sort((a,b)=>hypot(a.x-f.x,a.y-f.y)-hypot(b.x-f.x,b.y-f.y));
const lgHeal=v=>{const n=min(maxHp()-G.hp,maxHp()*v);if(n<1)return;G.hp+=n;fx.push({k:'num',x:hero.x+8,y:hero.y-24,t:0,l:.6,n:'+'+round(n),c:'#9af07a'})};
/* at most one effect every .35 s, so quick weapons do not run away with it */
const lgGo=(e,f,m,d)=>{if(time-lgAt<.35&&time>=lgAt)return;lgAt=time;const p=f&&f.hp>0?f:lgNear(f||hero,90)[0];if(LGDO[e.k][0]==='debuff'||LGDO[e.k][0]==='dot'){if(p)LGDO[e.k][2](p,m,d)}else LGDO[e.k][2](f,m,d);if(LGDO[e.k][0]==='buff')fx.push({k:'ringfx',x:hero.x,y:hero.y,t:0,l:.3,c:'#ffe27a'})};
const lgStrike=(f,W,m,d)=>{const e=lgOf(W),rolled=hero.lgRoll,swapped=hero.lgSwap;hero.lgRoll=hero.lgSwap=false;grStrike(f,m,d,rolled,swapped);rsStrike();mwStrike(W);if(!e)return;lgHits++;if(e.on==='nth'?lgHits%e.n===0:e.on==='chance'?random()*100<e.n:e.on==='crit'?hero.lastCrit:e.on==='roll'?rolled:e.on==='swap'?swapped:e.on==='low'?G.hp<maxHp()*.4&&time-lgAt>3:false)lgGo(e,f,m,d)};
const lgKill=f=>{grEach('kill',f,1.5,maxHp()*.08);const e=lgOf(curW());if(e?.on==='kill')lgGo(e,f,1.5,maxHp()*.08)};
const lgHurt=()=>{grHurt();const e=lgOf(curW());if(e?.on==='hurt'&&time-lgAt>4)lgGo(e,null,1,0)};
/* the Green Knight's gift */
const lgFall=()=>{if(lgOf(curW())?.on!=='fall'&&!grWorn.some(w=>w.lg?.on==='fall')&&!wsNow.rise||time-lgFellAt<60&&time>=lgFellAt)return false;lgFellAt=time;G.hp=round(maxHp()*.3);hero.flash=1.2;fx.push({k:'column',x:hero.x,y:hero.y,t:0,l:.8,c:['#f0ffe0','#8fe07a']},{k:'num',x:hero.x,y:hero.y-30,t:0,l:1.2,n:'Up again!',c:'#c8ffa0'});return true};
const lgStep=dt=>{rsStep(dt);mwStep(dt);if(hero.lgRegen>0){const t=min(dt,hero.lgRegen);hero.lgRegen-=t;G.hp=min(maxHp(),G.hp+maxHp()*.012*t);if(random()<dt*8)parts.push({x:hero.x+random()*14-7,y:hero.y,z:random()*12,vx:0,vy:0,vz:16,g:0,t:0,l:.5,c:'#9af07a',s:2})}
  lgPools=lgPools.filter(p=>{p.t+=dt;p.n-=dt;if(p.n<=0){p.n+=.5;for(const f of foes)if(f.hp>0&&!f.gone&&hypot(f.x-p.x,(f.y-p.y)*1.4)<26+f.r*.5)ail(f,'burn',1.3,1.2)}if(random()<dt*22){const a=random()*TAU,r=random()*24;parts.push({x:p.x+cos(a)*r,y:p.y+sin(a)*r*.7,z:0,vx:0,vy:0,vz:20,g:0,t:0,l:.45,c:random()<.5?'#ffb03b':'#f0612d',s:2})}return p.t<3})};
const lgDraw=()=>{for(const p of lgPools){const k=min(1,p.t*5,(3-p.t)*2);disc(p.x,p.y,25*k,'#f0612d',.24);disc(p.x,p.y,15*k,'#ffb03b',.24)}};

/* ---------- where they are found: half of the legends you win come from the region you are in ---------- */
const LGLAND={sea:'Christmas Island,Cocos Islands,Brunei,Cambodia,East Timor,Indonesia,Laos,Malaysia,Myanmar,Philippines,Singapore,Thailand,Vietnam',eas:'China,Hong Kong S.A.R.,Japan,Mongolia,North Korea,South Korea,Taiwan',sas:'Bangladesh,Bhutan,India,Maldives,Nepal,Pakistan,Sri Lanka',
 mea:'Afghanistan,Armenia,Azerbaijan,Bahrain,Georgia,Iran,Iraq,Israel,Jordan,Kazakhstan,Kuwait,Kyrgyzstan,Lebanon,Oman,Palestine,Qatar,Saudi Arabia,Syria,Tajikistan,Turkey,Turkmenistan,United Arab Emirates,Uzbekistan,Yemen',
 nee:'Aland,Belarus,Bulgaria,Czechia,Denmark,Estonia,Faroe Islands,Finland,Hungary,Iceland,Latvia,Lithuania,Moldova,Norway,Poland,Romania,Russia,Slovakia,Svalbard and Jan Mayen Islands,Sweden,Ukraine',weu:'Guernsey,Jersey,Austria,Belgium,France,Germany,Ireland,Isle of Man,Liechtenstein,Luxembourg,Monaco,Netherlands,Switzerland,United Kingdom',
 med:'Albania,Andorra,Bosnia and Herzegovina,Croatia,Cyprus,Gibraltar,Greece,Italy,Kosovo,Malta,Montenegro,North Macedonia,Northern Cyprus,Portugal,San Marino,Serbia,Slovenia,Spain',
 oce:'Nauru,Norfolk Island,Pitcairn Islands,Wallis and Futuna,American Samoa,Australia,Chatham Islands,Cook Islands,Federated States of Micronesia,Fiji,French Polynesia,Guam,Kermadec Islands,Kiribati,Marshall Islands,New Caledonia,New Zealand,Niue,Northern Mariana Islands,Palau,Papua New Guinea,Samoa,Solomon Islands,Tokelau,Tonga,Tuvalu,Vanuatu',
 ame:'Anguilla,British Virgin Islands,Caribbean Netherlands,Montserrat,Saint Barthelemy,Saint Pierre and Miquelon,Sint Maarten,Antigua and Barbuda,Argentina,Aruba,Barbados,Belize,Bermuda,Bolivia,Brazil,Canada,Cayman Islands,Chile,Colombia,Costa Rica,Cuba,Curacao,Dominica,Dominican Republic,Ecuador,El Salvador,Falkland Islands,Greenland,Grenada,Guatemala,Guyana,Haiti,Honduras,Jamaica,Mexico,Nicaragua,Panama,Paraguay,Peru,Puerto Rico,Saint Kitts and Nevis,Saint Lucia,Saint Vincent and the Grenadines,South Georgia and the Islands,Suriname,The Bahamas,Trinidad and Tobago,Turks and Caicos Islands,United States Virgin Islands,United States of America,Uruguay,Venezuela'};
const LGAFR='French Southern Lands,Reunion,Saint Helena,Algeria,Angola,Benin,Botswana,Burkina Faso,Burundi,Cameroon,Cape Verde,Central African Republic,Chad,Comoros,Congo (Brazzaville),Congo (Kinshasa),Djibouti,Egypt,Equatorial Guinea,Eritrea,Ethiopia,Gabon,Ghana,Guinea,Guinea Bissau,Ivory Coast,Kenya,Lesotho,Liberia,Libya,Madagascar,Malawi,Mali,Mauritania,Mauritius,Morocco,Mozambique,Namibia,Niger,Nigeria,Rwanda,Sao Tome and Principe,Senegal,Seychelles,Sierra Leone,Somalia,Somaliland,South Africa,South Sudan,Sudan,Tanzania,The Gambia,Togo,Tunisia,Uganda,Western Sahara,Zambia,Zimbabwe,eSwatini';LGLAND.afr=LGAFR;
const LGREGOF={};for(const k in LGLAND)for(const c of LGLAND[k].split(','))LGREGOF[c]=k;
const lgAll=Object.keys(LGOLD),lgFind=()=>{const r=LGREGOF[wsCountry()],l=r&&random()<.5?lgAll.filter(k=>WEAP[k].reg===r):lgAll;return pickFrom(l)};
