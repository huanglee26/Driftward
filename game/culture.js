'use strict';
/* The culture kit: strongholds, square hearts, stalls and lamps, and wonders of the land for the ten lore regions.
   A building is a list of solids (cuBuild). Each solid is a ground plan with a bottom and a top for every spot, so eaves can hang over walls, onion
   domes can bulge, and light, shadow and inner edges come out the same for every culture. Nothing here is a front view.
   Light comes from the left, one ink outline, five-step ramps: the same rules as dpRaise and topRoof.
   To add a building: a row in CUART. To put it on the map: a row in CULAND. Loaded after depth.js. Names start with cu. */
const cuR=(...h)=>h.map(rgb);
/* materials as ramps, dark to light */
const CUC={white:cuR('#6f6a86','#a7a2b4','#d3cdd0','#eee8e0','#fffaf0'),grey:cuR('#3f3c55','#625f78','#878399','#aca8b6','#d2ced2'),sand:cuR('#7a5444','#ab7d58','#cfa470','#e8c990','#f8e6b8'),red:cuR('#5a2430','#8a3a38','#b45545','#d47a5a','#eea880'),mud:cuR('#5c3530','#8a5340','#b27450','#cf9767','#e8bd8c'),brown:cuR('#3e2430','#643c38','#8d5a44','#b27e58','#d3a878'),
 slate:cuR('#2c3049','#42486a','#5f688a','#838dac','#b0b9cd'),blue:cuR('#263057','#37497f','#4f6ba6','#7494c6','#a9c3e2'),green:cuR('#1f4048','#2e6256','#468a69','#6fb184','#a8d6a4'),gold:cuR('#7a4a2c','#b07a30','#dba73e','#f6cf5e','#fff0a8'),turq:cuR('#1f4a5e','#2c7383','#3fa0a5','#6cc8c0','#b2ebdc'),vermil:cuR('#5e1f34','#94303a','#c8463f','#e5704f','#f7a478'),
 thatch:cuR('#5d4030','#8a6338','#b38a48','#d3b066','#efd896'),dark:cuR('#1f1a2c','#322a40','#4a3f54','#665a6c','#8a7e8a'),basalt:cuR('#26263a','#3b3d54','#565a70','#7a7e90','#a6a9b2'),tuff:cuR('#6e4a3c','#a1754e','#c99d64','#e2c085','#f4dfb0'),green2:cuR('#24483a','#33703f','#4d9447','#7db955','#b5dc74'),salt:cuR('#93a6c4','#bccbe0','#dbe5ef','#f0f5f9','#ffffff'),pink:cuR('#76384a','#a85a60','#d18577','#eab097','#fbd9bd')};
