'use strict';
/* The real Earth at 50 times the first map's size: one tile is about 93 m at the equator, 16 art pixels.
   Shores, rivers and roads are exact lines (geodata.js); climate and mountains are a coarse raster (art.js). Loaded before engine.js.
   Everything is looked up in small cached squares ("buckets") that hold only the lines that can matter inside them. */
const GU=9.6,GC=4800,GNX=1440,GNY=720,GB=256,GBX=27000; // art pixels per data unit; index cell; bucket size
const geo={};
const unpack=async t=>{const b=Uint8Array.from(atob(t),c=>c.charCodeAt(0));return new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer())};
const geoRead=(b,ring)=>{let i=0;const vi=()=>{let n=0,s=0,c;do{c=b[i++];n|=(c&127)<<s;s+=7}while(c>127);return n>>>0},z=()=>{const n=vi();return n>>>1^-(n&1)};
  const L=vi(),X=[],Y=[],start=new Int32Array(L+1),cls=new Uint8Array(L);let x=0,y=0;
  for(let l=0;l<L;l++){cls[l]=vi();const n=vi();start[l]=X.length;for(let k=0;k<n;k++){x+=z();y+=z();X.push(x*GU);Y.push(y*GU)}}start[L]=X.length;
  const o={L,start,cls,X:Float32Array.from(X),Y:Float32Array.from(Y),ring};o.of=new Int32Array(X.length);o.box=new Float32Array(L*4);
  for(let l=0;l<L;l++){let a=1e9,c=1e9,d=-1,e=-1;for(let k=start[l];k<start[l+1];k++){o.of[k]=l;a=Math.min(a,X[k]);c=Math.min(c,Y[k]);d=Math.max(d,X[k]);e=Math.max(e,Y[k])}o.box.set([a,c,d,e],l*4)}
  // which lines touch each index cell
  const nx=o.nx=k=>{const l=o.of[k];return k+1<start[l+1]?k+1:ring?start[l]:-1},each=f=>{for(let k=0;k<X.length;k++){const q=nx(k);if(q<0)continue;if(ring&&(X[k]<2&&X[q]<2||X[k]>GC*GNX-2&&X[q]>GC*GNX-2))continue;
    const i0=Math.floor(Math.min(X[k],X[q])/GC),i1=Math.floor(Math.max(X[k],X[q])/GC),j0=Math.floor(Math.min(Y[k],Y[q])/GC),j1=Math.floor(Math.max(Y[k],Y[q])/GC);for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)f(Math.min(GNY-1,j)*GNX+Math.min(GNX-1,i),k)}};
  const at=o.at=new Int32Array(GNX*GNY+1);each(c=>at[c+1]++);for(let c=0;c<GNX*GNY;c++)at[c+1]+=at[c];const p=at.slice(),seg=o.seg=new Int32Array(at[GNX*GNY]);each((c,k)=>seg[p[c]++]=k);return o};
