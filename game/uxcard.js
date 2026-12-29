/* The seal cards and the sealing (UI chat, 30 Dec 2026). Names start with uc. All drawn here, point by point.
   The back of every card carries the Mark: three waves of the Ring Current around a spark. The same three waves open under a monster while it is
   sealed; for a great one each ring that holds closes one of them. What happens is decided in seal.js, this file only shows it. */
const UCSEA=['#d8fff2','#86ead8','#3fb9bd','#2a86a6','#24598a'],UCINK='#1b1430',
/* the frame says how rare: bronze, silver, blue steel, gold, and gold with sea light */
UCMET=[0,['#ffd9a0','#c9823a','#8a5226','#4e2c1c'],['#ffffff','#b9c6d6','#74839a','#414c66'],['#d9f2ff','#5fa3dd','#33639f','#1f3763'],['#fff6cc','#f2c14e','#b07a2a','#6a4116'],['#ffffff','#ffd86a','#3fb9bd','#8a4a1c']],
UCEL={fire:['#ffb46a','#e8573a','#7a2030','#3c1526'],ice:['#e8fbff','#8fd0ec','#4a83bd','#27406f'],water:['#a9f5e6','#3fb9bd','#2a6f9a','#1f3a66'],wind:['#e6f7b8','#8fce72','#3f8f63','#235347'],storm:['#fff0a0','#8a86d8','#4b4796','#2a2760'],light:['#fffbe6','#ffd98a','#d99a5a','#7d5648'],dark:['#b79be0','#6a4fa6','#3f2f73','#221a45'],arcane:['#ffc2ec','#b565c9','#6a3a94','#351f5a'],earth:['#ead7a4','#b08a58','#74553d','#3f3029']};
const ucHex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),ucEl=m=>{const e=evEl(m);return UCEL[e==='thunder'?'storm':e]||UCEL.arcane};
/* the Mark, n points wide: w[i] says which colours wave i wears */
const _ucM={},ucMark=(n,w=[UCSEA,UCSEA,UCSEA],key='',star=1)=>_ucM[n+key+star]??=(()=>{const[c,g]=cv(n,n),I=g.createImageData(n,n),k=n/72,o=n/2,set=(x,y,h)=>{const p=(y*n+x)*4,q=ucHex(h);I.data[p]=q[0];I.data[p+1]=q[1];I.data[p+2]=q[2];I.data[p+3]=255},on=new Uint8Array(n*n);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const X=x+.5-o,Y=y+.5-o,r=hypot(X,Y),th=atan2(Y,X);for(let i=0;i<3;i++){const v=mod(th-Math.PI/2-.3-i*TAU/3,TAU)/(TAU/3*1.17);if(v>=1)continue;const e=clamp((v-.62)/.38,0,1),R=(33.5-1.2*v-10*e**2.2)*k,W=max(n<30?1.6:0,(1.6+11.2*max(0,sin(v**1.25*Math.PI*.98))**1.1*(1-.25*e))*k);if(r<R&&r>R-W){set(x,y,w[i][clamp(round((R-r)/W*4.4-.3),0,4)]);on[y*n+x]=1}}
    const a=abs(X),b=abs(Y),s=17*k,f=q=>(a/q)**.62+(b/q)**.62<1;if(star&&f(s*1.12)){set(x,y,f(s*.62)?'#ffffff':f(s*.86)?'#a9f5e6':'#3fb9bd');on[y*n+x]=1}}
  if(n>=30)for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(!on[y*n+x]&&(on[y*n+x+1]||on[y*n+x-1]||on[(y+1)*n+x]||on[(y-1)*n+x]))set(x,y,UCINK);g.putImageData(I,0,0);return c})();
