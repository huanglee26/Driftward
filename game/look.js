'use strict';
/* The Look screen: the player dresses the hero. Every name starts with lk.
   G.look is null (the usual hero) or holds only what the player chose: skin, hair, fringe, haircol, eyes, outfit, cloth, trim, pants, boots, cape,
   hat, hatc, scarfc, extras. What is missing follows the hero, or the outfit of his class. ctMe (cast.js) puts it together with lkApply.
   G.look is always replaced, never edited in place: ctMe watches for a new object. */
const LKC={skin:Object.keys(CTSKIN),hair:['spiky','short','bob','medium','long','twin','pony','bun','wavy','curly','afro','locs','braid','braids','topknot','mohawk','bald'],fringe:['spiky','straight','swept','part','open'],
 haircol:['#e8662a','#d9504a','#9a4a2e','#6b4630','#3a2a22','#2a1e2e','#e6e6ee','#9a9ac8','#ecc23e','#d8a86a','#5ab040','#2aa8c8','#3a68b8','#7a3a9a','#f08ab8'],
 eyes:['#3b9fd4','#3b6fc4','#3f9a52','#8a5a2a','#e8a83a','#d9303f','#a05ad0','#5a5a6a'],
 outfit:['tunic','vest','coat','suit','armor','robe','dress','apron','rags'],
 cloth:['#3b6fc4','#2e3f74','#1f6a7a','#3f9a52','#4a5a34','#c98a2a','#e07a3a','#c43a3a','#8a1f2e','#e86aa0','#7a4a9c','#8a5a3a','#9aa6b4','#f3eee0','#2e2a3a'],
 pants:['#5a4a3a','#3a4a7a','#4a4a5c','#2e2a3a','#2e6a3a','#8a3a2a','#c8cce0','#e8c040'],boots:['#6b3b2e','#3a2e2a','#5a5a68','#e8962a','#b03a3a','#f3eee0'],
 cape:['none','#b03a3a','#8a1f2e','#e8b040','#3f8a4a','#2e5a9a','#6a3a8a','#d8d4cc','#2a2430'],
 hat:['none','headband','bandana','beret','cap','visor','hood','straw','witch','tricorn','tophat','helmet','crown'],
 scarfc:['#d9503f','#e8973a','#f3d288','#4f9140','#2aa8c8','#3b6fc4','#8a4a9a','#f3eee0','#3a3444'],extras:['scarf','glasses','goggles','flower','elf','catears','beard','stubble','moustache','freckles','scar','eyepatch','earrings']};LKC.race=['human','elf','dwarf','cat','fox','wolf','rabbit','horned','dragon','fin','orc'];
LKC.trim=['#f3d288','#fff3d6','#c9a25a','#d9503f','#8a4a9a','#9fd8ff','#7ac25a','#2e2a3a'];LKC.hatc=LKC.cloth;
const LKN={skin:['Fair','Light','Tan','Brown','Deep','Pale','Green','Blue','Rose','Olive','Ebony','Grey','Teal','Red','Violet','Leaf'],hair:['Spiky','Short','Bob','Medium','Long','Twin tails','Ponytail','Bun','Wavy','Curly','Afro','Locs','Braid','Two braids','Topknot','Mohawk','Bald'],fringe:['Messy','Straight','Swept','Parted','Open'],
 outfit:['Tunic','Vest','Coat','Suit','Armor','Robe','Dress','Apron','Rags'],hat:['No hat','Headband','Bandana','Beret','Soft cap','Visor cap','Hood','Straw hat','Pointed hat','Tricorn','Top hat','Helmet','Crown'],
 extras:['Scarf','Glasses','Goggles','Flower','Long ears','Cat ears','Beard','Stubble','Moustache','Freckles','Scar','Eyepatch','Earrings'],race:['Human','Elf','Dwarf','Catfolk','Foxfolk','Wolfkin','Rabbitfolk','Hornkin','Drakekin','Tidefolk','Ogrekin']};
