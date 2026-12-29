'use strict';
/* The far south: Terra Incognita, the Monster Realm (notes/LORE.md 2.1, 3.4 to 3.7, 7.6). The owner, 30 Dec 2026: "a snow battlefield of the demon
   realm. It should look how it is stated lorewise."
   Three lands run into each other:
   - the front, along the coast: where the Battle of the Rime Line was fought last winter. Trampled snow, craters, banners of the paths, graves;
   - the grey, round the sealed Southern Gate and in long scars: what was drained of its tale. Ash-coloured snow, black ice in thorns, and the Grey Host
     standing where the sealing caught them;
   - the deep ice, inland: the light of the Wellspring comes up through cracks, and the Eldest rest there. They are not an army.
   What the Host was, and what lies under the ice, is never said (LORE.md 14). Nothing here changes a fight. Loaded after fable.js. Names start with rm. */
const RMGATE=[-72.2,11.5],rmOn=y=>cfg.mode==='earth'&&y<WH&&latOf(y)<=-60;
let rmG=null;const rmGate=()=>rmG??=[xOf(RMGATE[1]),yOf(RMGATE[0])];
/* how much of each land a spot has, 0 to 1. Slow fields: ask for a few points and blend */
const rmGrey=(x,y)=>{const[a,b]=rmGate();let u=x-a;u-=round(u/WW)*WW;const v=y-b,d=hypot(u,v*1.1),near=1-d/5200,scar=noise(x/2600+noise(x/900,y/900,2601)*.6,y/1700,2602)*1.7-.42;return clamp(max(near*1.6,scar)+noise(x/210,y/170,2603)*.22,0,1)};
const rmDeep=(x,y)=>clamp((-latOf(y)-73.5)/3+noise(x/2100,y/1600,2604)*1.3,0,1)*(1-rmGrey(x,y)*.8);
const rmWar=(x,y)=>clamp((1-clamp((-latOf(y)-74)/4,0,1))*(.62+noise(x/760,y/620,2605)*1.5),0,1);
/* cells of ice: how far a spot is from the nearest crack, and which cell it is in */
const rmCell=(x,y,sx,sy,k)=>{let a=1e9,b=1e9,id=0;const I=floor(x/sx),J=floor(y/sy);for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const m=I+i,n=J+j,d=hypot(x-(m+.15+H(m,n,k)*.7)*sx,(y-(n+.15+H(m,n,k+1)*.7)*sy)*sx/sy);if(d<a){b=a;a=d;id=H(m,n,k+2)}else if(d<b)b=d}return[b-a,id]};
const RMASH=cuR('#4c4a5e','#6c6a7e','#8c8a9b','#a9a8b5','#c6c5cd'),RMMUD=cuR('#4b4354','#6d6370','#92899a','#b3adbb','#d2d0da'),RMLIT=cuR('#1d3f66','#2c7fa3','#53c6d8','#a5f2ee','#f2fffb');
/* craters of the war: one may lie in each square of 88 */
const rmPit=(x,y)=>{const S=88;let best=9;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const m=floor(x/S)+i,n=floor(y/S)+j,h=H(m,n,2610);if(h>.42)continue;const cx=(m+.2+H(m,n,2611)*.6)*S,cy=(n+.2+H(m,n,2612)*.6)*S;if(rmWar(cx,cy)<.5)continue;const e=hypot(x-cx,(y-cy)*1.35)/(9+h*40);if(e<best)best=e}return best};
/* the ground of one chunk: tone(x, y, colour, r, wx, wy) */
const rmChunk=(ox,oy,grid)=>{const G=grid(rmGrey),D=grid(rmDeep),W=grid(rmWar),at=(a,x,y)=>{const i=x>>2,j=y>>2,u=(x&3)/4,v=(y&3)/4,q=j*33+i;return(a[q]*(1-u)+a[q+1]*u)*(1-v)+(a[q+33]*(1-u)+a[q+34]*u)*v},hot=D.some(v=>v>.12),war=W.some(v=>v>.3);
 return(x,y,c,r,wx,wy,rock)=>{const g=at(G,x,y),d=at(D,x,y),w=at(W,x,y),L=(c[0]*.3+c[1]*.5+c[2]*.2)/255;
  if(rock){const k=wlP(RMASH,clamp(L-.18,0,.99));return wlMix(wlMix(c,[70,84,120],.22),k.map(v=>v*.72),clamp(g*1.2,0,.85))}
  // clean snow, a little bluer than elsewhere
  c=wlMix(c,[186,208,232],.16+(1-L)*.3);{const s=noise((wx+wy*.35)/38,(wy-wx*.12)/5.5,2606)+noise(wx/90,wy/60,2607)*.6;c=s>.5?[246,250,254]:s<-.52?[196,212,230]:s<-.36?wlMix(c,[196,212,230],.5):c}
  // war: snow trodden into slush, in patches with torn edges
  if(war&&w>.28){const n=noise(wx/26,wy/17,2620)+noise(wx/8,wy/6,2621)*.45;if(n>.62-w*.72){const k=n>.95-w*.7;c=wlP(RMMUD,(k?.42:.68)+noise(wx/5,wy/3,2622)*.2+(r>.8?.1:0))}
   const p=rmPit(wx,wy);if(p<1.5){const q=p+noise(wx/6,wy/5,2623)*.22;c=q<.55?wlP(RMMUD,.06+r*.12):q<.82?wlP(RMMUD,.3+r*.1):q<1.02?(wy%2?wlP(CUC.salt,.7):wlP(RMMUD,.85)):r<(1.45-q)*.6?wlP(RMMUD,.5):c}}
  // the grey: colour is gone, ash lies in drifts, black ice shows through
  if(g>.02){const n=noise(wx/34,wy/15,2624)*.5+noise(wx/9,wy/6,2625)*.2,a=wlP(RMASH,clamp(.74+n*.6-g*.16+(r-.5)*.08,0,.99));const k=(g*2.1-.42-(noise(wx/23,wy/16,2629)*.75+.4)*.62)*3.2+.5;if(k>0)c=k>=1?a:wlMix(c,a,floor(k*4+r*.9)/4);if(g>.5){const[e]=rmCell(wx,wy,58,40,2630);if(e<2.2*g&&noise(wx/40,wy/40,2626)>-.1)c=e<1?[30,28,46]:[62,60,84]}}
  // the deep ice: light comes up through the cracks
  if(hot&&d>.1){const wob=noise(wx/13,wy/11,2627)*7,[e,id]=rmCell(wx+wob,wy+wob*.7,74,52,2640),wide=(1.1+d*3.4)*(.35+noise(wx/60,wy/60,2628)*1.5+.25);if(wide>.5){if(e<wide)c=wlP(RMLIT,clamp(.98-e/wide*.62,0,.99));else if(e<wide+1.4)c=wlP(CUC.salt,.95);else if(e<wide+9*d)c=wlMix(c,[120,226,232],(1-(e-wide)/(9*d+.01))*.5*d)}if(d>.5&&id<.3&&e>wide+3)c=wlMix(c,[150,196,232],.34)}
  return c}};
