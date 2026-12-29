'use strict';
/* The parry (the owner's wish, 29 Dec 2026). The Roll button does two things: with the stick pushed the hero rolls, standing his ground he parries.
   A blow or a shot met in the first moments does nothing to him, throws the enemy off its feet, sends shots back and opens it for one hard strike.
   A little late, half of it comes through. Too early or against marked ground, all of it does, and for a moment he can do nothing else.
   A perfect parry (the owner, 30 Dec 2026) is one met in the very first moments (PA.perfect): shots fly home to whoever sent them, every one that is about to
   land, faster and harder than they came. Any other good parry only knocks a shot out of the air. Against blows both do the same.
   Nothing on the screen explains this. Names start with pa. Loaded before rpg.js. */
const PA={perfect:.12,back:1.6,near:34,open:.2,late:.36,d:.48,wait:.3,stag:.45,stun:.7,rip:1.6,ripT:1.5,mana:10,st:.12};
let paAt=-9,paRow=0,paRowAt=-9;
/* the button: which of the two it is now. It only changes its picture when there is somebody to parry */
const paStands=()=>hypot(aim.x,aim.y)<=.15,paFoe=()=>foes.some(s=>s.mad&&s.hp>0&&!s.gone&&hypot(s.x-hero.x,s.y-hero.y)<150)||shots.some(q=>q.t<q.l&&hypot(q.x-hero.x,q.y-hero.y)<150);
const paPress=()=>act(!pcTwo&&paStands()?'parry':'roll');
const paStart=a=>{a.h=PA.open;a.d=PA.d;a.done=true;a.at=time;const f=target(60)||shots.filter(q=>q.t<q.l&&hypot(q.x-hero.x,q.y-hero.y)<130).sort((a,b)=>hypot(a.x-hero.x,a.y-hero.y)-hypot(b.x-hero.x,b.y-hero.y))[0];if(f){const d=hypot(f.x-hero.x,f.y-hero.y)||1;hero.dx=(f.x-hero.x)/d;hero.dy=(f.y-hero.y)/d;face(hero.dx,hero.dy)}};
/* can he start one: not right after one that met nothing */
const paReady=()=>time-paAt>PA.d+PA.wait;
/* a blow arrives. Answers how much of it goes on: 0 nothing, .5 half, 1 all of it */
const paMeet=(s,sk)=>{const a=hero.act;if(a?.n!=='parry'||s.zone||a.t>PA.late)return 1;const f=s.foe||s;
  if(a.t>PA.open){fx.push({k:'num',x:hero.x,y:hero.y-26,t:0,l:.6,n:'Late',c:'#cbbfe0'});puff(hero.x,hero.y-8,5,'#cbbfe0',30,20);return .5}
  const best=a.t<=PA.perfect,q0=s.shot,dx=q0?-q0.dx:s.x-hero.x,dy=q0?-q0.dy:s.y-hero.y,d=hypot(dx,dy)||1,ux=dx/d,uy=dy/d;paRow=time-paRowAt<5?min(3,paRow+1):0;paRowAt=time;paAt=-9;hero.act=null;hero.flash=max(hero.flash,.22);hero.dx=ux;hero.dy=uy;face(ux,uy);paWin={at:time,best};
  hero.edge=2.5;hero.ripT=time+PA.ripT;addMp(PA.mana);addSt(maxSt()*PA.st);const x=hero.x+ux*11,y=hero.y+uy*8;
  fx.push({k:'num',x:hero.x,y:hero.y-28,t:0,l:.8,n:best?'Perfect!':'Parry!',c:best?'#ffd84a':'#fff3b0'},{k:'star',x:x+ux*5,y:y-9+uy*4,t:0,l:.26,a:atan2(uy,ux),c:best?'#ffd84a':'#fff6e0'});puff(x,y-8,12,'#ffe27a',80,40);if(!cfg.calm)cam.shake=max(cam.shake,best?3:2);
  if(best){fx.push({k:'paburst',x:x+ux*7,y:y-9+uy*5,t:0,l:.42,a:atan2(uy,ux)});if(!cfg.calm)paHush=.11}
  if(q0){if(best){let n=0;for(const q of[q0,...shots])if(n<8&&(q===q0?!n:q.t<q.l&&hypot(q.x-hero.x,q.y-hero.y)<PA.near&&(hero.x-q.x)*q.dx+(hero.y-q.y)*q.dy>0)){paBack(q);n++}if(f.hp>0&&f.m)chipShield(f,maxShield(f.m)*PA.stag*.4)}else fx.push({k:'padrop',x,y,z:q0.z,vx:ux*46-uy*40,vy:uy*46+ux*40,t:0,l:.45,c:q0.c});return 0}
  if(f.m&&f.hp>0){/* off its feet: what it had begun is over */f.wind=0;f.again=0;f.lunge=false;f.lungeQ=null;f.air=min(f.air,.05);f.vx=f.vy=0;const big=isBoss(f.m)||f.m.tier>3;f.hold=max(f.hold,big?.14:.2);f.cd=max(f.cd,(big?.55:1)*PA.stun+.45);f.kx=ux*(big?50:120);f.ky=uy*(big?50:120);zones=zones.filter(z=>z.s!==f);f.reel=time+(big?.5:1)*PA.stun;chipShield(f,maxShield(f.m)*PA.stag*(isBoss(f.m)?.55:1)*(1+.15*paRow))}
  return 0};
