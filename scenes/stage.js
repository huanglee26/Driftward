/* The director: plays a story scene from a list of steps. Rules: the staging guide (words chat). Names begin with dr.
   Not part of the game yet: scenes/build.py makes a test page from a copy of game/ and puts the hooks in there.
   A scene: {at:[lat,lon], hour, colour (0 grey to 1), hero:[x,y], look:[x,y], cast:{id:{...}}, things:[...], steps:[...], end:[...]}
   Places are art pixels from the middle of the scene. Steps are done one after another; ['all',a,b,...] runs some together. */
const DRSCENES={};let drOn=false,drS=null;                     // drS: the scene that is playing
const drCalm=()=>cfg.calm||matchMedia('(prefers-reduced-motion:reduce)').matches;
const drHour=()=>drOn?drS.hour??drS.d.hour:null;
const drWho=id=>id==='hero'?hero:drS.cast[id];
const drE=(t,id,p,txt)=>{const e=document.createElement(t);if(id)e.id=id;if(txt)e.textContent=txt;if(t==='button')e.type='button';p?.append(e);return e};

/* ---------- poses: today's body, with its arms and head put in other places ---------- */
const DRSIT=/^(seat|lap)/;
const drPose=(k,h,P,side,back,t)=>{const o=sin(t*5)>0?1:0;
  if(DRSIT.test(k)){P.sit='all';P.y=0;P.leg=[[0,0],[0,0]];P.arm=[0,0];P.hy=/down/.test(k)?1:0;if(/down/.test(k))P.eyes=1;
    if(/^lap/.test(k)){P.armTop=!back;P.arm=side?[[11,14],[12,14]]:[[5,15],[9,15]]}
    if(k==='seatlay'){P.armTop=!back;P.arm=side?[[13,12+o],[11,14]]:[[5,15],[9,15]]}
    if(k==='seatlute'||k==='seatflat'){const u=k==='seatlute'?o:0;P.armTop=!back;P.arm=side?[[9+u,15],[12,13]]:[[5+u,15],[11,13]];if(k==='seatflat')P.hy=1}
    if(k==='seatshake'){P.hy=1;P.eyes=1;P.hx=t<1.1?o?1:-1:0;P.armTop=!back;P.arm=side?[[9,15],[12,13]]:[[5,15],[11,13]]}
    if(k==='seatbeat'){const q=sin(t*7.5+h%7)>0?0:4;P.armTop=!back;P.arm=side?[[13,9+q],[11,14]]:[[4,10+q],[9,15]]}
    if(k==='seatwrite'){P.hy=1;P.armTop=!back;P.arm=side?[[12+o,14],[11,14]]:[[5,15],[8+o*2,15]]}
    if(k==='seatshow'){P.armTop=!back;P.arm=side?[[14,11],[12,13]]:[[5,13],[9,13]]}
    if(k==='seatpalms'){const p=t%1.2<.6;P.hy=1;P.armTop=!back;P.arm=side?[[12,12],[11,14]]:p?[[3,13],[11,13]]:[[4,14],[10,14]]}}
  else if(k==='down'){P.hy=1;P.eyes=1}
  else if(k==='give'){P.armTop=!back;P.arm=side?[[13,12],[12,13]]:back?[1,1]:[[5,14],[9,14]]}
  else if(k==='reach'){P.armTop=!back;P.hy=-1;P.arm=side?[[13,6],[11,8]]:back?[[4,7],[10,7]]:[[2,7],[13,7]]}
  else if(k==='no'){P.hx=t<1.3?o?1:-1:0}                                       // shakes their head
  else if(k==='point'){P.armTop=!back;P.arm=side?[[11,14],0]:[0,[14,11]]}      // to the right, without looking there
  else if(k==='wipe'){P.armTop=!back;P.hy=1;P.eyes=1;P.arm=side?[[12,8+o],0]:back?[1,0]:[[6+o,8],0]}
  else if(k==='lute'){P.armTop=!back;P.arm=side?[[9,15],[12,13]]:[[5,15],[11,13]]}
  else if(k==='rub'){P.armTop=!back;P.arm=side?[[10,14+o],[11,14]]:back?[1,1]:[[6,14+o],[8,15-o]]}
  else if(k==='hold2'){P.armTop=!back;P.hy=1;P.eyes=1;P.arm=side?[[13,12],[12,14]]:back?[1,1]:[[4,13],[10,13]]}
  else if(k==='dab'){P.armTop=!back;P.hy=1;P.eyes=1;P.arm=side?[[12,9+o],0]:back?[1,0]:[[6,9+o],0]}
};

