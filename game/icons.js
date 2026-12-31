'use strict';
/* Pictures for skills, books, goods and materials (the owner's wish, 29 Dec 2026: better designs, and an icon of its own for every skill).
   24 by 24 points, drawn in code. What a skill is called decides what is on its picture (IKWORD finds a motif, IKM draws it), how it is used
   decides the movement around it, its element the colours, its rarity the frame. Names start with ik. Loaded after classdata.js, before skills.js. */
const IKN=24;
/* families of colour: light, middle, dark. A is the skill's own element */
const IKC={S:['#f6faff','#b3bed2','#5f6a88'],G:['#fff3b8','#f3bc40','#9c6420'],W:['#dba86c','#9e653a','#5a3420'],K:['#7a7299','#453d63','#251f3b'],H:['#ffffff','#e4e2f4','#a5a2c6'],R:['#ff9f8c','#dc403c','#7c1b30'],N:['#cdf28c','#62b24a','#2b693b'],B:['#c4e9ff','#4c98e4','#254a96'],F:['#fffaea','#efdcb2','#a98a5c'],V:['#e6d0ff','#9d6de4','#4f2e94'],O:['#fff2a4','#ff9c30','#ca3d1c'],P:['#ffe0ea','#ff8fb4','#a83a6c'],T:['#ffe2c4','#eab088','#a3664a'],C:['#dafcff','#74d8e8','#2a7a9a']};
const IKF=['','A',...Object.keys(IKC)];
/* a layer of points and the pen that draws on it, in a space from -12 to 12, turned and scaled as asked */
const ikPen=(L,s=1,r=0,dx=0,dy=0,flip=1)=>{const co=Math.cos(r)*s,si=Math.sin(r)*s,X=(x,y)=>12+dx+(x*flip*co-y*si),Y=(x,y)=>12+dy+(x*flip*si+y*co),f=k=>k?IKF.indexOf(k[0])*4+(+k[1]||0):0;
  const fill=(x0,y0,x1,y1,k,t)=>{const v=f(k);for(let y=max(0,floor(y0));y<=min(IKN-1,ceil2(y1));y++)for(let x=max(0,floor(x0));x<=min(IKN-1,ceil2(x1));x++)if(t(x+.5,y+.5))L[y*IKN+x]=v};
  const p={P(a,k){const q=[];for(let i=0;i<a.length;i+=2)q.push([X(a[i],a[i+1]),Y(a[i],a[i+1])]);const xs=q.map(z=>z[0]),ys=q.map(z=>z[1]);fill(min(...xs),min(...ys),max(...xs),max(...ys),k,(u,v)=>{let c=false;for(let i=0,j=q.length-1;i<q.length;j=i++)if(q[i][1]>v!==q[j][1]>v&&u<(q[j][0]-q[i][0])*(v-q[i][1])/(q[j][1]-q[i][1])+q[i][0])c=!c;return c});return p},
    L(a,b,c,d,w,k){const x=X(a,b),y=Y(a,b),u=X(c,d)-x,v=Y(c,d)-y,l=u*u+v*v||1,h=max(.62,w*s/2);fill(min(x,x+u)-h,min(y,y+v)-h,max(x,x+u)+h,max(y,y+v)+h,k,(m,n)=>{const t=clamp(((m-x)*u+(n-y)*v)/l,0,1);return hypot(m-x-u*t,n-y-v*t)<=h});return p},
    C(a,b,q,k){return p.E(a,b,q,q,k)},
    E(a,b,q,z,k){const x=X(a,b),y=Y(a,b),R=max(q,z)*s+1;fill(x-R,y-R,x+R,y+R,k,(m,n)=>{const u=m-x,v=n-y,e=(u*co+v*si)/(s*s),g=(-u*si+v*co)/(s*s);return(e/q)**2+(g/z)**2<=1});return p},
    X(a,b,w,h,k){return p.P([a,b,a+w,b,a+w,b+h,a,b+h],k)},
    O(a,b,q,w,k,from=0,to=TAU){const x=X(a,b),y=Y(a,b),R=(q+w)*s+1,h=max(.62,w*s/2);fill(x-R,y-R,x+R,y+R,k,(m,n)=>{const d=hypot(m-x,n-y);if(abs(d-q*s)>h)return false;if(to-from>=TAU)return true;let t=atan2(n-y,m-x)-r;t=mod(flip<0?Math.PI-t-from:t-from,TAU);return t<=to-from});return p}};return p};

