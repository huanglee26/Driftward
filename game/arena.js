'use strict';
/* The arena (the owner, 30 Dec 2026): 1v1 against the computer, summons allowed: one each, a Tamer up to three. Names start with ar.
   A ring of sand lies outside every big city (size 6 and more) and every capital. Whoever steps in meets a stranger: a hero like the player, with a class, its weapon
   and its skills, who dodges, parries and strikes in combos. Higher ranks bring opponents who react faster and know more, not ones with endless health.
   Fair play: both start rested, remedies stay in the bag, recruits watch, and bonuses on damage count in full only up to a point (arCut).
   What happens in the ring counts only there. s.arn marks everybody in it, s.ar the opponent, s.arp his summons. */
const ARR=112,ARIN=ARR-15,ARSIZE=6,ARFLAT=1.28,ARANK=['Copper','Iron','Silver','Gold','Platinum','Diamond','Master','Champion'],ARWINS=3;
/* hp: how many plain blows without any bonus he stands; full: bonuses count in full up to this many times a plain blow, past: and this much beyond; hit: the
   most of his health one blow may take; own: the part of the hero's health that a plain blow of his takes */
const ARB={guard:3,reel:1.5,hp:60,low:.8,full:1.4,past:.2,top:2.2,hit:.14,own:[.05,.075],most:.24,pet:.055,petHp:.5};
SITE.ring=['Arena','Enter'];
let arD=null,arNext=null,arLast='';
const arOn=()=>!!arD;

/* ---------- where the rings are ---------- */
const arMemo=new Map();
const arAt=t=>{let s=arMemo.get(t.i);if(s!==undefined)return s;s=null;const R=ARR*1.08;
  /* outside the true outline of the town (townQ), which reaches farther than its radius here and there */
  for(let k=0;k<64&&!s;k++){const a=H(t.i,k,3301)*TAU,c=cos(a),n=sin(a)/1.12;let d=t.rad*.8;while(d<t.rad*1.9+400&&townQ(t,t.x+c*d,t.y+n*d)<1.1)d+=20;d+=ARR+24+(k>>3)*22;const x=round(t.x+c*d),y=round(t.y+n*d);if(y<CELL*6||y>WH-CELL*8||roadAt(x,y)<ARR*.95)continue;
    let out=townQ(t,x,y)>1.05;for(let i=0;i<16&&out;i++)out=townQ(t,x+cos(i*.393)*(ARR+34),y+sin(i*.393)*(ARR+34))>1.05;if(!out)continue;
    let ok=true;for(let i=0;i<14&&ok;i++)for(const q of[.45,1]){const h=height(x+cos(i*.449)*R*q,y+sin(i*.449)*R*q/ARFLAT);if(h<cfg.sea+.035||h>peakAt()-.07){ok=false;break}}if(!ok)continue;for(let v=-90;v<=90&&ok;v+=15)for(let u=-120;u<=120;u+=15)if(hypot(u,v*ARFLAT)<ARR+10&&(height(x+u,y+v)<cfg.sea+.02||riverAt(x+u,y+v)<9)){ok=false;break}if(!ok)continue;
    if(townsNear(x,y,ARR+30).some(o=>o.i!==t.i)||wlFamNear(x,y,340).length)continue;for(let j=-1;j<=1&&ok;j++)for(let i=-1;i<=1&&ok;i++){const q=siteAt(floor(x/SG)+i,floor(y/SG)+j);if(q&&hypot(q.x-x,q.y-y)<270)ok=false;const w=wlAt(floor(x/WG)+i,floor(y/WG)+j);if(w&&hypot(w.x-x,w.y-y)<270)ok=false}if(!ok)continue;
    s={x,y,kind:'ring',key:'r'+t.i,m:t.i,j:7,wl:1,b:biomeAt(x,y),v:t.i%64,R:ARR+14,city:t.i,of:t.name}}
  if(arMemo.size>600)arMemo.clear();arMemo.set(t.i,s);return s};
const arNear=(x,y,r)=>cfg.mode!=='earth'?[]:wlPlain(()=>{const out=[];r+=ARR;for(const t of townsNear(x,y,r+ARR*5)){if(t.size<ARSIZE&&!t.cap)continue;const s=arAt(t);if(!s)continue;const o=-round((s.x-x)/WW)*WW;if(hypot(s.x+o-x,s.y-y)<r)out.push(o?{...s,x:s.x+o}:s)}return out});
/* raked sand with a chalk line, worn at its edge */
const ARSAND=[[232,206,156],[222,194,142],[210,180,128],[196,164,114]],ARSNOW=[[214,204,190],[202,190,176],[190,176,162],[174,160,148]];
const arGround=(s,x,y,r)=>{const dx=x-s.x,dy=(y-s.y)*ARFLAT,d=hypot(dx,dy),n=noise(x/19,y/15,3311)*7+noise(x/6,y/6,3312)*3;if(d+n>ARR+3)return null;const C=s.b===3||s.b===7?ARSNOW:ARSAND;if(d+n>ARR-3)return r<.45?null:C[3];
  if(abs(d-ARIN+5)<1.3&&r>.16||abs(d-20)<1.1&&r>.2||abs(dx)<1&&d<20&&r>.25)return[246,238,222];return C[clamp(floor(1.1+sin(d*.34+noise(x/28,y/28,3313)*3)*.75+(r-.5)*1.1+(d>ARR-16?1:0)),0,3)]};
