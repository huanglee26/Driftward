'use strict';
/* Temper: how monsters behave, and how they fight each other (the owner, 30 Dec 2026: "monsters that seem aggressive would be aggressive, shy types
   flee and defend themselves when attacked, people kill the aggressive ones first, basic attacks and dodging while skills are on cooldown").
   Names start with ww. foeStep (rpg.js), pickMove (combat.js), tpPrey (pals.js), tmMate (tamer.js) and nlStep (lives.js) ask here.
   Nothing on the screen explains a temper: one sees it. */

/* ---------- tempers ----------
   fierce: comes from farther away, hunts weaker monsters, never runs. bold: attacks who comes close. calm: leaves you alone until it is hit.
   shy: runs from whoever comes near; hit, it strikes back and slips away between its blows. From the tales and the looks; the rest by their flags */
const WWFIERCE=new Set(('wolf icewolf fenrirwhelp bigbadwolf gevaudan lougarou boar thornhog orc orco ogre oni troll cragtroll ghoul draugr vampbat strigoi aswang manananggal bandit bandking goblin redcap nuckelavee wendigo minotaur cyclops hammershark barracuda isonade kraken hydra leviathan chimera manticore basilisk bazyliszek cockatrice wyvern dragon obsidiandrake ammit sandreaper deathworm sandworm dunescorpion jorogumo webqueen spider chupacabra jerseydevil bonehound gutterhound blackshuck bulgae frostfang lavapup nightmare rakshasa berberoka hodag mapinguari yaramayhawho dropbear sigbin tiyanak pontianak krasue nachtkrapp stormhawk harpy gurulu venomwasp rogueblade streetbrute cultist boneknight gashadokuro krampus yulecat reefserpent deepeel abyssangler ahuizotl bakunawa grootslang inkanyamba impundulu sasabonsam adze candywitch hexbinder nue wraithlord thuongluong grindylow bunyip tarasque sunlion yali').split(' ')),
 WWSHY=new Set(('jackalope squonk tsuchinoko kodama pixie menehune minmin mmoatia abatwa alux brownie domovoi tomte heinzel kinnari peri sprite wisp gleam seahorse bubblefish selkie tanuki duskstag unicorn qilin bunian aziza vila leprechaun zashiki mossling lambana emberfox frogprince uirapuru sankofa sarimanok pearlclam duneskink scarabswarm rat bat alleycat crab jelly monkeyman caddy ogopogo mokelembembe tulpar pincoya patupaiarehe sagewisp monaciello minokawa kalanoro sirena melusine hokioi toothfairy').split(' '));
const wwMemo={},wwTemper=m=>wwMemo[m.id]??=isBoss(m)?'fierce':WWFIERCE.has(m.id)?'fierce':WWSHY.has(m.id)?'shy':/c/.test(m.fl||'')?'calm':'bold';
/* who guards a place, storms a town or was called does not run and does not look for its own prey */
const wwDuty=s=>!!(s.arn||s.raid||s.trap||s.dn||s.post||s.kin||s.tl||s.lead),wwMood=s=>{const k=wwTemper(s.m);return wwDuty(s)&&k!=='fierce'?'bold':k};
const wwBold=(s,d)=>{if(s.lv>=LV+30||time<(s.fullT||0)||boShy(s))return false;const k=wwMood(s);return k==='fierce'?d<dkSee(s)*(1+.3*min(1,LV/15)):k==='bold'&&d<dkSee(s)};
/* who stands together: kin and old allies never turn on each other. Everybody else who is fierce and meets a fierce stranger fights for the ground */
const WWPACK=['wolf icewolf fenrirwhelp bigbadwolf gevaudan lougarou frostfang','blackshuck bonehound gutterhound bulgae cadejo','goblin redcap orc orco ogre oni troll cragtroll kobold hobgoblin streetbrute','bandit bandking rogueblade cultist hexbinder','ghoul draugr boneknight skeleton gashadokuro wight wraithlord wraith mummy lich','aswang manananggal tiyanak pontianak krasue sigbin vampbat strigoi adze sasabonsam','spider jorogumo webqueen anansi','dragon wyvern obsidiandrake lavapup','hammershark barracuda isonade reefserpent deepeel abyssangler kraken leviathan','sandreaper deathworm sandworm dunescorpion mirageserpent','boar thornhog'].map(l=>new Set(l.split(' ')));
const wwKin=(a,b)=>a.id===b.id||WWPACK.some(p=>p.has(a.id)&&p.has(b.id));
/* a wild monster, as against the hero, a friend, a companion or a townsman */
const wwIs=o=>!!o&&!!o.m&&o.id===undefined&&o.lv!==undefined&&!o.net&&!o.vil;

