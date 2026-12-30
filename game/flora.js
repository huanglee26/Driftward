'use strict';
/* Trees, shrubs and the shadows of everything that stands still. Every name starts with fl. Loaded after engine.js.
   All plants are drawn in code. Light comes from the left, as on the houses (city.js).
   TREES[biome] lists the kinds of a climate: {c: crown, t: 1 with a trunk that stands still, 0 stiff, 2 all of it sways}. A crown may carry its own trunk (c.tr)
   and how high it sits (c.lift). flTree and flBush pick a kind from a place, so the same spot always grows the same plant. */
const flHash=(a,b,k)=>{let h=Math.imul(a+7,374761393)^Math.imul(b+3,668265263)^Math.imul(k+11,1274126177);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
/* a leafy crown of clumps [x, y, radius, flatness]. Later clumps lie in front and throw a shadow on those below.
   pal: five tones from dark to light. o: fruit colour, snow, seed, lobes */
const flCrown=(w,h,clumps,pal,ol,o={})=>{const[c,g]=cv(w,h),id=new Int8Array(w*h).fill(-1),L=new Float32Array(w*h),sd=o.seed||1;
  clumps.forEach(([cx,cy,r,q=1],i)=>{const n=o.lobes||6+(i+sd)%3,ph=i*1.7+sd;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const u=(x+.5-cx)/r,v=(y+.5-cy)/(r*q),d=hypot(u,v),a=atan2(v,u);if(d<1+.09*sin(a*n+ph)+.05*sin(a*(n*2+1)-ph)){id[y*w+x]=i;L[y*w+x]=-u*.5-v*.62+(.5-x/w)*.35+(.45-y/h)*.45}}});
  const at=(x,y)=>x<0||y<0||x>=w||y>=h?-1:id[y*w+x];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=at(x,y);if(i<0)continue;let col;if(at(x-1,y)<0||at(x+1,y)<0||at(x,y-1)<0||at(x,y+1)<0)col=ol;else{const l=L[y*w+x],r=flHash(x,y,sd),r2=flHash(x>>1,y,sd+5);let t=l>.62?4:l>.28?3:l>-.12?2:l>-.5?1:0;
      // leaves: little ticks of the next tone
      if(r2>.74&&t<4&&t>0)t++;else if(r2<.2&&t>1)t--;if(at(x,y-1)>i||at(x-1,y-1)>i)t=0;else if(at(x,y-2)>i||at(x-1,y-3)>i)t=max(0,t-1);
      col=pal[t];if(o.snow&&l>.2&&at(x,y-1)>=0)col=l>.45||r>.4?'#f4fafd':'#cfe0ea';if(o.dot&&r>.955&&t>1&&t<4)col=o.dot}
    g.fillStyle=col;g.fillRect(x,y,1,1)}
  if(o.fruit)for(const[x,y]of o.at){g.fillStyle=ol;g.fillRect(x-1,y,4,2);g.fillRect(x,y-1,2,4);g.fillStyle=o.fruit;g.fillRect(x,y,2,2);g.fillStyle='#fff0dc';g.fillRect(x,y,1,1)}
  let low=h;while(low>1&&!id.subarray((low-1)*w,low*w).some(q=>q>=0))low--;if(low<h){const[c2,g2]=cv(w,low);g2.drawImage(c,0,0);return c2}
  return c};
