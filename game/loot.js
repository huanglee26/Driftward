'use strict';
/* Loot: every found or bought weapon is its own copy, with a maker and up to five random attachments, one in each place.
   The copy is a short text that holds everything, so saves stay simple: base~MPp1Pp2 (maker letter, then two letters and a grade for each
   attachment), such as w_rifle~oLo1Hm3. Loaded after arms.js, before combat.js. Names start with lt.
   Attachments change basic attacks; arms.js reads the result with wpMod(W) and gunOf(W). */
const LTMAX=5,LTBAG=60,LTQ=[0,1,1.4,1.8],LTG=['','I','II','III'];
const ltGroup=w=>/gun|bow|staff/.test(w.type)?w.type:'melee';
const LTSLOT={gun:['Barrel','Magazine','Grip','Sight','Core'],bow:['Limbs','String','Grip','Sight','Core'],staff:['Focus','Shaft','Grip','Ring','Core'],melee:['Edge','Guard','Grip','Pommel','Core']};
const ltPc=v=>round(v*100)+'%';
/* id: [place, name, who can have it, what it adds at strength q, what the player reads] */
const LTPART={
 Lo:[0,'Long','gun bow staff melee',q=>({rng:.15*q}),q=>'+'+ltPc(.15*q)+' reach'],
 Hv:[0,'Heavy','gun bow staff melee',q=>({dmg:.28*q,spd:-.1}),q=>'+'+ltPc(.28*q)+' damage, 10% slower'],
 Sp:[0,'Split','gun bow staff',q=>({fan:2,fm:.16*q}),q=>'Two more shots at '+ltPc(.16*q)+' damage'],
 Pi:[0,'Piercing','gun bow staff',q=>({pierce:round(q*1.2),dmg:.06*q}),q=>'Passes through '+round(q*1.2)+' more, +'+ltPc(.06*q)+' damage'],
 Ga:[0,'Gale','melee',q=>({wv:.35*q}),q=>'The last hit sends out a wave at '+ltPc(.35*q)+' damage'],
 Cl:[0,'Cleaving','melee',q=>({arc:.35*q,dmg:.08*q}),q=>'Hits a wider area, +'+ltPc(.08*q)+' damage'],
 Qk:[1,'Quick','gun bow staff melee',q=>({spd:.13*q}),q=>'Attacks '+ltPc(.13*q)+' faster'],
 Bm:[1,'Extended','gun',q=>({mm:.4*q}),q=>'+'+ltPc(.4*q)+' rounds, at least one'],
 Fl:[1,'Swift','gun',q=>({rl:.22*q}),q=>'Reloads '+ltPc(.22*q)+' faster'],
 Fr:[1,'Lucky','gun',q=>({free:.14*q}),q=>ltPc(.14*q)+' chance not to use a round'],
 Dw:[1,'Light','bow',q=>({dw:.25*q}),q=>'Draws '+ltPc(.25*q)+' faster'],
 Eo:[1,'Echoing','bow staff melee',q=>({dbl:.15*q}),q=>ltPc(.15*q)+' chance to hit again for half'],
 Mp:[1,'Mystic','staff',q=>({mpx:2*q}),q=>'Returns '+round(2*q)+' more mana a hit'],
 Cr:[2,'Keen','gun bow staff melee',q=>({crit:.09*q}),q=>'+'+ltPc(.09*q)+' critical chance'],
 Le:[2,'Leeching','gun bow staff melee',q=>({drain:.02*q}),q=>'Heals '+round(.02*q*1000)/10+'% of the damage'],
 St:[2,'Weighted','gun bow staff melee',q=>({brk:.8*q}),q=>'+'+ltPc(.4*q)+' stagger'],
 Ry:[2,'Rhythmic','gun bow staff melee',q=>({ra:.02*q}),q=>'+'+ltPc(.02*q)+' damage for each hit in a row, up to 10'],
 Gu:[2,'Guarded','gun bow staff melee',q=>({tough:.06*q}),q=>'Take '+ltPc(.06*q)+' less damage'],
 Sw:[2,'Ready','gun bow staff melee',q=>({sw:.25*q}),q=>'+'+ltPc(.25*q)+' damage for 4 s after a swap'],
 Hm:[3,'Seeking','gun bow staff',q=>({home:4*q,dmg:.05*q}),q=>'Shots turn toward enemies, +'+ltPc(.05*q)+' damage'],
 Wk:[3,'Hunter’s','gun bow staff melee',q=>({wk:.2*q}),q=>'+'+ltPc(.2*q)+' damage on a weakness'],
 Op:[3,'Opening','gun bow staff melee',q=>({op:.5*q}),q=>'+'+ltPc(.5*q)+' damage to enemies at full HP'],
 Ex:[3,'Final','gun bow staff melee',q=>({ex:.4*q}),q=>'+'+ltPc(.4*q)+' damage below 25% HP'],
 By:[3,'Breaching','gun bow staff melee',q=>({byp:.2*q}),q=>'Ignores '+ltPc(.2*q)+' of the shield'],
 Ri:[3,'Ricochet','gun bow staff melee',q=>({ric:.18*q}),q=>ltPc(.18*q)+' chance to jump to another enemy'],
 fi:[4,'Fire','gun bow staff melee',q=>({el3:'fire',ails:[['burn',.1*q]]}),q=>'Adds fire, '+ltPc(.1*q)+' to burn'],
 ic:[4,'Ice','gun bow staff melee',q=>({el3:'ice',ails:[['slow',.12*q]]}),q=>'Adds ice, '+ltPc(.12*q)+' to slow'],
 th:[4,'Storm','gun bow staff melee',q=>({el3:'thunder',ails:[['stun',.03*q]]}),q=>'Adds storm, '+ltPc(.03*q)+' to stun'],
 dk:[4,'Dark','gun bow staff melee',q=>({el3:'dark',ails:[['poison',.1*q]]}),q=>'Adds dark, '+ltPc(.1*q)+' to poison'],
 wi:[4,'Wind','gun bow staff melee',q=>({el3:'wind',spd:.05*q}),q=>'Adds wind, '+ltPc(.05*q)+' faster'],
 wa:[4,'Water','gun bow staff melee',q=>({el3:'water',drain:.01*q}),q=>'Adds water, heals '+round(.01*q*1000)/10+'% of the damage'],
 ea:[4,'Earth','gun bow staff melee',q=>({el3:'earth',brk:.4*q}),q=>'Adds earth, +'+ltPc(.2*q)+' stagger'],
 li:[4,'Light','gun bow staff melee',q=>({el3:'light',crit:.04*q}),q=>'Adds light, +'+ltPc(.04*q)+' critical chance'],
 bl:[4,'Blast','gun bow staff melee',q=>({boomC:.1*q}),q=>ltPc(.1*q)+' chance to explode on a hit'],
 lu:[4,'Fortune','gun bow staff melee',q=>({lum:.12*q}),q=>'+'+ltPc(.12*q)+' Lumens from enemies']};
