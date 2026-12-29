'use strict';
/* The parry (the owner's wish, 29 Dec 2026). The Roll button does two things: with the stick pushed the hero rolls, standing his ground he parries.
   A blow or a shot met in the first moments does nothing to him, throws the enemy off its feet, sends shots back and opens it for one hard strike.
   A little late, half of it comes through. Too early or against marked ground, all of it does, and for a moment he can do nothing else.
   Nothing on the screen explains this. Names start with pa. Loaded before rpg.js. */
const PA={open:.2,late:.36,d:.48,wait:.3,stag:.45,stun:.7,rip:1.6,ripT:1.5,mana:10,st:.12};
let paAt=-9,paRow=0,paRowAt=-9;
/* the button: which of the two it is now. It only changes its picture when there is somebody to parry */
const paStands=()=>hypot(aim.x,aim.y)<=.15,paFoe=()=>foes.some(s=>s.mad&&s.hp>0&&!s.gone&&hypot(s.x-hero.x,s.y-hero.y)<150);
const paPress=()=>act(paStands()?'parry':'roll');
const paStart=a=>{a.h=PA.open;a.d=PA.d;a.done=true;a.at=time;const f=target(60);if(f){const d=hypot(f.x-hero.x,f.y-hero.y)||1;hero.dx=(f.x-hero.x)/d;hero.dy=(f.y-hero.y)/d;face(hero.dx,hero.dy)}};
/* can he start one: not right after one that met nothing */
const paReady=()=>time-paAt>PA.d+PA.wait;
/* a blow arrives. Answers how much of it goes on: 0 nothing, .5 half, 1 all of it */
const paMeet=(s,sk)=>{const a=hero.act;if(a?.n!=='parry'||s.zone||a.t>PA.late)return 1;const f=s.foe||s;
  if(a.t>PA.open){fx.push({k:'num',x:hero.x,y:hero.y-26,t:0,l:.6,n:'Late',c:'#cbbfe0'});puff(hero.x,hero.y-8,5,'#cbbfe0',30,20);return .5}
  const dx=s.x-hero.x,dy=s.y-hero.y,d=hypot(dx,dy)||1,ux=dx/d,uy=dy/d;paRow=time-paRowAt<5?min(3,paRow+1):0;paRowAt=time;paAt=-9;hero.act=null;hero.flash=max(hero.flash,.22);hero.dx=ux;hero.dy=uy;face(ux,uy);
  hero.edge=2.5;hero.ripT=time+PA.ripT;addMp(PA.mana);addSt(maxSt()*PA.st);const x=hero.x+ux*11,y=hero.y+uy*8;
  fx.push({k:'num',x:hero.x,y:hero.y-28,t:0,l:.8,n:'Parry!',c:'#fff3b0'},{k:'star',x,y:y-9,t:0,l:.32,a:atan2(uy,ux),c:'#fff6e0',big:true},{k:'ringfx',x,y:y-4,t:0,l:.3,c:'#ffe27a'});puff(x,y-8,12,'#ffe27a',80,40);if(!cfg.calm)cam.shake=max(cam.shake,2);
  if(s.shot){const q=s.shot,to=f.hp>0?f:null,tx=to?to.x-hero.x:-q.dx*60,ty=to?to.y-hero.y:-q.dy*60,l=hypot(tx,ty)||1;if(to)bolts.push({x,y,z:q.z,dx:tx/l,dy:ty/l,t:0,g:to,m:1.1,el:q.q?.el||'light',c:q.c,v:q.v*1.6,big:1,o:{}});if(f.hp>0&&f.m)chipShield(f,maxShield(f.m)*PA.stag*.4);return 0}
  if(f.m&&f.hp>0){/* off its feet: what it had begun is over */f.wind=0;f.again=0;f.lunge=false;f.lungeQ=null;f.air=min(f.air,.05);f.vx=f.vy=0;const big=isBoss(f.m)||f.m.tier>3;f.hold=max(f.hold,big?.14:.2);f.cd=max(f.cd,(big?.55:1)*PA.stun+.45);f.kx=ux*(big?50:120);f.ky=uy*(big?50:120);zones=zones.filter(z=>z.s!==f);f.reel=time+(big?.5:1)*PA.stun;chipShield(f,maxShield(f.m)*PA.stag*(isBoss(f.m)?.55:1)*(1+.15*paRow))}
  return 0};
/* the strike after it: one, and hard */
const paEdge=s=>{if(!(hero.ripT>time))return 1;hero.ripT=0;fx.push({k:'ringfx',x:s.x,y:s.y-dpH(s.m)*.4,t:0,l:.35,c:'#fff3b0'});return PA.rip};
/* the picture on the button */
const PASVG={roll:'',parry:'<svg viewBox="0 0 13 13" style="width:19px;height:19px"><path fill="#231c3a" d="M1 1h11v5h-1v2h-1v2H9v1H8v1H5v-1H4v-1H3V8H2V6H1z"/><path fill="#fff6e0" d="M3 3h3v6H5V8H4V6H3z"/><path fill="#ff7a59" d="M7 3h3v3H9v2H8v1H7z"/></svg><span style="font-size:12px">Parry</span>'};let paShown='roll';
const paButton=()=>{const k=!tmL&&!hero.fly&&paStands()&&paFoe()?'parry':'roll';if(k===paShown)return;const b=$('roll');PASVG.roll||=b.innerHTML;paShown=k;b.innerHTML=PASVG[k]};
