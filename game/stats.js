'use strict';
/* Base stats by class, stat points, mana and stamina. Loaded after skills.js and before classes.js.
   100 is the average hero. Every class has the same budget: its eight stats plus 5 for each point of critical chance
   above 5% come to 800 (the Tamer: 720), and mana plus stamina is always 200, so classes differ in shape, never in total. Change a row only if it still adds up (the test checks). */
const SKEYS=['hp','mp','st','atk','def','mag','mdef','spd','crit'];
const BASE_ROWS={ //   HP  MP  ST ATK DEF MAG MDEF SPD CRIT
  W:['Frontline fighter',128,75,125,124,114,60,88,86,5],
  GD:['Tank',136,75,125,90,142,60,100,72,5],
  BS:['Armoured bruiser',118,78,122,122,122,64,92,82,5],
  GU:['Burst marksman',88,85,115,138,85,72,82,100,12],
  AR:['Quick marksman',90,90,110,122,85,75,87,116,10],
  CA:['Swift scout',89,95,105,114,87,82,101,117,7],
  WF:['Hardy skirmisher',116,88,112,116,98,70,90,110,5],
  T:['Fast striker',85,88,112,117,82,78,86,127,10],
  VA:['Blade and blood magic',102,96,104,109,89,110,84,106,5],
  SG:['Long-range caster',86,125,75,66,82,146,128,92,5],
  M:['Pure caster',88,130,70,66,82,156,114,94,5],
  GE:['Sturdy caster',109,102,98,72,119,130,92,78,5],
  CH:['Quick caster',88,122,78,72,82,132,100,126,5],
  HE:['Magic-proof survivor',108,109,91,82,97,114,118,81,5],
  C:['Healer',102,118,82,74,96,116,126,86,5],
  PI:['Holy bruiser',119,96,104,107,99,84,109,82,5],
  AP:['Potion caster',99,118,82,72,96,128,108,97,5],
  TA:['Leads four monsters, seals better, weak alone',100,95,105,88,90,76,78,88,5], // 80 less than the others, by the owner's wish: its strength is its monsters
  BA:['Quick support',92,125,75,78,87,122,97,124,5],
  ME:['Balanced trader',102,90,110,108,101,80,86,108,8]};
const BASE={};for(const k in BASE_ROWS){const[r,...v]=BASE_ROWS[k];BASE[k]={role:r};SKEYS.forEach((s,i)=>BASE[k][s]=v[i])}
const STAT={hp:['HP','Health. Adds a little stamina'],mp:['MP','Mana, for magic skills'],st:['ST','Stamina, for physical skills'],atk:['ATK','Weapon attacks and weapon skills'],def:['DEF','Less damage from attacks'],mag:['MAG','Magic, healing, a little mana'],mdef:['MDEF','Less damage from monster skills'],spd:['SPD','Faster attacks and movement'],crit:['CRIT','Chance of a critical hit']};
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
const showStat=k=>k==='hp'?maxHp():k==='mp'?maxMp():k==='st'?maxSt():k==='crit'?round(min(.75,critOf()+M('crit'))*1000)/10+'%':k==='spd'?round(statOf('spd')*100):round(10*statOf(k)*(1+(/def/.test(k)?.14:.22)*(LV-1)));
/* what damage is based on. A third comes from the class's main stats, so tanks and healers can win a fight too. */
const mainAvg=()=>{const l=CLASSES[G.cls].stats;return l.reduce((n,k)=>n+(k==='crit'?1.15+ptsIn(k)/100:statOf(k)),0)/l.length};
const powOf=k=>G.cls?statOf(k)*.67+mainAvg()*.33:1;
const healPow=()=>(1+M('heal'))*(.7+.3*statOf('mag'));
const atkRate=()=>clamp(1+(statOf('spd')-1)*.6,.85,1.8),moveRate=()=>clamp(1+(statOf('spd')-1)*.35,.88,1.4);