/* only known choices count, so an old or broken save can never break the drawing */
const lkClean=o=>{if(!o||typeof o!=='object')return null;const r={};for(const k in LKC){if(k==='extras'){if(Array.isArray(o.extras))r.extras=LKC.extras.filter(q=>o.extras.includes(q))}else if(LKC[k].includes(o[k]))r[k]=o[k]}return Object.keys(r).length?r:null};
/* s: the hero in his class outfit. Skin, hair and eyes always follow the player; clothes only when an own outfit is chosen */
const lkApply=(s,look)=>{const o=lkClean(look);if(!o)return s;s={...s};for(const k of['skin','hair','fringe','haircol','eyes','scarfc','race'])if(o[k])s[k]=o[k];
  if(o.outfit){for(const k of['trim','collar','belt','beltc','sleeve','cape','pants','boots'])delete s[k];s.outfit=o.outfit;s.cloth=o.cloth||LKC.cloth[0];s.trim=o.trim||LKC.trim[0];s.pants=o.pants||LKC.pants[0];s.boots=o.boots||LKC.boots[0];if(o.outfit==='robe')s.belt=true,s.beltc=s.trim}
  if(o.cape){delete s.cape;if(o.cape!=='none')s.cape=o.cape}
  if(o.hat){for(const k of['hat','hatc','plume','goggles','band'])delete s[k];if(o.hat!=='none'){s.hat=o.hat;s.hatc=o.hatc||{straw:'#e8c86a',helmet:'#b8c0cc',crown:'#f4c24a'}[o.hat]||'#d9503f'}}else if(o.hatc&&s.hat)s.hatc=o.hatc;
  if(o.extras)s.extras=o.extras;return s};
let lkTab='hair',lkWas=null,lkRaf=0,lkT=.6;
const lkSet=(k,v)=>{const o={...(G.look||{})};if(v===undefined)delete o[k];else o[k]=v;G.look=lkClean(o);save();lkDraw()};
const lkGhost=o=>({dir:0,ph:0,vx:0,vy:0,moving:false,still:0,act:null,wade:false,flash:0,flip:1,x:0,...o});
/* a picture of the hero with one thing changed, for the buttons */
const lkThumb=(k,v,z=2)=>{const o={...(G.look||{}),[k]:v,...(k==='hair'||k==='fringe'?{hat:'none'}:{})},base=ctMe(undefined,o),c=document.createElement('canvas');c.width=32;c.height=30;c.style.width=32*z+'px';c.style.height=30*z+'px';c.getContext('2d').drawImage(hrPaint(hrPose(lkGhost({dir:0})),base).c,-8,-11);return c};
const lkFrame=c=>{const x=c.getContext('2d'),t=cfg.calm?0:lkT;x.clearRect(0,0,c.width,c.height);const n=c.width/36|0;for(let i=0;i<n;i++){const d=n===1?0:[0,2,1,2][i],walk=!cfg.calm&&i===3,h=lkGhost({dir:d,still:walk?0:t,ph:walk?t*9:0,vx:walk?80:0,moving:walk,flip:walk?-1:1});x.globalAlpha=.3;x.drawImage(SH.s,i*36+18-SH.s.width/2,33);x.globalAlpha=1;hrCompose(h,ctMe());x.drawImage(hc,i*36-6,-5)}};
const lkSpin=()=>{cancelAnimationFrame(lkRaf);let last=0;const go=n=>{if($('lookSheet').hidden)return;lkRaf=requestAnimationFrame(go);if(n-last<80)return;lkT+=last?min(.2,(n-last)/1000):0;last=n;const c=$('lkView');if(c)lkFrame(c)};lkRaf=requestAnimationFrame(go)};
const lkDraw=()=>{const b=$('lookBox'),o=G.look||{},me=ctMe().s;lkFrame($('lkView'));for(const q of document.querySelectorAll('[data-lk]'))q.setAttribute('aria-pressed',q.dataset.lk===lkTab);$('lkUndo').disabled=JSON.stringify(G.look)===lkWas;$('lkPlain').disabled=!G.look;b.textContent='';
  const pics=(title,k,now,first)=>{b.append(E('h3','',title));const g=E('div','lkgrid');const add=(v,n)=>{const q=E('button','cbtn');q.append(lkThumb(k,v),E('span','',n));q.setAttribute('aria-pressed',now===v);q.onclick=()=>lkSet(k,v);g.append(q)};if(first)add(undefined,first);LKC[k].forEach((v,i)=>add(v,LKN[k][i]));b.append(g)};
  const dots=(title,k,now)=>{b.append(E('h3','',title));const g=E('div','lkdots');LKC[k].forEach((v,i)=>{const q=E('button','lkdot'+(v==='none'?' no':''));q.style.background=v==='none'?'#fff':k==='skin'?CTSKIN[v]:v;q.setAttribute('aria-label',title+' '+(v==='none'?'none':LKN[k]?LKN[k][i]:i+1));q.setAttribute('aria-pressed',now===v);q.onclick=()=>lkSet(k,v);g.append(q)});b.append(g)};
  if(lkTab==='body'){pics('People','race',me.race||'human');{const r=NLRACE[me.race||'human'];b.append(E('p','',r[2]+' '+mText(r[1])))}dots('Skin','skin',me.skin);dots('Eyes','eyes',me.eyes);
    b.append(E('h3','','Extras'));const g=E('div','lkgrid'),have=me.extras||[];LKC.extras.forEach((v,i)=>{const on=have.includes(v),next=on?have.filter(q=>q!==v):[...have,v],q=E('button','cbtn');q.append(lkThumb('extras',on?have:next),E('span','',LKN.extras[i]));q.setAttribute('aria-pressed',on);q.onclick=()=>lkSet('extras',next);g.append(q)});b.append(g);if(have.includes('scarf'))dots('Scarf color','scarfc',me.scarfc)}
  if(lkTab==='hair'){dots('Hair color','haircol',me.haircol);pics('Style','hair',me.hair);if(me.hair!=='bald')pics('Fringe','fringe',me.fringe)}
  if(lkTab==='clothes'){pics('Outfit','outfit',o.outfit,G.cls?'Class outfit':'Usual');if(o.outfit){dots('Main color','cloth',me.cloth);dots('Second color','trim',me.trim);if(!/robe|dress/.test(o.outfit))dots('Trousers','pants',me.pants);dots('Shoes','boots',me.boots)}else b.append(E('p','',G.cls?'The class outfit changes when you change class. Pick another to choose its colors.':'Pick another outfit to choose its colors.'));dots('Cape','cape',me.cape||'none')}
  if(lkTab==='hat'){pics('Hat','hat',o.hat,'With outfit');if(me.hat)dots('Hat color','hatc',me.hatc)}};