/* makers: each builds every kind of weapon in its own way. [name, colour, effect, text] */
const LTMAKER={
 o:['Oxheart','#b04a34',()=>({dmg:.2,spd:-.1,ric:.12}),()=>'20% stronger, 10% slower, hits may ricochet'],
 e:['Embermere','#e8823a',()=>({ailx:.5}),()=>'Always has a Core. Ailments land 50% more often'],
 t:['Tinkerby','#5aa862',()=>({swB:1}),()=>'The first hit after a weapon swap explodes'],
 b:['Bangwell','#e0b030',()=>({boomC:.16,dmg:-.05}),()=>'16% chance to explode on a hit, 5% weaker'],
 q:['Quickgale','#58b4d4',()=>({ramp:.03}),()=>'Speeds up while you keep attacking, up to 30%'],
 s:['Steadfast','#d8d2c0',()=>({tough:.12,crit:.05}),()=>'Take 12% less damage, +5% critical chance'],
 h:['Hawkmere','#5a6ad0',g=>g==='melee'?{rng:.12,crit:.07}:{home:4,rng:.12},g=>g==='melee'?'+12% reach, +7% critical chance':'Shots turn toward enemies, +12% reach'],
 k:['Kettleworks','#b0608c',g=>g==='gun'?{mm:1,rl:-.35}:g==='bow'?{dw:.3,dmg:.05}:{fin:.35},g=>g==='gun'?'Twice the rounds, 35% slower reload':g==='bow'?'Draws 30% faster, +5% damage':'The last hit of a combo is 35% stronger']};

