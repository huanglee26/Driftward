'use strict';
/* Stalls and what is on them (the owner's wish, 29 Dec 2026): not only skills but weapons, clothes and useful things, and every stall different;
   skills are bought as scrolls, books and tomes, and read. Things to use live in G.items, unread books in G.books. Names start with mk. Loaded after learn.js. */

/* ---------- trades ---------- what they are called, and what lies on the stall: books, weapons, gear, goods */
const MKT={mixed:['Merchant',{b:2,w:1,g:1,i:3}],books:['Bookseller',{b:6,i:['map','ink']}],arms:['Arms dealer',{w:5,i:['ember','antidote']}],wear:['Outfitter',{g:5,i:['charm','oil']}],cure:['Apothecary',{b:1,i:['antidote','red','blue','ember','oil','bread']}],road:['Travelling merchant',{b:3,w:2,g:2,i:['charm','oil','map']}]};
const MKSLOT=['books','arms','wear','cure'];
/* a town has the merchant it always had, and from a certain size stalls of their own trade (numbers 60 to 63) */
const mkSlots=t=>{const n=t.size>=5?4:t.size>=3?2:t.size>=1?1:0,a=floor(H(t.i,5,2950)*4);return Array.from({length:n},(_,i)=>60+(a+i)%4)};
const mkTrade=o=>{if(o.wf)return'road';const n=o.key?+String(o.key).split(':')[1]:0;return n>=60&&n<64?MKSLOT[n-60]:'mixed'};

/* ---------- goods ---------- [name, price in remedies, what it does] */
const MKI={antidote:['Antidote',1,'Ends every ailment, even venom.'],bread:['Bread',.35,'Restores 30% HP. Not in a fight.'],red:['Red vial',1.1,'Restores 40% HP at once. Then no vial for 25 seconds.'],blue:['Blue vial',.9,'Restores 60% mana and stamina at once. Then no vial for 25 seconds.'],
 ember:['Ember tonic',1.6,'Damage +15% for 90 seconds.'],oil:['Lamp oil',.8,'Your light reaches much farther in the dark, for 5 minutes.'],ink:['Seal ink',1.4,'Your next seal holds a quarter better.'],map:['Scrap of a map',1.8,'Shows the way to a place nobody has told you of.'],
 charm:['Bell charm',4,'If you would faint, it rings, and you stand with 30% HP. Once. It is silent behind closed doors.']};
const mkHas=k=>max(0,floor(G.items?.[k])||0),mkPut=(k,n=1)=>{G.items={...G.items,[k]:clamp(mkHas(k)+n,0,99)};save()},mkCost=(k,o)=>round((40+LV*6)*MKI[k][1]*bdPrice(o)/5)*5;
let mkRest=-99;
const mkFx=(t,c)=>{puff(hero.x,hero.y,18,c,34,60);fx.push({k:'num',x:hero.x,y:hero.y-32,t:0,l:1.1,n:t,c})};
/* uses one. Returns '' when it worked, or why it did not */
const mkUse=k=>{if(!mkHas(k)||!MKI[k])return'You have none left.';if(hero.fly)return'Not in the air.';const fight=time-foughtAt<5;
  if(k==='antidote'){if(!Object.keys(hail).some(q=>hail[q]>0))return'You have no ailment.';mkPut(k,-1);for(const q in hail)hail[q]=0;mkFx('Cured','#b8f07a');return''}
  if(k==='bread'){if(fight)return'Not in a fight.';if(G.hp>=maxHp())return'You are not hungry.';G.hp=min(maxHp(),G.hp+maxHp()*.3);mkFx('+'+round(maxHp()*.3),'#f0d8a0')}
  if(k==='red'||k==='blue'){if(time<mkRest)return'Your stomach is still turning. Wait '+ceil2(mkRest-time)+' seconds.';if(k==='red'){if(G.hp>=maxHp())return'You are not hurt.';G.hp=min(maxHp(),G.hp+maxHp()*.4);mkFx('+'+round(maxHp()*.4),'#ff9a8a')}else{G.mp=min(maxMp(),G.mp+maxMp()*.6);G.st=min(maxSt(),G.st+maxSt()*.6);mkFx('Clear-headed','#8fd0ff')}mkRest=time+25}
  if(k==='ember'){hero.might=max(hero.mightT>0?hero.might:1,1.15);hero.mightT=max(hero.mightT||0,90);mkFx('Damage +15%','#ffb45e')}
  if(k==='oil'){hero.oil=time+300;mkFx('The dark steps back','#ffe08a')}
  if(k==='ink'){if(hero.ink)return'Your cards are inked already.';hero.ink=1;mkFx('Inked','#c8a8ff')}
  if(k==='map'){const s=dn?null:sitesNear(hero.x,hero.y,5200).filter(s=>!G.sites['f'+s.key]&&PER[s.kind]).sort((a,b)=>hypot(a.x-hero.x,a.y-hero.y)-hypot(b.x-hero.x,b.y-hero.y))[0];if(!s)return'You know every place this scrap shows.';G.stop={name:'The place on the scrap',x:s.x,y:s.y}}
  if(k==='charm')return'It rings by itself, when it has to.';mkPut(k,-1);return''};
