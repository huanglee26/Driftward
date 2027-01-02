'use strict';
/* The land between towns (the owner, 2 Jan 2027: "the world still feels empty, just trees and stones"). Three things, and no new rules:
   1. Small scenes, about one in every 384 pixels: farms, pastures, orchards, ponds, camps, old walls, boats on the shore (ruAt). What stands where depends on
      the climate, on how near a town or a road is, and on the shore. They have no guards, no chest and no name on the map.
   2. Who is there: animals graze, people rest by the fire, hoe, fish or chop (ruPopulate). People are wayfar.js groups of the kind 'rest'.
   3. The plants between them: meadows, thickets and stony ground in place of the same mix everywhere (ruMood, used by chunkWork).
   Loaded after wayfar.js. Names start with ru. */

/* ---------- what is drawn for it ---------- */
const ruTree=(leaf,dot,n=.045)=>[46,32,48,b=>{b.rev(23,20,4,0,20,CUM.wood(CUC.brown),u=>u<.2?1.4-u*2:1,{sq:.8});const p=(t,x,y,z,hi,l)=>dot&&H(x>>1,(y-z)>>1,2901)<n?wlP(dot,.66):wlP(leaf,l-.04+noise(x/2.8,(y-z)/2.6,2907)*.5);for(const[x,y,R,z,h]of[[13,13,12,19,12],[33,13,12,20,12],[23,9,15,25,15],[23,19,13,20,11]])b.dome(x,y,R,z,h,p,{sq:.62})}];
Object.assign(CUART,{
 ru_apple:ruTree(CUC.green2,CUC.vermil),ru_orange:ruTree(CUC.green,CUC.gold),ru_olive:ruTree(cuR('#3b4a44','#5a6d5c','#7f9478','#a6b697','#cdd8b8'),CUC.dark,.03),ru_blossom:ruTree(cuR('#a8506e','#d57a94','#f0a3b2','#fbcbd0','#fff0ee')),
 ru_trunk:[70,22,20,b=>{const m=CUM.log(CUC.brown),g=CUM.leaf(CUC.green2);b.free(4,6,58,11,(top,x,y,z,hi,t,...a)=>top&&noise(x/7,y/5,2902)>.1?g(top,x,y,z,hi,t,...a):m(top,x,y,z,hi,t,...a),(X,Y)=>{const r=5.5-(X-4)*.03,v=(Y-11.5)/r;return abs(v)<1?[0,4+sqrt(1-v*v)*r]:null});b.drum(63,12,6,0,12,CUM.wood(CUC.brown),{cr:2});b.pole(26,9,8,9,CUC.brown,2);b.pole(40,13,7,6,CUC.brown,2)}],
 ru_wall0:[56,18,26,b=>{const m=CUM.stone(CUC.grey,7,4,61),f=(X,h)=>h*(.55+noise(X/6,1.5,2903)*.9);b.free(2,7,52,6,m,X=>X>24&&X<32?[0,2]:[0,max(3,f(X,X<24?20:12))]);b.box(36,13,7,4,0,3,m);b.box(14,13,5,4,0,2,m)}],
 ru_wall1:[48,40,30,b=>{const m=CUM.stone(CUC.grey,7,4,62);b.free(3,4,42,6,m,X=>[0,max(5,24-abs(X-12)*.6+noise(X/5,2.5,2904)*8)]);b.free(3,10,6,26,m,(X,Y)=>[0,max(3,20-(Y-10)*.7+noise(Y/5,4.5,2904)*6)]);b.box(30,24,8,6,0,4,m);b.box(24,31,5,4,0,3,m)}],
 ru_mound:[26,20,38,b=>{const m=CUM.mud(CUC.red);b.cone(13,11,10,0,34,m,{p:1.5});b.cone(6,14,5,0,18,m,{p:1.4});b.cone(20,14,5,0,13,m,{p:1.4})}],
 ru_trough:[30,12,9,b=>{const w=CUM.wood(CUC.brown);b.box(2,3,26,7,0,6,w);b.box(4,5,22,3,6,.6,CUM.plain(CUC.turq))}],
 ru_boat:[46,20,14,b=>{const w=CUM.wood(CUC.brown);b.free(2,3,42,14,(top,x,y,z,hi,t)=>z>3&&!top?wlP(CUC.turq,t):w(top,x,y,z,hi,t),(X,Y)=>{const u=(X-23)/21,v=(Y-10)/(7*Math.pow(max(.001,1-u*u),.6));if(abs(u)>1||abs(v)>1)return null;const e=5+u*u*5;return abs(v)>.66||abs(u)>.9?[0,e]:abs(u)<.1||abs(u-.5)<.07?[0,5]:[0,2]})}],
 ru_bench:[24,10,9,b=>{const w=CUM.wood(CUC.brown);b.box(3,4,3,4,0,5,CUM.stone(CUC.grey));b.box(18,4,3,4,0,5,CUM.stone(CUC.grey));b.box(1,3,22,6,5,2,w)}],
 ru_mile:[14,10,20,b=>{b.box(2,3,10,6,0,3,CUM.stone(CUC.grey));b.free(3,4,8,4,CUM.plain(CUC.grey),X=>[3,13+4*sqrt(max(0,1-((X-7)/4)**2))])}],
 ru_cart:[44,26,26,b=>{const w=CUM.wood(CUC.brown),W=(x,y)=>b.free(x-7,y,14,2,CUM.wood(CUC.mud),X=>{const u=(X-x)/7,h=sqrt(max(0,1-u*u))*7;return[7-h,7+h]},{thin:1});b.free(5,6,30,14,w,X=>[6+(X-5)*.16,9+(X-5)*.16]);b.free(5,5,30,1.6,w,X=>[9+(X-5)*.16,15+(X-5)*.16]);b.free(5,19,30,1.6,w,X=>[9+(X-5)*.16,14+(X-5)*.16]);W(27,21);b.dome(17,13,8,9,7,CUM.thatch(CUC.thatch),{sq:.7});b.free(36,12,8,2,w,X=>[0,9-(X-36)])}],
 ru_rail:[7,66,13,b=>{const w=CUM.wood(CUC.brown);for(let y=2;y<66;y+=15)b.box(2,y,3,2,0,11,w);b.box(3,2,1.4,62,7,2,w);b.box(3,2,1.4,62,3,1.6,w)}]});
