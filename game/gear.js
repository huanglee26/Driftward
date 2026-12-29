'use strict';
/* Helmets, armor and trinkets. They work like the weapons of loot.js: every piece is its own copy with a maker and up to five attachments,
   base~MPp1Pp2, and the same grades, places and smiths. What they add uses the class tree's own list of bonuses (MTXT, mText in classes.js),
   so every number here already works in battle. Helmets and armor are drawn on the hero. Loaded after legends.js, before combat.js.
   Names start with gr. G.gear is what is worn: head, body, t1, t2. G.pack is everything owned. */
const GRSLOT={head:['Helmet','Helmets',['Crest','Visor','Padding','Band','Core']],body:['Armor','Armor',['Plating','Lining','Straps','Trim','Core']],trinket:['Trinket','Trinkets',['Stone','Setting','Chain','Charm','Core']]};
/* id: [place, name, slots, bonuses at strength q, set]. The same names as on weapons do the same kind of thing. */
const GRPART={
 Hv:[0,'Heavy','head body trinket',q=>[['def',.06*q]]],Lo:[0,'Stout','head body trinket',q=>[['hp',.045*q]]],Ru:[0,'Runed','head body trinket',q=>[['mdef',.07*q]]],Sp:[0,'Spiked','head body',q=>[['counter',.04*q]]],Sh:[0,'Sharp','head trinket',q=>[['atk',.04*q]]],Gl:[0,'Glowing','head trinket',q=>[['mag',.04*q]]],
 Qk:[1,'Quick','head body trinket',q=>[['spd',.035*q]]],Ev:[1,'Padded','head body',q=>[['eva',.018*q]]],Wa:[1,'Warm','head body trinket',q=>[['regen',.0015*q]]],Fr:[1,'Lucky','head body trinket',q=>[['drops',.12*q]]],Mp:[1,'Mystic','head body trinket',q=>[['mp',.06*q]]],En:[1,'Enduring','head body trinket',q=>[['st',.06*q]]],
 Cr:[2,'Keen','head body trinket',q=>[['crit',.02*q]]],Le:[2,'Leeching','head body trinket',q=>[['drain',.003*q]]],Ry:[2,'Rhythmic','head body trinket',q=>[['basic',.05*q]]],Gu:[2,'Guarded','head body trinket',q=>[['ailRes',.1*q]]],Fo:[2,'Focused','head body trinket',q=>[['skill',.05*q]]],
 Wk:[3,'Hunter’s','head body trinket',q=>[['weak',.08*q]]],Op:[3,'Opening','head body trinket',q=>[['opener',.09*q]]],Ex:[3,'Final','head body trinket',q=>[['finish',.1*q]]],By:[3,'Breaching','head body trinket',q=>[['pierce',.05*q]]],Fi:[3,'Fierce','head body trinket',q=>[['critDmg',.07*q]]],
 fi:[4,'Fire','head body trinket',q=>[['dmg',.035*q]]],ic:[4,'Ice','head body trinket',q=>[['cdr',.02*q]]],th:[4,'Storm','head body trinket',q=>[['stch',.025*q]]],dk:[4,'Dark','head body trinket',q=>[['killHeal',.012*q]]],wi:[4,'Wind','head body trinket',q=>[['buffLen',.07*q]]],wa:[4,'Water','head body trinket',q=>[['killMp',.015*q]]],ea:[4,'Earth','head body trinket',q=>[['def',.035*q],['hp',.02*q]]],li:[4,'Light','head body trinket',q=>[['heal',.08*q]]],bl:[4,'Beast','head body trinket',q=>[['pet',.07*q]]],lu:[4,'Fortune','head body trinket',q=>[['lum',.1*q]]],
 WL:[0,'Sunken Lens','head body trinket',q=>[['crit',.015*q],['mag',.03*q]],'wm'],WR:[1,'Everwound','head body trinket',q=>[['spd',.045*q]],'wm'],WT:[2,'Tidewound','head body trinket',q=>[['cdr',.025*q]],'wm'],WE:[3,'Clockwork Eye','head body trinket',q=>[['weak',.1*q]],'wm'],WS:[4,'Captive Spark','head body trinket',q=>[['dmg',.045*q]],'wm'],
 TD:[0,'Dragonbone','head body trinket',q=>[['def',.05*q],['atk',.025*q]],'lg'],TO:[1,'Oathbound','head body trinket',q=>[['hp',.04*q],['ailRes',.06*q]],'lg'],TG:[2,'Giant’s','head body trinket',q=>[['hp',.06*q]],'lg'],TF:[3,'Fated','head body trinket',q=>[['critDmg',.1*q]],'lg'],TH:[4,'Dragonheart','head body trinket',q=>[['dmg',.12*q,'low']],'lg'],
 RF:[0,'Folded Steel','head body trinket',q=>[['def',.075*q]],'rw'],RR:[1,'Riveted','head body trinket',q=>[['def',.03*q],['st',.05*q]],'rw'],RH:[2,'Rawhide','head body trinket',q=>[['eva',.022*q]],'rw'],RW:[3,'Whetted','head body trinket',q=>[['atk',.045*q]],'rw'],RS:[4,'Homeland','head body trinket',q=>[['xp',.03*q],['lum',.06*q]],'rw']};
