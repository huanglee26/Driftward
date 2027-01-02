'use strict';
/* The look of the interface (the owner's wish, 29 Dec 2026): frames, the menu pages with one set of tabs, the panel at the top left, the target plate,
   the name of a place on arrival, display settings. Styles are in ux.css. Rules and numbers of the game are never changed here.
   Loaded last. Names start with ux. */
/* ---------- frames: drawn once as nine-part borders, 2 screen pixels to a point ---------- */
const uxFrame=(fill,line,hi,lo,out='#120e1a',stud='')=>{const s=`<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32' shape-rendering='crispEdges'><path fill='${out}' d='M4 0H28V2H30V4H32V28H30V30H28V32H4V30H2V28H0V4H2V2H4z'/><path fill='${line}' d='M4 2H28V4H30V28H28V30H4V28H2V4H4z'/><path fill='${fill}' d='M4 4H28V28H4z'/>${hi?`<path fill='${hi}' d='M4 4H28V6H4z'/>`:''}${lo?`<path fill='${lo}' d='M4 26H28V28H4z'/>`:''}${stud?`<path fill='${stud}' d='M4 4H8V6H6V8H4zM24 4H28V8H26V6H24zM4 24H6V26H8V28H4zM26 24H28V28H24V26H26z'/>`:''}</svg>`;return`url("data:image/svg+xml,${encodeURIComponent(s)}")`};
const UXF={
  dark:{
  panel:['#241e2e','#8a6b3f','','','#120e1a','#f2c14e'],row:['#352c42','#4d4160','#41364f',''],rowon:['#4a3c58','#f2c14e','#5b4a6c',''],
  btn:['#4a3f5c','#7d6c92','#5d5072','#352c42'],btnd:['#3d334a','#5a4e6c','#352c42',''],gold:['#f2c14e','#ffe6a0','#ffd877','#c98f2c','#120e1a'],off:['#2d2637','#463b55','',''],well:['#191420','#4d4160','#120e1a',''],
  r0:['#4a4356','#c9c5ba','',''],r1:['#33483c','#6cc070','','#6cc070'],r2:['#2f4259','#5aa9e6','','#5aa9e6'],r3:['#443659','#b98ae8','','#b98ae8'],r4:['#573f2c','#f2a33a','','#f2a33a','#120e1a','#f2a33a'],r5:['#5c332f','#ff7a6b','','#ff7a6b','#120e1a','#ffd9a0'],r6:['#24504f','#7df0e0','','#7df0e0','#120e1a','#e8fffb'],paper:['#f4ead0','#8a6b3f','#fff8e4','#d9c79c','#120e1a','#c98f2c']},light:{
  panel:['#f7edd4','#a9843f','','','#3a2f4a','#d59a34'],row:['#fffaf0','#cdbb93','#ffffff','','#6a5d6e'],rowon:['#ffedb8','#b9822a','#fff6dc','','#3a2f4a'],
  btn:['#efe2c0','#b29c6c','#fbf3dc','#d3c196','#3a2f4a'],btnd:['#ddcda3','#b29c6c','','','#3a2f4a'],gold:['#f2c14e','#ffe6a0','#ffd877','#c98f2c','#3a2f4a'],off:['#e6dabb','#cdbf9a','','','#8b7f86'],well:['#e8d9b3','#b29c6c','#cfbd8e','','#6a5d6e'],
  r0:['#ece4d2','#8b8371','','','#3a2f4a'],r1:['#dcefd0','#3f8a45','','#3f8a45','#3a2f4a'],r2:['#d5e7f7','#2f75b5','','#2f75b5','#3a2f4a'],r3:['#e8dcf8','#7d4fbf','','#7d4fbf','#3a2f4a'],r4:['#fde3bd','#c0700f','','#c0700f','#3a2f4a','#c0700f'],r5:['#ffd9d2','#c8402f','','#c8402f','#3a2f4a','#8a1f12'],r6:['#cdf3ec','#1a8278','','#1a8278','#3a2f4a','#0c564e'],paper:['#f4ead0','#8a6b3f','#fff8e4','#d9c79c','#120e1a','#c98f2c']}};
