'use strict';
/* Six layouts for large cities (size 5 and up), so that Kyoto, Fez, Chicago and Lyon no longer share one plan (the owner, 2 Jan 2027).
   - ring:   the first plan, in city.js: a round walled old town, a boulevard and bent streets inside a round ring road
   - court:  a square wall with corner towers, streets as straight as a ruler, a broad axis from gate to gate
   - medina: a crooked wall and a web of narrow lanes where no two corners are alike
   - star:   a wall with eight bastions behind a green slope, broad streets that fan out in eight directions, curved lanes between
   - grid:   no wall. Straight streets, avenues lined with trees, whole blocks left as parks, sometimes two long diagonals
   - garden: no wall. Seven villages that grew together, each round its own square, with belts of green and footpaths between
   The land says which are likely (PNMIX), a few famous cities are fixed (PNFIX). Parts, quarters, squares and the four straight avenues are those of
   city.js, so quests, maps and shops work the same. Everything depends on the town and the spot alone; nothing here may call height().
   Loaded after city.js. Names start with pn. */
const PNMIX={SE:'garden 5,court 2,grid 2,ring 1',EA:'court 6,garden 1,grid 1,ring 1',SA:'medina 3,court 3,garden 2,star 1,ring 1',ME:'medina 6,ring 2,court 1',AF:'garden 4,medina 3,grid 1,ring 1',
  NE:'ring 3,star 3,grid 2,medina 1',WE:'ring 3,star 3,medina 2',MD:'medina 4,star 2,court 2,ring 1',AM:'grid 6,garden 1,star 1,court 1',OC:'grid 4,garden 4'};
for(const k in PNMIX)PNMIX[k]=PNMIX[k].split(',').map(s=>{const[a,b]=s.split(' ');return[a,+b]});
const PNFIX={'Lyon|France':'ring','Baghdad|Iraq':'ring','Moscow|Russia':'ring','Paris|France':'star','Vienna|Austria':'star','Copenhagen|Denmark':'star','Beijing|China':'court','Xian|China':'court','Kyoto|Japan':'court','Seoul|South Korea':'court','Turin|Italy':'court','Fez|Morocco':'medina','Marrakesh|Morocco':'medina','Cairo|Egypt':'medina','Damascus|Syria':'medina','Varanasi|India':'medina','Venice|Italy':'medina','Barcelona|Spain':'grid','New York|United States of America':'grid','Chicago|United States of America':'grid','Buenos Aires|Argentina':'grid','Manila|Philippines':'star','Canberra|Australia':'star','Singapore|Singapore':'garden'};
const pnKind=t=>{const f=PNFIX[t.name+'|'+t.country];if(f)return f;const L=PNMIX[loreRegion(t)];let q=H(t.i,7,1701)*L.reduce((s,k)=>s+k[1],0);for(const[k,w]of L){q-=w;if(q<0)return k}return'ring'};