/* ---------- things that stand there, drawn in code ---------- */
const DRART={},drArt=k=>DRMAKE[k]?DRART['m '+k]??=DRMAKE[k]():DRART[k]??=(()=>{const S={table:[26,14],stool:[8,7],sheet:[6,4],blanksheet:[6,4],pages:[7,8],blank:[6,7],wallpage:[7,9],nail:[2,2],book:[12,6],bookturn:[12,8],pen:[5,6],bucket:[9,9],bench:[26,10],bowl:[8,5],paper:[6,7],ladle:[12,9]}[k];if(!S)return null;const[v,g]=cv(...S),f=(x,y,w,h,q)=>{g.fillStyle=q;g.fillRect(x,y,w,h)},O='#2b2030';
  if(k==='bench'){f(0,0,26,6,O);f(1,1,24,4,'#b07a44');f(1,1,24,1,'#d8a468');f(9,2,1,3,'#8a5a30');f(17,2,1,3,'#8a5a30');f(2,6,4,4,O);f(20,6,4,4,O);f(3,5,2,4,'#7a5028');f(21,5,2,4,'#7a5028')}
  if(k==='table'){f(0,0,26,8,O);f(1,1,24,5,'#a8733e');f(1,1,24,1,'#cf9a5c');f(1,6,24,1,'#7a5028');f(7,2,1,3,'#96643a');f(17,2,1,3,'#96643a');f(2,8,4,6,O);f(20,8,4,6,O);f(3,8,2,5,'#7a5028');f(21,8,2,5,'#7a5028')}
  if(k==='stool'){f(0,0,8,3,O);f(1,1,6,1,'#b07a44');f(1,3,2,4,O);f(5,3,2,4,O)}
  if(k==='sheet'||k==='blanksheet'){f(0,0,6,4,'#8a7458');f(0,0,6,3,'#fff8e8');if(k==='sheet'){f(1,1,3,1,'#6a6488');f(3,2,2,1,'#9a94b0')}}
  if(k==='pages'){f(1,0,6,7,O);f(0,1,6,7,O);f(2,1,4,5,'#e8dcc0');f(1,2,4,5,'#fff8e8');f(2,3,2,1,'#6a6488');f(2,5,3,1,'#6a6488')}
  if(k==='blank'){f(0,0,6,7,O);f(1,1,4,5,'#fffdf4')}
  if(k==='wallpage'){f(0,0,7,9,'#5a4632');f(1,0,5,8,'#fff8e8');f(3,0,1,1,'#3a3440');f(2,2,3,1,'#6a6488');f(2,4,2,1,'#6a6488');f(2,6,3,1,'#6a6488')}
  if(k==='book'||k==='bookturn'){const y=k==='book'?0:2;f(0,y,12,6,'#5a3218');f(1,y,10,5,'#fff8e8');f(6,y,1,5,'#c8b890');f(2,y+1,3,1,'#6a6488');f(2,y+3,2,1,'#9a94b0');f(8,y+1,2,1,'#6a6488');if(k==='bookturn'){f(5,0,3,5,'#8a7458');f(5,0,2,4,'#fffdf4')}}
  if(k==='pen'){f(0,4,1,2,O);f(1,3,1,1,O);f(1,1,3,2,'#e8eef8');f(3,0,2,2,'#b8c4d8')}
  if(k==='bucket'){f(1,1,7,8,O);f(0,1,9,2,O);f(1,2,7,1,'#7ab0c8');f(2,3,5,5,'#a8733e');f(2,3,1,5,'#cf9a5c');f(2,5,5,1,'#8a94a4');f(1,0,1,1,O);f(7,0,1,1,O);f(2,0,5,1,'#8a94a4')}
  if(k==='nail'){f(0,0,2,2,'#2b2030');f(0,0,1,1,'#c8d0da')}
  if(k==='bowl'){f(0,0,8,3,O);f(1,3,6,1,O);f(2,4,4,1,O);f(1,1,6,2,'#8fa3c4');f(5,1,2,2,'#64789c');f(2,3,4,1,'#64789c');f(1,0,6,1,'#e8b04a');f(3,0,1,1,'#e0702a')}
  if(k==='paper'){f(0,0,6,7,O);f(1,1,4,5,'#fff8e8');f(2,2,2,1,'#6a6488');f(2,4,3,1,'#6a6488')}
  if(k==='ladle'){for(let i=0;i<8;i++){f(3+i,7-i,2,2,O)}for(let i=0;i<7;i++)f(4+i,7-i,1,1,'#c8d0da')}return v})();
const DRMAKE={},DRBIG={};   // art and large pictures that a scene's own file draws
const drThing=q=>DRMAKE[q.art]?(DRART['m '+q.art]??=DRMAKE[q.art]()):q.art==='pot'?nlArt('pot'):q.art==='lantern'?CITYART.lantern:q.art==='house'?cityHouse(vnOf({country:'United Kingdom',x:drS.x,y:drS.y}),30,2,0,0,false,{smoke:1}):drArt(q.art);

/* ---------- the start ---------- */
const drPlay=(id,done)=>{const d=DRSCENES[id];closeSheets();letGo();
  const x=round(xOf(d.at[1])),y=round(yOf(d.at[0]));arrive(x,y);clearLife();drUi();
  drS={id,d,x,y,cast:{},t:0,i:0,run:null,still:false,colour:d.colour,from:d.colour,ring:null,free:false,act:null,roam:null,extra:{},gone:false,fast:false,open:!!d.open,patch:null,air:[],goal:null,page:null,after:0,done};drOn=true;document.body.classList.add('drama');
  for(const[k,c]of Object.entries(d.cast))drS.cast[k]=actor({id:k,name:c.name,age:c.age||'adult',look:c.folk?FOLKS[c.folk].sprite:ctLook(c.look,'dr-'+k),follow:c.follow,out:c.out,x:x+c.at[0],y:y+c.at[1],nlp:null,vx:0,vy:0,mode:3});   // mode 3: they walk the path of the script, through nothing that would hold them
  /* the ground around the scene is cleared of what grows there; its own things can be bumped into */
  for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){const c=chunk(floor(x/C)+i,floor(y/C)+j,true);if(!c)continue;const near=p=>hypot(p.x-x,(p.y-y)*.9)<d.clear;c.props=c.props.filter(p=>!near(p));c.solid=c.solid.filter(p=>!near(p));
    for(const q of d.things)if(q.r){const X=x+q.at[0],Y=y+q.at[1];if(X>=(floor(x/C)+i)*C-20&&X<(floor(x/C)+i+1)*C+20&&Y>=(floor(y/C)+j)*C-20&&Y<(floor(y/C)+j+1)*C+20)c.solid.push({x:X,y:Y,r:q.r,dep:q.dep||6})}}
  Object.assign(hero,{x:x+d.hero[0],y:y+d.hero[1],vx:0,vy:0,act:null,dir:1,nlp:null,still:0,wade:false,has:'',mark:false,sing:0});cam.x=x+d.look0[0];cam.y=y+d.look0[1]+drWide();cam.shake=0;drZoom();
  for(const s of d.set||[])drDo(s)(9);drNext()};
const drNext=()=>{if(drS.over)return;const L=drS.d.steps;drS.run=drS.i<L.length?drDo(L[drS.i++]):null;if(!drS.run)drEnd()};
/* what is true afterwards is written once. Playing to the end and skipping both come here */
const drEnd=()=>{const s=drS;if(s.over)return;s.over=true;s.run=null;s.still=false;s.act=s.roam=s.page=null;s.extra={};$('drFade').classList.remove('on');drClean();for(const q of s.d.end){const f=drDo(q);f(9)}s.free=!s.d.last;s.after=0;$('drSkip').hidden=true;$('drTap').hidden=true;s.done?.('end')};
/* a choice that is remembered is never skipped: before it stands ['stop', what is true by then], and skipping goes there, asks, and ends */
const drSkipNow=()=>{const S=drS,L=S.d.steps,k=L.findIndex((s,i)=>i>=S.i&&s[0]==='stop');if(k<0||S.fast){drEnd();return}drClean();S.still=false;S.act=S.roam=S.page=S.run=null;S.extra={};S.fast=true;for(const q of L[k][1])drDo(q)(9);S.i=k;drNext()};
const drSkip=()=>{if(!drS||drS.over)return;const v=$('drFade');v.classList.add('on');setTimeout(()=>{if(!drS.over)drSkipNow();v.classList.remove('on')},drCalm()?0:260)};

