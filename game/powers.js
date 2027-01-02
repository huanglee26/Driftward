'use strict';
/* Powers from the tales (the owner's wish, 28 Dec 2026): some monsters do one thing no other skill does, taken from their lore. Names start with pw.
   PW: monster -> [[kind, name, options], ...]. Kinds in PWK are begun like any attack (the name floats up, a wind-up, then it happens) and a stagger
   break stops them; kinds in PWP work by themselves. The game explains nothing: players find the answer to each one for themselves. */
const PW={
/* ---- those who call others: the called fall away with their master, give nothing and cannot be sealed ---- */
ratking:[['call','Call the Swarm',{who:['rat'],n:3,max:6}]],
necro:[['call','Rise and Serve',{who:['skeleton'],n:2,max:4}]],
gashadokuro:[['call','Bones of the Starved',{who:['skeleton'],n:3,max:4}]],
wraithlord:[['call','Host of Lost Souls',{who:['ghost'],n:2,max:4}]],
webqueen:[['call','Hatch the Brood',{who:['spider'],n:2,max:4}],['patch','Steel Silk',{eff:'slow',n:4,r:20,l:7}]],
mambabarang:[['call','Open the Bamboo',{who:['beetle','scarabswarm'],n:2,max:4}]],
bandking:[['call','Whistle for the Gang',{who:['bandit'],n:2,max:3}]],
wolf:[['call','Howl for the Pack',{who:['wolf'],n:1,max:1,cd:24}]],
fenrirwhelp:[['call','Howl for the Pack',{who:['icewolf'],n:2,max:2}]],
bee:[['call','The Swarm Remembers',{who:['bee'],n:2,max:2,cd:24}]],
krampus:[['sing','Rattle of Chains',{f:58,l:1.8,c:'#c8c8d8'}],['call','Company of Imps',{who:['imp'],n:2,max:3}]],
ghostcaptain:[['call','All Hands',{who:['drownedsailor'],n:2,max:2}]],
pincoya:[['call','Dance to the Sea',{who:['crab'],n:3,max:4}]],
hojarasquin:[['call','Friends of the Forest',{who:['boar'],n:1,max:2}]],
papabois:[['call','The Cow-Horn',{who:['boar','wolf','jackalope'],n:3,max:4}]],
titan:[['call','King of the Ogres',{who:['ogre'],n:1,max:2,cd:16}],['rain','Heavy Steps',{n:4,r:26,gap:.55,mul:.9}]],
shahmaran:[['call','Queen of Snakes',{who:['tsuchinoko'],n:2,max:4}],['mend','Secret of Healing',{hp:.06}]],
eastbunny:[['call','Hidden Eggs',{who:['jackalope'],n:3,max:4}]],
dedmoroz:[['call','Guards of Snow',{who:['snowguard'],n:1,max:2,cd:16}],['rain','Three White Horses',{n:5,r:20,gap:.35,mul:.8,el:'ice'}]],
fatherxmas:[['call','Helpers in the Night',{who:['yulelad'],n:3,max:4}],['mend','Good Cheer',{hp:.05}]],
/* ---- death is not the end ---- */
lich:[['vessel','Phylactery',{hp:.08,back:.15}],['call','Rise and Serve',{who:['skeleton'],n:2,max:3}]],
koschei:[['vessel','Needle in an Egg',{hp:.14,back:.35,egg:1}]],
manananggal:[['half','Left Behind',{hp:.3}]],
sunbird:[['rise','Reborn from Ash',{n:1,hp:.4,el:'fire'}]],
bennu:[['rise','Morning Again',{n:1,hp:.4,el:'fire'}]],
firebird:[['rise','Reborn from Ash',{n:1,hp:.12,el:'fire'}],['rain','Burning Feathers',{n:6,r:17,gap:.3,mul:.8,el:'fire'}]],
simurgh:[['rise','Three Times the World Ended',{n:2,hp:.07,el:'light'}]],
glassgolem:[['rise','Whole Again',{n:1,hp:.4}]],
skeleton:[['rise','Still Standing',{n:1,hp:.3}]],
hydra:[['regrow','Two More Heads',{hp:.05}]],
slime:[['split','',{who:'slime',n:2}]],
gleam:[['gold','',{}]],
/* ---- eyes ---- */
basilisk:[['gaze','Deadly Gaze',{mul:1.4,l:1.5}]],
bazyliszek:[['gaze','Look of the Cellar',{mul:1.2,l:1.4}]],
cockatrice:[['gaze','Turn to Stone',{mul:.7,l:1.7}]],
boitata:[['gaze','Blinding Eyes',{mul:.7,l:.4,st:'blind'}]],
melusine:[['gaze','Do Not Look',{mul:1.1,l:1.4}],['patch','Saturday Bath',{eff:'slow',n:4,r:22,l:7}]],
/* ---- songs, chains and winds ---- */
sirena:[['sing','Song under the Waves',{f:50,l:2.6,c:'#9fe8ff'}]],
sirenqueen:[['sing','Song for a Whole Fleet',{f:62,l:2.6,c:'#f8d850'}]],
sirenwing:[['sing','Song from the Rocks',{f:46,l:2.2,c:'#a8e4f4'}]],
tiyanak:[['sing','A Baby Crying',{f:44,l:2.4,c:'#ffd9c9'}]],
kelpie:[['sing','Climb on My Back',{f:52,l:2,c:'#7fc4e8'}]],
grindylow:[['sing','Long Fingers',{f:46,l:1.8,c:'#8ac88a'}]],
ahuizotl:[['sing','Hand on the Tail',{f:54,l:1.8,c:'#7fa8e8'}]],
drowned:[['sing','Come Down with Us',{f:44,l:2,c:'#7fc4c4'}]],
maelstrom:[['sing','Eye of the Whirl',{f:64,l:2.6,c:'#7fc4e8'}]],
chipfalamfula:[['sing','The One Who Closes the River',{f:66,l:2.4,c:'#7fc4e8'}]],
cupid:[['sing','Golden Arrow',{f:58,l:2.4,c:'#ff9ad5'}]],
bigbadwolf:[['sing','Huff and Puff',{f:-96,l:1.6,c:'#e8f4ff',mul:.9}]],
/* ---- those who lead travellers astray: left is right for a while ---- */
tikbalang:[['lost','Walk in Circles',{l:4}]],
pixie:[['lost','Pixie-Led',{l:3}]],
curupira:[['lost','Backward Footprints',{l:4}]],
wisp:[['lost','Off the Path',{l:3}]],
/* ---- weather and heavy things ---- */
impundulu:[['rain','Lightning Bird',{n:5,r:17,gap:.4,mul:.9,el:'thunder'}]],
hawk:[['rain','Ride the Storm',{n:3,r:16,gap:.45,mul:.8,el:'thunder'}]],
inkanyamba:[['rain','Summer Storm',{n:6,r:18,gap:.38,mul:.85,el:'thunder'}]],
druk:[['rain','Voice of Thunder',{n:7,r:18,gap:.32,mul:.8,el:'thunder'}]],
kraken:[['rain','Eight Arms',{n:8,r:19,gap:.28,mul:.75,el:'ice'}],['sing','Pull Under',{f:60,l:2,c:'#7fa8e8'}]],
paulbunyan:[['rain','Ten Thousand Lakes',{n:5,r:26,gap:.5,mul:.9,el:'earth'}]],
beanstalk:[['rain','Fee-fi-fo-fum',{n:3,r:25,gap:.6,mul:.9}]],
pegasus:[['rain','Spring of the Muses',{n:6,r:18,gap:.34,mul:.8,el:'ice'}]],
chimera:[['rain','Three Heads',{n:6,r:19,gap:.34,mul:.8,el:'fire'}]],
befana:[['rain','Lumps of Coal',{n:7,r:16,gap:.28,mul:.75,el:'earth'}]],
turul:[['rain','Wings over the Plain',{n:6,r:18,gap:.32,mul:.8,el:'wind'}]],
/* ---- the ground is not safe ---- */
sandworm:[['burrow','Swim through Sand',{}]],
deathworm:[['burrow','Under the Gobi',{el:'thunder'}]],
dunescorpion:[['burrow','Wait for the Tremble',{}]],
isonade:[['burrow','The Barbed Fin',{el:'ice'}]],
spider:[['patch','Tunnel Web',{eff:'slow',n:2,r:19,l:7}]],
jorogumo:[['patch','By the Waterfall',{eff:'slow',n:4,r:20,l:7}]],
mushroom:[['patch','Sleepy Spores',{eff:'sleep',n:2,r:19,l:6}]],
sandman:[['patch','Sand in Your Eyes',{eff:'sleep',n:5,r:21,l:7}]],
jackfrost:[['patch','Ferns of Ice',{eff:'slow',n:6,r:22,l:8}]],
dragon:[['patch','Embers of the Hoard',{eff:'burn',n:5,r:20,l:6}]],
magmasalamander:[['trail','',{}]],
lavagolem:[['trail','',{}]],
/* ---- sun and moon ---- */
bakunawa:[['eclipse','Swallow the Moon',{}]],
minokawa:[['eclipse','Swallow the Moon',{}]],
bulgae:[['eclipse','Bite of the Sun',{}]],
/* ---- shells and mirrors ---- */
tortoise:[['shell','Into the Shell',{}]],
zaratan:[['shell','Only an Island',{}]],
ijapa:[['shell','Cracked Shell',{}]],
kimquy:[['shell','Golden Shell',{}],['rain','Claw of the Crossbow',{n:5,r:16,gap:.3,mul:.8,el:'light'}]],
hodag:[['shell','All Spikes',{sp:1}]],
thornbriar:[['shell','A Hundred Years of Thorns',{sp:1}]],
pufferspine:[['shell','Puff Up',{sp:1}]],
mirror:[['mirror','Yourself, but Wrong',{}]],
/* ---- tricksters ---- */
mirageserpent:[['decoy','Never Where It Is',{n:3}]],
kitsune:[['decoy','Fox Shapes',{n:3}]],
tanuki:[['decoy','Leaf on the Head',{n:2}]],
anansi:[['decoy','Tales within Tales',{n:3}],['patch','Web of Stories',{eff:'slow',n:3,r:20,l:7}]],
ghost:[['blink','Through the Wall',{}]],
kamaitachi:[['blink','The Unseen Cut',{st:'bleed'}]],
jerseydevil:[['blink','Out of the Pines',{}]],
sphinx:[['riddle','Riddle',{}]],
/* ---- thieves and drinkers ---- */
toyol:[['steal','',{}]],goblin:[['steal','',{}]],imp:[['steal','',{}]],harpy:[['steal','',{}]],
toothfairy:[['steal','',{}],['patch','Under the Pillow',{eff:'sleep',n:4,r:20,l:6}]],
leprechaun:[['gold','',{shy:1}]],
aswang:[['drain','',{}]],vampbat:[['drain','',{}]],chupacabra:[['drain','',{}]],strigoi:[['drain','',{}]],
/* ---- wails, size, tempers ---- */
banshee:[['doom','A Death Foretold',{}]],
nuno:[['doom','Curse of the Mound',{}]],
leshy:[['giant','Tall as the Trees',{}]],
berberoka:[['giant','Drink the River',{}]],
bulgasari:[['grow','',{}]],
bomb:[['fuse','',{}]],
jengu:[['mend','Bringer of Cures',{hp:.12}]],
unicorn:[['mend','Touch of the Horn',{hp:.08}]],
vila:[['mend','Round Dance',{hp:.12}]],
jaderabbit:[['mend','Elixir of Life',{hp:.07}],['rain','Pestle',{n:4,r:20,gap:.45,mul:.9}]],
kappa:[['bow','',{}]],
nian:[['fear','',{}]],
troll:[['sun','',{}]]};

