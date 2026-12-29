'use strict';
/* Traps, trap rooms, deeper dreams, the three chests of a fallen ruler, materials and the forge (the owner's wishes, 28 Dec 2026). Names start with hd.
   Loaded after lairs.js. Traps are things on the ground like the others (dn.haz) and hurt monsters too. A trap room holds a chest: either the room shuts
   and enemies come in two waves, or its circle pulls the hero into a deeper dream (dn.deep): five levels harder each time, with better loot.
   G.mats counts materials, one kind for each rule of the dungeons, and Dream Dust. */
const HDMAT={webs:['Steel Silk','#dfe4f2','St'],maze:['Horn of the Maze','#e0c08a','Cl'],rocks:['Heartstone','#b8a090','ea'],bones:['Grave Iron','#8a94a2','dk'],wail:['Silver Tear','#c9e2ff','li'],vessel:['Vessel Shard','#9a7af0','dk'],greed:['Royal Linen','#e8d08a','lu'],storm:['Singing Glass','#bdf0e0','wi'],riddle:['Riddle Stone','#e8a860','Cr'],slide:['Evercold Ice','#8fdcff','ic'],vents:['Living Ember','#ff8a3a','fi'],bog:['Old Heartwood','#8fb85a','wa'],dust:['Dream Dust','#d9c8ff','']};
const HDEL={fire:'vents',ice:'slide',water:'bog',thunder:'storm',wind:'storm',earth:'rocks',light:'wail',dark:'vessel',arcane:'riddle'};
const hdHas=k=>max(0,floor(G.mats[k])||0),hdGive=(k,n)=>{if(HDMAT[k]&&n>0)G.mats[k]=hdHas(k)+n};
const hdPic=(k,px=28)=>{const c=E('canvas');c.width=c.height=11;const g=c.getContext('2d'),R=k==='dust'?['...........','.....w.....','.....c.....','.w..ccc..w.','...cc.cc...','.ccc...ccc.','...cc.cc...','.w..ccc..w.','.....c.....','.....w.....','...........']:['...........','....ooo....','...owcco...','..owccddo..','.owcccddeo.','.occccddeo.','.occcddeeo.','..occddeo..','...oddeo...','....ooo....','...........'],P=hrRamp(HDMAT[k][1]),C={o:'#231c3a',w:'#ffffff',c:P.L,d:P.B,e:P.S};R.forEach((r,y)=>[...r].forEach((q,x)=>{if(C[q]){g.fillStyle=C[q];g.fillRect(x,y,1,1)}}));c.style.width=c.style.height=px+'px';return c};

