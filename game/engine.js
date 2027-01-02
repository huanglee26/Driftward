'use strict';
/* Driftward engine: settings, terrain, sprites, movement, drawing and input. rpg.js adds the life on top. */
const $=i=>document.getElementById(i),TAU=Math.PI*2,T=16,{sin,cos,abs,min,max,floor,round,hypot,atan2,exp,random,sqrt}=Math;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,ease=(rate,dt)=>1-exp(-rate*dt);

/* ---------- settings ---------- */
// key: [label, min, max, step, default, unit]
const FEEL={speed:['Walk speed',2,9,.1,5,' tiles/s'],start:['Start-up',4,40,1,16,'/s'],stop:['Stopping',6,50,1,26,'/s'],lead:['Camera lead',0,2.5,.1,.9,' tiles'],cam:['Camera ease',2,16,.5,7,'/s'],wind:['Wind',0,2,.1,1,'x']};
const WORLD={sea:['Sea level',-.3,.25,.01,-.07,''],peak:['Mountains',0,1,.05,.5,''],wood:['Forest',0,2,.1,1,'x']};
const cfg={mode:'earth',time:'auto',weather:true,seed:'windmere',x:null,y:null,fps30:false,chat:true,blood:true,bodies:true,calm:matchMedia('(prefers-reduced-motion:reduce)').matches};
for(const g of[FEEL,WORLD])for(const k in g)cfg[k]=g[k][4];
const KEY='windmere-2';
/* a hero brought from another address (carry.js) comes in here, before anything reads the save. The one from before is kept beside him, and comes back
   if the newcomer cannot be loaded: at once when the start breaks off, or at the third try */
let cyTry=false,cyBack=false;const cyUndo=()=>{const L=localStorage,b=L.getItem(KEY+'-before');if(b)L.setItem(KEY,b);else L.removeItem(KEY);L.removeItem(KEY+'-before');L.removeItem(KEY+'-try');L.setItem(KEY+'-back','1')};
const cyCome=()=>{try{const L=localStorage,i=L.getItem(KEY+'-in'),n=+L.getItem(KEY+'-try')||0;cyBack=!!L.getItem(KEY+'-back');L.removeItem(KEY+'-back');
  if(i){const o=JSON.parse(i);L.removeItem(KEY+'-in');const was=L.getItem(KEY);L.setItem(KEY,i);if(was)L.setItem(KEY+'-before',was);L.setItem(KEY+'-try','1');cyTry=true;return o}
  if(n>=2){cyUndo();cyBack=true;L.removeItem(KEY+'-back')}else if(n){L.setItem(KEY+'-try',''+(n+1));cyTry=true}}catch{}return null};
/* the start broke off: the one from before again. Or it went well: nothing more to watch */
const cyFail=()=>{if(!cyTry)return false;cyTry=false;try{cyUndo();location.reload()}catch{return false}return true};
const cyWell=()=>{const came=cyTry;cyTry=false;if(came)try{localStorage.removeItem(KEY+'-try')}catch{}return came};
const cyNew=cyCome();if(cyTry)addEventListener('error',()=>cyFail());
const saved=(()=>{let o=null;try{o=JSON.parse(localStorage.getItem(KEY))}catch{}return cyNew||window.claude?.hot?.data||o||{}})();
for(const k in cfg)if(k in saved&&(typeof saved[k]===typeof cfg[k]||(k==='x'||k==='y')&&Number.isFinite(saved[k])))cfg[k]=saved[k];
const state=()=>({...cfg,x:dn?dn.back[0]:hero.x,y:dn?dn.back[1]:hero.y,scale:50,G});
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(state()))}catch{}};

/* ---------- noise and world fields (positions are in art pixels) ---------- */
let S0=1;
const hashStr=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.codePointAt(0),16777619);return h>>>0||1};
const H=(x,y,k)=>{let h=S0^Math.imul(x|0,374761393)^Math.imul(y|0,668265263)^Math.imul(k,1274126177);h=Math.imul(h^h>>>13,1274126177);h=Math.imul(h^h>>>16,2246822519);return((h^h>>>13)>>>0)/4294967296};
const fade=t=>t*t*t*(t*(t*6-15)+10);
/* noise is asked for millions of times, mostly by neighbours in the same square of the lattice: the eight slopes of a square (cos and sin of its four corners)
   are kept in a table, one square in each place, the newest wins. NQK: which square lies there, NQS: the seed it was made with. The result is the same to the last bit */
const NQN=4096,NQK=new Int32Array(NQN*3),NQG=new Float64Array(NQN*8);let NQS=null;
const noiseFill=(o,ix,iy,k)=>{NQK[o*3]=ix;NQK[o*3+1]=iy;NQK[o*3+2]=k;for(let i=0;i<4;i++){const a=H(ix+(i&1),iy+(i>>1),k)*TAU;NQG[o*8+i*2]=cos(a);NQG[o*8+i*2+1]=sin(a)}};
const noise=(x,y,k)=>{const ix=floor(x),iy=floor(y),fx=x-ix,fy=y-iy,u=fx*fx*fx*(fx*(fx*6-15)+10),v=fy*fy*fy*(fy*(fy*6-15)+10),m=ix|0,n=iy|0,l=k|0;
  if(NQS!==S0){NQK.fill(-2147483648);NQS=S0}
  const h=Math.imul(m,73856093)^Math.imul(n,19349663)^Math.imul(l,83492791),o=(h^h>>>15)&NQN-1,q=o*3,g=o*8;if(NQK[q]!==m||NQK[q+1]!==n||NQK[q+2]!==l)noiseFill(o,m,n,l);
  const a=NQG[g]*fx+NQG[g+1]*fy,b=NQG[g+2]*(fx-1)+NQG[g+3]*fy,c=NQG[g+4]*fx+NQG[g+5]*(fy-1),d=NQG[g+6]*(fx-1)+NQG[g+7]*(fy-1);
  return(a+(b-a)*u+(c+(d-c)*u-a-(b-a)*u)*v)*1.5};
const WADE=.07,PAVE=[[201,184,160],[190,171,148],[163,143,126]],DIRT=[[190,150,104],[204,165,117]],ROADC=[[198,164,118],[178,142,100],[160,128,92]],COBB=[[186,172,154],[168,153,136]],PLANK=[[150,102,66],[112,74,50]];const bilM=(x,y)=>bil(RM,x,y)/255;
const heightR=(x,y)=>{
  let e=noise(x/620,y/620,1)*.72+noise(x/260,y/260,2)*.3+noise(x/110,y/110,3)*.12+noise(x/45,y/45,4)*.04;
  const r=abs(noise(x/800,y/800,5)+noise(x/170,y/170,6)*.12),bed=cfg.sea-.05;
  if(e>bed&&r<.075){const c=1-r/.075;e-=(e-bed)*min(1,c*c*2.4)}
  return e};
const peakAt=()=>.62-cfg.peak*.5;
const FACE=12;
/* The real Earth: coarse rasters made from Natural Earth, one cell is 1/8 degree. Shores, rivers and roads are in geo.js. */
const RW=2880,RH=1440,CELL=2400,WW=RW*CELL,WH=RH*CELL;let RS,RM,RB;
const mod=(a,n)=>((a%n)+n)%n;
const bil=(A,x,y)=>{const fx=x/CELL-.5,fy=clamp(y/CELL-.5,0,RH-1.001),ix=floor(fx),iy=floor(fy),u=fx-ix,v=fy-iy,a=mod(ix,RW),b=(a+1)%RW,p=iy*RW,q=p+RW;return(A[p+a]*(1-u)+A[p+b]*u)*(1-v)+(A[q+a]*(1-u)+A[q+b]*u)*v};
const height=(x,y)=>cfg.mode==='earth'?heightE(x,y):heightR(x,y);
const latOf=y=>90-y/CELL/8,lonOf=x=>mod(x,WW)/CELL/8-180,xOf=lon=>(lon+180)*8*CELL,yOf=lat=>(90-lat)*8*CELL;
const biomeAt=(x,y)=>cfg.mode==='earth'?biomeE(x,y):biomeR(x,y);
const biomeR=(x,y)=>{const t=noise(x/1100,y/1100,7)+noise(x/90,y/90,9)*.05,m=noise(x/760,y/760,8)+noise(x/80,y/80,10)*.06;
  return t<-.2?3:t>.3&&m<-.04?4:t>.16&&m>.12?5:m>.1?1:t>.16?2:0};
