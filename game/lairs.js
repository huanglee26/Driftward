'use strict';
/* Living dungeons (the owner's wish, 28 Dec 2026): a dream takes its rule from the monster that rules it, the ground itself plays along, and gifts of
   the dream lie scattered on every floor. Names start with lr. Loaded after dungeon.js.
   dn.ruler: who waits on the last floor. dn.law: the rule of the place (LRLAW). dn.haz: things on the ground. dn.gifts: gifts not yet taken.
   dn.boon: what the gifts give, read by M() like any bonus; it ends with the dream. The game never explains a rule. */
const LRLAW={webqueen:'webs',minotaur:'maze',cragtroll:'rocks',golem:'rocks',draugr:'bones',wight:'wail',banshee:'wail',boneknight:'bones',gravewarden:'bones',necro:'bones',lich:'vessel',mummy:'greed',sandreaper:'storm',glassgolem:'storm',sphinx:'riddle',
 yeti:'slide',snowguard:'slide',frostfang:'slide',lavagolem:'vents',obsidiandrake:'vents',ifrit:'vents',treant:'bog',mirebeast:'bog',basilisk:'bog'};
/* rulers besides those of the theme; the great ones only for heroes who can stand up to them */
const LRMORE={cave:['minotaur'],barrow:['banshee'],crypt:['lich'],sand:['sphinx']},LRGREAT=15;
DNK.maze={f:[[112,96,84],[136,116,98],[160,138,112]],w:[[74,56,58],[122,96,82]],rim:[188,164,132],lamp:'torch',brick:1,dark:.82,ids:['bat','skeleton','goblin','imp','bandit','gargoyle'],boss:['minotaur']};
const LRNAME={webs:'Webbed dark',maze:'Labyrinth',rocks:'Restless cave',bones:'Uneasy graves',wail:'Wailing halls',vessel:'Living crypt',greed:'Cursed tomb',storm:'Halls of wind',riddle:'Riddle house',slide:'Frozen hollow',vents:'Fire veins',bog:'Drowned roots'};
const lrPick=(th,lv=LV)=>pickFrom([...DNK[th].boss,...(LRMORE[th]||[]).filter(id=>MONS[id].tier<4||lv>=LRGREAT)]);
let lrStart=()=>{dn.ruler=gdRules(dn.key)||lrPick(dn.th);dn.law=LRLAW[dn.ruler]||'';if(dn.law==='maze')dn.th='maze';dn.boon={};dn.got=[];dn.jar=0;lrClear()};
const lrClear=()=>{for(const k in EFF)delete EFF[k]};

/* ---------- the labyrinth ----------  8 by 8 cells five tiles apart, passages two tiles wide, a few loops; some cells grow into rooms */
const LRC=8,LRP=5,lrO=i=>3+i*LRP;
const lrMaze=(seed,fl,of)=>{let k=0;const R=()=>H(seed,++k,2201+fl),N=DNN,g=new Uint8Array(N*N),cut=(x,y,w,h)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(x+i>1&&y+j>1&&x+i<N-2&&y+j<N-2)g[(y+j)*N+x+i]=1},links=[],seen=new Set([0]),st=[0];cut(lrO(0),lrO(0),2,2);
  while(st.length){const c=st[st.length-1],a=c%LRC,b=floor(c/LRC),l=[[1,0],[-1,0],[0,1],[0,-1]].map(([x,y])=>[a+x,b+y]).filter(([x,y])=>x>=0&&y>=0&&x<LRC&&y<LRC&&!seen.has(y*LRC+x));if(!l.length){st.pop();continue}const[x,y]=l[floor(R()*l.length)],d=y*LRC+x;seen.add(d);st.push(d);links.push([c,d,1]);cut(lrO(x),lrO(y),2,2)}
  for(let b=0;b<LRC;b++)for(let a=0;a<LRC;a++)for(const[x,y]of[[1,0],[0,1]]){if(a+x>=LRC||b+y>=LRC)continue;const c=b*LRC+a,d=(b+y)*LRC+a+x;if(!links.some(l=>l[0]===c&&l[1]===d||l[0]===d&&l[1]===c))links.push([c,d,R()<.16?1:0])}
  for(const l of links)if(l[2])for(const[x,y]of lrLink(l))g[y*N+x]=1;
  /* rooms: the goal in one corner, the way in at the far one, others in between */
  const at=[[6,1],[0,6],[3,3],[1,2],[5,5],[3,6]],rooms=at.map(([a,b],n)=>{const w=n?6:9,h=n?5:8,x=clamp(lrO(a)-2,2,N-w-3),y=clamp(lrO(b)-1,3,N-h-3);cut(x,y,w,h);return{x,y,w,h,cx:x+(w>>1),cy:y+(h>>1),far:n===1?99:n}});rooms.sort((a,b)=>a.far-b.far);return{g,rooms,R,links}};
