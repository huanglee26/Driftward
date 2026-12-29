'use strict';
/* Life on the map, ported from Wake Me There: monsters by land and hour, levels by place, seal cards, towns,
   adventurers, chests, the Monster Realm and travel. Loaded after engine.js. */

/* ---------- save data ---------- */
const G={xp:0,lum:0,hp:0,mp:-1,st:-1,toil:[0,0],pts:{},cards:{},team:[],chests:{},seen:{},wins:0,big:0,seals:0,leg:0,cls:'',subs:{},tree:{},ranks:{},base:{},forks:{},trips:0,rooms:0,cleared:0,bonds:{},tales:{},mem:{},heard:{},learnt:{},jobs:[],prof:{},evo:{},combos:{},spent:{},fused:[],sites:{},found:0,walk:0,opened:0,blade:0,charm:0,weapons:['w_bsword'],gear:{},pack:[],bare:{},fold:{},sort:'rarity',main:'w_bsword',side:'',known:{},mon:{},skills:[['fire','',''],['slash','',''],['','',''],['','','']],got:{fire:1,slash:1},stop:null,realm:0,look:null,tipBreak:0,mats:{},items:{antidote:1,bread:2},books:[]};
{const o=saved.G;if(o)for(const k in G)if(k in o&&(typeof o[k]===typeof G[k]||k==='stop'))G[k]=o[k];G.bonds=nlTidy(G.bonds);bdTidy();tlTidy();mkTidy()}
const need=l=>round(40*l**1.6);                       // the same curve as Wake Me There, no maximum level
/* EXP is paid in parts of the level the hero is on, so the pace stays the same at any level. XPACE is how many plain monsters of
   his own level a level takes: [at the start, more for each level]. The owner's table of 29 Dec: fast [6,.4], medium [12,.8], slow [24,1.6] */
let XPACE=[12,.8];
/* the way to level 50 is quicker (the owner, 29 Dec): up to so much more EXP from everything. It grows until 10 and fades from 35 on, so nothing changes at a stroke */
const XPUP=.6,xpEarly=(l=LV)=>l>=50?1:1+XPUP*min(1,l/10)*min(1,(50-l)/15);const xpStep=(l=LV)=>need(l)-(l>1?need(l-1):0),xpPart=p=>max(1,round(xpStep()*p));
const xpKill=(s,k=1)=>max(1,round(xpStep()/(XPACE[0]+XPACE[1]*LV)*(1+.3*(s.m.tier-1))*clamp(1+(s.lv-LV)*.06,.1,1.6)*k));
const level=()=>{let l=1;while(need(l)<=G.xp)l++;return l};
let LV=level();
/* saves from the first, 50 times smaller map: move the hero and the destination, and drop chest times (other places now) */
const oldMap=saved.G&&saved.scale!==50&&saved.mode!=='random';
if(saved.G&&saved.scale!==50){if(oldMap&&cfg.x!==null){cfg.x*=50;cfg.y*=50}if(G.stop){G.stop.x*=50;G.stop.y*=50}for(const k in G.chests)if(k.startsWith('e:'))delete G.chests[k]}
const maxHp=()=>maxHp0();

/* ---------- catalog ---------- */
const MON=MON_ROWS.map(r=>({id:r[0],name:r[1],area:r[2],tier:r[3],hp:r[4],atk:r[5],def:r[6],weak:r[7].split(' '),fl:r[8],land:r[9],shape:r[10],box:r[11],only:r[12],lore:r[13]})),MONS={};
for(const m of MON){MONS[m.id]=m;m.fly=/winged|ghost|jelly/.test(m.shape)}
const TIER=['','Minor','Common','Dangerous','Great','Legendary'],BAND=[[1,15],[5,30],[20,50],[40,70],[60,90]];
const FOLK=FOLK_ROWS.map(r=>({id:r[0],name:r[1],job:r[2],look:r[3],kind:r[4],n:r[5],persona:r[6]})),FOLKS={};
for(const f of FOLK){f.sprite=CTFOLK[f.id];FOLKS[f.id]=f}
const PERIOD=()=>floor(Date.now()/(4*36e5));
const hourNow=()=>cfg.time==='day'?12:cfg.time==='night'?23:new Date().getHours()+new Date().getMinutes()/60;
const tod=()=>{const h=hourNow();return h<5||h>=19?'night':h<7?'dawn':h<11?'morning':h<15?'noon':'golden'};
const isNight=()=>tod()==='night';
const inWindow=w=>{if(!w)return true;const d=new Date(),t=(d.getMonth()+1)*100+d.getDate();return w.some(([a,b,c,e])=>{const s=a*100+b,f=c*100+e;return s<=f?t>=s&&t<=f:t>=s||t<=f})};
const landAt=(la,lo)=>{for(const r of LANDS)if(la>=r[1]&&la<=r[3]&&lo>=r[2]&&lo<=r[4])return r[0];return''};
const inRealm=y=>cfg.mode==='earth'&&y<WH&&latOf(y)<=-60;

/* ---------- towns: real places ---------- */
const PLACES=PLACE_ROWS.map((r,i)=>({i,name:r[0],lat:r[1],lon:r[2],size:r[3],cap:r[4],country:COUNTRY[r[5]],rad:TRAD[r[3]]*(r[4]?1.15:1),core:40+r[3]*5+(r[4]?10:0)})),PG=new Map();
for(const p of PLACES){const k=floor(xOf(p.lon)/2048)+','+floor(yOf(p.lat)/2048);PG.has(k)?PG.get(k).push(p):PG.set(k,[p])}
const settle=p=>{ // moves a town to dry ground away from river beds, once. Uses only shores and rivers, so height() can ask about towns.
  if(p.x!==undefined)return p;const x0=xOf(p.lon),y0=yOf(p.lat);let bx=x0,by=y0,bs=-1e9;
  for(let r=0;r<2400;r+=60){for(let i=0,n=r?max(6,floor(r/45)):1;i<n;i++){const a=i/n*TAU,x=round(x0+cos(a)*r),y=round(y0+sin(a)*r),d=shoreAt(x,y),s=min(d,150)+min(60,riverAt(x,y)-20)-r*.06;if(s>bs){bs=s;bx=x;by=y}if(d>150&&riverAt(x,y)>70){p.x=x;p.y=y;return p}}if(bs>40&&r>900)break}
  p.x=bx;p.y=by;return p};
/* towns whose ground comes within r of a spot */
const TB=2048,townsNear=(x,y,r)=>{if(cfg.mode!=='earth')return[];const out=[],gn=WW/TB,q=r+2400;for(let j=floor((y-q)/TB);j<=floor((y+q)/TB);j++)for(let i=floor((x-q)/TB);i<=floor((x+q)/TB);i++)for(const p of PG.get(mod(i,gn)+','+j)||[]){const ox=floor(i/gn)*WW;if(hypot(xOf(p.lon)+ox-x,yOf(p.lat)-y)>r+p.rad*1.35+2400)continue;settle(p);if(hypot(p.x+ox-x,p.y-y)<r+p.rad*1.35)out.push(ox?{...p,x:p.x+ox}:p)}return out};
/* the town whose edge is closest: d is measured from its middle, e from its edge */
const nearTown=(x,y,r=600)=>{let b=null,be=r;for(const p of townsNear(x,y,r)){const d=hypot(p.x-x,(p.y-y)*1.12),e=d-p.rad;if(e<be){be=e;b={t:p,d,e}}}return b};
const ROOF=[['#c4553f','#9c3b35','#e07a55'],['#3f6fa8','#2f5486','#5f95c9'],['#7a5aa0','#5b417d','#9b7cc2'],['#c98f3e','#9c6a2c','#e6b45e'],['#4f8a5a','#386644','#73ad72']];
const house=(w,wall,roof,big)=>{const h=big?38:30,[c,g]=cv(w,h),f=(x,y,a,b,q)=>{g.fillStyle=q;g.fillRect(x,y,a,b)},eave=big?16:12;
  f(1,eave-1,w-2,h-eave+1,'#2b1f3d');f(2,eave,w-4,h-eave-1,wall[0]);f(2,h-5,w-4,4,wall[1]);
  for(let i=0;i<eave;i++){const q=max(0,round((eave-i-1)*.45)-0);f(q,i,w-q*2,1,'#2b1f3d');if(i)f(q+1,i,w-q*2-2,1,i%3===2?roof[1]:i<4?roof[2]:roof[0])}f(0,eave-1,w,1,'#2b1f3d');
  const dx=floor(w/2)-3;f(dx-1,h-14,8,13,'#2b1f3d');f(dx,h-13,6,12,'#8a5236');f(dx,h-13,2,12,'#a9713c');f(dx+4,h-7,1,1,'#ffd25e');
  for(const x of w>26?[4,w-9]:[4])for(const y of big?[eave+3,h-9]:[h-10]){f(x,y,5,5,'#2b1f3d');f(x+1,y+1,3,3,'#ffe08a');f(x+1,y+1,1,1,'#fff6d0')}return c};
const WALL=[['#f0e2c4','#c9b390'],['#e9d3b0','#bb9c78'],['#dfe4ea','#aab6c4']];
const HOUSES=ROOF.map((r,i)=>[house(24,WALL[i%2],r),house(30,WALL[(i+1)%2],r),house(32,WALL[i%2],r,true)]);
const SNOWH=[house(24,WALL[2],['#eef4f8','#c3d2df','#ffffff']),house(30,WALL[2],['#eef4f8','#c3d2df','#ffffff']),house(32,WALL[2],['#eef4f8','#c3d2df','#ffffff'],true)];
const TOWER=strs(['........o........','........o........','.......oyo.......','......orrro......','.....orrRRRo.....','....orrrRRRRo....','...orrrrRRRRRo...','..ooooooooooooo..','...owwwwwwwWWo...','...owwoooooWWo...','...owowwwwwoWo...','...owowwowwoWo...','...owowwowwoWo...','...owowwwoowoo...','...owowwwwwoWo...','...owwoooooWWo...','...owwwwwwwWWo...','..ooooooooooooo..','...owwwwwwwWWo...','...owwwwwwwWWo...','...owwoooooWWo...','...owwoyyyoWWo...','...owwoyyyoWWo...','...owwoooooWWo...','...owwwwwwwWWo...','...owwwwwwwWWo...','...owwoooooWWo...','...owwobbboWWo...','...owwobbboWWo...','...owwobbboWWo...','...ooooooooooo...'],{o:'#2b1f3d',y:'#ffd25e',r:'#c4553f',R:'#9c3b35',w:'#f0e2c4',W:'#c9b390',b:'#8a5236'});
const LAMP=strs(['.ooo.','oyyyo','oyYyo','oyyyo','.ooo.','..o..','..o..','..o..','..o..','..o..','..o..','..o..','..o..','..o..','..o..','..o..','..o..','..o..','.ooo.'],{o:'#2b1f3d',y:'#ffe08a',Y:'#fff6d0'});
const WELL=strs(['..oooooooo..','.orrrrrrrro.','oooooooooooo','..o......o..','..o......o..','..o......o..','.oooooooooo.','ogGGGGGGGGgo','ogsssssssSgo','ogssSsssSSgo','.oooooooooo.'],{o:'#2b1f3d',r:'#c4553f',g:'#a19aa1',G:'#43a9b3',s:'#c8c2bd',S:'#8f8794'});
const BOAT=[strs(['.oooooooooooooooooooooooooooo.','obBBBBBBBBBBBBBBBBBBBBBBBBBBbo','obbbbbbbbbbbbbbbbbbbbbbbbbbbbo','.obddddddddddddddddddddddddbo.','..obbbbbbbbbbbbbbbbbbbbbbbbo..','...oooooooooooooooooooooooo...'],{o:'#2b1f3d',b:'#a9623f',B:'#d99a5e',d:'#7b4530'}),strs(['............................oo','.ooooooooooooooooooooooooooobo','obBBBBBBBBBBBBBBBBBBBBBBBBBBbo','obbbbbbbbbbbbbbbbbbbbbbbbbbbo.','.obdddddddddddddddddddddddbo..','..obbbbbbbbbbbbbbbbbbbbbbbo...','...ooooooooooooooooooooooo....'],{o:'#2b1f3d',b:'#a9623f',B:'#d99a5e',d:'#7b4530'})];
{const[c,g]=cv(30,7);g.translate(30,0);g.scale(-1,1);g.drawImage(BOAT[1],0,0);BOAT.push(c)}
const drawTownProp=p=>{const w=p.s.width;
  const hide=!p.tall&&w>14&&hero.y<p.y-4&&hero.y>p.y-p.s.height-4&&abs(hero.x-p.x)<w/2+2;p.al=(p.al??1)+((hide?.5:1)-(p.al??1))*ease(10,lastDt);if(p.smoke&&!cfg.calm&&random()<lastDt*2.4)parts.push({x:p.x+w/2-9,y:p.y,z:p.s.height-1,vx:4+random()*4,vy:0,vz:9,g:-.4,t:0,l:1.8,c:'#d9d2dc',s:random()<.5?3:2});ctx.globalAlpha=p.al;if(p.s.z)dpAt(p.x,p.y,p.s.z,()=>spr(p.s,p.x-floor(w/2),p.y-p.s.height+1));else spr(p.s,p.x-floor(w/2),p.y-p.s.height+1);if(p.fire)wlFire(p);ctx.globalAlpha=1};

