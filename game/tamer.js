'use strict';
/* Party monsters and the Tamer (the owner's wishes, 27 Dec 2026). Names start with tm.
   Party: a Tamer leads up to 4 monsters and 2 adventurers, everyone else 1 monster and 3 adventurers. A Pack Whistle (gear.js, bonus 'summon') adds one
   monster for any class, so a Tamer can lead 5. Monsters walk up to the enemy and fight with their own skills.
   Soul Link: the Tamer takes one monster in hand for a while, with its skills on the buttons, and the computer plays the Tamer (tmHero).
   tmL, declared in skills.js, is the link: {o: the monster, t: seconds left, cd: when each skill is ready}. Loaded last. */

/* ---------- how many may follow ---------- */
const tmMax=()=>({c:(G.cls==='TA'?4:1)+(M('summon')>0?1:0),f:G.cls==='TA'?2:3});
const tmHas=k=>G.team.filter(t=>t.k===k).length;
/* true if there is room; says why if not */
const tmRoom=k=>{const n=tmMax()[k];if(tmHas(k)<n)return true;say(k==='f'?'You can travel with '+n+' adventurers. Send someone home first.':n===1?'You can lead one monster.':'You can lead '+n+' monsters. Send one home first.',4200);return false};
/* after a change of class or gear the last to join go home */
const tmFit=()=>{const n=tmMax(),c={c:0,f:0},gone=[];G.team=G.team.filter(t=>{if(++c[t.k]<=n[t.k])return true;gone.push((t.k==='c'?MONS[t.id]:FOLKS[t.id])?.name||'');return false});if(!gone.length)return;buildMates();save();say(gone.join(' and ')+(gone.length>1?' go':' goes')+' home. You can lead '+n.c+(n.c>1?' monsters':' monster')+' and '+n.f+' adventurers.',4200)};

