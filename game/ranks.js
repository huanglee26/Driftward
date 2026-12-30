'use strict';
/* How the party walks and fights beside the hero (the owner, 30 Dec 2026: companions "only follow from the back" in a heap and "attack the same enemy").
   They keep places round him: strong ones ahead, archers and shy ones behind. In a fight they share the enemies out (gfCrowd) and stand round one they share
   (gfRound). Names start with gf. mateStep (rpg.js), tmMate (tamer.js), wwPick and wwFolkPick (temper.js) ask here. */

/* places by number of companions: ahead of the hero, to his side, in game pixels */
const GFSPOT=[null,[[10,34]],[[14,-34],[14,34]],[[24,-32],[24,32],[-34,0]],[[26,-32],[26,32],[-26,-36],[-26,36]],[[32,-28],[32,28],[-6,-46],[-6,46],[-38,0]],[[34,-28],[34,28],[-2,-48],[-2,48],[-38,-24],[-38,24]],[[34,-28],[34,28],[0,-50],[0,50],[-36,-34],[-36,34],[-52,0]]];
/* fallen, sent home or not yet called */
const gfOut=o=>o.out>0||smHid(o);
const gfWide=o=>o.m?((o.ev?.bw*o.m.z)||dpW(o.m)):14;
/* 0 goes ahead, 2 stays behind */
const gfRole=o=>!o.m?2:RANGED.test(o.m.shape)||wwOwn(o)==='shy'?2:wwOwn(o)==='fierce'?0:1;
let gfHead=0,gfAt=-9,gfN=0;
/* the way the party faces turns slowly, so that a turn on the spot does not send everybody running round the hero */
const gfTurn=dt=>{const v=hypot(hero.vx||0,hero.vy||0);if(v<12)return;let d=atan2(hero.vy,hero.vx)-gfHead;d=atan2(sin(d),cos(d));gfHead+=d*ease(abs(d)>2?1.1:2.4,dt)};
const gfPos=(o,k,n)=>{const s=GFSPOT[min(n,7)][min(k,6)]||[-40,0],w=max(0,gfWide(o)-22)*.42,l=hypot(s[0],s[1])||1,a=s[0]*(1+w/l),b=s[1]*(1+w/l),c=cos(gfHead),t=sin(gfHead);return{x:hero.x+c*a-t*b+(o.gfx||0),y:hero.y+(t*a+c*b)*.86+(o.gfy||0)}};
/* who takes which place: the fierce first, from the front row to the back; within a row the nearer side */
const gfSet=()=>{const l=mates.filter(o=>!(gfOut(o))),n=min(7,l.length);gfAt=time;gfN=l.length;const by=l.slice(0,n).map((o,i)=>[gfRole(o)*10+i,o]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]);for(const o of l.slice(n))o.gfk=6;
  for(let k=0;k<n;){let e=k+1;while(e<n&&abs(GFSPOT[n][e][0]-GFSPOT[n][k][0])<1)e++;const row=by.slice(k,e);if(row.length===2){const D=(o,q)=>{const p=gfPos(o,q,n);return hypot(p.x-o.x,p.y-o.y)-(o.gfk===q?14:0)};const[a,b]=row;if(D(a,k)+D(b,k+1)<=D(a,k+1)+D(b,k)){a.gfk=k;b.gfk=k+1}else{a.gfk=k+1;b.gfk=k}}else row.forEach((o,q)=>o.gfk=k+q);k=e}};
