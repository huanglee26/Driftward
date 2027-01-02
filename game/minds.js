'use strict';
/* Minds: better judgement for everybody the computer moves (the owner, 2 Jan 2027: "I want it to have better npc AI"). Names start with mi.
   Tempers (temper.js) say what somebody is like; this file says how well he thinks. Enemies call their pack, come from several sides, walk round
   walls, aim ahead of who runs, and choose the attack that fits. Companions choose the skill that fits. Recruits have a part of their own.
   Townsfolk fetch a guard, keep their places, sit together in the evening, chat, greet friends and cheer. Nothing on the screen explains it.
   Asked from: foeStep, mateStep, felled (rpg.js), pickMove, releaseMove (combat.js), foeCast, foeRelease (skills.js), tmMate (tamer.js), nlStep, nlNext (lives.js).
   Bosses and arena opponents are left out on purpose: their fights were measured (bossbench.py, arena.js). */

/* ---------- enemies: how clever ---------- 0 for the smallest, 1 for the greatest; gentler while the hero is young */
const miSharp=s=>!s.m||isBoss(s.m)||s.ar||s.arp?0:clamp((s.m.tier-1)*.25,0,1)*(.4+.6*min(1,LV/15));
/* where somebody will be in t seconds, as far as this one can guess. Never more than 26 pixels ahead: turning round still saves you */
const miAhead=(s,T,t)=>{const k=miSharp(s);if(!k||T===hero&&hero.act?.n==='roll'||random()>.3+.5*k)return{x:T.x,y:T.y};let x=(T.vx||0)*t*.75*k,y=(T.vy||0)*t*.75*k;const l=hypot(x,y);if(l>26){x*=26/l;y*=26/l}return{x:T.x+x,y:T.y+y}};
/* the angle of a shot that flies at v */
const miAim=(s,dx,dy,d,v)=>{const T=tpPrey(s),p=miAhead(s,T,d/v);return atan2(dy+p.y-T.y,dx+p.x-T.x)};
/* who of the hero's side stands within r of a point */
const miSide=(x,y,r)=>{let n=!hero.fly&&hypot(hero.x-x,hero.y-y)<r?1:0;for(const o of tpAll())if(hypot(o.x-x,o.y-y)<r)n++;for(const o of folk)if(nlLive(o)&&hypot(o.x-x,o.y-y)<r)n++;return n};
const miDraw=(l,w)=>{let t=0;const W=l.map(q=>t+=max(.02,w(q)));const r=random()*t;return l[max(0,W.findIndex(v=>v>r))]};
/* which attack: not the same again, wide ones into a crowd, long ones from afar, heavy ones at who stands still. l: names of moves, or skills */
const miPick=(s,T,l,d)=>{if(l.length<2||isBoss(s.m)||s.ar||s.arp)return pickFrom(l);const k=miSharp(s),near=miSide(s.x,s.y,s.r+34),there=miSide(T.x,T.y,34),idle=hypot(T.vx||0,T.vy||0)<12||T===hero&&hero.act?.n==='cast',low=s.hp/s.mhp;
  const c=miDraw(l,q=>{const f=q.form||q;let w=1;if(f==='nova')w=near>1?.6+near*.7:.7;else if(/^(slam|quake|spit|spot|field)$/.test(f))w=(there>1?.5+there*.5:1)*(idle?1.5:.8);else if(/^(line|breath|fan)$/.test(f))w=idle?1.5:.9;else if(/^(charge|rush|orb|bolt|volley|barrage)$/.test(f))w=d>58?1.5:.8;else if(f==='self')w=q.self==='heal'?low<.35?4:1.6:low<.3?.3:1.1;return(1+(w-1)*(.3+.7*k))*(s.miLast===(q.name||q)?.4:1)});s.miLast=c.name||c;return c};