/* bosses hit hard already: their powers do less, come less often, and take part of the time of a normal attack (measured with tools/bossbench.py) */
const PWBOSS={dmg:.55,wait:1.5};
const pwOf=(s,k)=>s.kin?null:(PW[s.m.id]||[]).find(p=>p[0]===k)||null;
const pwFloat=(s,n,c='#ffe0a8',l=1.2)=>{if(n)fx.push({k:'num',x:s.x,y:s.y-(s.z||0)-(s.prop?16:dpH(s.m))-10,t:0,l,n,c})};
/* those that cannot be sealed: the called, false shapes, things, and anything not really there */
const pwNoSeal=s=>!!(s.arn||s.kin||s.prop||s.downT>0||s.under);
const pwLive=s=>s.hp>0&&!s.gone&&foes.includes(s);
const pwKin=s=>foes.filter(f=>f.kin===s&&f.hp>0&&!f.prop&&!f.fake);
/* free ground near a place */
const pwSpot=(x,y,r0,r1,mode=0,hw=6)=>{for(let i=0;i<24;i++){const a=random()*TAU,r=r0+random()*(r1-r0),X1=x+cos(a)*r,Y1=y+sin(a)*r*.75;if(!blocked(X1,Y1,hw,mode)&&(mode===2)===(height(X1,Y1)<cfg.sea-WADE))return[X1,Y1]}return null};
const pwCall=(s,id,x,y,o={})=>{const f=addFoe(MONS[id],x,y,max(1,s.lv-1),{shiny:false});f.mode=MONS[id].fly?f.mode:s.mode===2&&MONS[id].area==='water'?2:height(x,y)<cfg.sea-WADE?2:MONS[id].fly?f.mode:0;f.kin=s;f.hp=f.mhp=max(1,round(f.mhp*(o.hp||.3)));f.sh=f.shm=f.sh*.35;f.mad=true;f.cd=.7+random()*.8;f.air=f.airT=.3;f.jump=12;puff(x,y,10,'#e8dcc0',30,40);fx.push({k:'ringfx',x,y,t:0,l:.35,c:'#cdaeff'});return f};
const pwThing=(s,kind,x,y,share)=>{const f=addFoe({...s.m,name:kind==='egg'?'Needle in an Egg':kind==='jar'?'Phylactery':'Lower Half',fly:false},x,y,s.lv,{shiny:false});f.hp=f.mhp=max(1,round(s.mhp*share));f.sh=undefined;f.prop=kind;f.kin=s;f.r=7;f.mode=0;f.mad=true;puff(x,y,12,'#cdaeff',30,40);return f};
const pwGone=s=>{s.hp=0;s.gone=true;puff(s.x,s.y-6,10,s.fake?'#e4dcff':'#cbbfe0',36,40)};
/* a marked circle that does something of its own when it closes; a roll slips through it as through any blow */
const pwZone=(s,x,y,r,l,o={})=>{const q=o.q||{el:o.el||'',st:o.st||'',ch:o.ch??.5};zones.push({x,y,r:o.raw?r:o.on?s.r+(r-s.r)*auMark(s.m):r*auMark(s.m),t:0,l,s,mul:(o.mul??1)*(isBoss(s.m)?PWBOSS.dmg:1),k:'power',q,c:foeCols(q),...(o.on?{on:1}:{}),fn:o.fn})};
const pwStun=(t,name,c)=>{if(random()<M('ailRes')*.6)return;hail.stun=max(hail.stun||0,t);hero.act=null;hero.stunName=name;fx.push({k:'num',x:hero.x,y:hero.y-34,t:0,l:1,n:name+'!',c})};