const GRMAKER={o:[['atk',.04],['hp',.03]],e:[['stch',.03]],t:[['shop',.04],['drops',.08]],b:[['counter',.05]],q:[['spd',.045]],s:[['def',.07]],h:[['crit',.02]],k:[['cdr',.025]]};
/* id, slot, name, rarity, price, bonuses, what it looks like (or the trinket's shape and colours), then for sets: [set, tale, home or region, effect] */
const GRROWS=[
 ['a_cloth','body','Cloth Tunic',0,40,[['def',.03],['mdef',.03]],{outfit:'tunic',cloth:'#a08a6a',trim:'#d8c8a8',pants:'#5a4a3a'}],
 ['a_leather','body','Leather Armor',0,100,[['def',.07],['mdef',.03]],{outfit:'vest',cloth:'#8a5a34',trim:'#c9a25a',pants:'#5a4030',tex:'stitch'}],
 ['a_robe','body','Mage Robe',0,250,[['mdef',.11],['mag',.04]],{outfit:'robe',cloth:'#3f5a9a',trim:'#f3d288',belt:true,beltc:'#f3d288'}],
 ['a_chain','body','Chain Mail',0,280,[['def',.12],['mdef',.04]],{outfit:'armor',cloth:'#8a94a2',tex:'mail',pants:'#4a4a5c'}],
 ['a_scale','body','Scale Mail',1,380,[['def',.14],['mdef',.06]],{outfit:'armor',cloth:'#6a8a7a',tex:'scale',pants:'#3f4a44'}],
 ['a_shadow','body','Shadow Garb',1,480,[['eva',.04],['def',.08],['spd',.03]],{outfit:'vest',cloth:'#2e2a3a',trim:'#6a4a8a',pants:'#231f2e',boots:'#231f2e',cape:'#3a2e4a'}],
 ['a_blessed','body','Blessed Robe',1,550,[['mdef',.17],['heal',.08]],{outfit:'robe',cloth:'#f3eee0',trim:'#e8b040',collar:'#e8b040',belt:true,beltc:'#e8b040'}],
 ['a_plate','body','Plate Armor',1,600,[['def',.2],['hp',.04]],{outfit:'armor',cloth:'#aab4c0',tex:'plate',pants:'#5a6470',boots:'#6a7480'}],
 ['a_mythril','body','Mythril Mail',3,0,[['def',.22],['mdef',.12],['spd',.03]],{outfit:'armor',cloth:'#7ad0cc',tex:'mail',pants:'#3a5a7a',boots:'#4a6a8a'}],
 ['a_genji','body','Genji Armor',4,0,[['def',.25],['mdef',.2],['crit',.02]],{outfit:'armor',cloth:'#b03a3a',tex:'lamel',trim:'#e8b040',pants:'#2e2a3a',boots:'#3a2e2a'}],
 ['a_dragon','body','Dragon Mail',4,0,[['def',.28],['mdef',.16],['atk',.05]],{outfit:'armor',cloth:'#4a8a4a',tex:'scale',pants:'#2f4a34',boots:'#2f4a34',cape:'#8a1f2e'}],
 ['a_celestial','body','Celestial Robe',5,0,[['mdef',.32],['mag',.1],['mp',.1]],{outfit:'robe',cloth:'#5a6ad0',trim:'#ffe9a0',collar:'#ffe9a0',belt:true,beltc:'#ffe9a0',cape:'#c8d4ff'}],
 ['h_cap','head','Leather Cap',0,60,[['def',.03]],{hat:'cap',hatc:'#8a5a34'}],
 ['h_hood','head','Wool Hood',0,90,[['mdef',.04],['ailRes',.05]],{hat:'hood',hatc:'#7a6a8a'}],
 ['h_iron','head','Iron Helm',0,160,[['def',.06]],{hat:'helmet',hatc:'#8a94a2'}],
 ['h_mage','head','Pointed Hat',0,200,[['mag',.03],['mp',.05]],{hat:'witch',hatc:'#3f5a9a',band:'#f3d288'}],
 ['h_coif','head','Chain Coif',1,300,[['def',.08],['mdef',.02]],{hat:'coif',hatc:'#9aa4b0'}],
 ['h_scout','head','Scout’s Hood',1,340,[['crit',.015],['eva',.015]],{hat:'hood',hatc:'#4f7a40'}],
 ['h_plate','head','Plate Helm',1,460,[['def',.1],['hp',.02]],{hat:'great',hatc:'#aab4c0'}],
 ['h_mythril','head','Mythril Helm',3,0,[['def',.11],['mdef',.08]],{hat:'helmet',hatc:'#7ad0cc',plume:'#f3eee0'}],
 ['h_dragon','head','Dragon Helm',4,0,[['def',.13],['atk',.04]],{hat:'horned',hatc:'#4a8a4a',band:'#f0e8d0'}],
 ['h_celestial','head','Celestial Crown',5,0,[['mdef',.15],['mag',.07],['cdr',.03]],{hat:'crown',hatc:'#ffe9a0',band:'#5a6ad0'}],
 ['x_copper','trinket','Copper Ring',0,120,[['atk',.03]],['ring','#d08a50','#ff8a8a']],
 ['x_charm','trinket','Lucky Charm',0,150,[['crit',.01],['drops',.08]],['clover','#5aa862','#c8ffa0']],
 ['x_beads','trinket','Prayer Beads',0,160,[['mdef',.03],['mp',.04]],['beads','#a9763f','#e8c86a']],
 ['x_band','trinket','Iron Band',0,140,[['def',.035]],['bangle','#8a94a2','#c4ced9']],
 ['x_feather','trinket','Swift Feather',1,260,[['spd',.04]],['feather','#8fd0e8','#ffffff']],
 ['x_amulet','trinket','Sage’s Amulet',1,380,[['mag',.045],['mp',.05]],['amulet','#e0b048','#b08af4']],
 ['x_bracer','trinket','Warrior’s Bracer',1,400,[['atk',.045],['def',.02]],['bangle','#b06a3a','#e0b048']],
 ['x_heart','trinket','Heart Pendant',1,420,[['hp',.05]],['heart','#e0b048','#e8485a']],
 ['x_lens','trinket','Seer’s Lens',3,0,[['reveal',1],['crit',.02]],['lens','#e0b048','#8fdcf4']],
 ['x_whistle','trinket','Pack Whistle',3,950,[['summon',1],['pet',.05]],['horn','#c98a4a','#ffe2a0']],
 /* the Lost Arts of Windmere */
 ['h_dome','head','Tidewalker’s Dome',3,0,[['mdef',.12],['cdr',.03]],{hat:'dome',hatc:'#6fb8a4',band:'#7ff4e8'},['wm','They walked the streets in these when the water was already at the doors.']],
 ['a_tidewright','body','Tidewright’s Coat',3,0,[['def',.18],['mdef',.18]],{outfit:'coat',cloth:'#4f9a8c',trim:'#7ff4e8',pants:'#3f4a5c',boots:'#b98a4a',tex:'plate',belt:true,beltc:'#b98a4a'},['wm','The dyke builders wore it. It still smells of salt.']],
 ['x_compass','trinket','Drowned Compass',3,0,[['spd',.03],['weak',.08]],['compass','#6fb8a4','#7ff4e8'],['wm','It does not point north. It points home.']],
 ['x_sparkjar','trinket','Spark in a Jar',3,0,[['dmg',.05],['regen',.002]],['jar','#b98a4a','#7ff4e8'],['wm','It asks nothing. It only likes the company.']],
 /* the Arms of Legend: a helmet, an armor and a trinket for each of the ten regions */
 ['h_tamad','head','Juan Tamad’s Hat',4,0,[['def',.08],['hp',.05]],{hat:'salakot',hatc:'#d8b86a',band:'#8a5a34'},['lg','He lay under the guava tree and waited for the fruit to fall.','sea','hurt:regen']],
 ['a_bakunawa','body','Bakunawa Scale Coat',4,0,[['def',.24],['mdef',.18]],{outfit:'armor',cloth:'#2f6a9a',tex:'scale',pants:'#24406a',boots:'#24406a',cape:'#d8dcf8'},['lg','The sea dragon swallowed the moons one by one. One of its scales washed ashore.','sea','nth9:ward']],
 ['x_antingcharm','trinket','Anting-Anting',4,0,[['def',.04],['mdef',.04],['hp',.03]],['medal','#d8a85a','#c03a3a'],['lg','A brass amulet with words that nobody may read aloud.','sea','hurt:guard']],
 ['h_tengu','head','Tengu’s Mask',4,0,[['atk',.05],['crit',.02]],{hat:'tengu',hatc:'#c43a3a',band:'#2a2430'},['lg','The long-nosed master of Mount Kurama teaches the sword to those who dare to ask.','eas','crit:might']],
 ['a_mulan','body','Mulan’s Armor',4,0,[['def',.24],['spd',.05],['mdef',.08]],{outfit:'armor',cloth:'#c8d0dc',tex:'lamel',trim:'#c03a4a',pants:'#8a2f3a',boots:'#3a2e2a',cape:'#c03a4a'},['lg','She wore it for twelve years, and her comrades never knew.','eas','roll:haste']],
 ['x_dragonpearl','trinket','Dragon’s Pearl',4,0,[['mag',.05],['hp',.03]],['pearl','#d8b04a','#f4f8ff'],['lg','It lies under the black dragon’s chin. Take it only while he sleeps.','eas','nth12:heal']],
 ['h_vikram','head','Crown of Vikramaditya',4,0,[['mdef',.1],['cdr',.03]],{hat:'crown',hatc:'#f0bf3a',band:'#c03a6a'},['lg','Thirty-two statues guard his throne, and each has a story about him.','sas','nth6:mana']],
 ['a_kavacha','body','Karna’s Golden Mail',4,0,[['def',.28],['hp',.06]],{outfit:'armor',cloth:'#e8b83a',tex:'plate',pants:'#8a3a4a',boots:'#a87a2a'},['lg','He was born wearing it. When he was asked for it, he cut it off and gave it away.','sas','low:ward']],
 ['x_nagamani','trinket','Nagamani',4,0,[['ailRes',.2],['mag',.04]],['jewel','#3f8a5a','#e8485a'],['lg','The jewel in the hood of the cobra king. It draws out poison.','sas','kill:regen']],
 ['h_rostam','head','Rostam’s Div Helm',4,0,[['def',.12],['atk',.03]],{hat:'horned',hatc:'#e8e4d8',band:'#c03a3a'},['lg','He made it from the head of the White Div.','mea','nth8:fear']],
 ['a_babr','body','Babr-e Bayan',4,0,[['def',.26],['eva',.03]],{outfit:'vest',cloth:'#d88a3a',trim:'#f0e0c0',pants:'#5a3a2a',boots:'#3a2a24',tex:'tiger'},['lg','Rostam’s coat. Fire did not burn it, water did not wet it, steel did not cut it.','mea','low:guard']],
 ['x_lamp','trinket','Aladdin’s Lamp',4,0,[['lum',.15],['mag',.04]],['lamp','#e0b048','#8fdcf4'],['lg','Rub it. Think first.','mea','swap:might']],
 ['h_yennenga','head','Yennenga’s Plume',4,0,[['spd',.05],['atk',.03]],{hat:'plumes',hatc:'#8a4a2a',band:'#e8a83a',plume:'#f3eee0'},['lg','The princess rode away from her father’s house, and a new people began.','afr','kill:haste']],
 ['a_grootslang','body','Grootslang Hide',4,0,[['def',.28],['counter',.06]],{outfit:'armor',cloth:'#7a7468',tex:'scale',trim:'#8fdcf4',pants:'#4a463e',boots:'#4a463e'},['lg','Half elephant, half snake. The gods split its kind in two, but one got away.','afr','hurt:sunder']],
 ['x_wisdompot','trinket','Pot of All Wisdom',4,0,[['xp',.08],['cdr',.02]],['pot','#b06a3a','#ffb84a'],['lg','Anansi put all the wisdom of the world in it. Then he dropped it.','afr','nth5:mana']],
 ['h_awe','head','Fafnir’s Helm of Awe',4,0,[['def',.13],['pierce',.05]],{hat:'spangen',hatc:'#7a8494',band:'#e0b048'},['lg','The dragon wore it, and everyone who saw it was afraid.','nee','hurt:fear']],
 ['a_berserk','body','Berserker’s Bearskin',4,0,[['atk',.08],['hp',.08],['def',.1]],{outfit:'rags',cloth:'#6a4a34',pants:'#4a3a34',boots:'#3a2a24',tex:'fur',cape:'#5a3e2c'},['lg','They wore no mail. They wore the bear.','nee','low:might']],
 ['x_firebird','trinket','Firebird’s Feather',4,0,[['dmg',.05],['spd',.02]],['feather','#ff9a3a','#ffe27a'],['lg','It lights a whole room, and brings trouble to whoever picks it up.','nee','crit:burn']],
 ['h_redcap','head','Redcap’s Cap',4,0,[['atk',.05],['drain',.004]],{hat:'cap',hatc:'#a81f2e'},['lg','It must never be allowed to dry.','weu','kill:bite']],
 ['a_siegfried','body','Siegfried’s Dragon Skin',4,0,[['def',.32]],{outfit:'vest',cloth:'#a83a34',trim:'#d8a85a',pants:'#4a3a34',boots:'#3a2e2a',tex:'scale'},['lg','He bathed in the dragon’s blood. One leaf of a linden tree fell on his back.','weu','nth7:guard']],
 ['x_purse','trinket','Leprechaun’s Purse',4,0,[['lum',.25],['drops',.15]],['purse','#5a8a3a','#ffd24a'],['lg','There is one shilling in it. However often you spend it, there is one shilling in it.','weu','kill:edge']],
 ['h_hades','head','Cap of Invisibility',4,0,[['eva',.05],['mdef',.06]],{hat:'corinth',hatc:'#4a4a64',plume:'#6a5a9a'},['lg','Perseus wore it, and the Gorgon’s sisters could not see whom to chase.','med','roll:blind']],
 ['a_fleece','body','The Golden Fleece',4,0,[['mdef',.22],['def',.14],['regen',.003]],{outfit:'tunic',cloth:'#f0c84a',trim:'#fff3d6',pants:'#8a6a3a',tex:'fur',cape:'#f0c84a'},['lg','It hung in a grove, and the dragon that guarded it never slept.','med','nth11:regen']],
 ['x_ariadne','trinket','Ariadne’s Thread',4,0,[['ailRes',.12],['spd',.03]],['thread','#c03a4a','#ff9ad5'],['lg','The only way out is the way you came in.','med','fall:revive']],
 ['h_pumpkin','head','The Horseman’s Pumpkin',4,0,[['mag',.05],['def',.07]],{hat:'pumpkin',hatc:'#e8822a',band:'#ffe27a'},['lg','The Headless Horseman still looks for his head. This is not it.','ame','nth9:curse']],
 ['a_quetzal','body','Tecún Umán’s Mantle',4,0,[['spd',.05],['def',.16],['mdef',.14]],{outfit:'vest',cloth:'#2f9a6a',trim:'#c83a3a',pants:'#8a5a34',boots:'#5a3a2a',tex:'feather',cape:'#3fb88a'},['lg','The quetzal lay down on the fallen hero, and has worn red on its breast ever since.','ame','low:heal']],
 ['x_jackalope','trinket','Jackalope Antler',4,0,[['spd',.045],['crit',.015]],['antler','#e8d8b0','#a9763f'],['lg','Sing by the campfire and the jackalope sings back, a little better.','ame','swap:haste']],
 ['h_pukao','head','Topknot of Red Stone',4,0,[['def',.14],['hp',.03]],{hat:'pukao',hatc:'#b0503a'},['lg','How the old people of Rapa Nui set them on the statues, only the statues know.','oce','nth10:stun']],
 ['a_hokioi','body','Hōkioi Feather Cloak',4,0,[['spd',.06],['eva',.03],['def',.12]],{outfit:'tunic',cloth:'#5a4034',trim:'#f0e8d8',pants:'#4a3428',tex:'feather',cape:'#7a5a40'},['lg','The great bird called its own name from the clouds, and nobody ever saw it land.','oce','nth8:haste']],
 ['x_kauila','trinket','Kauila’s Turtle Charm',4,0,[['hp',.05],['heal',.1]],['turtle','#4a9a7a','#d8e8a0'],['lg','The turtle of Punaluʻu turned into a girl to watch over children by the sea.','oce','hurt:heal']],
 /* the Arms of the World: real pieces, sold where they were made */
 ['a_moro','body','Moro Mail',2,560,[['def',.18],['spd',.02]],{outfit:'armor',cloth:'#c09a50',tex:'mail',pants:'#3a3444',boots:'#5a3a2a'},['rw','Brass rings and plates of buffalo horn, from the southern Philippines.',['Philippines']]],
 ['a_oyoroi','body','Ō-Yoroi',2,640,[['def',.2],['mdef',.05]],{outfit:'armor',cloth:'#3a4a7a',tex:'lamel',trim:'#c03a3a',pants:'#2e2a3a',boots:'#3a2e2a'},['rw','The great armor of the mounted samurai, laced with silk.',['Japan']]],
 ['a_lorica','body','Lorica Segmentata',2,600,[['def',.21]],{outfit:'armor',cloth:'#a8b0b8',tex:'lamel',trim:'#a83a34',pants:'#a83a34',boots:'#7a4a2a',cape:'#a83a34'},['rw','The banded iron armor of the Roman legions.',['Italy']]],
 ['a_charaina','body','Chahar-Aina',2,620,[['def',.17],['mdef',.09]],{outfit:'armor',cloth:'#c8a860',tex:'plate',pants:'#7a2f4a',boots:'#8a5a34'},['rw','‘Four mirrors’: polished plates worn over mail in Persia and India.',['India','Iran']]],
 ['a_ichca','body','Ichcahuipilli',2,420,[['def',.12],['spd',.05]],{outfit:'tunic',cloth:'#e8dcc0',trim:'#c03a3a',pants:'#a9763f',tex:'stitch'},['rw','Quilted cotton that stopped arrows, from Aztec Mexico.',['Mexico']]],
 ['a_brynja','body','Brynja',2,520,[['def',.17],['hp',.03]],{outfit:'armor',cloth:'#8a94a2',tex:'mail',pants:'#5a4a3a',boots:'#5a3a2a',cape:'#4a6a8a'},['rw','The mail shirt of the Viking Age.',['Norway','Denmark','Sweden','Iceland']]],
 ['a_coconut','body','Coconut Fiber Armor',2,440,[['def',.15],['ailRes',.1]],{outfit:'armor',cloth:'#a9824a',tex:'stitch',pants:'#a9824a',boots:'#7a5a34'},['rw','Woven from coconut fiber on the coral islands of Kiribati.',['Kiribati']]],
 ['a_steppe','body','Steppe Lamellar',2,540,[['def',.15],['st',.1]],{outfit:'armor',cloth:'#8a5a3a',tex:'lamel',pants:'#4a5a7a',boots:'#5a3a2a'},['rw','Plates of hide or steel laced together, light enough for a horse archer.',['Mongolia']]],
 ['a_linothorax','body','Linothorax',2,460,[['def',.13],['spd',.03],['mdef',.04]],{outfit:'armor',cloth:'#f0ead8',tex:'plate',trim:'#3a6ab0',pants:'#c8a878',boots:'#8a5a34'},['rw','Layers of linen, the armor of many Greek foot soldiers.',['Greece']]],
 ['a_lifidi','body','Lifidi',2,500,[['def',.16],['hp',.04]],{outfit:'robe',cloth:'#c84a3a',trim:'#f0d070',tex:'stitch',belt:true,beltc:'#3a5a9a'},['rw','The bright quilted armor of the horsemen of northern Nigeria.',['Nigeria']]],
 ['h_salakot','head','Salakot',2,300,[['def',.06],['ailRes',.08]],{hat:'salakot',hatc:'#c89a50',band:'#e8e4d8'},['rw','The wide hat of the Philippines, of bamboo, gourd or shell, good in sun and rain.',['Philippines']]],
 ['h_kabuto','head','Kabuto',2,460,[['def',.1],['atk',.02]],{hat:'kabuto',hatc:'#3a3a4a',band:'#e8b040'},['rw','The samurai helmet, with a crest so that friends could find you.',['Japan']]],
 ['h_corinth','head','Corinthian Helmet',2,440,[['def',.11]],{hat:'corinth',hatc:'#d8a85a',plume:'#c03a3a'},['rw','One sheet of bronze, with slits for the eyes and a crest of horsehair.',['Greece']]],
 ['h_galea','head','Galea',2,420,[['def',.1],['st',.04]],{hat:'galea',hatc:'#b0b8c0',plume:'#c83c3c'},['rw','The helmet of the Roman legions.',['Italy']]],
 ['h_vendel','head','Vendel Helm',2,430,[['def',.1],['mdef',.03]],{hat:'spangen',hatc:'#8a7a5a',band:'#d8b04a'},['rw','Found in a boat grave: a crested helm with a guard like a pair of glasses.',['Sweden']]],
 ['h_greathelm','head','Great Helm',2,450,[['def',.13],['spd',-.01]],{hat:'great',hatc:'#9aa4ae',band:'#e0b048'},['rw','A knight’s steel bucket. It kept everything out, air included.',['United Kingdom','France','Germany']]],
 ['h_kulah','head','Kulah Khud',2,450,[['def',.09],['mdef',.05]],{hat:'kulah',hatc:'#b8a070',band:'#e8c86a'},['rw','The spiked helmet of Persia, with a curtain of mail and two feathers.',['Iran']]],
 ['h_jaguar','head','Jaguar Warrior’s Helm',2,460,[['atk',.04],['def',.06]],{hat:'jaguar',hatc:'#d8a040',band:'#3a2a24'},['rw','The best soldiers of the Aztecs looked out from between a jaguar’s teeth.',['Mexico']]],
 ['h_fish','head','Porcupine Fish Helmet',2,380,[['counter',.05],['def',.06]],{hat:'fish',hatc:'#d8c090',band:'#8a6a40'},['rw','A dried porcupine fish, spines and all, from Kiribati.',['Kiribati']]],
 ['h_morion','head','Morion',2,420,[['def',.09],['crit',.01]],{hat:'morion',hatc:'#9aa0a8',band:'#c9a25a'},['rw','The crested helmet of the Spanish foot soldiers.',['Spain']]],
 ['x_nazar','trinket','Nazar',2,320,[['mdef',.05],['ailRes',.08]],['nazar','#2f5fc0','#ffffff'],['rw','The blue glass eye that looks back at the evil eye.',['Turkey']]],
 ['x_neko','trinket','Maneki-Neko',2,340,[['lum',.12],['drops',.06]],['cat','#f8f4ec','#d9403a'],['rw','The beckoning cat. The left paw calls customers, the right paw money.',['Japan']]],
 ['x_khamsa','trinket','Khamsa',2,320,[['def',.03],['mdef',.04]],['hand','#d8b04a','#3a7ac0'],['rw','An open hand, worn against bad luck across North Africa.',['Morocco','Tunisia','Algeria']]],
 ['x_cornicello','trinket','Cornicello',2,300,[['crit',.018],['eva',.01]],['horn','#d92a34','#ffd24a'],['rw','The little red horn of Naples. It only works as a gift.',['Italy']]],
 ['x_worrydoll','trinket','Worry Dolls',2,280,[['regen',.002],['hp',.02]],['dolls','#c85a9a','#3a8ac0'],['rw','Tell them your worries and put them under the pillow.',['Guatemala']]],
 ['x_claddagh','trinket','Claddagh Ring',2,340,[['pet',.08],['heal',.05]],['claddagh','#e0b048','#e8485a'],['rw','Two hands, a heart and a crown: friendship, love and loyalty.',['Ireland']]],
 ['x_matryoshka','trinket','Matryoshka',2,320,[['hp',.045]],['matryoshka','#d9403a','#ffe0b0'],['rw','There is always one more inside.',['Russia']]],
 ['x_goldweight','trinket','Akan Goldweight',2,340,[['shop',.05],['lum',.06]],['weight','#c98a3a','#ffd86a'],['rw','A tiny brass figure that weighed gold dust, and carried a proverb.',['Ghana','Ivory Coast']]],
 ['x_pounamu','trinket','Pounamu Pendant',2,360,[['def',.03],['hp',.025]],['pounamu','#2f8a5a','#a8f0c0'],['rw','Greenstone from the South Island. It gains worth with every hand it passes through.',['New Zealand']]],
 ['x_jadebi','trinket','Jade Disc',2,360,[['mag',.03],['mdef',.03]],['disc','#8fc8a0','#e8fff0'],['rw','A ring of jade like the ones made in China five thousand years ago.',['China']]]];
