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
  if(b===undefined){const cx=(bi+.5)*GB,cy=(bj+.5)*GB,o=w?geo.road:geo.river,l=[],seen=new Set();around(o,cx,cy,(k,q,off)=>{if(q<0||seen.has(k))return;seen.add(k);const c=o.cls[o.of[k]],h=w?ROADW(c):RIVW[c],R=HALF+h+60;if(segD(cx,cy,o.X[k]+off,o.Y[k],o.X[q]+off,o.Y[q])<R*R)l.push(o.X[k]+off,o.Y[k],o.X[q]+off,o.Y[q],h)});b=l.length?Float64Array.from(l):null;trim(M,6000);M.set(key,b)}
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
/* most ground has no road anywhere near: remembered per bucket, so that height() can skip the bend there */
const NRB=new Map(),noRoad=(x,y)=>{const bi=Math.floor(mod(x,WW)/GB),bj=Math.floor(y/GB),key=bj*GBX+bi;let n=NRB.get(key);if(n===undefined){n=1;const cx=(bi+.5)*GB,cy=(bj+.5)*GB,o=geo.road,R=(HALF+260)**2;around(o,cx,cy,(k,q,off)=>{if(n&&q>=0&&segD(cx,cy,o.X[k]+off,o.Y[k],o.X[q]+off,o.Y[q])<R)n=0});trim(NRB,9000);NRB.set(key,n)}return n};
const roadAt=(x,y)=>{if(noRoad(x,y))return 999;roadBend(x,y);return lineD(1,mod(_rw[0],WW),clamp(_rw[1],1,WH-1))};
/* towns whose ground reaches this spot, cached per bucket */
const TWB=new Map();
const townsAt=(x,y)=>{const bi=Math.floor(x/GB),bj=Math.floor(y/GB),key=bj*GBX+bi;let b=TWB.get(key);if(b===undefined){b=townsNear((bi+.5)*GB,(bj+.5)*GB,HALF+60);if(!b.length)b=null;trim(TWB,6000);TWB.set(key,b)}return b};
/* how far into a town a spot is: 0 the middle, 1 the ragged edge */
const townQ=(t,x,y)=>{const u=x-t.x,v=(y-t.y)*1.12;return hypot(u,v)/t.rad*(1+noise(u/130+t.i,v/130,67)*.28)};
const townOf=(x,y)=>{const l=townsAt(x,y);if(!l)return null;let b=null,q=1;for(const t of l){const k=townQ(t,x,y);if(k<q){q=k;b=t}}return b&&{t:b,q}};
const heightE=(x,y)=>{if(y<0)return-.6;if(y>WH-CELL*4)return.9;x=mod(x,WW);bend(x,y,_w);const bx=mod(_w[0],WW),by=clamp(_w[1],1,WH-1);
  let s=shoreD(bx,by),d=s/48;if(abs(s)<SHMAX)d+=noise(x/150,y/150,1)*.34+noise(x/58,y/58,2)*.17+noise(x/25,y/25,3)*.07;
  let e=-.07+(d>0?min(d*.06,.2):max(d*.045,-.5));const sea=cfg.sea,bed=sea-.045;
  const l=townsAt(x,y),built=l&&l.some(t=>hypot(x-t.x,(y-t.y)*1.12)<t.rad*.8);
  if(d>.5){const m=bil(RM,x,y)/255;let dry=RB[floor(y/CELL)*RW+floor(x/CELL)]===4||y>WH*5/6;
    if(m>.04){const r=1-abs(noise(x/1500,y/1500,11)+noise(x/420,y/420,12)*.42+noise(x/130,y/130,68)*.2)*2.5,gap=clamp((noise(x/620,y/620,69)+.34)*4,0,1);e+=m*min(1,(d-.5)/4)*(.1+.42*r*gap)}else e+=noise(x/90,y/90,13)*.02;
    if(!dry&&!built&&m<.5){const st=abs(noise(x/5200,y/5200,14)+noise(x/1100,y/1100,70)*.16),w=.0075;if(st<w&&e>bed){const c=1-st/w;e-=(e-bed)*min(1,c*2.6)}
      const p=noise(x/820,y/820,71);if(p>.58&&e>bed-.05)e-=(e-bed+.05)*min(1,(p-.58)*14)}}
  if(d>-1){const r=lineD(0,bx,by);if(r<16){const deep=r<-24?.05:0;const to=bed-deep;if(e>to)e-=(e-to)*min(1,(16-r)/26)}}
  if(d>.2){const r=roadAt(x,y);if(r<14){const k=min(1,(14-r)/12);e+=(clamp(e,sea+.06,.22)-e)*k}}
  // cities are level and dry at the heart, and avenues bridge rivers
  if(l)for(const t of l){const q=townQ(t,x,y);if(q<1.06){if(e>.22)e+=(.22-e)*min(1,(1.06-q)*9);let u=abs(x-t.x),v=abs(y-t.y);if(mdIs(t)){const k=hypot(u,v*1.2)<t.core+34?.06:q<1.1&&d>-3?mdDry(t,x,y):0;if(k)e=max(e,sea+k);continue}if(q<1&&t.size<5&&(u<54||v<48)){const b=rxBend(t,x-t.x,y-t.y);u=abs(b[0]);v=abs(b[1])}if(hypot(x-t.x,(y-t.y)*1.2)<t.core+34||q<1&&(u<18||v<16)&&d>-1.5)e=max(e,sea+.06)}}
  return e};
