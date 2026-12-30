'use strict';
/* Commissions of the adventurers' hall (the owner, 30 Dec 2026: gathering, bounties, cleaning, deliveries by land and sea to nearby settlements, ranks D to S+).
   A board of eight in every hall, new every four hours. The hero has a rank of his own in the guild and may take work up to one rank above it. A higher rank means
   stronger and more enemies, longer lists, less time and better pay. Finished work is paid at once; what was gathered is handed over at a hall.
   In the save: G.guild {p: points, l: work taken, d: boards used up [key], n: how much was finished}. The older, smaller jobs of services.js stay on a second page.
   A job: {k kind, r rank 0-5, t town, s seed, n done so far, b waves beaten, left seconds, ...}. Names start with cm. Loaded last. */
const CMR=['D','C','B','A','S','S+'],CMRC=['#9aa39a','#6fb36a','#4c97d8','#b06fe0','#f0a030','#ff6a5c'],CMNEED=[0,6,18,40,80,150],CMPTS=[1,2,4,7,12,20],CMHARD=[.8,1.2,1.8,2.6,3.8,5.5],CMLV=[-1,0,2,4,6,8],CMMAX=3;
/* a job from a damaged save is thrown away */
const cmOk=j=>!!j&&typeof j==='object'&&typeof j.k==='string'&&Object.hasOwn(CMK,j.k)&&j.r>=0&&j.r<=5&&Number.isInteger(j.r)&&Number.isFinite(j.s)&&typeof j.t==='string'&&(j.k!=='gather'||Array.isArray(j.w)&&j.w.every(w=>w&&CRM[w[0]]))&&(j.k!=='beacon'&&j.k!=='clean'||j.c>0&&Array.isArray(j.on));
const cmG=()=>{const g=G.guild&&typeof G.guild==='object'&&!Array.isArray(G.guild)?G.guild:G.guild={};g.p=max(0,floor(g.p)||0);g.n=max(0,floor(g.n)||0);if(!Array.isArray(g.l))g.l=[];if(!g.l.every(cmOk))g.l=g.l.filter(cmOk);if(!Array.isArray(g.d))g.d=[];return g};
const cmRank=()=>{const p=cmG().p;let r=0;while(r<5&&p>=CMNEED[r+1])r++;return r};
const cmKey=t=>t.country+'|'+t.name+'|'+t.i,cmTowns=new Map(),cmTown=k=>{let t=cmTowns.get(k);if(!t){const[c,n,i]=String(k).split('|'),q=PLACES[+i];t=q&&q.country===c&&q.name===n?q:PLACES.find(p=>p.country===c&&p.name===n)||null;if(t)settle(t),cmTowns.set(k,t)}return t};

/* ---------- kinds ---------- w: how often; f: pay against the others; r: ranks it comes in; name and the words of who asks */
const CMK={
 gather:{w:3,f:.8,r:[0,5],n:'Gathering',say:['The healer has run out, and it’s only Monday.','For the dye pots. Please don’t wash anything first.','The cook swears that it’s for soup.','Our own pickers won’t go. They say the bushes moved.']},
 bounty:{w:3,f:1.1,r:[0,5],n:'Bounty',say:['It ate the notice about itself. This is the second one.','Three hunters went. Three hunters walked home, quite fast.','It comes at supper time. Every supper time.','Bring nothing back. We only want it gone.']},
 nest:{w:2,f:1,r:[0,5],n:'Clear a nest',say:['They’ve moved in by the road. They haven’t paid anything.','It started with one. It’s never only one.','The goats won’t walk past it, and goats walk past everything.','Knock first, if you like. It won’t help.']},
 clean:{w:2,f:.6,r:[0,2],n:'Cleaning',say:['There was a festival. It was a very good festival.','The mayor’s mother is coming to visit. Today.','Somebody has to do it. Nobody has said who. Now it’s you.','The street sweeper has gone to be an adventurer. We blame your hall.']},
 land:{w:3,f:.9,r:[0,5],n:'Delivery by road',say:['It isn’t heavy. It’s only awkward.','Please keep it upright. We don’t know why, either.','If it ticks, that’s the clock. If it stops ticking, run.','My sister will be waiting. She’s been waiting since Tuesday.']},
 sea:{w:3,f:1.1,r:[0,5],n:'Delivery by sea',say:['The captain is seasick. Yes, the captain.','Keep it dry. That’s the whole job, really.','Our last boat came back without the crate. And without the boat.','They’ve run out of salt over there. On an island.']},
 guard:{w:2,f:1.1,r:[1,5],n:'Guard a wagon',say:['The wheel’s broken, and it’s getting dark, and I heard something.','Stand next to it and look dangerous. It worked last year.','There’s nothing valuable in it. Stop asking what’s in it.']},
 lost:{w:2,f:.7,r:[0,3],n:'Lost animal',say:['He answers to his name. Not always. Not often.','She’s never been out alone. She’s very small, and very rude.','My daughter won’t eat until he’s home. Please hurry, she’s good at it.']},
 catch:{w:2,f:.9,r:[0,3],n:'Seal one alive',say:['The scholars want to look at one. From a distance, so on a card.','Nobody believes my drawings. Bring me proof.','For the academy. They’ve built a cage, and they’re very proud of it. Use a card.']},
 beacon:{w:2,f:1,r:[0,5],n:'Light the beacons',say:['All of them, before the first one burns down. It’s a tradition. It’s a silly one.','The watch has overslept. Don’t tell the captain.','If you have a horse, this is the day to bring it.']}};