const BIOMES=[
 {name:'Meadow',g:['#6fb04a','#7fbd50','#91c95a'],f:'#b5de75',top:['#8c8377','#a0978a'],face:['#5f5663','#766a72']},
 {name:'Deepwood',g:['#3f8450','#4a9156','#58a05c'],f:'#7dbb68',top:['#7b8078','#8f958a'],face:['#4d5260','#636a74']},
 {name:'Amber steppe',g:['#cf9f47','#dbae52','#e6bd60'],f:'#f5d889',top:['#b5714f','#c98660'],face:['#7d4545','#985a4e']},
 {name:'Snowfield',g:['#cfe0ea','#dceaf1','#ecf5f8'],f:'#ffffff',top:['#b9c6d6','#e4eef5'],face:['#66718f','#7f8caa']},
 {name:'Desert',g:['#e5bd7a','#efcd8e','#f6dba4'],f:'#fff0c6',top:['#c98a5a','#dba070'],face:['#8f5647','#aa6b52']},
 {name:'Jungle',g:['#2f8a4b','#3b9a50','#4faa56'],f:'#86cf62',top:['#6d8468','#839a74'],face:['#3f4f52','#546560']},
 {name:'Savanna',g:['#b9b04f','#c8be5b','#d6cc6c'],f:'#f0e596',top:['#b08358','#c4976a'],face:['#74503f','#8d654c']},
 {name:'Tundra',g:['#98a58c','#a7b39a','#b8c2aa'],f:'#dfe6d4',top:['#8d95a0','#c9d3dc'],face:['#565e74','#6c758c']}];
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
for(const b of BIOMES)for(const k of['g','top','face'])b[k]=b[k].map(rgb),b.f=typeof b.f==='string'?rgb(b.f):b.f;
const SAND=['#e3c98d','#efd9a0'].map(rgb),WET=rgb('#c9aa74'),SEA=['#5cc0bd','#43a9b3','#3594ab','#2a7d9d'].map(rgb);

const solidGround=(x,y)=>{const e=height(x,y),p=peakAt();return e>p||height(x,y-FACE*.5)>p||height(x,y-FACE+1)>p};

/* ---------- sprites, all drawn in code ---------- */
/* Pictures live in plain memory, off the page. A canvas of the page lives on the graphics chip, and when that runs short or starts anew it comes back
   empty for good: pieces of ground went missing on a phone, and rain and people left trails there (2 Jan 2027). So what cv gives can be drawn, but
   not appended to the page: cvShow makes a copy for the page, which paints itself again when that happens. */
const cv=(w,h)=>{let c;if(typeof OffscreenCanvas==='function')c=new OffscreenCanvas(w,h);else{c=document.createElement('canvas');c.width=w;c.height=h}const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;return[c,g]};
const cvShow=s=>{const c=document.createElement('canvas'),f=()=>c.getContext('2d').drawImage(s,0,0);c.width=s.width;c.height=s.height;f();c.addEventListener('contextrestored',f);return c};
const blob=(w,h,circles,pal,ol,speck)=>{const[c,g]=cv(w,h),m=new Uint8Array(w*h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){let s=-1;for(const[cx,cy,r]of circles){const dx=(x+.5-cx)/r,dy=(y+.5-cy)/r;if(dx*dx+dy*dy<1)s=.5-dx*.28-dy*.42}
    if(s>=0){m[y*w+x]=1;const n=((x*7+y*13)%5)/5*.16+((x+y)&1)*.06;g.fillStyle=pal[clamp(floor((s+n-.08)*pal.length),0,pal.length-1)];g.fillRect(x,y,1,1);
      if(speck&&(x*31+y*17+x*y)%23===0){g.fillStyle=speck;g.fillRect(x,y,1,1)}}}
  g.fillStyle=ol;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(m[y*w+x]&&(!x||!y||x===w-1||y===h-1||!m[y*w+x-1]||!m[y*w+x+1]||!m[y*w+x-w]||!m[y*w+x+w]))g.fillRect(x,y,1,1);
  return c};
const strs=(rows,pal)=>{const[c,g]=cv(max(...rows.map(r=>r.length)),rows.length);rows.forEach((r,y)=>[...r].forEach((q,x)=>{if(pal[q]){g.fillStyle=pal[q];g.fillRect(x,y,1,1)}}));return c};
const TREES=[],FLW=[],BUSH=[]; // filled by flora.js
const TRUNK=strs(['.obbo.','.obBo.','.obbo.','.obBo.','obbbbo','oooooo'],{o:'#3a2536',b:'#7b4b3a',B:'#9a6446'});
const ROCK=[blob(16,12,[[8,7,7],[4,8,4]],['#5f5969','#7d7684','#a19aa1','#c8c2bd'],'#38313f'),blob(12,9,[[6,5.5,5.5]],['#5f5969','#7d7684','#a19aa1','#c8c2bd'],'#38313f')];ROCK[0].z=.62;ROCK[1].z=.6;
const FLOWER=['#fff3d6','#ff8fa3','#ffd25e','#b79cff'].map(c=>strs(['.a.','aya','.a.','.g.','.g.'],{a:c,y:'#e8973a',g:'#3f7f3f'}));for(const s of FLOWER)s.z=.75;
const TUFT=[['#4f9140','#a5d468'],['#2d6f47','#6bb061'],['#b07f33','#f3d07b'],['#9db7c8','#ffffff'],['#c99b55','#fbe7b0'],['#24723f','#7cc65c'],['#9c943e','#f0e596'],['#7f8f76','#d5dfc8']].map(([a,b])=>[-3,-2,-1,0,1,2,3].map(k=>{const[c,g]=cv(13,8);
  for(const[bx,hh]of[[4,5],[6,7],[8,5]])for(let i=0;i<hh;i++){g.fillStyle=i>hh-3?b:a;g.fillRect(bx+round(k*(i/hh)**2),7-i,1,1)}return c}));
const shadow=(w,h)=>{const[c,g]=cv(w,h);g.fillStyle='#231c3a';for(let y=0;y<h;y++){const q=(y+.5-h/2)/(h/2),hw=round(w/2*sqrt(1-q*q));g.fillRect(w/2-hw,y,hw*2,1)}return c};
const SH={s:shadow(12,5),m:shadow(18,7),l:shadow(26,10)};
const HP={o:'#2b1f3d',y:'#f3d288',Y:'#cf9c56',r:'#d9503f',h:'#6b3b3a',s:'#f6c9a0',e:'#2b1f3d',b:'#3b6fc4',B:'#2a4f96',w:'#fff3d6'};
const SHELL=blob(34,22,[[17,13,12],[9,14,8],[25,14,8]],['#4d5a4e','#66785a','#84996a','#b1c281'],'#2d2f3d','#e6d98f');