/* ---------- monsters that fight ---------- */
const tmTop=o=>!o.pal&&o.st===evStages(o.m)&&(o.st>1||slCard(o.id).rank>=3);
const tmPow=o=>o.pal?o.pow:tpMight(o)*(.28+.05*o.m.tier)*slPow(o.id)*(o.up>0?1.3:1);
const tmEl=o=>o.el??=evEl(o.m),tmCols=el=>elemOf(el)?.c||skCols({el:'arcane'});
const tmSkills=o=>o.pal?[]:tpSkills(o.id);
/* seconds between skills, and how hard they hit */
const tmWait=o=>tmTop(o)?4.4:o.st>1?6:7.5,tmMul=o=>tmTop(o)?2.2:o.st>1?1.8:1.4;
const TMREACH={line:110,fan:80,rush:96,bite:40,bolt:140,barrage:140,spot:130,nova:30,field:120,slam:84,self:999,power:130};
const tmFoe=o=>{if(lockT&&lockT.hp>0&&!lockT.gone&&hypot(lockT.x-hero.x,lockT.y-hero.y)<190)return lockT;const w=o.foeWas;if(w&&w.hp>0&&!w.gone&&w.mad&&time<(o.foeT||0)&&hypot(w.x-hero.x,w.y-hero.y)<175)return w;o.foeT=time+.5;const hot=wwOwn(o)==='fierce';return wwPick(o,foes.filter(f=>f.hp>0&&!f.gone&&!f.fake&&(f.mad&&hypot(f.x-hero.x,f.y-hero.y)<165||hot&&!f.rival&&wwMood(f)==='fierce'&&f.lv<=LV+3&&f.mode!==2&&hypot(f.x-hero.x,f.y-hero.y)<85)),f=>hypot(f.x-o.x,f.y-o.y))};
const tmHit=(o,f,p,el,q,big)=>{const dx=f.x-o.x,dy=f.y-o.y,d=hypot(dx,dy)||1;if(p>0)strikeFoe(f,p,el,dx/d,dy/d,tmCols(el),big,{ally:true});tpAfter(o,f);if(!q)return;let st=q.st,ch=q.ch;if(!st&&EL_AIL[q.el])[st,ch]=EL_AIL[q.el];if(st&&f.hp>0&&random()<ch)ail(f,st,p)};
const tmArea=(o,x,y,r,p,el,q,big)=>{for(const f of[...foes])if(f.hp>0&&!f.gone&&hypot(f.x-x,(f.y-y)*1.35)<r+f.r*.7)tmHit(o,f,p,el,q,big)};
let tmZ=[]; // places where a party monster's skill will land or burns on
/* begins a skill: the name first, the blow a moment later */
const tmCast=(o,q,f,ang)=>{const el=q.el||tmEl(o),c=tmCols(el);if(ang===undefined)ang=f?atan2(f.y-o.y,f.x-o.x):o.flip<0?Math.PI:0;o.wind={q,el,f,ang,t:.28};o.flip=cos(ang)<0?-1:1;fx.push({k:'num',x:o.x,y:o.y-((o.ev?.bh*o.m.z)||dpH(o.m))-12,t:0,l:1,n:q.name,c:c[1]},{k:'circle',x:o.x,y:o.y,t:0,l:.3,c})};
const tmRelease=o=>{const{q,el,f,ang}=o.wind,p=tmPow(o)*tmMul(o),c=tmCols(el),ux=cos(ang),uy=sin(ang),alive=f&&f.hp>0&&!f.gone,wide=tmTop(o)?1.3:1;o.wind=null;o.hopT=.25;
  const far=TMREACH[q.form]*.7,x=alive?f.x:o.x+ux*far,y=alive?f.y:o.y+uy*far,shot=(a,m,g)=>bolts.push({x:o.x+cos(a)*8,y:o.y+sin(a)*5,z:9,dx:cos(a),dy:sin(a),t:0,g:g||null,m,el,c,v:240,ally:true});
  switch(q.form){
    case'power':tpPower(o,q.pw,f,p,el,ang);break;
    case'bolt':shot(ang,p*1.15,alive?f:null);break;
    case'fan':for(let i=-2;i<=2;i++)shot(ang+i*.17,p*.42);break;
    case'barrage':o.volley={n:5,t:0,p:p*.34,el,f,ang};break;
    case'line':fx.push({k:'beam',x:o.x,y:o.y,a:ang,len:125,w:11*wide,t:0,l:.45,c,el});for(const e of[...foes]){if(e.hp<=0||e.gone)continue;const px=e.x-o.x,py=e.y-o.y,al=px*ux+py*uy;if(al>-6&&al<125+e.r&&abs(px*uy-py*ux)<11*wide+e.r*.8)tmHit(o,e,p,el,q,true)}break;
    case'rush':o.dash={t:.32,dx:ux,dy:uy,v:290,p,el,q,hit:new Set()};puff(o.x,o.y,10,'#fff1cf',50,20);break;
    case'bite':o.dash={t:.16,dx:ux,dy:uy,v:alive?min(260,hypot(f.x-o.x,f.y-o.y)/.16):220,p:p*1.2,el,q,hit:new Set(),one:true};break;
    case'nova':boom(o.x,o.y,42*wide,c,false);tmArea(o,o.x,o.y,42*wide,p,el,q,true);break;
    case'slam':o.leap={t:0,l:.4,x0:o.x,y0:o.y,x1:x,y1:y,p,el,q,r:30*wide};break;
    case'spot':tmZ.push({o,x,y,r:25*wide,t:0,l:.3,p,el,q,c});break;
    case'field':tmZ.push({o,x,y,r:32*wide,t:0,l:3,p:p*.3,el,q,c,next:.3});break;
    case'self':if(q.self==='heal'){tpHeal(.14);const n=round(maxHp()*.08);G.hp=min(maxHp(),G.hp+n);fx.push({k:'num',x:hero.x,y:hero.y-26,t:0,l:1,n:'+'+n,c:'#a8f0a0'});puff(hero.x,hero.y,14,'#a8f0a0',30,60)}else if(q.self==='def'){hero.ward=max(hero.ward||0,maxHp()*.1);hero.wardT=max(hero.wardT||0,6);puff(hero.x,hero.y,14,'#9fd8f7',30,60)}else{o.up=8;puff(o.x,o.y,14,'#ff9a7a',30,60)}}};