/* the tiles between two neighbouring cells */
const lrLink=([c,d])=>{const a=c%LRC,b=floor(c/LRC),x=d%LRC,y=floor(d/LRC),o=[];for(let i=2;i<LRP;i++)for(let j=0;j<2;j++)o.push(a!==x?[lrO(min(a,x))+i,lrO(b)+j]:[lrO(a)+j,lrO(min(b,y))+i]);return o};
const lrWalk=(g,s)=>{const N=DNN,q=[s],on=new Uint8Array(N*N);on[s]=1;for(let i=0;i<q.length;i++)for(const d of[1,-1,N,-N])if(g[q[i]+d]&&!on[q[i]+d]){on[q[i]+d]=1;q.push(q[i]+d)}return[on,q.length]};
/* somewhere out of sight one way opens and another closes, never cutting anything off */
const lrShift=()=>{const N=DNN,far=l=>lrLink(l).every(([i,j])=>{const[x,y]=dnXY(i,j);return abs(x-hero.x)>VW*.5+40||abs(y-hero.y)>VH*.5+50}),free=l=>lrLink(l).every(([i,j])=>{const[x,y]=dnXY(i,j),c=(q,r)=>abs(q.x-x)<r&&abs(q.y-y)<r;return!foes.some(f=>c(f,40))&&!dn.props.some(p=>c(p,30))&&!dn.posts.some(p=>!p.done&&c(p,34))&&!dn.chests.some(p=>c(p,34))&&!dn.gifts.some(p=>c(p,34))&&!dn.haz.some(p=>c(p,34))&&!mates.some(p=>c(p,40))}),
    inRoom=l=>lrLink(l).some(([i,j])=>dn.rooms.some(r=>i>=r.x-1&&j>=r.y-1&&i<=r.x+r.w&&j<=r.y+r.h)),set=(l,v)=>{for(const[i,j]of lrLink(l)){dn.g[j*N+i]=v;dn.seen[j*N+i]=0}l[2]=v};
  const shut=dn.links.filter(l=>!l[2]&&far(l)&&!inRoom(l)),open=dn.links.filter(l=>l[2]&&far(l)&&!inRoom(l)&&free(l));if(!shut.length||!open.length)return false;const a=pickFrom(shut);set(a,1);const s0=dn.rooms[0].cy*N+dn.rooms[0].cx;let b=null;
  for(let i=0;i<8&&!b;i++){const l=pickFrom(open),keep=dn.g.slice();const[,n]=lrWalk(dn.g,s0);set(l,0);const[,m]=lrWalk(dn.g,s0);if(m===n-lrLink(l).length)b=l;else{dn.g.set(keep);l[2]=1}}
  if(!b){set(a,0);return false}
  for(const l of[a,b])for(const[i,j]of lrLink(l)){const[x,y]=dnXY(i,j);for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++){const k=floor((x+u*30)/C)+','+floor((y+v*34)/C);chunks.delete(k);work.delete(k)}}
  dn.fresh=1;if(!cfg.calm)cam.shake=max(cam.shake,2.4);return true};

