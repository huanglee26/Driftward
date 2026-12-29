'use strict';
/* What each class learns. The owner's wish (28 Dec): the points a player puts into a class teach its skills, more points
   teach rarer and stronger ones, and every other skill is found in the world (learn.js). Names here start with ph.
   Loaded after classdata.js and before skills.js. The tree's own six skills are not repeated here.

   A row: name, damage type, shape, range, size, cooldown, power, text, extra. What the extra words of this file mean:
   wardx  more damage while a ward protects the hero         night   more at night
   stride more while on the move                              still   more after standing still for a second
   chart  more on monsters with a known weakness              vow     costs this part of the hero's full HP
   echo   strikes again a second later at this strength       song    heals the hero and the party by this part
   land   takes the element of the ground under the hero */
const PHNEW={
 /* Warrior */
 ph_w1:['Lion’s Charge','weapon','dash',120,16,48,9.2,'Charge through every enemy in your path. You cannot be hit while charging. May inflict Stun.',{ult:1,st:'stun',ch:.5,wide:20}],
 /* Guardian: the shield is the weapon */
 ph_gd1:['Shield Throw','weapon','bolt',150,0,7,2.6,'Hits one enemy. +50% damage while your ward holds.',{wardx:.5}],
 ph_gd2:['Rampart','weapon','nova',0,58,46,4.4,'Hits everything around you and absorbs damage up to 35% of your HP for 10 seconds.',{ult:1,ward:[.35,10]}],
 ph_gd3:['Shield Rush','weapon','dash',92,14,8.5,3,'Dash through enemies. +50% damage while your ward holds. May inflict Stun.',{wardx:.5,st:'stun',ch:.5}],
 ph_gd4:['Hold the Line','weapon','line',100,14,8,3.1,'Drives back every enemy in a line. +50% damage while your ward holds.',{wardx:.5,kb:190}],
 ph_gd5:['Gate of Bronze','light','buff',0,0,50,0,'Absorbs damage up to 80% of your HP for 12 seconds. Attackers are hurt.',{ult:1,ward:[.8,12],thorns:1}],
 ph_gd6:['Watchman’s Meal','light','heal',0,0,18,0,'Restores 40% HP over 8 seconds. Absorbs damage up to 20% of your HP for 8 seconds.',{regen:[.4,8],ward:[.2,8]}],
 ph_gd7:['Answering Blow','weapon','arc',54,1,9,4.2,'Hits everything around you. +50% damage while your ward holds. Very heavy stagger.',{wardx:.5,brk:3}],
 ph_gd8:['No One Passes','weapon','nova',0,76,54,7,'Hits everything around you. +50% damage while your ward holds. May inflict Stun.',{ult:1,wardx:.5,st:'stun',ch:.7}],
 /* Blacksmith: heat and heavy iron */
 ph_bs1:['Red-hot Rivets','fire','fan',120,5,7.5,1.05,'Five rivets in a spread. May inflict Burn.',{ty:'attack',st:'burn',ch:.4}],
 ph_bs2:['Whetstone','light','buff',0,0,20,0,'Damage +30% for 12 seconds. Your next skill deals 40% more.',{might:[1.3,12],focus:1.4}],
 ph_bs3:['Bellows','fire','nova',0,60,9,2.5,'A blast of hot air throws enemies back. May inflict Burn.',{ty:'attack',kb:190,st:'burn',ch:.6}],
 ph_bs4:['Hammer of the Deep Forge','hammer','spot',120,40,10,5.2,'A great hammer falls on an area. Massive stagger.',{wait:.4,brk:5}],
 /* Gunner: rounds and powder */
 ph_gu1:['Nine in the Air','gun','fan',130,9,46,1.35,'Nine shots in a wide spread.',{ult:1}],
 ph_gu2:['Powder Trail','fire','field',110,28,9,.72,'Burning powder on the ground for 3 seconds. May inflict Burn.',{ty:'attack',dur:3,st:'burn',ch:.5}],
 ph_gu3:['Fast Hand','gun','bolt',170,0,5.5,3.3,'One fast shot. Always a critical hit.',{crit:1}],
 ph_gu4:['Tumble Shot','gun','fan',120,3,6.5,1.5,'Three shots, then you move and attack faster for 4 seconds.',{haste:4}],
 ph_gu5:['Storm Cartridge','thunder','chain',150,6,9,2.3,'Jumps between up to 6 enemies. May inflict Stun.',{ty:'attack',st:'stun',ch:.3}],
 /* Archer */
 ph_ar1:['Split Arrow','bow','chain',160,5,8,2.2,'One arrow jumps between up to 5 enemies.'],
 ph_ar2:['Heartwood Arrow','bow','bolt',180,0,7,4.4,'Hits one enemy. Inflicts Bleeding.',{st:'bleed',ch:1}],
 ph_ar3:['Tenth Sun','fire','line',200,10,9,5.4,'The arrow that brings down suns. Hits every enemy in a line. May inflict Burn.',{ty:'attack',st:'burn',ch:.8}],
 /* Cartographer: what is known can be hit */
 ph_ca1:['Pin on the Map','bow','bolt',160,0,7,2.7,'Hits one enemy and reveals its weaknesses. It takes 30% more damage for 6 seconds.',{mark:6,reveal:1}],
 ph_ca2:['Contour Cut','dagger','arc',44,0,5.5,2.9,'Hits enemies in front of you. +40% damage if you know a weakness.',{chart:.4}],
 ph_ca3:['Here Be Dragons','arcane','spot',150,50,46,6.6,'The edge of the map bites. Hits an area. +40% damage if you know a weakness.',{ult:1,wait:.4,chart:.4}],
 ph_ca4:['Short Route','dagger','blink',140,0,8,3.2,'Appear behind an enemy. +40% damage if you know a weakness.',{chart:.4}],
 ph_ca5:['Scale and Legend','weapon','buff',0,0,16,0,'Your next skill deals 50% more. Move and attack faster for 6 seconds.',{focus:1.5,haste:6}],
 ph_ca6:['Crossed Bearings','bow','line',170,8,7,3.6,'Hits every enemy in a line. +40% damage if you know a weakness.',{chart:.4}],
 ph_ca7:['Edge of the World','wind','field',150,60,48,1.4,'Pulls enemies in for 4 seconds. +40% damage if you know a weakness.',{ty:'attack',ult:1,dur:4,rate:.4,pull:46,chart:.4}],
 ph_ca8:['False Trail','arcane','spot',140,32,8.5,.6,'Casts on an area. Inflicts Blind.',{ty:'ailment',wait:.16,st:'blind',ch:1}],
 ph_ca9:['True North','bow','line',200,9,9,4.6,'Hits every enemy in a line. They take 30% more damage for 6 seconds.',{mark:6}],
 ph_ca10:['The World Drawn','bow','barrage',190,18,54,.72,'18 shots seek nearby enemies. +40% damage if you know a weakness.',{ult:1,chart:.4}],
 /* Wayfarer: never stops */
 ph_wf1:['Walking Thrust','spear','line',80,10,5.5,2.7,'Hits every enemy in a line. +40% damage on the move.',{stride:.4}],
 ph_wf2:['Roadside Tea','light','heal',0,0,14,.26,'Restores 26% of your HP. Removes ailments.',{cure:1}],
 ph_wf3:['Thousand-Mile Step','spear','dash',150,16,44,6.6,'Dash through enemies, then move and attack faster for 8 seconds.',{ult:1,wide:20,haste:8}],
 ph_wf4:['Dust Kick','earth','arc',54,0,7,1.4,'Hits enemies in front of you. Inflicts Blind.',{ty:'ailment',st:'blind',ch:1}],
 ph_wf5:['Roadrunner Volley','bow','fan',140,3,6.5,1.45,'Three arrows in a spread. +40% damage on the move.',{stride:.4}],
 ph_wf6:['Worn Boots','weapon','buff',0,0,18,0,'Move and attack faster for 10 seconds. Restores 20% HP over 8 seconds.',{haste:10,regen:[.2,8]}],
 ph_wf7:['Stampede of One','weapon','flurry',46,10,46,.9,'10 rapid hits in front of you. +40% damage on the move.',{ult:1,stride:.4}],
 ph_wf8:['Milestone','earth','spot',120,28,8,3.6,'A marker stone falls on an area. May inflict Stun.',{ty:'attack',wait:.3,fall:1,st:'stun',ch:.4}],
 ph_wf9:['Long Way Round','spear','arc',62,1,8.5,4.1,'Hits everything around you. +40% damage on the move.',{stride:.4}],
 ph_wf10:['Road Without End','weapon','leap',160,48,52,9,'Leap and crash down. +40% damage on the move. Then move and attack faster for 10 seconds.',{ult:1,stride:.4,haste:10}],
 /* Thief */
 ph_t1:['Thousand Cuts','dagger','flurry',44,12,46,.72,'12 rapid hits in front of you. May inflict Bleeding.',{ult:1,st:'bleed',ch:.3}],
 ph_t2:['Moonless Step','dagger','blink',140,0,9,4.6,'Appear behind an enemy. Always a critical hit. Inflicts Silence.',{crit:1,st:'silence',ch:1}],
 /* Vampire */
 ph_va1:['Red Mist','dark','field',150,48,46,1.15,'Dark damage in an area for 4 seconds. Restores 20% of your HP.',{ult:1,dur:4,mend:.2}],
 ph_va2:['Coffin Nail','dagger','line',120,8,7.5,3.7,'Hits every enemy in a line. Inflicts Bleeding.',{st:'bleed',ch:1}],
 ph_va3:['Crown of Thorns','dark','nova',0,60,9.5,3.4,'Dark damage around you. Restores 10% of your HP. May inflict Bleeding.',{mend:.1,st:'bleed',ch:.6}],
 /* Stargazer: the night sky */
 ph_sg1:['Falling Star','light','spot',150,26,7,2.8,'A star falls on an area. +40% damage at night.',{fall:1,wait:.32,night:.4}],
 ph_sg2:['Milky Way','light','line',190,26,46,6.4,'A river of stars. Hits every enemy in a line. +40% damage at night.',{ult:1,night:.4}],
 ph_sg3:['Moonlit Veil','light','buff',0,0,18,0,'Absorbs damage up to 30% of your HP for 10 seconds. Restores 20% HP over 8 seconds.',{ward:[.3,10],regen:[.2,8]}],
 ph_sg4:['Twin Stars','light','barrage',160,6,7.5,.75,'6 stars seek nearby enemies. +40% damage at night.',{night:.4}],
 ph_sg5:['Supernova','fire','nova',0,74,50,5.6,'Fire damage around you. +40% damage at night. May inflict Burn.',{ult:1,night:.4,st:'burn',ch:.6}],
 ph_sg6:['Gravity Well','dark','field',140,40,10,.92,'Pulls enemies in for 4 seconds. +40% damage at night.',{dur:4,pull:46,night:.4}],
 ph_sg7:['Fixed Star','light','buff',0,0,20,0,'Damage +35% for 12 seconds. Your next skill deals 40% more.',{might:[1.35,12],focus:1.4}],
 ph_sg8:['Night of Falling Stars','best','field',160,64,54,1.8,'The sky empties on an area for 5 seconds. +40% damage at night.',{ult:1,dur:5,night:.4}],
 /* Geomancer: the ground decides */
 ph_ge1:['Ground Swell','earth','line',110,16,7,2.8,'Hits every enemy in a line. Takes the element of the ground you stand on.',{land:1,kb:120}],
 ph_ge2:['Voice of the Land','earth','field',150,56,46,1.35,'Damage in an area for 4 seconds. Takes the element of the ground you stand on.',{ult:1,land:1,dur:4}],
 ph_ge3:['Wall of Rock','light','buff',0,0,18,0,'Absorbs damage up to 35% of your HP for 10 seconds. Attackers are hurt.',{ward:[.35,10],thorns:1}],
 ph_ge4:['Sinkhole','earth','field',130,38,9.5,.75,'The ground pulls enemies in for 4 seconds. Inflicts Slow.',{dur:4,pull:50,st:'slow',ch:1}],
 ph_ge5:['Old Volcano Wakes','fire','spot',150,56,50,8.2,'Fire damage in an area. May inflict Burn.',{ult:1,wait:.5,st:'burn',ch:.8}],
 ph_ge6:['Weathering','earth','nova',0,60,8.5,3.1,'Hits everything around you. Takes the element of the ground you stand on. Inflicts Slow.',{land:1,st:'slow',ch:1}],
 ph_ge7:['Root and Stone','light','heal',0,0,18,.3,'Restores 30% of your HP. Absorbs damage up to 25% of your HP for 8 seconds.',{ward:[.25,8]}],
 ph_ge8:['Four Corners','earth','nova',0,82,54,8,'Hits everything around you. Takes the element of the ground you stand on. May inflict Stun.',{ult:1,land:1,st:'stun',ch:.6}],
 /* Chronomancer: everything happens twice */
 ph_ch1:['Second Hand','arcane','bolt',160,0,6,2.1,'Hits one enemy, and again a second later at half strength.',{echo:.5}],
 ph_ch2:['Hour of Glass','best','spot',150,48,46,5,'Hits an area, and again a second later at half strength.',{ult:1,wait:.3,echo:.5}],
 ph_ch3:['Yesterday’s Blow','dagger','arc',46,0,6.5,2.5,'Hits enemies in front of you, and again a second later at half strength.',{echo:.5}],
 ph_ch4:['Slow Field','arcane','field',140,42,10,.72,'Time drags in an area for 4 seconds. Inflicts Slow.',{ty:'magic',dur:4,st:'slow',ch:1}],
 ph_ch5:['Early Morning','weapon','buff',0,0,17,0,'Move and attack faster for 8 seconds. Your next skill deals 50% more.',{haste:8,focus:1.5}],
 ph_ch6:['Broken Clock','arcane','barrage',180,14,48,.62,'14 shots seek nearby enemies. May inflict Stun.',{ty:'magic',ult:1,st:'stun',ch:.15}],
 ph_ch7:['Skipped Beat','arcane','blink',140,0,8.5,3.7,'Appear behind an enemy. Move and attack faster for 3 seconds.',{ty:'magic',haste:3}],
 ph_ch8:['Tomorrow’s Rain','thunder','spot',150,32,9,3.5,'Storm damage in an area, and again a second later at half strength.',{wait:.2,echo:.5}],
 ph_ch9:['The Same Minute Twice','arcane','nova',0,78,54,6,'Hits everything around you, and again a second later at half strength. Readies every other skill, except ultimates.',{ty:'magic',ult:1,echo:.5,reload:1}],
 /* Hermit: stands still */
 ph_he1:['Rooted Palm','fist','line',72,10,6,2.6,'Hits every enemy in a line. +50% damage after standing still for a second.',{still:.5}],
 ph_he2:['Breath of the Peak','light','heal',0,0,14,0,'Restores 30% HP over 6 seconds.',{regen:[.3,6]}],
 ph_he3:['Avalanche','ice','line',160,28,46,5.8,'Hits every enemy in a line and slows them. +50% damage after standing still for a second.',{ult:1,slow:4,still:.5}],
 ph_he4:['Silence of Snow','ice','nova',0,58,8.5,.9,'Casts on enemies around you. Inflicts Silence.',{ty:'ailment',st:'silence',ch:1}],
 ph_he5:['Empty Cup','light','buff',0,0,10,0,'Removes ailments. Your next skill deals 60% more.',{cure:1,focus:1.6}],
 ph_he6:['Falling Boulder','earth','spot',130,32,8,3.5,'A rock falls on an area. +50% damage after standing still for a second.',{wait:.4,fall:1,still:.5}],
 ph_he7:['Hundred Winters','ice','field',140,56,50,1.35,'Ice damage in an area for 5 seconds. May inflict Freeze. +50% damage after standing still for a second.',{ult:1,dur:5,st:'freeze',ch:.12,still:.5}],
 ph_he8:['Weathered Skin','weapon','buff',0,0,20,0,'Absorbs damage up to 55% of your HP for 12 seconds.',{ward:[.55,12]}],
 ph_he9:['One Quiet Blow','fist','arc',42,0,9,4.6,'Hits enemies in front of you. Always a critical hit. +50% damage after standing still for a second.',{crit:1,still:.5}],
 ph_he10:['The Mountain Answers','earth','nova',0,80,54,7.6,'Hits everything around you. +50% damage after standing still for a second. May inflict Stun.',{ult:1,still:.5,st:'stun',ch:.5}],
 /* Pilgrim: pays with his own strength */
 ph_pi1:['Barefoot Strike','fist','arc',42,0,5,3.2,'Hits enemies in front of you. Costs 3% of your HP.',{vow:.03}],
 ph_pi2:['Bowl of Rice','light','heal',0,0,13,.28,'Restores 28% of your HP.'],
 ph_pi3:['Walk Through Fire','fire','dash',130,16,44,8.6,'Dash through enemies. Inflicts Burn. Costs 10% of your HP.',{ty:'attack',ult:1,vow:.1,wide:18,st:'burn',ch:1}],
 ph_pi4:['First Bell','light','nova',0,60,8.5,2.9,'Light damage around you. May inflict Stun.',{st:'stun',ch:.4}],
 ph_pi5:['Vow of Thorns','light','buff',0,0,20,0,'Absorbs damage up to 30% of your HP for 12 seconds. Attackers are hurt. Damage +20% for 12 seconds.',{ward:[.3,12],thorns:1,might:[1.2,12]}],
 ph_pi6:['Hundred Palms','fist','flurry',44,12,48,.98,'12 rapid hits in front of you. Costs 10% of your HP.',{ult:1,vow:.1}],
 ph_pi7:['Lantern Road','light','line',150,12,7.5,4.5,'Light damage to every enemy in a line. Costs 4% of your HP.',{vow:.04}],
 ph_pi8:['Give Everything','light','buff',0,0,16,0,'Your next skill deals 120% more. Costs 12% of your HP.',{vow:.12,focus:2.2}],
 ph_pi9:['Journey’s End','light','spot',140,56,54,12.6,'A pillar of light falls on an area. Costs 20% of your HP.',{ult:1,vow:.2,wait:.4,fall:1}],
 /* Apothecary */
 ph_ap1:['Quicksilver','light','buff',0,0,18,0,'Move and attack faster for 8 seconds. Damage +20% for 10 seconds.',{haste:8,might:[1.2,10]}],
 ph_ap2:['Frost Vial','ice','spot',140,30,8,2.8,'Ice damage in an area. May inflict Freeze.',{wait:.16,st:'freeze',ch:.45}],
 ph_ap3:['Bitter Medicine','light','heal',0,0,14,.36,'Restores 36% of your HP. Removes ailments.',{cure:1}],
 ph_ap4:['Volatile Mix','best','field',140,40,9.5,1.05,'Elemental damage in an area for 4 seconds. May inflict Poison.',{dur:4,st:'poison',ch:.4}],
 /* Tamer */
 ph_ta1:['Crack the Whip','whip','line',90,9,5.5,2.6,'Hits every enemy in a line.'],
 ph_ta2:['Treats','light','heal',0,0,14,0,'Heals you and your party by 22%.',{song:.22}],
 ph_ta3:['Fetch','whip','bolt',150,0,7,3.2,'Hits one enemy. It takes 30% more damage for 6 seconds.',{mark:6}],
 ph_ta4:['Circle the Prey','whip','arc',64,1,8.5,3.8,'Hits everything around you. Inflicts Slow.',{st:'slow',ch:1}],
 ph_ta5:['One Pack','light','buff',0,0,24,0,'Damage +35% for 14 seconds. Heals you and your party by 15%. Your whole party strikes at once.',{might:[1.35,14],song:.15,call:1}],
 /* Bard: songs reach the whole party */
 ph_ba1:['Sharp Note','wind','line',130,10,6,2.6,'Wind damage to every enemy in a line.'],
 ph_ba2:['Walking Tune','weapon','buff',0,0,15,0,'Move and attack faster for 8 seconds. Heals you and your party by 8%.',{haste:8,song:.08}],
 ph_ba3:['Crescendo','wind','nova',0,68,46,5.4,'Wind damage around you. Heals you and your party by 15%.',{ult:1,song:.15}],
 ph_ba4:['Echoing Chorus','wind','chain',150,5,8,2.2,'Jumps between up to 5 enemies.'],
 ph_ba5:['Hearth Hymn','light','heal',0,0,17,0,'Heals you and your party by 18%. Restores 24% HP over 8 seconds.',{song:.18,regen:[.24,8]}],
 ph_ba6:['Dance of Knives','dagger','barrage',160,16,48,.6,'16 knives seek nearby enemies. Move and attack faster for 6 seconds.',{ult:1,haste:6}],
 ph_ba7:['Love Song','arcane','spot',140,34,9,.6,'Casts on an area. Inflicts Charm.',{ty:'ailment',wait:.16,st:'charm',ch:1}],
 ph_ba8:['Battle Anthem','weapon','buff',0,0,20,0,'Damage +40% for 14 seconds. Heals you and your party by 10%.',{might:[1.4,14],song:.1}],
 ph_ba9:['The Last Verse','light','nova',0,84,54,7.4,'Light damage around you. Heals you and your party by 30%. Damage +20% for 12 seconds.',{ult:1,song:.3,might:[1.2,12]}]};

