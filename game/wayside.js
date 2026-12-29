'use strict';
/* Places between towns, from the lore (notes/LORE.md 2, 7, 9): wayside inns, shrines, ruins, light veins, blighted groves.
   One may stand in each square of SG art pixels; where and what depends only on the square, so the world is the same for everyone.
   Loaded after geo.js and before rpg.js. */
const SG=1920,SITE={inn:['Wayside inn','Rest'],shrine:['Shrine','Pray'],ruin:['Old ruins',''],vein:['Light vein','Touch'],blight:['Blighted grove','']};
const SPR=(()=>{const p={o:'#2b1f3d',g:'#8f8794',G:'#6d6577',l:'#c8c2bd',c:'#8ff4ff',C:'#37b7d6',w:'#ffffff',s:'#d8c49a',S:'#a98d62',b:'#6b5d63',B:'#4d434d',y:'#ffd25e',r:'#c4553f'};
  const pillar=strs(['.oooooooooooo.','ollllllllllggo','olgggcggcgggGo','oGGGGGGGGGGGGo','.oooolllgoooo.','....olcggo....','....olgcgo....','....olcggo....','....olgggo....','....olggGo....','....olggGo....','....olggGo....','...oollgGoo...','..ollllggGGo..','..oooooooooo..'],p);
  const bowl=strs(['..oooooo..','.oyrryyro.','ollllllggo','.ollgggGo.','..oooooo..'],p),col=strs(['.oooooooo.','olllggggGo','.oooooooo.','..olsgGo..','..olggGo..','..olsgGo..','..olggGo..','..olggGo..','..olsgGo..','..olggGo..','..olggGo..','.oooooooo.','olllggggGo','oooooooooo'],p),stump=strs(['...oo.ooo.','..olgolGo.','..olggGo..','..olsgGo..','.oooooooo.','olllggggGo','oooooooooo'],p);
  const slab=strs(['...ooooooo....','..olllllggoo..','.ollgggggGGGo.','.oGGGGGGGGGGo.','..oooooooooo..'],p),cry=strs(['.....oo.....','....owco....','....owco.oo.','.oo.occoowco','owcoowcoocCo','occoocCoocCo','ocCoocCoocCo','ocCoocCoocCo','.oCCoCCoCCo.','..oooooooo..'],p),sign=strs(['.oooooooo.','osssssssso','osSSSSSSso','osssssssso','.oooooooo.','....oS....','....oS....','....oS....','....oo....'],p),bell=strs(['.oooooooooo.','oSSSSSSSSSSo','.oooooooooo.','.oS..oo..So.','.oS.oyyo.So.','.oSoyyyyoSo.','.oSoyyyyoSo.','.oS.orro.So.','.oS......So.','.oS......So.','.oS......So.','.oo......oo.'],p);
  const dead=[[26,30],[22,26]].map(([w,h],k)=>{const[c,g]=cv(w,h);const L=(x0,y0,x1,y1,s)=>{for(const[q,col]of[[s+2,'#2b2a33'],[s,'#8b8a90']])for(let i=0;i<=20;i++){g.fillStyle=col;g.fillRect(round(x0+(x1-x0)*i/20-q/2),round(y0+(y1-y0)*i/20-q/2),q,q)}};const m=w/2;L(m,h-3,m,h*.42,3);L(m,h*.55,m-8+k*2,h*.2,1);L(m,h*.5,m+8-k,h*.14,1);L(m,h*.42,m-2,3,1);return c});
  return{pillar,bowl,col,stump,slab,cry,sign,bell,dead}})();
