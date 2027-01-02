'use strict';
/* Lands where the dream has spilled out over the ground (the owner, 30 Dec 2026: "cover empty areas so land exploration is worth it").
   Glowcap Forest, Crystal Fields, Starfall Plain. At most one in each square of DLG pixels, only in wild country far from towns, and on no map.
   dlAt(i, j) chooses it, dlW(x, y) says how much of it there is at a spot (0 to 1, ragged edge), dlChunk colours the ground, dlProp plants it.
   In the heart of each stands a landmark with a chest that follows the rules of famous places. Nobody explains any of it. It keeps clear of the arena's rings. Loaded after fable.js; names start with dl. */
const DLG=11520; /* 90 chunks; divides the world evenly, so a land never leaves its square. Twice as wide since 2 Jan 2027: fewer lands, but large ones */
/* g: ground, dark to light; v: veins or patches; f: specks; rock; sea; amb: the light at night; mote: what drifts in the air; own: what grows or lies there for gathering ('*' the best of the nearest country) */
const DLK={
 cap:{name:'Glowcap Forest',at:[0,1,2,3,5,7],g:['#275763','#2f6870','#3a7b7b'],v:'#5cc4a8',f:'#b0ffe0',rock:['#39505e','#54707a'],sea:'#2fd0c0',amb:[58,108,124],mote:['#9ff5d8','#d8fff0','#7ae0ff'],own:['moonwort','redcapm','moonwort','lichen'],big:.085,small:.09,stone:.012},
 gem:{name:'Crystal Fields',at:[2,3,4,6,7,0],g:['#66568f','#7666a2','#8878b4'],v:'#cbb8f6',f:'#ffffff',rock:['#4d3f78','#7f6cae'],sea:'#8f8af0',amb:[104,84,150],mote:['#f6e6ff','#d3adf5','#ffffff'],own:['*','salt','*','moonwort'],big:.05,small:.075,stone:.02},
 star:{name:'Starfall Plain',at:[2,4,6,7,3],g:['#20244b','#282d5c','#31386f'],v:'#5d4f9e',f:'#ffffff',rock:['#1d1f3e','#3d4478'],sea:'#3a4ab0',amb:[70,78,150],mote:['#ffffff','#ffeeb0','#bcd0ff'],own:['iron','moonwort','*','sulphur'],big:.028,small:.055,stone:.022}};
for(const k in DLK){const q=DLK[k];q.k=k;q.g=q.g.map(rgb);q.rock=q.rock.map(rgb);for(const n of['v','f','sea'])q[n]=rgb(q[n])}
const dlMemo=new Map(),dlAt=(i,j)=>{const m=mod(i,WW/DLG),k0=m*8192+j;let s=dlMemo.get(k0);if(s===undefined){s=wlPlain(()=>{const h=k=>H(m,j,4100+k);if(j<0||h(0)>.8)return null;
  for(let k=0;k<14;k++){const R=round((2300+h(30+k)*1700)*(k<6?1:k<10?.8:.62)),q=R*1.36+190,x=round(m*DLG+q+h(10+k)*(DLG-q*2)),y=round(j*DLG+q+h(20+k)*(DLG-q*2)),la=latOf(y);if(la<-56||la>80)continue;const e=height(x,y);
   if(e<cfg.sea+.05||e>peakAt()-.12||shoreAt(x,y)<150||roadAt(x,y)<200||mtVolc(x,y)||townsNear(x,y,R*1.25+420).length||wlFamNear(x,y,R*1.25+260).length||arNear(x,y,R*1.36+120).length||styNear(x,y,R*1.36+80).length)continue;
   let land=0,ok=true;for(let a=0;a<16;a++){const r=a%2?.85:.5;if(height(x+cos(a*.393)*R*r,y+sin(a*.393)*R*r)>cfg.sea+.02)land++}if(land<11)continue;
   for(const r of[60,110])for(let a=0;a<12&&ok;a++){const z=height(x+cos(a*.524)*r,y+sin(a*.524)*r*.8);if(z<cfg.sea+.03||z>peakAt()-.08)ok=false}if(!ok)continue;
   for(let b=-1;b<=1&&ok;b++)for(let a=-1;a<=1&&ok;a++)for(const z of[siteAt(floor(x/SG)+a,floor(y/SG)+b),wlAt(floor(x/WG)+a,floor(y/WG)+b),fbAt(floor(x/FG)+a,floor(y/FG)+b)])if(z&&hypot(z.x-x,z.y-y)<330)ok=false;if(!ok)continue;
   const b=biomeAt(x,y),L=Object.values(DLK).filter(q=>q.at.includes(b));if(!L.length)continue;const D=L[floor(h(1)*L.length)],T=DLHEART[D.k];
   return{x,y,R,D,m,j,s:{x,y,kind:'famous',name:T[0],t:T[1+floor(h(2)*(T.length-1))],l:'dl_'+D.k,key:'zz'+m+','+j,m,j,wl:1,b,v:floor(h(3)*64),R:130,cu:1,dl:1}}}return null});trim(dlMemo,1500);dlMemo.set(k0,s)}
 if(!s||m===i)return s;const o=(i-m)*DLG;return{...s,x:s.x+o,s:{...s.s,x:s.x+o}}};