/* a scene is seen from closer by than the game: 4 screen pixels for each art pixel on a phone, not 3 */
const drZoom=()=>{const d=window.devicePixelRatio||1,k=max(1,round((innerWidth<700||innerHeight<500?drS?.d.zoom?.[innerWidth<700?0:1]||4:5)*d));if(k!==K){K=k;VW=view.width/K;VH=view.height/K;ctx.imageSmoothingEnabled=false}};

/* straight to the spot. The walk of the streets (nlWalk) swerves by chance when somebody sets off, and a scene must look the same each time */
const drWalk=(o,x,y,v,dt)=>{const a=x-o.x,b=y-o.y,d=hypot(a,b);o.pace=min(v,(o.moving?o.pace||0:0)+v*7*dt);if(d<=o.pace*dt+.01){o.x=x;o.y=y;o.pace=0;return true}const q=o.pace*dt/d;o.x+=a*q;o.y+=b*q;o.vx=a/d*o.pace;o.vy=b/d*o.pace;o.moving=true;o.ph+=o.pace*dt/30*TAU;o.still=0;nlFace(o,x,y);return false};

/* ---------- the steps. Each gives a function that is called with dt until it says true ---------- */
const drDo=s=>{const[k,a,b,c]=s,S=drS,o=typeof a==='string'?drWho(a):null;let t=0;
  switch(k){
  case'all':{let L=s.slice(1).map(drDo);return dt=>{L=L.filter(f=>!f(dt));return!L.length}}
  case'wait':return dt=>(t+=dt)>=a;
  case'place':return()=>{o.x=S.x+b;o.y=S.y+c;o.vx=o.vy=0;o.moving=false;return true};
  /* nobody can get stuck: after four seconds they are simply there */
  case'walk':{const X=S.x+b[0],Y=S.y+b[1],v=c||34;return dt=>{if(!t&&DRSIT.test(o.nlp?.k))o.nlp=null;/* whoever sits gets up first */t+=dt;if(t>4||dt>1){o.x=X;o.y=Y;o.vx=o.vy=0;o.moving=false;return true}if(drWalk(o,X,Y,v,min(dt,.05))){o.vx=o.vy=0;o.moving=false;return true}return false}}
  case'face':return()=>{if(b==='down'||b==='up'){o.dir=b==='up'?1:0}else if(b==='left'||b==='right'){o.dir=2;o.flip=b==='left'?-1:1}else{const q=drWho(b);nlFace(o,q.x,q.y)}return true};
  case'pose':return()=>{o.nlp=b?{k:b,t:0,tool:'none'}:null;o.still=0;return true};
  case'hold':return()=>{o.has=b||'';return true};
  case'ink':return()=>{o.ink=true;return true};
  /* the player walks up by themselves; the scene goes on when they are near */
  case'inky':return()=>{o.inky=true;return true};
  case'near':{S.roam={};S.goal=a;return()=>{if(hypot(hero.x-S.x-a[0],hero.y-S.y-a[1])>b)return false;S.roam=null;hero.vx=hero.vy=0;hero.moving=false;return true}}
  /* whoever stands in the way steps aside: [x0,y0,x1,y1] is the place to leave free */
  case'aside':{const x=o.x-S.x,y=o.y-S.y;return x<b[0]||y<b[1]||x>b[2]||y>b[3]?()=>true:drDo(['walk',a,c,26])}
  /* over and over until the player has done b: people live before a scene begins */
  case'while':{const f=drDo(b);let g=null;return dt=>{if(f(dt)){drBubble(null);return true}if(!g||g(dt))g=drSub(a);return false}}
  /* somebody comes up to somebody, c away, on the side they are on */
  case'come':{const q=drWho(b),w=c||11,s=o.x<q.x?-1:1;return drDo(['walk',a,[q.x+s*w-S.x,q.y-S.y],s?26:26])}
  /* at the end of a scene: near somebody, wherever that is. Does nothing when a is there already */
  case'beside':return()=>{const q=drWho(b);if(hypot(o.x-q.x,o.y-q.y)>c+6){o.x=q.x+c;o.y=q.y;o.moving=false}nlFace(o,q.x,q.y);return true};
  case'sing':return()=>{o.sing=b;return true};
  case'air':return()=>{for(const n of S.air)if(!n.st)n.st=S.t;return true};              // the notes stop in the air, and fall
  case'airout':return()=>{S.air.forEach((n,i)=>n.out??=S.t+.35+i*.9/S.air.length);return true}; // the notes stop in the air, and go out, one after the other
  case'flood':return()=>{S.flood=a;return true};                                 // notes everywhere in the sky
  case'bloom':{const l=c||0;return dt=>{t+=dt;const q=l?min(1,t/l):1;S.bloom=a?{x:S.x+a[0],y:S.y+a[1],r:b*q*(2-q)}:null;return q>=1}} // colour in one circle, the rest stays as it is
  case'dip':return()=>{S.dip=S.t;S.fifth=(S.fifth||0)+1;return true};            // the light moves
  /* the player may do something as often as they like, and walks away when they've had enough: [at, word, r, what happens, way out, r] */
  case'again':{let g=null;const go=()=>{S.act={word:b,at:{x:S.x+a[0],y:S.y+a[1]},r:c,hit:false};S.roam={};S.goal=s[5]},no=()=>{S.act=S.roam=null;hero.vx=hero.vy=0;hero.moving=false};go();return dt=>{if(g){if(g(dt)){g=null;go()}return false}if(S.act.hit){no();g=drSub(s[4]);return false}if(hypot(hero.x-S.x-s[5][0],hero.y-S.y-s[5][1])>s[6])return false;no();return true}}
  case'mark':return()=>{o.mark=b;return true};
  case'hop':return()=>{o.hop=S.t;return true};
  case'out':return()=>{o.out=b;return true};
  case'under':return()=>{o.under=b;return true};                     // the bubble under the feet, when it would hide somebody
  case'set':return()=>{S[a]=b;return true};
  case'patch':return()=>{S.patch=b?{who:a,r:b,a:c}:null;return true};
  case'seq':return drSub(s.slice(1));
  case'put':return()=>{S.extra[a]=b;return true};
  case'take':return()=>{delete S.extra[a];return true};
  case'stop':return()=>{$('drSkip').hidden=true;return true};
  case'gone':return()=>{S.gone=a;return true};
  /* reading: a finger goes along under the lines, and a few notes float up */
  case'read':{const l=a;return dt=>{t+=dt;const p=S.page;if(p){p.read=min(1,t/l);if(!drCalm()&&floor(t/.7)!==floor((t-dt)/.7))(p.notes??=[]).push({x:8+H(floor(t/.7),1,3304)*30,t:0,k:floor(t/.7)%2})}return t>=l}}
  case'finger':return()=>{if(S.page)S.page.read=null;return true};
  case'fade':return dt=>{if(!t)$('drFade').classList.add('on');return(t+=dt)>(drCalm()?.05:.4)};
  /* a page seen from close by: in, flip, press (what was written shows for a moment), out */
  case'page':case'hands':case'verse':case'card':case'wall':case'leaf':{const l=b||.35;return dt=>{t+=dt;const q=min(1,t/l),p=S.page??={kind:k,on:0,face:0,w:1,ink:0};if(a==='in')p.on=q;if(a==='out')p.on=1-q;if(a==='flip'){p.w=drCalm()?1:abs(cos(q*Math.PI));if(q>=.5&&!p.did){p.did=1;p.face^=1}}if(a==='press')p.ink=min(1,sin(q*Math.PI)*1.8);if(q>=1){p.did=0;p.w=1;p.ink=0;if(a==='out')S.page=null}return q>=1}}
  case'still':return()=>{S.still=a;return true};
  case'look':{const a=s[1]==='hero'?[clamp(hero.x-S.x-6,-30,30),hero.y-S.y-18]:s[1];S.focus=a;const x0=cam.x,y0=cam.y,l=b||1;return dt=>{t+=dt;const q=min(1,t/l),e=q*q*(3-2*q);cam.x=x0+(S.x+a[0]-x0)*e;cam.y=y0+(S.y+a[1]+(innerWidth>innerHeight&&c||drWide())-y0)*e;return q>=1}}
  case'colour':{const l=b||0,at=c&&drWho(c);S.from=S.colour;return dt=>{t+=dt;const q=l?min(1,t/l):1;if(q>=1||drCalm()||!at){S.ring=null;S.colour=S.from+(a-S.from)*q}else S.ring={x:at.x,y:at.y-10,r:q*q*(3-2*q)*hypot(VW,VH)*.8,to:a};return q>=1}}
  /* a bubble: a turn, a breath, then the words. A tap goes on; with a time, it goes on by itself */
  case'say':{let up=false;return dt=>{t+=dt;if(t<.3)return false;if(!up){up=true;drBubble(o,b,!c);S.tap=false}if(c?t-.3>=c:S.tap&&t>.55){S.tap=false;drBubble(null);return true}S.tap=false;return false}}
  /* the player does something: the button shows near the person, and nothing hurries */
  case'do':{S.act={word:b,at:o||{x:S.x+a[0],y:S.y+a[1]},r:c||20,hit:false};S.roam=s[4]?{}:null;return()=>{if(!S.act.hit)return false;S.act=S.roam=null;hero.vx=hero.vy=0;hero.moving=false;return true}}
  case'ask':{let up=false,sub=null;S.pick=null;return dt=>{if(!up&&(t+=dt)>.3){up=true;drAsk(a)}if(S.pick===null)return false;if(!sub){$('drAsk').hidden=true;S.chose=S.pick;if(b){/* remembered at once, before the scene is over */(S.facts??={})[b]='ab'[S.pick];(G.drs??={})[b]='ab'[S.pick];save();if(S.fast){drEnd();return true}$('drSkip').hidden=false}sub=drSub(a[S.pick][1])}return sub(dt)}}
  case'note':return()=>{(S.facts??={})[a]=b;return true};
  case'call':return()=>{a();return true}
  }throw Error('no such step: '+k)};