/* pack ice on the southern sea: Ui-te-Rangiora's sea of frozen foam */
const rmSea=(x,y,c)=>{const k=clamp((-latOf(y)-61)/5,0,1);if(!k)return c;const[e,id]=rmCell(x+noise(x/15,y/13,2645)*6,y,46,32,2646),far=noise(x/420,y/360,2647)+k*.7;if(id>far||e<2.6)return id<far&&e>1.4?wlMix(c,[200,232,240],.5):c;return e<4.4?[166,196,222]:noise(x/9,y/5,2648)>.3?[214,230,242]:[236,245,250]};

/* ---------- what lies on the ground ---------- */
const RMPATH=[CUC.vermil,CUC.gold,CUC.green,CUC.blue,CUC.turq,CUC.pink,CUC.white,CUC.brown,CUC.green2],rmBlack=(top,x,y,z,hi,t,e)=>wlP(CUC.dark,t+(e<3?.18:0)+(mod(x+z,9)===0?.2:0)),rmFrost=p=>(top,x,y,z,hi,t)=>top||noise(x/4,(y-z)/3,2650)>.32?wlP(CUC.salt,.55+t*.4):wlP(p,t);
Object.assign(CUART,{
 ...Object.fromEntries(RMPATH.map((p,i)=>['rmflag'+i,[22,7,44,b=>{b.pole(4,3,0,42,CUC.brown,2);b.free(6,3,14,1,(t,x,y,z)=>hypot(x-12,z-28)<3?wlP(CUC.white,.8):wlP(p,.62-(mod(x,5)>2?.2:0)),X=>{const u=X-6;return[14+mod(floor(X*5+i*3),7)+(u>9?7:0)+(i%3===1&&u>5?6:0),39-u*.16]});b.dome(5,3.4,2,41,2,cuM.gd);b.dome(5,3.5,5,0,2.4,CUM.plain(CUC.salt),{sq:.6})}]])),
 rmsword:[13,6,24,b=>{b.box(5,2,3,2,2,13,CUM.plain(CUC.salt));b.box(2,2,9,2,15,2,cuM.gd);b.box(5.5,2,2,2,17,5,cuM.wd);b.dome(6.5,3,5,0,2.6,CUM.plain(CUC.salt),{sq:.6})}],
 rmspears:[24,9,42,b=>{for(const[x,l,h]of[[5,.08,36],[11,-.12,40],[17,.16,34]]){for(let z=0;z<h;z+=1)b.free(x+z*l,4,1.6,1.6,CUM.plain(z>h-6?CUC.salt:CUC.brown),()=>[z,z+1.4])}b.dome(11,4.5,9,0,3,CUM.plain(CUC.salt),{sq:.45})}],
 rmshield:[18,11,14,b=>{b.free(3,4,12,3,(t,x,y,z)=>hypot(x-8.5,z-7)<2.4?wlP(CUC.gold,.8):mod(x,5)===0?wlP(CUC.dark,.4):wlP(CUC.blue,.55),X=>{const u=(X-9)/6;return[1+u*u*4,13-u*u*1.5]});b.dome(9,7,8,0,3.4,CUM.plain(CUC.salt),{sq:.45})}],
 rmhelm:[13,10,11,b=>{b.rev(6.5,5,5,0,9,CUM.plain(CUC.slate),u=>sqrt(max(0,1-u*u*.9)),{sq:.8});b.free(3,8,7,2,CUM.plain(CUC.dark),()=>[3,5]);b.free(6,2,1.4,6,CUM.plain(CUC.vermil),()=>[8,11])}],
 rmgrave:[24,15,24,b=>{for(const[x,y,R,h]of[[7,9,5,4],[16,9,6,5],[11,6,6,6],[12,11,4,4]])b.dome(x,y,R,0,h,rmFrost(CUC.grey),{sq:.7});b.box(11,7,2.4,2,4,16,CUM.plain(CUC.salt));b.box(8,7,9,2,13,2,cuM.gd)}],
 rmstakes:[38,15,24,b=>{b.free(2,6,34,3,cuM.wd,()=>[7,10]);for(let i=0;i<6;i++)for(let z=0;z<21;z++)b.free(4+i*5.6,3+z*.45,2.4,2,rmFrost(CUC.brown),()=>[z,z+1.6])}],
 rmcart:[50,26,30,b=>{const w=rmFrost(CUC.brown);b.free(6,6,34,14,w,(X)=>[4+(X-6)*.22,10+(X-6)*.22]);b.free(4,18,14,2,cuM.wd,X=>{const u=X-11,q=sqrt(max(0,49-u*u));return[7-q,7+q]});b.free(30,9,14,2,cuM.wd,X=>{const u=X-37,q=sqrt(max(0,30-u*u));return[6-q,6+q]});b.dome(22,13,17,0,5,CUM.plain(CUC.salt),{sq:.5})}],
 rmcata:[74,42,62,b=>{const w=CUM.wood(CUC.brown);for(const y of[6,30]){b.box(6,y,58,5,4,6,w);b.box(30,y,5,5,10,24,w);b.free(12,y,22,4,w,X=>{const z=10+(X-12);return[z,z+4]})}b.box(28,6,9,29,32,5,w);for(let i=0;i<34;i++)b.free(30+i*.9,18,4,4,w,()=>[14+i*1.05,18+i*1.05]);b.rev(62,20,6,48,8,CUM.plain(CUC.dark),u=>.7+u*.3,{sq:.8});for(const x of[12,54])for(const y of[4,34])b.free(x-7,y,14,2,cuM.wd,X=>{const q=sqrt(max(0,49-(X-x)**2));return[7-q,7+q]})}],
 rmtent:[54,34,34,b=>{b.gable(3,3,46,27,0,27,(t,x,y,z,hi,l)=>noise(x/7,(y-z)/6,2655)>.18?wlP(CUC.salt,.6+l*.35):wlP(CUC.blue,l),{ax:'y',wall:CUM.plain(CUC.slate),dec:[]});b.free(22,29.5,8,1,CUM.plain(CUC.dark),X=>[0,17-abs(X-26)*3]);b.pole(26,28,26,7,CUC.brown)}],
 // walls the Geomancers raised in an hour
 rmwall:[64,20,40,b=>b.free(0,0,64,20,CUM.rock(CUC.slate),(x,y)=>{const e=min(y-2,18-y,x-1,63-x)+noise(x/6,y/5,2656)*3;return e<0?null:[0,max(3,34+noise(x/8,1,2657)*22-(abs(x-44)<7?26:0)-(8-min(8,e*3)))]},{rough:1})],
 // black ice, grown in thorns
 ...Object.fromEntries([[46,28,74,8],[32,20,48,6],[20,14,28,4]].map(([w,d,h,n],k)=>['rmthorn'+k,[w,d,h,b=>{for(let i=0;i<n;i++){const a=i/n*TAU+k,R=i?.3:0,x=w/2+cos(a)*w*R,y=d/2+sin(a)*d*R*.8,H1=h*(i?.35+H(i,k,2660)*.4:.96),lean=(i?cos(a):.15)*.26,r0=w*(i?.1:.15);for(let z=0;z<H1;z+=1.5){const u=z/H1,q=r0*Math.pow(1-u,.8)+.5;b.drum(x+lean*z*(.5+u*.6),y,q,z,2.2,rmBlack)}}b.dome(w/2,d*.6,w*.42,0,3,CUM.plain(RMASH),{sq:.5})}]])),
 // waves that froze as they broke
 rmwave:[80,34,42,b=>{for(let k=0;k<6;k++){const x=6+k*11.5,y=12+(k%2)*8,h=26+H(k,1,2658)*12-abs(k-2.5)*3;for(let i=0;i<=46;i++){const u=i/46,R=6.6*(1-u)+1;b.drum(x+Math.pow(u,2)*13+(u>.7?(u-.7)*14:0),y,R,h*sin(u*2.35)*1.04,2.4,(t,X,Y,z,hi,l)=>wlP(fbIce,l+(u>.8?.28:0)+(mod(X+floor(z*.5),5)===0?.16:0)))}}for(let i=0;i<9;i++)b.dome(8+i*8,26+(i%2)*2,5,0,5,CUM.plain(CUC.salt),{sq:.6})}],
 // the sky ship that fell in the storm
 rmship:[150,60,78,b=>{const w=rmFrost(CUC.brown);b.free(6,16,122,34,w,(X,Y)=>{const u=(X-66)/60,v=(Y-33)/16,q=1-u*u*u*u;if(abs(v)>sqrt(max(0,q)))return null;if(abs(X-70)<7+noise(Y/4,1,2662)*8)return[0,3];return[0,17+(X-66)*.14+u*u*9+(abs(v)>.8?6:0)]});for(let i=0;i<5;i++)b.free(56+i*6,18,2,26,cuM.wd,(X,Y)=>{const v=(Y-31)/13;return[3,4+(1-sqrt(max(0,1-v*v)))*18]});for(let z=0;z<44;z++)b.free(40+z*.5,30,3,3,cuM.wd,()=>[18+z,20+z]);
  b.free(60,29,40,2,(t,x,y,z,hi,l)=>mod(x,9)<1?wlP(CUC.tuff,.3):wlP(CUC.tuff,.65),X=>[28+mod(floor(X*3),8),58-(X-60)*.3]);b.rev(118,22,15,4,30,(t,x,y,z,hi,l)=>noise(x/5,(y-z)/5,2663)>.2?wlP(CUC.salt,.8):wlP(CUC.vermil,l),u=>sqrt(max(0,1-(u*2-1)**2))*(.8+.2*sin(u*20)),{sq:.8});b.free(4,28,4,14,cuM.wd,()=>[8,34]);b.dome(68,46,34,0,6,CUM.plain(CUC.salt),{sq:.3})}],
 // where one of the Eldest sleeps: a ring of ice pressed by its body
 rmnest:[124,64,34,b=>{for(let i=0;i<26;i++){const a=i/26*TAU,x=62+cos(a)*50,y=33+sin(a)*23,h=12+H(i,3,2665)*16*(sin(a)<-.1?1:.4);if(sin(a)>.75)continue;b.cone(x,y,7,0,h,CUM.plain(fbIce),{p:1.1,sq:.7})}}],
 // the Southern Gate
 southgate:[176,64,138,b=>{const k=CUM.stone(CUC.dark,11,6,61);
  b.free(0,0,176,64,CUM.rock(CUC.dark),(x,y)=>{const u=abs(x-88),e=min(88-u,y+14,60-y)+noise(x/9,y/7,2671)*7;if(e<2||u<34&&y>26)return null;return[0,min(118-u*.62+noise(x/7,3,2672)*16+(y<20?0:-(y-20)*1.7),e*7)]},{rough:1});
  for(const[x,h]of[[46,96],[130,92]])b.free(x-11,18,22,28,k,(X,Y)=>[0,h+(mod(X>>2,2)?4:0)]);b.free(48,14,80,22,k,X=>{const u=(X-88)/40;return[0,112-u*u*16]});
  // the two leaves, the seam, and the lantern's light that still shows between them
  b.free(57,36,62,4,(t,x,y,z,hi,l)=>{const a=x+.5-88,e=abs(a),q=hypot(a,z-46);if(e<1.1+(z<34?.8:0))return z<70?[255,232,160]:[255,196,96];if(e<3)return[190,112,60];if(q<21&&q>18.4||q<11&&q>9.4)return wlP(RMLIT,.72+(mod(floor(atan2(z-46,a)*6),2)?.2:0));if(q<18.4&&q>11&&mod(floor((atan2(z-46,a)+4)*3.2),2)&&q<17&&q>12.6)return wlP(RMLIT,.5);
    // names, cut in rows by many hands
    if(z>70&&z<88&&mod(z,5)<2&&e>5&&H(x>>1,floor(z/5),2673)<.6)return wlP(RMLIT,.55);if(z<22&&z>5&&mod(z,5)<2&&e>5&&H(x>>1,floor(z/5),2674)<.6)return wlP(RMLIT,.55);return wlP(CUC.slate,.34+(mod(e,14)<1.4?-.2:0)+(mod(z,23)<2?.16:0)+noise(x/6,z/8,2675)*.2)},X=>{const u=(X-88)/31;return[0,92-u*u*26]});
  // chains of light
  for(const s of[-1,1])for(let i=0;i<17;i++){const x=88+s*(6+i*2.7),z=52+i*1.7;b.free(x-1.5,40.5,3,1,CUM.plain(i%2?RMLIT:CUC.salt),()=>[z,z+(i%2?2:3.6)])}
  for(const x of[36,140]){b.box(x-7,44,14,12,0,20,k);b.rev(x,50,5,20,10,CUM.plain(RMLIT),u=>1-u,{sq:.8})}for(let i=0;i<4;i++)b.box(58-i*3,40+i*5,60+i*6,6,0,8-i*2,k)}],
 // the lantern that was carried in, and the pilgrims' lights before the Gate
 rmlight:[13,9,18,b=>{b.box(3,2,7,5,0,2,cuM.gs);b.rev(6.5,4.5,4,2,10,CUM.plain(CUC.gold),u=>sin(u*3.14)**.6,{sq:.8});b.pole(6,4,11,4)}],
 rmspark:[7,5,9,b=>b.rev(3.5,2.5,3,1,6,(t,x,y,z)=>hypot(x-3,z-4)<1.6?[255,255,255]:[168,246,240],u=>sin(u*3.14),{sq:.8})],
 rmperch:[34,22,66,b=>{b.free(2,2,30,18,CUM.rock(CUC.slate),(x,y)=>{const e=hypot((x-17)/14,(y-11)/8)+noise(x/6,y/5,2676)*.15;return e<1?[0,56*(e<.7?1:1-(e-.7)*1.5)]:null},{rough:1});b.free(8,18,18,2,(t,x,y,z)=>hypot(x-17,z-26)<7&&hypot(x-17,z-26)>5?wlP(RMLIT,.8):null,()=>[14,38])}]});
