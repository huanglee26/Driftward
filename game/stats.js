'use strict';
/* Base stats by class, stat points, and mana. Loaded after skills.js and before classes.js.
   100 is the average hero. Every class has the same budget: its seven stats plus 5 for each point of critical chance
   above 5% come to 700, so classes differ in shape, never in total. Change a row only if it still adds up (the test checks). */
const SKEYS=['hp','mp','atk','def','mag','mdef','spd','crit'];
const BASE_ROWS={ //   HP  MP ATK DEF MAG MDEF SPD CRIT
  W:['Frontline fighter',130,75,128,118,65,92,92,5],
  GD:['Tank',138,75,95,145,65,104,78,5],
  BS:['Armoured bruiser',122,78,126,126,68,95,85,5],
  GU:['Burst marksman',90,85,142,88,75,85,100,12],
  AR:['Quick marksman',93,90,122,88,78,90,114,10],
  CA:['Swift scout',90,95,115,88,82,102,118,7],
  WF:['Hardy skirmisher',118,88,118,100,72,92,112,5],
  T:['Fast striker',88,88,120,85,78,88,128,10],
  VA:['Blade and blood magic',102,96,110,90,110,85,107,5],
  SG:['Long-range caster',80,125,65,78,142,122,88,5],
  M:['Pure caster',82,130,65,76,150,108,89,5],
  GE:['Sturdy caster',108,102,72,118,130,92,78,5],
  CH:['Quick caster',84,122,70,78,128,96,122,5],
  HE:['Magic-proof survivor',105,109,82,95,112,116,81,5],
  C:['Healer',98,118,74,92,112,122,84,5],
  PI:['Holy bruiser',120,96,108,100,84,110,82,5],
  AP:['Potion caster',95,118,72,92,124,104,95,5],
  TA:['Party leader',114,95,105,106,88,92,100,5],
  BA:['Quick support',88,125,78,82,115,92,120,5],
  ME:['Balanced trader',105,90,110,102,80,88,110,8]};
const BASE={};for(const k in BASE_ROWS){const[r,...v]=BASE_ROWS[k];BASE[k]={role:r};SKEYS.forEach((s,i)=>BASE[k][s]=v[i])}
const STAT={hp:['HP','How much damage you can take'],mp:['MP','Mana for skills, and how fast it returns'],atk:['ATK','Weapon attacks and weapon skills'],def:['DEF','Less damage from attacks'],mag:['MAG','Magic, staff attacks and healing'],mdef:['MDEF','Less damage from monster skills'],spd:['SPD','Faster attacks and movement'],crit:['CRIT','Chance of a critical hit']};
const baseOf=k=>G.cls?BASE[G.cls][k]:k==='crit'?5:100;

/* ---------- stat points: 5 to start, 3 a level, 5 more every 10 levels, 10 for each rank ---------- */
const statPts=()=>5+3*(LV-1)+5*floor(LV/10)+10*(G.ranks[G.cls]||0);
const spentStat=()=>{const p=G.pts[G.cls]||{};let n=0;for(const k in p)for(let i=0;i<p[k];i++)n+=stepCost(k,i);return n};
const freeStat=()=>G.cls?statPts()-spentStat():0;
const ptsIn=k=>G.pts[G.cls]?.[k]||0;
const isMain=k=>!!G.cls&&CLASSES[G.cls].stats.includes(k);
/* the price of a stat rises by 1 every 10 steps, every 15 for the class's main stats */
const stepCost=(k,v)=>1+floor(v/(isMain(k)?15:10));
const raise=k=>{if(!G.cls||freeStat()<stepCost(k,ptsIn(k)))return false;const p=G.pts[G.cls]??={};p[k]=(p[k]||0)+1;return true};
/* spreads what is left over the main stats, always the lowest first */
const autoPts=()=>{for(let i=0;i<2000;i++){const l=CLASSES[G.cls].stats.slice().sort((a,b)=>ptsIn(a)-ptsIn(b));if(!l.some(raise))break}};
/* a stat as a multiplier: 1 is average. Critical chance is separate. */
const rawStat=k=>(baseOf(k)+ptsIn(k))/100;
const critOf=()=>(baseOf('crit')+ptsIn('crit')*.3)/100;
/* the number shown: attack and defence grow with level, as they do in battle */
const showStat=k=>k==='hp'?maxHp():k==='mp'?maxMp():k==='crit'?round(min(.75,critOf()+M('crit'))*1000)/10+'%':k==='spd'?round(statOf('spd')*100):round(10*statOf(k)*(1+(/def/.test(k)?.14:.22)*(LV-1)));
/* what damage is based on. A third comes from the class's main stats, so tanks and healers can win a fight too. */
const mainAvg=()=>{const l=CLASSES[G.cls].stats;return l.reduce((n,k)=>n+(k==='crit'?1.15+ptsIn(k)/100:statOf(k)),0)/l.length};
const powOf=k=>G.cls?statOf(k)*.67+mainAvg()*.33:1;
const healPow=()=>(1+M('heal'))*(.7+.3*statOf('mag'));
const atkRate=()=>clamp(1+(statOf('spd')-1)*.6,.85,1.8),moveRate=()=>clamp(1+(statOf('spd')-1)*.35,.88,1.4);