/* room between companions, whoever they are */
const gfRoom=(o,s=1)=>{let x=0,y=0;for(const q of mates){if(q===o||gfOut(q))continue;let a=o.x-q.x,b=o.y-q.y,l=hypot(a,b);const r=max(20,(gfWide(o)+gfWide(q))*.4)*s;if(l>=r)continue;if(l<.5){a=(mates.indexOf(o)-mates.indexOf(q))||1;b=.4;l=hypot(a,b)}const k=75*(1-l/r)+18;x+=a/l*k;y+=b/l*k}return[x,y]};
/* one step to its place. False: the way is barred, so it takes the hero's own trail as before */
const gfWalk=(o,dt)=>{if(o===mates[0])gfTurn(dt);const n=mates.reduce((a,q)=>a+!(gfOut(q)),0);if(o.gfk===undefined||n!==gfN||time-gfAt>1.1||time<gfAt)gfSet();if(o.gfTrail>0){o.gfTrail-=dt;return false}
  const idle=hero.still>2.5;if(idle){if(!(o.gfT>time)){o.gfT=time+2.5+random()*4;const a=random()*TAU,r=random()*11;o.gfx=cos(a)*r;o.gfy=sin(a)*r}}else o.gfx=o.gfy=0;
  let p=gfPos(o,o.gfk,min(7,n)),goal=p;const f=!o.m&&gfFoe(o);if(f){/* an adventurer takes a stand within shot, on his own side of the enemy */const x=p.x-f.x,y=p.y-f.y,l=hypot(x,y)||1;goal={x:f.x+x/l*66,y:f.y+y/l*58};const u=goal.x-hero.x,v=goal.y-hero.y,q=hypot(u,v);if(q>96){goal.x=hero.x+u/q*96;goal.y=hero.y+v/q*96}}
  if(blocked(goal.x,goal.y,5,o.mode||1)){let ok=0;for(const k of[.6,.3]){const x=hero.x+(goal.x-hero.x)*k,y=hero.y+(goal.y-hero.y)*k;if(!blocked(x,y,5,o.mode||1)){goal={x,y};ok=1;break}}if(!ok){o.gfTrail=.5;return false}}
  const dx=goal.x-o.x,dy=goal.y-o.y,d=hypot(dx,dy),hv=hypot(hero.vx||0,hero.vy||0),[rx,ry]=gfRoom(o);if(d>230||hypot(o.x-hero.x,o.y-hero.y)>125){/* left behind: straight onto the hero's trail */o.gfTrail=.5;return false}
  const v=min(d*5,max(hv*1.12+34,96)*(d>80?1.5:1)),near=d<(o.gfGo?3:hv<12?9:4);o.gfGo=!near;let mx=near?0:dx/d*v,my=near?0:dy/d*v;const push=hypot(rx,ry);if(push>(near?26:0)){mx+=rx;my+=ry}
  /* round a tree or a corner */
  const m=hypot(mx,my);if(m>20&&blocked(o.x+mx/m*11,o.y+my/m*11,4,o.mode||1)){const a=atan2(my,mx);for(const e of[.7,-.7,1.35,-1.35])if(!blocked(o.x+cos(a+e)*12,o.y+sin(a+e)*12,4,o.mode||1)){mx=cos(a+e)*m;my=sin(a+e)*m;break}}
  o.gfvx=(o.gfvx||0)+(mx-(o.gfvx||0))*ease(12,dt);o.gfvy=(o.gfvy||0)+(my-(o.gfvy||0))*ease(12,dt);const x0=o.x,y0=o.y;tmGo(o,o.gfvx,o.gfvy,dt);
  if(d>26&&hypot(o.x-x0,o.y-y0)<8*dt){o.gfStuck=(o.gfStuck||0)+dt;if(o.gfStuck>(d>60?.2:.45)){o.gfStuck=0;o.gfTrail=.9;return false}}else o.gfStuck=0;
  o.wade=height(o.x,o.y)<cfg.sea-.008||cuWade(o.x,o.y);if(f&&!o.moving){o.dir=abs(f.x-o.x)>abs(f.y-o.y)*.9?2:f.y<o.y?1:0;o.flip=f.x<o.x?-1:1}else if(o.moving&&!o.m){if(abs(o.vx)>abs(o.vy)*.9)o.dir=2;else o.dir=o.vy<0?1:0}return true};
const gfFoe=o=>{const f=o.foeWas;return f&&f.hp>0&&!f.gone&&hypot(f.x-hero.x,f.y-hero.y)<185?f:null};

/* ---------- sharing the enemies out ---------- how much less an enemy tempts because friends are at it already. A ruler is worth everybody */
const gfCrowd=(o,f)=>{let n=0;for(const q of mates)if(q!==o&&q.foeWas===f&&!(gfOut(q))&&(!q.m||tpLive(q)))n++;if(!n)return 0;const one=isBoss(f.m)?4:f.lv>LV+6||f.big>1?22:50;return(f===lockT?/* a second one is welcome, more are not needed */n===1?0:n*60:n*one)+(f.hp<f.mhp*.25&&!isBoss(f.m)?30:0)};
/* those who share one enemy stand round it: which way round takes this one farther from its neighbour */
const gfRound=(o,f)=>{const a=atan2(o.y-f.y,o.x-f.x);let b=9,s=0;for(const q of mates){if(q===o||q.foeWas!==f||gfOut(q))continue;let d=atan2(q.y-f.y,q.x-f.x)-a;d=atan2(sin(d),cos(d));if(abs(d)<abs(b)){b=d;s=1}}return!s||abs(b)>.9?0:b>0?-1:1};
/* whom its element hurts most, or least */
const gfSuits=(o,f)=>{const e=o.m?evEl(o.m):'';return f.m.weak?.includes(e)?34:evEl(f.m)===e?-16:0};
