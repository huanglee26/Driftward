'use strict';
/* Roads, rock paths, bent town streets, and the soft edges between kinds of ground. Every name starts with rx. Loaded after engine.js.
   - Country roads (exact lines from geo.js) get a surface by size: paved, packed earth with ruts, or a lane. Some stretches send a side lane
     out that joins again later.
   - Rock paths: winding trails that cross the land and the roads, and a branch from each road to the places beside it.
   - Towns: streets bend, some are closed or are only a footpath (so there are T-junctions), some crossings are small roundabouts, and lanes run askew.
   - rxGround builds one chunk's roads and paving with a margin, so that rxBlend can fade every edge without seams between chunks.
   Nothing here changes height or collision, except that streets decide where a house may stand. */
const RXP=4,RXN=C=>C+RXP*2;                    // margin around a chunk, in art pixels
const rxNear=[0,0,0];                          // [distance to the middle of the nearest road (signed by side), its half width, 1 if any]
/* like roadAt, but tells the side and the width too */
const rxRoad=(x,y,o)=>{if(noRoad(x,y)){o[0]=999;o[1]=10;o[2]=0;return o}const w=roadBend(x,y),a=mod(w[0],WW),c=clamp(w[1],1,WH-1);lineD(1,a,c);const b=LNB[1].get(Math.floor(c/GB)*GBX+Math.floor(a/GB));o[0]=999;o[1]=10;o[2]=0;if(!b)return o;
  let D=1e18;for(let i=0;i<b.length;i+=5){const d=sqrt(segD(a,c,b[i],b[i+1],b[i+2],b[i+3])),e=d-b[i+4];if(e<D){D=e;const flip=b[i+2]<b[i]||b[i+2]===b[i]&&b[i+3]<b[i+1]?-1:1,s=((b[i+2]-b[i])*(c-b[i+1])-(b[i+3]-b[i+1])*(a-b[i]))*flip;o[0]=s<0?-d:d;o[1]=b[i+4];o[2]=1}}return o};
/* the side lane: it leaves the road, runs beside it and joins again. Distance to its edge. */
const RXSIDE=6.5,rxSide=(x,y,n)=>{if(!n[2]||abs(n[0])>75)return 99;const g=clamp((noise(x/520,y/520,81)-.1)*3.4,0,1);if(!g)return 99;const s=noise(x/2600,y/2600,82)<0?-1:1;return abs(n[0]*s-g*(n[1]+27))-RXSIDE};

/* ---------- rock paths ---------- */
const rxField=(x,y)=>noise(x/640,y/640,83)+noise(x/170,y/170,84)*.2;
/* wild trails follow the zero line of a smooth field, so they wind, fork and loop. Distance to the edge. */
const rxTrail=(x,y)=>{const w=min(1,(noise(x/2100,y/2100,85)+.16)*7)*8;if(w<4)return 99;const n=rxField(x,y);if(abs(n)>.13)return 99;const a=rxField(x+5,y)-n,b=rxField(x,y+5)-n;return abs(n)/(hypot(a,b)/5+1e-4)-w};
/* the branch of a wayside place: from its door to the nearest road, in the same bent space as the road, so that it meets it exactly */
const rxMemo=new Map(),RXFAR=1500;
const rxBranch=s=>{const k=s.x+','+s.y;let r=rxMemo.get(k);if(r!==undefined)return r;r=null;const y0=s.y+(s.kind==='inn'?14:s.kind==='camp'?40:s.kind==='famous'?70:s.kind==='tale'?-150:s.wl?22:6),w=roadBend(s.x,y0),a=mod(w[0],WW),c=w[1],o=geo.road;let D=RXFAR*RXFAR;
  if(s.kind!=='blight')around(o,a,c,(q,n,off)=>{if(n<0)return;const ax=o.X[q]+off,ay=o.Y[q],dx=o.X[n]-o.X[q],dy=o.Y[n]-o.Y[q],t=clamp(((a-ax)*dx+(c-ay)*dy)/(dx*dx+dy*dy||1),0,1),px=ax+dx*t,py=ay+dy*t,d=(px-a)**2+(py-c)**2;if(d<D){D=d;r={ax:a,ay:c,bx:px,by:py,l:sqrt(d),x:s.x,y:s.y}}});
  
  // no road near: the path joins the nearest trail
  if(!r&&s.kind!=='blight')for(let R=60;R<640&&!r;R+=12)for(let k=0;k<28;k++){const px=s.x+cos(k/28*TAU)*R,py=y0+sin(k/28*TAU)*R;if(rxTrail(px,py)<0){const q=roadBend(px,py),bx=q[0],by=q[1];r={ax:a,ay:c,bx,by,l:hypot(bx-a,by-c),x:s.x,y:s.y};break}}
  if(r&&r.l<50)r=null;if(rxMemo.size>600)rxMemo.clear();rxMemo.set(k,r);return r};
