'use strict';
/* How skills look (names start with vf). Loaded after skills.js. Nothing here changes damage, timing or who is hit: it only reads fx, pz and bolts.
   Every element has a form of its own, not only a colour: fire licks up, ice stands as crystals and shatters, a storm strikes from above, the dark pulls
   inward, wind turns, water rises as a crown, earth throws stones, light opens as rays. Weapons and everything else break outward in cut rings.
   Bursts, shots and what stands in a field are painted once, pixel by pixel, into small pictures of 12 steps and kept (vfMemo), so a large blow costs the phone one picture a frame.
   A colour says which element it is (vfEl), so whatever pushes fx with the colours of ELEM gets the right form without doing anything. */

const vfEls={};for(const e of ELEM)vfEls[e.c[1]]=e.k;
const vfEl=c=>vfEls[c?.[1]]||'';
const vfForm=c=>vfEl(c)||(c?.[1]==='#d8c0a8'?'earth':c?.[1]==='#c9b8ff'?'arcane':'steel'); // a hammer breaks the ground
/* the colours of a skill with more than one element (combinations, joined and evolved skills, many hybrids): those of the first, with the others in `more`.
   Everything below shows them all. vfIn says which of two forms is the heart of a blow and which one surrounds it */
const vfCols=s=>{const c=skCols(s);if(!s.els||s.els.length<2)return c;const L=[];for(const e of s.els){const d=skCols({el:e});if(d[1]!==c[1]&&!L.some(q=>q[1]===d[1]))L.push(d)}if(!L.length)return c;const o=[...c];o.more=L;return o};
const VFCORE={dark:6,light:5,fire:4,thunder:3,water:2,arcane:1},vfIn=(a,b)=>(VFCORE[vfForm(a)]||0)>(VFCORE[vfForm(b)]||0)?[b,a]:[a,b];
const vfBoth=c=>c.more?[c[0],c[1],c.more[0][1]]:c; // one blade in two colours
/* the darkest tone: smoke, depth, the far side of a crystal */
const VFDEEP={fire:'#6b2f38',ice:'#3a74b0',thunder:'#a8741a',dark:'#25124a',wind:'#2f7d66',water:'#1d4f8c',earth:'#54352a',light:'#c98a2a'};
const vfN=12; // steps of a burst
const vfH=(i,s)=>{const q=sin(i*127.1+s*311.7)*43758.5453;return q-floor(q)}; // the same scatter every time, without touching the game's dice

/* ---------- small pictures ---------- */
let vfMemo=new Map(),vfArea=0;
const vfHex=h=>{const n=parseInt(h.slice(1),16);return h.length===4?[(n>>8&15)*17,(n>>4&15)*17,(n&15)*17]:[n>>16&255,n>>8&255,n&255]};
/* a picture w x h with its origin at (cx, cy). draw(g) paints with g.p(x, y, tone): 1 outline, 2 deep, 3 dark, 4 middle, 5 light */
const vfPic=(key,w,h,cx,cy,c,draw)=>{let s=vfMemo.get(key);if(s)return s;if(vfArea>5e6){vfMemo.clear();vfArea=0}
  s=E('canvas');s.width=w;s.height=h;s.cx=cx;s.cy=cy;const A=new Uint8Array(w*h),g={w,h,A,p(x,y,i){x=round(x)+cx;y=round(y)+cy;if(x>=0&&y>=0&&x<w&&y<h)A[y*w+x]=i},
    dot(x,y,s,i){const o=(s-1)/2;for(let v=0;v<s;v++)for(let u=0;u<s;u++)g.p(x-o+u,y-o+v,i)},
    ball(x,y,r,i,k=1){const b=max(.5,r*k);for(let v=-ceil2(b);v<=b;v++){const q=r*sqrt(max(0,1-(v/b)**2));for(let u=-round(q);u<=q;u++)g.p(x+u,y+v,i)}},
    /* a spike from a foot toward an angle: outline, a dark side, a light side */
    spike(x,y,a,l,t,tones=[1,3,4,5]){const ux=cos(a),uy=sin(a);for(const o of[1,0])for(let i=-o;i<=l+o*1.5;i+=.5){const q=clamp(i/l,0,1),m=max(0,t*(q<.22?.65+q*1.6:1-(q-.22)/.78))+o;for(let v=-m;v<=m;v+=.5)g.p(x+ux*i-uy*v,y+uy*i+ux*v,o?tones[0]:v*(ux||1)>m*.25?tones[1]:v*(ux||1)<-m*.3?tones[3]:tones[2])}},
    /* a forked line between two points */
    fork(x,y,x1,y1,s,t,jag=7){const n=max(3,round(hypot(x1-x,y1-y)/7)),P=[[x,y]];for(let i=1;i<=n;i++){const q=i/n,j=i<n?jag:0;P.push([x+(x1-x)*q+(vfH(i,s)-.5)*j*2,y+(y1-y)*q+(vfH(i,s+9)-.5)*j])}for(const[z,i]of[[t+2,3],[t,4],[max(1,t-2),5]])for(let k=0;k<n;k++){const[a,b]=P[k],[u,v]=P[k+1],m=max(1,round(hypot(u-a,v-b)));for(let j=0;j<=m;j++)g.dot(a+(u-a)*j/m,b+(v-b)*j/m,z,i)}return P}};
  draw(g);const x=s.getContext('2d'),I=x.createImageData(w,h),T5=[,HP.o,VFDEEP[vfEl(c)]||c[2]||c[1],c[2]||c[1],c[1],c[0]].map(q=>q&&vfHex(q));for(let i=0;i<A.length;i++)if(A[i]){const q=T5[A[i]];I.data[i*4]=q[0];I.data[i*4+1]=q[1];I.data[i*4+2]=q[2];I.data[i*4+3]=255}x.putImageData(I,0,0);vfMemo.set(key,s);vfArea+=w*h;return s};
const vfPut=(s,x,y)=>spr(s,round(x)-s.cx,round(y)-s.cy);
/* eats holes into a picture, more with q */
const vfEat=(g,q)=>{if(q<=0)return;for(let y=0;y<g.h;y++)for(let x=0;x<g.w;x++)if(g.A[y*g.w+x]&&vfH((x>>1)+(y>>1)*61,3)<q)g.A[y*g.w+x]=0};

