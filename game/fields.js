'use strict';
/* Fields, farm lanes, and what lies on them. Every name starts with fd. Loaded after city.js.
   A field is split into plots with grass between them. Each plot has a crop drawn plant by plant, in rows that waver a little, lit from the left.
   Everything depends only on the town and the spot. fdAt says which plot a spot is in, fdPix colours it, fdProps sets bales, sheaves and scarecrows. */
const FD={wheat:0,soil:1,cabbage:2,lavender:3,greens:4,pumpkin:5,stubble:6,sunflower:7,paddy:8};
/* crops by lore region (a letter for each chance) and by dryness */
const fdCrop=(t,q)=>{const r=loreRegion(t),b=t.fdB??=biomeAt(t.x,t.y),L=b===4?[6,1,1,4,0]:/^(SE|EA|SA)$/.test(r)?[8,8,8,2,4,1,0,6]:r==='MD'||r==='WE'?[0,0,3,3,1,6,7,2,4]:r==='AM'?[0,0,7,5,1,6,4,2]:r==='AF'?[1,1,0,6,4,5,7]:[0,0,1,1,6,6,2,4,5];return L[floor(q*L.length)]};
const _fd={k:0,dir:0,u:0,v:0,s:0,e:0,P:null};
/* plots are kept per town: a cell w x h with its corner at x0, y0 (offsets from the town's middle) is split in up to four. A plot is only used when all of it
   fits: inside the town, on level dry ground with room for a bank, so a field is never cut off by the town's edge, a cliff or water. */
const fdPlots=(t,i,j,x0,y0,w,h)=>{const M=t.fdM??=new Map(),key=i*4099+j;let L=M.get(key);if(L)return L;const q=H(t.i*131+i,j,1801),nx=w>150&&q<.62||w>80&&w<=150&&q<.3?2:1,ny=h>140&&(q>.35&&q<.9)?2:1,pw=w/nx,ph=h/ny,big=t.size>=5,R2=big?cityPlan(t).R2:0;L=[];
  for(let Y=0;Y<ny;Y++)for(let X=0;X<nx;X++){const m=nx*ny>1?4:1.5,s=H(t.i*131+i*3+X,j*3+Y,1802),p={x0:x0+X*pw+(X?m:0),y0:y0+Y*ph+(Y?m:0),x1:x0+(X+1)*pw-(X<nx-1?m:0),y1:y0+(Y+1)*ph-(Y<ny-1?m:0),k:fdCrop(t,s),dir:H(t.i*131+i*3+X,j*3+Y,1804)<.5?1:0,s:floor(s*9999),big,R2,ok:true};
    // the largest rectangle of good ground in the cell
    const nu=max(2,Math.ceil((p.x1-p.x0)/16)),nv=max(2,Math.ceil((p.y1-p.y0)/16)),du=(p.x1-p.x0)/nu,dv=(p.y1-p.y0)/nv,run=new Uint8Array(nu+1);let best=0,B=null;for(let b=0;b<=nv;b++){for(let a=0;a<=nu;a++){const u=p.x0+du*a,v=p.y0+dv*b,x=t.x+u,y=t.y+v,re=big?R2:0,good=(t.size<3?townQ(t,x,y)<1.27&&mdNear(mdPlan(t),u,v)[0]>2&&!(hypot(u,v)>mdPlan(t).Re-20&&roadAt(x,y)<6):townQ(t,x,y)<.97&&(big||townQ(t,x,y)>.57&&mdNear(mdPlan(t),u,v)[0]>9))&&!(big&&pnOut(cityPlan(t),u,v)<R2+30)&&!(big&&!noRoad(x,y)&&roadAt(x,y)<5)&&height(x,y)>=cfg.sea+.012&&!solidGround(x,y);run[a]=good?run[a]+1:0}
      for(let a=0;a<=nu;a++){let m=99;for(let c=a;c<=nu&&run[c];c++){m=min(m,run[c]);const w=(c-a)*du,h=(m-1)*dv;if(w>=38&&h>=30&&w*h>best){best=w*h;B=[a,b-m+1,c,b]}}}}
    if(!B)p.ok=false;else{const x0=p.x0,y0=p.y0;p.x0=x0+du*B[0]+(B[0]?5:0);p.x1=x0+du*B[2]-(B[2]<nu?5:0);p.y0=y0+dv*B[1]+(B[1]?5:0);p.y1=y0+dv*B[3]-(B[3]<nv?5:0)}L.push(p)}
  L.nx=nx;L.ny=ny;L.pw=pw;L.ph=ph;L.x0=x0;L.y0=y0;if(M.size>900)M.clear();M.set(key,L);return L};
