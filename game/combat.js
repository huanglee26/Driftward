'use strict';
/* Weapons, combos, monster attacks and shield breaking. Loaded after engine.js and before rpg.js.
   Moves run on the rules clock; the drawing here only reads it. */

/* ---------- weapon types ----------
   hits: the combo, in order. d length, h when it lands (seconds), r reach, c how wide (cosine: 1 narrow, -1 all round),
   m damage, kb knockback. brk: extra stagger. */
const WT={
 sword:{n:'Sword',t:'3-hit combo, balanced',hits:[{d:.32,h:.11,r:29,c:.2,m:1,kb:45},{d:.32,h:.11,r:29,c:.2,m:1,kb:45},{d:.46,h:.17,r:34,c:-.3,m:1.6,kb:130}]},
 axe:{n:'Axe',t:'Slow and wide, heavy stagger',brk:1,hits:[{d:.6,h:.27,r:32,c:-.1,m:1.95,kb:120},{d:.72,h:.32,r:36,c:-1,m:2.6,kb:160}]},
 spear:{n:'Spear',t:'Long thrusts that pierce',thrust:true,hits:[{d:.34,h:.12,r:50,c:.88,m:1,kb:55},{d:.34,h:.12,r:50,c:.88,m:1,kb:55},{d:.5,h:.2,r:44,c:-.4,m:1.6,kb:120}]},
 dagger:{n:'Dagger',t:'4 fast cuts, crits often',crit:.17,hits:[{d:.19,h:.07,r:23,c:.3,m:.55,kb:20},{d:.19,h:.07,r:23,c:.3,m:.55,kb:20},{d:.19,h:.07,r:23,c:.3,m:.55,kb:20},{d:.34,h:.11,r:27,c:0,m:1.2,kb:90}]},
 bow:{n:'Bow',t:'Arrows from far away',far:165,v:340,hits:[{d:.46,h:.22,r:0,c:1,m:1.05,kb:40}]},
 gun:{n:'Gun',t:'Long range, slow reload, heavy stagger',far:185,v:560,brk:1,hits:[{d:.85,h:.16,r:0,c:1,m:1.95,kb:110}]},
 staff:{n:'Staff',t:'Stronger and faster spells',cast:.76,hits:[{d:.36,h:.13,r:30,c:.2,m:.7,kb:60},{d:.46,h:.17,r:32,c:-.2,m:1.1,kb:120}]},
 whip:{n:'Whip',t:'Sweeps a wide area',hits:[{d:.44,h:.17,r:47,c:.1,m:.95,kb:35},{d:.56,h:.22,r:52,c:-.6,m:1.4,kb:90}]},
 fist:{n:'Fists',t:'Rapid blows and a hard finish',thrust:true,hits:[{d:.17,h:.06,r:22,c:.4,m:.5,kb:15},{d:.17,h:.06,r:22,c:.4,m:.5,kb:15},{d:.17,h:.06,r:22,c:.4,m:.5,kb:15},{d:.42,h:.15,r:27,c:.1,m:1.6,kb:170}]},
 hammer:{n:'Hammer',t:'Ground slam, heavy stagger',brk:1,slam:true,hits:[{d:.68,h:.32,r:35,c:-.2,m:2.2,kb:130}]}};
const WEAP={};for(const r of WEAPON_ROWS)WEAP[r[0]]={id:r[0],name:r[1],type:r[2],atk:r[3],mag:r[4],elem:r[5],price:r[6]||(r[7]?0:60),rar:r[7]};
const RARITY=['Common','Uncommon','Rare','Epic','Unique','Legendary'];
const curW=()=>WEAP[G.main]||WEAP.w_bsword;
const cap1=s=>s[0].toUpperCase()+s.slice(1);
const elemOf=k=>ELEM.find(e=>e.k===k);

