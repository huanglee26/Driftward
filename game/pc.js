'use strict';
/* Playing on a computer, and with a controller (the owner, 30 Dec 2026). Loaded last. The phone keeps its stick and arcs: nothing here acts until a mouse,
   a keyboard next to a mouse, or a controller is used, and a finger on the screen brings the phone's buttons back.
   pcDev is what the player used last: 'touch', 'key' (mouse and keyboard) or 'pad'. Names start with pc. The look is in pc.css.
   Three layouts (the owner, 31 Dec 2026), cfg.pcLay, chosen in Settings:
   'lol'  as in League of Legends: right click walks, attacks or uses what it lands on; Q W E R are the skills; left click strikes toward the pointer.
   'wasd' the first plan: W A S D walks, left click strikes toward the pointer, 1 to 4 are the skills.
   'pad'  a controller. It works in the other two as well, as soon as it is used; here a mouse that is only moved does not take over from it.
   Mouse and keys roll and parry with two keys. Skills: press shows the reach, letting go casts at the pointer.
   Bow: hold for the wide volley, with Shift for the straight line, the same two shots as on the phone. */
const pcFine=matchMedia('(hover:hover) and (pointer:fine)');
let twoOn=false,twoPads=null,twoAwake=null; // two players in one window: set by split.js
let pcDev='touch',pcPS=false;const pcMouse={x:0,y:0,down:false,at:-9,seen:false},pcBtn=[];
const pcOpen=()=>[...document.querySelectorAll('.sheet')].find(s=>!s.hidden)||(pcDev==='pad'&&!smBox.hidden?smBox:null);
const pcPlay=()=>!pcOpen()&&$('loading').hidden;
cfg.pcRumble=saved.pcRumble!==false;cfg.pcLay=['lol','wasd','pad'].includes(saved.pcLay)?saved.pcLay:'lol';
const pcLol=()=>cfg.pcLay==='lol';

/* ---------- which buttons are on the screen ---------- */
const PCLAB={lol:{strike:'Click',swap:'X',s0:'Q',s1:'W',s2:'E',s3:'R',roll:'Space',pcPa:'D',ctx:'F',fly:'T',ride:'T',summon:'B',bMenu:'Esc'},
 wasd:{strike:'Click',swap:'R',s0:'1',s1:'2',s2:'3',s3:'4',roll:'Space',pcPa:'Right',ctx:'E',fly:'F',ride:'T',summon:'B',bMenu:'Esc'},
 pad:{strike:'RT',swap:'X',s0:'LT',s1:'LB',s2:'RB',s3:'Y',roll:'B',pcPa:'',ctx:'A',fly:'↑',ride:'↑',summon:'View',bMenu:'Menu'},
 ps:{strike:'R2',swap:'□',s0:'L2',s1:'L1',s2:'R1',s3:'△',roll:'○',pcPa:'',ctx:'✕',fly:'↑',ride:'↑',summon:'Share',bMenu:'☰'}};
const PCBAR=['swap','strike','s0','s1','s2','s3','roll','pcPa','ctx'],PCTOP=['ride','fly','summon','bMenu'];
{const b=E('button','act arc');b.id='pcPa';b.setAttribute('aria-label','Parry');b.innerHTML=PASVG.parry;$('acts').append(b);press('pcPa',()=>pcParry())}
const pcTag={};{const a=E('div','');a.id='pcKeys';a.setAttribute('aria-hidden','true');for(const k of PCBAR){const t=pcTag[k]=E('kbd','k-'+k);a.append(t)}$('acts').append(a);
 for(const k of PCTOP){const t=pcTag[k]=E('kbd','k-'+k);t.setAttribute('aria-hidden','true');$('menu').append(t)}}
const pcShow=()=>{const c=document.body.classList,wide=innerWidth>=(twoOn?560:700)&&(pcDev==='pad'||innerHeight>=(twoOn?250:520)),on=pcDev!=='touch'&&wide;c.toggle('pc',on);c.toggle('pcpad',pcDev==='pad');c.toggle('pcslim',on&&innerWidth<790);c.toggle('pckey',pcDev==='key'&&on);
  document.documentElement.style.setProperty('--pcz',on?clamp(min(innerHeight/860,innerWidth/1300),1,2.6).toFixed(3):1);pcTwo=pcDev==='key';const L=PCLAB[pcDev==='pad'?pcPS?'ps':'pad':pcLol()?'lol':'wasd'];for(const k in pcTag)pcTag[k].textContent=L[k];pcTags();if(!$('mapSheet').hidden)drawMap()};
const pcTags=()=>{for(const k of PCBAR){const b=$(k);pcTag[k].hidden=!pcTag[k].textContent||b.hidden||b.style.visibility==='hidden'}if($('pcPa').hidden!==!!hero.fly)$('pcPa').hidden=!!hero.fly;/* only on a change: the observer below watches it */for(const k of PCTOP){const b=$(k),t=pcTag[k];t.hidden=b.hidden||!b.offsetWidth;/* one under the other, as in a high window: the key stands beside its button */const up=$('menu').offsetHeight>$('menu').offsetWidth*1.3;t.style.left=b.offsetLeft+(up?b.offsetWidth+22:b.offsetWidth/2)+'px';t.style.top=up?b.offsetTop+b.offsetHeight/2-8+'px':''}};
const pcUse=d=>{if(d===pcDev||d==='key'&&!pcFine.matches)return;if(pcDev==='pad'){pcPadOff()}pcDev=d;pcDrop();pcShow();if(typeof pcHelp==='function')pcHelp()};
addEventListener('resize',pcShow);{const o=new MutationObserver(pcTags);for(const k of[...PCBAR,...PCTOP])o.observe($(k),{attributes:true,attributeFilter:['hidden','style']})}

