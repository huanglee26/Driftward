'use strict';
/* Weapons: what each type does, the guns and their ammunition, weapons that change the basic attack, and how they are drawn in the hand.
   Loaded after cast.js and before combat.js. Every new name starts with wp, except the tables other files already use (WT, WEAP, RARITY). */

/* ---------- weapon types ----------
   hits: the combo, in order. d length, h when it lands (seconds), r reach, c how wide (cosine: 1 narrow, -1 all round), m damage, kb knockback.
   kind: how it hits (wpKind). brk: extra stagger. The owner's wish (27 Dec): every weapon has a basic attack of its own. */
const WT={
 sword:{n:'Sword',kind:'slash',t:'Fast, wide slashes',hits:[{d:.27,h:.09,r:30,c:-.1,m:.92,kb:40},{d:.27,h:.09,r:30,c:-.1,m:.92,kb:40},{d:.4,h:.14,r:35,c:-.45,m:1.35,kb:125}]},
 axe:{n:'Axe',kind:'slash',t:'Heavy chops. +35% damage to enemies below 40% HP',brk:1,exec:.35,hits:[{d:.6,h:.27,r:32,c:0,m:1.8,kb:120},{d:.72,h:.32,r:36,c:-1,m:2.4,kb:160}]},
 spear:{n:'Polearm',kind:'thrust',t:'Long thrusts through every enemy in line. +20% at the tip',tip:.2,hits:[{d:.33,h:.12,r:52,c:.88,m:.95,kb:45},{d:.33,h:.12,r:52,c:.88,m:.95,kb:45},{d:.48,h:.19,r:62,c:.9,m:1.5,kb:120}]},
 dagger:{n:'Daggers',kind:'twin',t:'Every stab hits twice and may cause bleeding. Ailments land more often',crit:.12,deb:1,hits:[{d:.2,h:.06,r:23,c:.3,m:.28,kb:14},{d:.2,h:.06,r:23,c:.3,m:.28,kb:14},{d:.2,h:.06,r:23,c:.3,m:.28,kb:14},{d:.34,h:.1,r:27,c:.1,m:.55,kb:70}]},
 bow:{n:'Bow',kind:'bow',t:'Tap to shoot. Hold for a wide volley, hold and drag for arrows in a line',far:170,v:350,hits:[{d:.46,h:.2,r:0,c:1,m:1.05,kb:40}]},
 gun:{n:'Gun',kind:'gun',t:'Strong shots that pierce, then a reload',far:190,v:600,brk:1,hits:[{d:.3,h:.06,r:0,c:1,m:4,kb:110}]},
 staff:{n:'Staff',kind:'orb',t:'Magic bolts that return mana; every third one bursts. Faster spells',brk:1,cast:.76,far:120,v:230,hits:[{d:.42,h:.15,r:0,c:1,m:.85,kb:35},{d:.42,h:.15,r:0,c:1,m:.85,kb:35},{d:.52,h:.2,r:0,c:1,m:1.2,kb:80}]},
 whip:{n:'Whip',kind:'lash',t:'Sweeps far and wide and pulls enemies in. +25% at the tip',tip:.25,hits:[{d:.44,h:.17,r:50,c:0,m:.85,kb:-95},{d:.56,h:.22,r:56,c:-.6,m:1.25,kb:90}]},
 fist:{n:'Fists',kind:'blow',t:'Rapid blows. Each hit in a row adds 3% damage, up to 30%',hits:[{d:.17,h:.06,r:22,c:.4,m:.45,kb:15},{d:.17,h:.06,r:22,c:.4,m:.45,kb:15},{d:.17,h:.06,r:22,c:.4,m:.45,kb:15},{d:.42,h:.15,r:27,c:.1,m:1.4,kb:170}]},
 hammer:{n:'Hammer',kind:'slam',t:'Slams the ground around the impact. The most stagger, +25% on broken enemies',brk:2,open:.25,hits:[{d:.68,h:.32,r:27,c:-1,m:2.05,kb:130}]}};
const WEAP={};for(const r of WEAPON_ROWS)WEAP[r[0]]={id:r[0],base:r[0],name:r[1],type:r[2],atk:r[3],mag:r[4],elem:r[5],price:r[6]||(r[7]?0:60),rar:r[7]};
const RARITY=['Common','Uncommon','Rare','Epic','Unique','Legendary'];
const curW=()=>ltGet(G.main)||WEAP.w_bsword;

/* guns: rounds as in the real thing. mag rounds, m damage a shot, d between shots, h before the shot leaves, re reload, pierce enemies it goes through */
const WGUN={
 w_flintlock:{mag:1,m:3.7,d:.34,h:.07,re:1.25,pierce:1,t:'One shot, quick to load'},
 w_musket:{mag:1,m:5.4,d:.4,h:.08,re:1.9,pierce:3,kb:170,t:'One heavy ball, slow to load'},
 w_rifle:{mag:5,m:2.6,d:.66,h:.07,re:2,pierce:2,far:225,t:'Bolt action, long range'},
 w_blaster:{mag:17,m:.72,d:.19,h:.03,re:1.6,pierce:1,kb:30,t:'Fires as fast as a service pistol'},
 w_revolver:{mag:6,m:1.65,d:.42,h:.05,re:1.6,pierce:1,t:'Six quick, solid shots'},
 w_dbarrel:{mag:2,m:.42,pel:7,sp:.55,d:.36,h:.05,re:1.7,pierce:0,far:95,kb:150,t:'Seven pellets a shot, best up close'},
 w_pump:{mag:6,m:.46,pel:5,sp:.4,d:.7,h:.06,re:2.4,pierce:0,far:115,kb:120,t:'Five pellets a shot, short range'},
 w_smg:{mag:32,m:.45,d:.12,h:.02,re:1.9,pierce:0,far:140,kb:14,t:'A stream of light shots'},
 w_carbine:{mag:30,m:.52,vol:3,d:.42,h:.04,re:2,pierce:1,kb:20,t:'Bursts of three'},
 w_marksman:{mag:10,m:1.75,d:.5,h:.07,re:2.1,pierce:2,far:240,kb:80,t:'Precise, very long range'},
 w_launcher:{mag:6,m:.5,boom:[36,1.9],d:.75,h:.1,re:3,pierce:0,v:260,kb:60,t:'Grenades that explode'},
 w_gatling:{mag:100,m:.4,spin:1,d:.2,h:.03,re:4,pierce:0,far:170,kb:14,t:'Fires faster the longer you hold'},
 w_railgun:{mag:1,m:8.4,d:.95,h:.5,re:2.1,pierce:99,far:260,v:1000,kb:200,t:'Charges, then goes through everything'}};
/* what holding the button does (the owner, 29 Dec 2026): each gun its own way, and dragging meanwhile only takes over the aim.
   auto keeps firing; charge gathers a stronger shot; choke draws the pellets together; volley fires many rounds at once when let go.
   full: seconds for the whole of it. Set `hold` on a gun to choose; the rest follows from how it is built */
const WPHOLD={auto:{t:'Hold to keep firing',full:0},charge:{t:'Hold for a stronger shot',full:.8},choke:{t:'Hold for a tighter, longer spread',full:.55},volley:{t:'Hold, then let go for a fast volley',full:.75}};
const wpHoldOf=W=>{if(W.type!=='gun')return'';const g=gunOf(W);return g.hold||(g.pel?'choke':g.spin||g.vol||g.d<.25?'auto':/revolver|pecosbill/.test(W.base)?'volley':g.mag>7&&!(g.far>220)?'auto':'charge')};
/* how much a full charge adds: what the wait costs and a seventh more, so patience pays a little and never replaces quick shots. p is the time one plain shot takes, its reload included */
const wpGain=q=>{const p=q.d+q.re/q.mag,c=WPHOLD.charge.full+.22-(q.h>.2?q.h-.06:0);return clamp(1.15*(p+c)/p-1,0,1.9)};
const gunOf=W=>{if(W.gun)return W.gun;const g=WGUN[W.base]||WGUN.w_flintlock,m=wpMod(W);return W.gun={...g,mag:m.mm?max(g.mag+1,round(g.mag*(1+m.mm))):g.mag,re:round(g.re*(1-min(.6,m.rl||0))*100)/100}};

/* weapons that change the basic attack. t is what the player reads.
   spd speed, crit, ail [ailment, chance], wave (a flying cut: all or last), throw, fan (more shots), pierce, burst [radius, damage] on: all or last,
   echo (a second hit after a moment), chain (jumps to another enemy), drain, heal, venom (more against ailing enemies), kind (another way to hit) */