/* how far a spot is inside a plot: its border, and the verge along roads and the ring road */
const fdEdge=(t,p,u,v)=>{let e=min(u-p.x0,p.x1-u,v-p.y0,p.y1-v);if(p.big)e=min(e,pnOut(cityPlan(t),u,v)-p.R2-29);if(e>-1){const x=t.x+u,y=t.y+v,re=p.big?p.R2:mdPlan(t).Re-20;if(hypot(u,v)>re&&!noRoad(x,y))e=min(e,roadAt(x,y)-4)}return e};
const fdIn=(t,L,u,v)=>{const X=clamp(floor((u-L.x0)/L.pw),0,L.nx-1),Y=clamp(floor((v-L.y0)/L.ph),0,L.ny-1),p=L[Y*L.nx+X];if(!p.ok)return null;const e=fdEdge(t,p,u,v)+noise((t.x+u)/17,(t.y+v)/17,1803)*1.6;if(e<0)return null;_fd.k=p.k;_fd.dir=p.dir;_fd.u=u;_fd.v=v;_fd.s=p.s;_fd.e=e;_fd.P=p;_fd.t=t;return _fd};
/* a farm cell of a large city, between its lanes. The avenues are wider than lanes, so the cells beside them start further out */
const fdCell=(t,i,j)=>{const l=i===0?21:8,r=i===-1?21:8,u=j===0?19:7,d=j===-1?19:7;return fdPlots(t,i,j,i*BX*2+l,j*BY*2+u,BX*2-l-r,BY*2-u-d)};
const fdAt=(t,x,y)=>{const u=x-t.x,v=y-t.y;if(t.size>=5){const i=floor(u/BX/2),j=floor(v/BY/2);return fdIn(t,fdCell(t,i,j),u,v)}
  if(t.size>=3){const i=floor(u/MDGX),j=floor(v/MDGY);return fdIn(t,fdPlots(t,i,j,i*MDGX+9,j*MDGY+8,MDGX-18,MDGY-16),u,v)}
  const F=mdPlan(t).fields;for(let i=0;i<F.length;i++){const f=F[i];if(abs(u-f.u)<f.w/2+4&&abs(v-f.v)<f.h/2+4)return fdIn(t,fdPlots(t,i,77,f.u-f.w/2,f.v-f.h/2,f.w,f.h),u,v)}return null};