const GEAR={};for(const[id,slot,name,rar,price,base,look,set]of GRROWS)GEAR[id]={id,base:id,slot,name,rar,price,mods:base,look,worth:price||[60,150,350,700,1300,2400][rar],...(set?{set:set[0],tale:set[1],...(set[0]==='rw'?{home:set[2]}:{reg:set[2]}),...(set[3]?{lg:lgRead(set[3])}:{})}:{})};

const grMemo=new Map(),GRWEAR=['head','body','t1','t2'],grPlaces=w=>GRSLOT[w.slot][2];
const grGet=id=>{if(!id)return;if(GEAR[id])return GEAR[id];let w=grMemo.get(id);if(w)return w;const[base,code='']=String(id).split('~'),B=GEAR[base];if(!B)return;const parts=[];for(let i=1;i+2<code.length;i+=3){const k=code.slice(i,i+2),n=+code[i+2],P=GRPART[k];if(P&&n>0&&n<4&&P[2].includes(B.slot)&&!parts.some(p=>p.at===P[0]))parts.push({k,n,at:P[0]})}
  const m=GRMAKER[code[0]]?code[0]:'',sum=parts.reduce((s,p)=>s+p.n,0);w={...B,id,base,maker:m,parts,name:(m?LTMAKER[m][0]+' ':'')+B.name,price:B.price?round(B.price*(1+(m?.1:0)+sum*.14)/5)*5:0,worth:B.worth*(1+sum*.14)};if(grMemo.size>500)grMemo.clear();grMemo.set(id,w);return w};
