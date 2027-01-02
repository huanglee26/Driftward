'use strict';
/* Hunger: how enemies use their skills, and what they make of those they eat (the owner, 2 Jan 2027: "Diversify the enemy skills and enemies can
   learn other enemy skills they had eaten or may evolve and be stronger"). Names start with hg.
   1. Ways: monskills.js knows 12 forms. Each form has several ways here, so that two slams, two bites or two cries are not the same fight.
   2. Learning: who eats up his prey keeps one of its skills. Disturbed at the meal, he learns nothing.
   3. Evolving: who has eaten enough takes the next look of evo.js, and is stronger and worth more.
   Everything is marked on the ground or seen flying before it hurts. Bosses and arena opponents keep the plain forms: their fights were measured.
   FOESK keeps its elements, so drops, tints and the party's own skills are as before. Asked from: foeCast, foeRelease, foeSkillStep (skills.js),
   combatStep, drawWarnings (combat.js), wwHurt, wwRun (temper.js), pwMight (powers.js), felled, trySpawn (rpg.js), ntRow, ntMirror (net.js). */

/* ---------- the ways ---------- '' is the plain form. By form, or by form and element where the element has its own manner */
const HGWAY={spot:['','three','step','row','cage'],'spot fire':['row','three'],'spot ice':['cage','three'],'spot thunder':['step','row'],'spot water':['row','step'],'spot earth':['row','cage'],'spot dark':['cage','step'],'spot wind':['step','three'],
 field:['','creep','pair','ring'],'field fire':['ring','creep'],'field ice':['pair','ring'],'field dark':['creep','pair'],
 slam:['','quake','hop','crack'],'slam earth':['quake','crack'],'slam fire':['crack','quake'],'slam wind':['hop'],'slam ice':['crack','quake'],
 nova:['','wave','twice','gasp'],'nova dark':['gasp','twice'],'nova wind':['gasp','wave'],'nova water':['wave','gasp'],'nova thunder':['twice','wave'],'nova fire':['wave','twice'],
 line:['','fork','twice'],'line thunder':['fork'],'line light':['fork','twice'],
 fan:['','twice','round','curl'],'fan wind':['curl','round'],'fan water':['twice','curl'],'fan fire':['twice','round'],'fan light':['round','curl'],
 bolt:['','twin','seek','split','back'],'bolt fire':['burst'],'bolt ice':['split','twin'],'bolt dark':['seek','burst'],'bolt wind':['back','seek'],'bolt thunder':['twin','split'],'bolt light':['seek','split'],
 barrage:['','rain','spin','seek'],'barrage dark':['seek','spin'],'barrage fire':['rain','spin'],'barrage ice':['rain','spin'],'barrage wind':['spin','seek'],
 rush:['','again','trail'],'rush fire':['trail'],'rush ice':['trail'],'rush thunder':['again','trail'],'rush wind':['again'],
 bite:['','dart','twice'],self:[''],'self atk':['','rally','roar','frenzy'],'self def':['','shell','rally'],'self heal':['','share'],'self spd':['frenzy','rally'],'self mag':['','frenzy']};