for(const k of['rmsword','rmspears','rmshield','rmhelm','rmgrave','rmstakes','rmlight','rmflag0','rmflag1','rmflag2','rmflag3','rmflag4','rmflag5','rmflag6','rmflag7','rmflag8'])CUZ[k]=/light|sword|helm|shield/.test(k)?.62:.75;
/* the Grey Host: creatures that lost their tale, and stand where the sealing found them. Made from the monsters' own drawings */
const RMHOST=['orc','troll','ogre','skeleton','bandit','goblin','wolf','minotaur','harpy','cyclops','draugr','golem','ghoul','gargoyle'],rmHusks={},rmHusk=id=>rmHusks[id]??=(()=>{const m=MONS[id],q=evPort(m).c,w=q.width,h=q.height,g0=q.getContext('2d'),S=g0.getImageData(0,0,w,h).data,[c,g]=cv(w,h),im=g.createImageData(w,h),d=im.data,on=(x,y)=>y>=0&&y<h&&S[(y*w+x)*4+3]>120;let lo=0,hi=h;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(!on(x,y))continue;const i=(y*w+x)*4,l=(S[i]*.3+S[i+1]*.55+S[i+2]*.15)/255;lo=max(lo,y);hi=min(hi,y);
  // its own drawing with the colour gone, snow on what faces the sky, a few cracks
  let p=l<.2?[40,36,56]:wlP(RMASH,clamp(l*1.05-.12,0,.99));if(l>=.2&&(!on(x,y-1)||!on(x,y-2)||!on(x,y-3)))p=[232,238,246];d[i]=p[0];d[i+1]=p[1];d[i+2]=p[2];d[i+3]=255}
 g.putImageData(im,0,0);const[o,e]=cv(w,lo-hi+1);e.drawImage(c,0,-hi);o.z=m.z||1;return o})();