const grPart=(w,at,luck,R,not)=>{const u=R(),fit=k=>GRPART[k][0]===at&&k!==not&&GRPART[k][2].includes(w.slot),own=Object.keys(GRPART).filter(k=>fit(k)&&GRPART[k][4]&&(!w.set||GRPART[k][4]===w.set)),l=own.length&&u<(w.set?.45:.03)?own:Object.keys(GRPART).filter(k=>fit(k)&&!GRPART[k][4]),r=R()-luck*.12;return{k:l[floor(R()*l.length)],n:r<.08?3:r<.34?2:1,at}};
const grRoll=(base,luck=0,R=random,n=-1)=>{const w=GEAR[base];if(n<0){const r=R();n=[.16,.52,.78,.92,.98].findIndex(v=>r<v);if(n<0)n=5;n=min(LTMAX,n+floor(luck*.7+R()*.6))}const maker=w.rar>3||w.set?'':'oetbqshk'[floor(R()*8)],at=[0,1,2,3,4].map(i=>[maker==='e'&&i===4?-1:R(),i]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]);if(maker==='e')n=max(1,n);return ltId(base,maker,at.slice(0,n).map(i=>grPart(w,i,luck,R)))};
const grModsOf=w=>[...w.mods,...(w.maker?GRMAKER[w.maker]:[]),...(w.parts||[]).flatMap(p=>GRPART[p.k][3](LTQ[p.n]))];
const grName=p=>GRPART[p.k][1]+' '+LTG[p.n],grDoes=p=>mText(GRPART[p.k][3](LTQ[p.n]));