const hgHash=t=>{let n=7;for(const c of t)n=(n*31+c.charCodeAt(0))>>>0;return n>>>3};
/* the same name does the same among creatures of one build; two skills of one creature never do the same */
for(const id in FOESK){const m=MONS[id];if(!m||isBoss(m))continue;const used=new Set();for(const q of FOESK[id]){const l=HGWAY[q.form+' '+(q.form==='self'?q.self:q.el)]||HGWAY[q.form]||[''],h=hgHash(q.name+m.shape+(m.tier>2?'+':''));let w='';for(let i=0;i<l.length;i++){w=l[(h+i)%l.length];if(!used.has(q.form+w))break}used.add(q.form+w);q.way=w}}
/* names that many creatures share say how theirs is done: Heavy Bite, Rallying Howl, Hunting Sting */
const HGSAY={three:'Triple',step:'Chasing',row:'Running',cage:'Closing',creep:'Creeping',pair:'Twin',ring:'Circling',quake:'Heavy',hop:'Twin',crack:'Rending',wave:'Rolling',gasp:'Hungry',fork:'Forked',round:'Whirling',curl:'Curling',twin:'Twin',seek:'Hunting',split:'Splitting',back:'Returning',burst:'Bursting',rain:'Raining',spin:'Spinning',again:'Double',trail:'Grinding',dart:'Darting',rally:'Rallying',roar:'Fearsome',frenzy:'Wild',shell:'Hardened',share:'Shared'};
{const n={};for(const id in FOESK)for(const q of FOESK[id])n[q.name]=(n[q.name]||0)+1;for(const id in FOESK)for(const q of FOESK[id])if(q.way&&n[q.name]>7&&!(PW[id]||[]).some(p=>p[1]===q.name))q.name=(q.way==='twice'?q.form==='nova'?'Echoing':'Double':HGSAY[q.way])+' '+q.name}
/* shots that turn cannot be told to the other players, so near them they fly straight */
const hgWay=(s,q)=>LV<4||isBoss(s.m)||s.ar||s.arn||s.arp||ntPeers().length&&/^(seek|split|back|curl|creep|burst)$/.test(q.way)?'':q.way||'';
const hgList=s=>{const l=FOESK[s.m.id]||[];return s.hgL?l.concat(s.hgL):l};

/* the marks on the ground. z(x,y,r,o) makes one. True: these stand in place of the plain ones */
const hgMark=(s,q,A,W,z)=>{s.hgQ=null;s.hgR=0;const w=hgWay(s,q);if(!w)return false;const a=atan2(A.y-s.y,A.x-s.x),ux=cos(a),uy=sin(a),p=q.pow*.8;
  const ring=(n,r,at,x,y,o)=>{for(let i=0;i<n;i++){const b=a+(i+.5)/n*TAU;z(x+cos(b)*at,y+sin(b)*at/1.35,r,o)}};
  switch(q.form+w){
    case'spotthree':z(A.x,A.y,17);for(const k of[-1,1])z(A.x-uy*34*k,A.y+ux*27*k,17);return true;
    case'spotstep':z(A.x,A.y,18);s.hgQ={k:'step',q,n:2,t:.4};return true;
    case'spotrow':for(let i=0;i<5;i++){const e=s.r+15+i*25;z(s.x+ux*e,s.y+uy*e,14,{l:W*.72+i*.13})}return true;
    case'spotcage':ring(6,13,36,A.x,A.y,{mul:p*.8});z(A.x,A.y,19,{l:W+.7});return true;
    case'fieldcreep':z(A.x,A.y,25,{stay:3.6,hgGo:17});return true;
    case'fieldpair':for(const k of[-1,1])z(A.x-uy*16*k,A.y+ux*10*k,23,{stay:3});return true;
    case'fieldring':ring(6,13,42,A.x,A.y,{stay:2.6});z(A.x,A.y,18,{l:W+1});return true;
    case'slamquake':ring(4,13,s.r+29,A.x,A.y,{l:W+.45,mul:p*.75});return false;
    case'slamcrack':for(let i=1;i<4;i++){const e=s.r+6+i*20;z(A.x+ux*e,A.y+uy*e,12,{l:W+i*.15,mul:p*.75})}return false;
    case'slamhop':s.hgQ={k:'hop',q,n:1,t:W+.3};return false;
    case'novawave':ring(8,13,s.r+46,s.x,s.y,{l:W+.5,mul:p*.75});return false;
    case'novatwice':s.hgQ={k:'nova',q,n:1,t:W+.15};return false;
    case'novagasp':s.hgQ={k:'gasp',q,n:1,t:W*.85,on:1};return false;
    case'barragerain':for(let i=0;i<5;i++){const b=random()*TAU,e=i?12+random()*26:0;z(A.x+cos(b)*e,A.y+sin(b)*e/1.3,14,{l:W+i*.17,mul:p*.8})}return true}
  return false};