/* a card of w by h points: the metal rim, lit from the upper left, with a leaf in every corner */
const ucRim=(g,w,h,T,big)=>{const r=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x,y,a,b)};r(1,0,w-2,h,UCINK);r(0,1,w,h-2,UCINK);r(1,1,w-2,h-2,T[1]);r(1,1,w-2,1,T[0]);r(1,1,1,h-2,T[0]);r(w-2,2,1,h-3,T[2]);r(2,h-2,w-3,1,T[2]);if(big){r(2,2,w-4,h-4,T[2]);r(3,3,w-6,h-6,T[3])}r(big?4:2,big?4:2,w-(big?8:4),h-(big?8:4),UCINK)};
const ucLeaf=(g,w,h,T,o=4)=>{const L=['ab.....c','bccc..c.','.c..cc..','.c...c..','..c.....','..cc....','.c......','c.......'];for(const[fx,fy]of[[0,0],[1,0],[0,1],[1,1]])L.forEach((s,y)=>[...s].forEach((q,x)=>{if(q!=='.'){g.fillStyle=T[q==='a'?0:q==='b'?0:1];g.fillRect(fx?w-1-o-x:o+x,fy?h-1-o-y:o+y,1,1)}}))};
/* the back: night sea, rays to every shore, the Mark in the middle */
const _ucB={},ucBack=(w=64,h=92)=>_ucB[w+'x'+h]??=(()=>{const[c,g]=cv(w,h),T=UCMET[4],big=w>30,o=big?4:2,F=['#3a4a86','#2f3a72','#28305f','#221f4a','#1b1538'].map(q=>q);ucRim(g,w,h,T,big);
  for(let y=o+(big?1:0);y<h-o-(big?1:0);y++)for(let x=o+(big?1:0);x<w-o-(big?1:0);x++){const X=x+.5-w/2,Y=y+.5-h/2,r=hypot(X,Y*.8)/(w*.62),a=atan2(Y,X),ray=big&&r>.62&&abs(sin(a*8))<.11&&(x+y)%2;g.fillStyle=ray?'#8a74c8':F[clamp(round(r*3.6-.5+((x+y)%2?.16:-.16)),0,4)];g.fillRect(x,y,1,1)}
  if(big){ucLeaf(g,w,h,T,6);g.fillStyle=T[1];for(const y of[7,h-8]){g.fillRect(17,y,w-34,1);g.fillStyle=T[0];g.fillRect(w/2-1,y-1,2,3);g.fillStyle=T[1]}for(const x of[7,w-8])g.fillRect(x,17,1,h-34);const m=ucMark(round(w*.72/2)*2);g.drawImage(m,(w-m.width)/2,(h-m.height)/2)}
  else{/* small: three strokes and the spark */const A=['......abb....','...bb....cb..','..bc......cb.','.bc...w....cb','.b....w.....b','.a...www.....','.a.wwwwwww..a','.....www....a','.b....w.....b','.bc...w....cb','..bb......bc.','....cbb..bb..','......cba....'],P={a:'#d8fff2',b:'#86ead8',c:'#3fb9bd',w:'#ffffff'},ox=(w-13)>>1,oy=(h-13)>>1;A.forEach((l,y)=>[...l].forEach((q,x)=>{if(P[q]){g.fillStyle=P[q];g.fillRect(ox+x,oy+y,1,1)}}))}return c})();
/* the front without its monster: a window on the land it belongs to, a strip of paper for the name */
/* a small front for the binder: thin rim, the window, a strip for the level */
const _ucP={},ucPocket=(tier,el,shiny,w=26,h=36)=>_ucP[[tier,el.join(),shiny]]??=(()=>{const[c,g]=cv(w,h),T=shiny?['#ffffff','#a9f5e6','#d78ae0','#5a3f8a']:UCMET[tier],H=h-13,r=(x,y,a,b,q)=>{g.fillStyle=q;g.fillRect(x,y,a,b)};ucRim(g,w,h,T,false);
  for(let y=0;y<H;y++)for(let x=0;x<w-6;x++){const q=y/H,hill=.6+sin(x*.32+tier)*.06,near=.8;let i=q<hill?clamp(round(q*2.4+((x+y)%2?.12:-.12)),0,1):q<near?2:3;if(hypot(x-w*.6,y-4)<2.3)i=-1;g.fillStyle=i<0?'#fffbe6':el[i];g.fillRect(x+3,y+3,1,1)}
  r(3,H+3,w-6,1,UCINK);r(3,H+4,w-6,7,'#f4e6c4');r(3,H+4,w-6,1,'#fffbe6');for(const[x,y]of[[1,1],[w-2,1],[1,h-2],[w-2,h-2]])r(x,y,1,1,T[0]);return c})();
