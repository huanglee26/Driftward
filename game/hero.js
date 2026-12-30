'use strict';
/* How people move and are drawn: the Wake Me There build (notes/char_sprites/README.md), in code, with more poses.
   Every name starts with hr. Who people are (looks, class outfits) is in cast.js.
   hrPose(h) turns movement and actions into a pose in whole pixels. hrPaint(P,look) draws it on a 48 x 48 sheet, feet at (24,40).
   Inside, a body is a 16 x 20 cell: hair rows 2 to 11, face rows 8 to 12, body rows 13 to 16, legs 17, shoes 18. Actions may reach outside it.
   hrHand holds where the right and left hand of the last drawing are, from the feet, for weapons. */
const HRX=16,HRY=21,HRBLACK='#0e0a14',hrHand=[[0,0],[0,0]],hrMemo=new Map(),hrRamps=new Map();
/* hi, light, base, shade, dark: lights lean toward yellow, shadows toward blue-purple */
const hrRamp=hex=>{let R=hrRamps.get(hex);if(R)return R;const[r,g,b]=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255),v=max(r,g,b),lo=min(r,g,b),d=v-lo,s=v?d/v:0;let h=!d?0:v===r?((g-b)/d+6)%6:v===g?(b-r)/d+2:(r-g)/d+4;h/=6;
  const to=(t,k)=>h+(mod(t-h+.5,1)-.5)*k,css=(H,S,V)=>{H=mod(H,1)*6;S=clamp(S,0,1);V=clamp(V,0,1);const f=n=>{const k=(n+H)%6;return round((V-V*S*max(0,min(k,4-k,1)))*255).toString(16).padStart(2,'0')};return'#'+f(5)+f(3)+f(1)},grey=s<.12;
  R={H:css(grey?h:to(.14,.3),s*(grey?.55:.75),v+.22),L:css(grey?h:to(.14,.15),s*.9,v+.11),B:css(h,s,v),S:css(grey?h:to(.7,.18),s+.12,v-.17),D:css(grey?h:to(.72,.12),s+.1,v-.42)};hrRamps.set(hex,R);return R};
const hrEll=(cx,cy,rx,ry,f)=>{for(let y=0;y<20;y++)for(let x=0;x<16;x++)if(((x+.5-cx)/rx)**2+((y+.5-cy)/ry)**2<=1)f(x,y)};
/* sets of pixels, kept as numbers: (y+20)*64+x+20 */
const hrAt=(x,y)=>(y+20)*64+x+20,hrBox=(m,x0,x1,y0,y1)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)m.add(hrAt(x,y))},hrPts=(m,l)=>{for(const[x,y]of l)m.add(hrAt(x,y))};
const hrHair=(st,d)=>{const m=new Set(),side=d===2,add=(x,y)=>m.add(hrAt(x,y));
  if(side){hrEll(7.4,6.9,6.6,5.1,add);hrBox(m,0,6,8,11)}else{hrEll(8,6.9,7.1,5.1,add);hrPts(m,[[0,9],[0,10],[15,9],[15,10]]);hrBox(m,1,3,9,11);hrBox(m,12,14,9,11)}
  if(st==='spiky')hrPts(m,side?[[3,1],[6,1],[7,1],[7,0],[10,1],[0,4],[0,5],[-1,7]]:[[4,1],[5,1],[4,0],[7,1],[8,1],[8,0],[11,1],[12,1],[12,0],[1,4],[14,4],[0,6],[15,6]]);
  if(st==='bun'){if(side){hrBox(m,0,3,0,3);hrBox(m,1,2,-1,-1)}else{hrBox(m,5,10,-2,0);hrBox(m,6,9,-3,1)}}
  const to={long:16,medium:13,bob:12}[st];
  if(to){if(d===0){hrBox(m,0,1,11,min(14,to));hrBox(m,14,15,11,min(14,to));if(to>14){hrBox(m,0,0,15,to);hrBox(m,15,15,15,to)}}if(side)hrBox(m,1,4,12,to);if(d===1){hrBox(m,2,13,11,min(14,to));if(to>14)hrBox(m,3,12,15,to)}}
  if(st==='twin'){if(side)hrBox(m,1,2,10,15);else{hrBox(m,0,1,10,15);hrBox(m,14,15,10,15)}}
  if(st==='pony'){if(d===1){hrBox(m,7,8,11,15);hrPts(m,[[6,12],[9,12]])}if(side)hrBox(m,-1,1,5,12)}
  /* styles of 29 Dec */
  const ring=(cx,cy,rx,ry,e=.8)=>{for(let y=-6;y<20;y++)for(let x=-4;x<20;x++){const r=((x+.5-cx)/rx)**2+((y+.5-cy)/ry)**2;if(r<=1&&!(y>7&&r<e*.5))add(x,y)}};
  if(st==='afro'){ring(side?6.6:8,5.4,side?8:8.8,7.4);if(d!==1)for(let x=side?7:4;x<(side?13:12);x++)for(let y=8;y<13;y++)m.delete(hrAt(x,y))}
  if(st==='curly')hrPts(m,side?[[1,3],[2,2],[4,1],[5,1],[7,1],[9,1],[11,2],[0,5],[0,4],[-1,7],[-1,9],[-1,11],[0,12],[2,12],[4,12],[6,12]]:[[2,2],[4,1],[6,1],[9,1],[11,1],[13,2],[1,3],[14,3],[0,5],[15,5],[0,7],[15,7],[0,11],[15,11],[-1,10],[16,10],[1,12],[14,12],[3,12],[12,12]]);
  if(st==='locs'){const l=d===1?[2,4,6,8,10,12]:side?[0,2,4]:[0,14];for(const x of l)hrBox(m,x,x+(d===1?0:1),11,d===1?16:15);if(d===1)hrBox(m,2,13,11,12)}
  if(st==='braid'){if(d===1){for(let y=11;y<18;y++)hrBox(m,y%2?6:7,y%2?8:9,y,y)}else if(side){for(let y=9;y<17;y++)hrBox(m,y%2?-1:0,y%2?1:2,y,y)}else for(let y=11;y<17;y++)hrBox(m,y%2?13:12,y%2?14:13,y,y)}
  if(st==='braids'){for(let y=11;y<17;y++)if(side)hrBox(m,y%2?1:2,y%2?2:3,y,y);else{hrBox(m,y%2?0:1,y%2?1:2,y,y);hrBox(m,y%2?14:13,y%2?15:14,y,y)}}
  if(st==='topknot'){if(side){hrBox(m,2,5,-2,0);hrPts(m,[[3,1],[4,1],[1,-1]])}else{hrBox(m,6,9,-2,0);hrPts(m,[[7,1],[8,1],[7,-3]])}}
  if(st==='mohawk'){for(const p of[...m]){const x=(p&63)-20,y=(p>>6)-20;if(side?y>5||y>3&&(x<1||x>11):y>5||(x<6||x>9)&&y>3&&d!==1)m.delete(p)}if(side)hrPts(m,[[1,1],[2,0],[3,-1],[4,-2],[5,-1],[6,-2],[7,-1],[8,-2],[9,-1],[10,0],[3,0],[4,-1],[4,0],[5,0],[6,-1],[6,0],[7,0],[8,-1],[8,0],[9,0]]);else hrBox(m,6,9,-3,2)}
  if(st==='wavy'){if(d===0)hrPts(m,[[0,11],[-1,12],[0,13],[1,12],[1,13],[0,14],[15,11],[16,12],[15,13],[14,12],[14,13],[15,14]]);if(side)for(let y=12;y<16;y++)hrBox(m,y%2?0:1,y%2?3:4,y,y);if(d===1){hrBox(m,2,13,11,14);hrPts(m,[[1,12],[14,13],[3,15],[6,15],[9,15],[12,15]])}}
  if(st==='bald')m.clear();
  return m};