/* the land around a spot, or null. Each one lies wholly in its own square */
const dlOf=(x,y)=>{if(cfg.mode!=='earth'||y>WH*.84||y<0)return null;const q=dlAt(floor(x/DLG),floor(y/DLG));return q&&hypot(x-q.x,(y-q.y)*1.1)<q.R*1.36+170?q:null};
const dlIn=(q,x,y)=>{const u=mod(x,WW),d=hypot(x-q.x,(y-q.y)*1.1);return clamp((q.R*(1+noise(u/760,y/690,4131)*.42+noise(u/170,y/150,4132)*.12)-d)/190+.5,0,1)};
const dlW=(x,y)=>{const q=dlOf(x,y);return q?dlIn(q,x,y):0};
/* the number of the land for habitat.js, or the climate */
const dlB=(x,y,b)=>{const q=dlOf(x,y);return q&&dlIn(q,x,y)>.5?HBDL[q.D.k]:b};
const dlNear=(x,y,r)=>{const out=[];for(let j=floor((y-r)/DLG);j<=floor((y+r)/DLG);j++)for(let i=floor((x-r)/DLG);i<=floor((x+r)/DLG);i++){const q=dlAt(i,j);if(q&&hypot(q.x-x,q.y-y)<r)out.push(q.s)}return out};

/* ---------- the ground ---------- known at every 4th pixel of a chunk: how much (W) and the pattern (A, B) */
const dlChunk=(ox,oy)=>{const q=dlOf(ox+64,oy+64);if(!q)return null;const n=33,W=new Float32Array(n*n),A=new Float32Array(n*n),B=new Float32Array(n*n),D=q.D,k=D.k;let any=0;
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=ox+i*4,y=oy+j*4,o=j*n+i,u=mod(x,WW);if(W[o]=dlIn(q,x,y))any=1;if(!W[o])continue;A[o]=noise(u/(k==='star'?120:54),y/(k==='star'?74:40),4133);B[o]=noise(u/(k==='gem'?23:15),y/(k==='gem'?17:11),4134)}
 if(!any)return null;const at=(M,x,y)=>{const i=min(31,x>>2),j=min(31,y>>2),u=(x-i*4)/4,v=(y-j*4)/4,o=j*n+i;return(M[o]*(1-u)+M[o+1]*u)*(1-v)+(M[o+n]*(1-u)+M[o+n+1]*u)*v},t=[0,0,0];
 return{q,w:(x,y)=>at(W,x,y),
  /* the colour of open ground at a pixel, mixed into c. The edge breaks up into grains */
  g:(x,y,r,r2,c)=>{let w=at(W,x,y);if(w<=0)return c;w=clamp(floor((w+(r2-.5)*.34)*6+.5)/6,0,1);if(!w)return c;const a=at(A,x,y),b=at(B,x,y),G=D.g;let p=G[a+b*.3+(r-.5)*.14<-.16?0:a+b*.3<.2?1:2],m=0,z=D.v;
   if(k==='cap'){const s=a*.5+b+(r-.5)*.2;m=s>.42?.62:s>.32?.3:0}else if(k==='gem'){const s=abs(b);m=s<.022?.75:s<.05?.3:0}else{const s=a+b*.35+(r-.5)*.1;m=s>.42?.62:s>.28?.42:s>.16?.2:0}
   for(let i=0;i<3;i++)t[i]=p[i]+(z[i]-p[i])*m;if(r>(k==='star'?.991:.988)){const s=k==='star'?.95:.7;for(let i=0;i<3;i++)t[i]+=(D.f[i]-t[i])*s}
   for(let i=0;i<3;i++)c[i]+=(t[i]-c[i])*w;return c},
  /* stone and water take part of the colour */
  rock:(x,y,R)=>{const w=at(W,x,y);if(w<=0)return;for(const[l,n]of[[R.face,D.rock],[R.top,D.rock]])l.forEach((c,i)=>{for(let v=0;v<3;v++)c[v]+=(n[i][v]*(l===R.top?1.12:1)-c[v])*w*.85});R.g.forEach((c,i)=>{for(let v=0;v<3;v++)c[v]+=(D.g[i][v]-c[v])*w})},
  sea:(x,y,c)=>{const w=at(W,x,y)*.42;return w>0?[c[0]+(D.sea[0]-c[0])*w,c[1]+(D.sea[1]-c[1])*w,c[2]+(D.sea[2]-c[2])*w]:c}}};
