'use strict';
/* Places of trade, drawn with the culture kit (the owner, 30 Dec 2026): smithy, tavern and inn are the houses of the land itself (vernacular.js,
   homelands.js) with the tools and the sign of the trade; the market hall, the adventurers' hall and the shrine have a form of their own under the roof
   of the land (taRoof). The shrine holds the stone of the first promise, which belongs to this world: it is no real people's holy place.
   Where they stand and what happens inside: services.js. Loaded after halls.js. Names start with ta. */
const taBlank=new Map(),taBlankOf=w=>{let c=taBlank.get(w);if(!c)taBlank.set(w,c=cv(w,40)[0]);return c};
/* a picture by its key: at once, or a little in each frame when a square is only being looked at (vnAhead) */
const taGet=(k,w,make)=>{const s=HMEMO.get(k);if(s)return s;if(vnWant){vnWant.push([k,make]);return taBlankOf(w)}const g=make();let r;do r=g.next();while(!r.done);HMEMO.set(k,r.value);return r.value};

/* ---------- the roof of the land ---------- over x, y, w wide, d deep, from height z, about h high */
const TAROOF={
 SE:(b,R,x,y,w,d,z,h)=>{b.gable(x,y,w,d,z,h*.8,R(CUM.rib,CUC.vermil),{sag:h*.35});if(w>46)b.gable(x+w*.2,y+2,w*.6,d*.7,z+h*.45,h*.75,R(CUM.rib,CUC.green),{sag:h*.3});for(const u of[x+.6,x+w-1.8])b.pole(u,y+d/2,z+h*.9,4)},
 EA:(b,R,x,y,w,d,z,h)=>{b.hip(x,y,w,d,z,h,R(CUM.rib,CUC.slate),{p:1.6,lift:4,flat:.25});for(const u of[w*.36,w*.64])b.box(x+u-1,y+d*.4,2,2,z+h-1,3,cuM.gd)},
 SA:(b,R,x,y,w,d,z,h)=>{b.box(x+1,y+1,w-2,d-3,z,2.4,CUM.stone(CUC.pink,6,3,61),{cr:2,ch:2});b.onion(x+w/2,y+d*.42,min(d*.42,w*.24),z+2,h*1.15,R(CUM.plain,CUC.white),{sq:.62});b.pole(x+w/2,y+d*.42,z+h*1.1,4);if(w>30)for(const u of[5,w-5]){b.drum(x+u,y+d-6,3,z+2,4,CUM.plain(CUC.red));b.dome(x+u,y+d-6,3.4,z+6,4.6,R(CUM.plain,CUC.white))}},
 ME:(b,R,x,y,w,d,z,h)=>{b.box(x+1,y+1,w-2,d-3,z,2,CUM.plain(CUC.sand),{cr:3,ch:2});const n=w>46?3:1;for(let i=0;i<n;i++){const u=x+w*(i+.5)/n,r=min(d*.4,w/n*.38);b.drum(u,y+d*.42,r,z,3,CUM.plain(CUC.white));b.dome(u,y+d*.42,r+.4,z+3,h*(n>1&&i!==1?.55:.8),R(CUM.plain,CUC.turq));b.pole(u,y+d*.42,z+3+h*(n>1&&i!==1?.55:.8)-1,3)}},
 AF:(b,R,x,y,w,d,z,h)=>{b.hip(x,y,w,d,z,h*1.15,R(CUM.thatch,CUC.thatch),{p:.8});b.box(x+w*.3,y+d*.42,w*.4,2,z+h*1.1,2,CUM.plain(CUC.brown))},
 NE:(b,R,x,y,w,d,z,h)=>{b.hip(x,y,w,d,z,h*.7,R(p=>CUM.tile(p,3),CUC.green),{flat:.35});b.cone(x+w/2,y+d*.45,min(d*.36,w*.2),z+h*.45,h*.8,R(p=>CUM.tile(p,3),CUC.green),{p:.95});b.onion(x+w/2,y+d*.45,2.8,z+h*1.12,6,cuM.gd)},
 WE:(b,R,x,y,w,d,z,h)=>{b.gable(x,y,w,d,z,h,R(p=>CUM.tile(p,3),CUC.red));if(w>46){b.gable(x+w/2-8,y+d*.35,16,d*.62,z+1,h*.8,R(p=>CUM.tile(p,3),CUC.red),{ax:'y',wall:(t0,X,Y,Z,hi,t)=>hypot(X-x-w/2,Z-z-4)<2?cuGlow:wlP(CUC.white,t)})}else b.cone(x+w/2,y+d*.45,4,z+h*.7,8,R(p=>CUM.tile(p,3),CUC.slate))},
 MD:(b,R,x,y,w,d,z,h)=>{b.hip(x,y,w,d,z,h*.72,R(CUM.rib,CUC.vermil),{flat:.15});if(w>46){b.box(x+w/2-4,y+d*.3,8,7,z+3,h*.8,CUM.plaster(CUC.white),{dec:[CUD.arch(x+w/2,z+h*.45,4,6)]});b.hip(x+w/2-5,y+d*.3-1,10,9,z+3+h*.8,4,R(CUM.rib,CUC.vermil))}},
 AM:(b,R,x,y,w,d,z,h)=>{b.gable(x,y+2,w,d-2,z,h*.62,R(CUM.rib,CUC.red));b.free(x+1,y+d-3,w-2,2,CUM.plaster(VNY),X=>{const u=abs(X-x-w/2)/(w/2);return[z-2,z+(u<.2?h*.62:u<.42?h*.4:u<.75?3.4:2)]},{dec:w>30?[CUD.arch(x+w/2,z+1,4,6)]:[]})},
 OC:(b,R,x,y,w,d,z,h)=>{b.gable(x,y,w,d,z,h,R(CUM.thatch,CUC.thatch),{sag:h*.55,p:.9});for(const u of[x+1,x+w-2.4])b.box(u,y+d/2,1.6,2,z+h*1.35,5,CUM.plain(CUC.white))}};
