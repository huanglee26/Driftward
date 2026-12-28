'use strict';
/* Monsters the size of people: bandits, ghosts, fairies, gnomes. The characters' own drawer (hrPaint in hero.js) makes the body, so they match the hero to
   the pixel; weapons, wings, faces, tails and wisps are added here. What they are stands in mobs.js (f:'P'). Loaded after mob.js. Names start with mf. */
const MFN=100,MFX=50,MFY=70; // the sheet, and where the feet are
const mfPix=()=>{const M=new Map();const o={M,p(x,y,h){x=round(x);y=round(y);if(x>0&&y>0&&x<MFN-1&&y<MFN-1)M.set(y*MFN+x,h)},r(x0,x1,y0,y1,h){for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)o.p(x,y,h)},
  l(x0,y0,x1,y1,w,h){const n=ceil2(hypot(x1-x0,y1-y0)*2)||1;for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n;for(let a=0;a<w;a++)for(let b=0;b<w;b++)o.p(x+a-(w-1)/2,y+b-(w-1)/2,h)}},
  /* onto the sheet, with the characters' outline */
  draw(g,ink=true){if(ink)for(const k of M.keys())for(const d of[1,-1,MFN,-MFN])if(!M.has(k+d)){const j=k+d;g.fillStyle=HRBLACK;g.fillRect(j%MFN,floor(j/MFN),1,1)}for(const[k,h]of M){g.fillStyle=h;g.fillRect(k%MFN,floor(k/MFN),1,1)}}};return o};
const mfPose=(an,t,dir,m)=>{const side=dir===2,P={dir,x:0,y:0,hx:0,hy:0,run:0,leg:[[0,0],[0,0]],arm:[0,0],eyes:0,armTop:false},air=!!(m.low&&!/robe|bird/.test(m.low[0])),o={P,wa:side?-.9:dir?-1.1:-2.1,lift:0},reach=m.claws||m.stiff,tw=t*TAU,s=sin(tw),c=cos(tw);
  if(an==='walk'||an==='run'||an==='idle'){if(air){o.lift=2+round(s*1.2);if(an!=='idle'){P.run=.5;P.arm=side?[round(s),1]:[0,0]}}else if(an!=='idle'){if(m.stiff){o.lift=round(max(0,s)*3)}else if(side){const A=an==='run'?2.9:2.3;P.leg=[[round(-s*A),c<-.3?1:0],[round(s*A),c>.3?1:0]];P.arm=[round(s*2),round(-s*2)];P.run=an==='run'?.8:.4;P.y+=abs(s)>.8?1:0}else{P.leg=[[0,s>.3?1:0],[0,s<-.3?1:0]];P.arm=[s>.3?1:0,s<-.3?1:0];P.y+=abs(s)>.8?1:0}}else if(t>.5)P.hy=1;
    if(reach&&!m.wp){P.armTop=true;const b=an==='idle'?0:round(s);P.arm=side?[[12,13+b],[11,14-b]]:dir?[1,1]:[[3,14+b],[11,14-b]]}}
  else if(an==='wind'||an==='hit'){const n=an==='wind'?0:t<.5?1:2;P.armTop=n<2;o.lift=air?2:0;if(side){P.x=[-1,2,1][n];P.hx=[-1,1,0][n];P.arm=[[[2,8],[14,13],[10,15]][n],[2,-2,-1][n]];P.leg=[[[-1,0],[3,0],[2,0]][n],[[1,0],[-4,0],[-3,0]][n]]}else{P.y+=[1,dir?0:1,0][n];P.arm=dir?[[1,0,0][n],[[14,10],[9,9],0][n]]:[[[1,8],[6,15],[4,15]][n],[0,1,0][n]];P.leg=[[-1,0],[1,0]]}o.wa=side?[-2.3,.5,1][n]:dir?[-1,-1.6,-.4][n]:[-2.2,1.5,1.2][n]}
  else if(an==='cwind'||an==='chit'){const n=an==='cwind'?t<.55?0:1:t<.6?2:1;P.armTop=true;P.eyes=n?0:1;o.lift=(air?2:0)+(n===1?1:0);if(side){P.x=[-1,0,1][n];P.arm=n===2?[[14,12],[13,11]]:n?[[12,8],[9,8]]:[[10,14],[9,13]];P.leg=n===2?[[2,0],[-3,0]]:[[0,0],[0,0]]}else P.arm=dir?[1,1]:n===2?[[4,14],[10,14]]:n?[[0,7],[14,7]]:[[6,14],[8,14]];if(dir===1&&n)P.arm=[[0,7],[14,7]];o.wa=side?n===2?-.3:-1.4:-1.57}
  else if(an==='hurt'){P.hx=side?-1:0;P.hy=1;P.x-=side?1:0;P.eyes=2;P.arm=side?[[11,11],-2]:[[-1,11],[15,11]];P.armTop=true;o.lift=air?2:0;o.wa=side?-1.9:-2.6}
  else if(an==='stun'){P.hy=2;P.eyes=1;P.hx=t>.5?1:0;P.arm=side?[1,0]:[0,0];o.wa=1.2}
  else if(an==='dodge'){P.y+=1;P.hy=1;P.x=side?-2:0;P.arm=side?[[3,12],2]:[1,1];P.leg=side?[[-3,0],[2,1]]:[[-1,0],[1,0]]}
  else if(an==='die'){P.eyes=2;P.hy=1;o.fall=t}return o};
