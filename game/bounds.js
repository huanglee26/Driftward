'use strict';
/* Monsters and towns (the owner, 30 Dec 2026: "enemies steer clear of towns and cities during the day; aggressive ones may sometimes follow you
   through the town; at night the chance of them invading rises"). Names start with bo.
   By day they turn away at the edge. One that is after the hero decides there, once, whether it dares: some fierce ones do, for a short while.
   By night most of them dare, single hunters slip in without a sound, and raids with the bell come often. No raids by day. */
const BOEDGE=70,BODARE={day:{fierce:.28,bold:.06,calm:0,shy:0},night:{fierce:.85,bold:.55,calm:.15,shy:0}};
let boTowns=[],boNight=false,boStrayAt=0;
/* pixels to the edge of the nearest town, negative inside, and the way out */
const boEdge=(x,y)=>{let b=null;for(const t of boTowns){const dx=x-t.x-round((x-t.x)/WW)*WW,dy=(y-t.y)*1.12,d=hypot(dx,dy)||1,e=d-t.rad;if(!b||e<b.e)b={e,x:dx/d,y:dy/d/1.12,t}}return b};
/* those with a task, and the raiders, do as they must */
const boFree=s=>!(dn||s.arn||s.raid||s.mir||s.fake||s.prop||s.mode===2||s.post||s.dn||s.trap||s.kin||s.tl||s.lead||s.hunted);
/* may a wild one appear here? */
const boSpawn=(x,y)=>{const q=boTowns.length&&boEdge(x,y);return!q||q.e>(boNight?-20:BOEDGE)};
const boShy=s=>time<(s.boNo||0);
/* the last word on a step: [mx, my] as they are, or turned away from the town. on: it is after somebody of the hero's side */
const boHold=(s,mx,my,dt,on)=>{if(!boTowns.length||!boFree(s))return[mx,my];const q=boEdge(s.x,s.y);if(q.e>BOEDGE+50){s.boGo=0;return[mx,my]}if(s.wind>0||s.air>0||s.hold>0||stopped(s))return[mx,my];
  /* struck by the hero or his companions a moment ago: it stands and fights, wherever it is */
  if(s.mine&&time-(s.shown??-9)<5&&!s.rival){s.boNo=0;s.boGo=time+5;return[mx,my]}
  const k=wwTemper(s.m),dare=(boNight?BODARE.night:BODARE.day)[k];
  if(!boShy(s)){if(on&&!s.rival){if(!s.boGo&&q.e<24)s.boGo=q.e<-45||random()<dare?/* deep inside already: it fights for a while */time+(boNight?70:11+random()*9):-1;if(s.boGo>time||!s.boGo)return[mx,my]}else if(boNight&&k!=='shy'&&k!=='calm')return[mx,my];else if(q.e>BOEDGE)return[mx,my]}
  /* it turns round, and for a while the hero is of no interest */
  if(on&&!s.rival&&!boShy(s)){s.boNo=time+22+random()*18;s.boGo=0}if(boShy(s)){s.mad=false;s.nlP=null}
  const v=q.e<0||boShy(s)?64:34*(1-q.e/BOEDGE)+6,i=mx*q.x+my*q.y;if(boShy(s)||q.e<0){mx=my=0}else if(i<0){mx-=q.x*i;my-=q.y*i}
  let a=atan2(q.y,q.x);for(const o of[0,.6,-.6,1.2,-1.2,1.9,-1.9])if(!blocked(s.x+cos(a+o)*14,s.y+sin(a+o)*14,min(7,s.r*.6),s.mode)){a+=o;break}
  s.boX=(s.boX||0)+(cos(a)*v-(s.boX||0))*ease(8,dt);s.boY=(s.boY||0)+(sin(a)*v-(s.boY||0))*ease(8,dt);if(abs(s.boX)>6)s.face=s.boX>0?1:-1;return[mx+s.boX*dt,my+s.boY*dt]};
/* a fierce one from the fields around, not too strong for a street */
const boBeast=()=>{let w=null;for(let i=0;i<10;i++){const m=choose(hero.x,hero.y,'rural');if(!m||m.area==='water'||m.tier>3||isBoss(m))continue;w=w||m;if(wwTemper(m)==='fierce')return m}return w||MONS.wolf};
/* five times a second: which towns are near, and what the night brings */
const boSlow=()=>{boNight=!dn&&darkness()>.5;boTowns=cfg.mode==='earth'&&!dn?townsNear(hero.x,hero.y,900):[];if(dn||hero.fly)return;
  if(!boNight){boStrayAt=0;if(nlRaidAt<1e8)nlRaidAt=0;
    /* the night's guests are gone by morning, once nobody looks */
    for(const s of foes)if(boFree(s)&&!s.mad&&hypot(s.x-hero.x,s.y-hero.y)>190){const q=boEdge(s.x,s.y);if(q&&q.e<-20)s.gone=true}return}
  if(!here||here.d>=here.t.rad||nlRaidAt>1e8)return;const ease2=.45+.55*min(1,LV/15);
  if(!nlRaidAt)nlRaidAt=time+(45+random()*95)/ease2;if(!boStrayAt)boStrayAt=time+(30+random()*50)/ease2;
  if(time>boStrayAt){boStrayAt=time+(50+random()*70)/ease2;if(foes.filter(f=>f.mad).length<3)nlRaid(here.t,LV>=12&&random()<.4?2:1,true)}};
