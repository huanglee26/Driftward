'use strict';
/* Swapping the main class (the owner, 30 Dec 2026). A class once held is free to take up again anywhere outside a fight and a dungeon, and each class
   remembers its skill buttons, its two weapons and, for the Tamer, the monsters that walk along. A class never held costs 1,000 Lumens, in a town.
   setClass (classes.js) does the change; this file keeps and brings back. In the save: G.kits. Names start with cw. Loaded after tamer.js. */
const CWNEW=1000;
/* why not now, in words; '' when nothing stands in the way */
const cwStop=()=>dn?'You can change your class once you are out of the dungeon.':hero.fly?'Land first.':time-foughtAt<5||time-hurtAt<5||foes.some(f=>f.mad&&f.hp>0&&!f.gone&&hypot(f.x-hero.x,f.y-hero.y)<150)?'Not in the middle of a fight.':'';
const cwKeep=()=>{if(!G.cls)return;G.kits[G.cls]={s:G.skills.map(c=>[0,1,2,3].map(j=>c?.[j]||'')),w:[G.main,G.side],t:G.team.filter(t=>t.k==='c').map(t=>t.id)}};
/* what it wore last, as far as it is still there. Skills it no longer knows are dropped by fixSlots, which runs after this */
const cwWear=k=>{const q=G.kits[k];if(!q||typeof q!=='object')return;if(Array.isArray(q.s)&&q.s.length===4&&q.s.every(Array.isArray))G.skills=q.s.map(c=>[0,1,2,3].map(j=>typeof c[j]==='string'?c[j]:''));
  const has=id=>typeof id==='string'&&G.weapons.includes(id)&&!!ltGet(id);if(Array.isArray(q.w)&&has(q.w[0])){const old=[G.main,G.side];G.main=q.w[0];G.side=has(q.w[1])&&q.w[1]!==G.main?q.w[1]:old.find(i=>has(i)&&i!==G.main)||''}
  if(k==='TA'&&Array.isArray(q.t))for(const id of q.t)if(G.cards[id]&&MONS[id]&&!G.team.some(t=>t.k==='c'&&t.id===id)&&G.team.filter(t=>t.k==='c').length<tmMax().c)G.team.push({k:'c',id})};
/* the same share of health, mana and stamina as before: changing class is no potion */
const cwShare=()=>[G.hp/maxHp(),G.mp/maxMp(),G.st/maxSt()],cwPour=r=>{const f=(q,m)=>clamp(q,0,1)*m;G.hp=max(1,round(f(r[0],maxHp())));G.mp=f(r[1],maxMp());G.st=f(r[2],maxSt())};
const cwGo=(k,then)=>{const was=G.cls;setClass(k);if(G.cls!==k)return;if(was&&!G.subs[k]&&cwSub(was)===k){G.subs[k]=was;changed()}fx.push({k:'column',x:hero.x,y:hero.y,t:0,l:.7,c:['#ffffff','#ffe27a']},{k:'ringfx',x:hero.x,y:hero.y,t:0,l:.5,c:'#ffe27a'});then?.()};
const cwSub=c=>G.subs[c]||'';
/* the classes held so far, each with its button. Used on the Hero page and on the class page of the skill tree */
const cwRows=(box,then)=>{if(!G.cls){const b=E('button','go','Choose your class');b.onclick=cwPick;box.append(b);return}
  const why=cwStop(),held=Object.keys(G.tree).filter(k=>CLASSES[k]).sort((a,b)=>(b===G.cls)-(a===G.cls)||(G.ranks[b]||0)-(G.ranks[a]||0)||(G.tree[b]?.length||0)-(G.tree[a]?.length||0)),sub=mySub(),row=(k,t,b)=>{const r=E('div','up cwr'),l=E('div');l.append(badge(k,34),E('b','',CLASSES[k].name),E('small','',t));r.append(l,b);box.append(r)};
  for(const k of held){const s=cwSub(k),n=G.tree[k].length,b=E('button',k===G.cls||why?'':'go',k===G.cls?'Now':'Swap');b.disabled=k===G.cls||!!why;b.setAttribute('aria-label',k===G.cls?CLASSES[k].name+', your class now':'Swap to '+CLASSES[k].name);b.onclick=()=>cwGo(k,then);row(k,RANKS[G.ranks[k]||0]+' rank, '+n+(n===1?' node':' nodes')+(s&&G.tree[k].includes('r3')?', with '+CLASSES[s].name:''),b)}
  if(sub&&!(sub in G.tree)){const can=inTown()&&G.lum>=CWNEW,b=E('button','','Make main');b.disabled=!can;b.setAttribute('aria-label','Make '+CLASSES[sub].name+' your main class');b.onclick=()=>cwGo(sub,then);row(sub,'Your subclass. '+CWNEW.toLocaleString('en')+' Lumens, in a town',b)}
  if(why&&held.length>1)box.append(E('p','',why))};
/* the page with all twenty */
const cwPick=()=>{closeSheets();skillTabTop='tree';open('skillSheet');pickCls=G.cls?'?':'';skillPanel()};
