'use strict';
/* Ordinary houses by culture (the owner, 30 Dec 2026): the ten lore regions are too broad for homes, so they are split into styles:
   Africa, Middle East and Central Asia, Southeast Asia here, the other seven in homelands.js. Each style is how people really built there.
   The great halls follow the same styles (halls.js). STYLES (city.js) still gives paving, market halls and shrines.
   vnOf(town) gives the key of a style, or the plain region where there is none yet. cityHouse(key, ...) draws it.
   To add a style: a rule in VNLAND and a row in VN. A house is w wide, 20 deep and about 40 high at one floor; the door is in the middle of its front.
   Painted walls are our own simple shapes, never a copy of a family's or a people's own design. Loaded after culture.js, names start with vn. */
const VNLAND={
 af_sahel:'Mali,Niger,Burkina Faso,Chad,Senegal,The Gambia',af_forest:'Ghana,Ivory Coast,Togo,Benin,Nigeria,Liberia,Sierra Leone,Guinea,Guinea Bissau',af_horn:'Ethiopia,Eritrea,Djibouti',
 af_swahili:'Comoros,Seychelles,Somalia,Somaliland',af_nubia:'Sudan',af_south:'South Africa,Lesotho,eSwatini,Zimbabwe,Botswana,Namibia',af_mada:'Madagascar,Mauritius,Reunion',
 me_kasbah:'Morocco,Western Sahara,Mauritania',me_medina:'Algeria,Tunisia,Libya',me_nile:'Egypt',me_levant:'Israel,Palestine,Jordan,Lebanon,Syria',me_gulf:'Saudi Arabia,Kuwait,Bahrain,Qatar,United Arab Emirates,Oman',me_yemen:'Yemen',
 me_persia:'Iran,Iraq,Afghanistan,Pakistan',me_central:'Uzbekistan,Turkmenistan,Tajikistan,Kazakhstan,Kyrgyzstan',me_caucasus:'Armenia,Azerbaijan',
 se_mekong:'Thailand,Laos,Cambodia,Myanmar',se_viet:'Vietnam',se_malay:'Malaysia,Brunei,Singapore,Indonesia,Christmas Island,Cocos Islands',se_phil:'Philippines',se_prow:'East Timor'};
const VNC={};for(const k in VNLAND)for(const c of VNLAND[k].split(','))VNC[c]=k;
/* places where a border does not tell enough */
const VNFINE={};/* country: (latitude, longitude) => style or '' (homelands.js) */
const vnOf=t=>{if(t.vn)return t.vn;const c=t.country,la=latOf(t.y),lo=lonOf(t.x);let k=VNC[c]||loreRegion(t);
 if(c==='Nigeria'&&la>9.8||/^(Ghana|Benin|Togo|Ivory Coast)$/.test(c)&&la>9.3||c==='Cameroon'&&la>9)k='af_sahel';
 if(c==='Kenya'&&lo>39||c==='Tanzania'&&lo>38.4||c==='Mozambique'&&lo>39)k='af_swahili';if(c==='Egypt'&&la<25)k='af_nubia';if(c==='Algeria'&&la<33)k='me_kasbah';
 if(c==='Indonesia'){if(lo>98.3&&lo<101.7&&la<1&&la>-2.6)k='se_minang';else if(la<-5.7&&la>-9&&lo>105&&lo<116)k='se_java';else if(lo>118.6&&lo<130.9)k='se_prow'}
 const q=VNFINE[c]?.(la,lo);if(q)k=q;
 return t.vn=k};

/* ---------- parts ---------- */
const vnMix=(p,q,h)=>(top,x,y,z,hi,t,e,o)=>(z<h?p:q)(top,x,y,z,hi,t,e,o);
/* woven mats, palm leaf or bamboo */
const vnMat=p=>(top,x,y,z,hi,t)=>wlP(p,t+((mod(floor(x/2)+floor(z/2),2)?.09:-.09)));
/* houses for the squares around the hero are drawn a little in each frame, before he comes near: vnWant collects what a square will ask for */
let vnWant=null,vnJob=null,vnAt=0,vnSeen=new Set();const vnTodo=[],vnBlank=cv(26,40)[0];
const vnAhead=()=>{if(dn||cfg.mode!=='earth')return;if(vnJob){const t=performance.now();do{const r=vnJob[1].next();if(r.done){if(!HMEMO.has(vnJob[0]))HMEMO.set(vnJob[0],r.value);vnJob=null;break}}while(performance.now()-t<2);return}
 while(vnTodo.length){const[k,a,h,sn]=vnTodo.shift();if(!HMEMO.has(k)){vnJob=[k,typeof a==='function'?a():h?vhWork(h,sn):vnWork(...a)];return}}
 if(++vnAt%3)return;const cx=floor(hero.x/C),cy=floor(hero.y/C);for(let R=0;R<=5;R++)for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++){if(max(abs(i),abs(j))!==R)continue;const k=(cx+i)+','+(cy+j);if(vnSeen.has(k))continue;if(vnSeen.size>600)vnSeen=new Set();vnSeen.add(k);const x=(cx+i)*C,y=(cy+j)*C;for(const t of townsNear(x+C/2,y+C/2,C))if(VN[vnOf(t)]){vnWant=vnTodo;try{cityProps(t,x,y,x+C,y+C,[])}finally{vnWant=null}}return}};