let pwPatch=[],pwDark=null,pwAsk=null; // ground that does something; the swallowed light; the Sphinx's question
const pwSet=(s,x,y,r,l,eff)=>{if(pwPatch.length<44)pwPatch.push({s,x,y,r,l,t:0,eff,in:0,seed:floor(random()*999)})};

/* ---------- powers that are begun ----------  W: wind-up, ok: may it begin, pre: at the start, go: when it is let go */
const PWK={
call:{W:.8,ok:(s,o)=>pwKin(s).length<o.max,go:(s,o)=>{const n=min(o.n,o.max-pwKin(s).length);for(let i=0;i<n;i++){const id=pickFrom(o.who),p=pwSpot(s.x,s.y,s.r+12,s.r+44,MONS[id].area==='water'&&s.mode===2?2:0)||(s.mode===2?pwSpot(s.x,s.y,s.r+10,s.r+44,2):null);if(p)pwCall(s,id,p[0],p[1],o)}s.cd=1.4}},
gaze:{W:1.15,ok:(s,o,d)=>d<125,go:(s,o)=>{const dx=s.x-hero.x,dy=s.y-hero.y,d=hypot(dx,dy)||1,sees=(hero.dx*dx+hero.dy*dy)/d>.25;fx.push({k:'ringfx',x:s.x,y:s.y-dpH(s.m)*.7,t:0,l:.5,c:'#ffe27a'});if(d>150||hero.fly||!sees)return;if(hero.act?.n==='roll'||hero.flash>0){hitHero(s,.1);return}hitHero(s,o.mul,{el:'arcane',st:'',ch:0});if(G.hp<=0)return;if(o.st)hail[o.st]=max(hail[o.st]||0,4),fx.push({k:'num',x:hero.x,y:hero.y-34,t:0,l:1,n:AIL[o.st][0]+'!',c:AIL[o.st][1]});else pwStun(o.l,'Stone','#d8d4c8')}},
sing:{W:.7,ok:(s,o,d)=>d<(o.f<0?90:135)&&(o.f<0||d>s.r+20),go:(s,o)=>{s.sing={t:o.l,o,note:0}}},
lost:{W:.8,ok:(s,o,d)=>d<130,pre:(s,o,W)=>pwZone(s,hero.x,hero.y,27,W+.1,{fn:()=>{if(hero.act?.n==='roll'||hero.flash>0){hitHero(s,.1);return}hero.lostT=o.l;fx.push({k:'num',x:hero.x,y:hero.y-34,t:0,l:1.1,n:'Lost!',c:'#bdf5d3'})}}),go:()=>{}},
rain:{W:.6,ok:(s,o,d)=>d<150,go:(s,o)=>{s.rain={n:o.n,t:0,i:0,o};s.cd=o.n*o.gap+.8}},
burrow:{W:.5,ok:(s,o,d)=>d<150&&d>24,go:(s,o)=>{s.under={k:'dig',t:1.5,o};puff(s.x,s.y,18,'#d8b878',50,60)}},
blink:{W:.45,ok:(s,o,d)=>d<140,go:(s,o)=>{s.under={k:'mist',t:.75,o};puff(s.x,s.y-8,16,'#cbbfe0',40,40)}},
patch:{W:.7,ok:(s,o,d)=>d<140&&pwPatch.filter(p=>p.s===s).length<2,go:(s,o)=>{for(let i=0;i<o.n;i++){const a=i/o.n*TAU+random(),r=i?18+random()*34:0;pwSet(s,hero.x+cos(a)*r,hero.y+sin(a)*r*.75,o.r,o.l+random(),o.eff)}}},
eclipse:{W:1,ok:s=>!pwDark,go:s=>{pwDark={s,t:9,l:9,n:6};s.up=s.up||{};s.up.atk=9}},
riddle:{W:.8,ok:(s,o,d)=>!pwAsk&&d<140,go:s=>{const b=atan2(hero.y-s.y,hero.x-s.x),k=floor(random()*3),u=floor(random()*3);pwAsk={s,t:0,l:3.4,k,a:[0,1,2].map(i=>{const q=b+((i+u)%3-1)*1.35;return{k:i,x:hero.x+cos(q)*46,y:hero.y+sin(q)*36}})};s.cd=4.2}},
doom:{W:.9,ok:(s,o,d)=>!hero.doom&&d<150,go:(s,o)=>{hero.doom={s,t:6,n:5}}},
shell:{W:.35,ok:(s,o,d)=>d<80,go:(s,o)=>{s.shellT=2.6;s.spike=!!o.sp}},
mirror:{W:.4,ok:(s,o,d)=>d<130,go:s=>{s.mirrorT=2.8}},
decoy:{W:.5,ok:s=>!foes.some(f=>f.fake&&f.kin===s),go:(s,o)=>{const at=[[s.x,s.y]];for(let i=0;i<o.n;i++){const p=pwSpot(hero.x,hero.y,36,70,s.mode===2?2:0,8);if(p)at.push(p)}const me=floor(random()*at.length);at.forEach(([x,y],i)=>{puff(x,y-6,12,'#e4dcff',36,40);if(i===me){s.x=x;s.y=y;return}const f=addFoe(s.m,x,y,s.lv,{shiny:false});f.kin=s;f.fake=true;f.life=9;f.hp=s.hp;f.mhp=s.mhp;f.sh=s.sh;f.shm=s.shm;f.shiny=s.shiny;f.mode=s.mode;f.shown=s.shown;f.mad=true;f.cd=.6+random()})}},
giant:{W:.7,ok:s=>!(s.giantT>0),go:s=>{s.giantT=8;puff(s.x,s.y,20,'#a8dc4e',50,60)}},
mend:{W:.9,ok:s=>foes.some(f=>f.hp>0&&!f.gone&&!f.prop&&!f.fake&&f.hp<f.mhp*.65&&hypot(f.x-s.x,f.y-s.y)<120),go:(s,o)=>{for(const f of foes)if(f.hp>0&&!f.gone&&!f.prop&&!f.fake&&hypot(f.x-s.x,f.y-s.y)<120&&f.hp<f.mhp){const n=round(f.mhp*(f===s?o.hp:o.hp*2));f.hp=min(f.mhp,f.hp+n);pwFloat(f,'+'+n,'#a8f0a0',.9);puff(f.x,f.y,12,'#a8f0a0',30,60)}}}};
const PWWAIT=11;
/* called when a monster is about to choose an attack: true if a power begins instead */
const pwTry=(s,dx,dy,d)=>{if(s.kin||s.lv<3||s.sing||s.rain||s.under||s.ail?.silence>0)return false;const L=PW[s.m.id];if(!L)return false;if(s.pwcd===undefined){s.pwcd=time+1+random()*2.5;return false}if(s.pwcd>time)return false;
  const l=L.filter(p=>PWK[p[0]]&&PWK[p[0]].ok(s,p[2],d));if(!l.length)return false;const p=pickFrom(l),K=PWK[p[0]],W=K.W;s.pwq=p;s.mk='power';s.anAct='cast';s.wind=s.wmax=W;s.cd=W+1;s.pwcd=time+W+(p[2].cd||PWWAIT)*(isBoss(s.m)?PWBOSS.wait:1)*(.85+random()*.3);s.ax=dx/d;s.ay=dy/d;s.again=0;pwFloat(s,p[1]);if(K.pre)K.pre(s,p[2],W);return true};