/* ---------- motifs ---------- about 130 things, drawn from -10 to 10. Capital letters are colour families, 1 light to 3 dark */
const ikStar=(p,x,y,R,k,n=5,q=.42,a=-Math.PI/2)=>{const l=[];for(let i=0;i<n*2;i++){const r=i%2?R*q:R,t=a+i*Math.PI/n;l.push(x+cos(t)*r,y+sin(t)*r)}p.P(l,k)};
const IKM={
 sword:p=>{p.P([-6,8,-8,6,5,-9,9,-9,9,-5],'S').L(-4,4,7,-7,.8,'S1').L(-8,2,-2,8,2.4,'G').L(-6,6,-9,9,2.2,'W').C(-9,9,1.4,'G')},
 greatsword:p=>{p.P([-4,7,-7,4,3,-10,10,-10,10,-3],'S').P([-1,3,-3,1,6,-8,8,-8,8,-6],'A').L(-9,3,-3,9,2.6,'G').L(-6,6,-9,9,2.4,'W')},
 dagger:p=>{p.P([-2,4,-4,2,5,-8,8,-8,8,-5],'S').L(-6,1,-1,6,2.2,'G').L(-4,4,-8,8,2.6,'W')},
 daggers:p=>{IKM.dagger(p);p.P([2,4,4,2,-5,-8,-8,-8,-8,-5],'S').L(6,1,1,6,2.2,'G').L(4,4,8,8,2.6,'W')},
 axe:p=>{p.L(-7,9,5,-7,2.4,'W').P([0,-9,6,-10,10,-4,9,2,4,-1,2,-4],'S').P([6,-10,10,-4,9,2,8,-3],'S1')},
 spear:p=>{p.L(-9,9,5,-5,2,'W').P([3,-7,10,-10,7,-3,4,-4],'S').L(1,-5,5,-1,1.6,'A')},
 lance:p=>{p.P([-9,7,-7,9,10,-10],'S').P([-5,1,-1,5,3,-1,1,-3],'A').L(-7,7,-10,10,2.6,'W')},
 bow:p=>{p.O(-4,4,10.6,2.6,'W',-1.95,.38).L(-8,-6,-7,7,.7,'H').L(6,8,-7,7,.7,'H').L(-9,9,8,-8,1.4,'F').P([5,-9,11,-11,9,-5],'S').P([-11,8,-8,6,-6,8,-8,11],'A')},
 arrow:p=>{p.L(-7,7,6,-6,1.8,'W').P([3,-9,10,-10,9,-3,6,-6],'S').P([-10,6,-6,4,-4,6,-6,10,-8,8],'A')},
 arrows:p=>{for(const[x,y]of[[-4,-3],[0,1],[4,5]])p.L(x-4,y+4,x+4,y-4,1.4,'W').P([x+2,y-5,x+6,y-6,x+5,y-2],'S').P([x-6,y+4,x-3,y+3,x-3,y+6],'A')},
 quiver:p=>{p.P([-5,-3,5,-3,3,9,-3,9],'W').L(-4,1,4,1,1.4,'G');for(const x of[-3,0,3])p.L(x,-3,x*1.3,-8,1.2,'F').C(x*1.4,-8.5,1.5,'A')},
 gun:p=>{p.P([-9,-5,9,-5,9,-1,0,-1,-1,1,-4,1],'S').P([-9,-3,-3,-1,-5,8,-9,8],'W').O(-1.5,1.5,2.2,1,'S3').X(6,-7,2,2,'S')},
 rifle:p=>{p.L(-3,3,10,-8,2.4,'S').P([-10,6,-4,1,-1,4,-7,10],'W').L(0,-2,4,-6,1.4,'K')},
 bullet:p=>{p.P([-3,8,-3,-2,0,-8,3,-2,3,8],'G').P([-3,-2,0,-9,3,-2],'S').L(-3,5,3,5,1.4,'G3')},
 bullets:p=>{for(const x of[-6,0,6])p.P([x-2,7,x-2,-1,x,-6,x+2,-1,x+2,7],'G').P([x-2,-1,x,-6,x+2,-1],'S')},
 cannon:p=>{p.P([-7,-1,8,-8,10,-3,-4,5],'K').C(-6,2,3.4,'K').C(-1,6,3.6,'W').C(-1,6,1.4,'G').C(9,-6,2,'O')},
 hammer:p=>{p.L(-8,9,2,-3,2.6,'W').P([-4,-5,2,-10,9,-3,4,3],'S').P([2,-10,9,-3,7,-1,0,-8],'S1')},
 anvil:p=>{p.P([-10,-5,8,-5,8,-1,3,1,3,4,6,8,-6,8,-3,4,-3,1,-6,0],'S').L(-8,-4,7,-4,1,'S1')},
 whip:p=>{p.L(-9,9,-5,5,3,'W').O(-1,-1,6,1.8,'A',2.4,6.6).O(3,-1,2.6,1.6,'A',0,3.4).L(4.6,-6,9,-9,1.2,'A1')},
 fist:p=>{p.P([-7,-2,-6,-6,6,-6,8,-2,8,4,4,8,-4,8,-7,4],'T');for(const x of[-3,1,5])p.L(x,-5,x,0,.8,'T3');p.L(-6,2,3,1,1.4,'T3').X(-4,7,8,3,'A')},
 palm:p=>{p.P([-5,0,5,0,6,5,3,9,-3,9,-6,5],'T');for(const[x,y]of[[-4,-7],[-1.3,-9],[1.4,-9],[4,-7]])p.L(x,0,x*1.1,y,2.2,'T');p.L(5,4,9,-1,2.4,'T').O(0,4,2.2,1,'A')},
 hands:p=>{p.P([0,-10,3,-6,4,4,2,9,0,9],'T').P([0,-10,-3,-6,-4,4,-2,9,0,9],'T').L(0,-9,0,8,.8,'T3').P([-5,5,5,5,6,10,-6,10],'A')},
 coin:p=>{p.C(0,0,8.4,'G').O(0,0,6,1.2,'G3').P([0,-4,3,0,0,4,-3,0],'G1')},
 coins:p=>{for(const[x,y]of[[-4,6],[4,6],[-4,3],[4,3],[-4,0],[0,-4]])p.E(x,y,4.6,2.4,'G').O(x,y,2.4,.8,'G3')},
 bag:p=>{p.E(0,3,7.6,6.6,'W').P([-3,-7,3,-7,2,-3,-2,-3],'W').L(-3,-3,3,-3,1.8,'G').C(0,3,2.6,'G')},
 staff:p=>{p.L(-7,10,4,-4,2.2,'W').O(5,-5,4,1.6,'G').C(5,-5,2.4,'A')},
 wand:p=>{p.L(-8,8,3,-3,2,'K');ikStar(p,5,-5,5,'A')},
 rune:p=>{p.P([-6,-7,-1,-10,6,-7,7,4,3,9,-5,8,-7,2],'S').L(-2,-5,-2,5,1.6,'A').L(-2,-4,3,-1,1.6,'A').L(3,-1,-2,1,1.6,'A').L(-1,1,3,5,1.6,'A')},
 shield:p=>{p.P([-8,-8,0,-10,8,-8,7,3,0,10,-7,3],'S').P([-5,-5,0,-7,5,-5,4.6,2,0,6.4,-4.6,2],'A').L(0,-6,0,5,1.2,'G').L(-4,-2,4,-2,1.2,'G')},
 wall:p=>{p.X(-10,-4,20,12,'S');for(const x of[-10,-2.5,5])p.X(x,-8,5,4,'S');for(const y of[-1,3])p.L(-10,y,10,y,.8,'S3');for(const[x,y]of[[-4,-4],[4,-4],[-7,-1],[0,-1],[7,-1],[-4,3],[4,3]])p.L(x,y,x,y+4,.8,'S3')},
 tower:p=>{p.P([-5,-4,5,-4,6,10,-6,10],'S').X(-7,-9,14,5,'S').X(-4.5,-10,2.4,3,0).X(2.1,-10,2.4,3,0).P([-1.6,10,-1.6,4,1.6,4,1.6,10],'K').X(-1,-1,2,3,'A')},
 gate:p=>{p.P([-9,10,-9,-4,-5,-9,5,-9,9,-4,9,10],'S').P([-6,10,-6,-3,-3,-6,3,-6,6,-3,6,10],'W').L(0,-6,0,10,.9,'W3');for(const y of[-1,5])p.L(-6,y,6,y,1.2,'G')},
 helm:p=>{p.P([-7,8,-8,-2,-4,-8,4,-8,8,-2,7,8,2,8,1,2,-1,2,-2,8],'S').P([-6,0,6,0,5,2.6,-5,2.6],'K').P([-1,-8,1,-8,3,-11,-5,-11],'A').L(0,-7,0,0,1,'S1')},
 crown:p=>{p.P([-9,6,-10,-6,-5,-1,0,-9,5,-1,10,-6,9,6],'G').X(-9,5,18,3.4,'G').C(0,1,1.8,'R').C(-5,3,1.2,'B').C(5,3,1.2,'B')},
 banner:p=>{p.L(-7,10,-7,-10,1.8,'W').P([-6,-9,9,-7,5,-3,9,2,-6,1],'A').C(-7,-10,1.6,'G')},
 heart:p=>{p.C(-3.8,-2.6,4.6,'R').C(3.8,-2.6,4.6,'R').P([-8,-.6,8,-.6,0,9],'R').C(-4.4,-4,1.4,'R1')},
 cross:p=>{p.X(-2.4,-9,4.8,18,'H').X(-7.6,-4.6,15.2,4.8,'H').X(-1,-7.6,2,15,'A').X(-6,-3.2,12,2,'A')},
 halo:p=>{for(let i=0;i<8;i++){const a=i*TAU/8;p.L(cos(a)*7,sin(a)*7,cos(a)*10,sin(a)*10,1.4,'G1')}p.C(0,0,5.6,'H').O(0,0,5.6,1.4,'G')},
 drop:p=>{p.C(0,3,5.8,'A').P([-5.4,1,0,-10,5.4,1],'A').L(-2.4,4,-1.6,1.4,1.4,'A1')},
 blood:p=>{p.C(-1,3,5.4,'R').P([-6,1,-1,-10,4,1],'R').C(7,-3,1.8,'R').C(6,6,1.4,'R').L(-3.4,4,-2.6,1.4,1.3,'R1')},
 fangs:p=>{p.P([-9,-7,9,-7,8,-2,-8,-2],'R').P([-7,-4,-2,-4,-4.4,8],'H').P([2,-4,7,-4,4.4,8],'H').C(-4.4,9,1.2,'R')},
 claw:p=>{for(const x of[-5,0,5])p.P([x-2,-8,x+2,-9,x+3,0,x-1,9,x,0],'A')},
 paw:p=>{p.E(0,4,5.4,4.4,'A');for(const[x,y]of[[-6.6,-1],[-2.6,-5],[2.6,-5],[6.6,-1]])p.E(x,y,2.1,2.7,'A')},
 wolf:p=>{p.P([-9,-9,-4,-5,4,-5,9,-9,8,0,3,8,0,10,-3,8,-8,0],'S').P([-3,2,3,2,1.4,8,-1.4,8],'H').X(-5,-2,2.2,1.8,'A').X(2.8,-2,2.2,1.8,'A').X(-1.2,7,2.4,2,'K')},
 bear:p=>{p.C(-6,-6,3,'W').C(6,-6,3,'W').C(0,0,8,'W').E(0,3.4,3.8,3,'F').X(-1.4,1.4,2.8,1.8,'K').X(-4.6,-3,1.8,1.8,'K').X(2.8,-3,1.8,1.8,'K')},
 lion:p=>{p.C(0,0,9.6,'O').C(0,.6,6.2,'G').X(-3.6,-2,1.8,1.8,'K').X(1.8,-2,1.8,1.8,'K').P([-1.8,1.4,1.8,1.4,0,3.4],'K').L(0,3,0,5,.8,'G3')},
 bird:p=>{p.P([-10,-7,-3,-3,0,1,3,-3,10,-7,6,2,2,4,0,9,-2,4,-6,2],'A').P([-1.6,-4,1.6,-4,0,1],'G')},
 hawk:p=>{p.P([-6,8,-7,-2,-2,-9,5,-8,7,-4,3,-2,5,8],'W').P([5,-6,10,-4,6,0,4,-3],'G').C(2.4,-5,1.4,'K').P([-6,8,-5,1,1,2,5,8],'H')},
 bat:p=>{p.P([-11,-5,-6,-3,-3,-1,-2,-5,0,-3,2,-5,3,-1,6,-3,11,-5,8,3,5,2,3,6,0,4,-3,6,-5,2,-8,3],'K').X(-1.7,-1.4,1.2,1.2,'R1').X(.6,-1.4,1.2,1.2,'R1')},
 snake:p=>{p.O(-2,4,4.6,2.6,'N',-.4,3.4).O(3,-2,4,2.6,'N',2.2,5.2).C(6,-6,2.8,'N').L(8,-5,11,-4,.8,'R').X(6,-7.4,1.2,1.2,'R1')},
 dragon:p=>{p.P([-9,-3,-6,-9,-3,-5,3,-6,10,-1,9,3,3,3,0,8,-7,9,-9,3],'A').P([3,3,9,3,8,5,4,5],'H').X(0,-3,2,1.6,'G1').P([-6,-9,-3,-5,-1,-6,-2,-10],'H')},
 spider:p=>{for(const s of[-1,1])for(const[a,b]of[[-6,-8],[-2,-10],[3,-10],[8,-8]])p.L(s*2,a*.5,s*9.5,a,1,'K');p.C(0,2,4.8,'K').C(0,-4,2.8,'K').P([-1.6,0,1.6,0,-1.6,4,1.6,4],'R')},
 spirit:p=>{p.P([-7,9,-7,-2,-4,-8,0,-10,4,-8,7,-2,7,9,4,6,2,9,0,6,-2,9,-4,6],'H').E(-2.6,-2,1.2,2,'K').E(2.6,-2,1.2,2,'K')},
 skull:p=>{p.C(0,-2,7.6,'H').X(-4,3,8,6,'H').C(-3,-1.6,2.1,'K').C(3,-1.6,2.1,'K').P([-1,2,1,2,0,4],'K').L(-1.6,6,-1.6,9,.8,'K').L(1.6,6,1.6,9,.8,'K')},
 eye:p=>{p.P([-10,0,-5,-5,0,-6.4,5,-5,10,0,5,5,0,6.4,-5,5],'H').C(0,0,4.6,'A').C(0,0,2,'K').C(-1.4,-1.4,1,'H1')},
 moon:p=>{p.C(0,0,9,'F').C(4.4,-3,7.6,0)},
 fullmoon:p=>{p.C(0,0,9,'F').C(-3,-2,2,'F3').C(3,3,2.4,'F3').C(3,-4,1.2,'F3')},
 bloodmoon:p=>{p.C(0,0,9,'R').C(-3,-2,2,'R3').C(3,3,2.4,'R3').C(3.4,-4,1.2,'R3')},
 eclipse:p=>{for(let i=0;i<12;i++){const a=i*TAU/12;p.L(cos(a)*7,sin(a)*7,cos(a)*(i%2?9.6:11),sin(a)*(i%2?9.6:11),1.3,'O')}p.C(0,0,7.6,'O1').C(1,0,6.6,'K3')},
 sun:p=>{for(let i=0;i<8;i++){const a=i*TAU/8+.2;p.P([cos(a-.2)*6,sin(a-.2)*6,cos(a)*11,sin(a)*11,cos(a+.2)*6,sin(a+.2)*6],'O')}p.C(0,0,5.8,'G')},
 star:p=>ikStar(p,0,.6,10.4,'G'),
 polestar:p=>{ikStar(p,0,0,11,'H',4,.24);ikStar(p,0,0,6,'A',4,.4,-Math.PI/4)},
 stars:p=>{ikStar(p,-3,-2,7,'G');ikStar(p,6,-6,3.6,'H',4,.3);ikStar(p,5,6,4.4,'H',4,.3)},
 constellation:p=>{const q=[[-8,-5],[-3,-8],[2,-3],[8,-6],[5,4],[-2,7]];for(let i=1;i<6;i++)p.L(...q[i-1],...q[i],.8,'H3');for(const[x,y]of q)ikStar(p,x,y,3,'G1',4,.4)},
 comet:p=>{p.P([-11,-9,2,0,0,3],'A').P([-9,-11,3,0,1,2],'O').P([-4,-11,5,1,2,3],'A1').C(4,4,4.8,'O').C(3,3,2,'O1')},
 meteor:p=>{p.P([9,-11,11,-8,1,7,-5,0],'O').P([6,-11,9,-9,0,3,-4,0],'O1').C(-3,4,5.6,'W').C(-5,3,1.4,'W3').C(-1,6,1.2,'W3')},
 bolt:p=>p.P([2,-11,-7,2,-1,2,-4,11,8,-3,1,-3,6,-11],'G'),
 cloud:p=>{p.C(-5,1,4.2,'H').C(0,-3,5.4,'H').C(5.4,1,4,'H').X(-6,1,12,4.4,'H')},
 storm:p=>{IKM.cloud(p);p.P([1,3,-4,9,0,8,-2,12,5,6,1,6,4,3],'G')},
 rain:p=>{p.C(-5,-4,3.8,'H').C(0,-7,4.6,'H').C(5,-4,3.6,'H').X(-6,-4,12,3.4,'H');for(const[x,y]of[[-5,3],[0,5],[5,3],[-3,8],[3,9]])p.L(x+1,y-2,x-.6,y+1,1.4,'B')},
 snowflake:p=>{for(let i=0;i<3;i++){const a=i*Math.PI/3+.5,c=cos(a),s=sin(a);p.L(-c*10,-s*10,c*10,s*10,1.6,'C1');for(const k of[-1,1])for(const t of[-.7,.7])p.L(c*6*k,s*6*k,c*6*k+cos(a+t)*3.4*k,s*6*k+sin(a+t)*3.4*k,1.2,'C1')}},
 icicle:p=>{p.P([-9,-9,-3,-9,-6,3],'C').P([-3.4,-9,4,-9,0,10],'C').P([3.4,-9,9,-9,6.4,1],'C').X(-10,-10,20,2.4,'C1')},
 flame:p=>{p.C(0,3,6.6,'O3').P([-6.4,2,-5,-4,-2,-2,0,-11,4,-5,5,-6,6.4,2],'O3').C(0,4.4,4.6,'O').P([-4,3,-1,-4,1,-1,4,3],'O').C(0,6,2.6,'O1')},
 fireball:p=>{p.P([-11,-6,0,-5,-2,6],'O3').P([-9,2,1,-2,1,6],'O').C(3,1,6.4,'O').C(4,1,3.6,'O1')},
 wave:p=>{p.P([-11,8,-10,-1,-4,-8,4,-9,9,-4,8,1,4,2,6,-2,3,-5,-1,-3,-2,3,2,6,11,5,11,9],'B').L(-8,4,-4,-4,1.2,'B1').C(9,-7,1.2,'H')},
 wind:p=>{p.O(3,-4,3.4,1.8,'H',-2.4,1.5).L(-9,-1,3,-1,1.8,'H').O(5,5,2.6,1.6,'A',-1.6,1.9).L(-7,3,5,2.6,1.6,'A').L(-10,7,-1,7,1.4,'H')},
 tornado:p=>{for(const[x,y,w]of[[0,-8,9],[1,-4,7],[-1,0,5.4],[1,4,3.6],[0,8,2]])p.E(x,y,w,1.9,'H');for(const[x,y,w]of[[1,-6,6],[0,-2,4.6],[0,2,3.4],[1,6,2]])p.E(x,y,w,.8,'A')},
 mountain:p=>{p.P([-11,9,-3,-8,2,1,5,-4,11,9],'W').P([-5.4,-3,-3,-8,-.4,-3.4,-2,-1.6,-3.4,-3],'H').P([3.4,-1.2,5,-4,6.8,-.6,5,.6],'H')},
 rock:p=>{p.P([-8,6,-9,-1,-4,-7,4,-8,9,-1,8,6,2,9,-5,9],'W').L(-4,-6,-1,0,.9,'W3').L(-1,0,-5,5,.9,'W3').L(-1,0,6,1,.9,'W3')},
 rocks:p=>{p.P([-9,1,-7,-6,-1,-7,1,-1,-3,3],'W').P([1,-3,4,-9,9,-7,10,-2,5,1],'W').P([-5,9,-4,4,2,2,7,5,5,10],'W')},
 crack:p=>{p.P([-11,2,11,2,11,10,-11,10],'W').P([-2,2,3,2,0,5,3,7,-1,10,-3,10,-1,7,-4,5],'O1').L(-2,2,-5,-6,1.2,'A').L(2,2,4,-8,1.2,'A').L(0,1,0,-4,1.2,'A1')},
 spikes:p=>{p.P([-10,9,-7,-3,-4,9],'W').P([-5,9,0,-10,5,9],'W').P([4,9,7,-4,10,9],'W').L(-11,9,11,9,2,'W3')},
 pillarstone:p=>{p.P([-9,9,-8,-3,-4,-4,-3,9],'S').P([-2,9,-2,-9,3,-9,3,9],'S').P([5,9,5,-5,9,-3,9,9],'S').L(-11,9,11,9,1.8,'N')},
 leaf:p=>{p.P([-9,8,-8,-2,-1,-9,9,-10,8,0,1,7,-6,8],'N').L(-10,10,6,-7,1.1,'N3').L(-3,2,-4,-3,.8,'N3').L(1,-2,6,-1,.8,'N3')},
 tree:p=>{p.X(-1.8,2,3.6,8,'W').C(0,-4,6,'N').C(-5,0,4,'N').C(5,0,4,'N').C(-2,-6,1.6,'N1')},
 flower:p=>{for(let i=0;i<5;i++){const a=i*TAU/5-Math.PI/2;p.C(cos(a)*5.2,sin(a)*5.2,3.9,'P')}p.C(0,0,3,'G')},
 thorns:p=>{p.O(0,0,7,2,'N3');for(let i=0;i<8;i++){const a=i*TAU/8;p.P([cos(a-.25)*7,sin(a-.25)*7,cos(a)*11,sin(a)*11,cos(a+.25)*7,sin(a+.25)*7],'N')}},
 roots:p=>{p.X(-2,-10,4,10,'W').L(0,-1,-8,8,2.2,'W').L(0,-1,8,8,2.2,'W').L(0,0,-2,10,2,'W').L(1,2,4,10,1.6,'W').L(-4,3,-10,3,1.4,'W')},
 herb:p=>{p.L(0,10,0,-4,1.4,'N3').P([0,2,-8,0,-8,-5,-2,-3],'N').P([0,0,8,-2,8,-7,2,-5],'N').P([0,-3,-3,-8,0,-11,3,-8],'N').L(-3,10,3,10,1.6,'F')},
 flask:p=>{p.C(0,3,6.8,'H').X(-2,-9,4,7,'H').X(-3,-10,6,2,'W').E(0,4.6,5.6,4.4,'A').C(-2,3.6,1,'A1').C(2,5.6,.9,'A1')},
 vial:p=>{p.P([-3,-6,3,-6,4,7,2,10,-2,10,-4,7],'H').P([-3,0,3,0,3.4,7,1.6,9,-1.6,9,-3.4,7],'A').X(-2.6,-9,5.2,3,'W')},
 kettle:p=>{p.E(0,3,8,6.4,'K').X(-8,-3,16,2.4,'S').P([-6,-3,6,-3,5,-5,-5,-5],'A').C(-2,-7,1.4,'A1').C(3,-9,1.2,'A1').L(-6,9,-7,11,1.4,'K').L(6,9,7,11,1.4,'K')},
 bomb:p=>{p.C(-1,3,7,'K').X(2,-6,3.6,3.6,'S').L(4,-6,7,-9,1.2,'F').C(8,-10,1.8,'O1').C(-3.4,.6,1.6,'K1')},
 grenade:p=>{p.E(0,3,6,6.6,'N').X(-2.4,-7,4.8,3.6,'S').L(2,-6,7,-3,1.4,'S').O(-5,-6,2,1,'G').L(-5,3,5,3,.8,'N3').L(0,-3,0,9,.8,'N3')},
 trap:p=>{p.O(0,4,7,1.8,'S',Math.PI,TAU).O(0,4,7,1.8,'S',0,Math.PI);for(let i=0;i<6;i++){const a=Math.PI+(i+.5)*Math.PI/6;p.P([cos(a-.16)*6,4+sin(a-.16)*6,cos(a)*2.6,4+sin(a)*2.6,cos(a+.16)*6,4+sin(a+.16)*6],'S1')}p.L(-9,4,9,4,1.6,'W')},
 net:p=>{for(let i=-2;i<=2;i++)p.L(i*4,-9+abs(i),i*3,8-abs(i),.9,'F').L(-9+abs(i),i*4,9-abs(i),i*4,.9,'F');p.O(0,0,9.4,1.4,'W')},
 chain:p=>{for(const[x,y]of[[-6,6],[0,0],[6,-6]])p.O(x,y,3.2,1.8,'S')},
 bell:p=>{p.P([-7,5,-5,2,-5,-3,-2,-7,2,-7,5,-3,5,2,7,5],'G').X(-8,5,16,2,'G').C(0,8.6,1.8,'G3').O(0,-8.4,1.6,1,'G')},
 note:p=>{p.E(-4,6,3.4,2.6,'A').L(-1.2,6,-1.2,-8,1.6,'A').P([-1.6,-9,8,-6,8,-2,-1.6,-5],'A').L(7.2,-4,7.2,3,1.4,'A').E(4.8,3.6,3,2.3,'A')},
 lute:p=>{p.E(-3,4,6.2,5.6,'W').C(-3,3,2,'K').L(0,0,8,-8,2.4,'W').L(-4,5,7,-7,.7,'H').L(6,-10,10,-6,1.6,'G')},
 drum:p=>{p.P([-8,-3,8,-3,7,7,-7,7],'R').E(0,-3,8,2.8,'F').E(0,7,7,2.2,'R');for(const x of[-6,-2,2])p.L(x,-1,x+4,7,.8,'G').L(x+4,-1,x,7,.8,'G');p.L(2,-4,9,-10,1.2,'W').C(2,-4,1.4,'W')},
 horn:p=>{p.P([-9,2,-7,6,2,6,8,1,9,-8,3,-5,1,0,-4,1],'F').P([9,-8,3,-5,4,-10,8,-11],'G').L(-9,4,-6,4,2.4,'G')},
 book:p=>{p.P([-9,-7,-1,-5,0,-6,1,-5,9,-7,9,6,1,8,0,7,-1,8,-9,6],'A').P([-7.6,-6,-1,-4,0,-5,1,-4,7.6,-6,7.6,4,1,6,0,5,-1,6,-7.6,4],'F').L(0,-5,0,6,.8,'F3');for(const y of[-2,1])p.L(-6,y-.6,-2,y+.4,.7,'F3').L(2,y+.4,6,y-.6,.7,'F3')},
 scroll:p=>{p.X(-6,-7,12,14,'F').L(-7,-8,7,-8,3,'F').L(-7,8,7,8,3,'F');for(const y of[-4,-1,2])p.L(-4,y,4-(y===2?3:0),y,.8,'F3').C(3,4,1.7,'R')},
 map:p=>{p.P([-10,-6,-3.4,-9,3.4,-6,10,-9,10,6,3.4,9,-3.4,6,-10,9],'F').L(-3.4,-8,-3.4,6,.7,'F3').L(3.4,-6,3.4,8,.7,'F3').L(-7,4,-2,1,1,'R').L(-2,1,2,3,1,'R').L(5,-4,8,-1,1.2,'R').L(8,-4,5,-1,1.2,'R')},
 compass:p=>{p.C(0,0,9,'G').C(0,0,7,'F').P([-1.6,0,0,-6,1.6,0],'R').P([-1.6,0,0,6,1.6,0],'B').C(0,0,1,'K')},
 boot:p=>{p.P([-5,-9,2,-9,2,2,9,4,9,8,-6,8,-5,2],'W').X(-6,7.4,15,2.2,'K').X(-6,-10,9,2.6,'F').L(-2,-2,2,-2,.8,'G').L(-2,1,2,1,.8,'G')},
 steps:p=>{for(const[x,y]of[[-5,6],[1,0],[-3,-6],[5,-7]])p.E(x,y,2.1,3,'A').C(x,y+3.2,1.4,'A')},
 road:p=>{p.P([-9,10,-2,-9,2,-9,9,10],'W').P([-11,10,-9,10,-2,-9,-4,-9],'N').P([11,10,9,10,2,-9,4,-9],'N');for(const[y,h]of[[6,3],[1,2.4],[-3,2],[-6.4,1.4]])p.X(-.8,y,1.6,h,'G1')},
 signpost:p=>{p.X(-1.2,-9,2.4,19,'W').P([-1,-8,7,-8,10,-5.4,7,-3,-1,-3],'F').P([1,-1,-7,-1,-10,1.6,-7,4,1,4],'F')},
 milestone:p=>{p.P([-6,9,-6,-4,-3,-8,3,-8,6,-4,6,9],'S').L(-9,9,9,9,2,'N').L(-2,-3,-2,4,1.2,'S3').L(0,-3,0,4,1.2,'S3').L(2,-3,2,4,1.2,'S3')},
 key:p=>{p.O(-4,-4,4,2.4,'G').L(-1,-1,8,8,2.2,'G').L(5,5,8,2,1.8,'G').L(8,8,10,5.6,1.8,'G')},
 hourglass:p=>{p.X(-7,-10,14,2.6,'W').X(-7,7.4,14,2.6,'W').P([-5.4,-7.4,5.4,-7.4,.8,0,5.4,7.4,-5.4,7.4,-.8,0],'H').P([-3.4,-4.4,3.4,-4.4,0,0],'G').P([-4.4,7.4,4.4,7.4,0,3.4],'G')},
 clock:p=>{p.C(0,0,9.2,'G').C(0,0,7.2,'F').L(0,0,0,-5,1.4,'K').L(0,0,4,2,1.4,'K');for(let i=0;i<4;i++){const a=i*TAU/4;p.C(cos(a)*5.8,sin(a)*5.8,.8,'G3')}},
 gear:p=>{for(let i=0;i<8;i++){const a=i*TAU/8;p.L(cos(a)*5,sin(a)*5,cos(a)*9.4,sin(a)*9.4,3,'S')}p.C(0,0,6.8,'S').C(0,0,2.8,'K')},
 candle:p=>{p.X(-3,-1,6,10,'F').L(0,-1,0,-3,.9,'K').C(0,-5,2.6,'O').P([-2,-5,0,-11,2,-5],'O').C(0,-4.6,1.2,'O1').X(-6,8,12,2,'G')},
 lantern:p=>{p.O(0,-8,2,1,'S').X(-4,-7,8,2,'K').P([-5,-5,5,-5,4,6,-4,6],'G').X(-5,6,10,2.6,'K').C(0,.6,2.6,'O1').L(-5,-5,-4,6,1.1,'K').L(5,-5,4,6,1.1,'K')},
 ring:p=>{p.O(0,2,6.4,2.6,'G').P([-3,-6,3,-6,4.6,-3,0,1,-4.6,-3],'A')},
 rings:p=>{p.O(-3.6,1,5,2,'G').O(3.6,1,5,2,'S')},
 gem:p=>{p.P([-9,-3,-5,-8,5,-8,9,-3,0,9],'A').P([-4,-3,4,-3,0,8],'A1').L(-9,-3,9,-3,.8,'A3').L(-5,-8,-4,-3,.7,'A3').L(5,-8,4,-3,.7,'A3')},
 crystals:p=>{p.P([-2,9,-4,-3,0,-10,4,-3,2,9],'A').P([-9,9,-9,1,-6,-3,-3.4,9],'A').P([9,9,10,2,7,-2,3.4,9],'A').L(-1,-4,-1,6,1,'A1')},
 mask:p=>{p.P([-9,-5,0,-7,9,-5,8,2,4,6,0,3,-4,6,-8,2],'H').E(-4.2,-1.4,2.2,1.5,'K').E(4.2,-1.4,2.2,1.5,'K').L(-8,-4,-3,-5,1,'A').L(8,-4,3,-5,1,'A')},
 cloak:p=>{p.P([-3,-9,3,-9,9,9,4,7,0,10,-4,7,-9,9],'A').C(0,-6,3.6,'K').P([-4,-8,0,-11,4,-8,3,-4,0,-6,-3,-4],'A')},
 feather:p=>{p.P([-8,8,-6,-1,1,-8,9,-10,8,-2,1,5,-5,7],'A').L(-10,10,7,-8,1,'H').L(-2,2,-5,1,.7,'A3').L(2,-2,6,-1,.7,'A3')},
 wings:p=>{for(const s of[-1,1])p.P([s*1,3,s*3,-5,s*9,-9,s*10.6,-4,s*8.6,-2,s*9.6,1,s*6.6,2,s*6.4,5,s*3,5],'H');p.C(0,2,2.2,'A')},
 tent:p=>{p.P([-10,8,0,-9,10,8],'A').P([-3,8,0,-2,3,8],'K').L(0,-9,1.6,-11,1,'W').L(-10,8,10,8,1.6,'W')},
 campfire:p=>{p.L(-8,9,8,5,2.4,'W').L(-8,5,8,9,2.4,'W').C(0,1,4.6,'O').P([-4.4,0,-1,-9,1,-5,4.4,0],'O').C(0,2,2.4,'O1')},
 bed:p=>{p.X(-10,1,20,5,'W').X(-10,-5,2.4,12,'W').X(-7,-2,5,3.4,'H').X(-2,-1.4,12,4,'A').X(7.6,5,2.4,4,'W').X(-10,5,2.4,4,'W')},
 tankard:p=>{p.X(-6,-4,10,13,'W').O(5,2,3.2,1.8,'W').C(-4,-5,2.6,'H').C(0,-6,3,'H').C(3,-5,2.4,'H').L(-6,0,4,0,1,'G').L(-6,6,4,6,1,'G')},
 cup:p=>{p.P([-7,-3,7,-3,5,6,-5,6],'F').E(0,-3,7,2,'A').X(-6,6,12,2,'F3').O(-2,-8,1.6,.8,'H',1,4).O(2,-8,1.6,.8,'H',1,4)},
 bowl:p=>{p.P([-9,0,9,0,6,7,-6,7],'B').E(0,0,9,3.6,'H').C(-3,-2,2,'H').C(2,-3,2.2,'H').L(3,-3,9,-10,1.1,'W').L(5,-2,10,-8,1.1,'W')},
 bread:p=>{p.E(0,2,9.4,5.4,'G').E(0,-1,8.6,5,'G');for(const x of[-5,0,5])p.L(x-1,-4,x+1,0,1.2,'F')},
 meat:p=>{p.E(2,-1,6.6,5.4,'R').E(3,-2,3,2,'P').L(-3,3,-8,8,2.4,'F').C(-9,7,1.7,'F').C(-7.6,9.4,1.7,'F')},
 coffin:p=>{p.P([-4,-10,4,-10,7,-4,4,10,-4,10,-7,-4],'W').P([-2.6,-8,2.6,-8,5,-4,2.8,8,-2.8,8,-5,-4],'K').X(-.8,-6,1.6,8,'G').X(-2.8,-3.6,5.6,1.6,'G')},
 grave:p=>{p.P([-6,8,-6,-4,-3,-8,3,-8,6,-4,6,8],'S').X(-.9,-5,1.8,7,'S3').X(-3,-3,6,1.8,'S3').L(-9,9,9,9,2.4,'N')},
 reaper:p=>{p.L(-6,10,4,-8,1.9,'W').P([5,-9,-4,-9,-10,-3,-3,-6,3,-5],'S')},
 scales:p=>{p.L(0,-9,0,8,1.6,'G').L(-8,-6,8,-6,1.6,'G').X(-4,7,8,2.4,'G');for(const x of[-7,7])p.L(x,-6,x-2.6,1,.7,'G').L(x,-6,x+2.6,1,.7,'G').P([x-4,1,x+4,1,x+2,4,x-2,4],'G')},
 gavel:p=>{p.L(-8,8,2,-2,2.4,'W').P([-3,-4,3,-10,8,-5,2,1],'W').X(-10,8,12,2.4,'W').L(-1,-3,3,1,1,'G')},
 contract:p=>{p.P([-7,-9,4,-9,7,-6,7,9,-7,9],'F').P([4,-9,4,-6,7,-6],'F3');for(const y of[-5,-2,1])p.L(-4.6,y,y===-5?1:4,y,.8,'F3');p.C(3.6,5.6,2.6,'R').L(-5,6,-1,5,.8,'K')},
 chest:p=>{p.P([-9,-1,-8,-6,8,-6,9,-1],'W').X(-9,-1,18,9,'W').L(-9,-1,9,-1,1.6,'G').X(-1.8,-3,3.6,5,'G').L(-7,-6,-7,8,1.4,'G').L(7,-6,7,8,1.4,'G')},
 openchest:p=>{p.P([-9,-3,-8,-9,8,-9,9,-3],'W').X(-9,1,18,8,'W').E(0,0,7.6,2.8,'G').C(-3,-2,1.4,'G1').C(2,-3,1.4,'G1').L(-9,1,9,1,1.2,'G')},
 target:p=>{p.C(0,0,9.4,'H').C(0,0,7,'R').C(0,0,4.6,'H').C(0,0,2.2,'R')},
 crosshair:p=>{p.O(0,0,6.6,1.6,'A');for(let i=0;i<4;i++){const a=i*TAU/4;p.L(cos(a)*4,sin(a)*4,cos(a)*10.4,sin(a)*10.4,1.6,'A')}p.C(0,0,1.4,'R')},
 poster:p=>{p.X(-7,-10,14,20,'F').L(-4.6,-7.6,4.6,-7.6,1.6,'R').C(0,-1,3.6,'K').P([-4.6,6,-3,2,3,2,4.6,6],'K').L(-4,8,4,8,1,'F3')},
 smoke:p=>{p.C(-4,4,4.6,'H3').C(3,5,4.8,'H3').C(0,-1,5,'H').C(5,-3,3.4,'H').C(-4,-5,3,'H')},
 spiral:p=>{p.O(0,0,8.6,1.9,'A',0,4.6).O(0,0,5.4,1.7,'A',1.6,6.2).O(0,0,2.4,1.5,'A1',3.4,7.4)},
 void:p=>{p.C(0,0,9,'V').C(0,0,6.6,'V3').C(0,0,4.4,'K3').O(0,0,8,1,'V1',.4,1.8).O(0,0,8,1,'V1',3.4,4.8)},
 orb:p=>{p.C(0,0,8.4,'A').C(-2.6,-3,2.4,'A1').O(0,0,8.4,1,'A3')},
 crystalball:p=>{p.C(0,-2,7.6,'V').C(-2.4,-4.6,2,'V1').P([-6,9,-4,5,4,5,6,9],'G')},
 pillars:p=>{for(const x of[-7,0,7])p.X(x-1.8,-5,3.6,12,'H');p.P([-10,-5,0,-10,10,-5],'H').X(-10,7,20,2.4,'H')},
 shrine:p=>{p.X(-8,-5,2.6,14,'R').X(5.4,-5,2.6,14,'R').P([-11,-9,11,-9,9.4,-6,-9.4,-6],'R').X(-7,-3.4,14,1.9,'R')},
 anchor:p=>{p.O(0,-7,2,1.4,'S').L(0,-5,0,8,2,'S').L(-4,-3,4,-3,1.6,'S').O(0,1,7,2,'S',.4,2.75)},
 wheel:p=>{p.O(0,0,7.6,2.2,'W');for(let i=0;i<4;i++){const a=i*TAU/8;p.L(-cos(a)*8,-sin(a)*8,cos(a)*8,sin(a)*8,1.1,'W')}p.C(0,0,2,'G')},
 caravan:p=>{p.P([-9,-1,-7,-8,6,-8,8,-1],'F').X(-10,-1,19,5,'W').C(-5,6,3,'W').C(5,6,3,'W').C(-5,6,1,'G').C(5,6,1,'G').L(-2,-8,-3,-1,.8,'F3').L(3,-8,3,-1,.8,'F3')},
 parcel:p=>{p.P([-9,-3,0,-7,9,-3,9,6,0,10,-9,6],'W').P([-9,-3,0,-7,9,-3,0,1],'F').L(0,1,0,10,1,'W3').L(-4.6,-5,4.6,-1,1.6,'R')},
 whetstone:p=>{p.P([-9,4,5,-2,9,1,-5,8],'S').P([-6,-2,6,-9,8,-8,-4,1],'S1').C(4,-4,1.2,'O1').C(7,-3,.9,'O1').C(6,-6,.9,'O1')},
 bellows:p=>{p.P([-9,-4,2,-7,6,0,2,7,-9,4],'W').L(6,0,11,0,2.2,'S').L(-6,-4,-6,4,1,'W3').L(-2,-5,-2,5,1,'W3').L(-9,-4,-12,-6,1.6,'G')},
 rivets:p=>{p.P([-9,-9,9,-9,9,9,-9,9],'S').L(-9,0,9,0,1,'S3').L(0,-9,0,9,1,'S3');for(const x of[-5,5])for(const y of[-5,5])p.C(x,y,1.8,'O')},
 parachute:p=>{p.P([-10,-2,-7,-8,0,-10,7,-8,10,-2,5,-4,0,-2,-5,-4],'G').L(-10,-2,0,7,.7,'F').L(10,-2,0,7,.7,'F').L(0,-2,0,7,.7,'F').X(-2.4,6,4.8,4,'W')},
 mic:p=>{p.C(3,-4,4.6,'S').L(0,-1,-7,8,3,'K').L(0,-6,6,-1,.7,'S3')},
 tophat:p=>{p.X(-5,-9,10,13,'K').E(0,5,10,2.8,'K').X(-5,0,10,2.6,'R')},
 dice:p=>{p.P([-8,-3,0,-7,8,-3,8,5,0,9,-8,5],'H').L(0,1,0,9,.8,'H3').L(-8,-3,0,1,.8,'H3').L(8,-3,0,1,.8,'H3').C(0,-3,1.1,'R').C(-4,2,1,'K').C(-4,5,1,'K').C(4,3,1,'K')},
 cards:p=>{p.P([-9,-6,-2,-8,1,6,-6,8],'F').P([-2,-9,6,-8,5,7,-3,6],'F').P([1.6,-4,4,-.6,1.4,3,-.8,-1],'R')},
 lips:p=>{p.P([-9,0,-4,-4,0,-2,4,-4,9,0,4,5,0,6,-4,5],'R').L(-7,0,7,0,1,'R3').C(-2,-2,.9,'R1')},
 mouth:p=>{p.P([-3,-8,3,-8,5,-2,9,-2,3,1,3,3,8,5,2,5,0,9,-5,6,-6,-2],'T').O(7,0,3,1,'A',-1,1).O(7,0,5.4,1,'A',-1,1)},
 silence:p=>{IKM.lips(p);p.L(-7,-7,7,8,1.8,'H')},
 zzz:p=>{for(const[x,y,z,w]of[[-3,3,5,2.4],[6.4,-6.6,3,1.6]])p.L(x-z,y-z,x+z,y-z,w,'A1').L(x+z,y-z,x-z,y+z,w,'A1').L(x-z,y+z,x+z,y+z,w,'A1')},
 dream:p=>{p.C(-2,-3,5,'P').C(4,-3,4.4,'P').C(1,1,4,'P').C(-4,6,2,'P').C(-7,9,1.2,'P').P([1,-6,2.4,-3,5,-3,3,-1,4,2,1,0,-2,2,-1,-1,-3,-3,0,-3],'G1')},
 plusone:p=>{p.X(-2.2,-8,4.4,16,'N').X(-8,-2.2,16,4.4,'N')},
 bandage:p=>{p.P([-9,3,3,-9,9,-3,-3,9],'F').P([-3,-3,3,-9.4,3,-3],'F').C(0,0,3.4,'H').X(-.8,-2.4,1.6,4.8,'R').X(-2.4,-.8,4.8,1.6,'R')},
 golem:p=>{p.X(-6,-9,12,8,'S').X(-9,-1,18,8,'S').X(-7,7,5,4,'S').X(2,7,5,4,'S').X(-3.6,-6,2.4,2,'O1').X(1.4,-6,2.4,2,'O1').C(0,3,2,'A')},
 titan:p=>{p.C(0,-4,5,'T').P([-9,9,-7,1,7,1,9,9],'T').P([-5,-6,0,-11,5,-6],'G').X(-3,-4.6,1.8,1.4,'K').X(1.2,-4.6,1.8,1.4,'K').P([-3,-1,3,-1,0,5],'F')},
 king:p=>{p.C(0,1,5.4,'T').P([-6,-3,-6,-10,-3,-6,0,-11,3,-6,6,-10,6,-3],'G').P([-5,3,5,3,0,10],'F').X(-2.8,-.4,1.6,1.6,'K').X(1.2,-.4,1.6,1.6,'K')},
 hood:p=>{p.P([-10,11,-8,4,-4,2,4,2,8,4,10,11],'A').E(0,-2,7.4,7.6,'A').P([-3,-8,2,-12,4,-7],'A').E(0,-.6,4.6,5.2,'K3').X(-3,-1.6,2,1.6,'G1').X(1,-1.6,2,1.6,'G1').C(0,6,1.5,'G')},
 meditate:p=>{p.C(0,-6,3.6,'T').P([-4,4,-3,-2,3,-2,4,4],'A').P([-10,8,-4,3,4,3,10,8,4,9,-4,9],'A').L(-3,0,-8,5,1.6,'T').L(3,0,8,5,1.6,'T')},
 runner:p=>{p.C(4,-8,2.6,'T').P([-1,-5,4,-5,3,2,-2,2],'A').L(3,-4,8,-1,1.8,'T').L(-1,-4,-6,-1,1.8,'T').L(1,2,6,8,2,'K').L(-1,2,-7,7,2,'K')},
 grapes:p=>{for(const[x,y]of[[-4,-2],[0,-2],[4,-2],[-2,2],[2,2],[0,6]])p.C(x,y,2.6,'V');p.L(0,-4,1,-9,1.4,'W').P([1,-8,7,-10,6,-5],'N')},
 rabbit:p=>{p.E(-3,-7,1.8,4.6,'H').E(3,-7,1.8,4.6,'H').C(0,2,6.4,'H').X(-3.4,0,1.8,1.8,'R').X(1.6,0,1.8,1.8,'R').C(0,4,1.1,'P')},
 mule:p=>{p.P([-5,-4,-5,-11,-2,-6,0,-6,2,-11,3,-5,9,3,9,7,5,8,0,4,-1,10,-10,10,-8,1],'W').P([5,1,9,3,9,7,5,8,3,5],'F').X(0,-3,2,2,'K').C(7.4,4.6,.8,'K').P([-5,-4,-8,1,-10,8,-6,3],'K').L(-3,4,4,-1,1.1,'R')},
 fish:p=>{p.P([-9,0,-3,-5,4,-4,9,-7,8,0,9,7,4,4,-3,5],'B').C(-5,-1,1.1,'K').L(-1,-3,-1,3,.8,'B3')},
 frog:p=>{p.E(0,3,8,5.6,'N').C(-4.4,-4,2.8,'N').C(4.4,-4,2.8,'N').C(-4.4,-4,1.2,'K').C(4.4,-4,1.2,'K').L(-4,4,4,4,1,'N3')},
 ingot:p=>{p.P([-9,5,-6,-2,6,-2,9,5],'G').P([-6,-2,-4,-5,8,-5,6,-2],'G1').P([6,-2,8,-5,10,2,9,5],'G3')},
 vault:p=>{p.X(-9,-9,18,18,'S').C(0,0,5.6,'S3').C(0,0,3.8,'S');for(let i=0;i<4;i++){const a=i*TAU/4+.78;p.L(0,0,cos(a)*5,sin(a)*5,1.2,'G')}p.C(0,0,1.4,'G')},
 pick:p=>{p.L(-7,9,3,-4,2.2,'W').P([-7,-6,0,-10,6,-8,10,-1,5,-4,1,-6,-3,-6],'S')},
 broken:p=>{p.P([-9,-8,2,-8,-1,-2,3,1,-2,8,-9,6],'S').P([4,-8,9,-7,9,5,2,9,5,1,2,-2],'S')},
 chevrons:p=>{for(const y of[-6,0,6])p.P([-8,y+3,0,y-4,8,y+3,8,y+5.4,0,y-1,-8,y+5.4],'A')},
 slash:p=>{p.P([-10,7,-2,-3,9,-10,3,0,-5,7],'A').P([-6,5,0,-2,7,-8,2,0],'A1')},
 slashes:p=>{for(const[x,y]of[[-3,-4],[1,0],[5,4]])p.P([x-9,y+6,x-1,y-2,x+6,y-7,x+1,y,x-6,y+5],'A')},
 ripple:p=>{for(const r of[3,6,9])p.O(0,0,r,1.3,r===6?'A1':'A')},
 mirror:p=>{p.E(0,-3,6.6,7.4,'G').E(0,-3,4.8,5.6,'C').L(-2,-1,1,-6,1.1,'H1').L(0,4,0,10,2.4,'G')},
};