/* ---------- bursts ---------- R is the true reach on the ground (an ellipse 1.45 times as wide as high), q runs from 0 to 1, out is how far it has opened: most of it in the first quarter */
const VFY=1/1.45;
const VFBURST={
 fire(g,R,q,out){const n=8+round(R/5),L=[];for(let i=0;i<n;i++){const a=i/n*TAU+vfH(i,1),d=R*(.3+.62*vfH(i,2))*out,r=(3+R*.2*(.6+.6*vfH(i,3)))*(q<.25?.6+q*1.6:max(0,1-(q-.25)*1.25));L.push([cos(a)*d,sin(a)*d*VFY-q*(8+R*.35)*vfH(i,4)-r*.6,r,i])}L.sort((a,b)=>a[1]-b[1]);
   for(const[k,t,up]of[[1.18,q>.5?2:3,0],[.95,q>.72?2:3,0],[.68,q>.6?3:4,1],[.36,q>.34?4:5,2]])for(const[x,y,r,i]of L){const b=r*k;if(b<1)continue;g.ball(x,y-up,b,t);if(k<1)for(let j=0;j<b*1.5;j+=max(1,b*.15))g.dot(x+sin(j*.5+i+q*6)*1.5,y-up-b*.7-j,max(1,round((1-j/(b*1.5))*b*.8)),t)}
   vfEat(g,(q-.55)*1.7)},
 ice(g,R,q){const n=R<22?6:7+round(R/4),L=[];for(let i=0;i<n;i++){const ring=i%3,a=i*2.4+vfH(i,1)*.4,d=R*[.9,.66,R<22?.24:.46][ring]*(.9+.15*vfH(i,2));L.push([cos(a)*d,sin(a)*d*VFY,a,ring,i])}L.sort((a,b)=>a[1]-b[1]);
   if(q<.7)for(const[x,y,a,ring,i]of L){const up=min(1,max(0,q*9-ring*.0-(2-ring)*.3)),l=(7+min(15,R*.24)*(.7+.6*vfH(i,3)))*(1+ring*.25)*up;if(l>2)g.spike(x,y,-Math.PI/2+cos(a)*.55*(1-ring*.25),l,(R<22?1.7:2.1)+R/34+ring*.5)}
   if(q>.55)for(const[x,y,a,ring,i]of L)for(let k=0;k<5;k++){const m=(q-.55)/.45,h=vfH(i,k+5);if(h<m*.9)continue;const e=a+(h-.5)*2;g.dot(x+cos(e)*m*14,y-4-k*2.5+sin(e)*m*7+m*m*10,k%3?1:2,k%2?5:4)}
   for(let i=0;i<R*3*(1-q);i++){const a=vfH(i,21)*TAU,d=R*(.55+.45*vfH(i,22))*min(1,q*5);g.p(cos(a)*d,sin(a)*d*VFY+1,vfH(i,23)<.5?4:5)}},
 thunder(g,R,q){const f=floor(q*vfN),n=1+floor(R/17);for(let i=0;i<n;i++){const on=q*5-i*.22;if(on<0||on>2.1)continue;const a=i*2.4+1,d=i?R*(.35+.5*vfH(i,2)):0,x=cos(a)*d,y=sin(a)*d*VFY,th=on<.5?4:on<1.2?3:1;if(on>1&&(f+i)%2)continue;const P=g.fork(x+(vfH(i,f)-.5)*26,y-58-R*.25,x,y,i*7+(f>>1),th,8);if(on<1.3){const[u,v]=P[floor(P.length/2)];g.fork(u,v,u+(i%2?15:-15),v+17,i+f,1,5)}if(on<1)g.ball(x,y,5+R*.08,5,.6)}
   const m=5+round(R/10);if(q<.75)for(let i=0;i<m;i++){if((i+f)%3===0)continue;const a=i/m*TAU+f*.5,r0=R*min(.75,q*2.4),r1=min(R,r0+R*.35);g.fork(cos(a)*r0,sin(a)*r0*VFY,cos(a+.2)*r1,sin(a+.2)*r1*VFY,i+f*3,1,5)}
   for(let i=0;i<18*(1-q);i++){const a=vfH(i,31)*TAU,d=R*out2(q)*vfH(i,32);g.dot(cos(a)*d,sin(a)*d*VFY-vfH(i,33)*18*q*(1-q)*4,i%3?1:2,i%2?5:4)}},
 dark(g,R,q){const s=q<.15?q/.15:max(0,1-(q-.15)*2.1),b=min(R*.36,8+R*.14)*s;/* the arms run inward as time goes on */
   for(const pass of[2,3,4,5])for(let k=0;k<5;k++)for(let t=0,dt=0;t<.97;t+=dt){dt=.01;const u=t*.8+q*.5;if(u>1)break;const r=R*(1-t)*min(1,q*6),a=k/5*TAU+t*3.4+q*3.2,w=(2.5+R*.075)*sin(min(1,(1-t)*1.5)*Math.PI/1.5)*(1-q*.9),z=w*[.62,.48,.28,.1][pass-2];dt=max(.45,z*.22)/max(24,R*(1+(1-t)*3.4));if(z>.45)g.ball(cos(a)*r-(pass-2)*.3,sin(a)*r*VFY-(pass-2)*.5,z,pass,.8)}
   if(b>2){const y=-b*.35;g.ball(0,y,b+2,5,.82);g.ball(0,y,b+1,4,.82);g.ball(0,y,b-.5,2,.82);for(let i=0;i<b*2;i++){const a=i*2.4+q*9,d=(b-2)*(.55+.45*vfH(i,4));g.p(cos(a)*d,y+sin(a)*d*.82,3)}}
   for(let i=0;i<6+R/6;i++){const a=vfH(i,11)*TAU,d=R*(.3+.65*vfH(i,12))*(1-q*.4),l=(5+R*.2)*sin(min(1,q*1.4)*Math.PI)*(.5+.5*vfH(i,13)),x=cos(a)*d,y=sin(a)*d*VFY;for(let j=0;j<l;j++)g.dot(x+sin(j*.35+i+q*8)*2,y-j-q*8,max(1,round((1-j/l)*3)),j<l*.5?3:4)}
   vfEat(g,(q-.7)*1.5)},
 wind(g,R,q,out){for(let k=0;k<4;k++){const r=R*out*(1-k*.2),a0=k*1.9+q*5.5,span=2.5-q*.8;for(let t=0;t<1;t+=.5/max(6,r)){const a=a0+t*span,w=sin(t*Math.PI)**.7*(3+R*.11)*(1-q*.85);for(let v=0;v<=w;v+=.7){const d=r-v*1.3;g.p(cos(a)*d,sin(a)*d*VFY-k*(4+R*.05)*(.4+q),v<1?5:v<w*.6?4:3)}}}
   for(let i=0;i<10+R/6;i++){const a=vfH(i,5)*TAU+q*4,d=R*out*(.5+.5*vfH(i,6));if(vfH(i,8)>q)g.dot(cos(a)*d,sin(a)*d*VFY-vfH(i,7)*16*q,i%4?1:2,i%2?5:4)}vfEat(g,(q-.7)*1.4)},
 water(g,R,q,out){const r=R*(.35+.65*out),up=sin(min(1,q*1.5)*Math.PI),n=round(r*3.2),back=[];for(let i=0;i<n;i++){const a=i/n*TAU;back.push([sin(a),a])}back.sort((a,b)=>a[0]-b[0]);
   for(const[,a]of back){const w=.55+.45*abs(sin(a*(3+round(R/14))))**1.6,h=max(1,(5+R*.3)*up*w),x=cos(a)*r,y=sin(a)*r*VFY;for(let j=0;j<h;j++){const e=j/h;g.p(x*(1+e*.1),y-j,e>.82?5:e>.45?4:3);if(e<.5)g.p(x*(1+e*.1)+1,y-j,3)}}
   for(let i=0;i<12+R/4;i++){const a=vfH(i,1)*TAU,d=r*(.55+.75*q*vfH(i,2)+.3),h=(12+R*.45)*(.4+.6*vfH(i,3))*sin(min(1,q*1.15)*Math.PI);if(q<.9)g.dot(cos(a)*d,sin(a)*d*VFY-h,i%3===0&&q<.7?2:1,i%2?5:4)}
   for(const k of[.72,.42]){const z=r*k;if(q>.15)for(let i=0;i<z*4;i++)if(vfH(i>>2,k*9)>.25+q*.75){const a=i/(z*4)*TAU;g.p(cos(a)*z,sin(a)*z*VFY,i%8<4?5:4)}}vfEat(g,(q-.72)*1.7)},
 earth(g,R,q,out){for(let i=0;i<9+R/5;i++){const a=i*2.4,d=R*out*(.72+.3*vfH(i,1)),r=(2.5+R*.09)*(1-q)*(.7+.6*vfH(i,2)),x=cos(a)*d,y=sin(a)*d*VFY-q*7;if(r>1){g.ball(x,y,r,4,.8);g.ball(x-1,y-1,r*.5,5,.8)}}vfEat(g,q*.75);
   const n=6+round(R/7),L=[];for(let i=0;i<n;i++){const a=i/n*TAU+vfH(i,4)*.5,d=R*(i%2?.8:.42);L.push([cos(a)*d,sin(a)*d*VFY,a,i])}L.sort((a,b)=>a[1]-b[1]);const s=q<.18?q/.18:q<.5?1:max(0,1-(q-.5)*2.6);for(const[x,y,a,i]of L){const l=(6+R*.2*(.7+.6*vfH(i,5)))*s;if(l>2.5)g.spike(x,y,-Math.PI/2+cos(a)*.5,l,2.6+R/24,[1,2,3,4])}
   for(let i=0;i<7+R/8;i++){const a=vfH(i,7)*TAU,d=R*(.25+.85*vfH(i,8))*min(1,q*1.5),h=(16+R*.4)*(.5+.5*vfH(i,9))*4*q*(1-q)*(1-q*.1),z=2+(vfH(i,10)*2.6|0),x=cos(a)*d,y=sin(a)*d*VFY-h;if(q<.92){g.dot(x,y,z+2,1);g.dot(x,y,z,3);g.p(x-1,y-1,5)}}},
 light(g,R,q,out){const n=12+round(R/5);for(let i=0;i<n;i++){const a=i/n*TAU+.13,r0=R*clamp(q*1.5-.12,0,1),r1=R*min(1.02,out*(.7+.35*vfH(i,1)));for(let r=r0;r<r1;r++){const w=max(1,round((1-abs((r-r0)/(r1-r0+.1)-.4)*1.5)*(1+R*.04)*(1-q)));g.dot(cos(a)*r,sin(a)*r*VFY,w,r>r1*.75?4:5)}}
   const s=(1-q)**1.4*(q<.1?.7:1);for(const[a,l,t]of[[-Math.PI/2,26+R*.55,3.5],[Math.PI/2,9+R*.2,3.5],[0,13+R*.4,2.6],[Math.PI,13+R*.4,2.6]])for(const[k,i]of[[1.7,3],[1,4],[.5,5]])for(let j=0;j<l*s*(.8+k*.2);j++)g.dot(cos(a)*j,sin(a)*j-3,max(1,round(t*k*(1+R*.018)*(1-q*.8)*(1-j/(l*s+.1)))),i);
   if(q>.15)for(let i=0;i<8+R/5;i++){const a=vfH(i,5)*TAU,d=R*vfH(i,6),y=sin(a)*d*VFY-q*(14+R*.3)*(.4+vfH(i,7));if(vfH(i,8)>q-.1){const x=cos(a)*d;g.p(x,y,5);if(i%3===0){g.p(x-1,y,4);g.p(x+1,y,4);g.p(x,y-1,4);g.p(x,y+1,4)}}}},
 /* weapons, and magic without an element: cut rings and splinters that fly outward */
 steel(g,R,q,out){for(let k=0;k<2;k++){const r=R*out*(1-k*.34),n=k?3:5;for(let j=0;j<n;j++){const a0=j/n*TAU+k*.7+q*.6,sp=TAU/n*.78;for(let t=0;t<1;t+=.5/max(6,r)){const a=a0+t*sp,w=sin(t*Math.PI)*(2+R*.085)*(1-q)**1.2;for(let v=-1;v<=w;v+=.7)g.p(cos(a)*(r-v*1.2),sin(a)*(r-v*1.2)*VFY,v<0?3:v<w*.35?4:5)}}}
   const m=8+round(R/8);for(let i=0;i<m;i++){const a=i/m*TAU+vfH(i,1)*.4,r0=R*(.2+.75*clamp(q*1.4,0,1)),l=(6+R*.22)*(1-q);for(let j=0;j<l;j++)g.dot(cos(a)*(r0+j),sin(a)*(r0+j)*VFY-4*q,max(1,round((1-j/l)*2.4)),j<l*.5?5:4)}vfEat(g,(q-.7)*1.4)},
 /* pure magic: a star of lines on the ground that turns, and cut stones of light that rise from its points */
 arcane(g,R,q,out){const r=R*(.3+.65*out),t=q*2.2,w=q<.45?2:1;if(q<.85)for(let k=0;k<6;k++){const a=k/6*TAU+t,b=(k+2)/6*TAU+t,x=cos(a)*r,y=sin(a)*r*VFY,u=cos(b)*r,v=sin(b)*r*VFY,n=round(hypot(u-x,v-y));for(let j=0;j<=n;j++)g.dot(x+(u-x)*j/n,y+(v-y)*j/n,w,k%2?4:3)}
   for(let i=0;i<r*5;i++)if(vfH(i>>2,4)>q*.9){const a=i/(r*5)*TAU;g.p(cos(a)*r*1.04,sin(a)*r*1.04*VFY,5)}
   const s=min(1,q*7)*(q>.6?1-(q-.6)/.4:1);for(let k=0;k<6;k++){const a=k/6*TAU+t,z=round((3+R*.09)*s),x=cos(a)*r,y=sin(a)*r*VFY-q*(14+R*.35);if(z>1)for(const[m,i]of[[z+1,1],[z,3],[z-1,4]])for(let j=-m*1.6;j<=m*1.6;j++){const e=m*(1-abs(j)/(m*1.6+.1));for(let v=-e;v<=e;v++)g.p(x+v,y+j,i===4&&v<0?5:i)}}
   const c=(4+R*.13)*(1-q)**1.3;for(let j=-c*2;j<=c*2;j++){const e=c*(1-abs(j)/(c*2+.1))**1.6;for(let v=-e;v<=e;v++)g.p(v,j-4,abs(v)<e*.5?5:4)}}};