const pwGo=(s,d)=>{const p=s.pwq;s.sv=6;PWK[p[0]].go(s,p[2],d)};
/* the old skill of the same name gives way to the power */
const pwOwn=(s,q)=>(PW[s.m.id]||[]).some(p=>p[1]===q.name);

/* ---------- one step of one monster ----------  true: it does nothing else this step */
const pwStep=(s,dt,dx,dy,d)=>{const k=s.kin;
  if(k&&(!foes.includes(k)||k.hp<=0&&!(k.downT>0))){pwGone(s);return true}
  if(s.prop){s.flinch-=dt;return true}
  if(s.fake&&((s.life-=dt)<=0||k.broke>0)){pwGone(s);return true}
  if(s.downT>0){s.downT-=dt;s.stunned=true;s.flinch-=dt;s.wind=0;s.air=0;s.z=0;if(random()<dt*30)parts.push({x:s.x+(random()-.5)*20,y:s.y,z:random()*6,vx:0,vy:0,vz:26,g:0,t:0,l:.5,c:s.backC||'#ffd25e',s:2});if(s.downT<=0)pwBack(s);return true}
  const off=stopped(s)||s.broke>0;
  if(s.under){const u=s.under;s.flinch=0;s.wind=0;u.t-=dt;if(u.k==='dig'){if(!u.up){if(d>4)tryMove(s,dx/d*min(d,96*dt),dy/d*min(d,96*dt),4);if(random()<dt*40)parts.push({x:s.x+(random()-.5)*14,y:s.y,z:1,vx:0,vy:0,vz:20+random()*20,g:20,t:0,l:.4,c:s.mode===2?'#bfe8ff':'#d8b878',s:2});if(u.t<=0){u.up=1;u.t=.62;pwZone(s,s.x,s.y,s.r+17,.6,{mul:1.35,el:u.o.el})}}else if(u.t<=0){s.under=null;s.air=s.airT=.32;s.jump=22;s.vx=s.vy=0;s.cd=1.3;puff(s.x,s.y,24,s.mode===2?'#bfe8ff':'#d8b878',70,90)}}
    else if(u.t<=0){const x=hero.x-hero.dx*24,y=hero.y-hero.dy*20;if(!blocked(x,y,6,s.mode===2?2:0)&&(s.mode===2)===(height(x,y)<cfg.sea-WADE)){s.x=x;s.y=y}s.under=null;s.face=hero.x>s.x?1:-1;s.cd=1.2;puff(s.x,s.y-8,14,'#cbbfe0',40,40);pwZone(s,s.x,s.y,s.r+15,.55,{on:1,mul:1.1,st:u.o.st,ch:.8})}return true}
  if(s.sing){if(off||d>190||hero.fly){s.sing=null}else{const o=s.sing.o,a=hero.act?.n;s.sing.t-=dt;s.sq=sin(time*9)*.05;if(a!=='roll'&&!hero.leap&&!hero.dash){const v=o.f*dt;if(o.f<0||d>s.r+9)tryMove(hero,-dx/d*v,-dy/d*v,4)}if(o.f>0&&d<s.r+13&&s.sing.t>.05){s.sing=null;s.cd=1.4;hitHero(s,isBoss(s.m)?.7:1.25)}else if(s.sing.t<=0){s.sing=null;s.cd=1;if(o.mul&&d<110)hitHero(s,o.mul)}else return true}}
  if(s.rain){if(off)s.rain=null;else{const r=s.rain,o=r.o;r.t-=dt;if(r.t<=0){r.t+=o.gap;const w=r.i++%2;pwZone(s,hero.x+(w?hero.vx*.45+(random()-.5)*34:0),hero.y+(w?hero.vy*.45+(random()-.5)*26:0),o.r,.8,{mul:o.mul,el:o.el});if(--r.n<=0)s.rain=null}}}
  s.mirrorT=max(0,(s.mirrorT||0)-dt);s.giantT=max(0,(s.giantT||0)-dt);{const want=(s.base||1)+(s.giantT>0?.38:0)+.07*(s.grown||0);if(want!==1||s.big)s.big=(s.big||1)+(want-(s.big||1))*ease(6,dt)}
  if(s.shellT>0){s.shellT-=dt;s.flinch-=dt;s.sq+=(-.2-s.sq)*ease(12,dt);if(off)s.shellT=0;return true}
  if(s.flee>0){s.flee-=dt;s.flinch-=dt;if(!off&&d<230){const ox=s.x,oy=s.y,z=68*dt;tryMove(s,-dx/d*z,-dy/d*z,4);if(hypot(s.x-ox,s.y-oy)<z*.4)tryMove(s,dy/d*z,-dx/d*z,4);s.face=dx>0?-1:1;s.air=0;s.z=s.m.fly?8:0;anTick(s,dt,ox,oy,-dx,-dy)}return !off}
  if(!s.mad||k)return false;
  /* things that go on by themselves */
  for(const[n,name,o]of PW[s.m.id]||[]){if(n==='vessel'||n==='half'){if(!s.pwThing&&s.lv>=3){const p=pwSpot(s.x,s.y,46,84);s.pwThing=p?pwThing(s,n==='half'?'half':o.egg?'egg':'jar',p[0],p[1],n==='half'?o.hp:o.hp):1}else if(n==='half'&&pwLive(s.pwThing||{})&&s.hp<s.mhp&&!off)s.hp=min(s.mhp,s.hp+s.mhp*.014*dt)}
    else if(n==='trail'){s.trT=(s.trT||0)-dt;if(s.trT<=0&&s.spd>8&&s.lv>=3){s.trT=.5;pwSet(s,s.x,s.y,9,3.2,'burn')}}
    else if(n==='regrow'){s.reT=(s.reT??5)-dt;if(s.reT<=0){s.reT=5;if(s.hp<s.mhp*.7&&!(s.ail?.burn>0)&&!(time-(s.fireAt??-99)<7)&&!off){const h=round(s.mhp*o.hp);s.hp+=h;pwFloat(s,name);pwFloat(s,'+'+h,'#a8f0a0',.9);puff(s.x,s.y,12,'#a8f0a0',30,60)}}}
    else if(n==='fuse'&&s.fuse>0){s.fuse-=dt;s.flinch=sin(time*(20+30*(1-s.fuse/2.2)))>0?.1:0;if(s.fuse<=0){boom(s.x,s.y,40,foeCols({el:'fire'}),false);s.boomed=1;s.hp=0;felled(s);return true}}
    else if(n==='bow'){s.bowT=hero.still>.05&&!hero.act&&d<64?(s.bowT||0)+dt:0;if(s.bowT>1&&!(s.broke>0)&&time-(s.bowAt??-99)>14){s.bowAt=time;s.bowT=0;chipShield(s,maxShield(s.m)*3);puff(s.x,s.y-dpH(s.m),14,'#9fd8f7',40,40)}}
    else if(n==='sun'&&s.lv>=3){s.suT=(s.suT??3)-dt;if(s.suT<=0){s.suT=8;if(!dn&&/morning|noon|golden/.test(tod())){ail(s,'stun',1,2);puff(s.x,s.y-8,16,'#b8b4a8',40,40)}}}
    else if(n==='gold'&&o.shy){const away=d>46&&-(hero.dx*dx+hero.dy*dy)/d<-.1;s.shy=away?(s.shy||0)+dt:0;if(s.shy>2.2){pwGone(s);return true}}}
  return false};