/* begins the same skill once more, with a warning of its own */
const hgAgain=(s,q,W)=>{const T=tpPrey(s),dx=T.x-s.x,dy=T.y-s.y,d=hypot(dx,dy)||1;s.sk=q;s.mk='skill';s.wind=s.wmax=W;s.ax=dx/d;s.ay=dy/d;s.face=dx>0?1:-1;s.hgR=1;s.cd=max(s.cd,W+.8)};
const hgBeam=(s,q,a,mul)=>{const X0=s.ax,Y0=s.ay;s.ax=cos(a);s.ay=sin(a);ntBeam(s,q);fx.push({k:'beam',x:s.x,y:s.y,a,len:125,w:8,t:0,l:.45,c:foeCols(q),el:q.el});const on=o=>{const x=o.x-s.x,y=o.y-s.y,al=x*s.ax+y*s.ay;return al>-4&&al<130&&abs(x*s.ay-y*s.ax)<12};if(on(hero))hitHero(s,mul,q);for(const o of tpAll())if(on(o))tpHurt(o,s,mul,q);wwLine(s,mul);s.ax=X0;s.ay=Y0};
const hgKin=(s,f)=>{let n=0;for(const o of foes)if(o!==s&&o.hp>0&&!o.gone&&!o.mir&&!o.prop&&wwKin(o.m,s.m)&&hypot(o.x-s.x,o.y-s.y)<115){f(o);n++}return n};
/* the moment of the blow. True: done here, false: the plain form follows */
const hgGo=(s,dx,dy,d)=>{const q=s.sk,w=hgWay(s,q);if(!w)return false;const a=atan2(dy,dx),b=atan2(s.ay,s.ax),R=s.hgR,shot=(e,v,mul,l,o)=>{foeShot(s,q,e,v,mul,l);if(o)Object.assign(shots[shots.length-1],o)};s.hgR=0;
  switch(q.form+w){
    case'bolttwin':for(const k of[-.13,.13])shot(miAim(s,dx,dy,d,135)+k,135,.7,1.5);break;
    case'boltseek':shot(a,94,.75,2.3,{hgSeek:1.35,hgT:tpPrey(s)});break;
    case'boltsplit':shot(miAim(s,dx,dy,d,120),120,.75,1.5,{hgSplit:clamp(d/120*.55,.25,.7)});break;
    case'boltback':shot(a,165,.75,1.7,{hgBack:.7});break;
    case'boltburst':shot(a,130,.75,clamp(d/130,.25,1.2),{hgBurst:1});break;
    case'fantwice':for(let i=0;i<(R?6:7);i++)shot(b+(i-(R?2.5:3))*.17,150,.7,.62);if(!R)hgAgain(s,q,.42);break;
    case'fanround':for(let i=0;i<11;i++)shot(b+i/11*TAU,108,.7,.95);break;
    case'fancurl':for(let i=-3;i<=3;i++)shot(b+i*.3,132,.72,.85,{hgTurn:-i*.42});break;
    case'linefork':for(const k of[-.45,0,.45])hgBeam(s,q,b+k,q.pow*.72);break;
    case'linetwice':if(!R)s.hgQ={k:'again',q,n:1,t:.2,W:.6};return false;
    case'barragerain':break;
    case'barragespin':s.hgQ={k:'spin',q,n:14,t:0,a};break;
    case'barrageseek':for(const k of[-1,0,1])shot(a+k*.9,88,.6,2.2,{hgSeek:1.25,hgT:tpPrey(s)});break;
    case'rushagain':if(R){s.ax=dx/d;s.ay=dy/d}else s.hgQ={k:'again',q,n:1,t:.5,W:.45};return false;
    case'rushtrail':s.hgQ={k:'trail',q,n:4,t:.06,on:1};return false;
    case'bitetwice':if(!R)s.hgQ={k:'again',q,n:1,t:.32,W:.3};return false;
    case'bitedart':s.hgQ={k:'dart',q,n:1,t:.34};return false;
    case'selfrally':{const k=q.self==='mag'?'atk':q.self||'atk';hgKin(s,o=>{(o.up||={})[k]=5;puff(o.x,o.y,10,k==='def'?'#9fd8f7':'#ff9a7a',30,50)});return false}
    case'selfshare':hgKin(s,o=>{o.hp=min(o.mhp,o.hp+o.mhp*.1);puff(o.x,o.y,10,'#a8f0a0',30,50)});return false;
    case'selfshell':if(!(s.broke>0)&&s.sh!==undefined){s.sh=min(s.shm||maxShield(s.m),s.sh+maxShield(s.m)*.4);s.shT=time}return false;
    case'selffrenzy':s.cd=.15;s.skcd=time+1.1;return false;
    case'selfroar':if(!hero.fly&&d<78&&tpPrey(s)===hero&&hero.act?.n!=='roll'){hero.kx=dx/d*190;hero.ky=dy/d*190;if(!M('noSlow'))hail.slow=max(hail.slow||0,1.1)}fx.push({k:'ringfx',x:s.x,y:s.y-6,t:0,l:.45,c:'#ffb49a'},{k:'ringfx',x:s.x,y:s.y-6,t:-.12,l:.45,c:'#ffb49a'});if(!cfg.calm)cam.shake=max(cam.shake,1.6);return false;
    default:return false}
  return true};
