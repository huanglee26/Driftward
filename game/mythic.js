'use strict';
/* Mythic weapons (the owner's wish, 30 Dec 2026): ten, one for each lore region and one of each weapon type. The only way to get one is to reach the bottom
   of that region's labyrinth (labyrinth.js). They come from the deepest tale of their land, never from a god of a living faith, and they are not the
   lore's secret relics (LORE.md 14.1), which stay unspoken. Each has a legend's effect (lg) and a deed of its own that comes every so many hits (my).
   They count for their region's set. Loaded after regions.js. Names start with mw. */
RARITY[6]='Mythic';WBYP[6]=1;IKFRAME[6]='#7df0e0';
/* id, type, region, name, tale, element, effect, extras, shape, colours, hits, what the player reads */
const MWROWS=[
 ['w_mw_sea','dagger','sea','The Seventh Moon','Seven moons once hung over the islands. Bakunawa swallowed six. This is a sliver of the one it gave back.','light','crit:edge',{crit:.14,dmg:.3},'mwmoon',['#fff3c0','#d8a83a','#2a3a6a','#fff8dc'],24,'the seventh moon rises: heavy light damage all around, and you heal 12% HP'],
 ['w_mw_eas','gun','eas','First Thunder of the Year','Bamboo, black powder and red paper. It was made to wake a whole street at midnight.','fire','nth4:burn',{dmg:.25},'mwbamboo',['#d8c46a','#e8b83a','#c0342e','#ff8a3a'],20,'the whole string goes off: heavy fire damage all around, and enemies flee'],
 ['w_mw_sas','staff','sas','Jewel of the Lowest Court','In the seventh world below there is no sun. The serpents carry their own light.','water','nth5:mana',{crit:.08},'mwjewel',['#8fe0c8','#f0c24a','#3f7a5a','#6ff0c0'],16,'the jewel opens: water damage all around, and a ward for 30% of your HP'],
 ['w_mw_mea','bow','mea','The Tamarisk Bow','The Simurgh showed Rostam one branch by the sea, and told him what it would cost to use it.','wind','nth5:sunder',{pierce:1,dmg:.25},'recurve',[,'#f0a43a','#7a3f5a'],18,'one arrow finds the strongest enemy near you, whatever stands between, and deals eight times the damage'],
 ['w_mw_afr','whip','afr','The First Thread','Before there was a web there was one thread. Every story has hung from it since.','dark','nth6:slow',{dmg:.25},'',[,'#f6d25a','#3a2a4a'],20,'every enemy near you is tied up for 2 seconds, and your skills are ready 3 seconds sooner'],
 ['w_mw_nee','sword','nee','Kladenets','The sword under the oak needs a hand to wake it. After that it does not need one.','ice','kill:haste',{dmg:.3},'mwklad',['#cfe8ff','#d8b04a','#5a2a34','#8fdcff'],22,'the sword leaves your hand and fights beside you for 6 seconds'],
 ['w_mw_weu','hammer','weu','Mason of One Night','She carried the stones in her apron. By morning there was a castle, and nobody had heard a sound.','earth','nth5:stun',{dmg:.3},'mwtower',['#d8d4cc','#4a7ac0','#8a5a3a','#ffd84a'],15,'a tower comes down around you: heavy earth damage, stunned enemies and broken shields'],
 ['w_mw_med','fist','med','Horns of Asterion','He had a name, before he was a monster. It means the one of the stars.','','nth7:might',{dmg:.3},'claw',['#e8b45a','#c0523a','#5a2a24'],24,'you charge like the bull: damage all around, then 8 seconds of speed and 40% more damage'],
 ['w_mw_ame','axe','ame','Axe of Two Dawns','The Amaru has two heads. One looks at the world below, the other at the morning.','fire','nth5:bleed',{dmg:.3},'mwtwin',['#ffc04a','#3fb0a0','#7a3a2a','#ff6a3a'],18,'two dawns break, one after the other: fire all around, then water'],
 ['w_mw_oce','spear','oce','Tooth of the River Guardian','It was given, not taken. The guardian grows a new one every hundred years, and remembers who has the old.','water','nth6:ward',{dmg:.3},'mwtooth',['#f4f0e0','#3fa08a','#5a3a2a','#8ff0e0'],20,'a great wave rolls out from you: water damage, enemies are thrown back, and you take 25% less damage for 8 seconds']];