const arPics={},arPic=(k,b)=>arPics[k+b]??=(()=>{const p=WLS[b],w=wlWood,flag=k==='flagA'?[[122,28,40],[176,46,52],[214,82,70]]:[[34,58,112],[52,92,160],[96,146,206]];
  if(k==='post')return wlMk(9,15,(x,y)=>y<3?wlP(p,.92-(x>5?.2:0)):y<4?wlP(p,.2):wlBrick(p,x,y,.62-(x>5?.24:0),3,5,4));
  if(k==='seat')return wlMk(58,24,(x,y)=>{const q=floor(y/8),u=y%8;if(x<(2-q)*4||x>57-(2-q)*4)return null;return u<3?wlP(w,.86-(x%15===0?.4:0)-(u===2?.2:0)):wlBrick(p,x,y,.4,5,9,4)});
  /* cover: a broken wall, a pillar cut short, a boulder. Low enough to see over, high enough to hide behind */
  if(k==='wall')return wlMk(34,21,(x,y)=>{const top=[4,2,2,3,5,3,1,1,2,4][floor(x/3.5)]||2;if(y<top)return null;return y<top+3?wlP(p,.94-(x%9===0?.3:0)):wlBrick(p,x,y,.58-(x>29?.22:0)-(y>17?.18:0),7,8,5)});
  if(k==='pillar')return wlMk(16,27,(x,y)=>{const u=abs(x-7.5);if(y<5)return u<(y<1?6:7.6)?wlP(p,y<2?.95:.72-(x>11?.24:0)):null;if(y>22)return wlP(p,.55-(x>11?.24:0)-(y>25?.2:0));if(u>6)return null;return wlP(p,.72-u*.03-(x>9?.26:0)-(x%4===1?.2:0)+(H(x,y>>2,3320)-.5)*.12)});
  if(k==='rock')return wlMk(22,18,(x,y)=>{const u=(x-10.5)/10.8,v=(17-y)/17,h=sqrt(max(0,1-u*u))*(.86+noise(x/4,3,3321)*.16);if(v>h)return null;const l=v/max(.1,h);return wlP(p,.28+l*.55-(u>.25?.24:0)+noise(x/3,y/3,3322)*.16-(y>15?.12:0))});
  return wlMk(17,44,(x,y)=>{if(x<3)return y<3?[255,214,96]:wlP(w,x===0?.25:x===1?.75:.5);if(y<4||y>25)return null;const wv=round(sin(x*.55)*1.2),v=y-wv;if(v<5||v>(x>13?20:24)-abs(x-9)*.3)return null;return v>12&&v<16&&x>6&&x<12?[250,226,150]:flag[clamp(1+round(sin(x*.55)),0,2)]})})();
/* cover in the ring (the owner: "terrain in the arena to block projectiles"): five layouts, each the same for both sides. x and y of the foot, half its width */
const ARCOV={wall:[17,8],pillar:[8,8],rock:[11,8]},ARLAY=[
 [['pillar',-30,-30],['pillar',30,-30],['pillar',-30,36],['pillar',30,36]],
 [['wall',0,-34],['wall',0,42],['rock',-64,-30],['rock',64,38]],
 [['rock',-28,-20],['rock',28,28],['pillar',24,-46],['pillar',-24,54]],
 [['wall',0,6],['rock',-42,-38],['rock',42,-38],['rock',-42,44],['rock',42,44]],
 [['wall',-32,-28],['wall',32,36],['pillar',34,-34],['pillar',-34,42]]];
const arCover=s=>s.cov??=ARLAY[s.v%ARLAY.length].map(([k,x,y])=>({k,x:s.x+x,y:s.y+y,w:ARCOV[k][0],d:ARCOV[k][1]}));
/* no farmhouse, tree or tuft of the land around stands on the sand */
const arClean=(props,sites)=>{for(const s of sites)if(s.kind==='ring')for(let i=props.length-1;i>=0;i--){const p=props[i];if(!p.ring&&hypot(p.x-s.x,(p.y-(p.s?.width>30?6:0)-s.y)*ARFLAT)<ARR+(p.s?.width>30?p.s.width/2:4))props.splice(i,1)}};
/* the ring the hero is in or beside, fighting or not */
const arHere=()=>arD?arD.s:siteHere?.kind==='ring'?siteHere:null;
const arIn=(c,x,y,m=2)=>abs(x-c.x)<c.w+m&&y>c.y-c.d-m-1&&y<c.y+m;
/* does what flies meet stone on this step? Looked at every 4 pixels, so that nothing is too fast. b: x, y, dx, dy, v */
const arStop=(b,dt)=>{const s=arHere();if(!s)return false;const L=(b.v||230)*dt,l=arCover(s);for(let q=L;q>=0;q-=4){const x=b.x-b.dx*q,y=b.y-b.dy*q;for(const c of l)if(arIn(c,x,y)){b.x=x;b.y=y;puff(x,y-(b.z||8),9,'#d8cdbb',46,26);puff(x,y-(b.z||8),4,b.c?.[1]||'#ffffff',30,14);return true}}return false};
/* can somebody at a hit somebody at b? */
const arFree=(ax,ay,bx,by)=>{const s=arHere();if(!s)return true;const l=arCover(s),d=hypot(bx-ax,by-ay),n=ceil2(d/5);for(let i=1;i<n;i++){const x=ax+(bx-ax)*i/n,y=ay+(by-ay)*i/n;for(const c of l)if(arIn(c,x,y,3))return false}return true};
const arLay=s=>{const out=[],put=(q,x,y,r,o)=>out.push({k:'town',x:round(s.x+x),y:round(s.y+y),s:q,r,dep:5,wlp:1,ring:1,...o}),b=s.b,n=26;
  for(let i=0;i<n;i++){const a=(i+.5)/n*TAU,x=cos(a)*ARR,y=sin(a)*ARR/ARFLAT;if(abs(x)<24&&y>0)continue;put(arPic('post',b),x,y,4,{dep:4})}
  for(const c of arCover(s))put(arPic(c.k,b),c.x-s.x,c.y-s.y,c.w,{dep:c.d});
  for(const q of[-1,0,1])put(arPic('seat',b),q*68,-ARR/ARFLAT-20-(q?0:7),26,{dep:14});for(const q of[-1,1]){put(arPic(q<0?'flagA':'flagB',b),q*30,ARR/ARFLAT+5,3,{dep:3});put(arPic(q<0?'flagB':'flagA',b),q*(ARR+13),-6,3,{dep:3});for(const[u,v]of[[.8,-.6],[.8,.6],[.36,-.92]])put(LAMP,round(q*u*(ARR+8)),round(v*(ARR+8)/(v>0?1.15:ARFLAT)),3,{dep:3,lamp:1})}return out};