const TAPOST={SE:CUC.gold,EA:CUC.vermil,SA:CUC.pink,ME:CUC.sand,AF:CUC.brown,NE:CUC.white,WE:CUC.brown,MD:CUC.white,AM:CUC.white,OC:CUC.brown},TAFOOT={SE:CUC.red,EA:CUC.white,SA:CUC.red,ME:CUC.sand,AF:CUC.mud,NE:CUC.grey,WE:CUC.grey,MD:CUC.white,AM:CUC.tuff,OC:CUC.basalt};
const taR=snow=>(M,p)=>M(snow?CUC.salt:p);

/* ---------- the market hall ---------- open to the street, goods between the posts */
const TAGOODS=[CUC.vermil,CUC.gold,CUC.green2,CUC.red,CUC.blue,CUC.pink];
function*taMarket(reg,snow,W=60){const R=taR(snow),D=29,P=TAPOST[reg],m=W/2;return yield*cuWork(W,D+3,54,b=>{b.box(1,1,W-2,D,0,2,CUM.stone(TAFOOT[reg],7,3,62));b.box(4,4,W-8,D-14,2,17,CUM.wood(CUC.brown),{dec:[{x:m,z:3,w:W-8,h:13,f:(a,q)=>q>8.6&&q<9.6||q<.8?CUC.brown[3]:abs(mod(a+99,8)-4)<2.6&&(q>9.6&&q<12.4||q>.8&&q<6)?TAGOODS[floor((a+99)/8+(q>9?2:0))%6][q>11.6||q>5?3:2]:CUC.dark[1]}]});
  for(const[i,x]of[[0,5],[1,16],[2,W-24],[3,W-13]]){b.box(x,D-9,8,5,2,4,CUM.wood(CUC.tuff));b.free(x+.6,D-8.6,6.8,4.2,CUM.leaf(TAGOODS[i]),(X,Y)=>[6,7.4+1.6*(1-abs(X-x-4)/4)])}
  for(let i=0;i<5;i++){const x=3+i*(W-8)/4;if(i===2)continue;b.box(x,D-3,2.4,2.4,2,16,CUM.plain(P));b.box(x-.6,D-3.4,3.6,3,16,1.6,CUM.plain(P))}
  TAROOF[reg](b,R,0,1,W,D-.6,18,15);
  /* the sign: a pair of scales */b.box(m-6,D-.6,12,1,9.6,8,CUM.plain(CUC.brown),{dec:[{x:m,z:9.6,w:12,h:8,f:(a,q)=>{const u=abs(a);return u>5||q<.8||q>7?CUC.gold[1]:u<.6||q>5&&q<6&&u<4||abs(u-3.4)<1.7&&q>1.6&&q<2.8||abs(u-3.4)<.5&&q>2&&q<5?CUC.gold[4]:null}}]})})}