const tmBasic=(o,f,ang,k=1)=>{if(f){f.byT=o;f.byAt=time}const el=tmEl(o),p=tmPow(o)*k;o.hopT=.25;if(RANGED.test(o.m.shape)||!f){const a=ang??atan2(f.y-o.y,f.x-o.x);if(RANGED.test(o.m.shape)){bolts.push({x:o.x,y:o.y,z:9,dx:cos(a),dy:sin(a),t:0,g:f||null,m:p,el,c:tmCols(el),ally:true});return}fx.push({k:'slash',x:o.x+cos(a)*8,y:o.y-6+sin(a)*6,a,sd:o.flip,t:0,l:.2,r:22,w:7,full:false,c:tmCols(el)});return}
  fx.push({k:'slash',x:o.x,y:o.y-6,a:atan2(f.y-o.y,f.x-o.x),sd:o.flip,t:0,l:.22,r:hypot(f.x-o.x,f.y-o.y)*.8,w:7,full:false,c:tmCols(el)});tmHit(o,f,p,el)};
const tmClose=(o,f)=>f.r+MOWIDE[o.m.id]*(1+.09*((o.ev?.st||1)-1))*.32+8;
/* what is under way: a wind-up, a dash, a leap, a volley. Returns true while the monster is not free to walk */
const tmBusy=(o,dt)=>{if(o.volley){const v=o.volley;v.t-=dt;while(v.n>0&&v.t<=0){v.t+=.11;v.n--;const l=foes.filter(f=>f.hp>0&&!f.gone&&hypot(f.x-o.x,f.y-o.y)<150),g=l.length?l[v.n%l.length]:null,a=(g?atan2(g.y-o.y,g.x-o.x):v.ang)+(random()-.5)*.6;bolts.push({x:o.x,y:o.y,z:9,dx:cos(a),dy:sin(a),t:0,g,m:v.p,el:v.el,c:tmCols(v.el),ally:true})}if(v.n<=0)o.volley=null}
  if(o.wind){o.wind.t-=dt;if(o.wind.t<=0)tmRelease(o);return true}
  if(o.dash){const d=o.dash,k=min(dt,d.t);tryMove(o,d.dx*d.v*k,d.dy*d.v*k,4);o.vx=d.dx*60;o.vy=d.dy*60;for(const f of[...foes])if(f.hp>0&&!f.gone&&!d.hit.has(f)&&(!d.one||!d.hit.size)&&hypot(f.x-o.x,f.y-o.y)<f.r+16){d.hit.add(f);tmHit(o,f,d.p,d.el,d.q,true)}d.t-=dt;if(d.t<=0)o.dash=null;return true}
  if(o.leap){const l=o.leap;l.t+=dt;const q=min(1,l.t/l.l);if(!blocked(l.x0+(l.x1-l.x0)*q,l.y0+(l.y1-l.y0)*q,4,o.mode)){o.x=l.x0+(l.x1-l.x0)*q;o.y=l.y0+(l.y1-l.y0)*q}o.lift=sin(q*Math.PI)*(l.dig?8:34);if(q>=1){o.leap=null;o.lift=0;boom(o.x,o.y,l.r,tmCols(l.el),false);tmArea(o,o.x,o.y,l.r,l.p,l.el,l.q,true)}return true}
  return false};