/* ---------- from the name to the picture ---------- the first words that fit make the main motif, the next one stands beside it */
const IKWORD=[
 ['blood ?moon','bloodmoon'],['smoke bomb','smoke'],['time bomb','bomb'],['bat swarm','bat'],['snake oil|serpent|viper','snake'],['night of falling|starfall|falling star|meteor shower','comet'],['meteor','meteor'],['comet|supernova','comet'],['north star|pole star|fixed star|true north','polestar'],['zodiac|constellation|star sign|star map|star binding|milky|star survey','constellation'],['eclipse|penumbra|umbra','eclipse'],['tenth sun|sunburst|sun\\b|dawn|radiance|flare|early morning','sun'],['moonless','hood'],['full|lunar|moonbeam|moonfall|moonlight|moonlit|moon','moon'],['starlight|twin stars|stars\\b|celestial|astro','stars'],['star','star'],
 ['dragon jump|dragoon','lance'],['here be dragons|dragon|wyrm','dragon'],['wolf|lycan|howl|alpha|pack howl|pack\\b|feral|fetch','wolf'],['hawk|eagle|talon|roadrunner','hawk'],['lion','lion'],['bear|beast wall|king of beasts|bestiary','bear'],['flock|shepherd|sheep','bell'],['mule|stampede|trample|mounted','mule'],['beast|tame|tamer|treats|wilds?\\b|prey','paw'],['spirit|phantom|phantasm|ghost|soul|shaman','spirit'],['reaper|reaping','reaper'],['death|plague|deadly|skull','skull'],['bat\\b','bat'],
 ['ancient wakes|coffin|nest rest','coffin'],['last verse|last rite|journey.s end|grave','grave'],['vampir|bite|feast$|monarch.s feast|crimson feast','fangs'],['blood|crimson|sanguine|red mist|drain|siphon','blood'],
 ['black market|contraband|smuggler','parcel'],['caravan|silk road|trade','caravan'],['delivery|express|parcel|paid|order','parcel'],['chain','chain'],['net\\b|specimen','net'],['trap|snare','trap'],['spike|thorn','thorns'],
 ['jackpot|lucky|fate|gamble|fortune','dice'],['wanted|bounty','poster'],['contract|vow|oath|merger|audit|loan|bargain|deal|takeover|usury|patronage|patron','contract'],['vault','vault'],['parachute','parachute'],['treasure|prize|relic|haul|dig site|swindle|charlatan','chest'],['ingot|gold rush|strike gold','ingot'],['coin|gold|money|dividend|interest|invest|toll road|tithe|alms|bribe|bonus|baron|magnate|merchant|market|sale|counter|shop|haggle|pickpocket|charity|almoner|golden','coins'],
 ['grenade|volatile','grenade'],['bomb|bombardment|artillery','bomb'],['cannon|broadside|siege round|barrage$|citadel','cannon'],['powder|cartridge|round$|round\\b|shell volley|ammo|bullet','bullet'],['desperado|fan the hammer|quick draw|fast hand|gunslinger|trigger|headshot','gun'],['snipe|rail|long shot|marksman|dead eye|big game|trophy|apex|covering fire|suppressing|overwatch|dug-in|cryo','rifle'],['reload|twin barrel|salvo','bullets'],
 ['arrow rain|hundred arrows|thousand arrows|volley|storm of arrows|arrow storm|fletching','arrows'],['bowyer|archer|serpent bow|\\bbow\\b|steady draw|silent aim','bow'],['arrow','arrow'],['aimed|mark\\b|marked|true shot|sentinel|pinning|crosshair','crosshair'],['target|hunt','target'],
 ['gavel|judg|verdict|inquisition','gavel'],['scale and legend|weigh|appraise|balance','scales'],['temper|quench|forge|forgemaster|artificer|masterwork|smith','anvil'],['anvil','anvil'],['whetstone','whetstone'],['bellows','bellows'],['rivet','rivets'],['hammer|slam|bash|crash','hammer'],['ore|mines|vein|dig','pick'],['gear|clockwork|clockmaker|overclock|sabot|overdrive','gear'],
 ['yesterday|hour of glass|borrowed time|hourglass|age drain|patien|eons|eternity|lord of time|slow field|ages?\\b|ageless','hourglass'],['time|clock|hour|second hand|minute|tempo|delay|rewind|eras|stop$|stop\\b|dial|tomorrow','clock'],
 ['crystal ball|oracle|prophe|seer|vision|foresight|divination','crystalball'],['eye|gaze|watch|vigil|watcher|scout|recon|observatory|sense','eye'],['black hole|gravity|void|abyss','void'],['mirage|mirror|same minute|twice|echo|recollection|dual','mirror'],['mask|masquerade|feint|trickster','mask'],['shadow|unseen|vanish|hidden|night stride|stalker|lurker|ambush|thief|theft|heist|steal|snatch|mug|sneak','hood'],['veil|cloak|shroud|night','cloak'],
 ['smoke|mist|miasma|gas|cloud|fog','smoke'],['thunderhead|storm|tempest','storm'],['thunder|lightning|bolt','bolt'],['tornado|cyclone|sandstorm|dune','tornado'],['gale|wind|razor|breath|aria','wind'],['blizzard|snow|frost nova|absolute zero|winter|cold','snowflake'],['ice|frost|glacier|icicle','icicle'],['firestorm|fireball','fireball'],['through fire|fire|flame|inferno|burn|kindle|votive','flame'],['rain|weather|monsoon','rain'],['tide|tidal|riptide|wave|sea|corsair|swell','wave'],
 ['mountain|peak|ridge|highland|volcano','mountain'],['avalanche|landslide|rockfall|boulder|rubble','rocks'],['quake|tremor|fault|aftershock|sinkhole|crack\\b|terrain|earthen|earth\\b|land\\b|ground\\b','crack'],['golem|colossus','golem'],['titan','titan'],['stone circle|standing stones|ley|monolith','pillarstone'],['philosopher|gem\\b|jewel|shard','gem'],['crystal|prism','crystals'],['stone|rock|heavy|weight','rock'],['mud|mire|swamp|bog','frog'],
 ['root','roots'],['tree|grove|druid|wood','tree'],['bloom|flower|garden','flower'],['herb|remedy|nature|forage|leaf|gaia|harvest','herb'],['grape|wine|ferment','grapes'],
 ['potion|elixir|flask|alchem|transmut|quicksilver|distill|panacea|tonic|steep','flask'],['vial|toxic|venom|acid|poison|bitter|medicine|draught','vial'],['brew|stew|mix\\b','kettle'],['tea\\b|cup\\b','cup'],['rice|meal|bowl','bowl'],['bread','bread'],['feast|meat','meat'],['tankard|ale\\b','tankard'],
 ['triage|hospital|dressing|house call|cure$|curaga|bandage|mend','bandage'],['resurrect|raise|revive|wings|angel|hover','wings'],['saint|heaven|divine|miracle|halo|seraph|radiant','halo'],['love|heart|valour','heart'],['heal|regen|overheal','plusone'],
 ['bell|vesper|toll\\b|ringer','bell'],['shrine|sanct|abbey|temple|votary','shrine'],['pillar|corners|bastion of','pillars'],['prayer|pray|psalm|penance|penitent|confession|mercy|blessing|grace|pilgrim|palmer|sacred|hallowed|anchorite|abbot','hands'],['holy|smite|cross|crusade|exorc|templar|purif|sermon|gospel|light','cross'],
 ['meditat|mantra|calm|mind|focus|trance|chakra|still','meditate'],['silence|quiet|hush','silence'],['sleep|lull|soothing|nocturne','zzz'],['dream','dream'],['lullaby|rest\\b|sojourn|bed','bed'],['tent|camp','tent'],['campfire|hearth','campfire'],
 ['cry|shout|roar|call\\b|taunt|voice|silver tongue|sweet talk','mouth'],['lips','lips'],['finale|showtime|gala|ringmaster|encore','tophat'],['recital|sermon','mic'],['horn|herald|rally|anthem','horn'],['drum|beat|war chant|march','drum'],['lute|serenade|virtuoso|bard|cantor','lute'],['song|melody|hymn|chant|ballad|rhythm|choir|chorus|tune|note|crescendo|accelerando|dissonance|dance of','note'],
 ['atlas|map|world|survey|expedition|navigator|contour|bearings|route|lay of|pin on','map'],['compass|wayfinder|pathfinder|direction','compass'],['book|lore|study|archive|tale|histor|scholar|saga|legend','book'],['scroll|rite|poster','scroll'],['signpost|shortcut|false trail|short route','signpost'],['milestone|long way','milestone'],['road|highway','road'],['boots?\\b|kick|walk|step|barefoot|tread','boot'],['trail|path|stride|track|trek|wander|drifter|wayfar|travel|quest|mission','steps'],['run|rush|haste|swift|charge|dash|tumble|quick|rapid|intercept|running','runner'],['key\\b|lock','key'],['lantern|lamp','lantern'],['candle','candle'],
 ['shield breaker|breaker|sunder|shatter|armor piercer|broken','broken'],['rampart|wall|border','wall'],['tower|fortress|bunker|citadel|fortif|keep\\b|empire','tower'],['gate','gate'],['shield|guard|aegis|bulwark|protect|ward|barrier|escort|sentry|parry|defen|hold the line|no one passes|bastion','shield'],['helm|vanguard|knight|army|marshal','helm'],['crown|sovereign|emperor|monarch|royal|conquest','crown'],['king|lord|prince|court|count\\b|archon','king'],['banner|flag|frontier|pioneer|conquer|warlord','banner'],
 ['twin|knives|daggers|dance of knives|thousand cuts','daggers'],['backstab|dagger|knife|lunge|nail','dagger'],['cleave|axe|rampage|berserk|reckless','axe'],['spear|pike|thrust|pierce|lance','spear'],['whip|lash','whip'],['iaido?|sword saint|single stroke|blade|sword|saber|riposte|onslaught','sword'],['greatsword|colossal','greatsword'],['slash|cut|swing|strike|blow','slash'],['fist|knuckle|flurry|punch|unbreakable','fist'],['palm|touch','palm'],
 ['rune','rune'],['ring\\b|bond|link|bind|pact|marriage','rings'],['staff','staff'],['cast|spell|magic|arcane|mystic|hex|curse|charm|enchant','wand'],['nova|burst|convergence|surge|pulse|ultima|weave|flux','orb'],['card|tarot|cartomancy','cards'],['feather','feather'],['anchor','anchor'],['wheel|turning','wheel'],['cup|empty','cup'],['skin|hide','golem'],['stance|rooted','roots'],['spark','fireball'],['jump|leap|dive','wings'],['weather','leaf'],['ripple|resonance|swamp','ripple']];