/* a conifer: tiers of drooping branches, the upper ones in front */
const flFir=(w,h,n,pal,ol,o={})=>{const[c,g]=cv(w,h),m=w/2,id=new Int8Array(w*h).fill(-1),T=new Float32Array(w*h),sd=o.seed||1;
  for(let k=0;k<n;k++){const q=(n-1-k)/(n-1||1),y0=round(q*(h*.62)*.92),y1=round(y0+h*(.3+.09*q)),R=(o.thin||1)*(w*.2+(w*.29)*q);for(let y=y0;y<min(h,y1+3);y++){const p=(y-y0)/(y1-y0),hw=1+R*Math.pow(p,.85);for(let x=0;x<w;x++){const u=x+.5-m;if(abs(u)>hw)continue;const jag=((x+k*2+sd)%4===0?2:(x+k)%4===2?1:0);if(y>y1-1+jag-abs(u)*.12)continue;id[y*w+x]=k;T[y*w+x]=-u/(hw+1)*.55+(.45-p)*.8}}}
  const at=(x,y)=>x<0||y<0||x>=w||y>=h?-1:id[y*w+x];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=at(x,y);if(i<0)continue;let col;if(at(x-1,y)<0||at(x+1,y)<0||at(x,y-1)<0||at(x,y+1)<0)col=ol;else{const l=T[y*w+x],r=flHash(x,y>>1,sd);let t=l>.5?4:l>.2?3:l>-.1?2:l>-.42?1:0;if(r>.76&&t<4)t++;else if(r<.2&&t>0)t--;if(at(x,y-1)>i)t=0;else if(at(x,y-2)>i||at(x,y-3)>i)t=min(t,1);col=pal[t];if(o.snow&&l>(o.snow>1?-.05:.2)&&at(x,y-1)===i)col=l>.35||r>.45?'#f6fbfe':'#c8dbe8'}
    g.fillStyle=col;g.fillRect(x,y,1,1)}return c};
/* a trunk w wide and h high, lit from the left, with spreading roots */
const flTrunk=(w,h,p=['#c08a5e','#8a5a3e','#5f3c2f'],birch)=>{const[c,g]=cv(w+4,h),f=(x,y,a,b,q)=>{g.fillStyle=q;g.fillRect(x,y,a,b)};f(1,0,w+2,h-1,'#3a2536');f(0,h-3,w+4,3,'#3a2536');f(2,0,w,h-1,p[1]);f(1,h-2,w+2,1,p[1]);f(2,0,max(1,w>>2),h-1,p[0]);f(w+2-max(1,w>>2),0,max(1,w>>2),h-1,p[2]);if(birch)for(let y=1;y<h-2;y+=3)f(2+(y%2?1:0),y,2,1,'#3a3540');else for(let y=2;y<h-2;y+=4)f(3,y,1,2,p[2]);f(2,0,w,1,p[2]);return c};
const flOn=(c,tr,lift)=>{c.tr=tr;c.lift=lift??tr.height-3;return c};
/* a palm: a leaning ringed trunk and drooping fronds. o: nuts, short */
const flPalm=(w,h,lean,pal,o={})=>{const[c,g]=cv(w,h),f=(x,y,a,b,q)=>{g.fillStyle=q;g.fillRect(round(x),round(y),a,b)},bx=w/2,ty=o.short?h*.42:h*.32,tx=bx+lean,ol='#123328';
  for(let i=0;i<=h-ty-1;i++){const q=i/(h-ty-1),x=bx+lean*q*q,y=h-1-i,t=q<.12?3:2;f(x-t+(t>2?1:0)-.5,y,t*2,1,'#3a2536')}for(let i=1;i<=h-ty-1;i++){const q=i/(h-ty-1),x=bx+lean*q*q,y=h-1-i;f(x-1.5,y,3,1,i%4===0?'#7a5238':'#b98a5c');f(x-1.5,y,1,1,'#dcb485');f(x+.5,y,1,1,'#7a5238')}
  const F=[[-1,.05,1],[1,.1,1],[-.95,.62,1],[.95,.66,1],[-.6,1.05,.95],[.62,1.02,.95],[-.12,1.2,.8],[-.8,-.42,.72],[.82,-.4,.72]],R=w*.47;for(const pass of[0,1])for(const[k,[dx,up,z]]of F.entries()){const l=R*z;for(let i=0;i<=l;i++){const q=i/l,x=tx+dx*i,y=ty-up*i*.72+q*q*l*.78,s=round(1+4.2*sin(min(1,.12+q*.92)*Math.PI));if(!pass)f(x-1,y-1,3,s+2,ol);else{const lit=dx<-.1?1:0;f(x,y,1,1,pal[4]);for(let j=1;j<s;j++)if((i+(j>>1))%3!==2)f(x,y+j,1,1,pal[j<2?2+lit:1+lit])}}}
  if(o.nuts)for(const[a,b]of[[-3,1],[1,2],[-1,4]]){f(tx+a-1,ty+b-1,4,4,ol);f(tx+a,ty+b,2,2,'#a9713c');f(tx+a,ty+b,1,1,'#d9a36a')}else{f(tx-2,ty-1,4,3,ol);f(tx-1,ty,2,1,pal[3])}return c};
