'use strict';
/* Skills found in the world. The owner's wish (28 Dec): a class teaches its own skills through its points (paths.js); all
   others come from monsters, missions, merchants and hidden places. Names here start with ln. Loaded after people.js, before rpg.js.
   G.learnt holds what was found, for good, whatever the class. G.jobs holds up to three missions. */

const LNMAX=LV=>LV<8?1:LV<16?2:LV<28?3:LV<45?4:5;           // the rarest a hero of this level can find
/* what can still be found: not known, and not something the hero's own class will teach */
const lnOwn=id=>!!G.cls&&!G.spent[id]&&(id in PHSTEP[G.cls]||CLASSES[G.cls].skills.includes(id));
const lnPool=()=>Object.values(SKILLS).filter(s=>s.lv<900&&!s.link&&!G.learnt[s.id]&&!known(s)&&!lnOwn(s.id));
const lnRoll=(luck=0,rnd=random)=>{const w=[42,28,17,9,3,1].map((v,i)=>i>LNMAX(LV)?0:v*(1+luck*i*1.6)),t=w.reduce((a,b)=>a+b);let q=rnd()*t;for(let i=0;i<6;i++){q-=w[i];if(q<0)return i}return 0};
/* one skill of this rarity, or the nearest there is; an element is met more often than not */
const lnPick=(rar,el='',rnd=random,skip=[])=>{const all=lnPool().filter(s=>!skip.includes(s.id));if(!all.length)return null;for(const d of[0,-1,1,-2,2,-3,3,-4,4,-5,5]){const l=all.filter(s=>s.rar===rar+d);if(!l.length)continue;const e=el&&rnd()<.65?l.filter(s=>s.el===el):[];return pickFrom2(e.length?e:l,rnd)}return null};
const pickFrom2=(l,rnd)=>l[min(l.length-1,floor(rnd()*l.length))];
const lnText=s=>s.name+', '+RARITY[s.rar].toLowerCase()+(s.ult?' ultimate':' skill');
const LNCOL=['#e8e4d8','#a8e08a','#8fd0ff','#d0a4ff','#ffb45e','#ffe27a'];
/* the hero learns it on the spot. Returns the words for it, or '' when there was nothing left to learn */
const lnLearn=(s,quiet)=>{if(!s||G.learnt[s.id])return'';G.learnt[s.id]=1;delete G.spent[s.id];learnSkills(true);save();fx.push({k:'column',x:hero.x,y:hero.y,t:0,l:.9,c:['#ffffff',LNCOL[s.rar]]},{k:'num',x:hero.x,y:hero.y-34,t:0,l:1.6,n:s.name,c:LNCOL[s.rar]});puff(hero.x,hero.y,20,LNCOL[s.rar],40,60);const t='You learned '+lnText(s)+'.';if(!quiet)say(t,4400);return t};

/* ---------- monsters ---------- */
const LNDROP=[0,.01,.012,.02,.08,.3];
const lnFell=s=>{if(s.kin||s.small||s.fake||s.trap&&!s.champ||s.pal)return;const b=isBoss(s.m)||s.champ;if(random()<(b?.45:LNDROP[s.m.tier]||0)*(1+M('drops')))setTimeout(()=>lnLearn(lnPick(lnRoll(b?1:s.m.tier>3?.6:0),evEl(s.m))),b?2600:500)};
/* chests of the wilds and of dungeons sometimes hold one */
const lnChest=(p,luck)=>random()<p?lnLearn(lnPick(lnRoll(luck)),true):'';