const out2=q=>1-(1-min(1,q*2.2))**3;
/* more than one element: the one that opens wide first, the heart of it a breath later and smaller; the rest stand round it */
const vfBurst=(f,q)=>{const m=f.c.more;if(!m){vfBurst1(f,q);return}const[a,b]=vfIn(f.c,m[0]);vfBurst1({...f,c:a},q);for(let i=1;i<m.length;i++){const w=i/(m.length-1)*TAU+.5,d=f.r*.66,u=(q-.03*i)/(1-.03*i);if(u>=0)vfBurst1({x:f.x+cos(w)*d,y:f.y+sin(w)*d*VFY,r:f.r*.36,c:m[i]},u)}const u=(q-.07)/.93;if(u>=0)vfBurst1({...f,r:f.r*(f.r<20?.8:.62),c:b},u)};
const vfBurst1=(f,q)=>{const R=clamp(round(f.r/3)*3,6,210),n=min(vfN-1,floor(q*vfN)),el=vfForm(f.c),up=round(34+R*.95)+(el==='thunder'?30:0),w=round(R*1.15)+14,s=vfPic('b'+el+f.c[1]+R+'.'+n,w*2+1,up+round(R*VFY)+18,w,up,f.c,g=>VFBURST[el](g,R,(n+.35)/vfN,out2((n+.35)/vfN)));vfPut(s,f.x,f.y)};

