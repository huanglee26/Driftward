'use strict';
/* Wakestones (the owner, 30 Dec 2026): attachments no longer cost Lumens. Every weapon, helmet, armor and trinket has five places; the ones without an
   attachment are sealed. A Wakestone carries a number from 1 to 5. It unseals the place of that number, or rerolls what is in it, and is used up. No smith is needed.
   Names start with wk. G.wake = how many of each number. ltFit (loot.js) and grFit (gear.js) do the change, the rest is here.
   Where they come from (monsters must be killed, sealing gives nothing):
   - dungeons: by the level of the floor (WKBAND). The ruler always leaves one, monsters and chests sometimes.
   - the ten labyrinths: the same table, twice the chance, two from each boss.
   - the open world: 1 to 3 only, and seldom.
   Because a dungeon follows the level of the hero, a deep one still gives a few low numbers: otherwise nobody above Lv 60 could ever find a 4 again. */
const WKN=5,WKLAB=2,WKBAND=[[25,[55,45,0,0,0]],[60,[10,15,40,35,0]],[1e9,[8,8,12,17,55]]],WKWILD=[50,33,17,0,0];
const WKODD={mon:.03,lead:.12,floor:.2,chest:.3,wild:.005,wlead:.04,wboss:.25,wchest:.03};
const WKTH=['first','second','third','fourth','fifth'];
const wkTidy=()=>{const a=Array.isArray(G.wake)?G.wake:[];return G.wake=WKTH.map((_,i)=>max(0,floor(a[i])||0))};
const wkHas=n=>max(0,floor(G.wake?.[n-1])||0),wkAll=()=>WKTH.reduce((s,_,i)=>s+wkHas(i+1),0);
const wkAdd=(n,d)=>{wkTidy();G.wake[n-1]=max(0,G.wake[n-1]+d)};
/* on the ground it is a thing like any other (uxloot.js): wk1 to wk5 */
const wkThings={},wkGet=id=>{const m=/^wk([1-5])$/.exec(id);return m?wkThings[id]??={id,wk:+m[1],name:'Wakestone '+m[1],rar:m[1]-1,parts:[]}:undefined};
const wkTake=id=>{const w=wkGet(id);wkAdd(w.wk,1);return'Found '+w.name+'! It opens the '+WKTH[w.wk-1]+' attachment.'};
const wkPick=(odds,r=random())=>{r*=odds.reduce((a,b)=>a+b);for(let i=0;i<WKN;i++)if((r-=odds[i])<0)return i+1;return 1};
const wkOdds=(l=hdLv())=>WKBAND.find(b=>l<b[0])[1];
const wkDrop=(s,odds)=>ulDrop(s,'wk'+wkPick(odds));
const wkLuck=p=>random()<p*(dn?.lab?WKLAB:1);
/* a monster was killed */
const wkFell=s=>{if(s.kin)return;const m=1+M('drops');if(dn){if(s.dn?.boss){for(let i=0;i<(dn.lab?2:1);i++)wkDrop(s,wkOdds())}else if(s.lead?wkLuck(WKODD.lead*m):!s.trap&&wkLuck(WKODD.mon*m))wkDrop(s,wkOdds());return}
  if(!s.trap&&random()<(isBoss(s.m)?WKODD.wboss:s.lead?WKODD.wlead:WKODD.wild)*m)wkDrop(s,WKWILD)};
/* a chest was opened: a plain one, or one with a purpose */
const wkChest=(c,good)=>{if(dn){if(wkLuck(good?WKODD.chest:WKODD.floor))wkDrop(c,wkOdds())}else if(random()<(good?WKODD.wboss:WKODD.wchest))wkDrop(c,WKWILD)};