/* ---------- enemies: the way ---------- [dx,dy] turned: round what stands in the way, and apart from others who go for the same one */
const miWay=(s,dt,T,dx,dy,d,reach)=>{if(isBoss(s.m))return[dx,dy];s.miW=(s.miW??random()*.15)-dt;
  if(s.miW<=0){s.miW=.15;s.miT=T;let t=0;if(!RANGED.test(s.m.shape)&&!s.rival&&d<170){const a=atan2(-dy,-dx);let b=9;for(const f of foes){if(f===s||f.miT!==T||!f.mad||f.hp<=0||f.gone||f.rival)continue;let q=atan2(f.y-T.y,f.x-T.x)-a;if(hypot(f.x-T.x,f.y-T.y)>130)continue;q=atan2(sin(q),cos(q))||(foes.indexOf(f)>foes.indexOf(s)?.01:-.01);if(abs(q)<abs(b))b=q}if(abs(b)<1)t=(b>0?1:-1)*.85*(1-abs(b))*clamp((d-reach)/24+.35,0,1)}s.miGo=t;
    /* a wall ahead: the side chosen first is kept for a while, or it would turn to and fro */
    if(s.mode!==3&&d>reach+4){const A=atan2(dy,dx)+(s.miR||0),w=min(7,s.r*.6),no=q=>blocked(s.x+cos(A+q)*13,s.y+sin(A+q)*13,w,s.mode);if(time>(s.miST||0)&&!no(0))s.miO=0;else{const g=s.miS||(random()<.5?-1:1);let o=null;for(const q of[.6,1.2,1.8,2.4])if(!no(q*g)){o=q*g;break}if(o===null||abs(o)>2)for(const q of[.6,1.2,1.8])if(!no(-q*g)){o=-q*g;break}if(no(0)){s.miS=o===null?-g:Math.sign(o);s.miST=time+.5}s.miO=no(0)?o??0:(s.miO||0)*.5}if(!s.miO&&time>(s.miST||0)+1)s.miS=0}else s.miO=0}
  s.miR=(s.miR||0)+((s.miGo||0)-(s.miR||0))*ease(6,dt);const a=s.miR+(s.miO||0);if(abs(a)<.02)return[dx,dy];const c=cos(a),i=sin(a);return[dx*c-dy*i,dy*c+dx*i]};

/* ---------- enemies: the pack ---------- who is attacked calls its kin, once; badly hurt and running it calls again. One comes, from Lv 15 on two */
const miKin=s=>foes.filter(f=>f!==s&&f.hp>0&&!f.gone&&!f.mir&&!f.fake&&!f.prop&&!f.mad&&!f.rival&&!f.miWake&&!(f.eatT>0)&&!wwDuty(f)&&!isBoss(f.m)&&!boShy(f)&&f.lv<=LV+6&&(f.mode===2)===(s.mode===2)&&!/shy|calm/.test(wwTemper(f.m))&&wwKin(f.m,s.m)&&hypot(f.x-s.x,f.y-s.y)<125);
/* what it cries: one sees who called, and why the others come */
const miCry=m=>/wolf|hound|shuck|whelp|gevaudan|garou|bulgae|cadejo/.test(m.id)?'Howl!':m.shape==='humanoid'?pickFrom(['To me!','Over here!','Get them!']):'Screech!';
const miThink=(s,dt)=>{if(s.miWake){if(time<s.miWake)return;s.miWake=0;s.miCalled=1;if(!s.rival&&!boShy(s)&&!hero.fly&&hypot(hero.x-s.x,hero.y-s.y)<230)s.mad=true;return}
  if(!s.mad||!s.mine||dn||LV<5||s.mir||s.fake||s.prop||wwDuty(s)||isBoss(s.m)||/shy|calm/.test(wwTemper(s.m)))return;if(s.fled&&!s.miCry){s.miCry=1;s.miCalled=0;s.miAt=0}if(s.miCalled||s.wind>0||stopped(s)||s.broke>0)return;s.miAt||=time+.6+random()*.8;if(time<s.miAt)return;s.miCalled=1;/* one cry for the whole pack */for(const f of foes)if(f!==s&&!f.fled&&wwKin(f.m,s.m)&&hypot(f.x-s.x,f.y-s.y)<200)f.miCalled=1;
  const l=miKin(s).sort((a,b)=>hypot(a.x-s.x,a.y-s.y)-hypot(b.x-s.x,b.y-s.y)).slice(0,LV<15?1:2);if(!l.length)return;l.forEach((f,i)=>{f.miWake=time+.35+i*.4+random()*.3});fx.push({k:'ringfx',x:s.x,y:s.y,t:0,l:.5,c:'#ffb49a'},{k:'num',x:s.x,y:s.y-dpH(s.m)-10,t:0,l:1.1,n:miCry(s.m),c:'#ffe0c0'});for(const f of l)fx.push({k:'num',x:f.x,y:f.y-dpH(f.m)-8,t:0,l:.9,n:'!',c:'#ff9f7a'})};