const geoLoad=async()=>{const[s,r,o]=await Promise.all([GEO.shore,GEO.river,GEO.road].map(unpack));geo.shore=geoRead(s,true);geo.river=geoRead(r,false);geo.road=geoRead(o,false)};
const segD=(px,py,ax,ay,bx,by)=>{const dx=bx-ax,dy=by-ay,t=Math.max(0,Math.min(1,((px-ax)*dx+(py-ay)*dy)/(dx*dx+dy*dy||1))),x=ax+dx*t-px,y=ay+dy*t-py;return x*x+y*y};
/* calls f(k, next, xOffset) for every line piece in the index cells around a point */
const around=(o,x,y,f)=>{const ci=Math.floor(x/GC),cj=Math.floor(y/GC);for(let j=Math.max(0,cj-1);j<=Math.min(GNY-1,cj+1);j++)for(let i=ci-1;i<=ci+1;i++){const m=(i%GNX+GNX)%GNX,off=(i-m)*GC,c=j*GNX+m;for(let q=o.at[c];q<o.at[c+1];q++){const k=o.seg[q];f(k,o.nx(k),off)}}};
const SHB=new Map(),LNB=[new Map(),new Map()],HALF=GB*.7072;
const trim=(m,n)=>{if(m.size>n){let k=n>>1;for(const q of m.keys()){m.delete(q);if(!--k)break}}};
const bucketOf=(x,y)=>[Math.floor(x/GB),Math.floor(y/GB)];
/* Distance to the shore in art pixels: positive on land, negative at sea, at most SHMAX either way. */
const SHMAX=640;
const shoreD=(x,y)=>{const bi=Math.floor(x/GB),bj=Math.floor(y/GB),key=bj*GBX+bi;let b=SHB.get(key);
  if(b===undefined){const cx=(bi+.5)*GB,cy=(bj+.5)*GB,o=geo.shore,{X,Y,start,of}=o;let D=1e18;const all=[],seen=new Set();around(o,cx,cy,(k,q,off)=>{if(seen.has(k))return;seen.add(k);const d=segD(cx,cy,X[k]+off,Y[k],X[q]+off,Y[q]);all.push([d,k,q,off]);if(d<D)D=d});D=Math.sqrt(D);
    if(!all.length)b=bil(RS,x,y)>127.5?SHMAX:-SHMAX;
    else{const lim=(D+HALF*2+1)**2,nrm=(k,q)=>{const dx=X[q]-X[k],dy=Y[q]-Y[k],l=Math.hypot(dx,dy)||1;return[dy/l,-dx/l]},l=[];
      for(const[d,k,q,off]of all)if(d<=lim){const r=of[k],p=k>start[r]?k-1:start[r+1]-1,nn=o.nx(q),n=nrm(k,q),a=nrm(p,k),c=nrm(q,nn);l.push(X[k]+off,Y[k],X[q]+off,Y[q],n[0]+a[0],n[1]+a[1],n[0]+c[0],n[1]+c[1],n[0],n[1])}
      b=Float64Array.from(l);if(D>SHMAX+HALF)b=shoreIn(b,cx,cy)>0?SHMAX:-SHMAX}
    trim(SHB,6000);SHB.set(key,b)}
  return typeof b==='number'?b:shoreIn(b,x,y)};
const shoreIn=(b,x,y)=>{let D=1e18,s=1;for(let i=0;i<b.length;i+=10){const ax=b[i],ay=b[i+1],dx=b[i+2]-ax,dy=b[i+3]-ay,px=x-ax,py=y-ay,t=(px*dx+py*dy)/(dx*dx+dy*dy||1);let d,g;
    if(t<=0){d=px*px+py*py;g=px*b[i+4]+py*b[i+5]}else if(t>=1){const u=px-dx,v=py-dy;d=u*u+v*v;g=u*b[i+6]+v*b[i+7]}else{const u=px-dx*t,v=py-dy*t;d=u*u+v*v;g=u*b[i+8]+v*b[i+9]}
    if(d<D){D=d;s=g}}
  D=Math.sqrt(D);D=D>SHMAX?SHMAX:D;return s>=0?D:-D};
/* Distance to the edge of the nearest river (0) or road (1): negative on it. Far away it is 999. */
const RIVW=[95,95,78,62,50,40,32,26,22,18,15,13,13],ROADW=r=>r<=4?17:r<=6?14:r<=8?12:10;
const lineD=(w,x,y)=>{const bi=Math.floor(x/GB),bj=Math.floor(y/GB),key=bj*GBX+bi,M=LNB[w];let b=M.get(key);
  if(b===undefined){const cx=(bi+.5)*GB,cy=(bj+.5)*GB,o=w?geo.road:geo.river,l=[],seen=new Set();around(o,cx,cy,(k,q,off)=>{if(q<0||seen.has(k))return;seen.add(k);const c=o.cls[o.of[k]],h=w?ROADW(c):RIVW[c],R=HALF+h+60;if(segD(cx,cy,o.X[k]+off,o.Y[k],o.X[q]+off,o.Y[q])<R*R)l.push(o.X[k]+off,o.Y[k],o.X[q]+off,o.Y[q],h)});if(w)for(const q of linksNear(cx,cy,HALF+72))l.push(q[0],q[1],q[2],q[3],11);b=l.length?Float64Array.from(l):null;trim(M,6000);M.set(key,b)}
  if(!b)return 999;let D=999;for(let i=0;i<b.length;i+=5){const d=Math.sqrt(segD(x,y,b[i],b[i+1],b[i+2],b[i+3]))-b[i+4];if(d<D)D=d}return D};