const ltMemo=new Map();
/* any weapon by its id: a plain one, or a copy with attachments. A damaged id gives the plain weapon, never nothing. */
const ltGet=id=>{if(!id)return;if(WEAP[id])return WEAP[id];let w=ltMemo.get(id);if(w)return w;const[base,code='']=String(id).split('~'),B=WEAP[base];if(!B)return;
  const g=ltGroup(B),parts=[];for(let i=1;i+2<code.length;i+=3){const k=code.slice(i,i+2),n=+code[i+2],P=LTPART[k];if(P&&n>0&&n<4&&P[2].split(' ').includes(g)&&!parts.some(p=>p.at===P[0]))parts.push({k,n,at:P[0]})}
  parts.sort((a,b)=>a.at-b.at);const m=LTMAKER[code[0]]?code[0]:'',sum=parts.reduce((s,p)=>s+p.n,0);w={...B,mod:undefined,gun:undefined,id,base,maker:m,parts,name:(m?LTMAKER[m][0]+' ':'')+B.name,price:B.price?round(B.price*(1+(m?.1:0)+sum*.14)/5)*5:0,worth:(B.price||B.atk*30)*(1+sum*.14)};
  if(ltMemo.size>600)ltMemo.clear();ltMemo.set(id,w);return w};
const ltId=(base,maker,parts)=>maker||parts.length?base+'~'+(maker||'_')+[...parts].sort((a,b)=>a.at-b.at).map(p=>p.k+p.n).join(''):base;
const ltPool=(w,at)=>Object.keys(LTPART).filter(k=>LTPART[k][0]===at&&!LTPART[k][5]&&LTPART[k][2].split(' ').includes(ltGroup(w)));
const ltPart=(w,at,luck,R,not)=>{const u=R(),own=Object.keys(LTPART).filter(k=>LTPART[k][0]===at&&k!==not&&LTPART[k][5]&&(w.set?LTPART[k][5]===w.set:k!=='RS')),l=own.length&&u<(w.set?.45:.03)?own:ltPool(w,at).filter(k=>k!==not),r=R()-luck*.12;return{k:l[floor(R()*l.length)],n:r<.08?3:r<.34?2:1,at}};
/* a random copy. n attachments (or by chance), luck 0 to 3. Named weapons (Unique, Legendary) have no maker. */
const ltRoll=(base,luck=0,R=random,n=-1)=>{const w=WEAP[base];if(n<0){const r=R();n=[.16,.52,.78,.92,.98].findIndex(v=>r<v);if(n<0)n=5;n=min(LTMAX,n+floor(luck*.7+R()*.6))}
  const maker=w.rar>3||w.set?'':'oetbqshk'[floor(R()*8)],at=[0,1,2,3,4].map(i=>[maker==='e'&&i===4?-1:R(),i]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]);if(maker==='e')n=max(1,n);
  return ltId(base,maker,at.slice(0,n).map(i=>ltPart(w,i,luck,R)))};
/* everything that changes a weapon's basic attack, in one object: the weapon's own line in WMOD, its maker, its attachments */
const ltMods=W=>{const o={...(WMOD[W.base]||{})},add=l=>{for(const k in l)if(k==='ails')o.ails=(o.ails||[]).concat(l.ails);else if(k==='el3')o.el3=l.el3;else if(k==='fm')o.fm=max(o.fm||0,l.fm);else o[k]=(o[k]||0)+l[k]};
  const g=ltGroup(W);if(W.maker)add(LTMAKER[W.maker][2](g));for(const p of W.parts||[])add(LTPART[p.k][3](LTQ[p.n]));if(o.ail)o.ails=[o.ail].concat(o.ails||[]);
  if(o.wv){if(o.wave){o.wm+=o.wv*.4}else{o.wave='last';o.wm=o.wv;o.wp=3}}return o};
const ltPips=w=>{const e=E('span','ltp');for(let i=0;i<LTMAX;i++){const p=(w.parts||[]).find(p=>p.at===i);e.append(E('i',p?'g'+p.n:''))}e.setAttribute('role','img');e.setAttribute('aria-label',(w.parts||[]).length+' of '+LTMAX+' attachments');return e};
const ltName=p=>LTPART[p.k][1]+' '+LTG[p.n],ltDoes=p=>LTPART[p.k][4](LTQ[p.n]);
const ltList=w=>(w.parts||[]).map(ltName).join(', ');