/* one thing, or nothing, for each 16-pixel square of the realm */
const rmProp=(x,y,tx,ty,r,v,props,high)=>{if(high){if(r<.05)props.push({k:'town',x,y,s:v<.6?MTB[3][v<.3?0:2]:cuArt('icespire1'),r:5,dep:5});return}const g=rmGrey(x,y),d=rmDeep(x,y),w=rmWar(x,y),A=cuArt,put=(s,q,o={})=>props.push({k:'town',x,y,s,r:q,dep:min(8,q+3),...o});
 if(g>.45){if(r<.03*g)put(A('rmthorn'+(v<.2?0:v<.55?1:2)),v<.2?9:v<.55?7:5);else if(r<.045*g)put(rmHusk(RMHOST[floor(v*RMHOST.length)]),6);else if(r<.056*g)put(SPR.dead[v<.5?0:1],3);else if(r<.066*g)put(MTB[7][2],5);return}
 if(d>.4){if(r<.012)put(A(v<.3?'icespire0':'icespire1'),v<.3?10:7);else if(r<.02*d)put(A('crystal1'),7,{lamp:1});else if(r<.034*d)put(A('rmspark'),0,{lamp:1,dep:0});else if(r<.042)put(MTB[3][v<.5?0:2],5);return}
 const e=r/max(.05,w);if(w>.3&&e<.115){const k=e/.115;k<.24?put(A('rmsword'),0,{dep:0}):k<.36?put(A('rmspears'),3):k<.48?put(A('rmshield'),0,{dep:0}):k<.58?put(A('rmhelm'),0,{dep:0}):k<.68?put(A('rmflag'+floor(v*9)),2):k<.77?put(A('rmgrave'),8):k<.86?put(A('rmstakes'),16):k<.9?put(A('rmcart'),18):k<.93?put(rmHusk(RMHOST[floor(v*RMHOST.length)]),6):put(SPR.dead[0],3);return}
 if(r>.985)put(MTB[3][v<.5?0:2],6);else if(r>.978)put(A('icespire1'),7);else if(shoreAt(x,y)<150&&r>.93)put(A('rmwave'),0,{dep:0})};

