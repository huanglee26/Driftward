'use strict';
/* How gear looks: cloth textures and hats for hero.js, small pictures for trinkets. Loaded after gear.js. Names start with gr. */
/* a texture for the body: gets the pixel, the colour it had and the ramp, gives back a colour */
const grTex={
 mail:(x,y,c,r)=>(x+y)%2?r.S:y%2?r.L:r.B,
 scale:(x,y,c,r)=>(y%2?x%3===0:x%3===1)?r.S:(y%2?x%3===1:x%3===2)?r.H:r.B,
 lamel:(x,y,c,r,t)=>y===13||y===15?r.S:x%4===2?t.B:y===14?r.H:r.L,
 plate:(x,y,c,r)=>y===14&&x>4&&x<8?r.H:y===16||x===11?r.S:x===7&&y>14?r.D:y===13?r.L:c,
 stitch:(x,y,c,r)=>x%3===0&&y%2===0?r.S:c,
 tiger:(x,y,c,r)=>(x*2+y)%5===0?'#3a2418':c,
 fur:(x,y,c,r)=>(x*7+y*3)%4===0?r.H:(x*3+y*5)%5===0?r.S:c,
 feather:(x,y,c,r)=>(x+y*2)%4===0?r.S:(x+y*2)%4===1?r.H:c};