/* ---------- shapes ---------- */
/* how far out a spot lies, measured so that the wall (pnIn) and the ring road (pnOut) each run where it is the same all the way round */
const pnWob=(u,v,s,k)=>{const a=atan2(v*1.12,u);return hypot(u,v*1.12)*(1+(sin(a*2+s)*.1+sin(a*3+s*2.3)*.06+sin(a*5+s*3.7)*.025)*k)};
const pnIn=(p,u,v)=>{if(p.lay==='court')return max(abs(u),abs(v)*1.12);if(p.lay==='medina')return pnWob(u,v,p.s1,1);if(p.lay==='star'){const a=mod(atan2(v*1.12,u)/TAU*8,1);return hypot(u,v*1.12)/(1+.2*(1-abs(a-.5)*2))}return hypot(u,v*1.12)};
const pnOut=(p,u,v)=>p.lay==='court'?max(abs(u),abs(v)*1.12):p.lay==='grid'?max(abs(u)*p.as,abs(v)*1.12/p.as):p.lay==='medina'?pnWob(u,v,p.s1+2,.8):hypot(u,v*1.12);
/* the point of a wall or ring in direction a */
const pnAt=(f,p,a,R)=>{const u=cos(a),v=sin(a)/1.12,k=R/f(p,u,v);return[u*k,v*k]};
/* for the maps: the outline of the wall or the ring road */
const pnTrace=(g,x,y,k,p,f,R)=>{g.beginPath();for(let i=0;i<64;i++){const q=pnAt(f,p,i/64*TAU,R*k);g[i?'lineTo':'moveTo'](x+q[0],y+q[1])}g.closePath()};
/* fills in a plan begun by cityPlan */
const pnSet=(t,p)=>{const R=t.rad,L=p.lay=pnKind(t),h=k=>H(t.i,k,1702);p.wall=L!=='grid'&&L!=='garden';p.pack=L==='medina'||L==='star'||L==='garden';if(L==='ring')return p;p.s1=h(1)*TAU;p.as=[.86,1,1.14][floor(h(2)*3)];p.diag=h(3)<.45;p.cells=new Map();p.blocks=new Map();
  p.R1=L==='court'?clamp(R*.27,215,470):L==='star'?clamp(R*.26,200,430):p.R1;p.R2=R*(L==='court'?.58:L==='grid'?.57:L==='medina'?.64:.7);p.r0=L==='star'?p.R1*1.2+84:0;
  const rc=L==='star'?(p.r0+p.R2)/2+20:(p.R1+58+p.R2)/2;for(const c of p.cs){const a=atan2(c.v*1.12,c.u);let u=cos(a)*rc,v=sin(a)*rc/1.12;if(L==='court'||L==='grid'){const k=rc/max(abs(u),abs(v)*1.12);u=round(u*k/BX)*BX;v=round(v*k/BY)*BY}c.u=round(u);c.v=round(v)}return p};

/* ---------- streets ---------- */
/* a web of lanes: distance to the nearest border between cells whose middles are scattered over squares sx by sy */
const pnWeb=(t,p,l,u,v,sx,sy)=>{const i=floor(u/sx),j=floor(v/sy);let A=1e9,B=1e9,a=null,b=null;for(let y=j-1;y<=j+1;y++)for(let x=i-1;x<=i+1;x++){const k=((y+512)*1024+x+512)*2+l;let c=p.cells.get(k);if(!c)p.cells.set(k,c=[(x+.14+H(t.i*131+x,y,1703+l)*.72)*sx,(y+.14+H(t.i*131+x,y,1705+l)*.72)*sy]);const d=(u-c[0])**2+(v-c[1])**2;if(d<A){B=A;b=a;A=d;a=c}else if(d<B){B=d;b=c}}return(B-A)/2/hypot(a[0]-b[0],a[1]-b[1])};
/* curved lanes round a middle and straight ones away from it. r: how far out, r0: where the first curved lane runs */
const pnFan=(t,o,u,v,r,r0,n0)=>{const m=r-r0,k=floor(m/88),f=m-k*88;if(k<0)return 4;if(f<8.5&&k||f>79.5)return 3;const n=n0*2**max(0,round(Math.log2((r0+(k+.5)*88)*TAU/n0/125))),a=mod(atan2(v,u)/TAU*n,n),i=round(a),d=abs(a-i)/n*TAU*r,z=H(t.i*131+o+k,i%n,1707);return d<8&&z<.66?3:d<5.5&&z<.9?10:4};
const pnPart=(t,p,u,v)=>{const L=p.lay,w=abs(u),h=abs(v);if(L==='court'||L==='grid'){if(max(w,h*1.2)<t.core*.94)return 1}if(w<(L==='court'?23:17)||h<15)return 2;
  const o=pnOut(p,u,v);if(o>p.R2){if(o<p.R2+(L==='court'||L==='star'?26:17))return L==='court'||L==='star'?2:3;if(!p.farm||o<p.R2+26)return 4;const a=mod(u,BX*2),b=mod(v,BY*2);return a<8||a>BX*2-8||b<7||b>BY*2-7?9:H(floor(u/BX/2),floor(v/BY/2),1210+t.i)<.62?8:4}
  const s=pnIn(p,u,v),yard=s<p.R1;
  if(!yard||L==='grid')for(const c of p.cs)if(hypot(u-c.u,(v-c.v)*1.2)<50)return 7;
  if(p.wall&&!yard){if(s<p.R1+12)return 5;if(L==='star'){if(s<p.R1+46)return 4;if(s<p.R1+74)return 2}else if(s<p.R1+(L==='court'?56:36))return L==='court'?2:3}
  if(L==='court'||L==='grid'){if(L==='grid'&&p.diag&&abs(w-h*1.12)<14&&o>t.core+60)return 2;const i=round(u/BX),j=round(v/BY),a=abs(u-i*BX),b=abs(v-j*BY),bi=floor(u/BX),bj=floor(v/BY);if(L==='grid'&&pnPark(t,p,bi,bj)){if(a<11||b<10)return i%3||a>=11?3:2;return hypot(u-(bi+.5)*BX,(v-(bj+.5)*BY)*1.1)<24||abs(abs(a-52)-abs(b-46))<4?10:4}
    if(a<12&&!(i%3)||b<11&&!(j%3))return 2;if(a<10||b<9)return 3;if(H(t.i*131+bi,bj,1708)<.35&&abs(u-(bi+.5)*BX)<5.5&&!yard)return 10;return L==='court'&&yard||L==='grid'&&o<p.R1*.8?6:4}
  if(L==='medina'){const d=yard?pnWeb(t,p,0,u,v,138,122):pnWeb(t,p,1,u,v,150,128);return d<(yard?5.4:7)?3:yard?6:4}
  const r=hypot(u,v*1.12);
  if(L==='star'){if(abs(w-h*1.12)<(yard?13:18))return 2;if(yard){const z=pnFan(t,0,u,v*1.12,r,t.core-8,8);return z===4?6:z}return pnFan(t,40,u,v*1.12,r,p.r0,8)}
  // villages that grew together
  if(r<p.R1){const z=pnFan(t,0,u,v*1.12,r,t.core-8,6);return z===4&&r<t.core+80?6:z}if(r<p.R1+56)return abs(r-p.R1-28)<8?10:4;
  let A=1e9,B=1e9,c=null;for(const q of p.cs){const d=hypot(u-q.u,(v-q.v)*1.2);if(d<A){B=A;A=d;c=q}else if(d<B)B=d}if(B-A<46)return B-A<9?10:4;return pnFan(t,c.u,u-c.u,(v-c.v)*1.2,A,42,6)};