const IKRE=IKWORD.map(([r,m])=>[new RegExp('(?:^|[^a-z])(?:'+r+')','i'),m]);
/* with no word that fits: its weapon or its element, then what it does */
const IKEL={sword:'sword',axe:'axe',spear:'spear',dagger:'dagger',bow:'arrow',gun:'bullet',whip:'whip',fist:'fist',hammer:'hammer',staff:'staff',coin:'coin',fire:'flame',ice:'snowflake',wind:'wind',thunder:'bolt',water:'wave',earth:'rock',light:'halo',dark:'void',arcane:'orb',weapon:'slash',best:'orb'},IKSH={heal:'heart',buff:'chevrons',spot:'crosshair',nova:'orb',field:'ripple',dash:'runner',blink:'spirit',leap:'boot',flurry:'slashes',barrage:'arrows',chain:'chain',line:'lance',arc:'slash',fan:'feather',bolt:'comet'};
const IKSECOND=[[/heals|restores|HP/i,'heart'],[/shield|absorb|less damage/i,'shield'],[/burn/i,'flame'],[/freeze|slow/i,'snowflake'],[/poison|toxic/i,'drop'],[/stun|shock/i,'bolt'],[/sleep/i,'zzz'],[/bleed|drain/i,'blood'],[/critical/i,'target'],[/faster|haste/i,'runner'],[/damage \+/i,'sword'],[/cooldown/i,'clock'],[/Lumens/i,'coin'],[/pull/i,'spiral'],[/blind/i,'eye'],[/pierc/i,'spear'],[/chain|jump/i,'chain']];
/* near things: when a pair of motifs is taken already, the next in the row steps in, so that no two skills share one */
const IKNEAR=['shield tower wall helm gate','coins coin bag ingot chest openchest vault','clock hourglass gear wheel','hands cross halo candle pillars shrine','blood fangs lips heart','moon fullmoon bloodmoon eclipse','sun halo star','star stars polestar constellation comet meteor','arrow arrows quiver bow feather','bullet bullets gun rifle crosshair','bolt storm rain','flask vial kettle grapes cup','plusone bandage heart herb','note lute drum horn bell mic tophat','eye crystalball lantern mirror','hood cloak mask spirit cards','crack rock rocks mountain spikes','hammer anvil whetstone bellows rivets','map compass signpost milestone road','steps boot runner','book scroll contract key','wolf paw claw bear lion','slash slashes sword greatsword','dagger daggers claw','axe reaper greatsword','orb wand staff rune spiral','smoke cloud ripple void','leaf herb tree flower thorns roots','wave anchor fish drop','flame fireball campfire candle','snowflake icicle crystals','snake spider bat','king crown banner helm','dice cards tophat','skull grave coffin reaper','wings feather bird','bed tent zzz campfire dream','bread meat bowl tankard','meditate spiral ripple','wind tornado feather leaf','spear lance pick','chevrons banner fist','caravan parcel wheel mule','rings chain ring','fist palm claw','golem titan rock','target crosshair poster','gem crystals ring','tornado spiral wind','bomb grenade cannon','mouth horn drum','trap net chain spikes','rain cloud leaf','silence mask bell','contract scroll scales gavel','rabbit clock dice'].map(q=>q.split(' ')),ikNear=m=>[...new Set([m,...IKNEAR.filter(q=>q[0]===m).flat(),...IKNEAR.filter(q=>q.includes(m)).flat()])];
/* what a skill could show: from its name, else from its weapon or element; then what stands beside it */
const ikWant=s=>{const n=(s.name||'')+'',l=[];for(const[r,m]of IKRE)if(r.test(n)&&!l.includes(m))l.push(m);if(!l.length)l.push(IKEL[s.el]||'orb');const x=IKSECOND.filter(([r])=>r.test(s.text||'')).map(q=>q[1]);return[l[0],[...l.slice(1),...x,IKSH[s.shape]==='chevrons'?'banner':IKSH[s.shape]||'orb',IKEL[s.el]||'orb','star','rune','gem','spiral','ring','key','leaf','feather']]};
let ikPairs=null;const ikMotifs=s=>{if(!s.id||!SKILLS[s.id]||SKILLS[s.id].name!==s.name&&!/^fz/.test(s.id)&&!SKILLS[s.id]){const[a,l]=ikWant(s);return[a,l.find(q=>q!==a)]}if(!ikPairs){ikPairs={};const taken=new Set(),many={};for(const q of Object.values(SKILLS)){if(/^fz/.test(q.id))continue;const[a,l]=ikWant(q),A=ikNear(a);let got=null;
  /* the first words count most: its own motif while that is not on too many pictures yet, then a near one */
  for(const top of[7,12,98,99]){for(const m of A.slice(0,top>90?99:4)){const same=m+q.shape+q.el;if((many[m]||0)>=top||top<99&&taken.has(same))continue;const o=l.find(z=>z!==m&&!taken.has(m+z)&&!taken.has(z+m));if(o){got=[m,o];break}}if(got)break}
  got||=[a,l.find(z=>z!==a)];taken.add(got.join(''));taken.add(got[0]+q.shape+q.el);got.push(many[got[0]]||0);many[got[0]]=got[2]+1;ikPairs[q.id]=got}}return ikPairs[s.id]||(([a,l])=>[a,l.find(q=>q!==a)])(ikWant(s))};
