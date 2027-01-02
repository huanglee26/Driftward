'use strict';
/* Lanterns along the roads, and the night (the owner's wishes, 29 Dec 2026): after dark enemies are more active, more aggressive and stronger,
   and worth more. The light of a lantern keeps them off a little. The game never explains it; people talk about it. Names start with dk. */

/* ---------- lanterns ---------- one kind for each part of the world, all drawn here */
const DKART={},DKKIND={SE:0,EA:0,SA:1,ME:1,AF:1,NE:2,WE:2,MD:2,AM:2,OC:0};
const dkPost=(v,on)=>DKART[v*2+(on?1:0)]??=(()=>{const Y=on?'#ffe08a':'#5a5468',W=on?'#fff6d0':'#746e84',R=on?'#e8603c':'#6a4048',r=on?'#b83a2e':'#4e323c';
  return v===0?strs(['..ooooooo..','.o.......o.','.o..ooo..o.','.o.oRRRo.o.','.o.RYWYR.o.','.o.RWWYR.o.','.o.RYWYR.o.','.o.oRRRo.o.','.o..oro..o.','.o...r...o.','.o.......o.','.o.........','.o.........','.o.........','.o.........','.p.........','.p.........','.p.........','.p.........','.p.........','ppp........'],{o:'#2b1f3d',p:'#6a4a2e',R,r,Y,W})
   :v===1?strs(['...ooo...','..obbbo..','.obYYYbo.','.oYWWWYo.','.oYWWWYo.','.obYYYbo.','..obbbo..','...oso...','...oso...','...oso...','...oso...','...oso...','...oso...','...oso...','...oso...','...oSo...','..osSSo..','.osSSSSo.','.ooooooo.'],{o:'#2b1f3d',b:'#b98a3a',s:'#a89c8c',S:'#8a7f74',Y,W})
   :strs(['...ooo...','..oiiio..','.oiiiiio.','..oYWYo..','..oYWYo..','..oYWYo..','.oiiiiio.','...oio...','...oio...','...oio...','...oio...','...oio...','...oio...','...oio...','...oio...','...oio...','...oio...','...oio...','..oiiio..','..ooooo..'],{o:'#2b1f3d',i:'#4a4860',Y,W})})();
const DKG=96,_dk=[0,0,0];
/* at most one post in each square, at the edge of the road, its place depending only on the square. Near towns the road is lit all the way;
   far out some posts are missing and some have gone dark */
const dkAt=(i,j)=>{const m=mod(i,floor(WW/DKG));if(H(m,j,2801)>.94)return null;let x=(i+.3+H(m,j,2802)*.4)*DKG,y=(j+.3+H(m,j,2803)*.4)*DKG;const side=H(m>>1,j>>1,2804)<.5?-1:1;rxRoad(x,y,_dk);if(!_dk[2]||abs(_dk[0])>80)return null;
  for(let k=0;k<4;k++){rxRoad(x,y,_dk);if(!_dk[2])return null;const d=_dk[0],go=side*(_dk[1]+6)-d;const a=rxRoad(x+3,y,_dk)[0],b=rxRoad(x-3,y,_dk)[0],c=rxRoad(x,y+3,_dk)[0],e=rxRoad(x,y-3,_dk)[0],gx=(a-b)/6,gy=(c-e)/6,l=gx*gx+gy*gy;if(l<.2||l>6)return null;x+=gx/l*go;y+=gy/l*go}
  if(x<i*DKG+13||x>(i+1)*DKG-13||y<j*DKG+13||y>(j+1)*DKG-13)return null;x=round(x);y=round(y);if(roadAt(x,y)<3||height(x,y)<cfg.sea+.03||mtHot(x,y))return null;const n=nearTown(x,y,2400);if(n&&townQ(n.t,x,y)<1.06)return null;const far=n?n.e:2400;if(far>900&&H(m,j,2805)<.4)return null;
  const T=n?.t||nearTown(x,y,9000)?.t;return{x,y,v:T?DKKIND[loreRegion(T)]:2,on:!(far>900&&H(m,j,2806)<.15)}};