/* hats: k. q has put, rect, row, each, dome, edge and the ramps c (hat) and b (band), the direction d and side. True when it drew something. */
const grHat=(k,q)=>{const{put,rect,row,each,dome,edge,c,b,d,side,S}=q,pt=(l,C)=>{for(const[x,y]of l)put(x,y,typeof C==='function'?C(x,y):C,true)},shell=(front,back=11)=>{const m=new Set();each(dome,(x,y)=>{if(y<=front||d===1&&y<=back||(side?x<4:x<3||x>12)&&y<=back)m.add(hrAt(x,y))});each(m,(x,y)=>put(x,y,edge(m,x,y)||y===front&&d!==1?c.D:y<4&&x>3&&x<8?c.H:x>9?c.S:y<4?c.L:c.B,true))},mir=l=>side?l:l.concat(l.map(([x,y])=>[15-x,y])),plume=(p,top=-2)=>{const r=hrRamp(p);if(side)pt([[9,1],[8,0],[7,-1],[6,-2],[5,-2],[4,-2],[3,-1],[2,-1],[1,0],[0,1],[0,2],[0,3],[7,0],[6,-1],[5,-1],[4,-1],[3,0],[2,0],[1,1]],(x,y)=>y<0?r.L:r.B);else{rect(7,8,top,1,(x,y)=>y<0?r.L:x>7?r.S:r.B);if(d===1)rect(7,8,2,8,x=>x>7?r.S:r.B)}};
  switch(k){
    case'horned':shell(6);pt(mir(side?[[4,2],[3,1],[2,0],[2,-1],[3,-2],[4,3]]:[[1,3],[0,2],[-1,1],[-1,0],[-1,-1],[0,-2],[0,3]]),(x,y)=>y<0?b.L:b.B);return true;
    case'coif':{const m=new Set(dome),f=hrFace('open',d);if(d===0){hrBox(m,2,13,12,13)}else if(side)hrBox(m,1,9,12,13);else hrBox(m,2,13,11,13);for(const p of f)m.delete(p);each(m,(x,y)=>put(x,y,edge(m,x,y)?c.D:(x+y)%2?c.S:y%2?c.L:c.B,true));return true}
    case'great':case'corinth':{const m=new Set(dome);if(d===0)hrBox(m,2,13,9,12);else if(side)hrBox(m,2,12,8,12);else hrBox(m,2,13,9,12);each(m,(x,y)=>put(x,y,edge(m,x,y)?c.D:y<4&&x>3&&x<8?c.H:x>10?c.S:y<5?c.L:c.B,true));if(d===0){if(k==='great'){rect(3,12,9,9,'#14101c');rect(7,8,4,12,x=>S.band?b.B:x>7?c.S:c.L)}else{rect(4,6,9,10,'#14101c');rect(9,11,9,10,'#14101c');rect(7,8,11,12,'#14101c');put(5,10,S.eyes||'#ffffff');put(10,10,S.eyes||'#ffffff')}}else if(side){rect(8,11,9,9,'#14101c');if(k==='corinth')rect(10,11,11,12,'#14101c')}if(S.plume)plume(S.plume,-3);return true}
    case'galea':shell(6);if(d===0){rect(1,3,8,12,c.S);rect(12,14,8,12,c.S)}else if(side)rect(5,7,8,12,c.S);{const p=hrRamp(S.plume||'#c83c3c');if(side)rect(7,8,-3,1,(x,y)=>y<-1?p.L:p.B);else rect(2,13,-2,1,(x,y)=>(x-7.5)**2/36+(y-1.5)**2/14<1?y<0?p.L:p.B:undefined)}return true;
    case'spangen':shell(6);if(side)rect(6,7,0,6,b.B);else rect(7,8,1,d?10:7,x=>x>7?b.S:b.B);if(d===0){pt([[3,8],[4,7],[5,7],[6,7],[7,8],[8,8],[9,7],[10,7],[11,7],[12,8],[7,9],[8,9],[7,10],[8,10]],b.B)}else if(side)pt([[8,7],[9,7],[10,7],[11,8],[12,9]],b.B);else if(d===1)rect(2,13,6,6,b.S);return true;
    case'kabuto':shell(5);if(d===0){pt([[0,8],[0,9],[1,10],[0,10],[1,11],[15,8],[15,9],[14,10],[15,10],[14,11]],(x,y)=>y%2?c.L:c.S);pt(mir([[5,2],[4,1],[3,0],[2,-1],[2,-2]]),b.L);rect(7,8,2,3,b.H)}else if(side){rect(-1,3,8,12,(x,y)=>y%2?c.L:c.S);pt([[10,2],[11,1],[12,0],[12,-1]],b.L)}else{rect(1,14,8,12,(x,y)=>y%2?c.L:c.S)}return true;
    case'kulah':shell(5);rect(7,8,-3,0,(x,y)=>y<-1?c.H:c.B);if(d===0){pt([[1,8],[2,9],[1,10],[2,11],[1,12],[14,8],[13,9],[14,10],[13,11],[14,12],[1,9],[14,9],[2,8],[13,8],[2,10],[13,10]],(x,y)=>(x+y)%2?c.S:c.L)}else rect(side?1:2,side?5:13,8,13,(x,y)=>(x+y)%2?c.S:c.L);pt(side?[[10,2],[10,1],[11,0],[11,-1]]:[[4,2],[4,1],[3,0],[3,-1],[11,2],[11,1],[12,0],[12,-1]],'#f3eee0');if(d!==1)rect(side?4:3,12,5,5,b.B);return true;
    case'morion':shell(4);if(side){rect(4,9,-2,0,(x,y)=>y===-2?b.B:c.L);pt([[-2,3],[-1,4],[0,5],[1,5],[12,5],[13,5],[14,4],[15,3]],c.S);rect(1,13,5,5,c.B)}else{rect(7,8,-2,3,x=>x>7?c.S:c.H);rect(0,15,5,5,x=>x>10?c.S:c.B);pt([[-1,4],[16,4]],c.S)}return true;
    case'salakot':for(const[y,a,z]of[[-1,7,8],[0,6,9],[1,4,11],[2,2,13],[3,0,15],[4,-2,17]])row(y,a,z);row(5,-1,16,{L:c.S,B:c.S,S:c.D});put(7,-2,b.L);put(8,-2,b.B);for(const x of[2,6,10,14])put(x,3,c.S,true);return true;
    case'plumes':shell(4);{const p=hrRamp(S.plume||'#f3eee0');for(const[x,h]of side?[[3,3],[5,4],[7,5],[9,4]]:[[3,3],[5,4],[7,5],[8,5],[10,4],[12,3]])for(let y=0;y<h;y++)put(x,1-y,y===h-1?b.B:y%2?p.L:p.B,true);each(dome,(x,y)=>{if(y===5||y===4)put(x,y,(x+y)%2?b.B:b.L,true)})}return true;
    case'tengu':if(d===1){each(dome,(x,y)=>{if(y===6)put(x,y,b.B,true)});return true}if(side){rect(7,11,7,12,(x,y)=>x>10?c.S:c.B);rect(12,15,10,10,c.L);put(9,9,'#ffe27a');rect(7,10,7,7,b.B);put(9,12,'#f3eee0')}else{rect(4,11,7,12,(x,y)=>x>9?c.S:y<9?c.L:c.B);rect(4,6,7,7,b.B);rect(9,11,7,7,b.B);put(5,9,'#ffe27a');put(10,9,'#ffe27a');rect(7,8,9,11,c.H);rect(6,9,12,12,b.B)}rect(side?4:6,side?8:9,1,2,b.B);return true;
    case'dome':{const m=new Set(dome);each(m,(x,y)=>{if(edge(m,x,y))put(x,y,y>8?c.S:c.B,true)});if(d===0){pt([[3,5],[4,4],[5,4],[3,6]],b.H);rect(2,13,12,13,(x,y)=>y>12?c.S:c.L)}else if(d===1){each(m,(x,y)=>put(x,y,edge(m,x,y)?c.D:x>10?c.S:c.B,true));rect(6,9,6,8,b.B)}else{pt([[5,4],[4,5],[6,4]],b.H);rect(3,11,12,13,(x,y)=>y>12?c.S:c.L)}rect(7,8,0,1,c.L);put(7,-1,b.L);put(8,-1,b.B);return true}
    case'jaguar':shell(5);each(dome,(x,y)=>{if(y<=5&&(x*3+y*5)%7===0)put(x,y,b.B,true)});pt(side?[[4,1],[5,0],[5,1]]:[[2,2],[3,1],[2,1],[13,2],[12,1],[13,1]],c.L);if(d===0){put(4,4,'#8ff07a');put(11,4,'#8ff07a');pt([[4,7],[6,7],[9,7],[11,7]],'#ffffff');rect(1,2,8,12,c.B);rect(13,14,8,12,c.S)}else if(side){put(10,4,'#8ff07a');pt([[9,7],[11,7]],'#ffffff');rect(2,4,8,12,c.B)}return true;
    case'fish':shell(6);each(dome,(x,y)=>{if(y<7&&(x+y*2)%4===0)put(x,y,b.B,true)});pt(side?[[2,1],[5,0],[8,0],[11,1],[0,4],[13,4]]:[[1,2],[4,0],[7,0],[10,0],[13,1],[0,5],[15,5],[-1,7],[16,7]],b.D);return true;
    case'pumpkin':{const m=new Set();hrEll(side?7.4:8,7,7.6,6.2,(x,y)=>m.add(hrAt(x,y)));each(m,(x,y)=>put(x,y,edge(m,x,y)?c.D:x%4===0?c.S:y<4?c.L:c.B,true));if(d===0){pt([[4,7],[5,6],[5,7],[4,8],[5,8],[10,6],[10,7],[11,7],[10,8],[11,8],[4,10],[5,11],[6,10],[7,11],[8,11],[9,10],[10,11],[11,10]],b.L)}else if(side)pt([[9,6],[10,7],[9,7],[9,8],[10,8],[9,10],[10,11],[11,10],[8,11]],b.L);put(7,0,'#5a7a34');put(8,0,'#5a7a34');put(8,-1,'#5a7a34');return true}
    case'pukao':for(let y=-4;y<=2;y++)row(y,3,12);row(3,2,13,{L:c.S,B:c.S,S:c.D});row(-5,6,9);return true}
  return false};