/* a shot turns round: the same shot, seen as itself, quick enough to reach whoever sent it. With nobody left to hit it flies back the way it came */
const paBack=q=>{const f=q.sh&&q.sh.hp>0&&!q.sh.gone?q.sh:null,tx=f?f.x-q.x:-q.dx*60,ty=f?f.y-q.y:-q.dy*60,l=hypot(tx,ty)||1;q.t=9;bolts.push({x:q.x,y:q.y,z:q.z,dx:tx/l,dy:ty/l,t:0,g:f,m:PA.back,el:q.q?.el||'light',c:q.c,v:clamp(max(q.v*1.8,l/.55),240,620),rf:1,o:{}})};
/* the strike after it: one, and hard */
const paEdge=s=>{if(!(hero.ripT>time))return 1;hero.ripT=0;fx.push({k:'ringfx',x:s.x,y:s.y-dpH(s.m)*.4,t:0,l:.35,c:'#fff3b0'});return PA.rip};
/* the picture on the button */
const PASVG={roll:'',parry:'<svg viewBox="0 0 13 13" style="width:19px;height:19px"><path fill="#231c3a" d="M1 1h11v5h-1v2h-1v2H9v1H8v1H5v-1H4v-1H3V8H2V6H1z"/><path fill="#fff6e0" d="M3 3h3v6H5V8H4V6H3z"/><path fill="#ff7a59" d="M7 3h3v3H9v2H8v1H7z"/></svg><span style="font-size:12px">Parry</span>'};let paShown='roll';
const paButton=()=>{const k=!pcTwo&&!tmL&&!hero.fly&&paStands()&&paFoe()?'parry':'roll';if(k===paShown)return;const b=$('roll');PASVG.roll||=b.innerHTML;paShown=k;b.innerHTML=PASVG[k]};

/* ---------- how it looks (UI chat, 30 Dec 2026) ----------
   The weapon snaps from where it is carried across the body, holds there while a parry is possible, and sinks back. A light stands before him for that time:
   gold while it would be perfect, pale after it. When something is caught, the weapon throws it off in a wide sweep (paWin). */
