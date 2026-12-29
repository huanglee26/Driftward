'use strict';
/* Skills, the 12 slots and the touch gestures. Loaded after combat.js and before rpg.js.
   Four buttons hold four skills each: one active, three in reserve. The fourth button takes ultimates only.
   Tap: cast at the nearest monster. Drag: aim it yourself. Hold: choose a reserve skill. Attack: hold to change weapon or target. */

/* ---------- skills ----------
   id: [name, damage type, shape, range, size, cooldown, power, level, text, extra]
   Shapes: bolt, fan, line, spot (falls on a place), field (stays and ticks), nova (around you), arc, dash, blink, leap, chain, heal, buff */
const SKILL_ROWS={
 fire:['Fire','fire','bolt',150,0,3,2.1,1,'Hurls a flame at one enemy.'],
 slash:['Power Slash','sword','arc',40,0,5,3,1,'A heavy sweep in front of you.'],
 ice:['Ice','ice','bolt',150,0,3.5,2,2,'Shoots a shard that slows its target.',{slow:2.5}],
 heal:['Heal','light','heal',0,0,14,.32,2,'Restores 32% of your HP.'],
 thunder:['Thunder','thunder','spot',140,18,4,2.3,3,'Lightning strikes a small area.',{wait:.14}],
 pierce:['Pierce','spear','dash',86,11,6,2.6,4,'Dash through enemies. You cannot be hit while dashing.'],
 cleave:['Cleave','axe','arc',46,1,7,2.6,5,'Spins and hits everything around you.'],
 s_razorwind:['Razor Wind','wind','fan',150,3,5,1.1,6,'Three blades of wind fly outward.'],
 stonespike:['Stone Spikes','earth','line',96,12,6,2.4,7,'Spikes burst from the ground in a line.'],
 tidal:['Tidal Wave','water','line',110,20,8,2.2,8,'A wave pushes enemies back.',{kb:190}],
 light:['Holy Light','light','line',130,9,5,2.4,9,'A ray of light pierces every enemy in its path.'],
 fireball:['Fireball','fire','spot',140,30,7,3,10,'Explodes in a wide area.',{wait:.34,fall:1}],
 tm_link:['Soul Link','arcane','buff',0,0,38,0,999,'Take one of your monsters in hand, with its own skills, for 30 seconds. Meanwhile your Tamer fights on beside you.',{link:30,ty:'support'}],
 haste:['Haste','wind','buff',0,0,18,8,11,'Move and attack faster for 8 seconds.',{haste:8}],
 drain:['Drain','dark','bolt',140,0,7,2.2,12,'Deals damage and restores 10% of your HP.',{drain:.1}],
 rain:['Arrow Rain','bow','field',150,32,9,.62,13,'Arrows fall on an area for 3 seconds.',{dur:3}],
 sunder:['Sunder','hammer','spot',34,24,8,2.6,14,'Smashes the ground. Breaks 3 shields.',{wait:.02,brk:3}],
 barrier:['Barrier','light','buff',0,0,20,0,15,'Absorbs damage up to 35% of your HP for 10 seconds.',{ward:[.35,10]}],
 t_backstab:['Backstab','dagger','blink',120,0,8,3.4,16,'Appear behind an enemy. Always a critical hit.',{crit:1}],
 t_chain:['Chain Lightning','thunder','chain',130,5,8,1.7,17,'Jumps between up to 5 enemies.'],
 gale:['Gale','wind','nova',0,46,9,2,18,'Blows enemies away from you.',{kb:260}],
 scatter:['Scatter Shot','gun','fan',120,5,7,1,19,'Five shots in a wide spread.'],
 blizzard:['Blizzard','ice','field',150,38,11,.7,20,'Snow batters and slows an area for 4 seconds.',{dur:4,slow:1.2}],
 t_flamewall:['Flame Wall','fire','field',110,34,11,.8,22,'Burning ground for 4 seconds.',{dur:4}],
 s_darkpulse:['Dark Pulse','dark','nova',0,52,9,2.9,24,'A burst of darkness around you.'],
 t_frostlance:['Frost Lance','ice','line',150,11,7,3.2,26,'A long lance of ice pierces enemies and slows them.',{slow:2}],
 shadow:['Shadow','dark','spot',140,24,7,3.6,28,'Darkness erupts under an enemy.',{wait:.2}],
 // ultimates
 t_blades:['Thousand Blades','sword','field',60,46,38,1.15,5,'Blades storm around an area for 3 seconds.',{ult:1,dur:3,rate:.25}],
 s_firestorm:['Firestorm','fire','field',150,54,42,1.3,8,'Rains fire on a wide area for 4 seconds.',{ult:1,dur:4,rate:.4}],
 c_saintlight:["Saint's Light",'light','heal',0,60,50,.8,12,'Restores 80% of your HP and burns nearby enemies.',{ult:1,burst:3}],
 c_dragonjump:['Dragon Jump','spear','leap',130,36,40,8.5,16,'Leap into the sky and crash down. Nothing can hit you in the air.',{ult:1}],
 t_zero:['Absolute Zero','ice','nova',0,86,46,6,20,'Freezes everything near you for 3 seconds.',{ult:1,stop:3}],
 t_judgment:['Judgment','light','spot',160,44,42,8,24,'A pillar of light falls from the sky.',{ult:1,wait:.5,fall:1}],
 t_tempest:['Tempest','wind','field',150,58,44,1.3,28,'A great storm pulls enemies in for 4 seconds.',{ult:1,dur:4,rate:.35,pull:46}],
 ct_hundred:['Hundred Arrows','bow','fan',185,13,40,1.6,32,'Thirteen arrows fly in a wide arc.',{ult:1}],
 ct_meteorhammer:['Meteor Hammer','hammer','spot',120,52,48,10,36,'Calls down a meteor. Breaks 4 shields.',{ult:1,wait:.62,fall:1,brk:4}],
 c_ultima:['Ultima','dark','nova',0,110,60,12,40,'Overwhelming darkness engulfs the field.',{ult:1}]};
const SKILLS={};for(const k of[...Object.keys(SKILL_ROWS),...Object.keys(SKILL_MORE),...Object.keys(SKILL_CLASS),...Object.keys(PHROW)]){const r=SKILL_ROWS[k]||SKILL_MORE[k]||SKILL_CLASS[k]||PHROW[k];SKILLS[k]={ty:/heal|buff/.test(r[2])?'support':elemOf(r[1])?'magic':'attack',id:k,name:r[0],el:r[1],shape:r[2],range:r[3],size:r[4],cd:r[5],pow:r[6],lv:r[7],text:r[8],...r[9]};SKILLS[k].rar=phRar(SKILLS[k])}
/* shield bypass by skill: the part of a monster's shield it ignores. And "Breaks n shields" becomes a word for how hard it staggers */
const SKBYP={pierce:.5,t_backstab:.5,t_piercer:.5,snipe:.5,t_frostlance:.5,hy_ar_t_1:.5,hy_w_sg_2:.5,hy_va_sg_1:.5,g_pierce:1,g_rail:1,hy_ar_t_u:1};
for(const s of Object.values(SKILLS)){s.text=s.text.replace(/Breaks (\d+) shields?\./g,(_,n)=>(n>4?'Massive':n>2?'Very heavy':'Heavy')+' stagger.');if(SKBYP[s.id]){s.byp=SKBYP[s.id];s.text+=' '+bypText(s.byp)}}
const realEl=el=>el==='weapon'?curW().type:el==='best'?'arcane':el;
const skCols=s=>elemOf(s.el)?.c||{sword:['#ffffff','#ff9db5','#a8325e'],axe:['#ffffff','#ffb070','#a34a24'],spear:['#ffffff','#9fe0d0','#2f7f78'],dagger:['#ffffff','#c8a8ff','#5b3fa0'],bow:['#ffffff','#bfe07a','#5a7f2c'],gun:['#ffffff','#ffd98a','#8a6a2c'],whip:['#ffffff','#f0b08a','#8f4a35'],fist:['#ffffff','#ffd25e','#a86a1c'],coin:['#fffbe0','#ffd25e','#b07d1c'],arcane:['#ffffff','#c9b8ff','#6a4bc8'],staff:['#ffffff','#c9b8ff','#6a4bc8'],hammer:['#ffffff','#d8c0a8','#6b4a38']}[realEl(s.el)]||ELEM[3].c;
SKILL_OWN.tm_link=['TA'];
let tmL=null; // the monster under the player's hand: game/tamer.js
/* known: from the start, from the tree, from the points in a class (paths.js), or found in the world (learn.js) */
const known=s=>s.fz?G.fused.some(q=>'fz'+q.k===s.id):!G.spent[s.id]&&(LV>=(PHBASE[s.id]||1e9)||treeKnows(s.id)||phHave.has(s.id)||!!G.learnt[s.id]||!!s.link&&G.cls==='TA');
const elName=k=>k==='weapon'?'Your weapon':k==='best'?'Any element':cap1(k==='thunder'?'storm':WT[k]?WT[k].n.toLowerCase():k);