/* ---------- chunks ---------- */
const C=128,FR=8,chunks=new Map();
/* One chunk is built in small steps (it yields between them), so that new ground never stops the game on a slow phone. */
const makeChunk=(cx,cy)=>{const g=chunkWork(cx,cy);let r;do r=g.next();while(!r.done);return r.value};
function*chunkWork(cx,cy){if(cfg.mode==='earth'&&cy*C>DNY-C)return yield*dnChunk(cx,cy);
  if(cfg.mode==='earth'){const m=mod(cx,WW/C);if(m!==cx){const c=yield*chunkWork(m,cy),o=(cx-m)*C;for(const p of c.props)p.x+=o;return c}}
  const ox=cx*C,oy=cy*C,G=4,pad=FACE+4,gw=C/G+1,gh=(C+pad)/G+2,E=new Float32Array(gw*gh);
  for(let j=0;j<gh;j++){for(let i=0;i<gw;i++)E[j*gw+i]=height(ox+i*G,oy-pad+j*G);if(j%6===5)yield}
  const BK=yield*rxBank(ox,oy,E,gw,gh,pad);
  const hW=C,F=new Float32Array(C*(C+pad+1));
  for(let y=0;y<C+pad+1;y++){const j=y>>2,v=(y&3)/4;for(let x=0;x<C;x++){const i=x>>2,u=(x&3)/4,q=j*gw+i,a=E[q],b=E[q+1],c=E[q+gw],d=E[q+gw+1];F[y*hW+x]=(a+(b-a)*u)*(1-v)+(c+(d-c)*u)*v}}
  const LD=rxLand(ox,oy,C);yield;
  const[base,bg]=cv(C,C),im=bg.createImageData(C,C),D=im.data,foam=[],fi=[];let wet=false;
  for(let k=0;k<FR;k++){const[c,g]=cv(C,C);foam.push(c);fi.push([g,g.createImageData(C,C)])}
  const grid0=f=>{const a=new Float32Array(33*33);for(let j=0;j<33;j++)for(let i=0;i<33;i++)a[j*33+i]=f(ox+i*4,oy+j*4);return a};
  const pk=peakAt(),sea=cfg.sea,towns=cfg.mode==='earth'?townsNear(ox+64,oy+64,110):[],lat=cfg.mode==='earth'?abs(latOf(oy)):0; // snow: mtSnow
  const VC=cfg.mode==='earth'?mtVolc(ox+64,oy+64):null,ASH=VC?grid0((x,y)=>mtAsh(VC,x,y)):null,LVA=VC?grid0((x,y)=>mtLava(VC,x,y)):null;
  // slow fields are sampled every 4 pixels and blended
  const grid=grid0,gAt=(a,x,y)=>{const i=x>>2,j=y>>2,u=(x&3)/4,v=(y&3)/4,q=j*33+i;return(a[q]*(1-u)+a[q+1]*u)*(1-v)+(a[q+33]*(1-u)+a[q+34]*u)*v};
  const LAWN=grid((x,y)=>noise(x/46,y/38,36)+noise(x/13,y/11,37)*.35);yield;
  const SITES=cfg.mode==='earth'?[...sitesNear(ox+64,oy+64,190),...ruNear(ox+64,oy+64,170)]:[],GR=cfg.mode==='earth'?yield*rxGround(ox,oy,towns,SITES,C):null,RM=rmOn(oy)?rmChunk(ox,oy,grid):null;
  for(let y=0;y<C;y++){if(y%10===9)yield;for(let x=0;x<C;x++){
    const wx=ox+x,wy=oy+y,p=(y+pad)*hW+x,e=F[p],r=H(wx,wy,20),r2=r*97%1,b=BIOMES[LD.one||e<=pk&&r<=.985&&F[p-hW]<=pk&&F[p-hW*4]<=pk&&F[p-hW*8]<=pk&&F[p-hW*FACE]<=pk?LD.b0:LD.kind(x,y,r2)],o=(y*C+x)*4;let c;
    let d=0;const tr=e>pk?1+floor((e-pk)/MTS):0,lim=pk+tr*MTS;for(let q=1;q<=FACE+3;q++)if(F[p-q*hW]>lim){d=q;break}
    const lq=(y>>2)*33+(x>>2),lv=LVA&&e>=sea&&(LVA[lq]||LVA[lq+1]||LVA[lq+33]||LVA[lq+34])?mtLava(VC,wx,wy):0;
    if(lv>0){c=mtLavaC(lv,wx,wy,r);if(d&&d<=FACE&&c===MTL[0])c=MTL[1];wet=true;for(let k=0;k<FR;k++){const a=noise(wx/11,wy/9,1361)*4+k/FR;if((a-floor(a))<.22&&lv>.5){const Q=fi[k][1].data;Q[o]=255;Q[o+1]=226;Q[o+2]=128;Q[o+3]=150}}}
    else if(tr&&!(d&&d<=FACE)||d&&d<=FACE){const l=clamp((F[p-(x>1?2:x)]-F[p+(x<C-2?2:C-1-x)])*-14,-.3,.3),sn=mtSnow(b===BIOMES[3]?3:0,lat,cfg.mode==='earth'?bilM(wx,wy):.5,e-pk,wx,wy),as=ASH?gAt(ASH,x,y):0,rb=LD.T?LD.T.rock(b,x,y):b;
      if(d&&d<=FACE){c=mtFace(rb,d,FACE,wx,wy,r,l,sn,as).slice();if(!tr&&d>=FACE-1)c=c.map(v=>v*.74)}
      else{c=mtTop(rb,tr,(e-lim)/MTS+1,l,wx,wy,r2,rb.g[r<.5?1:0],sn,as).slice();const lo=pk+(tr-1)*MTS;if(F[p+hW]<=lo||F[p+hW*2]<=lo){const w=sn>.4?[250,253,255]:tr<3&&as<.4?rb.g[2]:rb.top[1].map(v=>min(255,v*1.12));c=[0,1,2].map(i=>c[i]*.35+w[i]*.65)}
        if(d>FACE)c=c.map(v=>v*.82)}if(RM)c=RM(x,y,c,r,wx,wy,1)}
    else{
      if(e<sea){wet=true;const dp=(sea-e)/WADE*1.35+(r-.5)*.25+noise(wx/30,wy/14,33)*.5;c=SEA[clamp(floor(dp+.3),0,3)];if(RM)c=rmSea(wx,wy,c);else if(LD.T&&LD.T.d)c=LD.T.d.sea(x,y,c);
        const m=(sea-e)/WADE,steep=abs(F[p+4*hW>=F.length?p:p+4*hW]-F[p-4*hW])+abs(F[p+(x<C-4?4:0)]-F[p-(x>3?4:0)])>.007;for(let k=0;k<FR;k++){const ph=1.7*(1-k/FR),w=.05+.12*k/FR;if((steep&&abs(m-ph)<w&&H(floor(wx/2),floor(wy/2),40)>.2+.4*(1-k/FR))||m<.06){const Q=fi[k][1].data;Q[o]=240;Q[o+1]=252;Q[o+2]=246;Q[o+3]=m<.06?210:60+150*k/FR}}}
      else if(RM)c=RM(x,y,LD.grass(x,y,1,r,r2),r,wx,wy);else if(e<sea+.009)c=WET;else if(e<sea+.015)c=rxMix(WET,SAND[0],(e-sea-.009)/.006,r);
      else{const sh=sea+.05+noise(wx/40,wy/40,34)*.02,sw=(e-sh)/.03+.5;
        if(sw<1.15){c=SAND[noise(wx/18,wy/9,35)+r*.3>.2?1:0]}
        if(sw>-.15){const n=gAt(LAWN,x,y)+(r-.5)*.12,g=LD.grass(x,y,n<-.14?0:n<.2?1:2,r,r2);c=sw<1.15?rxMix(c,g,sw,r2):r>.985&&!(LD.T&&LD.T.d&&LD.T.d.w(x,y)>.3)?b.f:g;
          if(e>pk-.15){const w=mtScree(e,wx,wy,pk);if(w>0)c=rxMix(c,noise(wx/7,wy/5,1349)+r*.3>.2?(LD.T?LD.T.rock(b,x,y):b).top[0]:(LD.T?LD.T.rock(b,x,y):b).face[1],w*.8,r2).slice()}
          if(ASH){const w=gAt(ASH,x,y);if(w>0)c=rxMix(c,MTA[n<-.14?0:n<.2?1:2],w*.92,r2).slice()}}}
      // the bank: its width wavers, and it fades into the land
      let bd=99,bw=0;if(BK&&!RM&&e>=sea&&!(d&&d<=FACE)){bd=BK.d(x,y);if(bd<13.5){bw=7.5+noise(wx/26,wy/26,1903)*4.5;const k=(bw-bd)/3+.5;if(k>0){const q=rxBankC(LD.one?LD.b0:LD.kind(x,y,r2),BK.sea(x,y),bd,wx,wy,r);c=k>=1.15?q.slice():rxMix(c,q,k,r2).slice()}}}
      if(GR&&GR.used&&!(d&&d<=FACE)&&(e>=sea-.045||GR.plank[(y+RXP)*GR.N+x+RXP])){const g=rxBlend(GR,x,y,c,r2,e<sea);if(g){const k=GR.K[(y+RXP)*GR.N+x+RXP];if(RM&&k!==5){const v=g[0]*.4+g[1]*.4+g[2]*.2;c=[v*.84,v*.9,v]}else if(bd<13.5&&k!==1&&k!==6&&!GR.plank[(y+RXP)*GR.N+x+RXP]){
        // fields and yards stop before the bank, paving ends in a stone edge
        if(k===2||k===3)c=bd<2?[118,104,98]:bd<3.4?[206,196,184]:g;else c=rxMix(c,g,(bd-bw-1)/3,r2).slice()}else c=g}}
      if(d>FACE)c=[c[0]*.78,c[1]*.78,c[2]*.78]}
    D[o]=c[0];D[o+1]=c[1];D[o+2]=c[2];D[o+3]=255}}
  yield;bg.putImageData(im,0,0);if(wet)for(const[g,m]of fi)g.putImageData(m,0,0);yield;
  const props=[],sites=SITES;for(const s of sites)for(const q of siteProps(s))if(q.x>=ox&&q.x<ox+C&&q.y>=oy&&q.y<oy+C)props.push(q);for(const t of towns){cityProps(t,ox,oy,ox+C,oy+C,props);yield}const roadside=(x,y,m=9)=>GR&&GR.clear(x,y)<m,inCity=(x,y)=>towns.some(t=>townQ(t,x,y)<1.03||hypot(x-t.x,(y-t.y)*1.2)<t.core+8)||sites.some(s=>s.wl?wlClear(s,x,y):hypot(x-s.x,(y-s.y)*1.2)<(s.kind==='blight'?78:62));
  for(let j=0;j<8;j++){yield;for(let i=0;i<8;i++){const tx=cx*8+i,ty=cy*8+j,x=tx*T+3+floor(H(tx,ty,50)*10),y=ty*T+4+floor(H(tx,ty,51)*10),e=height(x,y);
    if(roadside(x,y)||inCity(x,y))continue;const b=biomeAt(x,y),r=H(tx,ty,52),v=H(tx,ty,53);if(e<sea+.045&&cfg.mode==='earth')mtBank(x,y,e,b,H(tx,ty,1353),v,props);if(e<sea+.045)continue;if(VC&&(mtLava(VC,x,y)>0||mtLava(VC,x,y-8)>0))continue;const as=VC?mtAsh(VC,x,y):0;
    if(RM&&e>pk-.1){if(!solidGround(x,y)&&!solidGround(x,y-6))rmProp(x,y,tx,ty,r,v,props,1);continue}
    if(e>pk-.1&&(e>pk||!solidGround(x,y)&&!solidGround(x,y-6))&&mtProp(x,y,e,b,H(tx,ty,1354),v,props))continue;if(solidGround(x,y)||solidGround(x,y-6))continue;
    if(as>.25){const q=H(tx,ty,1355);if(q<.05)props.push({k:'rock',x,y,s:MTB[4][q<.015?0:2],r:5});else if(q<.05+.05*(1-as)+.012)props.push({k:'tree',x,y,s:SPR.dead[q<.08?0:1],ph:0,r:4,t:0});if(as>.6||r<as)continue}
    if(RM){rmProp(x,y,tx,ty,r,v,props);continue}
    const DL=LD.T&&LD.T.d;if(DL&&DL.w(clamp(x-ox,0,127),clamp(y-oy,0,127))>H(tx,ty,4143)*.9+.05){dlProp(DL.q,x,y,tx,ty,r,v,props,!roadside(x,y-14,2)&&!roadside(x,y-24,2));continue}
    const MD=GR?ruMood(x,y):RUMD[0],dens=[.05,.24,.03,.08,.022,.3,.035,.035][b]*cfg.wood*(1+noise(x/150,y/150,54)*1.6)*(GR?1+noise(x/1700,y/1700,55)*1.3:1)*MD[0];
    if(r<dens&&!((tx+ty)&1&&dens>.3)){const s=flTree(b,x,y);if(roadside(x,y-14,2)||roadside(x,y-24,2))props.push({k:'bush',x,y,s:flBush(b,x,y),ph:v*9});else props.push({k:'tree',x,y,s:s.c,ph:v*9,r:5,t:s.t})}
    else if(r<dens+MD[1])props.push({k:'rock',x,y,s:pvRock(b,x,y,v),r:v<.5?6:5});
    else if(r<dens+max(MD[1],MD[2]))props.push({k:'bush',x,y,s:flBush(b,x,y),ph:v*9});
    else for(let q=0;q<3;q++){const a=H(tx,ty,60+q);if(a<[.55,.5,.5,.14,.05,.6,.62,.3][b]){const gx=tx*T+floor(H(tx,ty,70+q)*16),gy=ty*T+floor(H(tx,ty,80+q)*16);if(height(gx,gy)<sea+.05||solidGround(gx,gy)||roadside(gx,gy,2))continue;
      props.push(a<MD[3]&&(b<2||b===5||b===7)?{k:'flower',x:gx,y:gy,s:pvFlower(gx,gy,v),ph:a*90}:{k:'tuft',x:gx,y:gy,b,ph:a*20,bend:0})}}}}
  if(LD.T&&LD.T.d)dlStones(LD.T.d.q,props);if(VC)mtLamps(VC,ox,oy,C,props);dkLamps(ox,oy,C,props);
  arClean(props,sites);return{base,foam:wet?foam:null,props,solid:props.filter(p=>p.r),used:0}}