/* ---------- shots ---------- painted for 16 directions and three steps */
const VFSHOT={
 fire:(u,v,n)=>{const w=u>0?sqrt(max(0,1-(u/5)**2))*4.6:4.6*(1+u/15)+sin(u*.9+n*2.1)*.9;if(u>5||u<-15||abs(v)>w)return 0;const e=abs(v)/w;return u>-2&&e<.5?5:u>-7&&e<.72?4:3},
 ice:(u,v)=>{const w=u>0?3.4*(1-u/10):3.4*(1+u/6);return u>10||u<-6||abs(v)>w+.9?0:abs(v)>w-.2?3:v<-.4?5:4},
 thunder:(u,v,n)=>{const r=hypot(u,v);if(r<2.6)return 5;if(r<4)return 4;const z=((u*1.3+n*3)%6+6)%6-3;if(u<0&&u>-14&&abs(v-(abs(z)-1.5)*1.7)<1)return u>-7?5:4;const a=atan2(v,u)*3+n*2;return r<7.5&&sin(a)>.86?4:0},
 dark:(u,v,n)=>{const r=hypot(u,v*1.05);if(r<3.2)return 2;if(r<4.4)return 4;if(r<5.3)return 5;const t=-u;return t>3&&t<15&&abs(abs(v)-(2.8-t*.1+sin(t*.7+n*2)*1))<1.1-t*.03?3:0},
 wind:(u,v)=>{const r=hypot(u+5,v*.8),d=hypot(u+8.5,v*.74);return r<9&&d>8.4&&u>-7?r>7.6?4:5:abs(abs(v)-3)<.6&&u<-4&&u>-13?4:0},
 water:(u,v,n)=>{const w=u>0?sqrt(max(0,1-(u/5)**2))*4:4*(1+u/11)**1.2;if(u>5||u<-11)return hypot(u+14,v-(n-1)*2)<1.2?4:0;return abs(v)>w?0:abs(v)>w-1?3:u>0&&v<-.5&&v>-2.5?5:4},
 earth:(u,v,n)=>{const a=atan2(v,u)+n*.7,r=hypot(u,v),R=4.6+cos(a*5)*.7;return r>R+1?0:r>R?1:u+v*1.2<-2?5:u+v<2?4:3},
 light:(u,v)=>{const a=abs(u),b=abs(v);if(a+b<2.6)return 5;if(b<1.1*(1-a/9)||a<1.1*(1-b/7))return 5;if(a+b<5)return 4;return u<0&&u>-16&&b<1.6*(1+u/16)?4:0},
 arcane:(u,v,n)=>{const a=abs(u),b=abs(v);if(a/7+b/4<1)return a/7+b/4<.5?5:4;if(a/8.3+b/5.3<1)return 3;const t=-u-9;return t>0&&t<9&&mod(t+n*2,4)<2&&b<1.3?4:0},
 steel:(u,v)=>{const w=u>0?3*(1-u/8):3*(1+u/14);return u>8||u<-14||abs(v)>w+.5?0:abs(v)>w-.9?3:abs(v)>w*.45?4:5}};
const vfShot=b=>{const m=b.c.more;if(m)m.forEach((c,i)=>{const w=b.t*17+i*TAU/m.length,o=sin(w)*8,l=hypot(b.dx,b.dy)||1;if(i<3)vfShot({...b,o:0,big:0,c,x:b.x-b.dx/l*5-b.dy/l*o,y:b.y-b.dy/l*5+b.dx/l*o})});
  const el=vfForm(b.c),z=b.big?1.3:b.o?.sk?1.05:.8,a=mod(round(atan2(b.dy,b.dx)/TAU*16),16),n=floor(b.t*16)%3,A=a/16*TAU,c=cos(A),s=sin(A),R=round(17*z);
  vfPut(vfPic('s'+el+b.c[1]+z+'.'+a+'.'+n,R*2+1,R*2+1,R,R,b.c,g=>{for(let y=-R;y<=R;y++)for(let x=-R;x<=R;x++){const t=VFSHOT[el]((x*c+y*s)/z,(y*c-x*s)/z,n);if(t)g.p(x,y,t)}}),b.x,b.y-b.z)};

/* ---------- rays ---------- long ones are drawn along their line, so any direction stays sharp */
const vfSpikes=(f,q)=>{const key='k'+vfEl(f.c)+f.c[1],n=max(4,round(f.len/8)),cx=cos(f.a),sy=sin(f.a),L=[];for(let i=0;i<n;i++)for(const side of f.w>9?[-1,1]:[0]){const u=(i+.5)/n,on=q*6-u*1.6;if(on<0)continue;const o=side*f.w*.45+(vfH(i,side+2)-.5)*f.w*.6;L.push([f.x+cx*(8+u*(f.len-8))-sy*o,f.y+sy*(8+u*(f.len-8))+cx*o*.7,min(1,on*1.6)*(q>.72?1-(q-.72)/.28:1),i*3+side])}L.sort((a,b)=>a[1]-b[1]);
  const T4=vfEl(f.c)==='ice'?[1,3,4,5]:[1,2,3,4];for(const[x,y,s,i]of L){const h=round((9+9*vfH(i,5))*s/2)*2,l=round((cx*.45+(vfH(i,6)-.5)*.4)*5)/5;if(h>2)vfPut(vfPic(key+h+'.'+l,30,30,15,26,f.c,g=>g.spike(0,0,-Math.PI/2+l,h,2.2+h/9,T4)),x,y)}};