const siteMemo=new Map();
/* the place in square i, j, or null */
const siteAt=(i,j)=>{if(cfg.mode!=='earth')return null;const m=mod(i,WW/SG),key=m+','+j;let s=siteMemo.get(key);if(s===undefined){const raw=wlRaw;wlRaw=true;s=null;if(H(m,j,901)<.72){for(let k=0;k<6&&!s;k++){const x=round(m*SG+260+H(m,j,910+k)*(SG-520)),y=round(j*SG+260+H(m,j,920+k)*(SG-520));if(y<CELL*6||y>WH-CELL*8)break;const e=height(x,y);if(e<cfg.sea+.05||solidGround(x,y)||shoreAt(x,y)<60)continue;
        let ok=true;for(let a=0;a<8&&ok;a++){const u=x+cos(a*.785)*46,v=y+sin(a*.785)*38;if(height(u,v)<cfg.sea+.03||solidGround(u,v))ok=false}if(!ok||townsNear(x,y,260).length)continue;
        const r=H(m,j,902),road=roadAt(x,y);if(road<44)continue;const kind=road<420?(r<.62?'inn':r<.82?'shrine':'ruin'):r<.3?'shrine':r<.62?'ruin':r<.84?'vein':'blight';s={x,y,kind,key,m,j}}}wlRaw=raw;trim(siteMemo,3000);siteMemo.set(key,s)}
  if(!s||m===i)return s;return{...s,x:s.x+(i-m)*SG}};
const sitesNear=(x,y,r)=>{if(cfg.mode!=='earth'||y>WH)return[];const out=wlNear(x,y,r);for(let j=floor((y-r)/SG);j<=floor((y+r)/SG);j++)for(let i=floor((x-r)/SG);i<=floor((x+r)/SG);i++){const s=siteAt(i,j);if(s&&hypot(s.x-x,s.y-y)<r)out.push(s)}return out};
const siteProps=s=>{if(s.wl)return wlProps(s);const h=k=>H(s.m,s.j,k),out=[],put=(q,x,y,r,o)=>out.push({k:'town',x:s.x+x,y:s.y+y,s:q,r,dep:6,...o}),b=biomeAt(s.x,s.y),snow=b===3||b===7;
  if(s.kind==='inn'){const set=snow?SNOWH:HOUSES[floor(h(930)*5)];put(set[2],0,-22,15,{dep:11,win:1});put(set[h(931)<.5?0:1],-38,4,set[h(931)<.5?0:1].width/2-1,{dep:11,win:1});put(WELL,34,-14,6);put(SPR.bell,22,20,5);put(LAMP,-14,-4,3,{dep:3,lamp:1});put(SPR.sign,-22,30,3,{dep:3})}
  if(s.kind==='shrine'){put(SPR.pillar,0,-12,6,{glow:1});put(SPR.bowl,0,2,4,{dep:4});for(const[x,y]of[[-30,-14],[30,-14],[-24,18],[24,18]])put(h(940+x)<.6?SPR.stump:SPR.slab,x,y,5,{dep:4})}
  if(s.kind==='ruin')for(let i=0;i<8;i++){const a=i/8*TAU+.2,v=h(950+i);if(v<.18||i===2)continue;put(v<.5?SPR.col:v<.8?SPR.stump:SPR.slab,round(cos(a)*42),round(sin(a)*32),v<.8?4:6,{dep:4})}
  if(s.kind==='vein')for(const[x,y]of[[0,-6],[-16,6],[17,3],[4,16]])if(h(960+x)<.85||!x)put(SPR.cry,x,y,5,{dep:4,lamp:1});
  if(s.kind==='blight')for(let i=0;i<13;i++){const a=i*2.4,r=10+i*5.2;put(SPR.dead[h(970+i)<.5?0:1],round(cos(a)*r),round(sin(a)*r*.8),4,{dep:4})}
  return out};