const WMOD={
 w_mythril:{spd:.2,t:'Attacks 20% faster'},w_excal:{wave:'last',wm:.9,wp:9,t:'The last slash sends out a wave of light'},w_masamune:{wave:'all',wm:.3,wp:1,t:'Every slash throws a blade of wind'},w_rapier:{kind:'thrust',crit:.15,reach:8,t:'Thrusts instead of slashing, and crits more often'},
 w_fsword:{ail:['burn',.18],t:'May burn'},w_taxe:{chain:.45,t:'Lightning jumps to another enemy'},w_titanaxe:{wave:'all',wm:.42,wp:9,ground:1,t:'Each chop splits the ground ahead'},w_ragnarok:{burst:[34,.9],on:'last',ail:['burn',.4],t:'The last chop explodes in flames'},w_waraxe:{kind2:'spin',t:'Every chop is a full spin'},
 w_gungnir:{wave:'all',wm:.42,wp:4,bolt:1,t:'Every thrust hurls a lightning spear'},w_trident:{wide:.45,ail:['slow',.35],t:'Three points: hits wider and slows'},w_fspear:{ail:['slow',.25],t:'May slow'},
 w_kunai:{throw:1,t:'Thrown: strikes from a distance'},w_viper:{ail:['poison',.35],t:'Poisons often'},w_fang:{drain:.05,t:'Heals you for 5% of the damage'},w_adagger:{venom:.4,t:'+40% damage to enemies with an ailment'},
 w_moonbow:{fan:2,pierce:1,t:'Two more arrows in every volley, and all of them pierce'},w_wbow:{draw:.6,t:'Draws much faster'},w_lbow:{far:55,pierce:1,t:'Shoots farther, and arrows pierce'},w_crossbow:{heavy:1.55,slow:1.45,pierce:2,t:'Slower, heavier bolts that pierce'},
 w_archstaff:{fan:2,fm:.36,t:'Three magic bolts at once'},w_yggdrasil:{heal:.006,t:'Every hit heals you a little'},w_flamerod:{burst:[22,.18],on:'all',ail:['burn',.2],t:'Every bolt bursts into flames'},w_hrod:{mana:2,t:'Returns twice the mana'},
 w_chainwhip:{brk:1,pull:1.5,t:'Pulls harder, heavy stagger'},w_firewhip:{ail:['burn',.3],t:'May burn'},w_dragonlash:{ail:['burn',.5],burst:[30,.6],on:'last',t:'Burns, and the last lash explodes'},w_thornwhip:{ail:['bleed',.25],t:'May cause bleeding'},
 w_goldfist:{burst:[32,.8],on:'last',t:'The last blow sends out a shock wave'},w_lhammer:{spd:.3,t:'Attacks 30% faster'},w_runehammer:{echo:.45,ail:['burn',.3],t:'The ground erupts in fire after the slam'},w_starhammer:{echo:.8,star:1,t:'A star falls on the same spot'},
 w_greatsword:{dmg:.45,spd:-.3,rng:.2,t:'Slow, far-reaching cuts, 45% stronger'},w_tidesaber:{wave:'all',wm:.14,wp:2,t:'Every slash sends out a small wave'},w_throwaxe:{throw:'axe',t:'Thrown: strikes from a distance'},w_halberd:{kind:'slash',dmg:-.12,t:'Sweeps instead of thrusting'},w_javelin:{throw:'spear',pierce:2,t:'Thrown: passes through enemies'},w_needle:{ail:['slow',.3],t:'Slows often'},
 w_greatbow:{heavy:1.7,slow:1.55,pierce:1,far:70,t:'Slow, very heavy arrows that pierce'},w_stormbow:{chain:.4,t:'Lightning jumps to another enemy'},w_stormrod:{chain:.4,t:'Lightning jumps to another enemy'},w_graverod:{drain:.05,t:'Heals you for 5% of the damage'},w_frostwhip:{ail:['slow',.35],t:'Slows often'},w_starwhip:{wave:'all',wm:.4,wp:3,t:'Every lash throws a crescent of light'},w_warmaul:{brk:1.5,t:'Even more stagger'},w_quakemaul:{wave:'all',wm:.45,wp:9,ground:1,t:'Every slam splits the ground ahead'},
 w_claws:{ail:['bleed',.22],t:'May cause bleeding'},w_cestus:{brk:1.5,t:'Heavy stagger'},w_frostfist:{ail:['slow',.25],t:'May slow'},w_stormfist:{chain:.35,t:'Lightning jumps to another enemy'},w_dragonfist:{wave:'last',wm:.6,wp:5,ail:['burn',.2],t:'The last blow sends out a wave of fire'},
 w_marksman:{crit:.1,t:'+10% critical chance'},
 w_blaster:{chain:.3,every:4,t:'Every fourth shot arcs to another enemy'}};
const wpMod=W=>crCoat(W.mod??=ltMods(W));
/* what the player reads about a weapon's attack */
const wpText=w=>{const m=wpMod(w),g=w.type==='gun'&&gunOf(w);return g?g.t+'. '+WPHOLD[wpHoldOf(w)].t+', drag to aim. '+g.mag+(g.mag>1?' rounds':' round')+', '+g.re+' s reload'+(m.t?'. '+m.t:''):WT[w.type].t+(m.t?'. '+m.t:'')};

/* ---------- ammunition ---------- */
const wpAmmo={};let wpLoad=null,wpRollAt=0,wpShotAt=-9,wpQ=[],wpChi=0,wpChiAt=-9,wpCount=0,wpShown='',wpSpin=0,wpSpinAt=-9,wpRun=0,wpRunAt=-9,wpSwapAt=-9,wpBoomUp=false;
const wpLeft=W=>wpAmmo[W.id]??=gunOf(W).mag;
const wpReload=()=>{const W=curW();if(W.type!=='gun'||wpLoad||wpLeft(W)>=gunOf(W).mag)return;const d=gunOf(W).re/atkRate();wpLoad={id:W.id,t:0,d}};
/* may the hero attack now? An empty gun starts to reload instead; a gun being topped up may still fire */
const wpReady=()=>{const W=curW();if(W.type!=='gun')return true;if(wpLeft(W)>0){wpLoad=null;return true}wpReload();return false};
/* Gunner: rolling reloads at once. The wait grows with the rounds put in. */
const wpRoll=()=>{hero.rolled=hero.lgRoll=true;const W=curW();if(!(M('rollReload')>0)||W.type!=='gun'||time<wpRollAt)return;const n=gunOf(W).mag-wpLeft(W);if(n<=0)return;wpAmmo[W.id]=gunOf(W).mag;wpLoad=null;wpRollAt=time+3+n*.35;fx.push({k:'num',x:hero.x,y:hero.y-28,t:0,l:.8,n:'Reloaded',c:'#ffe27a'})};

/* ---------- attacking ---------- */
const startStrike=a=>{const W=curW(),t=WT[W.type],mod=wpMod(W),i=time-(hero.cAt??-9)<.45&&hero.cW===W.id?(hero.ci+1)%t.hits.length:0;let mv={...t.hits[i]};
  if(W.type==='gun'){const g=gunOf(W);mv={...mv,...g,kb:g.kb||mv.kb,r:0}}if(mod.kind2==='spin')mv.c=-1;if(mod.kind==='slash')mv.c=-.15;if(mod.arc&&/slash|twin|lash|blow/.test(mod.kind||t.kind))mv.c=max(-1,mv.c-mod.arc);if(mod.rng)mv.r*=1+mod.rng;if(mod.kind==='thrust'){mv.c=.86;mv.r+=mod.reach||0}if(mod.wide)mv.c-=mod.wide;{const ph=W.type!=='staff',k=auSize(ph);if(mv.r){mv.r=max(17,mv.r*k+3);mv.kb*=auFit()*1.2;mv.c=max(-1,mv.c-.08-.35*auOf(ph))}}
  a.mv=mv;a.i=i;a.last=i===t.hits.length-1;if(mod.fin&&a.last&&t.hits.length>1)mv.m*=1+mod.fin;wpSpin=time-wpSpinAt<(mv.spin?.35:.9)+mv.d?min(20,wpSpin+1):0;wpSpinAt=time;if(mv.spin){const k=1-.5*min(1,wpSpin/12);mv.d*=k}a.kind=mod.kind||t.kind;a.shot=hero.shot||null;hero.shot=null;if(a.shot){a.aim=a.shot.aim;if(a.shot.k!=='gun'){mv.d=.36;mv.h=.06}else if(a.shot.ch&&mv.h>.2){const w=(mv.h-.06)*a.shot.ch;mv.h-=w;mv.d-=w}}
  {const q=(hero.haste>0?.75:1)/atkRate()/max(.5,1+(mod.spd||0)+(wsNow.spd||0)+min(.3,(mod.ramp||0)*wpSpin))*(a.shot?1:mod.slow||1);a.d=mv.d*q;a.h=mv.h*q}
  a.W=W;hero.ci=i;hero.cW=W.id;payStrike(a.shot&&a.shot.k!=='gun'?.7:min(mv.d,.7));return mod.throw?95:t.far?((gunOf(W).far&&W.type==='gun'?gunOf(W).far:t.far)+(mod.far||0))*(1+(mod.rng||0)):mv.r+4};
