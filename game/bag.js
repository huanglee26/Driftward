'use strict';
/* The gear screen, and everything that folds (the owner's wish, 27 Dec 2026). The gear screen shows the hero with a place for each thing worn, the
   active set bonuses, and the bag: compared with what you wear, sorted, and sold several at a time. bgFold makes a heading that folds its part away
   and remembers it in G.fold. Loaded after look.js. Names start with bg. */
/* ---------- folding ---------- */
const bgIsOpen=(key,def)=>typeof G.fold[key]==='boolean'?G.fold[key]:def;
const bgSetFold=(key,v)=>{G.fold[key]=v;save()};
/* returns [the whole part, the box to fill] */
const bgFold=(key,title,def=true,note='')=>{const w=E('div','fold'),h=E('button','fh'),b=E('div','fb'),on=bgIsOpen(key,def);h.append(E('span','fa'),E('b','',title));if(note)h.append(E('small','',note));const set=v=>{h.setAttribute('aria-expanded',v);b.hidden=!v};set(on);h.onclick=()=>{const v=b.hidden;set(v);bgSetFold(key,v)};w.append(h,b);w.dataset.key=key;return[w,b]};
/* the two parts of the Setup page */
for(const h of[...document.querySelectorAll('#setSheet h3')]){const l=[];for(let e=h.nextElementSibling;e&&e.tagName!=='H3'&&e.tagName!=='P';e=e.nextElementSibling)l.push(e);const[w,b]=bgFold('set '+h.textContent,h.textContent);h.replaceWith(w);b.append(...l)}

/* ---------- the menu buttons ---------- */
const bgMenu=()=>{const short=innerHeight>520&&innerHeight<=720,on=bgIsOpen('menu',!short);$('menu').classList.toggle('shut',!on);$('bMenu').textContent=on?'Hide':'Menu';$('bMenu').setAttribute('aria-expanded',on);$('bMenu').setAttribute('aria-label',on?'Hide the menu':'Show the menu')};
$('bMenu').onclick=()=>{bgSetFold('menu',$('menu').classList.contains('shut'));bgMenu()};
addEventListener('resize',bgMenu);bgMenu();

/* ---------- comparing with what you wear ---------- */
const bgStats=()=>({HP:maxHp(),MP:maxMp(),ST:maxSt(),ATK:showStat('atk'),DEF:showStat('def'),MAG:showStat('mag'),MDEF:showStat('mdef'),SPD:showStat('spd'),CRIT:parseFloat(showStat('crit')),Monsters:tmMax().c});
const bgWorn=w=>w.atk!==undefined&&w.type?G.main===w.id||G.side===w.id:grOn(w.id),bgIsArm=w=>!!w.type&&w.atk!==undefined;
/* puts the thing on for a moment, reads the stats, and puts everything back exactly as it was */
let bgAt='main'; /* the place chosen on the Gear page: things are compared with what is there */
const bgTry=w=>{const gear={...G.gear},pack=G.pack,main=G.main,p=[G.hp,G.mp,G.st],hits=grWorn.map(q=>[q,q.hits,q.at]),rh=rsHits,ra=rsAt,two=bgIsArm(w)&&bgAt==='side'&&ltGet(G.side);if(two)G.main=G.side;const c=curW(),a=bgStats();if(bgIsArm(w))G.main=w.id;else{if(!pack.includes(w.id))G.pack=[...pack,w.id];const s=w.slot==='trinket'?bgAt==='t1'||bgAt==='t2'?bgAt:!G.gear.t1?'t1':!G.gear.t2?'t2':'t1':w.slot;G.gear={...gear,[s]:w.id}}grSet();const b=bgStats();G.gear=gear;G.pack=pack;G.main=main;grSet();[G.hp,G.mp,G.st]=p;for(const[q,h,t]of hits){q.hits=h;q.at=t}rsHits=rh;rsAt=ra;
  const d=[];if(bgIsArm(w)){d.push(['Weapon ATK',w.atk-c.atk],['Weapon MAG',(w.mag||0)-(c.mag||0)])}for(const k in a)d.push([k,round((b[k]-a[k])*10)/10]);return d.filter(q=>q[1])};
const bgGain=w=>{const a=bgStats();return bgTry(w).reduce((n,[k,v])=>n+(k.startsWith('Weapon')?v/60:v/max(1,a[k])),0)};
/* the green and red line under an item */
const bgDiff=w=>{const e=E('span','bgd');if(bgWorn(w)){e.hidden=true;return e}const d=bgTry(w);if(!d.length){e.append(E('span','','Same stats as now'));return e}for(const[k,v]of d)e.append(E('span',v>0?'more':'less',k+' '+(v>0?'+':'−')+abs(v)+(k==='CRIT'?'%':'')));return e};

