'use strict';
/* Weapon sets from the lore (notes/LORE_DRIFTWARD.md, section 7): the lost arts of Windmere, the arms of legend, and the arms of the real world.
   This file adds to the tables of arms.js and loot.js: weapons, shapes, colours, five attachments for each set, and the set bonuses.
   Loaded after loot.js, before combat.js. Names start with ws. The seven relics of the lore are secret and must never be named here. */
const WSET={
 wm:{name:'Lost Arts of Windmere',col:'#1f6f68',from:'Found in the chests of old ruins',tiers:['Every 8th hit sends out a pulse around you','+15% attack speed','The pulse comes every 5th hit and is half as strong again','The drowned bells ring with every pulse: it stuns']},
 lg:{name:'Arms of Legend',col:'#8a4a10',from:'Won from the greatest monsters',tiers:['+30% damage to great monsters','Each monster you defeat adds 2% damage for 60 s, up to 20%','+15% critical chance','A tale that is told cannot die: you stand up again once every 60 s']},
 rw:{name:'Arms of the World',col:'#3f5a2a',from:'Sold and found in the land that made them',tiers:['+12% damage','+25% stagger','Ignores 30% of the shield','At home everywhere: homeland bonuses count in every land']}};
const WSNEED=[2,4,6,8];
/* id: [set, what is told about it, countries it comes from] */
const WSTALE={
 w_sparkblade:['wm','A hilt of green bronze. The blade is only light.'],w_tideaxe:['wm','A small engine turns inside the head. Nobody knows what feeds it.'],w_pistonlance:['wm','It strikes by itself, a moment before you do.'],w_clockfangs:['wm','Two knives that keep perfect time.'],w_harp:['wm','Strung with light. It played in the halls before the sea came.'],
 w_repeater:['wm','It drinks from the air and is never empty for long.'],w_orrery:['wm','Little worlds circle its head. One of them is missing.'],w_eelcable:['wm','A line that once carried lightning from house to house.'],w_ringers:['wm','The bell ringers of Windmere wore them on the last night.'],w_drownbell:['wm','On calm nights, fishermen still hear its sisters under the North Sea.'],
 w_durendal:['lg','Roland tried to break it on a rock. The rock split.'],w_bunyan:['lg','The lumberjack’s axe. A forest could fall between two breaths.'],w_gaebulg:['lg','Cú Chulainn’s barbed spear. It opens inside the wound.'],w_carnwennan:['lg','King Arthur’s little dagger. It hides its bearer in shadow.'],w_tensuns:['lg','Nine suns fell to one archer. This is a piece of that day.'],
 w_freeshooter:['lg','Six bullets hit whatever you wish. The seventh is the devil’s.'],w_merlin:['lg','It chooses the spell. You only choose where to point it.'],w_gleipnir:['lg','Thin as a ribbon. It held the wolf Fenrir.'],w_nemean:['lg','Claws of the lion that no blade could cut.'],w_pestle:['lg','Baba Yaga rows her flying mortar with it. She will want it back.'],
 w_kampilan:['rw','The long war sword of the southern Philippines.',['Philippines']],w_macuahuitl:['rw','Hard wood edged with obsidian, from Aztec Mexico.',['Mexico']],w_daneaxe:['rw','The long-hafted axe of the Viking Age.',['Denmark','Norway','Sweden']],w_iklwa:['rw','The short stabbing spear of the Zulu.',['South Africa']],w_kukri:['rw','The curved knife of Nepal, carried by the Gurkhas.',['Nepal']],w_boomerang:['rw','A throwing stick of Aboriginal Australia.',['Australia']],
 w_mongolbow:['rw','The horn and sinew bow of the steppe riders.',['Mongolia']],w_jezail:['rw','The long musket of the Afghan mountains.',['Afghanistan']],w_shillelagh:['rw','A knotted blackthorn stick from Ireland.',['Ireland']],w_urumi:['rw','The flexible sword of Kerala, swung like a whip.',['India']],w_tekko:['rw','The iron knuckles of Okinawa.',['Japan']],w_lucerne:['rw','The pronged polehammer of the Swiss foot soldiers.',['Switzerland']]};
for(const id in WSTALE){const w=WEAP[id];[w.set,w.tale,w.home]=WSTALE[id]}

Object.assign(WGUN,{
 w_repeater:{mag:24,m:.6,d:.19,h:.03,re:.9,pierce:1,kb:24,t:'Recharges instead of reloading'},
 w_freeshooter:{mag:7,m:1.7,d:.5,h:.06,re:2.3,pierce:1,far:240,kb:80,seven:3,t:'The seventh bullet hits three times as hard'},
 w_jezail:{mag:1,m:5.1,d:.4,h:.08,re:1.75,pierce:3,far:270,kb:150,t:'One heavy shot, the longest reach of all old guns'}});