let budget=0,frame=0,lamps=[];
/* has this piece of ground lost its picture? Ground is never see-through. Looks when it is first drawn and then at every 30th frame */
const groundGone=c=>(c.seen=(c.seen||0)+1)%30===1&&!c.base.getContext('2d').getImageData(64,64,1,1).data[3];
/* budget: milliseconds left this frame for building ground. work: chunks begun but not finished. */
const work=new Map();
const chunk=(cx,cy,force)=>{const k=cx+','+cy;let c=chunks.get(k);if(!c&&(force||budget>0)){let g=work.get(k);if(!g){g=chunkWork(cx,cy);work.set(k,g);if(work.size>24)work.delete(work.keys().next().value)}
    const t=performance.now();let r;do r=g.next();while(!r.done&&(force||performance.now()-t<budget));if(!force)budget-=performance.now()-t;if(r.done){c=r.value;chunks.set(k,c);work.delete(k)}}if(c)c.used=frame;return c};
// mode 0: land walkers, 1: the hero (deep water means the boat), 2: swimmers, 3: fliers
const blocked=(x,y,hw=4,mode=0)=>{
  if(cfg.mode==='earth'&&(y<CELL*4||y>WH-CELL*6&&y<DNY))return true;if(mode===3)return false;
  if(mode===2)return height(x-hw,y)>cfg.sea-.035||height(x+hw,y)>cfg.sea-.035;
  if(solidGround(x-hw,y)||solidGround(x+hw,y)||solidGround(x-hw,y-4)||solidGround(x+hw,y-4))return true;
  if(cfg.mode==='earth'&&mtVolc(x,y)&&(mtHot(x-hw,y)||mtHot(x+hw,y)))return true;
  if(!mode&&(height(x-hw,y)<cfg.sea-WADE||height(x+hw,y)<cfg.sea-WADE))return true;
  const cy=floor(y/C);
  for(let j=floor((y-10)/C);j<=floor((y+16)/C);j++)for(let i=floor((x-24)/C);i<=floor((x+24)/C);i++)for(const p of chunk(i,j,true).solid)if(abs(p.x-x)<p.r-1+hw&&y>p.y-(p.dep||5)&&y-4<p.y+1)return true;
  return false};

/* ---------- actors ---------- */
const hero={mode:1,boat:false,fly:false,x:0,y:0,vx:0,vy:0,dx:0,dy:1,dir:0,flip:1,ph:0,still:0,act:null,wade:false,step:0,buf:null,kx:0,ky:0,flash:0};
const cam={x:0,y:0,lx:0,ly:0,shake:0};
let foes=[],fish=[],striders=[],parts=[],rings=[],bolts=[],fx=[],scarf=[],time=0;
const nearView=(m=1)=>{const a=random()*TAU,r=hypot(VW,VH)/2*m+16;return[cam.x+cos(a)*r,cam.y+sin(a)*r]};
const puff=(x,y,n,col,sp=30,up=18)=>{for(let i=0;i<n;i++){const a=random()*TAU;parts.push({x,y,z:1,vx:cos(a)*sp*(.4+random()),vy:sin(a)*sp*.5*(.4+random()),vz:up*random(),g:30,t:0,l:.3+random()*.35,c:col,s:random()<.4?2:1})}};
const ring=(x,y,r=8)=>rings.push({x,y,t:0,r});
const tryMove=(o,mx,my,hw)=>{const n=max(1,Math.ceil(max(abs(mx),abs(my))/2));let hit=false;mx/=n;my/=n;
  for(let i=0;i<n;i++){
    if(mx){if(!blocked(o.x+mx,o.y,hw,o.mode))o.x+=mx;else{hit=true;for(let s=1;s<=5;s++){const d=!blocked(o.x+mx,o.y-s,hw,o.mode)?-1:!blocked(o.x+mx,o.y+s,hw,o.mode)?1:0;if(d){const q=d*min(s,abs(mx));if(!blocked(o.x,o.y+q,hw,o.mode))o.y+=q;break}}}}
    if(my){if(!blocked(o.x,o.y+my,hw,o.mode))o.y+=my;else{hit=true;for(let s=1;s<=5;s++){const d=!blocked(o.x-s,o.y+my,hw,o.mode)?-1:!blocked(o.x+s,o.y+my,hw,o.mode)?1:0;if(d){const q=d*min(s,abs(my));if(!blocked(o.x+q,o.y,hw,o.mode))o.x+=q;break}}}}}
  return hit};