const poseT=a=>a.n==='roll'||a.n==='parry'?a.show:a.n==='cast'?(a.show<a.h?a.show/a.h*.24:.24+(a.show-a.h)/(a.d-a.h)*.3):a.show<a.h?a.show/a.h*.1:.1+(a.show-a.h)/(a.d-a.h)*.25;
const wpCols=W=>W.set==='wm'&&!W.elem&&!wpMod(W).el3?['#ffffff','#7ff4e8','#2f9c90']:elemOf(W.elem||wpMod(W).el3)?elemOf(W.elem||wpMod(W).el3).c:['#ffffff','#ff9db5','#a8325e'];
/* every hit of a basic attack ends here: bonuses of the type and the weapon, the damage, then what it leaves behind */
const wpHit=(f,m,W,dx,dy,heavy,o={},x={})=>{if(f.hp<=0||f.gone)return;const t=WT[W.type],mod=wpMod(W),sick=f.ail&&Object.values(f.ail).some(v=>v>0);
  if(t.exec&&f.hp<f.mhp*.4)m*=1+t.exec;if(t.open&&f.broke>0)m*=1+t.open;if(mod.venom&&sick)m*=1+mod.venom;if(x.tip)m*=1+(t.tip||0);
  if(W.type==='fist'){wpChi=time-wpChiAt<1.6?min(10,wpChi+1):0;wpChiAt=time;m*=1+wpChi*.03}
  if(!x.sub){wpRun=time-wpRunAt<2?min(10,wpRun+1):0;wpRunAt=time}m*=max(.2,1+(mod.dmg||0)+(mod.ra||0)*wpRun+(time-wpSwapAt<4?mod.sw||0:0)+(f.hp>=f.mhp?mod.op||0:0)+(f.hp<f.mhp*.25?mod.ex||0:0)+(mod.wk&&f.m.weak.some(k=>k===W.type||k===W.elem||k===mod.el3)?mod.wk:0)+wsMul(f,W,mod)+(x.sub?0:wsStrike(mod)));
  const hp=f.hp;strikeFoe(f,m,W.type,dx,dy,wpCols(W),heavy,{el:W.elem,el3:mod.prism&&random()<mod.prism?'best':mod.el3,byp:mod.byp||wsNow.byp?(WBYP[W.rar]||0)+(mod.byp||0)+(wsNow.byp||0):0,phys:W.type!=='staff',basic:true,brk:1+(t.brk||0)+(mod.brk||0)+(wsNow.brk||0),crit:(t.crit||0)+(mod.crit||0)+(wsNow.crit||0),...o});const done=max(0,hp-f.hp);
  if(done&&mod.drain)G.hp=min(maxHp(),G.hp+done*mod.drain);if(done&&mod.heal)G.hp=min(maxHp(),G.hp+maxHp()*mod.heal);if(done&&W.type==='staff')addMp(3*(mod.mana||1)+(mod.mpx||0));
  if(f.hp>0&&done){const ax=1+(mod.ailx||0),el={fire:'burn',ice:'slow',dark:'poison',thunder:'stun'}[W.elem];for(const A of mod.ails||[])if(random()<(A[1]*(t.deb?1.4:1)+M('stch'))*ax)ail(f,A[0],max(.8,m));if(t.deb&&random()<((el==='stun'?.04:.13)+M('stch'))*ax)ail(f,el||'bleed',1)}
  if(!x.sub){wsAfter(W,m);if(done)lgStrike(f,W,m,done);if(wpBoomUp&&mod.swB){wpBoomUp=false;wpBurst(f.x,f.y,32,1.2,W)}else if(mod.boomC&&random()<mod.boomC)wpBurst(f.x,f.y,26,min(1.2,m*.7),W);if(mod.dbl&&random()<mod.dbl)wpQ.push({t:.09,f:()=>wpHit(f,m*.5,W,dx,dy,false,{...o,brk:.5},{sub:1})});
    const ric=mod.ric&&random()<mod.ric?.5:0,ch=mod.chain&&(!mod.every||++wpCount%mod.every===0)?mod.chain:0;if(ch||ric){const g=foes.filter(q=>q!==f&&q.hp>0&&!q.gone&&hypot(q.x-f.x,q.y-f.y)<80).sort((p,q)=>hypot(p.x-f.x,p.y-f.y)-hypot(q.x-f.x,q.y-f.y))[0];if(g){fx.push({k:'zap',x:f.x,y:f.y-8,x1:g.x,y1:g.y-8,t:0,l:.3,c:wpCols(W),s:floor(random()*999)});wpHit(g,m*max(ch,ric),W,dx,dy,false,{...o,brk:0},{sub:1})}}}};
const wpBurst=(x,y,r,m,W,c=wpCols(W))=>{r*=min(1.3,auSize(W.type!=='staff')*1.15);fx.push({k:'burst',x,y,r,t:0,l:.34,c},{k:'ringfx',x,y,t:0,l:.35,c:c[1]});puff(x,y-4,14,c[1],r*2,50);for(const f of foes)if(f.hp>0&&!f.gone&&hypot(f.x-x,(f.y-y)*1.3)<r+f.r*.7){const d=hypot(f.x-x,f.y-y)||1;wpHit(f,m,W,(f.x-x)/d,(f.y-y)/d,false,{kb:60},{sub:1})}};
/* arrows, bullets, orbs and flying cuts. They fly straight, turn a little toward a target if they have one, and may pierce. */
const wpShoot=(W,ang,m,o={})=>{const t=WT[W.type],mod=wpMod(W),v=o.v||t.v||300;if(mod.home&&!o.g){const c=cos(ang),s=sin(ang);let b=null,bd=1e9;for(const f of foes)if(f.hp>0&&!f.gone){const x=f.x-hero.x,y=f.y-hero.y,d=hypot(x,y)||1;if(d<200&&(x*c+y*s)/d>.75&&d<bd){bd=d;b=f}}o={...o,g:b}}bolts.push({st:1,W,x:hero.x+cos(ang)*9,y:hero.y+sin(ang)*6,z:8,dx:cos(ang),dy:sin(ang),t:0,v,l:(o.far||t.far||90)*(1+(mod.rng||0))*1.12/v,boom:o.boom,back:o.back,m,pierce:(o.pierce||0)+(mod.pierce||0)+(o.boom?0:auPierce(W.type!=='staff')),g:o.g||null,turn:(o.turn||0)+(mod.home||0),c:o.c||wpCols(W),str:o.look||W.type,heavy:o.heavy,o:{kb:o.kb,...(o.o||{})},on:o.on,hit:new Set()})};
const wpFly=(b,dt)=>{b.t+=dt;const x0=b.x,y0=b.y;if(b.g&&b.turn&&b.g.hp>0&&!b.hit.has(b.g)){const x=b.g.x-b.x,y=b.g.y-b.y,l=hypot(x,y)||1,k=ease(b.turn,dt);b.dx+=(x/l-b.dx)*k;b.dy+=(y/l-b.dy)*k;const n=hypot(b.dx,b.dy)||1;b.dx/=n;b.dy/=n}
  const s=b.v*dt;b.x+=b.dx*s;b.y+=b.dy*s;if(arStop(b,dt)){if(b.back){b.back=false;b.t=0;b.hit.clear();b.g=null;const x=hero.x-b.x,y=hero.y-b.y,d=hypot(x,y)||1;b.x-=b.dx*6;b.y-=b.dy*6;b.dx=x/d;b.dy=y/d;return true}if(b.boom)wpBurst(b.x-b.dx*5,b.y-b.dy*5,b.boom[0],b.boom[1],b.W,b.W.elem||wpMod(b.W).el3?b.c:ELEM[0].c);return false}const near=foes.filter(f=>f.hp>0&&!f.gone&&!b.hit.has(f)).map(f=>{const u=clamp((f.x-x0)*b.dx+(f.y-y0)*b.dy,0,s);return[u,f,hypot(f.x-x0-b.dx*u,f.y-y0-b.dy*u)]}).filter(q=>q[2]<q[1].r+5).sort((p,q)=>p[0]-q[0]);
  for(const[,f]of near){wpHit(f,b.m*.85**b.hit.size,b.W,b.dx,b.dy,!!b.heavy,b.o,b.sub?{sub:1}:{});b.hit.add(f);b.on?.(f);if(b.pierce--<=0){if(b.boom)wpBurst(b.x,b.y,b.boom[0],b.boom[1],b.W,b.W.elem||wpMod(b.W).el3?b.c:ELEM[0].c);return false}}
  if(b.str==='staff'&&random()<dt*50)parts.push({x:b.x+random()*4-2,y:b.y,z:b.z+random()*4-2,vx:-b.dx*20,vy:0,vz:4,g:0,t:0,l:.25,c:b.c[1],s:1});
  if(b.back&&b.t>b.l){b.back=false;b.t=0;b.l*=1.1;b.hit.clear();b.g=null;const x=hero.x-b.x,y=hero.y-b.y,d=hypot(x,y)||1;b.dx=x/d;b.dy=y/d;return true}
  if(b.t>b.l||height(b.x,b.y)>peakAt()){if(b.boom)wpBurst(b.x,b.y,b.boom[0],b.boom[1],b.W,b.W.elem||wpMod(b.W).el3?b.c:ELEM[0].c);puff(b.x,b.y-8,6,b.c[1],30,12);return false}return true};