/* ---------- hero attacks ---------- */
const startStrike=a=>{const W=curW(),t=WT[W.type],i=time-(hero.cAt??-9)<.42&&hero.cW===W.id?(hero.ci+1)%t.hits.length:0;a.mv=t.hits[i];a.i=i;a.last=i===t.hits.length-1;{const q=(hero.haste>0?.75:1)/atkRate();a.d=a.mv.d*q;a.h=a.mv.h*q}a.W=W;hero.ci=i;hero.cW=W.id;payStrike(a.mv.d);return t.far||a.mv.r+4};
const poseT=a=>a.n==='roll'?a.show:a.n==='cast'?(a.show<a.h?a.show/a.h*.24:.24+(a.show-a.h)/(a.d-a.h)*.3):a.show<a.h?a.show/a.h*.1:.1+(a.show-a.h)/(a.d-a.h)*.25;
const swing=a=>{const h=hero,v=a.mv,t=WT[a.W.type],ang=atan2(h.dy,h.dx),el1=a.W.elem&&elemOf(a.W.elem),cols=el1?el1.c:['#ffffff','#ff9db5','#a8325e'],o={el:a.W.elem,phys:true,basic:true,brk:1+(t.brk||0),crit:t.crit||0,kb:v.kb};
  if(t.far){const g=a.t0&&a.t0.hp>0?a.t0:null;bolts.push({x:h.x+h.dx*9,y:h.y+h.dy*6,z:8,dx:h.dx,dy:h.dy,t:0,g,m:v.m,el:a.W.type,str:a.W.type,v:t.v,c:cols,o});h.vx-=h.dx*(a.W.type==='gun'?110:30);h.vy-=h.dy*(a.W.type==='gun'?110:30);if(a.W.type==='gun'){puff(h.x+h.dx*16,h.y+h.dy*10-6,9,'#ffe9b0',45,14);if(!cfg.calm)cam.shake=1.6}return}
  const sd=(h.dir===2?h.flip:1)*(a.i%2?-1:1);
  if(t.slam){const x=h.x+h.dx*17,y=h.y+h.dy*13;fx.push({k:'ringfx',x,y,t:0,l:.4,c:cols[1]},{k:'crack',x,y,t:0,l:.7,s:floor(random()*99)});puff(x,y,14,'#fff1cf',70,40);if(!cfg.calm)cam.shake=2.6}
  else if(t.thrust&&v.c>.3)fx.push({k:'thrust',a:ang,r:v.r,t:0,l:.17,c:cols});
  else fx.push({k:'slash',x:h.x,y:h.y-6,a:ang,sd,t:0,l:.28,r:v.r-3,w:v.m>1.3?10:a.W.type==='dagger'?5:7,full:v.c<-.35,c:cols});
  let hit=0;for(const s of foes){const dx=s.x-h.x,dy=s.y-h.y,d=hypot(dx,dy)||1;if(!s.gone&&s.hp>0&&d<v.r+s.r&&(d<10+s.r||(dx*h.dx+dy*h.dy)/d>v.c)){strikeFoe(s,v.m,a.W.type,h.dx,h.dy,cols,a.last||v.m>1.3,o);hit=1}}
  for(const q of shots)if(hypot(q.x-h.x,q.y-h.y)<v.r+4){q.t=9;puff(q.x,q.y-q.z,6,q.c[1],40,10)} // a good swing cuts shots out of the air
  if(hit)a.hold=a.last?.09:.05;const f=t.thrust?95:a.W.type==='dagger'?60:70;h.vx+=h.dx*f;h.vy+=h.dy*f};