/* ---------- gifts of the dream ---------- */
const LRGIFT={might:['Might','atk',[['dmg',.18]]],keen:['Keen Eye','crit',[['crit',.1],['critDmg',.2]]],wide:['Wide Blows','aura',[['aura',.25]]],deep:['Deep Magic','prof',[['prof',.25],['skill',.1]]],swift:['Swift Feet','spd',[['spd',.15]]],stone:['Stone Skin','def',[['def',.25],['mdef',.25]]],thirst:['Thirst','hp',[['drain',.01]]],mind:['Clear Mind','cdr',[['cdr',.15],['cost',.2]]],
 breath:['Second Breath','star',[['surv',1]]],pack:['Heart of the Pack','all',[['pet',.35]]],lantern:['Lantern','mag',[['light',1]]],calm:['Calm Dreamer','mdef',[['calm',.5]]],friend:['Companion','bond',[]],luck:['Fortune','plus',[['lum',.5],['drops',.3]]]};
const lrM=k=>dn&&dn.boon&&dn.boon[k]||0;
const lrGift=k=>{const[n,,l]=LRGIFT[k];dn.got.push(k);for(const[a,v]of l)dn.boon[a]=(dn.boon[a]||0)+v;lbKeep();lrClear();if(k==='friend')lrFriend();fx.push({k:'column',x:hero.x,y:hero.y,t:0,l:.8,c:['#ffffff','#c9f2ff']},{k:'num',x:hero.x,y:hero.y-30,t:0,l:1.6,n,c:'#c9f2ff'});puff(hero.x,hero.y-6,24,'#c9f2ff',50,70)};
const LRFRIEND={webs:'spider',maze:'wolf',rocks:'boar',bones:'bonehound',wail:'bonehound',vessel:'bonehound',greed:'dunescorpion',storm:'dunescorpion',riddle:'wolf',slide:'icewolf',vents:'lavapup',bog:'treant'};
const lrFriend=()=>{const n=dn.got.filter(k=>k==='friend').length;while(tpPals.filter(p=>p.own===hero).length<n){const p=pwSpot(hero.x,hero.y,14,40);if(!p)return;tpAdd(hero,MONS[LRFRIEND[dn.law]]||MONS.wolf,p[0],p[1],round(maxHp()*.8),.5,1e9)}};

/* ---------- what lies on a floor ---------- */
let lrFill=(free,put)=>{const L=dn.law,R=dn.R,rooms=dn.rooms,start=rooms[rooms.length-1],goal=rooms[0];dn.haz=[];dn.gifts=[];dn.more=[];dn.fall=[];dn.lt=0;dn.next=6;dn.bell=0;dn.gust=null;dn.dim=0;
  const spot=(r,m,q=9)=>{const[x0,y0]=dnXY(r.x,r.y),[x1,y1]=dnXY(r.x+r.w-1,r.y+r.h-1);for(let i=0;i<14;i++){const x=x0+m+R()*max(1,x1-x0-m*2),y=y0+m*.7+R()*max(1,y1-y0-m*1.4);if(free(x,y,q)&&hypot(x-dn.goal.x,y-dn.goal.y)>40&&(r!==start||hypot(x-dn.in[0],y-dn.in[1])>46))return[x,y]}return null},
   haz=(k,x,y,r,o={})=>dn.haz.push({k,x:round(x),y:round(y),r,s:floor(R()*6),t:R()*4,...o});
  /* the way on, behind a riddle */
  if(L==='riddle'&&dn.fl<dn.of){const real=floor(R()*3),{x,y}=dn.goal;dn.props=dn.props.filter(p=>!(p.flat&&abs(p.x-x)<3));for(let i=0;i<3;i++){const X1=x+(i-1)*46;dn.props.push({k:'town',x:round(X1),y:y+8,s:dnS('down'),r:0,flat:1});const s={kind:'dnDown',x:X1,y,sign:i};if(i===real)dn.goal=s;else{s.lie=1;dn.more.push(s)}dn.props=dn.props.filter(p=>!(p.r&&abs(p.x-X1)<p.r+20&&abs(p.y-y)<30));haz('sign',X1,y-26,0,{i})}
    const mid=rooms.slice(1,-1),r=mid[floor(R()*mid.length)]||start,p=spot(r,16,4)||[dn.in[0]+30,dn.in[1]];haz('clue',p[0],p[1],15,{i:real})}
  /* the ground plays along */
  rooms.forEach((r,n)=>{const size=r.w*r.h,many=k=>{for(let i=0;i<k;i++){const p=spot(r,L==='slide'?26:22,4);if(!p)continue;const far=q=>dn.haz.every(h=>hypot(h.x-p[0],h.y-p[1])>q);
      if(L==='webs'&&far(26))haz('web',p[0],p[1],17+R()*7);if(L==='slide'&&far(34))haz('ice',p[0],p[1],24+R()*12);if(L==='bog'&&far(32))haz('bog',p[0],p[1],20+R()*10);if(L==='vents'&&far(38))haz('vent',p[0],p[1],16)}};if(r!==start||L==='slide')many(L==='vents'?1+floor(size/22):1+floor(size/18))});
  /* the vessel of the deathless one waits on an earlier floor */
  if(L==='vessel'&&dn.fl===(dn.jarAt??=1+floor(R()*(dn.of-1)))&&!dn.jar){const l=rooms.filter(r=>r!==start&&r!==goal),r=l[l.length-1]||goal,p=spot(r,14);if(p)dn.jarXY=p}else dn.jarXY=null;
  /* gifts: three on a floor, the rooms off the way first */
  const l=rooms.filter(r=>r!==start&&(r!==goal||rooms.length<4)).sort((a,b)=>(b.far+R()*20)-(a.far+R()*20)),keys=Object.keys(LRGIFT).filter(k=>!(k==='pack'&&!mates.some(o=>o.m))&&!(/breath|lantern|calm/.test(k)&&dn.got?.includes(k)));
  for(const r of l){if(dn.gifts.length>=(dn.lab?lbGifts():3))break;const p=spot(r,14);if(!p)continue;const k=keys.splice(floor(R()*keys.length),1)[0];if(k)dn.gifts.push({k,x:p[0],y:p[1]})}};