/* every class has a ground colour of its own. Skills that take the weapon in hand are drawn in it, so a picture never changes */
let ikOwn=null;const ikHue=s=>{if(!ikOwn){ikOwn={};const put=(l,h)=>{for(const i of l||[])ikOwn[i]??=h};CKEYS.forEach((k,i)=>{const h=i/CKEYS.length*360;put(CLASSES[k].skills,h);put(PHPATH[k],h)})}const n=hashStr(s.id||s.name||'');return ikOwn[s.id]===undefined?n%360:(ikOwn[s.id]+n%45+338)%360},ikHsl=(h,q,l)=>{const f=n=>{const k=(n+h/30)%12;return round((l-q*min(l,1-l)*max(-1,min(k-3,9-k,1)))*255)};return'#'+[f(0),f(8),f(4)].map(v=>v.toString(16).padStart(2,'0')).join('')},
 ikCols=s=>s.el==='weapon'||s.el==='best'?(h=>[ikHsl(h,.9,.92),ikHsl(h,.75,.66),ikHsl(h,.6,.3)])(ikHue(s)):skCols(s);

/* ---------- putting it together ---------- */
const ikHex=h=>{const n=parseInt(String(h).slice(1,7),16);return[n>>16,n>>8&255,n&255]},ikMix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
/* light from above left: the edge toward it is lighter, the one away from it darker. Then an outline */
const ikLay=(D,L,pal,line)=>{const N=IKN,at=(x,y)=>x<0||y<0||x>=N||y>=N?0:L[y*N+x];
  if(line)for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(!at(x,y)&&(at(x-1,y)||at(x+1,y)||at(x,y-1)||at(x,y+1)))D[y*N+x]=line;
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const v=at(x,y);if(!v)continue;const f=v>>2;let t=v&3;if(!t){const same=(a,b)=>at(a,b)>>2===f;t=!same(x-1,y)&&!same(x,y-1)||!same(x,y-1)&&same(x,y+1)?1:!same(x+1,y)||!same(x,y+1)?3:2}D[y*N+x]=pal[f][t-1]}};
const ikPal=c=>{const A=[ikMix(ikHex(c[0]),ikHex(c[1]),.3),ikHex(c[1]),ikHex(c[2])];return[null,A,...Object.values(IKC).map(q=>q.map(ikHex))]};
const IKFRAME=['#8d86a8','#6fbf62','#4f9ae8','#a06ae8','#ff9a3c','#ffd84a'];
const IKBACK={ // what moves around the motif: p draws in the element's colours, then where the motif stands [scale, turn, x, y]
 bolt:p=>{for(const[a,w]of[[-3,1.6],[0,2.6],[3.4,1.4]])p.L(-11,10+a,0,-1+a,w,'A3');return[[.86,0,1.4,-1.4]]},
 fan:()=>[[.54,-.6,-6.4,1.6],[.54,.6,6.4,1.6],[.64,0,0,-2.2]],line:p=>{p.L(-12,12,12,-12,6,'A3').L(-12,12,12,-12,2,'A2');return[[.82,0,0,0]]},
 spot:p=>{p.E(0,8,10,3,'A3').E(0,8,6.6,1.7,'A2');return[[.8,0,0,-1.6]]},field:p=>{p.E(0,6,11.4,5,'A3').E(-3,6.6,4,1.5,'A2').E(5,4.6,3,1.1,'A2');return[[.56,0,-5,1],[.56,0,5,.4],[.62,0,0,-4]]},
 nova:p=>{for(let i=0;i<10;i++){const a=i*TAU/10+.2;p.P([cos(a-.12)*4,sin(a-.12)*4,cos(a)*(i%2?11:13.4),sin(a)*(i%2?11:13.4),cos(a+.12)*4,sin(a+.12)*4],i%2?'A3':'A2')}return[[.76,0,0,0]]},
 arc:p=>{p.O(-2,2,10.6,3,'A3',-1.9,.7).O(-2,2,11.2,1.2,'A2',-1.7,.5);return[[.8,0,-.8,.8]]},dash:p=>{for(const[y,x]of[[-6,-2],[-1,-5],[4,-1],[8,-6]])p.L(-12,y,x,y,1.5,'A2');return[[.84,0,2,0]]},
 blink:p=>{p.O(0,0,10,1.4,'A3',0,2).O(0,0,10,1.4,'A2',3.1,5.2);return[[.8,0,1.6,0,1]]},leap:p=>{p.O(0,8,10,1.5,'A2',Math.PI,TAU).E(8,9,4,1.6,'A3');return[[.8,0,0,-1.4]]},
 flurry:p=>{for(const o of[-6,0,6])p.P([-12,8+o,2,-2+o,12,-9+o,4,1+o],'A3');return[[.8,0,0,0]]},barrage:()=>[[.48,0,-5.6,-5],[.48,0,5.4,-6],[.48,0,-5,5.6],[.56,0,4.6,4]],
 chain:p=>{p.L(-7,-6,6,-1,1.6,'A2').L(6,-1,-5,7,1.6,'A2');return[[.5,0,-6.4,-5.4],[.56,0,5.4,-.6],[.5,0,-5,6.4]]},heal:p=>{p.C(0,0,10.4,'A3').O(0,0,10.4,1,'A2');return[[.8,0,0,0]]},
 buff:p=>{for(const x of[-9.4,9.4])for(const y of[-4,3])p.P([x-2.2,y+2,x,y-1,x+2.2,y+2,x+2.2,y+3.8,x,y+.8,x-2.2,y+3.8],'A2');return[[.82,0,0,0]]}};
