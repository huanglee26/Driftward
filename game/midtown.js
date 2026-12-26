'use strict';
/* Medium cities (sizes 3 and 4, about 3,900 of them). Every name starts with md. Loaded after city.js.
   Small towns are a bent grid and large cities are walled rings; a medium city grows out of its land, in one of four layouts:
   - quay:  a promenade that follows the shore or river, with piers and boats, and terraces of lanes behind it
   - high:  one long winding high street that widens into the market, back lanes on both sides, and alleys between
   - green: a village green with a pond, ring lanes around it, and lanes in a web
   - fork:  a three-cornered market where roads meet, fork, and join up again
   Main streets start where real country roads come in. A plan is a list of street pieces in offsets from the town's middle, made once and
   kept; everything depends only on the town, so a city is always the same. Plans must not call height(): height() asks them. */
const mdIs=t=>t.size===3||t.size===4,mdPlanned=t=>t.size<5,MDNAME={quay:'Waterside town',harbour:'Harbour town',high:'Market town',green:'Garden town',fork:'Crossroads town'};
const MDB=48,mdMemo=new Map();
/* street pieces by square, for quick look-ups */
const mdIndex=p=>{
  p.seg.forEach(s=>{const m=s[4]+50,put=(i,j)=>{const k=i+','+j;let l=p.grid.get(k);if(!l)p.grid.set(k,l=[]);l.push(s)};for(let j=floor((min(s[1],s[3])-m)/MDB);j<=floor((max(s[1],s[3])+m)/MDB);j++)for(let i=floor((min(s[0],s[2])-m)/MDB);i<=floor((max(s[0],s[2])+m)/MDB);i++){const c=(i+.5)*MDB,d=(j+.5)*MDB;if(segD(c,d,s[0],s[1],s[2],s[3])<(m+MDB*.71)**2)put(i,j)}});
  p.flat=[];for(const[k,l]of p.grid){const[i,j]=k.split(',').map(Number);p.flat[(j+40)*80+i+40]=l}};