/* bare branches */
const flBare=(w,h,sd,col,snow)=>{const[c,g]=cv(w,h),pts=[],go=(x,y,a,l,t)=>{for(let i=0;i<l;i++){pts.push([x,y,t]);x+=cos(a);y+=sin(a);a+=(flHash(i,pts.length,sd)-.5)*.16}if(t>.9||l>5)for(const s of[-1,1])go(x,y,a+s*(.42+flHash(pts.length,s+2,sd)*.35),l*.66,t*.62)};go(w/2,h-1,-Math.PI/2,h*.32,3);for(const[q,k]of[[2,'#3a2536'],[0,col[1]]])for(const[x,y,t]of pts){const n=max(1,round(t)),s=n+q,X0=round(x-n/2)-(q>>1),Y0=round(y-n/2)-(q>>1);g.fillStyle=k;if(q&&t<.9){g.fillRect(X0,Y0+1,s,1);g.fillRect(X0+1,Y0,1,s)}else g.fillRect(X0,Y0,s,s)}for(const[x,y,t]of pts){g.fillStyle=snow&&y<h*.7?'#f6fbfe':col[0];g.fillRect(round(x-max(1,round(t))/2),round(y-max(1,round(t))/2),1,1)}return c};
const FLP={oak:['#24553a','#357442','#4f9a48','#75b952','#a5d86a'],lime:['#3a6b34','#558f3c','#79b348','#a2cf5c','#d0ec85'],deep:['#173f38','#235744','#33734f','#4c935b','#78b86c'],pine:['#143a39','#1d4f46','#2b6a53','#418863','#6bae78'],red:['#6b2433','#96342f','#c94f35','#ea7a3f','#ffb25a'],gold:['#8a4a26','#b86a2c','#e0943a','#f5bd52','#ffe28a'],rust:['#5e2a2b','#8a3e2c','#b85f33','#dc8840','#f6b85c'],jung:['#10412f','#1b5c3a','#2b7f47','#48a553','#83cf62'],sav:['#4c5426','#6d7832','#939c42','#b9bb57','#dedb80'],tun:['#2b4a4a','#3f6459','#5c8169','#80a07c','#afc79a'],cac:['#1f4f3c','#2f7049','#459257','#69b368','#a3d886'],pinkb:['#8a3f62','#b85a80','#e085a2','#f6b3c2','#ffe0e4']};
const FLT={oak:()=>flTrunk(6,11),thin:()=>flTrunk(4,12),big:()=>flTrunk(8,12),birch:()=>flTrunk(3,14,['#ffffff','#dcd8d2','#a9a4a8'],1),dark:()=>flTrunk(5,9,['#8a624a','#5f4236','#40302c']),pale:()=>flTrunk(4,13,['#d9b98a','#a98a62','#7a6248'])};
/* the kinds of each climate */
{const O='#16352c',D='#0e2a28',R='#4a1f2c',P=FLP,T=FLT,k=(c,t=1)=>({c,t});
 const oak=(p,ol,sd,o)=>flOn(flCrown(42,34,[[12,22,10],[30,22,10],[21,24,10],[10,15,8],[32,14,8],[21,13,11]],p,ol,{seed:sd,...o}),T.oak()),round_=(p,ol,sd,o)=>flOn(flCrown(32,31,[[16,20,11],[9,17,8],[23,17,8],[16,11,10]],p,ol,{seed:sd,...o}),T.thin()),
  tall=(p,ol,sd,o)=>flOn(flCrown(22,38,[[11,29,8],[7,22,7],[15,21,7],[11,16,8],[11,9,7]],p,ol,{seed:sd,...o}),T.thin()),birch=(p,ol,sd,o)=>flOn(flCrown(26,32,[[9,24,7],[18,23,7],[13,17,9],[8,12,6],[17,9,7]],p,ol,{seed:sd,...o}),T.birch()),wide=(p,ol,sd,o)=>flOn(flCrown(54,40,[[14,28,12],[40,28,12],[27,30,12],[10,19,9],[44,18,9],[20,14,11],[34,14,11],[27,20,11]],p,ol,{seed:sd,...o}),T.big()),
  fir=(w,h,n,p,sd,o)=>flOn(flFir(w,h,n,p,D,{seed:sd,...o}),T.dark(),4);
 const cactus=(w,h,arms,fl)=>{const[c,g]=cv(w,h),f=(x,y,a,b,q)=>{g.fillStyle=q;g.fillRect(x,y,a,b)},m=w>>1,col=(x,y,ww,hh)=>{f(x,y+1,ww,hh-1,D);f(x+1,y,ww-2,hh,D);f(x+1,y+1,ww-2,hh-1,P.cac[2]);f(x+1,y+1,1,hh-1,P.cac[4]);f(x+2,y+1,1,hh-1,P.cac[3]);f(x+ww-2,y+1,1,hh-1,P.cac[1]);for(let i=3;i<hh-1;i+=4)f(x+(ww>>1),y+i,1,2,'#f2efc2')};
   for(const[s,y,l]of arms){const x=s<0?m-3-l:m+3;f(x-(s<0?0:1),y,l+1,6,D);f(x,y+1,l,4,P.cac[2]);f(x,y+1,l,1,P.cac[3]);col(s<0?x-1:x+l-4,y-8,6,12)}col(m-4,0,8,h);if(fl){f(m-2,0,4,2,'#ff8fa3');f(m-1,0,2,1,'#ffe0e4')}return c};
 const pear=(()=>{const[c,g]=cv(28,23),pad=(cx,cy,rx,ry,q)=>{for(let y=-ry;y<=ry;y++){const h=round(rx*sqrt(1-(y/(ry+.4))**2));g.fillStyle=D;g.fillRect(cx-h-1,cy+y,h*2+2,1);if(abs(y)<ry){g.fillStyle=P.cac[2];g.fillRect(cx-h,cy+y,h*2,1);g.fillStyle=P.cac[y<0?4:3];g.fillRect(cx-h,cy+y,max(1,h-1),1);g.fillStyle=P.cac[1];g.fillRect(cx+h-1,cy+y,1,1)}}g.fillStyle='#f2efc2';for(const[a,b]of[[-2,-1],[1,1],[1,-3],[-1,3]])g.fillRect(cx+a,cy+b,1,1);if(q){g.fillStyle='#e0527a';g.fillRect(cx-2,cy-ry-1,3,2);g.fillStyle='#ffb3c4';g.fillRect(cx-2,cy-ry-1,1,1)}};pad(14,17,6,6);pad(7,10,5,6,1);pad(20,9,5,6,1);pad(13,6,4,5,1);return c})();
 const baobab=(()=>{const c=flCrown(58,30,[[9,14,8,.7],[49,13,8,.7],[18,9,9,.7],[40,8,9,.7],[29,7,10,.7],[29,15,9,.6]],P.sav,'#33361d',{seed:9});return flOn(c,(()=>{const[t,g]=cv(30,24),f=(x,y,a,b,q)=>{g.fillStyle=q;g.fillRect(x,y,a,b)};for(let y=0;y<24;y++){const w=round(11-5*sin(min(1,y/8)*0)+(y<6?(6-y)*.7:0)+(y>18?(y-18)*.7:0));f(15-w,y,w*2,1,'#3a2536');f(16-w,y,w*2-2,1,'#a9826a');f(16-w,y,3,1,'#d6ae90');f(11+w,y,3,1,'#7a5a4c')}for(const x of[10,15,19])f(x,6,1,12,'#8a6654');return t})(),18)})();
 const banana=(()=>{const[c,g]=cv(34,32),f=(x,y,a,b,q)=>{g.fillStyle=q;g.fillRect(round(x),round(y),a,b)};f(14,14,6,18,D);f(15,15,4,17,'#7da05a');f(15,15,1,17,'#b6cf83');for(const ps of[0,1])for(const[dx,l,up]of[[-1,15,.5],[1,15,.45],[-.7,14,1.1],[.75,14,1.05],[0,13,1.35],[-1,12,-.1],[1,12,-.15]])for(let i=0;i<=l;i++){const q=i/l,x=17+dx*i,y=15-up*i+q*q*9,s=round(4.4*sin(min(1,q*1.08)*Math.PI)**.6);if(!ps)f(x-1,y-s-1,3,s*2+3,D);else{f(x,y-s,1,s,P.jung[dx<=0?4:3]);f(x,y,1,1,'#d5efa0');f(x,y+1,1,s,P.jung[dx<=0?3:2]);if(i%4===3)f(x,y+s-1,1,2,P.jung[1])}}return c})();
 TREES.push(
  [k(oak(P.oak,O,1)),k(round_(P.lime,O,2)),k(birch(P.lime,O,3)),k(oak(P.oak,O,4,{fruit:'#e0503f',at:[[9,18],[19,24],[29,15],[34,22],[17,12]]})),k(tall(P.oak,O,5)),k(round_(P.pinkb,'#5a2742',6)),k(wide(P.oak,O,7))],
  [k(fir(30,42,5,P.pine,1)),k(oak(P.deep,D,2)),k(fir(24,46,6,P.pine,3,{thin:.9})),k(fir(34,38,4,P.deep,4)),k(wide(P.deep,D,5)),k(flBare(32,36,6,['#a89a94','#6b5d63']),2)],
  [k(oak(P.red,R,1)),k(round_(P.gold,'#5f3420',2)),k(birch(P.gold,'#5f3420',3)),k(oak(P.rust,R,4)),k(tall(P.red,R,5)),k(flBare(32,36,8,['#b98a6a','#7b4b3a']),2)],
  [k(fir(30,42,5,P.pine,1,{snow:2})),k(fir(24,46,6,P.pine,3,{thin:.9,snow:1})),k(fir(34,36,4,P.pine,5,{snow:2})),k(flBare(32,36,4,['#a89a94','#6b5d63'],1),2),k(round_(P.tun,'#24404a',7,{snow:1}))],
  [k(cactus(26,34,[[-1,16,4],[1,12,4]]),0),k(pear,0),k(cactus(12,16,[],1),0),k(cactus(22,28,[[1,13,4]],1),0),k(flBare(28,26,3,['#d9b98a','#a0774f']),2)],
  [k(wide(P.jung,'#0b2c22',1,{dot:'#ffb347'})),k(flPalm(42,46,5,P.jung,{nuts:1}),2),k(oak(P.jung,'#0b2c22',2)),k(flPalm(38,40,-4,P.jung),2),k(banana,2),k(tall(P.jung,'#0b2c22',4))],
  [k(flOn(flCrown(56,24,[[9,14,8,.65],[47,13,8,.65],[19,9,10,.6],[38,9,10,.6],[28,12,11,.6]],P.sav,'#33361d',{seed:1}),T.pale())),k(flOn(flCrown(40,20,[[8,12,7,.7],[32,12,7,.7],[20,8,10,.65]],P.sav,'#33361d',{seed:2}),T.pale())),k(baobab),k(flBare(30,30,7,['#cbb08a','#8f7452']),2)],
  [k(fir(24,34,4,P.tun,1)),k(fir(24,36,4,P.tun,2,{snow:1})),k(round_(P.tun,'#24404a',3)),k(birch(P.gold,'#5f3420',4)),k(flBare(26,28,5,['#b9b0ac','#7a6f78']),2)]);
 // how common each kind is, in order
 FLW.push([5,4,3,1,2,1,1],[5,3,4,3,1,.5],[4,4,3,3,2,.8],[5,4,3,1.5,1],[3,3,3,2,.8],[2,4,3,3,2,2],[5,4,.7,.8],[4,3,1.5,1,.8]);
 const b=(p,ol,sd,o,s=0)=>s===1?flCrown(24,15,[[6,9,5.5],[18,9,5.5],[12,8,7]],p,ol,{seed:sd,...o}):s===2?flCrown(15,13,[[7.5,7,6]],p,ol,{seed:sd,...o}):flCrown(19,14,[[6,9,5],[13,9,5],[9.5,6.5,5.5]],p,ol,{seed:sd,...o});
 // leaves that spread from the ground: ferns, agaves, dry grass
 const spread=(w,h,n,p,ol)=>{h+=4;const[c,g]=cv(w,h);for(const ps of[0,1])for(let i=0;i<n;i++){const a=Math.PI*(1.04+i/(n-1)*.92),l=(w/2-2)*(.86+.14*((i*7)%3)/2);for(let q=0;q<=l;q++){const u=q/l,x=w/2+cos(a)*q,y=h-2+sin(a)*q*1.35+u*u*l*.55,s=u<.62?2:1;const X0=round(x-s/2),Y0=round(y-s/2);if(!ps){g.fillStyle=ol;g.fillRect(X0-1,Y0,s+2,s);g.fillRect(X0,Y0-1,s,s+2)}else{g.fillStyle=cos(a)<-.15?p[u>.5?4:3]:cos(a)<.4?p[u>.5?3:2]:p[u>.5?2:1];g.fillRect(X0,Y0,s,s)}}}return c};
 BUSH.push([b(P.oak,O,1),b(P.lime,O,2,{dot:'#ff8fa3'},1),b(P.oak,O,3,{dot:'#fff3d6'}),b(P.lime,O,4,{},2)],[b(P.deep,D,1),spread(26,13,7,P.deep,D),b(P.deep,D,2,{dot:'#e0527a'},1),b(P.pine,D,3,{},2)],[b(P.red,R,1),b(P.gold,'#5f3420',2,{},1),b(P.rust,R,3,{dot:'#ffe28a'}),spread(20,12,7,P.gold,'#5f3420')],[b(P.tun,'#2c4a5a',1,{snow:1}),b(P.tun,'#2c4a5a',2,{snow:1},1),b(P.tun,'#2c4a5a',3,{snow:1,dot:'#d94f4f'},2)],
  [spread(24,13,7,P.cac,D),b(P.sav,'#4a3a22',2,{},2),spread(18,12,7,['#8a6a3a','#a98550','#c9a566','#e2c587','#f6e3b0'],'#5b3f2c'),b(P.sav,'#4a3a22',4,{dot:'#ffb3c4'})],[spread(30,15,8,P.jung,'#0b2c22'),b(P.jung,'#0b2c22',1,{dot:'#ff7a59'},1),b(P.jung,'#0b2c22',2),b(P.jung,'#0b2c22',3,{dot:'#ffd25e'})],
  [b(P.sav,'#33361d',1),spread(22,12,7,P.sav,'#33361d'),b(P.sav,'#33361d',2,{},1),b(P.sav,'#33361d',3,{dot:'#e0954a'},2)],[b(P.tun,'#24404a',1,{dot:'#d86a7a'}),b(P.tun,'#24404a',2,{},1),spread(18,11,7,P.tun,'#24404a'),b(['#5a3f62','#7d5a86','#a17cab','#c3a0c8','#e4cbe6'],'#3c2a45',4,{},2)])}