/* land as a canvas path, for the map: sx, sy turn world positions into canvas ones */
const shorePath=(g,x0,y0,x1,y1,z,step)=>{const o=geo.shore,{X,Y,start,box}=o;g.beginPath();for(const off of[-WW,0,WW]){if(off+WW<x0||off>x1)continue;for(let l=0;l<o.L;l++){const a=l*4;if(box[a+2]+off<x0||box[a]+off>x1||box[a+3]<y0||box[a+1]>y1||Math.max(box[a+2]-box[a],box[a+3]-box[a+1])<z*.8)continue;
    let px=1e9,py=1e9,side=0,first=true,hx=0,hy=0,held=false;for(let k=start[l];k<start[l+1];k++){const x=X[k]+off,y=Y[k],s=x<x0?1:x>x1?2:y<y0?4:y>y1?8:0;
      if(s&&s===side){hx=x;hy=y;held=true;continue}if(held){g.lineTo((hx-x0)/z,(hy-y0)/z);held=false}side=s;if(!first&&!s&&Math.abs(x-px)<z*step&&Math.abs(y-py)<z*step)continue;px=x;py=y;if(first){g.moveTo((x-x0)/z,(y-y0)/z);first=false}else g.lineTo((x-x0)/z,(y-y0)/z)}if(held)g.lineTo((hx-x0)/z,(hy-y0)/z);g.closePath()}}};
const linePath=(g,w,maxC,x0,y0,x1,y1,z)=>{const o=w?geo.road:geo.river,{X,Y,start,box,cls}=o;g.beginPath();for(const off of[-WW,0,WW]){if(off+WW<x0||off>x1)continue;for(let l=0;l<o.L;l++){const a=l*4;if(cls[l]>maxC||box[a+2]+off<x0||box[a]+off>x1||box[a+3]<y0||box[a+1]>y1)continue;for(let k=start[l];k<start[l+1];k++)g[k===start[l]?'moveTo':'lineTo']((X[k]+off-x0)/z,(Y[k]-y0)/z)}}};

/* ---------- the land ---------- */
/* the data's straight pieces are bent a little, the same way for shores and rivers, so nothing looks ruled */
const bend=(x,y,out)=>{const a=noise(x/900,y/900,61),b=noise(x/900,y/900,62),c=noise(x/260,y/260,63),d=noise(x/260,y/260,64);out[0]=x+a*110+c*34;out[1]=y+b*110+d*34;return out};
const _w=[0,0],shoreAt=(x,y)=>{bend(x,y,_w);return shoreD(mod(_w[0],WW),clamp(_w[1],1,WH-1))},riverAt=(x,y)=>{bend(x,y,_w);return lineD(0,mod(_w[0],WW),clamp(_w[1],1,WH-1))};
/* roads have their own bend, long curves with small ones on top. Everything that meets a road uses it (roads.js). */
const _rw=[0,0],roadBend=(x,y)=>{_rw[0]=x+noise(x/760,y/760,65)*70+noise(x/250,y/250,79)*34;_rw[1]=y+noise(x/760,y/760,66)*70+noise(x/250,y/250,80)*34;return _rw};
/* The road data ends where a town is on the map, but towns move to dry ground (settle), and some never had a road. A town that no road reaches
   gets a link: a lane from its middle to the nearest road that can be reached over land. Kept per town; [ax, ay, bx, by] in the roads' bent space, or null. */