/* parts, as in city.js: 1 square, 2 main street, 3 lane, 4 yard, 8 garden plot, 10 rock footpath, 11 pier */
const mdPlan=t=>{let p=mdMemo.get(t.i);if(p)return p;if(mdMemo.size>60)mdMemo.clear();if(hmIs(t)){mdMemo.set(t.i,p=hmPlan(t));return p}
  const h=(k,a=0)=>H(t.i,a,1500+k),R=t.rad,Re=R*.8,big=t.size===4,X0=t.x,Y0=t.y,core=t.core,seg=[],lamps=[],trees=[],spots=[],reg=loreRegion(t),b=biomeAt(X0,Y0);
  p={R,Re,reg,snow:b===3||b===7,dry:b===4,seg,lamps,trees,spots,grid:new Map(),boats:[],a:0};
  const add=(P,w,k)=>{for(let i=1;i<P.length;i++)seg.push([P[i-1][0],P[i-1][1],P[i][0],P[i][1],w,k]);return P};
  // a winding line from a to b
  const curve=(a,b,amp,s)=>{const l=hypot(b[0]-a[0],b[1]-a[1]),n=max(2,Math.ceil(l/24)),nx=-(b[1]-a[1])/(l||1),ny=(b[0]-a[0])/(l||1),P=[];for(let i=0;i<=n;i++){const q=i/n,o=(noise(q*l/95+s*7.3,t.i*.37+s,1451)*amp+noise(q*l/210+s*3.1,t.i*.61,1452)*amp*1.6)*min(1,q*(1-q)*5);P.push([a[0]+(b[0]-a[0])*q+nx*o,a[1]+(b[1]-a[1])*q+ny*o])}return P};
  const polar=(a,r)=>[cos(a)*r,sin(a)*r/1.08],gap=(a,b)=>abs(atan2(sin(a-b),cos(a-b)));
  // where country roads come in
  let E=[];{let run=[];const end=()=>{if(run.length)E.push(run[run.length>>1]);run=[]};for(let i=0;i<=72;i++){const a=i/72*TAU,q=polar(a,Re);if(i<72&&roadAt(X0+q[0],Y0+q[1])<0)run.push(a);else end()}E=E.filter((a,i)=>!E.slice(0,i).some(c=>gap(a,c)<.45)).slice(0,5)}
  const roads=E.length;
  // water near by
  let wn=0,wx=0,wy=0,sea=0;for(let i=0;i<20;i++){const a=i/20*TAU;for(const f of[.45,.62,.78]){const q=polar(a,R*f),s=shoreAt(X0+q[0],Y0+q[1]);if(s<8||riverAt(X0+q[0],Y0+q[1])<0){wn++;wx+=cos(a);wy+=sin(a);if(s<8)sea++;break}}}
  const pick=h(1);p.kind=wn>=3&&hypot(wx,wy)>wn*.35?'quay':pick<.38?'high':pick<.7?'green':'fork';p.name=MDNAME[p.kind==='quay'&&sea>wn/2?'harbour':p.kind];
  const fill=n=>{if(!E.length)E.push(h(2)*TAU);while(E.length<n){const s=E.map(a=>mod(a,TAU)).sort((a,b)=>a-b);let g=0,at=0;s.forEach((a,i)=>{const d=(i+1<s.length?s[i+1]:s[0]+TAU)-a;if(d>g){g=d;at=a+d*(.42+h(3,E.length)*.16)}});E.push(at)}};
  if(p.kind==='quay'){const a=p.a=atan2(wy,wx),n=[cos(a),sin(a)],u=[-n[1],n[0]],at=(s,m)=>[u[0]*s+n[0]*m,u[1]*s+n[1]*m],S=[],M=[],wet=(s,m)=>{const q=at(s,m);return shoreAt(X0+q[0],Y0+q[1])<30||riverAt(X0+q[0],Y0+q[1])<20};
    for(let s=-R*.78;s<=R*.78+1;s+=26){let m=-R*.2;while(m<R*.6&&!wet(s,m+12))m+=12;S.push(s);M.push(m)}
    for(let k=0;k<2;k++){for(let i=1;i<M.length;i++)M[i]=min(M[i],M[i-1]+13);for(let i=M.length-2;i>=0;i--)M[i]=min(M[i],M[i+1]+13)}
    const mAt=s=>{const f=clamp((s-S[0])/26,0,S.length-1.001),i=floor(f);return M[i]+(M[i+1]-M[i])*(f-i)};p.front=S.map((s,i)=>at(s,M[i]));add(p.front,13,2);
    const rows=[];for(let k=1;k<6;k++){const back=k*84;if(mAt(0)-back<-R*.86)break;rows.push(k);const P=S.filter(s=>abs(s)<R*(.8-k*.07)).map(s=>at(s,mAt(s)*(1-k*.12)-back+noise(s/120,t.i+k*9,1453)*22));if(P.length>1)add(P,k===2?11:9,3)}
    const deep=-R*.9,sp=at(h(4)*30-15,-Re);add(curve([0,0],at(0,mAt(0)),8,1),14,2);add(curve([0,0],sp,20,2),12,2);
    for(let s=-R*.66,i=0;s<R*.68;s+=74+h(5,i)*34,i++){if(abs(s)<46)continue;const o=(h(6,i)-.5)*46;add(curve(at(s,mAt(s)),at(s+o,max(deep,mAt(s)-84*(1+floor(h(7,i)*3.4)))),9,3+i),h(8,i)<.45?6:8,h(8,i)<.45?10:3)}
    for(const e of E)if(gap(e,a)>.5&&gap(e,a+Math.PI)>.4)add(curve(polar(e,Re+6),[0,0],24,30+e),12,2);
    // piers reach out over the water
    const np=big?4:2;for(let i=0;i<np;i++){const s=(i+.5-np/2)*R*(big?.34:.5)+(h(9,i)-.5)*30,m=mAt(s),q=at(s,m+34);if(shoreAt(X0+q[0],Y0+q[1])>46&&riverAt(X0+q[0],Y0+q[1])>30)continue;const l=78+h(10,i)*34;add([at(s,m+8),at(s,m+l)],7,11);p.boats.push(at(s+23,m+l-6),at(s-24,m+l-22))}
    spots.push(['crates',...at(52,mAt(52)-24),11],['barrels',...at(-54,mAt(-54)-24),8]);if(sea&&big)spots.push(['crane',...at(-R*.2,mAt(-R*.2)-22),9])}
  else if(p.kind==='high'){fill(1);const a0=E[0];let a1=null;for(const e of E.slice(1))if(gap(e,a0)>1.9&&(a1===null||gap(e,a0)>gap(a1,a0)))a1=e;if(a1===null){a1=a0+Math.PI+(h(11)-.5)*.7;E.push(a1)}
    const A=curve(polar(a0,Re+6),[0,0],30,1),B=curve([0,0],polar(a1,Re+6),30,2),P=A.concat(B.slice(1));p.a=atan2(B[2][1]-A[A.length-3][1],B[2][0]-A[A.length-3][0]);add(P,14,2);p.main=P;
    const off=(i,d)=>{const a=P[max(0,i-2)],b=P[min(P.length-1,i+2)],x=b[0]-a[0],y=b[1]-a[1],l=hypot(x,y)||1;return[P[i][0]-y/l*d,P[i][1]+x/l*d]},n=P.length,D=big?[86,166]:[84];
    for(const s of[-1,1])for(const[k,d]of D.entries()){const L=[],i0=floor(n*(.1+k*.09+h(12,k*2+s)*.05)),i1=n-1-floor(n*(.1+k*.09+h(13,k*2+s)*.05));for(let i=i0;i<=i1;i++){const e=min(1,(i-i0)/2.5,(i1-i)/2.5);L.push(off(i,s*(d*(k?.55+.45*e:e)+noise(i/4,t.i+k*5+s*3,1454)*13)))}add(L,9,3)}
    for(const s of[-1,1])for(let i=4+floor(h(14,s)*2),j=0;i<n-4;i+=3+floor(h(15,j*2+s)*2.4),j++){if(abs(i-A.length)<2)continue;const far=D[D.length-1]*(h(16,j*2+s)<.4&&big?.52:1),k=h(17,j*2+s)<.5;add(curve(off(i,0),off(min(n-1,max(0,i+floor(h(18,j*2+s)*3)-1)),s*far),6,40+j*2+s),k?6:8,k?10:3)}
    for(const e of E.slice(1))if(e!==a1)add(curve(polar(e,Re+6),[0,0],26,60+e),12,2);
    P.forEach((q,i)=>{if(i%2&&hypot(q[0],q[1])>core*1.6)for(const s of[-1,1])(i%4===1?trees:lamps).push(off(i,s*(i%4===1?23:19)))})}
  else if(p.kind==='green'){fill(3);const r1=core+34,rr=(r,s)=>{const P=[];for(let i=0;i<=40;i++){const a=i/40*TAU;P.push(polar(a,r*(1+noise(cos(a)*1.3+s,sin(a)*1.3+t.i*.7,1455)*.16)))}return P},rings=[rr(r1,1)];add(rings[0],10,2);
    for(let r=r1+84,k=1;r<R*.86;r+=84,k++){const L=rr(r,1+k);rings.push(L);const c=floor(h(19,k)*40),w=h(20,k)<.6?5:0;add(L.slice(0,c+1),9,3);add(L.slice(min(40,c+w)),9,3)}
    const on=(k,a)=>{const f=mod(a/TAU,1)*40,i=floor(f),A=rings[k][i],B=rings[k][i+1];return[A[0]+(B[0]-A[0])*(f-i),A[1]+(B[1]-A[1])*(f-i)]};
    for(const e of E)add(curve(polar(e,Re+6),on(0,e),18,1+e),12,2),add(curve(on(0,e),[0,0],4,9+e),7,10);
    for(let k=0;k<rings.length;k++){const n=5+k*4,tw=h(21,k)*TAU;for(let i=0;i<n;i++){const a=tw+(i+h(22,k*20+i)*.45)/n*TAU;if(E.some(e=>gap(e,a)*(core+k*84)<44))continue;const end=k+1<rings.length?on(k+1,a+(h(23,k*20+i)-.5)*.22):polar(a,R),f=h(24,k*20+i)<.42;add(curve(on(k,a),end,8,70+k*20+i),f?6:8,f?10:3)}}
    spots.push(['pond',r1*.42,r1*.3,20],['bench',-r1*.5,r1*.42,7],['bench',-r1*.42,-r1*.36,7]);for(let i=0;i<9;i++){const a=i/9*TAU+h(25);const q=polar(a,r1-21);if(E.every(e=>gap(e,a)>.3)&&!(abs(q[0]-r1*.42)<46&&abs(q[1]-r1*.3)<32))trees.push(q)}
    for(let i=0;i<8;i++){const a=(i+.5)/8*TAU;if(E.every(e=>gap(e,a)>.2))lamps.push(polar(a,r1+17))}}
  else{fill(3);p.a=E[0];const arms=E.map((e,i)=>({e,P:curve(polar(e,Re+6),[0,0],24,1+i)})).sort((a,b)=>mod(a.e,TAU)-mod(b.e,TAU));for(const m of arms)add(m.P,13,2);
    const on=(m,f)=>m.P[clamp(round((1-f)*(m.P.length-1)),0,m.P.length-1)];
    arms.forEach((m,i)=>{for(const s of[-1,1]){const c=on(m,.36+h(26,i*2+s)*.1),a=m.e+s*(.42+h(27,i*2+s)*.22),d=polar(a,R*(.86+h(28,i)*.1)),L=add(curve(c,d,18,10+i*2+s),9,3),q=L[floor(L.length*.5)],f=h(29,i*2+s)<.5;add(curve(q,polar(a+s*.34,R*.9),10,20+i*2+s),f?6:8,f?10:3)}
      const o=arms[(i+1)%arms.length],g=mod(o.e-m.e,TAU);for(const[k,f]of(big?[.3,.56,.8]:[.42,.76]).entries()){if(h(30,i*4+k)<.14)continue;const P=[],n=max(3,round(g*f*R/26));for(let j=0;j<=n;j++){const q=j/n,w=min(1,q*4,(1-q)*4),A=on(m,f),B=on(o,f),c=polar(m.e+g*q,Re*f*(1+noise(q*3+i*5,k*4+t.i,1456)*.2));const lin=j===0?A:j===n?B:c;P.push([lin[0]*w+(q<.5?A:B)[0]*(1-w),lin[1]*w+(q<.5?A:B)[1]*(1-w)])}add(P,k?8:9,3)}
      if(g>1.5){const a=m.e+g*(.4+h(31,i)*.2),f=h(32,i)<.5;add(curve([0,0],polar(a,R*.88),16,40+i),f?6:9,f?10:3)}
      m.P.forEach((q,j)=>{if(j%3===1&&hypot(q[0],q[1])>core*1.5){const w=polar(m.e+Math.PI/2,18);lamps.push([q[0]+w[0]*(j&1?1:-1),q[1]+w[1]*(j&1?1:-1)])}})});
    p.cor=arms.slice(0,3).map(m=>m.e);p.statue=1}
  if(p.kind==='quay')p.front.forEach((q,i)=>{if(i%3===1)lamps.push([q[0]-cos(p.a)*19,q[1]-sin(p.a)*19])});
  p.lamps=lamps.filter(l=>!spots.some(s=>abs(l[0]-s[1])<s[3]+8&&abs(l[1]-s[2])<s[3]+14));
  mdIndex(p);
  p.roads=roads;mdMemo.set(t.i,p);return p};