/* how a surface looks: f(ramp) gives (top, x, y, z, hi, t, e) => colour. hi is the top of the solid there, e the distance below it */
const CUM={
 plain:p=>(top,x,y,z,hi,t)=>wlP(p,t),
 stone:(p,bw=8,bh=4,s=1)=>(top,x,y,z,hi,t)=>{if(top)return !mod(x+(y>>2&1)*4,9)||!mod(y,5)?wlP(p,t-.17):wlP(p,t+(H(x>>3,y>>2,2101+s)-.5)*.1);const r=floor(z/bh),u=mod(x+(r&1)*(bw>>1),bw);return !mod(z,bh)||!u?wlP(p,t-.2):wlP(p,t+(H(floor((x+(r&1)*(bw>>1))/bw),r+(y>>5),2102+s)-.5)*.26)},
 // plaster: quiet, a few worn patches, bricks showing through at the foot
 plaster:p=>(top,x,y,z,hi,t)=>top?wlP(p,t):z<3?wlP(p,t-.2):noise(x/6,z/5,2110)>.42?wlP(p,t-.12):wlP(p,t),
 // roof tiles in courses that follow the height
 tile:(p,step=3)=>(top,x,y,z,hi,t,e,q)=>wlP(p,t+(mod(floor(q.lv*1),step)===0?-.2:0)+(mod(x+(floor(q.lv/step)&1)*2,4)===0?-.07:0)),
 // tiles in ribs that run down the slope, as in East Asia
 rib:p=>(top,x,y,z,hi,t,e,q)=>wlP(p,q.rim?.95:t+(mod(q.side?y:x,3)===0?-.2:0)),
 thatch:p=>(top,x,y,z,hi,t,e,q)=>wlP(p,t+(noise(x/1.7,(y+q.lv)/6,2111)*.45)+(mod(floor(q.lv),7)===0?-.16:0)),
 // leaves in soft clumps
 leaf:p=>(top,x,y,z,hi,t)=>wlP(p,t-.04+noise(x/3.2,(y-z)/2.8,2118)*.42+((x*7+(y-z)*5)%11===0?.14:0)),
 wood:p=>(top,x,y,z,hi,t)=>wlP(p,t+(mod(x,4)===0?-.18:0)+(H(x>>2,1,2112)-.5)*.1),
 log:p=>(top,x,y,z,hi,t)=>wlP(p,top?t:t+(mod(z,4)===0?-.24:mod(z,4)===3?.12:0)),
 mud:p=>(top,x,y,z,hi,t)=>wlP(p,t+noise(x/7,(y+z)/6,2113)*.22),
 rock:p=>(top,x,y,z,hi,t)=>{const l=mod(z+noise(x/13,y/11,2115)*7,11);return wlP(p,t+noise(x/8,(y*.5+z)/7,2114)*.34+(top?.0:l<1.6?-.24:l>9?.12:0))},
 // basalt logs laid crosswise: ends in one course, sides in the next
 cross:p=>(top,x,y,z,hi,t)=>{const r=floor(z/4);return top?wlP(p,t+(mod(x,5)===0?-.2:0)):r&1?mod(x,5)===0||mod(z,4)===0?wlP(p,.08):wlP(p,t+.12-hypot(mod(x,5)-2.5,mod(z,4)-2)*.09):wlP(p,t+(mod(z,4)===0?-.35:mod(z,4)===3?.12:-.04)+(mod(x+r*7,23)===0?-.3:0))},
 // great stones of many shapes that fit without mortar
 inca:p=>(top,x,y,z,hi,t)=>{if(top)return wlP(p,t+noise(x/6,y/5,2116)*.2);let a=9,b=9,id=0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const cx=floor(x/9)+i,cz=floor(z/7)+j,d=hypot(x-(cx+.2+H(cx,cz,2117)*.6)*9,(z-(cz+.2+H(cx,cz,2118)*.6)*7)*1.2);if(d<a){b=a;a=d;id=H(cx,cz,2119)}else if(d<b)b=d}return b-a<1?wlP(p,.12):wlP(p,t+(id-.5)*.3+(b-a>4?.06:0))},
 // bands of colour by height
 band:(list,h)=>(top,x,y,z,hi,t)=>{const p=list[mod(floor(z/h),list.length)];return top?wlP(p,t):mod(z,h)===0?wlP(CUC.white,.9):wlP(p,t+(mod(x+floor(z/h)*3,6)===0?-.12:0))},
 // small glazed tiles
 mosaic:(p,q)=>(top,x,y,z,hi,t)=>top?wlP(p,t):mod(x+z,6)===0||mod(x-z,6)===0?wlP(q,t+.15):wlP(p,t+(mod(x*z,3)===0?.08:0))};