/* ---------- the place acts ---------- */
const lrSoft=()=>1-min(.75,lrM('calm'));
/* the dream itself hurts: a share of all health, never the last of it. A roll slips through */
const lrHurt=(k,st,name)=>{const h=hero;if(h.act?.n==='roll'||h.flash>0||h.dash||h.leap||h.fly)return false;const n=min(G.hp-1,max(1,round(maxHp()*k*lrSoft())));if(n<1)return false;G.hp-=n;hurtAt=time;h.flash=.6;if(st)hail[st]=max(hail[st]||0,2.5*lrSoft());fx.push({k:'num',x:h.x,y:h.y-24,t:0,l:.7,n,c:'#ff9f8a'});if(!cfg.calm)cam.shake=2.2;return true};
/* those of the hero's side and the monsters feel it as well */
const lrOthers=(x,y,r,k)=>{for(const f of foes)if(f.hp>0&&!f.gone&&!f.prop&&!f.under&&!(f.downT>0)&&!isBoss(f.m)&&!f.lead&&hypot(f.x-x,(f.y-y)*1.4)<r+f.r*.6){f.hp=max(1,f.hp-round(f.mhp*k));f.flinch=.16;f.mad=true}for(const o of tpAll())if(hypot(o.x-x,(o.y-y)*1.4)<r+4&&!(time<(o.safe||0))){o.safe=time+.5;o.hp=max(1,o.hp-round(o.mhp*k*.6));o.flT=.16;o.hurtAt=time}};
const lrIn=(h,o,m=0)=>hypot(h.x-o.x,(h.y-o.y)*1.4)<h.r+m;
const lrWake=(x,y,r)=>{for(const f of foes)if(f.hp>0&&!f.gone&&hypot(f.x-x,f.y-y)<r)f.mad=true};
const lrOrphan=(id,x,y)=>{const f=addFoe(MONS[id],x,y,dn.lab?lbLv():max(1,LV+dn.fl-1),{shiny:false});f.kin=f;f.hp=f.mhp=max(1,round(f.mhp*.35));f.sh=f.shm=f.sh*.4;f.mad=true;f.cd=1;f.air=f.airT=.3;f.jump=12;puff(x,y,14,'#cbbfe0',40,50);return f};
let lrSlip=0;
const lrGrip=()=>1-.88*lrSlip;
const lrStep=dt=>{if(!dn||!dn.haz){lrSlip=0;return}const h=hero,L=dn.law;dn.lt+=dt;let ice=false,web=false;
  for(const z of dn.haz){z.t+=dt;if(abs(z.x-h.x)>260||abs(z.y-h.y)>260)continue;const on=z.r>0&&lrIn(z,h,-3);
    if(z.k==='ice'&&on)ice=true;
    else if(z.k==='web'){if(on){web=true;if(h.moving&&time>(dn.webAt||0)){dn.webAt=time+1.5;lrWake(z.x,z.y,170)}}if(!z.burn&&(pz.some(p=>p.s.el==='fire'&&hypot(p.x-z.x,p.y-z.y)<p.r+z.r)||bolts.some(b=>b.el==='fire'&&hypot(b.x-z.x,b.y-z.y)<z.r)))z.burn=.7;if(z.burn){z.burn-=dt;if(random()<dt*50)parts.push({x:z.x+(random()-.5)*z.r*1.6,y:z.y+(random()-.5)*z.r,z:2,vx:0,vy:0,vz:34,g:0,t:0,l:.5,c:random()<.5?'#ff9a4d':'#ffe27a',s:2});if(z.burn<=0)z.gone=1}}
    else if(z.k==='bog'){if(on&&h.act?.n!=='roll'){hail.slow=max(hail.slow||0,.2);z.in=(z.in||0)+dt;if(z.in>.9){z.in=0;hail.poison=max(hail.poison||0,2.6*lrSoft())}}else z.in=0;if(random()<dt*3)parts.push({x:z.x+(random()-.5)*z.r*1.4,y:z.y+(random()-.5)*z.r*.8,z:1,vx:0,vy:0,vz:10,g:0,t:0,l:.6,c:'#c8f07a',s:2})}
    else if(z.k==='vent'){const p=mod(z.t,5.2),was=z.p??p;z.p=p;if(p>4.1&&p<4.7){if(random()<dt*120)parts.push({x:z.x+(random()-.5)*z.r,y:z.y+(random()-.5)*8,z:2,vx:(random()-.5)*20,vy:0,vz:90+random()*50,g:50,t:0,l:.6,c:random()<.4?'#fff0b0':random()<.5?'#ffb63f':'#e2552c',s:random()<.4?3:2});if(was<=4.1){z.hit=0;if(hypot(z.x-h.x,z.y-h.y)<150)puff(z.x,z.y,16,'#ffb63f',60,90);lrOthers(z.x,z.y,z.r,.14)}if(!z.hit&&lrIn(z,h,2))z.hit=lrHurt(.13,'burn')?1:0}}
    else if(z.k==='bones'&&hypot(z.x-h.x,z.y-h.y)<11){z.gone=1;puff(z.x,z.y,14,'#e4dcc8',50,50)}}
  dn.haz=dn.haz.filter(z=>!z.gone);if(web&&h.act?.n!=='roll'&&!M('noSlow'))hail.slow=max(hail.slow||0,.15);lrSlip+=((ice?1:0)-lrSlip)*ease(ice?14:9,dt);
  for(const g of dn.gifts)if(hypot(g.x-h.x,g.y-h.y)<13&&!h.fly){g.got=1;lrGift(g.k)}dn.gifts=dn.gifts.filter(g=>!g.got);
  if(dn.jarF&&!foes.includes(dn.jarF))dn.jarF=null;if(L==='vessel'&&dn.jarXY&&!dn.jarF){const[x,y]=dn.jarXY;if(hypot(x-h.x,y-h.y)<230){const f=pwThing({m:MONS.lich,lv:LV,mhp:round(maxHp()*2.2)},'jar',x,y,1);f.kin=f;f.lr=1;dn.jarF=f}}
  /* stones that fall, a bell that tolls, a gust, a wail */
  dn.fall=dn.fall.filter(q=>{q.t+=dt;if(q.t<q.l)return true;puff(q.x,q.y,18,'#b8a898',60,50);fx.push({k:'crack',x:q.x,y:q.y,t:0,l:.8,s:floor(random()*99)},{k:'ringfx',x:q.x,y:q.y,t:0,l:.35,c:'#d8c8b0'});if(hypot(q.x-h.x,(q.y-h.y)*1.4)<q.r+2)lrHurt(.12,'');lrOthers(q.x,q.y,q.r,.14);return false});
  dn.next-=dt;
  if(L==='rocks'&&dn.next<=0){dn.next=6+random()*4;if(!cfg.calm)cam.shake=max(cam.shake,2.6);for(let i=0;i<6;i++){const a=random()*TAU,r=i?26+random()*80:random()*10,x=h.x+cos(a)*r,y=h.y+sin(a)*r*.75;if(!solidGround(x,y))dn.fall.push({x,y,r:14+random()*5,t:-i*.12,l:1.1})}}
  if(L==='bones'&&dn.next<=0){dn.next=16;dn.bell=1.6;for(const z of dn.haz.filter(z=>z.k==='bones').slice(0,4)){z.gone=1;lrOrphan('skeleton',z.x,z.y)}dn.haz=dn.haz.filter(z=>!z.gone)}
  if(L==='wail'&&dn.next<=0){dn.next=20+random()*6;dn.dim=6;lrWake(h.x,h.y,280);fx.push({k:'ringfx',x:h.x,y:h.y,t:0,l:.6,c:'#c9d8ff'})}
  if(L==='maze'&&dn.next<=0)dn.next=lrShift()?16+random()*8:3;
  if(L==='storm'){if(dn.next<=0){dn.next=9+random()*4;dn.gust={a:random()*TAU,t:0,l:4}}const q=dn.gust;if(q){q.t+=dt;const c=cos(q.a),s=sin(q.a);if(random()<dt*90)parts.push({x:h.x-c*110+(random()-.5)*220,y:h.y-s*110+(random()-.5)*220,z:random()*16,vx:c*260,vy:s*260,vz:0,g:0,t:0,l:.7,c:random()<.5?'#f2d8a0':'#d8b878',s:random()<.3?3:2});
      if(q.t>1){const v=58*min(1,(q.t-1)*3)*dt,lee=o=>dn.props.some(p=>{if(!p.r)return false;const x=o.x-p.x,y=o.y-p.y,al=x*c+y*s;return al>0&&al<34&&abs(x*s-y*c)<p.r+7})||solidGround(o.x-c*18,o.y-s*18);if(!lee(h)&&!h.dash&&!h.leap&&h.act?.n!=='roll')tryMove(h,c*v*lrSoft(),s*v*lrSoft(),4);for(const f of foes)if(f.hp>0&&!f.gone&&!f.lead&&hypot(f.x-h.x,f.y-h.y)<260&&!lee(f))tryMove(f,c*v*.7,s*v*.7,4)}if(q.t>q.l)dn.gust=null}}
  dn.bell=max(0,dn.bell-dt);dn.dim=max(0,dn.dim-dt)};