/* ---------- monsters ---------- */
let AT=null,ATF=null,ATW=null,AW=0,folk=[],mates=[],chests=[],trail=[],hurtAt=-9,here=null,sealT=0;
const HOME=Symbol();
const poolMemo={};
const pool=(area,land)=>{const n=isNight(),k=area+land+n;if(poolMemo[k])return poolMemo[k];
  return poolMemo[k]=MON.filter(m=>{if(m.area!==area||/s/.test(m.fl)||!inWindow(m.only))return false;if(/n/.test(m.fl)&&!n||/d/.test(m.fl)&&n)return false;if(!/c/.test(m.fl)&&m.land&&m.land!==land)return false;return /c/.test(m.fl)?!n||/n/.test(m.fl)||area==='boss':n||m.tier<4||m.land===land})};
const locals=(land,water)=>land?MON.filter(m=>m.land===land&&!/[sx]/.test(m.fl)&&inWindow(m.only)&&m.area!=='boss'&&(m.area==='water')===water&&!(isNight()?/d/:/n/).test(m.fl)):[];
const pickFrom=a=>a.length?a[floor(random()*a.length)]:null;
const zoneOf=(x,y)=>{if(cfg.mode!=='earth')return hypot(x,y)<300?'rural':hypot(x,y)<1100?'open':'wild';const t=nearTown(x,y,1600);return!t?'wild':t.d<max(130,t.t.rad*.6)?'town':t.e<420?'rural':t.e<1200?'open':'wild'};
const MAXT={rural:2,open:3,wild:5};
const levelFor=(m,zone,y)=>{const lr=random(),t=m.tier,b=BAND[t-1];if(inRealm(y))return 60+(t-1)*8+round(lr*14);
  const lo=zone==='rural'?0:zone==='wild'?.5:.2,sp=zone==='wild'?.5:zone==='rural'?.25:.35,room=zone==='rural'?2:zone==='wild'?min(15,3+round(LV*.6)):min(6,3+round(LV*.25));  // how far above the hero: the wild grows with him
  let lv=round(b[0]+(b[1]-b[0])*min(1,lo+lr*sp));
  if(!(zone==='wild'&&t>=5))lv=max(1,min(lv,LV+room-(lr<.5?3:0)));return lv};
const choose=(x,y,zone)=>{if(random()<.7){const v=mtVolc(x,y);if(v&&v.k==='a'&&mtAsh(v,x,y)>.3&&height(x,y)>cfg.sea){const m=MONS[mtFoes[floor(random()*mtFoes.length)]];if(m&&m.tier<=MAXT[zone])return m}}const e=height(x,y),land=cfg.mode==='earth'?landAt(latOf(y),lonOf(x)):'',b=biomeAt(x,y);
  if(inRealm(y))return pickFrom(MON.filter(m=>!/water|sea/.test(m.area)&&!/s/.test(m.fl)&&inWindow(m.only)&&(random()<.3||m.tier>=3)));
  if(random()<.004)return MONS[['cait','goldmimic','sagewisp'][floor(random()*3)]];
  const water=e<cfg.sea-.05;for(let i=0;i<24;i++){let m=null;const r=random();
    if(r<.32)m=pickFrom(locals(land,water));if(!m){const q=random(),area=water?'water':e<cfg.sea+.05&&q<.6?'sea':b===4&&q<.6?'dry':zone==='wild'&&q<.03?'boss':zone==='rural'&&q<.75?'town':q<(isNight()?.45:.2)?'spirit':'wild';m=pickFrom(pool(area,land))}
    if(m&&m.tier<=MAXT[zone]&&!(/r/.test(m.fl)&&random()<.6)&&!(m.tier===5&&random()<.65)&&!(m.tier>3&&random()>.1+LV/20)&&!(m.area==='dry'&&b!==4&&b!==2))return m}
  return null};
const SHINY=1/96,TURNS=[100,150,200,250,300];
const hueCopy=(m)=>{let n=0;for(const c of m.id)n=(n*31+c.charCodeAt(0))>>>0;const T1=TURNS[n%5],[x,y,w,h]=m.box,out=[];for(const src of[AT,ATF]){const[c,g]=cv(w,h);g.drawImage(src,src===ATF?AW-x-w:x,y,w,h,0,0,w,h);const im=g.getImageData(0,0,w,h),d=im.data;
    for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;const r=d[i]/255,gg=d[i+1]/255,b=d[i+2]/255,mx=max(r,gg,b),mn=min(r,gg,b),dl=mx-mn;let hh=dl?mx===r?((gg-b)/dl+6)%6:mx===gg?(b-r)/dl+2:(r-gg)/dl+4:0;const s=max(dl/(mx||1),mx>.3&&mx<.95?.32:0);hh=(hh*60+T1)%360;const f=q=>{const k=(q+hh/60)%6;return round((mx-mx*s*max(0,min(k,4-k,1)))*255)};d[i]=f(5);d[i+1]=f(3);d[i+2]=f(1)}g.putImageData(im,0,0);out.push(c)}return out};
/* monsters toughen with level to keep pace with the class tree */
const growth=lv=>1.3*(1-Math.exp((1-lv)/30));
const addFoe=(m,x,y,lv,o={})=>{const shiny=o.shiny??random()<SHINY,k=(1+.22*(lv-1))*(1+growth(lv)),hp=round(m.hp*k*(m.area==='boss'?BOSS.hp*(1+BOSS.party*max(0,G.team.length-1)):m.tier<4?1.9:1.15));const f={m,x,y,lv,hp,mhp:hp,mode:m.area==='water'?2:m.fly?(height(x,y)<cfg.sea-WADE?3:0):0,r:max(4,MOWIDE[m.id]*.32),vx:0,vy:0,kx:0,ky:0,z:0,sq:0,sv:0,hop:random(),air:0,face:-1,flinch:0,hold:0,dead:0,wind:0,cd:1,mad:false,sh:maxShield(m),broke:0,airT:.3,jump:6,ph:random()*9,shiny:shiny?hueCopy(m):null};foes.push(f);return f};
const DANGER=lv=>{const d=lv-LV;return d<=-3?'#a5e27a':d<=3?'#fff6e0':d<=10?'#ffc14d':'#ff9ad5'};
const say=(t,l=2600)=>{const q=$('toast');q.textContent=t;q.hidden=false;clearTimeout(say.t);say.t=setTimeout(()=>{q.hidden=true;document.body.style.removeProperty('--say')},l);if(SHEETS.some(s=>!$(s).hidden))document.body.style.setProperty('--say',q.offsetHeight+'px')};
const gain=(xp,lum)=>{G.xp+=round(xp*xpEarly()*(1+M('xp'))*(rankWaits()?.5:1));G.lum+=round(lum*(1+M('lum')));const b=LV;LV=level();if(LV>b){refill();learnSkills();showDot();fx.push({k:'column',x:hero.x,y:hero.y,t:0,l:.8,c:['#fff6e0','#ffd25e']});say('Level up! You are now Lv '+LV+(G.cls?', with '+freeStat()+' stat points to spend.':'.'))}};
const strikeFoe=(s,mul,kind,dx,dy,cols,heavy,o={})=>{if(s.hp<=0||s.gone||pwGuard(s,o))return;if(hail.blind>0&&!o.ally&&random()<.35){fx.push({k:'num',x:s.x,y:s.y-dpH(s.m)*.4,t:0,l:.6,n:'Miss',c:'#cbbfe0'});return}if(!o.ally)foughtAt=time;if(!o.town)s.mine=1;if(o.kind)kind=o.kind;const W=curW(),staff=!!o.basic&&W.type==='staff',rl=q=>q==='weapon'?W.type:q==='best'?s.m.weak.find(w=>elemOf(w))||'arcane':q;kind=rl(kind);o={...o,el:rl(o.el),el3:rl(o.el3)};if(o.basic&&!o.ally)o.byp=max(o.byp||0,WBYP[W.rar]||0);const full=s.hp>=s.mhp,cm=o.ally?1+M('pet'):(staff?max(powOf('atk'),powOf('mag')):powOf(o.phys?'atk':'mag'))*(o.basic?armMul(W.type)*(1+M('basic')):1+M('skill'))*(1+M('dmg')+(full?M('opener'):0)+(s.hp<s.mhp*.25?M('finish'):0)+(s.mark>0?M('marked'):0)),up=o.ally?0:o.phys?G.blade:G.charm,pow=o.ally?1:o.phys&&!staff?1+W.atk/45:(o.basic?1:1.22)*(1+W.mag/22),weak=s.m.weak.includes(kind)||!!o.el&&s.m.weak.includes(o.el)||!!o.el3&&s.m.weak.includes(o.el3),asleep=s.ail?.sleep>0,crit=asleep||!o.ally&&hero.edge>0||random()<(o.ally?.05:min(.75,critOf()+M('crit')))+(o.crit||0)||!o.ally&&full&&M('firstcrit')>0,broke=s.broke>0;if(!o.ally)hero.lastCrit=crit;if(crit&&!o.ally)hero.edge=0;
  if(!o.ally){learn(s.m,kind);if(o.el)learn(s.m,o.el);if(o.el3)learn(s.m,o.el3)}if(asleep)s.ail.sleep=0;const boost=o.ally?1:(hero.mightT>0?hero.might:1)*(hero.focus&&hero.act?.n==='cast'?hero.focus:1);
  const n=max(1,round(6.5*(1+.22*(LV-1))*(1+up*.08)*pow*mul*cm*(weak?1.5+(o.ally?0:M('weak')):1)*(crit?1.6+(o.ally?0:M('critDmg')):1)*guardOf(s,!!o.phys||!!o.ally,weak,o.byp)*(s.mark>0?1.3:1)*(s.up?.def>0?.65:1)*(s.shellT>0?.2:1)*boost*(34/(28+s.m.def*(o.ally?1:1-min(.8,M('pierce')))))*(.9+random()*.2)));
  if(o.basic)addMp(3*min(2,mul));if(!o.ally){const d=M('drain');if(d)G.hp=min(maxHp(),G.hp+n*d*5);if(random()<M('steal'))o={...o,steal:1};if(crit&&M('shred'))o={...o,brk:(o.brk??1)+1};if(o.basic&&!o.sp&&M('splash'))for(const t of foes)if(t!==s&&t.hp>0&&!t.gone&&hypot(t.x-s.x,t.y-s.y)<38)strikeFoe(t,mul*M('splash'),kind,dx,dy,cols,false,{...o,sp:1,brk:0})}
  s.hp-=n;s.mad=true;s.flinch=.16;s.shown=time;const kb=(o.kb??60)*(s.m.tier>3?.4:1);s.kx=dx*kb;s.ky=dy*kb;s.sv=-9;s.hold=heavy?.08:.04;
  fx.push({k:'num',x:s.x+(random()-.5)*22,y:s.y-s.z-dpH(s.m)*.3,t:0,l:.75,n:(weak?'Weak! ':crit?'Crit! ':'')+n,c:weak?'#ffe27a':crit?'#ff9f7a':broke?'#ffffff':'#fff6e0'},{k:'star',x:s.x-dx*4,y:s.y-dpH(s.m)*.42,t:0,l:.26,a:random()*.8-.4,c:cols[1],big:heavy||crit});
  if(heavy)fx.push({k:'ringfx',x:s.x,y:s.y,t:0,l:.32,c:cols[1]},{k:'crack',x:s.x,y:s.y+1,t:0,l:.55,s:floor(random()*99)});
  puff(s.x,s.y-6,10,cols[1],60,40);if(heavy&&!cfg.calm)cam.shake=max(cam.shake,2.2);
  if(o.steal&&!o.ally){const l=round(2+s.lv*(.6+random()));G.lum+=l;fx.push({k:'num',x:s.x+12,y:s.y-6,t:0,l:.8,n:'+'+l,c:'#ffd25e'})}pwHurt(s,kind,o);if(s.hp>0)chipShield(s,stagOf(mul,!!o.phys,weak,o));
  if(s.hp<=0)felled(s)};