/* at night the lamps are lit all round, so that both see whom they fight */
const arLights=()=>{const s=arD?arD.s:siteHere?.kind==='ring'?siteHere:null;return s?[[0,0,96],[-62,-14,78],[62,-14,78],[-40,36,66],[40,36,66]].map(([x,y,r])=>[s.x+x,s.y+y,r]):[]};

/* ---------- rank and record ---------- */
const arRec=()=>G.ar,arTidy=()=>{const q=G.ar&&typeof G.ar==='object'&&!Array.isArray(G.ar)?G.ar:{},i=(v,m)=>Number.isFinite(v)?clamp(floor(v),0,m):0;G.ar={r:i(q.r,7),s:i(q.s,ARWINS-1),w:i(q.w,1e6),l:i(q.l,1e6),b:i(q.b,7),d:i(q.d,1e9),n:i(q.n,1e6)}};
/* how clever the opponent is, 0 to 1 */
const arWit=()=>clamp((G.ar.r+G.ar.s/ARWINS)/7.4,0,1);
const arRankText=()=>ARANK[G.ar.r]+(G.ar.r<7?', '+G.ar.s+' of '+ARWINS+' wins':'');

/* ---------- who waits in the ring ---------- */
const arMake=s=>{const k=arWit(),C=Object.keys(CLASSES).filter(c=>c!==arLast),cls=pickFrom(C),K=CLASSES[cls],type=pickFrom(K.arms),W=Object.values(WEAP).filter(w=>w.type===type&&!w.wm&&(w.rar||0)<=1+round(k*3)&&!w.legend),wep=(W.length?pickFrom(W):WEAP.w_bsword).id;arLast=cls;
  const pick=q=>pickFrom(LKC[q].filter(v=>v)),skin=lkClean({skin:pick('skin'),hair:pick('hair'),haircol:pick('haircol'),eyes:pick('eyes')}),t=PLACES[s.city];let name='';try{for(let i=0;i<20&&!name;i++){const w=nlWho(t,floor(random()*nlCount(t)));if(w.age==='adult')name=w.name}}catch{}
  const sk=K.skills.map(i=>SKILLS[i]).filter(q=>q&&!q.link&&!q.ult),ult=K.skills.map(i=>SKILLS[i]).find(q=>q&&q.ult),n=2+round(k*2),skills=[...sk].sort(()=>random()-.5).slice(0,n);if(k>.4&&ult)skills.push(ult);
  const mine=arBench(G.team).length,pets=cls==='TA'?1+round(k*2):mine&&random()<.75?1:0,zoo=MON.filter(m=>m.area!=='water'&&m.area!=='boss'&&!isBoss(m)&&m.tier<=2+round(k*1.4)&&!/dummy|mimic|bomb|egg/.test(m.id));
  return{cls,wep,skin,name:name||'Somebody',skills,k,city:s.city,pets:Array.from({length:pets},()=>pickFrom(zoo).id)}};
const arA=n=>/s$/i.test(n)&&!/ss$/i.test(n)?n:(/^[aeiou]/i.test(n)?'an ':'a ')+n;
const arDoor=s=>{if(hero.fly||dn||arD)return;const e=arNext&&arNext.city===s.city?arNext:arNext=arMake(s),w=ltGet(e.wep),pet=e.pets.map(i=>MONS[i].name);
  $('talkPic').hidden=true;$('talkName').textContent='The ring of '+s.of;$('talkKind').textContent=arRankText();$('talkJob').hidden=true;$('talkMore').hidden=true;$('talkJoin').hidden=true;$('talkMoreBox').textContent='';bdYou='';
  $('talkText').textContent=e.name+' is waiting on the sand: '+arA(CLASSES[e.cls].name)+' with '+arA(w.name)+(pet.length?', and '+pet.map(arA).join(' and ')+' at the ready.':', alone.');
  bdReplies([['Step into the ring',()=>arStart(s,e),1],['Wait for somebody else',()=>{arNext=null;arDoor(s)}],['Not today',closeSheets]]);if($('talkSheet').hidden)open('talkSheet')};
/* in the ring everybody leads one, a Tamer three. Recruits watch */
const arBench=l=>l.filter(t=>t.k==='c').slice(0,G.cls==='TA'?3:1);
const arMates=l=>arD?arBench(l):l;