const wpFoes=(r,c,f)=>{const h=hero;let n=0;for(const s of foes){const dx=s.x-h.x,dy=s.y-h.y,d=hypot(dx,dy)||1;if(!s.gone&&s.hp>0&&d<r+s.r&&(d<10+s.r||(dx*h.dx+dy*h.dy)/d>c)){f(s,dx/d,dy/d,d);n++}}for(const q of shots)if(hypot(q.x-h.x,q.y-h.y)<r+4){q.t=9;puff(q.x,q.y-q.z,6,q.c[1],40,10)}return n}; // a good swing also cuts shots out of the air
const swing=a=>{const h=hero,v=a.mv,W=a.W,t=WT[W.type],mod=wpMod(W),ang=atan2(h.dy,h.dx),cols=wpCols(W),sd=(h.dir===2?h.flip:1)*(a.i%2?-1:1),heavy=a.last&&t.hits.length>1||v.m>1.3,g=a.t0&&a.t0.hp>0?a.t0:null,kb={kb:v.kb};let n=0;
  if(mod.throw&&a.kind!=='twin'){wpShoot(W,ang,v.m,{g,turn:5,...kb,far:110,v:330,look:mod.throw==='axe'?'axe':mod.throw==='boom'?'boom':'javelin',heavy,back:mod.throw==='boom'});if(mod.wave&&a.last)wpShoot(W,ang,v.m*mod.wm,{far:105,v:260,pierce:2,kb:40,look:'wave',o:{brk:0}});h.vx+=h.dx*12;h.vy+=h.dy*12;return}
  switch(a.kind){
    case'bow':{const S=a.shot,p=1+(S?0:-1),kick=S?60:30;if(!S)for(let i=-(mod.fan||0)/2;i<=(mod.fan||0)/2;i++)wpShoot(W,ang+i*.12,v.m*(mod.heavy||1)*(mod.fan?i?mod.fm||.33:W.base==='w_moonbow'?.75:1:1),{g:i?null:g,turn:7,...kb,far:t.far+(mod.far||0),heavy:!!mod.heavy});
      else{const k=S.n+(mod.fan||0);if(S.k==='fan')for(let i=0;i<k;i++)wpShoot(W,ang+(i-(k-1)/2)*.17,.56*(mod.heavy||1),{kb:45,far:t.far+(mod.far||0)});else for(let i=0;i<k;i++)wpQ.push({t:i*.075,f:()=>{wpShoot(W,ang,.56*(mod.heavy||1),{kb:25,pierce:1,far:t.far+30+(mod.far||0)});hero.vx-=cos(ang)*12;hero.vy-=sin(ang)*12}})}
      h.vx-=h.dx*kick;h.vy-=h.dy*kick;return}
    case'gun':{const q=gunOf(W),b0=W.base,el=W.elem||mod.el3,S=a.shot,ch=S?.ch||0,st=S?.st||'',up=st==='charge'?ch:0,tight=st==='choke'?ch:0,many=st==='volley'&&ch>.45?ch>=1?wpLeft(W):min(3,wpLeft(W)):0,far=(q.far||t.far)*(1+.2*up+.45*tight)*(q.boom&&S?.aim?.mag?max(.25,S.aim.mag):1);if(wpLeft(W)<=0)return;const fire=(off=0)=>{if(wpLeft(W)<=0||hero.act?.n==='roll')return;if(!(mod.free&&random()<mod.free))wpAmmo[W.id]--;wpShotAt=time;const sv=q.seven&&wpLeft(W)<=0?q.seven:1;const n=q.pel||1,k=mod.fan||0,sp=(q.sp||0)*(1-.72*tight),ang1=ang+off,dm=sv*(1+wpGain(q)*up)*(many?.8:1),O=i=>({g:i?null:g,turn:q.boom||sp?0:b0==='w_blaster'?6:2,...kb,far,v:q.v||t.v,pierce:q.pierce+(q.boom?0:round(up)),heavy:v.m*dm>1.5,boom:q.boom&&[q.boom[0]*(1+.25*up),q.boom[1]*(1+wpGain(q)*up)],look:b0==='w_railgun'?'rail':b0==='w_blaster'||b0==='w_repeater'?'beam':q.boom?'shell':q.pel?'pellet':'gun'});
        for(let i=0;i<n;i++)wpShoot(W,ang1+(n>1?(i/(n-1)-.5)*sp:(q.spin||b0==='w_smg')?(random()-.5)*.1:0),v.m*dm,O(n>1?1:0));for(let i=0;i<k;i++)wpShoot(W,ang1+(i%2?1:-1)*(.13+sp/2),v.m*dm*(q.pel?2:1)*(mod.fm||.3),{...O(1),boom:q.boom&&[q.boom[0]*.7,q.boom[1]*(mod.fm||.3)]});
        const p=min(130,(q.d<.25?6:30)+v.m*dm*n*22);h.vx-=h.dx*p;h.vy-=h.dy*p;puff(h.x+h.dx*16,h.y+h.dy*10-6,v.m*n>1.5?10:3,el?cols[1]:'#ffe9b0',45,14);if(!cfg.calm&&v.m*n>1.5)cam.shake=min(3,.6+v.m*n*.3);if(wpLeft(W)<=0)wpReload()};
      fire();for(let i=1;i<(many||q.vol||1);i++)wpQ.push({t:i*.07,f:()=>fire(many?(i%2?1:-1)*.05*(1+i%3)/2:0)});return}
    case'orb':{const k=mod.fan||0,B=mod.burst;for(let i=-k/2;i<=k/2;i++)wpShoot(W,ang+i*.2,v.m*(i?mod.fm:W.base==='w_archstaff'?.75:1),{g:i?null:g,turn:6,...kb,c:W.elem?cols:['#ffffff','#c9b8ff','#6a4bc8'],heavy:a.last,on:!i&&(a.last||B)?(f)=>wpBurst(f.x,f.y,B?.[0]||24,(B?.[1]||0)+(a.last?.45:0),W,W.elem?cols:['#ffffff','#c9b8ff','#6a4bc8']):null});h.vx-=h.dx*15;h.vy-=h.dy*15;return}
    case'slam':{const x=h.x+h.dx*17*(.3+auFit()*.7),y=h.y+h.dy*13*(.3+auFit()*.7),hit=(m,c)=>{fx.push({k:'ringfx',x,y,t:0,l:.4,c:c[1]},{k:'crack',x,y,t:0,l:.7,s:floor(random()*99)});puff(x,y,14,'#fff1cf',70,40);if(!cfg.calm)cam.shake=max(cam.shake,2.6);for(const s of foes)if(s.hp>0&&!s.gone&&hypot(s.x-x,(s.y-y)*1.25)<v.r+s.r){const d=hypot(s.x-x,s.y-y)||1;wpHit(s,m,W,(s.x-x)/d*.5+h.dx*.5,(s.y-y)/d*.5+h.dy*.5,true,kb);n++}};hit(v.m,cols);
      if(mod.echo)wpQ.push({t:.28,f:()=>{if(mod.star)fx.push({k:'column',x,y,t:0,l:.45,c:cols});wpBurst(x,y,(v.r+6)/min(1.3,auSize(true)*1.15),v.m*mod.echo,W)}});for(const q of shots)if(hypot(q.x-x,q.y-y)<v.r+6)q.t=9;break}
    case'thrust':case'blow':{const L=v.r;fx.push({k:'thrust',a:ang,r:L,w:auSize(true),t:0,l:.17,c:cols});if(mod.wide)for(const o of[-.3,.3])fx.push({k:'thrust',a:ang+o,r:L-4,w:auSize(true),t:0,l:.17,c:cols});n=wpFoes(L,v.c,(s,x,y,d)=>wpHit(s,v.m,W,h.dx,h.dy,heavy,kb,{tip:t.tip&&d-s.r>L*.55}));break}
    case'twin':{if(mod.throw){for(const i of[-1,1])wpShoot(W,ang+i*.05,v.m,{g,turn:5,...kb,far:95,v:330,look:'kunai',heavy:a.last});h.vx+=h.dx*12;h.vy+=h.dy*12;return}
      const stab=k=>{fx.push({k:'slash',x:h.x,y:h.y-4,a:ang,sd:k?-sd:sd,t:0,l:.2,r:v.r-2,w:5*auSize(true),c:cols});return wpFoes(v.r,v.c,(s,x,y)=>wpHit(s,v.m,W,h.dx,h.dy,a.last&&!!k,{kb:k?v.kb:0}))};n=stab(0);wpQ.push({t:.07/atkRate(),f:()=>stab(1)});break}
    case'lash':fx.push({k:'slash',x:h.x,y:h.y-4,a:ang,sd,t:0,l:.3,r:v.r-2,w:7*auSize(true),full:v.c<-.35,c:cols});n=wpFoes(v.r,v.c,(s,x,y,d)=>{const near=d<s.r+16,k=v.kb<0?(near?0:v.kb*(mod.pull||1)):v.kb;wpHit(s,v.m,W,x,y,heavy,{kb:k},{tip:d-s.r>v.r*.6})});break;
    default:fx.push({k:'slash',x:h.x,y:h.y-4,a:ang,sd,t:0,l:.28,r:v.r-2,w:(v.m>1.3?11:8)*auSize(true),full:v.c<-.35,c:cols});n=wpFoes(v.r,v.c,s=>wpHit(s,v.m,W,h.dx,h.dy,heavy,kb))}
  if(mod.wave&&(mod.wave==='all'||a.last))wpShoot(W,ang,v.m*mod.wm,{far:105,v:mod.bolt?420:260,pierce:mod.wp-1,kb:40,c:mod.ground?['#fff1cf','#d8a86a','#8a5a34']:cols,look:mod.bolt?'spear':mod.ground?'quake':'wave',o:{brk:0}});
  if(mod.burst&&(mod.on==='all'||a.last)&&a.kind!=='slam')wpBurst(h.x+h.dx*18,h.y+h.dy*14,mod.burst[0],mod.burst[1],W);
  if(n)a.hold=heavy?.08:.045;const f=a.kind==='thrust'||a.kind==='blow'?a.last?120:80:a.kind==='twin'?55:a.kind==='lash'?15:65;h.vx+=h.dx*f;h.vy+=h.dy*f};