/* a farm lane of a large city is only laid where it serves a field */
const fdLane=(t,x,y)=>{for(const[a,b]of[[14,14],[-14,14],[14,-14],[-14,-14]]){const u=x-t.x+a,v=y-t.y+b,i=floor(u/BX/2),j=floor(v/BY/2),L=fdCell(t,i,j),p=L[clamp(floor((v-L.y0)/L.ph),0,L.ny-1)*L.nx+clamp(floor((u-L.x0)/L.pw),0,L.nx-1)],U=x-t.x,V=y-t.y;if(p.ok&&max(p.x0-U,U-p.x1,p.y0-V,V-p.y1)<52)return true}return false};
const FDC={soil:[[104,68,50],[132,90,62],[156,108,74],[180,130,90],[202,154,110]],wheat:[[148,100,42],[190,138,54],[218,170,74],[238,200,104],[253,230,154]],leaf:[[44,92,56],[66,126,62],[98,162,74],[142,198,92],[190,228,128]],lav:[[78,62,112],[116,88,158],[150,116,192],[186,152,218],[220,194,238]],straw:[[158,116,66],[186,146,88],[208,172,108],[226,194,132],[244,220,168]],water:[[70,142,160],[88,166,176],[112,190,192],[176,226,222]],orange:[[158,74,34],[206,104,40],[236,140,56],[252,186,96]],sun:[[92,58,40],[222,160,40],[248,200,64],[255,232,130]]};
/* a plant in its own little cell: gives how far the spot is from its middle, as [distance, light], or null when nothing grows there */
const _pl=[0,0],fdPlant=(a,b,P,Q,s,gap,dir)=>{const i=floor(a/P),bb=b+(i&1)*Q*.5,j=floor(bb/Q),h=H(i,j,s);if(h<gap)return null;const da=a-(i+.5)*P-(H(i,j,s+1)-.5)*1.4,db=bb-(j+.5)*Q-(H(i,j,s+2)-.5)*1.6,x=dir?da:db,y=dir?db:da;if(_fd.P&&_fd.e<9&&fdEdge(_fd.t,_fd.P,_fd.u-x,_fd.v-y)<4.2)return null;_pl[0]=hypot(x,y);_pl[1]=-x*.55-y*.6;return _pl};
/* the colour of a spot in a plot. r: a random number for the spot */
const fdPix=(f,x,y,r)=>{const{k,dir,s}=f,S=FDC.soil,b=dir?f.v:f.u;let a=(dir?f.u:f.v)+noise(b/34,s,1805)*2.4;const c2=H(x>>1,y>>1,1806),patch=noise(x/42,y/36,1807);
  // ploughed earth: a ridge lit on one side, a dark furrow, clods and stones
  const earth=(P=7)=>{const q=mod(a,P)/P*7;let n=q<1.1?0:q<2.2?3:q<3.6?4:q<5?3:q<6?2:1;if(patch<-.2)n=max(0,n-1);if(c2>.93)n=min(4,n+1);else if(c2<.08)n=max(0,n-1);if(H(floor(x/3),floor(y/3),1808)>.988)return r<.5?[188,180,172]:[150,142,140];return S[n]};
  if(k===1){if(patch>.34&&r<.16)return FDC.leaf[r<.08?1:2];return earth()}
  // wheat: ears like arrow heads along each row, with paler and darker drifts as if wind went over it
  if(k===0){const W=FDC.wheat,q=mod(a,6),i=floor(a/6),j=mod(b+abs(q-3)*1.3+floor(H(i,3,s)*5),5);if(q<.9)return W[c2<.35?1:0];let n=j<1.2?4:j<2.6?3:j<4?2:1;if(q>4.6)n=max(0,n-1);const d=patch+noise(x/90,y/50,1816)*.6;if(d>.24&&r<.6)n=min(4,n+1);else if(d<-.24&&r<.6)n=max(0,n-1);if(c2>.95)n=4;if(H(floor(x/2),floor(y/2),1809)>.9965)return[214,72,54];return W[n]}
  if(k===6){const W=FDC.straw,q=mod(a,6);let n=2+(patch>.15?1:0);if(q<1.2)n=1;if(q>=2&&q<3.4&&mod(b+floor(a/6)*2,4)<2.2)n=mod(b+floor(a/6)*2,4)<1?4:0;const h=H(floor((x+y)/5),y,1810);if(h>.94)n=4;else if(h<.04)n=0;return patch<-.32&&c2>.6?FDC.leaf[2]:W[n]}
  if(k===8){const W=FDC.water,p=fdPlant(a,b,6,5,s,.06,dir);if(f.e<3)return f.e<1.4?S[2]:S[0];if(p&&p[0]<1.9)return FDC.leaf[p[1]>.35?4:p[1]>-.4?3:1];if(p&&p[0]<2.7&&p[1]<0)return W[0];const g=noise(x/16,y/5,1811);return W[g>.3?3:g>-.05?2:1]}
  if(k===3){const V=FDC.lav,q=mod(a,7),j=mod(b+floor(a/7)*2,5);if(q<1.3)return FDC.leaf[c2<.4?0:1];let n=q<3?3:q<5?2:1;if(c2>.8||j<1.2&&q<5)n=min(4,n+1);else if(c2<.2||j>3.8)n=max(0,n-1);return V[n]}
  const lit=(p,A,B)=>A[p[1]>B?4:p[1]>B*.3?3:p[1]>-B*.5?2:1];
  if(k===2){const p=fdPlant(a,b,10,9,s,.07,dir);if(p){const d=p[0];if(d<3.9){const ring=d>1.4&&d<2.2&&p[1]<.9;return d>3.2&&p[1]<0?FDC.leaf[0]:ring?FDC.leaf[1]:lit(p,FDC.leaf,1.4)}if(d<5&&p[1]<-.6)return S[0]}return earth(10)}
  if(k===4){const p=fdPlant(a,b,7,6,s,.08,dir);if(p){const d=p[0];if(d<2.7&&(d<1.3||(x+y*2)%3))return lit(p,FDC.leaf,1);if(d<3.4&&p[1]<-.5)return S[0]}return earth()}
  if(k===5){const p=fdPlant(a,b,14,12,s,.3,dir);if(p){const d=p[0];if(d<3.8){if(d<.8)return FDC.leaf[0];const O=FDC.orange;return d>3.1&&p[1]<.2?O[0]:p[1]>1.2?O[3]:p[1]>-.4?O[2]:O[1]}if(d<4.9&&p[1]<-.8)return S[0]}const g=noise(x/9,y/9,1812);if(g>.08)return FDC.leaf[c2>.7?3:c2>.35?2:1];return earth()}
  const p=fdPlant(a,b,9,9,s,.06,dir);if(p){const d=p[0],G=FDC.sun;if(d<1.5)return G[0];if(d<3.4)return p[1]>.7?G[3]:p[1]>-.7?G[2]:G[1];if(d<4.6)return FDC.leaf[p[1]>0?2:0]}return c2<.45?FDC.leaf[1]:earth()};