const felled=s=>{if(pwFell(s))return;s.hp=0;s.dead=.3;wlFell(s);dnFell(s);hdBoss(s);lnFell(s);G.wins++;if(s.m.tier>=4)G.big++;if(s.m.tier===5)G.leg++;bdFell(s);onKill();slKill(s);wsKill();lgKill(s);puff(s.x,s.y-6,18,'#fff1cf',70,60);const rl=inRealm(s.y);gain(s.trap?0:xpKill(s,(rl?2.5:1)*nlTook(s)*dkPay(s)),round((4+s.lv*1.4)*(1+.25*s.m.tier)*(rl?3:1)*dkPay(s)*(1+(wpMod(curW()).lum||0))));if(s.m.tier<4){if(random()<(.02+.01*s.m.tier)*(1+M('drops')))say(grLoot(false),4200)}else if(isBoss(s.m)||random()<.03*(1+M('drops')))say(grLoot(true),4200)};
/* sealing, card levels, ranks and feeding: game/seal.js */
const hitHero=(s,mul=1,sk=null)=>{if(hero.fly||G.hp<=0||(s.foe||s).fake)return;const roll=hero.act?.n==='roll'?hero.act:null;
  if(roll){if(!roll.perf){roll.perf=true;hero.edge=2.5;addMp(10);fx.push({k:'num',x:hero.x,y:hero.y-26,t:0,l:.8,n:'Perfect dodge!',c:'#9fe8ff'},{k:'ringfx',x:hero.x,y:hero.y,t:0,l:.35,c:'#9fe8ff'});{const f=s.foe||s;if(f.m)chipShield(f,maxShield(f.m)*.2)}}return} // the next hit is a sure crit
  if(hero.flash>0||hero.dash||hero.leap)return;if(s.foe?.ail?.blind>0||s.ail?.blind>0)if(random()<.55){fx.push({k:'num',x:hero.x,y:hero.y-24,t:0,l:.7,n:'Miss',c:'#cbbfe0'});return}if(random()<M('eva')){hero.flash=.4;fx.push({k:'num',x:hero.x,y:hero.y-24,t:0,l:.7,n:'Evade',c:'#bdf5d3'});return}let n=max(1,round((1+growth(s.lv)*.25)*s.m.atk*(1+.14*(s.lv-1))*(.85+random()*.3)*mul*(isBoss(s.m)?BOSS.dmg:s.m.tier>3?.78:1)*lvBlow(s.lv)*((s.foe||s).up?.atk>0?1.3:1)*pwMight(s.foe||s)*(1-min(.55,(wpMod(curW()).tough||0)+(time<(hero.lgGuard||0)?.25:0)))/clamp(sk&&sk.el?statOf('mdef'):statOf('def'),.6,3.5)));if(hero.ward>0&&hero.wardT>0){const w=min(n,ceil2(hero.ward));hero.ward-=w;n-=w;if(hero.thorns&&(s.foe||s.hp))strikeFoe(s.foe||s,.7,'fist',0,0,['#fff','#fff3b0'],false,{phys:true,kb:0});fx.push({k:'num',x:hero.x,y:hero.y-24,t:0,l:.6,n:'Ward '+w,c:'#fff3b0'});if(!n){hero.flash=.4;return}}G.hp-=n;if(G.hp<=0&&hero.lifeT>0){G.hp=round(maxHp()*hero.life);hero.lifeT=0;hero.flash=1.2;fx.push({k:'column',x:hero.x,y:hero.y,t:0,l:.8,c:['#ffffff','#fff3b0']},{k:'num',x:hero.x,y:hero.y-30,t:0,l:1.2,n:'Revived!',c:'#fff3b0'});return}if(G.hp<=0&&endures())return;if(random()<M('counter')&&(s.foe||s.mhp))strikeFoe(s.foe||s,1.3,curW().type,0,0,['#fff','#ffd25e'],false,{phys:true,basic:true,kb:90});hurtAt=time;lgHurt();pwBite(s.foe||s);if(sk)hurtAil(sk);if(sk?.form==='bite'&&s.mhp){const h=round(s.mhp*.06);s.hp=min(s.mhp,s.hp+h);fx.push({k:'num',x:s.x,y:s.y-dpH(s.m)*.5,t:0,l:.7,n:'+'+h,c:'#a8f0a0'})}const dx=hero.x-s.x,dy=hero.y-s.y,d=hypot(dx,dy)||1;hero.kx=dx/d*160;hero.ky=dy/d*160;hero.flash=.7;fx.push({k:'num',x:hero.x,y:hero.y-24,t:0,l:.7,n,c:'#ff9f8a'});if(!cfg.calm)cam.shake=2.6;if(G.hp<=0)faint()};
const faint=()=>{if(mkRing())return;if(dn){[hero.x,hero.y]=dn.back;dn=null;lrClear();chunks.clear();work.clear();mmX=NaN;mmJob=null}refill();hero.act=null;hero.buf=null;for(const k in hail)hail[k]=0;foes=[];bolts=[];shots=[];zones=[];const t=nearTown(hero.x,hero.y,60000)?.t;const x=t?t.x:hero.x,y=t?t.y+24:hero.y;arrive(x,y);say(t?'You fainted. You wake up rested in '+t.name+'.':'You fainted, and wake up rested nearby.',4000)};
const foeStep=(s,dt)=>{if(s.dead>0){s.dead-=dt;return}if(s.gone)return;const T=tpPrey(s),m=s.m,dx=T.x-s.x,dy=T.y-s.y,d=hypot(dx,dy)||1,reach=s.r+11,ox0=s.x,oy0=s.y;s.ph+=dt;s.cd-=dt;if(pwStep(s,dt,hero.x-s.x,hero.y-s.y,hypot(hero.x-s.x,hero.y-s.y)||1))return;
  if(s.wind<=0&&s.air<=0&&d<210&&abs(dx)>4&&(s.mad||d<60))s.face=dx>0?1:-1;
  const bold=!(s.ail?.charm>0)&&(s.mad||(!/c/.test(m.fl)&&d<dkSee(s)&&s.lv<LV+30)),swim=s.mode===2,can=!hero.fly&&(swim?hero.boat||hero.wade:true)&&d<240;let mx=0,my=0;const side=anDodge(s,dt,dx,dy,d,bold&&can);s.stunned=stopped(s);
  if(stopped(s)){s.sq+=(-.1-s.sq)*ease(9,dt)}
  else if(s.broke>0){s.broke-=dt;s.sq+=(-.16-s.sq)*ease(9,dt);if(s.broke<=0){s.breaks=(s.breaks||0)+1;s.sh=s.shm=maxShield(m)*(isBoss(m)?1+BOSS.regrow*s.breaks:1);s.cd=.6}}
  else if(side)[mx,my]=side;
  else if(s.wind>0){s.wind-=dt;s.sq+=(-.24-s.sq)*ease(12,dt);if(s.wind<=0)releaseMove(s,dx,dy,d)}
  else if(bold&&can&&d<140&&s.cd<=0&&s.air<=0&&s.hold<=0&&pickMove(s,dx,dy,d,reach)){}
  else if(m.fly||swim){const go=bold&&can,a=go?atan2(dy,dx):noise(time*.12,s.ph*0+m.box[0],91)*9+m.box[1],keep=RANGED.test(m.shape),sp=(go?keep&&d<52?-26:d>(keep?82:reach)?34:0:13)*(cfg.calm?1:1+sin(s.ph*3)*.25);if(s.air<=0){mx=cos(a)*sp*dt;my=sin(a)*sp*dt;if(!go&&abs(mx)>.02)s.face=mx>0?1:-1}}
  else if(!anHops(m)){if(s.air<=0)[mx,my]=anWalk(s,dt,dx,dy,d,bold,can,reach)}
  else{s.hop-=dt;if(s.hop<=0&&s.air<=0&&!(bold&&can&&d<reach)){s.hop=bold?.42:.8+random()*1.2;s.air=s.airT=.3;s.jump=6;s.sv=5;const a=bold&&can?atan2(dy,dx)+(random()-.5)*.5:random()*TAU,sp=bold?64:34;s.vx=cos(a)*sp;s.vy=sin(a)*sp;if(!bold)s.face=s.vx>0?1:-1}}
  mx+=s.kx*dt;my+=s.ky*dt;s.kx*=exp(-8*dt);s.ky*=exp(-8*dt);
  if(s.air>0){s.air-=dt;mx+=s.vx*dt;my+=s.vy*dt;if(s.lunge&&d<s.r+10)tpBlow(s,T,s.lunge,s.lungeQ),s.lunge=false,s.lungeQ=null;if(s.air<=0){s.lunge=false;s.jump=6;s.sv=-6;landMove(s);if(!swim&&!m.fly)puff(s.x,s.y,3,'#fff1cf',16,6)}}
  s.z=(s.air>0&&!swim?sin((1-s.air/s.airT)*Math.PI)*s.jump:0)+(m.fly?7+(cfg.calm?0:sin(s.ph*2.4)*2):0);
  tryMove(s,mx,my,min(7,s.r*.6));s.flinch-=dt;if(s.hold>0)s.hold-=dt;else{s.sv+=(-s.sq*240-s.sv*13)*dt;s.sq=clamp(s.sq+s.sv*dt,-.35,.35)}anTick(s,dt,ox0,oy0,dx,dy)};
const drawFoe=s=>{if(pwDrawFoe(s))return;const m=s.m,ev=s.ev,b=ev?[0,0,ev.w,ev.h]:m.box,dead=s.dead>0,q=0,zz=dpZ(m.z*(s.big||1)),w=max(3,round(b[2]*zz*(1-q*.55)*K)/K),h=max(3,round(b[3]*zz*(1+q)*K)/K),swim=s.mode===2;
  if(!swim&&!s.fake)dpAt(s.x,s.y,w/(b[2]>34?26:18)*.8,()=>shade(b[2]>34?SH.l:SH.m,s.x,s.y,.28));if(dead)ctx.globalAlpha=max(0,min(1,s.dead/.18));
  anShow(s,round(s.x*K)/K,s.y-s.z+1+(swim&&!cfg.calm?round(sin(s.ph*2)):0),zz,swim);ctx.globalAlpha=1;if(swim)oval(s.x,s.y,w*.52,w*.17,'#eafcf8',1,40,time*2,3);
  if(s.shiny&&random()<.12)parts.push({x:s.x+(random()-.5)*w,y:s.y,z:random()*h,vx:0,vy:0,vz:6,g:0,t:0,l:.5,c:'#fffbd0',s:1});
  drawAil(s,h);if(s.broke>0)for(let i=0;i<3;i++){const a=time*5+i*TAU/3;dot(s.x+cos(a)*w*.4-1,s.y-s.z-h-1+sin(a)*3,3,i?'#9fe8ff':'#ffffff')}
  if(s.wind>0)label('!',s.x,s.y-s.z-h-15,15,'#ff9f7a')};