Object.assign(WPART,{
 mwmoon:[2,3,['.....LLLL...','...LLLMMML..','..LLMM...ML.','wWgMMM......','gWwgMM......','.g.DMMM.....','...DDMMMM...','.....DDDD...']],
 mwbamboo:[6,3,['......gLLLLgLLLLgLLLL.','......gMMMMgMMMMgMMMMe','.wwwwwgLLLLgLLLLgLLLLE','wwWwwwgMMMMgMMMMgMMMMe','wW.g..gDDDDgDDDDgDDDD.','...g..................','...w..................']],
 mwjewel:[9,4,['..................gg.gg...','.................gL...Lg..','.................g..ee.Lg.','..................geeeeg..','wwWwwwwWwwwwwWwwwgeeEEeeg.','..................gEEEEg..','.................g..EE.Dg.','.................gD...Dg..','..................gg.gg...']],
 mwklad:[2,2.5,['.....g..............','.....gLLLLLLLLLLLL..','wWwWwgMMMMMMMMMMMMM.','wWwWegeMeeMeeMeeMMMM','.....gDDDDDDDDDDDDD.','.....G..............']],
 mwtower:[2,4,['........L.L.L.L','........LLLLLLL','........gMMMMMg','........MeMMeMD','wWwwWwwwgMMMMMg','........MMMMMMD','........MeMMeMD','........gDDDDDg','........D.D.D.D']],
 mwtwin:[2,4,['.....LLLL.LLLL.','.....MMMMMMMMM.','......MMMgMMM..','.......Megg....','wWwwWwwwgeegwwe','.......Megg....','......MMMgMMM..','.....DDDDDDDDD.','.....DDDD.DDDD.']],
 mwtooth:[10,2,['......................gg.LLLL...','.....................gee.MMMMLL.','wwWwwwwWwwwwWwwwwWwwwgeegMMMMMMM','.....................gEE.DDDDMM.','......................gg..DDD...']]});
const mwBase={sword:[52,0],axe:[52,0],spear:[51,0],dagger:[47,0],bow:[50,0],gun:[52,0],staff:[15,36],whip:[50,0],fist:[51,0],hammer:[50,0]};
for(const[id,type,reg,name,tale,elem,eff,mod,shape,col,n,txt]of MWROWS){const b=mwBase[type],q=LGBASE[type];WEAP[id]={id,base:id,name,type,atk:b[0],mag:b[1],elem,price:0,rar:6,reg,lg:lgRead(eff),my:{n,k:reg,txt}};DCITEM[id]=tale;
 WMOD[id]={...mod,dmg:(mod.dmg||0)+q[2]*.6};WMOD[id].t=lgText(WEAP[id].lg)+'. Every '+n+' hits '+txt;WPCOL[id]=col;if(WPART[shape])WPSHAPE[id]=shape;if(type==='gun')WGUN[id]={mag:9,m:2.5,d:.36,h:.05,re:1.7,pierce:3,far:220,t:'Three bamboo barrels, tied with red paper'}}