/* ---------- solids ---------- */
/* cuWork builds in small steps (it yields between them), cuBuild at once */
const cuBuild=(...a)=>{const g=cuWork(...a);let r;do r=g.next();while(!r.done);return r.value};
function*cuWork(W,D,hm,make){W=round(W);D=round(D);hm=round(hm);const S=[],cells=Array.from({length:W*D},()=>[]);
 const B={W,D,hm,add(o){o.id=S.length+1;S.push(o);const x0=max(0,floor(o.x)),y0=max(0,floor(o.y)),x1=min(W,Math.ceil(o.x+o.w)),y1=min(D,Math.ceil(o.y+o.d));for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const v=o.at(x+.5,y+.5);if(v&&v[1]>v[0]){cells[y*W+x].push([v[0],v[1],o]);(o.g??=new Map()).set(y*W+x,v)}}return o},
  /* cr: battlements of that width; bat: how far the foot spreads */
  box(x,y,w,d,z,h,m,o={}){const b=o.bat||0,c=o.cr||0;return B.add({x,y,w,d,m,dec:o.dec,fl:1,bt:b?y+d-b-1:0,at:(X,Y)=>{const u=min(X-x,x+w-X),v=min(Y-y,y+d-Y),e=min(u,v);let t=z+h;if(b&&e<b)t=z+h*Math.pow(max(.03,e/b),1.0);if(c&&e<b+2&&e>=b)t+=mod(floor((u<v?Y-y:X-x-b)/c),2)?0:o.ch||3;return[z,t]}})},
  drum(x,y,R,z,h,m,o={}){const tp=o.tp||0,c=o.cr||0,sq=o.sq||.86;return B.add({x:x-R,y:y-R*sq,w:R*2,d:R*2*sq,cx:x,R,m,dec:o.dec,at:(X,Y)=>{const e=hypot(X-x,(Y-y)/sq);if(e>=R)return null;let t=z+h;if(tp&&e>R-tp)t=z+h*(R-e)/tp;if(c&&e>R-tp-2&&e<=R-tp)t+=mod(floor((atan2(Y-y,X-x)+4)*c),2)?0:o.ch||3;return[z,t]}})},
  /* four slopes. p bends them (over 1 is hollow, as in East Asia), lift raises the corners, flat leaves a flat top (0 to 1) */
  hip(x,y,w,d,z,h,m,o={}){const p=o.p||1,lf=o.lift||0,k=min(w,d)/2,fl=o.flat||0;return B.add({x,y,w,d,m,roof:1,dec:o.dec,cx:x+w/2,base:z,at:(X,Y)=>{const u=abs(X-x-w/2)/(w/2),v=abs(Y-y-d/2)/(d/2),e=min(1-fl,min(X-x,x+w-X,(Y-y)*(w>d?1:1),y+d-Y)/k)/(1-fl),c=lf*Math.pow(u*v,5)*(1-e);return[z-1.6+c,z+.4+c+h*Math.pow(e,p)]}})},
  /* a ridge: ax 'x' runs from side to side, 'y' from back to front with the gable wall (wall: material) toward us. sag lifts the ends of the ridge */
  gable(x,y,w,d,z,h,m,o={}){const ax=o.ax||'x',sg=o.sag||0,p=o.p||1;return B.add({x,y,w,d,m,roof:1,cx:x+w/2,wall:o.wall,dec:o.dec,base:z,gy:ax==='y',at:(X,Y)=>{const u=(X-x-w/2)/(w/2),v=(Y-y-d/2)/(d/2),t=1-abs(ax==='x'?v:u),q=sg*Math.pow(abs(ax==='x'?u:v),o.sp||2.2)*(.25+t*.75);return[ax==='y'?z:z-1.6+q*(o.lo||0),z+.4+h*Math.pow(t,p)+q]}})},
  cone(x,y,R,z,h,m,o={}){const sq=o.sq||.86,p=o.p||1;return B.add({x:x-R,y:y-R*sq,w:R*2,d:R*2*sq,cx:x,R,m,roof:1,base:z,at:(X,Y)=>{const e=hypot(X-x,(Y-y)/sq)/R;return e<1?[z-1.4,z+.4+h*Math.pow(1-e,p)]:null}})},
  /* turned on a lathe: r(u) is the radius at height u from 0 to 1. Domes, onions, stupas, jars */
  rev(x,y,R,z,h,m,r,o={}){const sq=o.sq||.5,N=24,T=[];for(let i=0;i<=N;i++)T.push(r(i/N)*R);return B.add({x:x-R,y:y-R*sq,w:R*2,d:R*2*sq,cx:x,R,m,roof:1,base:z,dome:h,dec:o.dec,at:(X,Y)=>{const e=hypot(X-x,(Y-y)/sq);let a=-1,b=-1;for(let i=0;i<=N;i++)if(T[i]>=e){if(a<0)a=i;b=i}return a<0?null:[z+a/N*h-.2,z+b/N*h+.6]}})},
  dome(x,y,R,z,h,m,o){return B.rev(x,y,R,z,h,m,u=>sqrt(max(0,1-u*u)),o)},onion(x,y,R,z,h,m,o){return B.rev(x,y,R,z,h,m,u=>u<.42?.72+.28*sin(u/.42*1.57):max(0,Math.pow(1-(u-.42)/.58,1.5)),o)},
  /* any shape: f(x, y) gives [bottom, top] or null */
  free(x,y,w,d,m,f,o={}){return B.add({x,y,w,d,m,at:f,...o})},
  pole(x,y,z,h,p=CUC.gold,w=1){return B.add({x,y,w,d:1,thin:1,m:CUM.plain(p),at:()=>[z,z+h]})},
  /* a cloth on a pole */
  flag(x,y,z,h,p,o={}){B.pole(x,y,z,h,CUC.brown);const l=o.l||7,q=o.h||5;return B.add({x:x+1,y,w:l,d:1,thin:1,m:(top,X,Y,Z,hi,t)=>wlP(p,.75-(mod(X-x,4)>1?.2:0)),at:X=>[z+h-q-(X-x>l-2?-1:0),z+h-(X-x>l-1?1:0)]})}};
 make(B);yield;
 const w2=W+2,h2=D+hm+2,[c,g]=cv(w2,h2),im=g.createImageData(w2,h2),px=im.data,ID=new Int16Array(w2*h2),DP=new Int16Array(w2*h2),topAt=(o,x,y)=>x<0||x>=W?null:o.g.get(y*W+x)||null,hit=(x,y,z)=>{if(x<0||y<0||x>=W||y>=D)return 0;for(const s of cells[y*W+x])if(!s[2].thin&&s[0]<=z&&s[1]>z)return 1;return 0};
 for(let y=0;y<D;y++){yield;for(let x=0;x<W;x++)for(const[z0,z1,o]of cells[y*W+x]){const L=topAt(o,x-1,y),R=topAt(o,x+1,y),F=topAt(o,x,y+1),K_=topAt(o,x,y-1),gx=clamp(((R?R[1]:z1)-(L?L[1]:z1))/((R&&L)?2:1),-3,3),gy=F&&K_?clamp((F[1]-K_[1])/2,-3,3):0,side=abs(gx)>abs(gy),n0=o.R?clamp((x+.5-o.cx)/o.R,-1,1):0;
   for(let z=max(0,floor(z0));z<z1;z++){const top=z1-z<=1,Y=y+hm-z;if(Y<0||Y>=h2-2)continue;let t,e=z1-z;const q={lv:o.base!==undefined?z1-e+1-o.base:0,side,rim:o.roof&&!o.dome&&(!F||z-z0<1&&!F)};
     if(o.roof&&!(o.wall&&!top&&!F&&e>2.6)){t=o.dome?.64-n0*.34+(z-z0>0?(z-o.base)/o.dome-.45:0)*.34:.58+(side?clamp(gx,-1,1)*.24:gy>0?.16:0)-(!F&&e<2?.0:0);if(o.R&&!o.dome)t=.62-n0*.38}
     else if(top){t=.78+(o.fl?0:gx*.1)}else{t=.54-n0*.3+(o.fl&&!o.R?(!L?.14:!R?-.14:0):0);if(o.fl&&L&&R===null)t-=.06}
     if(o.rough){const a=topAt(o,x-3,y),c=topAt(o,x+3,y),f=topAt(o,x,y+3);t=(top?.62:.5)+clamp(((c?c[1]:0)-(a?a[1]:0))/16,-1,1)*.2+(top&&f&&z1-f[1]<4?.12:0)}
     // shadow of what stands to the left, and under eaves
     let sh=0;if(!o.thin){for(let k=2;k<15&&!sh;k+=2)if(hit(x-k,top||o.roof?y-(k>>2):y+1+(k>>3),z+k*.8+1))sh=1;if(!top&&!o.roof)for(let k=1;k<4&&!sh;k++)for(const s of y+k<D?cells[(y+k)*W+x]:[])if(s[0]>z&&s[0]<z+5&&!s[2].thin)sh=1}
     let v=null;if(o.dec&&(o.bt?y>=o.bt&&e>1.2:!top&&!F))for(const d of o.dec){const a=x+.5-d.x,b=z+.5-d.z;if(abs(a)<=d.w/2&&b>=0&&b<d.h){v=d.f(a,b,d,t);if(v)break}}
     if(!v)v=(o.wall&&!top&&!F&&e>2.6?o.wall:o.m)(top,x,y,z,z1,clamp(t-(sh?.2:0),0,.99),e,q);if(!v)continue;if(sh)v=[v[0]*.8,v[1]*.76,v[2]*.88];
     const i=(Y+1)*w2+x+1,j=i*4;px[j]=v[0];px[j+1]=v[1];px[j+2]=v[2];px[j+3]=255;ID[i]=o.id;DP[i]=y}}}
 yield;
 // inner edges: what lies clearly behind gets a dark line where something nearer begins
 const O=rgb(INK),line=[];for(let Y=1;Y<h2-1;Y++)for(let x=1;x<w2-1;x++){const i=Y*w2+x;if(!ID[i])continue;for(const k of[1,-1,w2,-w2])if(ID[i+k]&&ID[i+k]!==ID[i]&&DP[i+k]-DP[i]>3){line.push(i*4);break}}
 for(const j of line){px[j]=px[j]*.3+O[0]*.7;px[j+1]=px[j+1]*.3+O[1]*.7;px[j+2]=px[j+2]*.3+O[2]*.7}
 const rim=[];for(let Y=0;Y<h2;Y++)for(let x=0;x<w2;x++){const i=Y*w2+x;if(!ID[i]&&(x&&ID[i-1]||x<w2-1&&ID[i+1]||Y&&ID[i-w2]||Y<h2-1&&ID[i+w2]))rim.push(i*4)}for(const j of rim){px[j]=O[0];px[j+1]=O[1];px[j+2]=O[2];px[j+3]=254}
 // no empty rows above
 let y0=0;while(y0<h2-1&&!px.subarray(y0*w2*4,(y0+1)*w2*4).some(v=>v))y0++;const[c2,g2]=cv(w2,h2-y0);g.putImageData(im,0,0);g2.drawImage(c,0,-y0);return c2};