const pnPark=(t,p,i,j)=>i>=-1&&i<=0&&j>=-1&&j<=0?false:H(t.i*131+i,j,1709)<.085;
/* green that stays green: parks, the slope before a star wall, the belts between villages */
const pnFree=(t,p,u,v)=>{if(p.lay==='grid')return pnPark(t,p,floor(u/BX),floor(v/BY));if(p.lay==='star'){const s=pnIn(p,u,v);return s>p.R1-4&&s<p.R1+50}if(p.lay!=='garden')return false;const r=hypot(u,v*1.12);if(r>p.R1-6&&r<p.R1+62)return true;if(r<p.R1)return false;const D=p.cs.map(q=>hypot(u-q.u,(v-q.v)*1.2)).sort((a,b)=>a-b);return D[1]-D[0]<50};
const pnQuarter=(p,u,v)=>{let A=1e9,k='';for(const q of p.cs){const d=hypot(u-q.u,(v-q.v)*1.2);if(d<A){A=d;k=q.k}}return k};

/* ---------- by the sea ---------- */
/* A city stops before the water: sand, then a promenade that follows the shore (pnQ deep), and only behind it walls and houses. The avenues end there;
   a wooden pier runs on into the sea. pnSea: whether a town reaches the sea at all. Distances from coastAt (geo.js) */