/* a thing in the hand: its colours, the hand, the way it points */
const mfThing=(q,kind,A0,B0,x,y,a)=>{const A1=hrRamp(A0),B1=hrRamp(B0||'#7a5232'),dx=cos(a),dy=sin(a),at=(t,u=0)=>[x+dx*t-dy*u,y+dy*t+dx*u],ln=(t0,t1,u,w,h)=>{const p=at(t0,u),r=at(t1,u);q.l(p[0],p[1],r[0],r[1],w,h)},dot=(t,u,h)=>{const p=at(t,u);q.p(p[0],p[1],h)};
  switch(kind){
   case'sword':case'sword2':case'dagger':case'great':{const n=kind==='dagger'?7:kind==='great'?15:11,w=kind==='great'?1.5:.5;ln(-2,1,0,1,'#6b4a2e');ln(2,n,w,1,A1.S);ln(2,n-1,-w,1,A1.L);if(kind==='great')ln(2,n+1,0,1,A1.B);for(const u of kind==='great'?[-3,-2,2,3]:[-2,-1,0,1,2])dot(1.5,u,B1.B);break}
   case'club':ln(-2,4,0,1,B1.B);ln(4,11,0,2,A1.B);ln(6,11,1,2,A1.S);dot(7,-1,A1.L);dot(9,-1,A1.L);dot(8,2,'#e6e6ee');dot(10,-2,'#e6e6ee');break;
   case'axe':ln(-3,10,0,1,B1.B);for(let t=6;t<=11;t++){const w=t>7&&t<10?4:3;for(let u=1;u<=w;u++)dot(t,u,u===w?A1.H:A1.B)}break;
   case'hammer':ln(-2,8,0,1,B1.B);for(let u=-2;u<=2;u++)for(let t=8;t<=10;t++)dot(t,u,u<0?A1.L:u>1?A1.S:A1.B);break;
   case'pick':ln(-2,9,0,1,B1.B);for(let u=-4;u<=4;u++)dot(9.5-abs(u)*.6,u,abs(u)>2?A1.S:A1.L);break;
   case'staff':case'wand':case'flute':{const f=kind==='staff'?-4:-2,n=kind==='staff'?9:kind==='flute'?9:7;ln(f,n,0,1,A1.B);dot(n-3,0,A1.L);if(kind!=='flute'){for(const[u,v,h]of[[0,0,B1.H],[1,0,B1.L],[0,1,B1.B],[1,1,B1.B],[2,0,B1.B],[2,1,B1.S],[1,-1,B1.L],[0,-1,B1.L]])dot(n+1+v,u-1,h)}break}
   case'candy':ln(-4,7,0,1,'#ffffff');for(let t=-4;t<8;t+=3)dot(t,0,B1.B);dot(8,0,B1.B);dot(9,1,'#ffffff');dot(9,2,B1.B);dot(8,3,'#ffffff');break;
   case'spear':ln(-4,8,0,1,B1.B);ln(8,12,0,1,A1.L);dot(9,1,A1.B);dot(9,-1,A1.H);dot(10,1,A1.S);dot(10,-1,A1.B);break;
   case'trident':ln(-7,8,0,1,B1.B);for(const u of[-3,0,3]){ln(9,u?12:14,u,1,A1.L);dot(u?13:15,u,A1.H)}for(let u=-3;u<=3;u++)dot(8,u,A1.B);dot(6,0,B1.H);break;
   case'fork':ln(-4,7,0,1,B1.B);for(const u of[-2,0,2])ln(8,u?10:11,u,1,A1.L);for(let u=-2;u<=2;u++)dot(8,u,A1.B);break;
   case'broom':ln(-4,5,0,1,B1.B);for(let t=5;t<=10;t++)for(let u=-ceil2((t-4)/3);u<=ceil2((t-4)/3);u++)dot(t,u,(u+t)%2?A1.B:t>8?A1.S:A1.L);break;
   case'hook':ln(-2,3,0,1,B1.B);ln(3,7,0,1,A1.L);dot(8,1,A1.B);dot(8,2,A1.B);dot(7,3,A1.S);dot(6,3,A1.S);break;
   case'ladle':ln(-3,7,0,1,A1.B);for(const[t,u]of[[8,0],[8,1],[9,0],[9,1],[8,-1]])dot(t,u,A1.L);break;
   case'fan':for(let u=-3;u<=3;u++)for(let t=2;t<=7-abs(u)*.6;t++)dot(t,u,(u+9)%2?A1.B:A1.L);ln(-1,2,0,1,B1.B);break;
   case'bow':for(let u=-6;u<=6;u++)dot(3-abs(u)*abs(u)*.09,u,abs(u)>4?A1.S:A1.B);for(let u=-5;u<=5;u++)dot(0,u,'#f4f0ff');ln(-1,6,0,1,'#8a5a34');dot(7,0,B1.B);dot(6,1,B1.B);dot(6,-1,B1.B);break;
   case'candle':q.r(x-1,x,y-4,y,A1.B);q.p(x-1,y-5,'#6a4a2a');q.p(x-1,y-6,B1.L);q.p(x,y-7,B1.H);q.p(x-1,y-7,B1.B);q.p(x-1,y-8,B1.S);break;
   case'lamp':q.p(x,y+1,B1.S);q.r(x-1,x+1,y+2,y+2,B1.B);q.r(x-1,x+1,y+3,y+5,A1.B);q.p(x,y+4,A1.H);q.p(x-1,y+3,A1.H);q.r(x-1,x+1,y+6,y+6,B1.S);break}};