const drawWeapon=front=>{const h=hero,a=h.act;if(!a||a.n!=='strike'||!a.W)return;const t=poseT(a),ty=a.W.type,base=atan2(h.dy,h.dx),W=WT[ty],sd=(h.dir===2?h.flip:1)*(a.i%2?-1:1),el1=a.W.elem&&elemOf(a.W.elem),tip=el1?el1.c[1]:'#f4fbff';
  let q=t<.1?-1.9-.4*t/.1:t<.22?-2.3+4.2*((t-.1)/.12):1.9,push=0;const pose=W.far||W.thrust&&a.mv.c>.3;if(pose){q=0;push=t<.1?-5*t/.1:t<.2?-5+14*((t-.1)/.1):9-9*min(1,(t-.2)/.15)}
  const ang=base+q*sd;if((sin(ang)>0)!==front)return;const cx=h.x+h.dx*3,cy=h.y-7+h.dy*2,c=cos(ang),s=sin(ang)*.8,L=(p,w,col,r=0)=>line(cx+c*(r+push),cy+s*(r+push),cx+c*(p+push),cy+s*(p+push),w,col),O=HP.o,WOOD='#a9623f',cross=(p,l,w,col)=>line(cx+c*(p+push)-s*l,cy+s*(p+push)+c*l,cx+c*(p+push)+s*l,cy+s*(p+push)-c*l,w,col);
  if(ty==='sword'){L(18,3,O,3);L(17,1,tip,7);L(6,2,'#c98a43',3)}
  else if(ty==='dagger'){L(11,3,O,3);L(10,1,tip,5);L(5,2,'#c98a43',3)}
  else if(ty==='axe'){L(19,3,O,2);cross(16,5,6,O);L(18,1,WOOD,2);cross(16,4,4,'#c8d3dc');cross(17,3,1,tip)}
  else if(ty==='hammer'){L(19,3,O,2);cross(17,5,8,O);L(18,1,WOOD,2);cross(17,4,6,'#9aa7b5');cross(18,3,2,tip)}
  else if(ty==='spear'){L(31,3,O,-6);L(25,1,WOOD,-6);L(31,3,O,25);L(30,2,tip,25)}
  else if(ty==='staff'){L(20,3,O,-3);L(18,1,WOOD,-3);const x=cx+c*21,y=cy+s*21;dot(x-3,y-3,6,O);dot(x-2,y-2,4,el1?tip:'#b79cff');dot(x-1,y-2,2,'#ffffff')}
  else if(ty==='bow'){for(let i=-6;i<=6;i++){const r=10-i*i*.16;dot(cx+c*r-s*i*1.5-1,cy+s*r+c*i*1.5-1,3,O)}for(let i=-6;i<=6;i++){const r=10-i*i*.16;dot(cx+c*r-s*i*1.5,cy+s*r+c*i*1.5,1,el1?tip:'#d99a5e')}if(t<.1)L(15,1,'#fff6e0',2)}
  else if(ty==='gun'){L(16,5,O,2);L(15,3,'#59657a',5);L(8,3,WOOD,2);L(15,1,tip,8)}
  else if(ty==='whip'){const n=16,k=t<.1?.3:t<.22?.3+.7*(t-.1)/.12:1-min(1,(t-.22)/.12)*.6;for(const[w,col]of[[3,O],[1,el1?tip:'#c98a43']])for(let i=0;i<n;i++){const u=i/n*k,b=ang-sd*u*.9*(1-k*.4),r=a.mv.r*u;dot(cx+cos(b)*r-w/2,cy+sin(b)*r*.8-w/2,w,col)}}
  else if(ty==='fist'){const x=cx+c*(6+push),y=cy+s*(6+push);dot(x-3,y-3,6,O);dot(x-2,y-2,4,el1?tip:'#e8b53f')}};
const drawSlash=(f,front)=>{const p=f.t/f.l,sw=min(1,p/.38),thin=1-max(0,(p-.32)/.68),R=f.r||26,span=f.full?6:4.3,N=round(R*span*1.05),c=f.c;for(let i=0;i<=N;i++){const k=i/N;if(k>sw)break;const a=f.a+(-span/2-.1+span*k)*f.sd,s=sin(a);if((s>0)!==front)continue;const th=max(1,sin(min(1,k*1.02)*Math.PI)**.75*f.w*1.25*thin);if(p>.62&&H(i,9,701)<(p-.62)*2.2)continue;for(let r=-1;r<th;r++)dot(hero.x+cos(a)*(R-r),hero.y-6+s*(R-r)*.66,1,r<0?c[2]:r<th*.36?c[1]:c[0])}};
const drawThrust=f=>{const p=f.t/f.l,c=cos(f.a),s=sin(f.a)*.85,a=f.r*max(.1,(p-.25)*.9),b=f.r*min(1,p*3+.35),w=5*(1-p);for(const[u,col]of[[w+2,f.c[2]],[w,f.c[1]],[w*.45,f.c[0]]])for(let r=a;r<b;r++){const t=max(1,round(u*min(1,(b-r)/9)));dot(hero.x+c*r-t/2,hero.y-7+s*r-t/2,t,col)}};

/* ---------- the stagger meter (the owner's rules, 27 Dec) ----------
   While the blue bar lasts, the monster is shielded and takes half damage. Every hit wears it down: physical hits twice as much as
   magic, a weakness twice as much again. Empty, the monster is broken: it cannot act and takes far more damage, most from magic and
   weaknesses. Stagger dealt to a broken monster keeps it down longer: a full meter's worth adds half the time again, up to twice the time in all.
   byp (0 to 1) is shield bypass: how much of the halving a skill or a unique weapon ignores. */