/* ---------- monster against monster ---------- s.rival is the one it fights, while nobody of the hero's side has angered it */
const wwRival=s=>{const r=s.rival;if(!r)return null;if(s.mad||r.hp<=0||r.gone||r.dead>0||time>s.rivalT||hypot(r.x-s.x,r.y-s.y)>190){s.rival=null;return null}return r};
const wwPrey=s=>{let b=null,bd=125;const t=s.m.tier;for(const f of foes){if(f===s||f.mir||f.fake||f.prop||f.kin||f.hp<=0||f.gone||f.mad||f.rival||wwDuty(f)||wwKin(f.m,s.m)||isBoss(f.m)||(f.mode===2)!==(s.mode===2)||f.lv>s.lv+8)continue;const k=wwTemper(f.m);if(f.m.tier>t+(k==='fierce'?1:0)||k==='fierce'&&(time<(f.fullT||0)||f.eatT>0))continue;/* prey first, then a rival on the same ground */const d=hypot(f.x-s.x,f.y-s.y)-(k==='shy'?30:k==='fierce'?-12:0);if(d<bd){bd=d;b=f}}return b};
const wwPow=(s,t)=>clamp(1+.22*(s.m.tier-t.m.tier)+.05*(s.lv-t.lv),.35,2.2);
const wwHurt=(t,s,mul=1)=>{s=s.foe||s;if(!wwIs(t)||t===s||t.hp<=0||t.gone||t.mir||t.fake||t.prop||time<(t.hitT||0))return;if(wwSlip(t))return;t.hitT=time+.28;const el=evEl(s.m),weak=t.m.weak.includes(el),n=max(1,round(t.mhp*.16*mul*wwPow(s,t)*(weak?1.4:1)*(t.sh>0?.65:1)*(.85+random()*.3))),dx=t.x-s.x,dy=t.y-s.y,d=hypot(dx,dy)||1;
  t.hp-=n;t.flinch=.16;t.shown=time;t.hold=.04;t.sv=-7;t.kx+=dx/d*46;t.ky+=dy/d*46;fx.push({k:'num',x:t.x+random()*8-4,y:t.y-t.z-dpH(t.m)*.3,t:0,l:.6,n,c:'#ffd9b0'},{k:'star',x:t.x-dx/d*4,y:t.y-dpH(t.m)*.42,t:0,l:.2,a:random(),c:'#fff1cf'});puff(t.x,t.y-6,5,'#fff1cf',36,24);bvHit(t.x,t.y,dx/d,dy/d,n/t.mhp,bvOf(t.m));if(t.sh>0)chipShield(t,mul*.5);
  if(!t.mad){t.rival=s;t.rivalT=time+14}if(s.rival===t)s.rivalT=time+14;
  if(t.hp<=0){if(t.mine)felled(t);else wwFall(t);s.meal=bvBodies.find(b=>b.x===t.x&&b.y===t.y)||null;hgTook(s,t);if(s.rival===t){s.rival=null;s.eatT=wwMood(s)==='fierce'?2.6+random()*1.4:0;s.fullT=time+22+random()*14}}};