/* ---------- stones that teach: one may stand in each square, away from roads and towns. Each teaches once ---------- */
const LNG=1728,lnMemo=new Map(),lnAt=(i,j)=>{const m=cfg.mode==='earth'?mod(i,round(WW/LNG)):i,k=m+','+j;let q=lnMemo.get(k);if(q!==undefined)return q&&{...q,x:q.x+(i-m)*LNG};q=null;if(H(m,j,2401)<.6)for(let n=0;n<4&&!q;n++){const x=m*LNG+120+floor(H(m,j,2402+n)*(LNG-240)),y=j*LNG+120+floor(H(m,j,2412+n)*(LNG-240));if(y>40&&y<WH-40&&height(x,y)>cfg.sea+.03&&!blocked(x,y,12,0)&&!(cfg.mode==='earth'&&nearTown(x,y,130))&&!sitesNear(x,y,90).length)q={x,y,key:'t'+(cfg.mode==='earth'?'e':cfg.seed)+m+':'+j}}trim(lnMemo,200);lnMemo.set(k,q);return q&&{...q,x:q.x+(i-m)*LNG}};
let lnStones=[];
const lnSlow=()=>{lnStones=[];if(!dn&&!hero.fly){const a=floor(hero.x/LNG),b=floor(hero.y/LNG);for(let j=b-1;j<=b+1;j++)for(let i=a-1;i<=a+1;i++){const q=lnAt(i,j);if(q&&abs(q.x-hero.x)<700&&abs(q.y-hero.y)<700)lnStones.push(q)}}lnJobs()};
const lnTouch=()=>{if(dn||hero.fly)return;for(const q of lnStones)if(!G.sites[q.key]&&hypot(q.x-hero.x,(q.y-hero.y)*1.2)<20){G.sites[q.key]=1;const s=lnPick(lnRoll(.5),phGround());if(!lnLearn(s)){const l=round(60+LV*10);gain(0,l);say('The stone is warm. '+l+' Lumens lie beneath it.',3200)}boomless(q)}};
const boomless=q=>{fx.push({k:'ringfx',x:q.x,y:q.y,t:0,l:.7,c:'#8ff4ff'});puff(q.x,q.y-10,26,'#c8fbff',40,70)};
/* a leaning stone, taller than the hero, with a sign cut into it that glows until it has taught */
const LNART={};const lnStone=(on,v)=>LNART[(on?1:0)+v*2]??=(()=>{const[c,g]=cv(26,40),f=(x,y,w,h,q)=>{g.fillStyle=q;g.fillRect(x,y,w,h)},P=['#2b2440','#575a72','#7d8298','#a5abba','#cdd2da'],top=v?2:4;
  for(let y=top;y<36;y++){const u=(y-top)/(36-top),l=round(7-u*3+(v?(1-u)*3:0)+(y%7===3?1:0)),r=round(18+u*3+(v?(1-u)*2:0)-(y%9===4?1:0));if(y<top+3){const k=top+3-y;f(l+k,y,max(2,r-l-k*2),1,y===top?P[0]:P[4]);f(l+k-1,y,1,1,P[0]);f(r-k,y,1,1,P[0]);continue}f(l-1,y,r-l+2,1,P[0]);f(l,y,r-l,1,P[2]);f(l,y,3,1,P[3]);f(l,y,1,1,P[4]);f(r-4,y,4,1,P[1]);if((y*7+v*3)%11===0)f(l+4,y,3,1,P[1])}
  f(5,35,17,2,P[0]);for(const[x,y,w]of[[4,32,4],[17,33,5],[9,34,5]]){f(x,y,w,3,'#3f6a3a');f(x+1,y,w-2,1,'#6fa052')}
  const S=v?[[12,12],[11,13],[13,13],[10,14],[14,14],[12,15],[12,16],[12,17],[10,18],[14,18],[11,19],[13,19],[12,20],[12,23]]:[[11,11],[12,11],[13,11],[10,12],[14,12],[10,13],[14,13],[12,13],[12,14],[12,15],[11,16],[13,16],[10,17],[14,17],[12,19],[12,20],[11,22],[12,22],[13,22]];
  for(const[x,y]of S){if(on)f(x,y+1,1,1,'#2a7f9c');f(x,y,1,1,on?'#aef6ff':P[1])}return c})();
const lnList=list=>{for(const q of lnStones){const on=!G.sites[q.key],v=floor(H(floor(q.x),floor(q.y),2420)*2);list.push({y:q.y,d:()=>{shade(SH.m,q.x+2,q.y,.34);spr(lnStone(on,v),q.x-13,q.y-36);if(on){lamps.push({x:q.x,y:q.y-14,s:null,dim:.45});if(random()<.12)parts.push({x:q.x+(random()-.5)*14,y:q.y+1,z:6+random()*16,vx:0,vy:0,vz:12,g:0,t:0,l:.9,c:'#c8fbff',s:1})}}})}};

/* ---------- missions, given by the people of a town ---------- */
const LNJOB={ // kind: [how much, words, counter]
 wins:[l=>12+floor(l/6),n=>'Defeat '+n+' monsters',()=>G.wins],
 big:[l=>l<14?0:1+floor(l/40),n=>'Defeat '+n+' Great or Legendary '+(n>1?'monsters':'monster'),()=>G.big],
 seals:[l=>l<4?0:2+floor(l/30),n=>'Seal '+n+' monsters',()=>G.seals],
 opened:[()=>3,n=>'Open '+n+' chests',()=>G.opened],
 found:[()=>2,n=>'Find '+n+' new places',()=>G.found],
 cleared:[l=>l<6?0:1,()=>'Beat the ruler of a dungeon',()=>G.cleared],
 rooms:[l=>l<18?0:1,()=>'Survive a trap room',()=>G.rooms],
 towns:[()=>1,()=>'Reach a town you have never seen',()=>Object.keys(G.seen).length]};