/* Climate comes from the raster, with ragged edges and pockets of a neighbouring kind so long walks keep changing. */
const POCKET=[1,0,0,7,2,6,5,1];
const biomeE=(x,y)=>{const a=x+noise(x/5200,y/5200,15)*2300+noise(x/1300,y/1300,72)*620+noise(x/240,y/240,17)*90,c=y+noise(x/5200,y/5200,16)*2300+noise(x/1300,y/1300,73)*620+noise(x/240,y/240,18)*90;
  const b=RB[clamp(floor(c/CELL),0,RH-1)*RW+mod(floor(a/CELL),RW)];if(y>WH*5/6)return b;const p=noise(x/2600,y/2600,74)+noise(x/400,y/400,75)*.16;return p>(b===3||b===4?.5:.34)?POCKET[b]:b};

/* ---------- cities: a grid of streets around a square ---------- */
const TRAD=[84,110,160,240,390,620,940,1400,2000,2000],BX=104,BY=92;
/* 0 none, 1 square, 2 avenue, 3 street, 4 yard */
const cityPart=(t,q,x,y)=>{if(t.size>=5)return bigPart(t,q,x,y);if(mdIs(t))return mdPart(t,q,x,y);const u=x-t.x,v=y-t.y;if(hypot(u,v*1.2)<t.core)return 1;if(q>=1)return 0;const s=rxBend(t,u,v),a=s[0],b=s[1];if(abs(a)<15||abs(b)<13)return 2;return rxAskew(t,a,b)?3:rxStreet(t,a,b)};
/* the houses, lamps and gardens of the blocks that touch a square of ground */
const cityProps=(t,x0,y0,x1,y1,out)=>{if(t.size>=5)return bigProps(t,x0,y0,x1,y1,out);if(mdIs(t))return mdProps(t,x0,y0,x1,y1,out);const reg=loreRegion(t);const h=(k,a,b)=>H(t.i*131+a,b,k);
  if(t.x>=x0&&t.x<x1&&t.y>=y0&&t.y<y1)out.push({k:'town',x:t.x,y:t.y,s:t.cap||t.size>5?TOWER:WELL,r:t.cap||t.size>5?8:7,dep:6});
  for(const s of[-1,1]){const x=t.x+s*(t.core-10),y=t.y+10;if(x>=x0&&x<x1&&y>=y0&&y<y1)out.push({k:'town',x,y,s:LAMP,r:3,dep:3,lamp:1})}
  const dry=(x,y)=>height(x,y)>cfg.sea+.02&&height(x-14,y)>cfg.sea+.01&&height(x+14,y)>cfg.sea+.01&&!solidGround(x,y)&&!solidGround(x-12,y-8)&&!solidGround(x+12,y-8);
  for(let j=floor((y0-t.y-40)/BY);j<=floor((y1-t.y+40)/BY);j++)for(let i=floor((x0-t.x-40)/BX);i<=floor((x1-t.x+40)/BX);i++){const cx=t.x+(i+.5)*BX,cy=t.y+(j+.5)*BY,q=townQ(t,cx,cy);if(q>=1.02)continue;
    const own=townOf(cx,cy);if(own&&own.t.i!==t.i)continue;const snow=/^(3|7)$/.test(biomeAt(cx,cy)),park=h(210,i,j)<.07+(q>.7?.1:0),hue=h(203,i>>2,j>>2);
    const put=(p)=>{if(p.x>=x0&&p.x<x1&&p.y>=y0&&p.y<y1&&hypot(p.x-t.x,(p.y-t.y)*1.2)>t.core+(p.s.width>20?20:4)&&dry(p.x,p.y))out.push(p)};
    if((i+j&1)===0){const l=rxUnbend(t,i*BX+15,j*BY+15);put({k:'town',x:round(t.x+l[0]),y:round(t.y+l[1]),s:LAMP,r:3,dep:3,lamp:1})}
    for(const[a,b]of[[-20,-3],[20,-3],[-20,31],[20,31]]){const r=h(211+a,i,j*3+b),v=h(202+a,i,j*3+b),l=rxUnbend(t,cx-t.x+a+(v-.5)*5,cy-t.y+b),x=round(t.x+l[0]),y=round(t.y+l[1]);if(x<x0||x>=x1||y<y0||y>=y1)continue;
      if(park||r>.96-.42*q){if((r>.5||park)&&rxFree(t,x-t.x,y-t.y,5)){const bi=biomeAt(x,y),s=TREES[bi][v<.6?0:1];put({k:'tree',x,y:y-4,s:s.c,ph:v*9,r:5,t:s.t})}else if(v<.12&&rxFree(t,x-t.x,y-t.y,6))put({k:'town',x,y,s:WELL,r:6,dep:6});continue}
      const s=cityHouse(reg,v>.4?30:24,v>.8?2:1,floor(v*97),floor(hue*9),snow,r<.12?{smoke:1}:null);if(!rxFree(t,x-t.x,y-t.y,s.width/2-1))continue;put({k:'town',x,y,s,r:s.width/2-1,dep:11,win:1,smoke:r<.12})}}
  return out};
