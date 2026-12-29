'use strict';
/* Party monsters that can be hurt, and the powers of game/powers.js on the hero's side (the owner's wish, 28 Dec 2026). Names start with tp.
   A party monster has health (o.hp of o.mhp). Enemies choose between it and the hero (tpPrey). At 0 it faints into its card and comes back after a
   while. tpPals are helpers a party monster has called, and its false shapes: they fight, have health, and leave when the fight is over. */
let tpPals=[];const tpKeep={}; // tpKeep: health left, by card, as a share, so that rebuilding the party does not heal it
const TPHP=[0,.75,.9,1.05,1.25,1.45],TPOUT=14;
const tpFull=id=>{const c=slCard(id),l=min(c.lv,slMax()),m=MONS[id];return round(100*(1+.14*(l-1))*TPHP[m.tier]*(1+c.rank*.05)*(c.st===1?1:c.st===2?1.25:1.5))};
const tpInit=o=>{o.mhp=tpFull(o.id);const k=tpKeep[o.id]??1;o.hp=max(1,round(o.mhp*k));o.out=k<=0?TPOUT*.6:0};
const tpLive=o=>o.hp>0&&!(o.out>0);
const tpAll=()=>[...mates.filter(o=>o.m&&tpLive(o)),...tpPals];
/* rest, a new level or a town heals everyone */
const tpRest=()=>{for(const k in tpKeep)delete tpKeep[k];for(const o of mates)if(o.m){o.mhp=tpFull(o.id);o.hp=o.mhp;o.out=0}};
const tpHeal=(k,only)=>{for(const o of only?[only]:mates)if(o.m&&tpLive(o)&&o.hp<o.mhp){const n=min(o.mhp-o.hp,round(o.mhp*k));if(n<1)continue;o.hp+=n;fx.push({k:'num',x:o.x,y:o.y-22,t:0,l:.8,n:'+'+n,c:'#a8f0a0'})}};
const tpTop=o=>(o.ev?o.ev.bh*o.m.z:dpH(o.m))*(o.big||1);

/* ---------- whom an enemy goes for ----------  the hero, or a party monster that fights it or stands in the way */
const tpPrey=s=>{const wr=s.rival&&wwRival(s);if(wr)return wr;const vq=nlPrey(s);if(vq)return vq;{const p=ntPrey(s);if(p)return p}const p=s.prey;if(time<(s.preyAt||0)&&(!p||p!==hero&&(mates.includes(p)||tpPals.includes(p))&&tpLive(p)))return p||hero;
  s.preyAt=time+1.5+random();s.prey=null;if(!s.mad||hero.fly||hero.boat)return hero;const l=tpAll().map(o=>[hypot(o.x-s.x,o.y-s.y),o]).filter(q=>q[0]<130).sort((a,b)=>a[0]-b[0]);if(!l.length)return hero;
  const t=l.find(q=>q[1].tauntT>0||q[1].fake);if(t&&random()<.85)return s.prey=t[1];
  const by=time-(s.byAt??-9)<3&&l.find(q=>q[1]===s.byT),near=l[0][0]<hypot(hero.x-s.x,hero.y-s.y);if(by&&random()<.5)return s.prey=by[1];if(near&&random()<.35)return s.prey=l[0][1];return hero};
const tpBlow=(s,T,mul0,q,mul=mul0*wwMul(s,T))=>wwIs(T)?wwHurt(T,s,mul):T.net?ntBlow(s,T,mul,q):T===hero?hitHero(s,mul,q):T.vil?nlHurt(T,s,mul):tpHurt(T,s,mul,q);
const tpHurt=(o,s,mul=1)=>{s=s.foe||s;if(!tpLive(o)||s.fake||o.dash||o.leap||time<(o.safe||0))return;o.safe=time+.45;o.hurtAt=time;if(o.fake){tpBye(o);return}
  const lv=o.pal?LV:min(slCard(o.id).lv,slMax()),gap=s.lv-lv,n=max(1,round((1+growth(s.lv)*.25)*s.m.atk*(1+.14*(s.lv-1))*(.85+random()*.3)*mul*(isBoss(s.m)?BOSS.dmg*.75:s.m.tier>3?.78:1)*(gap>0?min(3,1+.05*gap):max(.4,1+.03*gap))*(s.up?.atk>0?1.3:1)*pwMight(s)*(o.shellT>0?.2:1)/(1+.06*o.m.tier)));
  o.hp-=n;o.flT=.16;{const x=o.x-s.x,y=o.y-s.y,l=hypot(x,y)||1;bvHit(o.x,o.y,x/l,y/l,n/o.mhp,bvOf(o.m))}fx.push({k:'num',x:o.x+random()*8-4,y:o.y-14,t:0,l:.6,n,c:'#ffb48a'});puff(o.x,o.y-6,6,'#fff1cf',36,24);if(o.spike&&o.shellT>0&&s.hp>0&&hypot(s.x-o.x,s.y-o.y)<s.r+34)strikeFoe(s,tmPow(o)*.6,tmEl(o),0,0,tmCols(tmEl(o)),false,{ally:true});if(o.hp<=0)tpFaint(o)};