/* dark things need a lighter ground */
const IKDIM=new Set(['bat','spider','bomb','kettle','cannon','tophat','reaper','coffin']);
const ikPaint=(s,o={})=>{const N=IKN,c=ikCols(s),pal=ikPal(c),seed=hashStr(s.id||s.name||''),R=i=>H(seed%99991,i,3001),D=Array(N*N).fill(null),[m1,m2,nth=0]=o.m||ikMotifs(s),dark=ikMix(ikHex(c[2]),[20,14,42],.62),own=ikHex(ikHsl(ikHue(s),.5,.3)),mid=ikMix(ikMix(ikHex(c[2]),own,.45),[30,22,60],.1+R(9)*.2);
  if(IKDIM.has(m1))for(const g of[dark,mid])ikMix(g,ikHex(c[1]),.42).forEach((v,i)=>g[i]=v);
  /* the ground: the element's colour in the dark, lit in one of five ways */
  const how=floor(R(1)*5),ox=R(2)*8-4,oy=R(3)*8-4,turn=R(4)*TAU;for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x-11.5,v=y-11.5,d=hypot(u-ox,v-oy);let t=how===0?1-d/17:how===1?.5+(u*cos(turn)+v*sin(turn))/26:how===2?.62-(floor((atan2(v,u)+turn)/TAU*12+12)%2)*.3-d/60:how===3?(v>3?.25:.72-abs(v)/40):(floor(d/4)%2?.62:.34);t=clamp(round((t+((x+y)&1)*.05)*5)/5,0,1);D[y*N+x]=ikMix(dark,mid,t)}
  const line=[24,16,40],B=new Uint8Array(N*N),places=(IKBACK[s.shape]||IKBACK.nova)(ikPen(B));ikLay(D,B,pal,null);
  const draw=(m,q,r,x,y,out,dim)=>{const L=new Uint8Array(N*N);IKM[m](ikPen(L,q*(.98-(nth>>1)%3*.05),r,x,y,m===m1&&nth%2&&m!=='zzz'?-1:1));if(dim)for(let i=0;i<L.length;i++)if(L[i])L[i]=IKF.indexOf('A')*4+3;ikLay(D,L,pal,out?line:null)};
  for(const[q,r,x,y,ghost]of places){if(ghost)draw(m1,q,r,x-5,y+1,false,true);draw(m1,q,r,x,y,true)}
  /* the second motif stands small in a corner, where the movement leaves room */
  if(m2&&places.length===1&&IKM[m2]){const z=.44,a=R(5)<.5?1:-1;draw(m2,z,0,a*6.4,6.2,true)}
  if(s.shape==='heal'){const L=new Uint8Array(N*N);ikPen(L,.34,0,-7.4,-7).X(-2.6,-9,5.2,18,'N').X(-9,-2.6,18,5.2,'N');ikLay(D,L,pal,line)}
  /* sparks, each in its own place */
  for(let i=0;i<2+floor(R(6)*3);i++){const x=2+floor(R(20+i)*20),y=2+floor(R(30+i)*20);if(!B[y*N+x])D[y*N+x]=ikMix(ikHex(c[0]),[255,255,255],.4)}
  /* the frame tells the rarity; ultimates have corners of gold, what has evolved a bright rim */
  const f=ikHex(IKFRAME[s.rar||0]),g=[255,216,74],e=s.ev||o.ev;for(let i=0;i<N;i++)for(const[x,y,l]of[[i,0,1],[0,i,1],[i,N-1,0],[N-1,i,0]])D[y*N+x]=l?f:ikMix(f,[20,12,36],.42);
  if(s.ult)for(const[a,b]of[[0,0],[N-1,0],[0,N-1],[N-1,N-1]])for(let i=0;i<5;i++)for(let j=0;j<5-i;j++)if(i+j<4)D[(b?b-j:j)*N+(a?a-i:i)]=i+j<1?null:i+j<3?g:ikMix(g,[90,40,10],.5);
  if(e)for(let i=2;i<N-2;i+=1)for(const[x,y]of[[i,1],[1,i],[i,N-2],[N-2,i]])D[y*N+x]=i%4===0?[255,255,255]:ikMix(f,[255,255,255],.6);
  for(const[x,y]of[[0,0],[N-1,0],[0,N-1],[N-1,N-1]])D[y*N+x]=null;return D};