/* [distance to the edge of the nearest street (negative on it, at most 50), its part]. The main street wins where streets cross. */
const _md=[0,0],mdNear=(p,u,v)=>{const l=p.flat[(floor(v/MDB)+40)*80+floor(u/MDB)+40];_md[0]=50;_md[1]=0;if(!l||abs(u)>1900||abs(v)>1900)return _md;let on=99;for(const s of l){const d=sqrt(segD(u,v,s[0],s[1],s[2],s[3]))-s[4];if(d<0){if(s[5]<on)on=s[5];if(d<_md[0])_md[0]=d}else if(d<_md[0]){_md[0]=d;_md[1]=s[5]}}if(on<99)_md[1]=on;return _md};
/* the market square has the layout's own shape */
const mdSquare=(t,p,u,v)=>{const c=t.core;if(p.kind==='green')return hypot(u,v*1.15)<c*.5;if(p.kind==='quay')return hypot(u,v*1.15)<c*.82;const a=cos(p.a)*u+sin(p.a)*v,b=cos(p.a)*v-sin(p.a)*u;if(p.kind==='high')return(a/(c*1.7))**2+(b/(c*.78))**2<1;
  let m=0;for(const e of p.cor)m=max(m,-(cos(e)*u+sin(e)*v));return m<c*.55&&hypot(u,v)<c*1.25};