/* ---------- chests with a purpose ---------- */
const HDCHEST={arms:'#a8403a',wear:'#3f66ae',hoard:'#c08a24',craft:'#2f8a78',relic:'#7a4ac0'};
/* what each chest is made of: [wood or shell, metal, sign on the lid, what shows when it is open] */
const HDBOX={wood:['#9a5a2e','#c9a24a','','coins'],stone:['#5f7492','#aeb8c6','','coins'],arms:['#8e3230','#b4bcc8','sword','blades'],wear:['#34589c','#d8dee8','shield','cloth'],hoard:['#a8701c','#ffd45a','coin','gold'],craft:['#23705f','#c98a4a','gem','gems'],relic:['#4a2c86','#f0d8ff','star','light']};
const HDSIGN={sword:['..x..','..x..','..x..','xxxxx','..x..'],shield:['xxxxx','xxxxx','xxxxx','.xxx.','..x..'],coin:['.xxx.','xx.xx','x.x.x','xx.xx','.xxx.'],gem:['.xxx.','xxxxx','xxxxx','.xxx.','..x..'],star:['..x..','.xxx.','xxxxx','.xxx.','.x.x.']};
const hdSpr={},hdMake=(k,open)=>{const[wood,metal,sign,loot]=HDBOX[k],W=hrRamp(wood),M=hrRamp(metal),O='#1e1426',rich=!!sign,[c,g]=cv(30,34),p=(x,y,h,w=1,t=1)=>{g.fillStyle=h;g.fillRect(x,y,w,t)};
  /* the front: planks, a plinth, corner irons */
  p(3,19,O,24,12);for(let y=20;y<29;y++)for(let x=4;x<26;x++){const seam=(x-4)%5===4,gr=H(x*3,y>>1,2501);p(x,y,seam?W.D:y===20?W.S:gr>.82?W.L:gr<.2?W.S:y>26?W.S:W.B)}
  p(3,28,O,24,1);p(3,29,M.S,24,1);p(3,30,O,24,1);p(3,29,M.L,3,1);p(24,29,M.L,3,1);p(4,31,O,4,1);p(22,31,O,4,1);
  const band=(x,y0,y1)=>{p(x-1,y0,O,1,y1-y0);p(x+3,y0,O,1,y1-y0);for(let y=y0;y<y1;y++){p(x,y,M.H);p(x+1,y,M.B);p(x+2,y,M.S)}for(let y=y0+2;y<y1;y+=4)p(x+1,y,M.D)};
  band(6,20,29);band(21,20,29);
  if(!open){/* the lid: a dome seen a little from above */
    const inset=[5,3,2,1,1,0,0,0,0,0,0];for(let r=0;r<11;r++){const a=2+inset[r],w=26-inset[r]*2,y=8+r;p(a,y,O,w,1);if(!r)continue;for(let x=a+1;x<a+w-1;x++){const seam=r===4||r===8;p(x,y,seam?W.S:r<3?W.H:r<5?W.L:r<8?W.B:W.S);if(!seam&&H(x>>1,y,2502)>.86)p(x,y,W.L)}}
    for(const x of[6,21]){for(let y=9;y<19;y++){p(x-1,y,O);p(x,y,y<12?'#ffffff':M.H);p(x+1,y,y<14?M.L:M.B);p(x+2,y,M.S);p(x+3,y,O)}p(x+1,11,M.D);p(x+1,16,M.D)}
    p(2,18,O,26,1);p(3,17,M.L,24,1);p(3,18,M.S,24,1);p(2,19,O,26,1);
    if(sign){const S=HDSIGN[sign],x0=13,y0=10;for(let y=-1;y<6;y++)for(let x=-1;x<6;x++){const n=[[0,0],[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>S[y+b]?.[x+a]==='x');if(n)p(x0+x,y0+y,O)}S.forEach((q,y)=>[...q].forEach((v,x)=>{if(v==='x')p(x0+x,y0+y,y<2?M.H:M.L)}))}
    /* the lock */
    p(12,17,O,7,8);p(13,18,M.L,5,6);p(13,18,M.H,5,1);p(17,19,M.S,1,5);p(13,23,M.S,5,1);p(15,20,O,1,1);p(15,21,O,1,2);
    if(k==='relic'){for(const[x,q]of[[3,-1],[26,1]])for(let i=0;i<5;i++)p(x+q*(i>2?2:i>0?1:0)-(q>0?1:0),9-i,i>3?'#ffffff':M.L,2,1);p(14,3,O,3,5);p(15,3,'#ffffff',1,2);p(14,4,'#d8a8ff',1,3);p(16,4,'#8a5ad8',1,3);p(15,5,'#f0d8ff',1,2)}}
  else{/* thrown open: the inside of the lid stands behind, the hold shows */
    const top=[4,2,1,0,0,0,0,0];for(let r=0;r<8;r++){const a=2+top[r],w=26-top[r]*2,y=2+r;p(a,y,O,w,1);if(r)for(let x=a+1;x<a+w-1;x++)p(x,y,r<2?M.L:r>6?M.S:(x+r)%6?W.D:'#1a1020')}p(6,4,M.S,3,5);p(21,4,M.S,3,5);
    p(2,10,O,26,10);for(let y=11;y<19;y++)p(4,y,y<13?'#120b18':'#241630',22,1);
    const R=(a,b)=>H(a,b,2510);
    if(loot==='gold'||loot==='coins'){const h=loot==='gold'?6:3;for(let x=5;x<25;x++){const t=round(18-h*(.55+.45*sin((x-5)/19*Math.PI))-R(x,1)*1.4);for(let y=t;y<19;y++)p(x,y,y===t?'#fff0a0':R(x,y)>.6?'#ffd45a':R(x,y)>.25?'#e8aa2c':'#a86a18')}if(loot==='gold'){p(9,11,'#ff7a8a',2,2);p(9,11,'#ffd0d8');p(19,12,'#7ae0ff',2,2);p(19,12,'#ffffff')}}
    if(loot==='blades'){for(const[x,q]of[[8,0],[13,1],[19,0]]){for(let y=6-q;y<17;y++){p(x,y,'#e8eef6');p(x+1,y,'#8a94a4')}p(x-1,13,'#c9a24a',4,1);p(x,14,'#6a3a24',2,4)}for(let x=5;x<25;x++)p(x,17+(x&1),'#6a2a2a')}
    if(loot==='cloth')for(let x=5;x<25;x++){const t=round(14+sin(x*.8)*1.3);for(let y=t;y<19;y++)p(x,y,x<12?(y===t?'#dff0ff':'#8ab0e8'):x<19?(y===t?'#ffffff':'#cfd8e4'):(y===t?'#ffe2a8':'#d8a860'))}
    if(loot==='gems')for(const[x,y,a,b]of[[6,14,'#ff9a5a','#c0522a'],[10,12,'#8af0c0','#2f9a78'],[15,14,'#a8d8ff','#4a86c8'],[19,12,'#e8b0ff','#8a4ac0'],[22,15,'#ffe27a','#c08a24'],[12,16,'#ffd0d8','#d85a72']]){p(x,y,b,3,3);p(x,y,a,2,2);p(x,y,'#ffffff')}
    if(loot==='light'){for(let y=3;y<19;y++){const w=round(3+(y-3)*.55);p(15-w,y,y<9?'rgba(232,208,255,.55)':'rgba(244,228,255,.85)',w*2+1,1)}p(14,8,'#ffffff',3,9);p(12,11,'#ffffff',7,3)}
    p(2,19,O,26,1);p(3,19,M.L,24,1);p(12,20,O,7,4);p(13,20,M.B,5,3)}
  return c};
/* each dungeon has a chest of its own shape; the sign on it and its glint still tell what it holds.
   lid: how far each row of the lid is set in. front and top: the colour of each pixel. more: what grows on it, hangs from it or stands on it */
const hdMix=(a,b,t)=>{const h=q=>[1,3,5].map(i=>parseInt(q.slice(i,i+2),16)),A=h(a),B=h(b);return'#'+A.map((v,i)=>round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const HDSKIN={
 /* a hollow log, mossy, with glowing mushrooms */
 cave:{w:'#7a5a44',m:'#8a8f98',lid:[6,4,3,2,2,1,1,0,1,0,0],front:(x,y,W)=>H(x>>1,y>>2,2521)>.8?W.D:(y+(H(x>>2,1,2522)*3|0))%4===0?W.S:H(x,y,2523)>.8?W.L:W.B,
  more:(p,o)=>{const m=['#8fd06a','#5f9a4a','#3a6a3a'];if(!o)for(let x=3;x<27;x++){const h=round(1.4+2.6*H(x>>1,3,2524));if(H(x>>2,5,2525)>.3)for(let q=0;q<h;q++)p(x,9+(x<6||x>23?3:0)+q,m[q===0?0:q<h-1?1:2])}for(const[x,y,b]of o?[[1,25,1],[26,22,0]]:[[0,23,1],[26,20,0],[22,5,1]]){p(x,y,'#1e1426',b?5:4,3);p(x+1,y,b?'#7af0dc':'#a8f8ea',b?3:2,2);p(x+1,y,'#eafffa');p(x+1+(b?1:0),y+3,'#d8d2c0',1,3)}}},
 /* a cist of standing stones under a slab, knots carved around it */
 barrow:{w:'#868490',m:'#5a5866',lid:[99,99,99,1,0,0,0,0,0,0,0],flat:1,front:(x,y,W)=>y===20||y===27?W.S:x%8===3?W.D:(y>21&&y<26&&(((x+y)%6===0)||((x-y+60)%6===0)))?W.S:H(x,y,2531)>.85?W.L:W.B,top:(x,r,W)=>r<5?W.H:r<7?W.L:r===10?W.S:H(x>>1,r,2532)>.8?W.L:W.B,
  more:(p,o)=>{for(const[x,h]of[[1,4],[2,6],[4,3],[25,3],[27,6],[28,4]])for(let q=0;q<h;q++)p(x,31-q,q>h-3?'#a8c86a':'#5a7a44');if(!o)for(const[x,w]of[[4,5],[21,4]]){p(x,11,'#6f9a52',w,1);p(x+1,12,'#4f7a44',w-2,1)}}},
 /* a small coffin with a skull for a lock and a candle on it */
 crypt:{w:'#5c4a7c',m:'#b8a8c8',lid:[8,6,4,2,0,0,1,1,2,2,3],front:(x,y,W)=>y===20?W.S:x<7||x>22?W.S:(x===8||x===21)&&y>21?W.L:H(x,y>>1,2541)>.85?W.L:W.B,skull:1,
  more:(p,o)=>{if(!o){for(const[x,h]of[[4,5],[25,3]]){p(x-1,13-h,'#1e1426',4,h+1);p(x,13-h,'#f4ead0',2,h);p(x+1,13-h,'#c8b898',1,h);p(x,11-h,'#ffb63f',2,2);p(x,10-h,'#fff0b0',1,2)}}p(2,30,'#d8d0c0',3,1);p(26,30,'#d8d0c0',2,1)}},
 /* a golden casket with the striped cloth of kings and a scarab */
 sand:{w:'#d8a23a',m:'#ffe08a',lid:[7,6,5,4,3,3,2,2,1,1,0],nob:1,front:(x,y,W)=>y===20||y===27?'#fff0b0':x%4===0?'#2f62a8':x%4===1?'#4a86cc':H(x,y,2551)>.85?W.L:W.B,top:(x,r,W)=>r===10?W.S:(x+(r>5?0:0))%6<2?(r<4?'#6aa8e8':'#2f62a8'):r<3?W.H:r<6?W.L:W.B,
  more:(p,o)=>{if(o)return;p(12,3,'#1e1426',6,6);p(13,4,'#ffd45a',4,4);p(13,4,'#fff6c8',4,1);p(14,5,'#c0392b',2,2);for(const q of[-1,1])for(let k=0;k<4;k++){const x=q<0?11-k:18+k;p(x,6+(k>2?1:0),'#1e1426',1,3);p(x,6+(k>2?1:0),k%2?'#4ac0b0':'#ffd45a',1,2)}}},
 /* a block of clear ice, spikes above, icicles below the rim */
 ice:{w:'#8fcbee',m:'#e8f8ff',lid:[7,5,4,3,2,1,1,0,0,0,0],nob:1,front:(x,y,W)=>abs((x*1.7+y*2.3)%17-4)<1.2?'#ffffff':(x+y*2)%13===0?'#5a9ed0':y>25?'#6fb4e0':x<8?'#c4ecff':x>21?'#74b8e4':'#a2dcf8',top:(x,r)=>abs((x*1.3+r*3)%19-6)<1.3?'#ffffff':r<4?'#e4f8ff':r<8?'#b8e6fc':'#8accf0',
  more:(p,o)=>{if(!o)for(const[x,h]of[[7,4],[9,7],[20,8],[22,5],[5,2]])for(let q=0;q<h;q++){const w=q<h/2?2:1;p(x-1,9-q,'#2b3f6d',w+2,1);p(x,9-q,q>h-3?'#ffffff':'#a8e4ff',1,1);if(w>1)p(x+1,9-q,'#6fb4e0')}for(const[x,h]of[[4,4],[8,6],[11,3],[19,5],[23,3],[25,6]])for(let q=0;q<h;q++)p(x,20+q,q>h-2?'#ffffff':'#d4f4ff',q<h*.4?2:1,1)}},
 /* black glass with fire inside, horned */
 ember:{w:'#3a2c3c',m:'#7a5a58',lid:[6,4,2,1,1,0,0,0,0,0,0],front:(x,y,W)=>{const v=abs(noise(x/4.2,y/3.4,2561));return v<.07?'#fff0a0':v<.14?'#ffa53a':v<.21?'#c8401e':y===20?W.S:H(x,y,2562)>.88?W.H:W.B},top:(x,r,W)=>{const v=abs(noise(x/4.6+9,r/3.2,2563));return v<.07?'#ffd45a':v<.15?'#e8642a':r<3?'#8a7488':r<6?W.L:W.B},hot:1,
  more:(p,o)=>{for(const[x0,q]of[[3,-1],[26,1]])for(let k=0;k<7;k++){const x=x0+q*min(2,k>>1)-(k>4?q:0),y=(o?22:12)-k;p(x-1,y,'#1e1426',4,1);p(x,y,k>4?'#fff0d8':'#c89a7a',2,1)}}},
 /* grown, not built: roots, leaves and a flower */
 green:{w:'#6f5236',m:'#6f9a48',lid:[6,5,3,2,1,1,0,1,0,0,0],nob:1,front:(x,y,W)=>{const v=sin(x*.75+sin(y*.7)*1.6);return v>.72?W.L:v<-.7?W.D:H(x,y,2571)>.85?W.S:W.B},top:(x,r,W)=>{const v=sin(x*.6+r*.9);return r<3?W.L:v>.75?W.L:v<-.7?W.S:W.B},
  more:(p,o)=>{const leaf=(x,y,q)=>{p(x-1,y-1,'#1e3426',5,4);p(x,y,'#7ac04a',3,2);p(x+(q>0?2:0),y,'#b8e87a');p(x+1,y+1,'#4a8a3a')};for(let y=o?20:10;y<30;y++){const a=6+round(sin(y*.7)*1.6),b=22+round(sin(y*.7+2)*1.6);p(a-1,y,'#1e3426',4,1);p(a,y,y%3?'#5a8a3a':'#8fc85a',2,1);p(b-1,y,'#1e3426',4,1);p(b,y,y%3?'#5a8a3a':'#8fc85a',2,1)}for(const[x,y,q]of o?[[3,23,1],[24,25,-1]]:[[2,13,1],[25,12,-1],[3,24,1],[24,26,-1],[17,6,1]])leaf(x,y,q);const[fx0,fy]=o?[22,20]:[8,6];p(fx0-1,fy-1,'#4a1e3a',6,6);for(const[a,b]of[[1,0],[2,0],[0,1],[0,2],[3,1],[3,2],[1,3],[2,3]])p(fx0+a,fy+b,'#ff9ac8');p(fx0+1,fy+1,'#ffe27a',2,2)}},
 /* painted clay with the endless key around it, and the horns of its master */
 maze:{w:'#c06a3c',m:'#e0b05a',lid:[99,3,2,1,1,0,0,0,0,0,0],front:(x,y,W)=>{const R=['#######.','#.....#.','#.###.#.','#.#...#.','#.#####.','........'];if(y>21&&y<28)return R[y-22][x%8]==='#'?'#2a1a22':'#f0cfa0';return y===20?W.S:H(x,y,2581)>.85?W.L:W.B},top:(x,r,W)=>r===4||r===8?'#2a1a22':r<4?W.L:W.B,
  more:(p,o)=>{if(o)return;for(const q of[-1,1])for(let k=0;k<9;k++){const x=round(14.5+q*(4+k*.9+(k>5?-(k-5)*.8:0))),y=10-k+(k<3?1:0);p(x-1,y-1,'#1e1426',4,3)}for(const q of[-1,1])for(let k=0;k<9;k++){const x=round(14.5+q*(4+k*.9+(k>5?-(k-5)*.8:0))),y=10-k+(k<3?1:0);p(x,y,k>6?'#ffffff':k>3?'#f4e6c4':'#d8b888',2,1)}}}};
const hdOwn=(th,k,open)=>{const T=HDSKIN[th],[,mk,sign]=HDBOX[k]||HDBOX.wood,loot=(HDBOX[k]||HDBOX.wood)[3],W=hrRamp(T.w),M=hrRamp(T.m),S=hrRamp(mk),O='#1e1426',dy=6,[c,g]=cv(30,40),p=(x,y,h,w=1,t=1)=>{g.fillStyle=h;g.fillRect(x,y+dy,w,t)};
  p(3,19,O,24,12);for(let y=20;y<29;y++)for(let x=4;x<26;x++)p(x,y,T.front(x,y,W));p(3,28,O,24,1);p(3,29,M.S,24,1);p(3,29,M.L,3,1);p(24,29,M.L,3,1);p(3,30,O,24,1);p(4,31,O,4,1);p(22,31,O,4,1);
  if(!T.nob&&!T.flat)for(const x of[6,21])for(let y=20;y<29;y++){p(x-1,y,O);p(x,y,M.L);p(x+1,y,M.B);p(x+2,y,y%4===1?M.D:M.S);p(x+3,y,O)}
  if(!open){for(let r=0;r<11;r++){const q=T.lid[r];if(q>20)continue;const a=2+q,w=26-q*2,y=8+r;p(a,y,O,w,1);if(r&&T.lid[r-1]<20)for(let x=a+1;x<a+w-1;x++)p(x,y,T.top?T.top(x,r,W):r<3?W.H:r<5?W.L:r<8?H(x>>1,r,2502)>.8?W.L:W.B:W.S)}
    if(!T.nob&&!T.flat)for(const x of[6,21])for(let y=13;y<19;y++){p(x-1,y,O);p(x,y,M.L);p(x+1,y,M.B);p(x+2,y,M.S);p(x+3,y,O)}
    p(2,18,O,26,1);p(3,17,M.L,24,1);p(3,18,M.S,24,1);p(2,19,O,26,1);T.more(p,false);
    if(sign){const R=HDSIGN[sign],x0=13,y0=th==='sand'?11:10;for(let y=-1;y<6;y++)for(let x=-1;x<6;x++)if([[0,0],[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>R[y+b]?.[x+a]==='x'))p(x0+x,y0+y,O);R.forEach((q,y)=>[...q].forEach((v,x)=>{if(v==='x')p(x0+x,y0+y,y<2?S.H:S.L)}))}
    if(T.skull){p(11,17,O,9,8);p(12,17,'#f0e8d8',7,5);p(12,17,'#ffffff',7,1);p(13,22,'#d8ccb8',5,2);p(13,19,O,2,2);p(16,19,O,2,2);p(15,21,O,1,1);p(14,23,O,1,1);p(16,23,O,1,1)}
    else{p(12,17,O,7,8);p(13,18,M.L,5,6);p(13,18,M.H,5,1);p(17,19,M.S,1,5);if(T.hot){p(14,19,'#c8401e',3,4);p(14,20,'#ffb63f',3,2);p(15,20,'#fff0b0')}else{p(15,20,O,1,1);p(15,21,O,1,2)}}}
  else{const old=hdMake(k,true);g.drawImage(old,3,10,24,9,3,10+dy,24,9);
    p(2,2,O,26,9);for(let r=1;r<8;r++)for(let x=3;x<27;x++)p(x,2+r,r===1?M.L:r===7?M.S:hdMix(T.top?T.top(x,r,W):W.B,'#0c0812',.72));p(2,10,O,26,1);if(loot==='blades'||loot==='light')g.drawImage(old,6,3,20,8,6,3+dy,20,8);p(2,19,O,26,1);p(3,19,M.L,24,1);T.more(p,true);p(12,20,O,7,4);p(13,20,M.B,5,3)}
  return c};
const hdBox=c=>{const own=dn&&c.dn&&HDSKIN[dn.th],k=HDBOX[c.kind]?c.kind:inRealm(c.y)&&!dn?'stone':'wood';return hdSpr[(own?dn.th:'')+k+(c.open?1:0)]??=own?hdOwn(dn.th,k,!!c.open):hdMake(k,!!c.open)};
/* one chest where it stands: a glint in its own colour, and the rare one hums with light */
const hdChest=c=>{const s=hdBox(c),rare=c.kind==='relic'&&!c.open,hop=!c.open&&c.kind&&!cfg.calm?max(0,sin(time*2+c.x)-.93)*16:0;dpAt(c.x,c.y,dpZ(.34),()=>{shade(SH.m,c.x,c.y,.3);spr(s,c.x-15,c.y-s.height+6-hop)});if(rare){lamps.push({x:c.x,y:c.y,s:null,dim:.3});for(let i=0;i<2;i++)if(random()<.2)parts.push({x:c.x+(random()-.5)*16,y:c.y,z:8+random()*6,vx:0,vy:0,vz:14,g:0,t:0,l:.7,c:random()<.5?'#e8d0ff':'#ffffff',s:1})}if(!c.open&&random()<.06)parts.push({x:c.x+(random()-.5)*14,y:c.y,z:5+random()*9,vx:0,vy:0,vz:7,g:0,t:0,l:.5,c:c.kind?hrRamp(HDCHEST[c.kind]).H:'#fff3b0',s:1})};
let hdLoose=[]; // chests a world boss has left
/* three different ones, the rarest least often */
const hdThree=(deep,sure)=>{const w={arms:3,wear:3,hoard:3,craft:3,relic:1+deep},out=[];if(sure){out.push(sure);delete w[sure]}while(out.length<3){let r=random()*Object.values(w).reduce((a,b)=>a+b),k='';for(k in w)if((r-=w[k])<0)break;out.push(k);delete w[k]}return out};
const hdSummon=(x,y,to,mat,o={})=>{hdThree(o.deep||0,o.sure).forEach((kind,i)=>{let a=x+(i-1)*34,b=y;if(blocked(a,b,6,1)||solidGround(a,b-6)){const p=pwSpot(x,y,16,60);if(p)[a,b]=p;else{a=x;b=y}}to.push({x:round(a),y:round(b),kind,mat,deep:o.deep||0,...o,key:'d'});fx.push({k:'column',x:a,y:b,t:0,l:.9,c:['#ffffff',HDCHEST[kind]]});puff(a,b,20,'#ffe9a0',50,70)})};
const hdDrop=(x,y,k,deep,big)=>{if(!HDMAT[k])k='riddle';const n=(big?3:2)+deep+floor(LV/25)+(random()<.4?1:0),d=(big?6:4)+deep*2+floor(LV/15);hdGive(k,n);hdGive('dust',d);[[k,n],['dust',d]].forEach(([q,m],i)=>fx.push({k:'num',x,y:y-22-i*13,t:0,l:2,n:HDMAT[q][0]+' ×'+m,c:HDMAT[q][1]}));save()};
/* a world boss beaten or sealed */
const hdBoss=s=>{if(!isBoss(s.m)||s.kin||s.dn||dn)return;hdDrop(s.x,s.y,HDEL[evEl(s.m)]||'riddle',0,true);hdSummon(s.x,s.y+22,hdLoose,HDEL[evEl(s.m)]||'riddle',{loose:1})};
const hdOpen=c=>{if(c.open)return;c.open=true;G.opened++;const q=c.deep||0,v=.85+random()*.4;let t='',l=round((50+LV*9)*(1+.5*q)*v);fx.push({k:'column',x:c.x,y:c.y,t:0,l:.8,c:['#ffffff',HDCHEST[c.kind]]});puff(c.x,c.y,30,'#ffd25e',60,70);
  if(c.kind==='arms')t=takeWeapon(q>1&&random()<.5?ltRoll(lgFind(),3):findWeapon(true));else if(c.kind==='wear')t=grTake(grFind(true));else if(c.kind==='relic'){t=random()<.5?takeWeapon(ltRoll(lgFind(),3,random,4+(q>0?1:0))):(()=>{const L=Object.values(GEAR).filter(w=>w.set==='lg');return grTake(grRoll(pickFrom(L).id,3,random,4+(q>0?1:0)))})()}
  else if(c.kind==='hoard')l=round(l*4.5);else{const k=random()<.6&&c.mat||pickFrom(Object.keys(HDMAT).filter(k=>k!=='dust')),n=2+q,d=5+q*3;hdGive(k,n);hdGive('dust',d);t=HDMAT[k][0]+' ×'+n+' and Dream Dust ×'+d+'.'}
  gain(c.noxp?0:xpPart(.12*(1+.3*q)),l);G.hp=maxHp();G.mp=maxMp();{const k=lnChest(c.kind==='relic'?.7:.12,1);if(k)t+=(t?' ':'')+k}say(l+' Lumens. '+t,4600);save()};

/* ---------- what a floor hides ---------- */
/* how bad the traps are: the hero's level, the floor and the depth. More of them, quicker, harder, and from Lv 8 on some carry venom */
const hdLv=()=>LV+(dn?.deep||0)*5+(dn?.fl||1)-1,hdPow=(l=hdLv())=>clamp(.7+.009*l,.7,1.6),hdQuick=(a,b,l=hdLv())=>max(b,a-.0026*l),hdMany=(l=hdLv())=>min(12,2+(dn?.fl||1)+floor(l/12)+min(2,dn?.deep||0));
const HDGAS=8,HDLATE=30,HDMORE={cave:'gas',barrow:'blade',crypt:'darts',sand:'jet',ice:'darts',ember:'spikes',green:'spikes',maze:'jet'};
/* venom does not wear off: only an antidote or a skill that removes ailments ends it (or fainting). Up to three doses, never the last health */
const hdVenom=(n=1)=>{if(random()<M('ailRes'))return;hail.venom=min(3,(hail.venom||0)+n);fx.push({k:'num',x:hero.x,y:hero.y-34,t:0,l:1.2,n:'Venom!',c:'#9be04a'})};
let hdTick=0;const hdSick=dt=>{if(!(hail.venom>0)||hero.fly)return;if(random()<dt*7)parts.push({x:hero.x+(random()-.5)*9,y:hero.y,z:5+random()*7,vx:0,vy:0,vz:-7,g:0,t:0,l:.6,c:random()<.5?'#9be04a':'#5a9a2c',s:1});hdTick+=dt;if(hdTick<1.5)return;hdTick-=1.5;const n=min(G.hp-1,max(1,round(maxHp()*.013*hail.venom)));if(n<=0)return;G.hp-=n;hurtAt=time;fx.push({k:'num',x:hero.x+random()*10-5,y:hero.y-22,t:0,l:.6,n:round(n),c:'#9be04a'})};
const hdLeft=()=>max(0,floor(G.items?.antidote)||0),hdFind=(n=1)=>{G.items={...G.items,antidote:hdLeft()+n};fx.push({k:'num',x:hero.x,y:hero.y-44,t:0,l:1.5,n:'Antidote ×'+n,c:'#b8f07a'})};
const hdCure=()=>{if(!(hail.venom>0)||!hdLeft())return false;G.items.antidote=hdLeft()-1;for(const k in hail)hail[k]=0;puff(hero.x,hero.y,22,'#b8f07a',34,60);fx.push({k:'num',x:hero.x,y:hero.y-30,t:0,l:1,n:'Cured',c:'#b8f07a'});save();return true};
const hdPrice=()=>round((40+LV*6)*(1-min(.4,M('shop')))/5)*5;
const HDTRAP={cave:['floor','snare'],barrow:['spikes','floor'],crypt:['spikes','blade'],sand:['darts','spikes'],ice:['floor','spikes'],ember:['jet','floor'],green:['snare','darts'],maze:['blade','spikes','darts']};
const hdFill=free=>{const R=dn.R,rooms=dn.rooms,start=rooms[rooms.length-1],goal=rooms[0],deep=dn.deep||0;dn.darts=[];dn.seal=null;dn.go='';
  /* the trap room: a chest in the middle of a room off the way */
  if(R()<.8){const l=rooms.filter(r=>r!==start&&r!==goal&&r.w>=5&&r.h>=4);for(let t=0;t<6&&l.length;t++){const r=l.splice(floor(R()*l.length),1)[0],[x,y]=dnXY(r.cx,r.cy);if(!free(x,y,8)||dn.gifts.some(g=>hypot(g.x-x,g.y-y)<34)||dn.haz.some(z=>z.k==='clue'&&hypot(z.x-x,z.y-y)<40))continue;
    const gate=deep<3&&LV>=5&&R()<.4,kind=['arms','wear','hoard','craft'][floor(R()*4)];dn.haz=dn.haz.filter(z=>hypot(z.x-x,z.y-y)>z.r+26);dn.posts=dn.posts.filter(p=>p.boss||hypot(p.x-x,p.y-y)>30);dn.chests.push({x:round(x),y:round(y),dn:1,key:'d',kind,deep,mat:dn.law,...(gate?{}:{bait:1,room:r})});if(gate)dn.haz.push({k:'gate',x:round(x),y:round(y),r:23,s:0,t:0});break}}
  /* traps, three to seven, never on the way in, on gifts or on the stairs */
  const lv=hdLv(),T=[...(HDTRAP[dn.th]||HDTRAP.cave),...(lv>=HDGAS&&/green|crypt|barrow|maze/.test(dn.th)?['gas']:[]),...(lv>=HDLATE?[HDMORE[dn.th]||'gas']:[])].filter(k=>k!=='floor'||dn.fl<dn.of),n=hdMany(lv)+floor(R()*2);if(!T.length)return;
  for(let i=0,c=0;i<90&&c<n;i++){const r=rooms[floor(R()*rooms.length)],[x0,y0]=dnXY(r.x,r.y),[x1,y1]=dnXY(r.x+r.w-1,r.y+r.h-1),x=round(x0+R()*(x1-x0)),y=round(y0+8+R()*(y1-y0-8)),k=T[c%T.length],long=k==='blade'||k==='jet';if(!free(x,y,5)||hypot(x-dn.in[0],y-dn.in[1])<58||hypot(x-dn.goal.x,y-dn.goal.y)<62||dn.gifts.some(g=>hypot(g.x-x,g.y-y)<24)||dn.chests.some(q=>hypot(q.x-x,q.y-y)<(q.bait?70:24))||dn.haz.some(z=>hypot(z.x-x,z.y-y)<(z.r||12)+22))continue;
    const z={k,x,y,r:{spikes:12,darts:8,snare:12,floor:14,blade:9,jet:9,gas:9}[k],s:floor(R()*6),t:R()*5,trap:1,ven:/spikes|darts|blade|snare/.test(k)&&R()<clamp((lv-6)/50,0,.7)?1:0};if(long){let ok=null;for(const[u,v]of R()<.5?[[1,0],[0,1],[-1,0],[0,-1]]:[[0,1],[1,0],[0,-1],[-1,0]]){let L=0;while(L<64&&!solidGround(x+u*(L+8),y+v*(L+8)))L+=4;if(L>=36){ok=[u,v,L];break}}if(!ok)continue;[z.u,z.v,z.len]=ok}dn.haz.push(z);c++}};
/* deeper: another dream inside this one, harder and richer. The gifts stay */
const hdDeeper=()=>{const o=dn,l=Object.keys(DNK).filter(k=>k!=='maze'&&k!==o.th);dn={th:pickFrom(l),b:o.b,name:o.name,kind:o.kind,seed:floor(random()*1e6),fl:1,of:2+floor(random()*2),back:o.back,hot:o.hot,deep:(o.deep||0)+1};lrStart();dn.boon=o.boon;dn.got=o.got;lrClear();dnFloor();fx.push({k:'num',x:hero.x,y:hero.y-30,t:0,l:1.8,n:'Deeper',c:'#d9c8ff'});if(!cfg.calm)cam.shake=4};
/* the bait is touched: the room shuts and they come, wave after wave, and the next does not wait for the last one to fall. No way out but through */
/* in a sealed room more of them strike at once, and they are fiercer than their kind: blows and health by level */
const HDTEN=10,HDBR=.15;     // monsters in a wave (the owner, 29 Dec: ten, and no EXP from them); HP given back between waves
let HDR=[.7,.021,.9,.012]; // measured with tools/roombench.py
const hdCrowd=()=>dn&&dn.seal?3:2,hdRage=(l=hdLv())=>HDR[0]+l*HDR[1],hdHide=(l=hdLv())=>HDR[2]+l*HDR[3];
const hdWaves=()=>{const l=hdLv();return min(9,(l<12?4:l<30?5:l<60?6:7)+(dn.deep||0))};
const hdSpring=c=>{if(c.sprung)return;c.sprung=1;const r=c.room;dn.seal={x0:DNX+r.x*DNT+3,y0:DNY+DNT*8+r.y*DNT+4,x1:DNX+(r.x+r.w)*DNT-3,y1:DNY+DNT*8+(r.y+r.h)*DNT-3,wave:0,next:.5,t:0,c,of:hdWaves(),hush:0,sum:0};if(!cfg.calm)cam.shake=3;fx.push({k:'ringfx',x:c.x,y:c.y,t:0,l:.5,c:'#ff8a7a'})};
const hdIn=(z,o,m=0)=>hypot(o.x-z.x,(o.y-z.y)*1.3)<z.r+m;
const hdFeet=()=>[hero,...foes.filter(f=>f.mad&&f.hp>0&&!f.gone&&!f.m.fly&&!f.under&&!f.prop&&hypot(f.x-hero.x,f.y-hero.y)<200)];
const hdBite=(z,k,st)=>{const h=lrHurt(k*hdPow(),st);if(h&&z.ven)hdVenom();return h},hdHit=(z,r,k,st)=>{const h=hypot(z.x-hero.x,(z.y-hero.y)*1.3)<r+3&&hdBite(z,k,st);lrOthers(z.x,z.y,r,k*1.1);return h};
const hdStep=dt=>{if(!dn||!dn.darts)return;const h=hero,feet=hdFeet();let fall=false;
  for(const z of dn.haz){if(!z.trap&&z.k!=='gate'||abs(z.x-h.x)>230||abs(z.y-h.y)>230)continue;z.cd=max(0,(z.cd||0)-dt);const air=h.act?.n==='roll'||h.leap||h.dash||h.fly,on=!air&&hdIn(z,h,-2);
    if(z.k==='spikes'){if(z.arm>0){z.arm-=dt;if(z.arm<=0){z.up=.8;hdHit(z,z.r+1,.13,'');puff(z.x,z.y,8,'#d8d2c0',30,40)}}else if(z.up>0){z.up-=dt;if(z.up<=0)z.cd=1.2}else if(!z.cd&&feet.some(f=>f===h?on:hdIn(z,f)))z.arm=hdQuick(.46,.24)}
    else if(z.k==='darts'){if(z.arm>0){z.arm-=dt;if(z.arm<=0){const d=z.s%2?1:-1;let L=20;while(L<150&&!solidGround(z.x-d*(L+6),z.y))L+=5;const m=hdLv()>=HDLATE?3:2;for(let i=-m;i<=m;i++)dn.darts.push({ven:z.ven,x:z.x-d*L,y:z.y+i*9,dx:d,t:-abs(i)*.06,l:(L+110)/220});z.cd=2.6}}else if(!z.cd&&feet.some(f=>f===h?on:hdIn(z,f)))z.arm=hdQuick(.34,.16)}
    else if(z.k==='snare'){if(!z.cd&&on){z.cd=7;z.hold=1;hail.stun=max(hail.stun||0,1*lrSoft()+.15);h.act=null;h.stunName='Rooted';hdBite(z,.05,'');lrWake(z.x,z.y,150);fx.push({k:'num',x:h.x,y:h.y-34,t:0,l:1,n:'Rooted!',c:'#a8dc6a'})}else if(!z.cd)for(const f of feet)if(f!==h&&hdIn(z,f)){z.cd=5;z.hold=1;ail(f,'stun',1,1.2)}z.hold=max(0,(z.hold||0)-dt)}
    else if(z.k==='floor'){z.in=on?(z.in||0)+dt:max(0,(z.in||0)-dt*.4);if(on&&random()<dt*22)puff(h.x,h.y,2,'#b8a898',20,16);if(z.in>.75){z.in=0;fall=true}}
    else if(z.k==='blade'){z.sp??=1.4+.014*hdLv();z.t+=dt;const q=.5-.5*cos(z.t*z.sp),x=z.x+z.u*z.len*q,y=z.y+z.v*z.len*q;z.bx=x;z.by=y;if(!(time<(z.at||0))&&hypot(x-h.x,(y-h.y)*1.2)<11&&hdBite(z,.12,''))z.at=time+.5;for(const f of feet)if(f!==h&&!(time<(f.bladeAt||0))&&hypot(x-f.x,y-f.y)<9+f.r*.6&&!isBoss(f.m)&&!f.lead){f.bladeAt=time+.9;f.hp=max(1,f.hp-round(f.mhp*.12));f.flinch=.16}}
    else if(z.k==='jet'){z.t+=dt;const p=mod(z.t,4.6);z.on=p>3.3;z.warn=p>2.6&&p<=3.3;if(z.on){if(random()<dt*70){const u=random();parts.push({x:z.x+z.u*z.len*u*.4,y:z.y+z.v*z.len*u*.4,z:4,vx:z.u*150+(random()-.5)*20,vy:z.v*150+(random()-.5)*20,vz:6,g:0,t:0,l:.32,c:random()<.4?'#fff0b0':random()<.5?'#ffb63f':'#e2552c',s:3})}const al=(h.x-z.x)*z.u+(h.y-z.y)*z.v,of=abs((h.x-z.x)*z.v-(h.y-z.y)*z.u);if(!air&&al>-2&&al<z.len&&of<9)hdBite(z,.09,'burn');for(const f of feet){if(f===h||time<(f.jetAt||0)||isBoss(f.m)||f.lead)continue;const a=(f.x-z.x)*z.u+(f.y-z.y)*z.v;if(a>-2&&a<z.len&&abs((f.x-z.x)*z.v-(f.y-z.y)*z.u)<9){f.jetAt=time+.8;ail(f,'burn',1,2)}}}}
    else if(z.k==='gas'){if(z.cloud>0){z.cloud-=dt;const C={x:z.x,y:z.y,r:27};if(!h.leap&&!h.fly&&hdIn(C,h)){z.in=(z.in||0)+dt;if(z.in>.45&&!z.dose){z.dose=1;hdVenom()}}else z.in=0;for(const f of feet)if(f!==h&&hdIn(C,f)&&!(f.ail?.poison>0))ail(f,'poison',1,4);if(z.cloud<=0){z.cd=6;z.dose=0}}else if(!z.cd&&feet.some(f=>f===h?on:hdIn(z,f))){z.cloud=4;z.dose=0;z.in=0;puff(z.x,z.y,26,'#a8dc4e',60,50)}}
    else if(z.k==='gate'){z.in=on?(z.in||0)+dt:0;if(z.in>.7)dn.go='deep'}}
  dn.darts=dn.darts.filter(q=>{q.t+=dt;if(q.t<0)return true;q.x+=q.dx*220*dt;if(hypot(q.x-h.x,(q.y-6-h.y+6)*1.2)<7&&hdBite(q,.07,''))return false;for(const f of foes)if(f.hp>0&&!f.gone&&!f.prop&&!f.lead&&!isBoss(f.m)&&hypot(q.x-f.x,q.y-f.y)<f.r+2){f.hp=max(1,f.hp-round(f.mhp*.07));f.flinch=.16;f.mad=true;return false}return q.t<q.l&&!solidGround(q.x,q.y)});
  const s=dn.seal;if(s){s.t+=dt;s.since=(s.since||0)+dt;h.x=clamp(h.x,s.x0+4,s.x1-4);h.y=clamp(h.y,s.y0+6,s.y1-2);const l=foes.filter(f=>f.trap&&f.hp>0&&!f.gone);for(const f of l){f.x=clamp(f.x,s.x0,s.x1);f.y=clamp(f.y,s.y0,s.y1);f.mad=true}
    const last=s.wave>=s.of,calm=s.wave===0||l.length<=(hdLv()>=12&&!last?1:0);if(calm)s.next-=dt;
    if(!last&&(s.next<=0||s.since>25&&l.length<=HDTEN)){s.wave++;s.next=.8;s.since=0;if(s.wave>1)G.hp=min(maxHp(),G.hp+maxHp()*HDBR);const T=DNK[dn.th],end=s.wave===s.of,n=HDTEN-(end?1:0),put=(m,lv)=>{let p=null;for(let t=0;t<24&&!p;t++){const x=s.x0+10+random()*(s.x1-s.x0-20),y=s.y0+12+random()*(s.y1-s.y0-18);if(!blocked(x,y,7,0)&&hypot(x-h.x,y-h.y)>30)p=[x,y]}if(!p)p=[s.c.x,s.c.y+16];const f=addFoe(m,p[0],p[1],lv,{});f.trap=1;f.rage=hdRage();f.hp=f.mhp=round(f.mhp*hdHide());f.mad=true;f.cd=.5+random()*.8;f.air=f.airT=.3;f.jump=12;puff(p[0],p[1],14,'#cbbfe0',40,50);return f},lv=max(1,hdLv()+floor(s.wave/2));
      for(let i=0;i<n;i++){const f=put(MONS[T.ids[floor(random()*T.ids.length)]]||MONS.skeleton,lv+floor(random()*3)-1);if(!i&&s.wave>2){f.hp=f.mhp=round(f.mhp*1.8);f.sh=f.shm=f.sh*1.4;f.up={spd:1e9};f.base=1.15;f.big=1.15}}
      if(end){const w=T.boss.filter(id=>MONS[id].tier<4),f=put(MONS[pickFrom(w.length?w:T.boss)],lv+2);f.hp=f.mhp=round(f.mhp*2);f.sh=f.shm=f.sh*1.5;f.lead=1;f.champ=1;f.base=1.25;f.big=1.25;f.pwThing=1;f.up={atk:1e9};if(!cfg.calm)cam.shake=4;fx.push({k:'ringfx',x:f.x,y:f.y,t:0,l:.7,c:'#ff8a7a'})}}
    else if(last&&!l.length&&s.next<=0)hdFree();
    /* nobody hides: if nothing has been hurt for a while they are drawn to the hero */
    const sum=l.reduce((a,f)=>a+f.hp,0);if(abs(sum-s.sum)>.5){s.sum=sum;s.hush=0}else if(l.length&&(s.hush+=dt)>18){s.hush=0;for(const f of l){const p=pwSpot(h.x,h.y,14,30);if(p){f.x=p[0];f.y=p[1];f.under=null}}}}
  if(dn.go==='deep')hdDeeper();else if(fall&&dn.fl<dn.of){dn.fl++;dnFloor();h.flash=0;lrHurt(.08*hdPow(),'');fx.push({k:'crack',x:h.x,y:h.y,t:0,l:.8,s:7})}};
/* who lives through it is paid as if by a ruler, and one chest is always a relic */
const hdFree=()=>{const c=dn.seal.c,q=(dn.deep||0)+1;dn.seal=null;dn.chests=chests=dn.chests.filter(x=>x!==c);hdDrop(c.x,c.y,dn.law,q);hdSummon(c.x,c.y,dn.chests,dn.law,{dn:1,deep:q,sure:'relic',noxp:1});if(random()<.6)hdFind(2);G.rooms=(G.rooms||0)+1;if(!cfg.calm)cam.shake=3;fx.push({k:'column',x:hero.x,y:hero.y,t:0,l:1,c:['#ffffff','#ffe27a']},{k:'ringfx',x:hero.x,y:hero.y,t:0,l:.5,c:'#a8f0a0'})};

/* ---------- pictures ---------- */
const hdGround=()=>{if(!dn||!dn.haz)return;for(const z of dn.haz){if(!z.trap&&z.k!=='gate'||abs(z.x-cam.x)>VW/2+90||abs(z.y-cam.y)>VH/2+90)continue;const{x,y}=z;
    if(z.k==='spikes'){ctx.fillStyle='rgba(20,14,28,.45)';ctx.fillRect(X(x-11),Y(y-8),22*K,16*K);const up=z.up>0?min(1,z.up*6):z.arm>0?.25:0;for(let j=0;j<3;j++)for(let i=0;i<4;i++){const a=x-8+i*5.4,b=y-4+j*5;dot(a-1,b,2,'#0e0a16');if(up){const h=round(9*up);for(let q=0;q<h;q++){const w=q<h*.4?3:q<h*.75?2:1;ctx.fillStyle=z.ven?q>h-4?'#c8ff7a':q>h*.5?'#8ac04a':'#c4ccd8':q>h-3?'#ffffff':'#c4ccd8';ctx.fillRect(X(round(a-w/2)),Y(round(b-q)),w*K,K);if(w>1){ctx.fillStyle='#7a8494';ctx.fillRect(X(round(a-w/2)+w-1),Y(round(b-q)),K,K)}}}}}
    else if(z.k==='darts'){const p=z.arm>0||z.cd>0?0:1;ctx.fillStyle='#1a1424';ctx.fillRect(X(x-8),Y(y-5),16*K,11*K);ctx.fillStyle=p?'#9a8e88':'#6a6064';ctx.fillRect(X(x-7),Y(y-4-p),14*K,9*K);ctx.fillStyle=p?'#c4b8ac':'#80767a';ctx.fillRect(X(x-7),Y(y-4-p),14*K,K);dot(x-1,y-1-p,2,z.ven?'#8ad03a':'#5a4a4a')}
    else if(z.k==='snare'){const h=z.hold>0?1:0;for(let i=0;i<7;i++){const a=i/7*TAU+z.s,r=h?6:12;line(x+cos(a)*r,y+sin(a)*r*.7,x+cos(a+.9)*r*.45,y+sin(a+.9)*r*.3-h*7,1+h,i%2?z.ven?'#9be04a':'#5f8a3a':'#7a5a34')}}
    else if(z.k==='floor'){const q=min(1,(z.in||0)/.75);ctx.globalAlpha=.55+.4*q;for(let i=0;i<6;i++){let a=i/6*TAU+z.s,u=x,v=y;for(let j=0;j<5;j++){a+=(H(i*7+j,z.s,2411)-.5)*1.3;const u2=u+cos(a)*3.1,v2=v+sin(a)*2.2;line(u,v,u2,v2,q>.4?2:1,'#140e1c');u=u2;v=v2}}ctx.globalAlpha=1}
    else if(z.k==='blade'){line(z.x,z.y,z.x+z.u*z.len,z.y+z.v*z.len,2,'#1a1424')}
    else if(z.k==='jet'){disc(x,y,6,'#1a1016',.9);disc(x,y,4,z.on?'#ffb63f':z.warn?'#ff7a3a':'#5a3028',.95);if(z.warn||z.on){ctx.globalAlpha=.3;line(x,y,x+z.u*z.len,y+z.v*z.len,3,'#ff7a3a');ctx.globalAlpha=1;lamps.push({x,y,s:null})}}
    else if(z.k==='gas'){const dead=z.cd>0||z.cloud>0;for(const[a,b,w]of[[-5,1,4],[4,2,5],[0,-3,5]]){disc(x+a,y+b,w+1,'#1e2a18',.9);disc(x+a,y+b-(dead?0:1),w,dead?'#5a6a40':'#8fb84a',1);if(!dead)dot(x+a-1,y+b-4,2,'#d8f08a')}if(z.cloud>0){const q=min(1,(4-z.cloud)*4)*min(1,z.cloud);for(let i=0;i<6;i++){const a=i/6*TAU+z.cloud*.5;disc(x+cos(a)*13,y+sin(a)*8,14,'#8fce3a',.13*q)}disc(x,y,24,'#b8e85a',.2*q);if(random()<.4)parts.push({x:x+(random()-.5)*46,y:y+(random()-.5)*30,z:2,vx:0,vy:0,vz:12,g:0,t:0,l:.7,c:'#c8f07a',s:2})}}
    else if(z.k==='gate'){const q=min(1,(z.in||0)/.7);disc(x,y,z.r,'#7a5ad0',.3+.4*q);lamps.push({x,y:y+8,s:null,dim:.22});oval(x,y,z.r,z.r/1.4,'#c4a8ff',2,70,time*(.6+q*6),4);oval(x,y,z.r*.72,z.r*.72/1.4,'#d9c8ff',1,44,-time*(.8+q*6),3)}}
  for(const q of dn.darts)if(q.t>=0){line(q.x-q.dx*7,q.y-6,q.x,q.y-6,1,'#c9a27a');dot(q.x-1,q.y-7,2,q.ven?'#b8f05a':'#e8eef4')}
  const s=dn.seal;if(s){const g=(x,y)=>{if(!solidGround(x,y)){const h=13+sin(time*5+x+y)*1.5;ctx.fillStyle='#3d2a6a';ctx.fillRect(X(x-1),Y(y-h),3*K,h*K);ctx.fillStyle='#b48cff';ctx.fillRect(X(x),Y(y-h),K,h*K)}};for(let x=s.x0;x<=s.x1;x+=7){g(x,s.y0+3);g(x,s.y1+2)}for(let y=s.y0;y<=s.y1;y+=7){g(s.x0,y);g(s.x1,y)}}};
/* the swinging blades stand among people and walls, so they are sorted with them */
const hdList=list=>{if(!dn||!dn.haz)return;for(const z of dn.haz)if(z.k==='blade'&&z.bx!==undefined)list.push({y:z.by+3,d:()=>{shade(SH.s,z.bx,z.by+2,.3);const a=time*14;for(let j=-8;j<=8;j++){const w=round(sqrt(64-j*j));ctx.fillStyle='#4a5464';ctx.fillRect(X(round(z.bx)-w),Y(round(z.by)-5+j),(w*2+1)*K,K);if(abs(j)<7){const v=round(sqrt(49-j*j));ctx.fillStyle=j<-2?'#dfe6ee':j<3?'#b4becb':'#8a94a4';ctx.fillRect(X(round(z.bx)-v),Y(round(z.by)-5+j),(v*2+1)*K,K)}}dot(z.bx-2,z.by-7,5,'#3a3040');dot(z.bx-1,z.by-6,2,'#c9a25a');for(let i=0;i<8;i++){const q=a+i/8*TAU;dot(z.bx+cos(q)*9-1,z.by-5+sin(q)*9-1,2,z.ven?'#a8ec4e':'#e8eef4')}}})};

/* ---------- the forge ----------  a material shapes what it becomes: three for a fine piece, eight for a masterpiece */
const HDGRADE=[['Rare',2,3,0,6,150],['Epic',3,5,0,14,420],['Unique',4,7,10,35,950],['Legend',5,10,22,70,2100]];let hdType='sword',hdG=0;
/* others: any other materials, taken from the largest heaps */
const hdRest=k=>Object.keys(HDMAT).filter(q=>q!=='dust'&&q!==k).reduce((n,q)=>n+hdHas(q),0);
const hdLum=g=>round(HDGRADE[g][5]*(1+LV*.06)*(1-min(.4,M('shop')))/10)*10;
const hdPart=(k,slot)=>{const p=HDMAT[k][2],T=slot==='weapon'?LTPART:GRPART;if(!p||!T[p])return'';return T[p][2].split(' ').includes(slot==='weapon'?ltGroup({type:hdType}):slot)?p:''};
const hdCan=(k,g)=>{const[,,a,b,d]=HDGRADE[g];return hdHas(k)>=a&&hdRest(k)>=b&&hdHas('dust')>=d&&G.lum>=hdLum(g)};
const hdForge=(k,g,slot)=>{if(!HDMAT[k]||k==='dust'||!HDGRADE[g]||!hdCan(k,g))return'';const gun=slot==='weapon',[,want,a,b,d]=HDGRADE[g],L=gun?Object.values(WEAP).filter(w=>w.type===hdType):Object.values(GEAR).filter(w=>w.slot===slot);let l=g===3?L.filter(w=>w.rar===5||w.set==='lg'):[];if(!l.length)l=L.filter(w=>w.rar===want&&w.set!=='lg');if(!l.length)for(const q of[want,want-1,want+1,want-2,3,2,1])if((l=L.filter(w=>w.rar===q)).length)break;if(!l.length)return'';
  const n=g+2,luck=[1,2,2,3][g],base=pickFrom(l).id;let id=gun?ltRoll(base,luck,random,n):grRoll(base,luck,random,n);const p=hdPart(k,slot);if(p){const w=gun?ltGet(id):grGet(id),at=(gun?LTPART:GRPART)[p][0],m=w.maker||'';id=ltId(w.base,m,(w.parts||[]).filter(q=>q.at!==at).slice(0,n-1).concat({k:p,n:g>1?3:2,at}))}
  G.mats[k]-=a;for(let i=0;i<b;i++){const q=Object.keys(HDMAT).filter(q=>q!=='dust'&&q!==k).sort((x,y)=>hdHas(y)-hdHas(x))[0];G.mats[q]--}G.mats.dust-=d;G.lum-=hdLum(g);const t=gun?takeWeapon(id):grTake(id);save();return t.replace('Found','Forged')};
const hdPanel=(b,t,slot,again)=>{if(t&&slot==='weapon'){const[w,x]=bgFold('remedies','Remedies',true,hdLeft()+(hdLeft()===1?' antidote':' antidotes')),r=E('div','up'),l=E('div'),c=hdPrice(),u=E('button',G.lum>=c?'go':'',c+' Lumens');l.append(E('b','','Antidote'),E('small','','Ends every ailment, even venom.'));u.disabled=G.lum<c;u.onclick=()=>{G.lum-=c;G.items={...G.items,antidote:hdLeft()+1};save();again()};r.append(l,u);x.append(r);b.append(w)}
  const have=Object.keys(HDMAT).filter(k=>k!=='dust'&&hdHas(k)),[w,x]=bgFold('forge','Forge',true,'Dream Dust '+hdHas('dust'));b.append(w);if(!have.length){x.append(E('p','','Rulers of dungeons and bosses of the wilds leave materials. A smith can forge them into gear.'));return}
  if(slot==='weapon'){const q=E('div','hdt');for(const k in WT){const u=E('button',hdType===k?'on':'',WT[k].n);u.setAttribute('aria-pressed',hdType===k);u.onclick=()=>{hdType=k;again()};q.append(u)}x.append(q)}
  const q=E('div','hdt'),[,,a,o,d]=HDGRADE[hdG];HDGRADE.forEach(([n],i)=>{const u=E('button',hdG===i?'on':'',n);u.setAttribute('aria-pressed',hdG===i);u.onclick=()=>{hdG=i;again()};q.append(u)});x.append(q,E('p','','Takes '+a+' of one material, '+(o?o+' of any others, ':'')+d+' Dream Dust and '+hdLum(hdG).toLocaleString('en')+' Lumens. '+(hdG+2)+' attachments.'));
  for(const k of have){const r=E('div','up'),l=E('div','hdm'),p=hdPart(k,slot),ok=t&&hdCan(k,hdG),u=E('button',ok?'go':'','Forge');l.append(hdPic(k),E('b','',HDMAT[k][0]+' ×'+hdHas(k)),E('small','',p?'Always adds '+(slot==='weapon'?LTPART:GRPART)[p][1]:'Any attachments'));u.disabled=!ok;u.setAttribute('aria-label','Forge with '+HDMAT[k][0]);u.onclick=()=>{const m=hdForge(k,hdG,slot);if(m)say(m,4600);again()};r.append(l,u);x.append(r)}
  if(!t)x.append(E('p','','Bring them to a smith in any town.'))};