/* ---------- at a smithy: fit an attachment into an empty place, or change one ---------- */
const ltCost=(w,at)=>{const p=(w.parts||[]).find(p=>p.at===at),n=(w.parts||[]).length;return round((p?50:80)*(1+LV*.12)*(1+n*.35)/5)*5};
const ltFit=(id,at)=>{const w=ltGet(id),c=w&&ltCost(w,at),i=G.weapons.indexOf(id);if(!w||i<0)return;if(G.lum<c){say('You need '+c+' Lumens.');return}
  const old=(w.parts||[]).find(p=>p.at===at),rest=(w.parts||[]).filter(p=>p.at!==at);let key='',p;for(let t=0;t<30&&(!key||G.weapons.includes(key));t++){p=ltPart(w,at,1,random,old?.k);key=ltId(w.base,w.maker,rest.concat(p))}
  if(G.weapons.includes(key))return;G.lum-=c;G.weapons[i]=key;if(G.main===id)G.main=key;if(G.side===id)G.side=key;showWeapon();save();say('Fitted '+ltName(p)+': '+ltDoes(p)+'.',4200);return key};
const ltWorth=w=>max(30,round((w.worth||w.price||w.atk*30)*.3));
const ltSell=id=>{if(G.weapons.length<2||id===G.main)return;const w=ltGet(id);G.weapons=G.weapons.filter(k=>k!==id);if(G.side===id)G.side='';G.lum+=ltWorth(w);showWeapon();save();say('Sold '+w.name+' for '+ltWorth(w)+' Lumens.')};
/* the weapon list. One weapon is open at a time and shows its five places. */
let ltOpen='';
const ltCard=(w,smith,again)=>{const d=E('div','ltc'),r=E('div','up'),l=E('button','ltn'),q=E('div','two'),op=ltOpen===w.id;l.append(wpIcon(w.id,32),E('b','',w.name),E('small','',WT[w.type].n+', ATK '+w.atk+(w.mag?', MAG '+w.mag:'')),ltPips(w),bgDiff(w));if(bgNew.has(w.id))l.querySelector('small').append(E('span','newt',' New'));l.setAttribute('aria-expanded',op);l.onclick=()=>{ltOpen=op?'-':w.id;again()};
  for(const[k,n]of[['main','Main'],['side','Second']]){const u=E('button',G[k]===w.id?'on':'',n);u.setAttribute('aria-pressed',G[k]===w.id);u.onclick=()=>{const o=k==='main'?'side':'main';if(G[o]===w.id)G[o]=G[k];G[k]=w.id;if(!G.main)G.main=w.id;ltOpen=w.id;showWeapon();save();again()};q.append(u)}r.append(l,bgPick?bgBox(w,again):q);d.append(r);if(!op)return d;
  d.append(E('p','ltt',RARITY[w.rar]+'. '+wText(w)+'. '+wpText(w)+'.'));if(armMul(w.type)<1)d.append(E('p','ltt weaker',round(armMul(w.type)*100)+'% strength for your class'));if(w.maker)d.append(E('p','ltt',LTMAKER[w.maker][0]+': '+LTMAKER[w.maker][3](ltGroup(w))+'.'));d.append(...wsCard(w));
  const[pw,pb]=bgFold('parts','Attachments, '+(w.parts||[]).length+' of 5');d.append(pw);LTSLOT[ltGroup(w)].forEach((n,at)=>{const p=(w.parts||[]).find(p=>p.at===at),s=E('div','lts'),t=E('div');t.append(E('b','',n+': '+(p?ltName(p):'empty')));if(p)t.append(E('small','',ltDoes(p)));s.append(t);if(smith){const c=ltCost(w,at),u=E('button',G.lum>=c?'go':'',(p?'Change ':'Fit ')+c);u.setAttribute('aria-label',(p?'Change ':'Fit ')+n+' for '+c+' Lumens');u.disabled=G.lum<c;u.onclick=()=>{const k=ltFit(w.id,at);if(k)ltOpen=k;again()};s.append(u)}pb.append(s)});
  if(w.id!==G.main&&G.weapons.length>1){const u=E('button','lte','Sell for '+ltWorth(w)+' Lumens');u.onclick=()=>{ltSell(w.id);again()};d.append(u)}return d};