/* what a wanted creature is called */
const CMNA=['Old','Red','One-Eyed','Silent','Hungry','Mad','Laughing','Lame','Twice-Dead','Patient'],CMNB=['Splitjaw','Crowbane','Nightwalker','Bonechewer','Thunderfoot','Lanternbreaker','Doorknocker','Goatthief','Bridgebiter','Bellringer'];
const CMPET=[['cat','cat',['Pepper','Biscuit','Soot','Madame']],['dog','dog',['Button','Barrel','Captain','Noodle']],['goat','goat',['Trouble','Duchess','Clover','Mister Horns']],['hen','hen',['Marigold','The General','Omelette','Penny']]];
const CMFILTH=[['.....','.g.r.','gRggr','GgGRg'],['..w..','.wWw.','.wWWw','wWWWW'],['.bb..','bBBb.','bBoBb','.bBBb'],['..s..','.sSs.','sSSSs','.sss.']],CMFC={g:'#6f8a4a',G:'#4a6236',r:'#c8553f',R:'#8a3a30',w:'#e8dcc4',W:'#b8a888',b:'#9a6a3e',B:'#6e4a2c',o:'#e0b060',s:'#8ad06a',S:'#4e9a3e'};
const cmFilth=[],cmMuck=i=>cmFilth[i]??=(()=>{const[c,g]=cv(12,10);CMFILTH[i].forEach((l,y)=>[...l].forEach((q,x)=>{if(CMFC[q]){g.fillStyle='#2b2440';for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])g.fillRect(1+x*2+a,1+y*2+b,2,2)}}));CMFILTH[i].forEach((l,y)=>[...l].forEach((q,x)=>{if(CMFC[q]){g.fillStyle=CMFC[q];g.fillRect(1+x*2,1+y*2,2,2)}}));return c})();
const cmLit=(()=>{const m={};return on=>m[on]??=strs(on?['...oo...','..oYYo..','.oYWYYo.','.oYWWYo.','..oRRo..','.obbbbo.','..obbo..','.obobbo.','.oo..oo.']:['........','........','...oo...','..okko..','.obbbbo.','.obbbbo.','..obbo..','.obobbo.','.oo..oo.'],{o:'#2b2440',Y:'#ffd25e',W:'#fff6d0',R:'#ff8a3c',b:'#8a5a38',k:'#4a3428'})})();

/* ---------- making a job ---------- all from its seed, so that a board looks the same whenever it is opened */
const cmDirs=['east','south-east','south','south-west','west','north-west','north','north-east'];
/* creatures of the land round a town, by tier */
const cmWild=(t,r,lo,hi)=>{const c=new Map();for(let i=0;i<70;i++){const a=i*.7,d=t.rad+160+i*8,x=t.x+cos(a)*d,y=t.y+sin(a)*d;if(height(x,y)<cfg.sea+.02)continue;const m=choose(x,y,'wild');if(m&&m.area!=='water'&&!isBoss(m)&&m.tier>=lo&&m.tier<=hi&&!/^(slime)$/.test(m.id))c.set(m.id,(c.get(m.id)||0)+1)}let l=[...c.keys()].sort();if(!l.length)l=MON.filter(m=>m.tier>=lo&&m.tier<=hi&&/^(wild|rural)$/.test(m.area)&&!/s/.test(m.fl)).map(m=>m.id);if(!l.length)l=['wolf'];return l[floor(r()*l.length)]};
/* settlements near enough to carry something to: over land, or over water */
const cmNear=(t,sea,rk,r)=>{const lo=[4,12,30,50,80,110][rk]*(sea?1.6:1),hi=[40,70,110,170,240,330][rk]*(sea?2.4:1),l=[];for(const q of PLACES){if(q===t||q.name===t.name||abs(q.lat-t.lat)>8)continue;const dl=mod(q.lon-t.lon+180,360)-180;if(abs(dl)>16)continue;const km=6371*Math.PI/180*hypot(q.lat-t.lat,dl*cos(t.lat*Math.PI/180));if(km>=lo&&km<=hi)l.push(q)}
  for(let i=0;i<14&&l.length;i++){const q=l.splice(floor(r()*l.length),1)[0];settle(q);if(sea?!tvPort(q)||tvWay('coach',t.x,t.y,q.x,q.y)&&r()<.75:0)continue;const L=tvWay(sea?'ship':'coach',t.x,t.y,q.x,q.y);if(L&&tvKm(L)<=hi*2.2)return[q,round(tvKm(L))]}return null};