/* one falls to another: nobody earns anything */
const wwFall=s=>{ntFelled(s);s.hp=0;s.dead=.3;bvPool(s.x,s.y,s.r,bvOf(s.m));bvBody(s);puff(s.x,s.y-6,14,'#fff1cf',60,50)};
/* marked ground, shots and beams strike the one it fights as well */
const wwFeud=(a,b)=>a!==b&&(a.rival===b||b.rival===a);
const wwZone=(z,k=1)=>{if(z.fn||!z.s)return;for(const f of foes)if(wwFeud(f,z.s)&&hypot(z.x-f.x,(z.y-f.y)*1.45)<z.r+f.r*.6)wwHurt(f,z.s,z.mul*k)};
const wwShot=q=>{if(!q.sh)return false;for(const f of foes)if(f.hp>0&&wwFeud(f,q.sh)&&hypot(q.x-f.x,(q.y-f.y)*1.2)<f.r+5){wwHurt(f,q.sh,q.mul);puff(q.x,q.y-q.z,6,q.c[1],36,10);return true}return false};
const wwLine=(s,mul)=>{for(const f of foes)if(wwFeud(f,s)){const x=f.x-s.x,y=f.y-s.y,al=x*s.ax+y*s.ay;if(al>-4&&al<130&&abs(x*s.ay-y*s.ax)<15+f.r*.5)wwHurt(f,s,mul)}};

/* ---------- slipping a blow ---------- for a moment nothing of the hero's companions or of other monsters lands on it */
const wwSlip=f=>{if(!(time<(f.slip||0)))return false;if(!(time<(f.slipN||0))){f.slipN=time+.4;fx.push({k:'num',x:f.x,y:f.y-dpH(f.m)*.6,t:0,l:.55,n:'Miss',c:'#cbbfe0'})}return true};
const wwDuck=(s,x,y)=>{const o=random()<.5?-1:1,d=hypot(x,y)||1;s.dg=.32;s.dgc=2.4+random();s.dgx=(-x/d*.45-y/d*o)*70;s.dgy=(-y/d*.45+x/d*o)*70;s.slip=time+.34};
/* a blow of a companion or of a rival is on its way: nimble ones may see it */
const wwSense=s=>{if(s.dgc>0||s.wind>0||s.air>0||s.hold>0||s.broke>0||s.hurtT>0||!anNimble(s.m)||isBoss(s.m)||stopped(s))return;let w=null,x=0,y=0;for(const o of tpAll()){const a=o.wind?.f===s&&o.wind.t<.17?o.wind:o.nip>0&&o.nipF===s?o:o.dash&&hypot(o.x-s.x,o.y-s.y)<52?o.dash:null;if(a){w=a;x=o.x-s.x;y=o.y-s.y;break}}
  if(!w&&s.rival&&s.rival.rival===s&&(s.rival.wind>0&&s.rival.wind<.15||s.rival.air>0&&s.rival.lunge)){w=s.rival;x=w.x-s.x;y=w.y-s.y}if(!w||w===s.sawB&&time-s.sawAt<.8)return;s.sawB=w;s.sawAt=time;if(random()<.2+.04*s.m.tier+(wwMood(s)==='shy'?.12:0))wwDuck(s,x,y)};

/* ---------- a mind ---------- clocks of every wild monster, once a step; now and then it looks round */
const wwThink=(s,dt)=>{if(s.mir||s.fake||s.prop||s.hp<=0)return;s.bcd=max(0,(s.bcd??.5+random())-dt);s.backT=max(0,(s.backT||0)-dt);s.runT=max(0,(s.runT||0)-dt);s.breath=s.runT>0?max(0,(s.breath??3.4)-dt):min(3.4,(s.breath??3.4)+dt*.7);wwSense(s);
  s.thinkT=(s.thinkT??random())-dt;if(s.thinkT>0)return;s.thinkT=.4+random()*.25;const k=wwMood(s);
  if(k==='shy'&&!s.mad&&!wwRival(s)&&s.breath>.8){let t=!hero.fly&&!hero.boat&&hypot(hero.x-s.x,hero.y-s.y)<64?hero:null;if(!t)for(const f of foes)if(f.rival===s||f.hp>0&&!f.gone&&wwTemper(f.m)==='fierce'&&f!==s&&(f.mode===2)===(s.mode===2)&&hypot(f.x-s.x,f.y-s.y)<52){t=f;break}if(t){s.runT=.9;s.runX=t}}
  if(k!=='fierce'||s.mad||s.rival||isBoss(s.m)||wwDuty(s)||dn||s.wind>0||time<(s.fullT||0)||random()>.22)return;
  if(foes.filter(f=>f.rival&&!f.mir).length>=4)return;const p=wwPrey(s);if(p){s.rival=p;s.rivalT=time+12;if(wwTemper(p.m)==='fierce'){/* the other takes up the fight at once */p.rival=s;p.rivalT=time+12}}};