/* ---------- party monsters: which skill ---------- */
const miWar=(x,y,r)=>foes.reduce((n,f)=>n+(f.hp>0&&!f.gone&&!f.prop&&f.mad&&hypot(f.x-x,f.y-y)<r+f.r*.6),0);
const miSkill=(o,l,f)=>{if(l.length<2){o.miLast=l[0];return l[0]}const at=miWar(f.x,f.y,34),by=miWar(o.x,o.y,44),low=G.hp/maxHp();let b=null,bs=-1;
  for(const q of l){const el=q.el||tmEl(o),g=q.form;let w=1.2;if(g==='self')w=q.self==='heal'?2.4+(low<.4?2:0):q.self==='def'?hero.ward>0?.1:low<.55||miWar(hero.x,hero.y,80)>1?2.2:.5:f.hp>f.mhp*.5?1.3:.3;
    else if(g==='power')w=q.pw[0]==='mend'?2.6:1.3;else if(g==='nova')w=by?.55+by*.5:.1;else if(/^(slam|spot|field|fan|barrage)$/.test(g))w=.6+at*.45;else if(g==='line')w=.85+at*.3;
    if(g!=='self'){if(f.m.weak.includes(el))w*=1.5;else if(evEl(f.m)===el)w*=.7;if(/stun|freeze|sleep/.test(q.st||'')&&f.wind>0&&!isBoss(f.m))w+=.8;if(f.broke>0)w*=1.2}
    if(o.miLast===q)w*=.55;w+=random()*.5;if(w>bs){bs=w;b=q}}o.miLast=b;return b};

/* ---------- recruits: a part for each ---------- beside their shots, one thing of their own, only when it is needed */
const MIPART={warrior:'guard',smith:'guard',cleric:'heal',apothecary:'heal',mage:'burst',thief:'stab',vampire:'stab',archer:'mark',gunner:'mark',tamer:'rally',merchant:'rally',business:'rally'},
 MIREST={guard:14,heal:15,burst:9,stab:8,mark:15,rally:18},MISAY={guard:['Shield','#fff3b0'],heal:['Mend','#a8f0a0'],burst:['Burst','#cfaef8'],stab:['Backstab','#ff9f7a'],mark:['Mark','#ffe27a'],rally:['Rally','#ffb45e']};