const hrFace=(fr,d)=>{const f=new Set();if(d===0){hrBox(f,4,11,8,11);hrBox(f,5,10,12,12);if(fr==='open')hrBox(f,5,10,7,7);for(const[x,y]of{spiky:[[4,8],[11,8],[7,8]],part:[[4,8],[5,8],[11,8]],swept:[[4,8],[5,8],[6,8],[4,9]]}[fr]||[])f.delete(hrAt(x,y))}
  else if(d===2){hrBox(f,7,11,8,11);hrBox(f,7,10,12,12);f.add(hrAt(12,10));if(fr==='open')hrBox(f,8,11,7,7);if(fr==='spiky'||fr==='straight')f.delete(hrAt(11,8))}return f};
const hrPaint=(P,L)=>{const S=L.s,d=P.dir,side=d===2,N=48,col=new Array(N*N),soft=new Uint8Array(N*N);let ox=0,oy=0;
  const put=(x,y,c,h)=>{x+=HRX+ox;y+=HRY+oy;if(x>0&&y>0&&x<N-1&&y<N-1){col[y*N+x]=c;soft[y*N+x]=h?1:0}},rect=(x0,x1,y0,y1,f,h)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)put(x,y,typeof f==='function'?f(x,y):f,h)},has=(x,y)=>col[(y+HRY+oy)*N+x+HRX+ox];
  const sk=hrRamp(L.skin),hr=hrRamp(S.haircol),cl=hrRamp(S.cloth),tr=hrRamp(S.trim||S.cloth),sl=hrRamp(S.sleeve||S.cloth),pt=hrRamp(S.pants||'#4a3f5c'),bt=hrRamp(S.boots||'#5a3a2e'),kind=S.outfit||'tunic',long=kind==='robe'||kind==='dress',belt=S.belt??!(long||kind==='suit'),bc=hrRamp(S.beltc||'#6b4a2e'),ex=[...(S.extras||[])],full=L.full;
  const hand=[[0,0],[0,0]];
  /* legs and shoes stay on the ground; the body bobs above them */
  const legs=()=>{if(P.wade)return;(side?[1,0]:[0,1]).forEach(i=>{const[dx,up]=P.leg[i],x=(side?6:i?9:4)+dx,far=side&&i===1;
      for(let j=0;j<3;j++){for(let y=min(17,17+P.y);y<=17-up;y++)put(x+j+(side?round(P.x*.5):0),y,far||j===2?pt.S:pt.B);put(x+j,18-up,far?bt.S:j===(side?2:0)?bt.L:bt.B)}})};
  /* seated (travel.js): from the side the near leg hangs over the saddle; from the front and behind one leg at each side */
  const sitLegs=()=>{ox=P.x;oy=P.y;const th=long||kind==='coat'?cl:pt;
    if(side){rect(4,9,16,17,(x,y)=>y===16?th.B:th.S);rect(7,10,15,17,(x,y)=>y===15?th.L:x===10?th.S:th.B);rect(8,10,18,19,(x)=>x===10?pt.S:pt.B);rect(8,10,20,20,bt.B);rect(8,11,21,21,(x)=>x===8?bt.S:x===11?bt.L:bt.B)}
    else for(const i of[0,1]){const a=i?12:2,o=i?13:2;rect(i?11:3,i?12:4,15,16,i?th.S:th.B);rect(a,a+1,16,18,x=>x===o?i?th.S:th.L:th.B);rect(a,a+1,19,19,i?pt.S:pt.B);rect(a,a+1,20,21,(x,y)=>y===21?bt.S:i?bt.B:bt.L)}ox=oy=0};
  const skirt=()=>{if(P.wade)return;if(kind==='coat'){for(const[x,c]of side?[[4,cl.B],[5,cl.B],[6,cl.S]]:d===1?[4,5,6,7,8,9,10,11].map(x=>[x,x===7||x>9?cl.S:cl.B]):[[3,cl.B],[4,cl.B],[5,cl.S],[10,cl.S],[11,cl.B],[12,cl.S]])for(let y=min(17,17+P.y);y<=17;y++)put(x+P.x,y,c)}if(!long)return;const sw=side?round(-P.run*.4):0,a=side?4:3,b=side?10:12;for(let y=min(17,17+P.y);y<=17;y++)for(let x=a+(sw<0?sw:0);x<=b;x++)put(x+P.x,y,x===b||x%3===0?cl.S:kind==='dress'&&x%3===1?cl.L:cl.B)};
  const torso=()=>{ox=P.x;oy=P.y;
    if(!side){rect(3,12,13,13,x=>d===0&&S.collar&&x>4&&x<11?hrRamp(S.collar).L:d===0&&x>5&&x<10?tr.B:x===3||x===12?cl.S:cl.B);
      rect(4,11,14,16,(x,y)=>{let c=cl.B;if(x===11||y===16)c=cl.S;if(x===4&&y===14)c=cl.L;if(kind==='armor')c=y===14&&x<8?cl.H:(x+y)%3===0?cl.L:c;if((kind==='coat'||kind==='vest'||kind==='suit')&&d===0&&(x===7||x===8))c=kind!=='suit'||y>14?tr.B:'#f5f0e6';if(kind==='rags'&&(x*3+y)%5===0)c=cl.S;return S.tex?grTex[S.tex](x,y,c,cl,tr):c});
      if(kind==='apron'&&d===0)rect(5,10,14,16,(x,y)=>x===10||y===16?tr.S:tr.B);
      if(belt)rect(4,11,16,16,x=>x===8&&d===0?'#ffd65c':bc.B)}
    else{rect(4,10,13,16,(x,y)=>{let c=x<9?cl.B:cl.S;if(y===13)c=x>4&&x<9?cl.L:cl.B;if(kind==='armor'&&(x+y)%3===0)c=cl.L;if((kind==='coat'||kind==='vest'||kind==='suit'||kind==='apron')&&x===10)c=tr.B;return S.tex?grTex[S.tex](x,y,c,cl,tr):c});if(belt)rect(4,10,16,16,bc.B)}
    ox=oy=0};
  /* an arm: down at the side with the hand raised r pixels, or reaching to [x,y] */
  const arm=(i,far)=>{const q=P.arm[i];ox=P.x;oy=P.y;let x,y;
    if(!side&&typeof q==='number'){x=i?12:2;y=15-q;rect(x,x+1,14-q,14-q,(X)=>X===3||X===12?sl.B:sl.S);rect(x,x+1,y,y,d?sk.S:sk.B);if(q<1)rect(x,x+1,y+1,y+1,sk.S)}
    else if(typeof q==='number'){x=6+q;y=16;if(far)rect(x,x+1,14,15,sl.D);else{put(x,14,sl.L);put(x+1,14,sl.B);put(x,15,sl.B);put(x+1,15,sl.S)}rect(x,x+1,16,16,far?sk.S:sk.B)}
    else{x=q[0];y=q[1];const sx=side?6:i?11:3,sy=14,n=max(abs(x-sx),abs(y-sy),1),M=[];for(let k=0;k<=n;k++)M.push([round(sx+(x-sx)*k/n),round(sy+(y-sy)*k/n)]);
      if(!far)for(const[a,b]of M)for(const[u,v]of[[-1,0],[-1,1],[2,0],[2,1],[0,-1],[1,-1],[0,2],[1,2]])if(has(a+u,b+v))put(a+u,b+v,sl.D,true);
      M.forEach(([a,b],k)=>{const h=k>=n-1;rect(a,a+1,b,b+1,(X,Y)=>h&&k===n?(Y>b?sk.S:sk.B):far?sl.D:Y===b?sl.B:sl.S)})}
    hand[i]=[x+1+HRX+ox,y+1+HRY+oy];ox=oy=0};
  const pads=()=>{if(kind!=='armor')return;ox=P.x;oy=P.y;if(side)rect(5,8,13,13,cl.H);else{rect(2,3,13,13,x=>x===2?cl.L:cl.H);rect(12,13,13,13,cl.L)}ox=oy=0};
  /* tails of the furred peoples, seen from the side and from behind */
  const tail=()=>{const k=S.race;if(P.wade||!/^(cat|fox|wolf|rabbit|dragon)$/.test(k)||d===0)return;ox=P.x;oy=P.y;const c=k==='dragon'?sk:hr,l={cat:side?[[3,16],[2,16],[1,15],[0,14],[0,13],[-1,12]]:[[7,16],[8,17],[9,17],[10,16],[11,15],[11,14]],fox:side?[[3,15],[2,15],[1,15],[0,15],[2,16],[1,16],[0,16],[-1,16],[-1,15],[-2,15],[-2,14],[-1,14],[0,14]]:[[7,15],[8,15],[7,16],[8,16],[9,16],[7,17],[8,17],[9,17],[10,17],[8,18],[9,18]],wolf:side?[[3,15],[2,15],[1,16],[2,16],[0,16],[0,17],[1,17]]:[[7,15],[8,15],[7,16],[8,16],[7,17],[8,17],[8,18]],rabbit:side?[[3,15],[2,15],[3,16],[2,16]]:[[7,15],[8,15],[7,16],[8,16]],dragon:side?[[3,16],[2,16],[1,17],[0,17],[-1,17],[-2,16]]:[[7,16],[8,16],[8,17],[9,17],[10,18]]}[k],n=l.length;l.forEach(([x,y],i)=>put(x,y,k==='rabbit'?'#fff6ee':k==='fox'&&i>n*.6?'#fff3e0':i%3===2?c.S:c.B));ox=oy=0};
  const cape=()=>{if(!S.cape)return;const c=hrRamp(S.cape),w=P.wade?14:17,s=P.run;ox=P.x;oy=P.y;
    if(d===1)rect(2,13,12,w,(x,y)=>x<3&&y<15||x>12&&y<15?undefined:x>=10||x===5&&y>14?c.S:x===3?c.L:c.B);
    else if(!side){for(let y=14;y<=w;y++){put(1,y,c.S);put(14,y,c.D)}if(!P.wade){put(s>0?0:1,17,c.S);put(s<0?15:14,17,c.D)}}
    else for(let y=13;y<=w;y++){const k=round((y-13)*(.35+s*.4));rect(3-k,4,y,y,x=>x===3-k?c.L:x>2?c.S:c.B)}ox=oy=0};
  /* the head */
  const D=side?2:d,edge=(m,x,y)=>!m.has(hrAt(x+1,y))||!m.has(hrAt(x-1,y))||!m.has(hrAt(x,y+1))||!m.has(hrAt(x,y-1)),each=(m,f)=>{for(const p of m)f((p&63)-20,(p>>6)-20)};
  const head=()=>{ox=P.x+P.hx;oy=P.y+P.hy;const bald=S.hair==='bald'||S.hair==='mohawk',m=hrHair(L.hair,d),f=hrFace(S.fringe,d);
    if(bald)each(hrHair('short',d),(x,y)=>{if(side?x<1||x<3&&y>9:x<1||x>14||(x<2||x>13)&&y>9)return;put(x,y,y>10||x>11?sk.S:y===4&&x>4&&x<8?sk.H:x<3&&y<8?sk.L:sk.B)});
    each(f,(x,y)=>put(x,y,y===11?sk.L:sk.B));
    each(m,(x,y)=>{if(f.has(hrAt(x,y)))return;let c=hr.B;if((x*2+(y>>1))%5===0&&y>3)c=hr.S;if(y>9&&d!==1)c=hr.S;if(d===1&&y>8)c=(x+(y>>2))%3?hr.S:hr.B;
      if((y===5||y===6)&&(d===0?x>2&&x<12&&(x+(y===6))%2===0:side?x>1&&x<9&&(x+(y===6))%2===0:x>3&&x<12&&(x+y)%3===0))c=y===6?hr.L:hr.H;if(edge(m,x,y))c=hr.D;put(x,y,c,true)});
    if(d!==1){const e=hrRamp(S.eyes||'#3b9fd4').B,B=HRBLACK,W='#ffffff',Q='#cfc8be',eye=(a,flip)=>{const X=k=>flip?a+2-k:a+k;if(P.eyes===1){rect(a,a+2,10,10,B);return}if(P.eyes===2){put(X(0),8,B);put(X(1),9,B);put(X(2),9,B);put(X(0),10,B);return}
        put(X(1),8,B);put(X(2),8,B);put(X(0),9,B);put(X(1),9,Q);put(X(2),9,B);put(X(1),10,W);put(X(2),10,e)};
      if(side){if(P.eyes)rect(8,10,8,9,sk.B);eye(P.eyes?8:7,0);put(10,12,sk.S)}else{if(P.eyes){rect(4,6,8,9,sk.B);rect(9,11,8,9,sk.B)}eye(4,0);eye(9,1);put(5,12,sk.S);put(10,12,sk.S)}}
    /* ears, beard, glasses and so on */
    const go=(l,c,h)=>{for(const[x,y]of l)put(x,y,typeof c==='function'?c(x,y):c,h)},g1='#6e5038',g2='#96e1f0';
    const rc=S.race;
    if(rc==='elf'||rc==='cat')ex.includes(rc==='cat'?'catears':'elf')||ex.push(rc==='cat'?'catears':'elf');
    if(rc==='fox'||rc==='wolf'){const w=rc==='wolf'?1:0;go(side?[[3,1],[4,1],[5,1],[3,0],[4,0],[5,0],[4,-1],[4,-2+w],[8,1],[9,1],[10,1],[9,0],[10,0],[9,-1],[9,-2+w]]:[[1,2],[2,2],[2,1],[3,1],[4,1],[2,0],[3,0],[4,0],[2,-1],[3,-1],[2,-2+w],[14,2],[13,2],[11,1],[12,1],[13,1],[11,0],[12,0],[13,0],[12,-1],[13,-1],[13,-2+w]],(x,y)=>y<-1+w?(w?hr.S:'#3a2a2a'):d!==1&&(x===3||x===12||x===9)&&y>-1?'#f3c0a8':hr.B)}
    if(rc==='rabbit')go(side?[3,4,8,9].flatMap(x=>[1,0,-1,-2,-3,-4].map(y=>[x-(y<-2?1:0),y])):[3,4,11,12].flatMap(x=>[1,0,-1,-2,-3,-4].map(y=>[x,y])),(x,y)=>d!==1&&(side?x===4||x===9:x===4||x===11)&&y>-4?'#f6b8b0':hr.L);
    if(rc==='horned'||rc==='dragon'){const g='#e8dcc0',k='#b09a78';go(side?rc==='dragon'?[[3,2],[2,1],[1,0],[0,-1],[4,1]]:[[5,1],[5,0],[6,-1],[7,-2],[4,1]]:rc==='dragon'?[[2,2],[1,1],[0,0],[-1,-1],[13,2],[14,1],[15,0],[16,-1]]:[[3,1],[2,0],[2,-1],[3,-2],[4,1],[12,1],[13,0],[13,-1],[12,-2],[11,1]],(x,y)=>y>0?k:g)}
    if(rc==='fin')go(side?[[3,8],[2,7],[1,6],[3,9],[2,9],[1,9],[0,8],[3,10],[2,11]]:[[0,8],[-1,7],[-2,6],[0,9],[-1,9],[-2,9],[0,10],[-1,11],[15,8],[16,7],[17,6],[15,9],[16,9],[17,9],[15,10],[16,11]],(x,y)=>y%3===0?sk.S:sk.H);
    if(rc==='orc'&&d!==1)go(side?[[10,12],[10,11]]:[[6,12],[6,11],[9,12],[9,11]],(x,y)=>y===11?'#ffffff':'#e8e0cc');
    if(rc==='dwarf'&&d!==1){go(side?[[9,11],[10,11],[10,12]]:[[7,11],[8,11],[7,12],[8,12]],(x,y)=>y===12?sk.D:sk.S);go(side?[[6,12]]:[[4,12],[11,12]],'#e08a6a')}
    for(const q of ex){
      if(q==='stubble'&&d!==1)go(side?[[7,11],[9,11],[8,12],[10,12]]:[[4,11],[6,12],[9,12],[11,11],[5,12],[10,12]],sk.D);
      if(q==='moustache'&&d!==1)go(side?[[8,11],[9,11],[10,11],[7,12]]:[[5,11],[6,11],[7,11],[8,11],[9,11],[10,11],[4,12],[11,12]],hr.S);
      if(q==='freckles'&&d!==1)go(side?[[8,11],[10,12]]:[[4,11],[6,11],[9,11],[11,11]],sk.D);
      if(q==='scar'&&d!==1)go(side?[[8,7],[8,11],[9,12]]:[[10,7],[10,11],[11,12]],'#c86a5a');
      if(q==='eyepatch'&&d!==1)go(side?[[7,8],[8,8],[9,8],[7,9],[8,9],[9,9],[8,10],[6,7],[5,6]]:[[9,8],[10,8],[11,8],[9,9],[10,9],[11,9],[10,10],[8,7],[7,6],[12,7]],'#221a26',true);
      if(q==='earrings'&&d!==1)go(side?[[5,11]]:[[3,11],[12,11]],'#ffd65c',true);
      if(q==='elf')go([[[-1,9],[0,10],[1,10],[1,11],[16,9],[14,10],[15,10],[14,11]],[[-1,9],[0,10],[1,10],[16,9],[14,10],[15,10]],[[3,10],[4,10],[4,11],[2,9],[1,8]]][D],(x,y)=>y>10?sk.S:sk.B);
      if(q==='catears')go(side?[[3,1],[4,1],[4,0],[4,-1],[5,1],[5,0],[8,1],[9,1],[9,0],[9,-1],[10,1],[10,0]]:[[2,2],[3,1],[3,0],[3,-1],[4,1],[4,0],[5,1],[10,1],[11,1],[11,0],[12,1],[12,0],[12,-1],[13,2]],(x,y)=>y===1&&(x===4||x===11||x===9)&&d!==1?'#f0a0a0':hr.B);
      if(q==='beard'&&d!==1)go(side?[[7,11],[8,11],[9,11],[10,11],[11,11],[7,12],[8,12],[9,12],[10,12],[11,12],[8,13],[9,13],[10,13]]:[[4,11],[5,11],[6,11],[9,11],[10,11],[11,11],[4,12],[5,12],[6,12],[7,12],[8,12],[9,12],[10,12],[11,12],[5,13],[6,13],[7,13],[8,13],[9,13],[10,13],[7,14],[8,14]],(x,y)=>y>12?hr.S:x%3===1?hr.L:hr.B);
      if(q==='glasses'&&d!==1)go(side?[[7,8],[8,7],[9,7],[10,8],[6,8],[5,8]]:[[3,8],[4,7],[5,7],[6,7],[7,8],[8,8],[9,7],[10,7],[11,7],[12,8]],'#e8c050');
      if(q==='scarf'){const c=hrRamp(S.scarfc||'#d9503f');if(d===1)rect(3,12,13,13,x=>x%3?c.B:c.L);else if(side)rect(4,10,13,13,x=>x%3?c.B:c.L);else{rect(3,12,13,13,x=>x%3?c.B:c.L);rect(10,10,14,15,c.S)}}
      if(q==='flower'&&d!==1)go(side?[[4,3],[3,4],[5,4],[4,5],[4,4]]:[[12,3],[11,4],[13,4],[12,5],[12,4]],(x,y)=>y===4&&x===(side?4:12)?'#ffd65c':'#ff96aa',true);
      if(q==='goggles')go(side?[1,2,3,4,5,6,7,8,9,10,11,12].map(x=>[x,5]).concat([[10,4],[11,4],[10,6],[11,6]]):[2,3,4,5,6,7,8,9,10,11,12,13].map(x=>[x,5]).concat(d?[]:[[4,4],[5,4],[10,4],[11,4],[4,6],[5,6],[10,6],[11,6]]),(x,y)=>d!==1&&y<6&&(side?x>9&&x<12:x===4||x===5||x===10||x===11)?g2:g1,true)}
    hat();ox=oy=0};
  const hat=()=>{const k=S.hat;if(!k)return;const c=hrRamp(S.hatc||(k==='helmet'?'#b8c0cc':'#3b6fc4')),b=hrRamp(S.band||(k==='witch'?'#f4c24a':'#c83c3c')),dome=hrHair('short',d),cut=(y1,f)=>{const m=new Set();each(dome,(x,y)=>{if(y<=y1)m.add(hrAt(x,y))});f?.(m);each(m,(x,y)=>put(x,y,edge(m,x,y)&&y<y1||y===y1&&!f?c.D:y<4&&x<9?c.L:x>10?c.S:c.B,true))};
    const row=(y,a,z,C=c,h)=>{for(let x=a;x<=z;x++)put(x,y,x<a+(z-a)*.3?C.L:x>a+(z-a)*.68?C.S:C.B,h)};
    if(grHat(k,{put,rect,row,each,dome,edge,c,b,d,side,S}))return;
    if(k==='hood'){const m=new Set(dome),f=hrFace('open',d);if(d===0){hrBox(m,1,2,11,13);hrBox(m,13,14,11,13)}else if(side)hrBox(m,1,5,11,13);else hrBox(m,2,13,11,13);for(const p of f)m.delete(p);each(m,(x,y)=>put(x,y,edge(m,x,y)?c.D:y<5&&x>3&&x<8?c.H:x>10||y>9?c.S:y<4?c.L:c.B,true))}
    else if(k==='helmet'){const m=new Set();each(dome,(x,y)=>{if(y<=6||d===1&&y<=11||(side?x<4:x<3||x>12)&&y<=11)m.add(hrAt(x,y))});each(m,(x,y)=>put(x,y,edge(m,x,y)||y===6&&(d!==1)?c.D:y===5&&S.band?b.B:y<4&&x>3&&x<8?c.H:x>9?c.S:c.B,true));if(S.plume){const p=hrRamp(S.plume);if(side)for(const[x,y]of[[8,1],[7,0],[6,-1],[5,-1],[4,-1],[3,0],[2,0],[2,1],[1,2],[6,0],[5,0],[4,0]])put(x,y,y<0?p.L:p.B);else{rect(7,8,-2,1,(x,y)=>y<0?p.L:x>7?p.S:p.B);if(d===1)rect(7,8,2,7,x=>x>7?p.S:p.B)}}}
    else if(k==='cap')cut(6,m=>hrPts(m,side?[[1,0],[2,0],[1,1],[2,1],[3,1],[4,1],[5,1],[3,2],[0,1],[0,2]]:[[12,0],[13,0],[9,1],[10,1],[11,1],[12,1],[13,1],[14,1],[14,2],[13,2]]));
    else if(k==='visor'){cut(4);each(dome,(x,y)=>{if(y===5)put(x,y,b.B,true)});if(side)row(6,8,15,{L:c.S,B:c.S,S:c.D},true);else if(!d)row(6,3,12,{L:c.S,B:c.S,S:c.D})}
    else if(k==='bandana'){each(dome,(x,y)=>{if(y<=5)put(x,y,y===5?c.D:y<4&&x<9?c.L:x>10?c.S:c.B,true)});if(side)for(const[x,y]of[[-1,6],[-2,7],[0,6],[-1,7],[-2,8]])put(x,y,y>7?c.D:c.S,true);if(d===1)for(const[x,y]of[[7,6],[8,6],[6,7],[9,7],[9,8]])put(x,y,c.L,true)}
    else if(k==='headband'){each(dome,(x,y)=>{if(y===6)put(x,y,x>10?c.S:x<5?c.L:c.B,true)});if(d===1)for(const[x,y]of[[7,7],[8,7],[6,8],[9,8],[9,9]])put(x,y,c.S,true);if(side)for(const[x,y]of[[-1,6],[-2,7],[-2,8],[-1,7]])put(x,y,y>7?c.D:c.S,true)}
    else if(k==='beret'){row(1,4,11);row(2,1,13);row(3,0,14);row(4,2,13,{L:c.S,B:c.S,S:c.D});put(8,0,c.S)}
    else if(k==='witch'){[[-5,10,11],[-4,9,11],[-3,8,11],[-2,7,10],[-1,6,10],[0,6,10],[1,5,10]].forEach(q=>row(...q));row(2,4,11,b);row(3,4,11,{L:c.S,B:c.S,S:c.D});row(4,-1,16);row(5,1,14,{L:c.S,B:c.S,S:c.D})}
    else if(k==='tricorn'){row(0,5,10);row(1,4,11);row(2,3,12);row(3,1,14,b);row(4,-1,16);put(-1,3,c.B);put(16,3,c.S);row(5,2,13,{L:c.D,B:c.D,S:c.D},true);if(S.goggles&&d!==1)for(const x of side?[9,10]:[5,6,9,10])rect(x,x,2,3,(X,y)=>y===2?'#96e1f0':'#5fb0c8')}
    else if(k==='tophat'){for(let y=-5;y<2;y++)row(y,4,11);row(2,4,11,b);row(3,1,14);row(4,2,13,{L:c.S,B:c.S,S:c.D})}
    else if(k==='straw'){row(0,5,10);row(1,4,11);row(2,4,11,b);row(3,3,12,b);row(4,-1,16);row(5,0,15,{L:c.S,B:c.S,S:c.S})}
    else if(k==='chef'){row(-4,4,11);row(-3,2,13);row(-2,2,13);row(-1,2,13);row(0,3,12);for(let y=1;y<4;y++)row(y,4,11);row(4,2,13,{L:c.S,B:c.S,S:c.S})}
    else if(k==='crown'){const g=hrRamp(S.hatc||'#f4c24a');for(const x of[4,7,8,11])put(x,0,g.H);row(1,4,11,g);row(2,4,11,g);row(3,3,12,{L:g.B,B:g.S,S:g.S});if(d!==1){put(7,2,b.B);put(8,2,b.S)}}
    else if(k==='coral')for(const[x,y]of side?[[6,1],[6,0],[6,-1],[5,-2],[4,-2],[7,-2],[8,-3],[9,1],[10,0],[10,-1],[3,1],[2,0]]:[[4,1],[4,0],[3,-1],[2,-2],[5,-1],[5,-2],[11,1],[11,0],[12,-1],[13,-2],[10,-1],[10,-2],[7,1],[8,1],[8,0],[8,-1],[1,2],[14,2]])put(x,y,y<0?b.L:b.B,true)};
  /* back to front */
  if(P.sit){if(P.sit==='legs')sitLegs();else if(side){tail();cape();arm(1,true);torso();if(P.sit==='all')sitLegs();pads();arm(0);head()}
    else if(d===1){torso();arm(0);arm(1);pads();if(P.sit==='all')sitLegs();head();cape();if(L.hair==='long'||L.hair==='pony')head()}
    else{cape();torso();pads();arm(0);arm(1);if(P.sit==='all')sitLegs();head()}}
  else if(d===1){legs();skirt();torso();tail();arm(0);arm(1);pads();if(P.armTop){cape();head()}else{head();cape()}if(L.hair==='long'||L.hair==='pony'){if(S.cape&&!P.armTop)head()}}
  else if(side){tail();cape();arm(1,true);legs();skirt();torso();pads();if(P.armTop){head();arm(0)}else{arm(0);head()}}
  else{cape();legs();skirt();torso();pads();if(P.armTop){head();arm(0);arm(1)}else{arm(0);arm(1);head()}}
  if(S.kit&&P.sit!=='legs')nbKit(S.kit,{d,skin:sk.B,B:(x,y,c,h)=>put(x+P.x,y+P.y,c,h),T:(x,y,c,h)=>put(x+P.x+P.hx,y+P.y+P.hy,c,h)}); // a detail of a named person (neighbors.js)
  const[c,g]=cv(N,N);for(let y=1;y<N-1;y++)for(let x=1;x<N-1;x++){const i=y*N+x;let q=col[i];if(!q)for(const j of[i-1,i+1,i-N,i+N])if(col[j]&&!soft[j]){q=HRBLACK;break}if(q){g.fillStyle=q;g.fillRect(x,y,1,1)}}
  return{c,hand}};