const dkLamps=(ox,oy,C,props)=>{if(cfg.mode!=='earth')return;for(let j=floor(oy/DKG);j<=floor((oy+C-1)/DKG);j++)for(let i=floor(ox/DKG);i<=floor((ox+C-1)/DKG);i++){const p=dkAt(i,j);if(!p||p.x<ox||p.x>=ox+C||p.y<oy||p.y>=oy+C)continue;if(props.some(q=>q.r&&hypot(q.x-p.x,q.y-p.y)<q.r+6))continue;
  for(let k=props.length-1;k>=0;k--)if(/tuft|flower/.test(props[k].k)&&hypot(props[k].x-p.x,props[k].y-p.y)<6)props.splice(k,1);props.push({k:'town',x:p.x,y:p.y,s:dkPost(p.v,p.on),r:3,dep:3,lamp:p.on?1:0,road:1,gy:p.v===0?16:14})}};

/* ---------- the night ---------- how deep it is, 0 to 1; beginners meet a milder one. Numbers: [health, damage, reward, pace] at midnight */
const DKUP=[.25,.25,.25,.12],DKSEE=52;let dkLit=false;
const dkNight=()=>dn||hero.fly?0:darkness()*min(1,.25+LV*.0375);
const dkMight=s=>1+DKUP[1]*(s.nt||0),dkPay=s=>1+DKUP[2]*(s.nt||0),dkPace=s=>1+DKUP[3]*(s.mad?s.nt||0:0);
/* how far off they notice the hero: farther in the dark, less so when he stands in the light */
const dkSee=s=>(78+DKSEE*(s.nt||0))*(dkLit&&s.nt?.55:1);
/* the night sends one more against a lone hero, and one more for each companion, three at most */
const dkMany=()=>5+round(min(3,1+G.team.length)*dkNight()),dkOften=()=>.4+.25*dkNight();
const dkNear=(x,y,r)=>lamps.some(p=>p.lamp&&hypot(p.x-x,p.y-y)<r);
/* every enemy of the open land takes on the night it was met in */
const dkSlow=()=>{const n=dkNight();dkLit=!dn&&dkNear(hero.x,hero.y,46);if(dn)return;for(const s of foes)if(s.nt===undefined){s.nt=n;if(n&&s.hp===s.mhp&&!s.kin&&!s.pal&&!s.trap)s.hp=s.mhp=round(s.mhp*(1+DKUP[0]*n))}};

/* ---------- light ---------- (the owner, 29 Dec: fix the lighting; a darker night in which one sees less)
   A small picture of the light on the ground, one point for each pixel of the drawing: first the dark, then every lamp adds its light to it, and
   the scene is multiplied with it. So a lamp gives things their own colours back instead of laying a haze over them. */