const ELEM=[{n:'Fire',k:'fire',c:['#fff0b8','#ffb03b','#f0612d'],ui:'#ffb45e'},{n:'Ice',k:'ice',c:['#ffffff','#bff0ff','#6ab8ea'],ui:'#c5f0ff'},{n:'Storm',k:'thunder',c:['#ffffff','#ffee70','#e6b422'],ui:'#ffee80'},{n:'Dark',k:'dark',c:['#e2c6ff','#9a5be0','#54309c'],ui:'#cfaef8'},
 {n:'Wind',k:'wind',c:['#ffffff','#bdf5d3','#5fbf95'],ui:'#bdf0d2'},{n:'Water',k:'water',c:['#f0fcff','#6fc8f5','#2f7fc4'],ui:'#9fd8f7'},{n:'Earth',k:'earth',c:['#fff0d0','#d1a05c','#8a5c36'],ui:'#e2bd86'},{n:'Light',k:'light',c:['#ffffff','#fff3b0','#f0c64a'],ui:'#fff3b8'}];
const DUR={roll:.34};
/* mouse and controller (pc.js) say here where a blow should go; empty on a phone, where it goes to the nearest enemy */
let pcAim=null,pcTwo=false; // pcTwo: mouse and keys have a key for the roll and one for the parry
const act=n=>{if(hero.fly||hail.stun>0)return;if(hero.dash||hero.leap)return;if(n==='parry'&&!paReady())return;if(hero.act&&!(n==='roll'&&hero.act.n!=='roll'&&hero.act.done&&!(hero.act.n==='parry'&&hero.act.t<PA.late))&&!(n==='parry'&&hero.act.n==='strike'&&hero.act.done)){hero.buf={n,t:.2};return}
  if(n==='strike'&&!wpReady())return;const a=hero.act={n,t:0,show:0,hold:0,done:false};
  if(n==='parry'){paAt=time;paStart(a)}
  else if(n==='roll'){a.d=DUR.roll;const m=hypot(aim.x,aim.y);if(m>.15){hero.dx=aim.x/m;hero.dy=aim.y/m;face(hero.dx,hero.dy)}puff(hero.x,hero.y,8,'#fff1cf');wpRoll()}
  else{if(hero.cAt===time)a.t=a.show=min(.05,hero.over||0);const t=target(startStrike(a));a.t0=t;a.aim??=pcAim?.();if(a.aim){a.t0=null;hero.dx=a.aim.dx;hero.dy=a.aim.dy;face(hero.dx,hero.dy)}else if(t){const d=hypot(t.x-hero.x,t.y-hero.y)||1;hero.dx=(t.x-hero.x)/d;hero.dy=(t.y-hero.y)/d;face(hero.dx,hero.dy)}}};
const target=r=>{if(lockT&&lockT.hp>0&&!lockT.gone&&hypot(lockT.x-hero.x,lockT.y-hero.y)-lockT.r<r+14)return lockT;let b=null,bd=r;for(const s of foes){if(s.hp<=0||s.gone)continue;const d=hypot(s.x-hero.x,s.y-hero.y)-s.r;if(d<bd){bd=d;b=s}}return b};
const face=(x,y)=>{if(abs(x)>abs(y)*.9){hero.dir=2;hero.flip=x<0?-1:1}else hero.dir=y<0?1:0};
const heroStep=dt=>{const h=hero,a=h.act,wadeMul=h.ride?tvMul(h):h.boat?1.7:h.wade?.62:1,sp=cfg.speed*T*wadeMul*(h.haste>0?1.35:1)*moveRate()*(hail.slow>0?.55:1)*(hail.stun>0?0:1);
  let tx=aim.x*sp,ty=aim.y*sp;if(a&&a.n!=='roll'){const k=a.n==='cast'?.5:.3;tx*=k;ty*=k}if(h.draw&&h.draw.t>.2){tx*=.55;ty*=.55}
  const go=hypot(tx,ty)>1,k=ease((go?cfg.start:cfg.stop)*lrGrip(),dt);h.vx+=(tx-h.vx)*k;h.vy+=(ty-h.vy)*k;
  if(!go&&hypot(h.vx,h.vy)<.6)h.vx=h.vy=0;
  if(go&&!a){const m=hypot(aim.x,aim.y);h.dx=aim.x/m;h.dy=aim.y/m;face(h.dx,h.dy)}
  let mx=h.vx*dt,my=h.vy*dt;if(h.leap)mx=my=0;if(h.dash){mx=h.dash.dx*h.dash.v*dt;my=h.dash.dy*h.dash.v*dt}
  if(a){const p=a.t;a.t+=dt;if(a.hold>0)a.hold-=dt;else a.show+=(a.t-a.show)*ease(40,dt);
    if(a.n==='roll'){const q=clamp(a.t/DUR.roll,0,1),v=(1-q*.55)*T*13;mx=h.dx*v*dt;my=h.dy*v*dt;h.vx=h.dx*sp*.8;h.vy=h.dy*sp*.8;if(p<.27&&a.t>=.27)puff(h.x,h.y,6,'#fff1cf')}
    else if(!a.done&&a.t>=a.h){a.done=true;
      if(a.n==='strike')swing(a);
      else castSkill(a)}
    if(a.t>=a.d){if(a.n==='strike'){h.cAt=time;h.over=a.t-a.d}h.act=null}}
  h.kx*=exp(-9*dt);h.ky*=exp(-9*dt);mx+=h.kx*dt;my+=h.ky*dt;h.flash-=dt;
  const ox=h.x,oy=h.y;tryMove(h,mx,my,4);const mv=hypot(h.x-ox,h.y-oy);
  h.moving=mv/dt>4;h.still=h.moving||h.act?0:h.still+dt;
  if(h.moving)h.ph+=mv/30*TAU;else h.ph+=(round(h.ph/Math.PI)*Math.PI-h.ph)*ease(18,dt);
  const st=floor(h.ph/Math.PI);{const e=height(h.x,h.y),b=e<cfg.sea-WADE;if(b!==h.boat){h.boat=b;puff(h.x,h.y,10,'#e9fbf7',40,30)}h.wade=!b&&(e<cfg.sea-.008||cuWade(h.x,h.y));if(b&&h.moving&&random()<dt*14)ring(h.x-h.dx*8+random()*6-3,h.y-h.dy*6,7)}
  if(st!==h.step){h.step=st;if(h.moving){if(h.wade){ring(h.x,h.y,9);puff(h.x,h.y-1,3,'#e9fbf7',22,22)}else if(hypot(h.vx,h.vy)>50)puff(h.x,h.y,1,'#fff1cf',10,8)}}
  if(h.buf){h.buf.t-=dt;if(!h.act){const n=h.buf.n;h.buf=null;act(n)}else if(h.buf.t<=0)h.buf=null}};

const fishStep=(f,dt)=>{const hd=f.p[0],dx=hd.x-hero.x,dy=hd.y-hero.y,d=hypot(dx,dy);f.a+=(noise(time*.6,f.id,90)*2.2)*dt;let sp=14;
  if(d<34){sp=52;let q=atan2(dy,dx)-f.a;q=atan2(sin(q),cos(q));f.a+=q*ease(6,dt)}
  const ok=a=>height(hd.x+cos(a)*13,hd.y+sin(a)*13)<cfg.sea-.022;
  if(!ok(f.a)){for(let i=1;i<8;i++){if(ok(f.a+i*.4)){f.a+=min(i*.4,7*dt);break}if(ok(f.a-i*.4)){f.a-=min(i*.4,7*dt);break}}sp*=.5}
  f.v+=(sp-f.v)*ease(4,dt);f.w+=f.v*dt*.45;const a=f.a+sin(f.w)*.35;hd.x+=cos(a)*f.v*dt;hd.y+=sin(a)*f.v*dt;
  for(let i=1;i<f.p.length;i++){const p=f.p[i],q=f.p[i-1],x=p.x-q.x,y=p.y-q.y,l=hypot(x,y)||1;p.x=q.x+x/l*2.4;p.y=q.y+y/l*2.4}};
const LEG=[[-11,-4],[11,-4],[-10,5],[10,5]];
const striderStep=(s,dt)=>{s.turn-=dt;if(s.turn<=0){s.turn=2+random()*4;s.go=random()<.75;s.ta=random()*TAU}
  let q=s.ta-s.a;q=atan2(sin(q),cos(q));s.a+=q*ease(1.5,dt);const v=s.go?17:0;s.v+=(v-s.v)*ease(2,dt);
  if(s.v>1){const nx=s.x+cos(s.a)*s.v*dt,ny=s.y+sin(s.a)*s.v*dt;if(!blocked(nx+cos(s.a)*10,ny+sin(s.a)*8,8)){s.x=nx;s.y=ny}else{s.ta=s.a+2+random();s.v*=.8}}
  if(abs(cos(s.a))>.2)s.flip=cos(s.a)<0?-1:1;
  let low=0;s.f.forEach((f,i)=>{const hx=s.x+LEG[i][0]+cos(s.a)*s.v*.3,hy=s.y+LEG[i][1]+sin(s.a)*s.v*.3;
    if(f.t<1){f.t=min(1,f.t+dt/.24);const e=f.t*f.t*(3-2*f.t);f.x=f.sx+(hx-f.sx)*e;f.y=f.sy+(hy-f.sy)*e;f.z=sin(f.t*Math.PI)*6;if(f.t===1)puff(f.x,f.y,2,'#fff1cf',10,5)}
    else if(hypot(f.x-hx,f.y-hy)>7&&s.f[i^1].t>=1&&s.f[i^2].t>=1){f.t=0;f.sx=f.x;f.sy=f.y}low+=f.z});
  s.bob+=((cfg.calm?0:low*.18)-s.bob)*ease(10,dt)};
