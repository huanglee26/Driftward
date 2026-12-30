'use strict';
/* The places of the Tales on the map (the owner's rule, 30 Dec 2026: a Tale is hidden until the player stumbles on it; the plan: claude/driftward-tales-map.md).
   A list of their own, never WLF: whatever stands in WLF gives itself away. styNear is joined into wlNear, so the ground, trees, paths and people treat such a place
   like any other. Its kind is 'tale'. NEVER write that kind into PER, GDKIND or SITE, and give no place a name of its own in the object: that is what hides it.
   While styFound(id) is false: no message, no Lumens, no dot, no chest, no word in town. Loaded after dreamland.js; names start with sty.
   Everything is measured from the point below, which is fixed: it is not moved to better ground as famous places are (wlFamSettle). */
const STY={
 /* The Morning Door: 52.142 N, 4.36 W, on the coast of Wales. R: how far its things reach. clear: half the meadow that is kept free of the land's own trees */
 door:{tale:'corrin',name:'The Morning Door',la:52.1422,lo:-4.3596,R:310,clear:[236,176]}};
/* Has the player found the Tale? Written by the first scene (step 2 of the plan): G.tale = {corrin: {q: quests done, end: 1}}. Until then there is no such thing in a save */
const styFound=id=>!!(G.tale&&G.tale[STY[id].tale]);
/* how a place looks now, read from the save, never set by hand. 1: eleven shirts and a dead tree. Stages 2 to 4 are not drawn yet */
const styStage=id=>1;
const styAll=(()=>{let l=null;return()=>l??=Object.keys(STY).map(id=>{const q=STY[id],x=round(xOf(q.lo)),y=round(yOf(q.la));return{kind:'tale',id,l:'sty_'+id,key:'t_'+id,x,y,b:biomeAt(x,y),v:0,m:7001,j:7001,wl:1,cu:1,R:q.R}})})();
/* the places whose ground may reach a spot: r is measured from their edge, not from their middle */
const styNear=(x,y,r)=>{if(cfg.mode!=='earth')return[];const out=[];for(const s of styAll()){let dx=s.x-x;const o=-round(dx/WW)*WW;if(hypot(dx+o,s.y-y)<r+s.R)out.push(o?{...s,x:s.x+o}:s)}return out};
const styOpen=(s,x,y)=>{const c=STY[s.id].clear;return hypot((x-s.x-216)/84,(y-s.y+122)/62)<1||hypot((x-s.x)/c[0],(y-s.y)/c[1])<1+noise(x/40,y/40,4201)*.12};

