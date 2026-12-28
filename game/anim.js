'use strict';
/* How monsters move in the game (the owner's wish, 28 Dec 2026): they walk, turn, wind up, strike, cast, are hurt, stagger, dodge and fall, seen from the
   front, the side and behind. mob.js draws the bodies and mofolk.js the people-sized ones; here is when each pose shows. Nothing slides: the steps follow the
   ground really covered. Poses are drawn once and kept; big ones are drawn ahead in a worker, so the game never waits. Loaded after evo.js and depth.js.
   Names start with an. */
const anSpec=m=>MOS[m.id]||MOS.slime,anBuild=m=>anSpec(m).f;
/* its type and the element of its magic: "Dragon, water" */
const anType=m=>MOTYPE[anSpec(m).t]+', '+(e=>e==='thunder'?'storm':e)(evEl(m));
/* frames of each movement */
const ANN={idle:4,walk:8,run:8,wind:3,hit:5,cwind:4,chit:4,hurt:2,stun:2,dodge:3,die:4},ANLOOP=/idle|walk|run|stun/;
/* who a monster is right now: its kind, how far it has evolved, whether it shines */
const anWho=(m,ev,shiny)=>{const st=ev?ev.st||2:0;return{m,d:anSpec(m),ev:st>1?st-1:0,evc:EVCOL[evEl(m)].map(evRgb),hue:shiny?anHue(m):0,key:m.id+(st>1?'^'+st:'')+(shiny?'*':'')}};
const anHue=m=>{let n=0;for(const c of m.id)n=(n*31+c.charCodeAt(0))>>>0;return TURNS[n%5]/360};
const anElc=el=>{const c=EVCOL[el]||EVCOL.arcane;return[[255,255,255],evRgb(c[2]),evRgb(c[1])]};

/* ---------- the store ---------- */
const anSheets=new Map(),anAsk=new Map(),anQueue=[];let anCount=0,anBusy=0,anMs=0,anN=0;
const anKeep=(k,s)=>{s.px=s.W*s.H;anSheets.set(k,s);anCount+=s.px;while(anCount>1.1e7&&anSheets.size>60){const[a,b]=anSheets.entries().next().value;anSheets.delete(a);anCount-=b.px}return s};
const anRaw=r=>{const[c,g]=cv(r.W,r.H);g.putImageData(new ImageData(r.px,r.W,r.H),0,0);return{c,W:r.W,H:r.H,ox:r.ox,oy:r.oy}};
/* the same engine in a worker. Where a page may not start one, everything is drawn here */
const anHelp=(()=>{try{const w=new Worker(URL.createObjectURL(new Blob(['const MO=('+moLib+')();onmessage=e=>{const[n,a]=e.data;try{const r=MO.pose(...a);delete r.seen;postMessage([n,r],[r.px.buffer])}catch(x){postMessage([n,null])}}'],{type:'text/javascript'})));w.onmessage=e=>{const[n,r]=e.data,k=anAsk.get(n);anAsk.delete(n);anBusy--;if(k&&r&&!anSheets.has(k))anKeep(k,anRaw(r));anSend()};w.onerror=()=>{anHelper.w=null;anQueue.length=0;anBusy=0};return{w}}catch(e){return{w:null}}})(),anHelper=anHelp;
const anSend=()=>{while(anBusy<3&&anQueue.length){const[k,a]=anQueue.shift();if(anSheets.has(k))continue;anBusy++;anAsk.set(++anN,k);anHelper.w.postMessage([anN,a])}};
const anArgs=(w,an,i,view,act,el)=>{const n=ANN[an];return[w.d,an==='run'?'walk':an,ANLOOP.test(an)?i/n:(i+1)/n,view,{act:act||'',el:/^c/.test(an)?anElc(el):null,ev:w.ev,evc:w.ev?w.evc:null,hue:w.hue}]};
const anKey=(w,an,i,view,act,el)=>w.key+(an==='run'&&w.d.f!=='P'?'walk':an)+i+view+(act||'')+(/^c/.test(an)?el||'':'');
/* one pose, now */
const anGet=(w,an,i,view,act,el)=>{const k=anKey(w,an,i,view,act,el);let s=anSheets.get(k);if(s){anSheets.delete(k);anSheets.set(k,s);return s}const a=anArgs(w,an,i,view,act,el);return anKeep(k,w.d.f==='P'?mfDraw(w.m.id,w.d,an,a[2],view,a[4]):anRaw(MO.pose(...a)))};
/* one pose, soon: first in the line, or last */
const anLater=(w,an,i,view,act,el,first)=>{if(w.d.f==='P'||!anHelper.w)return;const k=anKey(w,an,i,view,act,el);if(anSheets.has(k)||[...anAsk.values()].includes(k))return;const j=anQueue.findIndex(q=>q[0]===k);if(j>=0){if(!first)return;anQueue.splice(j,1)}const q=[k,anArgs(w,an,i,view,act,el)];first?anQueue.unshift(q):anQueue.push(q);if(anQueue.length>400)anQueue.length=400;anSend()};
/* a monster comes into view: its steps are drawn before it needs them */
const anReady=(s,w)=>{if(s.anK===w.key)return;s.anK=w.key;for(const v of[1,0,2])for(let i=0;i<8;i++)anLater(w,'walk',i,v);for(const v of[1,0,2])for(let i=0;i<4;i++)anLater(w,'idle',i,v)};