const LINKR=3200,LINKT=10500,lnkMemo=new Map(),roadLink=t=>{let l=lnkMemo.get(t.i);if(l===undefined){const p=settle(PLACES[t.i]);roadBend(p.x,p.y);const a=mod(_rw[0],WW),c=_rw[1],o=geo.road,C=[];l=null;around(o,a,c,(k,q,off)=>{if(q<0)return;const ax=o.X[k]+off,ay=o.Y[k],dx=o.X[q]-o.X[k],dy=o.Y[q]-o.Y[k],u=Math.max(0,Math.min(1,((a-ax)*dx+(c-ay)*dy)/(dx*dx+dy*dy||1))),x=ax+dx*u,y=ay+dy*u,d=Math.hypot(x-a,y-c);if(d<LINKR)C.push([d,x,y])});C.sort((x,y)=>x[0]-y[0]);
    if(C.length&&C[0][0]>p.rad*.45)for(let i=0;i<C.length&&i<40&&!l;i+=i<4?1:4){const[d,x,y]=C[i],n=Math.ceil(d/50);let wet=0;for(let k=1;k<n;k++)if(shoreAt(p.x+(x-a)*k/n,p.y+(y-c)*k/n)<14)wet++;if(!wet)l=[a,c,x,y]}
    /* no road near: a lane to the nearest town that was here before it, so far lands get their own net of lanes */
    if(!l&&(!C.length||C[0][0]>p.rad*.45)){const Q=townsNear(p.x,p.y,LINKT).filter(q=>q.i<p.i).map(q=>[Math.hypot(q.x-p.x,q.y-p.y),q]).sort((x,y)=>x[0]-y[0]);for(let i=0;i<Q.length&&i<3&&!l;i++){const[d,q]=Q[i],n=Math.ceil(d/60);if(d>LINKT)break;let wet=0;for(let k=1;k<n&&!wet;k++)if(shoreAt(p.x+(q.x-p.x)*k/n,p.y+(q.y-p.y)*k/n)<14)wet=1;if(!wet){roadBend(q.x,q.y);l=[a,c,a+(mod(_rw[0]-a+WW/2,WW)-WW/2),_rw[1]]}}}
    lnkMemo.set(t.i,l)}
  return l};