/* a monster of the dream has fallen; true for things of the place */
const lrFell=f=>{if(!dn||!dn.haz)return;if(f.lr){dn.jar=1;dn.jarXY=null;if(!cfg.calm)cam.shake=3;fx.push({k:'column',x:f.x,y:f.y,t:0,l:.9,c:['#ffffff','#cdaeff']})}else if(dn.law==='bones'&&!f.kin&&!f.lead&&dn.haz.length<40)dn.haz.push({k:'bones',x:round(f.x),y:round(f.y),r:9,s:floor(random()*6),t:0})};
let lrBoss=f=>{f.pwThing=1;if(dn.law==='vessel')f.lrBack=dn.jar?0:2};
/* the deathless one stands up again while its vessel is whole */
const lrBack=s=>{if(!(s.lrBack>0)||!dn||dn.jar)return false;s.lrBack--;return pwDown(s,{hp:.4},'Deathless','#cdaeff')};
/* the wrong stair leads back to the start, and something followed */
const lrLie=()=>{const[x,y]=dn.in;arrive(x,y);fx.push({k:'dnfade',x,y,t:0,l:.9});const T=DNK[dn.th];for(let i=0;i<2;i++){const p=pwSpot(x,y,40,70);if(p){const f=addFoe(MONS[T.ids[floor(random()*4)]]||MONS.skeleton,p[0],p[1],dn.lab?lbLv():max(1,LV+dn.fl-1),{});f.mad=true}}lrFriend()};
const lrGreed=c=>{if(dn.law!=='greed'||c.dn===2)return;for(const id of['mummy','scarabswarm','scarabswarm']){const p=pwSpot(c.x,c.y,24,54);if(p)lrOrphan(id,p[0],p[1])}if(!cfg.calm)cam.shake=3};
const lrDark=d=>dn&&dn.law?clamp(d+(dn.law==='webs'?.03:0)+(dn.dim>0?.12*min(1,dn.dim):0)-(lrM('light')?.14:0),0,.97):d;
const lrGlow=()=>lrM('light')?150:dn&&dn.dim>0?84-34*min(1,dn.dim):84;