const tmGo=(o,mx,my,dt)=>{const x=o.x,y=o.y;tryMove(o,mx*dt,my*dt,4);o.vx=(o.x-x)/(dt||1);o.vy=(o.y-y)/(dt||1);const v=hypot(o.vx,o.vy);o.moving=v>5;if(o.moving){o.ph+=v*dt/30*TAU;if(abs(o.vx)>6)o.flip=o.vx<0?-1:1;o.still=0}else o.still+=dt;o.wade=height(o.x,o.y)<cfg.sea-.008};
/* one step of a party monster. False: nothing to do, so it follows the hero as before */
const tmMate=(o,i,dt)=>{o.mode??=o.m.fly?3:1;o.cd-=dt;o.up=max(0,(o.up||0)-dt);o.skcd=(o.skcd??1.5+i*.8)-dt;o.hopT=max(0,(o.hopT||0)-dt);const man=tmL&&tmL.o===o;
  if(tmBusy(o,dt))return true;if(man){tmHand(o,dt);return true}
  /* the body follows a blow: in, and out again */
  if(o.nip>0){o.nip-=dt;const k=o.nip>.1?150:-95;tmGo(o,o.nipX*k,o.nipY*k,dt);return true}if(wwMateDodge(o,dt))return true;
  const f=tmFoe(o),home=hypot(o.x-hero.x,o.y-hero.y);if(home>260){o.x=hero.x;o.y=hero.y;return false}
  if(!f){if(home<58)return false;tmGo(o,(hero.x-o.x)/home*135,(hero.y-o.y)/home*135,dt);return true}
  if(wwMateBack(o,dt))return true;const dx=f.x-o.x,dy=f.y-o.y,d=hypot(dx,dy)||1,far=RANGED.test(o.m.shape),near=tmClose(o,f),own=wwOwn(o),rest=!far&&o.cd>.3&&o.skcd>.3,want=far?72:near+(rest?own==='shy'?30:own==='fierce'?3:12:0);
  /* walk up, or keep a distance; those side by side spread around the enemy */
  const side=(i%2?1:-1)*(d<want+30?rest?40:26:8);let mx=0,my=0;if(d>want){mx=dx/d*96;my=dy/d*96}else if(far&&d<want-26){mx=-dx/d*60;my=-dy/d*60}for(const q of mates)if(q!==o&&q.m){const x=o.x-q.x,y=o.y-q.y,l=hypot(x,y);const r=max(24,(((o.ev?.bw*o.m.z)||dpW(o.m))+((q.ev?.bw*q.m.z)||dpW(q.m)))*.42);if(l<r&&l>.1){const k=70*(1-l/r)+20;mx+=x/l*k;my+=y/l*k}}if(d>want*.8&&d<want+44){mx-=dy/d*side;my+=dx/d*side}
  if(hypot(mx,my)>14)tmGo(o,mx,my,dt);else tmGo(o,0,0,dt);if(abs(dx)>4&&!o.moving)o.flip=dx<0?-1:1;
  if(o.skcd<=0||o.calls>0){const l=tmSkills(o).filter(q=>q.form==='self'?q.self==='heal'?G.hp<maxHp()*.7||mates.some(m=>m.m&&tpLive(m)&&m.hp<m.mhp*.5):!(o.up>0):(q.form!=='power'||tpCan(o,q))&&d<TMREACH[q.form]+f.r);if(l.length){if(o.calls>0)o.calls--;o.sn=(o.sn||0)+1;o.skcd=tmWait(o)*(.9+random()*.2);tmCast(o,l[o.sn%l.length],f);return true}o.skcd=max(o.skcd,.3)}
  if(o.cd<=0&&(far?d<130:d<near+10)){const c=o.cbo=time-(o.cboT||-9)<1.6?((o.cbo||0)+1)%3:0;o.cboT=time;o.cd=(far?1.5:WWCOMBO[c][1])*(own==='fierce'?.92:1);if(far)tmBasic(o,f);else{o.nip=.2;o.nipX=dx/d;o.nipY=dy/d;o.nipF=f;tmBasic(o,f,undefined,WWCOMBO[c][0])}}return true};