/* ---------- the attack button ---------- wpDown when it is pressed, wpUp when it is let go. A bow is drawn while you hold it. */
const WPDRAW={min:.24,half:.32,full:.68};
const wpDown=()=>{if(hero.fly)return;if(/bow|gun/.test(curW().type)){if(hail.stun>0)return;const W=curW();hero.shot=null;hero.draw={t:0,aim:null,gun:wpHoldOf(W),id:W.id};if(hero.draw.gun)wpReady();return}act('strike');atkHeld=true};
/* a gun's shot takes the way it was held and, if the player dragged, his aim */
const wpGunShot=d=>{hero.shot={k:'gun',st:d.gun,id:d.id,aim:d.aim&&{...d.aim},ch:d.gun==='auto'?0:clamp((d.t-.2)/WPHOLD[d.gun].full,0,1)}};
const WPAUTO=.12; // an automatic gun begins after this, so that a drag can take aim before the first shot
const wpUp=cancel=>{atkHeld=false;const d=hero.draw;hero.draw=null;if(!d||cancel)return;if(d.gun){if(d.gun==='auto'&&d.on)return;wpGunShot(d);act('strike');if(hero.act?.shot!==hero.shot&&hero.buf?.n!=='strike')hero.shot=null;return}if(d.t<WPDRAW.half){if(d.aim&&d.t>.12)hero.shot={k:'line',n:1,aim:d.aim};act('strike');return}hero.shot={k:d.aim&&!d.aim.fan?'line':'fan',n:d.t>=WPDRAW.full?5:3,aim:d.aim};act('strike');if(hero.act?.shot==null)hero.shot=null};
const wpGunHold=(d,dt)=>{const h=hero,W=curW(),full=WPHOLD[d.gun].full;if(W.id!==d.id||h.fly||hail.stun>0){h.draw=null;atkHeld=false;return}if(h.act?.n==='roll'){d.t=0;return}
  if(d.gun==='auto'){d.t+=dt;if(d.t>=WPAUTO){d.on=true;atkHeld=true}}else if(!h.act&&wpLeft(W)>0){const was=d.t;d.t+=dt*atkRate();if(was<full+.2&&d.t>=full+.2)fx.push({k:'star',x:h.x+h.dx*13,y:h.y-8+h.dy*9,t:0,l:.25,a:0,c:'#ffe27a'})}else if(!h.act)wpReady();
  if(h.act&&h.act.n!=='strike')return;if(d.aim){h.dx=d.aim.dx;h.dy=d.aim.dy;face(h.dx,h.dy)}else if(!h.act&&d.t>.15){const t=target(gunOf(W).far||WT.gun.far);if(t){const l=hypot(t.x-h.x,t.y-h.y)||1;h.dx=(t.x-h.x)/l;h.dy=(t.y-h.y)/l;face(h.dx,h.dy)}}};
const wpStep=dt=>{const h=hero,W=curW(),d=h.draw;for(const q of wpQ)q.t-=dt;const go=wpQ.filter(q=>q.t<=0);wpQ=wpQ.filter(q=>q.t>0);for(const q of go)q.f();
  if(h.shot?.k==='gun'&&h.buf?.n!=='strike'&&!d)h.shot=null;if(d?.gun)wpGunHold(d,dt);else if(d){if(W.type!=='bow'||h.fly||hail.stun>0)h.draw=null;else if(h.act?.n==='roll')d.t=0;else if(!h.act){const was=d.t;d.t+=dt*atkRate()*(1+(wpMod(W).dw||0))/(wpMod(W).draw||1);const t=d.aim?null:target(WT.bow.far);if(d.aim){h.dx=d.aim.dx;h.dy=d.aim.dy;face(h.dx,h.dy)}else if(t&&d.t>.15){const l=hypot(t.x-h.x,t.y-h.y)||1;h.dx=(t.x-h.x)/l;h.dy=(t.y-h.y)/l;face(h.dx,h.dy)}if(was<WPDRAW.full&&d.t>=WPDRAW.full)fx.push({k:'star',x:h.x+h.dx*10,y:h.y-8+h.dy*8,t:0,l:.25,a:0,c:'#ffe27a'})}}
  if(W.type==='gun'){if(wpLoad&&wpLoad.id!==W.id)wpLoad=null;if(!wpLoad&&(wpLeft(W)<=0||time-wpShotAt>1.7&&wpLeft(W)<gunOf(W).mag&&!h.act))wpReload();if(wpLoad){wpLoad.t+=dt;if(wpLoad.t>=wpLoad.d){wpAmmo[W.id]=gunOf(W).mag;wpLoad=null}}}else wpLoad=null;wpBadge()};
/* the attack button shows the weapon, and a gun's rounds */
const wpBadge=()=>{if(tmL)return;const W=curW(),g=W.type==='gun',s=W.id+(g?wpLoad&&wpLeft(W)<=0?'r':wpLeft(W):'')+G.side,b=$('wpRing');if(b){b.hidden=!wpLoad;if(wpLoad)b.style.setProperty('--p',1-wpLoad.t/wpLoad.d)}if(s===wpShown)return;wpShown=s;$('strikeName').textContent=g?wpLeft(W)>0?wpLeft(W)+' / '+gunOf(W).mag:'Reload':WT[W.type].n;const pic=$('strikePic');if(pic.dataset.w!==W.id){pic.dataset.w=W.id;pic.replaceChildren(wpIcon(W.id,40))}const q=$('swap'),S=ltGet(G.side);q.hidden=!S;if(S&&q.dataset.w!==S.id){q.dataset.w=S.id;q.replaceChildren(wpIcon(S.id,30));q.setAttribute('aria-label','Swap to '+S.name)}};

/* ---------- drawing ----------
   Shapes point right; [x, y] of the grip. L M D metal, light to dark; g G fittings; w W wood or cloth; e E gem or glow. */