/* boulders and rock arches take the colour of their land */
for(let b=0;b<8;b++){const P=WLS[b],m=CUM.rock(P);CUART['ru_rockA'+b]=[54,34,40,q=>{q.dome(22,18,17,0,30,m,{sq:.75,rough:1});q.dome(40,23,11,0,17,m,{sq:.75});q.dome(9,26,7,0,9,m,{sq:.75})}];CUART['ru_rockB'+b]=[34,26,46,q=>{q.dome(17,15,13,0,17,m,{sq:.8});q.dome(18,15,11,14,14,m,{sq:.8});q.dome(16,15,7,26,10,m,{sq:.8})}];
 CUART['ru_arch'+b]=[78,26,56,q=>q.free(3,6,72,15,m,(X,Y)=>{const u=(X-39)/36,v=(Y-13.5)/7.5,k=sqrt(max(0,1-v*v*.7));if(abs(u)>=1)return null;const t=(50*Math.pow(1-u*u,.4)+noise(X/9,3.5,2906)*6)*(.55+.45*k),w=abs(u)/.56;return[w<1?34*sqrt(1-w*w):0,t]})]}
/* two steps for the animals of the villages, from the one picture each has there */
const ruStep2=c=>{const[n,g]=cv(c.width,c.height),h=c.height-3;g.drawImage(c,0,0);g.clearRect(0,h,c.width,3);const w=c.width>>1;g.drawImage(c,0,h,w,3,1,h,w,3);g.drawImage(c,w,h,c.width-w,3,w-1,h,c.width-w,3);return n};
for(const k of['cow','goat','horse'])for(const f of[0,1])Object.defineProperty(FNART,k+f,{configurable:true,get(){const v=f?ruStep2(HMART[k]):HMART[k];Object.defineProperty(FNART,k+f,{value:v,writable:true});return v}});
{const P={o:'#2b2440',e:'#2b2440'},put=(k,a,b,p)=>{FNART[k+0]=strs(a,{...P,...p});FNART[k+1]=strs(b,{...P,...p})};
 put('duck',['..ooo.....','.oGGGo....','yoGeGo.oo.','..oWoooBBo','..oBBBBBBo','...ooooooo'],['..ooo.....','.oGGGo....','yoGeGo..oo','..oWooooBo','..oBBBBBBo','...oooooo.'],{G:'#2f7d5a',W:'#fff6ea',B:'#a98a6c',y:'#f0b03c'});
 put('fox',['.o.o............','oFoFo......ooo..','oFeFFoooooFFFWo.','eFFFFFFFFoFFWWo.','.ooWWFFFFFoooo..','...oFFFFFFo.....','...oFooooFo.....','...oo....oo.....'],['.o.o............','oFoFo.......ooo.','oFeFFooooooFFFWo','eFFFFFFFFFoFWWo.','.ooWWFFFFFoooo..','...oFFFFFFo.....','....oFooFo......','....oo..oo......'],{F:'#f2f4fa',W:'#c9d6e8'});
 put('camel',['.ooo..................','oCCCo......oo.........','oeCCCo....oCCo........','oCCCCo...oCCCCo.......','.oooCCo.oCCCCCCoo.....','...oCCoooCCCCCCCCo....','...oCCCCCCCCCCCCCCo...','....oCCCCCCCCCCCCCo...','.....oCcccccccccCoCo..','......ooccccccccCooo..','......oCooooooooCo....','......oCo.oo..oCo.....','......oco.....oCo.....','......oco.....oco.....','......ooo.....ooo.....'],['.ooo..................','oCCCo......oo.........','oeCCCo....oCCo........','oCCCCo...oCCCCo.......','.oooCCo.oCCCCCCoo.....','...oCCoooCCCCCCCCo....','...oCCCCCCCCCCCCCCo...','....oCCCCCCCCCCCCCo...','.....oCcccccccccCoCo..','......ooccccccccCooo..','.......oCoooooooCo....','.......oCo...oCoCo....','........oco.oco.oco...','........oco.oco.ooo...','........ooo.ooo.......'],{C:'#d3a468',c:'#b08048'});
 put('gazelle',['.o.o............','.o.o............','.oBo............','oBeBo...........','.oBBo...........','..oBoooooooo....','..oBBBBBBBBBo...','..ooooooooooBo..','...oWWWWWWWWo...','...oBoooooBo....','...oB.o..oBo....','...oo.o..ooo....'],['.o.o............','.o.o............','.oBo............','oBeBo...........','.oBBo...........','..oBoooooooo....','..oBBBBBBBBBo...','..ooooooooooBo..','...oWWWWWWWWo...','..oBooooooBo....','.oB..o..o.oBo...','.oo..o..o..oo...'],{B:'#d09048',W:'#fff6ea'})}