const tpBye=o=>{o.hp=0;tpPals=tpPals.filter(q=>q!==o);puff(o.x,o.y-6,10,'#cdeec8',36,36)};
const tpFaint=o=>{const has=k=>!o.pal&&(PW[o.id]||[]).find(p=>p[0]===k),r=has('rise')||has('vessel')||has('half');
  if(r&&time>(o.riseAt||0)){o.riseAt=time+60;o.hp=round(o.mhp*.4);o.safe=time+1;fx.push({k:'column',x:o.x,y:o.y,t:0,l:.7,c:['#ffffff','#ffd25e']},{k:'num',x:o.x,y:o.y-tpTop(o)-10,t:0,l:1.2,n:r[1],c:'#ffe0a8'});return}
  if(has('fuse')){boom(o.x,o.y,40,foeCols({el:'fire'}),false);tmArea(o,o.x,o.y,40,tmPow(o)*3,'fire',null,true)}
  if(o.pal){tpBye(o);return}o.hp=0;o.out=TPOUT;o.wind=o.dash=o.leap=o.volley=o.singA=null;o.lift=0;tpKeep[o.id]=0;tpPals.filter(q=>q.own===o).forEach(tpBye);puff(o.x,o.y-8,20,'#d9d0ff',50,60);fx.push({k:'column',x:o.x,y:o.y,t:0,l:.5,c:['#ffffff','#d9d0ff']},{k:'num',x:o.x,y:o.y-20,t:0,l:1.1,n:'Fainted',c:'#d9d0ff'});if(tmL?.o===o)tmEnd('The Soul Link breaks.')};
/* marked ground and shots strike them too */
const tpZone=(z,k=1)=>{if(z.fn)return;nlZone(z,k);for(const o of tpAll())if(hypot(z.x-o.x,(z.y-o.y)*1.45)<z.r+3)tpHurt(o,z.s,z.mul*k,z.q)};
const tpShot=q=>{if(nlShot(q))return true;for(const o of tpAll())if(hypot(q.x-o.x,(q.y-o.y)*1.2)<8){tpHurt(o,{...q.sh,foe:q.sh},q.mul,q.q);puff(q.x,q.y-q.z,6,q.c[1],36,10);return true}return false};