/* ---------- where he aims ---------- */
let pcStick=null; // the right stick: {dx,dy,mag} while it is pushed
/* from the hero, or the monster a Tamer is linked with, to the pointer, in art pixels */
const pcPoint=()=>{const u=view.width/innerWidth/K,o=tmEye(),dx=OX+pcMouse.x*u-o.x,dy=OY+pcMouse.y*u-(o.y-6),l=hypot(dx,dy)||1;return{dx:dx/l,dy:dy/l,l}};
/* reach: how far the shot or skill goes, so that the pointer can choose the distance too */
const pcDir=reach=>{if(pcDev==='key'&&pcMouse.seen){const p=pcPoint();return{dx:p.dx,dy:p.dy,mag:clamp(p.l/(reach||120),.05,1)}}return pcDev==='pad'&&pcStick?{...pcStick}:null};
const pcLocked=r=>!(pcDev==='key'&&pcLol())&&lockT&&lockT.hp>0&&!lockT.gone&&hypot(lockT.x-hero.x,lockT.y-hero.y)-lockT.r<r;
/* a blow goes to the monster that is locked, else where the player points. J on the keyboard keeps going to the nearest */
let pcHit=''; // what presses the attack now: 'mouse' or 'pad'
pcAim=()=>{if(pcHit==='go')return null;if(pcDev==='key'?!(pcHit==='mouse'||performance.now()-pcMouse.at<350):pcDev!=='pad'||!pcStick)return null;const t=WT[curW().type],r=t.far||(t.hits[0].r||20)+26;return pcLocked(r)?null:pcDir(r)};
const pcReach=()=>{const W=curW();return W.type==='gun'?gunOf(W).far||WT.gun.far:WT[W.type].far||120};

/* ---------- what can be done ---------- */
const pcAttack=(on,by)=>{if(on){if(pcHit==='go')pcEase();if(pcHit||hero.fly||!pcPlay())return;pcHit=by;if(tmL){tmHeld=true;tmStrike();return}wpDown();pcDraw()}else if(pcHit===by){pcDraw();if(by==='mouse')pcMouse.at=performance.now();tmHeld=false;if(!tmL)wpUp();pcHit=''}};
/* while a bow or gun is held, the aim follows the hand */
const pcDraw=()=>{const d=hero.draw;if(!d||!pcHit||pcHit==='go')return;const a=pcDir(pcReach());if(pcDev==='key'){const lk=pcLocked(pcReach());d.aim=a&&!lk?{...a,fan:!d.gun&&!pcShift}:null;if(lk&&!d.gun&&pcShift){const l=hypot(lockT.x-hero.x,lockT.y-hero.y)||1;d.aim={dx:(lockT.x-hero.x)/l,dy:(lockT.y-hero.y)/l,mag:1}}}else d.aim=a};
/* a roll goes the way he walks by key, else toward the pointer. On a controller one button still does both, as on the phone */
const pcRoll=()=>{if(!pcPlay())return;pcStop();if(tmL){tmRoll();return}if(!pcTwo){paPress();return}const k=hypot(aim.x,aim.y)>.15,p=pcMouse.seen&&!k?pcPoint():null,x=aim.x,y=aim.y;if(p){aim.x=hero.dx=p.dx;aim.y=hero.dy=p.dy}act('roll');if(p){aim.x=x;aim.y=y}};
const pcParry=()=>{if(!pcPlay()||hero.fly)return;pcStop();if(!tmL)act('parry')};
const pcSwap=()=>{if(!pcPlay()||hero.fly)return;if(tmL)tmNext();else swapWeapon()};
const pcDoIt=()=>{if(pcPlay()&&!$('ctx').hidden)$('ctx').click()};
const pcFly=()=>{if(!pcPlay())return;if(!$('fly').hidden)$('fly').click();else if(!$('ride').hidden)$('ride').click()};
const pcMenu=id=>{if(id)$(id).click();else $('bMenu').click()};
/* lock: the monster nearest to the pointer, or to where he looks; again for the next one, and off after the last */
const pcLock=step=>{if(!pcPlay()||hero.fly)return;const l=foes.filter(f=>f.hp>0&&!f.gone&&hypot(f.x-hero.x,f.y-hero.y)<190);if(!l.length){lockT=null;return}const p=pcDev==='key'&&pcMouse.seen?pcPoint():null,x=p?hero.x+p.dx*p.l:hero.x+hero.dx*30,y=p?hero.y+p.dy*p.l:hero.y+hero.dy*30;
  if(step){l.sort((a,b)=>atan2(a.y-hero.y,a.x-hero.x)-atan2(b.y-hero.y,b.x-hero.x));const i=l.indexOf(lockT);lockT=l[i<0?0:(i+step+l.length)%l.length]}else{l.sort((a,b)=>hypot(a.x-x,a.y-y)-hypot(b.x-x,b.y-y));lockT=lockT===l[0]||lockT&&!p?null:l[0]}if(lockT)lockT.mad=true};

/* skills: pressing shows the reach, letting go casts. pcSk is the one held now */
let pcSk=null,pcShift=false;
const pcSkill=(i,by)=>{if(pcSk||!pcPlay()||hero.fly)return;if(tmL){pcSk={i,by,tm:true};$('s'+i).classList.add('down');return}
  const id=G.skills[i][0];if(!id)return;if(by==='pad'?pcBtn[13]:pcShift){pcNext(i);return}const s=effSkill(id);if(!s)return;if(cdLeft(s.id)>0){useSkill(id);return}pcSk={i,by,id,s};$('s'+i).classList.add('down');pcSkAim()};