const vfRay=(f,q)=>{const m=f.c.more;if(!m){vfRay1(f,q);return}const[a,b]=vfIn(f.c,m[0]),one=(c,w)=>vfRay1({...f,c,w,el:vfForm(c)==='earth'||vfEl(c)==='ice'?vfForm(c):''},q);one(a,f.w);one(b,max(3,f.w*(vfEl(b)==='thunder'?.9:.5)));
  /* the others run along it as sparks */
  for(let k=1;k<m.length;k++)for(let i=0;i<4;i++){const u=mod(i/4+k*.13+q*1.1,1),o=(k%2?1:-1)*f.w*(.7+.3*sin(q*20+i+k));if(u<min(1,q*5))dot(f.x+cos(f.a)*f.len*u-sin(f.a)*o-1,f.y-5+sin(f.a)*f.len*u+cos(f.a)*o-1,3,m[k][1])}};
const vfRay1=(f,q)=>{const el=f.el==='earth'||f.el==='ice'?f.el:vfEl(f.c);if(el==='earth'||el==='ice'){vfSpikes(f,q);return}
  const cx=cos(f.a),sy=sin(f.a),c=f.c,y0=f.y-(el==='water'?2:6),head=f.len*min(1,q*(el==='water'?2.6:5.5)+.2),tail=el==='water'?clamp(head-f.len*.62,0,f.len)+f.len*clamp((q-.3)/.7,0,1)*.6:f.len*clamp((q-.45)/.55,0,1)**1.3,w=f.w*(q<.1?.75:1-q*.45),D=VFDEEP[el]||c[2],fr=floor(q*14);
  if(el==='thunder'){for(let k=0;k<3;k++){const n=max(4,round(f.len/11));let x=f.x+cx*6,y=y0+sy*6;if(k&&(fr+k)%2)continue;for(let i=1;i<=n;i++){const u=i/n*f.len,o=i<n?(vfH(i+k*20,fr)-.5)*w*(k?2.4:1.2):0;if(u>head+12)break;const X1=f.x+cx*u-sy*o,Y1=y0+sy*u+cx*o*.8;if(u>tail){const t=k?1:q<.5?3:2;line(x,y,X1,Y1,t+2,c[2]);line(x,y,X1,Y1,t,c[1]);line(x,y,X1,Y1,max(1,t-1),c[0])}x=X1;y=Y1}}return}
  /* across the ray: each layer has its own edge, round at the front, thin at the back */
  const wid=i=>{const e=min(1,(head-i)/(w*1.1+3)),s=min(1,(i-tail)/(f.len*.22)+.25);return w*sqrt(max(0,e*(2-e)))*s};
  const lay=(k,col,edge)=>{for(let i=max(5,tail);i<head;i+=2){const t=max(1,round(wid(i)*2*k+(edge?edge(i):0)));if(t>0)dot(f.x+cx*i-t/2,y0+sy*i-t/2,t,col)}};
  if(el==='fire'){lay(1.05,q>.5?D:c[2],i=>sin(i*.33-time*40)*3);lay(.75,c[2],i=>sin(i*.4-time*40)*2);lay(.52,c[1],i=>sin(i*.3-time*44)*2);if(q<.6)lay(.24,c[0]);for(let i=8;i<head;i+=11){if(i<tail)continue;const h=wid(i)*(.8+vfH(i,fr)*.9);for(let j=0;j<h;j++)dot(f.x+cx*(i+j*.4),y0+sy*i-wid(i)*.5-j,max(1,round((1-j/h)*4)),j<h*.5?c[2]:c[1])}}
  else if(el==='water'){lay(1.05,D);lay(.92,c[2],i=>sin(i*.22-time*26)*2);lay(.62,c[1],i=>sin(i*.25-time*26+1)*3);for(const s of[-1,1])for(let i=max(6,tail);i<head;i+=3){const o=s*wid(i)*(.62+.2*sin(i*.2-time*26));dot(f.x+cx*i-sy*o,y0+sy*i+cx*o,2,c[0])}for(let k=-3;k<=3;k++){const o=k/3*w*.85,i=head-abs(k)*w*.12;if(q<.75)for(let j=0;j<5+w*.55*(1-abs(k)/5);j++)dot(f.x+cx*i-sy*o+(vfH(k+9,fr)-.5)*3,y0+sy*i+cx*o-j,j>3?2:3,j>2?c[0]:c[1])}}
  else if(el==='dark'){lay(.62,D);for(const s of[0,Math.PI])for(let i=max(5,tail);i<head;i+=1.5){const z=sin(i*.16-time*16+s),o=z*wid(i)*.95,b=cos(i*.16-time*16+s)>0;dot(f.x+cx*i-sy*o-1,y0+sy*i+cx*o-1,b?4:2,b?c[1]:c[2]);if(b)dot(f.x+cx*i-sy*o,y0+sy*i+cx*o-1,2,c[0])}}
  else if(el==='wind'){for(let k=0;k<5;k++){const o=(k-2)/2.2,L0=f.len*.5,s=(q*2.1-vfH(k,3)*.35)*f.len;for(let i=max(6,s-L0);i<min(head,s);i+=1.5){const e=(i-s+L0)/L0,y=o*w+sin(i*.13+k)*w*.22,t=max(1,round(sin(e*Math.PI)**.6*w*.42));dot(f.x+cx*i-sy*y-t/2,y0+sy*i+cx*y-t/2,t,k%2?c[1]:c[2]);if(t>1)dot(f.x+cx*i-sy*y-t/2,y0+sy*i+cx*y-t/2,max(1,t>>1),c[0])}}}
  else{const L=el==='light';lay(L?1.15:1,c[2]);lay(L?.9:.78,c[1],L?i=>sin(i*.2-time*50)*1.5:0);if(q<.8)lay(L?.52:.42,c[0]);if(L&&q<.7)for(let k=0;k<9;k++){const i=(vfH(k,1)*f.len+q*70)%f.len,o=(vfH(k,2)-.5)*w*3*(.6+q);if(i<head&&i>tail){const x=f.x+cx*i-sy*o,y=y0+sy*i+cx*o;dot(x,y,1,c[0]);dot(x-1,y,3,k%2?c[1]:c[0])}}}
  if(q<.3){const t=round((w*.9+5)*(1-q/.3)),x=f.x+cx*7,y=y0+sy*7;for(let i=-t;i<=t;i++){dot(x+i,y,max(1,round(2-abs(i)/t*2)),c[0]);dot(x,y+i,max(1,round(2-abs(i)/t*2)),c[0])}}};