/* ---------- pictures ---------- */
const lrPics={},lrBlob=(k,r,s)=>lrPics[k+round(r)+'-'+s]??=(()=>{const w=ceil2(r*2.3)+4,h=ceil2(w/1.4),[c,g]=cv(w,h),P={ice:[[196,230,250],[170,212,242],[226,246,255],[120,170,212]],bog:[[96,128,52],[74,102,44],[142,176,74],[46,62,40]],glow:[[74,58,128],[58,46,104],[150,120,220],[40,34,76]]}[k];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const u=(x-w/2)/r,v=(y-h/2)/r*1.4,a=atan2(v,u),e=hypot(u,v)-(1+noise(cos(a)*1.7+s*9,sin(a)*1.7,2301)*.22);if(e>0){continue}let q=e>-.09?3:noise(x/7+s*20,y/4,2302)>.22?2:noise(x/11,y/6+s*20,2303)>.05?1:0;if(k==='ice'&&e<-.15&&abs(mod(x+y*2.1+s*7,23)-5)<1.1&&noise(x/9,y/9,2304)>-.1)q=2;g.fillStyle='rgba('+P[q].join()+','+(k==='ice'?q===3?.75:.82:.92)+')';g.fillRect(x,y,1,1)}return c})();
const lrDraw=c=>[c.width,c.height],lrGround=()=>{if(!dn||!dn.haz)return;const see=z=>abs(z.x-cam.x)<VW/2+50&&abs(z.y-cam.y)<VH/2+50;
  for(const z of dn.haz){if(!see(z))continue;if(z.k==='ice'||z.k==='bog'){const c=lrBlob(z.k==='bog'&&dwOf()?'glow':z.k,z.r,z.s),[w,h]=lrDraw(c);ctx.imageSmoothingEnabled=false;ctx.drawImage(c,X(z.x-(w>>1)),Y(z.y-(h>>1)),w*K,h*K)}
    else if(z.k==='web'){const ry=z.r/1.4;ctx.globalAlpha=(z.burn?z.burn:1)*.62;for(let i=0;i<8;i++){const q=i/8*TAU+z.s;line(z.x,z.y,z.x+cos(q)*z.r,z.y+sin(q)*ry,1,'#e8ecf6')}for(const u of[.36,.68,1])for(let i=0;i<8;i++){const a=i/8*TAU+z.s,b=(i+1)/8*TAU+z.s,m=(a+b)/2,k=u*.84;line(z.x+cos(a)*z.r*u,z.y+sin(a)*ry*u,z.x+cos(m)*z.r*k,z.y+sin(m)*ry*k,1,'#c6cee0');line(z.x+cos(m)*z.r*k,z.y+sin(m)*ry*k,z.x+cos(b)*z.r*u,z.y+sin(b)*ry*u,1,'#c6cee0')}ctx.globalAlpha=1}
    else if(z.k==='vent'){const p=mod(z.t,5.2),hot=p>3&&p<4.8?min(1,(p-3)):p>=4.8?1-(p-4.8)/.4:0;disc(z.x,z.y,z.r*.62,'#2b1520',.55);for(let i=0;i<7;i++){const a=i/7*TAU+z.s,r=z.r*(.35+H(i,z.s,2311)*.5);line(z.x,z.y,z.x+cos(a)*r,z.y+sin(a)*r/1.4,hot>.5?2:1,hot>.6?'#ffe08a':hot>.1?'#ff8a3a':'#a03a28')}if(hot>.05){disc(z.x,z.y,z.r*hot,'#ff7a3a',.3*hot);lamps.push({x:z.x,y:z.y,s:null})}}
    else if(z.k==='bones'){const c=wlSpr('bones');ctx.drawImage(c,X(z.x-(c.width>>1)),Y(z.y-(c.height>>1)),c.width*K,c.height*K);if(dn.next<3){ctx.globalAlpha=.6*(1-dn.next/3);oval(z.x,z.y,9,5,'#c9b8ff',1,26,time*4,3);ctx.globalAlpha=1}}
    else if(z.k==='clue'){disc(z.x,z.y,z.r,'#ffe27a',.14);oval(z.x,z.y,z.r,z.r/1.4,'#d8b878',1,50);pwSign(z.i,z.x,z.y,'#ffe9a0');lamps.push({x:z.x,y:z.y+4,s:null})}else if(z.k==='sign'){pwSign(z.i,z.x,z.y,'#ffe9a0');lamps.push({x:z.x,y:z.y+6,s:null})}}
  for(const q of dn.fall)if(q.t>0){const p=q.t/q.l;disc(q.x,q.y,q.r,'#120c1c',.2+.35*p);oval(q.x,q.y,q.r,q.r/1.4,'#fff0dc',1,round(q.r*3),0,3)}};