/* ---------- Soul Link: the player's hand on one monster ---------- */
let tmA={x:0,y:0},tmHeld=false,tmAim=null,tmThink=0,tmGoal={x:0,y:0};
const tmLink=(t,o)=>{const l=mates.filter(q=>q.m&&tpLive(q));if(!l.length)return false;o=o||l.reduce((a,b)=>hypot(b.x-hero.x,b.y-hero.y)<hypot(a.x-hero.x,a.y-hero.y)?b:a);tmL={o,t,cd:{}};tmHeld=false;tmAim=null;atkHeld=atkRing=false;hero.draw=null;aiming=null;fx.push({k:'column',x:o.x,y:o.y,t:0,l:.6,c:['#ffffff','#cdaeff']},{k:'ringfx',x:o.x,y:o.y,t:0,l:.5,c:'#cdaeff'});tmButtons();return true};
const tmEnd=why=>{if(!tmL)return;tmL=null;tmHeld=false;tmAim=null;tmGoal.x=tmGoal.y=0;atkHeld=false;document.body.classList.remove('linked');for(let i=0;i<4;i++)$('s'+i).style.visibility='';wpShown='';delete $('strikePic').dataset.w;delete $('swap').dataset.w;skillButtons();wpBadge();if(why)say(why)};
const tmNext=()=>{const l=mates.filter(q=>q.m&&tpLive(q)),i=l.indexOf(tmL.o);if(l.length<2)return;const t=tmL.t;tmLink(t,l[(i+1)%l.length]);save()};
/* the monster obeys the stick and the buttons */
const tmHand=(o,dt)=>{const v=hypot(tmA.x,tmA.y);let mx=tmA.x*104,my=tmA.y*104;const d=hypot(o.x+mx*dt-hero.x,o.y+my*dt-hero.y);if(d>210&&d>hypot(o.x-hero.x,o.y-hero.y)){mx*=.15;my*=.15}if(v>.15)o.ang=atan2(tmA.y,tmA.x);tmGo(o,mx,my,dt);if(tmHeld)tmStrike()};
const tmNear=(o,r)=>{let b=null,bd=r;for(const f of foes)if(f.hp>0&&!f.gone){const d=hypot(f.x-o.x,f.y-o.y)-f.r;if(d<bd){bd=d;b=f}}return b};
const tmStrike=()=>{const o=tmL?.o;if(!o||o.wind||o.dash||o.leap||o.cd>0)return;o.cd=.62;const far=RANGED.test(o.m.shape),f=tmNear(o,far?130:tmClose(o,{r:0})+10);if(f)o.flip=f.x<o.x?-1:1;tmBasic(o,f,o.ang??(o.flip<0?Math.PI:0))};
const tmPress=(i,ang)=>{const o=tmL?.o;if(!o)return;if(i===3){tmEnd('You are yourself again.');return}const q=tmSkills(o)[i];if(!q||o.wind||o.dash||o.leap||(tmL.cd[i]||0)>time)return;tmL.cd[i]=time+tmWait(o);const f=ang===undefined?tmNear(o,TMREACH[q.form]):null;tmCast(o,q,f,ang??(f?undefined:o.ang))};
const tmRoll=()=>{const o=tmL?.o;if(!o||o.wind||o.dash||o.leap||(tmL.cd.r||0)>time)return;tmL.cd.r=time+.7;const a=o.ang??(o.flip<0?Math.PI:0);o.dash={t:.2,dx:cos(a),dy:sin(a),v:230,p:0,el:'arcane',hit:new Set(foes)};puff(o.x,o.y,8,'#fff1cf')};
/* the buttons show the monster while it is linked */
const tmButtons=()=>{document.body.classList.add('linked');const o=tmL.o,l=tmSkills(o);for(let i=0;i<4;i++){const b=$('s'+i),q=l[i];b.textContent='';b.classList.remove('dry');b.style.visibility=i<3&&!q?'hidden':'';if(i===3){b.append(E('span','lock','Back'));b.setAttribute('aria-label','End the Soul Link')}else if(q){b.append(iconOf({shape:q.pw?TPICON[q.pw[0]]:{rush:'dash',bite:'arc',slam:'leap',self:'buff'}[q.form]||q.form,el:q.el||tmEl(o),name:q.name},48));const d=E('i','cd');d.hidden=true;b.append(d);b.setAttribute('aria-label',q.name)}else{b.append(E('span','lock',''));b.setAttribute('aria-label','No skill')}}
  $('strikeName').textContent='Attack';$('strikePic').replaceChildren(slFace(o.id,44,o.st,false,true));const n=mates.filter(q=>q.m&&tpLive(q)),q=$('swap');q.hidden=n.length<2;if(n.length>1){const x=n[(n.indexOf(o)+1)%n.length];q.replaceChildren(slFace(x.id,30,x.st,false,true));q.setAttribute('aria-label','Take over '+x.m.name)}tmShow()};