const drSub=L=>{let i=0,f=null;return dt=>{for(;;){if(!f){if(i>=L.length)return true;f=drDo(L[i++])}if(!f(dt))return false;f=null}}};

/* ---------- every frame ---------- */
const drStep=dt=>{const S=drS;drZoom();time+=dt;S.t+=dt;if(!S.still)S.anim=(S.anim||0)+dt;
  if(S.run){let n=0;while(S.run&&n++<20&&S.run(n>1?0:dt))drNext()}
  for(const o of[hero,...Object.values(S.cast)]){if(o.nlp&&!S.still)o.nlp.t+=dt;if(!o.moving&&!S.still&&!(o===hero&&(S.act||S.free||S.roam))){o.still+=dt;o.ph+=(round(o.ph/Math.PI)*Math.PI-o.ph)*ease(18,dt)}}
  /* the player walks when there is something to do, and afterwards */
  hero.act=hero.draw=null;if(S.act||S.free||S.roam){heroStep(dt);const B=S.d.box;if(B){hero.x=clamp(hero.x,S.x+B[0],S.x+B[2]);hero.y=clamp(hero.y,S.y+B[1],S.y+B[3])}const m=S.roam?S.d.clear*.95:S.free||B?1e9:S.d.room,x=hero.x-S.x,y=hero.y-S.y,l=hypot(x,y);if(l>m&&!S.free){hero.x=S.x+x/l*m;hero.y=S.y+y/l*m}}
  if(S.roam){const[x,y]=S.focus||S.d.look;cam.x+=((hero.x+S.x+x)/2-cam.x)*ease(3,dt);cam.y+=((hero.y-6+S.y+y)/2-cam.y)*ease(3,dt)}
  if(S.page?.notes&&!S.still)S.page.notes=S.page.notes.filter(n=>(n.t+=dt)<2.6);
  if(S.free){const r=S.d.inside,x=r?S.x+S.d.look[0]+(hero.x-S.x)*.6:hero.x,y=r?S.y+S.d.look[1]+(hero.y-S.y-10)*.35:hero.y-6;cam.x+=(x-cam.x)*ease(cfg.cam*.6,dt);cam.y+=(y-cam.y)*ease(cfg.cam*.6,dt);}
  if(S.over){S.after+=dt;S.d.after?.(S)}
  if(!S.still){for(const o of[hero,...Object.values(S.cast)])if(o.sing&&!drCalm()){o.nt=(o.nt||0)+dt*o.sing;while(o.nt>1){o.nt--;S.air.push({x:o.x+4+random()*8,y:o.y-14,t:0,k:random()*6,y0:o.y+2})}}
    if(S.flood)for(S.fl=(S.fl||0)+dt*S.flood;S.fl>1&&!drCalm();S.fl--)S.air.push({x:cam.x+(random()-.5)*VW,y:cam.y+(random()*.8-.35)*VH,t:0,k:random()*6,y0:1e9});
    for(const n of S.air){if(n.out)continue;n.t+=dt;if(n.st){const q=S.t-n.st;if(q>.35){n.v=(n.v||0)+130*dt;n.y=min(n.y0,n.y+n.v*dt)}}else{n.y-=8*dt;n.x+=sin(n.t*3+n.k)*5*dt}}S.air=S.air.filter(n=>n.out?S.t-n.out<.3:n.st?S.t-n.st<1.3:n.t<2.8)}
  for(const o of Object.values(S.cast))if(o.follow&&!S.run?.busy){const q=drWho(o.follow),d=hypot(q.x-o.x,q.y-o.y);if(d>15)drWalk(o,q.x+(o.x-q.x)/d*13,q.y+(o.y-q.y)/d*13,38,dt);else if(o.moving){o.moving=false;o.vx=o.vy=0;o.pace=0;nlFace(o,q.x,q.y)}}
  const w=S.act&&!S.act.hit&&hypot(hero.x-S.act.at.x,hero.y-S.act.at.y)<S.act.r?S.act.word:'',b=$('drAct');if(b.hidden!==!w)b.hidden=!w;if(w&&b.textContent!==w)b.textContent=w;
  const go=!!(S.act||S.free||S.roam);if(go!==S.go){S.go=go;$('drTap').hidden=go;document.body.classList.toggle('dramaGo',go);if(!go)letGo()}
  parts=parts.filter(p=>{p.t+=S.still?0:dt;p.x+=p.vx*dt;p.z+=S.still?0:p.vz*dt;return p.t<p.l});
  if(!S.still&&!drCalm())for(const q of S.d.things)if(q.steam&&random()<dt*5)parts.push({x:S.x+q.at[0]+random()*8-4,y:S.y+q.at[1],z:20,vx:random()*3-1,vy:0,vz:9,g:0,t:0,l:1.3,c:'#fff3e0',s:random()<.4?2:1});
  return true};