const pnSea=t=>t.sea??=(()=>{for(let i=0;i<36;i++)for(const k of[.3,.55,.8,1])if(shoreAt(t.x+cos(i/36*TAU)*t.rad*k,t.y+sin(i/36*TAU)*t.rad*k)<90)return true;return false})();
/* the piers: where each of the four avenues meets the water, and 64 pixels on. East, west, south, north */
const pnPiers=t=>t.pier??=!pnSea(t)||t.size<5||mdPlanned(t)?[]:[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>{for(let r=t.core;r<t.rad*.74;r+=4)if(coastAt(t.x+a*r,t.y+b*r)<0)return[24,48,64].every(k=>coastAt(t.x+a*(r+k),t.y+b*(r+k))<-4)?r:0;return 0}),
 pnPier=(t,u,v)=>{const P=pnPiers(t);if(!P.length)return false;const on=(w,r,L)=>L&&w<9&&r>L-24&&r<L+64;return on(abs(v),abs(u),P[u>0?0:1])||on(abs(u),abs(v),P[v>0?2:3])};
/* how deep the promenade is: 54. A town with little dry land has only the sand (14), so that homes keep their room */
const pnQ=t=>t.quay??=(()=>{const R=t.rad*.6;let n=0;for(let i=0;i<200;i++){const r=R*sqrt((i+.5)/200),a=i*2.4;if(shoreAt(t.x+cos(a)*r,t.y+sin(a)*r/1.12)>54)n++}return n<84?14:54})();
const pnFar=new Map(),pnShore=(t,z,x,y)=>{const a=floor(x/16),b=floor(y/16),k=b*524288+mod(a,WW/16);let f=pnFar.get(k);if(f===undefined){trim(pnFar,20000);pnFar.set(k,f=shoreAt(a*16+8,b*16+8)>120)}if(f)return z;
  const d=coastAt(x,y);if(d>pnQ(t))return z;const u=x-t.x,v=y-t.y,p=cityPlan(t),o=pnOut(p,u,v);if(pnPier(t,u,v))return 11;if(d<9)return 0;
  if(o>p.R2+17)return z===2||z===3?(d>18?z:0):d<30?0:z;return d>19?2:0};
/* where a wall meets the promenade it ends in a tower */
const pnEnds=(t,p,R)=>{if(!pnSea(t)||!p.wall)return[];const out=[],at=a=>pnAt(pnIn,p,a/180*Math.PI,R),dry=q=>coastAt(t.x+q[0],t.y+q[1])>pnQ(t)+26;let was=dry(at(0));for(let a=1;a<=360;a++){const q=at(a),d=dry(q);if(d!==was){const k=d?q:at(a-1);if(abs(k[0])>50&&abs(k[1])>46)out.push(k)}was=d}return out};
/* squares of the quarters that would stand in the water or on the promenade move along, each to the driest free spot nearest to its own */
const pnDry=(t,p)=>{if(!pnSea(t))return p;const ok=(u,v,m)=>{const x=t.x+u,y=t.y+v;return coastAt(x,y)>pnQ(t)+m&&riverAt(x,y)>m},lo=p.lay==='grid'?t.core+95:p.R1*(p.lay==='star'?1.2:1)+(p.lay==='star'?130:112),
  free=(c,u,v,m,g)=>pnOut(p,u,v)<p.R2-m+6&&abs(u)>72&&abs(v)>64&&ok(u,v,m)&&!p.cs.some(q=>q!==c&&!q.wet&&hypot(q.u-u,(q.v-v)*1.2)<g),L=p.cs.filter(c=>!ok(c.u,c.v,62));for(const c of L)c.wet=1;
  for(const c of L){if(pnQ(t)<54&&p.cs.some(q=>!q.wet))break;let b=null,bs=1e9;for(const[m,g,a]of[[62,118,lo],[54,104,lo-24]]){for(let i=0;i<72;i++)for(let r=a;r<p.R2-40;r+=14){const[u,v]=pnAt(pnIn,p,i/72*TAU,r),s=hypot(u-c.u,v-c.v);if(s<bs&&free(c,u,v,m,g)){bs=s;b=[u,v]}}if(b)break}
   if(!b)continue;c.wet=0;c.u=round(b[0]);c.v=round(b[1]);if(p.lay==='court'||p.lay==='grid'){const u=round(c.u/BX)*BX,v=round(c.v/BY)*BY;if(pnIn(p,u,v)>lo-42&&free(c,u,v,62,118)){c.u=u;c.v=v}}}
  /* a small town on a narrow shore has room for fewer squares */
  p.cs=p.cs.filter(c=>!c.wet);return p};