const STAG={size:2,boss:2,shield:.5,magic:.5,weak:2,ally:.6,open:3.5,openBoss:5,broken:1.5,brokenMagic:.3,brokenWeak:.2,more:.5,most:2};
const WBYP=[0,0,0,0,.5,1]; // by rarity: Unique weapons ignore half of the shield, Legendary ones all of it
const isBoss=m=>m.area==='boss';
const maxShield=m=>(SHIELDS[m.id]||m.tier+1)*STAG.size*(isBoss(m)?STAG.boss:1);
const stagOf=(mul,phys,weak,o)=>{const b=o.brk??1;return(mul>1.5?1.5+(mul-1.5)*.5:mul)*(b>0?1+(b-1)*.5:.5)*(o.ally?STAG.ally:phys?1:STAG.magic)*(weak?STAG.weak:1)};
const guardOf=(s,phys,weak,byp)=>s.broke>0?STAG.broken+(phys?0:STAG.brokenMagic)+(weak?STAG.brokenWeak:0):s.sh>0?STAG.shield+(1-STAG.shield)*clamp(byp||0,0,1):1;
const bypText=b=>b>=1?'Ignores shields.':b>0?'Ignores '+(b===.5?'half':round(b*100)+'%')+' of the shield.':'';
const openTime=m=>isBoss(m)?STAG.openBoss:STAG.open;
const chipShield=(s,n)=>{if(s.hp<=0||s.sh===undefined||n<=0)return;if(s.broke>0){const T=openTime(s.m),add=min(n/maxShield(s.m)*T*STAG.more,T*(STAG.most-1)-(s.bx||0));if(add>0){s.bx=(s.bx||0)+add;s.broke+=add;s.bmax=max(s.bmax||T,s.broke)}return}s.sh=max(0,s.sh-n);s.shT=time;if(s.sh>.01)return;s.sh=0;s.bx=0;s.broke=s.bmax=openTime(s.m);s.wind=0;s.lunge=false;zones=zones.filter(z=>z.s!==s);fx.push({k:'num',x:s.x,y:s.y-s.m.box[3]-8,t:0,l:1,n:'Break!',c:'#ffe27a'},{k:'ringfx',x:s.x,y:s.y,t:0,l:.5,c:'#9fe8ff'},{k:'star',x:s.x,y:s.y-s.m.box[3]*.5,t:0,l:.4,a:.2,c:'#9fe8ff',big:true});puff(s.x,s.y-8,16,'#9fe8ff',70,60);if(!cfg.calm)cam.shake=3;
  if(!G.tipBreak){G.tipBreak=1;save();say('Broken! It cannot act. Magic and weaknesses hurt it most now.',4500)}};
const learn=(m,k)=>{if(!m.weak.includes(k))return;const a=G.known[m.id]||(G.known[m.id]=[]);if(!a.includes(k))a.push(k)};
const knows=(m,k)=>!!G.cards[m.id]||M('reveal')>0||(G.known[m.id]||[]).includes(k);

/* ---------- monster attacks ----------
   Every attack warns first. lunge: a jump at you. double: two in a row. charge: a straight rush along the marked line.
   orb, volley, breath: shots you can roll through or cut down. spit, quake, nova, slam: get out of the marked circle. */