const MDGX=92,MDGY=74;
const mdPlot=(t,p,i,j)=>{p.plots??=new Map();const k=i*999+j;let r=p.plots.get(k);if(r===undefined){const u=(i+.5)*MDGX,v=(j+.5)*MDGY;r=H(t.i*131+i,j,1470)<.36&&townQ(t,t.x+u,t.y+v)>.62&&[[0,0],[-34,-25],[34,-25],[-34,25],[34,25]].every(([a,b])=>mdNear(p,u+a,v+b)[0]>4)&&shoreAt(t.x+u,t.y+v)>90;p.plots.set(k,r)}return r};
const mdPart=(t,q,x,y)=>{const u=x-t.x,v=y-t.y,p=mdPlan(t);if(p.hm)return hmPart(t,p,q,u,v);if(q>=1&&hypot(u,v*1.2)>t.core){if(p.kind!=='quay'||q>1.1)return 0;const n=mdNear(p,u,v);return n[0]<0&&n[1]===11?11:0}if(mdSquare(t,p,u,v))return 1;const n=mdNear(p,u,v),d=n[0];if(d<0)return n[1];
  // garden plots on the outskirts
  if(q>.6&&d>9&&!p.snow){const i=floor(u/MDGX),j=floor(v/MDGY),a=u-i*MDGX,b=v-j*MDGY;if(a>9&&a<MDGX-9&&b>8&&b<MDGY-8&&mdPlot(t,p,i,j))return 8}return 4};