/* ---------- wearing it ---------- */
let grSum={},grWorn=[];
const grClean=()=>{if(!G.gear||typeof G.gear!=='object')G.gear={};if(!Array.isArray(G.pack))G.pack=[];G.pack=G.pack.filter(grGet);for(const s of GRWEAR)if(!G.pack.includes(G.gear[s])||grGet(G.gear[s]).slot!==(s==='t1'||s==='t2'?'trinket':s))G.gear[s]='';if(G.gear.t1&&G.gear.t1===G.gear.t2)G.gear.t2=''};
/* adds up what is worn. Called whenever it changes, and once at the start. */
const grSet=()=>{grClean();grSum={};grWorn=GRWEAR.map(s=>grGet(G.gear[s])).filter(Boolean);for(const w of grWorn)for(const[k,v,c]of grModsOf(w)){(grSum[k]??=[]).push([v,c])}for(const w of grWorn){w.hits=0;w.at=-9}for(const q in ctMine)delete ctMine[q];wsCheck();if(G.hp>0)G.hp=min(G.hp,maxHp());G.mp=min(G.mp,maxMp());G.st=min(G.st,maxSt())};
const grM=k=>{let n=0;for(const l of[grSum[k],rsSum[k]])if(l)for(const[v,c]of l)if(whenOn(c))n+=v;return n};
const grHp=()=>[...(grSum.hp||[]),...(grSum.all||[]),...(rsSum.hp||[])].reduce((n,[v,c])=>n+(c?0:v),0);
const grWear=(id,at)=>{const w=grGet(id);if(!w||!G.pack.includes(id))return;const s=at||(w.slot==='trinket'?!G.gear.t1?'t1':!G.gear.t2?'t2':'t1':w.slot);if(w.slot==='trinket'){for(const k of['t1','t2'])if(G.gear[k]===id)G.gear[k]=''}G.gear[s]=id;grSet();save()};
const grOff=id=>{for(const s of GRWEAR)if(G.gear[s]===id)G.gear[s]='';grSet();save()};
const grOn=id=>GRWEAR.some(s=>G.gear[s]===id);
/* set points of worn gear: a piece counts one, and so does each of its attachments of the set */
const grPoints=s=>grWorn.reduce((n,w)=>n+(w.set===s?1:0)+(w.parts||[]).filter(p=>GRPART[p.k][4]===s).length,0);
/* effects of legendary gear: every piece keeps its own count and rests a second between uses */
const grDo=(w,f,m,d)=>{if(time-w.at<1&&time>=w.at)return;w.at=time;const e=w.lg,kind=LGDO[e.k][0],p=f&&f.hp>0?f:lgNear(f||hero,90)[0];if(kind==='debuff'||kind==='dot'){if(p)LGDO[e.k][2](p,m,d)}else LGDO[e.k][2](f,m,d)};
/* worn gear, and what the region sets add */
const grAll=()=>[...grWorn,...rsFx];
const grEach=(on,f,m,d)=>{for(const w of grAll())if(w.lg?.on===on)grDo(w,f,m,d)};
const grStrike=(f,m,d,rolled,swapped)=>{for(const w of grAll()){const e=w.lg;if(!e)continue;w.hits++;if(e.on==='nth'?w.hits%e.n===0:e.on==='chance'?random()*100<e.n:e.on==='crit'?hero.lastCrit:e.on==='roll'?rolled:e.on==='swap'?swapped:e.on==='low'?G.hp<maxHp()*.4&&time-w.at>5:false)grDo(w,f,m,d)}};
const grHurt=()=>{for(const w of grAll())if(w.lg?.on==='hurt'&&time-w.at>5)grDo(w,null,1,0)};