const rxBranchD=(b,x,y)=>{const w0=roadBend(x,y),a=mod(w0[0],WW),c=w0[1],dx=b.bx-b.ax,dy=b.by-b.ay,L=b.l,t=((a-b.ax)*dx+(c-b.ay)*dy)/(L*L);if(t<-.05||t>1.05)return 99;const u=clamp(t,0,1),q=min(1,u*(1-u)*6),s=((a-b.ax)*dy-(c-b.ay)*dx)/L,w=(noise(x/260,y/260,86)*70+noise(x/90,y/90,87)*16)*q;return abs(s+w)-7};
const rxBranches=(x,y)=>{const l=[];for(let j=floor((y-RXFAR-260)/SG);j<=floor((y+RXFAR+260)/SG);j++)for(let i=floor((x-RXFAR-260)/SG);i<=floor((x+RXFAR+260)/SG);i++){const s=siteAt(i,j);if(!s||hypot(s.x-x,s.y-y)>RXFAR+260)continue;const b=rxBranch(s);if(b){const w=roadBend(x,y),a=w[0],c=w[1];if(segD(a,c,b.ax,b.ay,b.bx,b.by)<230*230)l.push(b)}}
  for(const s of wlNear(x,y,RXFAR+100)){const b=rxBranch(s);if(b){const w=roadBend(x,y);if(segD(w[0],w[1],b.ax,b.ay,b.bx,b.by)<230*230)l.push(b)}}return l};
/* distance to the edge of any rock path outside towns */
const rxPath=(x,y,br)=>{let d=rxTrail(x,y);for(const b of br)d=min(d,rxBranchD(b,x,y));return d};
/* one pixel of flat stones. lay(cx, cy, r) says whether a stone lies at a spot. Returns [r,g,b], 1 for the earth between stones, or null */
const RXS=9,RXSTONE=[[186,180,170],[170,163,156],[154,148,146],[196,186,168]],_rs=[186,180,170];
const rxStone=(x,y,lay,memo)=>{const i=floor(x/RXS),j=floor(y/RXS);let A=1e9,B=1e9,m=null;
  for(let b=j-1;b<=j+1;b++)for(let a=i-1;a<=i+1;a++){const k=(b&4095)*4096+(a&4095);let s=memo.get(k);if(s===undefined){const cx=(a+.18+H(a,b,1401)*.64)*RXS,cy=(b+.18+H(a,b,1402)*.64)*RXS,h=H(a,b,1403);s={x:cx,y:cy,h,on:lay(cx,cy,h)};if(s.on)s.tone=BIOMES[biomeAt(cx,cy)].top[1];memo.set(k,s)}const d=hypot(x-s.x,(y-s.y)*1.15);if(d<A){B=A;A=d;m=s}else if(d<B)B=d}
  const e=B-A;if(!m.on)return null;if(e<1.35||A>6.2)return 1;const c=RXSTONE[floor(m.h*7.99)&3],q=(e<2.9||A>5)?(y-m.y>.8?-24:y-m.y<-1?16:0):0;for(let v=0;v<3;v++)_rs[v]=c[v]*.7+m.tone[v]*.3+q;return _rs};