let shots=[],zones=[];
const MOVES={beast:['lunge','lunge','charge'],humanoid:['double','lunge'],ghost:['orb','orb','lunge'],winged:['charge','lunge','orb'],serpent:['spit','lunge'],dragon:['breath','charge','lunge'],tree:['quake','lunge'],crab:['lunge','spit'],octopus:['nova','spit','lunge'],jelly:['nova','orb'],blob:['slam','lunge']};
const FAR={lunge:0,double:0,nova:30,slam:74,charge:92,breath:74,spit:105,quake:105,orb:125,volley:125};
const RANGED=/ghost|serpent|tree|jelly/;
const SHOTC={ghost:ELEM[3].c,winged:['#ffffff','#d8f5e4','#7fc4a5'],dragon:ELEM[0].c,serpent:['#f4ffd0','#a8dc4e','#5b9a34'],jelly:ELEM[1].c,octopus:ELEM[1].c};
const shotCol=m=>SHOTC[m.shape]||['#fff6d0','#ffb84d','#c96a2c'];
const pickMove=(s,dx,dy,d,reach)=>{if(foes.filter(f=>f.wind>0).length<2&&random()<.5&&foeCast(s,dx,dy,d))return true;const near=d<reach+18,l=s.ail?.silence>0?['lunge']:[...(MOVES[s.m.shape]||MOVES.beast)];if(s.ail?.silence>0);else if(s.m.tier>=4){l.push('nova','volley');if(s.m.tier===5)l.push('slam','quake')}
  const a=l.filter(k=>FAR[k]?d<FAR[k]+s.r*.5&&(k==='nova'||k==='slam'||d>26||!near):near);if(!a.length||foes.filter(f=>f.wind>0).length>1)return false;
  const k=pickFrom(a),W={lunge:.5,double:.45,charge:.7,orb:.5,volley:.6,breath:.75,spit:.8,quake:.85,nova:.8,slam:.85}[k];s.mk=k;s.wind=W;s.wmax=W;s.cd=W+(s.m.area==='boss'?.7:1.15)+random()*.9;s.ax=dx/d;s.ay=dy/d;s.again=k==='double'?1:0;
  const z=(x,y,r,mul)=>zones.push({x,y,r,t:0,l:W,s,mul,k});
  if(k==='spit')z(hero.x,hero.y,14,.95);if(k==='quake')z(hero.x,hero.y,21,1.2);if(k==='nova')z(s.x,s.y,s.r+27,1.15);
  if(k==='slam'){z(hero.x,hero.y,s.r+13,1.3);s.wind=0;s.air=s.airT=W;s.jump=34;s.sv=8;s.vx=(hero.x-s.x)/W;s.vy=(hero.y-s.y)/W}
  return true};
const shoot=(s,a,v,mul,l)=>shots.push({x:s.x+cos(a)*s.r,y:s.y+sin(a)*s.r*.7,z:9,dx:cos(a),dy:sin(a),v,mul,t:0,l,c:shotCol(s.m),m:s.m,lv:s.lv,sh:s});
const releaseMove=(s,dx,dy,d)=>{if(s.mk==='skill')return foeRelease(s,dx,dy,d);const a=atan2(dy,dx),go=(v,t,ax,ay)=>{s.air=s.airT=t;s.sv=6;s.vx=ax*v;s.vy=ay*v;s.lunge=1};
  switch(s.mk){case'charge':go(230,.44,s.ax,s.ay);s.lunge=1.25;break;case'orb':shoot(s,a,92,.85,1.9);s.sv=5;break;case'volley':for(const o of[-.32,0,.32])shoot(s,a+o,100,.8,1.8);s.sv=5;break;
    case'breath':{const b=atan2(s.ay,s.ax);for(let i=-3;i<=3;i++)shoot(s,b+i*.15,150+random()*30,1,.55);s.sv=6;break}
    case'spit':case'quake':case'nova':s.sv=6;break;default:go(min(d+6,s.r+46)/.26,.26,dx/d,dy/d);if(s.mk==='double')s.lunge=.75}};