const addFish=(x,y)=>fish.push({id:random()*99,a:random()*TAU,v:10,w:0,c:random()<.6?['#ff8b4d','#fff0dc']:['#fff0dc','#e9573f'],p:Array.from({length:6},(_,i)=>({x:x-i*2,y}))});
const addStrider=(x,y)=>striders.push({x,y,a:random()*TAU,ta:0,v:0,go:true,turn:2,flip:1,bob:0,f:LEG.map(([a,b])=>({x:x+a,y:y+b,z:0,t:1,sx:0,sy:0}))});
const scarfStep=dt=>{const h=hero,ax=h.x+(h.dir===2?-h.flip*2:h.dir===1?0:-3),ay=h.y-8;if(!scarf.length||hypot(scarf[0].x-ax,scarf[0].y-ay)>60)scarf=Array.from({length:7},(_,i)=>({x:ax,y:ay+i,vx:0,vy:0}));
  scarf[0].x=ax;scarf[0].y=ay;const w=cfg.wind*(14+10*sin(time*2.1)+6*sin(time*5.3));
  for(let i=1;i<7;i++){const p=scarf[i],q=scarf[i-1];p.vx+=(w+sin(time*9-i)*cfg.wind*14)*dt*4;p.vy+=60*dt;const f=exp(-7*dt);p.vx*=f;p.vy*=f;const px=p.x,py=p.y;p.x+=p.vx*dt;p.y+=p.vy*dt;
    let x=p.x-q.x,y=p.y-q.y,l=hypot(x,y)||1;if(l>2.1){p.x=q.x+x/l*2.1;p.y=q.y+y/l*2.1}p.y=min(p.y,h.y);if(dt>0){p.vx=clamp((p.x-px)/dt,-200,200);p.vy=clamp((p.y-py)/dt,-200,200)}}};

const step=dt=>{time+=dt;if(hero.fly)flyStep(dt);else pwAim(tmHeroStep,dt);pwAll(dt);lrStep(dt);hdSick(dt);hdStep(dt);lbStep(dt);arStep(dt);wrapWorld();ntStep(dt);for(const s of foes){if(s.mir){ntFoe(s,dt);continue}ailStep(s,dt);foeStep(s,dt*(s.slow>0?.5:1)*(s.up?.spd>0?1.35:1)*dkPace(s))}for(const f of fish)fishStep(f,dt);fnStep(dt);bnStep(dt);wfTick(dt);tlStep();for(const s of striders)striderStep(s,dt);scarfStep(dt);tvStep(dt);lifeStep(dt);classStep(dt);powerStep(dt);sparkStep(dt);mtStep(dt);wlStep(dt);combatStep(dt);skillStep(dt);wpStep(dt);lgStep(dt);tmStep(dt);
  bolts=bolts.filter(b=>{if(b.st)return wpFly(b,dt);b.t+=dt;if(b.g&&b.g.hp>0){let x=b.g.x-b.x,y=b.g.y-b.y,l=hypot(x,y)||1,k=ease(14,dt);b.dx+=(x/l-b.dx)*k;b.dy+=(y/l-b.dy)*k;
      if(l<max(9,(b.v||230)*dt*.6)){if(b.o?.sk)skHit(b.g,b.o.sk,b.m,b.dx,b.dy,{...b.o,el:b.el===b.o.sk.el?b.o.el:undefined,kind:b.el});else strikeFoe(b.g,b.m,b.el,b.dx,b.dy,b.c,!b.ally,b.o||{ally:b.ally});if(!b.str)fx.push({k:'column',x:b.g.x,y:b.g.y,t:0,l:.45,c:b.c});b.thru??=b.o?.sk?.thru||0;if(b.thru-->0){(b.hit??=new Set()).add(b.g);b.g=null;return true}return false}}
    if(!b.g||b.g.hp<=0){b.g=null;for(const s of foes)if(s.hp>0&&!s.gone&&!b.hit?.has(s)&&hypot(s.x-b.x,s.y-b.y)<s.r+7){b.g=s;break}}b.x+=b.dx*(b.v||230)*dt;b.y+=b.dy*(b.v||230)*dt;if(arStop(b,dt))return false;b.em=(b.em||0)+dt*(b.str?0:90);while(b.em>1){b.em--;parts.push({x:b.x+random()*4-2,y:b.y,z:b.z+random()*4-2,vx:-b.dx*20,vy:0,vz:4,g:0,t:0,l:.25+random()*.25,c:b.c[1+(random()*2|0)],s:random()<.5?2:1})}
    if(b.t>(b.str?.55:.75)||height(b.x,b.y)>peakAt()){puff(b.x,b.y-8,12,b.c[1],50,20);return false}return true});
  const a=hero.act;if(a&&a.n==='cast'&&a.t<a.h&&random()<dt*60){const q=random()*TAU;fx.push({k:'mote',x:hero.x+cos(q)*18,y:hero.y-8+sin(q)*14,t:0,l:.2,c:a.c})}
  bvStep(dt);bvBodyStep(dt);parts=parts.filter(p=>{p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z=max(0,p.z+p.vz*dt);p.vz-=p.g*4*dt;p.vx*=exp(-3*dt);p.vy*=exp(-3*dt);return p.t<p.l}).slice(-400);
  rings=rings.filter(r=>(r.t+=dt)<.8);fx=fx.filter(f=>(f.t+=dt)<f.l);
  const fs=hero.fly?1e9:cfg.speed*T||1,k=ease(cfg.cam,dt);const eye=tmEye();cam.lx=clamp(eye.vx/fs,-1,1)*cfg.lead*T;cam.ly=clamp(eye.vy/fs,-1,1)*cfg.lead*T;if(arD)arLean(cam);cam.x+=(eye.x+cam.lx-cam.x)*k;cam.y+=(eye.y-6+cam.ly-cam.y)*k;cam.shake*=exp(-14*dt)};

/* ---------- drawing ---------- */
const view=$('view'),ctx=view.getContext('2d',{alpha:false});let K=3,VW=130,VH=280,OX=0,OY=0;
const size=()=>{const d=window.devicePixelRatio||1,w=max(1,innerWidth),h=max(1,innerHeight);view.width=round(w*d);view.height=round(h*d);K=max(1,round((w<700||h<500?3:4)*d),Math.ceil(view.width/430)); /* a big screen shows the world larger, not more of it: at most 430 art pixels across */VW=view.width/K;VH=view.height/K;ctx.imageSmoothingEnabled=false};
const X=x=>round((x-OX)*K),Y=y=>round((y-OY)*K);
const spr=(s,x,y)=>ctx.drawImage(s,X(x),Y(y),s.width*K,s.height*K);
const dot=(x,y,s,c)=>{ctx.fillStyle=c;ctx.fillRect(X(round(x)),Y(round(y)),s*K,s*K)};
const line=(x0,y0,x1,y1,s,c)=>{const n=max(1,round(max(abs(x1-x0),abs(y1-y0))));for(let i=0;i<=n;i++)dot(x0+(x1-x0)*i/n-s/2,y0+(y1-y0)*i/n-s/2,s,c)};
const shade=(s,x,y,a=.28)=>{ctx.globalAlpha=a;spr(s,x-s.width/2,y-s.height/2);ctx.globalAlpha=1};
const oval=(x,y,rx,ry,c,s=1,n=0,rot=0,skip=0)=>{n=n||round(rx*5);for(let i=0;i<n;i++){if(skip&&i%skip===0)continue;const a=i/n*TAU+rot;dot(x+cos(a)*rx,y+sin(a)*ry,s,c)}};
const[hc,hg]=cv(48,48),[rc,rg]=cv(48,48);
const compose=(h=hero)=>hrCompose(h); // people are drawn in hero.js and cast.js
const drawScarf=()=>{if(ntSwap||scarf.length<7||!ctMe().scarf)return;for(let i=6;i>0;i--){const p=scarf[i],q=scarf[i-1];line(q.x,q.y,p.x,p.y,i>4?2:3,HP.o)}for(let i=6;i>0;i--){const p=scarf[i],q=scarf[i-1];line(q.x,q.y,p.x,p.y,i>4?1:2,ctMe().scarf[i%2?0:1])}};
const blade=front=>drawWeapon(front);
const drawHero=()=>{const h=hero,a=h.act;if(h.fly)return drawFly();if(h.ride)return tvRideDraw(h);if(h.boat&&!a){drawHail();return tvBoatDraw(h)}drawHail();const land=h.wade;if(h.boat)h.wade=true;if(h.boat){shade(SH.l,h.x,h.y+3,.3);tvBoatLay(h,0)}else if(!h.wade)shade(SH.s,h.x,h.y,.32);else oval(h.x,h.y-1,7,3,'#eafcf8',1,26,time*2,3);
  const back=h.dir===1;if(!back&&a?.n!=='roll')drawScarf();blade(false);compose();let s=hc,z=h.z||0;
  if(a&&a.n==='roll'){const q=clamp(a.t/DUR.roll,0,1),n=q<.12?0:q>.88?0:floor((q-.12)/.76*4),dir=(h.dx+h.dy*.5)>=0?1:-1;
    rg.setTransform(1,0,0,1,0,0);rg.clearRect(0,0,48,48);rg.translate(24,31);rg.rotate(n*Math.PI/2*dir);rg.drawImage(hc,11,18,26,26,-13,-13,26,26);s=rc;z=round(sin(q*Math.PI)*4)-1}
  if(!(h.flash>0&&!cfg.calm&&paWon()<0&&floor(h.flash*14)%2))spr(s,round(h.x*K)/K-24,h.y-40-z);
  blade(true);if(back&&a?.n!=='roll')drawScarf();if(h.boat)tvBoatLay(h,1);h.wade=land};