/* ---------- the fight ---------- */
const arRest=()=>{refill();for(const k in hail)hail[k]=0;for(const id in cds)cds[id]=0;hero.act=hero.dash=hero.leap=hero.next=hero.buf=null;hero.draw=null;hero.ward=0;hero.might=1;hero.mightT=0;hero.haste=0;hero.edge=0;tpRest()};
const arMad=(f,o)=>Object.assign(f,{arn:1,mad:true,cd:.6,face:-1},o);
const arStart=(s,e)=>{closeSheets();if(arD||dn||hero.fly||tvTrip)return;arNext=null;if(hero.boat&&!hero.ride)return;tvOff();tvTele=null;hero.boat=false;
  arD={s,e,k:e.k,t:-3.3,say:4,end:0,win:false,pets:[],n:0};foes=foes.filter(f=>f.mir);bolts=[];shots=[];zones=[];pz=[];hero.x=s.x-46;hero.y=s.y+3;hero.vx=hero.vy=hero.kx=hero.ky=0;trail=[];buildMates();arRest();hero.dx=1;hero.dy=0;face(1,0);
  const m={...MONS.rogueblade,name:e.name,weak:[],area:'land',tier:3,def:6},f=addFoe(m,s.x+46,s.y+3,LV,{shiny:false}),b=6.5*(1+.22*(LV-1));arMad(f,{ar:e,r:8});f.hp=f.mhp=round(b*ARB.hp*(.92+.2*e.k));f.sh=f.shm=maxShield(m)*ARB.guard;
  f.p=actor({x:f.x,y:f.y,cls:e.cls,skin:e.skin,wep:e.wep,dx:-1,dy:0,dir:2,flip:-1,net:1,name:e.name});f.sk=e.skills.map((q,i)=>({q,cd:1.5+i*1.6+random()}));f.gcd=1.6;f.heals=0;f.up={};arD.f=f;
  e.pets.forEach((id,i)=>{let px=s.x+70,py=s.y-22+i*26;for(const u of[0,-12,12,-24]){if(!blocked(px+u,py,8)){px+=u;break}}const g=addFoe(MONS[id],px,py,max(1,LV-1),{shiny:false});arMad(g,{arp:f,cd:1.2+i*.5});g.hp=g.mhp=max(1,round(min(g.mhp*ARB.petHp,f.mhp*.3)));arD.pets.push(g)});lockT=f;save()};
/* the bonuses of gear, skills and might count in full up to a point, and no single blow ends a fight. Nor does a class with light blows stand no chance: low is
   the least a blow of the hero counts (half of it while the guard holds) */
const arCut=(s,mul,n,o={})=>{if(!s.ar)return n;const b=6.5*(1+.22*(LV-1))*max(.05,mul),r=n/b;const lo=o.ally?0:ARB.low*(s.broke>0?1.5:s.sh>0?.55:1);return max(1,round(min(s.mhp*ARB.hit,b*min(ARB.top,r<lo?lo:r<=ARB.full?r:ARB.full+(r-ARB.full)*ARB.past))))};
/* what his blows take: a part of the hero's health, less with good defence, whatever the level */
const arOwn=(s,n,mul)=>{const f=s.foe||s;if(f.arp)return max(1,min(n,round(maxHp()*ARB.pet*min(1.6,mul))));if(!f.ar)return n;const g=clamp(1.18/sqrt(max(.5,statOf('def'))),.72,1.18);return max(1,round(maxHp()*min(ARB.most,(ARB.own[0]+(ARB.own[1]-ARB.own[0])*f.ar.k)*mul*(f.up?.atk>0?1.2:1)*(f.edge>time?1.25:1))*g*(.9+random()*.2)))};
/* true when a blow does not land */
const arBlock=(s,o)=>{if(!s.arn)return false;if(!arD||arD.t<0||arD.end)return true;const a=s.p?.act;if(!a)return false;
  if(a.n==='roll'&&a.t<.27){if(!a.said){a.said=1;fx.push({k:'num',x:s.x,y:s.y-28,t:0,l:.6,n:'Dodge',c:'#bdf5d3'})}return true}
  if(a.n==='parry'&&a.t<a.h&&!o.ally){s.p.act=null;s.cd=0;s.edge=time+1.6;fx.push({k:'num',x:s.x,y:s.y-30,t:0,l:.8,n:'Parry!',c:'#fff3b0'},{k:'ringfx',x:s.x,y:s.y-6,t:0,l:.3,c:'#ffe27a'});puff(s.x,s.y-10,10,'#ffe27a',70,40);if(o.basic&&hypot(s.x-hero.x,s.y-hero.y)<60){hero.act=null;hail.stun=max(hail.stun||0,.45);hero.stunName='Parried'}return true}return false};
const arFell=s=>{s.hp=s.ar?1:0;if(s.ar)arEnd(true);else{s.dead=.3;puff(s.x,s.y-6,14,'#cdaeff',60,50);fx.push({k:'ringfx',x:s.x,y:s.y,t:0,l:.35,c:'#cdaeff'})}return true};
const arFaint=()=>{if(!arD)return false;G.hp=1;hero.act=null;if(!arD.end)arEnd(false);return true};
const arEnd=win=>{const D=arD;if(!D||D.end)return;D.end=3;D.win=win;bolts=[];shots=[];zones=[];pz=[];tmZ=[];hero.flash=0;for(const g of D.pets)if(g.hp>0){g.gone=true;puff(g.x,g.y-6,12,'#cdaeff',50,50)}D.f.mad=false;D.f.p.act=null;lockT=null;
  fx.push({k:'num',x:D.s.x,y:D.s.y-52,t:0,l:2.4,n:win?'Victory':'Defeat',c:win?'#ffd25e':'#cbbfe0'},{k:'column',x:win?hero.x:D.f.x,y:win?hero.y:D.f.y,t:0,l:1.1,c:['#fff6e0','#ffd25e']})};