/* ---------- pictures ---------- */
const _styA={},styArt=n=>_styA[n]||(_styA[n]=STYART[n]());
const styPlank=(p,x,y,w,h,c)=>{p.f(x-1,y-1,w+2,h+2,'#2b1f3d');p.f(x,y,w,h,c[1]);p.f(x,y,w,1,c[0]);if(h>2)p.f(x,y+h-1,w,1,c[2])};
const STYW=['#c99a6a','#9a6a48','#6a4434'],STYG=['#b8b0b8','#8a8494','#5e586c'];
/* eleven shirts, all in different sizes: [width, body, sleeve, colours]. A smith's, a tall one's, a child's ... Nobody says whose they are */
const STYSH=[[9,10,3,'#e8dcc0','#c4b08c'],[7,8,2,'#b8503c','#8a3430'],[11,12,3,'#f4efe4','#cfc6bc'],[8,11,3,'#5c7ab0','#40568a'],[6,7,2,'#e8b84c','#b8842c'],[9,13,3,'#8a94a8','#666e86'],[10,10,3,'#6a9a62','#4a7048'],[7,9,2,'#f0e4ec','#cbb4c4'],[12,13,4,'#7a5a4a','#583e38'],[5,6,2,'#a8cce0','#7ca4bc'],[8,10,3,'#a86a94','#7c4870']];
const styShirt=i=>{const[w,h,s,a,b]=STYSH[i],W=w+s*2+2,p=pvPen(W,h+3),o='#2b1f3d',x=s+1;p.f(x-1,0,w+2,h+2,o);p.f(0,1,W,5,o);p.f(x,1,w,h,a);p.f(1,2,s,3,a);p.f(x+w,2,s,3,a);p.f(x+w-2,1,2,h,b);p.f(x+w,4,s,1,b);p.f(1,4,s,1,b);p.f(x,h,w,1,b);p.f(x+(w>>1)-1,1,2,1,o);for(let y=3;y<h-1;y+=3)p.f(x+(w>>1),y,1,1,b);return p.c};
const STYART={
 /* two floors, and no door in front: it is in the porch, on the side of the morning */
 inn:()=>cuBuild(124,48,88,b=>{const wall=CUM.plaster(CUC.white),st=CUM.stone(CUC.grey,6,3,71),P=[CUC.green[0],CUC.green[1],CUC.green[2],CUC.green[3]],W=(x,z)=>vnFrame(x,z,P);
  b.box(0,16,26,24,0,14,st,{dec:[W(9,4),W(18,4)]});b.gable(-2,13,30,30,14,11,vnTile(CUC.slate));
  b.box(24,10,72,32,0,29,wall,{dec:[...[33,46,59,72,85].map(x=>W(x,18)),...[33,46,72,85].map(x=>W(x,4)),{x:59.5,z:3,w:9,h:9,f:(a,q)=>abs(a)>3.5||q>7.6?P[1]:abs(a)<.6||q>3.6&&q<4.6?P[1]:q>5?[255,240,190]:cuGlow}]});
  b.gable(21,7,78,38,29,19,vnThatch(CUC.thatch));b.box(28,24,7,6,38,16,st);b.box(84,24,7,6,38,16,st);
  for(let x=27;x<94;x+=3)b.box(x,42.6,2.4,1.6,0,2,cuM.gs);
  b.box(94,20,17,20,0,15,wall,{dec:[W(102,4)]});b.gable(92,17,22,26,15,10,vnTile(CUC.slate));b.box(94,40,18,1.4,0,1.4,cuM.gs);
  /* the doorstep, worn hollow, and a lantern at the corner of the porch */
  b.free(111,22,12,17,cuM.gs,X=>[0,X<117?1.4:.7]);for(const y of[20,38])b.free(119,y,2,2,cuM.wd,()=>[0,12]);b.free(110,18,13,24,vnTile(CUC.slate),X=>[12,15.5-(X-110)*.22]);b.box(120,41,3,2,7,4,CUM.plain(CUC.gold))}),
 barn:()=>cuBuild(66,38,56,b=>{const st=CUM.stone(CUC.grey,7,4,72),wd=CUM.wood(CUC.brown);b.box(4,6,58,28,0,19,st,{dec:[{x:33,z:0,w:20,h:16,f:(a,q)=>abs(a)>9||q>14.6?CUC.brown[0]:abs(a)<.7?CUC.brown[0]:abs(abs(a)-4.6-(q%7)*.4)<.7?CUC.vermil[1]:wlP(CUC.vermil,.45-(mod(floor(a),3)===0?.12:0))},CUD.slit(11,8,6),CUD.slit(55,8,6)]});b.gable(1,3,64,34,19,20,vnThatch(CUC.thatch),{});for(let i=0;i<3;i++)b.rev(9+i*5,35,2.6,0,4+i%2,CUM.plain(CUC.thatch),u=>1-u*.3,{sq:.7})}),
 bench:()=>{const p=pvPen(26,14);for(const x of[2,20])styPlank(p,x+1,6,2,7,STYW);styPlank(p,1,1,24,2,STYW);styPlank(p,1,5,24,2,STYW);return p.c},
 pole:()=>{const p=pvPen(17,30);styPlank(p,7,1,2,28,STYW);styPlank(p,2,4,12,1,STYW);p.f(7,27,2,2,'#4a3040');return p.c},
 basket:()=>{const p=pvPen(15,10);p.f(1,2,13,7,'#2b1f3d');p.f(2,3,11,5,'#c08c50');for(let x=2;x<13;x+=2)p.f(x,4+(x>>1)%2,1,2,'#8a5c38');p.f(2,1,10,3,'#2b1f3d');p.f(3,1,8,2,'#f4efe4');p.f(8,1,3,1,'#b8503c');return p.c},
 /* the sign: half a sun over a door that stands open */
 sign:()=>{const p=pvPen(24,33);styPlank(p,3,1,2,31,STYW);styPlank(p,3,3,18,1,STYW);p.f(9,5,1,2,'#2b1f3d');p.f(19,5,1,2,'#2b1f3d');styPlank(p,8,7,13,11,['#f0e0b8','#dcc48e','#b0925e']);p.f(9,14,11,3,'#4a7a96');for(const[x,y,w,h]of[[12,11,5,3],[13,10,3,1]])p.f(x,y,w,h,'#f0a030');p.f(13,11,2,1,'#ffe894');for(const[x,y]of[[14,8],[10,10],[18,10],[10,13],[18,13]])p.f(x,y,1,1,'#e07038');return p.c},
 /* a tree the grey went through. It can't remember leaves */
 dead:()=>{const p=pvPen(56,62),w=['#8f8494','#665c70','#453c52'];pvLimbs(p,[[28,60,27,34,9],[27,36,14,20,5],[27,38,43,19,5],[27,34,28,14,4],[15,21,5,17,3],[15,21,13,7,2],[42,20,52,14,3],[42,20,40,7,2],[28,15,22,4,2],[28,16,34,5,2],[5,17,2,10,1],[52,14,54,6,1],[13,8,8,3,1],[40,8,45,2,1]],w);for(const[x,l]of[[20,5],[24,3],[32,4],[35,6]])for(let i=0;i<l;i++){p.f(x<28?x-i:x+i,57+(i>>1),3,2,'#3a2536');p.f(x<28?x-i:x+i,57+(i>>1),2,1,w[1])}for(const[x,y,h]of[[26,40,9],[30,46,8],[27,52,6]])p.f(x,y,1,h,w[2]);p.f(27,44,4,5,'#2b2436');p.f(28,45,2,3,'#1c1828');return p.c}};