const LNSAY={wins:'They come closer to the houses every night. If you’d thin them out, I’ll teach you something I learned at the Muster.',big:'One of the great ones came past here. We put the lamps out and held our breath. If you can bring it down, I’ll teach you what I know.',seals:'You carry cards? Then seal a few for me. They’re better off in there than hungry. I’ll teach you something in return.',opened:'My uncle buried his things when the grey came, and he never said where. If you come across any chests, open them. I’ll teach you his old trick.',found:'I can’t walk far any more. Go and see a few new places for me, then come and tell me. I’ll make it worth your while.',cleared:'Something’s dreaming under the hill, and none of us sleep well any more. If you’d go down and wake it, I’ll teach you what I can.',rooms:'My brother won’t speak about the room where the door shut behind him. If you come out of one, I’ve something of his to teach you.',towns:'I’ve family in other towns, and no way to send word. Reach one you’ve never been to and tell them we’re alive. I’ll teach you something for it.'};
/* a face has work or not, the same for four hours. The skill it offers is fixed, unless the hero learns it elsewhere first */
const lnRnd=n=>{let k=0;return()=>H(n,k++,2430)};
const lnOffer=o=>{if(o.lnO!==undefined&&!(o.lnO&&G.learnt[o.lnO.id]))return o.lnO;o.lnO=null;if(o.age==='child'||o.id==='merchant')return null;const t=here?.t,rnd=lnRnd(hashStr(o.name+o.id+(t?.i??0)+PERIOD()));const like=max(0,bdOf(o));if(rnd()>.6+like*.005)return null;const K=Object.keys(LNJOB).filter(k=>LNJOB[k][0](LV)>0&&!G.jobs.some(j=>j.k===k)),k=pickFrom2(K,rnd);if(!k)return null;const s=lnPick(lnRoll((k==='wins'||k==='opened'||k==='towns'?.35:.9)+like*.015,rnd),'',rnd,G.jobs.map(j=>j.id));return o.lnO=s?{k,n:LNJOB[k][0](LV),id:s.id}:null};
const lnJobText=j=>LNJOB[j.k][1](j.n),lnAtNow=j=>clamp(LNJOB[j.k][2]()-j.b,0,j.n);
const lnTake=o=>{const q=lnOffer(o);if(!q||G.jobs.length>=3)return false;G.jobs=[...G.jobs,{...q,b:LNJOB[q.k][2](),...(o.key?{w:o.key}:{})}];o.lnO=null;save();return true};
const lnJobs=()=>{for(const j of G.jobs.slice())if(LNJOB[j.k]&&lnAtNow(j)>=j.n){G.jobs=G.jobs.filter(q=>q!==j);bdDone(j);const l=round(80+LV*14),s=SKILLS[j.id],t=lnLearn(G.learnt[j.id]||!s||known(s)?lnPick(s?s.rar:1):s,true);gain(xpPart(.5),l);say('Mission done. '+t+' '+l+' Lumens.',5200);return}};