const _ucF={},ucFront=(tier,el,shiny,w=52,h=76)=>_ucF[[tier,el.join(),shiny,w]]??=(()=>{const[c,g]=cv(w,h),T=shiny?['#ffffff','#a9f5e6','#d78ae0','#5a3f8a']:UCMET[tier],W=w-12,H=round(h*.56);ucRim(g,w,h,T,true);const r=(x,y,a,b,q)=>{g.fillStyle=q;g.fillRect(x,y,a,b)};
  r(5,5,w-10,h-10,T[3]);r(5,5,w-10,1,UCINK);const wy=7;r(5,wy-1,w-10,H+2,UCINK);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const q=y/H,hill=.56+sin(x*.21+tier)*.045+sin(x*.09+2)*.05,near=.76+sin(x*.13+4)*.04;let i=q<hill?clamp(round(q*2.6+((x+y)%2?.2:-.2)),0,1):q<near?2:3;if(q<.3&&hypot(x-W*.72,(y-H*.16))<4.2)i=-1;g.fillStyle=i<0?'#fffbe6':el[i];g.fillRect(x+6,y+wy,1,1)}
  const y0=wy+H+2;r(6,y0,W,h-y0-6,'#f4e6c4');r(6,y0,W,1,'#fffbe6');r(6,h-7,W,1,'#cbb185');r(6,h-6,W,1,UCINK);ucLeaf(g,w,wy+H+6,T,5);
  /* the gem of its element sits on the rim between window and paper */
  const cx=w/2;for(let j=-4;j<=4;j++){const n=4-abs(j);r(cx-n-1,y0-1+j,n*2+2,1,UCINK);if(n)r(cx-n,y0-1+j,n*2,1,j<0?el[0]:el[1])}r(cx-1,y0-3,1,2,'#ffffff');
  if(tier>3)for(const[x,y]of[[3,h/2],[w-4,h/2]]){r(x-1,y-2,3,5,UCINK);r(x,y-1,1,3,T[0])}return c})();