/* ---------- finding and buying it ---------- */
const grTake=id=>{const w=grGet(id);if(G.pack.includes(id)||G.pack.length>=LTBAG){const l=ltWorth(w);G.lum+=l;return(G.pack.includes(id)?'Another ':'Your bag is full. ')+w.name+', sold for '+l+' Lumens.'}G.pack.push(id);bgGot(id);const s=w.slot==='trinket'?(!G.gear.t1?'t1':!G.gear.t2?'t2':''):!G.gear[w.slot]?w.slot:'';if(s){G.gear[s]=id;grSet()}return'Found '+w.name+'!'+((w.parts||[]).length?' '+w.parts.map(grName).join(', ')+'.':'')+(s?' You put it on.':'')};
const grFind=(rare,ruin)=>{const all=Object.values(GEAR),c=wsCountry(),near=all.filter(w=>w.home?.includes(c)),r=random();if(ruin)return grRoll(pickFrom(all.filter(w=>w.set==='wm')).id,1.5);if(!rare&&near.length&&r<.25)return grRoll(pickFrom(near).id,min(1.5,LV/60));if(rare&&r<.5){const g=LGREGOF[c],l=all.filter(w=>w.set==='lg'),h=l.filter(w=>w.reg===g);return grRoll(pickFrom(h.length&&random()<.5?h:l).id,2)}
  const a=all.filter(w=>!w.set&&(rare?!w.price:w.price&&w.price<=180+LV*40));return grRoll(pickFrom(a).id,rare?2:min(1.5,LV/60))};