/* lightning between two points: it jumps to a new path every few frames */
const vfZap=(f,q)=>{const m=f.c.more;if(!m){vfZap1(f,q);return}vfZap1({...f,c:m[0],s:f.s+500},min(1,q*.8+.3));vfZap1(f,q)};
const vfZap1=(f,q)=>{const n=max(5,round(hypot(f.x1-f.x,f.y1-f.y)/9)),s=f.s+floor(q*7)*31,a=atan2(f.y1-f.y,f.x1-f.x),nx=-sin(a),ny=cos(a);let P=[[f.x,f.y]];for(let i=1;i<=n;i++){const u=i/n,o=i<n?(H(i,s,741)-.5)*15*sin(u*Math.PI)**.4:0;P.push([f.x+(f.x1-f.x)*u+nx*o,f.y+(f.y1-f.y)*u+ny*o])}
  const t=q<.3?3:q<.6?2:1;for(const[w,c]of[[t+2,f.c[2]||f.c[1]],[t,f.c[1]],[max(1,t-1),f.c[0]]])for(let i=0;i<n;i++)line(...P[i],...P[i+1],w,c);
  if(q<.6)for(let i=2;i<n-1;i+=3){const b=a+(H(i,s,743)<.5?-1:1)*.9,l=6+H(i,s,744)*8;line(...P[i],P[i][0]+cos(b)*l,P[i][1]+sin(b)*l,1,f.c[1])}if(q<.5)for(let i=0;i<4;i++){const b=i/4*TAU+.78+s,l=5*(1-q);line(f.x1,f.y1,f.x1+cos(b)*l,f.y1+sin(b)*l,1,f.c[0])}};

/* ---------- what falls on a field ---------- */
const vfDrop=(f,q)=>{const el=f.el==='bow'||f.el==='sword'?f.el:vfEl(f.c)||f.el,c=f.c,x=f.x,y=f.y,land=q>.78?(q-.78)/.22:0,h=(1-min(1,q/.78))*56;
  if(land){const r=2+land*6;if(el==='fire'||el==='dark'){dot(x-r/2,y-r*.7,round(r),c[2]);dot(x-r/4,y-r*.5,round(r/2),c[1])}else{oval(x,y,r,r*.45,c[land<.5?0:1],1,10);if(el==='ice'||el==='earth'||el==='light')for(const s of[-1,1])dot(x+s*r,y-3*(1-land)*3,2,c[1])}if(el!=='bow'&&el!=='sword')return}
  if(el==='bow'||el==='sword'){const k=(1-min(1,q/.78))*8,l=el==='sword'?13:9;line(x+k,y-h-l,x+k*.9,y-h,3,HP.o);line(x+k,y-h-l,x+k*.9,y-h,1,c[0]);if(el==='sword')line(x+k-3,y-h-l+3,x+k+3,y-h-l+3,1,c[1]);else dot(x+k-1,y-h-l-1,3,c[1]);return}
  if(el==='fire'||el==='earth'){const k=h*.42,t=el==='fire';if(t)for(let i=6;i>0;i--)dot(x+k+i*1.6-2,y-h-i*3.6-2,max(1,6-i),i>3?c[2]:c[1]);else dot(x+k-4,y-h-4,7,HP.o);dot(x+k-3,y-h-3,5,t?c[1]:c[2]);dot(x+k-2,y-h-3,3,t?c[0]:c[1]);return}
  if(el==='ice'){const k=h*.3;line(x+k+3,y-h-9,x+k,y-h,3,c[2]);line(x+k+3,y-h-9,x+k,y-h,1,c[0]);dot(x+k+1,y-h-6,2,c[1]);return}
  if(el==='water'){line(x+h*.15+2,y-h-10,x+h*.15,y-h,2,c[2]);line(x+h*.15+1,y-h-5,x+h*.15,y-h,1,c[0]);return}
  if(el==='thunder'){if(q>.45){const s=floor(x*7+y*3),m=x+(vfH(s,1)-.5)*14,u=x+(vfH(s,2)-.5)*18;for(const[w,k]of[[3,c[1]],[1,c[0]]]){line(u,y-54,m,y-32,w,k);line(m,y-32,x-(m-x)*.6,y-15,w,k);line(x-(m-x)*.6,y-15,x,y,w,k)}}return}
  if(el==='light'){const l=26*(1-abs(q/.78-.5));for(const[w,k]of[[3,c[1]],[1,c[0]]])line(x,y-h-l,x,y-h,w,k);return}
  if(el==='dark'){const l=20*sin(q/.78*Math.PI);for(let j=0;j<l;j++)dot(x+sin(j*.35+x)*2,y-j,max(1,round((1-j/20)*4)),j<l*.4?c[2]:j<l*.8?c[1]:c[0]);return}
  if(el==='wind'){for(let k=0;k<7;k++){const a=q*9+x+k*.35,r=(5+q*9)*(1+k*.03);dot(x+cos(a)*r,y-q*34+sin(a)*r*.4,k>4?3:k>1?2:1,k>4?c[0]:c[1])}return}
  const s=5*(1-abs(q-.4));dot(x-s/2-1,y-h-s-1,round(s)+2,c[2]);dot(x-s/2,y-h-s,round(s),c[1]);dot(x-1,y-h-s*.7,2,c[0])};
/* a field keeps its own ground while it lasts: small flames, frost, sparks, blades of light standing here and there */
const vfField=z=>{const n=min(16,4+round(z.r/5)),a=min(1,z.t*5,(z.l-z.t)*4),C=[z.c,...(z.c.more||[])];for(let i=0;i<n;i++){const c=C[i%C.length],el=vfEl(c);if(!el)continue;const b=i*2.4,d=z.r*sqrt((i+.6)/n)*.93,x=z.x+cos(b)*d,y=z.y+sin(b)*d*VFY,s=floor(z.t*9+i*1.7)%4;
  if(el==='ice'||el==='earth'){const h=round((5+vfH(i,4)*6)*a);if(h>2)vfPut(vfPic('k'+el+c[1]+h+'.'+(i%2?.2:-.2),30,30,15,26,c,g=>g.spike(0,0,-Math.PI/2+(i%2?.2:-.2),h,2.2+h/9,el==='ice'?[1,3,4,5]:[1,2,3,4])),x,y);continue}
  if(a<.3)continue;
  if(el==='fire')vfPut(vfPic('ff'+s,13,18,6,15,c,g=>{const h=[9,12,10,13][s];for(const[k,t]of[[1,3],[.66,4],[.33,5]])for(let j=0;j<h*k;j++)g.dot(sin(j*.55+s*1.6)*1.4,-j,max(1,round((1-j/(h*k))*6*k)),t)}),x,y);
  else if(el==='thunder'){if((s+i)%3===0)line(x-5,y,x+(s-2)*2,y-3,1,c[0]),line(x+(s-2)*2,y-3,x+6,y+1,1,c[1])}
  else if(el==='water'){const r=2+s*2;oval(x,y,r,r*.45,c[s<2?0:1],1,14)}
  else if(el==='wind')oval(x,y,5,2.2,c[1],1,16,time*9+i,2);
  else if(el==='dark')for(let j=0;j<6+s*2;j++)dot(x+sin(j*.5+time*5+i)*1.5,y-j,max(1,3-(j>>2)),j<4?c[2]:c[1]);
  else if(el==='light'){dot(x,y-6-s,1,c[0]);dot(x-1,y-5-s,3,c[1]);dot(x,y-3-s,1,c[0])}}};
