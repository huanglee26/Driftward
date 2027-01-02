'use strict';
/* Daily life: townsfolk who really go somewhere (the owner, 2 Jan 2027: "I want to see more interaction of NPCs to the world. Where everyone has to go
   with their daily life and sleep. Has guards at night"). Names start with wd. minds.js says what hour suits what; this file has the doors, the ways
   and the errands. Asked from: nlNext, nlStep, nlTick, nlSlow, nlPopulate, nlDraw (lives.js), miFolk, miBed, miDawn, miSleeps (minds.js), dkLight (dusk.js).
   Nothing here looks at ground that is not built yet (bnThere), so nobody waits for a street. */

/* ---------- ways ---------- a path round houses, on squares of WDG pixels. One search in a tenth of a second for the whole town */
const WDG=9,WDMOST=1100;let wdAt=0;
const wdOpen=(x,y)=>bnThere(x,y)&&!blocked(x,y,5,0)&&height(x,y)>cfg.sea+.02&&!mtHot(x,y);
const wdWay=(x0,y0,x1,y1)=>{const I=round((x1-x0)/WDG),J=round((y1-y0)/WDG),key=(i,j)=>(i+512)*1024+j+512,seen=new Map(),heap=[],h=(i,j)=>{const a=abs(i-I),b=abs(j-J);return max(a,b)+.41*min(a,b)};
  const push=(f,n)=>{let i=heap.length;heap.push([f,n]);while(i){const p=i-1>>1;if(heap[p][0]<=f)break;heap[i]=heap[p];i=p}heap[i]=[f,n]},pop=()=>{const r=heap[0],l=heap.pop();if(heap.length){let i=0;for(;;){let c=i*2+1;if(c>=heap.length)break;if(c+1<heap.length&&heap[c+1][0]<heap[c][0])c++;if(heap[c][0]>=l[0])break;heap[i]=heap[c];i=c}heap[i]=l}return r};
  const S={i:0,j:0,g:0,p:null};seen.set(key(0,0),S);push(h(0,0),S);let n=0,end=null;while(heap.length&&n<WDMOST){const c=pop()[1];if(c.done)continue;c.done=1;n++;if(abs(c.i-I)<2&&abs(c.j-J)<2){end=c;break}
    for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){if(!a&&!b)continue;const i=c.i+a,j=c.j+b;if(abs(i)>60||abs(j)>60)continue;const k=key(i,j);let q=seen.get(k);if(q===0||q?.done)continue;const g=c.g+(a&&b?1.41:1);if(q&&q.g<=g)continue;if(!q&&!wdOpen(x0+i*WDG,y0+j*WDG)){seen.set(k,0);continue}/* not across a corner */if(a&&b&&(seen.get(key(c.i+a,c.j))===0||seen.get(key(c.i,c.j+b))===0))continue;seen.set(k,q={i,j,g,p:c});push(g+h(i,j)*1.05,q)}}
  if(!end)return null;const l=[];for(let c=end;c.p;c=c.p)l.unshift([x0+c.i*WDG,y0+c.j*WDG]);/* only where it turns */const o=l.filter((p,i)=>!i||i===l.length-1||(p[0]-l[i-1][0]!==l[i+1][0]-p[0]||p[1]-l[i-1][1]!==l[i+1][1]-p[1]));o.push([x1,y1]);return o};
/* walks there. True: he is there, false: on the way, null: there is no way */
const wdGo=(o,x,y,v,dt)=>{let P=o.wdP;if(hypot(x-o.x,y-o.y)<3.5){o.wdP=null;return true}
  if(!P||abs(P.x-x)+abs(P.y-y)>2){if(time<wdAt){nlStop(o,dt);return false}wdAt=time+.1;const l=wdWay(o.x,o.y,x,y);if(!l){o.wdP=null;return null}P=o.wdP={x,y,l,i:0,d:1e9,t:0}}
  const p=P.l[P.i],d=hypot(p[0]-o.x,p[1]-o.y),last=P.i===P.l.length-1;if(d<P.d-1){P.d=d;P.t=0}else if((P.t+=dt)>2.5){/* something stands in the way: look again, and then give it up */o.wdP=null;if(o.wdN=(o.wdN||0)+1,o.wdN>2){o.wdN=0;return null}return false}
  if(nlWalk(o,p[0],p[1],v,dt,last?3.5:5)){P.i++;P.d=1e9;P.t=0;if(last){o.wdP=null;o.wdN=0;return true}}return false};
