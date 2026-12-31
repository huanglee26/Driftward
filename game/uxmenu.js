'use strict';
/* The menu, second version (the owner, 31 Dec 2026: "clunky", "clicking on options will reset its position", cards and gear "hard to navigate", the
   binder "needs a lot of touch to change", "confusing to know which is which"). Names start with um. Loaded after ux.js, never by server/headless.js.
   The rules behind it:
   1. A page stays where you left it (umPos in rpg.js, umKeep and umBack here).
   2. The list never goes away: what you tap opens in a tray over the lower part of the page (beside the list on a wide screen).
   3. Every tile has a picture AND a name. A place at the top of Gear or Cards chooses what the list below is for.
   4. Changing the binder is a mode: every tap on a card puts it in or takes it out, nothing else opens. */
/* ---------- the tray ---------- */
const umTrays={};
const umTray=(sheet,box,shut)=>{const t=E('div','umtray'),g=E('button','umgrow'),x=E('button','umx');g.setAttribute('aria-label','Show more');g.setAttribute('aria-expanded',false);x.setAttribute('aria-label','Close the details');x.title='Close';box.classList.add('uminfo');t.append(g,x,box);$(sheet).append(t);
  const big=v=>{t.classList.toggle('big',v);g.setAttribute('aria-expanded',v);g.setAttribute('aria-label',v?'Show less':'Show more')};let y0=0;g.onclick=()=>big(!t.classList.contains('big'));
  g.addEventListener('pointerdown',e=>{y0=e.clientY;g.setPointerCapture?.(e.pointerId)});g.addEventListener('pointerup',e=>{const d=e.clientY-y0;if(abs(d)<14)return;g.dataset.drag=1;setTimeout(()=>delete g.dataset.drag);if(d<0)big(true);else if(t.classList.contains('big'))big(false);else shut()});
  g.addEventListener('click',e=>{if(g.dataset.drag)e.stopImmediatePropagation()},true);x.onclick=shut;
  const see=()=>{const on=!box.hidden;if($(sheet).classList.contains('umopen')!==on)$(sheet).classList.toggle('umopen',on);if(!on)big(false)};new MutationObserver(see).observe(box,{attributes:true,attributeFilter:['hidden']});see();return umTrays[sheet]={t,box,shut,big,see}};
/* true if a tray was open: the phone's Back closes it first */
const umShut=()=>{for(const s in umTrays)if(!$(s).hidden&&!umTrays[s].box.hidden){umTrays[s].shut();return true}return false};
/* the tile that was tapped moves up just as far as needed to stay in sight */
const umSee=(sheet,tile)=>{if(!tile)return;umTrays[sheet].see();const S=$(sheet),t=umTrays[sheet].t.getBoundingClientRect(),r=tile.getBoundingClientRect(),wide=t.left>40+S.getBoundingClientRect().left,low=wide?innerHeight-8:t.top-32/* the tray is still sliding up by 24 */,d=r.bottom>low?r.bottom-low:0;if(d)S.scrollBy({top:d,behavior:cfg.calm?'auto':'smooth'})};

/* ---------- a page keeps its place ---------- */
const umSwitch=(id,go)=>{umKeep(id);go();umBack(id)};
/* when something folds near the end, the page must not jump: the room stays until one scrolls up */
addEventListener('click',e=>{const s=e.target.closest?.('.sheet'),d=s?.firstElementChild;if(!d||!s.scrollTop||e.target.closest('.umtray'))return;const z=parseFloat(getComputedStyle(d).zoom)||1;d.style.minHeight=(s.scrollTop+s.clientHeight-d.offsetTop*z-1)/z+'px'},true);
addEventListener('scroll',e=>{const s=e.target;if(!s.classList?.contains('sheet'))return;const d=s.firstElementChild;if(!d.style.minHeight)return;const z=parseFloat(getComputedStyle(d).zoom)||1,h=(s.scrollTop+s.clientHeight-d.offsetTop*z-1)/z;if(h<parseFloat(d.style.minHeight)-4)d.style.minHeight=s.scrollTop<2?'':h+'px'},true);