const cmSpread=(t,i,a0,a1)=>{const a=H(t.i,i,3401)*TAU,d=t.rad*1.15+a0+H(t.i,i,3402)*(a1-a0);for(let j=0;j<120;j++){const b=a+j*.37,x=round(t.x+cos(b)*(d+j*2)),y=round(t.y+sin(b)*(d+j*2));if(height(x,y)>cfg.sea+.03&&!solidGround(x,y)&&!mtHot(x,y)&&townQ(t,x,y)>1.14)return[x,y]}return[t.x,round(t.y+t.rad*1.3)]};
const cmMake=(t,k,rk,seed)=>{const r=lnRnd(seed),j={k,r:rk,t:cmKey(t),s:seed,n:0,b:0,say:floor(r()*CMK[k].say.length)},P=l=>l[floor(r()*l.length)];
  if(k==='gather'){const S=svSorts(),own=CRLAND[loreRegion(t)].filter(q=>CRM[q]),com=[...S.herb,...S.craft].filter(q=>!CRM[q].rar&&!CRM[q].land),q=[4,7,10,14,18,24][rk];const l=[[P(own),q]];if(rk>1)l.push([P(com.filter(z=>z!==l[0][0])),q]);if(rk>3){const rare=own.filter(z=>z!==l[0][0]);if(rare.length)l.push([P(rare),round(q*.7)])}j.w=l}
  if(k==='bounty'){j.m=rk>4?P(MON.filter(m=>isBoss(m)&&m.area!=='water'&&m.shape!=='serpent'&&!/^(realm)/.test(m.area)&&inWindow(m.only)).map(m=>m.id)):cmWild(t,r,...[[1,2],[2,2],[2,3],[3,4],[4,5]][rk]);j.h=cmWild(t,r,1,rk<2?1:2);j.c=[0,2,3,4,5,3][rk];j.name=P(CMNA)+' '+P(CMNB)}
  if(k==='nest'){j.m=cmWild(t,r,1,rk<1?1:rk<3?2:3);j.m2=cmWild(t,r,rk<2?1:2,rk<3?3:4);j.v=[[4],[6],[5,4],[6,5],[6,5,1],[7,6,2]][rk]}
  if(k==='guard'){j.m=cmWild(t,r,1,rk<2?1:2);j.m2=cmWild(t,r,rk<3?2:3,rk<3?3:4);j.v=[[3],[3,3],[4,4],[4,5,1],[5,5,2],[5,6,6,2]][rk]}
  if(k==='clean')j.c=[6,9,14][rk];
  if(k==='lost'){const[id,w,N]=P(CMPET);j.pet=id;j.w=w;j.name=P(N);j.co=floor(r()*BNK[id].coats.length);j.c=[0,2,4,5][rk];j.m=cmWild(t,r,1,rk<3?2:3)}
  if(k==='catch'){j.m=cmWild(t,r,...[[1,1],[1,2],[2,3],[3,4]][rk]);j.c=[1,2,2,2][rk]}
  if(k==='beacon')j.c=[4,5,5,6,6,7][rk];
  if(k==='land'||k==='sea'){const d=cmNear(t,k==='sea',rk,r);if(!d)return null;j.to=cmKey(d[0]);j.km=d[1];j.what=P(['a crate of eggs','a clock','a wedding dress','a box that hums','twelve letters','a very large cheese','somebody’s grandmother’s chair','a jar of bees','a map with one wrong island','a bell without a voice']);if(rk>1){j.m=cmWild(t,r,1,rk<4?2:3);j.v=[[],[],[3],[4,3],[5,4],[6,5,2]][rk]}}
  return j};