/* ---------- adventurers and company ---------- */
const jobDone=f=>f.kind==='steps'?G.walk>=f.n/100:f.kind==='wins'||f.kind==='tower'?G.wins>=f.n:f.kind==='seals'?G.seals>=f.n:f.kind==='bosses'||f.kind==='roads'?G.big>=f.n:f.kind==='shrines'||f.kind==='km'?Object.keys(G.seen).length>=max(3,f.n/10|0):f.kind==='trips'?G.trips>=f.n:G.opened>=f.n;
const actor=o=>({x:0,y:0,vx:0,vy:0,dx:0,dy:1,dir:0,flip:1,ph:random()*6,still:0,act:null,wade:false,moving:false,...o});
const buildMates=()=>{mates=G.team.map((t,i)=>{const o=actor({...t,x:hero.x,y:hero.y,cd:1+i*.5});if(t.k==='f')o.look=FOLKS[t.id]?.sprite;else{o.m=MONS[t.id];o.sq=0;if(o.m){o.st=slCard(t.id).st;const sh=!!G.cards['*'+t.id];if(sh)o.shiny=hueCopy(o.m);if(o.st>1)o.ev=evSprite(o.m,o.st,sh);tpInit(o)}}return o}).filter(o=>o.look||o.m)};
const SPOTS=[[-27,3],[27,3],[0,-25],[-46,-16],[46,-16],[-24,-38],[24,-38]];
const mateStep=(o,i,dt)=>{if(o.out>0||o.m&&tmMate(o,i,dt))return;let p=trail[max(0,trail.length-3-(i+1)*7)]||hero;if(hero.still>.12||hypot(p.x-hero.x,p.y-hero.y)<16){const w=o.m?(o.ev?o.ev.bw*o.m.z:dpW(o.m))*(o.st>1?.4:.25):0,q={x:hero.x+SPOTS[i][0]+Math.sign(SPOTS[i][0])*w,y:hero.y+SPOTS[i][1]};if(!blocked(q.x,q.y,4,1))p=q}const ox=o.x,oy=o.y;if(hypot(o.x-hero.x,o.y-hero.y)>260){o.x=hero.x;o.y=hero.y}const k=ease(hero.still>.12?5:9,dt);o.x+=(p.x-o.x)*k;o.y+=(p.y-o.y)*k;const vx=(o.x-ox)/(dt||1),vy=(o.y-oy)/(dt||1),v=hypot(vx,vy);
  o.vx=vx;o.vy=vy;o.moving=v>5;o.wade=height(o.x,o.y)<cfg.sea-.008;if(o.moving){o.ph+=v*dt/30*TAU;if(abs(vx)>abs(vy)*.9){o.dir=2;o.flip=vx<0?-1:1}else o.dir=vy<0?1:0;o.still=0}else{o.still+=dt;o.ph+=(round(o.ph/Math.PI)*Math.PI-o.ph)*ease(18,dt)}
  if(o.m)return; // monsters fight in tamer.js, adventurers shoot
  o.cd-=dt;if(o.cd<=0){let b=null,bd=120;for(const f of foes)if(f.mad&&f.hp>0&&!f.gone){const d=hypot(f.x-o.x,f.y-o.y);if(d<bd){bd=d;b=f}}if(b){const el2=ELEM[(o.id.charCodeAt(0)+o.id.length)%ELEM.length],d=bd||1;bolts.push({x:o.x,y:o.y,z:9,dx:(b.x-o.x)/d,dy:(b.y-o.y)/d,t:0,g:b,m:adMight(o.id),el:el2.k,c:el2.c,ally:true});o.cd=o.calls>0?(o.calls--,.18):1.5;o.hopT=.25}else o.cd=.3}o.hopT=max(0,(o.hopT||0)-dt)};
const drawMate=o=>{if(o.out>0)return;const z=o.hopT>0?sin(o.hopT/.25*Math.PI)*4:0;if(o.m){const s=o.an??={m:o.m,x:o.x,y:o.y,spd:0,gait:0,dir:0,air:0,dead:0,flinch:0,mode:0,ail:null},mx=o.x-s.x,my=o.y-s.y,v=lastDt?hypot(mx,my)/lastDt:0;s.spd+=((v<400?v:0)-s.spd)*ease(12,lastDt);if(v>7&&v<400)s.dir=anDir(s.dir,mx,my);if(v>1&&v<400)s.gait+=anCycle(o.m,o.m.z,v*lastDt,s.spd);Object.assign(s,{m:o.m,ev:o.ev,shiny:o.shiny,x:o.x,y:o.y,z:(anHops(o.m)?z:0)+(o.lift||0)+(o.m.fly?6:0),sq:anHops(o.m)&&o.moving?sin(o.ph*2)*.12:0,ph:time+o.id.length,face:o.flip,wind:o.wind?.t>0?o.wind.t:o.leap?.01:0,wmax:o.wind?.t>0?(s.wmax>o.wind.t?s.wmax:o.wind.t):1,rel:o.dash?.24:o.hopT>0?o.hopT/.25*.36:0,flinch:o.flT||0,hurtT:o.flT>0?.2:0,big:o.big,fake:o.fake});if(!o.wind)s.wmax=0;s.anAct=o.wind?anAct(s,'',o.wind.q):o.leap?'':s.rel>.35?(o.anN=(o.anN||0)+1)%2?'':anAct(s,'double'):s.anAct;drawFoe(s)}else{peAt(o,()=>{if(!o.wade)shade(SH.s,o.x,o.y,.3);compose(o);spr(hc,o.x-24,o.y-40-z)})}};
const folkStep=(o,dt)=>{if(o.vil){nlStep(o,dt);return}o.t-=dt;if(o.t<=0){o.t=1.5+random()*3;o.go=random()<.55;const a=random()*TAU;o.dx=cos(a);o.dy=sin(a);if(hypot(o.x-o.hx,o.y-o.hy)>34){const d=hypot(o.hx-o.x,o.hy-o.y);o.dx=(o.hx-o.x)/d;o.dy=(o.hy-o.y)/d}}
  const near=hypot(o.x-hero.x,o.y-hero.y)<30,v=o.go&&!near?peSize(o)[2]:0;if(o.vil)peStroll(o,dt);o.vx+=(o.dx*v-o.vx)*ease(8,dt);o.vy+=(o.dy*v-o.vy)*ease(8,dt);const ox=o.x,oy=o.y;tryMove(o,o.vx*dt,o.vy*dt,4);const mv=hypot(o.x-ox,o.y-oy);o.moving=mv/(dt||1)>4;
  if(near){o.dx=hero.x-o.x;o.dy=hero.y-o.y}if(o.moving||near){if(abs(o.dx)>abs(o.dy)*.9){o.dir=2;o.flip=o.dx<0?-1:1}else o.dir=o.dy<0?1:0}if(o.moving){o.ph+=mv/30*TAU;o.still=0}else{o.still+=dt;o.ph+=(round(o.ph/Math.PI)*Math.PI-o.ph)*ease(18,dt)}};

/* ---------- treasure chests: fixed spots, refilled weekly ---------- */
const CG=576,chestAt=(i,j)=>{const m=cfg.mode==='earth'?mod(i,WW/CG):i;if(H(m,j,301)>.42)return null;const x=i*CG+60+floor(H(m,j,302)*450),y=j*CG+60+floor(H(m,j,303)*450);if(height(x,y)<cfg.sea+.03||blocked(x,y,8)||cfg.mode==='earth'&&nearTown(x,y,90))return null;return{x,y,key:(cfg.mode==='earth'?'e':cfg.seed)+':'+m+':'+j}};
const chestFull=k=>!(G.chests[k]>Date.now()-6048e5);
const openChest=c=>{if(c.loose){hdOpen(c);return}if(c.dn){dnOpen(c);return}if(!chestFull(c.key))return;G.chests[c.key]=Date.now();G.opened++;const rl=inRealm(c.y),l=round((40+LV*9)*(.8+random()*.6)*(rl?3:1)),xp=xpPart(.15);c.open=true;gain(xp,l);G.hp=maxHp();fx.push({k:'column',x:c.x,y:c.y,t:0,l:.7,c:['#fff6e0','#ffd25e']});puff(c.x,c.y,18,'#ffd25e',50,60);{const ruin=String(c.key).startsWith('s:'),w=ruin&&random()<.5?grLoot(false,true):random()<.3?grLoot(rl&&random()<.4):'';const k=lnChest(ruin?.12:.06,ruin?.6:.2);say('Treasure! '+l+' Lumens, '+xp+' XP. HP restored.'+(w?' '+w:'')+(k?' '+k:''),w||k?4600:3200)}};

/* ---------- spawning ---------- */
const addSpot=(o,far)=>hypot(o.x-cam.x,o.y-cam.y)<far;
const populate=()=>{const far=hypot(VW,VH)*.95;foes=foes.filter(s=>addSpot(s,far)&&!(s.hp<=0&&s.dead<=0)&&(!s.gone||slHeld(s)));fish=fish.filter(f=>addSpot(f.p[0],far));striders=striders.filter(s=>addSpot(s,far));folk=folk.filter(f=>addSpot(f,far*1.3));
  if(dn){dnPopulate();return}if(hero.fly)return;wlPopulate(far);nlPopulate(far);tlPopulate();wfPopulate(far);fnPopulate(far);
  if(foes.length<dkMany()&&random()<dkOften()){const[x,y]=nearView(.95);trySpawn(x,y)}
  if(fish.length<7){const x=cam.x+(random()-.5)*VW*1.5,y=cam.y+(random()-.5)*VH*1.5;if(height(x,y)<cfg.sea-.05)addFish(x,y)}
  if(!striders.length&&random()<.02){const[x,y]=nearView(1.1);if(!blocked(x,y,12)&&height(x,y)>cfg.sea+.04&&zoneOf(x,y)==='wild')addStrider(x,y)}
  for(const t of townsNear(hero.x,hero.y,400))if(hypot(t.x-hero.x,t.y-hero.y)<520&&!folk.some(f=>f.town===t.i)&&H(t.i,PERIOD(),401)<.6){const f=FOLK[floor(H(t.i,PERIOD(),402)*FOLK.length)];if(G.team.some(q=>q.id===f.id)||folk.some(q=>q.f===f)||adBusy(f.id))continue;for(let i=0;i<20;i++){const x=t.x+(random()-.5)*50,y=t.y+16+random()*26;if(!blocked(x,y,5)){folk.push(actor({f,name:adName(f.id),town:t.i,look:f.sprite,x,y,hx:x,hy:y,t:0,mode:0}));break}}}
  chests=[];const ci=floor(hero.x/CG),cj=floor(hero.y/CG);for(let j=cj-1;j<=cj+1;j++)for(let i=ci-1;i<=ci+1;i++){const k=i+','+j;let c=chestMemo.get(k);if(c===undefined){c=chestAt(i,j);chestMemo.set(k,c);if(chestMemo.size>200)chestMemo.delete(chestMemo.keys().next().value)}if(c&&(c.open||chestFull(c.key)))chests.push(c)}siteChest();hdLoose=hdLoose.filter(c=>hypot(c.x-hero.x,c.y-hero.y)<900);chests.push(...hdLoose)};
const chestMemo=new Map();
const trySpawn=(x,y)=>{if(dn)return;const zone=zoneOf(x,y);if(zone==='town'||nlSafe(x,y)||isNight()&&dkNear(x,y,64)&&random()<.8||sitesNear(x,y,150).some(s=>/inn|shrine|camp|famous|elder|spring/.test(s.kind)))return;const m=choose(x,y,zone);if(!m)return;const mode=m.area==='water'?2:0;if(m.fly&&height(x,y)<cfg.sea-WADE?false:blocked(x,y,8,mode))return;return addFoe(m,x,y,levelFor(m,zone,y))};
const clearLife=()=>{foes=[];fish=[];striders=[];parts=[];rings=[];bolts=[];shots=[];zones=[];pz=[];lockT=null;hero.dash=hero.leap=hero.next=null;hero.z=0;fx=[];folk=[];tlObj={};tlLair={};wfAll=[];fnAll=[];chests=[];trail=[];chestMemo.clear()};
const stock=()=>{clearLife();if(!AT)return;stock.on=1;for(let i=0;i<80;i++)populate();stock.on=0;for(let i=0,n=0;i<60&&n<2;i++){const a=random()*TAU,r=70+random()*50,x=hero.x+cos(a)*r,y=hero.y+sin(a)*r;if(trySpawn(x,y))n++}buildMates()};
const arrive=(x,y)=>{if(dn&&y<WH){dn=null;chunks.clear();work.clear()}hero.fly=false;frame=0;place(x,y);hero.boat=false;stock();ui();save()};