/* for the minimap alone; the large map says nothing */
const dlTone=(c,x,y)=>{const q=dlOf(x,y);if(!q)return c;const w=dlIn(q,x,y);return w?[0,1,2].map(i=>c[i]+(q.D.g[1][i]-c[i])*w):c};

/* ---------- what grows there ---------- */
const DLP={cap:[['#123a52','#1c6078','#2f93a0','#5fcabc','#b4f5dc'],['#3a2560','#5e3c92','#8d62c4','#bd96e6','#ecd8ff'],['#144848','#1f7466','#38a67e','#78d79a','#d0ffc8']],stem:['#5f7a86','#9fb8b8','#dcece0'],gem:[['#4b2f7a','#7a4bb0','#a878dc','#d3adf5','#fbf0ff'],['#2f4a8a','#4a78c0','#78acec','#b2d8ff','#f2fbff'],['#7a2f68','#b04b92','#dc78b8','#f5adda','#fff0fa']],glass:['#12142c','#20244a','#343c74','#6a78b8','#d8e4ff']},DLO='#14182c';
/* a mushroom as tall as a tree: cap R wide and H high on a stalk h high, spots on top, light under the cap */
const dlShroom=(L,W,Hh)=>{const p=pvPen(W,Hh);for(const[cx,R,H0,h,P,T=3]of L){const by=Hh-1,cy=by-h;
  for(let y=cy-1;y<=by;y++){const q=(by-y)/h,w=round(T*(1+(q<.16?(.16-q)*3:0)+(q>.8?(q-.8)*1.4:0)));p.f(cx-w-1,y,w*2+2,1,DLO);if(y<by){p.f(cx-w,y,w*2,1,DLP.stem[1]);p.f(cx-w,y,max(1,w>>1),1,DLP.stem[2]);p.f(cx+w-max(1,w>>1),y,max(1,w>>1),1,DLP.stem[0])}}
  for(let x=-R;x<=R;x++){const u=x/(R+.4),s=sqrt(1-u*u),top=round(cy-H0*s),bot=round(cy+2+s*R*.16);p.f(cx+x,top-1,1,bot-top+3,DLO);for(let y=top;y<=bot;y++){const v=(cy-y)/H0,rim=bot-y;if(rim<max(2,R*.13)){p.f(cx+x,y,1,1,mod(x,3)===0?P[3]:P[4]);continue}const l=-u*.55+v*.75+(flHash(x>>1,y,R)-.5)*.16;p.f(cx+x,y,1,1,P[l>.72?4:l>.4?3:l>.02?2:l>-.3?1:0])}p.f(cx+x,x===-R||x===R?cy:top-1,1,1,DLO)}
  for(const[a,b,r]of[[-.45,.42,.2],[.08,.72,.17],[.42,.36,.16],[-.08,.28,.12],[-.74,.16,.1]]){const X=round(cx+a*R),Y=round(cy-b*H0*sqrt(1-a*a*.6)),r0=max(1,round(r*R*.62));for(let y=-r0;y<=r0;y++){const w=round(sqrt(max(0,r0*r0-y*y))*1.1);if(w)p.f(X-w,Y+round(y*.7),w*2,1,P[4])}}}return p.c};