/* the reward of a job, always the same */
const cmPay=j=>{const t=cmTown(j.t),r=lnRnd(j.s+7),h=CMHARD[j.r]*CMK[j.k].f*(j.km?min(1.5,.8+j.km/400):1),p=svPay(['lum','lum','xp','item'][j.r>1?floor(r()*4):floor(r()*3)],h,t,r);if(j.r>2)p.tele=j.r-2;return p};
const cmPayText=j=>{const p=cmPay(j);return svPayText(p)+(p.tele?', '+MKI.tele[0]+(p.tele>1?' ×'+p.tele:''):'')};
const cmBoards=new Map(),cmBoard=t=>{const g=cmG(),me=cmRank(),key=t.i+':'+PERIOD()+':'+me+':'+LV;let l=cmBoards.get(key);if(!l){l=[];const r=lnRnd(hashStr('cm'+t.i+PERIOD())),used={},port=tvPort(t);for(let i=0;i<8;i++){const rk=clamp(me+[0,0,-1,1,0,1,-1,2][i],0,5);let j=null;for(let z=0;z<6&&!j;z++){const K=Object.keys(CMK).filter(k=>rk>=CMK[k].r[0]&&rk<=CMK[k].r[1]&&(used[k]||0)<(i>5?2:1)&&(k!=='sea'||port)),W=K.reduce((n,k)=>n+CMK[k].w,0);let u=r()*W,k=K[0];for(const q of K){u-=CMK[q].w;if(u<=0){k=q;break}}if(!k)break;j=cmMake(t,k,rk,hashStr('cj'+t.i+':'+PERIOD()+':'+i+':'+z+k+rk));if(j)used[k]=(used[k]||0)+1}if(j)l.push(j)}if(cmBoards.size>12)cmBoards.clear();cmBoards.set(key,l)}
  return l.filter(j=>!g.d.includes(j.s)&&!g.l.some(q=>q.s===j.s))};

/* ---------- words ---------- */
const cmMon=(id,n)=>MONS[id].name,cmTime=s=>floor(s/60)+':'+String(floor(s%60)).padStart(2,'0');
const cmText=j=>{const t=cmTown(j.t),to=j.to&&cmTown(j.to);return{gather:()=>'Bring '+j.w.map(([k,n])=>CRM[k].name+' ×'+n).join(', '),bounty:()=>'Defeat '+j.name+', '+(/^[AEIOU]/.test(cmMon(j.m))?'an ':'a ')+cmMon(j.m)+(j.c&&j.r?', and its friends':''),nest:()=>'Drive the creatures from their nest'+(j.v.length>1?', '+j.v.length+' waves':''),clean:()=>'Clean up '+j.c+' heaps in the streets of '+t.name,
  land:()=>'Take '+j.what+' to '+to.name+', '+j.km+' km',sea:()=>'Take '+j.what+' over the water to '+to.name+', '+j.km+' km',guard:()=>'Guard the broken wagon, '+j.v.length+(j.v.length>1?' waves':' wave'),lost:()=>'Find '+j.name+', a lost '+j.w+', '+cmDirs[cmWay(j)]+' of '+t.name,catch:()=>'Seal '+(j.c>1?j.c+' creatures of one kind: ':'one alive: ')+cmMon(j.m),beacon:()=>'Light '+j.c+' beacons in '+cmTime(cmLimit(j))}[j.k]()};