/* ---------- flying and travel ---------- */
let auto=false;
const kmTo=(y,x,la2,lo2)=>{const a=latOf(y)*Math.PI/180,b=la2*Math.PI/180,dl=(lonOf(x)-lo2)*Math.PI/180;return 6371*Math.acos(clamp(sin(a)*sin(b)+cos(a)*cos(b)*cos(dl),-1,1))};
const goal=()=>{const s=G.stop;if(!s||dn||cfg.mode!=='earth')return null;let x=s.x-floor(s.x/WW)*WW;x+=round((hero.x-x)/WW)*WW;return{x,y:s.y,dx:x-hero.x,dy:s.y-hero.y,d:hypot(x-hero.x,s.y-hero.y)}};
const takeOff=on=>{if(on===hero.fly||on&&dn)return;if(on){hero.fly=true;hero.act=null;hero.boat=false;foes=[];folk=[];puff(hero.x,hero.y,16,'#fff1cf',60,30)}else{auto=false;const e=height(hero.x,hero.y);if(solidGround(hero.x,hero.y)||(e>cfg.sea-WADE&&blocked(hero.x,hero.y,6,1))){let ok=false;for(let r=8;r<200&&!ok;r+=8)for(let i=0;i<16;i++){const a=i/16*TAU,x=hero.x+cos(a)*r,y=hero.y+sin(a)*r;if(!blocked(x,y,6,1)){hero.x=x;hero.y=y;ok=true;break}}if(!ok){say('No room to land here.');auto=false;return}}hero.fly=false;hero.vx=hero.vy=0;trail=[];buildMates();puff(hero.x,hero.y,16,'#fff1cf',60,20)}ui()};
/* Flying speeds up the longer you go. Fast flight rises above the clouds, where the world is drawn as a map (sky 0 to 1). */
let sky=0,flyV=0;const FLYMAX=16000;
const flyStep=dt=>{const h=hero,g=goal(),m=hypot(aim.x,aim.y);if(m>.2&&auto){auto=false;say('You take the reins.')}let tx=0,ty=0;
  if(auto&&g){const want=max(120,min(tripV,g.d*.95));flyV=want<flyV?want:min(want,flyV*(1+2.4*dt)+260*dt);tx=g.dx/(g.d||1)*flyV;ty=g.dy/(g.d||1)*flyV;if(g.d<max(14,flyV*dt)){h.x+=g.dx;h.y+=g.dy;h.vx=h.vy=0;sky=0;takeOff(false);return}}
  else{flyV=m>.2?min(FLYMAX,max(260,flyV)*(1+(flyV<900?.35:.6)*m*dt)):max(0,flyV*(1-4*dt));tx=aim.x*flyV;ty=aim.y*flyV}
  const k=auto?1:ease(4,dt);h.vx+=(tx-h.vx)*k;h.vy+=(ty-h.vy)*k;h.x+=h.vx*dt;h.y=cfg.mode==='earth'?clamp(h.y+h.vy*dt,CELL*4+50,WH-CELL*6-50):h.y+h.vy*dt;const v=hypot(h.vx,h.vy);sky=clamp(sky+(cfg.mode==='earth'&&v>420?1.6:-1.6)*dt,0,1);if(sky>0){cam.x=h.x;cam.y=h.y-6}
  if(v>8){h.dx=h.vx/v;h.dy=h.vy/v;if(abs(h.vx)>6)h.flip=h.vx<0?-1:1}h.ph+=dt*8;h.moving=true;h.wade=false};
let tripV=200;
const startTrip=()=>{const g=goal();if(!g||dn){closeSheets();return}tripV=max(200,g.d/16);flyV=120;closeSheets();takeOff(true);auto=true;say('Off to '+G.stop.name+'.')};
/* the world from above, one colour per 2 art pixels, with clouds over the change */
let skyC=null,skyZ=8;const SKM=14; // drawn with a margin and moved, so it is painted anew only a few times a second
const drawSky=()=>{const w=ceil2(VW/2)+1+SKM*2,h=ceil2(VH/2)+1+SKM*2;if(!skyC||skyC.w!==w||skyC.h!==h){const[c,g]=cv(w,h);skyC={c,g,w,h,z:0,x:0,y:0}}const v=hypot(hero.vx,hero.vy),want=clamp(v/110,6,900);skyZ+=(want-skyZ)*ease(2,lastDt);const S=skyC,x0=cam.x-VW/2*skyZ,y0=cam.y-VH/2*skyZ;
  if(!S.z||abs(S.z/skyZ-1)>.07||x0<S.x||y0<S.y||x0+VW*S.z>S.x+(w-1)*2*S.z||y0+VH*S.z>S.y+(h-1)*2*S.z){S.z=skyZ;S.x=x0-SKM*2*skyZ+hero.vx/max(1,v)*SKM*1.5*skyZ;S.y=y0-SKM*2*skyZ+hero.vy/max(1,v)*SKM*1.5*skyZ;paintEarth(S.g,w,h,S.x,S.y,S.z*2,true)}
  const q=S.z/skyZ,px=(S.x-x0)/skyZ,py=(S.y-y0)/skyZ;ctx.globalAlpha=min(1,sky*1.4);ctx.drawImage(S.c,round(px*K),round(py*K),round(w*2*K*q),round(h*2*K*q));const pf=sin(min(1,sky)*Math.PI);for(let i=0;i<26;i++){const a=H(i,1,801),b=H(i,2,801),l=26+a*40,p=.4+b*.8,x=mod(a*400-hero.x/skyZ*p*1.3,VW+140)-70,y=mod(b*600-hero.y/skyZ*p*1.3,VH+140)-70;ctx.globalAlpha=(.16+.6*pf)*min(1,sky*2);ctx.fillStyle='#fff6e0';for(let q=0;q<4;q++)ctx.fillRect(round(x+l*.14*q)*K,round(y-q*3)*K,round(l*(1-.28*q))*K,5*K)}ctx.globalAlpha=1;
  const ox=OX,oy=OY;OX=hero.x-VW/2;OY=hero.y-VH/2;drawFly();const c=goal();if(c&&!auto){const a=atan2(c.dy,c.dx);for(let i=0;i<9;i++)for(const u of[-1,1])dot(hero.x+cos(a)*46-cos(a)*i-sin(a)*i*u*.8,hero.y+sin(a)*46-sin(a)*i+cos(a)*i*u*.8,3,'#ff7a59')}OX=ox;OY=oy;if(auroraOn())drawAurora()};