Object.assign(WMOD,{
 w_sparkblade:{wave:'last',wm:.5,wp:4,spd:.1,t:'The last slash throws light'},w_tideaxe:{burst:[32,.5],on:'last',t:'The last chop bursts with steam'},w_pistonlance:{spd:.2,rng:.15,brk:.6,t:'Attacks 20% faster, more stagger'},w_clockfangs:{spd:.2,crit:.08,t:'Attacks 20% faster'},w_harp:{fan:2,fm:.18,draw:.7,t:'Two more arrows of light, draws faster'},
 w_repeater:{home:5,t:'Its shots turn toward enemies'},w_orrery:{home:5,dbl:.3,t:'Its bolts turn toward enemies and often hit again'},w_eelcable:{chain:.35,t:'Lightning jumps to another enemy'},w_ringers:{burst:[38,.6],on:'last',t:'The last blow rings out all around'},w_drownbell:{echo:.6,brk:.8,t:'Every slam tolls a second time'},
 w_durendal:{crit:.12,brk:1,byp:0,wave:'last',wm:.4,wp:4,t:'Cuts stone: heavy stagger, and the last slash flies on'},w_bunyan:{kind2:'spin',rng:.3,dmg:.32,t:'Every chop is a wide, full spin'},w_gaebulg:{dbl:.3,ail:['bleed',.4],t:'Its barbs often hit again and cause bleeding'},w_carnwennan:{op:1,crit:.08,t:'Twice the damage to enemies at full HP'},w_tensuns:{boomC:.3,ail:['burn',.3],pierce:1,t:'Arrows burn, pierce and often explode'},
 w_freeshooter:{home:14,t:'Bullets find their target'},w_merlin:{prism:.4,mpx:3,t:'Often strikes with whatever the enemy fears most'},w_gleipnir:{dmg:.35,ail:['slow',.6],pull:1.7,rng:.12,t:'Binds: slows and pulls hard'},w_nemean:{tough:.12,spd:.25,ail:['bleed',.25],crit:.08,t:'25% faster, take 12% less damage. Causes bleeding'},w_pestle:{echo:.7,drain:.02,t:'Grinds twice, and heals you a little'},
 w_kampilan:{rng:.15,dmg:.1,t:'Longer and heavier than other swords'},w_macuahuitl:{ail:['bleed',.3],dmg:.05,t:'Causes bleeding'},w_daneaxe:{rng:.3,t:'Far-reaching chops'},w_iklwa:{spd:.3,rng:-.15,crit:.06,t:'Quick, close thrusts'},w_kukri:{ex:.45,dmg:.06,t:'+45% damage below 25% HP'},w_boomerang:{kind:'slash',throw:'boom',pierce:3,t:'Thrown: flies through enemies and comes back'},
 w_mongolbow:{draw:.6,spd:.12,t:'Draws and shoots faster'},w_shillelagh:{brk:1,dmg:.08,t:'Knocks hard: more stagger'},w_urumi:{dbl:.25,ail:['bleed',.2],t:'Its loose blade often hits twice and causes bleeding'},w_tekko:{spd:.18,t:'Attacks 18% faster'},w_lucerne:{rng:.2,byp:.3,t:'Its prongs ignore 30% of the shield'}});