/* ---------- drawing ---------- */
const drBody=o=>{if(o===hero&&drS.gone)return;const y0=o.y,hq=o.hop?(drS.t-o.hop)/.4:1,hu=hq<1?sin(hq*Math.PI)*5:0,up=DRSIT.test(o.nlp?.k)?4:0,x0=o.x;/* whoever sings sways, and nobody in time */if(o.sing&&up&&!drCalm()&&!drS.still)o.x+=round(sin((drS.anim||0)*(1.7+H(round(x0-drS.x),3,3501)*.9)+x0));peAt(o,()=>{if(!up)shade(SH.s,o.x,o.y,.3)});o.y-=up+hu;peAt(o,()=>{compose(o);const s=o.has&&drArt(o.has),put=()=>{if(!s)return;const a=o.dir===2?hrHand[0]:[(hrHand[0][0]+hrHand[1][0])/2,(hrHand[0][1]+hrHand[1][1])/2];spr(s,round(o.x+a[0]-s.width/2+(o.dir===2?(o.flip<0?-1:1)*2:0)),round(o.y+a[1]-s.height/2-1))};
  if(o.dir===1)put();spr(hc,o.x-24,o.y-40);if(o.dir!==1)put();
  if(o.mark){const h=hrHand[0],p=drCalm()?1:.75+.25*sin(drS.t*5),x=o.x+h[0],y=o.y+h[1];ctx.globalAlpha=.3*p;dot(x-4,y-4,9,'#8fe4ff');ctx.globalAlpha=.55*p;dot(x-2,y-2,5,'#8fe4ff');ctx.globalAlpha=1;dot(x-1,y-1,2,'#ffffff')}
  if(o.inky&&o.dir!==1)for(const h of o.dir===2?[hrHand[0]]:hrHand){dot(o.x+h[0]-1,o.y-40+h[1]+40-1,2,'#3246b0')}
  if(o.ink&&o.dir!==1){const h=o.nlp&&/dab|down|hold|write/.test(o.nlp.k)?1:0,n=HRX+(o.dir===2?10:7),x=o.dir===2&&o.flip<0?22-n:n-24;for(const[a,b]of[[0,0],[1,0],[0,1]])dot(o.x+x+a,o.y-40+HRY+10+h+b,1,'#3246b0')}});o.y=y0;o.x=x0};
const drList=list=>{if(!drOn)return;const S=drS;if(S.d.inside)list.push({y:-1e12,d:()=>S.d.inside(S)});
  for(const q of[...S.d.things,...Object.values(S.extra)]){if(q.draw){list.push({y:S.y+q.at[1]+(q.by||0),d:()=>q.draw(S,S.x+q.at[0],S.y+q.at[1])});continue}const s=drThing(q),z=q.z||1,fl=q.fly,at=(S.anim||0),x=S.x+q.at[0]+(fl?sin(at*fl[1]+fl[2])*fl[0]:0),y=S.y+q.at[1]-(q.lift||0)+(fl?cos(at*fl[1]*1.3+fl[2])*fl[0]*.35:0),put=(s,x,y)=>ctx.drawImage(s,X(x),Y(y),s.width*z*K,s.height*z*K);list.push({y:S.y+q.at[1]+(q.by||0),d:()=>{if(q.shade!==0&&!q.lift)shade(SH.m,x,y-1,.25);if(q.art==='pot'){const o=floor((S.anim||0)*2)%2;put(drArt('ladle'),x+1,y-s.height*z-3+o)}put(s,x-s.width*z/2,y-s.height*z);if(q.lamp)lamps.push({x,y:y-(q.up||0),s:null,dim:q.lamp})}})}
  for(const o of Object.values(S.cast))if(!o.out)list.push({y:o.y,d:()=>drBody(o)})};