const uxPhone=matchMedia('(prefers-color-scheme:light)'),uxTheme=()=>{const l=cfg.uxtheme==='light'||cfg.uxtheme==='auto'&&uxPhone.matches,e=document.documentElement;e.classList.toggle('uxlight',l);for(const[k,v]of Object.entries(UXF[l?'light':'dark']))e.style.setProperty('--f-'+k,uxFrame(...v))};
for(const l of[saved.uxtheme,'dark'])if(!['dark','light','auto'].includes(cfg.uxtheme))cfg.uxtheme=l;uxTheme();uxPhone.addEventListener('change',uxTheme);
/* ---------- icons, 16 by 16 points ---------- */
const uxPix=(rows,P)=>{const c=document.createElement('canvas');c.width=c.height=16;const g=c.getContext('2d'),h=rows.length,w=Math.max(...rows.map(r=>r.length)),x0=(16-w)>>1,y0=(16-h)>>1;rows.forEach((r,y)=>[...r].forEach((k,x)=>{if(P[k]){g.fillStyle=P[k];g.fillRect(x0+x,y0+y,1,1)}}));return c};
const UXP={o:'#1a1424',b:'#f2c14e',a:'#ffe9a8',c:'#b9782a',w:'#f4ead0',g:'#cbb98f',r:'#d8523f',s:'#8f86a6',l:'#cfc8dd',d:'#5d5474',v:'#8a5fd0',p:'#c9a9ff',t:'#4fb0a5'};
const UXI={
 menu:['.oooooo.oooooo.','oawwwwwowwwwwao','oawwwwgogwwwwao','oawggwgogwggwao','oawwwwgogwwwwao','oawggwgogwggwao','oawwwwgogwwwwao','oawggwgogwggwao','oawwwwgogwwwwao','ocaaaaaoaaaaaco','.ooooocccooooo.','......ooo......'],
 cards:['....ooooooooo.','....opvvvvvpo.','.oooovvvvvvvo.','owwwwwwwovvvo.','owbbbbbwovvvo.','owbrrrbwovvvo.','owbrarbwovvvo.','owbrrrbwovvvo.','owbbbbbwovvpo.','owwwwwwwoooo..','owggggwwo.....','owwwwwwwo.....','ooooooooo.....'],
 net:['...ooo........','..occco.......','..ocaao..ooo..','..oaaao.ovvvo.','...ooo..ovaao.','..owwwo.oaaao.','.owwwwwo.ooo..','.owwwwwoobbbo.','.owwwwwobbbbbo','.ooooooobbbbbo','......oobbbbbo','.......ooooooo'],
 set:['.....oooo.....','.oo..ollo..oo.','olso.olso.olso','.olsollllsolso','..ollsooslls..','.oolsoddosloo.','ollsodddddosso','olssodddddosso','.oolsoddosloo.','..ollsoosslo..','.olsossssollso','olso.olso.osso','.oo..osso..oo.','.....oooo.....'],
 fly:['ooo...........','owwoo.......oo','olwwwoo...ooco','.olwwwwoooccco','..ollwwwwoccoo','.oowwwwwwwoco.','.olwwwwwwwwo..','..oollwwwwwo..','...olwwwwwo...','....oollwo....','......ooo.....'],
 lum:['....oo....','...oabo...','..oaabbo..','.oaabbbbo.','oaaabbbcco','oaabbbbcco','.obbbbcco.','..obbcco..','...obco...','....oo....'],
 look:['...oooooo...','.oobbbbbboo.','obbooooooobo']};