const cmWay=j=>{const t=cmTown(j.t),[x,y]=cmSpot(j);return mod(round(atan2(y-t.y,x-t.x)/(TAU/8)),8)};
/* where it is: about, from the land alone */
const cmSpots=new Map(),cmSpot=j=>{let p=cmSpots.get(j.s+j.k+j.r);if(p)return p;const t=cmTown(j.t),to=j.to&&cmTown(j.to);p=to?cmSpread(to,j.s%997,150,220):j.k==='clean'?[t.x,t.y+24]:cmSpread(t,j.s%997,...(j.k==='lost'?[260,[420,520,640,760][j.r]]:[170,420]));if(cmSpots.size>60)cmSpots.clear();cmSpots.set(j.s+j.k+j.r,p);return p};
/* a heap in the streets: on dry ground inside the town */
const cmHeaps=new Map(),cmHeap=(j,i)=>{const k=j.s+':'+j.r+':'+i;let p=cmHeaps.get(k);if(p)return p;const t=cmTown(j.t);for(let z=0;z<40&&!p;z++){const a=H(j.s%9973,i+z*50,3404)*TAU,d=t.rad*(.12+.5*H(j.s%9973,i+z*50,3405)),x=round(t.x+cos(a)*d),y=round(t.y+sin(a)*d*.85);if(height(x,y)>cfg.sea+.02&&!solidGround(x,y)&&townQ(t,x,y)<.9)p=[x,y]}p=p||[t.x+i*9,t.y+30];if(cmHeaps.size>200)cmHeaps.clear();cmHeaps.set(k,p);return p};
const cmFires=new Map(),cmFire=j=>{let l=cmFires.get(j.s+j.k+j.r);if(!l){const t=cmTown(j.t);l=[];for(let i=0;i<j.c;i++){const a=H(j.s%9973,1,3403)*TAU+i/j.c*TAU,d=t.rad*1.15+130;let p=null;for(let z=0;z<60&&!p;z++){const b=a+(z%2?1:-1)*z*.04,x=round(t.x+cos(b)*(d+z*4)),y=round(t.y+sin(b)*(d+z*4)*.9);if(height(x,y)>cfg.sea+.03&&!solidGround(x,y)&&!mtHot(x,y))p=[x,y]}l.push(p||[t.x,t.y+30])}cmFires.set(j.s+j.k+j.r,l)}return l};
/* seconds for the beacons: the walk round them all, less and less of it. From rank A on it takes a mount */
const cmLimit=j=>{const l=cmFire(j);let d=0;for(let i=1;i<l.length;i++)d+=hypot(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1]);return max(20,round(d*1.25/80*[2,1.6,1.25,.95,.8,.7][j.r]))};
const cmMark=j=>{const[x,y]=j.k==='beacon'?cmFire(j).find((p,i)=>!(j.on||[]).includes(i))||cmSpot(j):cmSpot(j),t=cmTown(j.t);if(/^(gather|catch|lost)$/.test(j.k)){G.stop=null;return}G.stop={name:{bounty:j.name,nest:'The nest',clean:t.name,guard:'The broken wagon',beacon:'Beacon',land:'The gate of '+(j.to?cmTown(j.to).name:''),sea:'The landing at '+(j.to?cmTown(j.to).name:'')}[j.k],x,y,cm:j.s}};

/* ---------- taking, giving up, finishing ---------- */
const cmTake=j=>{const g=cmG();if(g.l.length>=CMMAX||j.r>cmRank()+1||g.l.some(q=>q.s===j.s)||g.d.includes(j.s))return false;const q=JSON.parse(JSON.stringify(j));if(q.k==='beacon')q.on=[];if(q.k==='clean')q.on=[];g.l.push(q);cmMark(q);save();return true};
const cmDrop=j=>{const g=cmG();g.l=g.l.filter(q=>q.s!==j.s);delete cmLair[j.s];if(G.stop?.cm===j.s)G.stop=null;save()};
const cmDone=j=>{const g=cmG(),was=cmRank(),p=cmPay(j);cmDrop(j);g.d=[...g.d,j.s].slice(-60);g.n++;g.p+=CMPTS[j.r];const out=[];for(const[k,n]of p.mat||[])crGive(k,n);if(p.vial)mkPut(...p.vial);if(p.tele)mkPut('tele',p.tele);const t=cmPayText(j);if(p.item)out.push(ltGet(p.item)?takeWeapon(p.item):grTake(p.item));gain(xpPart(p.xp||0),p.lum||0);
  fx.push({k:'column',x:hero.x,y:hero.y,t:0,l:.9,c:['#fff6e0',CMRC[j.r]]});const now=cmRank();save();say('Commission done. '+t+'.',5200);if(now>was)setTimeout(()=>{uxBanner('Guild rank '+CMR[now],'The hall has a better board for you now');say('The adventurers’ guild raises you to rank '+CMR[now]+'!',5200)},2600)};
const cmFail=(j,t)=>{const g=cmG();g.d=[...g.d,j.s].slice(-60);cmDrop(j);say(t,3800)};
const cmCanGive=j=>j.k==='gather'&&j.w.every(([k,n])=>crHas(k)>=n),cmHand=j=>{if(!cmCanGive(j))return false;for(const[k,n]of j.w)crTake(k,n);cmDone(j);return true};
/* the guild's parcels are sealed: neither the bell nor a scroll takes them along */
const cmParcel=()=>cmG().l.some(j=>j.to);