let paWin=null,paHush=0;const PAWIN=.3;
const paWon=()=>paWin&&!ntSwap&&!hero.act&&time-paWin.at<PAWIN&&time>=paWin.at?(time-paWin.at)/PAWIN:-1;
/* the world holds its breath for a tenth of a second. Only the picture's clock (loop in rpg.js), never the rules */
const paTime=dt=>{if(paHush<=0)return dt;paHush-=dt;return dt*.18};
const paEase=q=>1-(1-clamp(q,0,1))**3;
/* how far the guard is up, 0 to 1 */
const paUp=a=>a.t<.06?paEase(a.t/.06):a.t<PA.late-.08?1:1-paEase((a.t-PA.late+.08)/.2);
const paPose=(P,a,side,d)=>{const n=a.t<.045?0:a.t<PA.late-.06?1:2;P.armTop=true;P.eyes=n===1?0:1;
  if(side){P.x=[-1,1,0][n];P.hx=[-1,0,0][n];P.y+=[1,1,0][n];P.arm=[[[9,12],[8,12]],[[14,9],[12,11]],[[12,12],[10,12]]][n];P.leg=[[[0,0],[0,0]],[[-3,0],[3,0]],[[-1,0],[1,0]]][n]}
  else{P.y+=[1,1,0][n];P.hy=n===1?1:0;P.arm=d?[[2,9],[12,9]]:[[[5,13],[10,13]],[[4,13],[11,13]],[[4,12],[11,12]]][n];P.leg=n===1?[[-2,0],[2,0]]:[[-1,0],[1,0]]}};
const paWinPose=(P,u,side,d)=>{const n=u<.45?0:1;P.armTop=true;P.eyes=0;
  if(side){P.x=[3,1][n];P.hx=[1,0][n];P.arm=[[[15,9],[6,12]],[[13,13],[8,12]]][n];P.leg=[[[4,0],[-4,0]],[[2,0],[-2,0]]][n]}
  else{P.y+=d?-1:1;P.arm=d?[[-1,8],[15,8]]:[[[0,11],[15,9]],[[2,12],[14,12]]][n];P.leg=[[-2,0],[2,0]]}};
/* the weapon in the guard and in the sweep. Answers true when it has drawn, so that arms.js does not */
const paWeapon=(front,h,W,ty,d,fl,z,H0,grip)=>{const a=h.act,u=a?-1:paWon(),g=a?.n==='parry'?paUp(a):0;if(u<0&&!a||a&&a.n!=='parry')return false;if(front===(d===1))return true;
  let q=(WPCARRY[ty]||WPCARRY.sword)[d];const guard=d===2?-1.42:d===1?-1.95:-2.98,sweep=d===2?.75:d===1?-.2:-.15;let k=g;
  if(u>=0){k=1;const s=paEase(min(1,u/.5)),e=u>.6?(u-.6)/.4:0;q=(guard+(sweep-guard)*s)*(1-e)+q*e}else q=q+(guard-q)*g;if(fl<0)q=Math.PI-q;
  let[x,y]=H0(d===2?0:1);if(u<0){if(d===2)x+=fl*3*k;else if(d===1){x-=k;y-=7*k}else{x+=(h.x+6-x)*k;y+=(h.y-5-z-y)*k}}
  if(ty==='fist'){const p=u>=0?6*sin(u*Math.PI):0;for(const j of[0,1]){const[m,n]=H0(j),c=k*.55;wpFist(m+(h.x+fl*(d===2?8:0)-m)*c*(u>=0?0:1)+h.dx*p,n+(h.y-9-z-n)*c*(u>=0?0:1)+h.dy*p-(j&&d===2?3*k:0),0,W)}}
  else{wpPut(W.id,x,y,q);if(ty==='bow')wpString(W,x,y,q,0);if(ty==='whip'){const c=wpPal(W);oval(x+fl*2,y+4,3,4,HP.o,3,16);oval(x+fl*2,y+4,3,4,c.w,1,18)}if(ty==='dagger'){const[m,n]=H0(d===2?1:0);wpPut(W.id,m,n,d===2?q-fl*.7*k:Math.PI-q)}if(d!==1)grip(x,y);
    /* a glint runs along it while it would be perfect */
    if(a&&a.t<PA.perfect+.03){const L=ty==='spear'||ty==='staff'?20:15,r=3+L*clamp(a.t/PA.perfect,0,1),m=x+cos(q)*r,n=y+sin(q)*r;for(const[i,j]of[[0,0],[1,0],[-1,0],[0,1],[0,-1]])dot(m+i,n+j,1,'#ffffff');dot(m+2,n,1,'#ffe27a');dot(m-2,n,1,'#ffe27a');dot(m,n-2,1,'#ffe27a');dot(m,n+2,1,'#ffe27a')}}
  if(a)paLight(h,a,z);return true};