/* called by faint. True when the charm rang */
const mkRing=()=>{if(!mkHas('charm')||dn&&dn.seal)return false;mkPut('charm',-1);G.hp=round(maxHp()*.3);hero.flash=2;fx.push({k:'column',x:hero.x,y:hero.y,t:0,l:1,c:['#ffffff','#ffd25e']},{k:'ringfx',x:hero.x,y:hero.y,t:0,l:.7,c:'#ffe27a'});say('The bell charm rang, and broke.',3000);return true};

/* ---------- books ---------- the rarer the skill, the heavier the book */
const mkForm=s=>s.ult||s.rar>=4?'Tome':s.rar>=2?'Book':'Scroll',mkName=s=>mkForm(s)+' of '+s.name;
const mkRead=id=>{if(!(G.books||[]).includes(id))return'';G.books=G.books.filter(b=>b!==id);const s=SKILLS[id],t=s&&!known(s)?lnLearn(s):'';if(!t){save();say('You know every page of it already.',2600)}return t};
const mkTidy=()=>{const i={};if(G.items&&!Array.isArray(G.items))for(const k in G.items)if(MKI[k]&&G.items[k]>0)i[k]=min(99,floor(G.items[k]));G.items=i;G.books=Array.isArray(G.books)?[...new Set(G.books)].filter(b=>SKILLS[b]&&SKILLS[b].lv<900).slice(0,60):[]};

/* ---------- what lies there today ---------- the same all day for one stall; what is sold is gone until tomorrow */
const mkGone=new Map();
const mkStock=o=>{const day=floor(Date.now()/864e5),key=(o.key||o.name||'')+':'+day;if(o.mk&&o.mk.key===key)return o.mk.l;const T=mkTrade(o),W=MKT[T][1],r=lnRnd(hashStr('mk'+key)),l=[],skip=[],road=T==='road',top=180+LV*40,cap=o.wf?1.4:0;
  for(let i=0;i<(W.b||0);i++){const s=lnPick(min(4,lnRoll(road?1.3:T==='books'?.6:i*.3,r)),'',r,skip);if(s&&s.rar<5){skip.push(s.id);l.push({t:'b',id:s.id})}}
  const one=(A,roll,t,n)=>{const a=Object.values(A).filter(w=>w.price&&!w.set&&w.price<=top),b=a.length?a:Object.values(A).filter(w=>w.price&&!w.set).slice(0,8),had=new Set();for(let i=0;i<n;i++){const w=b[floor(r()*b.length)];if(had.has(w.id)&&i<b.length){continue}had.add(w.id);l.push({t,id:roll(w.id,cap||min(1.5,LV/60),r)})}};
  if(road){l.push({t:'w',id:findWeapon(random()<.25)},{t:'w',id:findWeapon(false)},{t:'g',id:grFind(random()<.25)},{t:'g',id:grFind(false)})}else{one(WEAP,ltRoll,'w',W.w||0);one(GEAR,grRoll,'g',W.g||0)}
  const G0=Array.isArray(W.i)?W.i:Object.keys(MKI).map(k=>[r(),k]).sort((a,b)=>a[0]-b[0]).slice(0,W.i).map(q=>q[1]);for(const k of G0)l.push({t:'i',id:k});
  const gone=mkGone.get(key);o.mk={key,l:l.filter(q=>q.t==='i'||!gone||!gone.has(q.t+q.id))};return o.mk.l};