const miPart=o=>MIPART[FOLKS[o.id]?.job]||'rally';
const miAid=(o,dt)=>{o.miCd=(o.miCd??3+random()*3)-dt;if(o.miCd>0||dn?.seal||arD||hero.fly||hero.boat||G.hp<=0)return false;const k=miPart(o),f=o.foeWas&&o.foeWas.hp>0&&!o.foeWas.gone?o.foeWas:null,near=miWar(hero.x,hero.y,95),low=G.hp/maxHp();let ok=false;
  if(k==='heal'){const hurt=mates.some(m=>m.m&&tpLive(m)&&m.hp<m.mhp*.4);if(near&&(low<.55||hurt)){ok=true;if(low<.8){const n=min(maxHp()-G.hp,round(maxHp()*.12));G.hp+=n;fx.push({k:'num',x:hero.x,y:hero.y-26,t:0,l:1,n:'+'+n,c:'#a8f0a0'});puff(hero.x,hero.y,14,'#a8f0a0',30,60)}tpHeal(.18)}}
  else if(k==='guard'){if(near&&!(hero.ward>0)&&(low<.65||near>1&&foes.some(q=>q.wind>0&&!q.basic&&q.mad&&hypot(q.x-hero.x,q.y-hero.y)<80))){ok=true;hero.ward=max(hero.ward||0,maxHp()*.1);hero.wardT=max(hero.wardT||0,4);fx.push({k:'ringfx',x:hero.x,y:hero.y,t:0,l:.4,c:'#fff3b0'})}}
  else if(k==='rally'){if((near>1||f&&f.m.tier>3)&&!(hero.mightT>0)){ok=true;hero.might=1.1;hero.mightT=5;fx.push({k:'ringfx',x:hero.x,y:hero.y,t:0,l:.5,c:'#ffb45e'})}}
  else if(f&&hypot(f.x-o.x,f.y-o.y)<135){const el=ELEM[(o.id.charCodeAt(0)+o.id.length)%ELEM.length],p=adMight(o.id);
    if(k==='burst'){const l=foes.filter(q=>q.hp>0&&!q.gone&&!q.prop&&q.mad&&hypot(q.x-f.x,(q.y-f.y)*1.35)<34+q.r*.5);if(l.length>1){ok=true;boom(f.x,f.y,34,el.c,false);for(const q of l){const x=q.x-f.x,y=q.y-f.y,d=hypot(x,y)||1;strikeFoe(q,p*1.3,el.k,x/d,y/d,el.c,false,{ally:true})}}}
    else if(k==='stab'){if(f.broke>0||f.hp<f.mhp*.35||f.prey&&f.prey!==hero){ok=true;const d=hypot(f.x-o.x,f.y-o.y)||1;bolts.push({x:o.x,y:o.y,z:9,dx:(f.x-o.x)/d,dy:(f.y-o.y)/d,t:0,g:f,m:p*1.5,el:el.k,c:el.c,ally:true,v:300,o:{ally:true,crit:1}})}}
    else if(k==='mark'&&!(f.mark>0)&&f.hp>f.mhp*.4&&(f.m.tier>2||near===1)){ok=true;f.mark=3;fx.push({k:'ringfx',x:f.x,y:f.y,t:0,l:.4,c:'#ffe27a'})}}
  if(!ok){o.miCd=.3;return false}o.miCd=MIREST[k]*(.9+random()*.2);o.hopT=.25;o.cd=max(o.cd,.5);const[n,c]=MISAY[k];fx.push({k:'num',x:o.x,y:o.y-34,t:0,l:1,n,c},{k:'circle',x:o.x,y:o.y,t:0,l:.3,c:[c,c,c]});return true};

/* ---------- townsfolk: danger ---------- who cannot fight runs to somebody who can, and tells him */
const miArmed=q=>q.vil&&nlLive(q)&&/fight|bow|cast/.test(NLJOB[q.job]?.[1]||'')&&q.age==='adult';
const miHeard=o=>{const f=o.miF;if(!f)return null;if(time>o.miFT||f.hp<=0||f.gone||nlLeave(f)){o.miF=null;return null}return f};
const miFlee=(o,f,v,dt)=>{if(!o.vil||f.arn||o.hp<nlFull(o)*.3)return false;if(!(time<(o.miLook||0))){o.miLook=time+.6;let b=null,bd=280;for(const q of folk)if(q!==o&&miArmed(q)){const d=hypot(q.x-o.x,q.y-o.y),a=(q.x-o.x)*(f.x-o.x)+(q.y-o.y)*(f.y-o.y);/* never past the enemy */if(d<bd&&a<.3*d*hypot(f.x-o.x,f.y-o.y)){bd=d;b=q}if(d<95&&!q.foe&&!q.miF&&(f.mad||f.raid)){q.miF=f;q.miFT=time+7;q.look2=0;q.say=['!',1.2]}}o.miG=b}
  const g=o.miG;if(!g||!nlLive(g)||hypot(g.x-o.x,g.y-o.y)<30)return false;nlWalk(o,g.x,g.y,v,dt,24);return true};