document.documentElement.style.setProperty('--i-x',`url("data:image/svg+xml,${encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 10' shape-rendering='crispEdges'><path d='M0 1h1v-1h2v1h1v1h2v-1h1v-1h2v1h1v2h-1v1h-1v2h1v1h1v2h-1v1h-2v-1h-1v-1h-2v1h-1v1h-2v-1h-1v-2h1v-1h1v-2h-1v-1h-1z'/></svg>")}")`);
const uxIcon=(k,px=32)=>{const c=uxPix(UXI[k],UXP);c.style.cssText=`width:${px}px;height:${px}px;image-rendering:pixelated;display:block`;c.setAttribute('aria-hidden','true');return c};
/* ---------- settings of its own ---------- */
for(const[k,v]of Object.entries({uxText:1,uxHud:1,uxPlace:true,uxCalm:true}))if(typeof cfg[k]!==typeof v)cfg[k]=typeof saved[k]===typeof v?saved[k]:v;
/* large text on a narrow screen: the pages lay themselves out for it (uxbig in ux.css) */
const uxBig=()=>document.body.classList.toggle('uxbig',cfg.uxText>1&&(innerWidth>innerHeight?(innerWidth-70)/2:innerWidth)/cfg.uxText<332);addEventListener('resize',()=>uxBig());
const uxApply=()=>{const s=document.documentElement.style;s.setProperty('--ts',cfg.uxText);s.setProperty('--hud',cfg.uxHud);uxBig();document.body.classList.toggle('uxstill',!!cfg.calm)};
/* ---------- the panel at the top left ---------- */
const uxBar=(id,n)=>{const i=$(id),b=i.parentElement;b.classList.add('ux-'+n);b.prepend(E('i','ghost'));return b};
const uxHpN=E('span','uxn'),uxLv=E('div','uxlv'),uxLvN=E('b');
{const c=$('chip');uxBar('hpb','hp').append(uxHpN);uxBar('mpb','mp');uxBar('stb','st');$('xpb').parentElement.classList.add('ux-xp');uxLv.append(uxLvN);uxLv.setAttribute('aria-hidden','true');c.prepend(uxLv);c.after($('tgt'))}
/* ---------- the target plate ---------- */
const uxFoe=E('div','uxfoe');uxFoe.id='uxFoe';uxFoe.hidden=true;const uxFoeN=E('b'),uxFoeL=E('span','lv'),uxFoeH=E('i'),uxFoeG=E('i','ghost'),uxFoeS=E('i'),uxFoeW=E('div','weak');
{const h=E('div','hd'),a=E('div','bar hp'),b=E('div','bar sg');h.append(uxFoeN,uxFoeL);a.append(uxFoeG,uxFoeH);b.append(uxFoeS);uxFoe.append(h,a,b,uxFoeW);$('hud').after(uxFoe)}
let uxFoeKey='';
/* a name with a letter that Jersey 15 lacks (509 of the 55,182 towns) is written whole in Nunito Sans, never in two fonts */
const UXJER=/^[\u0020-\u007e\u00a0-\u00a3\u00a5\u00a7-\u00ab\u00ae-\u00b0\u00b4\u00b6-\u00b8\u00ba-\u00bb\u00bf-\u0107\u010a-\u0113\u0116-\u011b\u011e-\u0123\u0126-\u0127\u012a-\u012b\u012e-\u0133\u0136-\u0137\u0139-\u013e\u0141-\u0148\u014a-\u014d\u0150-\u015b\u015e-\u0161\u0164-\u0165\u016a-\u017e\u0218-\u021b\u0237\u02c6-\u02c7\u02da\u02dc-\u02dd\u0300-\u0301\u0303-\u0304\u0308\u1e80-\u1e85\u1e9e\u1ef2-\u1ef3\u2013-\u2014\u2018-\u201a\u201c-\u201e\u2022\u2026\u2039-\u203a\u20ac\u2122\u2212]*$/,uxType=t=>UXJER.test(t)?'"Jersey 15",ui-monospace,monospace':'"Nunito Sans",system-ui,sans-serif';
/* a boss is named once, in Jacquard 24, when the fight begins */
const uxBosses=new WeakSet();
const uxFoeShow=()=>{let b=lockT&&lockT.hp>0&&!lockT.gone&&foes.includes(lockT)&&hypot(lockT.x-hero.x,lockT.y-hero.y)<190?lockT:null,bd=150;if(!b)for(const s of foes)if(s.mad&&s.hp>0&&!s.gone&&!s.kin){const d=hypot(s.x-hero.x,s.y-hero.y);if(d<bd){bd=d;b=s}}
  uxFoe.hidden=!b||!!tmL||hero.fly;if(!b)return;const w=clamp(b.hp/b.mhp*100,0,100)+'%',k=b.broke>0,key=b.m.id+(b.ar?b.m.name+b.ar.wep:'')+b.lv+b.m.weak.map(x=>+!!knows(b.m,x));uxFoeH.style.width=uxFoeG.style.width=w;uxFoeS.style.width=(k?clamp(b.broke/(b.bmax||STAG.open),0,1):clamp(b.sh/(b.shm||maxShield(b.m)),0,1))*100+'%';uxFoe.classList.toggle('broken',k);uxFoe.classList.toggle('boss',isBoss(b.m));if(isBoss(b.m)&&b.mad&&!uxBosses.has(b)){uxBosses.add(b);if(cfg.uxPlace)uxBanner(b.m.name,'',true)}
  if(key!==uxFoeKey){uxFoeKey=key;uxFoeN.textContent=b.m.name;uxFoeN.classList.toggle('long',b.m.name.length>14);uxFoeN.classList.toggle('vlong',b.m.name.length>17);uxFoeL.textContent='Lv '+b.lv;{const d=b.lv-LV;uxFoeL.dataset.d=d<=-3?0:d<=3?1:d<=10?2:3}uxFoeW.replaceChildren(...b.m.weak.map(x=>{const y=knows(b.m,x),e=E('span',y?'k-'+x:'un',y?x==='thunder'?'storm':x:'?');return e}))}};