/* badly hurt ones with little courage run, once */
const wwScare=s=>{if(s.fled||s.hp>=s.mhp*.28||wwDuty(s)||isBoss(s.m)||s.m.tier>3||!s.mad&&!s.rival)return;const k=wwMood(s);if(k==='fierce')return;s.fled=1;if(random()<(k==='bold'?.4:.85)){s.breath=3.4;s.runT=2.8;s.runX=null}};
/* the step between the blows: eating, running, stepping back, circling. Null: it walks up as before */
const wwRun=(s,dt,T,dx,dy,d,reach,on)=>{if(s.eatT>0){if(s.mad||s.rival){s.eatT=0}else{const M=s.meal;if(M&&M.t<M.l){const x=M.x-s.x,y=M.y-s.y,q=hypot(x,y);if(q>s.r+5&&q<90&&!(s.mealT>5)){s.mealT=(s.mealT||0)+dt;s.wx=(s.wx||0)+(x/q*42-(s.wx||0))*ease(7,dt);s.wy=(s.wy||0)+(y/q*42-(s.wy||0))*ease(7,dt);if(abs(x)>3)s.face=x>0?1:-1;return[s.wx*dt,s.wy*dt]}if(s.eatT<=dt)M.l=min(M.l,M.t+3)}s.eatT-=dt;if(s.eatT<=0)hgFed(s);s.hp=min(s.mhp,s.hp+s.mhp*.07*dt);if(random()<dt*3)bvHit(s.x+s.face*s.r,s.y,s.face,0,.02,BVRED,3);return[0,0]}}
  wwScare(s);const k=wwMood(s),fight=s.mad||!!s.rival;if(k==='shy'&&fight&&on&&s.runT<=0&&s.breath>.9&&d<58&&(s.bcd>.45&&s.cd>.45||s.flinch>.1)&&!(s.runWait>time)){s.runT=.75;s.runX=null;s.runWait=time+1.7+random()}
  if(s.runT>0&&s.breath>0){const F=s.runX&&s.runX.hp!==undefined&&!(s.runX.hp<=0)?s.runX:s.runX===hero?hero:T;let a=atan2(s.y-F.y,s.x-F.x);const v=k==='shy'?70:58,m=s.mode;for(const o of[0,.6,-.6,1.2,-1.2,1.8,-1.8]){if(!blocked(s.x+cos(a+o)*15,s.y+sin(a+o)*15,min(7,s.r*.6),m)){a+=o;break}}
    if(!s.m.fly&&s.mode!==2&&anHops(s.m)){if(s.air<=0){s.air=s.airT=.27;s.jump=6;s.sv=5;s.vx=cos(a)*v;s.vy=sin(a)*v}return[0,0]}s.wx=(s.wx||0)+(cos(a)*v-(s.wx||0))*ease(9,dt);s.wy=(s.wy||0)+(sin(a)*v-(s.wy||0))*ease(9,dt);if(abs(s.wx)>5)s.face=s.wx>0?1:-1;return[s.wx*dt,s.wy*dt]}
  if(!on||!s.m.fly&&s.mode!==2&&anHops(s.m)||isBoss(s.m)||s.air>0)return null;/* the hunt: a short sprint, while the prey tires */if(s.rival&&d>reach+10&&!RANGED.test(s.m.shape)&&wwMood(s)==='fierce'){s.wx=(s.wx||0)+(dx/d*67-(s.wx||0))*ease(6,dt);s.wy=(s.wy||0)+(dy/d*67-(s.wy||0))*ease(6,dt);return[s.wx*dt,s.wy*dt]}if(!anNimble(s.m))return null;const far=RANGED.test(s.m.shape),want=far?80:reach+7;
  if(s.backT>0&&d<want+26){s.wx=(s.wx||0)+(-dx/d*52-(s.wx||0))*ease(10,dt);s.wy=(s.wy||0)+(-dy/d*52-(s.wy||0))*ease(10,dt);return[s.wx*dt,s.wy*dt]}
  if(s.cd>.3&&s.bcd>.22&&d<want+20){if(!(s.ringT>time)){s.ringT=time+.9+random()*1.4;s.ring=random()<.5?-1:1}const v=(k==='fierce'?34:26)*s.ring*(T===hero?.6:1),q=clamp((d-want)*2.2,-34,34);s.wx=(s.wx||0)+(-dy/d*v+dx/d*q-(s.wx||0))*ease(7,dt);s.wy=(s.wy||0)+(dx/d*v+dy/d*q-(s.wy||0))*ease(7,dt);return[s.wx*dt,s.wy*dt]}return null};