const ikCanvas=D=>{const c=document.createElement('canvas');c.width=c.height=IKN;const g=c.getContext('2d'),I=g.createImageData(IKN,IKN);D.forEach((q,i)=>{if(q){I.data[i*4]=q[0];I.data[i*4+1]=q[1];I.data[i*4+2]=q[2];I.data[i*4+3]=255}});g.putImageData(I,0,0);return c};
const IKMEM=new Map();
/* a joined skill shows the motifs of the two it was made from */
const ikJoined=s=>{const q=/^fz(\d+)$/.exec(s.id||''),f=q&&G.fused.find(z=>z.k===+q[1]);return f&&SKILLS[f.a]&&SKILLS[f.b]?[ikMotifs(SKILLS[f.a])[0],ikMotifs(SKILLS[f.b])[0]]:null};
const ikPic=s=>{const k=(s.id||'')+'|'+(s.name||'')+'|'+s.shape+'|'+s.el;let c=IKMEM.get(k);if(!c){const m=ikJoined(s);c=ikCanvas(ikPaint(s,{m:m||undefined,ev:!!(s.id&&G.evo[s.id])}));if(IKMEM.size>1400)IKMEM.clear();IKMEM.set(k,c)}return c};
const ikIcon=(s,px)=>{const c=document.createElement('canvas');c.width=c.height=IKN;c.className='ik';c.getContext('2d').drawImage(ikPic(s),0,0);c.style.width=c.style.height=px+'px';return c};