const mdHall=(reg,snow)=>taGet('market:'+reg+(snow?1:0),62,()=>taMarket(reg,snow));

/* ---------- the adventurers' hall ---------- strong walls, two long banners, a shield with crossed swords, and a board full of papers */
const taShield=(x,z)=>({x,z,w:15,h:14,f:(a,q)=>{const u=abs(a),in1=q>1&&q<12&&u<(q>5?5:5*(1-((5-q)/4.6)**2)**.5||0);if(in1){const v=abs(q-6.6);if(u+v<1.7||u<.6&&v<3.8||v<.6&&u<3.8||abs(u-v)<.6&&u<2.4)return CUC.gold[4];return a<0?CUC.vermil[3]:CUC.vermil[1]}const d=abs(u-abs(q-6.5)*1.0);return d<.9&&u<7.4&&(q>9||q<4)?(q<3.4?CUC.gold[2]:CUC.white[3]):null}});
function*taHall(reg,snow,W=70){const R=taR(snow),D=29,m=W/2,wall=reg==='AF'?CUM.mud(CUC.mud):reg==='ME'||reg==='SA'?CUM.stone(CUC.sand,7,4,63):reg==='EA'?CUM.stone(CUC.slate,6,3,63):reg==='MD'||reg==='AM'?CUM.plaster(CUC.white):reg==='OC'||reg==='SE'||reg==='NE'?CUM.log(CUC.brown):CUM.stone(CUC.grey,8,4,63);
 return yield*cuWork(W,D+5,60,b=>{b.box(2,2,W-4,D,0,3,CUM.stone(TAFOOT[reg],8,3,64));for(let i=0;i<2;i++)b.box(m-10+i,D+1+i*1.6,20-i*2,1.8,0,2-i,CUM.plain(TAFOOT[reg]));
  const row=[];for(const u of[W*.5-15,W*.5-24].filter(u=>u<W/2-7))for(const s of[-1,1])row.push(CUD.win(m+s*(W/2-u),9,4,6,CUC.dark[1]));b.box(5,5,W-10,D-6,3,21,wall,{dec:[{x:m,z:3,w:16,h:15,f:(a,q)=>{const e=q<8?abs(a)/5.6:hypot(a/5.6,(q-8)/5.6);return e<=1?abs(a)<.6?CUC.dark[0]:abs(a)<1.8&&q>4&&q<6?cuGlow:wlP(CUC.brown,.55-(mod(floor(q),4)===0?.2:0)):e<1.3?CUC.gold[2]:null}},...row]});
  TAROOF[reg](b,R,1,1,W-2,D-1.4,24,18);
  b.box(m-8,D-2,16,2.4,19,14,CUM.wood(CUC.dark),{dec:[taShield(m,19)]});
  for(const s of[-1,1]){const x=m+s*(W/2-15)-3.5;b.free(x,D-.8,7,1,(top,X,Y,Z,hi,t)=>{const u=X-x-3.5;return abs(u)>2.6?wlP(CUC.gold,.7):hypot(u,Z-14)<1.7?wlP(CUC.gold,.9):wlP(CUC.vermil,.62-(X-x>4?.14:0))},X=>[5+abs(X-x-3.5)*.9,22]);
   /* braziers */const c=m+s*12;b.box(c-1.5,D+1,3,3,0,6,CUM.plain(CUC.dark));b.box(c-2.4,D+.6,4.8,3.8,6,1.6,CUM.plain(CUC.dark));b.cone(c,D+2.4,2,7.6,5,(top,X,Y,Z)=>Z>10?CUC.gold[4]:CUC.vermil[3])}
  /* the board */const q=W-15;b.box(q,D+2,1.4,1.4,0,11,CUM.plain(CUC.brown));b.box(q+10,D+2,1.4,1.4,0,11,CUM.plain(CUC.brown));b.box(q-.6,D+2.4,12.8,1.4,4,8,CUM.wood(CUC.brown),{dec:[{x:q+5.8,z:4,w:12,h:8,f:(a,z)=>[[-3.6,4.6],[.2,4.2],[3.8,4.8],[-2.6,1.4],[2,1.2]].some(([u,v])=>abs(a-u)<1.5&&z>v&&z<v+2.5)?CUC.white[4]:null}]})})}

