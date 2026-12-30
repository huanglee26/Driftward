'use strict';
/* The monster book: every monster the hero has seen (the owner, 30 Dec 2026: "add a database for seen monsters"). It is the second page of Cards.
   G.met[id] = {n: seen, k: beaten, w: where first, d: day first (days since 1970)}. A monster counts as seen once it has been on the screen for a moment;
   each one counts once. What the book tells grows: seen = name, picture, tale, where it lives; beaten or sealed = what it leaves behind; weaknesses as
   the hero finds them out (knows() in combat.js). Of those not yet seen it shows a shadow, their homeland and climate, so one can go and look.
   Names start with fg. Loaded after seal.js and uxcard.js; rpg.js calls fgSlow, fgFell, fgPanel. The look belongs to the UI chat (ux.css, "monster book"). */
let fgTab='',fgSort='near',fgFind='',fgPick='';
const fgReal=m=>!!m&&MONS[m.id]===m&&MON.includes(m),fgSeen=id=>!!G.met[id],fgKnown=id=>!!(G.met[id]?.k||G.cards[id]);
const fgWhere=()=>{if(dn)return'a dungeon';if(inRealm(hero.y))return'the far south';if(cfg.mode!=='earth')return'';const t=nearTown(hero.x,hero.y,4200)?.t;return t?t.name+', '+t.country:'the open sea'};
const fgToday=()=>{const d=new Date();return round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)};
const fgNote=(m,quiet)=>{if(!fgReal(m))return false;const o=G.met[m.id];if(o){o.n++;return false}G.met[m.id]={n:1,k:0,w:quiet?'':fgWhere(),d:quiet?0:fgToday()};return true};
/* five times a second: who stands on the screen, alive and in the open */
const fgSlow=()=>{for(const s of foes){if(s.fg||s.gone||s.hp<=0||s.dead||s.prop||s.fake||s.kin||s.trap||!s.m)continue;if(abs(s.x-cam.x)>VW/2-6||s.y-cam.y>VH/2-4||cam.y-s.y>VH/2-14){s.fgt=0;continue}if((s.fgt=(s.fgt||0)+1)<3)continue;s.fg=1;if(fgNote(s.m))fx.push({k:'num',x:s.x,y:s.y-s.z-dpH(s.m)-6,t:0,l:1.5,n:'New',c:'#8fe4ff'})}};
const fgFell=s=>{if(!s.mine||s.prop||s.fake||s.kin||s.small||s.trap||!fgReal(s.m))return;if(!s.fg){s.fg=1;fgNote(s.m)}G.met[s.m.id].k++};
/* saves: drop what is broken; what an older save has sealed or found weak was surely seen */
const fgTidy=()=>{if(!G.met||typeof G.met!=='object'||Array.isArray(G.met))G.met={};const num=v=>Number.isFinite(v)&&v>0?floor(v):0;for(const id in G.met){const o=G.met[id];if(!MONS[id]||!o||typeof o!=='object'){delete G.met[id];continue}G.met[id]={n:max(1,num(o.n)),k:num(o.k),w:typeof o.w==='string'?o.w.slice(0,80):'',d:num(o.d)}}for(const id of[...Object.keys(G.cards||{}),...Object.keys(G.known||{})])if(MONS[id]&&!G.met[id])fgNote(MONS[id],true)};
fgTidy();
/* ---------- the page ---------- */
const FGPAGES=()=>[['near','Near here'],['seen','Seen'],...Object.entries(REGIONS),['wide','Whole world'],['water','Water']];
const fgLand=m=>m.land?HBLAND[m.land].replace(' of America',''):'';
const fgOf=k=>{const l=k==='near'?hbAround(hero.x,hero.y):k==='seen'?MON.filter(m=>fgSeen(m.id)):k==='water'?MON.filter(m=>/water|sea/.test(m.area)):k==='wide'?MON.filter(m=>!m.land&&!/water|sea/.test(m.area)):MON.filter(m=>hbReg(m.land)===k);return l.sort((a,b)=>fgSeen(b.id)-fgSeen(a.id)||a.tier-b.tier||(a.name<b.name?-1:1))};
const fgDay=d=>new Date(d*864e5+432e5).toLocaleDateString('en-GB',{timeZone:'UTC',day:'numeric',month:'short',year:'numeric'});
const fgWhen=m=>/n/.test(m.fl)?', by night':/d/.test(m.fl)?', by day':m.only?', on certain days of the year':'';
const fgHome=m=>(m.land?fgLand(m)+': ':'')+hbSay(m)+fgWhen(m);
/* a page of the Cards sheet: the row of two tabs above everything */
const fgTabs=()=>{let r=$('fgTabs');if(!r){r=E('div','seg');r.id='fgTabs';r.setAttribute('aria-label','Parts of the Cards page');for(const[k,n]of[['','Cards'],['book','Monster book']]){const b=E('button','',n);b.dataset.fg=k;b.onclick=()=>{fgTab=k;fgPick='';cardList();$('cardSheet').scrollTop=0};r.append(b)}$('cardCount').before(r)}for(const b of r.children)b.setAttribute('aria-pressed',b.dataset.fg===fgTab)};
const fgTile=m=>{const s=fgSeen(m.id),b=E('button','fgt t'+m.tier+(s?'':' un')+(fgPick===m.id?' on':''));b.append(slFace(m.id,56,1,!s,true),E('span','',s?m.name:'Not seen yet'));if(G.cards[m.id]){const i=E('i','','Sealed');b.append(i)}b.dataset.m=m.id;b.setAttribute('aria-pressed',fgPick===m.id);b.onclick=()=>{fgShow(fgPick===m.id?'':m.id);if(fgPick)$('cardInfo').scrollIntoView({block:'nearest'})};return b};
/* opens one page, or none, without drawing the list again */
const fgShow=id=>{fgPick=id;for(const b of $('cardGrid').querySelectorAll('.fgt')){const on=b.dataset.m===id;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)}if(id)fgInfo(MONS[id]);else $('cardInfo').hidden=true};
const fgInfo=m=>{const box=$('cardInfo'),s=fgSeen(m.id),o=G.met[m.id];box.hidden=false;box.textContent='';const pic=E('div','fgpic'),t=E('div','ct'),row=(k,v)=>{const p=E('p','fgr');p.append(E('b','',k+' '),v);t.append(p)};pic.append(slFace(m.id,104,1,!s,true));if(!s)pic.firstChild.className='un';
  t.append(E('h3','',s?m.name:'Not seen yet'),E('p','sub',TIER[m.tier]+(s?', '+anType(m).toLowerCase():'')));row('Lives in',fgHome(m)+'.');if(!s){t.append(E('p','sub','See it once and its page fills in.'));box.append(pic,t);return}
  if(o.w)row('First seen',(o.w==='the open sea'||o.w==='the far south'?'in ':/dungeon/.test(o.w)?'in ':'near ')+o.w+(o.d?', '+fgDay(o.d):'')+'.');row('So far','seen '+o.n+', beaten '+o.k+', sealed '+(G.cards[m.id]||0)+'.');
  const w=m.weak.filter(k=>knows(m,k)).map(k=>k==='thunder'?'storm':k);row('Weak to',w.length?w.join(', ')+(w.length<m.weak.length?', and something else':'')+'.':'not found out yet.');
  const T=crTable(m).map(q=>CRM[q.k].name);row('Leaves behind',fgKnown(m.id)?T.join(', ')+'.':'beat one to find out.');if(m.lore)t.append(E('p','',m.lore));
  if(G.cards[m.id]){const b=E('button','','Open its card');b.onclick=()=>{fgTab='';fgPick='';cardList();slInfo(m)};t.append(b)}const x=E('button','','Close page');x.onclick=()=>fgShow('');t.append(x);box.append(pic,t)};