/* for the maps: keeps what is drawn of a town on the land. An outline of 90 spokes, each as long as the land goes */
const pnLand=(g,t,x,y,k)=>{if(!pnSea(t))return;const L=t.land??=Array.from({length:90},(_,i)=>{const c=cos(i/90*TAU),s=sin(i/90*TAU);let r=0;while(r<t.rad&&(r<t.core||coastAt(t.x+c*r,t.y+s*r)>6))r+=14;return[c*r,s*r]});g.beginPath();L.forEach(([a,b],i)=>g[i?'lineTo':'moveTo'](x+a*k,y+b*k));g.closePath();g.clip()};

/* ---------- houses ---------- */
/* where lanes are crooked or curved, houses are packed: first those whose door opens on a street, then the rest. In squares of PNM pixels, each on its own */
const PNM=150,PNSHOP=['#e0563f','#3f7fb5','#4f9a57','#e0a53a'];
/* width, floors, chimney, shop, and how full the quarter is */
const PNLOT={old:h=>[h(1)<.35?30:24,h(2)<.35?3:2,0,h(3)<.22,.96],market:h=>[h(1)<.6?30:24,2,0,h(3)<.55,.92],craft:h=>[h(1)<.5?32:28,h(2)<.5?1:2,h(4)<.55,0,.8],scholar:h=>[h(1)<.25?52:28,h(1)<.25?3:2,0,0,.72],garden:h=>[h(1)<.4?46:28,h(1)<.4?2:1,0,0,.5],temple:h=>[h(1)<.5?36:24,h(1)<.5?2:1,0,0,.62],rest:h=>[h(1)<.45?38:26,h(2)<.7?2:1,h(4)<.2,h(3)<.12,.76],harbour:h=>[h(1)<.5?40:28,h(2)<.5?1:2,0,h(3)<.1,.74]};
const PNBIT={old:['barrels','tree','well','barrels'],market:['crates','barrels','tree','hedge'],craft:['anvil','crates','barrels','tree'],scholar:['tree','bench','tree','hedge'],garden:['tree','hedge','tree','hedge'],temple:['lantern','tree','tree','hedge'],rest:['hay','barrels','tree','well'],harbour:['crates','barrels','crates','tree']};
/* one place beside the square stays free for the carriage stand (tvFindStand in voyage.js looks here first): between packed houses it found none */
const PNCAR=[66,92],pnCar=(u,v,w)=>abs(u-PNCAR[0]-12)<56+w/2&&v>PNCAR[1]-47&&v<PNCAR[1]+46;
const pnBlock=(t,p,i,j)=>{const key=i+','+j;let L=p.blocks.get(key);if(L)return L;L=[];if(p.blocks.size>160)p.blocks.clear();p.blocks.set(key,L);const U=i*PNM,V=j*PNM,h=(k,a,b=0)=>H(t.i*131+a,b,1710+k),part=(u,v)=>bigPart(t,.5,round(t.x+u),round(t.y+v)),street=z=>z===1||z===2||z===3||z===7||z===10,yard=z=>z===4||z===6;
  if(hypot(max(0,abs(U+PNM/2)-PNM/2),max(0,abs(V+PNM/2)-PNM/2)*1.12)>p.R2*1.35)return L;
  const clash=(u,v,w,g)=>L.some(o=>abs(u-o.u)<w+(o.w?o.w/2:9)+2&&abs(v-o.v)<g),kq=(u,v)=>pnIn(p,u,v)<p.R1?'old':waterNear(t.x+u,t.y+v)?'harbour':p.lay==='garden'?pnQuarter(p,u,v):quarterOf(p,u,v);
  for(let pass=0;pass<2;pass++)for(let v=V+34+floor(h(1,i,j)*5);v<=V+PNM;v+=4)for(let u=U+14+floor(h(2,i,j+pass*50)*5);u<=U+PNM-14;u+=5){if(!yard(part(u,v-4))||!pass&&!street(part(u,v+11)))continue;if(clash(u,v,12,36)||pnOut(p,u,v)>p.R2-3||pnFree(t,p,u,v))continue;
    const ci=floor(u/37),cj=floor(v/37),hk=k=>h(2+k,ci,cj),k=kq(u,v),old=k==='old';let[w,fl,sm,shop,full]=PNLOT[k](hk);if(hk(5)>(pass?old?.93:full*.86:full))continue;
    if(w>24&&(u-w/2<U||u+w/2>U+PNM||clash(u,v,w/2,37))){w=24;if(fl>2&&k!=='old')fl=2}
    const ok=w=>{const n=Math.ceil(w/6);for(let i=0;i<=n;i++)for(const b of[1,-3,-7,-12])if(!yard(part(u-w/2+w*i/n,v+b)))return false;for(const a of[-w/2+4,w/2-4]){const z=part(u+a,v-(old?25:31));if(z===1||z===2||z===3||z===7||z===5)return false}return true};if(!ok(w)){if(w===24||!ok(w=24))continue}if(pnCar(u,v,w))continue;
    const x=t.x+u,y=t.y+v;if(townQ(t,x,y)>=1)continue;const own=townOf(x,y);if(own&&own.t.i!==t.i)continue;L.push({u,v,w,fl,sm,shop:shop?PNSHOP[floor(hk(6)*4)]:null,wi:floor(hk(7)*9),ri:floor(h(20,ci>>2,cj>>2)*9+(hk(8)<.22?1:0))})}
  for(let b=0;b<5;b++)for(let a=0;a<5;a++){const A=i*5+a,B=j*5+b,u=round(U+(a+.15+h(21,A,B)*.7)*PNM/5),v=round(V+(b+.15+h(22,A,B)*.7)*PNM/5),r=h(23,A,B);if(pnCar(u,v,16)||pnOut(p,u,v)>p.R2-4||!yard(part(u,v))||!yard(part(u-8,v-3))||!yard(part(u+8,v-3))||clash(u,v,9,16)||L.some(o=>o.w&&abs(u-o.u)<o.w/2+8&&(v<o.v&&v>o.v-34||v>=o.v&&v<o.v+20)))continue;
    const free=pnFree(t,p,u,v);if(part(u,v+11)===3&&r<.3)L.push({u,v,k:'lamp'});else if(free)r<(p.lay==='star'?.2:.8)&&L.push({u,v,k:r<.55?'tree':'hedge'});else if(r<.75)L.push({u,v,k:PNBIT[kq(u,v)][floor(h(24,A,B)*4)]})}
  return L};