/* ---------- the 12 slots ---------- */
const cds={},cdMax={};const cdLeft=id=>max(0,(cds[id]??0)-time);
const fixSlots=()=>{if(!Array.isArray(G.skills)||G.skills.length!==4)G.skills=[[],[],[],[]];const seen=new Set();G.skills=G.skills.map((c,i)=>[0,1,2,3].map(j=>{const id=c?.[j],s=SKILLS[id];if(!s||!known(s)||seen.has(id)||!!s.ult!==(i===3))return'';seen.add(id);return id}));for(const c of G.skills)if(!c[0]){const j=c.findIndex(Boolean);if(j>0)[c[0],c[j]]=[c[j],'']}};
const learnSkills=quiet=>{const fresh=[];for(const s of Object.values(SKILLS).sort((p,q)=>p.lv-q.lv))if(known(s)&&!G.got[s.id]){G.got[s.id]=1;const cols=s.ult?[3]:[0,1,2];let done=false;if(s.link){G.skills[2].unshift(s.id);G.skills[2].length=4;done=true}for(let j=0;j<4&&!done;j++)for(const i of cols)if(!G.skills[i][j]&&!G.skills.some(c=>c.includes(s.id))){G.skills[i][j]=s.id;done=true;break}fresh.push(s.name)}
  if(fresh.length&&!quiet)setTimeout(()=>say((fresh.length>1?'New skills: ':'New skill: ')+fresh.slice(0,4).join(', ')+(fresh.length>4?' and '+(fresh.length-4)+' more':'')+'.',3600),1500);skillButtons()};

/* ---------- casting ---------- */
let pz=[],lockT=null,atkHeld=false,aiming=null;
const useSkill=(id,o)=>{let s=effSkill(id);if(!s||hero.fly||hail.stun>0)return;if(s.link&&(G.cls!=='TA'||hero.boat||!mates.some(o=>o.m))){say(G.cls!=='TA'?'Only a Tamer can link with a monster.':hero.boat?'Your monsters wait on the shore.':'Call a monster to your party first.');return}if(s.link&&!mates.some(o=>o.m&&tpLive(o))){say('Your monsters need a moment to recover.');return}if(hail.silence>0&&!s.cure){say('Silenced: you cannot use skills.',1200);return}if(cdLeft(id)>0){const b=$('s'+G.skills.findIndex(c=>c[0]===id));if(b){b.classList.remove('no');void b.offsetWidth;b.classList.add('no')}return}
  if(hero.act&&hero.act.n!=='strike'||hero.dash||hero.leap){hero.next={id,o,t:.35};return}
  s=phCast(pay(s));const c=(WT[curW().type].cast||1)*(hero.haste>0?.75:1),a=hero.act={n:'cast',t:0,show:0,hold:0,done:false,s,c:skCols(s),d:(s.ult?.66:.4)*c,h:(s.ult?.34:.16)*c,W:curW()};
  cds[id]=time+(cdMax[id]=s.cd*skCd(s)*(s.tired?1.25:1));const reach=s.range||s.size;let t=o?null:target(max(reach,60));
  if(o){a.ang=atan2(o.dy,o.dx);a.dist=clamp(o.mag,0,1)*s.range;a.t0=null}
  else if(t){a.t0=t;a.ang=atan2(t.y-hero.y,t.x-hero.x);a.dist=min(s.range,hypot(t.x-hero.x,t.y-hero.y))}else{a.ang=atan2(hero.dy,hero.dx);a.dist=s.range*.55}
  a.px=hero.x+cos(a.ang)*a.dist;a.py=hero.y+sin(a.ang)*a.dist;
  if(!/heal|buff|nova|barrage/.test(s.shape)){hero.dx=cos(a.ang);hero.dy=sin(a.ang);face(hero.dx,hero.dy)}
  fx.push({k:'circle',x:hero.x,y:hero.y,t:0,l:s.ult?.8:.45,c:a.c});if(s.ult){hero.flash=max(hero.flash,.5);fx.push({k:'column',x:hero.x,y:hero.y,t:0,l:.5,c:a.c},{k:'num',x:hero.x,y:hero.y-28,t:0,l:1.1,n:s.name,c:'#ffe27a'})}};
const skOpt=s=>({phys:s.ty==='attack',el:s.els?.[1],el3:s.els?.[2],steal:s.steal,brk:s.brk,byp:s.byp,kb:s.kb??(s.ult?120:55),crit:s.crit||0});
const skHit=(f,s,m,dx,dy,o={})=>{m*=skMul(s)*(s.chart&&phKnown(f)?1+s.chart:1);strikeFoe(f,m,s.el,dx,dy,skCols(s),!!s.ult||m>2.5,{...skOpt(s),...o});if(s.slow)f.slow=max(f.slow||0,s.slow);if(s.stop&&f.hp>0)ail(f,'freeze',1,s.stop);if(s.st&&random()<s.ch*(curW().type==='dagger'?1.3:1)+M('stch'))ail(f,s.st,m*powOf(s.ty==='attack'?'atk':'mag'));if(s.mark)f.mark=s.mark;auNear(f,s,m/skMul(s),dx,dy);if(s.reveal)for(const w of f.m.weak)learn(f.m,w)};
/* ailments. Legendary monsters shake off the ones that stop them in half the time. */
const AIL={burn:['Burn','#ff9a4d',4],poison:['Poison','#a8dc4e',6],bleed:['Bleeding','#ff8a8a',5],curse:['Cursed','#b48cff',6],freeze:['Frozen','#9fe8ff',1.8],stun:['Stun','#ffe27a',1.5],sleep:['Sleep','#c9b8ff',4.5],slow:['Slow','#9fd8f7',3.5],blind:['Blind','#cbbfe0',5],silence:['Silence','#e4dcf5',5],charm:['Charm','#ff9ad5',4.5]};
const ail=(f,k,m,t)=>{if(f.hp<=0)return;const a=AIL[k],l=(t||a[2])*(f.m.tier===5||f.m.area==='boss'?.5:1);if(!f.ail)f.ail={};const was=f.ail[k]>0;f.ail[k]=max(f.ail[k]||0,l);if(k==='burn'||k==='poison'||k==='bleed'||k==='curse')f.dot=max(f.dot||0,(k==='burn'?.24:.17)*clamp(m,.8,6));if(k==='slow')f.slow=max(f.slow||0,l);if(/freeze|stun|sleep|charm/.test(k)){f.wind=0;f.lunge=false;zones=zones.filter(z=>z.s!==f)}if(!was)fx.push({k:'num',x:f.x,y:f.y-f.z-dpH(f.m)*.6,t:0,l:.9,n:a[0],c:a[1]})};
const stopped=f=>!!f.ail&&(f.ail.freeze>0||f.ail.stun>0||f.ail.sleep>0);
const ailStep=(f,dt)=>{foeSkillStep(f,dt);f.slow=max(0,(f.slow||0)-dt);f.mark=max(0,(f.mark||0)-dt);const a=f.ail;if(!a)return;for(const k in a)a[k]=max(0,a[k]-dt);
  if(a.burn>0||a.poison>0||a.bleed>0||a.curse>0){f.tick=(f.tick||0)+dt;if(f.tick>.7){f.tick=0;const n=max(1,round(6.5*(1+.22*(LV-1))*f.dot*(1+.6*max(0,(a.burn>0)+(a.poison>0)+(a.bleed>0)+(a.curse>0)-1))*(a.curse>0?1.6-.8*f.hp/f.mhp:1)));f.hp-=n;fx.push({k:'num',x:f.x+(random()-.5)*14,y:f.y-dpH(f.m)*.4,t:0,l:.5,n,c:a.burn>0?'#ffb070':a.poison>0?'#c4e87a':a.curse>0?'#c8a8ff':'#ff9a9a'});puff(f.x,f.y-8,4,a.burn>0?'#ff9a4d':'#a8dc4e',16,40);if(f.hp<=0)felled(f)}}
  if(a.charm>0&&f.hp>0){f.bite=(f.bite||0)-dt;if(f.bite<=0){f.bite=1.1;const t=foes.filter(o=>o!==f&&o.hp>0&&!o.gone).sort((p,q)=>hypot(p.x-f.x,p.y-f.y)-hypot(q.x-f.x,q.y-f.y))[0];if(t&&hypot(t.x-f.x,t.y-f.y)<130){const d=hypot(t.x-f.x,t.y-f.y)||1;f.air=f.airT=.26;f.vx=(t.x-f.x)/.3;f.vy=(t.y-f.y)/.3;f.sv=6;strikeFoe(t,1.1,'charm',(t.x-f.x)/d,(t.y-f.y)/d,['#fff','#ff9ad5'],false,{ally:true})}}}};