/* prisms: [x of the foot, half width, height, lean] */
const dlPrism=(L,W,Hh,P)=>{const p=pvPen(W,Hh);for(const[x,w,h,l]of L)for(const s of[0,1])for(let i=0;i<=h;i++){const q=i/h,y=Hh-1-i,k=q>.72?1-(q-.72)/.28:min(1,.8+q*.8),a=w*k,X=x+l*q;if(!s){p.f(X-a-1,y,a*2+2,1,DLO);if(i===h)p.f(X-1,y-1,2,1,DLO)}else if(a>.4){const m=round(X-a),n=max(1,round(a*2)),f=max(1,round(n*.36));p.f(m,y,n,1,P[q>.72?2:1]);p.f(m,y,f,1,P[q>.72?4:3]);p.f(m+f,y,1,1,P[4]);if(n>5)p.f(m+n-2,y,2,1,P[0]);if((i+x)%9===0&&n>4)p.f(m+f+1,y,n-f-3,1,P[2])}}return p.c};
const dlTree=()=>{const c=flBare(34,40,12,['#f4eeff','#a99ad0']),g=c.getContext('2d'),d=g.getImageData(0,0,34,40).data;for(let i=0;i<34*40;i++)if(d[i*4+3]&&flHash(i%34,i/34|0,5)>.8&&i<34*22){const x=i%34,y=i/34|0;g.fillStyle='#d3adf5';g.fillRect(x-1,y,3,2);g.fillStyle='#ffffff';g.fillRect(x,y,1,1)}return c};
const dlRays=()=>{const p=pvPen(15,19);for(let y=8;y<19;y++)p.f(7,y,1,1,'#7a86c8');for(const s of[0,1])for(let i=0;i<8;i++){const a=i/8*TAU,l=i%2?3.4:5.6;for(let q=0;q<=l;q++){const x=7+cos(a)*q,y=7+sin(a)*q;s?p.f(x,y,1,1,q<2?'#ffffff':'#ffe9a0'):p.f(x-1,y-1,3,3,'#3a3a78')}}return p.c};
/* [draw, how it stands (see PVK), light: colour, how high it hangs, how wide] */
const DLART={
 cap0:[()=>dlShroom([[27,25,19,34,DLP.cap[0],4]],54,58),0,['90,240,220',34,46]],cap1:[()=>dlShroom([[20,18,16,42,DLP.cap[1],3]],40,62),0,['190,140,255',42,42]],cap2:[()=>dlShroom([[36,10,9,16,DLP.cap[2],2],[16,15,13,26,DLP.cap[2],3]],48,42),0,['120,240,170',24,38]],cap3:[()=>dlShroom([[14,12,14,30,DLP.cap[0],2]],28,47),0,['90,240,220',30,32]],
 capa:[()=>dlShroom([[6,5,5,7,DLP.cap[0],1],[15,6,6,10,DLP.cap[0],1],[22,4,4,5,DLP.cap[0],1]],28,18),0,['90,240,220',8,26]],capb:[()=>dlShroom([[6,5,5,8,DLP.cap[1],1],[14,4,4,5,DLP.cap[1],1]],20,15),0,['190,140,255',7,22]],capf:[()=>pvSwords(26,15,9,['#123c4c','#1c5e66','#2f8a80','#58b89c','#a4ecc4'],{rise:1.5,drop:.55,ol:DLO}),0],capg:[()=>flCrown(19,14,[[6,9,5],[13,9,5],[9.5,6.5,5.5]],['#123c4c','#1a5460','#287470','#48a088','#8ad8b0'],DLO,{seed:3,dot:'#c8fff0'}),0],
 gem0:[()=>dlPrism([[13,6,34,-7],[35,6,30,9],[24,8,52,0],[17,4,18,-6],[33,4,16,4]],50,56,DLP.gem[0]),0,['200,150,255',20,46]],gem1:[()=>dlPrism([[11,5,26,-5],[20,7,42,3],[29,4,18,6]],40,46,DLP.gem[1]),0,['140,190,255',16,40]],gem2:[()=>dlPrism([[10,5,30,-3],[20,5,22,5]],30,34,DLP.gem[2]),0,['255,150,220',14,34]],gemt:[dlTree,0],
 gema:[()=>dlPrism([[6,3,12,-3],[12,3,16,1],[17,2,8,3]],22,19,DLP.gem[0]),0,['200,150,255',6,22]],gemb:[()=>dlPrism([[5,2,9,-1],[10,3,12,2]],16,15,DLP.gem[1]),0,['140,190,255',5,20]],gemc:[()=>pvSwords(20,13,9,['#5a4a86','#7e6cb0','#a896d4','#d0c2f0','#ffffff'],{rise:1.5,drop:.3,ol:'#2c2250'}),0],
 gla0:[()=>dlPrism([[12,5,24,-8],[26,6,36,5],[19,4,16,-2]],40,39,DLP.glass),0],gla1:[()=>dlPrism([[9,5,18,-4],[17,4,26,3]],26,29,DLP.glass),0],met:[()=>{const c=blob(30,24,[[15,14,10],[8,17,6],[22,17,6]],['#17182e','#2a2c4c','#454a74','#7c84b4'],DLO),g=c.getContext('2d');for(let y=2;y<22;y++)for(let x=2;x<28;x++){const n=abs(noise(x/5,y/4.4,4140));if(n<.075&&g.getImageData(x,y,1,1).data[3]&&g.getImageData(x-1,y,1,1).data[3]&&g.getImageData(x+1,y+1,1,1).data[3]){g.fillStyle=n<.04?'#fff6d0':'#ffb84a';g.fillRect(x,y,1,1)}}return c},0,['255,200,110',8,40]],
 ray:[dlRays,0,['255,240,180',10,26]],sgr:[()=>pvSwords(20,14,11,['#2c3468','#4a5698','#7684c8','#a8b8ec','#f0f6ff'],{rise:1.7,drop:.35,ol:DLO}),0],glb:[()=>dlPrism([[5,2,8,-3],[10,3,12,2]],16,14,DLP.glass),0]};