/* pace, shy from, how many, lands where they roam by themselves, by day only. '-' is a land that does not exist: only at a scene */
Object.assign(FNK,{cow:[24,12,[2,4],/-/,1],goat:[46,20,[2,5],/[267]/,0],horse:[96,40,[2,4],/[02]/,0],duck:[46,30,[2,4],/-/,0],fox:[86,62,[1,1],/[37]/,0],camel:[30,14,[2,3],/-/,0],gazelle:[104,74,[3,5],/-/,0]});

/* ---------- where a scene is, and which ---------- */
/* by kind of spot: [scene, lands (numbers of BIOMES), how often] */
const RUW={
 town:[['farm','01256',5],['pasture','012567',4],['orchard','0156',4],['hives','015',2],['wood','0157',2],['well','2467',3],['palms','4',4],['pond','01256',2],['snowcamp','3',4],['logs','37',2],['ruin','01234567',1],['mill','02',1]],
 road:[['rest','01234567',4],['mile','01234567',3],['cart','0124567',2],['camp','01234567',3],['well','02467',2],['pasture','0126',2],['trees','0156',2],['ruin','0124567',2]],
 shore:[['boat','01234567',6],['fishers','0124567',4],['camp','01234567',1],['rocks','01234567',2]],
 wild:[['pond','01567',4],['hole','26',4],['glade','0157',4],['rocks','01234567',3],['arch','2467',2],['trunk','0157',4],['ruin','012567',3],['mounds','6',4],['bones','46',2],['palms','4',4],['camp','01234567',2],['icepond','3',4],['snowcamp','37',2],['logs','137',2],['thorns','4',3],['bigtree','0156',3],['stones','02347',1],['herd','0267',2]]};
const RUG=384,ruMemo=new Map(),ruAt=(i,j)=>{const m=mod(i,WW/RUG),k0=m*16384+j;let s=ruMemo.get(k0);if(s===undefined){s=j<0?null:wlPlain(()=>{const h=k=>H(m,j,2910+k);if(h(0)>.84)return null;
   for(let k=0;k<4;k++){let x=round(m*RUG+84+h(10+k)*(RUG-168)),y=round(j*RUG+84+h(20+k)*(RUG-168)),road=0;if(y<CELL*6||latOf(y)<-60||inRealm(y))return null;
     /* a road close by draws the scene to its side */
     let r=roadAt(x,y);if(r<150){const a=(roadAt(x+4,y)-roadAt(x-4,y))/8,b=(roadAt(x,y+4)-roadAt(x,y-4))/8,l=hypot(a,b);if(l>.4&&l<1.6){const d=44+h(5)*8-r;x=round(x+a/l*d);y=round(y+b/l*d);r=roadAt(x,y)}if(r<34)continue;road=r<74}
     const e=height(x,y),sh=shoreAt(x,y);if(e<cfg.sea+.03||e>peakAt()-.09||sh<26||mtHot(x,y)||dlW(x,y)>.15)continue;const v=mtVolc(x,y);if(v&&mtAsh(v,x,y)>.2)continue;
     let ok=true;for(let a=0;a<10&&ok;a++){const q=height(x+cos(a*.628)*54,y+sin(a*.628)*44);if(q>peakAt()-.05||q<cfg.sea+.02&&sh>90)ok=false}if(!ok||nearTown(x,y,70)||sitesNear(x,y,230).length)continue;
     const b=biomeAt(x,y),near=nearTown(x,y,1500),W=RUW[sh<84?'shore':road?'road':near?'town':'wild'].filter(q=>q[1].includes(b));let n=h(1)*W.reduce((a,q)=>a+q[2],0),K='';for(const q of W)if((n-=q[2])<0){K=q[0];break}if(!K)return null;
     return{x,y,kind:'ru',l:K,key:'r'+k0,m,j,wl:1,ru:1,b,v:floor(h(2)*64),R:70,r:56,t:near?.t,road,sh}}return null});trim(ruMemo,6000);ruMemo.set(k0,s)}
 if(!s||m===i)return s;return{...s,x:s.x+(i-m)*RUG,pr:null}};