const drawAil=(f,h)=>{const a=f.ail;if(!a)return;const y=f.y-f.z-h-2;if(a.freeze>0){ctx.globalAlpha=.42;ctx.fillStyle='#9fe8ff';const w=dpW(f.m)*.8;ctx.fillRect(X(f.x-w/2),Y(f.y-f.z-h),round(w)*K,round(h+2)*K);ctx.globalAlpha=1}
  if(a.stun>0)for(let i=0;i<3;i++){const b=time*6+i*TAU/3;dot(f.x+cos(b)*9,y+sin(b)*3,3,'#ffe27a')}if(a.sleep>0)for(let i=0;i<2;i++)label('z',f.x+8+((time+i*.5)%1)*8,y-((time+i*.5)%1)*12,10,'#e4dcff');if(a.charm>0)label('♥',f.x+10,y-round(sin(time*5)),12,'#ff9ad5');if(a.blind>0)for(let i=0;i<4;i++)dot(f.x-8+i*5,y+8+sin(time*4+i)*2,4,'#4a3f63');if(a.silence>0)label('…',f.x-11,y,12,'#e4dcf5');if((a.burn>0||a.poison>0)&&random()<.35)parts.push({x:f.x+(random()-.5)*dpW(f.m)*.7,y:f.y,z:random()*h,vx:0,vy:0,vz:22,g:0,t:0,l:.4,c:a.burn>0?'#ff9a4d':'#a8dc4e',s:2})};
const area=(x,y,r,s,m,o)=>{let n=0;for(const f of foes)if(f.hp>0&&!f.gone&&hypot(f.x-x,(f.y-y)*1.35)<r+f.r*.7){const dx=f.x-x,dy=f.y-y,d=hypot(dx,dy)||1;skHit(f,s,m,dx/d,dy/d,o);n++}for(const q of shots)if(hypot(q.x-x,q.y-y)<r)q.t=9;return n};
const boom=(x,y,r,c,big)=>{fx.push({k:'burst',x,y,r,t:0,l:big?.55:.36,c},{k:'ringfx',x,y,t:0,l:.4,c:c[1]},{k:'crack',x,y,t:0,l:.7,s:floor(random()*99)});puff(x,y-4,big?34:18,c[1],r*2.4,60);puff(x,y-4,10,c[0],r*1.6,80);if(!cfg.calm)cam.shake=max(cam.shake,big?4:2)};
const freeSpot=(x0,y0,x1,y1)=>{for(let k=1;k>0;k-=.06){const x=x0+(x1-x0)*k,y=y0+(y1-y0)*k;if(!blocked(x,y,4,1))return[x,y]}return[x0,y0]};
const castSkill=a=>{const s=a.s,h=hero,c=a.c,ux=cos(a.ang),uy=sin(a.ang);if(a.t0&&a.t0.hp>0&&s.range){a.px=a.t0.x;a.py=a.t0.y}
  switch(s.shape){
    case'bolt':bolts.push({x:h.x+ux*8,y:h.y+uy*5,z:9,dx:ux,dy:uy,t:0,g:a.t0&&a.t0.hp>0?a.t0:null,m:s.pow,el:s.el,c,v:270,big:1,o:{...skOpt(s),sk:s},str:/^(bow|gun)$/.test(realEl(s.el))?realEl(s.el):''});break;
    case'fan':{const n=s.size,w=s.ult?1.7:n>3?.9:.5;for(let i=0;i<n;i++){const b=a.ang+(i/(n-1)-.5)*w;bolts.push({x:h.x+cos(b)*8,y:h.y+sin(b)*5,z:8,dx:cos(b),dy:sin(b),t:0,g:null,m:s.pow,el:s.el,str:/^(bow|gun)$/.test(realEl(s.el))?realEl(s.el):'',c,v:/^(bow|gun)$/.test(realEl(s.el))?330:240,o:{...skOpt(s),sk:s}})}if(!cfg.calm)cam.shake=1.6;break}
    case'line':{const x1=h.x+ux*s.range,y1=h.y+uy*s.range;fx.push({k:'beam',x:h.x,y:h.y,a:a.ang,len:s.range,w:s.size,t:0,l:.45,c,el:s.el});for(const f of foes){if(f.hp<=0||f.gone)continue;const px=f.x-h.x,py=f.y-h.y,al=px*ux+py*uy,of=abs(px*uy-py*ux);if(al>-6&&al<s.range+f.r&&of<s.size+f.r*.8)skHit(f,s,s.pow,ux,uy)}for(let i=1;i<8;i++)puff(h.x+(x1-h.x)*i/8,h.y+(y1-h.y)*i/8,3,c[1],30,40);if(!cfg.calm)cam.shake=2;break}
    case'spot':pz.push({x:a.px,y:a.py,r:s.size,t:0,l:s.wait,s,c,once:1});break;
    case'field':pz.push({x:a.px,y:a.py,r:s.size,t:0,l:s.dur,s,c,next:0,n:0});break;
    case'nova':boom(h.x,h.y,s.size,c,s.ult);area(h.x,h.y,s.size,s,s.pow);break;
    case'arc':{const all=s.size===1;fx.push({k:'slash',x:h.x,y:h.y-4,a:a.ang,sd:h.dir===2?h.flip:1,t:0,l:.34,r:s.range,w:13*min(1.2,auSize(s.ph)),full:all,c});for(const f of foes){const dx=f.x-h.x,dy=f.y-h.y,d=hypot(dx,dy)||1;if(f.hp>0&&!f.gone&&d<s.range+f.r&&(all||d<12+f.r||(dx*ux+dy*uy)/d>0))skHit(f,s,s.pow,dx/d,dy/d,{kb:75})}for(const q of shots)if(hypot(q.x-h.x,q.y-h.y)<s.range+4)q.t=9;h.vx+=ux*60;h.vy+=uy*60;break}
    case'dash':h.dash={t:.17,dx:ux,dy:uy,v:s.range/.17,s,hit:new Set()};fx.push({k:'beam',x:h.x,y:h.y,a:a.ang,len:s.range,w:min(6,(s.wide||13)*.4),t:0,l:.3,c});puff(h.x,h.y,12,'#fff1cf',50,20);break;
    case'blink':{const f=a.t0&&a.t0.hp>0?a.t0:foes.find(f=>f.hp>0&&hypot(f.x-a.px,f.y-a.py)<34);puff(h.x,h.y-8,16,c[1],50,40);if(f){const[x,y]=freeSpot(h.x,h.y,f.x+ux*(f.r+10),f.y+uy*(f.r+8));h.x=x;h.y=y;h.dx=(f.x-x)/(hypot(f.x-x,f.y-y)||1);h.dy=(f.y-y)/(hypot(f.x-x,f.y-y)||1);face(h.dx,h.dy);skHit(f,s,s.pow,h.dx,h.dy);h.flash=max(h.flash,.35)}else{const[x,y]=freeSpot(h.x,h.y,a.px,a.py);h.x=x;h.y=y}trail=[];puff(h.x,h.y-8,16,c[1],50,40);break}
    case'leap':{const[x,y]=freeSpot(h.x,h.y,a.px,a.py);h.leap={t:0,l:.62,x0:h.x,y0:h.y,x1:x,y1:y,s,c};pz.push({x,y,r:s.size,t:0,l:.62,s,c,mark:1});puff(h.x,h.y,18,'#fff1cf',70,30);break}
    case'chain':{let from={x:h.x,y:h.y-8},pool2=foes.filter(f=>f.hp>0&&!f.gone),r=s.range,at=a.t0||{x:a.px,y:a.py};for(let i=0;i<s.size;i++){pool2.sort((p,q)=>hypot(p.x-at.x,p.y-at.y)-hypot(q.x-at.x,q.y-at.y));const f=pool2.shift();if(!f||hypot(f.x-at.x,f.y-at.y)>r)break;fx.push({k:'zap',x:from.x,y:from.y,x1:f.x,y1:f.y-8,t:0,l:.32,c,s:floor(random()*999)});skHit(f,s,s.pow*(1-i*.1),1,0,{kb:20});from={x:f.x,y:f.y-8};at=f;r=70}break}
    case'flurry':pz.push({x:h.x,y:h.y,r:s.range,t:0,l:s.size*.085+.02,s,c,next:0,n:0,flurry:a.ang});break;
    case'barrage':pz.push({x:h.x,y:h.y,r:s.range,t:0,l:s.size*(s.ult?.085:.1)+.02,s,c,next:0,n:0,volley:a.ang});break;
    case'heal':if(s.cure)for(const k in hail)hail[k]=0;boons(s);if(!s.pow){puff(h.x,h.y,20,'#a8f0a0',30,60);break}{const n=maxHp()*s.pow*skMul(s)*healPow();G.hp=min(maxHp(),G.hp+n);tpHeal(min(1,n/maxHp())*.7);fx.push({k:'num',x:h.x,y:h.y-26,t:0,l:1,n:'+'+round(n),c:'#a8f0a0'},{k:'column',x:h.x,y:h.y,t:0,l:.7,c:['#ffffff','#a8f0a0']})}puff(h.x,h.y,22,'#a8f0a0',30,70);if(s.burst){boom(h.x,h.y,s.size,c,true);area(h.x,h.y,s.size,s,s.burst)}break;
    case'buff':boons(s);puff(h.x,h.y,20,c[1],30,60);fx.push({k:'num',x:h.x,y:h.y-26,t:0,l:.9,n:s.name,c:c[1]})}
  if(!/heal|buff/.test(s.shape)&&!a.echo)boons(s);if(!a.echo){phSong(s);nlHeroHeal(s);phEcho(a);mgCast(a)}};