/* the grey: colour is taken out of the finished picture, outside a growing ring when it comes back */
const drGrey=(a,r)=>{if(a<=.01)return;const w=view.width,h=view.height;ctx.save();ctx.globalCompositeOperation='saturation';ctx.fillStyle='#808080';ctx.globalAlpha=a;ctx.beginPath();ctx.rect(0,0,w,h);if(r&&r.r>0)ctx.arc(X(r.x),Y(r.y),r.r*K,0,TAU,true);ctx.fill();ctx.restore()};
/* one thing, shown large: above the people when upright, beside them when sideways. Once in a scene, for what the scene is about */
const drPageBig=p=>{const tall=VH>VW,e=p.on*p.on*(3-2*p.on),k=K,hands=p.kind==='hands',W=26,H2=29,u=view.width/innerWidth,cx=round(tall?view.width/2:view.width*(p.kind==='verse'?.79:.735)),y=round((tall?80:70)*u-(1-e)*H2*k*.25);ctx.save();ctx.globalAlpha=e;
  if(p.kind==='card'){const m=MONS[drS.d.card],F=ucFront(m.tier,ucEl(m),false,34,48),s=evSprite(m,1).l,z=k*(tall?.95:.72),w=34*z,x=round(cx-w/2),g=drCalm()?.5:.5+.2*sin(drS.t*3),up=drCalm()?0:round(sin(drS.t*2.2)*.8);for(let i=3;i>0;i--){ctx.globalAlpha=e*g*.22;ctx.fillStyle='#ffe9a0';ctx.fillRect(round(x-i*k),round(y-i*k),round(w+2*i*k),round(48*z+2*i*k))}ctx.globalAlpha=e;ctx.drawImage(F,x,y,round(w),round(48*z));const q=min(1.5,24/s.width)*z;ctx.drawImage(s,round(cx-s.width*q/2),round(y+25*z-s.height*q/2+up*z),round(s.width*q),round(s.height*q));ctx.restore();return}
  if(p.kind==='wall'||p.kind==='leaf'){ctx.restore();DRBIG[p.kind](p,e,cx,y,k,tall);return}
  if(p.kind==='verse'){ctx.restore();drVerse(p,e,cx,y,k,u);return}
  if(hands){for(const s of[-1,1]){/* palms up the thumbs point out, backs up they point in */const v=drHand(p.face,s>0?1:0),w=v.width*k*max(.08,p.w),x=cx+s*11.5*k,m=(s<0)===!p.face;ctx.save();ctx.translate(round(x),y);if(!m)ctx.scale(-1,1);ctx.drawImage(v,round(-w/2),0,round(w),v.height*k);ctx.restore()}ctx.restore();return}
  const f=(a,b,c,d,q)=>{ctx.fillStyle=q;const x0=round(cx+(a-W/2)*k*p.w),x1=round(cx+(a+c-W/2)*k*p.w),y0=round(y+b*k),y1=round(y+(b+d)*k);ctx.fillRect(x0,y0,max(1,x1-x0),max(1,y1-y0))};
  ctx.globalAlpha=e*.35;f(2,2,W,H2,'#1a1430');ctx.globalAlpha=e;f(0,0,W,H2,'#2b2030');f(1,1,W-2,H2-2,p.face?'#efe4cc':'#fffdf4');f(W-2,1,1,H2-2,p.face?'#d8c8a6':'#e8dfc8');f(1,H2-2,W-2,1,p.face?'#d8c8a6':'#e8dfc8');f(20,1,5,1,'#d8ccb0');f(22,2,3,1,'#d8ccb0');f(24,3,1,1,'#d8ccb0');
  /* pressed lines: thin strokes that slope to the left, a verse of two lines, a gap, two lines. Nobody can read it */
  if(p.ink>0){ctx.globalAlpha=e*p.ink;const L=[4,8.5,15.5,20];L.forEach((Y,r)=>{let x=3;const end=[21.5,18,22,14][r];while(x<end-1.5){const n=1+floor(H(x*2,r,3301)*5);for(let i=0;i<n&&x<end;i++){const up=H(x*2,r,3302)>.68?1.5:0;for(let t=-up;t<2;t+=.5)f(x+t*.5,Y+t,.5,.5,'#c3b89f'),f(x+t*.5+.5,Y+t,.5,.5,'#ffffff');f(x+1,Y+2,.5,.5,'#cfc5ae');x+=1.5}x+=1.5}})}ctx.restore()};
/* a page of the old notebook, 46 by 31. This time the words can be read, and they lean to the left, like the lines that were pressed into page five */
const DRVERSE=['And one came late,','by the morning door,','and asked us what','the song was for.'];
const drVerse=(p,e,cx,y,k,u)=>{const W=46,f=(a,b,c,d,q)=>{ctx.fillStyle=q;ctx.fillRect(round(cx+(a-W/2)*k),round(y+b*k),round(c*k),round(d*k))};ctx.save();ctx.globalAlpha=e*.35;f(2,2,W,30,'#1a1430');ctx.globalAlpha=e;f(-3,0,W+3,30,'#3a2010');f(-2,1,3,28,'#e8dcc0');f(1,1,1,28,'#a89870');f(2,1,W-3,28,'#f8ecd0');f(2,1,2,28,'#e4d4ae');f(2,27,W-3,2,'#e4d4ae');f(W-2,1,1,28,'#dccba4');for(const[a,b]of[[40,4],[36,25],[8,26],[41,15]])f(a,b,1,1,'#e0cc9c');
  const font=n=>ctx.font=`500 ${n}px "Jersey 15",ui-monospace,monospace`;let fs=round(5.6*k);font(fs);const room=(W-13)*k,most=max(...DRVERSE.map(t=>ctx.measureText(t).width));if(most>room)font(fs=floor(fs*room/most));ctx.textAlign='left';ctx.textBaseline='alphabetic';const X0=cx+(6.4-W/2)*k,wid=[];DRVERSE.forEach((t,i)=>{wid[i]=ctx.measureText(t).width;ctx.save();ctx.translate(round(X0+(i%2)*k),round(y+(7+i*5.1+(i>1?1.2:0))*k));ctx.transform(1,0,.3,1,0,0);ctx.fillStyle='#34305c';ctx.fillText(t,0,0);ctx.restore()});p.wide=max(...wid)/k;
  if(p.read!=null){const q=min(3.999,p.read*4),i=floor(q),a=(X0+(i%2)*k+wid[i]*(q-i)-cx)/k+W/2-1.5,b=8+i*5.1+(i>1?1.2:0);/* it points up, from below the line */for(let n=0;n<7;n++){const s=n*.35;f(a+s-.7,b+n,4.4,1,'#2b2030')}f(a,b-.7,2.6,1,'#2b2030');for(let n=0;n<7;n++){const s=n*.35;f(a+s,b+n,3,1,'#f2c79a');f(a+s+2.2,b+n,.8,1,'#d49a68')}f(a+.6,b+.3,1.4,1.4,'#fde2c2')}
  for(const n of p.notes||[]){const q=n.t/2.6,a=n.x+sin(n.t*3+n.k)*1.5,b=-4-q*9;ctx.globalAlpha=e*min(1,(1-q)*2)*min(1,n.t*4);f(a-1,b+3,4,3,'#2b2030');f(a+1,b-2,2,6,'#2b2030');f(a+2,b-2,3,2,'#2b2030');f(a-.5,b+3.5,2.5,2,'#ffe08a');f(a+1.5,b-1.5,1,5.5,'#ffe08a')}ctx.restore()};