/* ---------- the picture: a standing stone, cracked open by the light inside, with its number ---------- */
const WKDIG=['..x..,.xx..,..x..,..x..,..x..,..x..,.xxx.','.xxx.,x...x,....x,...x.,..x..,.x...,xxxxx','.xxx.,x...x,....x,..xx.,....x,x...x,.xxx.','...x.,..xx.,.x.x.,x..x.,xxxxx,...x.,...x.','xxxxx,x....,xxxx.,....x,....x,x...x,.xxx.'].map(s=>s.split(','));
const wkPics={},wkPic=n=>wkPics[n]??=(()=>{const[c,g]=cv(24,24),[A,B]=ULC[n-1],O='#1e1426',S=hrRamp(hdMix(B,'#4a4460',.55)),p=(x,y,h,w=1,t=1)=>{g.fillStyle=h;g.fillRect(x,y,w,t)};
  const row=[[10,13],[8,15],[7,16],[6,17],[5,18],[5,18],[4,18],[4,19],[4,19],[4,19],[4,19],[4,19],[4,19],[4,19],[5,19],[5,18],[5,18],[6,17],[6,17],[8,15]];
  row.forEach(([a,b],i)=>{const y=i+2;p(a-1,y,O,b-a+3);if(!i)p(a,y-1,O,b-a+1);if(i===row.length-1)p(a,y+1,O,b-a+1);for(let x=a;x<=b;x++){const q=(x-a)/(b-a||1);p(x,y,i<2?S.H:q<.16?S.H:q<.36?S.L:q>.86?S.D:q>.66?S.S:S.B)}});
  /* a dark hollow in which the number glows */
  for(let y=6;y<17;y++){const e=y===6||y===16?2:y===7||y===15?1:0;p(7+e,y,'#150e20',10-e*2)}
  WKDIG[n-1].forEach((q,y)=>[...q].forEach((v,x)=>{if(v==='x')p(9+x,8+y,y<5?'#ffffff':A)}));
  /* cracks of light */
  for(const[x,y]of[[12,3],[12,4],[11,5],[6,18],[7,19],[7,20],[17,18],[16,19]])p(x,y,A);p(11,3,'#ffffff');return c})();
/* the same stone on the ground: half as tall as a person, with small digits of its own (the owner, 30 Dec 2026) */
const WKDOT=['.x.,xx.,.x.,.x.,xxx','xx.,..x,.x.,x..,xxx','xx.,..x,.x.,..x,xx.','x.x,x.x,xxx,..x,..x','xxx,x..,xx.,..x,xx.'].map(s=>s.split(','));
const wkSmalls={},wkSmall=n=>wkSmalls[n]??=(()=>{const[c,g]=cv(7,9),S=hrRamp(hdMix(ULC[n-1][1],'#4a4460',.4)),p=(x,y,h,w=1,t=1)=>{g.fillStyle=h;g.fillRect(x,y,w,t)};
  [[2,4],[1,5],[0,6],[0,6],[0,6],[0,6],[0,6],[1,5],[2,4]].forEach(([a,b],y)=>{for(let x=a;x<=b;x++)p(x,y,y<1||x===a?S.H:x===b||y>7?S.S:S.B)});
  p(1,2,'#150e20',5,5);p(2,1,'#150e20',3,7);WKDOT[n-1].forEach((q,y)=>[...q].forEach((v,x)=>{if(v==='x')p(2+x,2+y,'#ffffff')}));return c})();
const wkIcon=(n,px=24)=>{const c=E('canvas','wki');c.width=c.height=24;c.getContext('2d').drawImage(wkPic(n),0,0);c.style.width=c.style.height=px+'px';return c};

/* ---------- on the Gear page ---------- */
/* the five stones and how many there are */
const wkShelf=()=>{const d=E('div','wks');for(let n=1;n<=WKN;n++){const t=E('span',wkHas(n)?'':'none');t.append(wkIcon(n,36),E('b','','×'+wkHas(n)));t.setAttribute('role','img');t.setAttribute('aria-label','Wakestone '+n+': '+wkHas(n));d.append(t)}return d};
const wkBag=b=>{const[w,x]=bgFold('wake','Wakestones',true,String(wkAll()));x.append(wkShelf(),E('p','','Each piece of gear has five places for attachments. A Wakestone unseals the place with its number, or rerolls what is in it.'),E('p','','Dungeons hold them, and the great labyrinths hold the most. In the open world only 1 to 3 turn up, and seldom.'));b.append(w)};
/* one of the five places: its number, what is in it, and the button. A reroll asks once more, because what was there is lost */
let wkNew=null;
const wkRow=(w,at,place,p,name,does,fit)=>{const n=at+1,has=wkHas(n),s=E('div','lts wkr'+(p?'':' shut')+(wkNew&&wkNew.id===w.id&&wkNew.at===at&&Date.now()-wkNew.t<1500?' wknew':'')),t=E('div'),u=E('button',has?'go':'');
  t.append(E('b','',n+'. '+place+': '+(p?name:'sealed')),E('small','',p?does:'Opens with a Wakestone '+n+'.'));const say0=E('span','',p?'Reroll':'Unseal');u.append(wkIcon(n,24),say0);u.disabled=!has;u.setAttribute('aria-label',(p?'Reroll ':'Unseal ')+place+' with a Wakestone '+n+', you have '+has);
  u.onclick=()=>{if(p&&!u.classList.contains('ask')){u.classList.add('ask');say0.textContent='Sure?';setTimeout(()=>{u.classList.remove('ask');say0.textContent='Reroll'},3000);return}const k=fit();if(k)wkNew={id:k,at,t:Date.now()}};s.append(t,u);return s};
wkTidy();