/* ---------- the shrine ---------- a small open roof over a standing stone that glows: whoever asks first may pass */
function*taShrine(reg,snow){const R=taR(snow),W=34,D=24,m=17;return yield*cuWork(W,D+5,48,b=>{const F=TAFOOT[reg],P=TAPOST[reg];b.box(1,1,W-2,D,0,2,CUM.stone(F,7,2,65));b.box(4,3,W-8,D-4,2,2,CUM.stone(F,6,2,66));for(let i=0;i<2;i++)b.box(m-6,D+i*1.7,12,1.8,0,3-i*1.4,CUM.plain(F));
  for(const x of[6,W-8.4])for(const y of[5,D-5])b.box(x,y,2.4,2.4,4,18,CUM.plain(P));
  b.free(m-4,D/2+2,8,4,(top,X,Y,Z,hi,t)=>{const u=X-m,q=Z-6;return abs(hypot(u,q-7)-2.6)<.8||abs(u)<.6&&q>0&&q<4?rgb('#bff8ff'):wlP(CUC.slate,.62+(X<m?.12:-.08))},X=>[4,18-abs(X-m)*.7]);
  b.box(m-4.5,D-3,9,2.6,4,1.4,CUM.plain(CUC.grey));for(const[x,p]of[[m-3.5,CUC.gold],[m-.6,CUC.vermil],[m+2.2,CUC.white]])b.box(x,D-2.4,1.6,1.4,5.4,1.6,CUM.plain(p));
  TAROOF[reg](b,R,2,2,W-4,D-4,22,12)})}
const hmShrine=(reg,snow)=>taGet('shrine:'+reg+(snow?1:0),36,()=>taShrine(reg,snow));