const ruNear=(x,y,r)=>{const out=[];if(cfg.mode!=='earth'||y>WH)return out;for(let j=floor((y-r)/RUG);j<=floor((y+r)/RUG);j++)for(let i=floor((x-r)/RUG);i<=floor((x+r)/RUG);i++){const s=ruAt(i,j);if(s&&hypot(s.x-x,s.y-y)<r)out.push(s)}return out};

/* the Americas have their own beasts and plants: no camels or gazelles there, and no tall cactus anywhere else */
const ruNew=s=>/naw|mes|and|cer|ama/.test(pvFrom(s.x,s.y)||'naw');
/* ---------- layouts: RUX[scene](s, put, h, tree). life: [what, x, y, how many or how they stand] ---------- */
const ruRow=(put,y,x0,x1,o)=>{for(let x=x0;x<=x1;x+=17)put(HMART.pen,x,y,8,3,o)};
const RUX={
 farm(s,put,h,tree){const t=s.t,w=h(3)<.5?30:24,f=s.v&1?1:-1;if(t)put(cityHouse(vnOf(t),w,1,floor(h(4)*5),floor(h(5)*5),s.b===3),-34*f,-16,w/2-1,11,{win:1});else put(wlSpr('tent',s.b,2),-34*f,-12,15,9);put(CITYART.hay,-58*f,10,11,7);put(HMART.scare,24*f,14,3,3);ruRow(put,-24,24*f-34,24*f+34);if(h(6)<.6)put(CITYART.crates,-10*f,-22,9,6);tree(-64*f,-34);
  s.g=[['rows',24*f,8,40,27],['worn',-34*f,4,26]];s.life=[['man','farmer',24*f-12,24,'swing','hoe'],['goat',-40*f,24,2]]},
 pasture(s,put,h,tree){ruRow(put,-36,-44,44);for(const q of[-1,1])put(cuArt('ru_rail'),q*54,34,3,62);for(const x of[-44,-27,27,44])put(HMART.pen,x,36,8,3);put(cuArt('ru_trough'),26,-18,13,6);put(CITYART.hay,-34,-14,11,7);tree(64,-46);const k=s.b===7||s.b===6||s.b===2?'goat':h(3)<.45?'sheep':h(3)<.8?'cow':'horse';s.g=[['worn',0,0,20]];s.life=[[k,0,8,k==='horse'?3:5]]},
 orchard(s,put,h){const k=s.b===0&&h(3)<.3?'blossom':s.b===0||s.b===1?'apple':s.b===5?'orange':h(3)<.5?'olive':'orange';for(let j=0;j<3;j++)for(let i=0;i<3;i++){if(h(50+j*3+i)<.12)continue;put(cuArt('ru_'+k),(i-1)*46+(j&1)*8-4,(j-1)*36,4,4)}put(CITYART.crates,-70,20,9,6);s.g=[['worn',0,6,24]];s.life=[['gather']]},
 hives(s,put,h,tree){for(const[x,y]of[[-30,-8],[-8,-18],[16,-12],[36,0]])put(HMART.hive,x,y,5,4);put(cuArt('ru_bench'),0,18,10,4);tree(-56,-26);s.g=[['bloom',0,4,64]];s.life=[['man','gardener',-14,0,'write','herb']]},
 wood(s,put,h,tree){put(HMART.saw,0,2,12,6);put(HMART.logs,-34,-10,13,7);put(HMART.logs,36,14,13,7);for(const[x,y]of[[-46,22],[-14,30],[22,-26],[52,-18],[-58,-2]])put(HMART.stump,x,y,5,4);tree(-30,-46);tree(66,-40);s.g=[['worn',0,4,36]];s.life=[['man','miner',-20,24,'swing','pick']]},
 mill(s,put){put(CITYART.mill,0,-14,11,9,{win:1});put(CITYART.hay,-44,8,11,7);put(CITYART.crates,24,-4,9,6);s.g=[['rows',0,24,58,17],['worn',0,-4,24]];s.life=[['man','farmer',18,12,'sweep','broom']]},
 well(s,put,h,tree){put(WELL,0,-4,6,5);put(cuArt('ru_trough'),-26,6,13,6);put(cuArt('ru_bench'),28,2,10,4);put(CITYART.barrels,14,-18,8,6);tree(-44,-24);s.g=[['worn',0,2,34]];s.life=[[s.b===4?'camel':'goat',-28,24,2],['man','villager',12,8,'pour','can']]},
 palms(s,put,h){put(WELL,34,14,6,5);for(let i=0;i<8;i++){const a=(i+h(40+i)*.5)/8*TAU;if(sin(a)>.5)continue;put(pvK('date').c,cos(a)*48-6,sin(a)*30-2,4,4)}s.g=[['pond',-6,0,31,17]];s.life=[['camel',20,34,2],['bird',-10,26,3]]},
 rest(s,put,h,tree){put(cuArt('ru_bench'),-18,0,10,4);put(s.t?cuLamp(loreRegion(s.t)):LAMP,4,-6,3,3,{lamp:1});tree(-40,-14);if(h(3)<.5)put(cuArt('ru_bench'),24,2,10,4);s.g=[['worn',0,4,28]];s.life=[['pair',['traveler','pilgrim'],[[-22,8],[-10,8]]]]},
 mile(s,put,h){put(cuArt('ru_mile'),0,0,5,4);put(SPR.sign,16,2,4,3);put('bush',-18,2,0,0);put('bush',32,-6,0,0);s.g=[['worn',4,2,16]];s.life=[['crow',0,16,3]]},
 cart(s,put,h){put(cuArt('ru_cart'),0,0,18,10);put(CITYART.crates,32,8,9,6);put(CITYART.barrels,-32,6,8,6);s.g=[['worn',0,4,30]];s.life=[['man','merchant',20,16,'write','coin']]},
 camp(s,put,h){const f=s.v&1?1:-1;put(wlSpr('fire',s.b,0),0,4,7,4,{lamp:1,fire:1});put(wlSpr('tent',s.b,s.b===4?1:2),-34*f,-12,15,9);put(wlSpr('tent',s.b,3+4),22*f,-26,15,9);put(HMART.logs,32*f,10,13,7);put(CITYART.crates,-50*f,12,9,6);s.g=[['worn',0,0,40]];s.life=[['pair',['hunter','traveler'],[[-16,12],[14,16]]]]},
 trees(s,put,h){for(const[x,y]of[[-40,-10],[-14,-16],[14,-14],[40,-8]])put(cuArt(s.b===5?'ru_orange':s.b===6?'ru_olive':s.v&1?'ru_blossom':'ru_apple'),x,y,4,4);put(cuArt('ru_bench'),0,12,10,4);s.g=[['petal',0,0,52]];s.life=[['bird',0,24,4]]},
 ruin(s,put,h,tree){if(s.v&1){put(cuArt('ru_wall1'),-14,8,22,30);put(cuArt('ru_wall0'),38,18,25,5)}else{put(cuArt('ru_wall0'),-20,-8,25,5);put(cuArt('ru_wall0'),32,16,25,5)}put('bush',-50,16,0,0);tree(10,-14);s.g=[['flags',0,4,44]];s.life=[['rabbit',20,30,2],['crow',-20,24,2]]},
 boat(s,put,h){put(cuArt('ru_boat'),0,0,20,10);if(h(3)<.6)put(HMART.rack,38,-12,13,6);put(CITYART.barrels,-34,-6,8,6);s.life=[['crab',20,16,3]]},
 fishers(s,put,h){put(HMART.rack,-26,-12,13,6);put(HMART.rack,6,-18,13,6);put(HMART.net,34,-2,11,5);put(cuArt('ru_boat'),-4,18,20,10);put(wlSpr('fire',s.b,0),-44,14,7,4,{lamp:1,fire:1});s.g=[['worn',0,0,36]];s.life=[['man','fisher',30,18,'write','net'],['bird',-20,34,3]]},
 rocks(s,put,h){const A=cuArt('ru_rockA'+s.b),B=cuArt('ru_rockB'+s.b);for(const[c,x,y]of[[A,-26,-8],[B,18,-16],[A,44,12],[B,-50,20]].slice(0,2+s.v%3))put(c,x,y,c===A?24:13,c===A?20:14);put('bush',0,18,0,0,{only:'0156'});s.g=[['grit',0,0,52]];s.life=[[s.b===3||s.b===7?'fox':'rabbit',0,34,2]]},
 arch(s,put){put(cuArt('ru_arch'+s.b),0,0,0,0,{gate:1});for(const q of[-1,1])s.ex.push({k:'glow',x:s.x+q*29,y:s.y-3,r:8,dep:12});s.g=[['grit',0,0,50]];s.life=[['goat',0,26,3]]},
 trunk(s,put,h,tree){put(cuArt('ru_trunk'),0,0,31,9);put(HMART.stump,46,-4,5,4);for(const[x,y]of[[-34,14],[22,16]])put('bush',x,y,0,0);s.g=[['petal',0,4,46]];s.life=[['rabbit',-10,26,3]]},
 pond(s,put,h,tree){for(const[x,y]of[[-46,-6],[40,-18],[50,8]])put('bush',x,y,0,0);tree(-52,-26);tree(38,-36);put(cuArt('ru_rockB'+s.b),58,24,13,14);s.g=[['pond',0,0,38,21]];s.life=[['duck',0,2,3],[s.b===7?'fox':'deer',-20,40,2]]},
 hole(s,put,h){put(HMART.acacia,-38,-22,5,5);put(cuArt('ru_rockA'+s.b),54,-14,24,18);s.g=[['mud',0,2,40,20]];s.life=[['gazelle',0,36,5],['bird',-30,24,3]]},
 glade(s,put,h,tree){tree(-54,-30);tree(56,-26);put('bush',-20,-8,0,0);put('bush',26,10,0,0);s.g=[['bloom',0,0,62]];s.life=[['deer',0,10,3]]},
 mounds(s,put,h){for(const[x,y]of[[-28,-6],[8,-18],[34,8],[-8,20]].slice(0,2+s.v%3))put(cuArt('ru_mound'),x,y,10,9);s.g=[['grit',0,0,44]];s.life=[['gazelle',0,36,3]]},
 bones(s,put){for(let i=0;i<4;i++){put(wlSpr('rib',s.b,i),-22+i*15,-8,3,4);put(wlSpr('rib',s.b,4+i),-16+i*15,14,3,4)}s.g=[['grit',0,0,44]];s.life=[['crow',0,26,4]]},
 icepond(s,put,h){put(HMART.sled,40,10,11,5);put(SPR.dead[0],-46,-20,4,4);put(wlSpr('fire',s.b,0),38,-14,7,4,{lamp:1,fire:1});s.g=[['ice',0,0,36,21]];s.life=[['man','fisher',-8,26,'rod','rod'],['fox',-50,26,1]]},
 snowcamp(s,put,h){put(HMART.yurt[s.v%3],-18,-10,17,11,{win:1});put(HMART.sled,26,6,11,5);put(HMART.logs,-50,8,13,7);put(wlSpr('fire',s.b,0),12,16,7,4,{lamp:1,fire:1});s.g=[['worn',4,10,30]];s.life=[['pair',['hunter','villager'],[[-2,22],[28,22]]]]},
 logs(s,put,h,tree){for(const[x,y]of[[-28,-4],[4,-10],[34,2]])put(HMART.logs,x,y,13,7);for(const[x,y]of[[-46,18],[-10,22],[24,24]])put(HMART.stump,x,y,5,4);tree(-54,-28);s.g=[['worn',0,6,28]];s.life=[['rabbit',0,36,2]]},
 thorns(s,put,h){const c=ruNew(s)?cuArt('cactus'):null;for(let i=0;i<(c?6:3);i++)put(c||pvK('umbr').c,cos(i*2.4+s.v)*(18+i*9),sin(i*2.4+s.v)*(14+i*6),6,5);put(cuArt('ru_rockA'+s.b),0,-34,24,18);s.life=[['camel',10,40,2]]},
 bigtree(s,put,h){put(s.b===6?HMART.acacia:HMART.oak,0,-4,8,7);put(cuArt('ru_bench'),0,8,10,4);put('bush',-34,10,0,0);put('bush',34,6,0,0);s.g=[['petal',0,6,44]];s.life=[['pair',['traveler','traveler'],[[-5,15],[7,15]]],['bird',24,26,3]]},
 stones(s,put,h){for(let i=0;i<5;i++)put(wlSpr('stone',s.b,i%4),cos(i*1.257)*32,sin(i*1.257)*22,7,5);s.g=[['grit',0,0,40]];s.life=[['crow',0,8,3]]},
 herd(s,put){put(cuArt('ru_rockB'+s.b),44,-22,13,14);s.g=[['bloom',0,0,40]];s.life=[[s.b===6?'gazelle':s.b===7?'goat':'horse',0,0,5]]}};