const DLSET={cap:[['cap0',4],['cap1',3.4],['cap2',4],['cap3',4]],capS:[['capa',3],['capb',3],['capf',4],['capg',3]],gem:[['gem0',2.4],['gem1',3],['gem2',3],['gemt',1.4]],gemS:[['gema',3],['gemb',3],['gemc',4]],star:[['gla0',3],['gla1',3],['met',1.6]],starS:[['ray',3],['sgr',5],['glb',3]]};
const _dlK={},dlK=n=>_dlK[n]||(_dlK[n]=(()=>{const c=DLART[n][0]();return{c,t:DLART[n][1],l:DLART[n][2]}})()),dlPick=(k,q)=>{const L=DLSET[k];return dlK(L[flPick(L.map(a=>a[1]),q)][0])};
const _dlR={},_dlS=new Set(),dlStone=(k,v)=>_dlR[k+v]??=(()=>{const P={cap:['#2c4650','#456a70','#6a9a92','#a8dcc4'],gem:['#453868','#6a5a94','#9484bc','#d0c4ec'],star:['#15172e','#262a4c','#40487a','#8490c4']}[k],s=v?pvBig(P,DLO):pvPeb(P,DLO);s.z=.8;_dlS.add(s);return s})();
/* the climate's own boulders at the foot of cliffs become the land's */
const dlStones=(q,props)=>{for(const p of props)if(p.k==='rock'&&!p.wash&&!_dlS.has(p.s)&&dlIn(q,p.x,p.y)>.5){p.s=dlStone(q.D.k,p.s.width>16?1:0);if(p.r)p.r=min(p.r,6)}};
const DLTUFT={};[['cap','#2f8a80','#8af0cc'],['gem','#9484c4','#f0e6ff'],['star','#4a5698','#c8d6ff']].forEach(([k,a,b])=>{DLTUFT[k]=TUFT.length;TUFT.push([-3,-2,-1,0,1,2,3].map(d=>{const[c,g]=cv(13,8);for(const[bx,hh]of[[4,5],[6,7],[8,5]])for(let i=0;i<hh;i++){g.fillStyle=i>hh-3?b:a;g.fillRect(bx+round(d*(i/hh)**2),7-i,1,1)}return c}))});
const dlPlant=(e,x,y,ph,big)=>{const p={k:big?'tree':'bush',x,y,s:e.c,ph,t:0};if(big)p.r=5;if(e.l){p.glow=e.l[0];p.gh=e.l[1];p.gr=e.l[2]}return p};
/* one tile of 16 pixels. True when the land has taken it (it may stay empty) */
const dlProp=(q,x,y,tx,ty,r,v,props,free)=>{const D=q.D,k=D.k,u=1+noise(mod(x,WW)/170,y/150,4135)*1.3,big=D.big*u;
 if(r<big&&!((tx+ty)&1&&big>.12)){props.push(dlPlant(dlPick(free?k:k+'S',v),x,y,v*9,free));return}
 if(r<big+D.small)props.push(dlPlant(dlPick(k+'S',v),x,y,v*9));else if(r<big+D.small+D.stone)props.push({k:'rock',x,y,s:dlStone(k,v<.45?1:0),r:5});
 else if(H(tx,ty,60)<(k==='star'?.3:.62))props.push({k:'tuft',x:x+floor(v*5)-2,y,b:DLTUFT[k],ph:v*20,bend:0})};