/* ---------- in the world ---------- */
const cmLair={},cmAt=new Map();let cmRest=0,cmList2=[];
const cmFree=(k,x,y)=>{const q=cmAt.get(k);if(q)return q;for(let i=0;i<50;i++){const a=i*2.4,r=i*1.7,u=round(x+cos(a)*r),v=round(y+sin(a)*r*.8);if(!bnThere(u,v))return null;if(nlFree(u,v)){const p=[u-x,v-y];if(cmAt.size>300)cmAt.clear();cmAt.set(k,p);return p}}const p=[0,0];cmAt.set(k,p);return p};
const cmWave=j=>{const lv=max(1,LV+CMLV[j.r]);if(j.k==='bounty')return[[[j.m,1,j.r>4?1:[1.8,2.2,2.6,2.6,2.2][j.r],lv+1],[j.h,j.c,1,lv]]];if(j.k==='lost')return j.c?[[[j.m,j.c,1,lv]]]:[];return(j.v||[]).map((n,i)=>[[i===j.v.length-1&&j.v.length>1&&j.m2?j.m2:j.m,n,n<3?1.6:1,lv]])};
const cmSend=(j,w,sx,sy,near,wide)=>{const l=[];for(const[m,c,b,lv]of w)for(let i=0;i<c;i++)for(let z=0;z<60;z++){const a=random()*TAU,r=near+random()*wide,x=sx+cos(a)*r,y=sy+sin(a)*r*.8;if(!bnThere(x,y)||blocked(x,y,7,0)||height(x,y)<cfg.sea+.02||hypot(x-hero.x,y-hero.y)<34)continue;const f=addFoe(MONS[m],x,y,lv,{shiny:false});f.tl='cm';f.mad=true;if(b!==1)f.hp=f.mhp=round(f.mhp*b);if(j.k==='bounty'&&m===j.m){f.lead=1;f.big=isBoss(f.m)?1:1.18}l.push(f);break}return l};
const cmSlow=()=>{cmList2=[];if(dn||hero.fly||cfg.mode!=='earth')return;for(const j of cmG().l.slice()){if(!cmTown(j.t)){cmDrop(j);continue}const near=(x,y,r)=>{let dx=x-hero.x;const o=-round(dx/WW)*WW;return hypot(dx+o,y-hero.y)<r?o:null};
  if(j.k==='clean'){const t=cmTown(j.t),o=near(t.x,t.y,t.rad+300);if(o===null)continue;for(let i=0;i<j.c;i++){if(j.on.includes(i))continue;const[x,y]=cmHeap(j,i);if(near(x,y,330)===null)continue;const p=cmFree(j.s+'c'+i,x+o,y);if(p)cmList2.push({j,i,k:'muck',p:floor(H(j.s%9973,i,3406)*4),x:x+o+p[0],y:y+p[1]})}continue}
  if(j.k==='beacon'){cmFire(j).forEach(([x,y],i)=>{const o=near(x,y,420);if(o===null)return;const p=cmFree(j.s+'b'+i,x+o,y);if(p)cmList2.push({j,i,k:'fire',on:j.on.includes(i),x:x+o+p[0],y:y+p[1]})});continue}
  if(/^(gather|catch)$/.test(j.k))continue;
  const[x0,y0]=cmSpot(j),o=near(x0,y0,460);if(o===null)continue;const p=cmFree(j.s+'s',x0+o,y0);if(!p)continue;const x=x0+o+p[0],y=y0+p[1],d=hypot(x-hero.x,y-hero.y),W=cmWave(j);if(G.stop?.cm===j.s){G.stop.x=x-o;G.stop.y=y}
  cmList2.push({j,k:j.k==='guard'?'wagon':j.k==='lost'?'pet':j.to?'gate':'mark',x,y});
  const L=cmLair[j.s];if(L){for(const f of L)if(!f.tlc&&(f.hp<=0||f.gone&&!slHeld(f)))f.tlc=1;if(L.every(f=>f.tlc)){delete cmLair[j.s];if(L.length){j.b++;cmRest=time+(j.k==='guard'?3.5:2);save()}}else if(!L.some(f=>foes.includes(f)&&!f.tlc))delete cmLair[j.s]}
  if(j.b>=W.length){if(!j.to&&j.k!=='lost')cmDone(j)}else if(!cmLair[j.s]&&d<(j.k==='guard'?120:150)&&time>=cmRest){const l=cmSend(j,W[j.b],x,y,j.k==='guard'?80:34,j.k==='guard'?44:50);if(l.length){cmLair[j.s]=l;if(W.length>1&&j.b)say('Another wave!',1500)}}}};