const drawFly=()=>{const h=hero,m=MONS.pegasus,b=m.box,z=26+(cfg.calm?0:sin(h.ph*.5)*2),q=cfg.calm?0:sin(h.ph)*.07,w=round(b[2]*(1-q)),hh=round(b[3]*(1+q)),fl=h.flip>0;shade(SH.l,h.x,h.y,.3);const keep=[h.dir,h.vx,h.vy,h.moving,h.wade];h.dir=2;h.vx=h.vy=0;h.moving=false;h.wade=true;compose();[h.dir,h.vx,h.vy,h.moving,h.wade]=keep;ctx.drawImage(fl?ATF:AT,fl?AW-b[0]-b[2]:b[0],b[1],b[2],b[3],X(h.x-w/2),Y(h.y-z-hh+4),w*K,hh*K);ctx.drawImage(hc,0,0,48,40,X(round(h.x*K)/K-24+h.flip*2),Y(h.y-z-hh*.5-36),48*K,40*K)};
/* The far south shines: the Wellspring's light over the ice (notes/LORE.md 2.1). */
const auroraOn=()=>cfg.mode==='earth'&&!dn&&latOf(hero.y)<-48;
const drawAurora=()=>{const f=clamp((-48-latOf(hero.y))/10,0,1)*(inRealm(hero.y)?.8:.35+.45*darkness()),t=cfg.calm?0:time;ctx.globalCompositeOperation='lighter';const n=ceil2(VW/3);for(const[y0,c,k,p]of[[.24,'#2fd6a0',1,0],[.32,'#4a8cff',.7,2],[.17,'#b05cff',.6,4]])for(let i=0;i<n;i++){const q=i/n,y=VH*(y0+sin(q*5+t*.35+p)*.05+sin(q*11-t*.22+p)*.02),l=VH*(.1+.07*sin(q*7+t*.6+p));for(let s=0;s<4;s++){ctx.globalAlpha=f*k*.2*(1-s*.22);ctx.fillStyle=c;ctx.fillRect(round(i*3*K),round(y-s*l*.22)*K,ceil2(3*K),ceil2(l*.3)*K)}}ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'};
const wrapWorld=()=>{if(cfg.mode!=='earth')return;const o=hero.x<0?WW:hero.x>=WW?-WW:0;if(!o)return;for(const a of[[hero],[cam],scarf,foes,striders,parts,rings,bolts,shots,zones,pz,tmZ,fx,mates,trail,folk])for(const p of a)p.x+=o;for(const f of fish)for(const p of f.p)p.x+=o;for(const s of striders)for(const f of s.f){f.x+=o;f.sx+=o}for(const f of folk)f.hx+=o;nlShift(o);wfShift(o);tlShift(o);fnShift(o);chestMemo.clear();chests=[]};

/* ---------- weather and light ---------- */
let wxs=0,wxk='';
const weatherNow=()=>{if(!cfg.weather||dn)return{k:''};const b=biomeAt(hero.x,hero.y),n=noise(time/70+hero.x/2600,hero.y/2600,501);return b===3||b===7?{k:n>.06?'snow':''}:b===4?{k:n>.28?'dust':''}:{k:n>(b===5?.14:b===2||b===6?.38:.26)?'rain':''}};
const darkness=()=>{if(dn)return lrDark(DNK[dn.th].dark);const h=hourNow();return h<4.5||h>=20?1:h<7?1-(h-4.5)/2.5:h>=17.5?(h-17.5)/2.5:0};
const GLOW=(()=>{const[c,g]=cv(96,96),r=g.createRadialGradient(48,48,2,48,48,48);r.addColorStop(0,'rgba(255,196,110,.62)');r.addColorStop(.45,'rgba(255,160,80,.22)');r.addColorStop(1,'rgba(255,150,70,0)');g.fillStyle=r;g.fillRect(0,0,96,96);return c})();
const label=(t,x,y,s,c)=>{ctx.font=`700 ${round(s*K/3*1.38)}px "Pixelify Sans",ui-monospace,monospace`;ctx.textAlign='center';ctx.lineJoin='round';ctx.lineWidth=max(3,K*1.1);ctx.strokeStyle='#231c3a';ctx.fillStyle=c;ctx.strokeText(t,X(x),Y(y));ctx.fillText(t,X(x),Y(y))};
const overlay=()=>{const d=darkness();if(d>0)dkLight(d);
  const w=weatherNow().k;if(w&&!hero.fly)wxk=w;wxs+=((w?1:0)-wxs)*ease(.7,lastDt);if(wxs>.03){const n=round((wxk==='rain'?90:60)*wxs*(VW*VH/36000));ctx.fillStyle=wxk==='rain'?'#dff4ff':wxk==='snow'?'#ffffff':'#ffe7b8';ctx.globalAlpha=wxk==='rain'?.5:.75;for(let i=0;i<n;i++){const a=H(i,1,601),b=H(i,2,601),v=.7+a*.6;let x,y;if(wxk==='rain'){x=a*VW*1.4+time*-46*v-OX;y=b*VH+time*250*v-OY;ctx.fillRect(round(mod(x,VW)*K),round(mod(y,VH)*K),K,K*5)}else if(wxk==='snow'){x=a*VW+sin(time*v+i)*7+time*8*cfg.wind-OX;y=b*VH+time*22*v-OY;ctx.fillRect(round(mod(x,VW)*K),round(mod(y,VH)*K),a>.7?K*2:K,a>.7?K*2:K)}else{x=a*VW+time*130*v-OX;y=b*VH+sin(time+i)*6-OY;ctx.fillRect(round(mod(x,VW)*K),round(mod(y,VH)*K),K*4,K)}}ctx.globalAlpha=1}
  if(auroraOn()&&!sky)drawAurora();
  fnOver();dkEyes();
  // names, levels and health stay readable above the light
  for(const t of townsNear(cam.x,cam.y,VH*.6+120))label(t.name,t.x,t.y-(t.cap||t.size>5?38:20),11,'#fff6e0');
  for(const s of foes)if(s.hp>0&&!s.gone&&dkSeen(s)){const y=s.y-s.z-dpH(s.m)*(1+max(0,s.sq))-3,near=hypot(s.x-hero.x,s.y-hero.y)<92,slim=s.kin&&!s.fake&&!s.prop;if(slim){tpBar(s.x,y,14,s.hp/s.mhp,s.hp/s.mhp<.4?'#ffc14d':'#ff7a59');continue}label((near?s.m.name+' ':'')+'Lv '+s.lv,s.x,y-(s.mad?5:0),9,DANGER(s.lv));if(s.mad){const w=26;ctx.fillStyle='#231c3a';ctx.fillRect(X(s.x-w/2-1),Y(y-3),(w+2)*K,4*K);ctx.fillStyle=s.hp/s.mhp<.4?'#ffc14d':'#ff7a59';ctx.fillRect(X(s.x-w/2),Y(y-2),max(1,round(w*s.hp/s.mhp))*K,2*K);const bk=s.broke>0,p=bk?s.broke/(s.bmax||STAG.open):clamp(s.sh/(s.shm||maxShield(s.m)),0,1);ctx.fillStyle='#231c3a';ctx.fillRect(X(s.x-w/2-1),Y(y+1),(w+2)*K,3*K);if(p>0){ctx.fillStyle=bk?(cfg.calm||floor(time*8)%2?'#ffe27a':'#fff6e0'):time-(s.shT??-9)<.09?'#ffffff':'#6fd0ff';ctx.fillRect(X(s.x-w/2),Y(y+1),max(1,round(w*p))*K,2*K)}}}
  tpBars();nlOver();
  for(const f of folk)if(!f.vil&&!f.tl&&hypot(f.x-hero.x,f.y-hero.y)<90)label(f.name,f.x,f.y-16,9,'#c9f2ff');
  wfOver();tlOver();cbDraw();
  const g=goal();if(g&&g.d>70){const a=atan2(g.dy,g.dx),rx=VW/2-22,ry=VH/2-(VH>VW?92:46),q=min(rx/max(.001,abs(cos(a))),ry/max(.001,abs(sin(a))),g.d),x=OX+VW/2+cos(a)*q,y=OY+VH/2+sin(a)*q;for(const[s,c]of[[5,'#231c3a'],[3,'#ff7a59']])for(let i=0;i<9;i++)for(const u of[-1,1])dot(x-cos(a)*i-sin(a)*i*u*.8-s/2,y-sin(a)*i+cos(a)*i*u*.8-s/2,s,c)}};
const drawFx=(f,q)=>{drawSkillFx(f,q);if(f.k==='num')label(f.n,f.x,f.y-sin(min(1,q*1.6)*Math.PI/2)*10,14,f.c||'#fff6e0');
  if(f.k==='star'){const L=(f.big?22:14)*(1-q*q),W=max(1,(f.big?3:2)*(1-q));for(const[a,l]of[[f.a,1],[f.a+Math.PI/2,.62],[f.a+.7,.45]]){const c=cos(a),s=sin(a);for(const[w,col,m]of[[W+1.4,f.c,1],[W,'#ffffff',.8]])for(let i=-L*l*m;i<=L*l*m;i++){const t=w*(1-abs(i)/(L*l*m+.1));if(t>.25)dot(f.x+c*i-t/2,f.y+s*i-t/2,max(1,round(t)),col)}}}
  if(f.k==='ringfx'){ctx.globalAlpha=1-q;oval(f.x,f.y,8+q*22,3.4+q*9.5,'#fff6e0',q<.5?2:1,round(60+q*70));oval(f.x,f.y,6+q*17,2.6+q*7.3,f.c,1,60);ctx.globalAlpha=1}
  if(f.k==='crack'){ctx.globalAlpha=(1-q)*.75;for(let i=0;i<7;i++){let x=f.x,y=f.y,a=i/7*TAU+H(i,f.s,711);for(let j=0;j<7*min(1,q*5+.3);j++){a+=(H(i*9+j,f.s,712)-.5)*1.1;x+=cos(a)*1.8;y+=sin(a)*.85;dot(x,y,j<3?2:1,'#4a2f2b')}}ctx.globalAlpha=1}
  if(f.k==='seal')slDraw(f);if(f.k==='dnfade')dnFade(f,q)};
const lifeList=list=>{hdList(list);lnList(list);for(const q of shots)list.push({y:q.y,d:()=>drawShot(q)});if(dn&&dn.gifts)for(const q of dn.gifts)list.push({y:q.y,d:()=>lrGiftDraw(q)});for(const s of foes)if(!s.gone)list.push({y:s.y,d:()=>drawFoe(s)});if(!hero.fly&&!hero.boat)for(const o of[...mates,...tpPals])list.push({y:o.y-.2,d:()=>drawMate(o)});nlList(list);wfList(list);tlList(list);fnList(list);for(const f of folk)list.push({y:f.y-(f.dead?4:0),d:()=>f.vil?nlDraw(f):peAt(f,()=>{shade(SH.s,f.x,f.y,.3);compose(f);spr(hc,f.x-24,f.y-40)})});for(const c of chests)list.push({y:c.y,d:()=>hdChest(c)})};
const lifeStep=dt=>{const h=hero;if(!h.fly&&!h.boat){const l=trail[trail.length-1];if(!l||hypot(l.x-h.x,l.y-h.y)>3){if(l)G.walk+=min(4,hypot(l.x-h.x,l.y-h.y))/T;trail.push({x:h.x,y:h.y});if(trail.length>60)trail.shift()}mates.forEach((o,i)=>mateStep(o,i,dt))}
  for(const f of folk)folkStep(f,dt);nlTick(dt);if(time-hurtAt>4&&G.hp<maxHp())G.hp=min(maxHp(),G.hp+maxHp()*dt*(here&&here.d<here.t.rad?.25:.04));for(const c of chests)if(!c.open&&!h.fly&&hypot(c.x-h.x,c.y-h.y)<13)openChest(c);lnTouch();
  for(const f of[...fx])if(f.k==='seal')slStep(f,dt)};

/* ---------- on-screen controls ---------- */
let ctxKind='',ctxObj=null;
const doSeal=s=>slThrow(s);
const context=()=>{let k='',o=null;if(!hero.fly){let bd=95;for(const s of foes)if(s.mad&&!s.gone&&s.hp>0&&s.hp/s.mhp<.45&&!pwNoSeal(s)){const d=min(hypot(s.x-hero.x,s.y-hero.y),hypot(s.x-tmEye().x,s.y-tmEye().y));if(d<bd){bd=d;k='Seal';o=s}}
    if(!o&&hail.venom>0&&hdLeft()>0){k='Cure '+hdLeft();o={kind:'cure'}}
    if(!o&&G.hp<maxHp()*.38&&G.hp>0&&mkHas('red')&&time>=mkRest){k='Drink '+mkHas('red');o={kind:'drink'}}
    if(!o){const f=folk.find(f=>!f.dead&&!f.home&&!f.foe&&hypot(f.x-hero.x,f.y-hero.y)<(f.vil?nlTalkTo===f?28:19:30));if(f){k='Talk';o=f}else if(siteHere&&SITE[siteHere.kind][1]&&hypot(siteHere.x-hero.x,siteHere.y-hero.y)<46){k=SITE[siteHere.kind][1];o=siteHere}else if(o=adWaits())k='Talk'}} // a fight comes before a chat
  ctxObj=o;const t=k==='Seal'?slText(o):k;if(t!==ctxKind){ctxKind=t;$('ctx').hidden=!k;$('ctx').textContent=t}};
const ui=()=>{$('fly').hidden=!!dn;$('fly').textContent=hero.fly?'Land':'Fly';for(const i of['strike','roll','s0','s1','s2','s3'])$(i).hidden=hero.fly;$('fly').setAttribute('aria-pressed',hero.fly);if(hero.fly)$('ctx').hidden=true,ctxKind=''};
grSet();showWeapon();
press('ctx',()=>{const o=ctxObj;if(!o)return;if(o.kind==='cure')hdCure();else if(o.kind==='drink')mkUse('red');else if(ctxKind==='Talk')talk(o);else if(o.kind)siteUse(o);else doSeal(o)});
press('fly',()=>{if(!hero.fly&&!MONS.pegasus)return;takeOff(!hero.fly);if(!hero.fly){hero.boat=height(hero.x,hero.y)<cfg.sea-WADE}});
addEventListener('keydown',e=>{if(typing(e)||e.repeat)return;if(e.key==='f')takeOff(!hero.fly);if(e.key==='q'&&ctxObj){ctxKind==='Talk'?talk(ctxObj):ctxObj.kind?siteUse(ctxObj):doSeal(ctxObj)}});
const talk=o=>{$('talkMoreBox').textContent='';if(o.vil&&!o.f?.name){peTalk(o);return}adTalk(o)};

/* ---------- panels ---------- */
const SHEETS=['mapSheet','cardSheet','heroSheet','setSheet','talkSheet','skillSheet'];
const closeSheets=()=>{document.body.style.removeProperty('--say');for(const s of SHEETS)$(s).hidden=true;$('acts').hidden=stick.hidden=false};
const open=id=>{const was=!$(id).hidden;closeSheets();if(was)return;$(id).hidden=false;if(!$('toast').hidden)document.body.style.setProperty('--say',$('toast').offsetHeight+'px');$(id).scrollTop=0;$('acts').hidden=stick.hidden=true;closeBubbles();atkHeld=atkRing=false;letGo();if(id==='mapSheet'){mv=null;drawMap();showPick()}if(id==='cardSheet')cardList();if(id==='heroSheet')heroPanel();if(id==='skillSheet'){pickCls=subPick='';freshTree=true;skillPanel()}};
for(const[b,s]of[['bMap','mapSheet'],['bCards','cardSheet'],['bHero','heroSheet'],['bSet','setSheet'],['bSkills','skillSheet']])$(b).onclick=()=>open(s);
for(const b of document.querySelectorAll('[data-close]'))b.onclick=closeSheets;
const E=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
const face2=(m,size,shiny)=>{const c=E('canvas'),[x,y,w,h]=m.box;const S=max(64,w,h);c.width=c.height=S;const g=c.getContext('2d');g.imageSmoothingEnabled=false;if(shiny)g.drawImage(hueCopy(m)[0],(S-w)>>1,S-h);else g.drawImage(AT,x,y,w,h,(S-w)>>1,S-h,w,h);c.style.width=c.style.height=size+'px';return c};
const cardList=()=>{const box=$('cardGrid'),ids=Object.keys(G.cards).filter(i=>MONS[i]).sort((a,b)=>MONS[b].tier-MONS[a].tier||(MONS[a].name<MONS[b].name?-1:1));$('cardCount').textContent=ids.length+' of '+MON.length+' kinds sealed';$('cardInfo').hidden=true;box.textContent='';if(!ids.length){box.append(E('p','','No cards yet. Weaken a monster, then tap Seal when the button appears.'));return}
  let tier=0,box0=box;for(const id of ids){const m=MONS[id],b=E('button','card t'+m.tier);if(m.tier!==tier){tier=m.tier;const[w,x]=bgFold('cards '+tier,TIER[tier],true,ids.filter(i=>MONS[i].tier===tier).length+'');w.className='fold cth';x.classList.add('cardgrid');box.append(w);box0=x}slTile(b,id);b.onclick=()=>cardInfo(m);box0.append(b)}};
const cardInfo=m=>slInfo(m);
const heroPanel=()=>{const b=$('heroBox');b.textContent='';b.append(lkCard());const st=(k,v)=>{const d=E('div','stat');d.append(E('span','',k),E('b','',v));return d};const g=E('div','stats');g.append(st('Class',G.cls?CLASSES[G.cls].name+', '+RANKS[myRank()]:'None yet'),st('Subclass',G.cls&&mySub()&&TREEF.sub?CLASSES[mySub()].name:'None'),st('Level',LV),st('Next level',(need(LV)-G.xp)+' XP'),st('HP',ceil2(G.hp)+' / '+maxHp()),st('Mana',floor(G.mp)+' / '+maxMp()),st('Stamina',floor(G.st)+' / '+maxSt()),st('Lumens',G.lum),st('Cooldowns','−'+round(min(.4,M('cdr'))*100)+'%'),st('Towns visited',Object.keys(G.seen).length),st('Trips finished',G.trips),st('Monsters beaten',G.wins),st('Chests opened',G.opened),st('Places found',G.found));const lg=lrList();if(lg)g.append(st('Gifts of this dream',lg));tlPanel(b);lnPanel(b);bdPanel(b);const part=(k,t,d,n)=>{const[w,x]=bgFold('hero '+k,t,d,n);b.append(w);return x};statPanel(part('stats','Stats'));part('info','About your hero',false).append(g);const tr=part('train','Training',false);
  for(const[k,n,t]of[['blade','Might','Weapons deal 8% more'],['charm','Charm','Spells deal 8% more']]){const cost=round(60*(G[k]+1)**1.7*(1-min(.5,M('refine')))),r=E('div','up'),l=E('div');l.append(E('b','',n+' +'+G[k]),E('small','',t+' per level'));const q=E('button',G.lum>=cost?'go':'','Refine, '+cost+' Lumens');q.disabled=G.lum<cost;q.onclick=()=>{G.lum-=cost;G[k]++;save();heroPanel()};r.append(l,q);tr.append(r)}
  const pt=part('party','Party');pt.append(E('p','','Monsters '+tmHas('c')+' of '+tmMax().c+', adventurers '+tmHas('f')+' of '+tmMax().f+'.'));if(!G.team.length)pt.append(E('p','','You travel alone. Talk to adventurers in towns, or call a sealed card.'));G.team.forEach((t,i)=>{const r=E('div','up'),l=E('div'),m=t.k==='c'?MONS[t.id]:FOLKS[t.id];l.append(E('b','',t.k==='c'?m.name:adName(t.id)),E('small','',t.k==='c'?TIER[m.tier]+' monster card, Lv '+slCard(t.id).lv+', rank '+slCard(t.id).rank+', HP '+ceil2(max(0,mates[i]?.hp||0))+' / '+tpFull(t.id):PERSONA_NAME[m.persona]+' '+m.job));const q=E('button','','Send home');q.onclick=()=>{G.team.splice(i,1);buildMates();save();heroPanel()};r.append(l);if(t.k==='f'){const u=E('button','','Talk');u.setAttribute('aria-label','Talk to '+adName(t.id));u.onclick=()=>{closeSheets();talk(adWho(t.id))};r.append(u)}r.append(q);pt.append(r)})};
const ceil2=Math.ceil;

/* world map: drag to look around, tap to choose a stop */
const mapC=$('map'),mctx=mapC.getContext('2d');let mv=null,pick=null;const ZOOMS=[8,4,2,1,.5,.25,.12,.06,.03,.015];
/* Paints land, climate and shores for a view that starts at world position x0, y0 with z art pixels per canvas pixel. rough: quick, for flying. */
const paintEarth=(g,w,h,x0,y0,z,rough)=>{let ns=0;const im=g.createImageData(w,h),D=im.data;for(let y=0;y<h;y++){const wy=y0+(y+.5)*z,iy=floor(wy/CELL);for(let x=0;x<w;x++){const wx=x0+(x+.5)*z,o=(y*w+x)*4;let c=SEA[3];if(iy>=0&&iy<RH){const jx=wx+(z<900?(ns=noise(wx/3600,wy/3600,15))*2600:0),jy=clamp(wy+(z<900?ns*1900:0),0,WH-1),p=floor(jy/CELL)*RW+mod(floor(jx/CELL),RW),s=rough?bil(RS,wx,wy)/255*12-6:RS[p]/255*12-6;c=rough&&s<0?SEA[s>-.8?1:s>-5?2:3]:RM[p]>120?BIOMES[RB[p]].face[1]:BIOMES[RB[p]].g[1]}D[o]=c[0];D[o+1]=c[1];D[o+2]=c[2];D[o+3]=255}}
  if(rough){g.putImageData(im,0,0);return}const[lc,lg]=cv(w,h);lg.putImageData(im,0,0);const x1=x0+w*z,y1=y0+h*z;g.fillStyle='#3594ab';g.fillRect(0,0,w,h);shorePath(g,x0,y0,x1,y1,z,.7);g.lineJoin='round';g.lineWidth=3;g.strokeStyle='#5cc0bd';g.stroke();g.save();g.clip('evenodd');g.drawImage(lc,0,0);g.restore();
  if(z<3500){linePath(g,0,z<150?12:z<700?6:3,x0,y0,x1,y1,z);g.lineWidth=z<100?2:1;g.strokeStyle='#43a9b3';g.stroke()}if(z<420){linePath(g,1,z<150?12:4,x0,y0,x1,y1,z);g.lineWidth=z<100?1.6:.8;g.strokeStyle='#8a5f35';g.stroke()}};
const mapMe=()=>dn?dn.back:[hero.x,hero.y];
const drawMap=()=>{const d=min(3,window.devicePixelRatio||1),cw=max(280,mapC.clientWidth),ch=round(min(cw*.62,innerHeight*.34));mapC.width=round(cw*d);mapC.height=round(ch*d);mapC.style.height=ch+'px';const earth=cfg.mode==='earth',U=earth?CELL:48;mv??={x:mapMe()[0]/U,y:mapMe()[1]/U,z:earth?5:4};const z=ZOOMS[mv.z]/2,w=ceil2(cw/2),h=ceil2(ch/2),[c,g]=cv(w,h),pk=peakAt(),cz=z*2;
  if(earth){mv.y=clamp(mv.y,min(RH/2,h*cz/2),max(RH/2,RH-h*cz/2));paintEarth(g,w,h,(mv.x-w/2*cz)*CELL,(mv.y-h/2*cz)*CELL,cz*CELL)}
  else{const im=g.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const wx=(mv.x+(x-w/2)*cz)*48,wy=(mv.y+(y-h/2)*cz)*48,e=height(wx,wy),b=BIOMES[biomeAt(wx,wy)],c=e<cfg.sea?SEA[clamp(floor((cfg.sea-e)/.07),0,3)]:e>pk?b.face[1]:b.g[1],o=(y*w+x)*4;im.data[o]=c[0];im.data[o+1]=c[1];im.data[o+2]=c[2];im.data[o+3]=255}g.putImageData(im,0,0)}
  mctx.imageSmoothingEnabled=false;mctx.drawImage(c,0,0,w*2*d,h*2*d);const at=(x,y)=>{let dx=x/U-mv.x;if(earth)dx-=round(dx/RW)*RW;return[(cw/2+dx/cz*2)*d,(ch/2+(y/U-mv.y)/cz*2)*d]};
  // cities on the closer views: their ground, the wall and the avenues
  if(earth&&cz*CELL<700)for(const p of PLACES){if(p.size<3)continue;const[x,y]=at(p.x??xOf(p.lon),p.y??yOf(p.lat)),k=2*d/(cz*CELL),R=p.rad*k;if(x<-R||y<-R||x>mapC.width+R||y>mapC.height+R||R<2*d)continue;mctx.fillStyle='#d8c7a4';mctx.beginPath();mctx.ellipse(x,y,R,R/1.12,0,0,TAU);mctx.fill();if(R<14*d)continue;if(mdPlanned(p)){settle(p);const D=p.rad/R;mctx.strokeStyle='#b39a70';for(const s of mdPlan(p).seg){if(s[5]>3)continue;mctx.lineWidth=(s[5]===2?1.6:.8)*d;mctx.beginPath();mctx.moveTo(x+s[0]/D,y+s[1]/D);mctx.lineTo(x+s[2]/D,y+s[3]/D);mctx.stroke()}continue}if(!isBig(p))continue;const P=cityPlan(settle(p));mctx.strokeStyle='#b39a70';mctx.lineWidth=1.6*d;mctx.beginPath();mctx.moveTo(x-R,y);mctx.lineTo(x+R,y);mctx.moveTo(x,y-R/1.12);mctx.lineTo(x,y+R/1.12);mctx.stroke();mctx.beginPath();mctx.ellipse(x,y,P.R2*k,P.R2*k/1.12,0,0,TAU);mctx.stroke();mctx.fillStyle='#c9b388';mctx.strokeStyle='#5f5663';mctx.lineWidth=2*d;mctx.beginPath();mctx.ellipse(x,y,P.R1*k,P.R1*k/1.12,0,0,TAU);mctx.fill();mctx.stroke()}
  mctx.textAlign='center';mctx.lineJoin='round';const boxes=[],names=[];mapHits=[];if(earth)for(const p of PLACES){const[x,y]=at(p.x??xOf(p.lon),p.y??yOf(p.lat));if(x<8||y<14*d||x>mapC.width-8||y>mapC.height-6)continue;const fs=13*d,wd=p.name.length*fs*.55,b=[x-wd/2,y-fs*1.5,x+wd/2,y+4*d];const clash=boxes.some(q=>b[0]<q[2]&&b[2]>q[0]&&b[1]<q[3]&&b[3]>q[1]);if(clash||boxes.length>16){if(cz<=.5){mctx.fillStyle='#fff6e0';mctx.fillRect(x-1.5*d,y-1.5*d,3*d,3*d);mapHits.push([x/d,y/d,p])}continue}
      if(b[0]<0||b[2]>mapC.width)continue;boxes.push(b);names.push([p,x,y,fs]);mapHits.push([x/d,y/d,p])}
  for(const[p,x,y,fs]of names){mctx.fillStyle='#231c3a';mctx.fillRect(x-3*d,y-3*d,6*d,6*d);mctx.fillStyle=p.cap?'#ffd25e':'#fff6e0';mctx.fillRect(x-2*d,y-2*d,4*d,4*d);mctx.font=`600 ${fs}px "DM Sans",system-ui,sans-serif`;mctx.lineWidth=3.5*d;mctx.strokeStyle='#231c3a';mctx.strokeText(p.name,x,y-6*d);mctx.fillStyle='#fff6e0';mctx.fillText(p.name,x,y-6*d)}
  const mark=(x,y,c,r)=>{const[a,b]=at(x,y);mctx.fillStyle='#231c3a';mctx.fillRect(a-(r+2)*d,b-(r+2)*d,(r*2+4)*d,(r*2+4)*d);mctx.fillStyle='#fff6e0';mctx.fillRect(a-(r+1)*d,b-(r+1)*d,(r*2+2)*d,(r*2+2)*d);mctx.fillStyle=c;mctx.fillRect(a-r*d,b-r*d,r*2*d,r*2*d)};if(G.stop&&earth)mark(G.stop.x,G.stop.y,'#7b5bd6',4);if(pick&&earth)mark(pick.x,pick.y,'#ff7a59',4);mark(...mapMe(),'#d9301f',4);mapScale=cz/2};