/* ---------- streets ---------- */
const _rb=[0,0];
/* the streets of large cities bend: moves a spot (offset from the town's middle) into the straight plan. Nothing bends near the square, the old town or the ring road. */
const rxBend=(t,u,v)=>{const p=cityPlan(t);if(p.lay!=='ring'){_rb[0]=u;_rb[1]=v;return _rb}const r=hypot(u,v*1.12),k=clamp(min(r-p.R1-64,p.R2-10-r)/70,0,1);
  _rb[0]=u;_rb[1]=v;if(k){_rb[0]+=noise(u/230+t.i,v/230,1411)*34*k;_rb[1]+=noise(u/230+t.i,v/230,1412)*28*k}return _rb};
/* where a spot of the straight plan really is (the bend is gentle, so one step back is close enough) */
const rxUnbend=(t,u,v)=>{const b=rxBend(t,u,v),a=u*2-b[0],c=v*2-b[1],e=rxBend(t,a,c);return[a+u-e[0],c+v-e[1]]};
const rxOpen=(t,k,i,j)=>H(t.i*131+i,j,1420+k)>.24;
/* street plan at a bent spot: 3 street, 10 rock footpath, 4 the block itself */
const rxStreet=(t,u,v)=>{const i=round(u/BX),j=round(v/BY),a=u-i*BX,b=v-j*BY,bi=floor(u/BX),bj=floor(v/BY);
  if(i&&j&&H(t.i*131+i,j,1424)<.16){const k=hypot(a,b*1.12);if(k<9)return 4;if(k<23)return 3}
  const h=abs(b)<10,w=abs(a)<11,ho=!j||rxOpen(t,0,bi,j),wo=!i||rxOpen(t,1,i,bj);if(h&&ho||w&&wo)return 3;if(h&&abs(b+sin(u/17)*2)<6||w&&abs(a+sin(v/17)*2)<6)return 10;
  const lu=u-(bi+.5)*BX,p=H(t.i*131+bi,bj,1426);if(p<.3&&abs(lu)<5.5)return 10;return 4};