/* ---------- the name of a place ---------- */
const uxPlace=E('div','uxplace');uxPlace.setAttribute('aria-hidden','true');uxPlace.hidden=true;document.body.append(uxPlace);
const uxBanner=(a,b,boss)=>{if(document.body.classList.contains('uxopen')||SHEETS.some(s=>!$(s).hidden))return;uxPlace.classList.toggle('boss',!!boss);uxPlace.replaceChildren(E('b',UXJER.test(a)?'':'uxlat',a),...(b?[E('span','',b)]:[]));uxPlace.hidden=true;void uxPlace.offsetWidth;uxPlace.hidden=false;clearTimeout(uxBanner.t);uxBanner.t=setTimeout(()=>uxPlace.hidden=true,boss?1700:2700)};
/* ---------- the menu: one page at a time, one set of tabs ---------- */
const UXTAB=[['bHero','heroSheet','Hero'],['bGear','gearSheet','Gear'],['bSkills','skillSheet','Skills'],['bCards','cardSheet','Cards'],['bMap','mapSheet','Map'],['bNet','netSheet','Friends'],['bSet','setSheet','Settings']];
const uxNav=E('nav','');uxNav.id='uxNav';uxNav.setAttribute('aria-label','Menu');const uxVit=E('div','uxvit'),uxVitH=E('i'),uxVitN=E('span'),uxVitL=E('span');
{const h=E('div','bar hp'),l=E('div','lum');h.append(uxVitH,uxVitN);l.append(uxIcon('lum',20),uxVitL);uxVit.append(h,l);uxNav.append(uxVit)}
for(const[b,s,n]of UXTAB){const q=$(b),was=q.onclick,p=E('span','pic');q.textContent='';q.append(p,E('span','tx',n));q.onclick=()=>{if($(s).hidden)was()};uxNav.append(q)}
{const q=E('button',''),p=E('span','pic');q.id='uxShut';q.append(p,E('span','tx','Close'));q.onclick=()=>[...document.querySelectorAll('.sheet:not([hidden]) [data-close]')][0]?.click();uxNav.append(q)}
document.body.append(uxNav);
const uxFace=()=>{const c=E('canvas');c.width=36;c.height=38;lkFrame(c);const d=E('canvas');d.width=d.height=18;d.getContext('2d').drawImage(c,9,11,18,18,0,0,18,18);d.style.cssText='width:36px;height:36px;image-rendering:pixelated;display:block';return d};
const uxTabs=()=>{const put=(b,c)=>{$(b).firstChild.replaceChildren(c);c.setAttribute('aria-hidden','true')};try{put('bHero',uxFace())}catch{}put('bGear',wpIcon(G.main,32));put('bSkills',mkCan(ikBook(SKILLS.fire),36));put('bCards',uxIcon('cards'));put('bMap',mkCan(ikGood('map'),36));put('bNet',uxIcon('net'));put('bSet',uxIcon('set'))};
/* the two buttons that stay on the play screen; the old folding of the menu is not needed any more */
removeEventListener('resize',bgMenu);{const m=$('bMenu');$('menu').classList.remove('shut');m.textContent='';m.append(uxIcon('menu'),E('span','tx','Menu'));m.removeAttribute('aria-expanded');m.setAttribute('aria-label','Open the menu');m.onclick=()=>$(uxLast).click();document.documentElement.style.setProperty('--i-fly','url('+uxIcon('fly').toDataURL()+')')}
let uxLast='bHero';
{const l=$('gearLum');l.classList.add('uxgone');$('bSet').setAttribute('aria-label','Settings');$('setSheet').querySelector('h2').textContent='Settings'}
for(const q of document.querySelectorAll('[data-close]'))if(q.textContent==='Close'){q.classList.add('uxx');q.textContent='';q.setAttribute('aria-label','Close');q.title='Close'}
{const d=E('div','uxname'),n=$('talkName');n.before(d);d.append(n,$('talkKind'))}
/* a heading for the Skills page, whose own row only holds tabs */
$('skillSheet').querySelector('.row.top').classList.add('uxseg');
const uxPages=()=>{let cur='';for(const[b,s]of UXTAB){const on=!$(s).hidden||s==='heroSheet'&&!$('lookSheet').hidden;if(on)cur=b;$(b).setAttribute('aria-current',on?'page':'false')}if(cur==='bNet'&&$('bNet').hidden){cur='bSet';$('bSet').setAttribute('aria-current','page')}const c=document.body.classList,was=c.contains('uxopen');c.toggle('uxopen',!!cur);c.toggle('uxtalk',!$('talkSheet').hidden||!$('rideSheet').hidden||!$('startSheet').hidden);if((cur||c.contains('uxtalk'))&&!$('toast').hidden)document.body.style.setProperty('--say',$('toast').offsetHeight+'px');if(cur){uxLast=cur;if(!was){uxTabs();uxPlace.hidden=true}uxVital()}};
{const o=new MutationObserver(uxPages);for(const s of SHEETS)o.observe($(s),{attributes:true,attributeFilter:['hidden']})}
let uxHp0=0;
const uxVital=()=>{const m=maxHp(),h=ceil2(clamp(G.hp,0,m));uxVitH.style.width=h/m*100+'%';uxVitN.textContent=(innerWidth>innerHeight?'':'HP ')+h;uxVitL.textContent=G.lum.toLocaleString('en');if(G.hp<uxHp0-1&&document.body.classList.contains('uxopen')){uxNav.classList.remove('hit');void uxNav.offsetWidth;uxNav.classList.add('hit')}uxHp0=G.hp};
/* two columns on a wide screen: what you look at on the left, what you choose from on the right */
const uxSplit=(box,left)=>{const go=()=>{if(box.classList.contains('umflat')||box.querySelector(':scope>.uxl'))return;const k=[...box.children];if(!k.length)return;const l=E('div','uxl'),r=E('div','uxr'),n=left(k);l.append(...k.slice(0,n));r.append(...k.slice(n));o.disconnect();box.append(l,r);o.observe(box,{childList:true})},o=new MutationObserver(go);o.observe(box,{childList:true});go()};
uxSplit($('gearBox'),()=>1);
/* ---------- the Hero page: who he is on top, the rest in four tabs. A new part finds its tab by its fold key; unknown ones go to About ---------- */
const UXHT=[['stats','Stats'],['party','Party'],['journal','Journal'],['about','About']],UXHK={'hero class':'stats','hero stats':'stats','hero party':'party','hero tales':'journal','hero lab':'journal','hero ring':'journal','hero guild':'journal','hero jobs':'journal','hero hunts':'journal','hero heard':'journal','hero info':'about'};
let uxHt='stats';
const uxHeroTab=t=>{uxHt=t;for(const q of $('heroBox').querySelectorAll('.uxht button'))q.setAttribute('aria-pressed',q.dataset.t===t);for(const p of $('heroBox').querySelectorAll('.uxpane'))p.hidden=p.dataset.t!==t;const s=$('heroSheet'),b=$('heroBox').querySelector('.uxr');if(b&&innerWidth<innerHeight)s.scrollTop=min(s.scrollTop,max(0,b.offsetTop-52));else s.scrollTop=0};
const uxMate=(row,i)=>{const t=G.team[i],d=row.firstElementChild;if(!t||!d||d.classList.contains('uxmate'))return;const w=E('div','uxmate'),x=E('div');let c;if(t.k==='c')c=slFace(t.id,52);else{c=E('canvas');c.width=c.height=26;const k=FOLKS[t.id]?.sprite;if(k)c.getContext('2d').drawImage(hrPaint(hrPose(lkGhost({dir:0})),k).c,-14,-14)}c.setAttribute('aria-hidden','true');x.append(...d.childNodes);if(t.k==='c'){const m=mates.find(q=>q.k==='c'&&q.id===t.id),b=E('div','bar'),f=E('i');f.style.width=clamp((m?.hp||0)/tpFull(t.id)*100,0,100)+'%';b.append(f);x.append(b)}w.append(c,x);d.replaceWith(w)};
{const box=$('heroBox'),o=new MutationObserver(()=>go()),go=()=>{if(box.querySelector(':scope>.uxl')||!box.children.length)return;const k=[...box.children],l=E('div','uxl'),r=E('div','uxr'),bar=E('div','seg uxht'),P={};bar.setAttribute('aria-label','Parts of the Hero page');r.append(bar);
  for(const[t,n]of UXHT){const q=E('button','',n),p=E('div','uxpane');q.dataset.t=p.dataset.t=t;q.onclick=()=>uxHeroTab(t);bar.append(q);P[t]=p;r.append(p)}
  l.append(k[0]);for(const e of k.slice(1))P[UXHK[e.dataset.key]||'about'].append(e);
  if(!P.journal.children.length)P.journal.append(E('p','uxnone','Nothing written down yet. People in the towns have plenty to tell.'));
  P.party.querySelectorAll('.fb>.up').forEach(uxMate);
  const n=G.jobs.length+Object.keys(G.tales).filter(id=>TL[id]&&G.tales[id].c<tlN(id)).length;if(n)bar.children[2].append(E('span','n',n));if(G.team.length)bar.children[1].append(E('span','n',G.team.length));if(G.cls&&freeStat()>0)bar.children[0].classList.add('pt');
  o.disconnect();box.append(l,r);o.observe(box,{childList:true});uxHeroTab(uxHt)};o.observe(box,{childList:true})}