/* to the place of a task: near by as before, farther off by a real way */
const wdWalk=(o,m,v,dt)=>{if(!o.wdP&&hypot(m.x-o.x,m.y-o.y)<46)return nlWalk(o,m.x,m.y,v,dt);if(!m.wd){m.wd=1;m.go+=hypot(m.x-o.x,m.y-o.y)/max(8,v)*1.3}const r=wdGo(o,m.x,m.y,v,dt);if(r===null)m.go=0;return!!r};

/* ---------- doors ---------- {x,y}: where one stands before it */
const wdProps=(x,y,r,f)=>{const l=[];for(let v=floor((y-r)/C);v<=floor((y+r)/C);v++)for(let u=floor((x-r)/C);u<=floor((x+r)/C);u++){const c=chunks.get(u+','+v);if(c)for(const p of c.props)if(p.s&&f(p)&&hypot(p.x-x,p.y-y)<r)l.push(p)}return l};
const wdHouse=p=>p.k==='town'&&p.win&&!p.wet&&p.dep===11&&p.s.height>30;
const wdFront=(x,y,w=0)=>{for(const[a,b]of[[0,6],[0,9],[4,8],[-4,8],[8,9],[-8,9],[0,13]])if(wdOpen(round(x+a),round(y+b)))return{x:round(x+a),y:round(y+b)};return null};
/* his own house: one of the nearest to his spot, the same on every visit */
const wdDoor=o=>{const D=o.wdD;if(D&&abs(D.hx-o.hx)<2)return D;if(time<(o.wdDT||0))return null;o.wdDT=time+4;const l=wdProps(o.hx,o.hy,150,wdHouse).sort((a,b)=>hypot(a.x-o.hx,a.y-o.hy)-hypot(b.x-o.hx,b.y-o.hy)||a.x-b.x).slice(0,3),n=l.length;for(let i=0;i<n;i++){const p=l[((o.slot||0)+i)%n],f=wdFront(p.x,p.y);if(f)return o.wdD={...f,hx:o.hx}}return null};
/* through the door: he turns his back, and the dark takes him in. till: 0 sleeps till morning, else the seconds he stays */
const wdEnter=(o,dt,till)=>{nlStop(o,dt);o.dir=1;o.nlp=null;o.wdE=time;o.wdA=(o.wdA??1)-dt*2.6;if(o.wdA>0)return true;o.wdA=0;o.home=MIBED;o.wdU=till?time+till:0;o.mind=null;o.at=null;o.say=null;if(nlTalkTo===o)nlTalkTo=null;return true};
const wdOut=o=>{o.home=0;o.wdU=0;o.mind=null;o.wdA=0;o.dir=0;o.still=0;if(o.wdC){o.wdC=0;const D=wdDoor(o);if(D)o.mind={k:'trip',to:'home',x:D.x,y:D.y,go:60}}};
const wdTick=dt=>{for(const o of folk){if(o.home===MIBED&&o.wdU&&(time>o.wdU||miSleeps(o)))wdOut(o);if(o.wdA<1&&!o.home&&time-(o.wdE??-9)>.1)o.wdA=min(1,o.wdA+dt*2.6)}};

/* ---------- hours ---------- not everybody at the same stroke: to bed between 21 and 22.9, children from 20, up between 5 and 7 */
const wdHash=w=>{let n=0;for(const c of w.key||'')n=(n*31+c.charCodeAt(0))>>>0;return H(n%99991,7,2971)};
const wdAsleep=w=>{const h=hourNow(),q=wdHash(w),a=w.age==='child'?20+q:21+q*1.9;return h>=a||h<5+q*2};

/* still out, an hour after his time: he is on his way home */
const wdLate=w=>{const h=hourNow(),a=w.age==='child'?20+wdHash(w):21+wdHash(w)*1.9;return h>=a&&h<a+1.1},wdDeep=()=>{const h=hourNow();return h>=22.5||h<5};