/* the links near a spot of the bent space, shifted to its side of the date line */
const linksNear=(x,y,R)=>{const out=[];for(const t of townsNear(x,y,LINKT+260)){const l=roadLink(t);if(!l)continue;const o=Math.round((x-l[0])/WW)*WW;if(segD(x,y,l[0]+o,l[1],l[2]+o,l[3])<R*R)out.push([l[0]+o,l[1],l[2]+o,l[3]])}return out};
/* most ground has no road anywhere near: remembered per bucket, so that height() can skip the bend there */
const NRB=new Map(),noRoad=(x,y)=>{const bi=Math.floor(mod(x,WW)/GB),bj=Math.floor(y/GB),key=bj*GBX+bi;let n=NRB.get(key);if(n===undefined){n=1;const cx=(bi+.5)*GB,cy=(bj+.5)*GB,o=geo.road,R=(HALF+260)**2;around(o,cx,cy,(k,q,off)=>{if(n&&q>=0&&segD(cx,cy,o.X[k]+off,o.Y[k],o.X[q]+off,o.Y[q])<R)n=0});if(n&&linksNear(cx,cy,HALF+260).length)n=0;trim(NRB,9000);NRB.set(key,n)}return n};
const roadAt=(x,y)=>{if(noRoad(x,y))return 999;roadBend(x,y);return lineD(1,mod(_rw[0],WW),clamp(_rw[1],1,WH-1))};
/* towns whose ground reaches this spot, cached per bucket */
const TWB=new Map();
const townsAt=(x,y)=>{const bi=Math.floor(x/GB),bj=Math.floor(y/GB),key=bj*GBX+bi;let b=TWB.get(key);if(b===undefined){b=townsNear((bi+.5)*GB,(bj+.5)*GB,HALF+60);if(!b.length)b=null;trim(TWB,6000);TWB.set(key,b)}return b};
/* how far into a town a spot is: 0 the middle, 1 the ragged edge */
const townQ=(t,x,y)=>{const u=x-t.x,v=(y-t.y)*1.12;return hypot(u,v)/t.rad*(1+noise(u/130+t.i,v/130,67)*.28)};
const townOf=(x,y)=>{const l=townsAt(x,y);if(!l)return null;let b=null,q=1;for(const t of l){const k=townQ(t,x,y);if(k<q){q=k;b=t}}return b&&{t:b,q}};
/* how far inland from the waterline of the sea or a lake, with its small bays. Below 0 is water. The same line as in heightE */
const coastAt=(x,y)=>{const s=shoreAt(x,y);return abs(s)<SHMAX?s+48*(noise(x/150,y/150,1)*.34+noise(x/58,y/58,2)*.17+noise(x/25,y/25,3)*.07):s};
const heightE=(x,y)=>{if(y<0)return-.6;if(y>DNY)return dnH(x,y);if(y>WH-CELL*4)return.9;x=mod(x,WW);bend(x,y,_w);const bx=mod(_w[0],WW),by=clamp(_w[1],1,WH-1);
  let s=shoreD(bx,by),d=s/48;if(abs(s)<SHMAX)d+=noise(x/150,y/150,1)*.34+noise(x/58,y/58,2)*.17+noise(x/25,y/25,3)*.07;
  let e=-.07+(d>0?min(d*.06,.2):max(d*.045,-.5));const sea=cfg.sea,bed=sea-.045;
  const l=townsAt(x,y),built=l&&l.some(t=>hypot(x-t.x,(y-t.y)*1.12)<t.rad*.8);
  if(d>.5){const m=bil(RM,x,y)/255;let dry=RB[floor(y/CELL)*RW+floor(x/CELL)]===4||y>WH*5/6;
    if(m>.04){const r=1-abs(noise(x/1500,y/1500,11)+noise(x/420,y/420,12)*.42+noise(x/130,y/130,68)*.2)*2.5,gap=clamp((noise(x/620,y/620,69)+.34)*4,0,1);e+=m*min(1,(d-.5)/4)*(.1+.42*r*gap)}else e+=noise(x/90,y/90,13)*.02;
    if(!built)e=mtRise(x,y,e,m,d);const vc=mtVolc(x,y),vd=vc&&mtVD(vc,x,y)<vc.R;if(vc)e=mtCone(vc,x,y,e);const hl=built?null:wlHill(x,y);if(hl)e=mtHill(hl,x,y,e);
    if(!dry&&!built&&!vd){const st=abs(noise(x/5200,y/5200,14)+noise(x/1100,y/1100,70)*.16),w=.0075;if(st<w&&e>bed){const c=1-st/w;e-=(e-bed)*min(1,c*2.6)}
      const p=noise(x/820,y/820,71);if(p>.58&&e>bed-.05)e-=(e-bed+.05)*min(1,(p-.58)*14)}}
  if(d>-1){const r=lineD(0,bx,by);if(r<16){const deep=r<-24?.05:0;const to=bed-deep;if(e>to)e-=(e-to)*min(1,(16-r)/26)}}
  if(d>.2){const r=roadAt(x,y);if(r<14){const k=min(1,(14-r)/12);e+=(clamp(e,sea+.06,.22)-e)*k}}
  // cities are level and dry at the heart, and avenues bridge rivers
  if(l)for(const t of l){const q=townQ(t,x,y);if(q<1.35){if(e>.22&&q<1.06)e+=(.22-e)*min(1,(1.06-q)*9);const u=abs(x-t.x),v=abs(y-t.y);if(hypot(u,v*1.2)<t.core+34)e=max(e,sea+.06);else if(mdPlanned(t)){const k=d>-3?mdDry(t,x,y):0;if(k)e=max(e,sea+k)}else if(q<1&&(u<18||v<16)){if(d>.9)e=max(e,sea+.06);else if(pnPier(t,x-t.x,y-t.y))e=max(e,sea+.03)}}}
  return e};