/* a card at the top of the Hero page says who he is, with bars */
const uxWho=()=>{const l=$('heroBox').querySelector('.lkcard');if(!l||l.querySelector('.uxwho'))return;const d=E('div','uxwho'),c=G.cls?CLASSES[G.cls].name:'Drifter',a=LV>1?need(LV-1):0,row=(k,v,m)=>{const r=E('div','vl '+k),b=E('div','bar'),i=E('i');i.style.width=clamp(v/m*100,0,100)+'%';b.append(i);r.append(E('small','',k.toUpperCase()),b,E('span','',ceil2(v)+' / '+m));return r};
  d.append(E('b','',c),E('small','','Level '+LV+(G.cls?', '+RANKS[myRank()]:'')),row('hp',max(0,G.hp),maxHp()),row('mp',max(0,G.mp),maxMp()),row('st',max(0,G.st),maxSt()));const x=row('xp',G.xp-a,need(LV)-a);x.lastChild.textContent=(need(LV)-G.xp).toLocaleString('en')+' to go';d.append(x);l.insertBefore(d,l.querySelector('.lkgo'))};
new MutationObserver(uxWho).observe($('heroBox'),{childList:true,subtree:true});
/* ---------- display settings ---------- */
{const[w,b]=bgFold('set display','Display'),d=E('div'),th=E('div','seg');d.id='uxSl';for(const[k,n]of[['dark','Dark'],['light','Light'],['auto','Like my device']]){const q=E('button','',n);q.dataset.uxtheme=k;th.append(q)}b.append(th,d);const ck=(k,t)=>{const l=E('label','ck'),i=E('input');i.type='checkbox';i.id=k;i.checked=cfg[k];i.onchange=()=>{cfg[k]=i.checked;uxApply();save()};l.append(i,t);b.append(l)};
 $('setSheet').querySelector('.fold').before(w);sliders('uxSl',{uxText:['Text size',.9,1.4,.05,1,'x'],uxHud:['Play screen opacity',.4,1,.05,1,'']},uxApply);ck('uxPlace','Show the name of a place on arrival');ck('uxCalm','Fold the bars away when all is calm');seg('uxtheme',()=>{uxTheme();save()});
 {const l=E('label','ck'),i=E('input');i.type='checkbox';i.id='uxMini';i.checked=!$('miniBox').classList.contains('shut');i.onchange=()=>$('miniF').click();l.append(i,'Show the minimap');b.append(l)}}