/* a tree or shrub asked for elsewhere (cliffs, camps) */
const dlFlora=(x,y,big)=>{const q=dlOf(x,y);if(!q||dlIn(q,x,y)<H(round(x),round(y),4136))return null;return dlPick(q.D.k+(big?'':'S'),H(round(x),round(y),4137))};

/* ---------- the heart ---------- drafts for the words chat: name, then what a traveller may find or hear there */
const DLHEART={cap:['The Old Glowcap','It breathes. About once an hour.','Somebody has hung a hammock under the cap, and never came back for it.','The light goes out when you talk, and comes back when you listen.'],
 gem:['The Singing Crystal','Put your ear against it. It knows your name, but it can’t say it very well.','A child has scratched a line at the height of her head. The crystal has grown since.','It hums the song you had in your head this morning.'],
 star:['The Fallen Star','It’s still warm. It looks a little embarrassed.','Forty wishes are written on scraps of paper, under small stones.','On clear nights there’s a gap in the sky, right above this place.']};
/* the landmarks, drawn once, when the hero comes near */
const _dlH={},DLHART={
 cap:()=>{const p=pvPen(128,122),P=DLP.cap;p.g.drawImage(dlShroom([[17,16,15,30,P[1],4]],36,52),0,58);p.g.drawImage(dlShroom([[15,14,13,24,P[2],3]],32,44),94,68);p.g.drawImage(dlShroom([[56,54,46,58,P[0],12]],114,118),7,0);
  for(const[x,y]of[[54,70],[70,82],[57,95]]){p.f(x-5,y+3,11,2,DLO);p.f(x-4,y,9,3,P[0][3]);p.f(x-3,y-1,7,1,P[0][3]);p.f(x-4,y+3,9,1,P[0][4]);p.f(x-5,y,1,3,DLO);p.f(x+5,y,1,3,DLO);p.f(x-3,y-2,7,1,DLO)}
  for(let k=0;k<13;k++){const x=20+k*7.4,l=5+floor(flHash(k,2,9)*11),y=66-abs(k-6)*.3;for(let q=0;q<l;q+=2)p.f(x,y+q,1,1,q>l-3?'#ffffff':'#8ff0dc')}return p.c},
 gem:()=>{const p=pvPen(136,122),G=DLP.gem,d=(L,k)=>p.g.drawImage(dlPrism(L,136,122,G[k]),0,0);d([[50,11,82,-14],[88,11,90,16]],0);d([[30,8,54,-14],[108,8,58,14]],1);d([[69,17,112,2]],0);d([[52,8,46,-6],[88,7,40,5]],2);d([[72,8,38,0],[24,5,24,-5],[114,5,26,5]],1);d([[62,4,18,-3],[98,4,20,4],[40,4,16,-2]],2);return p.c},
 star:()=>{const W=132,H0=112,p=pvPen(W,H0),R=['#17182e','#262845','#3f4470','#7480b4'],K='#6a3410',S=['#c8741c','#f0a030','#ffc850','#ffe894','#fffbe0'];p.g.drawImage(blob(124,40,[[62,20,18],[34,20,15],[90,20,15],[16,24,11],[108,24,11]],R,DLO),4,66);
  const cx=67,cy=48,A=.2,edge=(a)=>{const k=mod(a+A+Math.PI/2+TAU/10,TAU/5)-TAU/10,t=abs(k)/(TAU/10),a0=46,b0=21,q=TAU/10;return a0*b0*sin(q)/(a0*sin(abs(k))+b0*sin(q-abs(k)))};
  const ins=(x,y)=>{const u=x-cx,v=y-cy;return hypot(u,v)-edge(atan2(v,u))};for(let y=0;y<100;y++)for(let x=16;x<W-12;x++){const e=ins(x,y);if(e>1.3)continue;if(e>0){p.f(x,y,1,1,K);continue}const u=x-cx,v=y-cy,a=mod(atan2(v,u)+A+Math.PI/2+TAU/10,TAU/5)-TAU/10,d=hypot(u,v);const arm=atan2(v,u)-a,lit=-cos(arm+(a<0?-.9:.9))*.5-sin(arm+(a<0?-.9:.9))*.6,t=lit+.42-(d/46)*.25+(flHash(x>>1,y>>1,7)-.5)*.1;p.f(x,y,1,1,d<8+flHash(x,y,3)*2?S[4]:S[t>.72?4:t>.42?3:t>.1?2:t>-.22?1:0]);if(e>-1.6&&t>.3)p.f(x,y,1,1,S[4])}
  p.g.drawImage(blob(128,34,[[14,20,12],[36,23,11],[58,25,8],[80,25,8],[100,22,11],[116,20,10]],R,DLO),2,78);for(const[x,y,l]of[[30,96,9],[52,102,7],[88,101,8],[106,94,8]])for(let q=0;q<l;q++)p.f(x+q,y+round(sin(q*1.3)*1.4),1,1,q%3?'#ffc850':'#fffbe0');
  p.g.drawImage(dlPrism([[9,5,26,-4],[20,4,16,3]],30,32,DLP.glass),0,76);p.g.drawImage(dlPrism([[12,4,20,-3],[21,5,30,4]],32,36,DLP.glass),100,72);return p.c}};