/* what a skill grants you, whatever its shape */
const boons=s=>{if(s.link)tmLink(s.link*(s.tired?.5:1));const h=hero,p=skMul(s),l=1+M('buffLen');if(s.haste)h.haste=s.haste*l*(s.tired?.5:1);if(s.ward){h.ward=maxHp()*s.ward[0]*p;h.wardT=s.ward[1]*l;h.thorns=!!s.thorns}if(s.might){h.might=1+(s.might[0]-1)*p;h.mightT=s.might[1]*l}if(s.focus)h.focus=1+(s.focus-1)*p;if(s.life){h.life=s.life[0];h.lifeT=s.life[1]}if(s.regen){h.regen=s.regen[0]/s.regen[1]*p*healPow();h.regenT=s.regen[1]*l}if(s.cure)for(const k in hail)hail[k]=0;
  if(s.mend){const n=maxHp()*s.mend*p*healPow();G.hp=min(maxHp(),G.hp+n);fx.push({k:'num',x:h.x,y:h.y-26,t:0,l:1,n:'+'+round(n),c:'#a8f0a0'})}
  if(s.reload)for(const id in cds)if(id!==s.id&&!SKILLS[id].ult)cds[id]=0;if(s.call){for(const o of mates){o.cd=0;o.calls=3}if(!mates.length)say('You have no party to call.')}};
const skillStep=dt=>{const h=hero;hailStep(dt);phStep(dt);h.mightT=max(0,(h.mightT||0)-dt);h.lifeT=max(0,(h.lifeT||0)-dt);h.regenT=max(0,(h.regenT||0)-dt);if(h.regenT>0&&G.hp>0)G.hp=min(maxHp(),G.hp+maxHp()*h.regen*dt);h.haste=max(0,(h.haste||0)-dt);h.wardT=max(0,(h.wardT||0)-dt);if(!h.wardT)h.ward=0;
  if(h.dash){const d=h.dash;for(const f of foes)if(f.hp>0&&!f.gone&&!d.hit.has(f)&&hypot(f.x-h.x,f.y-h.y)<f.r+(d.s.wide||13)){d.hit.add(f);skHit(f,d.s,d.s.pow,d.dx,d.dy)}d.t-=dt;if(d.t<=0)h.dash=null}
  if(h.leap){const l=h.leap;l.t+=dt;const q=min(1,l.t/l.l);h.x=l.x0+(l.x1-l.x0)*q;h.y=l.y0+(l.y1-l.y0)*q;h.z=sin(q*Math.PI)*78;if(q>=1){h.z=0;h.leap=null;h.flash=max(h.flash,.4);trail=[];boom(h.x,h.y,l.s.size,l.c,true);area(h.x,h.y,l.s.size,l.s,l.s.pow)}}
  if(h.next){h.next.t-=dt;if(!h.act&&!h.dash&&!h.leap){const n=h.next;h.next=null;useSkill(n.id,n.o)}else if(h.next.t<=0)h.next=null}
  pz=pz.filter(z=>{z.t+=dt;const s=z.s;if(z.mark)return z.t<z.l;
    if(z.flurry!==undefined){z.x=h.x;z.y=h.y;if(z.t>=z.next){z.next+=.085;const a=z.flurry+(random()-.5)*.7,ux=cos(z.flurry),uy=sin(z.flurry);fx.push({k:'thrust',a,r:s.range,t:0,l:.13,c:z.c});if(z.n%2)fx.push({k:'slash',x:h.x,y:h.y,a:z.flurry,sd:z.n%4===1?1:-1,t:0,l:.18,r:s.range-4,w:5,c:z.c});for(const f of foes){const dx=f.x-h.x,dy=f.y-h.y,d=hypot(dx,dy)||1;if(f.hp>0&&!f.gone&&d<s.range+f.r&&(d<12+f.r||(dx*ux+dy*uy)/d>.1))skHit(f,s,s.pow,dx/d,dy/d,{kb:10,brk:z.n%2?0:s.brk||1})}z.n++}return z.t<z.l}
    if(z.volley!==undefined){if(z.t>=z.next){z.next+=z.l/s.size;const l=foes.filter(f=>f.hp>0&&!f.gone&&hypot(f.x-h.x,f.y-h.y)<s.range+20),g=l.length?(lockT&&l.includes(lockT)&&z.n%2?lockT:l[z.n%l.length]):null,b=(g?atan2(g.y-h.y,g.x-h.x):z.volley)+(random()-.5)*1.3;bolts.push({x:h.x+cos(b)*7,y:h.y+sin(b)*5,z:9,dx:cos(b),dy:sin(b),t:0,g,m:s.pow,el:s.els?s.els[z.n%s.els.length]:s.el,str:s.el==='gun'?'gun':s.el==='bow'?'bow':'',c:s.els?elemOf(s.els[z.n%s.els.length])?.c||z.c:z.c,v:300,o:{...skOpt(s),sk:s,brk:z.n%3?0:1,kb:16}});z.n++}return z.t<z.l}if(z.once){if(z.t<z.l)return true;boom(z.x,z.y,z.r,z.c,s.ult);fx.push({k:'column',x:z.x,y:z.y,t:0,l:.45,c:z.c});area(z.x,z.y,z.r,s,s.pow);return false}
    if(s.pull)for(const f of foes){const dx=z.x-f.x,dy=z.y-f.y,d=hypot(dx,dy)||1;if(d<z.r*1.5&&d>6&&f.m.tier<5)tryMove(f,dx/d*s.pull*dt,dy/d*s.pull*dt,5)}
    if(z.t>=z.next){z.next+=s.rate||.5;area(z.x,z.y,z.r,s,s.pow,{kb:8,brk:z.n%3?0:1});z.n++}
    const n=dt*z.r*1.6;for(let i=0;i<n||random()<n-i;i++){const a=random()*TAU,r=sqrt(random())*z.r;fx.length<160&&fx.push({k:'fall',x:z.x+cos(a)*r,y:z.y+sin(a)*r/1.35,t:0,l:.26,c:z.c,el:s.el})}return z.t<z.l});
  if(lockT&&(lockT.hp<=0||lockT.gone||hypot(lockT.x-h.x,lockT.y-h.y)>250))lockT=null;
  if(atkHeld&&!h.act&&!h.fly)act('strike')};