$('calm').addEventListener('change',uxApply);uxApply();
/* ---------- developer sliders (the owner, 30 Dec 2026: hidden from players) ----------
   Sea level, mountains, walking feel and the like, with their Reset. Seven quick taps on the title of the Settings page show or hide them (cfg.uxDev).
   A save whose sliders were moved before they were hidden keeps them in view, so that nobody is stuck with a changed world. */
const uxDevSet=on=>{cfg.uxDev=on;$('uxDev').hidden=!on};
{const[w,b]=bgFold('set dev','Developer sliders'),r=E('div','row'),q=E('button','','Hide these'),t=$('setSheet').querySelector('h2');w.id='uxDev';w.style.scrollMarginTop='70px';$('reset').textContent='Reset sliders';q.id='uxDevOff';q.onclick=()=>{uxDevSet(false);save()};r.append($('reset'),q);
 b.append(E('p','','These change the world and how the hero moves. They are for testing.'),$('worldSl'),$('feelSl'),r);const l=[...$('setSheet').querySelectorAll('.fold')];l.at(-1).after(w);
 let n=0,at=0;t.addEventListener('click',()=>{const z=performance.now();n=z-at<900?n+1:1;at=z;if(n<7)return;n=0;uxDevSet(!cfg.uxDev);save();if(cfg.uxDev)w.scrollIntoView()});
 uxDevSet(typeof saved.uxDev==='boolean'?saved.uxDev:[FEEL,WORLD].some(g=>Object.keys(g).some(k=>abs(cfg[k]-g[k][4])>1e-6)))}