/* a dirt lane: patches of light and dark earth, wheel ruts w from the middle, stones. d: distance from the middle, 99 when there are no ruts */
const fdDirt=(x,y,r,d=99)=>{const n=noise(x/19,y/14,1813)+(r-.5)*.3,h=H(x>>1,y>>1,1814);if(H(floor(x/3),floor(y/3),1815)>.985)return r<.5?[196,186,174]:[158,148,142];if(abs(abs(d)-3.8)<1)return n>.1?[172,130,88]:[158,116,78];let c=n>.24?[222,184,136]:n>-.2?[206,164,116]:[190,148,102];if(h<.05)c=[172,130,88];return c};

/* ---------- on the fields ---------- */
const FDART=(()=>{const mk=(w,h,d)=>{const[c,g]=cv(w,h);d((x,y,a,b,q)=>{g.fillStyle=q;g.fillRect(round(x),round(y),round(a),round(b))});return c},A={},Y=['#8a5a2a','#b98238','#dba94c','#f2cd74','#ffe9ab'];
  // a round bale lying on its side: the rolled end faces us
  A.bale=mk(24,19,f=>{for(let y=0;y<18;y++)for(let x=0;x<24;x++){const inE=(cx,rx,ry)=>((x+.5-cx)/rx)**2+((y+.5-9)/ry)**2<=1,a=inE(8.5,7,8.5),b=inE(15.5,7,8.5)||x>8&&x<16&&y>=.5&&y<17.5;if(!a&&!b)continue;const edge=!(((x-.5-15.5)/7)**2+((y+.5-9)/8.5)**2<=1||x>9)&&!inE(8.5,6,7.5)&&!b;let c;const o=(X,Z)=>{const i=((X+.5-8.5)/7)**2+((Z+.5-9)/8.5)**2<=1,j=((X+.5-15.5)/7)**2+((Z+.5-9)/8.5)**2<=1||X>8&&X<16&&Z>=.5&&Z<17.5;return i||j};if(!o(x-1,y)||!o(x+1,y)||!o(x,y-1)||!o(x,y+1))c='#4a2c22';else if(a){const d=hypot((x+.5-8.5)/7,(y+.5-9)/8.5),w=floor(d*4.2+atan2(y-9,x-8.5)/TAU)%2;c=d>.9?Y[0]:w?Y[2]:Y[3];if(d<.16)c=Y[0]}else c=y<4?Y[4]:y<8?Y[3]:y<12?Y[2]:Y[1],(x*3+y)%7===0&&(c=Y[y<9?2:0]);f(x,y,1,1,c)}});
  // a square bale, tied twice
  A.block=mk(22,15,f=>{f(0,0,22,15,'#4a2c22');f(1,1,20,5,Y[4]);f(1,6,20,8,Y[2]);for(let i=0;i<34;i++){const x=1+(i*7)%20,y=1+(i*5)%13;f(x,y,2,1,y<6?Y[3]:Y[i%2?1:3])}f(1,13,20,1,Y[1]);for(const x of[6,14]){f(x,1,1,13,'#c4553f');f(x,1,1,5,'#e88a6a')}});
  // sheaves leaning together
  A.sheaf=mk(20,22,f=>{for(const s of[0,1])for(let k=0;k<9;k++){const t=(k-4)/4;for(let y=0;y<21;y++){const q=abs(y-11)/10,x=10+t*(1.8+q*(y<11?5.5:7)),yy=y+abs(t)*(y<11?2.5:0);if(yy>20)continue;s?f(x-.5,yy,1,1,y<4?Y[4]:t<-.3?Y[3]:t<.4?Y[2]:Y[1]):f(x-1.5,yy-1,3,3,'#4a2c22')}}f(7,10,6,3,'#8a3f2e');f(7,10,6,1,'#c4694a')});
  // a haystack around a pole
  A.stack=mk(32,32,f=>{f(15,0,2,8,'#4a2c22');f(15,1,1,6,'#a9713c');const hw=y=>y<3?0:y<24?2+12*Math.pow((y-3)/21,.62):14-(y-24)*.25;for(let y=3;y<31;y++){const w=round(hw(y));for(let x=16-w;x<16+w;x++){const e=x===16-w||x===15+w||y===30||y===3||x<16-round(hw(y-1))||x>=16+round(hw(y-1)),u=(x-16)/(w||1),h=flHash(x,y,3),st=flHash(x+floor((y-3)*u*.45),floor(y/3),7);let n=u<-.5?3:u<.1?3-(y>22):u<.55?2:1;if(st>.72)n=min(4,n+1);else if(st<.25)n=max(0,n-1);if(y%9===8&&h<.75)n=max(0,n-1);f(x,y,1,1,e?'#4a2c22':Y[n])}}for(const x of[5,10,17,23,27])f(x,30,1,2,Y[1])});
  CITYART.hay=A.stack;return A})();