/* ---------- townsfolk: the day ---------- */
const MISTAY=/^(forge|stall|cook|weave|hoe|water|herbs|fish|drill|mend)$/,MIOPEN=/^(stroll|idle|sit|lean|read|watch|count|play|shelter)$/;
/* who works keeps to his place: the smith's anvil does not wander */
const miPlace=(o,k)=>{const at=wdWork(o,k);if(at)return at;const P=o.miPl,w=P&&MISTAY.test(k)&&P[k];if(w&&nlFree(w[0],w[1])&&!folk.some(q=>q!==o&&q.at&&hypot(q.at.x-w[0],q.at.y-w[1])<22))return w;const p=nlPlace(o,k);if(p&&MISTAY.test(k))(o.miPl||={})[k]=p;return p};
/* at noon and in the evening they sit down with others, best of all where somebody plays */
const miGather=o=>{const h=miHour(),eve=h>=18&&h<22;if(!(eve||h>=12&&h<13.5)||o.age==='child'||/guard|knight|ranger|lamplighter/.test(o.job)||nlFire()||random()>(eve?.6:.4))return null;let b=null,bs=1e9;for(const q of folk){if(q===o||!nlLive(q)||!q.at||!/^(play|sit|dance)$/.test(q.at.k))continue;const d=hypot(q.x-o.x,q.y-o.y)-(q.at.k==='play'?60:0);if(d<bs&&d<130){bs=d;b=q}}if(!b)return null;
  for(let i=0;i<8;i++){const a=random()*TAU,x=round(b.at.x+cos(a)*25),y=round(b.at.y+sin(a)*21);if(!nlFree(x,y)||folk.some(q=>q!==o&&q.at&&hypot(q.at.x-x,q.at.y-y)<20))continue;const dx=b.at.x-x,dy=b.at.y-y,side=abs(dx)>abs(dy);return{k:b.at.k==='play'&&random()<.35?'dance':'sit',x,y,d:side?2:dy<0?1:0,f:side?dx<0?-1:1:undefined,t:18+random()*14,go:10,miG:1}}return null};
/* small things between the tasks: a cheer, a greeting, a chat. True while it lasts */
const miFolk=(o,dt,v)=>{if(o.wf)return false;if(o.mind?.k==='bed')return miBed(o,dt,v);if(o.mind?.k==='trip')return wdTrip(o,dt,v);
  if(o.miJoy){if(time>o.miJoy+2.4){o.miJoy=0;o.nlp=null}else if(time>o.miJoy){o.miC=null;nlStop(o,dt);nlFace(o,hero.x,hero.y);const k=o.age==='child'?'dance':'wave2';if(o.nlp?.k!==k){o.nlp={k,t:random(),tool:''};o.say=[random()<.5?'♥':'!',1.6]}return true}}
  const hd=hypot(hero.x-o.x,hero.y-o.y),b=bdOf(o);
  if(o.miHi>0){o.miHi-=dt;nlStop(o,dt);nlFace(o,hero.x,hero.y);if(o.miHi<=0)o.nlp=null;return true}
  if(b>=10&&hd<48&&!hero.fly&&time>(o.miHiT||0)&&!o.miC&&time-foughtAt>4&&(!o.mind||MIOPEN.test(o.mind.k))){o.miHiT=time+100+random()*60;o.miHi=1.3;o.nlp={k:'wave',t:0,l:1.3};if(b>=60)o.say=['♥',1.4];return true}
  const C=o.miC;if(C){const q=C.q;if(time-C.u>1||(C.t-=dt)<=0||!nlLive(q)||q.miC?.q!==o||q.foe){if(q.miC?.q===o)q.miC=null;o.miC=null;if(o.nlp)o.nlp=null;if(C.lead)o.mind=null;return false}C.u=time;
    if(C.lead&&hypot(q.x-o.x,q.y-o.y)>19){if(C.t<C.l-7){C.t=0;return true}nlWalk(o,q.x+(o.x<q.x?-16:16),q.y+1,v,dt,4);return true}
    nlStop(o,dt);if(!C.lead&&o.at)return false;nlFace(o,q.x,q.y);o.nlp=null;if(C.lead){C.w=(C.w||0)-dt;if(C.w<=0){C.w=1.7+random()*.7;C.n=!C.n;(C.n?o:q).say=['…',1.3]}}return true}
  /* somebody with time on his hands goes over to a neighbour */
  if(o.age!=='child'&&o.mind?.on&&/^(stroll|lean|idle)$/.test(o.mind.k)&&random()<dt*.22){const q=folk.find(q=>q!==o&&nlLive(q)&&q.age!=='child'&&!q.wf&&!q.miC&&!q.moving&&q!==nlTalkTo&&q.mind&&MIOPEN.test(q.mind.k)&&hypot(q.x-o.x,q.y-o.y)<80);if(q&&o!==nlTalkTo){const l=11+random()*5;o.at=null;o.miC={q,t:l,l,lead:1,u:time};q.miC={q:o,t:l+1,l,u:time}}}
  return false};