/* ---------- a second finger counts too ----------
   A phone makes no click for the second finger while the first one is on the stick. These buttons wait for a click, so they get one. */
{const down=new Map,of=e=>e.target.closest?.('#bMenu,#miniB,#miniF,#smBook button,#netHud button');addEventListener('pointerdown',e=>{if(!e.isPrimary&&e.pointerType==='touch'){const b=of(e);if(b)down.set(e.pointerId,b)}},true);
 addEventListener('pointerup',e=>{const b=down.get(e.pointerId);down.delete(e.pointerId);if(!b||b.disabled)return;const p=document.elementFromPoint(e.clientX,e.clientY);if(p&&b.contains(p))b.click()},true);addEventListener('pointercancel',e=>down.delete(e.pointerId),true)}

/* ---------- Gear: six places, the list for the chosen one, one tray ---------- */
const umInfoG=E('div');umInfoG.id='gearInfo';umInfoG.hidden=true;
umTray('gearSheet',umInfoG,()=>{ltOpen=grOpen='-';umInfoG.hidden=true;for(const b of $('gearBox').querySelectorAll('.umg.on'))b.classList.remove('on')});
const umNow=()=>grTab==='weapon'?ltOpen:grOpen,umPick=id=>{if(grTab==='weapon')ltOpen=id;else grOpen=id};
const umPlace=()=>{const p=BGPLACE.find(p=>p[0]===bgAt);if(!p||p[2]!==grTab)bgAt=BGPLACE.find(p=>p[2]===grTab)[0];return bgAt};
const umAt=s=>s==='main'||s==='side'?G[s]&&ltGet(G[s]):G.gear[s]&&grGet(G.gear[s]);
const umIcon=(w,px)=>bgIsArm(w)?wpIcon(w.id,px):grIcon(w.id,px);
const UMNAME={head:'Helmet',main:'Main hand',body:'Armor',side:'Second hand',t1:'Trinket 1',t2:'Trinket 2'},UMORDER=['main','side','head','body','t1','t2'];
const umSlots=again=>{const r=E('div','umslots');r.setAttribute('role','group');r.setAttribute('aria-label','What you wear');for(const s of UMORDER){const tab=BGPLACE.find(p=>p[0]===s)[2],w=umAt(s),on=bgAt===s,b=E('button','ums'+(w?' r'+w.rar:''));b.dataset.s=s;b.append(w?umIcon(w,32):E('span','plus','+'),E('small','',UMNAME[s].replace(/ hand| \d/,'')));b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',UMNAME[s]+': '+(w?w.name:'empty'));
    b.onclick=()=>{const S=$('gearSheet'),bar=r.parentElement;if(bgAt===s){if(w)umPick(umNow()===w.id?'-':w.id)}else{bgAt=s;if(grTab!==tab)bgPick=null;grTab=tab;umPick(umInfoG.hidden||!w?'-':w.id)}const q=bar.previousElementSibling,top=q.offsetTop+q.offsetHeight-44;again();if(S.scrollTop>top)S.scrollTop=top};r.append(b)}return r};
/* better or worse than what is in the chosen place: one arrow and the number that changes most */
const umDelta=w=>{const a=bgStats(),d=bgTry(w);let n=0,top=null,m=0;for(const[k,v]of d){const q=k.startsWith('Weapon')?v/60:v/max(1,a[k]);n+=q;if(abs(q)>m){m=abs(q);top=[k,v]}}const e=E('small','umd '+(n>.004?'up':n<-.004?'dn':''));if(!top){e.textContent='Same';return e}e.append(E('i','',n>.004?'▲':n<-.004?'▼':'='),top[0].replace('Weapon ','')+' '+(top[1]>0?'+':'−')+abs(top[1])+(top[0]==='CRIT'?'%':''));return e};
const umTile=(w,again)=>{const b=E('button','umg r'+w.rar+(umNow()===w.id&&!bgPick?' on':'')),use=bgIsArm(w)?G.main===w.id?'Main':G.side===w.id?'Second':'':grOn(w.id)?'Worn':'';b.dataset.id=w.id;b.append(umIcon(w,36),E('b','',w.name),use?E('span','bgtag',use):umDelta(w));if(bgNew.has(w.id))b.append(E('em','','New'));
  if(bgPick){const on=bgPick.has(w.id),ok=bgCanSell(w);b.disabled=!ok;b.classList.toggle('pick',on);b.setAttribute('aria-pressed',on);b.onclick=()=>{on?bgPick.delete(w.id):bgPick.add(w.id);again()}}
  else b.onclick=()=>{bgNew.delete(w.id);umPick(umNow()===w.id?'-':w.id);again();if(!umInfoG.hidden)umSee('gearSheet',$('gearBox').querySelector('.umg.on'))};return b};