/* the plain attack while the skills rest: quick and light. Bosses keep their own rhythm against the hero */
const WWB={hero:.17,wild:.8,other:.36}; // against the hero, another wild monster, a companion or a townsman
const wwCrowd=()=>foes.filter(f=>f.wind>0&&!f.rival).length>=hdCrowd();
const wwBasic=(s,T,dx,dy,d,reach)=>{if(s.bcd>0||s.air>0||s.hold>0||s.cd<.35||s.fake||s.ail?.blind>0&&random()<.02)return false;if(T===hero||T.net){if(isBoss(s.m)||wwCrowd())return false}else if(!s.rival&&wwCrowd())return false;const far=RANGED.test(s.m.shape)&&d>reach+18;if(far?d>112:d>reach+13)return false;
  s.mk=far?'orb':'lunge';s.basic=1;s.anAct=anAct(s,s.mk);s.wind=s.wmax=far?.42:.3;s.bcd=(1.15+random()*.8)*(wwMood(s)==='fierce'?.85:1)*(T===hero?1.3:1);s.cd=max(s.cd,s.wind+.4);s.ax=dx/d;s.ay=dy/d;s.again=0;return true};
const wwMul=(s,T)=>s.basic?T===hero||T.net?WWB.hero:wwIs(T)?WWB.wild:WWB.other:1;
const wwLand=s=>{if(!isBoss(s.m)&&anNimble(s.m)&&random()<(s.rival||s.prey?.5:.25))s.backT=.32};

/* ---------- companions ---------- whom they go for, and how they keep out of harm */
const wwPick=(o,l,base)=>{let b=null,bs=1e9;for(const f of l){const q=base(f)-(f.prey===o?16:0)-(f.mad&&(f.prey===hero||!f.prey)&&hypot(f.x-hero.x,f.y-hero.y)<70?20:0)-(wwTemper(f.m)==='fierce'?30:0)-(1-f.hp/f.mhp)*26+(f.runT>0&&f.fled?46:0)-(f===o.foeWas?20:0)-(f===lockT?85:0)-gfSuits(o,f)+gfCrowd(o,f);if(q<bs){bs=q;b=f}}return o.foeWas=b};
const wwOwn=o=>o.pal?'bold':wwTemper(o.m);
/* true while it slips aside. A blow or a shot meant for it, or marked ground under its feet */
const wwMateDodge=(o,dt)=>{o.dgC=max(0,(o.dgC||0)-dt);if(o.dgT>0){o.dgT-=dt;tmGo(o,o.dgx,o.dgy,dt);return true}if(o.fake)return false;
  for(const z of zones)if(!z.fn&&hypot(z.x-o.x,(z.y-o.y)*1.45)<z.r+5&&(z.l-z.t<.75||z.stay>0)){if(o.sawZ!==z){o.sawZ=z;o.goZ=random()<(o.st>1?.9:.72)}if(!o.goZ)break;const x=o.x-z.x||random()-.5,y=o.y-z.y||random()-.5,d=hypot(x,y)||1;tmGo(o,x/d*112,y/d*112,dt);return true}
  if(o.dgC>0)return false;let w=null,x=0,y=0;for(const s of foes){if(s.hp<=0||s.gone||!(s.prey===o))continue;const d=hypot(s.x-o.x,s.y-o.y);if(s.wind>0&&s.wind<.16&&d<s.r+50||s.air>0&&s.lunge&&d<s.r+34){w=s;x=s.x-o.x;y=s.y-o.y;break}}
  if(!w)for(const q of shots)if(hypot(q.x-o.x,q.y-o.y)<30&&(o.x-q.x)*q.dx+(o.y-q.y)*q.dy>0){w=q;x=q.x-o.x;y=q.y-o.y;break}if(!w||w===o.sawB&&time-o.sawAt<.8)return false;o.sawB=w;o.sawAt=time;
  if(random()>(o.pal?.2:.34+.07*(o.st||1)+(wwOwn(o)==='shy'?.12:0)-(anNimble(o.m)?0:.2)))return false;const e=random()<.5?-1:1,d=hypot(x,y)||1;o.dgT=.28;o.dgC=2.1;o.dgx=(-x/d*.5-y/d*e)*125;o.dgy=(-y/d*.5+x/d*e)*125;o.safe=max(o.safe||0,time+.34);return true};
