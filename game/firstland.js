'use strict';
/* Where a new hero begins (the owner, 30 Dec 2026: "the player can choose which country to spawn and start, they will begin at that country's capital").
   Asked once, right after the first class is chosen and before its story (opening.js). G.home keeps the choice as "Country|Town"; G.op is 2 while it is still open.
   The Wayfarer comes from the sea: on the shore by the capital, or, far from any sea, in the capital itself. Names start with fst. Loaded last. */
/* the data marks some towns that share the work of a capital, or used to be one: where a country has one capital, it is named here; where it has several, all are offered */
const FSTCAP={Japan:'Tokyo',Nigeria:'Abuja',Chile:'Santiago',Philippines:'Manila',Netherlands:'Amsterdam',Myanmar:'Naypyidaw','Ivory Coast':'Yamoussoukro',Tanzania:'Dodoma',Malaysia:'Kuala Lumpur',Morocco:'Rabat',Benin:'Porto-Novo',eSwatini:'Mbabane',Burundi:'Gitega','South Africa':'Pretoria,Cape Town,Bloemfontein',Bolivia:'Sucre,La Paz','Northern Mariana Islands':'Capitol Hill','United States Virgin Islands':'Charlotte Amalie'};
/* nobody lives there but a few keepers of a station */
const FSTNOT=/^(South Georgia and the Islands|Kermadec Islands|French Southern Lands)$/;
let fstAll=null;
/* every country with its capital: [country, town]. Without one in the data, its largest town */
const fstList=()=>fstAll??=(()=>{const C={};for(const p of PLACES)if(!FSTNOT.test(p.country))(C[p.country]??=[]).push(p);const out=[];for(const c of Object.keys(C).sort((a,b)=>plain(a)<plain(b)?-1:1)){const l=C[c].slice().sort((a,b)=>b.size-a.size||a.i-b.i),caps=l.filter(p=>p.cap),named=(FSTCAP[c]||'').split(',').map(n=>l.find(p=>p.name===n)).filter(Boolean);for(const p of named.length?named:caps.length?caps:l.slice(0,1))out.push([c,p])}return out})();
/* every place one can start from has a ship if there is water beside it, however small it is */
let fstCapS=null;const fstCap=t=>(fstCapS??=new Set(fstList().map(q=>q[1].i))).has(t.i);
const fstName=p=>p.name.replace(/\s+/g,' '),fstKey=p=>p.country+'|'+p.name;
const fstHome=()=>{const k=String(G.home||'');return k?fstList().find(q=>fstKey(q[1])===k)?.[1]||null:null};
/* open water near, whatever the size of the town */
const fstSea=p=>{settle(p);const i=floor(p.x/CELL),j=floor(p.y/CELL);for(let v=-2;v<=2;v++)for(let u=-2;u<=2;u++)if(!tvLand(i+u,j+v))return true;return false};
/* what one should know of a place before starting there */
const fstTells=p=>{settle(p);const l=tvStock(p).map(k=>TVM[k].n);return(fstSea(p)||tvPort(p)?'By the sea':'Inland')+'. '+['Village','Small town','Town','Town','City','City','Large city','Great city'][min(7,p.size)]+'. Rides: '+l.join(', ').toLowerCase()+'.'};
let fstPick=null,fstReg='SE';
const fstDraw=()=>{const box=$('startList'),q=plain($('startFind').value.trim()),l=fstList().filter(([c,p])=>q?plain(c).includes(q)||plain(fstName(p)).includes(q):loreRegion(p)===fstReg);box.textContent='';$('startRegs').hidden=!!q;
  for(const b of $('startRegs').children)b.setAttribute('aria-pressed',b.dataset.r===fstReg);if(!l.length)box.append(E('p','','No country or capital by that name.'));
  for(const[c,p]of l.slice(0,80)){const b=E('button','flrow');b.append(E('b','',c),E('span','',fstName(p)),E('small','',fstTells(p)));b.setAttribute('aria-pressed',fstPick===p);b.onclick=()=>{fstPick=p;for(const e of box.querySelectorAll('.flrow'))e.setAttribute('aria-pressed',e===b);fstBtn()};box.append(b)}fstBtn()};
const fstBtn=()=>{const b=$('startGo');b.disabled=!fstPick;b.textContent=fstPick?'Begin in '+fstName(fstPick):'Choose a country'};
const fstAsk=()=>{G.op=2;closeSheets();fstPick=null;$('startFind').value='';const r=$('startRegs');if(!r.children.length)for(const k in REGIONS){const b=E('button','',REGIONS[k]);b.dataset.r=k;b.onclick=()=>{fstReg=k;fstDraw();$('startList').scrollTop=0};r.append(b)}fstDraw();open('startSheet');$('startList').scrollTop=0;save()};
/* the journey begins */
const fstGo=p=>{G.home=fstKey(p);G.op=1;settle(p);const sea=OPS[G.from]?.beach&&fstSea(p)?drifterStart(p):null,near=sea&&hypot(sea[0]-p.x,sea[1]-p.y)>31;closeSheets();arrive(...(near?sea:[p.x,p.y+30]));slow();save();opTell(G.from)};
$('startFind').oninput=()=>{fstDraw();$('startList').scrollTop=0};
$('startGo').onclick=()=>{if(fstPick)fstGo(fstPick)};
$('startAny').onclick=()=>{const l=fstList();fstPick=l[floor(random()*l.length)][1];$('startFind').value='';fstReg=loreRegion(fstPick);fstDraw();$('startList').querySelector('[aria-pressed=true]')?.scrollIntoView({block:'center'})};