/* for height(): is this a main street or a pier, which must stay above water? */
const mdDry=(t,x,y)=>{const n=mdNear(mdPlan(t),x-t.x,y-t.y);return n[0]<3&&n[1]===2?.06:n[0]<0&&n[1]===11?.002:0};
const mdCrop=(t,x,y)=>{const u=x-t.x,v=y-t.y,c=CROPS[floor(H(t.i*131+floor(u/MDGX),floor(v/MDGY),1471)*CROPS.length)];return(H(t.i,floor(u/MDGX),1472)<.5?mod(v,8):mod(u,8))<4?c[0]:c[1]};

/* ---------- things drawn in code ---------- */
const MDART=(()=>{const mk=(w,h,d)=>{const[c,g]=cv(w,h);d(boxer(g));return c},el=(f,cx,cy,rx,ry,c)=>{for(let i=-ry;i<=ry;i++){const h=round(rx*sqrt(1-(i/(ry+.5))**2));f(cx-h,cy+i,h*2,1,c)}},A={};
  A.pond=mk(50,28,f=>{el(f,25,14,25,13,'#4c8b41');el(f,25,14,23,11,INK);el(f,25,14,22,10,'#c8b487');el(f,25,15,20,8,'#43a9b3');el(f,23,14,14,5,'#5cc0bd');f(14,12,6,1,'#d8fbf7');f(29,17,7,1,'#d8fbf7');for(const[x,y]of[[33,12],[17,18],[36,16]]){f(x,y,4,2,'#3f8542');f(x+1,y,2,1,'#86c25a')}f(34,11,2,1,'#ff8fa3');for(const x of[5,8,43]){f(x,6,1,8,'#3a7a44');f(x,4,1,3,'#8a5236')}});
  A.boat=['#e0563f','#3f7fb5','#4f9a57'].map(q=>mk(30,30,f=>{for(let i=0;i<8;i++)f(1+i*.7,20+i,28-i*1.4,1,INK);for(let i=1;i<7;i++)f(2+i*.7,20+i,26-i*1.4,1,i<3?'#fff6e0':q);f(4,21,22,1,'#9a6a3a');f(14,2,2,19,INK);for(let i=0;i<13;i++)f(16,4+i,i*.75+1,1,INK),i>1&&f(16,4+i,i*.75-1,1,'#fff6e0');f(0,28,30,1,'#bfeee9')}));
  A.fence=mk(22,9,f=>{f(0,2,22,5,INK);f(1,3,20,1,'#c98f52');f(1,5,20,1,'#9a6a3a');for(const x of[1,9,17]){f(x,0,4,9,INK);f(x+1,1,2,7,'#c98f52')}});
  return A})();