const cmStep=dt=>{if(dn||hero.fly)return;for(const o of cmList2){if(o.off)continue;const j=o.j,d=hypot(o.x-hero.x,(o.y-hero.y)*1.2);
  if(o.k==='muck'&&d<13){o.off=1;j.on.push(o.i);j.n=j.on.length;puff(o.x,o.y-3,12,'#e8dcc4',28,40);fx.push({k:'num',x:o.x,y:o.y-12,t:0,l:1,n:j.n+' / '+j.c,c:'#fff3b0'});if(j.n>=j.c)cmDone(j);else save();return}
  if(o.k==='fire'&&!o.on&&d<17){o.on=1;j.on.push(o.i);j.n=j.on.length;if(j.n===1)j.left=cmLimit(j);puff(o.x,o.y-8,16,'#ffd25e',40,40);fx.push({k:'num',x:o.x,y:o.y-16,t:0,l:1,n:j.n+' / '+j.c,c:'#fff3b0'});if(j.n>=j.c)cmDone(j);else{cmMark(j);save()}return}
  if(o.k==='pet'&&d<16&&j.b>=cmWave(j).length){o.off=1;puff(o.x,o.y-6,12,'#ffd0dc',28,40);say(j.name+' is safe, and not sorry at all.',3200);cmDone(j);return}
  if(o.k==='gate'&&d<20&&j.b>=cmWave(j).length){o.off=1;cmDone(j);return}}
  for(const j of cmG().l)if(j.k==='beacon'&&j.on.length&&j.on.length<j.c){j.left-=dt;if(j.left<=0){cmFail(j,'The first beacon has burned down. The watch will try again tomorrow.');return}}};
const cmFell=id=>{for(const j of cmG().l.slice())if(j.k==='catch'&&j.m===id){j.n++;if(j.n>=j.c)cmDone(j);else{say(j.n+' of '+j.c+' for the scholars.',2200);save()}}};
const cmList=list=>{if(dn||hero.fly)return;for(const o of cmList2){if(o.off)continue;
  if(o.k==='muck')list.push({y:o.y,d:()=>{shade(SH.s,o.x,o.y,.2);spr(cmMuck(o.p),o.x-6,o.y-8);if(!cfg.calm&&random()<.02)parts.push({x:o.x+random()*8-4,y:o.y,z:6,vx:0,vy:0,vz:8,g:0,t:0,l:.9,c:'#b8c88a',s:1})}});
  if(o.k==='fire')list.push({y:o.y,d:()=>{shade(SH.s,o.x,o.y,.3);const s=cmLit(o.on?1:0),z=1.7;ctx.drawImage(s,X(o.x-4*z),Y(o.y-9*z),8*z*K,9*z*K);if(o.on){lamps.push({x:o.x,y:o.y,s:null,dim:1});if(!cfg.calm&&random()<.2)parts.push({x:o.x+random()*4-2,y:o.y,z:13,vx:0,vy:0,vz:18,g:0,t:0,l:.6,c:'#ffb040',s:1})}}});
  if(o.k==='wagon')list.push({y:o.y,d:()=>tvSized(o.x,o.y,()=>{ctx.globalAlpha=.24;ctx.fillStyle='#1a1430';ctx.fillRect(X(o.x-20),Y(o.y-2),44*K,4*K);ctx.globalAlpha=1;for(const s of tvCoach(1,0))spr(s,o.x-27,o.y-53)})});
  if(o.k==='pet')list.push({y:o.y,d:()=>{const j=o.j,s=bnSpr(j.pet,j.co,mod(time,5)<3?4:0);shade(SH.s,o.x,o.y,.25);spr(s,o.x-BNX,o.y-BNY);if(mod(time,2.4)<1.2)label('?',o.x,o.y-22,12,'#fff3b0')}});
  if(o.k==='gate')list.push({y:o.y,d:()=>{const w=cmClerk(o.j);w.x=o.x;w.y=o.y;w.still=time%50;w.dir=0;peAt(w,()=>{shade(SH.s,w.x,w.y,.3);hrCompose(w);spr(hc,w.x-24,w.y-40)});label(o.j.b>=cmWave(o.j).length?'!':'...',o.x,o.y-20,12,'#ffd25e')}})}};
const cmClerks=new Map(),cmClerk=j=>{let w=cmClerks.get(j.s);if(!w){const q=nlWho(cmTown(j.to),40+j.s%9);w=actor({look:q.look,age:q.age,id:'cm',f:{id:''}});if(cmClerks.size>8)cmClerks.clear();cmClerks.set(j.s,w)}return w};
const cmOver=()=>{for(const j of cmG().l)if(j.k==='beacon'&&j.left>0&&j.on.length)label(cmTime(max(0,j.left)),hero.x,hero.y-(hero.ride?44:34),13,j.left<10?'#ff9f7a':'#fff3b0');for(const s of foes)if(s.lead&&s.tl==='cm'&&s.hp>0&&!s.gone){const j=cmG().l.find(j=>cmLair[j.s]?.includes(s));if(j)label(j.name,s.x,s.y-s.z-dpH(s.m)*(s.big||1)-16,9,'#ffd25e')}};
const cmShift=o=>{for(const q of cmList2)q.x+=o};