/* the line behind the house. The rope sags, and each shirt moves in the wind by itself: rows further down swing further */
const styLine=(x0,y0,x1,n,out)=>{const top=26,at=i=>{const u=(i+.5)/n,x=x0+(x1-x0)*u;return[x,y0-top+sin(u*Math.PI)*5]};
 for(const x of[x0,x1])out.push({k:'town',x:round(x),y:round(y0),s:styArt('pole'),r:2,dep:2,wlp:1});
 const seg=11;for(let i=0;i<seg;i++){const a=x0+(x1-x0)*i/seg,b=x0+(x1-x0)*(i+1)/seg,f=x=>y0-top+sin((x-x0)/(x1-x0)*Math.PI)*5,ya=f(a),yb=f(b);out.push({k:'line',x:round((a+b)/2),y:round(y0)-1,d:()=>line(a,ya,b,yb,1,'#efe6d8')})}
 for(let i=0;i<n;i++){const[x,y]=at(i),s=_styA['sh'+i]??=styShirt(i),X0=round(x-s.width/2),Y0=round(y)-1;out.push({k:'line',x:round(x),y:round(y0),d:()=>{const w=cfg.wind*(cfg.calm?.4:1),q=sin(time*1.7-i*.55)+sin(time*2.9+i)*.35,h=s.height,W=s.width;for(let r=0;r<h;r+=4){const o=round((q*.5+.5)*w*2.2*(r/h));ctx.drawImage(s,0,r,W,min(4,h-r),X(X0+o),Y(Y0+r),W*K,min(4,h-r)*K)}}})}};

