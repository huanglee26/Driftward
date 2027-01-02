'use strict';
/* Travel, the rules (asked for by the owner, 30 Dec 2026). The pictures are in travel.js; names start with tv here as well. Loaded last.
   1. Riding: animals bought at the carriage stand of a town, and large sealed monsters. The Ride button calls one. A blow, an attack or deep water ends the ride.
   2. Trips: carriages over land, ships between harbours, town bells to places already visited. They cost Lumens, more for longer ways, and take some seconds,
      with the world passing below. Everybody may get off early.
   3. Flight: only on Pegadog's back, after the quest of the Fairy Forest at Lv 60 (tvQ). Pegadog cannot be killed, and is always sealed once worn down.
   Saved in G.tv: own (animals), fav (the last one ridden), q (step of the quest), f (feathers found), met. */
const tvG=()=>{const g=G.tv&&typeof G.tv==='object'?G.tv:G.tv={};if(!Array.isArray(g.own))g.own=[];g.own=g.own.filter(k=>TVM[k]);if(typeof g.fav!=='string')g.fav='';g.q=clamp(floor(g.q)||0,0,4);if(!Array.isArray(g.f))g.f=[];return g};

/* ---------- 1. riding ---------- */
const TVHOME={sand:[4],snow:[3,7]},TVNO=/^(nessie|mokelembembe|zaratan|kimquy|cagatio|tortoise|tidewyrm|pegadog)$/;
const tvBeast=m=>{const d=anSpec(m);return d.f==='Q'&&d.H>=36&&!TVNO.test(m.id)};
/* what a key means: an animal, or c: and the name of a card */
const tvMade={},tvMount=k=>{if(TVM[k])return tvMade[k]??={k,...TVM[k],d:{...TVQ,...TVM[k].d}};if(typeof k!=='string'||!k.startsWith('c:'))return null;const m=MONS[k.slice(2)];if(!m||!tvBeast(m))return null;
  return tvMade[k]??=(()=>{const d=anSpec(m),wing=!!d.wg;return{k,card:m.id,n:m.name,v:min(2.05,1.4+.09*m.tier+(wing?.1:0)),road:.05,wing,d:{...d,H:clamp(round(d.H*.8),36,62),st:wing?.14:0}}})()};
const tvAll=()=>[...tvG().own,...Object.keys(G.cards).filter(i=>MONS[i]&&tvBeast(MONS[i])).sort((a,b)=>MONS[b].tier-MONS[a].tier||(MONS[a].name<MONS[b].name?-1:1)).map(i=>'c:'+i)];
const tvWar=()=>!!arD||foes.some(s=>s.mad&&!s.gone&&s.hp>0&&hypot(s.x-hero.x,s.y-hero.y)<150);
const tvCan=()=>!dn&&!hero.fly&&!hero.boat&&!hero.act&&!hero.dash&&!hero.leap&&G.hp>0&&!tmL&&!tvWar();
const tvUp=k=>{const m=tvMount(k);if(!m||hero.ride)return false;if(!tvCan()){say(dn?'No animal will come down here.':hero.boat?'Not out on the water.':tvWar()?'Not in the middle of a fight.':'Not right now.');return false}
  hero.ride=m;hero.ridePh=0;tvG().fav=k;mates=[];hero.wade&&puff(hero.x,hero.y,8,'#e9fbf7',30,20);puff(hero.x,hero.y,12,'#fff1cf',50,20);tvBtn();save();return true};
const tvOff=()=>{if(!hero.ride)return;hero.ride=null;trail=[];buildMates();puff(hero.x,hero.y,8,'#fff1cf',40,14);tvBtn()};
/* how fast against walking: roads help, each animal has a ground it is made for */
let tvRoad=false,tvRoadAt=-9;
const tvMul=h=>{const r=h.ride,b=biomeAt(h.x,h.y);if(time-tvRoadAt>.3||time<tvRoadAt){tvRoadAt=time;tvRoad=roadAt(h.x,h.y)<9}const wet=h.wade&&!r.wing&&r.home!=='water'?.68:1,home=r.home==='water'?h.wade:r.home==='rock'?RM[floor(clamp(h.y,0,WH-1)/CELL)*RW+mod(floor(h.x/CELL),RW)]>60:TVHOME[r.home]?.includes(b);return(r.v+(tvRoad?r.road||.08:0)+(home?.25:0))*wet};
const tvRideStep=dt=>{const h=hero;if(!h.ride)return;if(h.act||h.dash||h.leap||h.draw||h.fly||dn||G.hp<=0||h.flash>.2||h.boat&&!h.ride.wing){tvOff();return}
  const v=hypot(h.vx,h.vy),st=h.ride.d.H*.62;if(h.moving)h.ridePh=(h.ridePh||0)+dt*min(v/st,2.7);else h.ridePh=0;if(h.ride.wing&&h.boat)h.ridePh+=h.moving?0:dt*1.1};
const tvView=h=>h.dir===2?1:h.dir===1?2:0;
/* a picture with its feet at x, y, mirrored when it looks left */
const tvPut=(s,x,y,fl)=>{const u=round(x*K)/K;if(!fl){ctx.drawImage(s.c,X(u)-s.ox*K,Y(y)-s.oy*K,s.c.width*K,s.c.height*K);return}ctx.save();ctx.translate(X(u),0);ctx.scale(-1,1);ctx.drawImage(s.c,-s.ox*K,Y(y)-s.oy*K,s.c.width*K,s.c.height*K);ctx.restore()};
const tvRideDraw=h=>{const r=h.ride,v=tvView(h),over=r.wing&&h.boat,i=h.moving||over?mod(floor((h.ridePh||0)*8),8):-1,z=over?9+(cfg.calm?0:sin(time*3)*1.5):0;drawHail();shade(SH.l,h.x,h.y,over?.22:.32);if(h.wade&&!over)oval(h.x,h.y-1,13,4,'#eafcf8',1,34,time*2,3);if(!(h.flash>0&&!cfg.calm&&floor(h.flash*14)%2))tvPut(tvStack(r.k,r.d,v,i,h),h.x,h.y+1-z,v===1&&h.flip<0)};
/* the other steps are painted one by one while standing or walking, so the first gallop does not stutter */
const tvWarm=()=>{const r=hero.ride;if(!r)return;const t=performance.now();for(const v of[tvView(hero),1,0,2])for(let i=0;i<8;i++)if(!tvHas(r.k,v,i)){tvSpr(r.k,r.d,v,i);if(performance.now()-t>5)return}};