/* ---------- mana for magic, stamina for physical skills ---------- */
let foughtAt=-99,struckAt=-99;
/* mana also grows with MAG, stamina with HP */
const maxMp=()=>round((100+.5*(LV-1))*(statOf('mp')*.7+statOf('mag')*.3));
const maxSt=()=>round((100+.5*(LV-1))*(statOf('st')*.7+statOf('hp')*.3));
/* weapon skills, stances, traps and tricks are physical; spells, healing and magical wards are not */
const PHYS={},isPhys=s=>PHYS[s.id]??=(()=>{if(s.ty==='attack'||WT[s.el]||s.el==='weapon')return true;if(s.ty==='magic'||s.shape==='heal'||/^(barrier|revive)$/.test(s.id))return false;const o=(SKILL_OWN[s.id]||[]).filter(k=>BASE[k]);return o.length?o.every(k=>BASE[k].atk>BASE[k].mag):s.ty==='ailment'&&s.el==='dark'})();
/* Hard work pays off: draining a pool trains it for good, and its skills cost less. HIDDEN: never show or explain this in the game.
   G.toil counts [mana, stamina] spent, in hundreds, before this discount. Skills spent on a low pool count for more, and practice
   outside a fight counts for half. TOIL_H of it is one hour of nonstop boss fighting on an empty bar.
   The owner's pace: 10% after 1 hour, 50% after 5 days (120 h), which is the most. Each 10% takes about 3 times as long as the last:
   10% 1 h, 20% 4 h, 30% 13 h, 40% 40 h, 50% 120 h. */
const TOIL_H=700,TOIL_X=2.992;
const toilAt=h=>min(.5,.1*Math.log(1+(TOIL_X-1)*h)/Math.log(TOIL_X));
const toilOff=s=>toilAt(G.toil[isPhys(s)?1:0]/TOIL_H);
const toil=(i,cost,left,full)=>{G.toil[i]+=cost/50/(1-toilAt(G.toil[i]/TOIL_H))*clamp(1-left/full,0,1)*(time-max(foughtAt,hurtAt)<6?1:.5)};
/* Practice (hidden; the owner, 31 Dec 2026: "training is not upgraded by Lumens, it is a hidden stat that increases depending on how often the character
   uses physical or magic attacks"). G.prac counts [magic, physical] attacks that landed; one attack counts once, however many it hits. Each level gives 8% more
   damage of that kind, as the bought Might and Charm did, and takes a little longer than the last: 1 at 40 attacks, 5 at 1,000, 15 at 9,000, 25 (the most) at
   25,000. Never show, name or explain it, like hard work above. Class changes do not touch it. */
const PRSTEP=40,PRMAX=25,prLevel=i=>min(PRMAX,Math.sqrt(G.prac[i]/PRSTEP)),prAt=[-9,-9],practise=i=>{if(time-prAt[i]<.25&&time>=prAt[i])return;prAt[i]=time;if(G.prac[i]<PRSTEP*PRMAX**2)G.prac[i]++};
/* broken numbers, and saves from when it was bought: what was paid for stays, as if practised */
function prTidy(o){const n=v=>Number.isFinite(v)&&v>0?min(v,40*625):0;if(o&&!('prac'in o))G.prac=[40*n(o.charm)**2,40*n(o.blade)**2];G.prac=[n(G.prac?.[0]),n(G.prac?.[1])]}
/* what is paid is exact, so training is felt smoothly; what is shown is rounded */
/* skills cost half as much again since 27 Dec 2026, by the owner's wish. The training above counts the cost before that, so its pace is the same */
const SKCOST=1.5;
const exactCost=s=>max(1,SKCOST*(s.ult?44+(s.cd-36)*.6:min(50,8+s.cd*1.7))*(isPhys(s)?.75:1)*(1-min(.5,M('cost')))*(1-toilOff(s)));
const skCost=s=>round(exactCost(s));
const costText=s=>skCost(s)+(isPhys(s)?' stamina':' mana');
const addMp=n=>{G.mp=clamp(G.mp+n,0,maxMp())},addSt=n=>{G.st=clamp(G.st+n,0,maxSt())};
const canPay=s=>(isPhys(s)?G.st:G.mp)>=exactCost(s);
/* Pays for a skill. With too little left it still works, but tired: it takes what is left, deals half, recharges 25% slower,
   and trains the pool 1.5 times as well as the same skill at full cost. Returns the skill as it will be cast. */