/* points in a class for each step, and how rare the skill is (RARITY). Three of the ten steps are ultimates or more */
const PHPTS=[10,20,30,40,50,60,70,80,100,120],PHRAR=[0,1,2,2,3,3,4,4,5,5],PHLV=[5,10,15,20,25,30,36,42,50,60];
const PHPATH={
 W:'t_breaker t_reckless t_blades s_berserk t_rampage t_wall c_dragonjump c_holyblade t_unbreak ph_w1',
 GD:'barrier ph_gd1 ph_gd2 s_protect ph_gd3 ph_gd4 ph_gd5 ph_gd6 ph_gd7 ph_gd8',
 BS:'s_spark s_quench c_rune s_anvil ph_bs1 ph_bs2 s_titan ph_bs3 ph_bs4 c_legend',
 GU:'g_blast g_frost ph_gu1 ph_gu2 g_pierce ph_gu3 g_rail ph_gu4 ph_gu5 c_artillery',
 AR:'s_razorwind a_trap a_rain a_wind ph_ar1 ph_ar2 c_windwalker a_eagle ph_ar3 c_rangerlord',
 CA:'ph_ca1 ph_ca2 ph_ca3 ph_ca4 ph_ca5 ph_ca6 ph_ca7 ph_ca8 ph_ca9 ph_ca10',
 WF:'ph_wf1 ph_wf2 ph_wf3 ph_wf4 ph_wf5 ph_wf6 ph_wf7 ph_wf8 ph_wf9 ph_wf10',
 T:'t_mug t_smokescreen ph_t1 t_backstab t_piercer c_shadowclone c_headshot t_arrowstorm ph_t2 t_deathmark',
 VA:'drain v_charm ph_va1 s_darkpulse shadow ph_va2 c_nosferatu v_drainall ph_va3 c_bloodlord',
 SG:'tidal ph_sg1 ph_sg2 s_blind ph_sg3 ph_sg4 ph_sg5 ph_sg6 ph_sg7 ph_sg8',
 M:'fireball t_frostlance s_firestorm t_chain blizzard t_flamewall t_zero s_glacier s_flare c_ultima',
 GE:'stonespike ph_ge1 ph_ge2 ph_ge3 ph_ge4 s_cyclone ph_ge5 ph_ge6 ph_ge7 ph_ge8',
 CH:'ph_ch1 s_silence ph_ch2 ph_ch3 ph_ch4 ph_ch5 ph_ch6 ph_ch7 ph_ch8 ph_ch9',
 HE:'ph_he1 ph_he2 ph_he3 ph_he4 ph_he5 ph_he6 ph_he7 ph_he8 ph_he9 ph_he10',
 C:'t_smite t_regen c_saintlight t_blessmag holy cure t_judgment s_radiance t_resurrect t_holynova',
 PI:'ph_pi1 ph_pi2 ph_pi3 c_chakra ph_pi4 ph_pi5 ph_pi6 ph_pi7 ph_pi8 ph_pi9',
 AP:'p_acid p_smoke p_bomb ph_ap1 ph_ap2 ph_ap3 c_plague ph_ap4 p_elixir c_alchemist',
 TA:'ph_ta1 m_crack m_lord ph_ta2 m_wild ph_ta3 c_beastlord ph_ta4 ph_ta5 c_dragontamer',
 BA:'ph_ba1 ph_ba2 ph_ba3 s_sleep ph_ba4 ph_ba5 ph_ba6 ph_ba7 ph_ba8 ph_ba9',
 ME:'b_audit r_barter c_tycoon r_vault takeover r_rich c_guildmaster dividend b_bonus r_tycoon'};