/* ---------- finding, sorting, selling ---------- */
let bgNew=new Set(),bgPick=null;
const bgGot=id=>{bgNew.add(id);$('bGear').classList.add('dot')};
const BGSORT={stats:'Best stats',rarity:'Rarity',fresh:'Newest'};
if(!BGSORT[G.sort])G.sort='rarity';
const bgSorted=(l,bag)=>{const w=l.map(x=>[x,bgIsArm(x)?(x.id===G.main?3:x.id===G.side?2:0):grOn(x.id)?1:0,G.sort==='fresh'?bag.indexOf(x.id):G.sort==='stats'&&!bgWorn(x)?bgGain(x):x.rar*1e4+(x.worth||0)]);return w.sort((a,b)=>b[1]-a[1]||b[2]-a[2]).map(q=>q[0])};
const bgBag=()=>grTab==='weapon'?[...new Set(G.weapons)].map(ltGet).filter(Boolean):[...new Set(G.pack)].map(grGet).filter(w=>w&&w.slot===grTab);
const bgCanSell=w=>!bgWorn(w);
const bgSell=()=>{const l=bgBag().filter(w=>bgPick?.has(w.id)&&bgCanSell(w)),n=l.reduce((s,w)=>s+ltWorth(w),0);bgPick=null;if(!l.length)return;const gone=new Set(l.map(w=>w.id));if(grTab==='weapon')G.weapons=G.weapons.filter(k=>!gone.has(k));else G.pack=G.pack.filter(k=>!gone.has(k));G.lum+=n;save();say('Sold '+l.length+(l.length===1?' item':' items')+' for '+n+' Lumens.')};
const bgTools=again=>{const r=E('div','bgt');if(!bgPick){const s=E('button','','Sort: '+BGSORT[G.sort]),m=E('button','','Sell several');s.onclick=()=>{const k=Object.keys(BGSORT);G.sort=k[(k.indexOf(G.sort)+1)%k.length];save();again()};m.onclick=()=>{bgPick=new Set();again()};m.disabled=!bgBag().some(bgCanSell);r.append(s,m);return r}
  const a=E('button','','Choose low rarity'),c=E('button','','Cancel');a.setAttribute('aria-label','Choose everything Common, Uncommon and Rare that is not in use');a.onclick=()=>{for(const w of bgBag())if(w.rar<3&&!w.set&&bgCanSell(w))bgPick.add(w.id);again()};c.onclick=()=>{bgPick=null;again()};r.append(a,c);return r};

/* ---------- into the hand ----------
   A label tells where a thing is and cannot be pressed; a button does what it says (the owner, 29 Dec: it was confusing which to press). */
const bgHold=(id,k)=>{const o=k==='main'?'side':'main';if(G[o]===id)G[o]=G[k];G[k]=id;if(!G.main)G.main=id;showWeapon();save();say(ltGet(id).name+' is in your '+(k==='main'?'main':'second')+' hand.')};
/* the right side of a weapon: a label when it is in the chosen hand, else one button. The hand is chosen at the top of the page */
const bgEquip=(w,again)=>{const k=bgAt==='side'?'side':'main';if(G[k]===w.id)return E('span','bgtag',k==='main'?'Main hand':'Second hand');const u=E('button','go','Equip');u.setAttribute('aria-label','Equip '+w.name+' in your '+(k==='main'?'main':'second')+' hand');u.onclick=()=>{bgHold(w.id,k);again()};return u};

/* ---------- the places for each thing worn (drawn by uxmenu.js) ---------- */
const BGPLACE=[['head','Helmet','head'],['main','Main','weapon'],['body','Armor','body'],['side','Second','weapon'],['t1','Trinket','trinket'],['t2','Trinket','trinket']];

/* ---------- set bonuses, all in one place ---------- */
const bgSets=()=>{const l=[];for(const r in RSET){const n=rsHave[r]||0;if(n>1)l.push([rsTier(n),RSET[r].name+', '+n+' of 5','rs '+r,()=>[rsCard(r)]])}for(const s in WSET){const n=wsAll(s);if(n>1)l.push([wsTier(n),WSET[s].name+', '+n+' pieces','ws '+s,()=>[wsBox(s,n)]])}return l.sort((a,b)=>b[0]-a[0])};
const bgSetPart=()=>{const l=bgSets(),[w,b]=bgFold('gear sets','Set bonuses',true,l.length?l.length+' active':'none yet');if(!l.length)b.append(E('p','','Wear two or more things from the same legend or region: weapon, helmet, armor and trinkets.'));for(const[,n,k,f]of l){const[x,y]=bgFold(k,n,false);x.classList.add('in');y.append(...f());b.append(x)}return w};

const bgPanel=()=>{const s=$('gearSheet'),b=$('gearBox'),y=s.scrollTop;b.textContent='';$('gearLum').textContent=G.lum.toLocaleString('en')+' Lumens';if(crTab){b.classList.toggle('umflat',crTab==='mats');umInfoG.hidden=true;crPanel(b,bgPanel);s.scrollTop=y;return}b.classList.add('umflat');crSeg(b,bgPanel);umGear(b,bgPanel);grPanel(b,bgPanel);b.append(bgSetPart());
  if(bgPick){const l=bgBag().filter(w=>bgPick.has(w.id)),n=l.reduce((q,w)=>q+ltWorth(w),0),r=E('div','bgsell'),q=E('button','go',l.length?'Sell '+l.length+' for '+n+' Lumens':'Choose what to sell');q.disabled=!l.length;q.onclick=()=>{bgSell();bgPanel()};r.append(q);b.append(r)}s.scrollTop=y};
SHEETS.push('gearSheet');
const bgOpen=()=>{const was=!$('gearSheet').hidden;open('gearSheet');if(was)return;bgPick=null;crKeep=false;crSaid='';const wide=innerWidth>innerHeight;umPlace();if(!crTab)umPick(wide?umAt(bgAt)?.id||'-':'-');bgPanel();umBack('gearSheet');$('bGear').classList.remove('dot')};
$('bGear').onclick=bgOpen;$('gearSheet').querySelector('[data-close]').onclick=()=>closeSheets();