/* ---------- in the game ---------- */
const anHops=m=>{const d=anSpec(m);return d.f==='K'||!!d.hop};
/* 0 side, 1 towards the viewer, 2 away. It only changes when the new way is clear, so nobody flickers */
const anDir=(old,x,y)=>{const a=abs(x),b=abs(y);if(b>a*1.45)return y<0?2:1;if(a>b*.95)return 0;return old&&(old===2)===(y<0)?old:a>b*.7?0:y<0?2:1};
/* how far one step cycle goes, and how much of a cycle a distance is. Tiny legs would whirl: they take longer steps instead */
const anStride=m=>{const d=anSpec(m);if(d.f==='P')return 10;const R=(d.f==='M'?{big:.1,mid:.1,ape:.1,golem:.09,slim:.14,lean:.15,small:.09}[d.f1||'mid']:d.f==='Q'?{cat:.14,lion:.14,bear:.12,horse:.17,deer:.17,goat:.13,cow:.12,boar:.1,lizard:.11,turtle:.08,rat:.1,dino:.11,drake:.12}[d.f1]||.15:d.f==='F'?.1:.09)*(d.H||26);return 4*R},anCycle=(m,z,d,v)=>d/(anStride(m)*z*max(1,v/(anStride(m)*z*4.4)));
const ANSTROLL=15,ANCHASE=45;
/* walking: replaces the hops for everything with legs. Returns what it moves by */
const anWalk=(s,dt,dx,dy,d,bold,can,reach)=>{let tx=0,ty=0;if(bold&&can){if(d>reach*.92){tx=dx/d*ANCHASE;ty=dy/d*ANCHASE;const w=sin(s.ph*1.1+s.r)*.32;[tx,ty]=[tx-ty*w,ty+tx*w]}s.hop=0}
  else{s.hop-=dt;if(s.hop<=0){s.stroll=!s.stroll;s.hop=s.stroll?1.6+random()*2.2:.9+random()*2.4;s.way=random()*TAU}if(s.stroll){tx=cos(s.way)*ANSTROLL;ty=sin(s.way)*ANSTROLL*.8}}
  const k=ease(bold?6:4,dt);s.wx=(s.wx||0)+(tx-(s.wx||0))*k;s.wy=(s.wy||0)+(ty-(s.wy||0))*k;if(!bold&&abs(s.wx)>4)s.face=s.wx>0?1:-1;return[s.wx*dt,s.wy*dt]};
/* a quick sidestep when the hero swings: nimble creatures only, now and then, and never while they attack */
const ANSTIFF=/golem|sentinel|treant|titan|nurikabe|mimic|cagatio|armor|zaratan|tortoise|kimquy/,anNimble=m=>m.sz<=4&&/[PMQNCFK]/.test(anBuild(m))&&!ANSTIFF.test(m.id);
const anDodge=(s,dt,dx,dy,d,bold)=>{s.dgc=max(0,(s.dgc||0)-dt);const a=hero.act;if(a&&a.n==='strike'&&a!==s.sawAct){s.sawAct=a;if(bold&&!s.dgc&&d<58&&s.air<=0&&s.wind<=0&&s.hold<=0&&!s.hurtT&&anNimble(s.m)&&random()<.05+.02*s.m.tier){const o=random()<.5?-1:1;s.dg=.32;s.dgc=4.5;s.dgx=(-dx/d*.5-dy/d*o)*66;s.dgy=(-dy/d*.5+dx/d*o)*66}}
  if(!(s.dg>0))return null;s.dg-=dt;const q=clamp(s.dg/.32,0,1);return[s.dgx*q*dt*1.6,s.dgy*q*dt*1.6]};