const WPART={
 sword:[1,1.5,['...g...........','wWwgLLLLLLLLLL.','.W.gMMMMMMMMMMM','...G...........']],
 broad:[1,2,['...g............','...gLLLLLLLLLL..','wWwgMMeMMMMMMMMM','...gDDDDDDDDDD..','...G............']],
 great:[2,2,['.....g............','.....gLLLLLLLLLLL.','wWwWwgMMeMMMMMMMMM','.....gDDDDDDDDDDD.','.....G............']],
 halberd:[10,3,['.....................LLLL.....','.....................MMMM.....','......................MM.gLL..','wwWwwwwWwwwwWwwwwWwwwgMMMMMMMM','......................DD.gDD..','.......................D......']],
 maul:[2,4,['........LLLLLLL','........gMMMMMg','........gMMMMMg','........gMMeMMg','wWwwWwwwgMeeMMg','........gMMeMDg','........gMMMDDg','........gMMDDDg','........DDDDDDD']],
 rapier:[1,1,['..gg............','wWgMLLLLLLLLLLLL','..gG............']],
 katana:[2,1.5,['.....g..........','wWwWwgLLLLLLLLL.','.....gMMMMMMMMMM','.....G..........']],
 dagger:[1,1.5,['..g......','wWgLLLLL.','..gMMMMMM','..G......']],
 kunai:[1,1,['....LLL..','gwWwMMMMM','....DDD..']],
 axe:[2,4,['.......LLLLLLL','.......MMMMMMM','........MMMMM.','.........MMM..','wWwwWwwwwgegww','..........D...']],
 axe2:[2,3,['.......LLLLLL','.......MMMMMM','........MMMM.','wWwwWwwwgeegw','........MMMM.','.......MMMMMM','.......DDDDDD']],
 hammer:[2,3,['.........LLLLL','.........LMMMD','.........LMMMD','wWwwWwwwwgMMMD','.........MMMMD','.........MMMDD','.........DDDDD']],
 spear:[10,1,['.......................gLLLL..','wwWwwwwWwwwwWwwwwWwwwwgMMMMMMM','.......................gDDDD..']],
 trident:[10,2,['......................gLLLLLL.','......................g.......','wwWwwwwWwwwwWwwwwWwwwwgMMMMMMM','......................g.......','......................GDDDDDD.']],
 staff:[9,3,['..................gg......','.................g..ee....','.................g.eeeE...','wwWwwwwwWwwwwwWwwg.eeeEE..','.................g.eeEE...','.................G..EE....','..................GG......']],
 whip:[2,.5,['gwWwWg','.W.W..']],
 w_flintlock:[1,2.5,['....gLLLLLLL','.wwwMMMMMMMD','wWwwwg......','wW..........']],
 w_musket:[6,2,['......gLLLLLLLLLLLLLL','.wwwwwMMMMMMMMMMMMMMM','wwWwwwwwwwwwwwwW.....','wW....g..............']],
 w_rifle:[6,3,['.......eMMMMe........','......gLLLLLLLLLLLLLL','.wwwwwMMMMMMMMMMMMMMM','wwWwwwwwwwwwwW.......','wW....g..............']],
 w_blaster:[1.5,3,['..LLLLLLLL..','.MMMeEeMMMLe','.MMMMMMMMMDe','.wWg........','.wW.........']],
 w_revolver:[1.5,2.5,['...LLLLLLLL','.wgMeMMMMMD','wWggMM.....','wW.........']],
 w_dbarrel:[5,2,['......gLLLLLLLLLL','.wwwwwMDDDDDDDDDD','wwWwwwMMMMMMMMMMM','wW...g...........']],
 w_pump:[6,2,['......gLLLLLLLLLLLL','.wwwwwMMMMMMMMMMMMM','wwWwwwMMMwwWwwW....','wW....g............']],
 w_smg:[3,2.5,['...LLLLLLLL..','DDDMMMMMMMMLL','D..MMwgMM....','...wW..MD....','...wW..MD....']],
 w_carbine:[6,2.5,['.........ee........','DDD..LLLLLLLLLLL...','DDDDDMMMMMMMMMMLLLL','DD...MwW.MMDDD.....','.....wW...MD.......','...........MD......']],
 w_marksman:[6,3,['......eMMMMMe.........','.......gg.gg..........','.wwwwLLLLLLLLLLLLLLLLL','wwWwwMMMMMMMMMMMMM....','wW...wW.MD............']],
 w_launcher:[5,3,['.....LLLLLLLLLLL','DDD..MMMMMMMMMMe','DDDDDMgMMgMMMMMe','DD...MMMMMMDDDDD','.....wWMMMM.....','.....wW.........']],
 w_gatling:[4,3,['......gLLLLLLLLLLL','.MMMMMgDDDDDDDDDDD','gMMeMMgLLLLLLLLLLL','.MMMMMgDDDDDDDDDDD','.DDDDDgLLLLLLLLLLL','..wW..............']],
 w_railgun:[6,3,['......LLLLLLLLLLLLLLLL','.MMMMMMeMeMeMeMeMMMMe.','MMMMMMMEMEMEMEMEMMMMe.','MDDMMMDDDDDDDDDDDDDDDD','DD...wW...............']],
 bow:[5,8,['..g....','.ww....','..ww...','...ww..','....ww.','....wwW','.....wW','.....gW','.....gG','.....gW','.....wW','....wwW','....ww.','...ww..','..ww...','.ww....','..g....']],
 crossbow:[4,5,['.......g...','........w..','........ww.','.........w.','..wwwMMMMwM','wwWwwLLLLLL','wW.g.MMMMwM','.........w.','........ww.','........w..','.......g...']]};
const WPSHAPE={w_rapier:'rapier',w_masamune:'katana',w_excal:'broad',w_ksword:'broad',w_mythril:'broad',w_kunai:'kunai',w_waraxe:'axe2',w_titanaxe:'axe2',w_ragnarok:'axe2',w_trident:'trident',w_crossbow:'crossbow',w_greatsword:'great',w_tidesaber:'katana',w_needle:'kunai',w_halberd:'halberd',w_quakemaul:'maul',w_warmaul:'maul'};
/* [metal, fittings, wood or grip, gem]; anything missing follows the element or the defaults */
const WPCOL={w_bsword:['#d39a55'],w_isword:['#a9b3bf','#7a6a58'],w_ksword:['#cdd8e6','#e0b048','#3f5fa8','#d9503f'],w_fsword:['#ff8a4a','#e0b048','#5a2a34'],w_mythril:['#8fe0dc','#dfe8f0','#3a5a8a','#4fc3d8'],w_excal:['#f6f0d8','#f4c24a','#3b6fc4','#5fd0ff'],w_rapier:['#dfe6ee','#c9ced8','#5a3a6a'],w_masamune:['#d8f0ea','#3a3444','#8a1f2e'],
 w_haxe:['#a9b3bf'],w_baxe:['#bcc6d2','#8a6a48'],w_taxe:['#e8d060','#7a6a9a'],w_waraxe:['#c2ccd8','#b03a3a','#4a3a34'],w_titanaxe:['#8a9ab0','#e0b048','#5a4a5a','#ff8a4a'],w_ragnarok:['#ff7a3a','#3a2a34','#4a2430','#ffe27a'],
 w_wspear:['#b08a5a','#8a6a48'],w_ispear:['#b4bec9'],w_fspear:['#a8e4f4','#5a8ac0'],w_trident:['#6fc4d8','#e0b048','#2e5a7a'],w_gungnir:['#f4e08a','#8a7ad8','#4a4a6a'],
 w_rdagger:['#b0764a','#7a5a48'],w_sdagger:['#c4ced9'],w_adagger:['#8a7aa8','#3a3444','#2e2a3a'],w_viper:['#8fc85a','#5a7a34','#3a4a34'],w_fang:['#e0546a','#5a2a34','#3a2430'],w_kunai:['#6a6484','#9a94b8','#8a2f3a'],
 w_sbow:[,'#e0c090','#b07a48'],w_lbow:[,'#d8d0c0','#8a5a3a'],w_hunterbow:[,'#7ac25a','#6a7a3a'],w_wbow:[,'#ffffff','#6fc4a4'],w_moonbow:[,'#ffe9a0','#8a8ae0'],w_crossbow:['#b4bec9','#c9a25a','#7a5234'],
 w_ostaff:[,'#8a6a48','#a9763f','#8ac25a'],w_cstaff:[,'#c9ced8','#6a5a8a','#8fdcf4'],w_hrod:[,'#f4c24a','#f0e8d8','#fff0a0'],w_sstaff:[,'#c9a25a','#5a4038','#7ac2a0'],w_archstaff:[,'#e0b048','#3a3a7a','#b08af4'],w_yggdrasil:[,'#8fd06a','#7a5234','#c8ffa0'],w_flamerod:[,'#e0b048','#5a2a2a','#ff8a4a'],
 w_flintlock:['#b4a88f','#e0b048','#8a5230'],w_musket:['#9aa4b0','#c9a25a','#8a5a34'],w_rifle:['#68727f','#b4bec9','#6a4430','#8fdcf4'],w_blaster:['#dfe4ee',,'#3a3a5a','#ffe04a'],w_railgun:['#5f6b85',,'#2e2a3a','#6fe4ff'],
 w_greatsword:['#b8c4d0','#6a5a4a','#4a3a3a','#d9503f'],w_tidesaber:['#8fd0e8','#2f5a8a','#24406a'],w_throwaxe:['#b4bec9','#8a6a48'],w_halberd:['#c2ccd8','#b03a3a'],w_javelin:['#c4ced9','#c9a25a','#b08a5a'],w_needle:['#a8e4f4','#5a8ac0','#3a4a7a'],w_greatbow:[,'#d8d0c0','#5a4034'],w_stormbow:[,'#ffe04a','#5a5a9a'],w_stormrod:[,'#8a8ac0','#3a3a6a','#ffe04a'],w_graverod:[,'#8a7aa8','#2e2a3a','#9a5be0'],
 w_frostwhip:[,'#e8fbff','#6ab8ea'],w_starwhip:[,'#ffffff','#e8c860'],w_warmaul:['#7a8490','#b03a3a'],w_quakemaul:['#a07a50','#e0c090','#4a3a34','#ffb03b'],w_claws:['#c8b49a'],w_cestus:['#9a8a78'],w_frostfist:['#9fdcf0'],w_stormfist:['#8f86c8'],w_dragonfist:['#e0542f'],
 w_revolver:['#aab4c0','#c9a25a','#7a4a30','#59657a'],w_dbarrel:['#8a949f','#c9a25a','#7a4a30'],w_pump:['#5f6976','#b4bec9','#8a5a34'],w_smg:['#59636f',,'#33303f'],w_carbine:['#6a7480',,'#3a3a44','#e0542f'],w_marksman:['#7a8a78','#4a4a52','#8a6a48','#8fdcf4'],w_launcher:['#6f7f5f','#c9a25a','#3a3a34','#ff8a4a'],w_gatling:['#8a949f','#c9a25a','#5a3a2a','#e0b048'],
 w_lwhip:[,,'#8a5a3a'],w_thornwhip:[,'#5a8a3a','#5a8a3a'],w_chainwhip:[,'#c4ced9','#8a94a2'],w_firewhip:[,'#ffb84a','#e0542f'],w_dragonlash:[,'#f4c24a','#a82f3a'],w_knuckle:['#d3a04a'],w_goldfist:['#ffd24a'],
 w_hammer:['#8f99a6'],w_lhammer:['#cfd8e2'],w_fhammer:['#6f7a8a','#c98a43'],w_runehammer:['#7a5a6a','#ff8a4a','#4a3a3a'],w_starhammer:['#8f86d8','#f4c24a','#3a3a6a']};