/* what follows a skill: once a step for each monster */
const hgStep=(s,dt)=>{const Q=s.hgQ;if(!Q)return;if(s.hp<=0||s.gone||stopped(s)||s.broke>0||s.reel>time){s.hgQ=null;return}const q=Q.q,T=tpPrey(s),dx=T.x-s.x,dy=T.y-s.y,d=hypot(dx,dy)||1,c=foeCols(q),z=(x,y,r,l,o)=>zones.push({x,y,r,t:0,l,s,mul:q.pow*.6,k:'skill',q,c,...o});
  if(Q.k==='gasp'){/* draws in who stands near */if(d<s.r+62&&d>s.r+6&&!(T===hero&&(hero.fly||hero.act?.n==='roll')))tryMove(T,-dx/d*34*dt,-dy/d*34*dt,5);if(!cfg.calm&&random()<dt*30){const b=random()*TAU;parts.push({x:s.x+cos(b)*48,y:s.y+sin(b)*34,z:3,vx:-cos(b)*90,vy:-sin(b)*64,vz:0,g:0,t:0,l:.42,c:c[1],s:2})}}
  Q.t-=dt;if(Q.t>0)return;if(!Q.on&&(s.wind>0||s.air>0)&&/hop|again|dart|nova/.test(Q.k)){Q.t=0;return}Q.n--;const near=d<175;
  switch(Q.k){
    case'step':Q.t+=.42;if(near)z(T.x,T.y,17,.78);break;
    case'nova':s.rel=.3;z(s.x,s.y,s.r+(31)*auMark(s.m),.7,{on:1});break;
    case'hop':if(near&&d<130){const W=.72;z(T.x,T.y,s.r+10*auMark(s.m),W);s.sk=q;s.mk='skill';s.air=s.airT=W;s.jump=30;s.sv=8;s.vx=dx/W;s.vy=dy/W;s.cd=max(s.cd,W+.7)}break;
    case'again':if(near)hgAgain(s,q,Q.W);break;
    case'trail':Q.t+=.1;z(s.x,s.y,12,.4,{stay:1.7,mul:q.pow*.5});break;
    case'dart':s.air=s.airT=.28;s.jump=7;s.sv=5;s.vx=-dx/d*165;s.vy=-dy/d*165;s.lunge=false;break;
    case'spin':Q.t+=.075;foeShot(s,q,Q.a+Q.n*.5,112,.6,1.15)}
  if(Q.n<=0&&s.hgQ===Q)s.hgQ=null};