/* ---------- merchants: four skills a day, never a legendary one ---------- */
const LNPRICE=[140,300,700,1700,4200,9000],lnCost=(s,o)=>round(LNPRICE[s.rar]*(.7+LV*.02)*bdPrice(o)/10)*10;
const lnStock=()=>{const t=here?.t,day=floor(Date.now()/864e5),key=(t?.i??0)+':'+day;if(lnStock.key!==key){lnStock.key=key;const rnd=lnRnd(hashStr('m'+key)),l=[];for(let i=0;i<4;i++){const s=lnPick(min(4,lnRoll(i*.3,rnd)),'',rnd,l);if(s&&s.rar<5)l.push(s.id)}lnStock.l=l}return lnStock.l};
/* the lower part of a talk: work, or wares */
const lnTalk=o=>{const x=$('talkMoreBox');x.textContent='';if(!o||!o.vil)return;
  if(o.id==='merchant'&&o.age!=='child'){x.append(E('p','','Old soldiers sell me what they know, and I sell it on.'));for(const id of lnStock()){const s=SKILLS[id],r=E('div','up'),l=E('div','skt'),t=E('div'),c=lnCost(s,o),own=known(s),b=E('button',!own&&G.lum>=c?'go':'',own?'Known':c.toLocaleString('en')+' Lumens');t.append(E('b','',s.name),E('small','',RARITY[s.rar]+(s.ult?' ultimate':'')+', '+elName(s.el)),E('small','',s.text));l.append(iconOf(s,36),t);b.disabled=own||G.lum<c;b.setAttribute('aria-label',own?s.name+', known':'Learn '+s.name+' for '+c+' Lumens');b.onclick=()=>{if(G.lum<c||known(s))return;G.lum-=c;bdBought(o);lnLearn(s);lnTalk(o)};r.append(l,b);x.append(r)}{const p=bdPriceText(o);x.append(E('p','','You have '+G.lum.toLocaleString('en')+' Lumens.'+(p?' '+p:'')))}return}
  const q=lnOffer(o);if(!q)return;const s=SKILLS[q.id],r=E('div','up'),l=E('div','skt'),t=E('div'),full=G.jobs.length>=3,b=E('button',full?'':'go',full?'3 missions':'Take it');$('talkText').textContent=LNSAY[q.k];t.append(E('b','',lnJobText(q)),E('small','','Teaches '+lnText(s)),E('small','',s.text));l.append(iconOf(s,36),t);b.disabled=full;b.onclick=()=>{if(lnTake(o)){$('talkText').textContent='Thank you. We’ll hear of it when it’s done, word travels.';lnTalk(o)}};r.append(l,b);x.append(r)};
const lnPanel=b=>{if(!G.jobs.length)return;const[w,x]=bgFold('hero jobs','Missions',true,G.jobs.length+' of 3');b.append(w);for(const j of G.jobs){const s=SKILLS[j.id];if(!s||!LNJOB[j.k])continue;const r=E('div','up'),l=E('div','skt'),t=E('div'),d=E('button','','Drop');t.append(E('b','',lnJobText(j)+' ('+lnAtNow(j)+'/'+j.n+')'),E('small','','Teaches '+lnText(s)));l.append(iconOf(s,36),t);d.setAttribute('aria-label','Drop this mission');d.onclick=()=>{G.jobs=G.jobs.filter(q=>q!==j);save();heroPanel()};r.append(l,d);x.append(r)}};
/* a merchant is always about in a town, unless one is in sight already */
const lnMerchant=(t,c)=>c>0&&t.size>=1&&!folk.some(f=>f.vil&&f.id==='merchant');

/* saves from before 28 Dec: skills came by level. What sits on the buttons stays known */
const lnClean=old=>{if(!G.learnt||Array.isArray(G.learnt)||typeof G.learnt!=='object')G.learnt={};for(const k in G.learnt)if(!SKILLS[k])delete G.learnt[k];if(old)for(const c of G.skills||[])for(const id of c||[])if(SKILLS[id]&&SKILLS[id].lv<900&&!SKILLS[id].link&&SKILLS[id].lv<=LV)G.learnt[id]=1;if(!Array.isArray(G.jobs))G.jobs=[];G.jobs=G.jobs.filter(j=>j&&LNJOB[j.k]&&SKILLS[j.id]&&j.n>0).slice(0,3)};

/* ---------- the Skills panel: what the class teaches next ---------- */
const lnPath=b=>{if(!G.cls){b.append(E('p','','Choose a class. The points you put into it teach its skills.'));return}for(const c of[G.cls,TREEF.sub&&mySub()])if(c){const n=phPts(c),i=PHPTS.findIndex(p=>n<p),[w,x]=bgFold('path '+c,CLASSES[c].name+' path',c===G.cls,n+(n===1?' point':' points'));b.append(w);PHPATH[c].forEach((id,j)=>{const s=mgV(id),on=n>=PHPTS[j];if(on&&c===G.cls&&i>=0&&j<i-1)return;if(j>(i<0?9:i+2))return;const r=E('div','up'+(on?'':' off')),l=E('div','skt'),t=E('div');t.append(E('b','',s.name),E('small','',RARITY[s.rar]+(s.ult?' ultimate':'')+', '+elName(s.el)),E('small','',s.text));l.append(iconOf(s,36),t);r.append(l,E('b','lnp',G.spent[id]&&on?'Used up':on?'Learned':PHPTS[j]+' points'));x.append(r)})}};