/* ---------- smithy, tavern, inn ---------- the house of the land, and what the trade puts before it (vnWork: o.plus) */
const taBoard=(b,x,y,z,p,f)=>{b.box(x+5,y,1.4,1.4,0,z+9,CUM.plain(CUC.brown));b.box(x,y+.6,11.4,1.4,z,9,CUM.plain(p),{dec:[{x:x+5.7,z,w:11.4,h:9,f:(a,q)=>abs(a)>4.8||q<.8||q>8?CUC.gold[1]:f(a,q-.4)}]})};
const TAPLUS={
 smith:K=>{const{b,w,D,h}=K;taBoard(b,0,D+3,13,CUC.dark,(a,q)=>q>4.4&&q<7&&a>-3.6&&a<2.6||abs(a+.4)<.8&&q>.8&&q<5?CUC.white[3]:null);
  /* the forge chimney glows at its foot */const c=w-11;b.box(c,D-9,8,8,0,h+5,CUM.stone(CUC.grey,4,3,67),{dec:[{x:c+4,z:0,w:6,h:7,f:(a,q)=>hypot(a/2.8,q<3?0:(q-3)/3)<1?q<2?CUC.gold[4]:q<4?CUC.vermil[4]:CUC.vermil[2]:null}]});b.box(c+1.4,D-7.6,5.2,5.2,h+5,4,CUM.stone(CUC.grey,4,2,68));b.box(c+2.4,D-6.6,3.2,3.2,h+9,.8,CUM.plain(CUC.dark));
  /* anvil on its block */const x=w-16;b.box(x+1,D+2.6,4,3,0,2.6,CUM.wood(CUC.brown));b.box(x,D+2.6,6.4,2.6,2.6,2.4,CUM.plain(CUC.slate));b.box(x-1.6,D+3.2,1.8,1.4,3.6,1.2,CUM.plain(CUC.slate))},
 tavern:K=>{const{b,w,D,h,m}=K;taBoard(b,0,D+3,13,CUC.dark,(a,q)=>{const u=abs(a),v=abs(q-4);return u+v<1.8||u<.7&&v<3.6||v<.7&&u<3.6?CUC.gold[4]:u*v>5&&u<4&&v<3.4&&(floor(a+9)+floor(q))%3===0?rgb('#c8a0ff'):null});
  for(const x of[2.6,w-6])b.free(x,D-.6,3.6,1,(top,X,Y,Z,hi,t)=>hypot(X-x-1.8,Z-h+4)<1.2?CUC.gold[4]:mod(Z,5)<1?rgb('#b98cf0'):rgb(X-x>2?'#4a2a78':'#6a3fa8'),X=>[2+abs(X-x-1.8)*1.1,h]);
  /* a cauldron of light, and barrels */const c=w-11;b.drum(c+4,D+3.6,3.6,0,4.6,CUM.plain(CUC.dark));b.drum(c+4,D+3.6,2.7,4.6,.8,()=>rgb('#c98cff'));b.dome(c+3,D+3.4,1.2,5.4,1.6,()=>rgb('#f0dcff'));b.dome(c+5.4,D+3.2,.9,6.6,1.4,()=>rgb('#f0dcff'));if(K.wide)b.drum(m+9,D+2.2,2.4,0,5,(top,X,Y,Z,hi,t)=>top?wlP(CUC.tuff,.8):mod(Z,4)<1?wlP(CUC.dark,.5):wlP(CUC.brown,t))},
 inn:K=>{const{b,w,D,h,m}=K;taBoard(b,0,D+3,13,CUC.blue,(a,q)=>hypot(a+.4,q-4)<3.1&&hypot(a-1.2,q-4.8)>2.4?CUC.gold[4]:hypot(a-2.6,q-5.6)<.8||hypot(a-3.2,q-2)<.6?CUC.white[4]:null);
  /* a lantern on a post, a bench, a box of flowers */const x=w-5;b.box(x,D+2.4,1.4,1.4,0,13,CUM.plain(CUC.dark));b.box(x-1.4,D+2,4.2,2.6,9,5,(t0,X,Y,Z)=>Z>12.6||t0?CUC.dark[1]:rgb(X<x+.6?'#fff3b8':'#ffd86a'));if(K.wide){b.box(m+7,D+2,8,2.4,0,2.8,CUM.wood(CUC.tuff));b.box(m+6,D-.4,7,1.6,h-7,2,CUM.wood(CUC.brown));b.free(m+6,D-.4,7,1.6,CUM.leaf(CUC.pink),()=>[h-5,h-3.2])}}};
/* styles that have no house of their own in the tables fall back on a near one */
const taStyle=k=>VN[k]?k:{AF:'af_forest',SA:'sa_plain',ME:'me_persia',NE:'ne_izba',WE:'we_fach',MD:'md_italy',AM:'am_mexico',OC:'oc_aus',SE:'se_malay',EA:'ea_north'}[k]||'we_fach';
const taHouse=(kind,key,w,snow,n=0)=>{const s=taStyle(key),W=round(w);return taGet(kind+':'+s+W+(snow?1:0)+n,W+2,()=>vnWork(s,W,kind==='smith'?1:2,n,n>>1,snow,{plus:TAPLUS[kind]}))};
const taBig=(reg,w,snow)=>taGet('guild:'+reg+round(w)+(snow?1:0),round(w)+2,()=>taHall(reg,snow,round(w)));