const pcSkAim=()=>{if(!pcSk||pcSk.tm)return;const r=pcSk.s.range||120,d=pcLocked(r)?null:pcDir(r);if(d)aiming={s:pcSk.s,...d,x:false};else aiming=null};
const pcCast=(by,no)=>{const q=pcSk;if(!q||q.by!==by)return;pcSkAim();const a=aiming;pcSk=null;aiming=null;$('s'+q.i).classList.remove('down');if(no||!pcPlay())return;if(q.tm){if(tmL){const d=pcDir();tmPress(q.i,d?atan2(d.dy,d.dx):undefined)}return}a?useSkill(q.id,{dx:a.dx,dy:a.dy,mag:a.mag}):useSkill(q.id)};
/* the next reserve skill of a button takes its place */
const pcNext=i=>{const c=G.skills[i],l=[1,2,3].filter(j=>c[j]);if(!l.length)return;const a=[c[0],...l.map(j=>c[j])];a.push(a.shift());c[0]=a[0];l.forEach((j,k)=>c[j]=a[k+1]);skillButtons();save()};
/* everything that is held is let go: another device, a page that opens, a window that loses the focus */
const pcDrop=()=>{if(pcSk){$('s'+pcSk.i).classList.remove('down');pcSk=null;aiming=null}if(pcHit){pcHit='';tmHeld=false;wpUp(true)}pcMouse.down=pcMouse.right=false;pcStop()};
addEventListener('blur',()=>{pcShift=false;pcDrop()});

/* ---------- walking by click ----------
   pcWay is what he is on his way to: {k:'go'} a spot, {k:'foe',o} a monster to fight, {k:'use',o} a person, a door, a thing. L is the way round what stands between.
   All it does is write aim, like the stick: walls, water, friends and a Tamer's link go through the game's own step. */
let pcWay=null;
const pcMe=()=>tmEye(),pcFree=(x,y)=>!blocked(x,y,4,pcMe().mode??1);
const pcFoes=()=>foes.some(f=>f.mad&&f.hp>0&&!f.gone&&hypot(f.x-hero.x,f.y-hero.y)<200);
const pcEase=()=>{if(pcHit!=='go')return;pcHit='';tmHeld=false;wpUp(true)};
const pcStop=()=>{if(!pcWay)return;pcEase();pcWay=null;aim.x=aim.y=0;readKeys()};
/* a straight walk with nothing in between */
const pcLine=(x,y,X2,Y2)=>{const n=Math.ceil(hypot(X2-x,Y2-y)/4);for(let i=1;i<=n;i++)if(!pcFree(x+(X2-x)*i/n,y+(Y2-y)*i/n))return false;return true};
/* the way round: A* over steps of 8 within the screen. Without a way it leads to the nearest spot that can be reached */
const pcPath=(tx,ty)=>{const m=pcMe(),S=8,W=floor((VW/2+40)/S),H2=floor((VH/2+40)/S),w=W*2+1,x0=m.x,y0=m.y;tx=clamp(tx,x0-W*S,x0+W*S);ty=clamp(ty,y0-H2*S,y0+H2*S);
  if(!pcFree(tx,ty)){let b=null,d=1e9;for(let r=6;r<=48&&!b;r+=6)for(let i=0;i<16;i++){const x=tx+cos(i/16*TAU)*r,y=ty+sin(i/16*TAU)*r;if(pcFree(x,y)){const q=hypot(x-x0,y-y0);if(q<d){d=q;b=[x,y]}}}if(b)[tx,ty]=b}
  if(pcLine(x0,y0,tx,ty))return[[tx,ty]];
  const seen=new Map,free=(i,j)=>{const k=(j+H2)*w+i+W;let v=seen.get(k);if(v===undefined){v=abs(i)<=W&&abs(j)<=H2&&(!i&&!j||pcFree(x0+i*S,y0+j*S));seen.set(k,v)}return v};
  const gi=round((tx-x0)/S),gj=round((ty-y0)/S),h=(i,j)=>hypot(i-gi,j-gj),G2=new Map([[0,0]]),from=new Map,key=(i,j)=>(j+H2)*w+i+W,done=new Set;G2.clear();G2.set(key(0,0),0);let open=[[h(0,0)*1.15,0,0]],best=[0,0],bh=h(0,0),n=0;
  while(open.length&&n<1500){let a=0;for(let q=1;q<open.length;q++)if(open[q][0]<open[a][0])a=q;const[,i,j]=open[a];open[a]=open[open.length-1];open.pop();const k=key(i,j);if(done.has(k))continue;done.add(k);n++;const e=h(i,j);if(e<bh){bh=e;best=[i,j]}if(e<1)break;
    for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++){if(!u&&!v||!free(i+u,j+v)||u&&v&&(!free(i+u,j)||!free(i,j+v)))continue;const q=key(i+u,j+v);if(done.has(q))continue;const c=G2.get(k)+(u&&v?1.42:1);if(c<(G2.get(q)??1e9)){G2.set(q,c);from.set(q,[i,j]);open.push([c+h(i+u,j+v)*1.15,i+u,j+v])}}}
  const L=[];let c=best;while(c&&(c[0]||c[1])){L.unshift([x0+c[0]*S,y0+c[1]*S]);c=from.get(key(...c))}if(bh<1.5&&L.length&&pcLine(...L[L.length-1],tx,ty))L.push([tx,ty]);
  /* corners that can be cut are cut */const R=[];let at=[x0,y0],i=0;while(i<L.length){let j=L.length-1;while(j>i&&!pcLine(...at,...L[j]))j--;R.push(at=L[j]);i=j+1}return R};