/* ---------- mana ---------- */
let foughtAt=-99;
const maxMp=()=>round((100+.5*(LV-1))*statOf('mp'));
const mpCost=s=>max(1,round((s.ult?44+(s.cd-36)*.6:min(50,8+s.cd*1.7))*(1-min(.5,M('cost')))));
const addMp=n=>{G.mp=clamp(G.mp+n,0,maxMp())};
const canPay=s=>G.mp>=mpCost(s);
const noMana=id=>{const b=$('s'+G.skills.findIndex(c=>c[0]===id));if(b){b.classList.remove('no');void b.offsetWidth;b.classList.add('no')}fx.push({k:'num',x:hero.x,y:hero.y-28,t:0,l:.8,n:'Not enough MP',c:'#9fd0ff'})};
const manaStep=dt=>{addMp(maxMp()*(time-max(foughtAt,hurtAt)<4?.018:.13)*dt)};
const paintMp=()=>{$('mpb').style.width=clamp(G.mp/maxMp()*100,0,100)+'%';for(let i=0;i<4;i++){const s=SKILLS[G.skills[i][0]];$('s'+i).classList.toggle('dry',!!s&&!canPay(s))}};

/* ---------- panels ---------- */
/* small bars for the class picker, where 100 is the middle */
const statBars=k=>{const g=E('div','sbars');for(const s of SKEYS){const v=BASE[k][s],d=E('div'),b=E('i','sb'),f=E('u');f.style.width=clamp(s==='crit'?v/15*100:(v-50),4,100)+'%';if(CLASSES[k].stats.includes(s))d.className='main';b.append(f);d.append(E('span','',STAT[s][0]),b,E('b','',s==='crit'?v+'%':v));g.append(d)}return g};
const statPanel=box=>{const h=E('div','thead'),l=E('div'),r=E('div','pts'),left=E('b');l.append(E('b','','Stats'),E('small','',G.cls?CLASSES[G.cls].name+', '+BASE[G.cls].role.toLowerCase():'Choose a class to spend stat points'));r.append(left,E('small','','stat points'));h.append(l);if(G.cls)h.append(r);box.append(h);const rows=[];
  const sync=()=>{left.textContent=freeStat();for(const f of rows)f()};
  const done=()=>{G.hp=min(G.hp,maxHp());save();showDot();slow()};
  for(const k of SKEYS){const d=E('div','up srow'+(isMain(k)?' main':'')),t=E('div'),n=E('b'),a=E('em'),v=E('strong'),b=E('button');const top=E('div','stop');n.textContent=STAT[k][0];top.append(n,v,a);t.append(top,E('small','',STAT[k][1]));b.setAttribute('aria-label','Raise '+STAT[k][0]);
    rows.push(()=>{const p=ptsIn(k),c=stepCost(k,p);v.textContent=showStat(k);a.textContent=p?'+'+p:'';b.disabled=freeStat()<c;b.className=b.disabled?'':'go';b.textContent='';b.append(E('span','','+1'),E('small','',c+(c===1?' point':' points')))});
    let tm=0,held=false;const stop=()=>{clearInterval(tm);tm=0};b.onpointerdown=()=>{held=false;stop();const t0=performance.now();tm=setInterval(()=>{if(performance.now()-t0<380)return;held=true;if(!b.isConnected||!raise(k)){stop();done();return}sync()},55)};
    b.onpointerup=b.onpointerleave=b.onpointercancel=()=>{if(tm){stop();if(held)done()}};b.onclick=()=>{if(held){held=false;return}if(raise(k)){sync();done()}};
    d.append(t);if(G.cls)d.append(b);box.append(d)}
  if(G.cls){const q=E('div','row'),au=E('button','','Spread on main stats'),price=LV<10?0:LV*10,rs=E('button','','Reset'+(price?', '+price+' Lumens':''));au.onclick=()=>{autoPts();sync();done()};rs.onclick=()=>{if(!spentStat())return;if(G.lum<price){say('Resetting costs '+price+' Lumens.');return}G.lum-=price;G.pts[G.cls]={};sync();done()};q.append(au,rs);box.append(E('p','','Hold +1 to keep adding. Highlighted stats are your class’s main ones and stay cheap for longer.'),q)}sync()};