const fgPage=()=>{const box=$('cardGrid'),all=MON.filter(m=>fgSeen(m.id)).length;$('cardCount').textContent=all+' of '+MON.length+' monsters seen';box.textContent='';$('cardInfo').hidden=true;if(fgPick)fgInfo(MONS[fgPick]);
  const f=E('input');f.type='text';f.id='fgFind';f.placeholder='Search by name or country';f.setAttribute('aria-label','Search the monster book');f.value=fgFind;f.autocomplete='off';const chips=E('div','hdt fgc'),list=E('div','fgg'),note=E('p','sub fgn');
  const fill=()=>{const q=fgFind.trim().toLowerCase(),l=(q?fgOf('seen').filter(m=>m.name.toLowerCase().includes(q)).concat(MON.filter(m=>m.land&&fgLand(m).toLowerCase().includes(q))).filter((m,i,a)=>a.indexOf(m)===i):fgOf(fgSort));list.textContent='';chips.hidden=!!q;const n=l.filter(m=>fgSeen(m.id)).length;note.textContent=l.length?q||fgSort==='seen'?l.length+(l.length===1?' monster':' monsters'):n+' of '+l.length+' seen'+(fgSort==='near'?' of those that live around here':''):q?'No monster you have seen has this name, and no country.':'Nothing yet. Go out and meet some.';for(const m of l)list.append(fgTile(m))};
  f.oninput=()=>{fgFind=f.value;fill()};for(const[k,n]of FGPAGES()){const b=E('button',fgSort===k?'on':'',n);b.setAttribute('aria-pressed',fgSort===k);b.onclick=()=>{fgSort=k;fgPick='';fgPage()};chips.append(b)}box.append(f,chips,note,list);fill();const on=chips.querySelector('.on');if(on)chips.scrollLeft=max(0,on.offsetLeft-chips.offsetLeft-60)};
/* true if the book is open instead of the cards */
const fgPanel=()=>{fgTabs();if(fgTab!=='book')return false;fgPage();return true};