/* what lies under the pointer: a monster first, then people, doors and things */
const pcUses=()=>[...folk.filter(f=>!f.dead&&!f.home&&!f.foe).map(o=>[o,o.x,o.y,10,30]),...(dn?[dn.up,dn.goal,...dn.more||[]].filter(Boolean):sitesNear(hero.x,hero.y,max(VW,VH)*.6).filter(s=>(s.kind!=='tale'||styFound(s.id))&&SITE[s.kind]?.[1])).map(o=>[o,o.x,o.y,17,40]),...svSites().map(o=>[o,o.x,o.y+7,12,28]),...(dn?[]:bnAll).filter(q=>!BNK[q.k].bird).map(o=>[o,o.x,o.y,10,18]),...[tvFay].filter(Boolean).map(o=>[o,o.x,o.y,12,28]),...[tvStand].filter(Boolean).map(o=>[o,o.x-6,o.y+11,16,40]),...chests.filter(c=>!c.open).map(o=>[o,o.x,o.y,11,18])];
const pcSpot=()=>{const p=pcPoint(),m=pcMe();return[m.x+p.dx*p.l,m.y-6+p.dy*p.l]};
const pcPick2=()=>{const[x,y]=pcSpot();let b=null,bd=1e9;for(const f of foes){if(f.hp<=0||f.gone||!dkSeen(f))continue;const z=f.z||0,h=dpH(f.m);if(abs(x-f.x)<max(9,f.r+5)&&y<f.y+7&&y>f.y-z-h-5){const d=hypot(x-f.x,y-f.y+z+h/2);if(d<bd){bd=d;b={k:'foe',o:f}}}}if(b)return b;
  for(const[o,X2,Y2,w,h]of pcUses())if(abs(x-X2)<w&&y<Y2+8&&y>Y2-h){const d=hypot(x-X2,y-Y2+h/2);if(d<bd){bd=d;b={k:'use',o}}}return b};
const pcPlace=o=>o===tvStand?[o.x-6,o.y+11]:svSites().includes(o)?[o.x,o.y+8]:[o.x,o.y];
/* can he use it from where he stands, and doing it: just what the changing button does */
const pcReady=o=>ctxObj&&(ctxObj===o||ctxObj.s===o)||folk.includes(o)&&hypot(o.x-hero.x,o.y-hero.y)<(o.vil?18:28);
const pcTake=o=>{if(ctxObj&&(ctxObj===o||ctxObj.s===o)&&!$('ctx').hidden)$('ctx').click();else if(folk.includes(o))talk(o)};
/* a right click. first: the press itself; held down, the spot follows the pointer */
const pcOrder=first=>{if(!pcPlay()||hero.fly||tvTrip)return;if(first){const u=tmL?null:pcPick2(),f=tmL&&pcPick2()?.k==='foe'?pcPick2():u;if(f){pcStop();pcWay={...f,L:[],at:-9,best:1e9,t:time};if(f.k==='foe'){lockT=f.o;f.o.mad=true}pcMark(f.o.x,f.o.y,f.k==='foe'?'#ff7a59':'#9ff0e0',f.k==='foe'?f.o:null);pcMouse.right=false;return}}
  const[x,y]=pcSpot();if(first){pcStop();pcMark(x,y,'#9ff0e0')}
  if(pcWay?.k==='go'&&hypot(pcWay.x-x,pcWay.y-y)<3)return;const L=pcWay?.k==='go'?pcWay.L:[],at=pcWay?.k==='go'?pcWay.at:-9;pcWay={k:'go',x,y,L,at,best:1e9,t:time,new:true}};
/* A: the nearest enemy, or the one that is locked */
const pcNear=()=>{const m=pcMe(),l=foes.filter(f=>f.hp>0&&!f.gone&&dkSeen(f)&&hypot(f.x-m.x,f.y-m.y)<180);if(!l.length)return false;const o=l.includes(lockT)?lockT:l.sort((a,b)=>hypot(a.x-m.x,a.y-m.y)-hypot(b.x-m.x,b.y-m.y))[0];pcStop();pcWay={k:'foe',o,L:[],at:-9,best:1e9,t:time};lockT=o;o.mad=true;return true};
const pcMelee=()=>{const t=WT[curW().type];return t.far?0:(t.hits[0].r||20)};
let pcWas=null;
const pcWalk=()=>{const m=pcMe(),w0=pcWas;pcWas={x:m.x,y:m.y,m};if(!pcWay)return;
  /* carried off to another place, a page, the air, a stun: the walk is over */
  if(w0&&w0.m===m&&hypot(m.x-w0.x,m.y-w0.y)>70||w0&&w0.m!==m||hero.fly||tvTrip||pcOpen()||hail.stun>0||G.hp<=0){pcStop();return}
  const q=pcWay,o=q.o;if(q.k==='foe'&&(o.hp<=0||o.gone||!foes.includes(o))){pcStop();return}if(q.k==='use'&&folk.includes(o)&&(o.dead||o.home)){pcStop();return}
  const[x,y]=q.k==='go'?[q.x,q.y]:pcPlace(o),d=hypot(x-m.x,y-m.y);
  if(q.k==='foe'){const far=tmL?0:pcMelee()?0:pcReach()*.82,r=(far||(tmL?22:pcMelee()))+o.r+(pcHit==='go'?7:-2);if(d<r&&(!far||d<o.r+30||pcLine(m.x,m.y,m.x+(x-m.x)*(1-(o.r+8)/d),m.y+(y-m.y)*(1-(o.r+8)/d)))){aim.x=aim.y=0;q.best=1e9;q.L=[];pcStrike(o,d);return}pcEase()}
  if(q.k==='use'&&pcReady(o)){pcStop();pcTake(o);return}
  const near=q.k==='go'?3:q.k==='use'?6:2;
  if(d<near){if(q.k==='use'&&time-q.t<1.2&&!chests.includes(o)){aim.x=aim.y=0;return}pcStop();return}
  /* a new way: at first, when the end has moved, when he is stuck */
  const now=performance.now(),e=q.L[q.L.length-1];if(!e||(q.new||q.k!=='go'&&hypot(q.px-x,q.py-y)>10)&&now-q.at>160){q.L=pcPath(x,y);q.at=now;q.px=x;q.py=y;q.new=false;q.best=1e9;q.t=time;if(!q.L.length){pcStop();return}}
  while(q.L.length>1&&hypot(q.L[0][0]-m.x,q.L[0][1]-m.y)<5){q.L.shift();q.best=1e9}
  const g=q.L[0],l=hypot(g[0]-m.x,g[1]-m.y),last=q.L.length===1;if(last&&l<2.5){if(q.k==='use'&&time-q.t<1.6){aim.x=aim.y=0;return}pcMouse.right?(aim.x=aim.y=0):pcStop();return}
  if(l<q.best-1.5||hero.act||hero.draw){q.best=l;q.t=time}else if(time-q.t>.45){if(q.again>1){pcStop();return}q.again=(q.again||0)+1;q.L=pcPath(x,y);q.best=1e9;q.t=time;if(!q.L.length){pcStop();return}return}
  const s=last&&q.k==='go'?clamp(l/9,.3,1):1;aim.x=(g[0]-m.x)/l*s;aim.y=(g[1]-m.y)/l*s};