/* ---------- how the places are laid out ---------- (x, y from the middle of the inn's front; south is down) */
CULX.sty_door=(s,put,ring,h,out)=>{const A=styArt,ho=(x,y,w,f,v,r,o)=>put(cityHouse('we_celtic',w,f,v,r,false,o||null),0,x,y,w/2-1,{dep:11,win:1}),tr=(n,x,y)=>{const e=pvK(n);out.push({k:'tree',x:s.x+x,y:s.y+y,s:e.c,ph:x,r:5,t:e.t})},bu=(n,x,y)=>out.push({k:'bush',x:s.x+x,y:s.y+y,s:styBush(n),ph:x*.3});
 styLine(s.x-84,s.y-74,s.x+66,11,out);put(A('basket'),0,-94,-66,5,{dep:4});
 put(A('inn'),0,0,0,58,{dep:34,win:1,smoke:1});put(A('bench'),0,74,14,11,{dep:4});put(A('sign'),0,92,-12,3,{dep:3});
 put(WELL,0,24,44,7);put(A('barn'),0,150,-70,30,{dep:26});
 ho(-118,22,34,1,0,0);ho(-92,96,30,1,1,0,{smoke:1});ho(66,104,34,1,2,1);ho(148,58,40,2,1,0);
 for(const[x,y]of[[-150,30],[-62,104],[104,110]])put('crate',x&1,x,y,5);
 for(const[n,x,y]of[['hawth',-172,-30],['hawth',-30,140],['poplar',196,20],['hawth',190,96],['hawth',-150,122]])tr(n,x,y);
 for(const[n,x,y]of[['gorse',-60,8],['gorse',-140,60],['heather',-190,40],['heather',112,-30],['fernb',38,-92],['heather',-120,-60],['gorse',100,24],['poppy',-20,70],['poppy',30,86],['bluebo',-70,58],['bluebo',118,84],['fernb',-200,-70]])bu(n,x,y);
 put(A('dead'),0,216,-128,7,{dep:6});
 /* light at night: the lantern at the porch, and the windows of the inn */
 for(const[x,y,h,q]of[[60,-5,8,58],[-22,2,10,40],[20,2,10,40],[-52,0,8,30]])out.push({k:'glow',x:s.x+x,y:s.y+y,glow:'255,206,132',gh:h,gr:q})};
const styBush=n=>{const c=pvK(n).c;c.z??=.74;return c};
/* earth where people walk: from the doorstep out to the east, round to the well, the houses and the barn, and behind it to the path that comes from the road */
const STYPATH={door:[[66,-14,118,4,9],[118,6,96,34,7],[96,34,24,54,7],[24,54,-40,72,6],[-40,72,-92,104,5],[-40,72,-104,34,5],[24,54,10,120,7],[118,6,112,-62,6],[112,-62,56,-128,6],[56,-128,0,-150,6],[24,74,62,112,5],[118,6,152,-54,6],[118,6,150,62,6],[152,-54,204,-108,3]]};
const styGround=(s,x,y,r)=>{const dx=x-s.x,dy=y-s.y,n=noise(x/17,y/14,4202)*4+noise(x/6,y/5,4203)*1.6;
 /* the grey place beyond the barn: grass that has forgotten its colour */
 const g=hypot((dx-216)/54,(dy+126)/38)+noise(x/19,y/15,4204)*.34;if(g<1){if(g>.8&&r<(g-.8)*4)return null;const q=noise(x/13,y/10,4205)+(r-.5)*.3;return q<-.12?[118,116,126]:q<.2?[136,134,142]:[152,150,156]}
 let e=9;for(const[a,b,c,d,w]of STYPATH[s.id]){const ux=c-a,uy=d-b,t=clamp(((dx-a)*ux+(dy-b)*uy)/(ux*ux+uy*uy),0,1);e=min(e,hypot(dx-a-ux*t,(dy-b-uy*t)*1.25)-w)}
 e=min(e,hypot(dx-24,(dy-46)*1.3)-19)+n;if(e>2.4||e>-1&&r<(e+1)*.28)return null;return RXBK[s.b][noise(x/12,y/9,1813)+r*.3>.2?2:1]};