const umGear=(b,again)=>{umPlace();const bar=E('div','umbar');bar.append(umSlots(again));const tab=grTab,l=bgSorted(bgBag(),tab==='weapon'?G.weapons:G.pack);b.append(bar,bgTools(again));
  if(!l.length)b.append(E('p','umnone',tab==='weapon'?'No weapon yet.':'Nothing for this place yet. Buy one from a smithy, open chests or defeat monsters.'));else{const g=E('div','umgrid');for(const w of l)g.append(umTile(w,again));b.append(g);const n=[...g.querySelectorAll('.umg>b')],wd=n[0]?.parentElement.clientWidth-16;if(wd>30)for(const e of n)uxFit(e,min(wd,70))}
  /* the tray */
  const id=umNow(),w=!bgPick&&id&&id!=='-'?l.find(q=>q.id===id):null,y=umInfoG.scrollTop,same=umInfoG.dataset.id===(w?.id||'');umInfoG.textContent='';umInfoG.dataset.id=w?.id||'';if(w){umInfoG.append(tab==='weapon'?ltCard(w,false,again):grCard(w,false,again));const now=umAt(bgAt),d=umInfoG.querySelector('.bgd');if(d&&now&&!d.hidden)d.prepend(E('span','umvs','Against '+now.name+':'));
    if(bgWorn(w)&&(tab==='head'||tab==='body')){const q=E('label','ck'),i=E('input');i.type='checkbox';i.checked=!G.bare?.[tab];i.onchange=()=>{G.bare={...(G.bare||{}),[tab]:!i.checked};grSet();save();again()};q.append(i,'Show it on the hero');umInfoG.append(q)}}
  umInfoG.hidden=!w;if(w)umInfoG.scrollTop=same?y:0};

/* ---------- Cards: the binder on top, find and sort, small cards with names ---------- */
umTray('cardSheet',$('cardInfo'),()=>{fgPick='';$('cardInfo').hidden=true;for(const b of $('cardGrid').querySelectorAll('.umc.on,.fgt.on')){b.classList.remove('on');b.setAttribute('aria-pressed',false)}});
const UMSORT={tier:'Rarity',lv:'Level',pow:'Strength',name:'Name',fresh:'Newest'};if(!UMSORT[cfg.umSort])cfg.umSort=UMSORT[saved.umSort]?saved.umSort:'tier';
let umF='all',umQ='',umEdit=false,umPock=-1,umWas=null,umFrom=false,umOpen='';
const umIds=()=>Object.keys(G.cards).filter(i=>MONS[i]&&G.cards[i]>0);
const umCall=()=>{umEdit=true;umPock=-1;umWas=null;umFrom=true;fgTab='';fgPick='';open('cardSheet')};
new MutationObserver(()=>{if($('cardSheet').hidden){umEdit=umFrom=false;umPock=-1;umWas=null;umOpen=''}}).observe($('cardSheet'),{attributes:true,attributeFilter:['hidden']});
const umStrip=()=>{const l=smBinder(),r=E('div','umbind'+(umEdit?' edit':'')),h=E('div','umbh'),t=E('div');t.append(E('b','','Binder'),E('small','',umEdit?umPock>=0&&l[umPock]?'Now tap the card that takes the place of '+MONS[l[umPock]].name+'.':'Tap cards below to put them in or take them out.':l.length+' of '+SMN));h.append(t);
  if(umEdit){const q=E('button','',umWas?'Undo':'Best nine'),d=E('button','go','Done');q.setAttribute('aria-label',umWas?'Bring the old binder back':'Fill the binder with your nine strongest');q.onclick=()=>{if(umWas){G.binder=umWas;umWas=null}else{umWas=[...l];G.binder=umIds().sort((a,b)=>slPow(b)*MONS[b].tier-slPow(a)*MONS[a].tier).slice(0,SMN)}umPock=-1;save();umMark()};d.onclick=()=>{const go=umFrom;umEdit=false;umPock=-1;umWas=null;if(go){closeSheets();smOpen()}else umCards()};h.append(q,d)}
  else{const q=E('button','','Change');q.id='umChange';q.setAttribute('aria-label','Change the binder');q.onclick=()=>{umEdit=true;umPock=-1;umWas=null;umCards()};h.append(q)}
  const p=E('div','umps');for(let i=0;i<SMN;i++){const id=l[i],b=E('button','ump'+(id?' t'+MONS[id].tier:' none')+(umPock===i&&id?' on':''));if(id){b.append(slFace(id,34,slCard(id).st,false,true),E('i','',i+1));b.setAttribute('aria-label',(umEdit?umPock===i?'Take out ':'Choose the pocket of ':'Look at ')+MONS[id].name)}else{b.append(E('span','','+'));b.setAttribute('aria-label','Empty pocket')}
    b.onclick=()=>{if(!umEdit){if(id)umLook(id);else{umEdit=true;umCards()}return}if(!id){umPock=-1;umMark();return}if(umPock===i){umPock=-1;smToggle(id)}else umPock=i;umMark()};p.append(b)}r.append(h,p);return r};