/* ---------- things ---------- the same pen for goods, books and materials: no ground, only the thing and its outline */
const ikThing=(c,f,line=true)=>{const D=Array(IKN*IKN).fill(null),L=new Uint8Array(IKN*IKN);f(ikPen(L));ikLay(D,L,ikPal(c),line?[36,26,54]:null);return D};
const IKGOOD={
 antidote:[['#e2ffd0','#7ccf5a','#2f7a44'],p=>{IKM.flask(p);p.L(-3,6,3,3,1.6,'H').C(3,3,1.2,'H')}],
 bread:[['#fff3b8','#f3bc40','#9c6420'],p=>{p.E(1,3,9.6,5.6,'W').E(0,0,9.4,5.8,'G');for(const x of[-5,0,5])p.L(x-1.6,-3.6,x+1.4,.6,1.5,'F');p.E(0,8.4,9,1.6,'F2')}],
 red:[['#ffd0c4','#ea4a40','#8a1c30'],p=>{p.C(0,3,7,'H').X(-2,-7,4,5,'H').X(-3,-10,6,3.4,'W').E(0,4,5.8,5,'A').C(-2.4,2,1.3,'H1').C(0,-3,1.2,'G').L(-2,-3.4,2,-3.4,1,'G')}],
 blue:[['#d4ecff','#4a94ee','#1f4596'],p=>{p.P([-3,-6,3,-6,7,6,4,10,-4,10,-7,6],'H').X(-3,-10,6,4,'W').P([-3.6,0,3.6,0,5.4,6,3.4,8.6,-3.4,8.6,-5.4,6],'A').L(-2.6,2,-3.6,5.6,1.3,'H1').L(-3,-5,3,-5,1,'G')}],
 ember:[['#fff2a4','#ff9c30','#ca3d1c'],p=>{p.P([-6,-3,-3,-6,3,-6,6,-3,6,8,4,10,-4,10,-6,8],'H').X(-3.4,-10,6.8,4,'W').X(-4.6,-1.6,9.2,10,'K').C(0,5,3.4,'A').P([-3,4,0,-2.6,3,4],'A').C(0,6,1.6,'A1')}],
 oil:[['#fff3b8','#f3bc40','#9c6420'],p=>{p.E(-1,3,8,5,'G').P([5,2,11,-4,11,-1,6,6],'G').O(-9,2,2.4,1.5,'G').X(-4,-3.4,6,3,'G').C(-1,-5,1.6,'G').X(-6,7,10,2.6,'G').C(11,-7,1.8,'O').P([9.4,-7,11,-11,12.4,-7],'O')}],
 ink:[['#e6d0ff','#9d6de4','#4f2e94'],p=>{p.L(1,2,8,-8,1,'H').P([2,-2,5,-10,10,-11,9,-6,5,-1],'H').P([-8,3,-6,0,4,0,6,3,5,9,-7,9],'A').X(-4.6,-3,7,3.4,'K').C(-1,5,1.8,'A1').L(-1,3.6,-1,6.4,.8,'H1')}],
 delve:[['#eaf6ff','#b9cfe0','#6f86a3'],p=>{p.P([-9,-7,-4,-9,1,-7,4,-8,9,-6,7,-2,10,1,8,8,2,9,-2,7,-9,9,-8,3,-10,0],'F').P([-4,6,-4,-1,-2,-4,2,-4,4,-1,4,6],'R').P([-2.4,6,-2.4,0,-1,-2,1,-2,2.4,0,2.4,6],'B')}],
 map:[['#fffaea','#efdcb2','#a98a5c'],p=>{p.P([-9,-7,-4,-9,1,-7,4,-8,9,-6,7,-2,10,1,8,8,2,9,-2,7,-9,9,-8,3,-10,0],'F').L(-6,5,-3,2,1,'R').L(-1,1,2,3,1,'R').L(3,0,6,-3,1.4,'R').L(6,0,3,-3,1.4,'R').P([-6,-3,-4,-6,-2,-3],'W').E(-1,6,2,.8,'B')}],
 tele:[['#cdf6ff','#4cc4e8','#1c6a96'],p=>{p.X(-6,-7,12,14,'F').L(-7.4,-8,7.4,-8,3,'F').L(-7.4,8,7.4,8,3,'F').O(0,0,4,1.7,'A').C(0,0,1.5,'A1').L(0,-6,0,-4.6,1,'A').L(0,4.6,0,6,1,'A').L(-5.6,0,-4.6,0,1,'A').L(4.6,0,5.6,0,1,'A')}],
 charm:[['#fff3b8','#f3bc40','#9c6420'],p=>{p.O(0,-7,2.8,1.2,'R').L(0,-5,0,-2,1.6,'R').P([-7,6,-5,3,-4.4,-1,0,-4,4.4,-1,5,3,7,6],'G').X(-7.6,5.4,15.2,2,'G').C(0,8.6,1.6,'G3').L(-2.4,0,-3,4,1,'G1').L(6,-6,9,2,1,'R').L(-6,-6,-9,2,1,'R')}]};
/* a crafting material looks like what it is */
const IKMATS={
 webs:p=>{p.X(-6,-9,12,2.8,'W').X(-6,6.4,12,2.8,'W').E(0,0,6.6,7,'S');for(const y of[-4,-1.4,1.2,3.8])p.L(-5.4,y+1,5.4,y-1,.7,'S3');p.L(5,3,10,9,.9,'S1')},
 maze:p=>{p.P([-9,8,-3,9,4,4,8,-3,7,-11,3,-4,-2,0,-8,1],'F').L(-7,2,-6,8,1,'F3').L(-3,1,-1,7,1,'F3').L(1,-1,4,3,1,'F3').P([-10,8,-9,1,-6,2,-7,9],'G')},
 rocks:p=>{p.C(-3.6,-2,5.4,'W').C(3.8,-2,5.4,'W').P([-8.4,.4,8.6,.4,0,10],'W').L(-3,-5,0,0,1.4,'O1').L(0,0,-2,5,1.4,'O1').L(0,0,4,-3,1.2,'O')},
 bones:p=>{p.P([-9,2,-5,-3,8,-5,10,1,5,7,-8,8],'S').L(-6,3,4,1,1,'S3').C(-4,-6,2,'H').C(-7,-4,2,'H').L(-5,-4,5,-1,2.4,'H').C(6,-3,2,'H').C(5,1,2,'H').C(4,5,1.2,'R3')},
 wail:p=>{p.C(0,3.4,6.2,'S').P([-6,1.6,0,-11,6,1.6],'S').P([-3,2,0,-5,3,2,0,6],'C').L(-3.4,4,-2.6,.6,1.4,'S1')},
 vessel:p=>{p.P([-8,-7,3,-9,1,-4,5,-2,2,3,4,8,-5,9,-9,1],'V').P([-6,-4,0,-6,-1,-3,-6,-1],'V3').L(-7,3,1,1,1.2,'G').L(-6,6,2,5,1,'G').P([6,2,10,4,7,9],'V')},
 greed:p=>{p.P([-9,-4,6,-7,9,-4,9,5,-6,9,-9,6],'P').P([-9,-4,6,-7,9,-4,-6,-1],'P1').L(-9,2,-6,4,1,'P3').L(-6,4,9,0,1.6,'G').L(-6,7,9,3,1,'G').C(1,1.8,1.8,'G1')},
 storm:p=>{p.P([-3,9,-6,-2,-1,-11,4,-3,2,9],'C').P([4,9,5,0,9,-4,10,3,7,9],'C').L(-2,-5,-2,5,1.2,'H1').O(-7,-6,2.6,1,'H',2,4.3).O(-7,-6,5,1,'H',2.2,4)},
 riddle:p=>{p.P([-7,8,-8,-3,-3,-9,4,-9,8,-3,7,8],'O3').O(0,-1,3.8,1.6,'O1',-3.2,1.1).L(1.6,2.4,0,4,1.6,'O1').C(0,6.6,1,'O1')},
 slide:p=>{p.P([-8,-3,0,-8,8,-3,8,5,0,10,-8,5],'C').P([-8,-3,0,-8,8,-3,0,1],'C1').L(0,1,0,10,.8,'C3').L(-5,1,-3,5,1,'C1').L(4,4,5,1,1,'H1')},
 vents:p=>{p.P([-8,5,-6,-2,-1,-5,5,-3,8,4,3,9,-5,9],'K').C(0,3,3.8,'O').C(0,3.6,2,'O1').P([-3,-4,-1,-11,1,-6,3,-9,4,-3],'O').L(-6,4,-3,3,1,'O').L(3,5,6,4,1,'O')},
 bog:p=>{p.E(0,0,9,7,'W').E(1,0,6.4,5,'F').O(1,0,3.4,.9,'W').C(1,0,1.2,'W').P([-8,-4,-10,-10,-4,-9,-4,-5],'N').L(-6,-6,-9,-9,.7,'N3')},
 dust:p=>{p.P([-7,2,-5,-1,5,-1,7,2,5,9,-5,9],'V').X(-4,-4,8,3.4,'G');ikStar(p,0,4,3.6,'P1');ikStar(p,-5,-8,2.8,'P1',4,.35);ikStar(p,4,-9,2.2,'H',4,.35);p.C(0,-7,.8,'P1').C(8,-5,.8,'H')}};
const IKTH={},ikGood=k=>IKTH['g'+k]??=ikCanvas(ikThing(...(IKGOOD[k]||IKGOOD.red))),ikMat=k=>IKTH['m'+k]??=ikCanvas(ikThing(['#ffffff','#c9b8ff','#6a4bc8'],IKMATS[k]||IKMATS.dust));
/* a scroll, a book or a tome with the skill's own motif on it */
const ikBook=s=>IKTH['b'+s.id]??=(()=>{const f=mkForm(s),c=ikCols(s),[m]=ikMotifs(s),D=ikThing(c,p=>{
  if(f==='Scroll')p.X(-8,-8,16,16,'F').L(-9,-9,9,-9,3.4,'F').L(-9,9,9,9,3.4,'F').C(-10.4,-9,1.3,'A').C(10.4,-9,1.3,'A').C(-10.4,9,1.3,'A').C(10.4,9,1.3,'A');
  else{p.P([-9,-10,8,-10,10,-8,10,10,-7,10,-9,8],'F').X(-10,-11,18.4,19.4,'A3').X(-10,-11,3,19.4,'K');if(f==='Tome')p.X(-10,-11,18.4,1.6,'G').X(-10,6.8,18.4,1.6,'G').P([8.4,-11,8.4,-6,3.4,-11],'G').P([8.4,8.4,8.4,3.4,3.4,8.4],'G').X(6.6,-3,4.4,3.4,'G');else p.L(-8.6,-6,-8.6,-6,1.6,'G').L(-8.6,3,-8.6,3,1.6,'G')}}),L=new Uint8Array(IKN*IKN);
  IKM[m](ikPen(L,f==='Scroll'?.68:.6,0,f==='Scroll'?0:.8,f==='Scroll'?0:-1.4));ikLay(D,L,ikPal(c),f==='Scroll'?[104,72,52]:[24,16,40]);return ikCanvas(D)})();