const pay=s=>{const c=exactCost(s),p=isPhys(s)?1:0,ok=canPay(s);p?addSt(-c):addMp(-c);toil(p,(ok?c:c*1.5)/SKCOST,p?G.st:G.mp,p?maxSt():maxMp());if(ok)return s;if(time-tiredAt>3){tiredAt=time;fx.push({k:'num',x:hero.x,y:hero.y-28,t:0,l:1,n:p?'Tired: half power':'No mana: half power',c:p?'#a5ec8f':'#9fd0ff'})}return{...s,tired:1}};
let tiredAt=-99;
/* a basic attack takes a little stamina, more for slow weapons. Without stamina it still hits in full. */
const payStrike=d=>{if(G.st<=0)return;const c=min(G.st,4.2*d*(1-toilOff({id:'slash'})));addSt(-c);toil(1,c,G.st,maxSt())};
const refill=()=>{G.hp=maxHp();G.mp=maxMp();G.st=maxSt();tpRest()};
/* mana returns slowly in a fight and fast outside one. Stamina returns fast, but only when you stop attacking. */
const powerStep=dt=>{addMp(maxMp()*(time-max(foughtAt,hurtAt)<4?.018:.13)*dt);if(hero.act&&hero.act.n!=='roll'||hero.dash||hero.leap)struckAt=time;else if(time-struckAt>.8)addSt(maxSt()*.24*dt)};
const paintPower=()=>{$('mpb').style.width=clamp(G.mp/maxMp()*100,0,100)+'%';$('stb').style.width=clamp(G.st/maxSt()*100,0,100)+'%';for(let i=0;i<4&&!tmL;i++){const s=SKILLS[G.skills[i][0]];$('s'+i).classList.toggle('dry',!!s&&!canPay(s))}};

/* ---------- panels ---------- */
/* small bars for the class picker, where 100 is the middle */
const statBars=k=>{const g=E('div','sbars');for(const s of SKEYS){const v=BASE[k][s],d=E('div'),b=E('i','sb'),f=E('u');f.style.width=clamp(s==='crit'?v/15*100:(v-50),4,100)+'%';if(CLASSES[k].stats.includes(s))d.className='main';b.append(f);d.append(E('span','',STAT[s][0]),b,E('b','',s==='crit'?v+'%':v));g.append(d)}return g};
const statPanel=box=>{const h=E('div','thead'),l=E('div'),r=E('div','pts'),left=E('b');l.append(E('b','','Stats'),E('small','',G.cls?CLASSES[G.cls].name+', '+BASE[G.cls].role.toLowerCase():'Choose a class to spend stat points'));r.append(left,E('small','','stat points'));h.append(l);if(G.cls)h.append(r);box.append(h);const rows=[];
  const sync=()=>{left.textContent=freeStat();for(const f of rows)f()};
  const done=()=>{G.hp=min(G.hp,maxHp());paintPower();save();showDot();slow()};
  for(const k of SKEYS){const d=E('div','up srow'+(isMain(k)?' main':'')),t=E('div'),n=E('b'),a=E('em'),v=E('strong'),b=E('button');const top=E('div','stop');n.textContent=STAT[k][0];top.append(n,v,a);t.append(top,E('small','',STAT[k][1]));b.setAttribute('aria-label','Raise '+STAT[k][0]);
    rows.push(()=>{const p=ptsIn(k),c=stepCost(k,p);v.textContent=showStat(k);a.textContent=p?'+'+p:'';b.disabled=freeStat()<c;b.className=b.disabled?'':'go';b.textContent='';b.append(E('span','','+1'),E('small','',c+(c===1?' point':' points')))});
    let tm=0,held=false;const stop=()=>{clearInterval(tm);tm=0};b.onpointerdown=()=>{held=false;stop();const t0=performance.now();tm=setInterval(()=>{if(performance.now()-t0<380)return;held=true;if(!b.isConnected||!raise(k)){stop();done();return}sync()},55)};
    b.onpointerup=b.onpointerleave=b.onpointercancel=()=>{if(tm){stop();if(held)done()}};b.onclick=()=>{if(held){held=false;return}if(raise(k)){sync();done()}};
    d.append(t);if(G.cls)d.append(b);box.append(d)}
  if(G.cls){const q=E('div','row'),au=E('button','','Spread on main stats'),price=LV<10?0:LV*10,rs=E('button','','Reset'+(price?', '+price+' Lumens':''));au.onclick=()=>{autoPts();sync();done()};rs.onclick=()=>{if(!spentStat())return;if(G.lum<price){say('Resetting costs '+price+' Lumens.');return}G.lum-=price;G.pts[G.cls]={};sync();done()};q.append(au,rs);box.append(E('p','','Hold +1 to keep adding. Highlighted stats are your class’s main ones and stay cheap for longer.'),q)}sync()};