const drawStrider=s=>{shade(SH.l,s.x,s.y,.25);const by=s.y-21-s.bob;const legs=back=>s.f.forEach((f,i)=>{if((i<2)!==back)return;const hx=s.x+LEG[i][0]*.65,hy=by+4,fx2=f.x,fy=f.y-f.z,dx=fx2-hx,dy=fy-hy,L=13,d=min(hypot(dx,dy)||1,L*2-.1),m=sqrt(max(0,L*L-d*d/4)),sg=LEG[i][0]<0?1:-1,kx=(hx+fx2)/2-dy/d*m*-sg*-1,ky=(hy+fy)/2+dx/d*m*-sg;
    line(hx,hy,kx,ky,4,'#2d2f3d');line(kx,ky,fx2,fy,3,'#2d2f3d');line(hx,hy,kx,ky,2,back?'#5c5552':'#87796a');line(kx,ky,fx2,fy,1,back?'#5c5552':'#a3927c');dot(fx2-2,fy-1,4,'#2d2f3d')});
  legs(true);const hx=s.x+s.flip*15,hy=by+2+(cfg.calm?0:sin(time*1.6+s.f[0].sx)*1);line(s.x+s.flip*9,by+3,hx,hy,5,'#2d2f3d');line(s.x+s.flip*9,by+3,hx,hy,3,'#87796a');dot(hx-4,hy-4,8,'#2d2f3d');dot(hx-3,hy-3,6,'#a3927c');dot(hx+s.flip*1-(s.flip<0?1:0),hy-1,2,'#ffe27a');
  spr(SHELL,s.x-17,by-13);const w=round(sin(time*1.7)*cfg.wind);line(s.x,by-11,s.x+w,by-17,1,'#3d6b3d');dot(s.x+w-3,by-19,3,'#8ed06a');dot(s.x+w+1,by-20,3,'#b6e67e');legs(false)};
const clouds=(()=>{const N=256,[c,g]=cv(N,N),im=g.createImageData(N,N);for(let y=0;y<N;y++)for(let x=0;x<N;x++){let v=0;for(const[f,a]of[[1,1],[2,.6],[3,.4]])v+=a*sin((x*f/N)*TAU+f*2+sin(y*f/N*TAU+f)*1.1)*cos((y*f/N)*TAU+f*3+sin(x/N*TAU)*.9);const o=(y*N+x)*4;im.data[o]=35;im.data[o+1]=28;im.data[o+2]=70;im.data[o+3]=v+((x^y)&1)*.03>.75?44:v+((x^y)&1)*.03>.55?24:0}g.putImageData(im,0,0);return c})();
const drawProp=p=>{const wt=cfg.wind*(cfg.calm?.4:1);
  if(p.k==='tuft'){const gust=sin(time*2.2-p.x*.03+p.y*.012+p.ph*.05)*1.4*wt+wt*.5;let push=0;const dx=p.x-hero.x,dy=p.y-hero.y,d=hypot(dx,dy*1.4);if(d<13)push=(dx>=0?1:-1)*(13-d)/13*4;p.bend+=(gust+push-p.bend)*ease(push?18:5,lastDt);dpSpr(TUFT[p.b][clamp(round(p.bend),-3,3)+3],p.x-6,p.y-7,p.x,p.y,.72);return}
  if(p.k==='glow')return;if(p.k==='pad'){spr(p.s,p.x-10,p.y-6+(sin(time*1.4+p.ph)*wt>.6?1:0));return}
  if(p.k==='flower'){dpSpr(p.s,p.x-1+(sin(time*2-p.x*.03)*wt>.5?1:0),p.y-5,p.x,p.y,p.s.z||1);return}
  const s=p.s;if(s?.z&&!p.zz&&(p.k==='bush'||p.k==='rock'&&!p.wash)){const o=p.k==='bush'&&abs(hero.x-p.x)<9&&abs(hero.y-p.y)<6&&hero.moving?round(sin(time*30)):0;dpSpr(s,p.x-s.width/2+o,p.y-s.height+1,p.x,p.y,s.z);return}if(s?.z&&p.k!=='town'&&!p.zz){p.zz=1;dpAt(p.x,p.y,s.z,()=>drawProp(p));p.zz=0;return}if(p.k==='rock'){if(p.wash)oval(p.x,p.y-1,s.width*.52+sin(time*2+p.x)*.7,3.4,'#dff6f2',1,22,time*.6,4);spr(s,p.x-s.width/2,p.y-s.height+1);return}
  const sw=sin(time*1.3-p.x*.02+p.ph*.3)*wt;
  if(p.k==='bush'){const o=abs(hero.x-p.x)<9&&abs(hero.y-p.y)<6&&hero.moving?round(sin(time*30)):0;spr(s,p.x-s.width/2+o,p.y-s.height+1);return}
  if(p.k==='town'){drawTownProp(p);return}const tr=s.tr||TRUNK;if(p.t===1)spr(tr,p.x-tr.width/2,p.y-tr.height+1);const w=s.width,h=s.height,x=p.x-w/2,y=p.y-(p.t===1?s.lift??3:0)-h+(p.t===1?0:1),hide=hero.y<p.y&&hero.y>p.y-h-6&&abs(hero.x-p.x)<w/2+2;p.al=(p.al??1)+((hide?.45:1)-(p.al??1))*ease(10,lastDt);ctx.globalAlpha=p.al;
  const cut=floor(h*.45),o1=round(p.t?sw*1.6:0),o2=p.t===1?round(sw*.7):0;ctx.drawImage(s,0,0,w,cut,X(x+o1),Y(y),w*K,cut*K);ctx.drawImage(s,0,cut,w,h-cut,X(x+o2),Y(y+cut),w*K,(h-cut)*K);ctx.globalAlpha=1};