/* what stands along the streets and in the parks of the straight cities */
const pnExtra=(t,p,x0,y0,x1,y1,add,tree,LAMP)=>{if(p.lay!=='grid')return;const A=CITYART,part=(u,v)=>bigPart(t,.5,t.x+u,t.y+v),soft=z=>z===4||z===6;
  for(let j=floor((y0-t.y-60)/BY);j<=floor((y1-t.y+60)/BY);j++)for(let i=floor((x0-t.x-60)/BX);i<=floor((x1-t.x+60)/BX);i++){const X=i*BX,Y=j*BY,cx=X+BX/2,cy=Y+BY/2;if(pnOut(p,cx,cy)>p.R2-40)continue;
    if(pnPark(t,p,i,j)){const k=H(t.i*131+i,j,1740);if(part(cx,cy)===10)k<.4?add(A.fountain,cx,cy+6,19,{dep:14}):k<.7?add(A.statue,cx,cy+4,9,{dep:9}):add(A.hedge,cx,cy+2,11,{dep:7});for(const[a,b]of[[-34,-8],[34,-8],[-34,22],[34,22],[0,-26]])if(soft(part(cx+a,cy+b)))tree(cx+a,cy+b,0);for(const s of[-1,1])if(soft(part(cx+s*20,cy+33)))add(A.bench,cx+s*20,cy+33,7,{dep:4})}
    // trees on both sides of the avenues
    if(!(i%3))for(const s of[-1,1])for(const b of[22,70])if(soft(part(X+s*17,Y+b)))b===70&&j&1?add(LAMP,X+s*17,Y+b,3,{dep:3,lamp:1}):tree(X+s*17,Y+b,0)}};