let mapHits=[],mapScale=1,drag=null;
mapC.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,mx:mv.x,my:mv.y,far:false};try{mapC.setPointerCapture(e.pointerId)}catch{}});
mapC.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(hypot(dx,dy)>7)drag.far=true;if(drag.far){mv.x=drag.mx-dx*mapScale;mv.y=drag.my-dy*mapScale;if(!drag.q)drag.q=requestAnimationFrame(()=>{drawMap();if(drag)drag.q=0})}});
mapC.addEventListener('pointercancel',()=>drag=null);
mapC.addEventListener('pointerup',e=>{if(!drag)return;const far=drag.far;drag=null;if(far)return;const r=mapC.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;let b=null,bd=22;for(const[a,c,p]of mapHits){const d=hypot(a-x,c-y);if(d<bd){bd=d;b=p}}const U=cfg.mode==='earth'?CELL:48,wx=(mv.x+(x-r.width/2)*mapScale)*U,wy=(mv.y+(y-r.height/2)*mapScale)*U;choosePlace(b||{name:cfg.mode==='earth'?coord(wx,wy):'this spot',wx,wy})});
const coord=(x,y)=>{const a=latOf(y),o=lonOf(x);return abs(a).toFixed(1)+'° '+(a<0?'S':'N')+', '+abs(o).toFixed(1)+'° '+(o<0?'W':'E')};
const choosePlace=p=>{if(p.lat!==undefined){settle(p);pick={name:p.name,sub:p.country,x:p.x,y:p.y+30}}else pick={name:p.name,sub:'',x:p.wx,y:p.wy};drawMap();showPick()};
const showPick=()=>{const b=$('pickBox');b.hidden=!pick;if(!pick)return;$('pickName').textContent=pick.name+(pick.sub?', '+pick.sub:'');const earth=cfg.mode==='earth',rl=earth&&latOf(pick.y)<=-60&&LV<60;$('pickKm').textContent=earth?round(kmTo(hero.y,hero.x,latOf(pick.y),lonOf(pick.x))).toLocaleString('en')+' km away.'+(rl?' The Monster Realm: monsters here are Lv 60 and higher. You are Lv '+LV+'.':''):'';$('pickFly').hidden=!earth;$('pickWalk').hidden=!earth};
$('pickFly').onclick=()=>{G.stop={name:pick.name,x:pick.x,y:pick.y};pick=null;startTrip()};
$('pickWalk').onclick=()=>{G.stop={name:pick.name,x:pick.x,y:pick.y};pick=null;closeSheets();say('Destination set: '+G.stop.name+'. Follow the arrow.',3400);save()};
$('pickGo').onclick=()=>{const p=pick;pick=null;closeSheets();arrive(p.x,p.y);say('You arrive at '+p.name+'.')};
$('zIn').onclick=()=>{mv.z=min(cfg.mode==='earth'?ZOOMS.length-1:5,mv.z+1);drawMap()};$('zOut').onclick=()=>{mv.z=max(cfg.mode==='earth'?0:2,mv.z-1);drawMap()};$('zMe').onclick=()=>{{const U=cfg.mode==='earth'?CELL:48;mv.x=mapMe()[0]/U;mv.y=mapMe()[1]/U}drawMap()};
const plain=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
$('find').oninput=()=>{const q=plain($('find').value.trim()),b=$('found');b.textContent='';if(q.length<2)return;const a=[];for(const p of PLACES){const n=plain(p.name),i=n.startsWith(q)?0:n.includes(q)?1:plain(p.country).startsWith(q)?2:9;if(i<9)a.push([i,p])}a.sort((x,y)=>x[0]-y[0]||y[1].size-x[1].size);if(!a.length)b.append(E('p','','No place by that name on this map. Try a bigger city nearby.'));for(const[,p]of a.slice(0,6)){const k=E('button','',p.name+', '+p.country);k.onclick=()=>{$('find').value='';b.textContent='';mv={x:xOf(p.lon)/CELL,y:yOf(p.lat)/CELL,z:max(mv.z,3)};choosePlace(p)};b.append(k)}};