const PHROW={},PHSTEP={};                                    // new rows with their level; class -> skill -> step
for(const c in PHPATH){PHPATH[c]=PHPATH[c].split(' ');PHSTEP[c]={};PHPATH[c].forEach((id,i)=>{PHSTEP[c][id]=i;const r=PHNEW[id],o=SKILL_OWN[id]??=[];if(!o.includes(c))o.push(c);if(r)PHROW[id]=[...r.slice(0,7),PHLV[i],r[7],r[8]||{}]})}

/* how rare: by its step in a class, by its place among the tree's six, or by the level it once had */
const phRar=s=>{for(const c in PHSTEP)if(s.id in PHSTEP[c])return PHRAR[PHSTEP[c][s.id]];for(const c in CLASSES){const i=CLASSES[c].skills.indexOf(s.id);if(i>=0)return[0,1,2,2,3,4][i]}return s.lv>900?3:s.lv<8?0:s.lv<16?1:s.lv<28?2:s.lv<40?3:s.lv<52?4:5};
const PHMUL=[1,1.04,1.08,1.13,1.19,1.26];                    // rarer skills are stronger; the tree's six grow by rank instead
const phTree=new Set(Object.values(CLASSES).flatMap(c=>c.skills));
const phPow=s=>phTree.has(s.id)||s.lv>900&&!s.fz?1:PHMUL[s.rar||0];