/* attachments of each set, one for each place. They come on weapons of their set, and very rarely on others. */
Object.assign(LTPART,{
 WL:[0,'Sunken Lens','gun bow staff melee',q=>({nth:.9*q}),q=>'Every 4th hit deals +'+ltPc(.9*q)+' damage','wm'],
 WR:[1,'Everwound','gun bow staff melee',q=>({ramp:.018*q}),q=>'Each attack in a row is '+round(.018*q*1000)/10+'% faster, up to 30%','wm'],
 WT:[2,'Tidewound','gun bow staff melee',q=>({rollx:.7*q}),q=>'The first hit after a roll deals +'+ltPc(.7*q)+' damage','wm'],
 WE:[3,'Clockwork Eye','gun bow staff melee',q=>({crit:.07*q,home:3*q}),q=>'+'+ltPc(.07*q)+' critical chance, shots turn toward enemies','wm'],
 WS:[4,'Captive Spark','gun bow staff melee',q=>({prism:.2*q}),q=>ltPc(.2*q)+' chance to strike with what the enemy fears most','wm'],
 TD:[0,'Dragonbone','gun bow staff melee',q=>({big:.24*q}),q=>'+'+ltPc(.24*q)+' damage to great monsters','lg'],
 TO:[1,'Oathbound','gun bow staff melee',q=>({dmg:.09*q,tough:.04*q}),q=>'+'+ltPc(.09*q)+' damage, take '+ltPc(.04*q)+' less','lg'],
 TG:[2,'Giant’s','gun bow staff melee',q=>({brk:1.2*q}),q=>'+'+ltPc(.6*q)+' stagger','lg'],
 TF:[3,'Fated','gun bow staff melee',q=>({fate:.04*q}),q=>ltPc(.04*q)+' chance to deal four times the damage','lg'],
 TH:[4,'Dragonheart','gun bow staff melee',q=>({hurt:.4*q}),q=>'+'+ltPc(.4*q)+' damage while you are below 40% HP','lg'],
 RF:[0,'Folded Steel','gun bow staff melee',q=>({dmg:.17*q}),q=>'+'+ltPc(.17*q)+' damage','rw'],
 RR:[1,'Riveted','gun bow staff melee',q=>({spd:.07*q,brk:.4*q}),q=>ltPc(.07*q)+' faster, +'+ltPc(.2*q)+' stagger','rw'],
 RH:[2,'Rawhide','gun bow staff melee',q=>({crit:.05*q,tough:.04*q}),q=>'+'+ltPc(.05*q)+' critical chance, take '+ltPc(.04*q)+' less damage','rw'],
 RW:[3,'Whetted','gun bow staff melee',q=>({ails:[['bleed',.14*q]],dmg:.04*q}),q=>ltPc(.14*q)+' to cause bleeding, +'+ltPc(.04*q)+' damage','rw'],
 RS:[4,'Homeland','gun bow staff melee',q=>({soil:.25*q}),q=>'+'+ltPc(.25*q)+' damage in the land that made the weapon','rw']});

/* ---------- set bonuses ---------- one point for each of the two carried weapons of the set, and one for each of its attachments on the weapon in hand */
let wsNow={},wsHits=0,wsNth=0,wsKills=0,wsKillAt=-99,wsLand='',wsLandAt=-9;
const wsPoints=W=>W&&W.set?1+(ltGet(G.side)?.set===W.set&&G.side!==W.id||G.side===W.id&&ltGet(G.main)?.set===W.set?1:0)+(W.parts||[]).filter(p=>LTPART[p.k][5]===W.set).length:0;
const wsTier=n=>WSNEED.filter(v=>n>=v).length;
/* all points of a set: the weapon in hand, the other one, and worn gear. The set with the most is the one that counts. */
const wsAll=(s,W=curW())=>(W.set===s?wsPoints(W):0)+grPoints(s);
const wsCheck=()=>{rsCheck();const s=Object.keys(WSET).sort((a,b)=>wsAll(b)-wsAll(a))[0],t=wsTier(wsAll(s));wsNow={};if(!t)return;wsNow=s==='wm'?{bells:t>3,pulse:t>2?5:8,pm:t>2?1.2:.8,spd:t>1?.15:0}:s==='lg'?{rise:t>3,big:.3,tale:t>1?.02:0,crit:t>2?.15:0}:{home:t>3,dmg:.12,brk:t>1?.5:0,byp:t>2?.3:0}};
/* the country the hero stands in: the country of the nearest town */
const wsCountry=()=>{if(time-wsLandAt>2||time<wsLandAt){wsLandAt=time;wsLand=nearTown(hero.x,hero.y,6000)?.t.country||''}return wsLand};
const wsAtHome=W=>!!W.home&&(wsNow.home||W.home.includes(wsCountry()));
const wsGreat=f=>f.m.tier>3||f.m.area==='boss';
/* extra damage of a direct hit, added to the attachments' */
const wsMul=(f,W,mod)=>{let n=(wsNow.dmg||0)+(wsGreat(f)?(wsNow.big||0)+(mod.big||0):0)+(mod.hurt&&G.hp<maxHp()*.4?mod.hurt:0);if(wsNow.tale&&time-wsKillAt<60)n+=wsNow.tale*min(10,wsKills);if(W.home&&wsAtHome(W))n+=.15+(mod.soil||0);return n+rsMul(f)};
/* once for each direct hit: every fourth, after a roll, fate */
const wsStrike=mod=>{let n=0;if(mod.nth&&++wsNth%4===0)n+=mod.nth;if(mod.rollx&&hero.rolled){n+=mod.rollx;hero.rolled=false}if(mod.fate&&random()<mod.fate){n+=3;fx.push({k:'num',x:hero.x,y:hero.y-28,t:0,l:.7,n:'Fate!',c:'#ffe27a'})}return n};
const wsAfter=(W,m)=>{if(!wsNow.pulse||++wsHits%wsNow.pulse)return;const c=['#eafffb','#7ff4e8','#2f9c90'];fx.push({k:'ringfx',x:hero.x,y:hero.y,t:0,l:.5,c:c[1]});wpBurst(hero.x,hero.y,62,wsNow.pm,W,c);if(wsNow.bells)for(const f of rsNear(66))ail(f,'stun',1,.8)};
const wsKill=()=>{wsKills=time-wsKillAt<60?wsKills+1:1;wsKillAt=time};
/* ruins hold Windmere's lost arts; a land's own weapons are sold and found there */
const wsRuin=()=>ltRoll(pickFrom(Object.keys(WSTALE).filter(k=>WSTALE[k][0]==='wm')),1.5);
const wsLocal=country=>Object.keys(WSTALE).filter(k=>WSTALE[k][2]?.includes(country));
const wsBox=(s,n)=>{const S=WSET[s],t=wsTier(n),d=E('div','wsb'),h=E('b','',S.name+', '+n+(n===1?' piece':' pieces'));h.style.color=S.col;d.append(h);S.tiers.forEach((x,i)=>d.append(E('small',i<t?'on':'off',WSNEED[i]+': '+x)));return d};
const wsCard=w=>{if(!w.set)return dcTale(w)?[E('p','ltt','“'+dcTale(w)+'”')]:[];const n=wsAll(w.set,w),[f,x]=bgFold('tell '+w.set,'Set: '+WSET[w.set].name,false,n+(n===1?' piece':' pieces'));x.append(wsBox(w.set,n));const l=[E('p','ltt','“'+w.tale+'”'),f];if(w.reg)l.splice(1,0,E('p','ltt','A legend of '+LGREG[w.reg]+'.'),rsFold(w.reg));if(w.home)l.splice(1,0,E('p','ltt','Home: '+w.home.join(', ')+'. +15% damage there.'));return l};