const [dkMap,dkG]=cv(8,8),DKRAD={};
const dkRad=(c,k)=>DKRAD[c+k]??=(()=>{const[q,g]=cv(64,64),r=g.createRadialGradient(32,32,1,32,32,32);r.addColorStop(0,`rgba(${c},1)`);r.addColorStop(k,`rgba(${c},.72)`);r.addColorStop(.72,`rgba(${c},.2)`);r.addColorStop(1,`rgba(${c},0)`);g.fillStyle=r;g.fillRect(0,0,64,64);return q})();
const DKWARM='255,214,150',DKFIRE='255,170,96',DKSELF='150,156,186',DKCOLD='150,190,255',DKRED='255,96,70';
/* what is left where no lamp reaches: day, dusk, deep night; dungeons; from high up the land stays a little clearer */
const DKAMB={dusk:[226,176,164],night:[26,31,64],dream:[50,46,74],sky:[84,96,160]};
const dkAmb=d=>{const m=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),W=[255,255,255];if(dn)return m(W,DKAMB.dream,min(1,d*1.04));if(hero.fly)return m(W,DKAMB.sky,d);const n=m(DKAMB.dusk,DKAMB.night,max(0,d*2-1));return d<.5?m(W,DKAMB.dusk,d*2):inRealm(hero.y)?m(n,DKAMB.sky,.4):dlAmb(n)};
const dkLight=d=>{const w=ceil2(VW)+2,h=ceil2(VH)+2;if(dkMap.width!==w||dkMap.height!==h){dkMap.width=w;dkMap.height=h}const a=dkAmb(d).map(round),g=dkG;g.globalCompositeOperation='source-over';g.globalAlpha=1;g.fillStyle=`rgb(${a})`;g.fillRect(0,0,w,h);g.globalCompositeOperation='lighter';
  const put=(x,y,r,b,c=DKWARM,k=.36)=>{const u=x-OX,v=y-OY;if(u<-r||v<-r||u>w+r||v>h+r||b<=0)return;g.globalAlpha=min(1,b*min(1,d*1.5));g.drawImage(dkRad(c,k),u-r,v-r*.86,r*2,r*1.72)},fl=(p,s)=>cfg.calm?1:1+.035*sin(time*s+p.x)+.02*sin(time*s*2.3+p.y);
  if(!hero.fly)put(hero.x,hero.y-4,dn?lrGlow()*(hero.oil>time?1.35:1):hero.oil>time?112:54,dn?.95:hero.oil>time?1:.8,dn?DKWARM:DKSELF,.3);
  for(const p of lamps)if(p.lamp){const c=p.s===SPR.cry?DKCOLD:p.fire?DKFIRE:DKWARM;put(p.x,p.y-2,(p.fire?74:62)*fl(p,p.fire?9:4),1,c)}else if(p.win)put(p.x,p.y+3,34,.75,DKFIRE);else if(p.glow)put(p.x,p.y-p.gh*.6,p.gr,.8,p.glow,.2);else put(p.x,p.y-3,p.dim?42:32,min(1,(p.dim||.8)*1.6),DKFIRE);
  for(const[x,y,r]of arLights())put(x,y,r,.62,DKWARM,.5);for(const b of bolts)put(b.x,b.y-b.z*.5,30,.9,b.str?DKCOLD:vfGlow(b.c));for(const l of vfLights())put(...l);for(const f of folk)if(!f.dead&&!f.home)put(f.x,f.y-3,f.wf?38:wdLamp(f)?46:22,f.wf?.75:wdLamp(f)?.9:.4);for(const q of shots)put(q.x,q.y-q.z*.5,26,.9,DKRED);
  /* what is about to strike can be seen */
  for(const z of zones)put(z.x,z.y,max(18,(z.r||12)*1.7),.75,DKRED,.5);for(const s of foes)if(s.wind>0)put(s.x,s.y-4,34,.7,DKRED);
  ctx.globalCompositeOperation='multiply';ctx.imageSmoothingEnabled=true;ctx.drawImage(dkMap,0,0,w,h,X(OX),Y(OY),w*K,h*K);
  /* a small shine on the flames themselves */
  ctx.globalCompositeOperation='lighter';for(const p of lamps){if(p.glow)continue;const y=p.lamp?p.y-(p.gy||p.s.gy||(p.s===LAMP?17:10)):p.y-8,r=p.lamp?15:p.win?9:11;ctx.globalAlpha=(p.lamp?.5:.25)*d;ctx.drawImage(GLOW,X(p.x-r),Y(y-r),r*2*K,r*2*K)}ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.imageSmoothingEnabled=false};
/* can the hero make it out? In the dark only what is near, lit, or already upon him */
const dkSeen=s=>{if(dn||hero.fly||darkness()<.55)return true;const d=hypot(s.x-hero.x,s.y-hero.y);return d<(hero.oil>time?128:78)||s.mad&&d<135||dkNear(s.x,s.y,50)};
/* of the others he sees only the eyes */
const dkEyes=()=>{if(dn||hero.fly||darkness()<.55)return;for(const s of foes)if(s.hp>0&&!s.gone&&!s.fake&&!s.prop&&s.mode!==2&&!dkSeen(s)){const p=mod(time*.7+s.ph,4.6);if(p<.16)continue;const h=dpH(s.m)*.66,w=max(1.1,dpW(s.m)*.09),x=s.x+s.face*dpW(s.m)*.18,y=s.y-s.z-h,c=s.m.tier>2?'#ff8a5a':'#ffe08a';ctx.globalAlpha=.22;dot(x-w-1.2,y-1.2,2*w+3.4,c);ctx.globalAlpha=.95;dot(x-w,y,1.2,c);dot(x+w,y,1.2,c);ctx.globalAlpha=1}};