/* ---------- in the menus: every tile is its card ---------- */
const ucCard=(id,st,size=2,w=52,h=76)=>{const m=MONS[id],s=!!G.cards['*'+id],F=w<40?ucPocket(m.tier,ucEl(m),s):ucFront(m.tier,ucEl(m),s,w,h),d=E('div','uccard'+(s?' foil':m.tier>4?' foil gold':'')),b=E('canvas');b.width=F.width;b.height=F.height;b.getContext('2d').drawImage(F,0,0);b.style.width=F.width*size+'px';d.style.width=F.width*size+'px';d.style.height=F.height*size+'px';const p=slFace(id,F.width*size*(w<40?.8:.72),st,false,true);p.className='ucmon';d.append(b,p);if(size>2){const n=E('span','ucname',m.name);n.setAttribute('aria-hidden','true');d.append(n)}return d};
/* ---------- in the world ---------- */
const ucSpr=(c,x,y,sx=1,sy=1,a=1)=>{const w=c.width*abs(sx),h=c.height*sy;if(w<1)return;ctx.globalAlpha=a;ctx.imageSmoothingEnabled=false;ctx.drawImage(c,X(x-w/2),Y(y-h/2),max(1,round(w))*K,round(h)*K);ctx.globalAlpha=1};
/* the three waves on the ground; lit[i] from 0 to 1 */
const ucRing=(x,y,r,rot,lit,a=1)=>{ctx.globalAlpha=a;const n=round(r*2.2);for(let i=0;i<3;i++)for(let j=0;j<n;j++){const v=j/n,A=rot+i*TAU/3+v*TAU/3*1.06,e=clamp((v-.7)/.3,0,1),R=r*(1-.2*e*e),t=sin(v*Math.PI)*3.8,L=lit[i]>=1;for(let k=0;k<max(1,t);k++){const q=R-k*1.1;dot(x+cos(A)*q,y+sin(A)*q*.44,1,L?k?'#ffd061':'#fff6d8':UCSEA[min(3,k+(lit[i]>v?0:1))])}}ctx.globalAlpha=1};
const ucTop=s=>s.y-clamp(dpH(s.m)*.75,16,46);
/* a card in the hand is as small as a real one beside the hero: six points by eight */
const ucTiny=()=>_ucB.tiny??=(()=>{const[c,g]=cv(6,8);g.fillStyle=UCINK;g.fillRect(0,0,6,8);g.fillStyle='#f2c14e';g.fillRect(1,1,4,6);g.fillStyle='#2f3a72';g.fillRect(2,2,2,4);g.fillStyle='#d8fff2';g.fillRect(2,3,2,2);return c})();
/* opened, it is wider than what it has to take in */
const ucGate=s=>{const w=clamp(Math.ceil(max(dpW(s.m)*1.25,dpH(s.m)*.95)/4)*4,28,64);return[w,round(w*1.4/2)*2]};
const UCG=.1,UCS=.4,UCC=.5; // grown, everything inside, closed again (seconds after it arrives)
const ucDraw=f=>{const s=f.s,n=slRings(f),up=min(1,f.t/SLFLY),ty=ucTop(s),t=max(0,f.t-SLFLY),i=min(n-1,floor(t/SLHOLD)),q=clamp((t-i*SLHOLD)/SLHOLD,0,1),R=clamp(dpW(s.m)*.5+9,15,48),calm=cfg.calm,[gw,gh]=ucGate(s),gy=min(ty,s.y-gh*.5-2),from=f.y+2;
  if(up<1){/* thrown: small, spinning, with a thread of sea light behind it */for(let j=1;j<9;j++){const u=max(0,up-j*.05),a=f.x+(s.x-f.x)*u,b=from+(gy-from)*u-sin(u*Math.PI)*14;ctx.globalAlpha=1-j/9;dot(a,b,1,UCSEA[min(3,j>>1)])}ctx.globalAlpha=1;ucSpr(ucTiny(),f.x+(s.x-f.x)*up,from+(gy-from)*up-sin(up*Math.PI)*14,max(.17,abs(cos(f.t*26))),1);return}
  const open=min(1,t/.22),lit=[0,1,2].map(j=>n>1?j<f.held?1:j===i?q*.98:0:clamp(q*3-j,0,.98));ucRing(s.x,s.y-1,R*(.4+.6*open),(calm?0:t*2.4)-Math.PI/2,lit,open);
  if(t<UCC){const g=min(1,t/UCG),c=clamp((t-UCS)/(UCC-UCS),0,1),k=t<UCG?.12+.96*(1-(1-g)**3):1.08-.08*min(1,(t-UCG)/.08),B=ucBack(gw,gh),z=k+(17/gw-k)*c*c,y=gy+(ty-gy)*c;
    /* the gate: the card stands open behind the creature */ucSpr(B,s.x,y,z,z);
    if(!c){const u=clamp((t-.06)/(UCS-.06),0,1),e=(1-u)**1.5;
      if(!calm)for(let a=0;a<3;a++)for(let j=0;j<16;j++){const v=j/16,r=gw*.62*(1-v)*g,A=a*TAU/3+v*3.4-t*13;ctx.globalAlpha=.85*g*(.3+.7*v);dot(s.x+cos(A)*r,y+sin(A)*r*1.1,v<.5?1:2,v>.75?'#ffffff':UCSEA[v>.4?0:1])}ctx.globalAlpha=1;
      /* the creature is pulled off its feet, turns to light and goes in head first */const b=s.m.box,m=s.m.z,w=max(1,round(b[2]*m*e)),h=max(1,round(b[3]*m*(e+.35*sin(u*Math.PI)*(1-u)))),fl=s.face>0,foot=s.y-b[3]*m/2,yy=foot+(y-foot)*u**1.4,x=s.x+(calm?0:sin(u*9)*(1-u)*u*10);ctx.globalAlpha=u<.8?1:1-(u-.8)*4;ctx.drawImage(u>.3?ATW[fl?1:0]:fl?ATF:AT,fl?AW-b[0]-b[2]:b[0],b[1],b[2],b[3],X(x-w/2),Y(yy-h/2),w*K,h*K);ctx.globalAlpha=1;
      for(let j=0;j<18;j++){/* its tale streams after it */const v=clamp((t-.05-j*.014)/.2,0,1);if(!v||v===1)continue;const a=j*2.4+v*4,r=R*1.1*(1-v);dot(s.x+cos(a)*r,s.y-3+(y-s.y+3)*v*v+sin(a)*r*.5,j%4?1:2,j%3?UCSEA[j%2]:'#ffffff')}}return}
  /* closed, it is small again; the creature fights inside: two jerks, light leaks out */const J=i?[.3,.42,.58,.72]:[.72,.8,.88,.97],jolt=calm?0:q>J[0]&&q<J[1]||q>J[2]&&q<J[3]?sin(f.t*70)*1.6:0,bob=calm?0:sin(f.t*5)*.8;if(jolt)for(let j=0;j<6;j++){const a=j/6*TAU+floor(f.t*20),r=11+j%3*2;dot(s.x+cos(a)*r,ty+bob+sin(a)*r,1,j%2?'#ffffff':'#ffe27a')}
  ucSpr(ucBack(17,23),s.x+jolt,ty+bob)};