const fdProps=(t,x0,y0,x1,y1,out)=>{const near=(x,y,m)=>out.some(p=>abs(p.x-x)<(p.r||6)+m&&abs(p.y-y)<20);for(let j=floor(y0/25);j<=floor(y1/25);j++)for(let i=floor(x0/27);i<=floor(x1/27);i++){const x=i*27+4+floor(H(i,j,1820)*18),y=j*25+4+floor(H(i,j,1821)*16);if(x<x0||x>=x1||y<y0||y>=y1)continue;const q=townQ(t,x,y);if(cityPart(t,q,x,y)!==8)continue;const f=fdAt(t,x,y);if(!f||f.e<11)continue;const h=H(i,j,1822),k=f.k;let s=null,r=7;
    if(k===6){if(h<.4)s=f.s%3===0?FDART.block:FDART.bale,r=9;else if(h<.46)s=FDART.stack,r=11}else if(k===0){if(f.s%3===0&&h<.3)s=FDART.sheaf,r=6;else if(h<.03)s=HMART.scare,r=4}else if(k!==8&&k!==3&&h<.05)s=HMART.scare,r=4;
    if(!s||near(x,y,r+3)||height(x,y)<cfg.sea+.02||solidGround(x,y)||roadAt(x,y)<8)continue;out.push({k:'town',x,y,s,r,dep:6})}return out};