const wpPal=W=>{const c=[...(WPCOL[W.base]||[])],el=elemOf(W.elem||wpMod(W).el3);if(W.maker)c[1]=LTMAKER[W.maker][1];if(wpMod(W).el3&&el&&!W.elem)c[3]=el.c[1];const m=hrRamp(c[0]||'#c2ccd8'),g=hrRamp(c[1]||'#c98a43'),w=hrRamp(c[2]||'#9a6238'),e=hrRamp(c[3]||(el?el.c[1]:'#b79cff'));return{L:m.H,M:m.B,D:m.S,g:g.L,G:g.S,w:w.B,W:w.S,e:e.H,E:e.B}};
const wpShape=W=>WPART[W.base]||WPART[WPSHAPE[W.base]]||WPART[W.type],wpSpr={};let wpSprN=0;
/* a weapon turned to one of 32 directions, with its outline drawn after the turn so it stays clean */
const wpTurn=(id,ang)=>{const k=mod(round(ang/TAU*32),32),key=id+k;if(wpSpr[key])return wpSpr[key];if(++wpSprN>900){wpSprN=0;for(const q in wpSpr)delete wpSpr[q]}const W=ltGet(id),A=wpShape(W),P=wpPal(W),[gx,gy,R]=A,N=72,H2=36,a=k/32*TAU,c=cos(a),s=sin(a),fl=c<-.01?-1:1,G2=new Array(N*N),[cn,g]=cv(N,N);
  for(let y=-34;y<34;y++)for(let x=-34;x<34;x++){const u=c*x+s*y,v=(-s*x+c*y)*fl,q=R[round(v+gy)]?.[round(u+gx)];if(q&&q!=='.')G2[(y+H2)*N+x+H2]=P[q]}
  for(let y=1;y<N-1;y++)for(let x=1;x<N-1;x++){const i=y*N+x,q=G2[i]||(G2[i-1]||G2[i+1]||G2[i-N]||G2[i+N]?HP.o:0);if(q){g.fillStyle=q;g.fillRect(x,y,1,1)}}return wpSpr[key]=cn};
const wpIcon=(id,px=32)=>{const W=ltGet(id),c=document.createElement('canvas');if(W.type==='fist'){const p=wpPal(W),g=c.getContext('2d');c.width=c.height=16;const f=lgFists[WPSHAPE[W.base]]||['................','....oooooooo....','...oLLoLLoLLoo..','..oLLMoMMoMMoMo.','..oMMMoMMoMMoMo.','..oMMDoMDoMDoDo.','..oMMMMMMMMMMMo.','..oMMMMMMMMMMDo.','...oMMgggggMDo..','...oGggggggGGo..','....oWwwwwWWo...','....oWwwwwWWo...','.....oooooooo...'];f.forEach((r,y)=>[...r].forEach((q,x)=>{if(q!=='.'){g.fillStyle=q==='o'?HP.o:p[q];g.fillRect(x,y+1,1,1)}}))}
  else if(W.type==='whip'){const p=wpPal(W),g=c.getContext('2d'),P=[];c.width=c.height=20;for(let i=0;i<120;i++){const u=i/120,q=2.4-u*TAU*1.75,r=8-u*4.6;P.push([10+cos(q)*r,9+sin(q)*r*.85,i%12<6?p.w:p.g])}for(let i=0;i<7;i++)P.unshift([4.5-i*.45,14.5+i*.55,p.G]);for(const z of[1,0])for(const[x,y,q]of P){g.fillStyle=z?HP.o:q;g.fillRect(round(x)-z,round(y)-z,1+z*2,1+z*2)}}
  else{const s=wpTurn(id,W.type==='gun'||W.type==='bow'&&W.base!=='w_crossbow'?0:/dagger|hammer|axe|bow/.test(W.type)?-TAU/4:-TAU/8),d=s.getContext('2d').getImageData(0,0,72,72).data;let x0=99,y0=99,x1=0,y1=0;for(let i=0;i<5184;i++)if(d[i*4+3]){const x=i%72,y=i/72|0;x0=min(x0,x);x1=max(x1,x);y0=min(y0,y);y1=max(y1,y)}const n=max(16,x1-x0+1,y1-y0+1);c.width=c.height=n;c.getContext('2d').drawImage(s,-x0+(n-(x1-x0+1)>>1),-y0+(n-(y1-y0+1)>>1))}
  c.style.width=c.style.height=px+'px';return c};
/* how it is carried: the angle seen from the front, the back and the side */
const WPCARRY={sword:[-1,-1,.14],axe:[-1.05,-1.05,-.1],hammer:[-1.05,-1.05,-.1],dagger:[-.6,-.6,.1],spear:[-1.45,-1.45,-1.3],staff:[-1.45,-1.45,-1.3],bow:[.1,.1,.1],gun:[-1.15,-1.15,.12],whip:[-.5,-.5,.2]};
const wpPut=(id,x,y,ang)=>{const s=wpTurn(id,ang);ctx.drawImage(s,X(round(x))-36*K,Y(round(y))-36*K,72*K,72*K)};
const wpFist=(x,y,c,W)=>{const p=wpPal(W);dot(x-3,y-3,6,HP.o);dot(x-2,y-2,4,p.M);dot(x-2,y-2,2,p.L)};
const drawWeapon=front=>{const h=hero,a=h.act,W=curW(),ty=W.type;if(a?.n==='roll'||h.leap)return;const st=a&&a.n==='strike'&&a.W?a:null,cast=a&&a.n==='cast',d=h.dir,fl=d===2&&h.flip<0?-1:1,i=d===2?0:1,z=h.z||0,H0=k=>[h.x+hrHand[k][0],h.y+hrHand[k][1]-z],[hx,hy]=H0(i),grip=(x,y)=>dot(x-1,y-1,2,hrRamp(ctMe().skin).B),long=ty==='spear'||ty==='staff';
  if(paWeapon(front,h,W,ty,d,fl,z,H0,grip))return;
  if(ty==='fist'){if(front===(d!==1)){let push=0,ux=0,uy=0;if(st){const t=poseT(st);push=t<.1?-2:t<.2?7:3;ux=h.dx*push;uy=h.dy*push}const k=st&&st.i%2;for(const j of[0,1]){if(d===2&&j===1&&!st)continue;const[x,y]=H0(j);wpFist(x+(j===(k?0:i)?ux:0),y+(j===(k?0:i)?uy:0),0,W)}}return}
  if(!st&&!(h.draw&&(ty==='bow'||ty==='gun'))){let q=cast?(d===2?-1:-1.4):(WPCARRY[ty]||WPCARRY.sword)[d];if(fl<0)q=Math.PI-q;const behind=d===1||d===2&&long&&!cast;if(front===behind)return;const far=d===2&&long&&!cast,[x,y]=far?H0(1):[hx,hy];wpPut(W.id,x,y,q);if(ty==='whip'){const c=wpPal(W);oval(x+fl*2,y+4,3,4,HP.o,3,16);oval(x+fl*2,y+4,3,4,c.w,1,18)}if(ty==='bow')wpString(W,x,y,q,0);if(!behind)grip(x,y);if(ty==='dagger'&&d!==2){const[p,r]=H0(0);wpPut(W.id,p,r,Math.PI-q);if(!behind)grip(p,r)}return}
  const t=st?poseT(st):0,base=atan2(h.dy,h.dx),sd=(d===2?h.flip:1)*(st&&st.i%2?-1:1),thrust=st&&(st.kind==='thrust'||WT[ty].far);let q=t<.1?-1.9-.4*t/.1:t<.22?-2.3+4.2*((t-.1)/.12):1.9,push=0;if(!st||thrust){q=0;push=!st?0:ty==='gun'?(t<.1?0:-4*max(0,1-(t-.1)/.12)):t<.1?-5*t/.1:t<.2?-5+14*((t-.1)/.1):9-9*min(1,(t-.2)/.15)}
  const ang=base+q*sd;if((sin(ang)>.01||abs(sin(ang))<=.01&&d!==1)!==front)return;const far=!!WT[ty].far,c=cos(ang),s=sin(ang),x=(far?h.x+c*(ty==='bow'?11:7):hx)+c*push,y=(far?h.y-8-z+s*5:hy)+s*push*.8;
  if(ty==='whip'){const L=st.mv.r,n=round(L*1.1),k=t<.1?.3:t<.22?.3+.7*(t-.1)/.12:1-min(1,(t-.22)/.12)*.6,p=wpPal(W);for(const[w,col]of[[3,HP.o],[1,0]])for(let j=4;j<n;j++){const u=j/n*k,b=ang-sd*u*.9*(1-k*.4),r=L*u;dot(x+cos(b)*r-w/2,y+sin(b)*r*.8-w/2,w,col||(j%4<2?p.w:p.g))}wpPut(W.id,x,y,ang);grip(x,y);return}
  if(ty==='bow'){const pull=st?(t<.1?1:0):min(1,h.draw.t/WPDRAW.full);wpPut(W.id,x,y,ang);wpString(W,x,y,ang,pull,st?t<.1:true);grip(x,y);return}
  if(ty==='dagger'&&st){const o=st.i%2?1:-1;wpPut(W.id,x-s*3*o,y+c*3*o,ang);const[p,r]=H0(d===2?1:0);wpPut(W.id,p+c*4,r+s*4,base-q*sd*.8);grip(x,y);return}
  if(ty==='gun'&&W.base==='w_railgun'&&t<.1){dot(x+c*17-2,y+s*17-2,4,'#ffffff');if(random()<.5)parts.push({x:x+c*17+random()*8-4,y:y+s*17,z:random()*6,vx:-c*20,vy:-s*20,vz:0,g:0,t:0,l:.2,c:'#6fe4ff',s:1})}
  wpPut(W.id,x,y,ang);grip(x,y)};