/* in reach: the weapon's own way to strike, as if the button were held. A bow is drawn halfway and sent off in a line */
const pcStrike=(o,d)=>{lockT=o;if(pcSk||pcHit&&pcHit!=='go')return;if(tmL){if(!pcHit){pcHit='go';tmHeld=true}tmStrike();return}
  if(!pcHit){if(hero.act&&!hero.act.done)return;pcHit='go';wpDown();return}const h=hero.draw;if(h){if(!h.gun)h.aim={dx:(o.x-hero.x)/(d||1),dy:(o.y-hero.y)/(d||1),mag:1};if(!h.gun?h.t>=WPDRAW.half+.04:h.gun!=='auto'&&!hero.act&&wpLeft(curW())>0){pcHit='';wpUp()}}else if(!atkHeld)pcHit=''};
/* the mark on the ground, or round what he is going for: four arrows that close in. rpg.js draws it with the other effects */
const pcMark=(x,y,c,o)=>fx.push({k:'pcmark',x,y,o,t:0,l:.45,c});
const pcMarkDraw=(f,q)=>{const x=f.o?.x??f.x,y=f.o?.y??f.y,r=(f.o?.r||0)+3+(cfg.calm?3:9*(1-q)**2);ctx.globalAlpha=1-q*q;for(const c of['#231c3a',f.c])for(let i=0;i<4;i++){const a=i/4*TAU+Math.PI/4,u=cos(a),v=sin(a)*.7,w=c===f.c?1:3;for(let j=0;j<5;j++)for(const k of j<3?[-j,j]:[0])dot(x+u*(r+j)-v*k-w/2,y+v*(r+j)+u*k*.7-w/2,w,c)}ctx.globalAlpha=1};

/* ---------- mouse ---------- */
const pcTouch=e=>{if(e.pointerType==='touch')pcUse('touch');else if(e.pointerType==='mouse'){pcMouse.x=e.clientX;pcMouse.y=e.clientY;if(e.type==='pointerdown'||pcDev!=='pad'||cfg.pcLay!=='pad'&&hypot(e.movementX||0,e.movementY||0)>3){pcMouse.seen=true;pcUse('key')}}};
/* one button of the mouse goes down or up over the world */
const pcBut=(n,on)=>{if(!on){if(n===0){pcMouse.down=false;pcAttack(false,'mouse')}else if(n===2)pcMouse.right=false;return}
  if(pcOpen()){closeSheets();return}if(n===1){pcLock();return}
  if(n===2){if(pcSk){pcCast(pcSk.by,true);return}if(!pcLol()){pcParry();return}pcMouse.right=true;pcOrder(true);return}
  if(n!==0)return;pcMouse.down=true;if(hero.fly)return;const u=pcPick2();
  /* a left click on somebody he can speak with, or a thing he can use, close by, does just that */
  if(u&&u.k==='use'&&pcReady(u.o)&&!pcFoes()){pcStop();pcTake(u.o);return}
  if(pcWay?.k==='foe')pcStop();pcAttack(true,'mouse')};
addEventListener('pointerdown',e=>{pcTouch(e);if(e.pointerType!=='mouse'||!pcFine.matches||e.target!==view)return;e.stopImmediatePropagation();e.preventDefault();document.activeElement?.blur?.();if(!smBox.hidden)smShut();pcBut(e.button,true)},true);
/* a second button that goes down or up while the first is held comes as a move */
addEventListener('pointermove',e=>{pcTouch(e);if(e.pointerType==='mouse'&&e.button>=0&&pcFine.matches){const on=!!(e.buttons&[1,4,2][e.button]);if(!on||e.target===view)pcBut(e.button,on)}},true);
addEventListener('pointerup',e=>{if(e.pointerType==='mouse'){pcBut(e.button,false);if(!e.buttons){pcBut(0,false);pcBut(2,false)}}},true);
view.addEventListener('mousedown',e=>{if(e.button===1)e.preventDefault()});
$('map').addEventListener('wheel',e=>{e.preventDefault();if(performance.now()-(pcTouch.w||0)<90)return;pcTouch.w=performance.now();$(e.deltaY<0?'zIn':'zOut').click()},{passive:false});

/* ---------- keyboard: what engine.js, skills.js and rpg.js do not have ---------- */
const PCPAGE={m:'bMap',i:'bGear',c:'bHero',k:'bSkills',v:'bCards'};
/* what the letters do in the two layouts. Shift and a skill: the next reserve skill */
const PCK={lol:{q:0,w:1,e:2,r:3,1:0,2:1,3:2,4:3,' ':'roll',l:'roll',d:'parry',f:'use',x:'swap',t:'ride',a:'near',j:'near',s:'stop'},wasd:{1:0,2:1,3:2,4:3,' ':'roll',l:'roll',x:'parry',e:'use',q:'use',r:'swap',t:'ride',f:'fly',j:'near'}};
const pcKeyOf=e=>e.code?.startsWith('Digit')?e.code[5]:e.key.toLowerCase();
const pcDoKey=(a,k)=>{if(typeof a==='number')pcSkill(a,'k'+a);else if(a==='roll')pcRoll();else if(a==='parry')pcParry();else if(a==='use')pcDoIt();else if(a==='swap')pcSwap();else if(a==='ride'||a==='fly')pcFly();else if(a==='stop')pcStop();
  else if(a==='near'&&pcPlay()&&!hero.fly){if(pcLol()&&pcNear())return;pcAttack(true,'k')}};