const mfWing=(q,kind,A0,B0,x,y,e,f,side)=>{const A1=hrRamp(A0),B1=hrRamp(B0);if(kind==='fly'){for(const[a,r,w]of[[-.75-f*.55,10,3.1],[.35-f*.25,7,2.4]])for(let t=2;t<=r;t+=.5)for(let u=-w;u<=w;u+=.5){const k=(t-r*.56)/(r*.5),v=u/w;if(k*k+v*v>1)continue;const X=x+e*(cos(a)*t-sin(a)*u),Y=y+sin(a)*t+cos(a)*u;q.p(X,Y,k*k+v*v>.68?A1.B:u<-.5?B1.H:B1.B)}}
  else if(kind==='bat'){const a=-.8-f*.6,T=[x+e*cos(a)*9,y+sin(a)*9];q.l(x,y,T[0],T[1],1,A1.S);for(let i=0;i<4;i++){const b=.15+i*.42-f*.15,X=T[0]+e*cos(b+.3)*(7-i),Y=T[1]+sin(b+.55)*(8-i);for(let k=0;k<=8;k++){const m=k/8,px=x+(T[0]-x)*m,py=y+(T[1]-y)*m;q.l(px,py,px+(X-px)*(.92),py+(Y-py)*(.55+.4*m),1,(i+k)%4?B1.B:B1.S)}q.l(T[0],T[1],X,Y,1,A1.B)}}
  else{const a=-.7-f*.6;for(let i=0;i<6;i++){const b=a+i*.27,r=11-i*1.1,sx=x+e*cos(a)*(5-i*.8),sy=y+sin(a)*(5-i*.8);q.l(sx,sy,x+e*cos(b)*r,y+sin(b)*r,2,i%2?B1.B:B1.L);q.p(x+e*cos(b)*r,y+sin(b)*r,A1.B)}q.l(x,y,x+e*cos(a)*8,y+sin(a)*8,2,A1.L)}};
const mfHat=(q,k,hc,band,ox,oy,side,back)=>{const c=hrRamp(hc),b=hrRamp(band||'#fff4e8'),row=(y,a,z,C=c)=>{for(let x=a;x<=z;x++)q.p(ox+x,oy+y,x<a+(z-a)*.3?C.L:x>a+(z-a)*.68?C.S:C.B)};
  if(k==='pointed'){[[-6,8,9],[-5,8,9],[-4,7,10],[-3,7,10],[-2,6,11],[-1,5,11],[0,4,11],[1,4,12],[2,3,12],[3,2,13]].forEach(r=>row(...r));row(4,1,14,b.B?hrRamp(band||hrRamp(hc).S):c);row(5,1,14,hrRamp(band||hrRamp(hc).S))}
  else if(k==='ushanka'){row(-1,4,11);row(0,3,12);row(1,2,13);for(const y of[2,3,4])row(y,1,14,hrRamp('#f4f4fa'));for(let y=5;y<=9;y++){q.r(ox,ox+1,oy+y,oy+y,'#e8e8f2');if(!side)q.r(ox+14,ox+15,oy+y,oy+y,'#c8c8dc')}}
  else if(k==='turban'){row(-1,5,10);row(0,3,12);row(1,2,13);row(2,1,14);row(3,1,14,{L:c.H,B:c.L,S:c.B});row(4,1,14);row(5,2,13,{L:c.S,B:c.S,S:c.D});if(!back){const x=side?11:7;q.r(ox+x,ox+x+1,oy+2,oy+3,'#e0402f');q.p(ox+x,oy+1,'#fff0c0')}}};