const mkPrice=(q,o)=>q.t==='b'?lnCost(SKILLS[q.id],o):q.t==='i'?mkCost(q.id,o):(w=>max(60,round((w.price||w.worth||(w.atk||10)*30)*(mkTrade(o)==='road'?1.5:1.1)*bdPrice(o)/5)*5))(q.t==='w'?ltGet(q.id):grGet(q.id));
const mkBuy=(q,o)=>{const p=mkPrice(q,o);if(G.lum<p)return false;if(q.t==='b'&&(G.books.includes(q.id)||known(SKILLS[q.id])))return false;G.lum-=p;bdBought(o);
  if(q.t==='i')mkPut(q.id);else{const g=mkGone.get(o.mk.key)||new Set();g.add(q.t+q.id);mkGone.set(o.mk.key,g);if(q.t!=='b')o.mk.l=o.mk.l.filter(z=>z!==q)}
  if(q.t==='b')G.books=[...G.books,q.id];if(q.t==='w')say(takeWeapon(q.id).replace('Found','Bought'));if(q.t==='g')say(grTake(q.id).replace('Found','Bought'));save();return true};

/* ---------- pictures ---------- */
const MKPIC={},mkDark=(h,k)=>{const n=parseInt(String(h).slice(1,7),16);return'rgb('+[n>>16,n>>8&255,n&255].map(v=>round(v*k)).join()+')'},mkCan=(c,px=36)=>{const e=E('canvas');e.width=c.width;e.height=c.height;e.getContext('2d').drawImage(c,0,0);e.style.width=px+'px';e.style.height=round(px*c.height/c.width)+'px';e.style.imageRendering='pixelated';return e};
const mkBook=s=>{const f=mkForm(s),c=skCols(s);return MKPIC[f+c.join()]??=(()=>{const P={o:'#2b2440',a:c[0],b:mkDark(c[1]||c[0],.5),c:mkDark(c[0],.62),p:'#fff3d6',q:'#dcc8a0',g:'#ffd25e'};return strs({Scroll:['.oooooooooo.','oqppppppppqo','oqqqqqqqqqqo','.oppppppppo.','.opobbobppo.','.oppoaappo..','.opbbaobpo..','.oppppppppo.','.opobbobppo.','oqppppppppqo','oqqqqqqqqqqo','.oooooooooo.'],
  Book:['.ooooooooo..','obbbbbbbbbo.','obaaaaaaabo.','obabbbbbabo.','obabaaababo.','obababababo.','obabaaababo.','obabbbbbabo.','obaaaaaaabo.','obbbbbbbbboo','oppppppppppo','.oooooooooo.'],Tome:['oooooooooooo','ogbbbbbbbbgo','obggggggggbo','obgccccccgbo','obgcaaaacgbo','ogocaggacogo','ogocaggacogo','obgcaaaacgbo','obgccccccgbo','obgggggggggo','oppppppppppo','oooooooooooo']}[f],P)})()};
const mkItem=k=>MKPIC[k]??=strs({antidote:['....oo....','...oppo...','...o..o...','..oGGGGo..','.oGWGGGGo.','.oGWGGGGo.','.oGGGGGGo.','..oGGGGo..','...oooo...'],red:['....oo....','...oppo...','...o..o...','..oRRRRo..','.oRWRRRRo.','.oRWRRRRo.','.oRRRRRRo.','..oRRRRo..','...oooo...'],blue:['....oo....','...oppo...','...o..o...','..oBBBBo..','.oBWBBBBo.','.oBWBBBBo.','.oBBBBBBo.','..oBBBBo..','...oooo...'],ember:['...oooo...','...oppo...','..oEEEEo..','..oEYYEo..','.oEYWWYEo.','.oEYWWYEo.','.oEEYYEEo.','.oEEEEEEo.','..oooooo..'],
 bread:['..........','..oooooo..','.oTttTttTo','oTttTttTto','oTTTTTTTTo','oDTTTTTTDo','.oDDDDDDo.','..oooooo..','..........'],oil:['.....oo...','..ooopo...','.oYYYYo.o.','oYWYYYYooo','oYYYYYYo.o','oYYYYYYooo','oDYYYYDo..','.oDDDDo...','..oooo....'],ink:['...ooo....','..opppo...','...oPo....','..oPPPo...','.oPWPPPo..','oPPPPPPPo.','oPPPPPPPo.','.oPPPPPo..','..ooooo...'],map:['.oooooooo.','oppppppqpo','opbbppRppo','oppbbppppo','oqpppbbppo','opppppbppo','oppqppbbpo','oppppppppo','.oooooooo.'],charm:['....oo....','...oRRo...','....oo....','...oYYo...','..oYWYYo..','..oYWYYo..','.oYYYYYYo.','.oooooooo.','....oDo...']}[k],{o:'#2b2440',p:'#fff3d6',q:'#dcc8a0',G:'#8ad05a',R:'#e0503a',B:'#4a8fe0',W:'#ffffff',E:'#d8702a',Y:'#ffd25e',T:'#d89a4a',t:'#f0c880',D:'#a8682a',P:'#7a5ac0',b:'#8a6a4a'});