/* ---------- one chunk of roads and paving ---------- */
/* kinds: 0 land, 1 road, 2 town paving, 3 street or yard, 4 field, 5 a place's ground, 6 stones, 7 earth between stones */
function*rxGround(ox,oy,towns,sites,C){const N=RXN(C),n=(N>>2)+2,K=new Uint8Array(N*N),O=new Uint8ClampedArray(N*N*3),x0=ox-RXP,y0=oy-RXP;
  const grid=function*(f){const a=new Float32Array(n*n);for(let j=0;j<n;j++){for(let i=0;i<n;i++)a[j*n+i]=f(x0+i*4,y0+j*4);if(j%12===11)yield}return a},at=(a,x,y)=>{const i=x>>2,j=y>>2,u=(x&3)/4,v=(y&3)/4,q=j*n+i;return(a[q]*(1-u)+a[q+1]*u)*(1-v)+(a[q+n]*(1-u)+a[q+n+1]*u)*v};
  const RM_=new Float32Array(n*n),RH_=new Float32Array(n*n),RS_=new Float32Array(n*n),R=yield*grid((x,y)=>{const q=rxRoad(x,y,rxNear),k=((y-y0)/4)*n+(x-x0)/4;RM_[k]=q[0];RH_[k]=q[1];RS_[k]=rxSide(x,y,q);return abs(q[0])-q[1]});yield;
  const road=R.some(v=>v<8),side=RS_.some(v=>v<4),br=rxBranches(ox+C/2,oy+C/2),P=yield*grid((x,y)=>rxPath(x,y,br)),path=P.some(v=>v<4),TQ=[];for(const t of towns)TQ.push(yield*grid((x,y)=>townQ(t,x,y)));
  const TX=towns.map((t,k)=>TQ[k].some(q=>q<1.36)||hypot(t.x-ox-64,t.y-oy-64)<t.core+100),any=TX.some(q=>q),memo=new Map(),memoT=new Map(),plank=new Uint8Array(N*N);
  const RG=sites.filter(q=>q.kind==='ring'),lay=(x,y,h)=>rxPath(x,y,br)<(h-.72)*6;
  if(road||side||path||any||sites.length)for(let y=0;y<N;y++){if(y%10===9)yield;for(let x=0;x<N;x++){const wx=x0+x,wy=y0+y,o=y*N+x;let c=null,k=0,z=0,sz=null,r=-1;
    if(any)for(let q=0;q<towns.length;q++)if(TX[q]){const p=cityPart(towns[q],at(TQ[q],x,y),wx,wy);if(p&&(!z||p<z)){z=p;sz=towns[q]}}
    const T0=sz;if(z===11)plank[o]=1;if(z===4&&mdPlanned(T0)&&hypot(wx-T0.x,wy-T0.y)>mdPlan(T0).Re||road&&T0&&!mdPlanned(T0)&&(z===4||z===8||z===9)&&at(R,x,y)<0&&pnOut(cityPlan(T0),wx-T0.x,wy-T0.y)>cityPlan(T0).R2+20)z=0;if(z&&RG.length&&RG.some(q=>hypot(wx-q.x,(wy-q.y)*ARFLAT)<ARR+5))z=0; // sand of an arena lies over a field
    if(z===10&&sz){const T=sz,s=rxStone(wx,wy,(a,b,h)=>h<.93&&cityPart(T,min(.99,townQ(T,a,b)),a,b)===10,memoT);if(s===1)k=7;else if(s){c=s;k=6}}
    else if(z){r=H(wx,wy,20);c=cityGround(sz,z,wx,wy,r);if(c)k=z===8?4:z===3||z===6||z===9||z===12?3:2}
    else{if(sites.length){r=H(wx,wy,20);for(const s of sites)if(c=siteGround(s,wx,wy,r)){k=5;break}}
      if(!c&&(road||side)){const wob=noise(wx/21,wy/21,88)*3.2,d=road?at(R,x,y)+wob:99,e=side?at(RS_,x,y)+wob:99;
        if(d<0||e<0){r=r<0?H(wx,wy,20):r;k=1;const h=RH_[(y>>2)*n+(x>>2)],m=at(RM_,x,y);
          if(riverAt(wx,wy)<2){plank[o]=1;c=(wx+wy*2)%7<1?PLANK[1]:PLANK[0]}
          else if(d<0&&h>16){const row=floor(wy/5),u=mod(wx+(row&1)*4,8),s=H(floor((wx+(row&1)*4)/8),row,89);c=!mod(wy,5)||!u?PAVE[2]:s<.12?ROADC[0]:s<.55?PAVE[0]:PAVE[1];if(d>-3.5)c=mod(wx+wy,7)<1?PAVE[2]:[214,200,178]}
          else{const w=d<0?m:99,rut=d<0&&h>11&&abs(abs(w)-5.2)<1.3,grass=d<0&&h>11&&h<14&&abs(w)<1.8&&noise(wx/40,wy/40,90)>-.05,g=H(wx>>1,wy>>1,91);c=grass&&r<.75?null:rut?ROADC[1]:g>.975?RXSTONE[1]:g<.02?ROADC[2]:noise(wx/15,wy/11,92)+r*.2>.22?[208,176,130]:ROADC[0];if(!c)k=0}}}
      if(!k&&path&&at(P,x,y)<9&&shoreAt(wx,wy)>6){const s=rxStone(wx,wy,lay,memo);if(s===1)k=7;else if(s){c=s;k=6}}}
    K[o]=k;if(c){const q=o*3;O[q]=c[0];O[q+1]=c[1];O[q+2]=c[2]}}}
  const near=(a,x,y)=>at(a,clamp(x-x0,0,N-1),clamp(y-y0,0,N-1));
  return{K,O,N,plank,used:road||side||path||any||sites.length>0,clear:(x,y)=>min(near(R,x,y),near(RS_,x,y),near(P,x,y)+2),br}}