/* only the strip and the marks change: the list stays as it is */
const umMark=()=>{$('cardGrid').querySelector('.umbind')?.replaceWith(umStrip());const l=smBinder();for(const b of $('cardGrid').querySelectorAll('.umc')){const i=l.indexOf(b.dataset.id),n=b.querySelector('.umn');n.hidden=i<0;n.textContent=i+1;b.classList.toggle('in',i>=0);if(umEdit)b.setAttribute('aria-pressed',i>=0)}};
const umPut=id=>{const l=smBinder(),i=l.indexOf(id);if(i>=0){l.splice(i,1);umPock=-1}else if(umPock>=0&&l[umPock]){l[umPock]=id;umPock=-1}else if(l.length>=SMN){say('The binder is full. Tap a pocket above, then the card that takes its place.',3000);return}else l.push(id);save();umMark()};
const umLook=id=>{umOpen=id;slInfo(MONS[id]);const t=$('cardGrid').querySelector('.umc[data-id="'+id+'"]');umSel();umSee('cardSheet',t)};
const umSel=()=>{for(const b of $('cardGrid').querySelectorAll('.umc')){const on=!umEdit&&!$('cardInfo').hidden&&b.dataset.id===umOpen;b.classList.toggle('on',on)}};
/* with hundreds of cards, each one is painted only when it comes near the screen */
const umEye=new IntersectionObserver(l=>{for(const q of l)if(q.isIntersecting){const b=q.target,id=b.dataset.id,c=slCard(id),u=ucCard(id,c.st,2,26,36);umEye.unobserve(b);u.append(E('i','smlv','Lv '+c.lv));b.firstChild.replaceWith(u)}},{rootMargin:'500px'});
const umFaceEye=new IntersectionObserver(l=>{for(const q of l)if(q.isIntersecting){const c=q.target,f=slFace(c.dataset.id,40,slCard(c.dataset.id).st,false,true);umFaceEye.unobserve(c);c.width=c.height=f.width;c.getContext('2d').drawImage(f,0,0)}},{rootMargin:'300px'}),umFace=(id,px)=>{const c=E('canvas');c.width=c.height=1;c.dataset.id=id;c.style.width=c.style.height=px+'px';umFaceEye.observe(c);return c};
const umCard=(id,n)=>{const c=slCard(id),m=MONS[id],b=E('button','umc t'+m.tier+(n>=0?' in':'')),k=E('i','umn',n+1);k.hidden=n<0;b.dataset.id=id;b.append(E('div','uccard'),k,E('b','',m.name));umEye.observe(b);if(slEvo(id)?.ok){const e=E('em','','▲');e.title='Can evolve';b.append(e)}b.setAttribute('aria-label',m.name+', '+TIER[m.tier]+', level '+c.lv+(n>=0?', in the binder':'')+(slEvo(id)?.ok?', can evolve':''));b.onclick=()=>{if(umEdit){umPut(id);return}if(umOpen===id&&!$('cardInfo').hidden){umTrays.cardSheet.shut();umOpen='';return}umLook(id)};return b};
const umFilters=ids=>{const l=[['all','All',ids.length],['in','In binder',smBinder().length],['evo','Can evolve',ids.filter(i=>slEvo(i)?.ok).length],['spare','Spares',ids.filter(i=>slCard(i).sp.length).length]];for(let t=5;t>0;t--)l.push(['t'+t,TIER[t],ids.filter(i=>MONS[i].tier===t).length]);return l.filter(q=>q[2]||q[0]==='all')};
const umCards=()=>{const box=$('cardGrid'),ids=umIds();$('cardCount').textContent=ids.filter(i=>MON.includes(MONS[i])).length+' of '+MON.length+' kinds sealed';$('cardInfo').hidden=true;umOpen='';box.textContent='';if(!ids.length){box.append(E('p','','No cards yet. Weaken a monster, then tap Seal when the button appears.'));return}
  const fl=umFilters(ids);if(!fl.some(q=>q[0]===umF))umF='all';box.append(umStrip());
  const row=E('div','umfind'),f=E('input'),s=E('button','','Sort: '+UMSORT[cfg.umSort]),chips=E('div','hdt fgc'),list=E('div','umlist'),none=E('p','sub');f.type='text';f.id='umFind';f.placeholder='Find a card';f.setAttribute('aria-label','Find a card by name');f.autocomplete='off';f.value=umQ;row.append(f,s);
  const fill=()=>{const q=umQ.trim().toLowerCase(),at=smBinder(),S=cfg.umSort,nm=(a,b)=>MONS[a].name<MONS[b].name?-1:1,ok=i=>q?MONS[i].name.toLowerCase().includes(q):umF==='all'||umF==='in'&&at.includes(i)||umF==='evo'&&slEvo(i)?.ok||umF==='spare'&&slCard(i).sp.length||umF==='t'+MONS[i].tier,l=ids.filter(ok),pw=S==='pow'?Object.fromEntries(l.map(i=>[i,slPow(i)*MONS[i].tier])):0;
    if(S==='fresh')l.reverse();else l.sort((a,b)=>(S==='tier'?MONS[b].tier-MONS[a].tier:S==='lv'?slCard(b).lv-slCard(a).lv:S==='pow'?pw[b]-pw[a]:0)||nm(a,b));umEye.disconnect();list.replaceChildren(...l.map(i=>umCard(i,at.indexOf(i))));none.hidden=!!l.length;none.textContent='No card of yours has this name.';for(const e of chips.children){const on=!q&&e.dataset.f===umF;e.classList.toggle('on',on);e.setAttribute('aria-pressed',on)}if(!list.isConnected)return;umFitAll(list)};
  f.oninput=()=>{umQ=f.value;fill();if(!umEdit)umTrays.cardSheet.shut()};s.onclick=()=>{const k=Object.keys(UMSORT);cfg.umSort=k[(k.indexOf(cfg.umSort)+1)%k.length];s.textContent='Sort: '+UMSORT[cfg.umSort];save();fill()};
  for(const[k,n,c]of fl){const b=E('button','',n+' ');b.append(E('small','',c));b.dataset.f=k;b.onclick=()=>{umF=k;umQ=f.value='';fill()};chips.append(b)}box.append(row,chips,none,list);fill()};
const umFitAll=list=>{const l=[...list.querySelectorAll('.umc>b')],w=l[0]?.clientWidth||80;for(const e of l)uxFit(e,w)};
/* the binder on the play screen and the empty pocket lead straight into changing it */