/* what a chest or a monster gives: a weapon or a piece of gear, evenly */
const grLoot=(rare,ruin)=>random()<.5?takeWeapon(ruin?wsRuin():findWeapon(rare)):grTake(grFind(rare,ruin));
const grStock=(t,slot)=>{const day=floor(Date.now()/864e5),top=t.cap?999:t.size>5?560:360,own=Object.values(GEAR).filter(w=>w.slot===slot&&w.home?.includes(t.country)),a=Object.values(GEAR).filter(w=>w.slot===slot&&w.price&&!w.set&&w.price<=top).map((w,i)=>[H(t.i,i,611+day+slot.length),w]).sort((x,y)=>x[0]-y[0]).slice(0,t.cap?4:3).map(q=>q[1]);return own.concat(a).map((w,i)=>{let k=0;return grGet(grRoll(w.id,t.cap?1:0,()=>H(t.i*7+i,k++,day+577+slot.length)))}).sort((x,y)=>x.price-y.price)};
const grCost=(w,at)=>ltCost(w,at);
const grFit=(id,at)=>{const w=grGet(id),c=w&&grCost(w,at),i=G.pack.indexOf(id);if(!w||i<0)return;if(G.lum<c){say('You need '+c+' Lumens.');return}const old=(w.parts||[]).find(p=>p.at===at),rest=(w.parts||[]).filter(p=>p.at!==at);let key='',p;for(let t=0;t<30&&(!key||G.pack.includes(key));t++){p=grPart(w,at,1,random,old?.k);key=ltId(w.base,w.maker,rest.concat(p))}if(G.pack.includes(key))return;
  G.lum-=c;G.pack[i]=key;for(const s of GRWEAR)if(G.gear[s]===id)G.gear[s]=key;grSet();save();say('Fitted '+grName(p)+': '+grDoes(p),4200);return key};