const ruLay=s=>{const out=[],h=k=>H(s.m+5,s.j,2940+k);s.ex=[];s.life=[];s.g=[];
 const put=(c,x,y,r,dep,o={})=>{if(c==='bush')c=flBush(s.b,s.x+x,s.y+y);if(!c||!c.width||o.only&&!o.only.includes(s.b))return;const u=round(s.x+x),v=round(s.y+y),w=max(r,c.width*.35);if(roadAt(u,v)<w*.7+3||roadAt(u,v-dep)<w*.7+3||height(u,v)<cfg.sea+.015||solidGround(u,v)||solidGround(u,v-10))return;out.push({k:'town',x:u,y:v,s:c,r,dep,wlp:1,...o})};
 const tree=(x,y)=>{const u=round(s.x+x),v=round(s.y+y);if(roadAt(u,v)<16||roadAt(u,v-24)<4||height(u,v)<cfg.sea+.04||solidGround(u,v))return;const q=flTree(s.b,u,v);out.push({k:'tree',x:u,y:v,s:q.c,ph:x,r:5,t:q.t})};
 RUX[s.l](s,put,h,tree);for(const g of s.g)if(g[0]==='pond')for(const q of[-.55,0,.55])s.ex.push({k:'glow',x:s.x+g[1]+q*g[3],y:s.y+g[2]+5,r:g[3]*.3,dep:10});out.push(...s.ex);return out};