/* ---------- monsters use skills too ----------
   Each one has its own from Wake Me There. It calls out the name, marks where it will land, then lets go. */
const FOESK={};for(const id in MON_SKILLS)FOESK[id]=MON_SKILLS[id].map(a=>({name:a[0],form:a[1],el:a[2],pow:a[3]||.6,st:a[4]==='soaked'?'slow':a[4],ch:a[5],self:a[6]}));
const EL_AIL={fire:['burn',.3],ice:['slow',.35],thunder:['stun',.16],dark:['poison',.2]};
const foeCols=q=>elemOf(q.el)?.c||(q.el?skCols({el:'arcane'}):['#fff0dc','#ff8a5c','#b8322a']);
const WARN={line:.85,fan:.75,rush:.7,bite:.5,bolt:.6,barrage:.7,spot:.85,nova:.85,field:.9,slam:.9,self:.7};
const REACH={line:125,fan:88,rush:96,bite:46,bolt:140,barrage:150,spot:130,nova:0,field:120,slam:80,self:170};
const foeCast=(s,dx,dy,d)=>{const T=tpPrey(s);if(s.skcd>time||s.ail?.silence>0)return false;const l=(FOESK[s.m.id]||[]).filter(q=>!pwOwn(s,q)).filter(q=>q.form==='nova'?d<s.r+34:q.form==='self'?q.self!=='heal'||s.hp<s.mhp*.6:d<REACH[q.form]+s.r*.5&&(q.form!=='bite'||d<s.r+34));if(!l.length)return false;
  const q=pickFrom(l),W=WARN[q.form];s.sk=q;s.mk='skill';s.anAct=anAct(s,'',q);s.wind=s.wmax=W;s.cd=W+1.1+random()*.8;s.skcd=time+3.6+random()*2.6;s.ax=dx/d;s.ay=dy/d;s.again=0;const col=foeCols(q);
  fx.push({k:'num',x:s.x,y:s.y-s.z-dpH(s.m)-10,t:0,l:1.15,n:q.name,c:q.el==='dark'?'#d6b8ff':q.el?col[1]:'#ffb49a'});
  const ak=auMark(s.m),z=(x,y,r,o={})=>zones.push({x,y,r:/nova|slam/.test(q.form)?s.r+(r-s.r)*ak:r*ak,t:0,l:W,s,mul:q.pow*.8,k:'skill',q,c:col,...o});
  if(q.form==='spot')z(T.x,T.y,23);if(q.form==='nova')z(s.x,s.y,s.r+31,{on:1});if(q.form==='field')z(T.x,T.y,31,{stay:3});
  if(q.form==='slam'){z(T.x,T.y,s.r+15);s.wind=0;s.air=s.airT=W;s.jump=40;s.sv=8;s.vx=(T.x-s.x)/W;s.vy=(T.y-s.y)/W}
  return true};
const foeShot=(s,q,a,v,mul,l)=>shots.push({x:s.x+cos(a)*s.r,y:s.y+sin(a)*s.r*.7,z:9,dx:cos(a),dy:sin(a),v,mul:q.pow*mul,t:0,l,c:foeCols(q),m:s.m,lv:s.lv,sh:s,q});
const foeRelease=(s,dx,dy,d)=>{const q=s.sk,a=atan2(dy,dx),c=foeCols(q),rush=(v,t,ax,ay)=>{s.air=s.airT=t;s.sv=6;s.vx=ax*v;s.vy=ay*v;s.lunge=q.pow*.85;s.lungeQ=q};s.sv=6;
  switch(q.form){case'bolt':foeShot(s,q,a,125,.8,1.6);break;case'barrage':s.volley={n:5,t:0,q};break;case'fan':{const b=atan2(s.ay,s.ax);for(let i=-3;i<=3;i++)foeShot(s,q,b+i*.14,155+random()*30,.75,.6);break}
    case'rush':rush(240,.42,s.ax,s.ay);break;case'bite':rush(min(d+6,s.r+48)/.24,.24,dx/d,dy/d);break;
    case'line':{fx.push({k:'beam',x:s.x,y:s.y,a:atan2(s.ay,s.ax),len:125,w:11,t:0,l:.45,c,el:q.el});const px=hero.x-s.x,py=hero.y-s.y,al=px*s.ax+py*s.ay,of=abs(px*s.ay-py*s.ax);if(al>-4&&al<130&&of<15)hitHero(s,q.pow*.8,q);for(const o of tpAll()){const x=o.x-s.x,y=o.y-s.y,al=x*s.ax+y*s.ay;if(al>-4&&al<130&&abs(x*s.ay-y*s.ax)<15)tpHurt(o,s,q.pow*.8,q)}break}
    case'self':if(q.self==='heal'){const n=round(s.mhp*.16);s.hp=min(s.mhp,s.hp+n);fx.push({k:'num',x:s.x,y:s.y-dpH(s.m)*.5,t:0,l:.9,n:'+'+n,c:'#a8f0a0'});puff(s.x,s.y,16,'#a8f0a0',30,60)}else{s.up=s.up||{};s.up[q.self==='mag'?'atk':q.self||'atk']=8;puff(s.x,s.y,16,q.self==='def'?'#9fd8f7':q.self==='spd'?'#bdf5d3':'#ff9a7a',30,60)}}};
const foeSkillStep=(s,dt)=>{if(s.up)for(const k in s.up)s.up[k]=max(0,s.up[k]-dt);const v=s.volley;if(v){if(s.hp<=0||stopped(s)||s.broke>0){s.volley=null;return}v.t-=dt;if(v.t<=0){v.t=.17;v.n--;const T=tpPrey(s);foeShot(s,v.q,atan2(T.y-s.y,T.x-s.x)+(random()-.5)*.5,115,.55,1.6);if(v.n<=0)s.volley=null}}};
/* ailments on the hero */
const H_AIL={burn:4,poison:5,slow:2.6,stun:.75,silence:3.2,blind:4},hail={};
const hurtAil=q=>{let st=q?.st,ch=q?.ch;if(!st&&EL_AIL[q?.el])[st,ch]=EL_AIL[q.el];if(!st||random()>ch||random()<M('ailRes')||st==='blind'&&M('noBlind')||st==='slow'&&M('noSlow')||st==='silence'&&M('noSilence'))return;if(/freeze|sleep|charm/.test(st)){if(hail.stun>0)return;hail.stun=.95;hero.act=null;hero.stunName=AIL[st][0]}else{if(st==='stun'&&hail.stun>0)return;if(st==='stun'){hero.act=null;hero.stunName='Stun'}hail[st]=max(hail[st]||0,H_AIL[st])}
  fx.push({k:'num',x:hero.x,y:hero.y-34,t:0,l:1,n:AIL[st][0]+'!',c:AIL[st][1]})};
const hailStep=dt=>{for(const k in hail)if(k!=='venom')hail[k]=max(0,hail[k]-dt);if(hail.burn>0||hail.poison>0){hero.tick=(hero.tick||0)+dt;if(hero.tick>.8){hero.tick=0;const n=max(1,round(maxHp()*.018));G.hp=max(1,G.hp-n);hurtAt=time;fx.push({k:'num',x:hero.x+random()*10-5,y:hero.y-22,t:0,l:.5,n,c:hail.burn>0?'#ffb070':'#c4e87a'})}}};
const drawHail=()=>{const y=hero.y-31;if(hail.stun>0)for(let i=0;i<3;i++){const b=time*6+i*TAU/3;dot(hero.x+cos(b)*8,y+sin(b)*3,3,'#ffe27a')}if((hail.burn>0||hail.poison>0)&&random()<.4)parts.push({x:hero.x+random()*12-6,y:hero.y,z:random()*18,vx:0,vy:0,vz:20,g:0,t:0,l:.4,c:hail.burn>0?'#ff9a4d':'#a8dc4e',s:2});if(hail.slow>0)oval(hero.x,hero.y,9,4,'#9fd8f7',1,20,time*2,2);if(hail.silence>0)label('…',hero.x+12,y+4,13,'#e4dcf5');if(hail.blind>0)for(let i=0;i<3;i++)dot(hero.x-6+i*5,hero.y-17+sin(time*4+i),4,'#4a3f63')};