/* the market hall: an open arcade under the region's own roof */
const MDHALL={},mdHall=(reg,snow)=>MDHALL[reg+(snow?1:0)]??=(()=>{const S=STYLES[reg],w=58,H0=58,[c,g]=cv(w,H0),f=boxer(g),wa=S.w[S.w.length-1],r=snow?SNOWROOF:S.r[S.r.length-1],rh=ROOFH[S.k]+5,flat=/^(flat|flat2|domed)$/.test(S.k);
  f(3,H0-22,w-6,20,INK);f(4,H0-21,w-8,18,'#5b4650');for(let i=0;i<5;i++){f(4+i*11.4,H0-22,5,20,INK);f(5+i*11.4,H0-22,3,19,'#c8c2bd');f(7+i*11.4,H0-22,1,19,'#8f8794')}for(let i=0;i<4;i++){f(9+i*11.4,H0-22,7,3,wa[1]);f(10+i*11.4,H0-10,5,6,['#e0563f','#ffd25e','#7bbf57','#f0a04a'][i]);f(9+i*11.4,H0-6,7,3,'#c98f52')}
  f(2,H0-34,w-4,14,INK);f(3,H0-33,w-6,11,wa[0]);f(w-9,H0-33,5,11,wa[1]);for(let i=0;i<5;i++){f(7+i*10,H0-31,5,7,INK);f(8+i*10,H0-30,3,5,'#ffe08a')}
  roofOn(f,0,H0-32-rh+(flat?4:0),w,rh,S.k,r);f(w/2-1,flat?H0-52:H0-34-rh-3,2,8,INK);f(w/2+1,flat?H0-52:H0-34-rh-3,7,4,'#ff7a59');f(1,H0-3,w-2,3,INK);f(2,H0-2,w-4,1,'#c8c2bd');return c})();

/* ---------- houses, gardens and street life ---------- */
/* a free place for something w wide: every corner in a yard, clear of streets by m */
const mdFree=(t,p,u,v,w,m,dep=12)=>{for(const a of[-w,0,w])for(const b of[0,-dep]){const x=u+a,y=v+b,q=townQ(t,t.x+x,t.y+y);if(q>=1||mdPart(t,q,t.x+x,t.y+y)!==4||mdNear(p,x,y)[0]<m||hypot(x,y)>p.Re-14&&roadAt(t.x+x,t.y+y)<4)return false}return true};
/* houses are packed in squares of MDM pixels, each on its own: first those whose door opens on a street, then the rest that touch one.
   So every lane is lined, whatever way it runs. Gardens fill what is left. */