/* the pose. arm: a number is an arm at the side (front and back: how far the hand is up; side: how far it swings), [x,y] reaches there. leg: [along, up] */
const hrPose=h=>{const d=h.dir,calm=cfg.calm,sp=hypot(h.vx,h.vy),mv=h.moving||abs(sin(h.ph))>.12&&sp>14,a=h.act,side=d===2,st=a&&a.n!=='roll'?poseT(a):0,P={dir:d,x:0,y:0,hx:0,hy:0,run:0,leg:[[0,0],[0,0]],arm:[0,0],eyes:0,wade:!!h.wade,armTop:false};
  if(h.wade)P.y=3;
  if(mv&&!(a&&a.n==='roll')){const k=mod(floor(h.ph/TAU*8+.5),8),s=sin(k/8*TAU),c=cos(k/8*TAU),A=sp>52?1:.6;
    if(side){P.leg=[[round(-s*2.9*A),c<-.3?1:0],[round(s*2.9*A),c>.3?1:0]];P.arm=[round(s*2.4*A),round(-s*2.4*A)];P.run=sp>52?1:.4;P.y+=!calm&&abs(s)>.8?1:0}
    else{P.leg=[[0,s>.3?1:0],[0,s<-.3?1:0]];P.arm=[s>.3?1:0,s<-.3?1:0];P.run=k===2?1:k===6?-1:0;P.y+=!calm&&abs(s)>.8?1:0;P.hx=0}}
  else if(!a&&h.still>.3&&!calm){if(mod(h.still-.3,1.9)>.95)P.hy=1;const l=mod(h.still+(h.x|0)%3,3.7);if(l<.13||l>.3&&l<.38&&(h.still|0)%3===0)P.eyes=1}
  if(a){if(a.n==='strike'){const n=h===hero&&WT[curW().type].far?1:st<.1?0:st<.22?1:2;P.armTop=n<2;
      if(side){P.x=[-1,2,1][n];P.hx=[-1,1,0][n];P.arm=[[[0,10],[14,13],[10,15]][n],[2,-2,-1][n]];P.leg=[[[-1,0],[3,0],[2,0]][n],[[1,0],[-4,0],[-3,0]][n]]}
      else{const w=d?-1:1;P.y+=[1,d?0:1,0][n];P.x=[1,-1,0][n];P.arm=d?[[1,0,0][n],[[14,10],[9,9],0][n]]:[[0,1,0][n],[[14,10],[6,15],[4,15]][n]];P.leg=[[[-1,0],[-1,w<0?1:0],[0,0]][n],[[1,0],[1,w<0?0:1],[0,0]][n]]}}
    else if(a.n==='cast'){const n=st<.24?0:1;P.armTop=true;P.eyes=n?0:1;P.y+=n?0:1;P.hy=n?-1:0;if(side){P.x=n?0:-1;P.arm=n?[[14,9],[12,8]]:[[10,14],[9,13]];P.leg=n?[[-3,0],[2,0]]:[[0,0],[0,0]]}else{P.arm=n?[[-1,6],[15,6]]:[[6,14],[8,14]];P.leg=[[-1,0],[1,0]]}if(d===1)P.arm=n?P.arm:[1,1]}
    else if(a.n==='parry'){const n=st<PA.open+.04?0:1;P.armTop=true;P.eyes=1;P.y+=n?1:0;P.x=side?n?-1:0:0;P.arm=side?n?[[11,12],[10,12]]:[[13,8],[12,10]]:d?[[2,8],[12,8]]:n?[[5,12],[10,12]]:[[4,9],[11,8]];P.leg=side?[[-2,0],[2,0]]:[[-1,0],[1,0]]}
    else if(a.n==='roll'){P.y+=2;P.hy=1;P.eyes=1;P.armTop=true;P.arm=side?[[9,14],[9,14]]:d?[1,1]:[[4,14],[10,14]];P.leg=[[side?1:1,0],[side?0:-1,0]]}}
  else if(h.draw&&h===hero){P.armTop=true;P.arm=side?[[14,12],[7,12]]:d?[0,[9,9]]:[1,[6,15]]}
  else if(h.flash>.12&&h===hero){P.hx=side?-1:0;P.hy=1;P.x-=side?1:0;P.eyes=2;P.arm=side?[[11,11],-2]:[[-1,11],[15,11]];P.armTop=true}
  if(h.nlp)nlPose(h,P);if(h.sit)tvPose(h,P);return P};
const hrCompose=(h,L=h.look||ctMe())=>{const P=hrPose(h),key=L.id+JSON.stringify(P);let m=hrMemo.get(key);if(!m){if(hrMemo.size>1500)hrMemo.clear();hrMemo.set(key,m=hrPaint(P,L))}
  const g=hg;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,48,48);const fl=h.dir===2&&h.flip<0;if(fl){g.translate(48,0);g.scale(-1,1)}g.drawImage(m.c,0,0);g.setTransform(1,0,0,1,0,0);for(const i of[0,1]){hrHand[i][0]=(m.hand[i][0]-24)*(fl?-1:1);hrHand[i][1]=m.hand[i][1]-40}return hc};