const pwBack=s=>{const o=s.backO;s.downT=0;s.stunned=false;s.hp=max(1,round(s.mhp*o.hp));s.sh=s.shm??maxShield(s.m);s.broke=0;s.cd=.8;s.ail=null;fx.push({k:'column',x:s.x,y:s.y,t:0,l:.7,c:['#ffffff',s.backC||'#ffd25e']});puff(s.x,s.y-8,24,s.backC||'#ffd25e',70,60);if(o.el)pwZone(s,s.x,s.y,s.r+30,.7,{on:1,mul:1.1,el:o.el})};

/* ---------- blows ---------- */
/* before a blow lands on a monster: true if it does nothing */
const pwGuard=(s,o)=>{if(s.arn&&arBlock(s,o))return true;if(s.downT>0||s.under)return true;if(s.fake){pwGone(s);return true}
  if(s.mirrorT>0){fx.push({k:'ringfx',x:s.x,y:s.y-8,t:0,l:.3,c:'#e4f4ff'});if(!o.ally&&time-(s.mrAt??-9)>.25){s.mrAt=time;const a=atan2(hero.y-s.y,hero.x-s.x);shots.push({x:s.x+cos(a)*s.r,y:s.y+sin(a)*s.r*.7,z:9,dx:cos(a),dy:sin(a),v:150,mul:.8,t:0,l:1.2,c:foeCols({el:'light'}),m:s.m,lv:s.lv,sh:s})}return true}return false};