const landMove=s=>{if(s.again>0&&s.broke<=0){s.again--;s.wind=s.wmax=.24}};
const combatStep=dt=>{shots=shots.filter(q=>{q.t+=dt;q.x+=q.dx*q.v*dt;q.y+=q.dy*q.v*dt;if(random()<dt*26)parts.push({x:q.x,y:q.y,z:q.z,vx:0,vy:0,vz:3,g:0,t:0,l:.3,c:q.c[1],s:1});if(q.t<q.l&&!hero.fly&&hypot(q.x-hero.x,(q.y-hero.y)*1.2)<8){hitHero({m:q.m,lv:q.lv,x:q.x,y:q.y,foe:q.sh},q.mul,q.q);if(hero.act?.n!=='roll'){puff(q.x,q.y-q.z,8,q.c[1],40,10);return false}}if(height(q.x,q.y)>peakAt())q.t=9;return q.t<q.l});
  zones=zones.filter(z=>{if(z.s.hp<=0||z.s.gone)return false;z.t+=dt;if(z.k==='nova'||z.on){z.x=z.s.x;z.y=z.s.y}if(z.t<z.l)return true;const c=z.c||shotCol(z.s.m);if(z.stay>0){if(!z.live){z.live=1;z.tk=0}z.stay-=dt;z.tk-=dt;if(z.tk<=0){z.tk=.6;if(!hero.fly&&hypot(z.x-hero.x,(z.y-hero.y)*1.45)<z.r+2)hitHero({m:z.s.m,lv:z.s.lv,x:z.x,y:z.y,foe:z.s},z.mul*.6,z.q)}for(let i=0;i<2;i++)if(fx.length<160)fx.push({k:'fall',x:z.x+(random()-.5)*z.r*1.7,y:z.y+(random()-.5)*z.r*1.1,t:0,l:.26,c,el:z.q.el});return z.stay>0}fx.push({k:'ringfx',x:z.x,y:z.y,t:0,l:.35,c:c[1]});if(z.k!=='spit')fx.push({k:'crack',x:z.x,y:z.y,t:0,l:.6,s:floor(random()*99)});puff(z.x,z.y,14,c[1],z.r*3,40);if(!cfg.calm&&hypot(z.x-hero.x,z.y-hero.y)<90)cam.shake=max(cam.shake,1.6);if(!hero.fly&&hypot(z.x-hero.x,(z.y-hero.y)*1.45)<z.r+3)hitHero({m:z.s.m,lv:z.s.lv,x:z.x,y:z.y,foe:z.s},z.mul,z.q);return false});
  hero.edge=max(0,(hero.edge||0)-dt)};
const disc=(x,y,r,c,a)=>{ctx.globalAlpha=a;ctx.fillStyle=c;const h=round(r/1.45);for(let i=-h;i<=h;i++){const w=round(r*sqrt(max(0,1-(i/h)**2)));ctx.fillRect(X(x-w),Y(y+i),w*2*K,K)}ctx.globalAlpha=1};
const drawWarnings=()=>{for(const z of zones){const p=min(1,z.t/z.l);disc(z.x,z.y,z.r,'#e8372c',.26);disc(z.x,z.y,max(1,z.r*p),'#ff6a4d',.36);oval(z.x,z.y,z.r,z.r/1.45,'#fff0dc',1,round(z.r*4),0,3)}
  for(const s of foes)if(s.wind>0&&s.hp>0&&(/charge|breath/.test(s.mk)||s.mk==='skill'&&/line|rush|fan/.test(s.sk.form))){const p=1-s.wind/s.wmax,fan=s.mk==='breath'||s.mk==='skill'&&s.sk.form==='fan',len=s.mk==='skill'&&s.sk.form==='line'?128:104;if(!fan)for(let i=6;i<len;i+=6){const on=i/len<p;ctx.globalAlpha=on?.8:.34;dot(s.x+s.ax*i-3,s.y+s.ay*i-2,on?6:4,on?'#ff6a4d':'#ffd9c9')}else{const b=atan2(s.ay,s.ax);for(let r=s.r+6;r<82;r+=8)for(let k=-4;k<=4;k++){const on=r/82<p;ctx.globalAlpha=on?.75:.34;dot(s.x+cos(b+k*.12)*r-2,s.y+sin(b+k*.12)*r-2,on?5:3,on?'#ff6a4d':'#ffd9c9')}}ctx.globalAlpha=1}};
const drawShot=q=>{const y=q.y-q.z;shade(SH.s,q.x,q.y,.22);dot(q.x-4,y-4,8,q.c[2]);dot(q.x-3,y-3,6,q.c[1]);dot(q.x-1,y-2,3,q.c[0])};
const drawBolt=b=>{const y=b.y-b.z,c=b.dx,s=b.dy;if(b.str==='bow'){line(b.x-c*9,y-s*9,b.x+c*5,y+s*5,3,HP.o);line(b.x-c*8,y-s*8,b.x+c*3,y+s*3,1,'#d99a5e');dot(b.x+c*4-1,y+s*4-1,2,b.c[0]);dot(b.x-c*8-1,y-s*8-1,2,b.c[1])}else{line(b.x-c*16,y-s*16,b.x,y,2,b.c[1]);dot(b.x-2,y-2,4,'#ffffff')}};