/* ---------- powers on the hero's side ---------- */
const TPICON={call:'buff',rain:'spot',patch:'field',sing:'nova',gaze:'fan',shell:'buff',mirror:'buff',mend:'heal',burrow:'leap',blink:'dash',lost:'nova',eclipse:'nova',decoy:'buff',giant:'buff',riddle:'spot',doom:'spot'};
const tpMemo={},tpSkills=id=>tpMemo[id]??=(()=>{const L=FOESK[id]||[],p=(PW[id]||[]).find(p=>PWK[p[0]]);if(!p)return L.slice(0,3);const l=L.filter(q=>q.name!==p[1]);return[...(l.length>2?[l[0],l[l.length-1]]:l),{name:p[1],form:'power',pw:p,el:p[2].el||'',pow:1,st:'',ch:0}]})();
const tpMine=(o,fake)=>tpPals.filter(q=>q.own===o&&!!q.fake===!!fake);
const tpCan=(o,q)=>{const[k,,a]=q.pw;return k==='call'?tpMine(o).length<min(3,a.max):k==='mend'?G.hp<maxHp()*.75||mates.some(m=>m.m&&tpLive(m)&&m.hp<m.mhp*.6):k==='decoy'?!tpMine(o,true).length:k==='shell'||k==='mirror'?!(o.tauntT>0):k==='giant'?!(o.giantT>0):true};
const tpAdd=(o,m,x,y,hp,pow,life,fake)=>{const q=actor({id:m.id,k:'c',m,st:1,x,y,pal:1,own:o,pow,hp,mhp:hp,life,fake,cd:.6+random(),skcd:1e9,sq:0,mode:m.fly?3:1});if(fake){q.ev=o.ev;q.shiny=o.shiny}tpPals.push(q);puff(x,y,10,'#cdeec8',30,40);fx.push({k:'ringfx',x,y,t:0,l:.35,c:'#a8f0a0'});return q};
const tpPower=(o,pw,f,p,el,ang)=>{const[k,,a]=pw,c=tmCols(el),ok=f&&f.hp>0&&!f.gone,x=ok?f.x:o.x+cos(ang)*60,y=ok?f.y:o.y+sin(ang)*60,near=r=>foes.filter(q=>q.hp>0&&!q.gone&&!q.prop&&hypot(q.x-o.x,q.y-o.y)<r+q.r),heavy=q=>q.m.tier>4||isBoss(q.m),q0={st:'',ch:0};
  switch(k){
    case'call':{const n=min(a.n,min(3,a.max)-tpMine(o).length);for(let i=0;i<n;i++){const m=MONS[pickFrom(a.who)],s=pwSpot(o.x,o.y,14,40);if(s)tpAdd(o,m,s[0],s[1],round(tpFull(o.id)*.22),tmPow(o)*.3,22)}break}
    case'decoy':for(let i=0;i<a.n;i++){const s=pwSpot(x,y,22,54);if(s)tpAdd(o,o.m,s[0],s[1],1,0,8,true)}for(const q of near(150))q.preyAt=0;break;
    case'gaze':for(const q of near(115)){tmHit(o,q,p*.5,el,null,false);if(q.hp>0)ail(q,a.st||'stun',1,a.st?4:heavy(q)?.8:1.8)}fx.push({k:'ringfx',x:o.x,y:o.y-10,t:0,l:.5,c:'#ffe27a'});break;
    case'sing':o.singA={t:a.l*.8,a,p};break;
    case'lost':for(const q of near(110))ail(q,heavy(q)?'blind':'charm',1,heavy(q)?3:2.6);fx.push({k:'ringfx',x:o.x,y:o.y,t:0,l:.5,c:'#bdf5d3'});break;
    case'rain':for(let i=0;i<a.n;i++){const l=near(150),g=l.length?l[i%l.length]:null;tmZ.push({o,x:g?g.x:x,y:g?g.y:y,fol:g,r:a.r,t:-i*a.gap,l:.3,p:p*.42,el,q:q0,c})}break;
    case'burrow':puff(o.x,o.y,16,'#d8b878',50,60);o.leap={t:0,l:.55,x0:o.x,y0:o.y,x1:x,y1:y,p:p*1.25,el,q:q0,r:30,dig:1};break;
    case'blink':puff(o.x,o.y-8,14,'#cbbfe0',40,40);if(ok){const s=pwSpot(f.x,f.y,f.r+8,f.r+14,0,4);if(s){o.x=s[0];o.y=s[1];o.flip=f.x<o.x?-1:1}tmHit(o,f,p*1.25,el,a.st?{st:a.st,ch:.8}:null,true)}puff(o.x,o.y-8,14,'#cbbfe0',40,40);break;
    case'patch':if(a.eff==='sleep'){for(const q of foes)if(q.hp>0&&!q.gone&&!q.prop&&hypot(q.x-x,(q.y-y)*1.35)<44+q.r&&random()<.75)ail(q,'sleep',1,heavy(q)?1.5:3.5);puff(x,y,26,'#c9b8ff',60,40)}else for(let i=0;i<min(3,a.n);i++){const b=i/3*TAU,r=i?22:0;tmZ.push({o,x:x+cos(b)*r,y:y+sin(b)*r*.75,r:a.r+4,t:0,l:4,p:p*(a.eff==='burn'?.16:.1),el:a.eff==='burn'?'fire':el,q:{st:a.eff,ch:.5},c:a.eff==='burn'?foeCols({el:'fire'}):c,next:.3})}break;
    case'eclipse':for(const q of near(150))ail(q,'blind',1,5);o.up=9;fx.push({k:'ringfx',x:o.x,y:o.y,t:0,l:.6,c:'#8a74e8'});break;
    case'riddle':if(ok){fx.push({k:'column',x:f.x,y:f.y,t:0,l:.5,c:['#ffffff','#ffe27a']});if(random()<.5)chipShield(f,maxShield(f.m)*.4);tmHit(o,f,p*1.4,'light',null,true)}break;
    case'doom':if(ok){f.mark=max(f.mark||0,5);tmZ.push({o,x,y,fol:f,r:16,t:-4,l:.4,p:p*2.6,el:'dark',q:q0,c:tmCols('dark')})}break;
    case'shell':case'mirror':o.shellT=4.5;o.tauntT=4.5;o.spike=!!a.sp||k==='mirror';for(const q of near(120))q.preyAt=0;break;
    case'giant':o.giantT=9;puff(o.x,o.y,20,'#a8dc4e',50,60);break;
    case'mend':{const n=round(maxHp()*.1);G.hp=min(maxHp(),G.hp+n);fx.push({k:'num',x:hero.x,y:hero.y-26,t:0,l:1,n:'+'+n,c:'#a8f0a0'});tpHeal(.2);puff(o.x,o.y,18,'#a8f0a0',40,60)}}};