/* how it ends: the card turns and shows who is in it, or tears in two */
const ucEnd=(f,ok)=>{const s=f.s,y=ucTop(s);fx.push({k:ok?'ucwin':'uctear',x:s.x,y,gy:s.y,id:s.m.id,shiny:!!s.shiny,t:0,l:ok?1.25:.7});if(!ok){puff(s.x,y,8,'#f2c14e',45,30);puff(s.x,y,8,'#3a4a86',45,30)}};
const _ucW={},ucSmall=(id,shiny)=>_ucW[id+shiny]??=(()=>{const m=MONS[id],F=ucFront(m.tier,ucEl(m),shiny,40,56),[c,g]=cv(40,56),S=evSprite(m,1,shiny),k=min(1,26/S.w,28/S.h),w=round(S.w*k),h=round(S.h*k);g.drawImage(F,0,0);g.drawImage(S.l,20-(w>>1),35-h,w,h);return c})();
const ucFx=(f,q)=>{if(f.k==='ucwin'){const C=ucSmall(f.id,f.shiny),flip=clamp(q/.3,0,1),go=clamp((q-.78)/.22,0,1),e=1-go,x=f.x+(hero.x-f.x)*go*go,y=f.y+(hero.y-14-f.y)*go*go-6*sin(min(1,q*2)*Math.PI/2);
    if(q<.55){const r=q/.55;ctx.globalAlpha=1-r;oval(f.x,f.gy,10+r*44,(10+r*44)*.44,'#d8fff2',r<.5?2:1,round(70+r*60));ctx.globalAlpha=1}
    if(q>.12&&q<.8){const a=min(1,(q-.12)*8,(.8-q)*8);for(let j=0;j<10;j++){const A=j/10*TAU+(cfg.calm?0:f.t*.9),l=24+j%2*9;for(let i=17;i<l+7;i+=1.5){ctx.globalAlpha=a*(1-(i-17)/(l-10));dot(x+cos(A)*i*1.05,y+sin(A)*i*1.25,i<23?2:1,f.shiny?['#ff9ad8','#ffe27a','#8affef'][j%3]:j%2?'#ffe27a':'#a9f5e6')}}ctx.globalAlpha=1}
    if(flip<.5)ucSpr(ucBack(17,23),f.x,y,(1+flip*1.6)*cos(flip*Math.PI),1+flip*1.6);else ucSpr(C,x,y,sin((flip-.5)*Math.PI)*(e*.7+.1),e*.7+.1);
    if(q<.12&&!cfg.calm){ctx.globalAlpha=.6*(1-q/.12);oval(f.x,f.y,9,11,'#ffffff',4,30);ctx.globalAlpha=1}}
  if(f.k==='uctear'){const B=ucBack(17,23),d=q*q*30,a=1-q;for(const e of[-1,1]){ctx.globalAlpha=a;ctx.imageSmoothingEnabled=false;for(let r=0;r<22;r+=2){const z=8+[0,2,-1,1,-2,1,2,-1,0,1,-1][r/2],sx=e<0?0:z,w=e<0?z:16-z;ctx.drawImage(B,sx,r,w,2,X(f.x-8+sx+e*(q*13)+(r-11)*e*q*.35),Y(f.y-11+r-sin(q*Math.PI)*7+d),w*K,2*K)}}ctx.globalAlpha=1}};