/* the colour of a pixel, given the land under it: edges fade over about 8 pixels, in small steps with a little grain */
const RXO=[];for(const[r,n]of[[1.5,6],[3,8],[4,8]])for(let i=0;i<n;i++)RXO.push([round(cos(i/n*TAU+r)*r),round(sin(i/n*TAU+r)*r)]);
const _rc=[0,0,0],rxBlend=(G,x,y,land,r,wet)=>{const{K,O,N}=G,o=(y+RXP)*N+x+RXP,k=K[o];if(wet)return k===6||G.plank[o]&&k!==1?(_rc[0]=O[o*3],_rc[1]=O[o*3+1],_rc[2]=O[o*3+2],_rc):null;
  if(k===6){_rc[0]=O[o*3];_rc[1]=O[o*3+1];_rc[2]=O[o*3+2];return _rc}if(G.plank[o])return[O[o*3],O[o*3+1],O[o*3+2]];
  if(k===7){for(let v=0;v<3;v++)_rc[v]=land[v]*.62+DIRT[0][v]*.3-6;return _rc}
  const K4=RXP;if(K[o-K4]===k&&K[o+K4]===k&&K[o-K4*N]===k&&K[o+K4*N]===k&&K[o-3*N-3]===k&&K[o+3*N+3]===k&&K[o-3*N+3]===k&&K[o+3*N-3]===k){if(!k)return null;_rc[0]=O[o*3];_rc[1]=O[o*3+1];_rc[2]=O[o*3+2];return _rc}
  let n=0,m=0,a=0,b=0,c=0,same=0;for(let i=0;i<RXO.length;i++){const q=o+RXO[i][1]*N+RXO[i][0],h=K[q];n++;if(h&&h<6&&!G.plank[q]){m++;a+=O[q*3];b+=O[q*3+1];c+=O[q*3+2];if(h===k)same++}}
  if(!m)return k?[O[o*3],O[o*3+1],O[o*3+2]]:null;a/=m;b/=m;c/=m;const own=k?.35+.65*same/m:0;let w=m/n;w=clamp(floor((w*1.1-.05+(r-.5)*.24)*6+.5)/6,0,1);if(!w)return null;
  const p0=k?O[o*3]*own+a*(1-own):a,p1=k?O[o*3+1]*own+b*(1-own):b,p2=k?O[o*3+2]*own+c*(1-own):c;_rc[0]=land[0]+(p0-land[0])*w;_rc[1]=land[1]+(p1-land[1])*w;_rc[2]=land[2]+(p2-land[2])*w;return _rc};

/* ---------- soft borders between kinds of land ---------- */
/* biomes are read every 8 pixels with a margin and blended over about 24. Returns f(x, y, shade, r) giving a colour, and f.at for the kind. */
const rxLand=(ox,oy,C)=>{const n=(C>>3)+5,B=new Uint8Array(n*n);for(let j=0;j<n;j++)for(let i=0;i<n;i++)B[j*n+i]=biomeAt(ox+(i-2)*8,oy+(j-2)*8);const one=B.every(b=>b===B[0]),W=new Float32Array(8),out=[0,0,0],T=pvTint(ox,oy),tp=[0,0,0];
  // a tent 3 cells wide, so the mix is smooth everywhere
  const mix=(x,y)=>{W.fill(0);const fx=x/8+2,fy=y/8+2,ix=floor(fx),iy=floor(fy);for(let j=-1;j<=2;j++)for(let i=-1;i<=2;i++){const a=ix+i,b=iy+j,w=max(0,1.5-abs(fx-a))*max(0,1.5-abs(fy-b));if(w)W[B[min(n-1,max(0,b))*n+min(n-1,max(0,a))]]+=w}let s=0,t=0;for(let i=0;i<8;i++){W[i]=W[i]**1.6;s+=W[i]}for(let i=0;i<8;i++)W[i]/=s};
  return{one,b0:B[0],T,kind:(x,y,r)=>{if(one)return B[0];mix(x,y);let q=r;for(let i=0;i<8;i++){q-=W[i];if(q<0)return i}return B[0]},
    // smooth mix, with some pixels taking one side fully: a painted fade with grain
    grass:(x,y,s,r,r2)=>{if(one){const c=BIOMES[B[0]].g[s];if(!T)return c;out[0]=c[0];out[1]=c[1];out[2]=c[2];T.g(B[0],x,y,out);if(T.p)T.p(B[0],x,y,r,out);return T.d?T.d.g(x,y,r,r2,out):out}mix(x,y);let q=r2,pick=B[0];for(let i=0;i<8;i++){q-=W[i];if(q<0){pick=i;break}}const c=BIOMES[pick].g[s];out[0]=c[0]*.3;out[1]=c[1]*.3;out[2]=c[2]*.3;for(let i=0;i<8;i++)if(W[i]>0){const g=BIOMES[i].g[s];out[0]+=g[0]*W[i]*.7;out[1]+=g[1]*W[i]*.7;out[2]+=g[2]*W[i]*.7;if(T){tp[0]=tp[1]=tp[2]=0;T.g(i,x,y,tp);const w=W[i]*.7+(i===pick?.3:0);out[0]+=tp[0]*w;out[1]+=tp[1]*w;out[2]+=tp[2]*w}}if(T&&T.p)T.p(pick,x,y,r,out);if(T&&T.d)T.d.g(x,y,r,r2,out);return out}}};