/* shots that turn, split, come back or burst, and ground that creeps. Before combatStep moves them */
const hgFly=dt=>{let more=null;for(const q of shots){if(q.hgSeek||q.hgTurn){let t=q.hgTurn||0;if(q.hgSeek){const T=q.hgT,w=atan2(T.y-q.y,T.x-q.x)-atan2(q.dy,q.dx),e=atan2(sin(w),cos(w));t=abs(e)>1.9?0:clamp(e/dt,-q.hgSeek,q.hgSeek)}/* once past, it does not come round again */const c=cos(t*dt),s=sin(t*dt),x=q.dx;q.dx=x*c-q.dy*s;q.dy=x*s+q.dy*c}
    else if(q.hgBack&&q.t>q.hgBack){q.hgBack=0;q.dx=-q.dx;q.dy=-q.dy}
    else if(q.hgSplit&&q.t>q.hgSplit){const a=atan2(q.dy,q.dx);q.hgSplit=0;puff(q.x,q.y-q.z,6,q.c[1],40,10);for(const k of[-.42,.42])(more||=[]).push({...q,dx:cos(a+k),dy:sin(a+k)})}
    else if(q.hgBurst&&q.t+dt>=q.l){q.hgBurst=0;if(q.sh&&q.sh.hp>0)zones.push({x:q.x,y:q.y,r:19,t:0,l:.5,s:q.sh,mul:q.mul,k:'skill',q:q.q,c:q.c})}}
  if(more)shots.push(...more);for(const z of zones)if(z.hgGo&&z.live){const T=tpPrey(z.s),x=T.x-z.x,y=T.y-z.y,d=hypot(x,y);if(d>3){z.x+=x/d*z.hgGo*dt;z.y+=y/d*z.hgGo*dt}}};
/* the two outer rays of a fork; the middle one is drawn by drawWarnings */
const hgGround=()=>{for(const s of foes)if(s.wind>0&&s.hp>0&&s.mk==='skill'&&s.sk?.form==='line'&&!s.mir&&hgWay(s,s.sk)==='fork'){const p=1-s.wind/s.wmax,b=atan2(s.ay,s.ax);for(const k of[-.45,.45])for(let i=6;i<128;i+=8){const on=i/128<p;ctx.globalAlpha=on?.8:.34;dot(s.x+cos(b+k)*i-2,s.y+sin(b+k)*i-2,on?5:3,on?'#ff6a4d':'#ffd9c9')}ctx.globalAlpha=1}};

/* ---------- eating and learning ---------- at most HGMAX skills beyond its own; the oldest is forgotten */
const HGMAX=2,HGCAN=s=>!isBoss(s.m)&&!s.ar&&!s.arp&&!s.mir&&!s.fake&&!s.prop&&!s.kin;
const hgTook=(s,t)=>{if(HGCAN(s))s.hgM={m:t.m,l:t.hgL||[],w:t.m.tier>=s.m.tier||(t.ev?.st||1)>1?2:1}};
const hgLearn=(s,l)=>{const has=hgList(s),n=l.filter(q=>!has.some(k=>k.name===q.name));if(!n.length)return null;/* rather something it cannot do at all */const o=n.filter(q=>!has.some(k=>k.form===q.form)),q=pickFrom(o.length?o:n);s.hgL=[...(s.hgL||[]),q].slice(-HGMAX);return q};
const hgFed=s=>{const e=s.hgM;s.hgM=null;if(!e||s.hp<=0||!HGCAN(s))return;const q=hgLearn(s,[...(FOESK[e.m.id]||[]).filter(q=>!(PW[e.m.id]||[]).some(p=>p[1]===q.name)),...e.l]);s.hgN=(s.hgN||0)+e.w;
  if(q){const c=foeCols(q);fx.push({k:'num',x:s.x,y:s.y-dpH(s.m)-12,t:0,l:1.6,n:'Learned '+q.name,c:q.el?c[1]:'#ffe0c0'},{k:'ringfx',x:s.x,y:s.y,t:0,l:.5,c:c[1]});puff(s.x,s.y-8,14,c[1],40,50)}
  const st=s.ev?.st||1;if(st<evStages(s.m)&&s.hgN>=HGNEED[st])hgGrow(s,st+1)};