const dlHeart=k=>_dlH[k]||(_dlH[k]=DLHART[k]());
{const gl=(put,n,L)=>{for(const[x,y]of L){const e=dlK(n);put(e.c,0,x,y,3,{dep:4,...(e.l?{glow:e.l[0],gh:e.l[1],gr:e.l[2]}:{})})}};
 CULX.dl_cap=(s,put,ring)=>{put(dlHeart('cap'),0,0,2,16,{dep:12,glow:'110,245,225',gh:56,gr:120});gl(put,'capa',[[-60,30],[62,34],[-30,48]]);gl(put,'capb',[[36,52],[-84,8],[86,4]]);gl(put,'cap3',[[-98,-26],[100,-30]])};
 CULX.dl_gem=(s,put,ring)=>{put(dlHeart('gem'),0,0,8,40,{dep:30,glow:'200,160,255',gh:44,gr:120});gl(put,'gema',[[-74,20],[76,22],[-42,48]]);gl(put,'gemb',[[46,50],[-88,-14]]);gl(put,'gem2',[[96,-22],[-104,-36]])};
 CULX.dl_star=(s,put,ring)=>{put(dlHeart('star'),0,0,20,54,{dep:46,glow:'255,225,140',gh:50,gr:130});gl(put,'met',[[-92,34],[96,40]]);gl(put,'ray',[[-60,50],[58,54],[-26,64],[104,2]]);gl(put,'gla1',[[-108,-20],[110,-34]])}}
let dlNow=0,dlHere=null;
let dlStep=dt=>{if(dn||cfg.mode!=='earth'){dlNow=0;return}const q=dlOf(hero.x,hero.y),w=q?dlIn(q,hero.x,hero.y):0;if(q)dlHere=q;dlNow+=(w-dlNow)*ease(1.6,dt);if(dlNow<.002)dlNow=0;
 if(!w||sky>.5||hero.fly)return;const k=q.D.k,N=isNight()?1:.55;if(random()<dt*(cfg.calm?3:9)*w*N){const x=cam.x+(random()-.5)*VW*1.1,y=cam.y+(random()-.5)*VH*1.1,up=k!=='star';parts.push({x,y,z:up?2:30+random()*30,vx:(random()-.5)*7+(k==='star'?16:3),vy:(random()-.5)*4,vz:up?5+random()*6:-16,g:0,t:0,l:2+random()*1.6,c:pickFrom(q.D.mote),s:random()<.3?2:1})}};
/* the light of the night there: a glow of its own */
const dlAmb=a=>dlNow&&dlHere&&!hero.fly?a.map((v,i)=>v+(max(v,dlHere.D.amb[i])-v)*dlNow*.8):a;
/* gathering: about half of what stands there is the land's own. '*' is one of the specialties of the nearest country, however far */
const dlGather=(m,j,x,y)=>{const q=dlOf(x,y);if(!q||dlIn(q,x,y)<.5||H(m,j,4138)>.5)return null;const k=q.D.own[floor(H(m,j,4139)*q.D.own.length)];if(k!=='*')return k;const t=nearTown(x,y,40000)?.t,L=CRLAND[t?loreRegion(t):'WE'];return L?L[floor(H(m,j,4142)*L.length)]:'moonwort'};