/* after a blow has landed */
const pwHurt=(s,kind,o)=>{const fire=kind==='fire'||o.el==='fire'||o.el3==='fire';if(fire)s.fireAt=time;
  if(pwDark?.s===s&&--pwDark.n<=0){pwDark=null;s.up.atk=0;pwFloat(s,'Spat out!','#fff6c8');fx.push({k:'column',x:s.x,y:s.y,t:0,l:.6,c:['#ffffff','#fff6c8']});chipShield(s,maxShield(s.m)*.4)}
  if(hero.doom?.s===s&&!o.ally&&--hero.doom.n<=0){hero.doom=null;fx.push({k:'ringfx',x:hero.x,y:hero.y,t:0,l:.5,c:'#bdf5d3'})}
  if(s.shellT>0&&s.spike&&!o.ally&&time-(s.spAt??-9)>.6&&hypot(s.x-hero.x,s.y-hero.y)<s.r+34){s.spAt=time;hitHero(s,.4)}
  if(s.kin||s.lv<3)return;
  if(pwOf(s,'grow')){if(fire)s.grown=max(0,(s.grown||0)-1);else if(!elemOf(kind)&&kind!=='arcane'&&!o.ally&&(s.ate=(s.ate||0)+1)%3===0)s.grown=min(5,(s.grown||0)+1)}
  if(pwOf(s,'fuse')&&!s.fuse&&s.hp>0&&s.hp<s.mhp*.45){s.fuse=2.2;pwZone(s,s.x,s.y,40,2.15,{raw:1,on:1,mul:2,el:'fire',st:'burn',ch:.6})}
  if(fire&&pwOf(s,'fear')&&s.hp>0&&time-(s.feAt??-99)>8){s.feAt=time;ail(s,'stun',1,1.8);pwFloat(s,'Frightened','#ff9f8a')}};
/* a monster with no health left: true if this was not its end, or if it was never a real monster */
const pwFell=s=>{if(s.arn)return arFell(s);if(lrBack(s))return true;lrFell(s);if(s.prop){const k=s.kin;s.hp=0;s.gone=true;puff(s.x,s.y-6,26,'#cdaeff',70,70);fx.push({k:'ringfx',x:s.x,y:s.y,t:0,l:.5,c:'#cdaeff'});if(pwLive(k)&&!(k.downT>0)){k.hp=max(1,k.hp-round(k.mhp*.2));k.flinch=.3;chipShield(k,maxShield(k.m)*3)}return true}
  if(s.kin&&s.kin!==0){s.hp=0;s.dead=.3;puff(s.x,s.y-6,12,'#fff1cf',60,50);return true}
  if(s.lv<3)return false;const v=pwOf(s,'vessel'),r=pwOf(s,'rise');
  if(v&&s.pwThing&&s.pwThing!==1&&pwLive(s.pwThing))return pwDown(s,{hp:v[2].back},v[1],'#cdaeff');
  if(r&&(s.rose||0)<r[2].n){s.rose=(s.rose||0)+1;return pwDown(s,r[2],r[1],r[2].el==='fire'?'#ff9a4d':'#fff3b0')}
  const p=pwOf(s,'split');if(p&&!s.small)for(let i=0;i<p[2].n;i++){const f=addFoe(MONS[p[2].who],s.x+(i?10:-10),s.y,s.lv,{shiny:false});f.small=true;f.base=f.big=.65;f.trap=s.trap;f.rage=s.rage;f.hp=f.mhp=max(1,round(f.mhp*.3));f.sh=f.shm=0;f.mad=true;f.cd=.8;f.mode=s.mode;f.air=f.airT=.3;f.vx=i?60:-60;f.vy=0}
  if(s.bag){G.lum+=s.bag;fx.push({k:'num',x:s.x,y:s.y-26,t:0,l:1.1,n:'+'+s.bag,c:'#ffd25e'});s.bag=0}
  if(pwOf(s,'gold')){const n=round(20+s.lv*6);G.lum+=n;fx.push({k:'num',x:s.x,y:s.y-26,t:0,l:1.2,n:'+'+n,c:'#ffd25e'});puff(s.x,s.y,24,'#ffd25e',70,80)}
  return false};
const pwDown=(s,o,name,c)=>{s.hp=1;s.downT=1.5;s.backO=o;s.backC=c;s.wind=0;s.lunge=false;s.sing=s.rain=s.volley=null;s.shellT=0;s.kx=s.ky=0;s.ail=null;zones=zones.filter(z=>z.s!==s);pwFloat(s,name,c,1.5);return true};
/* a blow on the hero: how hard, whether it is real, and what the monster gets from it */
const pwMight=s=>hgMight(s)*dkMight(s)*dyMight(s)*(s.kin?.6:s.small?.5:(s.rage||1)+(s.giantT>0?.25:0)+.07*(s.grown||0));
const pwBite=s=>{if(s.kin||!(s.mhp>0)||s.hp<=0)return;if(pwOf(s,'drain')){const h=round(s.mhp*.07);s.hp=min(s.mhp,s.hp+h);pwFloat(s,'+'+h,'#ff9f8a',.8)}
  if(pwOf(s,'steal')&&!s.bag&&G.lum>0){const n=min(ceil2(G.lum*.05),5+s.lv*3,G.lum);if(n<1)return;G.lum-=n;s.bag=n;s.flee=isBoss(s.m)?2:6;fx.push({k:'num',x:hero.x+10,y:hero.y-34,t:0,l:1.1,n:'-'+n,c:'#ffd25e'})}};