/* clocks of the poses, once per step: hurt after a hit, the strike after the wind-up, the steps from the ground really covered */
const anTick=(s,dt,ox,oy,dx,dy)=>{if(s.flinch>(s.fl0||0)+.01)s.hurtT=.28;s.fl0=s.flinch;s.hurtT=max(0,(s.hurtT||0)-dt);s.rel=max(0,(s.rel||0)-dt);const mx=s.x-ox,my=s.y-oy,v=hypot(mx,my)/(dt||1);s.spd=(s.spd||0)+(v-(s.spd||0))*ease(12,dt);if(s.wind>0||s.rel>0){if(abs(dx)+abs(dy)>4)s.dir=anDir(s.dir||0,dx,dy)}else if(v>6&&!(s.dg>0)&&!(s.hurtT>0))s.dir=anDir(s.dir||0,mx,my);if(v>1&&v<200)s.gait=(s.gait||random())+anCycle(s.m,s.m.z,v*dt,s.spd)};
/* which movement suits a move: spells are cast; blows use jaws, claws, hooves or the weapon */
const ANSPELL=/^(orb|volley|breath|spit|nova|fan|bolt|barrage|spot|field|self|line)$/;
const anAct=(s,k,q)=>{if(q?.form==='power'){s.anEl=evEl(s.m);return'cast'}const f=q?q.form:k,b=anSpec(s.m);if(ANSPELL.test(f)&&(!q||q.el||f!=='line')){s.anEl=q&&EVCOL[q.el]?q.el:evEl(s.m);return'cast'}return b.f==='Q'?b.hoof!==0&&/horse|deer|goat|cow|boar/.test(b.f1)?/lunge|bite|double/.test(f)?'':'rear':/double|quake|slam|rush/.test(f)?'claw':'':''};
const anState=s=>{const c=s.anAct==='cast';if(s.dead>0)return['die',1-s.dead/.3];if(s.broke>0||s.stunned)return['stun',time*.8];if(s.wind>0)return[c?'cwind':'wind',1-s.wind/(s.wmax||1)];if(s.mk==='slam'&&s.air>0)return['wind',1];if(s.rel>0)return[c?'chit':'hit',1-s.rel/.36];if(s.hurtT>0)return['hurt',1-s.hurtT/.28];if(s.dg>0)return['dodge',1-s.dg/.32];
  const d=anSpec(s.m),b=d.f,fl=b==='F'&&!d.ground,g0=s.gait0??=random();if(cfg.calm&&(fl||/[OJWNX]/.test(b)))return['idle',time*.4];if(fl||/[OJW]/.test(b)||b==='P'&&d.low||d.low==='wisp')return[s.spd>8?'walk':'idle',time*(fl?/bug|fly/.test(d.wg)?4.5:s.m.sz>5?1.1:s.m.sz>3?1.6:2.5:.8)*(s.spd>24?1.25:1)+g0];
  if(b==='N'||anHops(s.m))return[s.spd>4?'walk':'idle',s.spd>4?s.gait||0:time*.45+g0];if(s.spd>4)return[s.spd>32?'run':'walk',s.gait||0];return['idle',time*.5+g0]};
const ANVIEW=[1,0,2];
const anPick=s=>{const w=s.anW0&&s.anW0.m===s.m&&s.anE===s.ev&&s.anS===!!s.shiny?s.anW0:(s.anE=s.ev,s.anS=!!s.shiny,s.anW0=anWho(s.m,s.ev,s.shiny)),[an,t]=anState(s),view=ANVIEW[s.dir||0],n=ANN[an],i=ANLOOP.test(an)?mod(floor(t*n),n):clamp(floor(t*n),0,n-1),act=/wind|hit/.test(an)&&s.anAct!=='cast'?s.anAct||'':'',el=s.anEl;anReady(s,w);
  if(anSheets.has(anKey(w,an,i,view,act,el))||w.d.f==='P'&&anMs<8||!anHelper.w&&anMs<8){const t0=performance.now(),q=anGet(w,an,i,view,act,el);anMs+=performance.now()-t0;s.sheet=q;s.anV=view;return q}
  // not drawn yet: it comes first in the line, with what follows it; until then the last one stays, or the nearest that is there
  const steps=ANLOOP.test(an)?1:n-i;for(let j=steps-1;j>=0;j--)anLater(w,an,min(n-1,i+j),view,act,el,true);if(s.sheet&&s.anV===view)return s.sheet;for(const[a,m]of[['idle',4],['walk',8]])for(let j=0;j<m;j++){const q=anSheets.get(anKey(w,a,j,view));if(q){s.sheet=q;s.anV=view;return q}}
  if(s.sheet)return s.sheet;if(anMs<8){const t0=performance.now(),q=anGet(w,'idle',0,view);anMs+=performance.now()-t0;s.sheet=q;s.anV=view;return q}return null};
const anFlip=c=>{const[a,g]=cv(c.width,c.height);g.translate(c.width,0);g.scale(-1,1);g.drawImage(c,0,0);return a},anWhite=c=>{const[a,g]=cv(c.width,c.height);g.drawImage(c,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);return a};
/* draws a monster with its feet at x, y. From the side it faces right; to the left it is mirrored */
const anShow=(s,x,y,zz,swim)=>{const q=anPick(s);if(!q)return;const fl=s.anV===1&&!(s.face>0),wh=s.flinch>.07,src=fl?wh?q.rw??=anWhite(q.r??=anFlip(q.c)):q.r??=anFlip(q.c):wh?q.w??=anWhite(q.c):q.c,ox=fl?q.W-q.ox:q.ox,cut=swim?min(q.oy-4,round(s.m.box[3]*.16)+q.H-q.oy):0,h=q.H-cut,sq=anHops(s.m)?s.sq||0:0,z=anSpec(s.m).f==='P'?s.m.z*(1+.09*(s.anW0.ev||0))*(s.big||1):zz,zx=z*(1-sq*.5),zy=z*(1+sq);
  ctx.drawImage(src,0,0,q.W,h,X(x)-round(ox*zx*K),Y(y)-round((swim?h-2:q.oy)*zy*K),round(q.W*zx*K),round(h*zy*K))};