/* badly hurt it falls back behind the hero for a while. Fierce ones do not */
const wwMateBack=(o,dt)=>{if(o.pal||tmL)return false;if(o.backT>0){o.backT-=dt;const x=hero.x-o.x,y=hero.y-o.y,d=hypot(x,y)||1;if(d>26)tmGo(o,x/d*118,y/d*118,dt);else tmGo(o,0,0,dt);return true}if(o.hp<o.mhp*.28&&wwOwn(o)!=='fierce'&&!(o.backW>time)){o.backW=time+14;o.backT=3.2}return false};
/* three quick blows in a row, the last one harder; then a breath */
const WWCOMBO=[[.42,.42],[.42,.42],[.74,1.02]];

/* ---------- townsfolk and adventurers ---------- the dangerous first: those who hunt, who storm the town, who have somebody in their teeth */
const wwFolkPick=(o,reach)=>{let b=null,bs=1e9;const guard=o.vil&&/fight|bow|spy/.test(NLJOB[o.job]?.[1]||'');for(const f of foes){if(f.hp<=0||f.gone||f.fake||f.prop||f.arn||f.mode===2||nlLeave(f))continue;const d=hypot(f.x-o.x,f.y-o.y),k=wwMood(f);if(d>reach||!(f.mad||f.raid||o.hunt||guard&&k==='fierce'&&d<115))continue;if(k==='shy'&&(f.runT>0||!f.mad))continue;
  const q=d-(k==='fierce'?55:0)-(f.raid?45:0)-(f.nlP&&f.nlP!==o?35:0)-(f.nlP===o?28:0)-(1-f.hp/f.mhp)*20+(k==='shy'?50:k==='calm'?25:0)+(o.vil?folk.reduce((a,p)=>a+(p!==o&&p.foe===f),0)*(isBoss(f.m)?3:16):gfCrowd(o,f)-(f===lockT?85:0)-(f===o.foeWas?20:0));if(q<bs){bs=q;b=f}}return b};
/* fighters among the people sidestep a blow now and then */
const wwFolkDodge=(o,f,dt)=>{o.dgC=max(0,(o.dgC||0)-dt);if(o.dgT>0){o.dgT-=dt;const x=o.x,y=o.y;tryMove(o,o.dgx*dt,o.dgy*dt,4);o.moving=true;o.ph+=hypot(o.x-x,o.y-y)/30*TAU;return true}if(o.dgC>0||f.nlP!==o||!(f.wind>0&&f.wind<.16||f.air>0&&f.lunge)||hypot(f.x-o.x,f.y-o.y)>f.r+40)return false;o.dgC=2.2;if(random()>.42)return false;const x=f.x-o.x,y=f.y-o.y,d=hypot(x,y)||1,e=random()<.5?-1:1;o.dgT=.26;o.dgx=(-x/d*.5-y/d*e)*105;o.dgy=(-y/d*.5+x/d*e)*105;o.safe=max(o.safe||0,time+.34);return true};