/* small pictures of trinkets: a letter for each colour. M metal, m its shade, H its light, E stone, e its light, d its shade, w white, k black */
const grPix={
 ring:['...eEE...','...EEd...','..MMMMM..','.MH...mM.','.M.....m.','.M.....m.','.MM...mm.','..MMMmm..'],
 clover:['..MM.MM..','.MHMMHMM.','.MMMMMMM.','..MMMMM..','.MMMMMMM.','.MMmMmMM.','..mm.mm..','....m....','...mm....'],
 beads:['...MeM...','.MM...MM.','M.......M','e.......e','M.......M','.M.....M.','..MM.MM..','....E....','...MEM...','....M....'],
 bangle:['..HHHHH..','.HMMMMMm.','HMeEEeEMm','HM.....mm','HM.....mm','.MMMMMmm.','..mmmmm..'],
 feather:['......eM.','.....eMM.','....eMHM.','...eMHMM.','..eMHMM..','..MHMM...','..HMM....','.HM......','.H.......'],
 amulet:['M.......M','.M.....M.','..M...M..','...MMM...','..MeEEm..','..MEEdm..','..MEddm..','...mmm...'],
 heart:['M.......M','.M.....M.','..MM.MM..','.eEEMEEd.','.EEEEEEd.','.EEEEEdd.','..EEEdd..','...Edd...','....d....'],
 lens:['..MMMM...','.MeeEEm..','MeewEEEm.','MeEEEEEm.','MEEEEEdm.','.MEEddm..','..mmmmm..','......mm.','.......mm'],
 compass:['....M....','..MMMMM..','.MwwEwwm.','.wwwEwww.','MwwwEwwwm','MwwwwkwwM','.wwwkwww.','.MwkwwwM.','..mmmmm..'],
 jar:['..MMMMM..','..mmmmm..','.wwwwwww.','.w..e..w.','.w.eEe.w.','.weEEEew.','.w.eEe.w.','.w..e..w.','.wwwwwww.'],
 medal:['..E...E..','...E.E...','..MMMMM..','.MHMMMMm.','.MMkMkMm.','.MMMkMMm.','.MMkMkMm.','.mMMMMmm.','..mmmmm..'],
 pearl:['..wwww...','.weeEEw..','weeEEEEw.','weEEEEEd.','wEEEEEdd.','.wEEEdd..','.MMdddMM.','MHMMMMMmm','.mmmmmmm.'],
 jewel:['....e....','...eEE...','..eEEEd..','.eEEEEEd.','.EEEEEdd.','..EEEdd..','.M.Edd.m.','.MM.d.mm.','..MMMmm..'],
 lamp:['......ee.','.....e...','...MM....','..MMMM...','M.HMMMMMM','MMHMMMMm.','.M.MMMm..','...mmm...','..MMMmm..'],
 pot:['..MMMMM..','...mmm...','..HMMMm..','.HMMMMMm.','.EeEeEeE.','.HMMMMMm.','.MMMMMmm.','..mmmmm..'],
 purse:['...EE....','..M..m...','...MM....','..HMMm...','.HMMMMm..','HMMEEMMm.','HMMEEMMm.','.MMMMMm..','..mmmm...'],
 thread:['..MMMMM..','.MHMMHMm.','MHMMHMMMm','MMMHMMHMm','MMHMMHMmm','.MMMHMmm.','..mmmmm.E','.......E.','EEEEEEE..'],
 antler:['M..M...M.','M.MM.M.MM','MMM..MMM.','.MM..MM..','.HM..Mm..','..MMMm...','...EE....','...EE....'],
 turtle:['....MM...','....HM...','.M.eEd.M.','.MeEdEdM.','..EdEdE..','..eEdEd..','.MEdEddM.','.M.ddd.M.','....M....'],
 nazar:['..MMMMM..','.MMMMMMm.','MMwwwwMMm','MwweeewwM','MwwekkwwM','MMweeewMm','.MMwwwMm.','..mmmmm..'],
 cat:['.M.....M.','.MM...MMw','.MMMMMMMM','.MkMMMkMM','.MMMEMMMM','.EEEEEEE.','.MMMeMMM.','.MMMMMMm.','..MMMMm..'],
 hand:['...M.M...','.M.M.M.M.','.M.M.M.M.','.MMMMMMM.','MMMeEeMMM','MMMEkEMMM','.MMMeMMM.','..MMMMM..','...MMm...'],
 horn:['...EEE...','...eEE...','...MMM...','...HMM...','..HMMM...','..HMMm...','.HMMm....','.HMm.....','.Mm......'],
 dolls:['.k..k..k.','www.w.www','.w.www.w.','MMMEEEMMM','MEMEMEMEM','MMMEEEMMM','.M..E..M.','k.kk.kk.k'],
 claddagh:['..M.M.M..','..MMMMM..','M.EE.EE.M','MMEEEEEMM','MM.EEE.MM','.M..E..M.','.MM...MM.','..MMMMM..'],
 matryoshka:['...MMM...','..MMMMM..','..MeeeM..','..MekkM..','..MeeeM..','.MMMMMMm.','.MEwEwEm.','.MMEEEMm.','.MMMMMMm.','..mmmmm..'],
 weight:['....MM...','...HMM...','..MM.M...','.MMMMMM..','M.HMMMMM.','M.MMMMMm.','..MM.mm..','.MMMMMMm.','.EEEEEEE.'],
 pounamu:['...kk....','..k..k...','...MM....','..HMMm...','.HM.MMm..','.M...Mm..','.MM.MMm..','..MMMm...','...Mm....'],
 disc:['..HMMMm..','.HMMMMMm.','HMEMMMEMm','MMM...MMm','MMM...MMm','MMM...MMm','MMEMMMEmm','.MMMMMmm.','..mmmmm..']};
