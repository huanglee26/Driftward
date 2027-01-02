'use strict';
/* Small wild animals that make the land feel lived in (29 Dec 2026): birds that scatter, rabbits, deer, crabs, sheep, butterflies by day and
   fireflies by night. Nobody can hurt them. All drawn here. Names start with fn. */
const FNART={};
const fnPal={o:'#2b2440'};
const fnSpr=(k,f)=>FNART[k+f]??=(()=>{const L={
 bird:[['.....','.oo..','obBo.','ooBBo','.o.o.'],['o...o','oBoBo','.obBo','..oo.','.....'],{b:'#e8a04a',B:'#6a7f9c'}],
 crow:[['.....','.oo..','oyBo.','ooBBo','.o.o.'],['o...o','oBoBo','.oyBo','..oo.','.....'],{y:'#c8b06a',B:'#3c3a52'}],
 rabbit:[['.o.o....','.oBoB...','.oBBo...','oBeBBoo.','oBBBBBBo','.oBBBBWo','.o.o.oo.'],['..o.o...','..oBoB..','..oBBo..','.oBeBBoo','.oBBBBBo','oBBBBBWo','oo...oo.'],{B:'#b08a62',W:'#fff6ea',e:'#2b2440'}],
 deer:[['o.o.............','.oo.............','.oBo............','oBeBo...........','.oBBo...........','..oBoooooooo....','..oBBBBWBBBBo...','..oBWBBBBWBBWo..','...oBBBBBBBBo...','...oBoooooBo....','...oB.o..oBo....','...oo.o..ooo....'],['o.o.............','.oo.............','.oBo............','oBeBo...........','.oBBo...........','..oBoooooooo....','..oBBBBWBBBBo...','..oBWBBBBWBBWo..','...oBBBBBBBBo...','..oBooooooBo....','.oB..o..o.oBo...','.oo..o..o..oo...'],{B:'#a86f42',W:'#f4e4c8',e:'#2b2440'}],
 crab:[['o.....o','oR...Ro','.oRRRo.','oRRRRRo','.o.o.o.'],['.o...o.','.R...R.','.oRRRo.','oRRRRRo','o.o.o.o'],{R:'#e0603c'}],
 sheep:[['....oooooo..','.oooWWWWWWo.','oFFoWWwWWWWo','oeFoWWWWwWWo','oFFoWwWWWWWo','.ooWWWWWWWo.','...oFooooF..','...oo....oo.'],['....oooooo..','.oooWWWWWWo.','oFFoWWwWWWWo','oeFoWWWWwWWo','oFFoWwWWWWWo','.ooWWWWWWWo.','..oFo.ooFo..','..oo....oo..'],{W:'#fff6ea',w:'#d8ccd8',F:'#4a4058',e:'#fff6ea'}]}[k];return strs(L[f],{...fnPal,...L[2]})})();
/* how fast they flee, from how near, how many, in which lands (biomes), day only */
const FNK={bird:[70,44,[3,6],/[0-9]/,1],crow:[72,40,[2,5],/[0-9]/,1],rabbit:[74,46,[1,3],/[01268]/,0],deer:[92,70,[1,4],/[0125]/,0],crab:[40,34,[2,4],/./,0],sheep:[30,16,[3,6],/[0126]/,1]};
let fnAll=[];const fnFlit=[];
const fnAdd=(k,x,y,sit)=>{const q={k,x,y,z:0,vx:0,vy:0,f:random()<.5?-1:1,t:random()*3,go:0,fly:0,gone:false,ph:random()*9,sit};fnAll.push(q);return q};
const fnPopulate=far=>{fnAll=fnAll.filter(q=>!q.gone&&hypot(q.x-cam.x,q.y-cam.y)<far);if(dn||hero.fly||hero.boat||fnAll.filter(q=>!q.home).length>9||random()>.16)return;const a=random()*TAU,r=stock.on?70+random()*140:far*.72,x=cam.x+cos(a)*r,y=cam.y+sin(a)*r;if(!nlFree(x,y)||inRealm(y))return;const b=biomeAt(x,y),n=isNight(),t=nearTown(x,y,60),inT=t&&townQ(t.t,x,y)<.95,shore=height(x,y)<cfg.sea+.05;
  const L=Object.keys(FNK).filter(k=>{const q=FNK[k];return(k==='crab'?shore:!shore)&&q[3].test(b)&&!(n&&q[4])&&(!inT||/bird|crow/.test(k))&&(k!=='sheep'||t&&!inT||fdNear(x,y))});if(!L.length)return;const k=pickFrom(L),m=FNK[k][2],c=m[0]+floor(random()*(m[1]-m[0]+1));for(let i=0;i<c;i++){const u=x+(random()-.5)*44,v=y+(random()-.5)*30;if(nlFree(u,v))fnAdd(k,u,v)}};