/* one house: h height of the wall, C wall ramp, R roof ramp (white under snow), rf(material) gives the roof's material */
const vnHouse=(...a)=>{const g=vnWork(...a);let r;do r=g.next();while(!r.done);return r.value};
const vnWork=(key,w,fl,wi,ri,snow,o={})=>{const S=VN[key],f1=S.fl?S.fl(fl):fl,D=(S.D||20)+(w>40?6:0),h=13+(f1-1)*6,m=w/2,C=S.w[wi%S.w.length],R=S.r[ri%S.r.length],v=(wi*2+ri+(w>>1))%3,rf=q=>snow?CUM.plain(CUC.salt):q(R);
 return cuWork(w,D+(o.plus?8:3),h+24,b=>{const K={b,w,D,h,m,C,R,v,fl:f1,rf,snow,wide:w>27,
   /* a flat roof with a low rim, lived on */
   terr:(x,y,W,d,z,H,M,q={})=>{const r=q.rim??2;b.free(x,y,W,d,(top,X,Y,Z,hi,t,e,s)=>{const i=min(X-x,x+W-1-X,Y-y,y+d-1-Y);return top&&snow?wlP(CUC.salt,t):top&&i>=1.5?wlP(q.floor||C,.5+(mod(X+Y*2,5)===0?-.08:0)-(X-x<4||Y-y<4?.2:0)):M(top,X,Y,Z,hi,t,e,s)},(X,Y)=>{const i=min(X-x,x+W-X,Y-y,y+d-Y);return[z,z+H+(i<1.6?r:0)]},{fl:1,dec:q.dec})},
   /* windows for every floor that clear the door */
   win:(q=x=>CUD.win(x[0],x[1],3,4,cuDk),z0=0,gap=7)=>{const l=[],n=floor((w-9)/gap)+1;for(let i=0;i<f1;i++)for(let j=0;j<n;j++){const x=round(m+(j-(n-1)/2)*gap)+.5,z=z0+5+i*6+(i?2:0);if(i===0&&abs(x-m)<7)continue;l.push(q([x,z,i]))}return l},
   posts:(xs,y,z,H,p=CUC.brown)=>{for(const x of xs)b.box(x,y,1.6,1.6,z,H,CUM.plain(p))},
   legs:(z,y1=D-3)=>{for(const x of[3,m-1,w-5])for(const y of[4,y1])b.box(x,y,2,2,0,z,CUM.plain(CUC.brown))},
   stair:(z,p=CUC.brown)=>{for(let i=0;i<3;i++)b.box(m-3.5,D-2+i*1.6,7,1.7,0,max(1,z*(1-i/3)-.6),CUM.wood(p))}};
  S.d(K);if(o.plus)o.plus(K);
  if(o.smoke&&S.sm!==0)b.box(w-11,4,4,4,h-2,S.sm||(key[0]==='s'?9:4),CUM.plain(CUC.grey));
  if(o.shop){const p=[tint(o.shop,.55),tint(o.shop,.78),o.shop,o.shop,tint(o.shop,1.15)].map(rgb),z=S.sz||13;b.free(3,D-3,w-6,4.5,(top,X)=>wlP(mod(X,6)<3?p:CUC.white,.72),(X,y)=>[z-(y-D+3)*.4,z+1.2-(y-D+3)*.4]);b.box(3,D-1,5,3,0,4,CUM.wood(CUC.tuff));b.box(4,D-1,1,1,4,1.4,CUM.plain(CUC.vermil));b.box(6,D-1,1,1,4,1.4,CUM.plain(CUC.gold))}})};
const vnTile=CUM.tile,vnDoor=(x,z=0,p=CUC.brown,h=11)=>CUD.door(x,z,7,h,p),vnArch=(x,z,p=CUC.brown,r=CUC.white[4],h=11)=>({x,z,w:10,h:h+2,f:(a,q)=>{const e=q<h-3.5?abs(a)/3.5:hypot(a/3.5,(q-h+3.5)/3.5);return e<=1?abs(a)<.6?p[0]:abs(a)<1.7&&q>4&&q<6?cuGlow:wlP(p,.55-(mod(floor(q),4)===0?.2:0)):e<1.42?r:null}});
const vnAw=(x,z,r)=>({x,z,w:5,h:6,f:(a,q)=>{const e=q<3?abs(a)/1.6:hypot(a/1.6,(q-3)/1.7);return e<=1?q>2.5?[255,240,190]:cuGlow:e<1.8?r:null}});
const vnFrieze=(z,h,f)=>({x:0,z,w:999,h,f});
const vnThatch=CUM.thatch;