/* bare or paved ground round a place: a colour, or null */
const siteGround=(s,x,y,r)=>{if(s.wl)return wlGround(s,x,y,r);const d=hypot(x-s.x,(y-s.y)*1.2)+noise(x/16,y/16,46)*12;if(s.kind==='blight')return d<70?[[142,140,146],[126,124,132]][r>.5?1:0]:null;if(s.kind==='vein')return d<30?[[92,120,150],[78,102,134]][r>.5?1:0]:null;const R=s.kind==='inn'?52:s.kind==='shrine'?34:44;return d<R?s.kind==='inn'?DIRT[r>.5?1:0]:(floor(x/7)+floor(y/6))%2?PAVE[0]:!(floor(x)%7)||!(floor(y)%6)?PAVE[2]:PAVE[1]:null};
const PACT=['We will not hunt you here, and you will not hunt us.','Those who ask first may pass.','Leave bread, and the house is guarded.','The first promise in the world still holds.','No tale told here is ever lost.'];
/* what happens when the hero uses a place */
const siteUse=s=>{if(dnUse(s)||wlUse(s))return;const now=Date.now(),wait=(G.sites[s.key]||0)-now;
  if(s.kind==='inn'){refill();for(const k in hail)hail[k]=0;for(const id in cds)cds[id]=0;say('You rest at the inn until the bell rings. Fully restored.',3200);save()}
  if(s.kind==='shrine'){if(wait>0){say('This shrine is quiet. Come back in '+ceil2(wait/6e4)+' min.');return}G.sites[s.key]=now+6e5;G.hp=maxHp();hero.might=1.2;hero.mightT=120;fx.push({k:'column',x:s.x,y:s.y-6,t:0,l:1,c:['#ffffff','#8ff4ff']});gain(xpPart(.15),0);say('“'+PACT[floor(H(s.m,s.j,903)*PACT.length)]+'” HP restored, damage +20% for 2 minutes.',4600);save()}
  if(s.kind==='vein'){if(wait>0){say('The vein is refilling. Come back in '+ceil2(wait/6e4)+' min.');return}G.sites[s.key]=now+3e5;G.mp=maxMp();G.st=maxSt();fx.push({k:'column',x:s.x,y:s.y,t:0,l:1,c:['#ffffff','#37b7d6']});puff(s.x,s.y-6,30,'#8ff4ff',60,80);say('Light from the Wellspring fills you. Mana and stamina restored.',3600);save()}};
let siteHere=null;
const siteSlow=()=>{if(dn){dnSlow();return}const l=hero.fly?[]:sitesNear(hero.x,hero.y,150).sort((a,b)=>hypot(a.x-hero.x,a.y-hero.y)-hypot(b.x-hero.x,b.y-hero.y));siteHere=l[0]||null;if(!siteHere||hypot(siteHere.x-hero.x,siteHere.y-hero.y)>95)return;const k='f'+siteHere.key;if(!G.sites[k]){G.sites[k]=1;G.found++;const l=round(15+LV*2.5);gain(xpPart(.25),l);if(siteHere.wl)say(wlName(siteHere)+'. '+l+' Lumens.',3000);else say('You found '+(siteHere.kind==='ruin'?'old ruins':(siteHere.kind==='inn'?'an ':'a ')+(siteHere.kind==='inn'?'inn':SITE[siteHere.kind][0].toLowerCase()))+'. '+l+' Lumens.',2800)}
  /* once a site is known its ruin holds a chest, refilled weekly like any other */};
const siteChest=()=>{wlChests();for(const s of sitesNear(hero.x,hero.y,700))if(s.kind==='ruin'){const key='s:'+s.key;if(chestFull(key)&&!chests.some(c=>c.key===key))chests.push(siteChest.m?.key===key?siteChest.m:siteChest.m={x:s.x,y:s.y,key})}};
/* the Ring Current carries sparks north through the southern seas, and a few shine on any sea at night */
const sparkStep=dt=>{rmStep(dt);cuAhead();if(cfg.mode!=='earth'||sky>.5)return;const la=latOf(hero.y),near=la<-46&&la>-64?1:isNight()?.12:0;if(near&&random()<dt*9*near){const x=cam.x+(random()-.5)*VW,y=cam.y+(random()-.5)*VH;if(height(x,y)<cfg.sea-.03)parts.push({x,y,z:1,vx:2,vy:-9,vz:3,g:0,t:0,l:2.6,c:random()<.6?'#c9fbff':'#fff3b0',s:random()<.3?2:1})}};
const overWindmere=()=>cfg.mode==='earth'&&hero.boat&&(q=>q[0]>53.4&&q[0]<56&&q[1]>1&&q[1]<6)([latOf(hero.y),lonOf(hero.x)]);
/* a new hero is a Drifter, washed up on the beach nearest to a town */
const drifterStart=t=>{for(let r=t.core+60;r<7000;r+=40)for(let i=0,n=max(10,floor(r/60));i<n;i++){const a=i/n*TAU,x=round(t.x+cos(a)*r),y=round(t.y+sin(a)*r);if(shoreD(...bend(x,y,[0,0]))>70)continue;const e=height(x,y);if(e>cfg.sea+.004&&e<cfg.sea+.04&&!solidGround(x,y)&&!blocked(x,y,6))return[x,y]}return[t.x,t.y+30]};