/* a hand, 22 by 27, thumb on the left: palm (0) or back (1). r 0: her left one, she writes with it, so the ink is on thumb, two fingers and along the outer edge. r 1: a few spots */
const DRHAND=[],drHand=(b,r)=>DRHAND[b+2*r]??=(()=>{const[v,g]=cv(22,27),f=(x,y,w,h,q)=>{g.fillStyle=q;g.fillRect(x,y,w,h)},O='#2b2030',s='#f2c79a',S='#d49a68',l='#fde2c2',I='#3d4f9e',D='#2c3a78',F=[[5,4],[9,2],[13,3],[17,7]];
  for(const[x,y]of F)f(x-1,y,5,14,O),f(x,y-1,3,1,O);f(4,12,17,10,O);f(5,22,14,1,O);f(0,11,4,5,O);f(1,10,2,1,O);f(1,15,4,3,O);f(2,17,4,3,O);f(4,22,16,5,O);f(5,23,14,4,'#5a7a4a');f(5,23,14,1,'#d8a840');f(17,24,2,3,'#46603a');
  f(5,12,15,9,s);f(6,21,12,1,S);f(1,11,2,4,s);f(1,14,3,3,s);f(3,16,3,3,s);for(const[n,[x,y]]of F.entries()){f(x,y,3,12,s);f(x+2,y,1,12,S);if(!b)f(x,y+6,2,1,S);else{f(x,y,2,2,l);f(x,y+7,2,1,S);f(x,12,2,1,l)}if(!r)for(const[u,w]of[[[0,4],[1,3],[2,2]],[[0,3],[1,5],[2,2]],[],[]][n])f(x+u,y,1,w,u===2?D:I)}
  for(const x of[8,12,16])f(x,y0(x),1,12-y0(x),O);if(!r){f(1,11,2,2,I);f(2,13,1,1,I)}f(18,13,2,8,S);
  if(!b){f(6,14,9,1,S);f(8,17,8,1,S);f(6,15,1,4,S);if(r){f(9,4,1,1,I);f(14,17,2,1,I)}else{f(18,12,2,6,I);f(17,14,1,3,D);f(18,18,1,2,I)}f(6,12,3,1,l)}else{f(9,15,1,4,S);f(13,15,1,4,S);if(r){f(9,5,1,1,I);f(13,14,1,1,I);f(6,17,1,1,D)}else{f(19,12,1,6,I);f(18,14,1,3,D);f(6,13,2,1,I)}}
  function y0(x){return x===8?3:x===12?3:7}return v})();
/* the colour is missing in one spot only */
const drGreyIn=(a,x,y,r)=>{ctx.save();ctx.globalCompositeOperation='saturation';ctx.fillStyle='#808080';ctx.globalAlpha=a;ctx.beginPath();ctx.arc(X(x),Y(y),r*K,0,TAU);ctx.fill();ctx.restore()};
/* a scene may look somewhat higher or lower on a wide screen */
const drWide=()=>innerWidth>innerHeight?drS.d.wide||0:0;
const drOver=()=>{const S=drS;if(S.ring){const a=1-S.colour,k=S.ring;drGrey(a*.5,{...k,r:k.r});drGrey(a*.5,{...k,r:max(0,k.r-9)})}else if(S.bloom){const a=1-S.colour,k=S.bloom;drGrey(a*.5,{...k});drGrey(a*.5,{...k,r:k.r*.86})}else drGrey(1-S.colour);S.d.over?.(S);if(S.patch){const o=drWho(S.patch.who),r=S.patch.r,a=S.patch.a;for(const n of[r,r*.85])drGreyIn(a*.5,o.x,o.y-6,n)}
  for(const n of S.air){const a=min(1,n.t*4)*(n.out?clamp(1-(S.t-n.out)/.3,0,1):n.st?clamp(1.3-(S.t-n.st),0,1):clamp((2.8-n.t)*1.5,0,1));ctx.globalAlpha=a;const x=round(n.x),y=round(n.y);dot(x-1,y-1,4,'#2b2030');dot(x+1,y-6,3,'#2b2030');dot(x+1,y-4,3,'#2b2030');dot(x+3,y-6,3,'#2b2030');dot(x,y,2,'#ffe08a');dot(x+2,y-5,1,'#ffe08a');dot(x+2,y-4,1,'#ffe08a');dot(x+2,y-3,1,'#ffe08a');dot(x+2,y-2,1,'#ffe08a');dot(x+2,y-1,1,'#ffe08a');dot(x+3,y-5,1,'#ffe08a');dot(x+4,y-4,1,'#ffe08a')}ctx.globalAlpha=1;if(S.page)drPageBig(S.page);
  /* the bubble follows the head of the one who speaks */
  const b=$('drSay');if(S.who&&!b.hidden){const o=S.who,u=innerWidth/view.width,x=X(o.x)*u,y=Y(o.y-25*peSize(o)[1])*u,w=b.offsetWidth,h=b.offsetHeight,l=clamp(x-w/2,10,innerWidth-w-10),t0=l+w>innerWidth-116?62:8,up=y-h-10,dn=Y(o.y+3)*u+10,below=(o.under||t0-up>14)&&dn+h<innerHeight-8,t=below?dn:max(t0,up);b.classList.toggle('below',below);/* only the Skip button is in the way up there */b.style.transform=`translate(${round(l)}px,${round(t)}px)`;b.style.setProperty('--tail',round(clamp(x-l,16,w-16))+'px')}};