addEventListener('keydown',e=>{if(!pcFine.matches||e.ctrlKey||e.metaKey||e.altKey)return;const k=pcKeyOf(e),sh=pcOpen();if(k!=='shift')pcUse('key');if(k==='shift')pcShift=true;const stop=()=>{e.preventDefault();e.stopImmediatePropagation()};
  if(typing(e)&&/^(text|password|search|number|textarea)$/.test(e.target.type)){if(k==='escape'){stop();e.target.blur()}return}
  if(k==='escape'){stop();if(e.repeat)return;if(pcSk){pcCast(pcSk.by,true);return}if(!$('loading').hidden)return;if(!smBox.hidden||pcBook){pcBook=false;smShut();return}sh?pcBack():pcMenu();return}
  if(PCPAGE[k]&&!e.repeat&&$('loading').hidden&&(!sh||!/^(talk|start)Sheet$/.test(sh.id))){stop();const b=$(PCPAGE[k]);if(b.getAttribute('aria-current')==='page')closeSheets();else b.click();return}
  if(sh){if(k.startsWith('arrow')&&e.target.type!=='range'){stop();pcGo(k.slice(5));return}if(sh.id==='talkSheet'&&k>='1'&&k<='9'){const b=[...$('talkRep').querySelectorAll('button')][k-1];stop();if(b&&!e.repeat)b.click();return}if(k==='tab'||k===' '||k==='enter')return;if(k.length===1)stop();return}
  if(k==='tab'){stop();if(!e.repeat)pcLock(e.shiftKey?-1:lockT?1:0);return}
  if(k===' '&&e.target.tagName==='BUTTON')e.target.blur();
  const a=PCK[pcLol()?'lol':'wasd'][k];if(a!==undefined){stop();if(!e.repeat)pcDoKey(a,k);return}
  if(k.startsWith('arrow')||!pcLol()&&'wasd'.includes(k))pcStop()},true);
addEventListener('keyup',e=>{if(e.key==='Shift')pcShift=false;const a=PCK[pcLol()?'lol':'wasd'][pcKeyOf(e)];if(typeof a==='number')pcCast('k'+a);else if(a==='near')pcAttack(false,'k')},true);

/* ---------- walking through a page with the arrows or a controller ---------- */
let pcAt=null; // the middle of the last chosen thing: pages are often built anew after a press
const pcList=()=>{const s=pcOpen();if(!s)return[];const l=[...s.querySelectorAll('button,input,select')];return l.filter(e=>{if(e.disabled||e.matches('.uxx')||!e.offsetWidth)return false;const r=e.getBoundingClientRect();return r.width>1&&getComputedStyle(e).visibility!=='hidden'})};
const pcMid=e=>{const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2,r]};
const pcPick=e=>{if(!e)return;document.body.classList.add('pcnav');document.querySelector('.pcsel')?.classList.remove('pcsel');e.classList.add('pcsel');e.focus({preventScroll:true,focusVisible:true});e.scrollIntoView({block:'center',inline:'nearest'});const m=pcMid(e);pcAt=[m[0],m[1]]};
/* the chosen thing; if the page was built anew, the one nearest to where it was */
const pcNow=()=>{const a=document.activeElement,l=pcList();if(l.includes(a))return a;if(!l.length)return null;const s=pcOpen();if(!pcAt||pcNow.s!==s.id){pcNow.s=s.id;const w=l.find(e=>!G.cls&&e.matches('.cbtn')||e.closest('#startList'));if(w)return w;const h=[...s.querySelectorAll('.row')][0];return l.find(e=>!h||!h.contains(e))||l[0]}return l.map(e=>[e,pcMid(e)]).sort((p,q)=>hypot(p[1][0]-pcAt[0],p[1][1]-pcAt[1])-hypot(q[1][0]-pcAt[0],q[1][1]-pcAt[1]))[0][0]};
const pcGo=d=>{const l=pcList();if(!l.length)return;const a=document.activeElement;if(!l.includes(a)||pcNow.s!==pcOpen().id){const n=pcNow();pcNow.s=pcOpen().id;pcPick(n);return}
  const r=pcMid(a)[2],v=d==='up'||d==='down',sg=d==='down'||d==='right'?1:-1;let b=null,bd=1e9;for(const e of l){if(e===a)continue;const q=pcMid(e)[2],go=v?sg>0?q.top-r.bottom:r.top-q.bottom:sg>0?q.left-r.right:r.left-q.right;if(go<-8)continue;const off=v?max(0,q.left-r.right,r.left-q.right):max(0,q.top-r.bottom,r.top-q.bottom);if(!v&&off>40)continue;const mid=v?abs(q.left+q.width/2-r.left-r.width/2):abs(q.top+q.height/2-r.top-r.height/2),s=max(0,go)+off*3+mid*.25;if(s<bd){bd=s;b=e}}
  if(!b&&!v)b=l[l.indexOf(a)+sg]; // nothing beside it: the next one in the order of the page, so that all can be reached
  if(b)pcPick(b);else pcOpen().scrollBy({top:v?sg*120:0})};