/* ---------- drawing ---------- */
const drawMine=()=>{for(const z of pz){if(z.flurry!==undefined||z.volley!==undefined)continue;const p=min(1,z.t/z.l);disc(z.x,z.y,z.r,z.c[2],z.once||z.mark?.3:.26);if(z.once||z.mark)disc(z.x,z.y,max(1,z.r*p),z.c[1],.4);oval(z.x,z.y,z.r,z.r/1.45,z.c[0],1,round(z.r*4),time*2,3);
    if(z.once&&z.s.fall){const q=1-p,x=z.x+q*70,y=z.y-q*170,w=z.s.ult?16:9;for(let i=5;i>=0;i--)dot(x+i*4-w/2+i,y-i*9-w/2,max(2,w-i*2),i?z.c[i>2?2:1]:z.c[0])}}
  if(hero.ward>0&&hero.wardT>0)oval(hero.x,hero.y-6,9.5,11,'#fff3b0',1,36,time*2,4);if(hero.haste>0&&hero.moving&&random()<.5)parts.push({x:hero.x-hero.dx*6,y:hero.y,z:random()*16,vx:-hero.dx*30,vy:-hero.dy*30,vz:0,g:0,t:0,l:.25,c:'#bdf5d3',s:1});
  if(atkHeld&&atkRing){const w=WT[curW().type],r=w.far||w.hits[0].r*auSize(true)+3;ctx.globalAlpha=.75;oval(hero.x,hero.y,r,r/1.45,'#9ff0e0',1,round(r*3),0,3);ctx.globalAlpha=1}
  if(aiming)drawAim();if(lockT){const f=lockT,w=dpW(f.m)*.55+3,h=dpH(f.m)+3,o=round(sin(time*6));for(const sx of[-1,1])for(const sy of[0,1]){const x=f.x+sx*(w+o),y=f.y-f.z+3-sy*(h+o);for(const[c,s]of[['#231c3a',3],['#ff5a4a',1]]){line(x,y,x-sx*6,y,s,c);line(x,y,x,y+(sy?6:-6),s,c)}}}};
const drawAim=()=>{const s=aiming.s,c=aiming.x?'#ff8a7a':'#8ff4ff',d=aiming.x?'#c2372c':'#2a9fc9',a=atan2(aiming.dy,aiming.dx),h=hero;if(s.range){ctx.globalAlpha=.9;oval(h.x,h.y,s.range,s.range/(/spot|field|leap|chain|blink/.test(s.shape)?1:1.2),c,1,round(s.range*3),0,3);ctx.globalAlpha=1}
  if(/spot|field|leap|chain|blink/.test(s.shape)){const r=s.range*min(1,aiming.mag),x=h.x+cos(a)*r,y=h.y+sin(a)*r,q=s.shape==='chain'||s.shape==='blink'?10:s.size;disc(x,y,q,d,.42);oval(x,y,q,q/1.45,c,1,round(q*4))}
  else if(/nova|heal|buff|barrage/.test(s.shape)){if(s.size){disc(h.x,h.y,s.size,d,.36);oval(h.x,h.y,s.size,s.size/1.45,c,1,round(s.size*4))}}
  else{const w=/fan|arc|flurry/.test(s.shape)?0:s.shape==='bolt'?3:s.shape==='dash'?s.wide:s.size;if(w){ctx.globalAlpha=.42;for(let i=8;i<s.range;i+=3)line(h.x+cos(a)*i-sin(a)*w,h.y+sin(a)*i+cos(a)*w,h.x+cos(a)*i+sin(a)*w,h.y+sin(a)*i-cos(a)*w,3,d);ctx.globalAlpha=1;for(const q of[-1,1])line(h.x+cos(a)*8-sin(a)*w*q,h.y+sin(a)*8+cos(a)*w*q,h.x+cos(a)*s.range-sin(a)*w*q,h.y+sin(a)*s.range+cos(a)*w*q,1,c)}
    else{const half=/arc|flurry/.test(s.shape)?(s.size===1?Math.PI:1.5):s.ult?.85:s.size>3?.45:.25;ctx.globalAlpha=.4;for(let r=8;r<s.range;r+=4)for(let b=-half;b<=half;b+=4.5/r)dot(h.x+cos(a+b)*r-2,h.y+sin(a+b)*r-2,4,d);ctx.globalAlpha=1;for(let b=-half;b<=half;b+=1/s.range)dot(h.x+cos(a+b)*s.range,h.y+sin(a+b)*s.range,1,c)}}};
const drawSkillFx=(f,q)=>{
  if(f.k==='burst'){const r=f.r*min(1,.35+q*2);ctx.globalAlpha=1;disc(f.x,f.y,r,f.c[1],.55*(1-q));disc(f.x,f.y,r*(1-q*.6),f.c[0],.7*(1-q));for(let i=0;i<18;i++){const a=i/18*TAU+f.r,k=r*(.75+.35*H(i,3,721)),h=(1-q)*(10+f.r*.35*H(i,4,722));for(let j=0;j<h;j+=2)dot(f.x+cos(a)*k-1,f.y+sin(a)*k/1.45-j-q*14,max(1,3-round(j/h*2)),j<h*.35?f.c[0]:j<h*.7?f.c[1]:f.c[2])}}
  if(f.k==='beam'){const w=f.w*(1-q)*(q<.12?.6:1),a=f.a,cx=cos(a),sy=sin(a);if(f.el==='earth'||f.el==='ice'){for(let i=0;i<f.len;i+=7){const u=i/f.len;if(u>q*5)break;const h=(1-q)*(9+8*H(i,1,731)),x=f.x+cx*i+(H(i,2,732)-.5)*f.w,y=f.y+sy*i+(H(i,3,733)-.5)*f.w*.7;for(let j=0;j<h;j++){const t=max(1,round((1-j/h)*6));dot(x-t/2-1,y-j,t+2,HP.o)}for(let j=0;j<h;j++){const t=max(1,round((1-j/h)*6));dot(x-t/2,y-j,t,f.c[2]);dot(x-t/2,y-j,max(1,t>>1),f.c[j<h*.5?1:0])}}}
    else for(const[k,col]of[[1.35,f.c[2]],[1,f.c[1]],[.5,f.c[0]]]){const n=f.len*min(1,q*6+.25);for(let i=4;i<n;i+=2){const t=max(1,round(w*2*k*min(1,(f.len-i)/14+.2)));dot(f.x+cx*i-t/2,f.y-(f.el==='water'?3:6)+sy*i-t/2+(f.el==='water'?sin(i*.25+q*9)*2:0),t,col)}}}
  if(f.k==='zap'){let x=f.x,y=f.y;const n=9;for(let i=1;i<=n;i++){const u=i/n,x2=f.x+(f.x1-f.x)*u+(i<n?(H(i,f.s,741)-.5)*16:0),y2=f.y+(f.y1-f.y)*u+(i<n?(H(i,f.s,742)-.5)*16:0);line(x,y,x2,y2,q<.5?4:2,f.c[1]);line(x,y,x2,y2,q<.5?2:1,f.c[0]);x=x2;y=y2}}
  if(f.k==='fall'){const y=f.y-(1-q)*58;if(/bow|sword/.test(f.el)){line(f.x+(1-q)*8,y-9,f.x,y,3,HP.o);line(f.x+(1-q)*8,y-9,f.x,y,1,f.c[0])}else if(f.el==='wind'){const a=time*9+f.x,r=6+q*8;dot(f.x+cos(a)*r,f.y-q*40+sin(a)*r*.4,3,f.c[1]);dot(f.x+cos(a+.4)*r,f.y-q*40+sin(a+.4)*r*.4,2,f.c[0])}else{dot(f.x-3+(1-q)*9,y-5,3,f.c[2]);dot(f.x-3+(1-q)*4,y-3,5,f.c[1]);dot(f.x-2,y-1,3,f.c[0])}}};