let lastDt=.016;
const draw=()=>{frame++;anMs=0;budget=hero.fly?9:5;lamps=[];const sh=cam.shake>.1?cam.shake:0;OX=cam.x-VW/2+sin(time*70)*sh;OY=cam.y-VH/2+cos(time*83)*sh;
  const x0=floor((OX-20)/C),x1=floor((OX+VW+20)/C),y0=floor((OY-8)/C),y1=floor((OY+VH+36)/C),list=[],fr=floor(time*4.2)%FR;
  if(sky>=1){const g=auto&&goal();if(g&&g.d<9000)for(let j=-2;j<=2&&budget>0;j++)for(let i=-1;i<=1&&budget>0;i++)chunk(floor(g.x/C)+i,floor(g.y/C)+j);drawSky();return}
  for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){let c=chunk(i,j,frame<3);const x=X(i*C),y=Y(j*C);if(c&&groundGone(c)){chunks.delete(i+','+j);c=null}if(!c){ctx.fillStyle='#43a9b3';ctx.fillRect(x,y,C*K,C*K);continue}
    ctx.drawImage(c.base,x,y,C*K,C*K);if(c.foam)ctx.drawImage(c.foam[fr],x,y,C*K,C*K);
    for(const p of c.props)if(p.x>OX-20&&p.x<OX+VW+20&&p.y>OY-4&&p.y<OY+VH+40){list.push(p);if(p.lamp||p.win||p.glow)lamps.push(p)}}
  /* a large building stands in the picture as long as any part of it does, though its middle lies outside: on a narrow phone it vanished before */
  for(let j=y0;j<=y1+1;j++)for(let i=x0-1;i<=x1+1;i++){const c=chunks.get(i+','+j);if(!c)continue;const inside=i>=x0&&i<=x1&&j<=y1;for(const p of c.big??=c.props.filter(p=>p.s&&(p.s.width>40||p.s.height>40))){if(inside&&p.x>OX-20&&p.x<OX+VW+20&&p.y>OY-4&&p.y<OY+VH+40)continue;const w=p.s.width/2+2;if(p.x+w>OX&&p.x-w<OX+VW&&p.y>OY-4&&p.y-p.s.height-(p.s.lift||0)<OY+VH){list.push(p);if(p.lamp||p.win||p.glow)lamps.push(p)}}}
  // the edge ahead of the walk is built early, so it never pops in
  if(budget>0&&hypot(hero.vx,hero.vy)>12){const ax=abs(hero.vx)>12?(hero.vx>0?floor((OX+VW+20+hero.vx*1.5)/C):floor((OX-20+hero.vx*1.5)/C)):null,ay=abs(hero.vy)>12?(hero.vy>0?floor((OY+VH+36+hero.vy*1.5)/C):floor((OY-8+hero.vy*1.5)/C)):null;if(ax!==null)for(let j=y0;j<=y1&&budget>0;j++)chunk(ax,j);if(ay!==null)for(let i=x0;i<=x1&&budget>0;i++)chunk(i,ay)}
  if(chunks.size>70)for(const[k,c]of chunks)if(c.used<frame-120)chunks.delete(k);
  ctx.globalAlpha=.8;for(const f of fish)for(let i=5;i>=0;i--){const p=f.p[i],s=[3,4,4,3,2,3][i];dot(p.x-s/2,p.y-s/2,s,i%3===1?f.c[1]:f.c[0])}ctx.globalAlpha=1;
  for(const r of rings){ctx.globalAlpha=.8*(1-r.t/.8);oval(r.x,r.y-1,3+r.t*r.r*1.6,1.4+r.t*r.r*.7,'#effffb')}ctx.globalAlpha=1;
  bvGround();bvBodyDraw();rsDraw();tmDraw();drawMine();lgDraw();drawWarnings();for(const f of fx)if(f.k==='circle'){const q=f.t/f.l,a=min(1,q*5)*min(1,(1-q)*4);ctx.globalAlpha=a;oval(f.x,f.y,12,4.8,f.c[1],1,48);oval(f.x,f.y,9,3.6,f.c[0],1,30,time*3,4);for(let i=0;i<3;i++){const p=time*2.4+i*TAU/3,r=time*2.4+(i+1)*TAU/3;line(f.x+cos(p)*9,f.y+sin(p)*3.6,f.x+cos(r)*9,f.y+sin(r)*3.6,1,f.c[2])}ctx.globalAlpha=1}
  lifeList(list);ntList(list);for(const f of fx)if(f.k==='thrust')list.push({y:(f.by||hero).y+(sin(f.a)>0?.1:-.1),d:()=>drawThrust(f)});else if(f.k==='slash'){const o=f.by||hero;list.push({y:o.y-.1,d:()=>drawSlash(f,false)},{y:o.y+.1,d:()=>drawSlash(f,true)})};for(const o of striders)list.push({y:o.y+2,d:()=>drawStrider(o)});list.push({y:hero.y,d:()=>{if(hero.fly)drawHero();else{drawBowAim();peAt(hero,drawHero)}}});
  flShade(list);list.sort((a,b)=>a.y-b.y);for(const p of list)p.d?p.d():drawProp(p);dpGhost(list);
  bvAir();for(const p of parts){ctx.globalAlpha=min(1,(1-p.t/p.l)*2);dot(p.x,p.y-p.z,p.s,p.c)}ctx.globalAlpha=1;
  for(const b of bolts){if(b.str){drawBolt(b);continue}if(b.rf)paGlow(b);const y=b.y-b.z;ctx.globalAlpha=.35;dot(b.x-4,y-4,8,b.c[2]);ctx.globalAlpha=1;dot(b.x-2,y-2,5,b.c[1]);dot(b.x-1,y-1,3,b.c[0])}
  for(const f of fx){const q=f.t/f.l;if(f.k==='mote'){const e=q*q;dot(f.x+(hero.x-f.x)*e,f.y+(hero.y-10-f.y)*e,2,f.c[1])}
    if(f.k==='column'){const w=round(7*(1-q)),h=36;ctx.globalAlpha=.75*(1-q);ctx.fillStyle=f.c[1];ctx.fillRect(X(f.x-w),Y(f.y-h),w*2*K,h*K);ctx.fillStyle=f.c[0];ctx.fillRect(X(f.x-w/2),Y(f.y-h-6),w*K,(h+6)*K);ctx.globalAlpha=1-q;oval(f.x,f.y,8+q*9,3.2+q*3.6,f.c[0],1,50);ctx.globalAlpha=1}
    drawFx(f,q)}
  const cs=512,sx=OX-time*9*cfg.wind,sy=OY-time*3*cfg.wind;for(let y=floor(sy/cs)*cs;y<sy+VH;y+=cs)for(let x=floor(sx/cs)*cs;x<sx+VW;x+=cs)ctx.drawImage(clouds,round((x-sx)*K),round((y-sy)*K),cs*K,cs*K);lrOver();overlay();pwTop();if(sky>0)drawSky()};

/* ---------- input ---------- */
const aim={x:0,y:0},keys=new Set(),stick=$('stick'),knob=$('knob');let sp=null;
const curve=(x,y)=>{const m=hypot(x,y),DZ=.12;if(m<=DZ)return[0,0];const q=min(1,(m-DZ)/(1-DZ))**1.35;return[x/m*q,y/m*q]};
const readKeys=()=>{if(sp)return;let x=0,y=0;const d=(...k)=>k.some(q=>keys.has(q));if(d('a','arrowleft'))x--;if(d('d','arrowright'))x++;if(d('w','arrowup'))y--;if(d('s','arrowdown'))y++;const m=hypot(x,y)||1;aim.x=x/m;aim.y=y/m};
const letGo=()=>{sp=null;aim.x=aim.y=0;knob.style.transform='';stick.style.left=stick.style.top='';readKeys()};
view.addEventListener('pointerdown',e=>{if(sp)return;closeSheets();sp={id:e.pointerId,x:e.clientX,y:e.clientY};try{view.setPointerCapture(e.pointerId)}catch{}stick.style.left=e.clientX+'px';stick.style.top=e.clientY+'px'});
view.addEventListener('pointermove',e=>{if(!sp||e.pointerId!==sp.id)return;const R=50;let x=(e.clientX-sp.x)/R,y=(e.clientY-sp.y)/R;const m=hypot(x,y);if(m>1){x/=m;y/=m}[aim.x,aim.y]=curve(x,y);knob.style.transform=`translate(${x*R*.8}px,${y*R*.8}px)`});
for(const n of['pointerup','pointercancel','lostpointercapture'])view.addEventListener(n,e=>{if(sp&&e.pointerId===sp.id)letGo()});
addEventListener('contextmenu',e=>{if(e.target===view||e.target.closest('.act'))e.preventDefault()});
const typing=e=>/^(text|password|search|number|textarea|range|checkbox)$/.test(e.target.type||'');
addEventListener('keydown',e=>{if(e.key==='Escape')closeSheets();if(typing(e)||e.ctrlKey||e.metaKey)return;const k=e.key.toLowerCase();if(k.startsWith('arrow'))e.preventDefault();if(!e.repeat){if(k==='j')wpDown();if(k==='l')paPress();if(k==='k')act('parry');if(k===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();paPress()}if(k==='r')swapWeapon()}keys.add(k);readKeys()});
addEventListener('keyup',e=>{keys.delete(e.key.toLowerCase());readKeys()});addEventListener('blur',()=>{keys.clear();letGo()});
// fire on touch-down; a keyboard click (detail 0) also works
const press=(id,f)=>{$(id).addEventListener('pointerdown',e=>{e.preventDefault();f()});$(id).addEventListener('click',e=>{if(e.detail===0)f()})};
press('roll',()=>paPress());