const pcPress=()=>{const e=pcNow();if(!e)return;if(e!==document.activeElement)pcPick(e);if(e.type==='text'){e.focus();return}const new1=!G.cls||pcOpen()?.id==='startSheet';e.click();/* the very first choices: on to the button that says yes */if(new1){const y=pcList().find(b=>b.matches('.go')&&(b.closest('.ccard')||b.closest('#startSheet')));if(y&&y!==e)pcPick(y)}};
/* back: out of a talk or a page; from the Look page to the Hero page, as its own button does */
const pcBack=()=>{const s=pcOpen();if(s===smBox){smShut();return}if(s?.id==='startSheet'||umShut())return;const b=s?.querySelector('[data-close]');b?b.click():closeSheets()};
const pcTab=n=>{const l=[...$('uxNav').querySelectorAll(':scope>button')].filter(b=>!b.hidden&&b.id!=='uxShut');if(!document.body.classList.contains('uxopen'))return;const i=l.findIndex(b=>b.getAttribute('aria-current')==='page');l[(i+n+l.length)%l.length].click();pcAt=null;pcNow.s=''};
const pcSub=n=>{const s=pcOpen();if(!s)return;if(s.id==='mapSheet'){$(n>0?'zIn':'zOut').click();return}const g=[...s.querySelectorAll('.seg,.grtabs')].find(g=>g.offsetWidth&&g.querySelectorAll('button').length>1);if(!g)return;const l=[...g.querySelectorAll('button')].filter(b=>!b.disabled),i=l.findIndex(b=>b.getAttribute('aria-pressed')==='true'||b.classList.contains('on'));const t=l[(i+n+l.length)%l.length];t.click();s.scrollTop=0;pcAt=null;pcNow.s=''};
addEventListener('pointerdown',()=>document.body.classList.remove('pcnav'),true);

/* ---------- controller: the browser's standard layout, so Xbox, PlayStation, Switch Pro and most others ----------
   0 A, 1 B, 2 X, 3 Y, 4 LB, 5 RB, 6 LT, 7 RT, 8 View, 9 Menu, 10 left stick, 11 right stick, 12 to 15 the cross */
const PCDZ=.18;let pcOn=-1,pcMoved=false,pcRep={d:'',t:0},pcHp=0,pcRow=0;
const pcPadOff=()=>{if(pcMoved){pcMoved=false;letGo()}pcStick=null;pcBtn.length=0;pcRep.d=''};
const pcPads=()=>{const l=[...(navigator.getGamepads?.()||[])].filter(p=>p&&p.connected);return twoPads?twoPads(l):l};
const pcAxis=(x,y)=>{const m=hypot(x,y);if(m<PCDZ)return null;const q=min(1,(m-PCDZ)/(.95-PCDZ));return{dx:x/m,dy:y/m,mag:q}};
const pcRumble=(a,b,ms)=>{if(!cfg.pcRumble||cfg.calm||pcDev!=='pad')return;const p=pcPads().find(p=>p.index===pcOn);p?.vibrationActuator?.playEffect?.('dual-rumble',{duration:ms,strongMagnitude:a,weakMagnitude:b})?.catch?.(()=>{})};
const pcDown=i=>{const sh=pcOpen();if(i===9){sh?pcBack():pcMenu();return}if(i===8){if(!sh||sh===smBox)smOpen();return}
  if(sh){if(i===0)pcPress();else if(i===1)pcBack();else if(i===4)pcTab(-1);else if(i===5)pcTab(1);else if(i===6)pcSub(-1);else if(i===7)pcSub(1);else if(i===3&&sh.id==='mapSheet')$('zMe').click();return}
  if(i===7)pcAttack(true,'pad');else if(i===0)pcDoIt();else if(i===1)pcSk?pcCast('pad',true):pcRoll();else if(i===2)pcSwap();else if(i===11)pcLock();else if(i===12)pcFly();else if(i===14)pcLock(-1);else if(i===15)pcLock(1);else{const s={6:0,4:1,5:2,3:3}[i];if(s!==undefined)pcSkill(s,'pad')}};
const pcUp=i=>{if(i===7)pcAttack(false,'pad');else if(pcSk?.by==='pad'&&{6:0,4:1,5:2,3:3}[i]===pcSk.i)pcCast('pad')};
const pcPadTick=(now,dt)=>{const l=pcPads();if(!l.length||!(twoAwake?twoAwake():document.hasFocus())){if(pcMoved||pcBtn.some(Boolean)){pcDrop();pcPadOff()}return}
  let p=l.find(p=>p.index===pcOn)||l[0];const alive=q=>q.buttons.some(b=>b.pressed||b.value>.5)||q.axes.slice(0,4).some(a=>abs(a)>.5);if(!alive(p))p=l.find(alive)||p;if(p.index!==pcOn){pcOn=p.index;pcBtn.length=0}
  if(alive(p)&&pcDev!=='pad'){pcPS=/054c|sony|playstation|dualshock|dualsense|wireless controller/i.test(p.id);pcUse('pad')}if(pcDev!=='pad')return;
  const L=pcAxis(p.axes[0]||0,p.axes[1]||0),R=pcAxis(p.axes[2]||0,p.axes[3]||0),sh=pcOpen();pcStick=R&&R.mag>.15&&!sh?R:null;
  for(let i=0;i<16;i++){const b=p.buttons[i],on=!!b&&(b.pressed||b.value>(pcBtn[i]?.25:.5));if(on===!!pcBtn[i])continue;pcBtn[i]=on;on?pcDown(i):pcUp(i)}
  if(sh&&$('loading').hidden){if(pcMoved){pcMoved=false;letGo()}
    const d=pcBtn[12]?'up':pcBtn[13]?'down':pcBtn[14]?'left':pcBtn[15]?'right':L&&L.mag>.45?abs(L.dx)>abs(L.dy)?L.dx<0?'left':'right':L.dy<0?'up':'down':'';
    if(d!==pcRep.d){pcRep={d,t:now+380};if(d)pcStepTo(d)}else if(d&&now>pcRep.t){pcRep.t=now+110;pcStepTo(d)}
    if(R){if(sh.id==='mapSheet'&&mv){mv.x+=R.dx*R.mag*dt*420*mapScale;mv.y+=R.dy*R.mag*dt*420*mapScale;drawMap()}else{const w=[...sh.querySelectorAll('.twrap')].find(q=>q.offsetWidth),q=w||sh;q.scrollBy(w?R.dx*R.mag*dt*900:0,R.dy*R.mag*dt*900)}}
    if(!pcList().includes(document.activeElement))pcPick(pcNow());return}
  pcRep.d='';if(L){pcMoved=true;const q=min(1,L.mag**1.2);aim.x=L.dx*q;aim.y=L.dy*q}else if(pcMoved){pcMoved=false;letGo()}};