/* ---------- on the board and on the Hero page ---------- */
const cmBadge=r=>{const b=E('span','cmr',CMR[r]);b.style.background=CMRC[r];b.setAttribute('aria-label','Rank '+CMR[r]);return b};
const cmHow=j=>j.k==='gather'?j.w.map(([k,n])=>CRM[k].name+' '+min(n,crHas(k))+'/'+n).join(', '):j.k==='catch'||j.k==='clean'||j.k==='beacon'?j.n+' of '+j.c+(j.k==='beacon'&&j.left>0?', '+cmTime(j.left)+' left':''):j.k==='lost'?'Look '+cmDirs[cmWay(j)]+' of '+cmTown(j.t).name:'';
const cmRow=(j,btns,mine)=>{const r=E('div','up cmj'),h=E('div','cmh'),d=E('div');h.append(cmBadge(j.r),E('b','',CMK[j.k].n));d.append(h,E('span','cmt',cmText(j)+'.'),E('small','cmq',mine?cmHow(j)||cmTown(j.t).name:'“'+CMK[j.k].say[j.say]+'”'),E('small','cmp',cmPayText(j)));const q=E('div','svb');for(const[t,go,on,say2,gold]of btns){const b=E('button',gold?'go':'',t);b.disabled=!on;b.setAttribute('aria-label',say2);b.onclick=go;q.append(b)}r.append(d,q);return r};
const cmMine=(j,again)=>{const l=[];if(j.k==='gather'&&cmInHall())l.push(['Hand over',()=>{cmHand(j);again()},cmCanGive(j),'Hand over: '+cmText(j),1]);else if(!/^(gather|catch|lost)$/.test(j.k))l.push(['Show the way',()=>{cmMark(j);save();closeSheets();say('Destination set: '+G.stop.name+'. Follow the arrow.',3000)},true,'Show the way: '+cmText(j),1]);l.push(['Give up',()=>{cmDrop(j);again()},true,'Give up: '+cmText(j)]);return cmRow(j,l,true)};
const cmInHall=()=>!$('talkSheet').hidden&&nlWith&&svTab.guild!=='job'&&/Adventurers/.test($('talkKind').textContent);
const cmPage=(t,x,again)=>{const g=cmG(),me=cmRank(),h=E('div','cmme');h.append(cmBadge(me),E('span','',me<5?'Your rank in the guild. '+(CMNEED[me+1]-g.p)+' more '+(CMNEED[me+1]-g.p===1?'point':'points')+' to rank '+CMR[me+1]+'.':'Your rank in the guild. There is none higher.'));x.append(h);if(me<5){const b=E('div','bar cmbar'),i=E('i');i.style.width=round((g.p-CMNEED[me])/(CMNEED[me+1]-CMNEED[me])*100)+'%';i.style.background=CMRC[me+1];b.append(i);x.append(b)}
  if(g.l.length){x.append(E('h3','','Yours, '+g.l.length+' of '+CMMAX));for(const j of g.l)x.append(cmMine(j,again))}const l=cmBoard(t);x.append(E('h3','','On the board'));if(!l.length)x.append(E('p','','Everything is taken. New work goes up every four hours.'));
  for(const j of l){const hard=j.r>me+1,full=g.l.length>=CMMAX;x.append(cmRow(j,[[hard?'Rank '+CMR[j.r-1]+' first':full?CMMAX+' taken':'Take it',()=>{if(cmTake(j)){again();say(CMK[j.k].n+' taken.'+(G.stop?.cm===j.s?' Follow the arrow.':''),2600)}},!hard&&!full,'Take this commission, rank '+CMR[j.r]+': '+cmText(j),1]]))}};
const cmPanel=b=>{const g=cmG();if(!g.l.length&&!g.n)return;const[w,x]=bgFold('hero guild','Adventurers’ guild',true,'rank '+CMR[cmRank()]);b.append(w);if(!g.l.length)x.append(E('p','','No commission at the moment. The board hangs in the adventurers’ hall of every large city.'));for(const j of g.l)x.append(cmMine(j,heroPanel))};
/* from an old or broken save only what makes sense */
{const g=cmG();g.l=g.l.filter(j=>j&&CMK[j.k]&&j.r>=0&&j.r<6&&Number.isFinite(j.s)&&typeof j.t==='string'&&cmTown(j.t)&&(!j.to||cmTown(j.to))&&(!j.m||MONS[j.m])&&(!j.m2||MONS[j.m2])&&(j.k!=='gather'||Array.isArray(j.w)&&j.w.every(q=>CRM[q[0]])));for(const j of g.l)if((j.k==='clean'||j.k==='beacon')&&!Array.isArray(j.on))j.on=[]}