const ruProps=s=>s.pr??=ruLay(s);

/* ---------- the ground there ---------- */
const RUBL=[[255,236,150],[255,170,200],[255,255,255],[190,160,255],[255,150,110]];
const ruGround=(s,x,y,r)=>{ruProps(s);const n=noise(x/19,y/15,2931)*.3+noise(x/7,y/6,2932)*.14;for(const[k,a,b,w,h]of s.g){const dx=x-s.x-a,dy=y-s.y-b;
  if(k==='rows'){if(abs(dx)>w+n*6||abs(dy)>h+n*5)continue;const q=mod(dy+noise(dx/30,1,2933)*2,7),c=RXBK[s.b];if(q<2)return c[0];if(q<3)return c[1];const f=s.v%3,t=H(floor(dx/3),floor((dy-q)/7),2934);return q<6&&t>.2?[[116,168,70],[214,178,84],[92,146,84]][f].map(v=>v*(q<4?1.1:.92)):c[1]}
  if(k==='pond'||k==='ice'||k==='mud'){const e=hypot(dx/w,dy/h)+n;if(e>1.22)continue;if(k==='ice')return e<1?abs(noise(x/15,y/11,2935))<.03?[250,253,255]:e>.93?[150,186,214]:noise(x/20,y/9,2936)>.1?[190,220,238]:[172,208,230]:[226,236,246];
   if(k==='mud')return e<.66?SEA[e<.4?2:1].map((v,i)=>v*.72+[150,110,70][i]*.28):e<1.1?RXBK[s.b][e<.8?0:1]:r<.5?RXBK[s.b][2]:null;return e<.96?e>.89?SEA[0]:SEA[noise(x/16,y/9,2304)>.12?2:1]:e<1.06?WET:r<.6?RXBK[s.b][2]:null}
  const d=hypot(dx,dy*1.28)/w+n*1.5;if(d>1)continue;
  if(k==='bloom'||k==='petal'){const q=H(x>>1,y>>1,2937),c=RUBL[(s.v+(noise(x/15,y/12,2938)>.1?1:0))%5];if(q>(k==='bloom'?.8:.93)+d*.06)return c;continue}
  if(k==='flags'){if(noise(x/13,y/10,2939)<-.05)continue;const sx=x+(floor(y/8)&1)*5;return!mod(floor(y),8)||!mod(floor(sx),11)?wlP(WLS[s.b],.3):wlP(WLS[s.b],.62+(H(floor(sx/11),floor(y/8),2940)-.5)*.2)}
  if(k==='grit'){if(r<.16*(1.2-d))return wlP(WLS[s.b],.5+r*3);continue}
  if(r>(1-d)*3.2)continue;return RXBK[s.b][noise(x/12,y/9,2941)+r*.3>.2?2:1]}
 return null};