const tpMight=o=>o.pal?1:1+(o.giantT>0?.5:0)+.06*(o.grown||0);
/* what a landed blow gives the monster that struck it */
const tpAfter=(o,f)=>{f.byT=o;f.byAt=time;if(o.pal)return;for(const[k]of PW[o.id]||[]){if(k==='drain')tpHeal(.035,o);else if((k==='steal'||k==='gold')&&random()<.14){const n=round(2+f.lv*(.4+random()*.5));G.lum+=n;fx.push({k:'num',x:f.x+10,y:f.y-8,t:0,l:.8,n:'+'+n,c:'#ffd25e'})}else if(k==='grow'&&(o.ate=(o.ate||0)+1)%4===0)o.grown=min(5,(o.grown||0)+1)}};
const tpStep=dt=>{const war=foes.some(f=>f.mad&&f.hp>0&&!f.gone&&hypot(f.x-hero.x,f.y-hero.y)<200);
  for(const o of[...mates,...tpPals]){if(!o.m)continue;o.flT=max(0,(o.flT||0)-dt);for(const k of['shellT','tauntT','giantT'])o[k]=max(0,(o[k]||0)-dt);{const w=1+(o.giantT>0?.35:0)+.05*(o.grown||0);if(w!==1||o.big)o.big=(o.big||1)+(w-(o.big||1))*ease(6,dt)}
    if(o.pal){o.life-=dt;o.calm=war?0:(o.calm||0)+dt;if(o.own===hero?!dn:o.life<=0||o.calm>3||!mates.includes(o.own)||!tpLive(o.own)||hero.fly||hero.boat)tpBye(o);continue}
    if(o.out>0){o.out-=dt*(war?1:3);o.x=hero.x;o.y=hero.y;if(o.out<=0){o.out=0;o.hp=round(o.mhp*.5);o.safe=time+1;o.cd=1;o.skcd=2;puff(o.x,o.y-8,18,'#d9d0ff',50,60);fx.push({k:'ringfx',x:o.x,y:o.y,t:0,l:.4,c:'#d9d0ff'})}else continue}
    if(!war)o.grown=0;const re=(PW[o.id]||[]).some(p=>p[0]==='regrow');if(o.hp<o.mhp&&(re||time-(o.hurtAt??-9)>4))o.hp=min(o.mhp,o.hp+o.mhp*dt*(time-(o.hurtAt??-9)>4?.05:.012));tpKeep[o.id]=o.hp/o.mhp;
    if(o.singA){const s=o.singA;s.t-=dt;for(const f of foes)if(f.hp>0&&!f.gone&&!f.prop&&!isBoss(f.m)&&f.m.tier<5){const x=o.x-f.x,y=o.y-f.y,d=hypot(x,y)||1;if(d<130&&(s.a.f<0||d>f.r+14))tryMove(f,x/d*s.a.f*dt,y/d*s.a.f*dt,4)}if(s.t<=0){o.singA=null;tmArea(o,o.x,o.y,s.a.f<0?70:44,s.p*.95,tmEl(o),null,true);fx.push({k:'ringfx',x:o.x,y:o.y,t:0,l:.4,c:s.a.c})}}}
  tpPals.slice().forEach((o,i)=>{if(tpPals.includes(o)&&!tmMate(o,i+1,dt)){o.vx=o.vy=0;o.moving=false}})};

/* ---------- life bars ---------- */
const tpBar=(x,y,w,q,c)=>{ctx.fillStyle='#231c3a';ctx.fillRect(X(x-w/2-1),Y(y-3),(w+2)*K,4*K);ctx.fillStyle=c;ctx.fillRect(X(x-w/2),Y(y-2),max(1,round(w*clamp(q,0,1)))*K,2*K)};
const tpBars=()=>{if(hero.fly||hero.boat)return;const war=foes.some(f=>f.mad&&f.hp>0&&!f.gone);for(const o of[...mates,...tpPals]){if(!o.m||!tpLive(o)||smHid(o)||!(war||o.hp<o.mhp))continue;const y=o.y-(o.lift||0)-(o.m.fly?6:0)-tpTop(o)-3,q=o.hp/o.mhp;tpBar(o.x,y,o.pal?14:22,o.fake?1:q,q<.35?'#ffc14d':'#6fdc7a');
    if(o.shellT>0){const w=max(8,dpW(o.m)*.5);oval(o.x,o.y-tpTop(o)*.45,w,tpTop(o)*.62,o.spike?'#ffb0a0':'#bfe8ff',1,round(w*5),0,o.spike?0:5)}
    if(o.singA)for(let i=0;i<8;i++){const u=(time*.8+i/8)%1,r=(o.singA.a.f<0?u:1-u)*52+8,a=i/8*TAU+time;ctx.globalAlpha=.8;dot(o.x+cos(a)*r-1,o.y+sin(a)*r*.7-6,2,i%2?o.singA.a.c:'#ffffff');ctx.globalAlpha=1}}};