/* ---------- names in the world step up when they would cover each other ---------- */
let uxBox=[],uxBoxT=-1;const uxSpot=(t,x,y,s)=>{if(uxBoxT!==tick+time){uxBoxT=tick+time;uxBox=[]}const w=t.length*s*.2+2,h=s*.42;for(let i=0;i<5;i++){const q=uxBox.find(b=>abs(b[0]-x)<b[2]+w&&abs(b[1]-y)<h+1.2);if(!q)break;y=q[1]-h-1.4}uxBox.push([x,y,w]);if(/Lv \d+$/.test(t))uxBox.push([x,y+3.6,15]);return y};
/* the reserve skills open outside the outer arc and, in portrait, above the stick */
FAN.r=194;FAN.gap=.32;const uxFanLow=()=>innerWidth<560?176:32;
const uxMapR=()=>innerWidth>innerHeight?.62:1.25,uxMapH=()=>{const p=innerWidth>innerHeight;return p?innerHeight-150:innerHeight-(pick?536:330)};
/* the map takes the room that is left, so it is drawn again when a place is chosen */
new MutationObserver(()=>{if(!$('mapSheet').hidden)drawMap()}).observe($('pickBox'),{attributes:true,attributeFilter:['hidden']});
addEventListener('resize',()=>{if(!$('mapSheet').hidden)drawMap()});
/* ---------- action buttons as arcs (the owner, 29 Dec: buttons may be arcs; no two may touch) ----------
   All sit on two rings around the attack button, whose middle is 60,60 from the corner. Angles run from 0 (left) to 90 (up). A button keeps its own
   box, cut to its piece of the ring, so taps outside the shape fall through. The rims are one drawing on top (uxRim). */
const UXC=60,UXARC={roll:[53,101,-18,20.6],ctx:[53,101,25.8,64.2],swap:[53,101,69.4,108],s0:[107,157,-18,10.8],s1:[107,157,13.9,43.4],s2:[107,157,46.6,76.1],s3:[107,157,79.2,108]};
const uxRim=document.createElementNS('http://www.w3.org/2000/svg','svg'),uxRims={};
{const S=236,pt=(r,a)=>{const t=a*Math.PI/180;return[S-UXC-r*Math.cos(t),S-UXC-r*Math.sin(t)]};uxRim.id='uxRim';uxRim.setAttribute('viewBox','0 0 236 236');uxRim.setAttribute('aria-hidden','true');
 for(const k in UXARC){const[r0,r1,a0,a1]=UXARC[k],e=$(k),path=(o,ox=0,oy=0)=>{const p=[],d0=o/r0*180/Math.PI,d1=o/r1*180/Math.PI;for(let i=0;i<=12;i++)p.push(pt(r1-o,a0+d1+(a1-a0-2*d1)*i/12));for(let i=12;i>=0;i--)p.push(pt(r0+o,a0+d0+(a1-a0-2*d0)*i/12));return p.map(q=>[q[0]-ox,q[1]-oy])},P=path(0),xs=P.map(p=>p[0]),ys=P.map(p=>p[1]),x0=min(...xs),y0=min(...ys),w=max(...xs)-x0,h=max(...ys)-y0,[mx,my]=pt((r0+r1)/2,(a0+a1)/2),dx=mx-x0-w/2,dy=my-y0-h/2,t=(a0+a1)/2*Math.PI/180;
  const s=e.style;e.classList.add('arc');s.left=x0+'px';s.top=y0+'px';s.width=w+'px';s.height=h+'px';s.clipPath='polygon('+path(0,x0,y0).map(q=>q[0].toFixed(1)+'px '+q[1].toFixed(1)+'px').join(',')+')';s.setProperty('--dx',dx+'px');s.setProperty('--dy',dy+'px');s.setProperty('--ix',Math.cos(t)*17+'px');s.setProperty('--iy',Math.sin(t)*17+'px');s.setProperty('--ra',(a0+a1)/2-90+'deg');
  const g=document.createElementNS(uxRim.namespaceURI,'g'),d='M'+path(1.5).map(q=>q.map(v=>v.toFixed(1)).join(' ')).join('L')+'Z';g.innerHTML=`<path class="o" d="${d}"/><path class="i" d="${d}"/>`;uxRim.append(g);uxRims[k]=g;
  const sync=()=>g.setAttribute('class',(e.hidden||e.style.visibility==='hidden'?'gone ':'')+(e.classList.contains('held')?'held ':'')+(k==='s3'?'ult ':'')+(k==='ctx'?'go ':''));new MutationObserver(sync).observe(e,{attributes:true,attributeFilter:['class','hidden','style']});sync()}
 $('acts').append(uxRim)}