/* stones in the air, over everyone */
const lrOver=()=>{if(!dn||!dn.fall)return;for(const q of dn.fall)if(q.t>q.l*.45){const u=(q.t/q.l-.45)/.55,y=q.y-(1-u*u)*130,r=5;for(let j=-r;j<=r;j++){const w=round(sqrt(r*r-j*j)*1.1);ctx.fillStyle=j<-1?'#b8a898':j<3?'#8a7a70':'#5c4e4e';ctx.fillRect(X(q.x-w),Y(y+j),w*2*K,K)}}
  if(dn.bell>0){ctx.globalAlpha=.16*dn.bell;ctx.fillStyle='#c9b8ff';ctx.fillRect(0,0,view.width,view.height);ctx.globalAlpha=1}};
const lrGiftDraw=g=>{const y=g.y-9+(cfg.calm?0:sin(time*2.2+g.x)*2),R=NSIGN[LRGIFT[g.k][1]]||NSIGN.star;lamps.push({x:g.x,y:g.y+8,s:null,dim:.34});shade(SH.s,g.x,g.y,.3);const r=8;for(let j=-r;j<=r;j++){const w=round(sqrt(r*r-j*j));ctx.fillStyle='#231c3a';ctx.fillRect(X(g.x-w-1),Y(y+j),(w*2+2)*K,K);if(abs(j)<r){const v=round(sqrt((r-1)**2-j*j));ctx.fillStyle=j<-3?'#a8e4ff':j<3?'#6fb8e8':'#4a86c8';ctx.fillRect(X(g.x-v),Y(y+j),v*2*K,K)}}
  ctx.fillStyle='#ffffff';const k=round(K*.66),n=9,x0=X(g.x)-round(n*k/2),y0=Y(y)-round(R.length*k/2);R.forEach((q,j)=>[...q].forEach((c,i)=>{if(c==='x')ctx.fillRect(x0+i*k,y0+j*k,k,k)}));if(random()<.2)parts.push({x:g.x+(random()-.5)*18,y:g.y,z:random()*8,vx:0,vy:0,vz:14,g:0,t:0,l:.7,c:'#c9f2ff',s:1})};
/* what the hero carries from this dream, for the Hero sheet */
const lrList=()=>{if(!dn?.got?.length)return'';const n={};for(const k of dn.got)n[k]=(n[k]||0)+1;return Object.entries(n).map(([k,v])=>LRGIFT[k][0]+(v>1?' ×'+v:'')).join(', ')};