/* nothing else grows inside a scene */
const ruClear=(s,x,y)=>{const d=hypot(x-s.x,(y-s.y-12)*1.15);if(d>s.R+30)return false;if(d<(s.l==='pasture'?72:46)+noise(x/17,y/14,2942)*16)return true;for(const p of ruProps(s)){if(!p.s)continue;const w=p.s.width/2;if(abs(x-p.x)<w+5&&y>p.y-(p.dep||5)-8&&y<p.y+(w>12?18:7))return true}return s.g.some(g=>g[0]==='rows'&&abs(x-s.x-g[1])<g[3]+5&&abs(y-s.y-g[2])<g[4]+8)};

/* ---------- the plants in between ---------- [trees times, stones at least, bushes up to, flowers] */
const RUMD=[[1,.025,.06,.07],[.12,.008,.03,.34],[.3,.1,.13,.05],[.55,.02,.2,.1],[1.9,.02,.07,.07]];
const ruMood=(x,y)=>{const a=noise(x/390,y/330,2950),b=noise(x/460,y/380,2951);return RUMD[a>.26?1:a<-.3?4:b>.3?2:b<-.32?3:0]};

/* ---------- why one stops there ---------- */
/* something to gather lies at many scenes, as in craft.js and back after the same four hours: an everyday material, one time in four the better one */
const RUFIND={ruin:['bone','gdust'],bones:['bone','fang'],rocks:['iron',2],arch:['iron',2],mounds:['iron',2],trunk:[0,1],glade:[0,1],pond:['reed',1],hole:['reed',1],palms:[0,1],bigtree:[0,1],boat:['salt','seaholly'],hives:[0,1],stones:['bone','gdust'],thorns:[0,2],icepond:['lichen',2]};
const ruFind=s=>{if(s.fi!==undefined)return s.fi;s.fi=null;const F=RUFIND[s.l],W=CRLAND[s.t?loreRegion(s.t):crLandOf(s.x,s.y)];if(!F)return null;let k=F[H(s.m,s.j,2971)<.25?1:0];if(typeof k==='number')k=W?.[k];if(!CRM[k])return null;const a=H(s.m,s.j,2972)*TAU;return s.fi={x:round(s.x+cos(a)*34),y:round(s.y+20+sin(a)*12),k,key:'r'+s.key,b:s.b,n:1}};
/* monsters set on the people at one scene in four once the hero is near (g.amb, wayfar.js). Whoever helps is thanked like one who helped to gather */
const ruHelp=()=>{for(const g of wfAll){if(!g.woe||g.amb)continue;if(!g.foe){g.foe=foes.filter(f=>f.raid&&hypot(f.x-g.ppl[0].x,f.y-g.ppl[0].y)<170);if(!g.foe.length)g.woe=0;continue}
  if(g.foe.some(f=>f.hp>0&&!f.gone&&foes.includes(f)))continue;g.woe=0;const o=g.ppl.find(nlLive);if(!o||!g.foe.some(f=>f.mine)||hypot(o.x-hero.x,o.y-hero.y)>260)continue;const l=bdSum(4);nlBond(o,6);o.say=['♥',3];gain(0,l);save();say(o.name+' is safe, and gives you '+l+' Lumens.',4200)}};