/* the last raider is down: those who saw it are glad */
const miFell=s=>{if(!s.raid||!s.mine||foes.some(f=>f!==s&&f.raid&&f.hp>0&&!f.gone&&hypot(f.x-hero.x,f.y-hero.y)<260))return;for(const o of folk)if(nlLive(o)&&!o.wf&&bdOf(o)>-10&&hypot(o.x-hero.x,o.y-hero.y)<170)o.miJoy=time+.4+random()*.9};

/* ---------- townsfolk: a home of their own ---------- A town is cut into quarters of MIQ pixels. Who lives in a quarter, and at which spot, follows from
   the town, the quarter and the person's number alone: the same neighbour is at the same spot on every visit. Residents 0 to nlCount belong to one of the inner
   quarters, as far as they go; the rest of a quarter is filled with numbers from MIN0 on. The healer, the guard, the merchants (numbers under 4 and 60 to 63)
   are needed everywhere, so they have a spot in each quarter and stand in the one where the hero is. */
const MIQ=256,MIN0=1000,MIMANY=12,miDuty=n=>n<4||n>=60&&n<76,miQuarter=(t,x,y)=>[round((x-t.x)/MIQ),round((y-t.y)/MIQ)];
/* who lives in a quarter: [numbers] */
const miLiveIn=(t,i,j)=>{const M=t.miQ||(t.miQ=new Map()),k=i*64+j;let l=M.get(k);if(l)return l;l=[];const w=max(0,min(2,floor(t.rad/MIQ-.3))),W=2*w+1,R=nlCount(t);if(abs(i)<=w&&abs(j)<=w)for(let n=0;n<R;n++)if(!miDuty(n)&&floor(H(t.i,n,2961)*W)-w===i&&floor(H(t.i,n,2962)*W)-w===j)l.push(n);const q=MIN0+((i+16)*33+j+16)*MIMANY;for(let n=0;l.length<MIMANY&&n<MIMANY;n++)l.push(q+n);M.set(k,l);return l};
/* the spot of person n in that quarter, or null while it is farther than far from the hero: nlFree builds the ground, so it is never asked for places out of reach */
const miHome=(t,n,i,j,far)=>{const M=t.miH||(t.miH=new Map()),key=n+':'+i+':'+j;let h=M.get(key);if(h)return hypot(h[0]-hero.x,h[1]-hero.y)<far?h:null;if(h===0)return null;
  const S=min(MIQ,t.rad*1.9);for(let k=0;k<30;k++){const x=round(t.x+i*MIQ+(H(t.i*3+n,k*2+i*7,2963)-.5)*S),y=round(t.y+j*MIQ+(H(t.i*3+n,k*2+j*7,2964)-.5)*S),q=townQ(t,x,y);if(q>1||!PEP[cityPart(t,q,x,y)]&&q>.5)continue;if(hypot(x-hero.x,y-hero.y)>=far)return null;if(!nlFree(x,y))continue;if(M.size>400)M.clear();M.set(key,h=[x,y]);return h}M.set(key,0);return null};