const arClose=(left)=>{const D=arD;if(!D)return;arD=null;D.f.gone=true;for(const g of D.pets)g.gone=true;if(!left)puff(D.f.x,D.f.y-8,14,'#fff1cf',50,40);buildMates();arRest();const q=G.ar;let t='';
  if(D.win){const day=floor(Date.now()/864e5);if(q.d!==day){q.d=day;q.n=0}q.n++;const full=q.n<=5?1:.2,l=round((60+LV*12)*(1+q.r*.25)*full);q.w++;let up=false;if(q.r<7&&++q.s>=ARWINS){q.s=0;q.r++;up=true}gain(xpPart(.22*full),l);t='You won. '+l.toLocaleString('en')+' Lumens.';
    if(up){t+=' You are '+ARANK[q.r]+' now.';if(q.r>q.b){q.b=q.r;ulDrop(D.f,ulRoll(true))}}}
  else{q.l++;if(q.s>0)q.s--;t=left?'You left the ring.':D.e.name+' won.'}say(t,4200);save()};
/* every step: the ring holds the two together, the crowd stays outside */
const arStep=dt=>{const D=arD;if(!D)return;const s=D.s;if(hero.fly||hero.boat||dn||hypot(hero.x-s.x,hero.y-s.y)>400||!foes.includes(D.f)&&!D.end){arClose(true);return}
  const hold=(o,R)=>{const x=o.x-s.x,y=(o.y-s.y)*ARFLAT,d=hypot(x,y);if(d>R){o.x=s.x+x/d*R;o.y=s.y+y/d*R/ARFLAT;return true}};
  if(D.t<0){D.t+=dt;const n=ceil2(-D.t);if(n!==D.say&&n<=3){D.say=n;fx.push({k:'num',x:s.x,y:s.y-46,t:0,l:.8,n:n>0?String(n):'Fight!',c:n>0?'#fff6e0':'#ffd25e'})}hero.x=s.x-46;hero.y=s.y+3;hero.vx=hero.vy=0;hero.act=null;bolts=[];pz=[]}
  if(D.end){D.end-=dt;hero.flash=0;if(D.end<=0){D.end=1e-6;arClose()}return}
  hold(hero,ARIN);for(const o of mates)if(o.m)hold(o,ARIN+3);for(const f of foes)if(f.arn)hold(f,ARIN);
  for(const o of folk){const x=o.x-s.x,y=(o.y-s.y)*ARFLAT,d=hypot(x,y)||1;if(d<ARR+16){o.x+=x/d*90*dt;o.y+=y/d*70*dt;o.hx=s.x+x/d*(ARR+26);o.hy=s.y+y/d*(ARR+26)/ARFLAT}}
  if((D.n+=dt)>.5){D.n=0;for(const f of foes)if(!f.arn&&!f.mir&&hypot(f.x-s.x,f.y-s.y)<ARR+90)f.gone=true}};

/* ---------- his mind ---------- */
const arAct=(f,n,o)=>{const p=f.p;p.act={n,t:0,show:0,hold:0,done:false,i:0,d:.4,h:.14,...o};return p.act};
const arFace=(f,x,y)=>{const p=f.p,d=hypot(x,y)||1;p.dx=x/d;p.dy=y/d;if(abs(p.dx)>abs(p.dy)*.9){p.dir=2;p.flip=p.dx<0?-1:1}else p.dir=p.dy<0?1:0;f.face=p.dx<0?-1:1};
const arHit=(f,T,mul,q)=>{if(T===hero)hitHero({foe:f,m:f.m,lv:LV,x:f.x,y:f.y,hp:f.hp,mhp:f.mhp},mul,q);else tpHurt(T,f,mul*.8)};
const arAll=()=>[hero,...mates.filter(o=>o.m&&tpLive(o)&&!smHid(o))];
const arStrike=(f,i)=>{const W=ltGet(f.ar.wep)||WEAP.w_bsword,T=WT[W.type],mv={...T.hits[i%T.hits.length]},w=.2-.1*f.ar.k+(mv.m>1.3?.08:0);const a=arAct(f,'strike',{W,mv,i:i%T.hits.length,kind:wpMod(W).kind||T.kind,h:(mv.h||.1)+w,d:(mv.d||.4)+w,far:/bow|gun|staff/.test(W.type)});if(mv.m>1.6||a.far&&W.type==='gun')fx.push({k:'num',x:f.x,y:f.y-32,t:0,l:.35,n:'!',c:'#ff9f7a'});return a};
const arSwing=(f,a,T)=>{const p=f.p,W=a.W,mv=a.mv,ang=atan2(p.dy,p.dx),el=W.elem||(W.type==='staff'?'arcane':''),c=elemOf(el)?wpCols(W):skCols({el:W.type});
  if(a.far){const gun=W.type==='gun',mul=gun?1.35:W.type==='bow'?1.05:.9;shots.push({x:f.x+cos(ang)*9,y:f.y+sin(ang)*6,z:9,dx:cos(ang),dy:sin(ang),v:gun?250:W.type==='bow'?200:150,mul,t:0,l:gun?.62:.95,c,m:f.m,lv:LV,sh:f,q:elemOf(el)?{el,ch:.12}:null});return}
  const R=max(24,mv.r||26)+4,cc=min(.35,mv.c??0);fx.push({k:/thrust|blow/.test(a.kind)?'thrust':'slash',by:f,x:f.x,y:f.y-4,a:ang,sd:p.flip*(a.i%2?-1:1),t:0,l:.24,r:R-3,w:mv.m>1.3?10:7,full:cc<-.35,c});
  const mul=W.type==='dagger'?mv.m*2:mv.m;for(const o of arAll()){const x=o.x-f.x,y=o.y-f.y,d=hypot(x,y)||1;if(d<R+6&&(x*p.dx+y*p.dy)/d>cc-.1)arHit(f,o,min(2.4,mul))}};