/* ---------- what changes while playing ---------- */
let uxLvWas=0,uxTown='',uxCalmT=0;const uxDown=[0,0,0,0];
const uxStep=()=>{const m=maxHp(),h=ceil2(clamp(G.hp,0,m)),p=clamp(G.hp/m*100,0,100)+'%';uxHpN.textContent=h+' / '+m;$('hpb').previousSibling.style.width=p;$('mpb').previousSibling.style.width=$('mpb').style.width;$('stb').previousSibling.style.width=$('stb').style.width;uxLvN.textContent=LV;uxLv.style.setProperty('--x',$('xpb').style.width||'0%');$('chip').classList.toggle('low',G.hp/m<.3);
  if(uxLvWas&&LV>uxLvWas){uxBanner('Level '+LV,'You feel stronger');uxLv.classList.remove('uxgain');void uxLv.offsetWidth;uxLv.classList.add('uxgain')}uxLvWas=LV;
  const fight=foes.some(s=>s.mad&&s.hp>0&&!s.gone),full=h>=m&&G.mp>=maxMp()*.98&&G.st>=maxSt()*.98;uxCalmT=fight||!full?0:uxCalmT+.2;$('chip').classList.toggle('calm',cfg.uxCalm&&uxCalmT>3);
  uxFoeShow();const t=here&&here.e<0&&!dn&&!hero.fly?here.t.name:'';if(t&&t!==uxTown&&cfg.uxPlace&&!fight)uxBanner(t,here.t.country);if(t||!here||here.e>300)uxTown=t;
  for(let i=0;i<4;i++){const c=$('s'+i).querySelector('.cd'),on=c&&!c.hidden;if(uxDown[i]&&!on){const b=$('s'+i);b.classList.remove('ready');void b.offsetWidth;b.classList.add('ready')}uxDown[i]=on}
  $('stick').classList.toggle('idle',hypot(aim.x,aim.y)<.05);if(document.body.classList.contains('uxopen'))uxVital();$('fly').setAttribute('aria-label',hero.fly?'Land':'Fly')};
setInterval(()=>{if($('loading').hidden&&!document.hidden)try{uxStep()}catch(e){console.error(e)}},200);

/* ---------- roll and parry share a button (parry.js changes it): one look for both ---------- */
PASVG.parry='<svg viewBox="0 0 13 13"><path d="M1 1h5v11H5v-1H4v-1H3V8H2V6H1zM7 1h5v5h-1v2h-1v2H9v1H8v1H7z"/></svg><span>Parry</span>';
new MutationObserver(()=>$('roll').classList.toggle('uxparry',/Parry/.test($('roll').textContent))).observe($('roll'),{childList:true});
/* ---------- party frames stand under the minimap, so messages need not move ---------- */
$('bNet').setAttribute('aria-label','Friends');new MutationObserver(uxPages).observe($('bNet'),{attributes:true,attributeFilter:['hidden']});

/* a town on the map keeps to one font as well; the app icon can be put on a phone's home screen when the game comes from a server */
new MutationObserver(()=>$('pickName').classList.toggle('uxlat',!UXJER.test($('pickName').textContent))).observe($('pickName'),{childList:true});
if(/^http/.test(location.protocol)){const l=E('link');l.rel='manifest';l.href='driftward.webmanifest';l.onerror=()=>l.remove();document.head.append(l)}

/* the Summon button: a card with the Mark, where Fly was */
{const b=$('summon');b.textContent='';const k=cvShow(ucBack(17,23));k.style.cssText='width:26px!important;height:35px!important;image-rendering:pixelated';k.setAttribute('aria-hidden','true');b.append(k,E('span','tx','Summon'));b.setAttribute('aria-expanded',false)}
/* the graphics chip started anew (often while the phone showed another app): the screen forgot its settings, and two button pictures are gone (the others are made with cvShow) */
$('view').addEventListener('contextrestored',()=>{size();const m=$('bMenu').querySelector('canvas');if(m)m.replaceWith(uxIcon('menu'));wpShown='';delete $('strikePic').dataset.w;delete $('swap').dataset.w;wpBadge();if(!$('mapSheet').hidden)drawMap()});

/* two lines on the changing button: the upper one sits where the arc is slanted, so it moves in a little (checked letter by letter in tests/smoke.py) */
const uxCtx=()=>{const w=$('ctx').textContent.trim().split(/\s+/);$('ctx').classList.toggle('uxtwo',w.length>1&&w[0].length>3)};new MutationObserver(uxCtx).observe($('ctx'),{childList:true,characterData:true,subtree:true});
/* a long word in a monster's name gets smaller letters, so that it does not break; one that would become too small to read is divided */
const uxFitC=document.createElement('canvas').getContext('2d'),uxFit=(e,wd)=>{if(e.dataset.fit)return;e.dataset.fit=1;uxFitC.font="700 12.5px 'Nunito Sans',sans-serif";const w=wd||e.clientWidth||66,m=max(...e.textContent.split(/[\s-]+/).map(t=>uxFitC.measureText(t).width))+1,z=12.5*min(1,w/m);if(z<10.5){e.textContent=e.textContent.replace(/\S{12,}/,t=>t.slice(0,ceil2(t.length/2-.6))+'\u00ad'+t.slice(ceil2(t.length/2-.6)));e.style.fontSize='11px'}else e.style.fontSize=e.textContent.length>17?'11px':z<12.5?z.toFixed(1)+'px':'';if(e.textContent.length>17)e.style.lineHeight='11.5px'};