const flPick=(W,q)=>{let s=0;for(const w of W)s+=w;q*=s;for(let i=0;i<W.length;i++){q-=W[i];if(q<0)return i}return 0};
/* the tree that grows at a spot. Neighbours often share a kind, so there are groves */
const flTree=(b,x,y)=>{const own=dlFlora(x,y,1)||pvTree(b,x,y);if(own)return own;const r=H(round(x),round(y),1701),g=H(floor(x/230),floor(y/230),1702);return TREES[b][flPick(FLW[b],r<.38?g:H(round(x),round(y),1703))]},flBush=(b,x,y)=>dlFlora(x,y)?.c||pvBushAt(b,x,y)||BUSH[b][floor(H(round(x),round(y),1704)*BUSH[b].length)];

/* ---------- shadows ---------- */
/* every sprite's shadow lies on the ground to its right: its own outline, flattened and slanted. Made once for each sprite. */
/* where a building meets the ground: for each column its lowest point, and F, the row on which most of its front stands. A picture may end lower
   than the wall (a sign, an anvil, steps, a free row), so never take its lower edge for the foot */
const flFtMemo=new WeakMap(),flFoot=s=>{let m=flFtMemo.get(s);if(m)return m;const w=s.width,h=s.height,d=s.getContext('2d').getImageData(0,0,w,h).data,b=[],n={};for(let x=0;x<w;x++){let y=h-1;while(y>=0&&d[(y*w+x)*4+3]<=120)y--;b.push(y);if(y>=0)n[y]=(n[y]||0)+1}const F=+Object.keys(n).sort((a,c)=>n[c]-n[a]||c-a)[0]||0;m={F,b};flFtMemo.set(s,m);return m};
/* the shadow of a house or a hall: a narrow band along its foot, a little to the right, and the slope that its side throws */
const flHsMemo=new WeakMap(),flHouse=s=>{let m=flHsMemo.get(s);if(m)return m;const w=s.width,h=s.height,{F,b}=flFoot(s),N=w>54?15:9,[c,g]=cv(w+N+3,h+4);g.fillStyle='#231c3a';let R=0;b.forEach((y,x)=>{if(y<F-7)return;/* an eave touches no ground */g.fillRect(x+2,y,1,4);if(y>F+1)g.fillRect(x+2,F,1,4);else R=x});const f=b[R];for(let i=0;i<N;i++)g.fillRect(R+1+i,f-N-4+i,1,N+8-i);flHsMemo.set(s,c);return c};
const flShMemo=new WeakMap(),flShadow=s=>{let m=flShMemo.get(s);if(m)return m;const w=s.width,h=s.height,lift=(s.tr?s.lift:s.flT?3:0)||0,H0=h+lift,sx=.5,sy=.34,[c,g]=cv(w+Math.ceil(H0*sx)+2,Math.ceil(H0*sy)+3),d=s.getContext('2d').getImageData(0,0,w,h).data,base=c.height-2;g.fillStyle='#231c3a';
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>120){const q=h-1-y+lift;g.fillRect(x+round(q*sx),base-round(q*sy),1,1)}
  if(lift){const t=s.tr?s.tr.width-4:4;for(let q=0;q<lift+4;q++)g.fillRect(round(w/2-t/2+q*sx),base-round(q*sy),t,1)}m={c,x:-w/2,y:-c.height+2};flShMemo.set(s,m);return m};