const tmShow=()=>{for(let i=0;i<3;i++){const d=$('s'+i).querySelector('.cd');if(d){const l=max(0,(tmL.cd[i]||0)-time);d.hidden=l<=0;if(l>0){d.textContent=l<1?l.toFixed(1):ceil2(l);d.style.setProperty('--p',min(1,l/tmWait(tmL.o)))}}}const s=$('s3').firstChild;if(s)s.textContent='Back '+ceil2(max(0,tmL.t))};
const tmLine=()=>'Soul Link: '+tmL.o.m.name+', '+ceil2(max(0,tmL.t))+' s';

/* ---------- the computer plays the Tamer ---------- */
const tmBrain=dt=>{const h=hero,g=tmGoal;tmThink-=dt;const hurt=G.hp<maxHp()*.4,o=tmL.o;let f=null,bd=150;for(const q of foes)if(q.mad&&q.hp>0&&!q.gone){const d=hypot(q.x-h.x,q.y-h.y);if(d<bd){bd=d;f=q}}
  /* out of marked ground, and away from a blow that is coming */
  const z=zones.find(z=>hypot(z.x-h.x,(z.y-h.y)*1.35)<z.r+7);if(z){const x=h.x-z.x,y=h.y-z.y,l=hypot(x,y)||1;g.x=l>1?x/l:1;g.y=l>1?y/l:0;return}
  if(f&&f.wind>0&&f.wind<.3&&bd<f.r+42&&!h.act&&f.tmDodge!==f.wmax+floor(time)&&random()<.6){f.tmDodge=f.wmax+floor(time);g.x=(h.x-f.x)/bd;g.y=(h.y-f.y)/bd;aim.x=g.x;aim.y=g.y;act('roll');return}
  if(!f){const d=hypot(o.x-h.x,o.y-h.y);if(d>46){g.x=(o.x-h.x)/d;g.y=(o.y-h.y)/d}else g.x=g.y=0;return}
  const W=WT[curW().type],gunny=/bow|gun|staff/.test(curW().type),reach=(W.far||W.hits[0].r)*.8+f.r,want=gunny?78:max(16,reach-6),dx=(f.x-h.x)/(bd||1),dy=(f.y-h.y)/(bd||1);
  if(hurt&&bd<90){g.x=-dx;g.y=-dy}else if(bd>want){g.x=dx;g.y=dy}else if(gunny&&bd<want-30){g.x=-dx*.8;g.y=-dy*.8}else g.x=g.y=0;
  if(h.act||h.dash||h.leap||hail.stun>0)return;
  if(tmThink<=0){tmThink=1.4;const big=f.m.tier>3||foes.filter(q=>q.mad&&q.hp>0).length>3;for(const c of G.skills)for(const id of c){const s=effSkill(id);if(!s||s.link||cdLeft(id)>0||!canPay(s))continue;const heal=s.shape==='heal'||s.mend;if(heal?!hurt:s.ult?!big:s.shape!=='buff'&&bd>max(s.range,s.size)+f.r)continue;useSkill(id);return}}
  if(bd<(gunny?130:reach+8))act('strike')};
/* the stick belongs to the monster, so the Tamer walks by his own */
const tmHeroStep=dt=>{if(!tmL){heroStep(dt);return}tmA.x=aim.x;tmA.y=aim.y;aim.x=aim.y=0;tmBrain(dt);aim.x=tmGoal.x;aim.y=tmGoal.y;heroStep(dt);aim.x=tmA.x;aim.y=tmA.y};
const tmEye=()=>tmL?tmL.o:hero;
const tmStep=dt=>{tpStep(dt);tmZ=tmZ.filter(z=>{z.t+=dt;if(z.fol&&z.fol.hp>0){z.x=z.fol.x;z.y=z.fol.y}if(z.next===undefined){if(z.t<z.l)return true;boom(z.x,z.y,z.r,z.c,false);fx.push({k:'column',x:z.x,y:z.y,t:0,l:.4,c:z.c});tmArea(z.o,z.x,z.y,z.r,z.p,z.el,z.q,true);return false}while(z.t>=z.next&&z.next<=z.l){z.next+=.5;tmArea(z.o,z.x,z.y,z.r,z.p,z.el,z.q,false)}if(random()<dt*40&&fx.length<160){const a=random()*TAU,r=sqrt(random())*z.r;fx.push({k:'fall',x:z.x+cos(a)*r,y:z.y+sin(a)*r/1.35,t:0,l:.26,c:z.c,el:z.el})}return z.t<z.l});
  if(!tmL)return;tmL.t-=dt;if(hero.fly||hero.boat||!mates.includes(tmL.o)||G.cls!=='TA'||hypot(tmL.o.x-hero.x,tmL.o.y-hero.y)>330)tmEnd('The Soul Link breaks.');else if(tmL.t<=0)tmEnd('The Soul Link ends.')};