/* ---------- pictures ---------- */
Object.assign(WPART,{
 w_sparkblade:[1,2,['...gG...........','...gg.EEEEEEEEE.','wWwgMeeeeeeeeeee','...gg.EEEEEEEEE.','...gG...........']],
 w_tideaxe:[2,4,['.......LLLLLL.','.......MMMMMMe','......gMeeMMMe','.......MeeMM..','wWwwWwwgMMMMg.','.......DDDDD..','........DDD...']],
 w_pistonlance:[10,2,['.................gg.........','wwWwwwwWwwwwWwwLLLLLLg.eeee.','wwWwwwwWwwwwWwwMeMeMegeeeeee','wwWwwwwWwwwwWwwDDDDDDg.eeee.','.................GG.........']],
 w_clockfangs:[1,2,['..g.......','..gLLLLL..','wWgMeMeMMe','..gDDDDD..','..G.......']],
 w_harp:[5,8,['.gg....','.MMe...','..MM...','...MM..','...eMM.','....MMg','.....Mg','.....gW','.....eW','.....gW','.....Mg','....MMg','...eMM.','...MM..','..MM...','.MMe...','.gg....']],
 w_repeater:[2,3,['....gg.gg.gg...','..LLLLLLLLLLL..','.MMeeMeeMeeMMe.','.MMMMMMMMMMMMee','.wWgDDDDDDDDDe.','.wW............','.ww............']],
 w_orrery:[9,4,['..................eee.....','.................g...g....','................g..e..g...','................g.eee.g.e.','wwWwwwwwWwwwwwWgg.eeE.g.ee','................g.eee.g.e.','................g..E..g...','.................g...g....','..................GGG.....']],
 w_drownbell:[2,4,['.........ggggg','.........MMMMM','........LMMMMM','.......gLMeeMM','wWwwWwwgMMeeMMe','.......gMMeeMMe','........DMMMMM','.........DDDDD','.........GGGGG']],
 w_durendal:[1,2.5,['...g..............','..gg..............','...gLLLLLLLLLLLL..','eWwgMgMMMMMMMMMMMM','...gMgMMMMMMMMMMM.','..GG..............','...G..............']],
 w_bunyan:[2,4,['......LLLLLLLLL','......MMMMMMMMM','.......MMMMMMM.','........gMMMg..','wWwwWwwwwgggww.','........gMMMg..','.........DDD...']],
 w_gaebulg:[10,2,['......................L.L.L....','.......................LMLMLL..','wwWwwwwWwwwwWwwwwWwwwgMMMMMMMMM','.......................DMDMDD..','......................D.D.D....']],
 w_freeshooter:[6,3,['.......ggggg...........','......gLLLLLLLLLLLLLLLe','.wwwwwMMMMMMMMMMMMMMMM.','wwWewwwwwwwwwwwwwwW....','wwW..gg................','wW.....................']],
 w_merlin:[9,3,['...............wwWw.......','................w..Ww.....','wwWwwwwWww.wwWww.eee.w....','..wwwWwwwwwwWwww.eeE.W....','................w.EE.w....','................WW..W.....','..................wW......']],
 w_pestle:[2,3,['........wwwwww','.......wLwwwww','wwwwwwwwLwwwww','wWwWwWwwwwwwWw','wWWWWWWwwwwwWW','.......WwwwWWW','........WWWWWW']],
 w_kampilan:[2,2,['.....g............','..WwggLLLLLLLLLLL.','WwwwwgMMMMMMMMMMMM','..W.gGMMMMMMMMMMMM','....G......DDDDDD.']],
 w_macuahuitl:[2,2,['......D.DD.DD.DD..','.....wDwDDwDDwDDw.','wWwWwwwwwwwwwwwwww','.....WDWDDWDDWDDW.','......D.DD.DD.DD..']],
 w_kukri:[1,1.5,['..gLLLL....','wWgMMMMMMM.','..GMMMMMMMM','.....DMMMMM','.......DDD.']],
 w_boomerang:[2,5,['...........','ww.........','wgw........','.wgw.......','..wgw......','...wwgwwgww','...WWWWWWWW']],
 w_iklwa:[6,1.5,['..........gLLLLLLL.','wwWwwwwwWwgMMMMMMMM','..........gDDDDDDD.','..........g........']],
 w_jezail:[7,3,['........gLLLLLLLLLLLLLLLL','.....wwwMMMgMMMMgMMMMgMMM','ww.wwwwwwwwwwwwwwwwW.....','wwwwW..g.................','.wwW.....................']],
 w_shillelagh:[8,2,['..................wwww...','..............W..wwLww...','wwWwwwwWwwwwWwwwwwwwwwW..','......W.......W..wwwWW...','..................WWW....']],
 w_lucerne:[8,4,['.....................L...','.....................M...','....................LMM..','....................MM...','wwWwwwwWwwwwWwwwwWwwgMMMMMMMM','....................MM...','....................MMDD.','...................MM.MM.','...................D...D.']]});