/* what comes down on a marked place: p runs from 0 to 1 */
const vfFall=(z,p)=>{const el=vfEl(z.c),q=1-p,c=z.c,big=z.s.ult;if(el==='light'||el==='thunder'||el==='dark'){/* it gathers over the place instead */
    const h=big?96:60,w=max(1,round((big?9:5)*p));for(let i=0;i<8;i++){const u=mod(vfH(i,1)+p*1.6,1),a=i*2.4,r=z.r*(1-u)*.9;dot(z.x+cos(a)*r,z.y+sin(a)*r*VFY-u*26,2,c[u>.5?0:1])}if(!cfg.calm||p>.5){ctx.globalAlpha=.2+.25*p;for(const[e,t,i]of[[1,.8,2],[.6,.92,1],[.25,1,0]]){const u=max(1,round(w*e)),v=round(h*t);ctx.fillStyle=c[el==='dark'?max(1,i):i];ctx.fillRect(X(round(z.x-u/2)),Y(round(z.y-v)),u*K,v*K)}ctx.globalAlpha=1;dot(z.x-.5,z.y-h*p,2,c[0])}return}
  const x=z.x+q*70,y=z.y-q*170,R=big?15:8;vfPut(vfPic('m'+el+c[1]+R+'.'+(floor(z.t*14)%3),R*5,R*6,round(R*1.3),round(R*4.7),c,g=>{const n=floor(z.t*14)%3,rock=el==='earth'||!el;for(const[k,t]of[[1.1,2],[.95,3],[.7,4],[.4,5]])for(let i=0;i<R*3.4*k;i++){const e=i/(R*3.4*k);g.ball(i*.38+sin(i*.5+n*2)*1.3*e,-i,(1-e)**.8*R*k*.95,rock&&t===5?4:t)}if(rock){g.ball(0,0,R*.85,1);g.ball(0,0,R*.85-1,2);g.ball(-R*.15,-R*.15,R*.55,3);g.ball(-R*.3,-R*.3,R*.22,4)}else g.ball(0,0,R*.45,5)}),x,y)};

/* ---------- at the one who casts ---------- */
/* the ring under the feet. Ultimates get a second, wide one with points of light on it */
const vfCircle=(f,q)=>{const c2=f.c.more?.[0]||f.c;const a=min(1,q*5)*min(1,(1-q)*4),s=f.big?1.9:1,g=min(1,.55+q*3);ctx.globalAlpha=a;oval(f.x,f.y,12*s*g,4.8*s*g,f.c[1],1,round(48*s));oval(f.x,f.y,9*s*g,3.6*s*g,f.c.more?c2[1]:f.c[0],1,round(30*s),time*3,4);const n=f.big?6:3;for(let i=0;i<n;i++){const p=time*2.4+i*TAU/n,r=time*2.4+(i+(f.big?2:1))*TAU/n,k=9*s*g;line(f.x+cos(p)*k,f.y+sin(p)*k*.4,f.x+cos(r)*k,f.y+sin(r)*k*.4,1,f.c.more&&i%2?c2[1]:f.c[2]);if(f.big){const x=f.x+cos(p)*12*s*g,y=f.y+sin(p)*4.8*s*g;dot(x-1,y-1,3,f.c[0]);line(x,y-3,x,y-3-10*q,1,f.c[1])}}ctx.globalAlpha=1};
/* a column of light: thin strands of different heights instead of one block */
const vfPillar=(f,q)=>{const w=max(1,round((f.w||7)*(1-q**1.5))),h=(f.h||44)*min(1,q*6+.35),c=f.c;for(let i=-w;i<=w;i++){const e=1-abs(i)/(w+1),v=vfH(i+40,1),l=round(h*(.35+.65*e)*(.72+.28*v)),b=round(l*.3);ctx.fillStyle=e>.55?c[0]:c[1];const x=X(round(f.x+i)),y=Y(round(f.y+(1-abs(i)/(w+1))*2)),A=(1-q)*(.35+.5*e);ctx.globalAlpha=A;ctx.fillRect(x,y-(l-b)*K,K,(l-b)*K);ctx.globalAlpha=A*.45;ctx.fillRect(x,y-l*K,K,b*K)}ctx.globalAlpha=1-q;oval(f.x,f.y,8+q*9,3.2+q*3.6,c[0],1,50);ctx.globalAlpha=1;
  for(let i=0;i<5;i++){const u=mod(q*1.3+vfH(i,7),1);if(u<1-q*.5)dot(f.x+(vfH(i,8)-.5)*(w*2+10),f.y-u*h,u<.6?2:1,c[i%2])}};
/* a combination: what the two skills left behind winds together over the target, until it goes off. Joined skills do the same at the hand */
const vfMeet=(f,q)=>{const C=[f.c,f.c.more?.[0]||f.c],e=1-q*q;for(let k=0;k<2;k++)for(let i=0;i<9;i++){const a=k*Math.PI+q*7-i*.24,r=f.r*e*(1-i*.02),s=max(1,round((f.r>16?4:3)*(1-i/9)));dot(f.x+cos(a)*r-s/2,f.y+sin(a)*r*.55-s/2,s,C[k][i<2?0:i<6?1:2])}if(q>.75){const s=round((q-.75)*(f.r>16?36:20));for(let i=-s;i<=s;i++){dot(f.x+i,f.y,1,C[0][0]);dot(f.x,f.y+i,1,C[1][0])}}};
/* the flare at the hand when a spell leaves it */
const vfFlare=(f,q)=>{const L=(f.big?15:10)*(1-q);for(let k=0;k<4;k++){const a=f.a+k*TAU/4,l=k?L*.6:L*1.3;for(let i=0;i<l;i++)dot(f.x+cos(a)*i-.5,f.y+sin(a)*i-.5,max(1,round((1-i/l)*3)),i<l*.5?f.c[0]:f.c[1])}};
/* help for oneself: a ring that rises, and small signs of what it gives. sign: heal, ward, might, haste, focus */
const VFSIGN={heal:['010','111','010'],ward:['11111','11111','11111','01110','00100'],might:['00100','01110','11011','10001'],haste:['11000','01100','00110','01100','11000'],focus:['00100','01110','11111','01110','00100']};
const vfAid=s=>s.shape==='heal'||s.regen||s.mend||s.cure||s.life?'heal':s.ward?'ward':s.haste?'haste':s.might?'might':'focus';
const VFAIDC={heal:['#f4ffe8','#a8f0a0','#4aa858'],ward:['#ffffff','#fff3b0','#d8a23a'],might:['#fff0d0','#ff9a5c','#c8402f'],haste:['#ffffff','#bdf5d3','#4fae86'],focus:['#ffffff','#c9b8ff','#6a4bc8']};
const vfBoon=(f,q)=>{const x=hero.x,y=hero.y,c=VFAIDC[f.sign],up=f.sign==='ward'?1-q:q,a=min(1,(1-q)*3);ctx.globalAlpha=a;for(const d of[0,.16]){const u=clamp(up-d,0,1),r=11+(f.sign==='ward'?0:4*q);oval(x,y-u*24,r,r*.42,d?c[1]:c[0],1,d?30:56,time*5,d?2:0)}
  const S=VFSIGN[f.sign];for(let i=0;i<5;i++){const u=clamp(q*1.5-i*.11,0,1);if(u<=0||u>=1)continue;const b=i*2.4+.6,px=round(x+cos(b)*(9+(i%2)*5)),py=round(y+sin(b)*4-4-u*24),m=S[0].length>>1;for(const[o,t]of[[1,c[2]],[0,i%2?c[1]:c[0]]])S.forEach((r,j)=>{for(let k=0;k<r.length;k++)if(r[k]==='1')dot(px+k-m-o*.9,py+j-o*.9,1+o*2,t)})}ctx.globalAlpha=1};