/* ---------- who is there ---------- */
WFK.rest=[0,['traveler'],0,1];
WFSAY.rest=['Sit down, if you like. Your feet will thank you.','No hurry here. That’s why I stopped.','Nice spot, isn’t it? Don’t tell everyone.'];
WFDUO.rest=[['Shall we go on?','In a minute.','You said that an hour ago.'],['Is there any bread left?','Half.','Half of what?'],['Listen. Nothing.','Best sound there is.']];
WFSOLO.rest=['Nearly done. Nearly.','Good weather for it.','My grandfather did this right here.'];
/* they stay where they are, and do what they came for */
const ruStay=(o,dt)=>{const q=o.stay;if(hypot(q.x-o.x,q.y-o.y)>9){if(!nlWalk(o,q.x,q.y,24,dt,6))return}nlStop(o,dt);if(q.k!=='sit'&&hypot(hero.x-o.x,hero.y-o.y)<24){nlFace(o,hero.x,hero.y);o.nlp=null;return}o.dir=q.k==='sit'?0:2;if(!o.nlp)o.nlp={k:q.k,t:random(),tool:q.tool}};
const ruSeen=new Map();
const ruPopulate=far=>{ruHelp();if(dn||hero.fly||hero.boat||cfg.mode!=='earth'||inRealm(hero.y))return;for(const s of ruNear(hero.x,hero.y,far-40)){const d=hypot(s.x-hero.x,s.y-hero.y),t=ruSeen.get(s.key);if(t!==undefined&&time-t<90&&time>=t||fnAll.some(q=>q.home===s.key)||wfAll.some(g=>g.home===s.key))continue;if(!stock.on&&d<far*.5&&t!==undefined)continue;
  ruProps(s);ruSeen.set(s.key,time);trim(ruSeen,400);const night=isNight();
  for(const l of s.life){let[k,a,b,c]=l;if(ruNew(s))k={camel:'goat',gazelle:'deer'}[k]||k;
   if(k==='gather'||k==='man'||k==='pair'){if(wfAll.length>4||night&&k!=='pair'||H(s.m,s.j,2960+floor(time/90))<.3)continue;if(k==='gather'){if(nlFree(s.x-60,s.y+30)&&biomeAt(s.x,s.y)!==4)wfMake('gather',s.x-60,s.y+30);continue}
    const g={k:'rest',ppl:[],path:null,i:0,t:0,x:s.x,y:s.y,amb:false,rest:0,born:time,stay:1,home:s.key},L=k==='man'?[[a,b,c,l[4],l[5]]]:a.map((j,i)=>[j,b[i][0],b[i][1],'sit','']);for(const[j,x,y,p,tool]of L){const u=s.x+x,v=s.y+y;if(!nlFree(u,v)||roadAt(u,v)<3)continue;wfPerson(g,j,u,v).stay={x:u,y:v,k:p,tool}}if(g.ppl.length){if(!stock.on&&H(s.m,s.j,2980+floor(time/90))<.25)g.amb=g.woe=true;wfAll.push(g)}continue}
   if(night&&FNK[k][4]||fnAll.length>20)continue;for(let i=0;i<c;i++){const u=s.x+a+(random()-.5)*46,v=s.y+b+(random()-.5)*26;if(k==='duck'||nlFree(u,v)){const q=fnAdd(k,u,v);q.home=s.key;if(k==='duck'){q.x=s.x+(random()-.5)*40;q.y=s.y+(random()-.5)*18}}}}}};