/* ---------- icons, drawn in code ---------- */
const ICON={bolt:['.......aa...','......abba..','.....abbba..','....abbbba..','.c.abbbbba..','..cabbbba...','.c.cbbba....','c.c.cbc.....','.c.c.c......','c.c.c.......','.c.c........','c...........'],fan:['a....a.....a','ba...b....ab','.ba..b...ab.','..b..b...b..','..cb.b..bc..','...c.c..c...','....ccc.c...','.....ccc....','......c.....','............','............','............'],line:['..........aa','.........aba','........abba','.......abba.','......abba..','.....abba...','....abba....','...cbba.....','..ccba......','.cccc.......','ccc.........','cc..........'],spot:['.....aa.....','....aab.....','...aab......','..aabbbb....','....abb.....','...abb......','...ab.......','..ab........','..a.........','.cccccccc...','cbbbbbbbbc..','.cccccccc...'],field:['..a...a...a.','..b...b...b.','..b.a.b.a.b.','....b...b...','.a..b.a.b.a.','.b....b...b.','.b....b...b.','............','..cccccccc..','.cbbbbbbbbc.','cbbbbbbbbbbc','.cccccccccc.'],nova:['.....a......','.a...b...a..','..b..b..b...','...c...c....','.....a......','abb.aaa.bba.','.....a......','...c...c....','..b..b..b...','.a...b...a..','.....a......','............'],arc:['...aaaaa....','.aabbbbbaa..','aabccccbbba.','ac......cbba','.........cba','..........ba','..........ba','.........cba','........cba.','......ccba..','....cba.....','............'],dash:['........aa..','.......aaba.','cc.....abbba','..ccccabbbba','ccccccbbbbba','..ccccabbbba','cc.....abbba','.......aaba.','........aa..','............','.ccc.ccc.cc.','............'],blink:['.........aa.','........aab.','.......aab..','......aab...','.....aab....','c...aab.....','.c.aab......','..cab.......','..cc........','.c..c.......','c....c......','............'],leap:['.....aa.....','....abba....','...abbbba...','..aabbbbaa..','....abba....','....abba....','....abba....','....cbbc....','.c...cc...c.','..c.cccc.c..','.cbbbbbbbbc.','..cccccccc..'],flurry:['.a..........','.ba......a..','..bb....ba..','...cb..bb...','a...c.cb....','bbb....c....','.cbbb.......','....cc...aa.','..cc..bbbbba','cbb.ccbbbba.','a........a..','............'],barrage:['.........aa.','..aa....abba','.abba...abba','.abba....aa.','..aa..cc....','......cc.aa.','.cc.....abba','.cc.aa..abba','...abba..aa.','.c.abba.....','c.c.aa..c...','.c.....c.c..'],chain:['.aa.........','..ab........','...abaa.....','....baab....','.......ab...','.....aaab...','....ab......','...ab.......','....abaa....','......bab...','........ab..','.........aa.'],heal:['............','.aaa...aaa..','abbba.abbba.','abbbbabbbba.','abbbbbbbbba.','abbbbbbbbba.','.abbbbbbba..','..abbbbba...','...abbba....','....aba.....','.....a......','............'],buff:['.....a......','....aba.....','...abbba....','..abbbbba...','.aaabbbaaa..','...abbba....','.....a......','....aba.....','...abbba....','..abbbbba...','.aaabbbaaa..','...cbbbc....']};
const iconOf=(s,px)=>{const c=E('canvas');c.width=c.height=12;const g=c.getContext('2d'),p=skCols(s);(ICON[s.shape]||ICON.bolt).forEach((r,y)=>[...r].forEach((q,x)=>{if(q!=='.'){g.fillStyle=p['abc'.indexOf(q)];g.fillRect(x,y,1,1)}}));c.style.width=c.style.height=px+'px';return c};

/* ---------- buttons and gestures ---------- */
const skillButtons=()=>{if(tmL){tmButtons();return}for(let i=0;i<4;i++){const b=$('s'+i),c=G.skills[i],s=mgV(c[0]);b.textContent='';if(s){b.append(iconOf(s,36));const d=E('i','cd');d.hidden=true;b.append(d);b.style.background='';b.setAttribute('aria-label',s.name)}else{b.append(E('span','lock','Empty'));b.setAttribute('aria-label','Empty skill slot')}
    const r=E('span','pips');for(const j of[1,2,3])if(c[j])r.append(E('u'));b.append(r)}showCd()};
const showCd=()=>{if(tmL){tmShow();return}for(let i=0;i<4;i++){const c=G.skills[i],s=SKILLS[c[0]],d=$('s'+i).querySelector('.cd');if(d){const l=cdLeft(c[0]);d.hidden=l<=0;if(l>0){d.textContent=l<1?l.toFixed(1):ceil2(l);d.style.setProperty('--p',min(1,l/(cdMax[c[0]]||s.cd)))}}$('s'+i).querySelectorAll('u').forEach((u,k)=>{const id=[1,2,3].filter(j=>c[j])[k];u.className=id&&cdLeft(c[id])<=0?'on':''})}};
let bubs=null,atkRing=false;
const center=b=>{const r=b.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]};
/* choices pop out around the button; you pick by direction, so a short flick is enough */
const openBubbles=(btn,list,R,mid,gap)=>{const box=$('bub'),[x,y]=center(btn);box.textContent='';box.className='';bubs={x,y,list:list.map((o,i)=>{const a=(o.ang??mid+(i-(list.length-1)/2)*gap),e=E('div','bb');const bx=o.at?o.at[0]:clamp(x+Math.cos(a)*R,34,innerWidth-34),by=o.at?o.at[1]:clamp(y-Math.sin(a)*R,34,innerHeight-34);e.style.left=bx+'px';e.style.top=by+'px';e.append(o.icon,E('b','',o.name));if(o.cd>0)e.append(E('i','',ceil2(o.cd)));box.append(e);const w=E('div','wedge'),wx=bx-x,wy=by-y;w.style.cssText=`left:${x}px;top:${y}px;width:${Math.hypot(wx,wy)}px;transform:rotate(${Math.atan2(wy,wx)}rad)`;box.prepend(w);return{...o,a:Math.atan2(wy,wx),e,w}}),pick:-1};box.hidden=false;btn.classList.add('held')};
/* a button's reserves fan out in its own part of the ring around the attack button, one step further out than the button itself. No panel behind them (the owner's wish) */
const FAN={r:196,gap:.315,hint:'Slide to swap'};
const openFan=(i,btn,l)=>{const[cx,cy]=center($('strike')),[x,y]=center(btn),n=l.length,R=FAN.r,lim=Math.acos(clamp((innerWidth-32-cx)/R,-1,1)),low=-Math.asin(clamp((innerHeight-32-cy)/R,-1,1)),half=(n-1)/2*FAN.gap,mid=clamp(Math.atan2(cy-y,x-cx),lim+half,Math.PI-low-half);
  openBubbles(btn,l.map((o,q)=>{const a=mid+half-q*FAN.gap;return{...o,at:[cx+Math.cos(a)*R,cy-Math.sin(a)*R]}}));const box=$('bub');box.className='quiet fan';
  const tag=E('div','ftag',FAN.hint);box.append(tag);bubs.tag=tag;const top=min(...bubs.list.map(o=>parseFloat(o.e.style.top)))-62,w=tag.offsetWidth/2;tag.style.top=max(6,top)+'px';bubs.tagX=()=>{const w=tag.offsetWidth/2+6;tag.style.left=clamp(cx+Math.cos(mid)*R,w,innerWidth-w)+'px'};bubs.tagX()};