/* the barrier while it lasts: a thin shell with a light that runs over it, fainter as it wears off */
const vfWard=()=>{const h=hero,l=min(1,h.wardT*1.5);ctx.globalAlpha=.1*l;ctx.fillStyle='#fff3b0';for(let i=-12;i<=10;i++){const w=round(10.5*sqrt(max(0,1-((i+1)/12)**2)));ctx.fillRect(X(round(h.x-w)),Y(round(h.y-7+i)),w*2*K,K)}ctx.globalAlpha=.55*l;oval(h.x,h.y-8,10.5,12,'#f0c64a',1,64);ctx.globalAlpha=l;const a=time*2.2;for(let i=0;i<9;i++)for(const s of[0,Math.PI]){const b=a+s+i*.09;dot(h.x+cos(b)*10.5,h.y-8+sin(b)*12,1,i>2?'#ffffff':'#fff3b0')}ctx.globalAlpha=1};
/* the land grows dim behind an ultimate, for a moment; whoever stands on it stays bright */
const vfDim=()=>{let a=0;for(const f of fx)if(f.k==='vfdim'&&f.t>=0){const q=f.t/f.l;a=max(a,min(1,q*6)*min(1,(1-q)*2.5))}if(a>0){ctx.globalAlpha=a*.34;ctx.fillStyle='#140f2a';ctx.fillRect(0,0,view.width,view.height);ctx.globalAlpha=1}};
/* ice round a frozen monster: a block with cut corners, a light edge and a crack */
const vfFrost=(x,y,w,h)=>{w=max(8,round(w/2)*2);h=max(8,round(h));ctx.globalAlpha=.62;vfPut(vfPic('fz'+w+'.'+h,w+4,h+4,(w>>1)+2,h+2,ELEM[1].c,g=>{const W=w>>1,cut=max(2,round(w*.22));for(let j=0;j<=h;j++)for(let i=-W;i<=W;i++){const d=min(W-abs(i)+min(j,h-j),W-abs(i)+99,j+99,h-j+99);if(d<cut)continue;const edge=d<cut+1||abs(i)===W||j===0||j===h;if(edge)g.p(i,-j,i<0||j>h*.7?5:3);else if((i+j*.7+99)%13<1.6&&i<W*.5)g.p(i,-j,5);else if((i*31+j*17)%3===0||i>W*.45)g.p(i,-j,4)}}),x,y+1);ctx.globalAlpha=1};

/* ---------- by night ---------- spells light the land in their own colour (dkLight in dusk.js asks): [x, y, radius, strength, colour, core] */
const VFGLOW={fire:'255,190,120',ice:'190,225,255',thunder:'255,240,170',dark:'196,150,255',wind:'190,255,220',water:'150,205,255',earth:'255,214,160',light:'255,244,200'},VFPALE='226,220,240';
const vfGlow=c=>VFGLOW[vfEl(c)]||VFPALE;
const vfLights=()=>{const L=[];for(const f of fx){if(L.length>23)break;if(f.t<0)continue;const q=f.t/f.l,b=min(1,(1-q)*2.2);
    if(f.k==='burst')L.push([f.x,f.y-4,24+f.r*1.5,b,vfGlow(f.c),.45]);else if(f.k==='beam')for(const u of[.1,.37,.64,.91])L.push([f.x+cos(f.a)*f.len*u,f.y+sin(f.a)*f.len*u-4,20+f.w+f.len*.2,b*.9,vfGlow(f.c),.4]);
    else if(f.k==='zap')L.push([(f.x+f.x1)/2,(f.y+f.y1)/2,26+hypot(f.x1-f.x,f.y1-f.y)*.6,b,vfGlow(f.c),.4]);else if(f.k==='circle')L.push([f.x,f.y-4,f.big?56:34,b*.8,vfGlow(f.c),.35]);else if(f.k==='column')L.push([f.x,f.y-14,f.h?64:40,b*.9,vfGlow(f.c),.35]);else if(f.k==='vfboon')L.push([hero.x,hero.y-8,34,b*.7,VFPALE,.3])}
  for(const z of pz)if(z.flurry===undefined&&z.volley===undefined)L.push([z.x,z.y-6,18+z.r*1.35,min(1,z.t*5,(z.l-z.t)*4+(z.once||z.mark?1:0))*.85,vfGlow(z.c),.5]),z.once&&z.s.fall&&L.push([z.x+(1-z.t/z.l)*70,z.y-(1-z.t/z.l)*170,z.s.ult?60:40,1,vfGlow(z.c),.4]);return L};

/* ---------- joined to the game ---------- */
const drawSkillFx=(f,q)=>{if(q<0)return;if(f.k==='burst')vfBurst(f,q);else if(f.k==='beam')vfRay(f,q);else if(f.k==='zap')vfZap(f,q);else if(f.k==='fall')vfDrop(f,q);else if(f.k==='vfflare')vfFlare(f,q);else if(f.k==='vfmeet')vfMeet(f,q);else if(f.k==='vfboon')vfBoon(f,q)};
/* a warning is never hidden: while something bursts, the edge of every marked place is drawn once more on top */
const vfWarn=()=>{if(zones.length&&fx.some(f=>f.k==='burst'))for(const z of zones)oval(z.x,z.y,z.r,z.r/1.45,'#fff0dc',1,round(z.r*4),0,3)};
/* one strong blow stops both sides for a moment, once for each cast: attacker and target together, longer for an ultimate */
const vfStop=(a,n,big)=>{if(!n)return;if(a)a.hold=max(a.hold||0,big?.1:.07);if(big&&!cfg.calm)paHush=max(paHush,.09)};