/* the button, and the list to choose from when there is more than one */
const tvPicOf=(m,w=76,h=60)=>{const s=tvSpr(m.k,m.d,1,-1),c=E('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),q=min(1,w/s.W,h/s.H);g.imageSmoothingEnabled=false;const a=round(s.W*q),b=round(s.H*q);g.drawImage(s.c,(w-a)>>1,h-b,a,b);c.className='tvpic';c.setAttribute('aria-hidden','true');return c};
const tvSpeed=m=>m.wing?'Fast, and crosses water':(m.v>=1.7?'Very fast':m.v>=1.55?'Fast':'Steady')+({sand:', best on sand',snow:', best on snow',water:', wades through water',rock:', best in the mountains'}[m.home]||'');
const tvBtn=()=>{const b=$('ride');document.body.classList.toggle('tvtrip',!!tvTrip);b.hidden=hero.fly||!!dn||!!arD||!hero.ride&&!tvAll().length;b.setAttribute('aria-pressed',!!hero.ride);const t=b.querySelector('.tx'),w=hero.ride?'Get off':'Ride';if(t&&t.textContent!==w)t.textContent=w};
const tvTap=()=>{if(hero.ride){tvOff();return}const l=tvAll();if(!l.length)return;if(l.length===1){tvUp(l[0]);return}tvStable()};
const tvRow=(m,txt,btn,f,go,off)=>{const r=E('div','up tvrow'),d=E('div');d.append(E('b','',m.n),E('small','',txt));const b=E('button',go?'go':'',btn);b.disabled=!!off;b.setAttribute('aria-label',btn+': '+m.n);b.onclick=f;r.append(tvPicOf(m),d,b);return r};
const tvStable=()=>{const b=$('rideBox'),l=tvAll(),f=tvG().fav;b.textContent='';$('rideName').textContent='Ride';if(l.includes(f)){l.splice(l.indexOf(f),1);l.unshift(f)}for(const k of l){const m=tvMount(k);b.append(tvRow(m,tvSpeed(m),'Ride',()=>{closeSheets();tvUp(k)},k===f))}open('rideSheet')};

/* ---------- the carriage stand ---------- one in each town: a carriage, its horse and a driver. Animals are sold here */
const tvStandMemo=new Map(),tvStandNo=new Map();let tvStand=null;
const tvStock=t=>[...new Set([...bnKinds(t).filter(k=>TVM[k]),'horse'])].sort((a,b)=>TVM[a].cost-TVM[b].cost);
const tvFindStand=()=>{tvStand=null;if(dn||hero.fly||cfg.mode!=='earth')return;const n=nearTown(hero.x,hero.y,260);if(!n)return;const t=n.t,ox=-round((t.x-hero.x)/WW)*WW;let p=tvStandMemo.get(t.i);
  if(p===undefined){if(!bnThere(t.x+ox,t.y))return;if(tvStandMemo.size>200)tvStandMemo.clear();let gap=false;
    /* spots looked at on finished ground that were no good: where houses stand close, the search comes back again and again, and must not weigh them anew */
    let no=tvStandNo.get(t.i);if(!no){if(tvStandNo.size>20)tvStandNo.clear();tvStandNo.set(t.i,no=new Set())}const doors=svPlan(t).sites,ok=(x,y)=>{if(townQ(t,x-ox,y)>1.1||doors.some(q=>{let u=q.x-x+6;u-=round(u/WW)*WW;return abs(u)<78&&q.y-y>-24&&q.y-y<96||hypot(u,q.y-y)<44}))return false;for(const b of[-36,10])for(const a of[-38,62])if(!bnThere(x+a,y+b)){gap=true;return null}
      for(const b of[0,10,-12,-24,-36])for(let a=-38;a<=62;a+=10){if(blocked(x+a,y+b,5,0)||height(x+a,y+b)<cfg.sea+.02)return false}return true};
    const car=isBig(t)&&cityPlan(t).pack;let n=0;p=null;for(let i=car?-3:0;i<420&&!p;i++){if(no.has(i))continue;if(n>40){/* the rest next time: a long search at once is a hitch */gap=true;break}const a=4+i*2.4,r=(t.size>3?60:36)+i*1.1,x=round(t.x+(i<0?PNCAR[0]:cos(a)*r)),y=round(t.y+(i<0?PNCAR[1]-(i+3)*3:sin(a)*r*.85)),g=ok(x+ox,y);if(g&&!bnCrop(t,x,y))p=[x,y];else if(g!==null){no.add(i);n++}}if(!p&&gap)return;tvStandMemo.set(t.i,p);tvStandNo.delete(t.i)}
  if(p)tvStand={tvs:1,kind:'tvStand',t,x:p[0]+ox,y:p[1]}};
let tvCrew=null;const tvDriver=()=>tvCrew??=ctLook({skin:'#d9a070',hair:'short',fringe:'part',haircol:'#4a3424',eyes:'#5a7a3a',outfit:'coat',cloth:'#3f5a4a',trim:'#e8c870',pants:'#4a3f5c',boots:'#4a3428',hat:'tophat',hatc:'#4a3a34',band:'#c8503f'},'tv-driver');
const tvMini=n=>{const[c,g]=cv(n,72);return{c,g}},tvParked=()=>tvParked.s??=(()=>{const{c,g}=tvMini(120),q=tvCoach(1,0),m=tvMount('horse'),s=tvSpr('horse',{...m.d,rug:''},1,-1);g.drawImage(q[0],0,12);g.drawImage(q[1],0,12);g.drawImage(s.c,80-s.ox,65-s.oy);return{c,ox:52,oy:64}})();
/* things in the world are drawn as large as a grown person beside them */
const tvSized=(x,y,f)=>{const[a,b]=PEA.adult,m=ctx.getTransform(),u=X(x),v=Y(y);ctx.setTransform(m.a*a,0,0,m.d*b,m.e+m.a*u*(1-a),m.f+m.d*v*(1-b));f();ctx.setTransform(m)};
const tvStandDraw=()=>tvSized(tvStand.x,tvStand.y,()=>{const s=tvStand;ctx.globalAlpha=.24;ctx.fillStyle='#1a1430';ctx.fillRect(X(s.x-44),Y(s.y-2),92*K,4*K);ctx.globalAlpha=1;tvPut(tvParked(),s.x,s.y,false)});
const tvManDraw=()=>tvSized(tvStand.x-6,tvStand.y+11,()=>{const s=tvStand,o=tvMan??=actor({look:tvDriver(),dir:0});o.x=s.x-6;o.y=s.y+11;o.still=time%60;shade(SH.s,o.x,o.y,.3);hrCompose(o);spr(hc,o.x-24,o.y-40)});let tvMan=null;
const tvList=list=>{if(tvStand&&!dn&&!hero.fly)list.push({y:tvStand.y,d:tvStandDraw},{y:tvStand.y+11,d:tvManDraw});tvWildList(list)};
const tvShop=t=>{const b=$('rideBox'),g=tvG();b.textContent='';$('rideName').textContent='Carriage stand';b.append(E('p','','“Where to? Or would you like an animal of your own?”'));
  const go=E('button','go tvwide','Choose a place on the map');go.onclick=()=>open('mapSheet');b.append(go,E('h3','','Animals'));
  for(const k of tvStock(t)){const m=tvMount(k),own=g.own.includes(k),poor=G.lum<m.cost;b.append(tvRow(m,tvSpeed(m)+(own?'':'. '+m.cost.toLocaleString('en')+' Lumens'),own?'Ride':'Buy',()=>{if(own){closeSheets();tvUp(k);return}if(G.lum<m.cost)return;G.lum-=m.cost;g.own.push(k);g.fav=k;save();tvBtn();say('The '+m.n.toLowerCase()+' is yours. Tap Ride to get on.',3400);tvShop(t);},!own&&!poor,!own&&poor))}
  {const c=round((40+LV*6)*MKI.tele[1]/5)*5,r=E('div','up tvrow'),d=E('div'),u=E('button',G.lum>=c?'go':'','Buy'),i=mkCan(ikGood('tele'),42);i.style.justifySelf='center';d.append(E('b','',MKI.tele[0]+(mkHas('tele')?' (you have '+mkHas('tele')+')':'')),E('small','',MKI.tele[2]+' '+c.toLocaleString('en')+' Lumens'));u.disabled=G.lum<c;u.setAttribute('aria-label','Buy '+MKI.tele[0]+' for '+c+' Lumens');u.onclick=()=>{if(G.lum<c)return;G.lum-=c;mkPut('tele');tvShop(t)};r.append(i,d,u);b.append(E('h3','','For the road'),r)}
  b.append(E('small','tvlum','You have '+G.lum.toLocaleString('en')+' Lumens.'));if($('rideSheet').hidden)open('rideSheet')};

/* ---------- 2. trips ---------- */
const TVBY={coach:{n:'Carriage',max:350},ship:{n:'Ship',max:6000},bell:{n:'Town bell',max:1e9}};
/* price by the kilometres really travelled */
const tvPrice=(by,km)=>by==='coach'?round(8+km*.25):by==='ship'?round(40+km*.1):round(60+14*sqrt(km));
const tvLand=(i,j)=>j>=0&&j<RH&&RS[j*RW+mod(i,RW)]>127;
/* ships may use narrow bays and river mouths, which the coarse map shows as shore, but keep to open water where they can */
const tvSea=(i,j)=>j>=0&&j<RH&&RS[j*RW+mod(i,RW)]<152;
/* the way over land or sea on the coarse map (one square is about 14 km): the shortest, going round what is in the way. Null when there is none */
const tvWay=(by,x0,y0,x1,y1)=>{const want=by==='coach',U=CELL;x1+=round((x0-x1)/WW)*WW;let a=[floor(x0/U),floor(y0/U)],z=[floor(x1/U),floor(y1/U)];const free=want?tvLand:tvSea,near=q=>{for(let r=0;r<5;r++)for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(max(abs(i),abs(j))===r&&free(q[0]+i,q[1]+j))return[q[0]+i,q[1]+j];return null};
  a=near(a);z=near(z);if(!a||!z)return null;const wide=want?14:260,i0=min(a[0],z[0])-wide,i1=max(a[0],z[0])+wide,j0=max(8,min(a[1],z[1])-(want?14:200)),j1=min(RH-30,max(a[1],z[1])+(want?14:260)),w=min(RW,i1-i0+1),h=j1-j0+1,N=w*h,D=new Float32Array(N).fill(1e9),P=new Int32Array(N).fill(-1),kx=[];for(let j=0;j<h;j++)kx.push(max(.08,cos(latOf((j0+j+.5)*U)*Math.PI/180)));
  const at=(i,j)=>(j-j0)*w+i-i0,H1=(i,j)=>{const dx=abs(i-z[0])*min(kx[j-j0],kx[z[1]-j0]),dy=j-z[1];return hypot(dx,dy)*.98},Q=[],F=[],push=(n,f)=>{let k=Q.length;Q.push(n);F.push(f);while(k){const p=k-1>>1;if(F[p]<=f)break;Q[k]=Q[p];F[k]=F[p];k=p}Q[k]=n;F[k]=f},pop=()=>{const r=Q[0],n=Q.pop(),f=F.pop(),L=Q.length;if(L){let k=0;for(;;){let c=2*k+1;if(c>=L)break;if(c+1<L&&F[c+1]<F[c])c++;if(F[c]>=f)break;Q[k]=Q[c];F[k]=F[c];k=c}Q[k]=n;F[k]=f}return r};
  const s=at(...a),e=at(...z),lim=want?1e9:5.4e2;D[s]=0;push(s,H1(...a));const done=new Uint8Array(N);while(Q.length){const n=pop();if(done[n])continue;done[n]=1;if(n===e)break;const i=n%w,j=floor(n/w);if(D[n]>lim)return null;for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++){if(!u&&!v)continue;const q=i+u,r=j+v;if(q<0||q>=w||r<0||r>=h)continue;const m=r*w+q;if(done[m]||!free(q+i0,r+j0))continue;const c=D[n]+hypot(u*kx[j],v)*(want?(RM[(r+j0)*RW+mod(q+i0,RW)]>120?1.7:1)*(RS[(r+j0)*RW+mod(q+i0,RW)]<150?2.5:1):tvLand(q+i0,r+j0)?3:1);if(c<D[m]){D[m]=c;P[m]=n;push(m,c+H1(q+i0,r+j0))}}}
  if(!done[e])return null;const L=[];for(let n=e;n>=0;n=P[n])L.push([(n%w+i0+.5)*U,(floor(n/w)+j0+.5)*U]);L.reverse();L[0]=[x0,y0];L[L.length-1]=[x1,y1];if(L.length===1)L.unshift([x0,y0]);
  for(let k=0;k<3;k++)for(let i=1;i<L.length-1;i++)L[i]=[(L[i-1][0]+L[i][0]*2+L[i+1][0])/4,(L[i-1][1]+L[i][1]*2+L[i+1][1])/4];return L};
const tvKm=L=>{let n=0;for(let i=1;i<L.length;i++)n+=kmTo(L[i-1][1],L[i-1][0],latOf(L[i][1]),lonOf(L[i][0]))||0;return n};
/* a harbour: a town of some size with open water beside it */
const tvPort=t=>{if(!t||t.size<2&&!fstCap(t))return false;const i=floor(t.x/CELL),j=floor(t.y/CELL),r=t.size>5?4:2;for(let v=-r;v<=r;v++)for(let u=-r;u<=r;u++)if(!tvLand(i+u,j+v))return true;return false};
/* every way to a place from the town the hero stands in: [by, km, price, way] or [by, why not] */
const tvWays=p=>{const from=here&&here.e<20?here.t:null,out=[];if(!from||dn||hero.fly||cfg.mode!=='earth')return null;const km=kmTo(hero.y,hero.x,latOf(p.y),lonOf(p.x)),t=p.t;if(t&&t.i===from.i)return[];
  const add=(by,L)=>{const k=max(1,round(tvKm(L)));if(k<=TVBY[by].max*1.6)out.push({by,km:k,cost:tvPrice(by,k),L})};
  if(km<=TVBY.coach.max){const L=tvWay('coach',hero.x,hero.y,p.x,p.y);if(L)add('coach',L)}
  if(t&&tvPort(t)&&tvPort(from)&&km<=TVBY.ship.max&&km>15){const L=tvWay('ship',hero.x,hero.y,p.x,p.y);if(L)add('ship',L)}
  if(t&&G.seen[t.i]&&!cmParcel()){const x=p.x+round((hero.x-p.x)/WW)*WW;add('bell',[[hero.x,hero.y],[x,p.y]])}return out};
const tvPick=()=>{const b=$('tvWays');b.textContent='';b.hidden=true;$('pickFly').hidden=cfg.mode!=='earth'||!tvWings();if(!pick||cfg.mode!=='earth'||hero.fly)return;const p={...pick},n=mkHas('tele');if(n&&p.t&&G.seen[p.t.i]&&!(here&&!dn&&here.e<20&&here.t.i===p.t.i)){b.hidden=false;const e=E('button','tvway');e.append(E('b','','Scroll'),E('small','','You have '+n));e.setAttribute('aria-label','Teleport scroll to '+p.name+', you have '+n);e.onclick=()=>tvRead(p.t);b.append(e)}if(dn)return;b.hidden=false;const W=tvWays(p);if(!W){b.append(E('small','','Go to a town to take a carriage, a ship or the bell.'));return}
  for(const w of W){const e=E('button','tvway'),n=E('b','',TVBY[w.by].n),s=E('small','',w.cost.toLocaleString('en')+' Lumens');e.append(n,s);e.disabled=G.lum<w.cost;e.setAttribute('aria-label',TVBY[w.by].n+' to '+p.name+', '+w.cost+' Lumens');e.onclick=()=>tvGo(w,p);b.append(e)}
  if(!W.length&&!(p.t&&here&&p.t.i===here.t.i))b.append(E('small','','No carriage or ship goes there from here. The bell only reaches towns you have visited.'));else if(W.length&&W.every(w=>G.lum<w.cost))b.append(E('small','','You have '+G.lum.toLocaleString('en')+' Lumens.'))};
/* the teleport scroll (the owner, 30 Dec 2026): from anywhere, dungeons too, to any town already visited. It is read for a moment, and a blow stops that; only a scroll that worked is gone */
let tvTele=null;
const tvTeleWhy=()=>!mkHas('tele')?'You have none left.':cmParcel()?'Not with a parcel of the guild. The seal would break.':hero.fly||tvTrip?'Not in the air.':cfg.mode!=='earth'||dn&&dn.seal?'The scroll stays dark here.':tvWar()||time-foughtAt<3?'Not in a fight.':'';
const tvTowns=()=>PLACES.filter(p=>G.seen[p.i]&&!(here&&!dn&&here.e<20&&here.t.i===p.i)).map(p=>[kmTo(...(dn?[dn.back[1],dn.back[0]]:[hero.y,hero.x]),p.lat,p.lon)||0,p]).sort((a,b)=>a[0]-b[0]);
const tvRead=t=>{const w=tvTeleWhy();if(w){say(w,2400);return false}if(!G.seen[t.i]||tvTele)return false;pick=null;closeSheets();tvOff();tvTele={t:0,p:settle(t)};fx.push({k:'column',x:hero.x,y:hero.y,t:0,l:1.2,c:['#ffffff','#8fe4ff']});say('You read the name of '+t.name+' aloud.',1600);return true};
/* used from the satchel: the towns to choose from, the nearest first */
const tvScroll=()=>{const w=tvTeleWhy();if(w)return w;const l=tvTowns();if(!l.length)return'You have not visited another town yet.';const b=$('rideBox');b.textContent='';$('rideName').textContent='Teleport scroll';b.append(E('p','','Which town do you want to go to?'));
  if(!dn){const m=E('button','tvwide','Choose on the map');m.onclick=()=>open('mapSheet');b.append(m)}
  for(const[km,p]of l.slice(0,40)){const r=E('div','up tvto'),d=E('div'),g=E('button','go','Go');d.append(E('b','',p.name),E('small','',p.country+', '+round(km).toLocaleString('en')+' km'));g.setAttribute('aria-label','Go to '+p.name);g.onclick=()=>tvRead(p);r.append(d,g);b.append(r)}
  if($('rideSheet').hidden)open('rideSheet');return''};
const tvTeleStep=dt=>{const q=tvTele;if(!q)return;if(hero.flash>.2||hero.act||hero.fly||G.hp<=0){tvTele=null;if(G.hp>0)say('You were interrupted. The scroll is still whole.',2600);return}q.t+=dt;q.n=(q.n||0)+dt*40;while(q.n>1){q.n--;const a=random()*TAU;parts.push({x:hero.x+cos(a)*13,y:hero.y+sin(a)*6,z:0,vx:0,vy:0,vz:26,g:0,t:0,l:.6,c:random()<.5?'#8fe4ff':'#ffffff',s:1})}
  if(q.t<1.1)return;tvTele=null;mkPut('tele',-1);const p=q.p;if(dn)dnLeave();arrive(p.x,p.y+30);fx.push({k:'dnfade',x:hero.x,y:hero.y,t:0,l:.6},{k:'column',x:hero.x,y:hero.y,t:0,l:1,c:['#ffffff','#8fe4ff']});if(G.stop&&G.stop.name===p.name)G.stop=null;say('You are in '+p.name+'. The scroll crumbles.',3000);save()};
/* on the way. s: pixels covered, len: of the whole way, T: seconds it takes */
let tvTrip=null;
const tvGo=(w,p)=>{if(G.lum<w.cost||tvTrip||hero.fly||dn)return false;if(tvWar()){closeSheets();say('Not in the middle of a fight.');return false}tvOff();G.lum-=w.cost;G.trips++;const C=[0];for(let i=1;i<w.L.length;i++)C.push(C[i-1]+hypot(w.L[i][0]-w.L[i-1][0],w.L[i][1]-w.L[i-1][1]));
  pick=null;closeSheets();tvTrip={by:w.by,L:w.L,C,len:C.at(-1),t:0,T:w.by==='bell'?5:clamp(6+sqrt(w.km)*.22,7,18),x:p.x,y:p.y,name:p.name,ph:0,dir:2,flip:1};takeOff(true);auto=false;say({coach:'The driver clicks his tongue, and off you go.',ship:'The sails fill. '+p.name+' is ahead.',bell:'The bell rings. The bell of '+p.name+' answers.'}[w.by],3000);save();ui();return true};
const tvAt=(q,s)=>{let i=1;while(i<q.C.length-1&&q.C[i]<s)i++;const a=q.C[i-1],k=clamp((s-a)/max(1e-6,q.C[i]-a),0,1),A=q.L[i-1],B=q.L[i];return[A[0]+(B[0]-A[0])*k,A[1]+(B[1]-A[1])*k]};
const tvTripStep=dt=>{const q=tvTrip,h=hero;q.t+=dt;const u=clamp(q.t/q.T,0,1),e=u<.12?u*u/.24/.94:(u-.06)/.94,s=q.len*min(1,e),[x,y]=tvAt(q,s),a=tvAt(q,min(q.len,s+q.len*.02+300)),dx=a[0]-x,dy=a[1]-y;h.vx=(x-h.x)/(dt||1);h.vy=(y-h.y)/(dt||1);h.x=x;h.y=y;
  sky=min(1,sky+dt*3);cam.x=h.x;cam.y=h.y-6;if(abs(dx)+abs(dy)>1){q.at??=0;const v=anDir(q.v3||0,dx,dy);if(v!==q.v3&&q.t-q.at>.5||q.v3===undefined){q.v3=v;q.at=q.t}if(abs(dx)>abs(dy)*.25)q.flip=dx<0?-1:1;const l=hypot(dx,dy);h.dx=dx/l;h.dy=dy/l;h.dir=[2,0,1][q.v3];h.flip=q.flip}
  q.ph+=dt;h.moving=true;h.wade=false;if(u>=1){tvTrip=null;h.vx=h.vy=0;sky=0;arrive(q.x,q.y);if(G.stop&&G.stop.name===q.name)G.stop=null;fx.push({k:'dnfade',x:hero.x,y:hero.y,t:0,l:.7});say('You arrive at '+q.name+'.',3000);save()}};
/* getting off early: ashore, or into the hero's own boat when that is the sea */
const tvLeave=()=>{const q=tvTrip;if(!q)return;tvTrip=null;sky=0;hero.vx=hero.vy=0;const wet=height(hero.x,hero.y)<cfg.sea-WADE;if(wet){const x=hero.x,y=hero.y;hero.fly=false;stock();hero.x=x;hero.y=y;hero.boat=true;cam.x=x;cam.y=y-6;ui()}else arrive(hero.x,hero.y);fx.push({k:'dnfade',x:hero.x,y:hero.y,t:0,l:.7});say(q.by==='ship'&&wet?'You take the small boat from here.':'You get off here.');save()};
const tvTeam=cv(132,100);
const tvTripDraw=()=>{const q=tvTrip,h=hero,v=[1,0,2][q.v3||0],[c,g]=tvTeam,b=cfg.calm?0:round(sin(q.ph*(q.by==='ship'?2.4:13))*(q.by==='ship'?1.2:.5)),fl=v===1&&q.flip<0;g.clearRect(0,0,132,100);
  if(q.by==='coach'){const i=mod(floor(q.ph*18),8),m=tvMount('horse'),d={...m.d,rug:''},w=tvCoach(v,cfg.calm?0:mod(floor(q.ph*14),4)),s=tvSpr('coachhorse',d,v,i);shade(SH.l,h.x-(v===1?(fl?-20:20):0),h.y,.3);if(v===1)shade(SH.l,h.x+(fl?-22:22),h.y,.3);
    if(v===2)g.drawImage(s.c,66-s.ox,72-s.oy);const x=v===1?8:34,y=v===0?18:v===2?34:32;g.drawImage(w[0],x,y+b);g.drawImage(tvRider(h,v,'bench','body',0),v===1?x-2:x+8,y+b-3);g.drawImage(w[1],x,y+b);if(v===0)g.drawImage(s.c,66-s.ox,92-s.oy);if(v===1)g.drawImage(s.c,88-s.ox,85-s.oy);tvPut({c,ox:66,oy:v===1?85:84},h.x,h.y+2,fl)}
  else if(q.by==='ship'){const w=tvShip(v);shade(SH.l,h.x,h.y+2,.25);const o={dir:tvView({dir:v===1?2:v===2?1:0})===1?2:v===2?1:0,flip:1,vx:0,vy:0,ph:0,moving:false,wade:false,still:q.ph,act:null,flash:0,x:h.x,look:ctMe()};g.drawImage(w[0],18,2);hrCompose(o);g.drawImage(hc,v===1?52:42,v===1?34:33);g.drawImage(w[1],18,2);tvPut({c,ox:66,oy:86},h.x,h.y+b,fl);if(!cfg.calm)for(let i=0;i<8;i++){const k=mod(q.ph*1.4+i/8,1),a=v===1?(fl?1:-1)*(30+k*22):(i%2?1:-1)*(10+k*12);dot(h.x+a,h.y+b+(v===2?k*14:v===0?-k*10:(i%3)*2-2),k<.5?2:1,'#eafcf8')}}
  else{const o={dir:0,flip:1,vx:0,vy:0,ph:0,moving:false,wade:false,still:.1,act:null,flash:0,x:h.x,look:ctMe()};ctx.globalAlpha=.35;ctx.fillStyle='#ffe9a8';ctx.fillRect(X(h.x-11),0,22*K,Y(h.y));ctx.globalAlpha=1;for(let i=0;i<3;i++){const k=mod(q.ph*.7+i/3,1);ctx.globalAlpha=1-k;oval(h.x,h.y-1,10+k*30,5+k*14,'#ffe27a',2,60)}ctx.globalAlpha=1;hrCompose(o);spr(hc,h.x-24,h.y-41+b)}};
/* the rainbow road under Pegadog's hooves (the owner, 30 Dec 2026: old design, pink hooves, a rainbow with faded edges that it runs over).
   It begins a little ahead of the hooves, lies flat under the body, and then bends after the way it flies, longer with speed. Painted pixel by pixel:
   the colours melt into each other, and the sides and both ends fade away, so no edge shows on any ground */
const TVBOW=['#ff6b7a','#ffa95e','#ffe27a','#8ae07a','#6fc4ff','#c39bff'],tvBowRGB=TVBOW.map(rgb),TVBN=256,[tvBowC,tvBowG]=cv(TVBN,TVBN);let tvBowL=44,tvBowT=0;
const tvBow=(x,y,v,dx,dy,len)=>{const N=TVBN,m=N>>1,im=tvBowG.createImageData(N,N),D=im.data,side=v===1,s=side?(dx<0?-1:1):v===0?1:-1,W=side?6.5:9.5,ahead=side?24:v===0?13:20,flat=side?18:8,sl=clamp(side?dy/max(.35,abs(dx)):dx/max(.35,abs(dy)),-1.1,1.1),t=cfg.calm?0:time*6,L=min(len+ahead,m+ahead-4);
  for(let q=0;q<L;q++){const l=q-ahead,b=max(0,l-flat),far=b/max(1,L-ahead-flat),c=-sl*b*b/(b+14)+(cfg.calm?0:sin(t-l*.09)*2.6*min(1,b/26)),end=min(1,q/(ahead*.62)),A0=end*end*(3-2*end)*(1-far)*(1-far*.3),w=W*(1-far*.2),i0=m-s*l;if(A0<=.01)continue;for(let o=-ceil2(w);o<=ceil2(w);o++){const e=1-abs(o)/w;if(e<=0)continue;const k0=min(1,e*2.3),A=k0*k0*(3-2*k0)*A0*.95,u=round(m+c)+o,i=side?i0:u,j=side?u:i0;if(i<0||j<0||i>=N||j>=N)continue;const z=clamp((o/w+.84)/1.68,0,1)*5,n=min(4,floor(z)),f=z-n,P=tvBowRGB[n],Q=tvBowRGB[n+1],p=(j*N+i)*4;D[p]=P[0]+(Q[0]-P[0])*f;D[p+1]=P[1]+(Q[1]-P[1])*f;D[p+2]=P[2]+(Q[2]-P[2])*f;D[p+3]=A*255}}
  tvBowG.putImageData(im,0,0);ctx.drawImage(tvBowC,X(round(x))-m*K,Y(round(y))-m*K,N*K,N*K)};
/* sparks that jump up from the road where the hooves come down */
const tvBowSpark=(x,y,v,s,ph)=>{if(cfg.calm)return;for(let i=0;i<7;i++){const k=mod(ph*1.3+i/7,1),a=H(i,floor(ph*1.3+i/7),3301),px=v===1?s*(16-a*34-k*16):(a-.5)*20,py=v===1?(H(i,floor(ph*1.3+i/7),3302)-.5)*6:(v===0?-1:1)*k*12;ctx.globalAlpha=(1-k)*.95;dot(x+px,y+py-sin(k*Math.PI)*7,k<.5?2:1,i%3?TVBOW[floor(a*6)%6]:'#ffffff')}ctx.globalAlpha=1};
/* Pegadog in the air, seen from three sides, with the hero on the back. The hooves stay on the road, so only the gallop itself moves the body */
const tvDogFly=()=>{const h=hero,sp=hypot(h.vx,h.vy),v=sp<8?1:[1,0,2][anDir(0,h.dx,h.dy)],z=26,go=sp>=8,s=tvStack('pegadog',TVDOG,v,go?mod(floor((h.ph||0)*1.15),8):mod(floor((h.ph||0)*.45),8),h),d=clamp(time-tvBowT,0,.1);tvBowT=time;tvBowL+=((go?clamp(56+sp*.1,56,118):22)-tvBowL)*ease(3,d);const l=hypot(h.dx,h.dy)||1,fl=h.flip<0,dx=go?h.dx/l:fl?-1:1,dy=go?h.dy/l:0;
  shade(SH.l,h.x,h.y,.22);tvBow(h.x,h.y-z-(v===1?2:1),v,v===1?(fl?-abs(dx):abs(dx)):dx,dy,tvBowL);tvPut(s,h.x,h.y-z,v===1&&fl);if(go)tvBowSpark(h.x,h.y-z-1,v,fl?-1:1,time)};

/* ---------- 3. Pegadog ---------- */
const TVDOGM={id:'pegadog',name:'Pegadog',area:'boss',tier:5,hp:900,atk:14,def:13,weak:['dark','bow','earth'],fl:'c',land:'FR',shape:'beast',box:[0,0,66,58],own:1,only:0,lore:'The great flyer of the Fairy Forest. A child chose the name, long ago, and Pegadog was so proud of it that nobody ever dared to laugh.',fly:false,sz:6,z:.8};
MONS.pegadog=TVDOGM;MOS.pegadog={...TVDOG,id:'pegadog'};MOWIDE.pegadog=MOWIDE.pegasus;SHIELDS.pegadog=5;DCMON.pegadog=TVDOGM.lore;
FOESK.pegadog=[['Come and Catch Me','charge','wind',.9],['Falling Star','slam','',1.2],['Wing Storm','fan','wind',.7],['Play Thunder','field','thunder',.8]].map(a=>({name:a[0],form:a[1],el:a[2],pow:a[3]}));
PW.pegadog=[['rain','Thunder on a Clear Day',{n:7,r:17,gap:.34,mul:.7,el:'thunder'}],['blink','Now You See Me',{}]];
const tvWings=()=>!!G.cards.pegadog;
/* worn down, Pegadog sits and waits for a card. Called before a monster falls: true if it stays */
const tvTame=s=>{if(s.m.id!=='pegadog'||s.mir)return false;s.hp=max(1,ceil2(s.mhp*.03));if(!s.tvSit){s.tvSit=true;s.mad=true;s.reel=time+1e6;s.wind=0;s.rain=null;s.under=null;s.kx=s.ky=0;shots=shots.filter(q=>q.s!==s);zones=[];say('Pegadog sits down and looks at you. Hold out a card.',4200)}return true};
const tvWon=()=>{const g=tvG();g.q=4;g.f=[];if(!G.team.some(t=>t.id==='pegadog'))buildMates();ui();setTimeout(()=>{if(tvWings())say('Pegadog will carry you now. Open the map and tap Fly.',5200)},3200)};
/* where the story happens */
const tvForest=()=>tvForest.w??=(()=>{const w=WLF.find(w=>w.name==='The Fairy Forest');return{x:w.x0,y:w.y0}})();
const TVMARK=[['The Painted Cave','The Painted Cave'],['The Falcon’s Rest','The Falcon\'s Rest'],['The Marble Hill','The Marble Hill']],tvMark=i=>{const n=TVMARK[i],w=WLF.find(w=>w.name===n[0]||w.name===n[1]);return{x:w.x0,y:w.y0,name:n[0]}};
const tvFays={},tvNear=(x,y,r)=>{let dx=x-hero.x;dx-=round(dx/WW)*WW;return hypot(dx,y-hero.y)<r?hero.x+dx:null};
/* a free spot near a point, once that piece of the map is there; kept */
const tvSpot=(k,x,y)=>{if(tvFays[k])return tvFays[k];for(let i=0;i<90;i++){const a=1.2+i*2.4,r=i*1.6,u=round(x+cos(a)*r),v=round(y+sin(a)*r*.8);if(!bnThere(u,v))return null;if(nlFree(u,v)&&nlFree(u,v+6))return tvFays[k]=[u-x,v-y]}return null};
let tvFay=null,tvFeathers=[];
const tvWild=()=>{tvFay=null;tvFeathers=[];if(dn||hero.fly||cfg.mode!=='earth')return;const F=tvForest(),g=tvG(),x=tvNear(F.x,F.y,520);
  if(x!==null){const p=tvSpot('fay',x+8,F.y+92);if(p)tvFay={kind:'tvFay',x:x+8+p[0],y:F.y+92+p[1],name:'Nolwenn'};if(g.q===1)[[-94,74],[88,80],[34,136]].forEach(([a,b],i)=>{if(g.f.includes(i))return;const p=tvSpot('f'+i,x+a,F.y+b);if(p)tvFeathers.push({i,x:x+a+p[0],y:F.y+b+p[1]})})}
  if(g.q===2)for(let i=0;i<3;i++){if(g.f.includes(i))continue;const m=tvMark(i),u=tvNear(m.x,m.y,420);if(u===null)continue;const p=tvSpot('m'+i,u+10,m.y+52);if(p)tvFeathers.push({i,x:u+10+p[0],y:m.y+52+p[1]})}};
const tvWildList=list=>{if(dn||hero.fly)return;for(const f of tvFeathers)list.push({y:f.y,d:()=>{const b=cfg.calm?0:sin(time*2+f.i)*2;ctx.globalAlpha=.22;ctx.fillStyle='#fff3c0';ctx.beginPath();ctx.arc(X(f.x),Y(f.y-9+b),11*K,0,TAU);ctx.fill();ctx.globalAlpha=1;shade(SH.s,f.x,f.y,.25);spr(tvQuill(),f.x-7,f.y-19+b);if(!cfg.calm&&random()<.08)parts.push({x:f.x+random()*14-7,y:f.y,z:6+random()*10,vx:0,vy:0,vz:6,g:0,t:0,l:.7,c:'#fff3c0',s:1})}});
  if(tvFay){const o=tvFay;list.push({y:o.y,d:()=>tvSized(o.x,o.y,()=>{const s=tvFayArt(),z=3+(cfg.calm?0:sin(time*2.2)*1.6);shade(SH.s,o.x,o.y,.25);tvPut(s,o.x,o.y-z,hero.x<o.x)})})}};
const tvQuill=()=>tvQuill.c??=tvPix(16,20,(P,R)=>{for(let i=0;i<15;i++){const x=12-round(i*.62),w=i<3?1:i<11?3:1;for(let q=-w;q<=w;q++)if(x+q>0&&x+q<15)P(x+q,2+i,q===0?'#b9a6e6':q<0?'#ffffff':'#dfe4f8')}P(3,17,'#b9a6e6')});
const TVFAY={t:'Fe',f:'P',look:{skin:'#fbe4d4',hair:'long',fringe:'swept',haircol:'#8ad0a0',eyes:'#6a4ab8',outfit:'dress',cloth:'#f4eefc',trim:'#b9a6e6',extras:['elf','flower']},low:['float'],wing:['fly','#cdbdf4','#ffffff'],eye:['kind'],H:30},tvFayArt=()=>{const i=cfg.calm?0:mod(floor(time*8),4);return(tvFayArt.m??={})[i]??=mfDraw('tvfay',TVFAY,'idle',i/4,1,{})};
const tvFayLook=()=>tvFayLook.l??=ctLook({skin:'#fbe4d4',hair:'long',fringe:'swept',haircol:'#8ad0a0',eyes:'#6a4ab8',outfit:'dress',cloth:'#f4eefc',trim:'#b9a6e6',extras:['elf','flower']},'tv-nolwenn');
const tvStop=()=>{const g=tvG();if(g.q===2){const i=[0,1,2].find(i=>!g.f.includes(i));if(i===undefined){const F=tvForest();G.stop={name:'The Fairy Forest',x:F.x,y:F.y+60}}else{const m=tvMark(i);G.stop={name:m.name,x:m.x,y:m.y+52}}}};
const tvFind=f=>{const g=tvG();g.f.push(f.i);tvFeathers=tvFeathers.filter(q=>q!==f);puff(f.x,f.y-8,14,'#ffffff',40,40);fx.push({k:'ringfx',x:f.x,y:f.y,t:0,l:.5,c:'#e4dcff'});const n=g.f.length;if(g.q===1)say(n<3?'A white feather, still warm. '+n+' of 3.':'Three feathers. Bring them to Nolwenn.',3400);else{tvStop();say((n<3?'Pegadog slept here. The next place is on your map.':'That was the last one. Go back to the Fairy Forest.'),3800);if(n<3)gain(0,bdSum(4))}save()};
/* the talks. All lines are for the text chat to check (claude/driftward-travel-lines.md) */
const TVSAY={early:['Oh! You can see me. Most people look straight through me. I’m Nolwenn. I look after the one who sleeps above these trees.',[['Who sleeps up there?','Pegadog. White as milk, with wings like half the sky. And don’t laugh at the name. A child chose it, long ago, and Pegadog was so proud.']],'But you’re not ready for the wind up there. It would blow you away like a leaf. Come back when you’re strong enough to cross the Rime Line and live.'],
 late:['There you are. Even the wind steps around you now. Good, because I need somebody like that.',[['What happened?','Pegadog hasn’t come down to me since the war began. It’s been over since last winter, but nobody has gone up there to say so. I leave the lamp on every night.']],'But now three white feathers have fallen in this forest. Please find them, and bring them to me. A feather can tell me how Pegadog is.'],
 seek:['Look between the trees. They shine a little, even by day.'],
 found:['Still warm! Then Pegadog is well, only shy. And look at the dust on them. Red paint. Dry grass. White marble.',[['What does that mean?','The dust comes from the places where Pegadog sleeps. A cave with painted walls, a hill where a great falcon once landed, and a white temple above the sea.']],'Go to all three, and look for a feather in each. It’s a long way, so take a carriage or a ship. The first place is on your map.'],
 trail:['Still on the trail? Ask for a carriage in any town. And look up now and then.'],
 back:['All three! Then Pegadog has seen you too. Nobody follows a trail that long without being followed back.',[['So what do we do now?','Now I whistle. Pegadog plays rough with the ones it likes: wind, thunder, everything at once. So play rough, too. When Pegadog sits down, hold out a card.']],'Are you ready?'],
 again:['Pegadog is still up there, wagging that silly tail. Shall I whistle once more?'],
 done:['Look at you two. Fly high, and come down for supper. Both of you.']};
const tvTalk=()=>{const o={look:tvFayLook(),name:'Nolwenn',id:'nolwenn'},g=tvG();nlWith=o;bdPic(o);$('talkName').textContent=o.name;$('talkKind').textContent='Keeper of the Fairy Forest';for(const k of['talkJob','talkJoin','talkMore'])$(k).hidden=true;
  const go=[['Whistle for Pegadog.',()=>{closeSheets();tvCall()},1],['Give me a moment.',closeSheets]],end=(t,l)=>bdSay(t,l,o),run=(k,l,f)=>{const[a,ask,z]=TVSAY[k];if(!ask){end(a,l);return}bdSay(a,ask.map(([q,r])=>[q,()=>bdSay(r,[['Go on.',()=>{f?.();end(z,l)}]],o)]),o)},bye=[['Goodbye.',closeSheets]];
  if(g.q===4||tvWings())run('done',bye);else if(LV<60&&g.q===0)run('early',[['I will.',closeSheets]]);else if(g.q===0)run('late',[['I’ll find them.',closeSheets,1]],()=>{g.q=1;g.f=[];tvWild();save()});else if(g.q===1&&g.f.length<3)run('seek',bye);
  else if(g.q===1)run('found',[['I’m on my way.',closeSheets,1]],()=>{g.q=2;g.f=[];tvStop();gain(xpPart(.4),bdSum(6));save()});else if(g.q===2&&g.f.length<3){tvStop();run('trail',[['I will.',closeSheets]])}else if(g.q===2)run('back',go,()=>{g.q=3;save()});else run('again',go);open('talkSheet')};
const tvCall=()=>{if(tvG().q!==3||foes.some(s=>s.m.id==='pegadog'&&!s.gone&&s.hp>0))return null;foes=[];tvOff();const a=tvFay||hero;let x=hero.x+70,y=hero.y-10;for(let i=0;i<60;i++){const q=i*2.4,r=64+i*.8,u=hero.x+cos(q)*r,v=hero.y+sin(q)*r*.7;if(bnThere(u,v)&&nlFree(u,v)){x=u;y=v;break}}
  const s=addFoe(MONS.pegadog,x,y,max(60,LV),{shiny:false});s.lead=1;s.mad=true;s.cd=1.6;s.face=x<hero.x?1:-1;fx.push({k:'column',x,y,t:0,l:1,c:['#ffffff','#cdbdf4']});puff(x,y,26,'#ffffff',70,60);if(!cfg.calm)cam.shake=3;say('Pegadog comes down like a falling star!',3200);return s};
/* the story in the list of stories (hero screen) */
const tvPanel=x=>{const g=tvG();if(!g.q||g.q>3)return;const r=E('div','up'),d=E('div'),t=g.q===1?'Find white feathers in the Fairy Forest ('+g.f.length+'/3)':g.q===2&&g.f.length<3?'Go where Pegadog slept: '+TVMARK.filter((m,i)=>!g.f.includes(i)).map(m=>m[0]).join(', '):'Go back to Nolwenn in the Fairy Forest';d.append(E('b','','The One Above the Trees'),E('small','',t));r.append(d);const u=E('button','go','Show the way');u.onclick=()=>{const F=tvForest();if(g.q===2)tvStop();else G.stop={name:'The Fairy Forest',x:F.x,y:F.y+60};closeSheets();say('Destination set: '+G.stop.name+'. Follow the arrow.',3400);save()};r.append(u);x.append(r)};

/* ---------- joined to the game ---------- */
let tvT=0;
const tvStep=dt=>{tvTeleStep(dt);cmStep(dt);for(const f of foes)if(f.m.id==='pegadog'&&!f.gone&&f.spd>14&&!cfg.calm){f.bow=(f.bow||0)+dt*40;while(f.bow>1){f.bow--;const c=floor(random()*6);parts.push({x:f.x+random()*16-8,y:f.y+c*.8-2,z:0,vx:0,vy:0,vz:3,g:0,t:0,l:.7,c:TVBOW[c],s:2})}}tvRideStep(dt);if(hero.boat&&hero.moving)hero.rowP=(hero.rowP||0)+dt*min(7,hypot(hero.vx,hero.vy)*.055);if(hero.ride)tvWarm();for(const f of tvFeathers)if(hypot(f.x-hero.x,f.y-hero.y)<13){tvFind(f);break}};
const tvSlow=()=>{tvFindStand();tvWild();tvBtn()};
const tvHere=()=>{if(dn||hero.fly||hero.boat||hero.ride)return null;if(tvFay&&hypot(tvFay.x-hero.x,tvFay.y-hero.y)<30&&!foes.some(s=>s.m.id==='pegadog'&&!s.gone))return tvFay;if(tvStand&&hypot(tvStand.x-6-hero.x,tvStand.y+11-hero.y)<30)return tvStand;return null};
const tvShift=o=>{if(tvStand)tvStand.x+=o;if(tvFay)tvFay.x+=o;for(const f of tvFeathers)f.x+=o;if(tvTrip)for(const p of tvTrip.L)p[0]+=o};
{const b=$('ride'),c=cvShow(tvPix(16,16,(P,R)=>{for(let i=0;i<=60;i++){const a=(.72+i/60*1.56)*Math.PI,x=cos(a),y=sin(a);for(let r=4;r<6.6;r+=.5)P(round(7.5+x*r),round(7+y*r*1.05),r>5.4?'#c8964a':'#e8c870')}for(const[x,y]of[[2,8],[13,8],[4,3],[11,3]])P(x,y,'#5a3a24')}));c.style.cssText='width:28px;height:28px;image-rendering:pixelated';c.setAttribute('aria-hidden','true');b.textContent='';b.append(c,E('span','tx','Ride'));press('ride',tvTap)}
addEventListener('keydown',e=>{if(typing(e)||e.repeat)return;if(e.key==='t')tvTap()});
tvG();tvBtn();