const lkOpen=()=>{closeSheets();open('lookSheet');lkWas=JSON.stringify(G.look);lkT=.6;lkDraw();lkSpin()};
/* the hero's picture at the top of the Hero screen */
const lkCard=()=>{const r=E('div','lkcard'),c=E('canvas'),q=E('button','go','Change look');c.width=36;c.height=38;lkFrame(c);q.id='lkGo';q.onclick=lkOpen;const v=E('button','','Gear');v.onclick=()=>{closeSheets();bgOpen()};const z=E('div','lkgo');z.append(q,v);r.append(c,z);return r};
const lkRandom=()=>{const r=a=>a[floor(random()*a.length)],race=random()<.6?'human':r(LKC.race),o={race,skin:r(race==='human'?['fair','light','tan','brown','deep','rose','olive','ebony']:LKC.skin),hair:r(LKC.hair.slice(0,-1)),fringe:r(LKC.fringe),haircol:r(LKC.haircol),eyes:r(LKC.eyes),outfit:r(LKC.outfit),cloth:r(LKC.cloth),trim:r(LKC.trim),pants:r(LKC.pants),boots:r(LKC.boots),cape:random()<.3?r(LKC.cape):'none',hat:random()<.5?r(LKC.hat):'none',hatc:r(LKC.hatc),scarfc:r(LKC.scarfc),extras:LKC.extras.filter(q=>random()<(q==='scarf'?.6:.12))};G.look=lkClean(o);save();lkDraw()};
SHEETS.push('lookSheet');
for(const q of document.querySelectorAll('[data-lk]'))q.onclick=()=>{lkTab=q.dataset.lk;lkDraw();$('lookBox').scrollTop=0};
$('lkRandom').onclick=lkRandom;$('lkUndo').onclick=()=>{G.look=lkClean(JSON.parse(lkWas));save();lkDraw()};$('lkPlain').onclick=()=>{G.look=null;save();lkDraw()};