/* the light before him */
const paLight=(h,a,z)=>{if(a.t>PA.late)return;const best=a.t<=PA.perfect,open=a.t<=PA.open,b=atan2(h.dy,h.dx),n=round(9*paEase(a.t/.07)),al=best?.95:open?.7:.3*(1-(a.t-PA.open)/(PA.late-PA.open)),C=best?['#ffffff','#ffd84a','#c07a20']:['#ffffff','#bfe6ff','#5a8ac8'];
  for(let i=-n;i<=n;i++){const e=1-abs(i)/10,t=b+i*.115;for(let r=0;r<4;r++){if(e<.17*r)continue;ctx.globalAlpha=al*(r===3?.8:1);dot(h.x+cos(t)*(14+r)-.5,h.y-8-z+sin(t)*(14+r)*.8-.5,1,r===3?C[2]:r===1?C[0]:C[1])}}ctx.globalAlpha=1};
/* a perfect one bursts: a ring that opens quickly, and shards thrown the way it came from */
const paFx=(f,q)=>{if(f.k==='paburst'){const e=paEase(q),R=9+21*e,al=.9*(1-q);for(let i=0;i<44;i++){const t=i/44*TAU;ctx.globalAlpha=al*(i%2?1:.55);dot(f.x+cos(t)*R,f.y+sin(t)*R*.8,1,q<.2?'#ffffff':i%3?'#ffe27a':'#ffb03b')}
    for(let i=0;i<9;i++){const t=f.a+(i-4)*.27,r=9+(20+i*7%13)*e,L=(1-q)*(5+i*5%4);for(let j=0;j<L;j++){ctx.globalAlpha=al;dot(f.x+cos(t)*(r+j),f.y+sin(t)*(r+j)*.8,j<L*.5?2:1,j<L*.5?'#fff6d8':'#ffc83a')}}ctx.globalAlpha=1}
  /* a shot that was only knocked aside: it tumbles away and dies */
  else if(f.k==='padrop'){const x=f.x+f.vx*f.t,y=f.y+f.vy*f.t-f.z-sin(q*Math.PI)*12,s=q<.4?6:q<.7?4:2;ctx.globalAlpha=1-q*q;dot(x-s/2-1,y-s/2-1,s+2,f.c[2]);dot(x-s/2,y-s/2,s,f.c[1]);dot(x-1,y-1,2,f.c[0]);ctx.globalAlpha=1}};
/* a shot on its way home wears a ring of gold and draws a tail */
const paGlow=b=>{const y=b.y-b.z;for(let i=1;i<9&&i*3<b.t*b.v;i++){ctx.globalAlpha=(1-i/9)*.8;const s=i<4?4:i<7?3:1;dot(b.x-b.dx*i*3-s/2,y-b.dy*i*3-s/2,s,i%2?'#ffe27a':b.c[1])}ctx.globalAlpha=1;for(let i=0;i<14;i++){const t=i/14*TAU+(cfg.calm?0:time*9);dot(b.x+cos(t)*6.5-.5,y+sin(t)*6.5-.5,1,i%3?'#ffd84a':'#ffffff')}};