/* settings */
const sliders=(box,g,done)=>{$(box).innerHTML=Object.entries(g).map(([k,a])=>`<label class="sl"><span>${a[0]}</span><output id="o-${k}"></output><input type="range" id="${k}" min="${a[1]}" max="${a[2]}" step="${a[3]}"></label>`).join('');for(const k in g)$(k).oninput=()=>{cfg[k]=+$(k).value;show(g);done?.();save()};show(g)};
const show=g=>{for(const k in g){$(k).value=cfg[k];$('o-'+k).textContent=(+cfg[k].toFixed(2))+g[k][5]}};
let mapTimer=0;const rebuild=()=>{for(const p of PLACES){delete p.x;delete p.y}chunks.clear();work.clear();frame=0;if(blocked(hero.x,hero.y,4,1))place(hero.x,hero.y);stock();save()};
sliders('feelSl',FEEL);sliders('worldSl',WORLD,()=>{clearTimeout(mapTimer);mapTimer=setTimeout(rebuild,150)});
$('reset').onclick=()=>{for(const g of[FEEL,WORLD]){for(const k in g)cfg[k]=g[k][4];show(g)}rebuild()};
for(const k of['fps30','calm','weather','chat']){$(k).checked=cfg[k];$(k).onchange=()=>{cfg[k]=$(k).checked;save()}}
const seg=(name,f)=>{const bs=[...document.querySelectorAll(`[data-${name}]`)],sync=()=>bs.forEach(b=>b.setAttribute('aria-pressed',cfg[name]===b.dataset[name]));for(const b of bs)b.onclick=()=>{if(cfg[name]===b.dataset[name])return;cfg[name]=b.dataset[name];sync();f()};sync()};
seg('time',()=>{for(const k in poolMemo)delete poolMemo[k];stock();save()});
seg('mode',()=>{$('seedRow').hidden=cfg.mode==='earth';hero.fly=false;auto=false;ui();S0=hashStr(cfg.mode==='earth'?'terra':cfg.seed);for(const p of PLACES){delete p.x;delete p.y}if(cfg.mode==='earth')arrive(...HOMEXY());else{chunks.clear();work.clear();arrive(0,0)}chunks.clear();work.clear();frame=0;stock();closeSheets()});
const HOMEXY=()=>{const p=settle(PLACES.find(p=>p.name==='Manila')||PLACES[0]);return[p.x,p.y+30]};
const place=(x,y)=>{for(let r=0;r<4000;r+=10){const n=max(1,floor(r/8));for(let i=0;i<n;i++){const a=i/n*TAU,px=round(x+cos(a)*r),py=round(y+sin(a)*r);if(height(px,py)>cfg.sea-.05&&!blocked(px,py,6)&&!blocked(px,py+10,6)){hero.x=px;hero.y=py;hero.vx=hero.vy=hero.kx=hero.ky=0;hero.act=null;cam.x=px;cam.y=py-6;scarf=[];trail=[];return true}}}hero.x=x;hero.y=y;cam.x=x;cam.y=y;scarf=[];trail=[];return false};
const W1=['amber','misty','quiet','salt','clover','silver','ember','hollow','lantern','wild'],W2=['harbor','fen','ridge','isle','grove','reach','shoal','vale','moor','brook'];
const loadSeed=s=>{cfg.seed=s;S0=hashStr(s);chunks.clear();work.clear();$('seed').value=s;arrive(0,0)};
$('newSeed').onclick=()=>loadSeed(W1[random()*10|0]+'-'+W2[random()*10|0]+'-'+(random()*900+100|0));$('goSeed').onclick=()=>loadSeed($('seed').value.trim()||'windmere');$('seed').onkeydown=e=>{if(e.key==='Enter')$('goSeed').click()};
$('seed').value=cfg.seed;$('seedRow').hidden=cfg.mode==='earth';

/* ---------- one loop ---------- */
let last=0,tick=0,raf=0,wasRealm=false;
const slow=()=>{populate();dkSlow();tlSlow();nlSlow();cbSlow();lnSlow();here=nearTown(hero.x,hero.y,200);const e=height(hero.x,hero.y),earth=cfg.mode==='earth',rl=inRealm(hero.y);
  let n=dn?dnTitle():hero.fly?'In the sky':hero.boat?'At sea':hero.wade?'Shallows':e<cfg.sea+.05?'Shore':BIOMES[biomeAt(hero.x,hero.y)].name;if(dn);else if(here&&here.e<0)n=here.t.name;else if(rl&&!hero.fly)n='Monster Realm';else if(siteHere&&!siteHere.name&&hypot(siteHere.x-hero.x,siteHere.y-hero.y)<80)n=siteHere.wl?wlName(siteHere):SITE[siteHere.kind][0];else if(overWindmere()){n='Over Windmere';if(!slow.w){slow.w=1;say('Bells ring under these waves. Windmere, the drowned land, lies below.',4200)}}$('biome').textContent=n;
  const g=goal(),wh=$('where');wh.textContent=g?G.stop.name+', '+round(kmTo(hero.y,hero.x,latOf(g.y),lonOf(g.x))).toLocaleString('en')+' km':here&&here.e<0&&!hero.fly?districtAt(here.t,hero.x,hero.y):dn?'Floor '+dn.fl+' of '+dn.of+(dn.deep?', depth '+(dn.deep+1):''):siteHere?.name&&hypot(siteHere.x-hero.x,siteHere.y-hero.y)<130?siteHere.name:earth?coord(hero.x,hero.y):'Seed: '+cfg.seed;wh.style.fontSize=wh.textContent.length>13?wh.textContent.length>17?wh.textContent.length>23?'12px':'14px':'16px':'';
  $('lv').textContent='Lv '+LV;$('hpb').style.width=clamp(G.hp/maxHp()*100,0,100)+'%';$('xpb').style.width=clamp((G.xp-(LV>1?need(LV-1):0))/(need(LV)-(LV>1?need(LV-1):0))*100,0,100)+'%';
  if(here&&here.d<here.t.rad&&!hero.fly&&!G.seen[here.t.i]){G.seen[here.t.i]=1;gain(xpPart(.35),20+LV*2);say('Welcome to '+here.t.name+', '+here.t.country+'. First visit: '+(20+LV*2)+' Lumens.',3400)}
  if(g&&!hero.fly&&g.d<110){const s=G.stop;G.stop=null;G.trips++;say('You arrive at '+s.name+'.');save()}
  if(rl&&!wasRealm&&!hero.fly)say('You cross the Rime Line into Terra Incognita, the Monster Realm. Monsters are Lv 60 and higher; rewards are tripled.',5000);wasRealm=rl&&!hero.fly;siteSlow();mtSlow();tmFit();context();showTarget();showCd();paintPower()};
const loop=now=>{raf=requestAnimationFrame(loop);if(cfg.fps30&&now-last<31)return;const dt=min(.05,max(0,(now-last)/1000));last=now;lastDt=dt;if(dt)step(dt);if((tick+=dt)>.2){tick=0;slow()}draw()};
const run=()=>{cancelAnimationFrame(raf);last=performance.now();raf=requestAnimationFrame(loop)};
const loadImg=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error('image'));i.src=u});
const pixels=i=>{const[c,g]=cv(i.width,i.height);g.drawImage(i,0,0);return g.getImageData(0,0,i.width,i.height).data};
const boot=async()=>{
  const[e,m]=await Promise.all([ART.earth,BIART].map(loadImg)),geoReady=geoLoad(),N=RW*RH;RS=new Uint8Array(N);RM=new Uint8Array(N);RB=new Uint8Array(N);
  let d=pixels(e);for(let i=0,j=0;i<N;i++,j+=4){RS[i]=d[j];RM[i]=d[j+1];RB[i]=min(7,(d[j+2]+8)>>5)}await geoReady;
  biSet();AW=m.width;const mk=()=>cv(m.width,m.height);let g;[AT,g]=mk();g.drawImage(m,0,0);[ATF,g]=mk();g.translate(AW,0);g.scale(-1,1);g.drawImage(m,0,0);ATW=[AT,ATF].map(s=>{const[c,g]=mk();g.drawImage(s,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);return c});
  S0=hashStr(cfg.mode==='earth'?'terra':cfg.seed);size();const[hx,hy]=cfg.mode==='earth'?HOMEXY():[0,0];{let x=cfg.x??hx,y=cfg.y??hy;if(oldMap&&blocked(x,y,8,1)||oldMap&&height(x,y)<cfg.sea-WADE){const t=nearTown(x,y,90000)?.t;[x,y]=t?[t.x,t.y+30]:[hx,hy]}if(!saved.G&&cfg.mode==='earth'){[x,y]=drifterStart(nearTown(hx,hy,900)?.t||PLACES[0]);setTimeout(()=>say('You wake on a beach as a town bell rings. You remember nothing. A Mark glows on your hand.',7000),300)}if(blocked(x,y,5,1))for(let r=8,ok=false;r<500&&!ok;r+=8)for(let i=0;i<20;i++){const u=x+cos(i/20*TAU)*r,v=y+sin(i/20*TAU)*r;if(!blocked(u,v,5,1)){x=u;y=v;ok=true;break}}/* the ground may have changed since the save */arrive(x,y)}for(const k in G.tree)if(!CLASSES[k])delete G.tree[k];if(G.cls&&!CLASSES[G.cls])G.cls='';readTree();if(!(G.hp>0))G.hp=maxHp();if(!(G.mp>=0))G.mp=maxMp();if(!G.toil.every?.(n=>n>=0)||G.toil.length!==2)G.toil=[0,0];if(!(G.st>=0))G.st=maxSt();mgClean();readTree();lnClean(!saved.G?.learnt&&!!saved.G);phRead();fixSlots();learnSkills(true);showDot();$('loading').hidden=true;ui();slow();
  document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(raf);letGo();save()}else run()});addEventListener('resize',()=>{size();if(!$('mapSheet').hidden)drawMap()});setInterval(()=>{if(!document.hidden)save()},4000);window.claude?.hot?.snapshot?.(state);run();if(!G.cls)setTimeout(()=>{if(!G.cls&&SHEETS.every(s=>$(s).hidden)){skillTabTop='tree';open('skillSheet')}},900)};
boot().catch(e=>{console.error(e);$('loading').querySelector('p').textContent='The map could not be loaded. Close this page and open it again.'});