/* ---------- what is on the glass ---------- */
const drBubble=(o,t,tap)=>{const b=$('drSay');drS.who=o;b.hidden=!o;if(o){b.firstChild.textContent=t;b.classList.toggle('tap',!!tap);b.style.transform='translate(-999px,0)'}};
const drAsk=L=>{const b=$('drAsk');b.textContent='';L.forEach(([t],i)=>drE('button','',b,t).onclick=()=>{if(drS.pick===null)drS.pick=i});b.hidden=false};
const drClean=()=>{drBubble(null);$('drAsk').hidden=true;$('drAct').hidden=true};
const drUi=()=>{if($('drama'))return;const st=drE('style');st.textContent=`
body.drama>*:not(#view):not(#drama):not(#stick):not(#loading):not(#drCard):not(style):not(script){display:none!important}body.drama:not(.dramaGo) #stick{display:none!important}
#drama{position:fixed;inset:0;z-index:6;pointer-events:none;font-family:"Nunito Sans",system-ui,sans-serif}#drama [hidden],#drCard[hidden]{display:none!important}
#drTap{position:absolute;inset:0;width:100%;height:100%;padding:0;border:0;background:none;pointer-events:auto;-webkit-tap-highlight-color:transparent}#drTap:focus{outline:0}
#drSay{position:absolute;left:0;top:0;max-width:min(264px,calc(100vw - 20px));width:max-content;box-sizing:border-box;padding:9px 13px 10px;background:#fffaf0;color:#231c3a;border:3px solid #231c3a;border-radius:6px;font-size:16px;font-weight:600;line-height:1.35}
#drSay::before{content:'';position:absolute;left:calc(var(--tail,50%) - 8px);bottom:-10px;border:8px solid transparent;border-top-color:#231c3a;border-bottom:0}#drSay::after{content:'';position:absolute;left:calc(var(--tail,50%) - 5px);bottom:-5px;border:5px solid transparent;border-top-color:#fffaf0;border-bottom:0}
#drSay.below::before,#drSay.below::after{bottom:auto;transform:scaleY(-1)}#drSay.below::before{top:-10px}#drSay.below::after{top:-5px}
#drSay i{display:none;position:absolute;right:6px;bottom:3px;width:0;height:0;border:4px solid transparent;border-top:5px solid #8a5a30;border-bottom:0}#drSay.tap{padding-right:20px}#drSay.tap i{display:block;animation:drUp 1s steps(2) infinite}@keyframes drUp{50%{transform:translateY(-2px)}}
#drSkip,#drAct,#drAsk button,#drCard button{pointer-events:auto;font:600 17px "Nunito Sans",system-ui,sans-serif;color:#231c3a;background:#fffaf0;border:3px solid #231c3a;border-radius:6px;min-height:48px;padding:6px 16px}
#drSkip{position:absolute;right:calc(10px + env(safe-area-inset-right,0px));top:calc(10px + env(safe-area-inset-top,0px));min-height:44px;font-size:15px;background:#241e2e;color:#f4ead0}
#drAct{position:absolute;right:calc(26px + env(safe-area-inset-right,0px));bottom:calc(44px + env(safe-area-inset-bottom,0px));min-width:96px;min-height:96px;border-radius:50%;background:#f2c14e;font-size:21px;font-weight:700}
#drAsk{position:absolute;left:50%;bottom:calc(28px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);display:grid;gap:10px;width:min(320px,calc(100vw - 32px))}@media(orientation:landscape){#drAsk{left:auto;right:calc(16px + env(safe-area-inset-right,0px));transform:none;width:min(300px,34vw)}}
#drFade{position:absolute;inset:0;background:#191420;opacity:0;transition:opacity .25s}#drFade.on{opacity:1}
#drCard{position:fixed;z-index:7;left:50%;top:50%;transform:translate(-50%,-50%);width:min(330px,calc(100vw - 28px));box-sizing:border-box;padding:18px;background:#241e2e;color:#f4ead0;border:3px solid #8a6b3f;border-radius:8px;font:16px/1.45 "Nunito Sans",system-ui,sans-serif}#drCard{max-height:calc(100vh - 24px);overflow:auto}#drCard p{margin:0 0 10px}#drCard ol{margin:0 0 14px;padding-left:22px}#drCard button{width:100%}#drCard button+button{margin-top:10px}
#drSkip:focus-visible,#drAct:focus-visible,#drAsk button:focus-visible,#drCard button:focus-visible{outline:3px solid #8fd8ff}@media(prefers-reduced-motion:reduce){#drSay.tap i{animation:none}#drFade{transition:none}}`;document.head.append(st);
  const r=drE('div','drama',document.body),tap=drE('button','drTap',r);tap.setAttribute('aria-label','Go on');const say=drE('div','drSay',r);say.setAttribute('role','status');drE('span','',say);drE('i','',say);say.hidden=true;
  drE('div','drAsk',r).hidden=true;const a=drE('button','drAct',r);a.hidden=true;drE('button','drSkip',r,'Skip').onclick=drSkip;drE('div','drFade',r);
  tap.addEventListener('pointerdown',e=>{e.preventDefault();if(drS)drS.tap=true});tap.addEventListener('click',e=>{if(!e.detail&&drS)drS.tap=true});
  const hit=()=>{if(drS?.act&&!a.hidden)drS.act.hit=true};a.addEventListener('pointerdown',e=>{e.preventDefault();hit()});a.addEventListener('click',e=>{if(!e.detail)hit()});
  /* keys: only walking and "go on" while a scene plays */
  addEventListener('keydown',e=>{if(!drOn)return;const k=e.key.toLowerCase();if(/^(arrow|[wasd]$)/.test(k)||k==='tab')return;if(k===' '||k==='enter'){if(e.target.closest?.('#drAsk,#drSkip,#drCard'))return;e.preventDefault();if(!e.repeat){if(!a.hidden)hit();else drS.tap=true}}e.stopImmediatePropagation()},true)};