/* Climate comes from the raster, with ragged edges and pockets of a neighbouring kind so long walks keep changing. */
const POCKET=[1,0,0,7,2,6,5,1];
const biomeE=(x,y)=>{if(y>DNY)return dn?dn.b:0;const a=x+noise(x/5200,y/5200,15)*2300+noise(x/1300,y/1300,72)*620+noise(x/240,y/240,17)*90,c=y+noise(x/5200,y/5200,16)*2300+noise(x/1300,y/1300,73)*620+noise(x/240,y/240,18)*90;
  const b=RB[clamp(floor(c/CELL),0,RH-1)*RW+mod(floor(a/CELL),RW)];if(y>WH*5/6)return b;const p=noise(x/2600,y/2600,74)+noise(x/400,y/400,75)*.16;return p>(b===3||b===4?.5:.34)?POCKET[b]:b};

/* ---------- cities ---------- */
const TRAD=[84,110,160,240,390,620,940,1400,2000,2000],BX=104,BY=92;
/* the part of a town at a spot: city.js for large cities, midtown.js for medium ones, hamlet.js for small ones. 0 is outside */
const cityPart=(t,q,x,y)=>mdPlanned(t)?mdPart(t,q,x,y):bigPart(t,q,x,y);
/* the houses, lamps and so on that touch a square of ground */
const cityProps=(t,x0,y0,x1,y1,out)=>{const n=out.length;if(mdPlanned(t))mdProps(t,x0,y0,x1,y1,out);else bigProps(t,x0,y0,x1,y1,out);fdProps(t,x0,y0,x1,y1,out);for(let i=out.length-1;i>=n;i--){const p=out[i];if(p.win&&!p.wet&&!footOk(t,p)||!p.win&&p.r&&!p.wet&&townEnd(t,p.x-t.x,p.y-t.y)>0&&roadAt(p.x,p.y)<4)out.splice(i,1)}
  svPut(t,out,n,x0,y0,x1,y1);
  // a tree in front of a house or on the near side of a street would hide it: a shrub grows there instead
  for(let i=n;i<out.length;i++){const p=out[i];if(p.k!=='tree'||p.x===round(t.x)&&p.y===round(t.y))continue;const w=p.s.width*.42,hides=out.some(o=>o.win&&p.y>o.y&&p.y<o.y+p.s.height+4&&abs(o.x-p.x)<w+(o.r||8))||[14,24].some(d=>{const z=cityPart(t,min(.99,townQ(t,p.x,p.y-d)),p.x,p.y-d);return z>0&&z<4});if(hides)out[i]={k:'bush',x:p.x,y:p.y,s:flBush(biomeAt(p.x,p.y),p.x,p.y),ph:p.ph}}
  return out};
/* the foot of a building never covers water or a country road (check 18a). Country roads run in as far as a town's own streets */
/* how far a spot is past the end of a town's own streets */
const townEnd=(t,u,v)=>mdPlanned(t)?hypot(u,v)-mdPlan(t).Re:cityPlan(t).lay==='ring'?hypot(u,v)-cityPlan(t).R2-20:pnOut(cityPlan(t),u,v)-cityPlan(t).R2-20;
const footOk=(t,p)=>{for(const a of[-p.r,-p.r/2,0,p.r/2,p.r])for(const b of[0,-(p.dep||6)*.5]){const x=p.x+a*1.25,y=p.y+b+(b?0:4);if(height(x,y)<cfg.sea+.004||townEnd(t,x-t.x,y-t.y)>-6&&roadAt(x,y)<2)return false}return true};