const fdNear=(x,y)=>{const t=nearTown(x,y,500);return!!t&&random()<.4};
const fnStep=dt=>{for(const q of fnAll){const K=FNK[q.k],w=/bird|crow/.test(q.k);q.t-=dt;q.ph+=dt;let d=hypot(q.x-hero.x,q.y-hero.y),fx=hero.x,fy=hero.y;for(const s of foes)if(s.mad&&!s.gone){const e=hypot(s.x-q.x,s.y-q.y);if(e<d){d=e;fx=s.x;fy=s.y}}
    if(d<K[1]&&!q.fly){const a=atan2(q.y-fy,q.x-fx)+(random()-.5)*.8;q.vx=cos(a)*K[0];q.vy=sin(a)*K[0]*.8;q.go=w?9:.7+random()*.6;if(w)q.fly=1}
    if(q.go>0){q.go-=dt;if(w&&q.fly){q.z+=dt*46;if(q.z>190)q.gone=true}if(abs(q.vx)>2)q.f=q.vx<0?-1:1;const x=q.x+q.vx*dt,y=q.y+q.vy*dt;if(w||nlFree(x,y)){q.x=x;q.y=y}else{q.vx*=-1;q.go=min(q.go,.3)}if(q.go<=0){q.vx=q.vy=0}}
    else if(q.t<=0){q.t=1.2+random()*4;if(random()<.6){const a=random()*TAU,s=w?14:q.k==='sheep'?8:18;q.vx=cos(a)*s;q.vy=sin(a)*s*.8;q.go=.3+random()*.7}}}
  /* butterflies and fireflies */
  const n=darkness(),want=dn||hero.fly?0:n>.6?9:n<.2?4:0;if(fnFlit.length<want&&random()<dt*3){const x=cam.x+(random()-.5)*VW*1.1,y=cam.y+(random()-.5)*VH*1.1;if(/[01256]/.test(biomeAt(x,y))&&height(x,y)>cfg.sea+.03&&weatherNow().k==='')fnFlit.push({x,y,a:random()*TAU,t:0,l:7+random()*8,n:n>.6,c:pickFrom(['#ffd25e','#ff9ad5','#ffffff','#8fd0ff'])})}
  for(let i=fnFlit.length-1;i>=0;i--){const q=fnFlit[i];q.t+=dt;q.a+=(noise(q.t*.9+i,q.x/30,2850))*7*dt;q.x+=cos(q.a)*(q.n?7:15)*dt;q.y+=sin(q.a)*(q.n?5:10)*dt;if(q.t>q.l||hypot(q.x-cam.x,q.y-cam.y)>400||dn)fnFlit.splice(i,1)}};
const fnShift=o=>{for(const q of[...fnAll,...fnFlit])q.x+=o};
const fnList=list=>{for(const q of fnAll)list.push({y:q.y,d:()=>{const run=q.go>0,s=fnSpr(q.k,q.fly?floor(q.ph*9)%2:run?floor(q.ph*8)%2:0),hop=run&&q.k==='rabbit'?abs(sin(q.ph*12))*4:0,z=q.k==='deer'?1:q.k==='sheep'?.9:.8,w=s.width*z,h=s.height*z;ctx.globalAlpha=.22;ctx.fillStyle='#1a1430';ctx.fillRect(X(q.x-w*.4),Y(q.y-1),w*.8*K,2*K);ctx.globalAlpha=1;ctx.save();ctx.translate(X(q.x),Y(q.y-h-q.z-hop));if(q.f>0)ctx.scale(-1,1);ctx.drawImage(s,-w/2*K,0,w*K,h*K);ctx.restore()}})};
/* over the night's shade, so that fireflies glow */
const fnOver=()=>{for(const q of fnFlit){const b=min(1,q.t,q.l-q.t);if(q.n){const g=(.5+.5*sin(q.t*3+q.a))*b;ctx.globalAlpha=g;dot(q.x-.7,q.y-7.7,1.6,'#f4ffb0')}else{ctx.globalAlpha=b;const o=sin(q.t*16)>0;dot(q.x-(o?2:1.2),q.y-8,o?1.6:1,q.c);dot(q.x+(o?.6:.3),q.y-8,o?1.6:1,q.c);dot(q.x-.4,q.y-7.6,.9,'#2b2440')}}ctx.globalAlpha=1};