/* ---------- walls ---------- */
/* stone of the land for the city wall: dark to light, as DPW */
const PNWALL={ME:[[84,54,44],[146,100,66],[190,142,92],[220,178,122],[242,210,160]],AF:[[72,40,34],[128,74,50],[172,108,70],[204,142,94],[230,178,128]],SA:[[78,36,38],[132,66,56],[176,94,74],[208,130,100],[234,170,136]],MD:[[92,76,68],[150,130,108],[196,178,148],[224,210,182],[246,236,212]],EA:[[40,46,62],[70,80,98],[102,114,130],[138,150,162],[182,190,196]],NE:[[66,32,38],[116,58,52],[152,82,66],[182,110,86],[212,150,120]],SE:[[62,42,40],[104,74,58],[140,106,78],[172,138,102],[204,174,136]],AM:[[80,52,44],[134,96,70],[178,136,98],[208,170,126],[234,204,164]]};

/* ---------- medium cities ---------- */
/* four more layouts for midtown.js, beside quay, high, green and fork. Each adds street pieces to a plan as the others do:
   - grid: set out with a line: straight lanes that cross at right angles, a little askew to the compass
   - web:  lanes that never run straight and often end at somebody's door
   - coil: one lane that winds round and round from the market to the fields, with footpaths cut across
   - twin: two small towns with a square each, grown together along one street */