/* ---------- buying, finding and carrying weapons ---------- */
const owns=id=>G.weapons.includes(id);
const wText=w=>WT[w.type].n+', ATK '+w.atk+(w.mag?', MAG '+w.mag:'')+(w.elem?', '+cap1(w.elem==='thunder'?'storm':w.elem):'')+(WBYP[w.rar]?'. '+bypText(WBYP[w.rar]).slice(0,-1):'');
const takeWeapon=id=>{const w=WEAP[id];if(owns(id)){const l=max(30,round((w.price||w.atk*30)*.3));G.lum+=l;return 'Another '+w.name+', sold for '+l+' Lumens.'}G.weapons.push(id);if(!G.side)G.side=id;return 'Found '+w.name+'! '+wText(w)+'.'};
const findWeapon=rare=>{const all=Object.values(WEAP),r=random(),a=rare?all.filter(w=>!w.price&&w.rar===(r<.06?5:r<.4?4:3)):all.filter(w=>w.price&&w.price<=180+LV*40);return pickFrom(a.length?a:all.filter(w=>w.rar===3)).id};
const stockOf=t=>{const n=t.cap?8:t.size>5?6:4,top=t.cap?999:t.size>5?560:360,a=Object.values(WEAP).filter(w=>w.price&&w.price<=top);return a.map((w,i)=>[H(t.i,i,811),w]).sort((x,y)=>x[0]-y[0]).slice(0,n).map(x=>x[1]).sort((x,y)=>x.price-y.price)};
const swapWeapon=()=>{if(!G.side){open('heroSheet');return}[G.main,G.side]=[G.side,G.main];hero.ci=9;showWeapon();fx.push({k:'num',x:hero.x,y:hero.y-26,t:0,l:.7,n:curW().name,c:'#fff6e0'});save()};
const showWeapon=()=>{$('strikeName').textContent=WT[curW().type].n};
const weaponPanel=(b,again)=>{b.append(E('h3','','Weapons'),E('p','','Carry two. In a fight, hold the attack button and slide to the other weapon.'));
  for(const w of G.weapons.map(i=>WEAP[i]).filter(Boolean).sort((x,y)=>y.atk-x.atk)){const r=E('div','up'),l=E('div'),q=E('div','two');l.append(E('b','',w.name),E('small','',wText(w)),E('small',armMul(w.type)<1?'weaker':'',armMul(w.type)<1?round(armMul(w.type)*100)+'% strength for your class':WT[w.type].t));for(const[k,n]of[['main','Main'],['side','Second']]){const u=E('button',G[k]===w.id?'on':'',n);u.setAttribute('aria-pressed',G[k]===w.id);u.onclick=()=>{const o=k==='main'?'side':'main';if(G[o]===w.id)G[o]=G[k];G[k]=w.id;if(!G.main)G.main=w.id;showWeapon();save();again()};q.append(u)}r.append(l,q);b.append(r)}
  const t=here&&here.d<here.t.rad+40&&!hero.fly?here.t:null;b.append(E('h3','',t?t.name+' smithy':'Smithy'));if(!t){b.append(E('p','','Each town sells different weapons. Visit one to buy.'));return}
  for(const w of stockOf(t)){const r=E('div','up'),l=E('div');l.append(E('b','',w.name),E('small','',wText(w)),E('small','',WT[w.type].t));const have=owns(w.id),pr=round(w.price*(1-min(.4,M('shop')))),u=E('button',!have&&G.lum>=pr?'go':'',have?'Owned':pr+' Lumens');u.disabled=have||G.lum<pr;u.onclick=()=>{G.lum-=pr;takeWeapon(w.id);say('Bought '+w.name+'.');save();again()};r.append(l,u);b.append(r)}};

/* the line under the health bar: who you fight and what you know about it */
const showTarget=()=>{let b=null,bd=150;for(const s of foes)if(s.mad&&s.hp>0&&!s.gone){const d=hypot(s.x-hero.x,s.y-hero.y);if(d<bd){bd=d;b=s}}const q=$('tgt');q.hidden=!b;if(b)q.textContent=b.m.name+': weak to '+b.m.weak.map(k=>knows(b.m,k)?(k==='thunder'?'storm':k):'?').join(', ')};