/* points spent in a class: the main class counts its own side of the tree, a subclass its lanes and the hybrid's */
const phPts=c=>{if(!G.cls)return 0;const own=ownNodes(),sub=mySub(),main=c===G.cls;if(!main&&c!==sub)return 0;let n=0;for(const q of treeNodes(G.cls,main?'':sub))if((main||/^[sh]:/.test(q.id))&&!isFree(q)&&own.includes(q.id))n+=q.cost;return n};
let phHave=new Set();                                         // what the points teach right now; read again with the tree
const phRead=()=>{phHave=new Set();if(!G.cls)return;for(const c of[G.cls,TREEF.sub&&mySub()])if(c){const n=phPts(c);PHPATH[c].forEach((id,i)=>{if(n>=PHPTS[i])phHave.add(id)})}};
/* skills anyone starts with */
const PHBASE={fire:1,slash:1,ice:2,heal:2};

/* ---------- what the words above do ---------- */
const PHLAND=['earth','wind','thunder','ice','fire','water','fire','ice'],PHDEEP={ice:'ice',ember:'fire',sand:'fire',green:'water',crypt:'dark'};
const phGround=()=>dn?PHDEEP[dn.th]||'earth':hero.boat?'water':PHLAND[biomeAt(hero.x,hero.y)]||'earth';
/* read when the button is pressed. Returns the skill as it will be cast */
const phCast=s=>{let k=1;if(s.wardx&&hero.ward>0&&hero.wardT>0)k+=s.wardx;if(s.night&&isNight())k+=s.night;if(s.stride&&hero.moving)k+=s.stride;if(s.still&&hero.still>=1)k+=s.still;
  if(s.vow){const n=min(G.hp-1,round(maxHp()*s.vow));if(n>0){G.hp-=n;fx.push({k:'num',x:hero.x,y:hero.y-20,t:0,l:.8,n,c:'#ff9a9a'})}}
  if(k===1&&!s.land)return s;const o={...s,pow:s.pow*k};if(s.land)o.el=phGround();return o};
const phKnown=f=>!!G.cards[f.m.id]||M('reveal')>0||(G.known[f.m.id]||[]).length>0;
const phSong=s=>{if(!s.song)return;const n=round(maxHp()*s.song*healPow());G.hp=min(maxHp(),G.hp+n);tpHeal(s.song);ntAid(s.song);fx.push({k:'num',x:hero.x,y:hero.y-26,t:0,l:1,n:'+'+n,c:'#a8f0a0'},{k:'ringfx',x:hero.x,y:hero.y,t:0,l:.6,c:'#ffd9f0'})};
let phAgain=[];                                               // echoes on their way
const phEcho=a=>{if(a.s.echo&&!a.echo)phAgain.push({t:1,a:{...a,echo:1,s:{...a.s,pow:a.s.pow*a.s.echo,echo:0,reload:0,haste:0}}})};
const phStep=dt=>{if(!phAgain.length)return;phAgain=phAgain.filter(e=>{e.t-=dt;if(e.t>0)return true;if(G.hp>0&&!hero.fly){fx.push({k:'circle',x:hero.x,y:hero.y,t:0,l:.35,c:e.a.c});castSkill(e.a)}return false})};