/* ---------- the panel ---------- */
const MKHEAD={b:'Scrolls, books and tomes',w:'Weapons',g:'Clothes and trinkets',i:'Useful things'},MKSAY={mixed:'A bit of everything, that’s me.',books:'I buy what old soldiers write down, and I sell it on. Please don’t read them here.',arms:'Mind your fingers. Everything here has an edge.',wear:'Try it on. If it itches, that’s the wool.',cure:'What hurts? Never mind. What’s going to?',road:'It’s come a long way, all of it. So has the donkey.'};
const mkShow=(o,x)=>{x.textContent='';const again=()=>mkShow(o,x);x.append(E('p','',MKSAY[mkTrade(o)]));const l=mkStock(o);
  for(const t of'bwgi'){const a=l.filter(q=>q.t===t);if(!a.length)continue;x.append(E('h3','',MKHEAD[t]));for(const q of a){const p=mkPrice(q,o),r=E('div','up'),b=E('div','skt'),d=E('div');let name,own=false;
    if(t==='b'){const s=SKILLS[q.id];name=mkName(s);own=known(s);b.append(mkCan(mkBook(s)));d.append(E('b','',name),E('small','',RARITY[s.rar]+(s.ult?' ultimate':'')+', '+elName(s.el)),E('small','',s.text))}
    else if(t==='i'){name=MKI[q.id][0];b.append(mkCan(mkItem(q.id),34));d.append(E('b','',name+(mkHas(q.id)?' (you have '+mkHas(q.id)+')':'')),E('small','',MKI[q.id][2]))}
    else{const w=t==='w'?ltGet(q.id):grGet(q.id);if(!w)continue;name=w.name;b.append(t==='w'?wpIcon(w.id,36):grIcon(w.id,36));d.append(E('b','',name),...(t==='w'?[E('small','',wText(w)),...(w.parts||[]).map(z=>E('small','',ltName(z)+': '+ltDoes(z)))]:[...grTells(w),...(w.parts||[]).map(z=>E('small','',grName(z)+': '+grDoes(z)))]),bgDiff(w))}
    const have=t==='b'&&G.books.includes(q.id),u=E('button',own?'':have||G.lum>=p?'go':'',own?'Known':have?'Read':p.toLocaleString('en')+' Lumens');u.disabled=own||!have&&G.lum<p;u.setAttribute('aria-label',own?name+', known':have?'Read '+name:'Buy '+name+' for '+p+' Lumens');u.onclick=()=>{if(have)mkRead(q.id);else mkBuy(q,o);again()};b.append(d);r.append(b,u);x.append(r)}}
  const n=bdPriceText(o);x.append(E('p','','You have '+G.lum.toLocaleString('en')+' Lumens.'+(n?' '+n:'')))};
/* on the Gear page: what is in the satchel, to use and to read */
const mkBag=(b,again)=>{const it=Object.keys(MKI).filter(mkHas),n=it.reduce((s,k)=>s+mkHas(k),0)+G.books.length;if(!n)return;const[w,x]=bgFold('satchel','Satchel',true,n+(n===1?' thing':' things'));b.append(w);
  for(const id of G.books){const s=SKILLS[id],r=E('div','up'),l=E('div','skt'),d=E('div'),u=E('button','go','Read');d.append(E('b','',mkName(s)),E('small','',s.text));l.append(mkCan(mkBook(s)),d);u.setAttribute('aria-label','Read '+mkName(s));u.onclick=()=>{mkRead(id);again()};r.append(l,u);x.append(r)}
  for(const k of it){const r=E('div','up'),l=E('div','skt'),d=E('div'),u=E('button','','Use');d.append(E('b','',MKI[k][0]+' ×'+mkHas(k)),E('small','',MKI[k][2]));l.append(mkCan(mkItem(k),34),d);u.setAttribute('aria-label','Use '+MKI[k][0]);u.onclick=()=>{const t=mkUse(k);if(t)say(t,2400);else if(k==='map'){closeSheets();say('Destination set: '+G.stop.name+'. Follow the arrow.',3400);return}again()};if(k==='charm')r.append(l);else r.append(l,u);x.append(r)}};