/* ---------- the deeds ---------- */
let mwHits=0,mwTwin=0,mwBlade=null;
const mwCol=el=>(elemOf(el)||elemOf('light')).c,mwName=()=>WEAP[curW().base].name;
const MWDO={
 sea:()=>{rsBlow(125,3.2,mwCol('light'),f=>ail(f,'blind',1),{el:'light'});lgHeal(.12)},
 eas:()=>{rsBlow(130,2.8,mwCol('fire'),f=>{ail(f,'burn',2.4);const x=f.x-hero.x,y=f.y-hero.y,d=hypot(x,y)||1,k=f.m.tier>3||f.lead?.3:1;f.kx=x/d*220*k;f.ky=y/d*220*k},{el:'fire'});for(let i=0;i<7;i++){const a=i/7*TAU,x=hero.x+cos(a)*62,y=hero.y+sin(a)*44;puff(x,y,9,i%2?'#ffd25e':'#ff6a3a',60,70)}},
 sas:()=>{rsBlow(115,2.6,mwCol('water'),f=>ail(f,'poison',1.6),{el:'water',snake:true});hero.ward=max(hero.wardT>0?hero.ward:0,maxHp()*.3);hero.wardT=10},
 mea:()=>{const q=rsNear(210).sort((a,b)=>b.hp-a.hp)[0];if(!q)return;const x=q.x-hero.x,y=q.y-hero.y,d=hypot(x,y)||1;fx.push({k:'zap',x:hero.x,y:hero.y-12,x1:q.x,y1:q.y-8,t:0,l:.4,c:['#ffffff','#ffe27a','#e8823a'],s:7});wpHit(q,8,{...curW(),elem:'wind'},x/d,y/d,true,{kb:80,brk:3},{sub:1})},
 afr:()=>{for(const f of rsNear(150)){ail(f,'stun',1,2);ail(f,'slow',1,5);fx.push({k:'zap',x:hero.x,y:hero.y-16,x1:f.x,y1:f.y-8,t:0,l:.6,c:['#ffffff','#f6d25a','#8a6a3a'],s:floor(random()*999)})}for(const k in cds)cds[k]-=3},
 nee:()=>{mwBlade={t:6,n:0,x:hero.x,y:hero.y-18,a:0}},
 weu:()=>{rsBlow(120,3.1,mwCol('earth'),f=>{chipShield(f,maxShield(f.m)*.3);ail(f,'stun',1,1.3)},{el:'earth',brk:3});for(let i=0;i<4;i++){const a=i/4*TAU+.6;fx.push({k:'crack',x:hero.x+cos(a)*46,y:hero.y+sin(a)*32,t:0,l:.9,s:i*17})}},
 med:()=>{rsBlow(105,2.3,mwCol('earth'),()=>{},{kb:180});hero.haste=max(hero.haste||0,8);hero.might=max(hero.mightT>0?hero.might:1,1.4);hero.mightT=max(hero.mightT||0,8)},
 ame:()=>{rsBlow(120,2.1,mwCol('fire'),f=>ail(f,'burn',2),{el:'fire'});mwTwin=.75},
 oce:()=>{rsBlow(130,2.5,mwCol('water'),f=>ail(f,'slow',1,3),{el:'water',kb:260});hero.lgGuard=max(hero.lgGuard||0,time+8)}};
const mwStrike=W=>{const e=WEAP[W.base]?.my;if(!e)return;if(++mwHits<e.n)return;mwHits=0;fx.push({k:'num',x:hero.x,y:hero.y-46,t:0,l:1.5,n:mwName(),c:'#a8fff0'},{k:'column',x:hero.x,y:hero.y,t:0,l:.6,c:['#ffffff','#7df0e0']});MWDO[e.k]()};
const mwStep=dt=>{if(mwTwin>0&&(mwTwin-=dt)<=0){mwTwin=0;rsBlow(130,2.1,mwCol('water'),f=>ail(f,'slow',1,3),{el:'water'})}
 const b=mwBlade;if(!b)return;b.t-=dt;b.n-=dt;b.a+=dt*(b.hit>0?26:5);b.hit=max(0,(b.hit||0)-dt);const q=rsNear(130).sort((p,r)=>hypot(p.x-b.x,p.y-b.y)-hypot(r.x-b.x,r.y-b.y))[0],tx=q?q.x:hero.x+cos(time*2)*20,ty=q?q.y-10:hero.y-20+sin(time*2)*8;b.x+=(tx-b.x)*ease(9,dt);b.y+=(ty-b.y)*ease(9,dt);
 if(q&&b.n<=0&&hypot(q.x-b.x,q.y-10-b.y)<22){b.n=.4;b.hit=.2;const x=q.x-hero.x,y=q.y-hero.y,d=hypot(x,y)||1;wpHit(q,.95,{...WEAP.w_mw_nee},x/d,y/d,false,{kb:20,brk:1},{sub:1})}if(b.t<=0||hero.fly){puff(b.x,b.y,12,'#cfe8ff',40,40);mwBlade=null}};
const mwDraw=()=>{const b=mwBlade;if(b)wpPut('w_mw_nee',b.x,b.y,b.a)};