const MDM=150,mdBlock=(t,p,i,j)=>{const key=i+','+j;p.blocks??=new Map();let L=p.blocks.get(key);if(L)return L;L=[];p.blocks.set(key,L);const U=i*MDM,V=j*MDM,h=(k,a,b=0)=>H(t.i*131+a,b,1480+k),hall=mdHallAt(t,p),c=t.core;if(hypot(max(0,abs(U+MDM/2)-MDM/2),max(0,abs(V+MDM/2)-MDM/2))>p.R*1.3)return L;
  const kept=(u,v,w)=>hall&&abs(u-hall[0])<w+30&&v>hall[1]-32&&v<hall[1]+34||p.spots.some(s=>abs(u-s[1])<s[3]+w+2&&v>s[2]-s[3]-8&&v<s[2]+s[3]+34)||p.trees.some(s=>abs(u-s[0])<w+7&&abs(v-s[1])<14)||p.lamps.some(s=>abs(u-s[0])<w+4&&s[1]<v+3&&s[1]>v-14),clash=(u,v,w,g)=>L.some(o=>abs(u-o.u)<w+(o.w?o.w/2:9)+2&&abs(v-o.v)<g);
  for(let pass=0;pass<2;pass++)for(let v=V+32+floor(h(4,i,j)*6);v<=V+MDM;v+=6)for(let u=U+13+floor(h(5,i,j+pass*50)*5);u<=U+MDM-13;u+=5){if(p.kind==='green'&&hypot(u,v)<c+36)continue;
    const front=mdNear(p,u,v+(pass?2:12)),fd=front[0],fk=front[1];if(pass?fd>24&&mdNear(p,u,v-30)[0]>10:fd>1)continue;const q=townQ(t,t.x+u,t.y+v);if(q>=1)continue;const ci=floor(u/37),cj=floor(v/37);if(h(7,ci,cj)<.05+.38*q*q*q)continue;
    let w=h(6,ci,cj)>.5&&u-U>15&&U+MDM-u>15?30:24;if(clash(u,v,w/2,31))continue;const bk=mdNear(p,u,v-26);if(bk[0]<-5&&bk[1]<4||mdSquare(t,p,u,v-28)||kept(u,v,w/2)||!mdFree(t,p,u,v,w/2,2))continue;const own=townOf(t.x+u,t.y+v);if(own&&own.t.i!==t.i)continue;
    const main=fk===2&&fd<14,r=h(8,ci,cj);L.push({u,v,w,fl:main?(r<.45?3:2):r>.86||r>.45&&q<.62?2:1,wi:floor(h(12,ci,cj)*9),ri:floor(H(t.i,(ci>>2)*31+(cj>>2),1495)*9+(h(13,ci,cj)<.2?1:0)),sm:h(9,ci,cj)<.14,shop:main&&h(10,ci,cj)<.55?['#e0563f','#3f7fb5','#4f9a57','#e0a53a'][floor(h(11,ci,cj)*4)]:null})}
  for(let b=0;b<4;b++)for(let a=0;a<4;a++){const u=round(U+(a+.2+h(16,i*4+a,j*4+b)*.6)*MDM/4),v=round(V+(b+.2+h(17,i*4+a,j*4+b)*.6)*MDM/4),r=h(14,i*4+a,j*4+b);if(p.kind==='green'&&hypot(u,v)<c+36||r>.66||townQ(t,t.x+u,t.y+v)>=1||clash(u,v,9,17)||L.some(o=>o.w&&abs(u-o.u)<o.w/2+9&&v<o.v&&v>o.v-34)||kept(u,v,9)||!mdFree(t,p,u,v,9,3,4))continue;
    L.push(r<.4?{u,v,k:'tree',i:h(15,i*4+a,j*4+b)<.6?0:1}:{u,v,k:r<.48?'hedge':r<.56?'fence':r<.61?(townQ(t,t.x+u,t.y+v)>.6?'hay':'barrels'):r<.63?'well':'hedge'})}
  return L};