const arZone=(f,x,y,r,l,mul,q,o={})=>{pwZone(f,x,y,r,l,{raw:1,mul,el:elemOf(q.el)?q.el:'',st:q.st||'',ch:min(.4,q.ch||0),...o});if(o.stay)zones.at(-1).stay=o.stay};
const arCast=(f,a,T)=>{const q=a.s,p=f.p,c=a.c,x=T.x-f.x,y=T.y-f.y,ang=atan2(y,x),m=clamp(q.pow||1,.4,2.6)*(q.ult?1.15:1),l=.85-.22*f.ar.k,sq={el:elemOf(q.el)?q.el:'',st:q.st||'',ch:min(.35,q.ch||0)},shot=(b,mul,v=160)=>shots.push({x:f.x+cos(b)*9,y:f.y+sin(b)*6,z:9,dx:cos(b),dy:sin(b),v,mul,t:0,l:1.1,c,m:f.m,lv:LV,sh:f,q:sq});arFace(f,x,y);
  switch(q.shape){
    case'heal':f.heals++;{const n=round(f.mhp*.13);f.hp=min(f.mhp,f.hp+n);fx.push({k:'num',x:f.x,y:f.y-30,t:0,l:.9,n:'+'+n,c:'#a8f0a0'},{k:'column',x:f.x,y:f.y,t:0,l:.6,c:['#ffffff','#a8f0a0']})}break;
    case'buff':f.up.atk=7;fx.push({k:'column',x:f.x,y:f.y,t:0,l:.6,c});break;
    case'fan':{const n=min(5,q.size||3);for(let i=0;i<n;i++)shot(ang+(i/(n-1)-.5)*.75,m*.75);break}
    case'barrage':f.arV={n:5,t:0,m:max(.45,m*.6),shot};break;
    case'line':for(let i=1;i<=6;i++)arZone(f,f.x+cos(ang)*i*21,f.y+sin(ang)*i*18,15,l*.62+i*.035,m*.9,q);break;
    case'spot':case'field':case'chain':arZone(f,T.x+(T.vx||0)*.18*f.ar.k,T.y+(T.vy||0)*.18*f.ar.k,clamp(q.size||22,20,44),l,q.shape==='field'?max(.8,m):m,q,q.shape==='field'?{stay:2.2}:{});break;
    case'leap':{const tx=T.x-cos(ang)*14,ty=T.y-sin(ang)*10;f.dash={t:.34,vx:(tx-f.x)/.34,vy:(ty-f.y)/.34,hop:1,end:()=>arZone(f,f.x,f.y,36,.16,m*.8,q)};break}
    case'nova':arZone(f,f.x,f.y,clamp(q.size||50,40,62),l,m*.9,q,{on:1});break;
    case'dash':f.dash={t:.2,vx:cos(ang)*330,vy:sin(ang)*330,m,hit:new Set()};break;
    case'blink':puff(f.x,f.y-8,14,c[1],50,40);{const b=ang+(random()-.5);for(const r of[20,14,-20]){const X=T.x+cos(b)*r,Y=T.y+sin(b)*r*.8;if(!blocked(X,Y,4,0)&&hypot(X-arD.s.x,(Y-arD.s.y)*ARFLAT)<ARIN){f.x=X;f.y=Y;break}}}puff(f.x,f.y-8,14,c[1],50,40);arFace(f,T.x-f.x,T.y-f.y);f.p.act=null;f.cd=0;f.combo=2;break;
    case'arc':case'flurry':{const R=(q.range||38)+6;fx.push({k:'slash',by:f,x:f.x,y:f.y-4,a:ang,sd:p.flip,t:0,l:.3,r:R-4,w:12,full:true,c});for(const o of arAll())if(hypot(o.x-f.x,o.y-f.y)<R+5)arHit(f,o,q.shape==='flurry'?max(1.4,m):m*.85,sq);break}
    default:shot(ang,m,185)}};