/* two colours, stepped with grain: w 0 gives a, 1 gives b */
const _rm=[0,0,0],rxMix=(a,b,w,r)=>{w=clamp(floor((w+(r-.5)*.3)*5+.5)/5,0,1);for(let v=0;v<3;v++)_rm[v]=a[v]+(b[v]-a[v])*w;return _rm};

/* ---------- banks ---------- */
/* The owner's rule: sand or dirt surrounds every body of water. rxBank measures how far each spot of a chunk is from water (up to 12 pixels), from the
   heights already sampled (E, gw wide, starting at oy - pad) and a ring of new ones, so that banks also meet across chunks. null when there is no water. */
function*rxBank(ox,oy,E,gw,gh,pad){const M=3,n=33+M*2,A=new Float32Array(n*n),sea=cfg.sea;let wet=false;for(let j=0;j<n;j++){for(let i=0;i<n;i++){const a=i-M,b=(j-M)+pad/4,v=a>=0&&a<gw&&b>=0&&b<gh?E[b*gw+a]:height(ox+(i-M)*4,oy+(j-M)*4);A[j*n+i]=v;if(v<sea)wet=true}if(j%8===7)yield}
  if(!wet)return null;const D=new Float32Array(33*33).fill(14),S=new Float32Array(33*33);for(let j=0;j<33;j++){for(let i=0;i<33;i++){const o=(j+M)*n+i+M,v=A[o];let d=14;if(v<sea)d=0;else for(let b=-M;b<=M;b++)for(let a=-M;a<=M;a++){const w=A[o+b*n+a];if(w<sea)d=min(d,hypot(a,b)*4*(v-sea+1e-5)/(v-w+1e-5))}D[j*33+i]=d}if(j%11===10)yield}
  for(let j=0;j<33;j+=4)for(let i=0;i<33;i+=4)S[j*33+i]=cfg.mode==='earth'?clamp((260-abs(shoreAt(ox+i*4,oy+j*4)))/90,0,1):1;yield;const at=(G,x,y)=>{const i=x>>2,j=y>>2,u=(x&3)/4,v=(y&3)/4,q=j*33+i;return(G[q]*(1-u)+G[q+1]*u)*(1-v)+(G[q+33]*(1-u)+G[q+34]*u)*v};
  const sAt=(x,y)=>{const i=x>>4,j=y>>4,u=(x&15)/16,v=(y&15)/16,q=(j*33+i)*4;return(S[q]*(1-u)+S[q+4]*u)*(1-v)+(S[q+132]*(1-u)+S[q+136]*u)*v};return{d:(x,y)=>at(D,x,y),sea:sAt}}
/* what banks are made of: sand by the sea and in open country, earth in woods and cold lands. [wet edge, dark, light] */
const RXBK=[[[186,150,104],[206,174,122],[224,196,146]],[[110,82,60],[138,104,74],[160,124,90]],[[178,132,78],[204,158,98],[222,180,118]],[[150,160,176],[178,188,202],[204,214,226]],[[201,170,116],[227,201,141],[239,217,160]],[[120,84,56],[150,108,72],[174,132,92]],[[166,130,82],[192,158,104],[212,180,124]],[[128,118,106],[152,142,126],[174,164,146]]];
const _bk=[0,0,0],rxBankC=(b,sea,d,x,y,r)=>{const B=RXBK[b],n=noise(x/14,y/9,1901)+r*.35>.18?2:1,k=d<2.6?0:n,q=k?SAND[k-1]:WET;if(H(floor(x/3),floor(y/3),1902)>.982)return r<.5?[172,166,160]:[146,140,138];for(let i=0;i<3;i++)_bk[i]=B[k][i]+(q[i]-B[k][i])*sea;return _bk};