const tmDraw=()=>{for(const z of tmZ)if(z.t>=0){ctx.globalAlpha=.7;oval(z.x,z.y,z.r,z.r/1.35,z.c[1],1,round(z.r*3),time*2,3);ctx.globalAlpha=1}if(!tmL)return;const o=tmL.o,w=((o.ev?.bw*o.m.z)||dpW(o.m))*.45+5;oval(o.x,o.y,w,w*.42,'#e4d2ff',2,0,time*2,4);if(tmAim){const n=TMREACH[tmAim.q.form]>200?0:TMREACH[tmAim.q.form];for(let i=14;i<n;i+=7)dot(o.x+cos(tmAim.a)*i-1,o.y+sin(tmAim.a)*i-1,3,i%14?'#ffffff':'#cdaeff')}};

/* ---------- while linked, buttons and keys go to the monster ---------- */
for(let i=0;i<4;i++){const b=$('s'+i);let g=null;const on=(n,f)=>b.addEventListener(n,e=>{if(!tmL&&!g)return;e.stopImmediatePropagation();e.preventDefault();f(e)},true);
  on('pointerdown',e=>{if(g)return;try{b.setPointerCapture(e.pointerId)}catch{}g={id:e.pointerId,x:e.clientX,y:e.clientY};b.classList.add('down')});
  on('pointermove',e=>{if(!g||e.pointerId!==g.id||!tmL)return;const x=e.clientX-g.x,y=e.clientY-g.y,q=tmSkills(tmL.o)[i];tmAim=q&&hypot(x,y)>16?{q,a:atan2(y,x)}:null});
  const end=(e,no)=>{if(!g||e.pointerId!==g.id)return;const a=tmAim;g=null;tmAim=null;b.classList.remove('down');if(!no&&tmL)tmPress(i,a?a.a:undefined)};on('pointerup',e=>end(e,false));on('pointercancel',e=>end(e,true));on('click',e=>{if(e.detail===0&&tmL)tmPress(i)})}
{const b=$('strike');let g=null;const on=(n,f)=>b.addEventListener(n,e=>{if(!tmL&&g===null)return;e.stopImmediatePropagation();e.preventDefault();f(e)},true);on('pointerdown',e=>{g=e.pointerId;try{b.setPointerCapture(g)}catch{}b.classList.add('down');tmHeld=true;tmStrike()});on('pointermove',()=>{});for(const n of['pointerup','pointercancel'])on(n,()=>{g=null;tmHeld=false;b.classList.remove('down')});on('click',e=>{if(e.detail===0)tmStrike()})}
for(const[id,f]of[['roll',()=>tmRoll()],['swap',()=>tmNext()]])for(const n of['pointerdown','click'])$(id).addEventListener(n,e=>{if(!tmL)return;e.stopImmediatePropagation();e.preventDefault();if(n==='pointerdown'||e.detail===0)f()},true);
addEventListener('keydown',e=>{if(!tmL||typing(e)||e.ctrlKey||e.metaKey)return;const k=e.key.toLowerCase(),i='1234'.indexOf(k);if(!(k==='j'||k==='l'||k===' '||k==='r'||k&&k.length===1&&i>=0)||k===' '&&e.target.tagName==='BUTTON')return;e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;if(k==='j'){tmHeld=true;tmStrike()}else if(k==='r')tmNext();else if(i>=0)tmPress(i);else tmRoll()},true);
addEventListener('keyup',e=>{if(e.key.toLowerCase()==='j')tmHeld=false},true);