/* puts one person in the streets. A home in view would let him pop up before one's eyes: then he comes from round the corner and walks home */
const miSpawn=(t,x,y,far,night)=>{const u=random()*TAU,w0=random()*150,[i,j]=miQuarter(t,hero.x+cos(u)*w0,hero.y+sin(u)*w0),has=n=>folk.some(f=>f.key===t.i+':'+n);let n=NLBASIC.findIndex((b,q)=>q<3&&!folk.some(f=>f.vil&&!f.wf&&f.job===b)),a=i,b=j;if(n<0&&!night&&random()<.4)n=mkSlots(t).find(q=>!has(q))??-1;
  if(n<0&&!has(3)&&random()<.1)n=3;if(n>=0)[a,b]=miQuarter(t,hero.x,hero.y);else{const l=miLiveIn(t,i,j).filter(q=>!has(q));if(!l.length)return false;n=pickFrom(l);const w=nlWho(t,n);if(night&&miSleeps(w)&&!(wdLate(w)&&random()<.6))return false}
  /* no room for a home in this quarter: those nobody can do without stand where they come from, as before */
  let h=miHome(t,n,a,b,far);if(!h){if(!miDuty(n)||!nlFree(x,y))return false;h=[x,y]}const seen=!stock.on&&abs(h[0]-cam.x)<VW/2+14&&h[1]>cam.y-VH/2-6&&h[1]<cam.y+VH/2+36;if(seen&&!nlFree(x,y))return false;const o=nlPut(t,n,seen?x:h[0],seen?y:h[1]);if(!o)return false;o.hx=h[0];o.hy=h[1];if(seen){const D=wdDoor(o);if(D){o.x=D.x;o.y=D.y;o.wdA=0;o.dir=0}else o.mind={k:'stroll',x:h[0],y:h[1],t:2,go:14}}return true};

/* ---------- townsfolk: the hours ---------- work in the morning, the lighter tasks after the meal, company in the evening, then home to bed */
const miHour=()=>cfg.time==='day'&&ntHour()==null?10:hourNow(); // a day fixed in Setup would be one long midday meal
const MIWAKE=/^(guard|lamplighter|healer|merchant|innkeeper|spy|witch)$/;
const miSleeps=w=>wdAsleep(w)&&!(MIWAKE.test(w.job)&&w.age==='adult');
const miTask=(o,J)=>{const h=miHour(),r=random();if(miSleeps(o)&&!o.tl&&!o.nb&&!o.f?.name&&!/^op:/.test(o.key||''))return'bed';if(J.length<2||h>=17.5||h<5)return pickFrom(J);return h<12?J[r<.78?0:1]:J[r<.45?0:r<.8?1:J.length-1]};
/* he goes in, and comes out in the morning */
const MIBED=1e12,miBed=(o,dt,v)=>{const m=o.mind,D=wdDoor(o);if(D){if(!m.wd){m.wd=1;m.go+=14}m.go-=dt;const r=m.in||(m.go<=0?null:wdGo(o,D.x,D.y,v,dt));if(r){m.in=1;return wdEnter(o,dt,0)}if(r===false)return true}m.go-=dt;if(nlWalk(o,o.hx,o.hy,v,dt,5)||m.go<=0){nlHome(o);o.home=MIBED;o.mind=null;o.at=null;o.nlp=null}return true};
const miDawn=()=>{for(const o of folk)if(o.home===MIBED&&!o.wdU&&!miSleeps(o))wdOut(o)};