const pickBubble=(dx,dy,min0)=>{if(!bubs)return;let k=-1,bd=.62;if(Math.hypot(dx,dy)>min0){const a=Math.atan2(dy,dx);bubs.list.forEach((o,i)=>{const d=Math.abs(Math.atan2(Math.sin(a-o.a),Math.cos(a-o.a)));if(d<bd){bd=d;k=i}})}if(k!==bubs.pick){bubs.pick=k;bubs.list.forEach((o,i)=>{o.e.classList.toggle('on',i===k);o.w.classList.toggle('on',i===k)});if(bubs.tag){bubs.tag.textContent=k<0?FAN.hint:bubs.list[k].name;bubs.tagX()}}};
const closeBubbles=()=>{$('bub').hidden=true;$('bub').textContent='';const b=bubs;bubs=null;document.querySelectorAll('.held').forEach(e=>e.classList.remove('held'));return b&&b.pick>=0?b.list[b.pick]:null};
const overX=e=>{const r=$('no').getBoundingClientRect();return Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)<r.width*.75};
const reserveList=i=>[1,2,3].filter(j=>G.skills[i][j]).map(j=>{const s=mgV(G.skills[i][j]);return{icon:iconOf(s,32),name:s.name,cd:cdLeft(s.id),j}});
const switchSkill=(i,j)=>{const c=G.skills[i];[c[0],c[j]]=[c[j],c[0]];skillButtons();save()};
for(let i=0;i<4;i++){const b=$('s'+i);let g=null;
  b.addEventListener('pointerdown',e=>{e.preventDefault();if(g||hero.fly)return;try{b.setPointerCapture(e.pointerId)}catch{}g={id:e.pointerId,x:e.clientX,y:e.clientY,aim:false};b.classList.add('down');
    g.timer=setTimeout(()=>{if(!g||g.aim)return;const l=reserveList(i);if(!l.length){if(!G.skills[i][0])return;say('No reserve skill here yet. Set them under Skills.');g.dead=true;return}g.bub=true;openFan(i,b,l)},300)});
  b.addEventListener('pointermove',e=>{if(!g||e.pointerId!==g.id)return;const dx=e.clientX-g.x,dy=e.clientY-g.y,m=Math.hypot(dx,dy);if(g.bub){pickBubble(dx,dy,26);return}if(!g.dead&&m>14&&!g.aim){clearTimeout(g.timer);const s=effSkill(G.skills[i][0]);if(!s||cdLeft(s.id)>0){g.dead=true;return}g.aim=true;$('no').hidden=false;b.classList.add('held');aiming={s,dx:1,dy:0,mag:0,x:false}}
    if(g.aim&&aiming){aiming.dx=dx/(m||1);aiming.dy=dy/(m||1);aiming.mag=min(1,m/62);aiming.x=overX(e);$('no').classList.toggle('on',aiming.x)}});
  const end=(e,cancel)=>{if(!g||e.pointerId!==g.id)return;clearTimeout(g.timer);const q=g,A=aiming;g=null;aiming=null;$('no').hidden=true;$('no').classList.remove('on');b.classList.remove('down','held');if(q.bub){const p=closeBubbles();if(p&&!cancel)switchSkill(i,p.j);return}if(cancel||q.dead)return;const id=G.skills[i][0];if(!id){if(i<3)open('skillSheet');return}if(q.aim){if(A&&!A.x)useSkill(id,A)}else useSkill(id)};
  b.addEventListener('pointerup',e=>end(e,false));b.addEventListener('pointercancel',e=>end(e,true));b.addEventListener('click',e=>{if(e.detail===0&&G.skills[i][0])useSkill(G.skills[i][0])})}
const foeIcon=(m,px)=>{const[x,y,w,h]=m.box,c=E('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(AT,x,y,w,h,0,0,w,h);const q=px/max(w,h);c.style.width=w*q+'px';c.style.height=h*q+'px';return c};
{const b=$('strike');let g=null;b.addEventListener('pointerdown',e=>{e.preventDefault();if(g||hero.fly)return;try{b.setPointerCapture(e.pointerId)}catch{}g={id:e.pointerId,x:e.clientX,y:e.clientY};b.classList.add('down');g.bow=curW().type==='bow';wpDown();if(g.bow)return;
    g.timer=setTimeout(()=>{if(!g)return;atkRing=true;const l=[];if(ltGet(G.side))l.push({icon:wpIcon(G.side),name:ltGet(G.side).name,ang:2.62,weapon:true});const f=foes.filter(f=>f.hp>0&&!f.gone&&hypot(f.x-hero.x,f.y-hero.y)<190).sort((p,q)=>hypot(p.x-hero.x,p.y-hero.y)-hypot(q.x-hero.x,q.y-hero.y)).slice(0,3);if(f.length>1||f.length&&f[0]!==lockT)f.forEach((o,k)=>l.push({icon:foeIcon(o.m,46),name:o.m.name,ang:2.16-k*.36,foe:o}));if(l.length){g.bub=true;openBubbles(b,l,innerWidth>innerHeight?186:196,2,.4);$('bub').className='quiet'}},320)});
  b.addEventListener('pointermove',e=>{if(g&&g.bow&&e.pointerId===g.id&&hero.draw){const x=e.clientX-g.x,y=e.clientY-g.y,m=hypot(x,y);hero.draw.aim=m>16?{dx:x/m,dy:y/m}:null;return}if(g&&e.pointerId===g.id&&g.bub)pickBubble(e.clientX-g.x,e.clientY-g.y,46)});
  const end=(e,cancel)=>{if(!g||e.pointerId!==g.id)return;clearTimeout(g.timer);const q=g;g=null;wpUp(cancel);atkRing=false;b.classList.remove('down','held');if(q.bub){const p=closeBubbles();if(p&&!cancel){if(p.weapon)swapWeapon();else{lockT=p.foe;lockT.mad=true}}}};
  b.addEventListener('pointerup',e=>end(e,false));b.addEventListener('pointercancel',e=>end(e,true));b.addEventListener('click',e=>{if(e.detail===0)act('strike')})}
$('swap').onclick=()=>{if(!hero.fly)swapWeapon()};
addEventListener('blur',()=>{wpUp(true);atkRing=false});
addEventListener('keydown',e=>{if(typing(e)||e.repeat||e.ctrlKey||e.metaKey)return;const i='1234'.indexOf(e.key);if(e.key&&i>=0&&G.skills[i][0])useSkill(G.skills[i][0]);});
addEventListener('keyup',e=>{if(e.key.toLowerCase()==='j')wpUp()});

/* ---------- the Skills panel: tap a slot, then a skill ---------- */
let slotSel=[0,0],skillTab='';
const TABS=[['','All'],['mine','Mine'],['attack','Attack'],['magic','Magic'],['support','Support'],['ailment','Ailment']];
const skillPanel=()=>{topTabs();const b=$('skillBox'),box=$('slotGrid');box.textContent='';for(let j=0;j<4;j++)for(let i=0;i<4;i++){const s=mgV(G.skills[i][j]),u=E('button','slot'+(j?'':' main'));u.setAttribute('aria-pressed',slotSel[0]===i&&slotSel[1]===j);u.append(s?iconOf(s,30):E('span','plus','+'),E('small','',s?s.name:i===3?'Ultimate':j?'Reserve':'Active'));u.onclick=()=>{slotSel=[i,j];skillPanel()};box.append(u)}
  const[si,sj]=slotSel,ult=si===3,cur=G.skills[si][sj];b.textContent='';const all=Object.values(SKILLS).filter(s=>!!s.ult===ult&&known(s));b.append(E('h3','',(ult?'Ultimates':'Skills')+', '+all.length+' known'));const tb=E('div','seg');for(const[k,n]of TABS){const t=E('button','',n);t.setAttribute('aria-pressed',skillTab===k);t.onclick=()=>{skillTab=k;skillPanel()};tb.append(t)}b.append(tb);const list=all.filter(s=>!skillTab||(skillTab==='mine'?inClass(s.id):s.ty===skillTab)).sort((p,q)=>p.lv-q.lv),shown=list.filter(known).reverse();if(!shown.length)b.append(E('p','','No skills of this kind yet.'));
  if(cur&&sj>0||cur&&G.skills[si].filter(Boolean).length>1){const r=E('button','','Take '+mgV(cur).name+' out');r.onclick=()=>{G.skills[si][sj]='';fixSlots();skillButtons();save();skillPanel()};b.append(r)}
  for(const s0 of shown){const s=mgV(s0.id),ok=known(s),at=G.skills.findIndex(c=>c.includes(s.id)),r=E('div','up'+(ok?'':' off')),l=E('div','skt'),t=E('div');t.append(E('b','',s.name),E('small',ok&&G.cls&&!inClass(s.id)?'weaker':'',elName(s.el)+', '+costText(s)+', '+(s.cd*skCd(s)).toFixed(1)+' s'+(!G.cls?'':inClass(s.id)?', '+(SKTREE[s.id]?.rank>1?'rank '+'I'.repeat(SKTREE[s.id].rank):'your class'):TREEF.gen<2?', '+round(skMul(s)*100)+'% strength':'')),E('small','',s.text));if(!s.link)t.append(mgBar(s0));l.append(iconOf(s,36),t);const q=E('button',ok&&cur!==s.id?'go':'',!ok?'Lv '+s.lv:cur===s.id?'Here':at>=0?'Move here':'Set');q.disabled=!ok||cur===s.id;q.onclick=()=>{if(at>=0){const j=G.skills[at].indexOf(s.id);G.skills[at][j]=cur}G.skills[si][sj]=s.id;fixSlots();skillButtons();save();skillPanel()};r.append(l,q);b.append(r)}};