/* w: wall ramps, r: roof ramps, d: how it is built */
const VN={
 /* ---- Africa ---- */
 /* the Sahel: walls of river mud, renewed by hand every year; beams stay in the wall as a ladder */
 af_sahel:{w:[CUC.mud,CUC.tuff,CUC.sand],r:[CUC.mud],d:K=>{const{b,w,D,h,m,C,v,wide}=K,M=CUM.mud(C);K.terr(2,2,w-4,D-3,0,h,M,{dec:[vnArch(m,0,CUC.brown,C[1]),...K.win(([x,z])=>CUD.slit(x,z,4))]});
   for(const x of wide?[3.5,m-6,m+6,w-3.5]:[3.5,m,w-3.5])b.rev(x,D-2.6,2,h-1,x===m?9:7,M,u=>u<.6?1:1-(u-.6)*1.9,{sq:.8});for(let i=0;i<K.fl;i++)for(let x=5;x<w-3;x+=5)if(i||abs(x-m)>5)b.free(x,D-1,1,2.2,CUM.plain(CUC.brown),()=>[h-4-i*6,h-2.8-i*6]);
   if(wide&&v!==1){b.drum(w-8,8,4.6,h,6,M);b.cone(w-8,8,6,h+6,6,K.rf(()=>vnThatch(CUC.thatch)))}}},
 /* the forest coast: a high thatch over walls that are red at the foot and white above */
 af_forest:{w:[CUC.white,CUC.sand],r:[CUC.thatch,CUC.brown],d:K=>{const{b,w,D,h,m,C,v}=K,red=(top,x,y,z,hi,t)=>{const u=mod(x,8)-4,q=hypot(u,z-3);return abs(q-2.2)<.6||q<.7?wlP(CUC.red,.85):wlP(CUC.red,t-.08)};b.box(3,3,w-6,D-4,0,h+1,vnMix(red,CUM.plaster(C),6),{dec:[vnDoor(m),...K.win(([x,z])=>CUD.win(x,z+2,3,4,CUC.brown[0]))]});
   if(v===1)b.gable(1,1,w-2,D-1.6,h,14,K.rf(vnThatch));else b.hip(0,1,w,D-1.4,h,14,K.rf(vnThatch));if(K.wide)K.posts([3,w-5],D-.5,0,h,CUC.brown)}},
 /* the Ethiopian highlands: round houses of stone, or square ones with beams laid through the wall */
 af_horn:{w:[CUC.tuff,CUC.grey,CUC.red],r:[CUC.thatch,CUC.brown],d:K=>{const{b,w,D,h,m,C,v,fl}=K;if(v===1||fl>1){const M=(top,x,y,z,hi,t,e,q)=>!top&&z>4&&mod(z,6)<1.2?wlP(CUC.brown,t):CUM.mud(C)(top,x,y,z,hi,t,e,q);K.terr(2,3,w-4,D-4,0,h,M,{dec:[vnDoor(m),...K.win()]});for(let x=4;x<w-3;x+=5)b.free(x,D-1,1.8,1.5,CUM.plain(CUC.brown),()=>[h-1.4,h+.4]);b.box(w-10,6,6,5,h,3,vnThatch(CUC.thatch))}
   else{const r=min(m-1.5,13);b.drum(m,D/2+1,r-1.6,0,h,CUM.stone(C,6,4,5),{dec:[vnDoor(m),...(K.wide?[CUD.win(m-9,5,3,4,cuDk),CUD.win(m+9,5,3,4,cuDk)]:[])]});b.cone(m,D/2+1,r+1,h,14,K.rf(vnThatch),{sq:.8});b.pole(m,D/2+1,h+13,4,CUC.white);b.box(m-1.5,D/2,3,2,h+12.5,2,CUM.plain(CUC.brown))}}},
 /* the Swahili coast: coral stone and lime, benches by the door, and doors carved deeper than any other */
 af_swahili:{w:[CUC.white,CUC.sand,CUC.pink],r:[CUC.thatch],d:K=>{const{b,w,D,h,m,C,v}=K,dr={x:m,z:0,w:12,h:13,f:(a,q)=>abs(a)>4.6||q>10.6?mod(a+q,2)<1?CUC.brown[3]:CUC.brown[1]:abs(a)<.6?CUC.brown[0]:mod(a+9,2.4)<1&&mod(q,3)<1?CUC.gold[3]:wlP(CUC.brown,.5)},M=CUM.plaster(C),d={dec:[dr,...K.win(([x,z])=>vnAw(x,z,CUC.brown[1]))]};
   if(v===1&&K.fl<2){b.box(3,3,w-6,D-4,0,h,M,d);b.hip(0,0,w,D,h,11,K.rf(vnThatch),{flat:.1})}else{K.terr(2,3,w-4,D-4,0,h,M,d);for(let x=3;x<w-3;x+=4)b.box(x,D-2,2,1.6,h+1.6,2,M);if(K.fl>1){b.box(4,D-1,w-8,2.4,h-7.5,1,CUM.wood(CUC.brown));for(let x=4;x<w-4;x+=3)b.box(x,D+.8,1,.9,h-7,3.4,CUM.plain(CUC.brown))}}
   for(const x of[3,w-8])b.box(x,D-1,5,3,0,3,M)}},
 /* Nubia: a white or yellow front, painted by the people who live behind it */
 af_nubia:{w:[CUC.white,CUC.gold,CUC.turq,CUC.pink],r:[CUC.sand],d:K=>{const{b,w,D,h,m,C,v}=K,A=[CUC.blue,CUC.vermil,CUC.turq][v],Q=C===A?CUC.gold:A,band=vnFrieze(0,99,(a,q)=>{const x=a-.5;if(q<3)return mod(x,6)<3?Q[2]:Q[3];if(q>h-3.5&&q<h)return abs(mod(x,6)-3)<(h-q)*.9?Q[2]:null;return null});K.terr(2,3,w-4,D-4,0,h,CUM.plaster(C),{floor:CUC.sand,dec:[vnArch(m,0,Q,CUC.white[4]),...K.win(([x,z])=>CUD.win(x,z,3,4,Q[1])),{x:m-8,z:h-6,w:3,h:3,f:(a,q)=>hypot(a,q-1.5)<1.6?CUC.vermil[3]:null},{x:m+8,z:h-6,w:3,h:3,f:(a,q)=>hypot(a,q-1.5)<1.6?CUC.gold[3]:null},{...band,w:200}]});
   b.free(m-8,D-3,16,2,CUM.plaster(C),X=>[h,h+3+5*sqrt(max(0,1-((X-m)/8)**2))],{dec:[{x:m,z:h+2,w:8,h:5,f:(a,q)=>q<4-abs(a)&&q>.6?Q[2]:null}]});if(K.wide)b.free(4,5,10,11,CUM.mud(CUC.sand),X=>[h,h+6*sqrt(max(0,1-((X-9)/5)**2))])}},
 /* southern Africa: the front wall carries the painting, and stands higher than the roof behind it */
 af_south:{w:[CUC.white,CUC.sand],r:[CUC.thatch,CUC.brown],d:K=>{const{b,w,D,h,m,C,v,fl}=K,P=[CUC.blue,CUC.vermil,CUC.green,CUC.gold];if(v===2&&fl<2){const r=min(m-1.5,13);b.drum(m,D/2+1,r-1.6,0,h,(t0,x,y,z,hi,t)=>z>3&&z<7?wlP(P[mod(floor((x+z)/4),2)?1:3],t):CUM.plaster(C)(t0,x,y,z,hi,t),{dec:[vnDoor(m)]});b.cone(m,D/2+1,r+1,h,13,K.rf(vnThatch),{sq:.8});return}
   b.box(3,3,w-6,D-6,0,h-1,CUM.plaster(CUC.mud));b.gable(1,1,w-2,D-4,h-1,10,K.rf(vnThatch));b.free(1,D-4,w-2,3,CUM.plain(C),X=>{const u=abs(X-m);return[0,h+(u>m-5?3.5:u<5?4:u<8?2:0)]},{fl:1,dec:[vnDoor(m,0,P[v]),{x:m,z:0,w:w-4,h:h+4,f:(a,q)=>{const u=abs(a);if(u<5.4)return q>11.6&&q<h+3&&u<3-(q-12)*.4?P[(v+1)%4][2]:null;const x=u-5.4,L=m-8;if(q<1.4)return CUC.dark[0];if(q>h-2&&q<h-1||x<.9||abs(x-L)<.6)return CUC.dark[0];if(x>L)return P[(v+2)%4][2];const s=mod(q-1.4,h-3.4)/(h-3.4),k=abs(x-L/2)/(L/2);return k+abs(s-.5)*2<.42?CUC.gold[3]:k+abs(s-.5)*2<.62?CUC.dark[0]:k+abs(s-.5)*2<1.05?P[(v+(a>0?1:0))%4][2]:null}}]})}},
 /* Madagascar: tall houses of red brick, a veranda on thin posts, horns where the gable boards cross */
 af_mada:{w:[CUC.red,CUC.mud],r:[CUC.brown,CUC.thatch,CUC.red],fl:f=>min(3,f+(f<2?0:0)),d:K=>{const{b,w,D,h,m,C,R}=K;b.box(3,3,w-6,D-6,0,h,CUM.stone(C,5,3,7),{dec:[vnDoor(m),...K.win(([x,z])=>CUD.win(x,z,3,4,CUC.white[3]))]});b.gable(1,1,w-2,D-3,h,13,K.rf(R===CUC.thatch?vnThatch:vnTile));for(const x of[2,w-3])for(const q of[-1,1])b.free(x,D/2-1+q*1.5,1.4,2,CUM.plain(CUC.brown),()=>[h+11,h+16]);
   if(K.fl>1){K.posts([2,m-7,m+5.5,w-4],D-1.6,0,h-1,CUC.white);b.box(2,D-4,w-4,4,h-7.4,1.2,CUM.wood(CUC.brown));for(let x=3;x<w-3;x+=3)b.box(x,D-1,1,.9,h-7,3.4,CUM.plain(CUC.white))}}},

 /* ---- Middle East and Central Asia ---- */
 /* the Atlas and the western desert: rammed earth that leans inward, patterns cut in while it is wet */
 me_kasbah:{w:[CUC.red,CUC.mud,CUC.tuff],r:[CUC.mud],d:K=>{const{b,w,D,h,m,C,v,wide}=K,cut=vnFrieze(h-6,5,(a,q)=>{const u=abs(mod(a-.5,6)-3);return abs(u+abs(q-2.5)-2.4)<.6?C[0]:null}),M=CUM.mud(C);b.box(2,3,w-4,D-4,0,h+1,M,{bat:1.4,dec:[vnArch(m,0,CUC.brown,C[4]),...K.win(([x,z])=>CUD.slit(x,z,4)),{...cut,w:200}]});
   for(const x of wide&&v!==2?[2,w-9]:[])b.box(x,5,7,D-7,0,h+8,M,{bat:1.2,dec:[{x:x+3.5,z:h+2,w:6,h:5,f:(a,q)=>abs(abs(a)+abs(q-2.5)-2)<.6?C[0]:hypot(a,q-2.5)<.9?cuDk:null}]});for(const x of wide&&v!==2?[2,7,w-9,w-4]:[2,w-5])b.box(x,D-3,2.4,2,h+(wide&&v!==2?7:1),3.4,M);if(!wide||v===2)for(const x of[2,w-5])b.box(x,4,2.4,2,h+1,3.4,M)}},
 /* the old towns of the north coast: white cubes, blue doors, small domes */
 me_medina:{w:[CUC.white,CUC.salt,CUC.sand],r:[CUC.white],d:K=>{const{b,w,D,h,m,C,v}=K,M=CUM.plaster(C);K.terr(2,3,w-4,D-4,0,h,M,{rim:2.4,dec:[vnArch(m,0,CUC.blue,CUC.tuff[3],11),...K.win(([x,z])=>({x,z,w:5,h:5,f:(a,q)=>abs(a)<2&&q<4?mod(floor(a+9)+floor(q),2)?cuGlow:CUC.blue[2]:CUC.blue[1]}))]});
   if(v!==1){b.dome(K.wide?w-10:m,9,K.wide?6.5:7,h,8,M);b.pole(K.wide?w-10:m,9,h+7,3,CUC.blue)}else{b.box(4,5,9,7,h,7,M,{dec:[CUD.arch(8.5,h,4,5,CUC.blue[1])]});b.box(w-10,7,5,1,h,4,CUM.plain(CUC.vermil))}}},
 /* the Nile: mud brick, a painted front, and a tower for the pigeons */
 me_nile:{w:[CUC.tuff,CUC.mud,CUC.turq],r:[CUC.sand],d:K=>{const{b,w,D,h,m,C,v,wide}=K;K.terr(2,3,w-4,D-4,0,h,C===CUC.turq?CUM.plaster(C):CUM.mud(C),{floor:CUC.tuff,dec:[vnDoor(m,0,[CUC.green,CUC.blue,CUC.brown][v]),...K.win(([x,z])=>CUD.win(x,z,3,4,CUC.white[3])),{x:m,z:0,w:w,h:2.4,f:()=>C[1]}]});
   if(wide){const x=v===1?9:w-9;b.rev(x,9,5,h,15,CUM.plaster(CUC.white),u=>1-u*.5,{sq:.8,dec:[]});for(let j=0;j<3;j++)for(const a of[-2,1])b.free(x+a+(j&1?1:0),13-j*.6,1.2,1,CUM.plain(CUC.dark),()=>[h+3+j*3.5,h+4.6+j*3.5])}else{K.posts([5,w-8],14,h,5);b.free(4,6,w-9,10,vnThatch(CUC.thatch),()=>[h+5,h+6.6])}}},
 /* the Levant: pale stone, three arches over the door, a red roof or a flat one */
 me_levant:{w:[CUC.sand,CUC.white,CUC.tuff],r:[CUC.vermil,CUC.red],d:K=>{const{b,w,D,h,m,C,v,fl}=K,M=CUM.stone(C,6,4,9),d=[vnArch(m,0,[CUC.brown,CUC.green,CUC.blue][v],C[4])],tri=fl>1?[-5,0,5].map(a=>vnAw(m+a,h-8,CUC.white[4])):[];d.push(...tri,...K.win(([x,z,i])=>i===fl-1&&fl>1&&abs(x-m)<8?{x:-9,z:0,w:0,h:0,f:()=>null}:vnAw(x,z,CUC.white[4])));if(v===1){K.terr(2,3,w-4,D-4,0,h,M,{dec:d});b.dome(m,10,7,h,6,M)}else{b.box(3,3,w-6,D-4,0,h,M,{dec:d});b.hip(1,1,w-2,D-1,h,9,K.rf(vnTile))}
   if(fl>1){b.box(m-8,D-1,16,2.6,h-9.4,1,CUM.plain(C));for(let x=m-8;x<m+8;x+=3)b.box(x,D+1,1,.8,h-9,3,CUM.plain(CUC.slate))}}},
 /* the Gulf: plaster over coral, and a tower that catches the wind and sends it down */
 me_gulf:{fl:f=>min(f,2),w:[CUC.sand,CUC.white,CUC.tuff],r:[CUC.sand],d:K=>{const{b,w,D,h,m,C,v,wide}=K,M=CUM.plaster(C);K.terr(2,3,w-4,D-4,0,h,M,{rim:3,dec:[vnDoor(m,0,CUC.brown,11),...K.win(([x,z])=>({x,z,w:5,h:6,f:(a,q)=>abs(a)<1.7&&q<4.6?q>3.4?CUC.white[4]:cuGlow:C[1]})),{x:m,z:h-1,w:w-6,h:2.4,f:a=>mod(a+99,4)<1.4?C[0]:null}]});
   const T=(x,y)=>{b.box(x,y,8,7,h,11,M,{dec:[x+2.5,x+5.5].map(q=>CUD.rect(q,h+4,1,5,C[0]))});b.box(x-.6,y-.6,9.2,8.2,h+10,1.6,CUM.plain(C))};if(wide){T(v===1?4:w-12,5)}else if(v)T(m-4,4);else{b.box(4,5,8,7,h,6,M);b.box(w-10,12,6,1,h,4,CUM.plain(CUC.brown))}}},
 /* Yemen: tower houses of brown brick, every floor drawn in white, and coloured glass in half moons */
 me_yemen:{w:[CUC.mud,CUC.brown,CUC.tuff],r:[CUC.white],fl:f=>min(3,f+1),sm:4,d:K=>{const{b,w,D,h,m,C,fl}=K,x0=w>27?4:3,z0=vnFrieze(0,99,(a,q)=>{for(let i=1;i<=fl;i++){const z=7+i*6-q;if(z>=0&&z<1)return CUC.white[3];if(z>=1&&z<2.6&&mod(a,4)<1+abs(z-1.8))return CUC.white[4]}return null});K.terr(x0,5,w-x0*2,D-6,0,h,CUM.stone(C,4,2,11),{floor:CUC.white,rim:2.4,dec:[vnArch(m,0,CUC.brown,CUC.white[4],10),...K.win(([x,z,i])=>i?{x,z:z-1.5,w:5,h:6,f:(a,q)=>q<3?abs(a)<1.6?cuGlow:CUC.white[4]:hypot(a,q-3)<1.7?[[236,96,84],[96,190,220],[250,206,96]][mod(floor(x)+floor(a+5),3)]:hypot(a,q-3)<2.7?CUC.white[4]:null}:CUD.slit(x,z,3)),{...z0,w:200}]});
   for(let x=x0;x<w-x0-1;x+=3)b.box(x,D-2.4,1.6,1.4,h+2,1.8,CUM.plain(CUC.white));b.box(x0+1,6,w>27?9:7,6,h,6,CUM.stone(C,4,2,12));b.box(x0+1,6,w>27?9:7,6,h+5.6,1,CUM.plain(CUC.white))}},
 /* the Iranian plateau: domes of mud brick side by side, for the heat, and a wind catcher */
 me_persia:{w:[CUC.sand,CUC.tuff,CUC.mud],r:[CUC.sand],d:K=>{const{b,w,D,h,m,C,v,wide,fl}=K,M=CUM.mud(C);b.box(2,3,w-4,D-4,0,h,M,{dec:[{x:m,z:0,w:15,h:h,f:(a,q)=>{const k=q<7?5:5*(1-Math.pow((q-7)/6,1.7));return q>13?null:abs(a)<=k-1.4?abs(a)<.6?CUC.brown[0]:wlP(CUC.brown,q>9.5?.15:.5):abs(a)<=k?C[1]:abs(a)<k+1.4&&q<12.6?wlP(CUC.turq,.7):null}},...K.win(([x,z])=>vnAw(x,z,C[1]))]});
   if(fl<2||v){const n=wide?2:1;for(let i=0;i<n;i++)b.dome(n>1?9+i*(w-18):m,10,n>1?7.4:8.4,h,n>1?9:10,M,{sq:.78})}else K.terr(2,3,w-4,D-4,h-1,1.5,M);
   if(v===2||wide&&v===1){b.box(m-3,5,6,6,h,11,M,{dec:[m-1.5,m+1.5].map(q=>CUD.rect(q,h+6,1.6,4,CUC.turq[1]))});b.box(m-3.6,4.4,7.2,7.2,h+10,1.4,CUM.plain(C))}}},
 /* the oases of Central Asia: a deep porch on carved posts, painted under the eaves */
 me_central:{w:[CUC.tuff,CUC.sand,CUC.white],r:[CUC.tuff,CUC.turq],d:K=>{const{b,w,D,h,m,C,v,R}=K,M=CUM.stone(C,5,2,13);b.box(3,3,w-6,D-6,0,h,M,{dec:[vnDoor(m,0,CUC.brown),...K.win(([x,z])=>CUD.win(x,z,3,5,CUC.blue[1]))]});b.box(2,3,2.4,D-3,0,h,M);b.box(w-4.4,3,2.4,D-3,0,h,M);const n=K.wide?4:2;
   for(let i=0;i<n;i++){const x=K.wide?6+i*(w-13)/3:m+(i?6.5:-6.5);if(n>2&&abs(x-m)<3)continue;b.rev(x,D-1.6,1.3,0,h-1,CUM.plain(CUC.brown),u=>u<.12?1.3:u<.3?.6+u*1.6:1.1-u*.4,{sq:.8});b.box(x-1.8,D-2.6,3.6,2,h-2.4,1.6,CUM.plain(CUC.brown))}
   b.free(1,2,w-2,D-2,(top,x,y,z,hi,t)=>top?K.snow?wlP(CUC.salt,t):wlP(R===CUC.turq?CUC.sand:R,t-.08+noise(x/6,y/5,2901)*.2):mod(x,4)<2?wlP(CUC.vermil,.6):wlP(CUC.turq,.65),()=>[h,h+3],{fl:1});if(v===1)b.dome(m,10,8,h+2,8,CUM.mosaic(CUC.turq,CUC.blue));else b.box(5,6,8,5,h+2,2.4,vnThatch(CUC.thatch))}},
 /* the Caucasus: warm tuff, a low tiled roof, and a wooden balcony to drink tea on */
 me_caucasus:{w:[CUC.pink,CUC.tuff,CUC.grey],r:[CUC.vermil,CUC.brown],d:K=>{const{b,w,D,h,m,C,v,fl}=K;b.box(3,3,w-6,D-5,0,h,CUM.stone(C,6,4,15),{dec:[vnArch(m,0,CUC.brown,C[4]),...K.win(([x,z])=>vnAw(x,z,C[4]))]});if(v===1)b.hip(1,1,w-2,D-1,h,9,K.rf(vnTile));else b.gable(1,1,w-2,D-1,h,10,K.rf(vnTile));if(fl>1){b.box(3,D-3,w-6,4,h-8,1.2,CUM.wood(CUC.brown));for(let x=4;x<w-4;x+=3)b.box(x,D+.2,1,.9,h-7.6,3.4,CUM.plain(CUC.brown));K.posts([3,m-6,m+4.6,w-5],D-.2,h-8,7.6)}}},

 /* ---- Southeast Asia ---- */
 /* the Mekong and the Irrawaddy: teak on high posts, a steep gable toward the street, hooks at its ends */
 se_mekong:{D:18,fl:f=>min(f,2),w:[CUC.brown,CUC.tuff,CUC.red],r:[CUC.vermil,CUC.brown,CUC.green],sz:16,d:K=>{const{b,w,D,h,m,C,v,R}=K,z=4;K.legs(z);b.box(2,3,w-4,D-3,z,1.4,CUM.wood(CUC.tuff));b.box(4,4,w-8,D-8,z+1,h-2,v===2?vnMat(CUC.tuff):CUM.wood(C),{dec:[vnDoor(m,z+1,CUC.brown,10),...K.win(([x,q])=>CUD.win(x,q+3,3,4,CUC.brown[0]))]});b.hip(1,1,w-2,D-4,h+2,3.4,K.rf(vnTile),{flat:.4});
   b.gable(5,1,w-10,D-5,h+4.6,8,K.rf(vnTile),{ax:'y',wall:(top,x,y,q)=>abs(x-m)+(q-h-4.6)*1<(w-10)/2-4?mod(x+q,4)<1?CUC.gold[2]:wlP(CUC.brown,.55):R[4],p:1.25});b.pole(m,D-4,h+11,4,CUC.gold);for(const q of[-1,1])b.free(m+q*(m-5)-1,D-4,2,1.4,CUM.plain(CUC.gold),()=>[h+4,h+8]);K.stair(z+1)}},
 /* Vietnam: narrow yellow fronts, dark tiles, a lattice door as wide as the shop, a lantern */
 se_viet:{w:[CUC.gold,CUC.sand,CUC.turq],r:[CUC.brown,CUC.slate],d:K=>{const{b,w,D,h,m,C,v,fl}=K,Y=C===CUC.gold?cuR('#8a5a34','#c08a40','#e2b458','#f4d27c','#fdeeb4'):C;b.box(3,3,w-6,D-4,0,h,CUM.plaster(Y),{dec:[{x:m,z:0,w:15,h:11,f:(a,q)=>abs(a)>6.6||q>9.8?CUC.brown[0]:mod(a+20,4.4)<.9?CUC.brown[0]:q>5&&mod(floor(a*1.0+20)+floor(q),2)?cuGlow:wlP(CUC.brown,.55)},...K.win(([x,z,i])=>i?CUD.win(x,z,3,4,CUC.green[1]):{x:-9,z:0,w:0,h:0,f:()=>null})]});
   b.gable(1,1,w-2,D-1,h,8,K.rf(CUM.rib),{sag:1.6});b.free(1,D-3,w-2,5,K.rf(CUM.rib),(X,y)=>fl>1?[h-6.4-(y-D+3)*.45,h-5-(y-D+3)*.45]:null);for(const x of w>27?[5,w-6]:[4]){b.box(x-1,D-.6,3,2,5,3.6,CUM.plain(v===1?CUC.gold:CUC.vermil));b.pole(x,D,8,2,CUC.dark)}}},
 /* the Malay world: a long house on posts, its roof end boards lifted, steps in bright tiles */
 se_malay:{D:18,fl:f=>min(f,2),w:[CUC.brown,CUC.turq,CUC.sand,CUC.green],r:[CUC.brown,CUC.thatch,CUC.red],sz:16,d:K=>{const{b,w,D,h,m,C,R,v}=K,z=4;K.legs(z);b.box(3,3,w-6,D-6,z,h-2,CUM.wood(C),{dec:[vnDoor(m,z,CUC.brown,10),...K.win(([x,q])=>({x,z:q+1,w:5,h:7,f:(a,s)=>abs(a)<1.7&&s<6?s<2?CUC.white[4]:cuGlow:CUC.white[3]})),{x:m,z:z+h-4.4,w:w-8,h:2,f:a=>mod(a+40,3)<1.5?CUC.white[4]:null}]});b.gable(0,0,w,D-2,h+2,11,K.rf(R===CUC.thatch?vnThatch:vnTile),{sag:v===1?2.4:3.6,p:.94});for(const x of[1,w-2.4])for(const q of[-1,1])b.free(x,D/2+q*1.6-2,1.3,1.4,CUM.plain(CUC.white),()=>[h+14,h+18]);
   for(let i=0;i<3;i++)b.box(m-4,D-2.5+i*1.7,8,1.8,0,max(1,z*(1-i/3)-.4),(top,x)=>top?wlP([CUC.vermil,CUC.gold,CUC.turq][i],.75):wlP(CUC.white,mod(x,2)?.7:.4))}},
 /* West Sumatra: the roof sweeps up at both ends like the horns of a water buffalo */
 se_minang:{D:18,fl:f=>min(f,2),w:[CUC.red,CUC.brown],r:[CUC.dark,CUC.brown],sz:16,d:K=>{const{b,w,D,h,m,C}=K,z=4;K.legs(z);b.box(3,4,w-6,D-7,z,h-3,(top,x,y,q,hi,t)=>mod(q-z,4)<1?CUC.gold[2]:mod(x+floor((q-z)/4)*2,4)<1.2?CUC.gold[1]:wlP(C,t),{dec:[vnDoor(m,z,CUC.brown,9),...K.win(([x,q])=>CUD.win(x,q+2,3,4,CUC.gold[3]))]});b.gable(0,1,w,D-3.4,h+1,8,K.rf(vnThatch),{sag:11,sp:2.4,lo:.1});K.stair(z)}},
 /* Java and Madura: a low wide roof with a steep one rising from its middle */
 se_java:{fl:f=>min(f,2),w:[CUC.brown,CUC.white,CUC.tuff],r:[CUC.vermil,CUC.brown],d:K=>{const{b,w,D,h,m,C,v}=K;b.box(4,4,w-8,D-6,0,h+1,C===CUC.white?CUM.plaster(C):v===2?vnMat(C):CUM.wood(C),{dec:[vnDoor(m,0,CUC.green),...K.win(([x,z])=>CUD.win(x,z,3,5,CUC.green[1]))]});K.posts(w>27?[3,m-7,m+5.4,w-4.6]:[3,w-4.6],D-1.6,0,h);b.hip(0,0,w,D-.6,h+1,4,K.rf(vnTile),{flat:.45});b.hip(m-(w>27?9:7.5),4,w>27?18:15,D-10,h+4,11,K.rf(vnTile),{p:.8});b.box(m-(w>27?3.5:1.8),D/2-1,w>27?7:3.6,1.6,h+14.4,1.6,CUM.plain(CUC.white))}},
 /* Sulawesi and the islands to the east: the roof is a ship, and its prow looks at the road */
 se_prow:{D:18,fl:()=>1,w:[CUC.dark,CUC.red],r:[CUC.brown,CUC.thatch],sz:16,d:K=>{const{b,w,D,h,m,C,v}=K,z=4;K.legs(z,D-6);const pat=(top,x,y,q,hi,t)=>{const a=mod(q,5),u=mod(x,5);return a<1||u<.9?CUC.dark[0]:(u-3)**2+(a-3)**2<1.7?CUC.gold[3]:(floor(x/5)+floor(q/5))%2?CUC.vermil[2]:CUC.white[3]};b.box(4,4,w-8,D-9,z,h-3,pat,{dec:[vnDoor(m,z,CUC.brown,9)]});b.gable(2,0,w-4,D-4,h,9.5,K.rf(vnThatch),{ax:'y',wall:pat,sag:4.5,sp:2.2,lo:.5,p:1.1});for(const q of[h+3,h+5.4])b.free(m-1.6,D-4,3.2,1,CUM.plain(CUC.white),()=>[q,q+1.2]);K.stair(z)}},
 /* the Philippines: a hut of nipa and bamboo, or the town house with stone below, wood above and shell in the windows */
 se_phil:{w:[CUC.tuff,CUC.sand,CUC.white],r:[CUC.thatch,CUC.brown,CUC.vermil],sz:16,d:K=>{const{b,w,D,h,m,C,R,v,fl}=K;if(fl<2){const z=4;K.legs(z);b.box(2,3,w-4,D-3,z,1.2,CUM.wood(CUC.tuff));b.box(4,4,w-8,D-8,z+1,h-4,vnMat(C),{dec:[vnDoor(m,z+1,CUC.brown,9),...K.win(([x,q])=>CUD.win(x,q+2,4,4,CUC.brown[1]))]});b.hip(0,0,w,D-3,h+1,13,K.rf(vnThatch),{p:.92});b.box(m-(w>27?5:2),D/2-1,w>27?10:4,2,h+13.4,1.6,CUM.plain(CUC.tuff));
    for(const q of w>27?[-9,9]:[])b.free(m+q-3,D-4,6,4,vnMat(CUC.thatch),(X,y)=>[z+9-(y-D+4)*.7,z+10-(y-D+4)*.7]);K.stair(z+1,CUC.tuff);if(v===1)b.free(3,D-1,4,2,CUM.leaf(CUC.green2),()=>[0,4])}
   else{const u2=h+3,c={x:m,z:12,w:w-7,h:u2-13,f:(a,q)=>{const u=mod(a+m,8),r=mod(q,6);return u<1||r>5?CUC.brown[1]:r<1.6?wlP(CUC.brown,mod(a+40,2)<1?.3:.65):mod(floor(u)+0,2)&&mod(floor(q),2)?CUC.white[2]:[255,244,206]}};b.box(4,4,w-8,D-6,0,11,CUM.stone(CUC.tuff,6,4,17),{dec:[vnArch(m,0,CUC.brown,CUC.sand[4],10),...(w>27?[CUD.win(m-9,4,4,4,cuDk),CUD.win(m+9,4,4,4,cuDk)]:[])]});b.box(2,3,w-4,D-3,11,u2-11,CUM.wood(CUC.brown),{dec:[c]});b.hip(0,1,w,D-.4,u2,8,K.rf(R===CUC.thatch?()=>vnTile(CUC.vermil):vnTile))}}}};