/* ---------- errands ---------- */
const wdFree=o=>o.vil&&!o.tl&&!o.nb&&!o.wf&&!o.f?.name&&!/^op:/.test(o.key||'')&&!miDuty(o.slot??0);
const wdSites=()=>{const t=here?.t;return t&&svMemo.get(t.i)?.sites||[]};
/* places of work: [hours, kinds of house] */
const WDJOB={smith:'smith',innkeeper:'inn',chef:'inn|tavern',merchant:'market',bard:'tavern|market',dancer:'tavern|market',knight:'guild',duelist:'guild'};
const wdWork=(o,k)=>{const w=WDJOB[o.job];if(!w||!MISTAY.test(k)&&!/^(play|dance|sweep|drill)$/.test(k)||!wdFree(o))return null;const s=wdSites().find(s=>RegExp(w).test(s.kind)&&hypot(s.x-o.x,s.y-o.y)<300&&bnThere(s.x,s.y+10));if(!s)return null;for(const a of[s.w/2+9,-s.w/2-9,s.w/2+20,-s.w/2-20,s.w/2-6,6-s.w/2]){const x=round(s.x+a),y=round(s.y+(abs(a)<s.w/2?13:4));if(wdOpen(x,y)&&!folk.some(q=>q!==o&&q.at&&hypot(q.at.x-x,q.at.y-y)<18))return[x,y]}return null};
/* where to now: to the market and home with the goods, to the smith, to the tavern in the evening, to a neighbour, to the well. Null: stays at his task */
const WDDAY={market:3,smith:1,inn:.6,guild:.7},WDEVE={tavern:5,inn:2.5,market:.5};
const wdPlan=o=>{const h=miHour(),eve=h>=17,night=h>=22||h<5;if(o.job==='guard'&&!o.wf&&!o.tl&&!o.nb&&isNight())return wdRound(o);if(night||!wdFree(o)||time<(o.wdT??=time+random()*8)||random()>(eve?.8:.7))return null;const l=[],far=(x,y)=>{const d=hypot(x-o.x,y-o.y);return d<24||d>330||hypot(x-hero.x,y-hero.y)>380||!bnThere(x,y)};
  if(o.age!=='child')for(const s of wdSites()){const w=(eve?WDEVE:WDDAY)[s.kind];if(!w||far(s.x,s.y+10))continue;const f=wdFront(s.x,s.y);if(f)l.push([w,{k:'trip',to:s.kind,...f,stay:eve?30+random()*40:9+random()*12}])}
  const q=folk.find(q=>q!==o&&q.wdD&&q.wdD!==o.wdD&&!far(q.wdD.x,q.wdD.y));if(q)l.push([1.2,{k:'trip',to:'visit',x:q.wdD.x,y:q.wdD.y,stay:14+random()*16}]);
  if(!eve||o.age==='child'){const w=wdProps(o.x,o.y,220,p=>p.s===WELL)[0];if(w&&!far(w.x,w.y+9)){const f=wdFront(w.x,w.y);if(f)l.push([1.6,{k:'trip',to:'well',...f,t:5}])}}
  const D=wdDoor(o);if(D&&!far(D.x,D.y))l.push([eve?1:.5,{k:'trip',to:'in',x:D.x,y:D.y,stay:10+random()*16}]);
  if(!l.length){o.wdT=time+8;return null}let t=random()*l.reduce((a,b)=>a+b[0],0);const m=(l.find(b=>(t-=b[0])<=0)||l[0])[1];m.go=12+hypot(m.x-o.x,m.y-o.y)/9;o.wdT=time+12+random()*25;return m};
const wdTrip=(o,dt,v)=>{const m=o.mind;o.at=null;
  if(m.to==='watch')return wdStand(o,dt,v);
  if(!m.on){m.go-=dt;if((m.to==='home'||m.full)&&!o.nlp)o.nlp={k:'carry',t:0};const r=m.go<=0?null:wdGo(o,m.x,m.y,m.to==='home'||m.full?v*.85:v,dt);if(r===null){o.mind=null;o.nlp=null;o.wdP=null;return true}if(r){m.on=1;o.nlp=null}return true}
  if(m.to==='well'){nlStop(o,dt);o.dir=1;if(!o.nlp)o.nlp={k:'pour',t:0,tool:'can'};if((m.t-=dt)<=0){o.nlp=null;const D=wdDoor(o);o.mind=D?{k:'trip',to:'home',x:D.x,y:D.y,go:50,full:1}:null}return true}
  if(m.to==='visit'&&(m.w=(m.w||0)+dt)<1.1){/* he knocks */nlStop(o,dt);o.dir=1;if(!o.nlp)o.nlp={k:'hold',t:0};return true}
  if(m.to==='market')o.wdC=1;return wdEnter(o,dt,m.to==='home'?9+random()*9:m.stay||10)};