/* the tail of a mermaid or a woman of the coils, from the waist at x, y down: scales in rows, a pale belly, fins like silk. It sways with w */
const mfTail=(g,q,x,y,view,w,back)=>{const[kind,c0,u0,f0]=q,C=hrRamp(c0),U=hrRamp(u0),V=hrRamp(f0),s1=sin(w),s2=sin(w-1),s3=sin(w-2),side=view===2,
  tube=(P,belly)=>{const o=mfPix();let n=0;for(let i=0;i<P.length-1;i++){const[a,b]=[P[i],P[i+1]],m=ceil2(hypot(b[0]-a[0],b[1]-a[1])*1.6)||1;for(let k=0;k<m;k++,n++){const t=k/m,e=t,cx=a[0]+(b[0]-a[0])*e,cy=a[1]+(b[1]-a[1])*e,R=a[2]+(b[2]-a[2])*e;for(let j=-ceil2(R);j<=R;j++)for(let i2=-ceil2(R);i2<=R;i2++){if(i2*i2+j*j>R*R+.3)continue;const px=round(cx+i2),py=round(cy+j),l=(-i2*.75-j*.65)/R,row=(py+((px+40)>>1))%3===0&&(px+py)%2===0;let h=l>.55?C.L:l<-.45?C.S:C.B;if(row)h=l>.2?C.H:l<-.45?C.D:C.L;if(belly&&!back&&(side?i2>R*.3:abs(i2+.3)<R*.42)&&i<belly)h=py%2?U.B:U.L;o.p(px,py,h)}}}return o},
  sm=(P)=>{const o=[];for(let i=0;i<P.length-1;i++){const p=P[max(0,i-1)],a=P[i],b=P[i+1],d=P[min(P.length-1,i+2)];for(let k=0;k<4;k++){const t=k/4,f=j=>.5*(2*a[j]+(b[j]-p[j])*t+(2*p[j]-5*a[j]+4*b[j]-d[j])*t*t+(3*a[j]-p[j]-3*b[j]+d[j])*t*t*t);o.push([f(0),f(1),max(.6,f(2))])}}o.push(P[P.length-1]);return o},
  /* a fan of fin from a to the angles between a0 and a1 */
  fan=(a,a0,a1,L)=>{const o=mfPix(),n=18;for(let i=0;i<=n;i++){const u=i/n,an=a0+(a1-a0)*u,l=L*(.72+.28*abs(cos(u*Math.PI)));for(let t=0;t<=l;t+=.5)o.p(a[0]+cos(an)*t,a[1]+sin(an)*t,t>l-1.4?V.H:i%5===2?V.S:t<l*.4?V.B:V.L)}return o},m=back?-1:1;
  if(kind==='fish'){const P=side?[[x-.5,y,3.6],[x,y+4,3.8],[x-2,y+8,3.1],[x-7+s1*.6,y+10.3,2.3],[x-12+s2,y+8.5+s2*.5,1.6],[x-14.5+s3*1.4,y+4.5+s3*.6,1.1]]:[[x,y,4.6],[x-.8*m,y+4,4.5],[x+.2*m,y+7.8,3.6],[x+(4.5+s1*.5)*m,y+10.4,2.7],[x+(9.6+s2)*m,y+9,1.8],[x+(12.6+s3*1.4)*m,y+5+s3*.6,1.1]],e=P[5],k=side?-1:m,a=side?-Math.PI*.62:back?-Math.PI*.62:-Math.PI*.38;fan(e,a-.95-s3*.12,a-.12,7.5).draw(g);fan(e,a+.12,a+.95-s3*.12,7.5).draw(g);tube(sm(P),7).draw(g);}
  else{const E=(a,b,rr)=>{const o=[];for(let i=0;i<=10;i++){const t=a+(b-a)*i/10;o.push([x+cos(t)*(side?8.5:10)-(side?2:0),y+9+sin(t)*3.1,rr])}return o},tip=side?[[x-9,y+10.4,2.2],[x-14+s1*.6,y+9,1.6],[x-16+s2,y+5.5,1.1],[x-14.4+s3,y+2.8,.6]]:[[x+8.5*m,y+10.4,2.2],[x+(13.6+s1*.6)*m,y+9,1.6],[x+(15.4+s2)*m,y+5.5,1.1],[x+(13.6+s3)*m,y+2.8,.6]];
    tube(sm(tip)).draw(g);tube(E(Math.PI*1.02,Math.PI*1.98,2.7)).draw(g);tube(sm(side?[[x-.5,y,3.5],[x+.4+s1*.4,y+3.5,3.5],[x+.5,y+7.5,3.2]]:[[x,y,4.4],[x-.8+s1*.5,y+3.6,4.1],[x-.4,y+7.5,3.5]]),9).draw(g);tube(E(Math.PI*.98,0,3)).draw(g)}
  /* a snake's body sinks into its own coil with a soft line, not a black one */
  if(kind!=='fish'){const X0=round(x)-3,Y0=round(y)+4,d=g.getImageData(X0,Y0,7,8).data,at=(i,j)=>{const k=(j*7+i)*4;return[d[k+3],d[k]+d[k+1]+d[k+2]]};g.fillStyle=C.D;for(let j=1;j<7;j++)for(let i=0;i<7;i++){const a=at(i,j);if(a[0]&&a[1]<70&&at(i,j-1)[0]&&at(i,j+1)[0]&&at(i,j-1)[1]>=70)g.fillRect(X0+i,Y0+j,1,1)}}
};
const mfLooks=new Map(),mfLook=(m,id,ev,E)=>{const k=id+(ev||0);let L=mfLooks.get(k);if(L)return L;const s={...m.look};s.eyes??=m.eye&&m.eye[1]||'#3b9fd4';if(/pointed|ushanka|turban/.test(s.hat||'')){s.hat2=s.hat;delete s.hat}if(s.outfit==='none')s.outfit='tunic';if(ev){if(!m.shells)s.cape??=E[1];if(ev>1){s.trim=E[2];if(!s.hat&&!s.hat2){s.hat='crown';s.hatc=E[2]}}else s.trim??=E[1]}L=ctLook(s,'mf-'+k);L.s.hat2=s.hat2;mfLooks.set(k,L);return L};
const mfDraw=(id,m,an,t,view,o={})=>{const dir=[0,2,1][view],side=dir===2,back=dir===1,E=o.evc&&o.evc.map(c=>'#'+c.map(v=>v.toString(16).padStart(2,'0')).join('')),L=mfLook(m,id,o.ev,E),z=mfPose(an,t,dir,m),P=z.P;if(m.low&&!/robe|float/.test(m.low[0])||m.tail||m.on)P.wade=true;if(m.tail)z.lift=11+(/idle|walk|run/.test(an)?round(sin(t*TAU)*.6):0);if(m.low&&m.low[0]==='bird')z.lift=7+(/walk|run/.test(an)?round(abs(sin(t*TAU))*1.4):0);if(m.on){z.lift=side?17:21;P.leg=[[0,0],[0,0]];if(side)P.x+=8}const r=hrPaint(P,L),[c,g]=cv(MFN,MFN),S=L.s,U=m.legsonly?null:r.c,SX=MFX-24,SY=MFY-40-z.lift,bx=HRX+SX+P.x,by=HRY+SY+P.y,hx=bx+P.hx,hy=by+P.hy,w=t*TAU,sk=hrRamp(S.skin||'#f4c79e'),cl=hrRamp(S.cloth||'#888888');
  const B=mfPix(),F=mfPix(),low=m.low&&m.low[0];
  /* behind the body */
  if(m.wing){const f=/idle|walk|run/.test(an)?sin(w*(an==='idle'?1:2)):/wind/.test(an)?1:an==='hit'||an==='chit'?-.7:.2,W=back?F:B;if(side)mfWing(W,m.wing[0],m.wing[1],m.wing[2],bx+4,by+13,-1,f,true);else for(const e of[-1,1])mfWing(W,m.wing[0],m.wing[1],m.wing[2],bx+(e<0?4:11),by+13,e,f)}
  if(m.dtail){const T=hrRamp(m.dtail),Q=back?F:B,e=side?-1:1,x0=bx+(side?4:10);for(let i=0;i<=9;i++)Q.p(x0+e*(i*.8),by+16-sin(i*.35+w*.5)*3.4,T.B);const X=x0+e*8,Y=by+16-sin(9*.35+w*.5)*3.4;Q.r(X-1,X+1,Y-1,Y,T.L)}
  if(m.pack){const T=hrRamp(m.pack),Q=back?F:B,x0=bx+(side?-1:back?7:10);for(let y=-4;y<=4;y++)for(let x=-4;x<=4;x++)if(x*x+y*y<18)Q.p(x0+x,by+12+y,x+y<-3?T.L:x+y>3?T.S:T.B);Q.p(x0,by+7,T.D);Q.p(x0+1,by+7,T.D)}
  if(m.swarm){const T=hrRamp(m.swarm);for(let i=0;i<5;i++){const a=w+i*1.26,X=bx+8+cos(a)*13,Y=by+8+sin(a*1.3+i)*8,Q=sin(a)<0?B:F;Q.r(X,X+1,Y,Y,T.B);Q.p(X,Y-1,T.H)}}
  if(m.embers){const T=hrRamp(m.embers);for(let i=0;i<5;i++){const u=mod(t+i*.21,1);F.p(bx+3+i*2.4,by+18-u*18,T.L)}}
  /* floating: the legs give way to a trail, a whirl, a hem of light */
  let body=U;if(low&&U){const[k,q]=cv(48,48);q.drawImage(U,0,0);if(low!=='float'&&low!=='broom')q.clearRect(0,HRY+P.y+(low==='organs'?13:17),48,48);body=k}
  if(low==='wisp'){for(let y=0;y<8;y++){const u=y/8,wd=5.6*(1-u*u*.85),dx=sin(w-u*3)*1.6*u-(side?u*u*4:0);for(let x=-wd;x<=wd;x++)if(!(y>4&&(round(x)+y)%4===0))B.p(bx+7.5+x+dx,by+16+y,x<-wd*.35?cl.L:x>wd*.4?cl.S:cl.B)}}
  else if(low==='whirl'){const T=hrRamp(m.low[1]);for(let y=0;y<8;y++){const wd=2.2+abs(y-5)*.75+(y<4?1.5:0);for(let x=-wd;x<=wd;x++)B.p(bx+7.5+x+sin(w+y*.9)*1.2,by+16+y,mfThird(round(x+y*2+t*12))?T.B:T.H)}}
  else if(low==='organs'){for(let i=0;i<9;i++){const x=bx+7+sin(i*.9+w)*2-(side?i*.5:0);B.r(x,x+1,by+13+i,by+13+i,i%3?'#d8485a':'#f08a90')}B.r(bx+5,bx+6,by+15,by+17,'#b03048');B.r(bx+9,bx+11,by+14,by+16,'#c83a50')}
  else if(low==='broom'){B.l(bx-3,by+18,bx+17,by+16,1,'#9a6a3e');for(let i=0;i<5;i++)B.l(bx-3,by+18,bx-7,by+16+i,1,i%2?'#e0b060':'#c0883a')}
  else if(low==='bird'){const T=hrRamp(m.low[1]),V=hrRamp(m.low[2]),gd='#f0b040',st=/walk|run/.test(an)?sin(w):0,X=bx+7.5;for(let i=-3;i<=3;i++)B.l(X+i*.6-(side?3:0),by+20,X+i*(side?.7:1.5)-(side?8:0),by+24-abs(i)*.5-(side?1:0),1,i%2?T.B:V.B);for(const e of[-1,1]){const fx=X+e*(side?1.4:2.6)+(side?e*st*2.4:0),fy=by+26-(e*st>.4?1:0);B.l(X+e*(side?.8:2),by+22,fx,fy,1,gd);B.r(fx-1,fx+1,fy,fy,gd);B.p(fx+(side?2:0),fy,'#fff0c0')}for(let y=0;y<5;y++){const wd=4.6-y*.55;for(let x=-wd;x<=wd;x++)B.p(X+x,by+18+y,(round(x+40)+y*2)%4===0?V.L:x<-wd*.3?T.L:x>wd*.45?T.S:T.B)}}
  else if(low==='float'){/* feet hang */}
  if(m.legsonly){const T=hrRamp('#fafafa'),d=/walk|run/.test(an)?sin(w)*(side?4:0):0,li=/walk|run/.test(an)&&!side?sin(w):0,X=bx+7;for(let y=0;y<18;y++){const u=y/18,wd=u<.2?3.4:1.8;for(const e of[-1,1]){const x=X+e*(1.2+u*1.8)+e*d*u*u;for(let q=-wd;q<=wd;q+=.5)F.p(x+q,by+y+1-(li*e>.3?1:0)*(u>.6?1:0),q<-wd*.3?T.H:q>wd*.4?'#c4c0d8':'#f4f2fa')}}for(let y=-1;y<3;y++)F.r(X-3,X+3,by+y,by+y,y<0?T.B:'#ffffff');if(!back){F.p(X-1,by+2,HRBLACK);F.p(X+2,by+2,HRBLACK)}}
  if(m.tail||m.on){if(body===U){const[k,q]=cv(48,48);q.drawImage(U,0,0);q.clearRect(0,HRY+P.y+17,48,48);body=k}}
  B.draw(g);if(m.on){const d={...m.on,id:id+'-on'},R=MO.pose(d,an==='run'?'walk':an==='die'?'stun':an,t,view,{hue:0,ev:o.ev,evc:o.evc}),[k,q]=cv(R.W,R.H);q.putImageData(new ImageData(R.px,R.W,R.H),0,0);if(!back)g.drawImage(k,MFX-R.ox,MFY-R.oy);else m.on.k=k,m.on.q=R}
  if(m.tail)mfTail(g,m.tail,bx+7.5,by+19,dir,an==='idle'||an==='walk'||an==='run'?w:t*3,back);
  if(body){g.globalAlpha=1;g.drawImage(body,SX,SY)}
  /* the waist: skin (or armor) narrows, and scales or feathers climb the hips to meet it */
  if(m.tail||low==='bird'||m.on&&!back){const W=m.shells?sk:cl,T=hrRamp(m.tail?m.tail[1]:m.on?'#'+m.on.c:m.low[1]),R=side?['LLBBS','LLBBS','tLBBS','ttBBS','tTtBS']:back?['LBBBBS','LBBBBS','tBBBBs','ttBBss','tTtTss']:['LLBBBS','LLBBBS','tLBBBs','ttBBss','tTtTss'],x0=5,n=R[0].length,put=(x,y,h)=>{g.fillStyle=h;g.fillRect(round(bx+x),round(by+y),1,1)};
    R.forEach((q,j)=>{if(j===0&&(back&&S.hair==='long'||/hit|die|dodge/.test(an)))return;[...q].forEach((c,i)=>put(x0+i,16+j,c==='t'?T.L:c==='T'?T.B:c==='s'?T.S:W[c]));if(m.on){if(j>1){put(x0-1,16+j,T.B);put(x0+n,16+j,T.S)}if(j>2){put(x0-2,16+j,T.B);put(x0+n+1,16+j,T.S)}}else if(j===1||j===2){put(x0-1,16+j,HRBLACK);put(x0+n,16+j,HRBLACK)}});
    if(!side&&!back&&m.shells)put(7,18,W.S)}
  if(m.on&&back){g.drawImage(m.on.k,MFX-m.on.q.ox,MFY-m.on.q.oy)}
  /* the head's extras */
  const pt=(x,y,h)=>F2.push([hx+x,hy+y,h]),F2=[],eyeAt=side?[[7,0]]:[[4,0],[9,1]],EY=(T,...rows)=>{if(back||P.eyes===2||P.eyes===1&&!m.eye)return;for(const[a,f]of eyeAt)rows.forEach((w,j)=>[...w].forEach((ch,i)=>{const h=T[ch];if(h)pt(f?a+2-i:a+i,7+j,h)}))},K=HRBLACK;
  if(S.hat2){const H2=mfPix();mfHat(H2,S.hat2,S.hatc||'#c83a3a',S.band,hx,hy,side,back);H2.draw(g)}
  const face=(f)=>{for(let y=7;y<=12;y++)for(let x=side?7:4;x<=(side?12:11);x++)if(!(y===12&&(x<5||x>10)))pt(x,y,f(x,y))};
  if(!back){const ek=m.eye&&m.eye[0],ec=m.eye&&m.eye[1],e=ec&&hrRamp(ec);
    if(m.skull){const T=hrRamp(m.skull[0]),G=hrRamp(m.skull[1]);face((x,y)=>y===12?(x%2?K:T.L):x>9?T.S:T.B);for(const[a]of eyeAt)for(let y=8;y<=10;y++)for(let x=a;x<=a+2;x++)pt(x,y,K);for(const[a,f]of eyeAt){pt(a+1,9,G.L);pt(a+(f?0:2),9,G.B)}if(!side){pt(7,11,K);pt(8,11,K)}else pt(12,11,K)}
    else if(m.void){const G=hrRamp(m.void);face((x,y)=>y<8?K:'#1c1626');for(const[a,f]of eyeAt){pt(a+(f?0:1),9,G.L);pt(a+(f?1:2),9,G.H);pt(a+(f?1:1),10,G.B)}}
    else if(m.wrap){const T=hrRamp(m.wrap[0]),G=hrRamp(m.wrap[1]);face((x,y)=>(y+(x>>2))%2?T.B:T.S);const a=side?8:9;pt(a,9,K);pt(a+1,9,G.H);pt(a+2,9,K);if(!side){pt(4,9,K);pt(5,9,G.B)}}
    else if(m.cyclops){const G=hrRamp(m.cyclops),x=side?8:6;face((X,y)=>X>9?sk.B:sk.L);for(let y=7;y<=11;y++)for(let i=0;i<4;i++)pt(x+i,y,y===7?K:(y===11)&&(i===0||i===3)?sk.S:i>0&&i<3&&y<11?(y===8?K:G.B):'#ffffff');pt(x+1,8,'#ffffff');pt(x+(side?2:1),9,K);pt(x+2,9,K)}
    else if(ek==='nar')EY({s:sk.S,b:sk.B,k:K,w:'#fff4e0',e:e.B},'sss','kss','bkk','bwe');
    else if(ek==='glow')EY({s:sk.D,S:sk.S,k:K,g:e.L,G:e.H},'sss','kss','kGg','Sg.');
    else if(ek==='blank')EY({b:sk.B,s:sk.D,S:sk.S,g:'#ffffff',G:e.L},'bbb','sss','sgg','SGg');
    else if(ek==='round')EY({k:K,g:e.L,G:e.H,w:'#ffffff',b:sk.S},'bbb','kkk','kGg','kgk');
    else if(ek==='hollow')EY({k:K,b:sk.B,s:sk.S},'bkk','kkk','kkk','skk');
    else if(ek==='shut')EY({k:K,b:sk.B},'bbb','bbb','kkk','bbb');
    else if(ek==='hid')EY({k:K,b:sk.B,s:sk.S},'sss','bbb','bkk','bbb');
    else if(ek==='tears')EY({k:K,b:sk.B,g:e.L,G:e.B},'bbb','kkk','bGk','bgg');
    if(m.mask){const R=hrRamp(m.mask);for(let x=side?7:4;x<=11;x++){pt(x,11,x<7?R.L:R.B);pt(x,12,R.S)}if(side)pt(12,11,R.S)}
    if(m.fangs){const l=side?[9,11]:[6,9];for(const x of l)pt(x,12,'#ffffff')}
    if(m.shout||/hit/.test(an)&&(m.fangs||m.maw||m.shout)){for(const x of side?[9,10,11]:[6,7,8,9]){pt(x,11,m.maw?'#8a1a2a':K);pt(x,12,'#c83a4a')}}
    if(m.maw&&!/hit/.test(an)){for(const x of side?[8,9,10,11]:[5,6,7,8,9,10])pt(x,12,x%2?'#fff4e0':'#8a1a2a')}
    if(m.tongue){pt(side?10:7,12,'#e05a70');pt(side?11:8,12,'#e05a70');pt(side?11:8,13,'#e05a70');pt(side?11:8,14,'#c84058')}
    if(m.nose){pt(side?12:7,10,sk.S);pt(side?13:8,10,sk.B);pt(side?13:7,11,sk.S);pt(side?12:8,11,sk.B);if(side)pt(14,11,sk.S)}
    if(m.longnose){if(side)for(let i=0;i<6;i++)pt(12+i,10-(i>3?1:0),i%2?sk.B:sk.L);else{pt(7,9,sk.L);pt(8,9,sk.L);pt(7,10,sk.H);pt(8,10,sk.B);pt(7,11,sk.S);pt(8,11,sk.S)}}
    if(m.stripes){const T=hrRamp(m.stripes);for(const[x,y]of side?[[8,11],[10,7],[11,11]]:[[4,11],[11,11],[7,7],[8,7],[5,11],[10,11]])pt(x,y,T.B)}
    if(m.talisman){const x=side?10:7;for(let y=4;y<=11;y++){pt(x,y,'#f8e070');pt(x+1,y,'#e8c040')}for(const y of[5,7,9])pt(x,y,'#c83a2a')}
    if(m.circlet){for(let x=side?6:3;x<=12;x++)pt(x,6,m.circlet);pt(side?10:7,6,'#8ae0ff')}}
  if(m.weed){const R=hrRamp('#58a05a');for(const[x,y]of side?[[3,5],[3,6],[4,7],[4,8],[8,4],[8,5]]:[[3,5],[3,6],[2,7],[2,8],[11,4],[12,5],[12,6],[12,7]])pt(x,y,y%2?R.B:R.L)}
  if(m.leafcap){for(let i=0;i<16;i++){const x=i,y=3-sin(i/15*Math.PI)*3.2+(i%2);pt(x,y,i%3?'#6aa83a':'#a0d050');pt(x,y+1,i%2?'#4a8a2a':'#6aa83a')}}
  if(m.coral)for(const[x,y]of[[3,2],[2,1],[4,1],[12,2],[13,1],[11,1]])pt(x,y,'#f08a7a');
  const ex=mfPix();if(m.horn){const T=hrRamp(m.horn[1]);for(const e of side?[1]:[-1,1]){const X=side?hx+8:hx+(e<0?4:11);if(m.horn[0]==='antler'){ex.l(X,hy+2,X+e*3,hy-4,1,T.B);ex.l(X+e*2,hy-1,X+e*5,hy-3,1,T.B);ex.l(X+e*3,hy-4,X+e*1,hy-7,1,T.L);ex.l(X+e*3,hy-4,X+e*6,hy-7,1,T.L)}else{ex.l(X,hy+2,X+e*2,hy-1,2,T.B);ex.p(X+e*2,hy-3,T.L);ex.p(X+e*2,hy-2,T.L)}}}
  if(m.ears){const T=hrRamp(m.ears);for(const e of side?[-1]:[-1,1]){const X=side?hx+4:hx+(e<0?1:14);for(let i=0;i<5;i++){ex.p(X+e*i,hy+9-i*.6,i<2?T.L:T.B);if(i<4)ex.p(X+e*i,hy+10-i*.5,T.S)}}}if(m.lampon&&!back){ex.r(hx+(side?11:7),hx+(side?12:8),hy+2,hy+3,'#fff0a0')}ex.draw(g);
  for(const[x,y,h]of F2){g.fillStyle=h;g.fillRect(round(x),round(y),1,1)}
  /* on the body */
  if(!back){const bd=(x,y,h)=>{g.fillStyle=h;g.fillRect(round(bx+x),round(by+y),1,1)};if(m.ribs)for(const y of[14,15,16])for(let x=side?5:5;x<=(side?9:10);x++)if(y%2===0)bd(x,y,'#4a4038');if(m.weed||m.oil)for(const[x,y]of side?[[6,14],[7,15]]:[[5,14],[6,15],[9,14],[10,15],[8,16]])bd(x,y,m.oil?'#8a8ab0':cl.D);if(m.pearl)for(let i=side?6:5;i<=(side?9:10);i++)bd(i,13+(!side&&i>6&&i<9?1:0),i%2?m.pearl:'#e8d8c8');if(m.stars)for(const[x,y]of side?[[6,15]]:[[5,15],[9,14],[10,16]])bd(x,y,'#fff0a0')}
  /* mermaids and their kin wear no dress: a top of shells or feathers under long hair */
  if(m.shells){const T=hrRamp(m.shells),bd=(x,y,h)=>{g.fillStyle=h;g.fillRect(round(bx+x),round(by+y),1,1)};if(back){if(S.hair!=='long')for(let x=5;x<=10;x++)bd(x,14,T.S)}else if(!side){for(const[a,b]of[[4,T.L],[5,T.H],[6,T.B],[7,T.S],[8,T.S],[9,T.H],[10,T.B],[11,T.S]])bd(a,14,b);for(const[a,b]of[[4,T.B],[5,T.B],[6,T.S],[9,T.B],[10,T.B],[11,T.D]])bd(a,15,b)}else if(!/hit|chit|cwind/.test(an))for(const[a,b]of[[8,T.B],[9,T.L],[10,T.S]]){bd(a,14,b);bd(a,15,T.S)}}
  /* evolved: spines on the shoulders, then shards that circle the head */
  if(o.ev){const V=mfPix(),R=hrRamp(E[1]),n=o.ev>1?5:3;for(const e of side?[-1]:[-1,1]){const X=side?bx+5:bx+(e<0?2:13);for(let i=0;i<n;i++){V.p(X+e*(i*.7+1),by+13-i,i>n-2?R.H:R.L);V.p(X+e*(i*.7),by+13-i,i>n-3?R.L:R.B)}V.r(X-(e<0?1:0),X+(e<0?0:1),by+13,by+14,R.B)}if(o.ev>1)for(let i=0;i<3;i++){const a=w+i*TAU/3,x=hx+7.5+cos(a)*12,y=hy+3+sin(a)*3;V.p(x,y-1,R.H);V.p(x,y,R.L);V.p(x,y+1,R.B)}V.draw(g)}
  /* what the hands hold */
  const h0=back?r.hand[1]:r.hand[0],h1=back?r.hand[0]:r.hand[1],H=h=>[h[0]+SX,h[1]+SY],W=mfPix();if(m.wp){const[x,y]=H(h0),hold=/staff|spear|trident|fork|broom|candy/.test(m.wp[0])&&/idle|walk|run|cwind|stun/.test(an);mfThing(W,m.wp[0],m.wp[1],m.wp[2],x,y,hold?-1.5+(side?.12:0):m.wp[0]==='bow'?(side?0:back?-1.57:1.57):z.wa);if(m.wp[0]==='sword2'){const[X,Y]=H(h1);mfThing(W,'sword',m.wp[1],m.wp[2],X,Y,side?z.wa+.6:-Math.PI-z.wa)}}
  if(m.shield&&!back){const[x,y]=side?[bx+9,by+14]:H(h1),T=hrRamp(m.shield[0]),V=hrRamp(m.shield[1]);for(let j=-4;j<=4;j++)for(let i=-3;i<=3;i++)if(i*i/12+j*j/18<=1)W.p(x+i,y+j,i*i+j*j<3?V.B:i*i/12+j*j/18>.62?V.S:i+j<0?T.L:T.B)}
  if(m.off&&!back){const[x,y]=side?[bx+11,by+14]:H(h1),T=hrRamp(m.off[1]);for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)if(i*i+j*j<7)W.p(x+i+1,y+j,i+j<-1?T.H:i+j>1?T.S:T.B)}
  if(m.claws&&!m.wp&&!back)for(const h of[h0,h1]){const[x,y]=H(h);W.M.set((round(y)+1)*MFN+round(x)-1,'#f4f0dc');W.M.set((round(y)+1)*MFN+round(x)+1,'#f4f0dc')}
  if(m.hands&&/cwind|chit|idle/.test(an)&&!back)for(const h of[h0,h1]){const[x,y]=H(h);W.p(x,y-2,m.hands);W.p(x+1,y-2,m.hands);W.p(x,y-3,'#ffffff')}
  if(back&&W.M.size&&!/hit|wind/.test(an)){const[k,q]=cv(MFN,MFN);W.draw(q);q.drawImage(c,0,0);g.clearRect(0,0,MFN,MFN);g.drawImage(k,0,0)}else W.draw(g);F.draw(g);
  /* evolved: light around it; magic: motes that gather between the hands, then fly */
  if(o.ev>1){const D=g.getImageData(0,0,MFN,MFN),A=D.data,Q=[];for(let k=MFN;k<MFN*MFN-MFN;k++)if(!A[k*4+3]&&(A[k*4-1]||A[k*4+7]||A[(k-MFN)*4+3]||A[(k+MFN)*4+3]))Q.push(k);g.fillStyle=E[2];g.globalAlpha=.6;for(const k of Q)g.fillRect(k%MFN,floor(k/MFN),1,1);g.globalAlpha=1}
  if(/^c(wind|hit)$/.test(an)){const e=(o.el||[[255,255,255],[205,174,255],[138,92,240]]).map(c=>`rgb(${c})`),q=an==='cwind'?t*.52:.54+t*.44,X=side?bx+13:bx+7.5,Y=an==='chit'?by+13:t<.55?by+14:by-5-(S.hat2==='pointed'||m.look.hat==='tophat'||m.look.hat==='witch'?4:0),dt=(x,y,h,n=1)=>{g.fillStyle=h;g.fillRect(round(x),round(y),n,n)};if(!(back&&an==='chit')){const R=an==='cwind'?1+t*2.6:3.4*(1-t);for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++){const d=hypot(i,j);if(d<=R)dt(X+i,Y+j,d<R*.5?e[0]:d<R*.8?e[1]:e[2])}}
    if(an==='cwind')for(let i=0;i<9;i++){const a=i*2.4+t*5,k=mod(i*.37-t*1.4,1),d=3+k*12;dt(X+cos(a)*d,Y+sin(a)*d*.8,e[k>.5?2:1],k<.4?2:1)}else for(let i=0;i<10;i++){const a=i/10*TAU,d=3+t*12;if(t<.9)dt(X+cos(a)*d,Y+sin(a)*d*.8,e[1],t<.5?2:1)}
    const s=min(1,q*4)*(q>.75?(1-q)*4:1);if(s>.25)for(let i=0;i<14;i++){const a=i/14*TAU+q*2.2;dt(MFX+cos(a)*13,MFY-1+sin(a)*4-(i%3?0:q*9),e[i%2+1])}}
  if(m.al&&m.al<255){const D=g.getImageData(0,0,MFN,MFN),A=D.data;for(let k=3;k<A.length;k+=4)if(A[k]===255)A[k]=m.al;g.putImageData(D,0,0)}
  if(o.hue){const D=g.getImageData(0,0,MFN,MFN),A=D.data,h=o.hue*TAU,C=cos(h),Q=sin(h),M=[.299+.701*C+.168*Q,.587-.587*C+.33*Q,.114-.114*C-.497*Q,.299-.299*C-.328*Q,.587+.413*C+.035*Q,.114-.114*C+.292*Q,.299-.3*C+1.25*Q,.587-.588*C-1.05*Q,.114+.886*C-.203*Q];for(let k=0;k<A.length;k+=4)if(A[k+3]){const a=A[k],b=A[k+1],d=A[k+2];A[k]=M[0]*a+M[1]*b+M[2]*d;A[k+1]=M[3]*a+M[4]*b+M[5]*d;A[k+2]=M[6]*a+M[7]*b+M[8]*d}g.putImageData(D,0,0)}
  if(z.fall!=null){const[k,q]=cv(MFN,MFN);q.translate(MFX,MFY-2);q.rotate(-min(1,z.fall*1.3)*1.45);q.drawImage(c,-MFX,-MFY+2);return{c:k,W:MFN,H:MFN,ox:MFX,oy:MFY}}
  return{c,W:MFN,H:MFN,ox:MFX,oy:MFY}};
const mfThird=n=>mod(n,3)!==0;