const mdHallAt=(t,p)=>{if(p.hall!==undefined)return p.hall;p.hall=null;for(const r of[1,1.25,1.5,1.8,2.2])for(let i=0;i<16;i++){const a=-Math.PI/2+(i&1?1:-1)*((i+1)>>1)/16*TAU,u=round(cos(a)*t.core*r),v=round(sin(a)*t.core*r);if(mdFree(t,p,u,v,29,3,20)&&!(p.kind==='green'&&hypot(u,v)<t.core+30)){p.hall=[u,v];return p.hall}}return null};
const mdProps=(t,x0,y0,x1,y1,out)=>{const p=mdPlan(t);if(p.hm)return hmProps(t,p,x0,y0,x1,y1,out);const{reg,snow}=p,A=CITYART,h=(k,a,b=0)=>H(t.i*131+a,b,1480+k),hall=mdHallAt(t,p),inside=(x,y)=>x>=x0&&x<x1&&y>=y0&&y<y1;
  const dry=(x,y,w)=>height(x,y)>cfg.sea+.02&&height(x-w,y)>cfg.sea+.01&&height(x+w,y)>cfg.sea+.01&&!solidGround(x,y)&&!solidGround(x-w+2,y-8)&&!solidGround(x+w-2,y-8);
  const add=(s,u,v,r,o={})=>{const x=round(t.x+u),y=round(t.y+v);if(inside(x,y)&&dry(x,y,min(14,s.width/2)))out.push({k:'town',x,y,s,r,dep:6,...o})},tree=(u,v,i)=>{const x=round(t.x+u),y=round(t.y+v);if(inside(x,y)&&dry(x,y,4)){const e=TREES[biomeAt(x,y)][i];out.push({k:'tree',x,y,s:e.c,ph:u+v,r:5,t:e.t})}};
  const part=(u,v)=>mdPart(t,min(.99,townQ(t,t.x+u,t.y+v)),t.x+u,t.y+v),c=t.core;
  if(p.statue&&!t.cap)add(A.statue,0,4,9,{dep:9});else if(p.kind==='green'||p.kind==='quay'||t.cap)add(t.cap?TOWER:WELL,0,0,t.cap?8:7);else add(t.i&1?A.fountain:WELL,0,p.kind==='high'?-6:0,t.i&1?19:7,{dep:t.i&1?14:6});
  if(hall)add(mdHall(reg,snow),hall[0],hall[1],28,{dep:15,win:1});
  // stalls around the market
  for(let i=0;i<9;i++){const a=i/9*TAU+.35,ex=p.kind==='high'?1.35:.72,q=cos(a)*c*ex,w=sin(a)*c*(p.kind==='high'?.62:.72),u=cos(p.a)*q-sin(p.a)*w,v=sin(p.a)*q+cos(p.a)*w;if(p.kind==='green'||hypot(u,v)<30||h(1,i)>.9||part(u,v)!==1||part(u-11,v)!==1||part(u+11,v)!==1)continue;if(p.seg.some(s=>s[5]===2&&segD(u,v-3,s[0],s[1],s[2],s[3])<21*21))continue;add(A.stall[floor(h(2,i)*5)],u,v+5,11,{dep:7})}
  for(const[k,u,v,r]of p.spots){const s=MDART[k]||A[k];if(part(u,v)!==2&&part(u,v)!==3)add(s,u,v+s.height/3,r,{dep:k==='pond'?18:k==='bench'?4:7})}
  for(const[u,v]of p.lamps){const z=part(u,v);if(z===4||z===1)add(LAMP,u,v,3,{dep:3,lamp:1})}
  for(const[u,v]of p.trees)if(part(u,v)===4)tree(u,v,0);
  // boats lie in the water beside the piers
  p.boats.forEach(([u,v],i)=>{const x=round(t.x+u),y=round(t.y+v);if(inside(x,y)&&[[0,0],[-13,0],[13,0],[0,-6]].every(([a,b])=>height(x+a,y+b)<cfg.sea-.008))out.push({k:'town',x,y,s:MDART.boat[floor(h(3,i)*3)],r:12,dep:7})});
  for(let j=floor((y0-t.y)/MDM);j<=floor((y1-t.y)/MDM);j++)for(let i=floor((x0-t.x-20)/MDM);i<=floor((x1-t.x+20)/MDM);i++)for(const o of mdBlock(t,p,i,j)){if(!inside(round(t.x+o.u),round(t.y+o.v)))continue;
    if(o.w)add(cityHouse(reg,o.w,o.fl,o.wi,o.ri,snow,o.sm||o.shop?{smoke:o.sm?1:0,shop:o.shop}:null),o.u,o.v,o.w/2-1,{dep:11,win:1,smoke:o.sm});else if(o.k==='tree')tree(o.u,o.v,o.i);else if(o.k==='fence')add(MDART.fence,o.u,o.v,10,{dep:4});else if(o.k==='well')add(WELL,o.u,o.v,6);else add(A[o.k],o.u,o.v,10,{dep:6})}
  return out};