/* left and right move a slider when one is chosen */
const pcStepTo=d=>{const a=document.activeElement;if(a?.type==='range'&&(d==='left'||d==='right')){d==='left'?a.stepDown():a.stepUp();a.dispatchEvent(new Event('input',{bubbles:true}));a.dispatchEvent(new Event('change',{bubbles:true}));return}pcGo(d)};

/* ---------- every frame ---------- */
let pcBook=false; // the binder was open a moment ago: its own Esc comes before ours
let pcLast=0,pcFlew=false,pcSee=0;
const pcTick=now=>{requestAnimationFrame(pcTick);const dt=min(.05,(now-pcLast)/1000);pcLast=now;if(!$('loading').hidden||document.hidden)return;pcPadTick(now,dt);if(pcDev==='touch')return;
  if((pcHit||pcSk)&&pcOpen())pcDrop();if(pcMouse.right&&!hero.fly)pcOrder();pcWalk();pcDraw();pcSkAim();pcBook=!smBox.hidden;
  if(pcDev==='key'&&now-pcSee>90){pcSee=now;const u=!pcOpen()&&pcMouse.seen&&!hero.fly?pcPick2():null;view.classList.toggle('pcfoe',u?.k==='foe');view.classList.toggle('pcuse',u?.k==='use')}
  /* in the air, holding the left button flies toward the pointer */
  if(hero.fly&&!tvTrip&&(pcMouse.down||pcMouse.right)&&pcDev==='key'&&!pcOpen()){const p=pcPoint(),m=clamp(p.l/70,0,1);aim.x=p.dx*m;aim.y=p.dy*m;pcFlew=true}else if(pcFlew){pcFlew=false;aim.x=aim.y=0;readKeys()}
  if(pcDev==='pad'){if(G.hp<pcHp-1&&G.hp>0){const q=clamp((pcHp-G.hp)/maxHp()*4,.25,1);pcRumble(q,q*.6,140)}if(paRowAt!==pcRow){pcRow=paRowAt;pcRumble(.2,1,110)}}pcHp=G.hp;pcRow=paRowAt};
requestAnimationFrame(pcTick);

/* ---------- Settings, part Controls: what does what, for the device in hand ---------- */
const PCALL=[['Shift + skill','Change to the reserve skill'],['Shift + hold attack','Bow: shoot in a line'],['Tab, middle click','Lock on to an enemy'],['T','Get on or off a mount'],['B, then 1 to 9','Binder, call a monster'],['C I K V M','Hero, Gear, Skills, Cards, Map'],['Esc','Menu']];
const PCHELP={lol:[['Right click','Walk. On an enemy: attack. On a person or door: go there and use it'],['Hold right click','Follow the pointer'],['Left click','Attack toward the pointer'],['Q W E R','Skills: hold to aim, let go to cast, Esc or right click to cancel'],['Space','Roll toward the pointer'],['D','Parry'],['A','Attack the nearest enemy'],['S','Stop'],['F','Talk, open, drink, seal'],['X','Swap weapons'],...PCALL],
 wasd:[['W A S D','Walk'],['Left click','Attack where you point, hold to keep going'],['Right click, X','Parry'],['Space','Roll'],['1 2 3 4','Skills: hold to aim, let go to cast, Esc to cancel'],['E','Talk, open, drink, seal'],['R','Swap weapons'],['F','Land'],...PCALL],
 pad:[['Left stick','Walk'],['RT','Attack, hold to keep going'],['Right stick','Aim attacks and skills'],['B','Roll while walking, parry while standing'],['LT LB RB Y','Skills: hold to aim, let go to cast, B to cancel'],['Cross down + skill','Change to the reserve skill'],['A','Talk, open, drink, seal'],['X','Swap weapons'],['Press right stick','Lock on to an enemy'],['Cross left, right','Next enemy'],['Cross up','Get on or off a mount'],['View','Binder, call a monster'],['Menu','Menu'],['In pages: LB RB','Next page'],['In pages: LT RT','Next part, or zoom on the map']]};
const PCPSN={RT:'R2',LT:'L2',RB:'R1',LB:'L1',A:'✕',B:'○',X:'□',Y:'△',View:'Create',Menu:'Options'};
const pcHelpBox=E('div','pchelp');
const pcHelp=()=>{const pad=cfg.pcLay==='pad';pcHelpBox.replaceChildren(...PCHELP[cfg.pcLay].map(([k,t])=>{const r=E('div','stat');r.append(E('b','',pad&&pcPS&&!/^Menu$/.test(k)?k.replace(/\b(RT|LT|RB|LB|A|B|X|Y|View|Menu)\b/g,m=>PCPSN[m]):k),E('span','',pad&&pcPS?t.replace(/\bB to\b/,'○ to'):t));return r}))};
{const[w,b]=bgFold('set controls','Keyboard, mouse and controller',false);const g=E('div','seg');g.id='pcLays';for(const[k,t]of[['lol','League style'],['wasd','WASD and mouse'],['pad','Controller']]){const q=E('button','',t);q.dataset.lay=k;q.onclick=()=>{cfg.pcLay=k;pcDrop();pcShow();pcHelp();save();pcLays()};g.append(q)}
 const pcLays=()=>{for(const q of g.children)q.setAttribute('aria-pressed',q.dataset.lay===cfg.pcLay)};pcLays();
 const l=E('label','ck'),i=E('input');i.type='checkbox';i.id='pcRumble';i.checked=cfg.pcRumble;i.onchange=()=>{cfg.pcRumble=i.checked;save()};l.append(i,'Controller vibration');b.append(g,pcHelpBox,l);$('setSheet').querySelector('.fold[data-key="set display"]').after(w)}
pcHelp();if(pcFine.matches)pcUse('key');else pcShow();