/* ---------- places ---------- */
const RMLAND=`The Southern Gate|${RMGATE[0]}|${RMGATE[1]}|southgate|A lantern went in, and the door was closed behind it. The light still shows at the seam.;The Rime Line|-70.6|11.4|rmline|Nine banners, one battle. The snow has not covered it yet.;The Field of the Undying|-70.9|24|rmundying|Their armour stands in rows, empty and unbroken. Every name is cut twice.;The Council Stones|-76.4|38|rmcouncil|Six of the oldest creatures stood here, and chose the world.;The Ship the Storm Took|-71.4|-7|rmwreck|The storm came from under the ice. It took every ship out of the sky.;The Frozen Foam|-69.5|76|rmfoam|A sailor wrote of a sea like white powder, where nothing grows. He turned back here.;The Breathing Ice|-84|60|rmwell|Lie down and put your ear to it. Something very large is turning over.`.split(';').map((r,k)=>{const[n,la,lo,l,t]=r.split('|'),i=WLF.length+k;return{i,name:n,x0:xOf(+lo),y0:yOf(+la),l,t,kind:'famous',m:i,j:9,wl:1,v:i,key:'q'+i,R:170,cu:1,rm:1}});
WLF.push(...RMLAND);
/* small scenes, in place of the camps and stones other lands have. wlAt asks for them; caves, barrows and crypts stay what they are */
const RMK={muster:['Camp of the Muster','The kettles still hang over cold ash. Somebody meant to come back.'],charge:['The broken line','They held this for eleven days. Then one more.'],graves:['Graves in the snow','No names, only the sign of each path. Someone comes to brush the snow away.'],wall:['The walls raised in an hour','The hands of those who raised it are pressed into the stone.'],thorns:['Black thorns','They do not grow any more. They have not melted, either.'],host:['The silent ranks','Not one of them remembers what it was. Do not stand among them for long.'],nest:['An old one’s bed','The ice is worn smooth, and warm. It has slept here since the first winter.'],glow:['Where light comes up','The lights rise, wait for a moment, and go north.']};
const rmTurn=s=>{if(!s||!rmOn(s.y)||/cave|barrow|crypt/.test(s.kind))return s;const g=rmGrey(s.x,s.y),d=rmDeep(s.x,s.y),v=s.v%4,l=g>.45?v<2?'thorns':'host':d>.4?v<2?'nest':'glow':['muster','charge','graves','wall'][v];return{...s,kind:'field',name:RMK[l][0],t:RMK[l][1],l:'rm_'+l,cu:1,rm:1,R:120}};
{const A=cuArt,flags=(put,n,f)=>{for(let i=0;i<n;i++){const[x,y]=f(i);put(A('rmflag'+i%9),0,x,y,2,{dep:3})}},lit=(put,L,k='rmlight')=>{for(const[x,y]of L)put(A(k),0,x,y,2,{dep:3,lamp:1})},few=(put,h,n,R,S)=>{for(let i=0;i<n;i++){const a=i*2.4,q=18+i*R/n;const k=S[floor(h(600+i)*S.length)];put(A(k),0,cos(a)*q,sin(a)*q*.74,/sword|shield|helm/.test(k)?0:k==='rmstakes'?16:k==='rmgrave'?8:3,{dep:/sword|shield|helm/.test(k)?0:5})}};
 CULX.southgate=(s,put,ring,h)=>{put(A('southgate'),0,0,6,85,{dep:52,door:1,lamp:1});for(const y of[-46,-70,-96])put(A('rmspark'),0,0,y,0,{dep:0,lamp:1});lit(put,[[-52,40],[-30,52],[-8,34],[12,54],[34,44],[56,36],[-70,58],[74,60],[-18,70],[26,74]]);for(const[k,x,y]of[[0,-112,-8],[1,-124,34],[0,112,2],[1,126,40],[2,-96,56],[2,98,66]])put(A('rmthorn'+k),0,x,y,[9,7,5][k]);for(const[id,x,y]of[['troll',-88,24],['orc',86,28],['wolf',-110,74],['skeleton',112,82]])put(rmHusk(id),0,x,y,6)};
 CULX.rmline=(s,put,ring,h)=>{flags(put,9,i=>[-96+i*24,-46+abs(i-4)*7]);for(const[x,y]of[[-110,4],[-64,18],[64,18],[112,2]])put(A('rmstakes'),0,x,y,16,{dep:6});put(A('rmcata'),0,-70,-62,32,{dep:30});put(A('rmcata'),0,78,-66,32,{dep:30});few(put,h,22,96,['rmsword','rmspears','rmshield','rmhelm','rmsword','rmgrave']);for(const[id,x,y]of[['ogre',-30,58],['orc',8,50],['minotaur',40,62],['goblin',-60,72],['wolf',72,74],['cyclops',104,50]])put(rmHusk(id),0,x,y,7)};
 CULX.rmundying=(s,put)=>{for(let j=0;j<4;j++)for(let i=0;i<9;i++){const x=-100+i*25+(j&1)*9,y=-48+j*26;put(A((i+j)%2?'rmsword':'rmgrave'),0,x,y,(i+j)%2?0:8,{dep:(i+j)%2?0:6});if((i*3+j)%4===0)put(A('rmhelm'),0,x+9,y+4,0,{dep:0})}lit(put,[[-108,54],[-54,58],[0,56],[54,58],[108,54]])};
 CULX.rmcouncil=(s,put,ring)=>{ring(6,78,(x,y,i)=>put(A('rmperch'),0,x,y,15,{dep:14,lamp:i%2?1:0}),0);lit(put,[[0,0],[-16,10],[16,10]],'rmspark')};
 CULX.rmwreck=(s,put)=>{put(A('rmship'),0,0,2,66,{dep:36});put('crate',0,-88,18,7);put('crate',1,-74,30,6);put(A('rmgrave'),0,92,24,8);put(A('rmgrave'),0,112,34,8);lit(put,[[102,44]])};
 CULX.rmfoam=(s,put)=>{for(let j=0;j<2;j++)for(let i=0;i<3;i++)put(A('rmwave'),0,-92+i*84+(j&1)*34,-46+j*48,34,{dep:14});for(const[x,y]of[[-60,62],[70,64]])put(A('icespire1'),0,x,y,7)};
 CULX.rmwell=(s,put,ring)=>{ring(9,72,(x,y,i)=>put(A(i%3?'icespire1':'icespire0'),0,x,y,i%3?7:12),.2);ring(8,40,(x,y)=>lit(put,[[x,y]],'rmspark'),.5)};
 CULX.rm_muster=(s,put,ring,h)=>{for(let i=0;i<4;i++)put(A('rmtent'),0,cos(-.5-i*.72)*66,sin(-.5-i*.72)*46+4,22,{dep:24});put('fire',0,0,12,7,{dep:4});flags(put,3,i=>[-34+i*34,-54]);put('crate',0,-44,28,7);put('rack',0,42,28,11,{dep:5});put(A('rmcart'),0,70,48,18,{dep:12})};
 CULX.rm_charge=(s,put,ring,h)=>{for(let i=0;i<4;i++)put(A('rmstakes'),0,-66+i*44,-14+(i&1)*7,16,{dep:6});put(A('rmcata'),0,s.v&4?-54:50,-46,32,{dep:30});few(put,h,13,62,['rmsword','rmspears','rmshield','rmhelm','rmflag'+s.v%9])};
 CULX.rm_graves=(s,put)=>{for(let j=0;j<3;j++)for(let i=0;i<5;i++)put(A('rmgrave'),0,-60+i*30+(j&1)*10,-30+j*28,8,{dep:6});flags(put,2,i=>[i?78:-78,-34]);lit(put,[[-14,44],[14,44]])};
 CULX.rm_wall=(s,put,ring,h)=>{for(const[x,y]of[[-62,-18],[0,-28],[62,-14]])put(A('rmwall'),0,x,y,30,{dep:14});few(put,h,8,48,['rmspears','rmshield','rmsword'])};
 CULX.rm_thorns=(s,put,ring,h)=>{ring(9,52,(x,y,i)=>put(A('rmthorn'+(i%3)),0,x,y,[9,7,5][i%3]),s.v);put(rmHusk(RMHOST[s.v%RMHOST.length]),0,0,4,6)};
 CULX.rm_host=(s,put)=>{for(let j=0;j<4;j++)for(let i=0;i<6;i++)if(H(s.m+i,s.j+j,2690)<.8)put(rmHusk(RMHOST[(s.v+(i+j*2)%3)%RMHOST.length]),0,-70+i*28+(j&1)*8,-42+j*28,7)};
 CULX.rm_nest=(s,put)=>{put(A('rmnest'),0,0,0,0,{dep:0,gate:1});put('bones',0,-74,30,0);lit(put,[[60,34]],'rmspark')};
 CULX.rm_glow=(s,put,ring)=>{ring(7,38,(x,y)=>lit(put,[[x,y]],'rmspark'),s.v);ring(5,60,(x,y,i)=>put(A(i%2?'icespire0':'icespire1'),0,x,y,i%2?12:7),s.v*.7)};
 const well=R=>(dx,dy,n,r,x,y)=>{const e=hypot(dx,dy*1.4)/R+n*1.1;return e<.3?wlP(RMLIT,.98):e<.62?wlP(RMLIT,.72+noise(x/7,y/5,2695)*.2):e<.86?wlP(RMLIT,.45):e<.96?CUC.salt[4]:undefined};CUGX.rmwell=well(58);CUGX.rm_glow=well(28);
 CUGX.southgate=(dx,dy,n,r)=>abs(dx)<30&&dy>-4&&dy<96+n*60&&abs(dx)<28+n*30?wlP(CUC.dark,.38+(mod(floor(dy),9)===0||mod(floor(dx)+(floor(dy/9)&1)*8,16)===0?-.2:0)+r*.1):undefined}
/* lights rise over the deep ice and before the Gate; ash drifts over the grey */
const rmStep=dt=>{if(dn||sky>.5||cfg.calm||!rmOn(hero.y))return;const x=cam.x+(random()-.5)*VW,y=cam.y+(random()-.5)*VH,d=rmDeep(hero.x,hero.y),g=rmGrey(hero.x,hero.y);if(random()<dt*7*d)parts.push({x,y,z:1,vx:2,vy:-3,vz:11,g:0,t:0,l:2.6,c:random()<.6?'#c9fbff':'#fff3b0',s:random()<.3?2:1});if(random()<dt*9*g)parts.push({x,y,z:26,vx:9,vy:2,vz:-7,g:0,t:0,l:3,c:random()<.5?'#6c6a7e':'#4c4a5e',s:1})};