const grSell=id=>{if(grOn(id))return;const w=grGet(id);G.pack=G.pack.filter(k=>k!==id);G.lum+=ltWorth(w);save();say('Sold '+w.name+' for '+ltWorth(w)+' Lumens.')};

/* ---------- the panel ---------- */
let grTab='weapon',grOpen='';
const grCard=(w,smith,again)=>{const d=E('div','ltc'),r=E('div','up'),l=E('button','ltn'),op=grOpen===w.id,on=grOn(w.id);l.append(grIcon(w.id),E('b','',w.name),E('small','',RARITY[w.rar]+(on?', worn':'')),ltPips(w),bgDiff(w));if(bgNew.has(w.id))l.querySelector('small').append(E('span','newt',' New'));l.setAttribute('aria-expanded',op);l.onclick=()=>{grOpen=op?'-':w.id;again()};const u=E('button',on?'on':'',on?'Take off':'Wear');u.setAttribute('aria-pressed',on);u.onclick=()=>{on?grOff(w.id):grWear(w.id);grOpen=w.id;again()};r.append(l,bgPick?bgBox(w,again):u);d.append(r);if(!op)return d;
  d.append(...grTells(w));const[pw,pb]=bgFold('parts','Attachments, '+(w.parts||[]).length+' of 5');d.append(pw);grPlaces(w).forEach((n,at)=>{const p=(w.parts||[]).find(p=>p.at===at),s=E('div','lts'),t=E('div');t.append(E('b','',n+': '+(p?grName(p):'empty')));if(p)t.append(E('small','',grDoes(p)));s.append(t);if(smith){const c=grCost(w,at),b=E('button',G.lum>=c?'go':'',(p?'Change ':'Fit ')+c);b.setAttribute('aria-label',(p?'Change ':'Fit ')+n+' for '+c+' Lumens');b.disabled=G.lum<c;b.onclick=()=>{const k=grFit(w.id,at);if(k)grOpen=k;again()};s.append(b)}pb.append(s)});
  if(!on){const b=E('button','lte','Sell for '+ltWorth(w)+' Lumens');b.onclick=()=>{grSell(w.id);again()};d.append(b)}return d};
const grTells=w=>{const l=[E('p','ltt',mText(w.mods))];if(w.maker)l.push(E('p','ltt',LTMAKER[w.maker][0]+': '+mText(GRMAKER[w.maker])));if(w.lg)l.push(E('p','ltt',lgText(w.lg)+'.'));if(dcTale(w))l.push(E('p','ltt','“'+dcTale(w)+'”'));if(w.set){l.push(E('p','ltt','“'+w.tale+'”'));if(w.reg)l.push(E('p','ltt','A legend of '+LGREG[w.reg]+'.'),rsFold(w.reg));if(w.home)l.push(E('p','ltt','Made in '+w.home.join(', ')+'.'));l.push(E('p','ltt',(w.reg?'Also counts':'Counts')+' for the weapon set: '+WSET[w.set].name+'.'))}return l};
const grPanel=(b,again)=>{const row=E('div','grtabs');for(const[k,n]of[['weapon','Weapons'],['head','Helmets'],['body','Armor'],['trinket','Trinkets']]){const q=E('button',grTab===k?'on':'',n);q.setAttribute('aria-pressed',grTab===k);q.onclick=()=>{grTab=k;grOpen='';bgPick=null;again();document.querySelector('.grtabs')?.scrollIntoView({block:'start'})};row.append(q)}b.append(row);if(grTab==='weapon')return weaponPanel(b,again);
  const S=GRSLOT[grTab],t=here&&here.d<here.t.rad+40&&!hero.fly?here.t:null,l=bgSorted(bgBag(),G.pack);if(grTab==='trinket')b.append(E('p','','Wear two at a time.'));
  if(grTab!=='trinket'){const q=E('button',G.bare?.[grTab]?'':'on',G.bare?.[grTab]?'Hidden on hero':'Shown on hero');q.setAttribute('aria-pressed',!G.bare?.[grTab]);q.onclick=()=>{G.bare={...(G.bare||{}),[grTab]:!G.bare?.[grTab]};grSet();save();again()};b.append(q)}
  b.append(bgTools(again));
  if(!l.length)b.append(E('p','','None yet. Buy one from a smithy, open chests or defeat monsters.'));for(const w of l)b.append(grCard(w,!!t,again));
  hdPanel(b,t,grTab,again);const[sw,sb]=bgFold('smithy',t?t.name+' smithy':'Smithy');b.append(sw);if(!t){sb.append(E('p','','Visit a town to buy '+S[1].toLowerCase()+' and to fit attachments.'));return}
  if(bdPriceText())sb.append(E('p','',bdPriceText()));
  for(const w of grStock(t,grTab)){const r=E('div','up'),l=E('div');l.append(grIcon(w.id),E('b','',w.name),...grTells(w));for(const p of w.parts||[])l.append(E('small','',grName(p)+': '+grDoes(p)));l.append(bgDiff(w));const have=G.pack.includes(w.id),pr=round(w.price*bdPrice()),u=E('button',!have&&G.lum>=pr?'go':'',have?'Owned':pr+' Lumens');u.disabled=have||G.lum<pr;u.onclick=()=>{G.lum-=pr;bdBought();const s=grTake(w.id);say(s.replace('Found','Bought'));save();again()};r.append(l,u);sb.append(r)}};