/* doors and windows, set on the front of a solid: x is their middle, z their foot */
const cuDk=[38,26,46],cuGlow=[255,214,120];
const CUD={arch:(x,z,w,h,c=cuDk,r)=>({x,z,w:w+2,h:h+1,f:(a,b)=>{const q=w/2,s=h-q,e=b<s?abs(a)/q:hypot(a/q,(b-s)/q);return e<=1?c:e<1.5&&r?r:null}}),point:(x,z,w,h,c=cuDk,r)=>({x,z,w:w+3,h:h+2,f:(a,b)=>{const q=w/2,k=b<h*.5?q:q*(1-Math.pow((b-h*.5)/(h*.5),1.7));return abs(a)<=k?c:abs(a)<=k+1.2&&r&&b<h+1?r:null}}),
 win:(x,z,w=3,h=4,r)=>({x,z,w:w+(r?2:0),h:h+(r?1:0),f:(a,b)=>abs(a)<=w/2&&b<h?b>h-1.5?[255,240,190]:cuGlow:r||null}),slit:(x,z,h=5)=>({x,z,w:1,h,f:()=>cuDk}),rect:(x,z,w,h,c)=>({x,z,w,h,f:(a,b,d,t)=>typeof c==='function'?c(a,b,t):c}),
 door:(x,z=0,w=7,h=12,p=CUC.brown)=>({x,z,w:w+2,h:h+1,f:(a,b)=>abs(a)>w/2||b>=h?p[0]:abs(a)<.6?p[0]:abs(a)<1.7&&b>5&&b<7?cuGlow:wlP(p,.55-(mod(floor(b),4)===0?.2:0))})};
const cuRow=(n,x,dx,f)=>Array.from({length:n},(_,i)=>f(x+i*dx,i));