/* ---------- once per step for all ---------- */
const pwAll=dt=>{const h=hero;h.lostT=max(0,(h.lostT||0)-dt);if(h.fly)h.lostT=0;
  pwPatch=pwPatch.filter(p=>{p.t+=dt;if(p.t>p.l||p.s.hp<=0||!foes.includes(p.s))return false;const on=p.t>.35&&!h.fly&&!h.boat&&!h.leap&&h.act?.n!=='roll'&&hypot(p.x-h.x,(p.y-h.y)*1.4)<p.r;if(!on){p.in=max(0,p.in-dt*.5);return true}
    if(p.eff==='slow'){if(!M('noSlow'))hail.slow=max(hail.slow||0,.2)}else if(p.eff==='burn')hail.burn=max(hail.burn||0,1);else if((p.in+=dt)>1.1){pwStun(1.3,'Sleep','#c9b8ff');return false}return true});
  if(pwDark){pwDark.t-=dt;if(pwDark.t<=0||!pwLive(pwDark.s)||pwDark.s.broke>0)pwDark=null}
  if(h.doom){const q=h.doom;q.t-=dt;if(!pwLive(q.s)||q.s.broke>0||h.fly||hypot(q.s.x-h.x,q.s.y-h.y)>260)h.doom=null;else if(q.t<=0){h.doom=null;const n=min(G.hp-1,round(maxHp()*.22));if(n>0&&!(h.flash>0)){G.hp-=n;hurtAt=time;h.flash=.7;fx.push({k:'num',x:h.x,y:h.y-24,t:0,l:.9,n,c:'#d6b8ff'},{k:'ringfx',x:h.x,y:h.y,t:0,l:.5,c:'#b48cff'});if(!cfg.calm)cam.shake=3}}}
  if(pwAsk){const q=pwAsk;q.t+=dt;if(!pwLive(q.s)||q.s.broke>0||h.fly)pwAsk=null;else if(q.t>=q.l){pwAsk=null;const a=q.a[q.k];if(hypot(a.x-h.x,(a.y-h.y)*1.4)<19){fx.push({k:'column',x:h.x,y:h.y,t:0,l:.6,c:['#ffffff','#ffe27a']});chipShield(q.s,maxShield(q.s.m)*.5)}else{h.flash=min(h.flash,0);fx.push({k:'column',x:h.x,y:h.y,t:0,l:.5,c:['#ffe0a8','#ff8a5c']});hitHero(q.s,1.6,{el:'light',st:'',ch:0})}}}};
/* a lost hero walks the other way */
const pwAim=(f,dt)=>{if(!(hero.lostT>0)){f(dt);return}const x=aim.x,y=aim.y;aim.x=-x;aim.y=-y;f(dt);aim.x=x;aim.y=y};

/* ---------- pictures ---------- */
const pwPics={},PWPIC={
jar:[{k:'#1a1030',a:'#5b4bb0',b:'#7d6ad8',c:'#3d3184',g:'#f2c44b',h:'#fff0a0',e:'#8af0c0'},['.....kkkk.....','....kghggk....','....kggggk....','...kkkkkkkk...','..kbbaaaaack..','.kbbaaaaaaack.','.kbaaeaaeaack.','.kbaaeeeeaack.','.kbaaaeeaaack.','.kgghggggggck.','.kbaaaaaaaack.','..kbaaaaaack..','...kaaaaack...','...kgghgggk...','....kkkkkk....']],
egg:[{k:'#1a1030',a:'#f4ecd8',b:'#ffffff',c:'#cdb99a',n:'#8ad0e8',m:'#5a8aa8',w:'#8a5a34',v:'#b98048'},['.....kkkk.....','....kbbaak....','...kbbaanak...','...kbaanack...','..kbbanaaack..','..kbanaaaack..','..kbnaaaaack..','..kaaaaaacck..','...kaaaacck...','.kkkkkkkkkkkk.','.kvwvwvwvwvwk.','..kwvwvwvwvk..','...kkkkkkkk...']],
half:[{k:'#1a1030',a:'#b83a4a',b:'#d85a62',c:'#82263a',s:'#e8b890',d:'#c08a68',r:'#8a1a2a',q:'#e05a5a'},['...kkkkkkkk...','..kqrqrrqrqk..','..kkrqrrqrkk..','..kbaaaaaack..','..kbaaaaaack..','.kbbaaaaaacck.','.kbaaaaaaaack.','.kbaacaacaack.','.kbaacaacaack.','.kkkkkkkkkkkk.','...ksdk.ksdk..','...ksdk.ksdk..','...ksdk.ksdk..','..ksssk.kssk..','..kkkkk.kkkk..']]};
const pwPic=k=>pwPics[k]??=(()=>{const[P,R]=PWPIC[k],[c,g]=cv(14,R.length);R.forEach((r,y)=>[...r].forEach((q,x)=>{if(P[q]){g.fillStyle=P[q];g.fillRect(x,y,1,1)}}));return c})();
/* things, and monsters that are not to be seen. True: drawn */
const pwDrawFoe=s=>{if(s.ar){if(!s.gone)arDraw(s);return true}if(s.under){if(s.under.k==='dig'){const a=s.under.up?1:.8;ctx.globalAlpha=a;for(let i=0;i<9;i++){const q=i/9*TAU+time*2;dot(s.x+cos(q)*s.r*.9-1,s.y+sin(q)*s.r*.4-1-(i%2),3,s.mode===2?i%2?'#eafcf8':'#7fc4e8':i%2?'#e8cc90':'#a07848')}ctx.globalAlpha=1}return true}
  if(!s.prop)return false;const c=pwPic(s.prop),z=dpZ(.8),w=round(c.width*z*K),h=round(c.height*z*K),up=s.prop==='jar'&&!cfg.calm?1.5+sin(time*2.4)*1.5:0;shade(SH.s,s.x,s.y,.3);const j=s.flinch>0?round(sin(time*60)):0;if(s.dead>0)ctx.globalAlpha=max(0,s.dead/.3);ctx.imageSmoothingEnabled=false;ctx.drawImage(c,X(s.x+j)-(w>>1),Y(s.y-up)-h,w,h);ctx.globalAlpha=1;if(random()<.12)parts.push({x:s.x+(random()-.5)*10,y:s.y,z:random()*14,vx:0,vy:0,vz:9,g:0,t:0,l:.5,c:'#cdaeff',s:1});return true};