/* ---------- the watch ---------- by night the guards go from lamp to lamp with a lantern, look round and go on. More of them in a larger town */
const WDWATCH=[64,65,66],wdNeed=t=>t.size>=5?3:t.size>=3?2:1,wdLamp=o=>o.job==='guard'&&o.vil&&!o.wf&&!o.dead&&!o.home&&isNight();
const wdRound=o=>{const was=o.wdR||=[],l=wdProps(hero.x,hero.y,250,p=>!!p.lamp).filter(p=>!was.some(w=>hypot(w[0]-p.x,w[1]-p.y)<12)&&!folk.some(q=>q!==o&&q.mind?.to==='watch'&&hypot(q.mind.x-p.x,q.mind.y-p.y)<60)).sort((a,b)=>hypot(a.x-o.x,a.y-o.y)-hypot(b.x-o.x,b.y-o.y));let p=null,X=0,Y=0;for(const q of l.slice(0,6)){const f=wdFront(q.x,q.y-2);if(f&&hypot(f.x-o.x,f.y-o.y)>20){p=q;X=f.x;Y=f.y;break}}
  if(p){was.push([p.x,p.y]);if(was.length>6)was.shift()}else{was.length=0;for(let i=0;i<12;i++){const a=random()*TAU,r=60+random()*90,x=round(hero.x+cos(a)*r),y=round(hero.y+sin(a)*r);if(wdOpen(x,y)&&!wdOff(x,y)){p=1;X=x;Y=y;break}}if(!p)return null}
  return{k:'trip',to:'watch',x:X,y:Y,t:3+random()*3,go:10+hypot(X-o.x,Y-o.y)/9}};
const wdOff=(x,y)=>!here||townQ(here.t,x,y)>1;
const wdStand=(o,dt,v)=>{const m=o.mind;if(!m.on){m.go-=dt;const r=m.go<=0?null:wdGo(o,m.x,m.y,v*.9,dt);if(r===null){o.mind=null;o.wdP=null}else if(r)m.on=1;return true}nlStop(o,dt);o.still=0;const q=floor(m.t/1.3)%3;o.dir=q===1?0:2;o.flip=q===2?1:-1;if((m.t-=dt)<=0)o.mind=null;return true};
/* once in a while: is the watch complete? In the morning the night watch goes home */
const wdSlow=()=>{if(dn||hero.fly||hero.boat||!here||here.d>here.t.rad||cfg.mode!=='earth')return;const t=here.t,G1=folk.filter(o=>o.vil&&o.job==='guard'&&nlLive(o)&&!o.wf);
  if(!isNight()){for(const o of G1)if(WDWATCH.includes(o.slot)&&o.mind?.k!=='bed')o.mind={k:'bed',t:1,go:60};folk=folk.filter(o=>!(WDWATCH.includes(o.slot)&&o.home));return}
  if(G1.length>=wdNeed(t))return;const n=[1,...WDWATCH].find(n=>!folk.some(o=>o.key===t.i+':'+n));if(n===undefined)return;const far=hypot(VW,VH);for(let i=0;i<14;i++){const a=random()*TAU,r=far*(.56+random()*.14),x=round(hero.x+cos(a)*r),y=round(hero.y+sin(a)*r);if(!wdOff(x,y)&&wdOpen(x,y)){nlPut(t,n,x,y);return}}};
/* the lantern in his hand */
const wdLight=o=>{if(!wdLamp(o)||o.foe)return;const x=o.x+(o.dir===2?7*o.flip:o.dir===1?-7:7),y=o.y-7;dot(x-2,y-3,4,'#3a2e28');dot(x-1,y-2,2,cfg.calm||sin(time*7+o.ph)>-.7?'#ffe08a':'#ffc04a')};
/* who is indoors does not count for the crowd in the street */
const wdInside=f=>f.home===MIBED,wdFull=w=>folk.length>=w*2+4;