/* one layer for all of them, drawn before anything that stands, so that shadows never pile up or fall on the wrong side */
const[flC,flG]=cv(8,8),flNone=new Set(),flShade=list=>{const w=Math.ceil(VW)+3,h=Math.ceil(VH)+3;if(flC.width!==w||flC.height!==h){flC.width=w;flC.height=h}else flG.clearRect(0,0,w,h);const ox=floor(OX),oy=floor(OY);flG.fillStyle='#231c3a';
  for(const p of list){if(!p.s||p.d||p.k==='tuft'||p.k==='pad'||p.k==='flower'||flNone.has(p.s))continue;const x=round(p.x)-ox,y=round(p.y)-oy;if(p.win&&p.dep>10){flG.drawImage(flHouse(p.s),round(x-p.s.width/2),y-p.s.height+1);continue}const m=flShadow(p.s),z=p.s.z||1;if(z===1)flG.drawImage(m.c,round(x+m.x),y+m.y);else flG.drawImage(m.c,round(x+m.x*z),round(y+m.y*z),round(m.c.width*z),round(m.c.height*z))}
  ctx.globalAlpha=.27;ctx.drawImage(flC,X(ox),Y(oy),w*K,h*K);ctx.globalAlpha=1};

for(const l of BUSH)for(const s of l)s.z=.74;