/* nobody strikes from where the player cannot see him */
const arSeen=f=>abs(f.x-cam.x)<VW/2-3&&abs(f.y-8-cam.y)<VH/2-4;
/* does this skill make sense now? */
const arSuits=(f,q,d)=>q.shape==='heal'?f.hp<f.mhp*.55&&f.heals<2:q.shape==='buff'?!(f.up.atk>0)&&d>30:/arc|flurry/.test(q.shape)?d<(q.range||38)+2:q.shape==='nova'?d<44:/dash|leap|blink/.test(q.shape)?d>34&&d<130:d<150&&d>(/spot|field/.test(q.shape)?0:24);
const arMind=(f,dt)=>{const D=arD,p=f.p,e=f.ar;if(!D||D.f!==f){f.gone=true;return}const k=e.k,ox=f.x,oy=f.y;f.flinch=max(0,f.flinch-dt);f.hold=max(0,f.hold-dt);f.ph+=dt;for(const n of['cd','gcd','rollC','parC'])f[n]=(f[n]||0)-dt;for(const q of f.sk)q.cd-=dt;f.sq*=exp(-9*dt);p.flash=f.flinch>.1?.2:0;
  const settle=()=>{const vx=(f.x-ox)/(dt||1),vy=(f.y-oy)/(dt||1),v=hypot(vx,vy);p.x=f.x;p.y=f.y;p.vx=vx;p.vy=vy;p.moving=v>8&&!p.act;p.wade=false;if(p.moving){p.ph+=v*dt/30*TAU;p.still=0}else{p.ph+=(round(p.ph/Math.PI)*Math.PI-p.ph)*ease(18,dt);p.still+=dt}},walk=(x,y)=>{/* round the stones, not into them */const v=hypot(x,y);if(v>20&&blocked(f.x+x/v*10,f.y+y/v*8,5)){const a=atan2(y,x);for(const o of f.side>0?[.8,-.8,1.5,-1.5]:[-.8,.8,-1.5,1.5])if(!blocked(f.x+cos(a+o)*10,f.y+sin(a+o)*8,5)){x=cos(a+o)*v;y=sin(a+o)*v;break}}tryMove(f,x*dt+f.kx*dt,y*dt+f.ky*dt,4)};f.kx*=exp(-8*dt);f.ky*=exp(-8*dt);
  if(D.t<0||D.end){p.act=null;arFace(f,hero.x-f.x,hero.y-f.y);settle();return}
  /* a broken guard: he reels for a moment only, however hard he is hit meanwhile, and guards himself better afterwards */
  if(f.broke>0){f.brT=(f.brT||0)+dt;if(f.brT>=ARB.reel){f.broke=0;f.brT=0;f.breaks=(f.breaks||0)+1;f.sh=f.shm=maxShield(f.m)*ARB.guard*(1+.35*f.breaks);f.cd=.2;f.rollC=0}}
  f.stunned=stopped(f)||f.broke>0||f.reel>time;if(f.stunned){p.act=null;f.dash=f.arV=null;f.wind=0;walk(0,0);settle();return}
  /* whom he goes for: the hero, or a summon that is at his throat */
  if(!(time<f.tAt)||f.T!==hero&&!tpLive(f.T)){f.tAt=time+1.4+random();f.T=hero;const m=arAll().slice(1).sort((a,b)=>hypot(a.x-f.x,a.y-f.y)-hypot(b.x-f.x,b.y-f.y))[0];if(m&&hypot(m.x-f.x,m.y-f.y)<34&&random()<.4)f.T=m}
  const T=f.T,dx=T.x-f.x,dy=T.y-f.y,d=hypot(dx,dy)||1,W=ltGet(e.wep)||WEAP.w_bsword,far=/bow|gun|staff/.test(W.type),reach=far?120:max(24,WT[W.type].hits[0].r||26);
  if(f.arV){const v=f.arV;v.t-=dt;if(v.t<=0){v.t=.13;v.n--;v.shot(atan2(dy,dx)+(random()-.5)*.35,v.m,190);if(v.n<=0)f.arV=null}}
  if(f.dash){const q=f.dash,h=min(dt,q.t);tryMove(f,q.vx*h,q.vy*h,4);if(q.hit)for(const o of arAll())if(!q.hit.has(o)&&hypot(o.x-f.x,o.y-f.y)<17){q.hit.add(o);arHit(f,o,q.m*.85)}if((q.t-=dt)<=0){f.dash=null;q.end&&q.end()}settle();return}
  const a=p.act;if(a){a.t+=dt;a.show=a.t;f.wind=a.n==='strike'&&!a.done&&a.mv.m>1.3||a.n==='cast'&&!a.done?max(.01,a.h-a.t):0;f.basic=a.n==='strike';
    if(a.n==='roll'){const v=(1-clamp(a.t/DUR.roll,0,1)*.55)*T_ROLL;tryMove(f,p.dx*v*dt,p.dy*v*dt,4)}
    else{if(!a.done&&a.t<a.h*.7)arFace(f,dx,dy);const s=a.n==='strike'&&!a.far&&a.t<a.h&&d>reach*.7?46:0;walk(p.dx*s,p.dy*s);if(!a.done&&a.t>=a.h&&a.n!=='parry'){a.done=true;if(a.n==='strike')arSwing(f,a,T);else{arCast(f,a,T);if(!p.act){settle();return}}}}
    if(a.t>=a.d){p.act=null;if(a.n==='strike'){const n=(f.combo||0)+1;if(n<1+round(k*2+random()*1.2)&&(T!==hero||arSeen(f))&&(far?arFree(f.x,f.y,T.x,T.y):d<reach+14)){f.combo=n;arStrike(f,a.i+1)}else{f.combo=0;if(a.far&&T===hero&&random()<.12+.45*k){let b=null,bd=62;for(const c of arCover(D.s)){const x=c.x-hero.x,y=c.y-4-hero.y,l=hypot(x,y)||1,X=c.x+x/l*(c.w*.5+13),Y=c.y-4+y/l*15,q=hypot(X-f.x,Y-f.y);if(q<bd&&!blocked(X,Y,5)){bd=q;b={x:X,y:Y}}}if(b){f.hideAt=b;f.hide=time+1.5}}f.cd=(far?.75:.55)+(1-k)*.75+random()*.35}}else if(a.n==='cast')f.cd=max(f.cd,.25)}settle();return}
  f.wind=0;
  /* what comes at him: the hero's swing, a shot, marked ground. He needs a moment to see it, less the better he is */
  const A=hero.act,hd=hypot(hero.x-f.x,hero.y-f.y);if(A&&A!==f.saw&&(A.n==='strike'||A.n==='cast')){f.saw=A;if(random()<.16+.5*k)f.react={at:time+.17-.12*k+random()*.1,x:hero.x-f.x,y:hero.y-f.y,near:hd<62&&A.n==='strike'}}
  if(!f.react)for(const b of bolts)if(!b.arS&&hypot(b.x-f.x,b.y-f.y)<58){b.arS=1;if(random()<.14+.52*k){f.react={at:time+.02+random()*.06,x:b.x-f.x,y:b.y-f.y};break}}
  let out=null;for(const z of pz)if(!z.flurry&&hypot(z.x-f.x,(z.y-f.y)*1.35)<(z.r||20)+7){if(z.arS===undefined)z.arS=random()<.25+.7*k;if(z.arS)out=[f.x-z.x||.1,f.y-z.y]}
  if(f.react&&time>=f.react.at){const r=f.react,l=hypot(r.x,r.y)||1;f.react=null;if(r.near&&!far&&f.parC<=0&&random()<.45*k){f.parC=3.4-1.2*k;arFace(f,r.x,r.y);arAct(f,'parry',{h:.24,d:.42,done:true});settle();return}
    if(f.rollC<=0){f.rollC=2.7-1.35*k;const s=random()<.5?-1:1;let x=-r.y/l*s-r.x/l*.45,y=r.x/l*s-r.y/l*.45;const cx=D.s.x-f.x,cy=(D.s.y-f.y)*ARFLAT,cd=hypot(cx,cy);if(cd>ARIN*.7){x+=cx/cd;y+=cy/cd}arFace(f,x,y);puff(f.x,f.y,7,'#fff1cf');arAct(f,'roll',{d:DUR.roll});settle();return}}
  /* skills first, then the weapon */
  const free=arFree(f.x,f.y,T.x,T.y),seen=T!==hero||arSeen(f);if(f.gcd<=0&&seen){const l=f.sk.filter(s=>s.cd<=0&&(free||!/bolt|fan|barrage|dash/.test(s.q.shape))&&arSuits(f,s.q,d));if(l.length){const s=l.find(s=>s.q.shape==='heal')||pickFrom(l),q=s.q;s.cd=q.ult?26:clamp(q.cd,4,14)*(1.55-.5*k);f.gcd=2.9-1.5*k+random()*.6;arFace(f,dx,dy);arAct(f,'cast',{s:q,c:skCols(q),W,h:(q.ult?.5:.34)-.1*k,d:(q.ult?.85:.6)-.1*k});fx.push({k:'num',x:f.x,y:f.y-34,t:0,l:1,n:q.name,c:skCols(q)[1]},{k:'circle',x:f.x,y:f.y,t:0,l:.35,c:skCols(q)});settle();return}f.gcd=.25}
  if(f.cd<=0&&seen&&(far?free&&d<128:d<reach+3)){arFace(f,dx,dy);arStrike(f,f.combo||0);settle();return}
  /* somebody who keeps his distance and shoots is run down */
  if(!far&&free&&d>62&&f.rollC<=0&&random()<dt*(.5+1.6*k)){f.rollC=2.9-1.3*k;arFace(f,dx+(random()-.5)*d*.5,dy+(random()-.5)*d*.5);puff(f.x,f.y,7,'#fff1cf');arAct(f,'roll',{d:DUR.roll});settle();return}
  /* feet: in to strike, out to breathe, never standing still */
  if(!(time<f.sideT)){f.sideT=time+.6+random()*1.1;f.side=random()<.5?-1:1}const want=far?(seen?clamp(VW*.55,56,84):40):f.cd>.25?reach+22-8*k:reach*.75,sp=78+14*k+(!far&&d>55||!seen?16:0);let mx=0,my=0;if(d>want+5){mx=dx/d;my=dy/d}else if(d<want-(far?22:8)){mx=-dx/d*.85;my=-dy/d*.85}mx+=-dy/d*f.side*.55;my+=dx/d*f.side*.55;
  /* one who shoots looks for a clear line, and after a shot he likes a stone between himself and the hero */
  if(far){if(f.hide>time&&f.cd>.12){const h=f.hideAt,x=h.x-f.x,y=h.y-f.y,l=hypot(x,y);if(l>4){mx=x/l;my=y/l}else mx=my=0}
    else if(!free){if(!(time<f.lookT)){f.lookT=time+.7;f.look=1;for(const s of[1,-1]){const u=f.x-dy/d*s*30,v=f.y+dx/d*s*30;if(arFree(u,v,T.x,T.y)&&!blocked(u,v,5)){f.look=s;break}}}mx=-dy/d*f.look+(d>want?dx/d*.4:0);my=dx/d*f.look+(d>want?dy/d*.4:0)}}
  if(out){const l=hypot(out[0],out[1])||1;mx=out[0]/l;my=out[1]/l}const cx=D.s.x-f.x,cy=(D.s.y-f.y)*ARFLAT,cd=hypot(cx,cy);if(cd>ARIN*.82){mx+=cx/cd*.9;my+=cy/cd*.9}const l=hypot(mx,my)||1;f.vx+=(mx/l*sp-f.vx)*ease(9,dt);f.vy+=(my/l*sp-f.vy)*ease(9,dt);walk(f.vx,f.vy);arFace(f,d<150?dx:f.vx,d<150?dy:f.vy);settle()};
const T_ROLL=T*13;
/* drawn like any hero; ntAs lends him the hero's skeleton for a moment */
const arDraw=s=>{const p=s.p;p.x=s.x;p.y=s.y;ntAs(p,()=>peAt(hero,drawHero));if(p.act?.n==='parry'&&p.act.t<p.act.h)oval(s.x,s.y-6,9.5,11,'#fff3b0',1,36,time*2,4);if(s.up?.atk>0)oval(s.x,s.y,10,4.4,'#ffb45a',1,30,time*3,3)};
/* the eye leans toward the opponent, never so far that the hero gets near the edge */
const arLean=c=>{const f=arD.f;if(arD.end||tmL)return;c.lx=clamp((f.x-hero.x)*.5,-VW*.3,VW*.3);c.ly=clamp((f.y-hero.y)*.45,-VH*.2,VH*.2)};
/* on the Hero page */
const arPanel=b=>{const q=G.ar;if(!q.w&&!q.l)return;const[w,x]=bgFold('hero ring','Arena',true,arRankText());b.append(w);x.append(E('p','',q.w.toLocaleString('en')+(q.w===1?' win, ':' wins, ')+q.l.toLocaleString('en')+(q.l===1?' loss.':' losses.')))};