/* ---------- evolving ---------- by look (1 is the first): meals needed for the next, levels above its own, life, blow, worth */
const HGNEED=[0,2,5],HGLV=[0,0,2,4],HGHP=[0,1,1.2,1.45],HGUP=[0,0,.1,.2],HGPAY=[0,1,1.35,1.8];
const hgTough=lv=>(1+.22*(lv-1))*(1+growth(lv)),hgSt=s=>s.ev?.st||1;
/* the blow grows with the hero, whose life outgrows theirs: at Lv 15 +16% and +32%, at Lv 60 +34% and +68% */
const hgMight=s=>1+HGUP[hgSt(s)]*(1+LV/25),hgPay=s=>(HGPAY[hgSt(s)]+(s.hgL?.1*s.hgL.length:0))*(s.hgOld?1-.5*clamp((LV-20)/40,0,1):1); // there are many of the outgrown: at full pay a Lv 60 hero would rise three times as fast
/* the look alone: anim.js and blood.js read s.ev.st; w and h are for the shadow */
const hgLook=(s,st)=>{const b=s.m.box,k=1+.1*(st-1),w=round(b[2]*k),h=round(b[3]*k);s.ev=st>1?{st,w,h,bw:w,bh:h}:undefined;s.r=max(4,MOWIDE[s.m.id]*.32*(1+.09*(st-1)))};
const hgGrow=(s,st,still,same)=>{const a=hgSt(s);st=min(st,evStages(s.m));if(st<=a)return s;const lv=s.lv,L=same?lv:max(lv,min(lv+HGLV[st]-HGLV[a],max(lv,LV+12))),k=hgTough(L)/hgTough(lv)*HGHP[st]/HGHP[a],was=s.hp/s.mhp;s.lv=L;s.mhp=round(s.mhp*k);s.hp=round(s.mhp*(still?1:min(1,was+.35)));hgLook(s,st);s.hgN=max(s.hgN||0,HGNEED[st-1]);
  if(!still){const c=EVCOL[evEl(s.m)];s.sv=9;s.hold=.5;s.cd=max(s.cd,1.2);fx.push({k:'column',x:s.x,y:s.y,t:0,l:.8,c:[c[3],c[2]]},{k:'ringfx',x:s.x,y:s.y,t:0,l:.7,c:c[2]},{k:'num',x:s.x,y:s.y-dpH(s.m)*1.15-22,t:0,l:1.8,n:'Evolved!',c:c[2]});puff(s.x,s.y-8,26,c[2],70,70)}return s};
/* ---------- born with a past ---------- (the owner, 2 Jan 2027: "it still seems easy with enough levels", "fine to make the game harder. As long as it is fun")
   The bands of rpg.js end a kind's own level: 15, 30, 50, 70, 90. A strong hero met hardly anybody near his level, so nothing threatened him. Now part of those
   he has outgrown have lived on and grown as he did, evolved where their kind can. [how many at most, how far below the hero at the most, at the least] */
const HGOLD={rural:[.5,6,1],open:[.75,4,-2],wild:[.9,4,-3]},HGOLDLV=[12,22]; // from the first level on, all of it from the second
const hgBorn=(f,x,y,zone)=>{if(!f||LV<8||!HGCAN(f))return f;const O=HGOLD[zone]||HGOLD.rural,k=clamp((LV-HGOLDLV[0])/(HGOLDLV[1]-HGOLDLV[0]),0,1),L=round(LV-O[1]+random()*(O[1]-O[2])),old=f.lv<L&&random()<O[0]*k;
  if(old){f.hgOld=1;const was=f.lv,t=hgTough(L)/hgTough(was);f.lv=L;f.mhp=f.hp=round(f.mhp*t);hgGrow(f,L-was>30||random()<.3?3:2,1,1)}
  else if(zone!=='wild'||wwTemper(f.m)!=='fierce'||random()>.12)return f;
  if(!old||random()<.5+.3*k){const p=choose(x,y,zone);if(p&&!isBoss(p)&&p.id!==f.m.id&&p.tier<=f.m.tier+1)hgLearn(f,FOESK[p.id]||[])}
  if(!old&&random()<.35)hgGrow(f,LV>24&&random()<.25?3:2,1);return f};