Object.assign(WPSHAPE,{w_carnwennan:'dagger',w_daneaxe:'axe'});
{const V=['#6fb8a4','#b98a4a','#3f4a5c','#7ff4e8'];for(const k in WSTALE)if(WSTALE[k][0]==='wm')WPCOL[k]=V}
Object.assign(WPCOL,{w_harp:['#6fb8a4','#b98a4a','#6fb8a4','#7ff4e8'],w_eelcable:[,'#7ff4e8','#3f7a74'],w_ringers:['#6fb8a4','#7ff4e8','#3f4a5c'],
 w_durendal:['#eef2f6','#f0bf3a','#a83a4a','#5fd0ff'],w_bunyan:['#c04a3a','#e8d8b8','#a9763f'],w_gaebulg:['#c8586a','#e8d8b8','#3a2430'],w_carnwennan:['#f0f0ea','#5a4a8a','#2e2a3a'],w_tensuns:[,'#ffe27a','#d8542a'],w_freeshooter:['#4a4a58','#d8b04a','#5a2430','#ff4a3a'],w_merlin:[,'#c9ced8','#8a6a4a','#8fb8ff'],w_gleipnir:[,'#ffffff','#b8c4f0'],w_nemean:['#e8b04a'],w_pestle:['#d8c0a0','#a9763f','#8a6040'],
 w_kampilan:['#c2ccd8','#c9a25a','#6a3a2a'],w_macuahuitl:['#59657a',,'#a9763f'],w_daneaxe:['#aeb8c4','#8a94a2','#9a6a40'],w_iklwa:['#b4bec9','#e0c090','#8a5a34'],w_kukri:['#c4ced9','#b98a4a','#4a3028'],w_boomerang:[,'#f0e0c0','#a85a34'],w_mongolbow:[,'#e8d8b0','#6a4030'],w_jezail:['#8a949f','#d8b04a','#7a4028'],w_shillelagh:['#8a6a50',,'#4a3028'],w_urumi:[,'#f4fbff','#a9b3bf'],w_tekko:['#6a7480'],w_lucerne:['#aeb8c4','#8a94a2','#8a5a34']});