const PNMID={SE:'twin 3,green 2,fork 1,high 1',EA:'grid 4,high 2,fork 1,green 1',SA:'web 3,high 2,twin 2,green 1',ME:'web 4,fork 2,coil 1,twin 1',AF:'coil 3,twin 3,green 1,fork 1,high 1',NE:'high 2,fork 2,green 2,coil 1,grid 1,twin 1',WE:'high 2,green 2,coil 2,web 1,fork 1,twin 1',MD:'web 3,coil 3,high 1,fork 1',AM:'grid 5,high 1,fork 1,green 1',OC:'grid 3,twin 2,green 2,high 1'};
for(const k in PNMID)PNMID[k]=PNMID[k].split(',').map(s=>{const[a,b]=s.split(' ');return[a,+b]});
const pnMidKind=(t,r)=>{const L=PNMID[loreRegion(t)];let q=r*L.reduce((s,k)=>s+k[1],0);for(const[k,w]of L){q-=w;if(q<0)return k}return'high'};
const PNMIDS={
  grid({p,R,Re,E,fill,add,curve,polar,h,big,lamps}){fill(2);const a=(h(40)-.5)*.5,c=cos(a),s=sin(a),at=(x,y)=>[x*c-y*s,x*s+y*c],X=96,Y=86,n=floor(R*.8/X),m=floor(R*.8/Y),L=(x,y)=>hypot(x*X,y*Y)<R*.86;
    for(let j=-m;j<=m;j++)for(let i=-n;i<=n;i++)for(const[a,b,k]of[[1,0,j],[0,1,i]]){if(!L(i,j)||!L(i+a,j+b))continue;if(k&&h(41,(i+40)*99+(j+40)*2+a)<.1)continue;const foot=k&&h(42,(i+40)*99+(j+40)*2+a)<.14;add([at(i*X,j*Y),at((i+a)*X,(j+b)*Y)],!k?12:foot?6:8,!k?2:foot?10:3);if(!k&&(a?abs(i+.5):abs(j+.5))>1)lamps.push(at((i+a/2)*X+(b?19:0),(j+b/2)*Y+(a?19:0)))}
    for(const e of E){const q=polar(e,Re*.74),x=q[0]*c+q[1]*s,y=q[1]*c-q[0]*s;add(curve(polar(e,Re+6),abs(x)>abs(y)?at(max(-n,min(n,round(x/X)))*X,0):at(0,max(-m,min(m,round(y/Y)))*Y),10,1+e),12,2)}},
  web({R,Re,E,fill,add,curve,polar,h,lamps}){fill(2);const S=90,n=Math.ceil(R/S),N=(i,j)=>i||j?[(i+(h(43,i*77+j)-.5)*.72)*S,(j+(h(44,i*77+j)-.5)*.72)*S/1.06]:[0,0],ok=q=>hypot(q[0],q[1]*1.08)<R*.84;
    for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++)for(const[a,b]of[[1,0],[0,1],[1,(i+j&1)?1:-1]]){const z=h(45,(i+40)*997+(j+40)*3+a*2+b),A=N(i,j),B=N(i+a,j+b);if(!ok(A)||!ok(B)||z>(a&&b?.24:.74))continue;add(curve(A,B,5,(i*31+j*7+a)%50),z<.2?6:7.5,z<.2?10:3);if(z>.6)lamps.push([(A[0]+B[0])/2,(A[1]+B[1])/2+15])}
    for(const e of E)add(curve(polar(e,Re+6),[0,0],30,1+e),11,2)},
  coil({R,Re,E,fill,add,curve,polar,h,core,lamps,trees}){fill(1);const d=h(46)<.5?-1:1,a0=h(47)*TAU,P=[],r0=core+22;let a=0;for(let r=r0;r<R*.84;){P.push(polar(a0+a*d,r*(1+noise(cos(a)*1.2,sin(a)*1.2+a*.1,1457)*.1)));const s=20/r;a+=s;r+=86*s/TAU}add(P,10,2);add(curve([0,0],P[0],4,1),10,2);
    P.forEach((q,i)=>{if(i%9===4){const k=1+19/hypot(q[0],q[1]);(i&1?trees:lamps).push([q[0]*k,q[1]*k])}});for(const e of E)add(curve(polar(e,Re+6),[0,0],14,3+e),11,2);
    const n=5+floor(h(48)*3);for(let i=0;i<n;i++){const e=(i+h(49,i)*.5)/n*TAU;add(curve(polar(e,r0+(h(50,i)<.5?0:86)),polar(e+(h(51,i)-.5)*.2,R*(.6+h(52,i)*.25)),7,20+i),6,10)}},
  twin({p,R,Re,E,fill,add,curve,polar,h,core,lamps,trees}){fill(2);const a=(h(53)<.5?0:Math.PI)+(h(54)-.5)*.9,B=polar(a,R*.56),C=[[0,0],B];p.twin=B;add(curve([0,0],B,12,1),14,2);add([[B[0]-12,B[1]],[B[0]+12,B[1]]],27,2);p.spots.push(['bench',B[0]-34,B[1]-26,7]);
    C.forEach((c,k)=>{const rr=(k?56:core+38);for(const[g,r]of[rr,rr+84].entries()){if(r>R*(k?.4:.62))break;const P=[];for(let i=0;i<=32;i++){const e=i/32*TAU,q=polar(e,r*(1+noise(cos(e)*1.3+k*5,sin(e)*1.3+g*3,1458)*.14)),x=[c[0]+q[0],c[1]+q[1]];P.push(x)}let run=[];for(const x of P){if(hypot(x[0],x[1]*1.08)<R*.86&&hypot(x[0]-C[1-k][0],x[1]-C[1-k][1])>(k?core+70:84))run.push(x);else{if(run.length>1)add(run,8,3);run=[]}}if(run.length>1)add(run,8,3)}
      const n=k?5:6;for(let i=0;i<n;i++){const e=a+(k?0:Math.PI)+(i-(n-1)/2)*.62+(h(55,i+k*9)-.5)*.2,q=polar(e,k?R*.36:R*.8),f=h(56,i+k*9)<.35;add(curve(c,[c[0]+q[0],c[1]+q[1]],10,10+i+k*9),f?6:8,f?10:3)}
      for(let i=0;i<6;i++){const q=polar(i/6*TAU+.5,rr+18);(i&1?trees:lamps).push([c[0]+q[0],c[1]+q[1]])}});
    for(const e of E){const q=polar(e,Re+6),c=hypot(q[0]-B[0],q[1]-B[1])<hypot(q[0],q[1])?B:[0,0];add(curve(q,c,16,3+e),12,2)}}};