/* sun, moon and star of the riddle */
const pwSign=(k,x,y,c)=>{const R=[['..#.#..','#.###.#','.#####.','###.###','.#####.','#.###.#','..#.#..'],['..###..','.###...','###....','###....','###....','.###...','..###..'],['...#...','...#...','..###..','#######','..###..','..#.#..','.#...#.']][k];ctx.fillStyle='#231c3a';for(const[a,b]of[[-1,0],[1,0],[0,-1],[0,1]])R.forEach((r,j)=>[...r].forEach((q,i)=>{if(q==='#')ctx.fillRect(X(x-3+i+a),Y(y-3+j+b),K,K)}));ctx.fillStyle=c;R.forEach((r,j)=>[...r].forEach((q,i)=>{if(q==='#')ctx.fillRect(X(x-3+i),Y(y-3+j),K,K)}))};
const PWEFF={slow:['#ffffff','#cfd8ea'],sleep:['#e4dcff','#b8a0f0'],burn:['#ffd25e','#ff7a3a']};
/* on the ground, under everyone */
const pwGround=()=>{for(const p of pwPatch){const a=min(1,p.t*3)*min(1,(p.l-p.t)*2),[c0,c1]=PWEFF[p.eff],ry=p.r/1.4;if(p.eff==='slow'){ctx.globalAlpha=a*.85;for(let i=0;i<8;i++){const q=i/8*TAU+p.seed;line(p.x,p.y,p.x+cos(q)*p.r,p.y+sin(q)*ry,1,c0)}for(const u of[.4,.7,1])oval(p.x,p.y,p.r*u,ry*u,c1,1,round(p.r*u*3))}
    else{ctx.globalAlpha=a*.3;disc(p.x,p.y,p.r,c1,a*.28);ctx.globalAlpha=a;for(let i=0;i<9;i++){const q=H(i,p.seed,41)*TAU,r=sqrt(H(i,p.seed,42))*p.r*.9,f=(time*1.3+H(i,p.seed,43))%1;dot(p.x+cos(q)*r-1,p.y+sin(q)*r/1.4-f*(p.eff==='burn'?9:5)-1,f<.5?2:1,i%2?c0:c1)}}ctx.globalAlpha=1}
  for(const s of foes)if(s.sing&&s.hp>0){const o=s.sing.o,dx=hero.x-s.x,dy=hero.y-s.y;ctx.globalAlpha=.85;for(let i=0;i<9;i++){let u=(i/9+time*(o.f<0?.9:.55))%1;if(o.f>0)u=1-u;const w=sin(u*9+time*4)*7*(1-abs(u-.5));dot(s.x+dx*u-dy*.02*w-1,s.y+dy*u-6+w*.7-1,i%3?2:3,i%2?o.c:'#ffffff')}ctx.globalAlpha=1}
  if(pwAsk){const q=pwAsk,a=min(1,q.t*3);for(const p of q.a){disc(p.x,p.y,17,'#ffe27a',a*.22);ctx.globalAlpha=a;oval(p.x,p.y,17,12,'#fff0c0',1,60,time,4);ctx.globalAlpha=1}}};
/* over everything */
const pwTop=()=>{if(pwDark){const q=pwDark,a=min(1,(q.l-q.t)*2)*min(1,q.t*2)*.72,g=ctx.createRadialGradient(X(hero.x),Y(hero.y-8),12*K,X(hero.x),Y(hero.y-8),92*K);g.addColorStop(0,'rgba(12,8,34,0)');g.addColorStop(1,'rgba(12,8,34,'+a+')');ctx.fillStyle=g;ctx.fillRect(0,0,view.width,view.height);const s=q.s,h=dpH(s.m);for(let i=0;i<q.n;i++)dot(s.x-q.n*2.5+i*5,s.y-s.z-h-22,3,'#fff6c8')}
  for(const s of foes){if(s.hp<=0||s.gone)continue;const h=dpH(s.m)*(s.big||1);if(s.shellT>0){const w=max(9,dpW(s.m)*.55);ctx.globalAlpha=.9;oval(s.x,s.y-h*.45,w,h*.62,s.spike?'#ffb0a0':'#bfe8ff',1,round(w*5),0,s.spike?0:5);if(s.spike)for(let i=0;i<12;i++){const a=i/12*TAU;line(s.x+cos(a)*w,s.y-h*.45+sin(a)*h*.62,s.x+cos(a)*(w+4),s.y-h*.45+sin(a)*(h*.62+4),1,'#fff0e8')}ctx.globalAlpha=1}
    if(s.mirrorT>0){const w=max(9,dpW(s.m)*.6);oval(s.x,s.y-h*.5,w,h*.68,'#ffffff',1,round(w*6));oval(s.x,s.y-h*.5,w-2,h*.68-2,'#9fd8f7',1,round(w*5),time*3,3)}
    if(s.wind>0&&s.mk==='power'&&s.pwq[0]==='gaze'){const p=1-s.wind/s.wmax,n=26;ctx.globalAlpha=.5+.5*p;for(let i=0;i<n;i++){const u=i/n;if(u<=p)dot(s.x+(hero.x-s.x)*u-1,s.y-h*.75+(hero.y-10-s.y+h*.75)*u-1,2,i%2?'#ffe27a':'#ff6a4d')}ctx.globalAlpha=1}}
  if(pwAsk)for(const p of pwAsk.a)pwSign(p.k,round(p.x),round(p.y),'#ffe27a');
  if(pwAsk)pwSign(pwAsk.k,round(pwAsk.s.x),round(pwAsk.s.y-dpH(pwAsk.s.m)-20),'#fff6c8');
  if(hero.doom)label(String(ceil2(hero.doom.t)),hero.x,hero.y-32,17,'#d6b8ff');
  if(hero.lostT>0)for(let i=0;i<6;i++){const a=-time*5+i*TAU/6;dot(hero.x+cos(a)*8-1,hero.y-27+sin(a)*3-1,2,i%2?'#bdf5d3':'#ffffff')}};