/* a bow's string and the arrow on it */
const wpString=(W,x,y,a,pull,arrow)=>{const c=cos(a),s=sin(a),cross=W.base==='w_crossbow',half=cross?5:8,back=cross?3:-3,tx=k=>[x+c*back-s*half*k,y+s*back+c*half*k],px=x+c*(back-pull*6),py=y+s*(back-pull*6);for(const k of[-1,1]){const[u,v]=tx(k);line(u,v,px,py,1,'#fff6e0')}if(arrow){const p=wpPal(W);line(px,py,px+c*15,py+s*15,3,HP.o);line(px,py,px+c*14,py+s*14,1,'#d99a5e');dot(px+c*14-1,py+s*14-1,2,W.elem?wpCols(W)[1]:'#f4fbff')}};
const drawBolt=b=>{const y=b.y-b.z,c=b.dx,s=b.dy,L=(p,q,w,col)=>line(b.x+c*p,y+s*p,b.x+c*q,y+s*q,w,col);shade(SH.s,b.x,b.y,.16);
  switch(b.str){
    case'bow':L(-9,5,3,HP.o);L(-8,3,1,'#d99a5e');dot(b.x+c*4-1,y+s*4-1,2,b.c[0]);dot(b.x-c*8-1,y-s*8-1,2,b.c[1]);break;
    case'javelin':L(-13,9,3,HP.o);L(-12,5,1,'#a9763f');L(5,9,1,'#f4fbff');break;
    case'axe':{const a=b.t*22;for(const[w,q,r]of[[3,HP.o,0],[1,'#a9763f',0]])line(b.x-cos(a)*5,y-sin(a)*5,b.x+cos(a)*5,y+sin(a)*5,w,q);const x=b.x+cos(a)*5,z=y+sin(a)*5;dot(x-3,z-3,6,HP.o);dot(x-2,z-2,4,'#c8d3dc');dot(x-2,z-2,2,'#f4fbff');break}
    case'boom':{const a=b.t*20;for(const[w,q]of[[4,HP.o],[2,'#c87a4a']])for(const k of[0,1.9])line(b.x,y,b.x+cos(a+k)*7,y+sin(a+k)*7,w,q);break}
    case'shell':dot(b.x-3,y-3,6,HP.o);dot(b.x-2,y-2,4,'#59657a');dot(b.x-2,y-2,2,b.c[1]);break;
    case'pellet':L(-6,0,1,b.c[1]);dot(b.x-1,y-1,2,'#ffffff');break;
    case'spear':L(-16,10,4,b.c[2]);L(-14,9,2,b.c[1]);L(0,10,1,b.c[0]);break;
    case'kunai':L(-5,5,3,HP.o);L(-4,4,1,b.c[1]);dot(b.x+c*4-1,y+s*4-1,2,'#ffffff');break;
    case'staff':for(const[r,q]of[[5,2],[4,1],[2,0]])for(let j=-r;j<=r;j++){const w=round(sqrt(r*r-j*j)*.95);ctx.fillStyle=b.c[q];ctx.fillRect(X(round(b.x)-w),Y(round(y)+j),(w*2+1)*K,K)}break;
    case'wave':for(const[r,w,q]of[[10,4,2],[9,3,1],[8,1,0]])for(let k=-9;k<=9;k++){const a=k*.13;dot(b.x+cos(atan2(s,c)+a)*r-w/2,y+sin(atan2(s,c)+a)*r*1.05-w/2,w,b.c[q])}break;
    case'quake':for(let k=0;k<4;k++){const r=k*5,h=9-k*2+random()*3;for(let j=0;j<h;j++)dot(b.x-c*r-2+j*.15,b.y-s*r-j,max(1,4-(j>>1)),b.c[j<3?2:j<6?1:0])}break;
    case'rail':L(-46,0,4,b.c[2]);L(-46,2,2,b.c[1]);L(-40,2,1,'#ffffff');break;
    case'beam':L(-9,0,3,b.c[1]);L(-8,0,1,'#ffffff');break;
    default:L(-16,0,2,b.c[1]);dot(b.x-2,y-2,4,'#ffffff')}};
/* where the arrows will go while the bow is drawn */
/* a dot of an aim line, with a dark edge so that it shows on sand and snow as well */
const wpDot=(x,y,s,c)=>{dot(x-1,y-1,s+2,'#231c3a');dot(x,y,s,c)};
/* where a held gun will shoot: a line, the spread of its pellets, or the spot of its blast. The colour turns when it is ready */
const wpGunAim=d=>{const h=hero,W=curW(),q=gunOf(W),mod=wpMod(W),ch=d.gun==='auto'?1:clamp((d.t-.2)/WPHOLD[d.gun].full,0,1),a=atan2(h.dy,h.dx),c=d.gun!=='auto'&&ch>=1?'#ffe27a':'#fff6e0',tight=d.gun==='choke'?ch:0,up=d.gun==='charge'?ch:0;let R=((q.far||WT.gun.far)*(1+.2*up+.45*tight)+(mod.far||0))*(1+(mod.rng||0));if(d.gun!=='auto'&&d.t<.2&&!d.aim||wpLeft(W)<=0)return;ctx.globalAlpha=d.aim?.95:.6;
  if(q.boom){if(d.aim)R*=max(.25,d.aim.mag);else{const t=target(R);if(t)R=min(R,hypot(t.x-h.x,t.y-h.y))}for(let r=16;r<R;r+=11)wpDot(h.x+cos(a)*r-1,h.y+sin(a)*r-1,2,c);const r=q.boom[0]*(1+.25*up);oval(h.x+cos(a)*R,h.y+sin(a)*R,r,r/1.3,'#231c3a',3,round(r*2.4),0,3);oval(h.x+cos(a)*R,h.y+sin(a)*R,r,r/1.3,c,1,round(r*4),0,3)}
  else if(q.pel){const s=q.sp*(1-.72*tight)/2;for(const k of[-1,1])for(let r=14;r<R;r+=10)wpDot(h.x+cos(a+s*k)*r-1,h.y+sin(a+s*k)*r-1,2,c);for(let b=-s;b<=s;b+=4/R)wpDot(h.x+cos(a+b)*R-1,h.y+sin(a+b)*R-1,1,c)}
  else for(let r=16;r<R;r+=10)wpDot(h.x+cos(a)*r-1,h.y+sin(a)*r-1,up>=1&&r%20<10?3:2,c);ctx.globalAlpha=1};
const drawBowAim=()=>{const d=hero.draw;if(d?.gun){wpGunAim(d);return}if(!d||d.t<WPDRAW.min||hero.act)return;const h=hero,a=atan2(h.dy,h.dx),full=d.t>=WPDRAW.full,n=(full?5:3)+(wpMod(curW()).fan||0),c=full?'#ffe27a':'#fff6e0',R=WT.bow.far+(wpMod(curW()).far||0);ctx.globalAlpha=.8;if(d.aim&&!d.aim.fan)for(let r=16;r<R+30;r+=7)wpDot(h.x+cos(a)*r-1,h.y+sin(a)*r-1,r%14<7?3:2,c);else for(let i=0;i<n;i++){const b=a+(i-(n-1)/2)*.17;for(let r=18;r<R*.8;r+=9)wpDot(h.x+cos(b)*r-1,h.y+sin(b)*r-1,2,c)}ctx.globalAlpha=1};