const grIcons=new Map();
/* helmets and armor are shown as the hero wears them; trinkets have a picture of their own */
const grIcon=(id,px=32)=>{const w=grGet(id),key=w.base,c=document.createElement('canvas');let m=grIcons.get(key);if(!m){const g0=document.createElement('canvas'),g=g0.getContext('2d');
    if(w.slot==='trinket'){const[sh,a,e]=w.look,A=hrRamp(a),B=hrRamp(e),P={M:A.B,m:A.S,H:A.H,E:B.B,e:B.H,d:B.S,w:'#f8f4ec',k:'#231c3a'},R=grPix[sh],wd=max(...R.map(r=>r.length)),at=(x,y)=>{const q=R[y]?.[x];return q&&q!=='.'?q:''},n=max(wd,R.length)+2,ox=(n-wd)>>1,oy=(n-R.length)>>1;g0.width=g0.height=n;for(let y=-1;y<=R.length;y++)for(let x=-1;x<=wd;x++){const q=at(x,y)?P[at(x,y)]:at(x-1,y)||at(x+1,y)||at(x,y-1)||at(x,y+1)?HP.o:'';if(q){g.fillStyle=q;g.fillRect(x+ox,y+oy,1,1)}}}
    else{const s=w.slot==='head'?{...CTHERO,...w.look,hair:'short',extras:[]}:{...CTHERO,hat:undefined,...w.look,extras:[]},P=hrPose(grGhost),p=hrPaint(P,ctLook(s,'icon'+key)).c;if(w.slot==='head'){g0.width=g0.height=22;g.drawImage(p,-13,-14)}else{g0.width=g0.height=18;g.drawImage(p,-15,-28);g.clearRect(0,0,18,5)}}
    m=g0;if(grIcons.size>200)grIcons.clear();grIcons.set(key,m)}
  c.width=m.width;c.height=m.height;c.getContext('2d').drawImage(m,0,0);c.style.width=c.style.height=px+'px';return c};
const grGhost={dir:0,ph:0,vx:0,vy:0,moving:false,still:0,act:null,wade:false,flash:0,flip:1,x:0};
/* what the hero looks like with his gear on. Skin, hair and face always stay his own. */
const grDress=s=>{const b=grGet(G.gear?.body),h=grGet(G.gear?.head);if(b&&!G.bare?.body){s={...s};for(const k of['trim','collar','belt','beltc','sleeve','cape','pants','boots','tex'])delete s[k];Object.assign(s,b.look)}if(h&&!G.bare?.head){s={...s};for(const k of['hat','hatc','plume','goggles','band'])delete s[k];Object.assign(s,h.look);if(s.extras)s.extras=s.extras.filter(e=>!/catears|flower|goggles/.test(e))}return s};
