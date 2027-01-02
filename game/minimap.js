'use strict';
/* The minimap (the owner's wish, 27 Dec 2026): the land around the hero, towns, roads, people, monsters and the way to the destination.
   The ground is painted a few rows at a time on a sheet larger than the window and only repainted when the hero nears its edge.
   Tap it for the big map. Loaded after bag.js. Names start with mm. */
const MMC=18,MMV=48,MMB=84,[mmA,mmAg]=cv(MMB,MMB),[mmN,mmNg]=cv(MMB,MMB),mmc=$('mini'),mmg=mmc.getContext('2d');
let mmWet=new Uint8Array(MMB*MMB),mmX=NaN,mmY=0,mmJob=null,mmAt=0,mmSky=false;mmc.width=mmc.height=MMV*2;mmg.imageSmoothingEnabled=false;
const mmWrap=d=>cfg.mode==='earth'?d-round(d/WW)*WW:d;
/* world to sheet: the sheet starts at mmX, mmY */
function*mmPaint(x0,y0){const im=mmNg.createImageData(MMB,MMB),D=im.data,wet=new Uint8Array(MMB*MMB),earth=cfg.mode==='earth',pk=peakAt();for(let j=0;j<MMB;j++){for(let i=0;i<MMB;i++){const x=x0+(i+.5)*MMC,y=y0+(j+.5)*MMC,e=height(x,y),o=(j*MMB+i)*4;let c;if(dn){const a=floor((x-DNX)/DNT),b=floor((y-DNY)/DNT)-8,on=a>=0&&b>=0&&a<DNN&&b<DNN&&dn.seen[b*DNN+a];c=!on||e>pk?[20,16,30]:DNK[dn.th].f[2]}else if(e<cfg.sea){wet[j*MMB+i]=1;c=SEA[clamp(floor((cfg.sea-e)/.07),0,3)]}else if(earth&&roadAt(x,y)<9)c=[205,182,132];else{const b=BIOMES[biomeAt(x,y)];c=e>pk?b.face[1]:e<cfg.sea+.035?[226,206,150]:dlTone(pvGround(BIOMES.indexOf(b),x,y),x,y)}D[o]=c[0];D[o+1]=c[1];D[o+2]=c[2];D[o+3]=255}if(j%3===2)yield}
  mmNg.putImageData(im,0,0);const g=mmNg,X=x=>mmWrap(x-x0)/MMC,Y=y=>(y-y0)/MMC,cx=x0+MMB*MMC/2,cy=y0+MMB*MMC/2;
  if(earth)for(const t of townsNear(cx,cy,MMB*MMC*.75)){settle(t);const x=X(t.x),y=Y(t.y),R=t.rad/MMC;g.save();g.beginPath();g.ellipse(x,y,R,R/1.12,0,0,TAU);g.clip();g.globalAlpha=.82;g.fillStyle='#cdb98f';for(let j=max(0,floor(y-R));j<min(MMB,y+R);j++)for(let i=max(0,floor(x-R));i<min(MMB,x+R);i++){if(!wet[j*MMB+i])g.fillRect(i,j,1,1)}g.globalAlpha=1;if(mdPlanned(t)||isBig(t))pnLand(g,t,x,y,1/MMC);g.strokeStyle='#efe3c2';g.lineWidth=1;
      if(mdPlanned(t)){for(const s of mdPlan(t).seg){if(s[5]>3)continue;g.beginPath();g.moveTo(x+s[0]/MMC,y+s[1]/MMC);g.lineTo(x+s[2]/MMC,y+s[3]/MMC);g.stroke()}}else if(isBig(t)){const P=cityPlan(t);g.beginPath();g.moveTo(x-R,y);g.lineTo(x+R,y);g.moveTo(x,y-R);g.lineTo(x,y+R);g.stroke();pnTrace(g,x,y,1/MMC,P,pnOut,P.R2);g.stroke();if(P.wall){g.strokeStyle='#7d6f6a';g.lineWidth=1.6;pnTrace(g,x,y,1/MMC,P,pnIn,P.R1);g.stroke()}}g.restore();yield}
  mmAg.drawImage(mmN,0,0);mmX=x0;mmY=y0;mmWet=wet}
const mmDot=(x,y,c,r)=>{x=round(x);y=round(y);mmg.fillStyle='#231c3a';mmg.fillRect(x-r-1,y-r-1,r*2+2,r*2+2);mmg.fillStyle=c;mmg.fillRect(x-r,y-r,r*2,r*2)};
const mmDraw=()=>{const S=MMV*2,half=MMV*MMC/2;if(hero.fly){/* from the sky: the coast, much farther out */const z=CELL*.4;paintEarth(mmg,S,S,hero.x-S/2*z,hero.y-S/2*z,z,true)}
  else{const far=()=>abs(mmWrap(hero.x-mmX-MMB*MMC/2))>(MMB-MMV)/2*MMC||abs(hero.y-mmY-MMB*MMC/2)>(MMB-MMV)/2*MMC;if(!(mmX===mmX)||far()||dn&&dn.fresh){if(dn)dn.fresh=0;if(!mmJob)mmJob=mmPaint(hero.x-MMB*MMC/2,hero.y-MMB*MMC/2)}mmg.fillStyle='#3a6f80';mmg.fillRect(0,0,S,S);if(mmX===mmX)mmg.drawImage(mmA,round(mmWrap(mmX-hero.x+half)/MMC*2),round((mmY-hero.y+half)/MMC*2),MMB*2,MMB*2);
    const at=(o,c,r)=>{const x=(mmWrap(o.x-hero.x)+half)/MMC*2,y=(o.y-hero.y+half)/MMC*2;if(x>2&&y>2&&x<S-2&&y<S-2)mmDot(x,y,c,r)};
    for(const s of sitesNear(hero.x,hero.y,half*1.4))if(G.sites['f'+s.key]||G.sites['m'+s.key])at(s,dfIs(s)?DFLOOK[s.kind]:'#b99cff',2);svMini(mmg,o=>{const x=(mmWrap(o.x-hero.x)+half)/MMC*2,y=(o.y-hero.y+half)/MMC*2;return x>6&&y>6&&x<S-6&&y<S-6?[x,y]:null});for(const f of folk)if(!f.vil)at(f,'#ffd25e',2);for(const f of foes)if(f.hp>0&&!f.gone&&dkSeen(f))at(f,f.mad?'#ff5a3c':'#c98d7a',f.m.area==='boss'?3:2)}
  const c=S/2,g=goal();if(g){const u=hero.fly?CELL*.4:MMC/2,x=g.dx/u,y=g.dy/u,k=min(1,(c-6)/max(abs(x),abs(y),1));mmDot(c+x*k,c+y*k,'#9a78f0',3)}
  /* the hero: an arrow that points where he looks */const a=mmTurn();mmg.save();mmg.translate(c,c);mmg.rotate(a);mmg.beginPath();mmg.moveTo(7,0);mmg.lineTo(-5,-5);mmg.lineTo(-2,0);mmg.lineTo(-5,5);mmg.closePath();mmg.fillStyle='#fff';mmg.strokeStyle='#231c3a';mmg.lineWidth=2;mmg.lineJoin='round';mmg.stroke();mmg.fill();mmg.restore()};
let mmA0=Math.PI/2;const mmTurn=()=>{if(hypot(aim.x,aim.y)>.2)mmA0=Math.atan2(aim.y,aim.x);return mmA0};
const mmTick=now=>{requestAnimationFrame(mmTick);if($('miniBox').classList.contains('shut')||!$('loading').hidden||SHEETS.some(s=>!$(s).hidden))return;if(mmJob&&mmJob.next().done)mmJob=null;if(now-mmAt<(hero.fly?250:100))return;mmAt=now;mmDraw()};
const mmFold=()=>{const on=bgIsOpen('minimap',true),b=$('miniF');$('miniBox').classList.toggle('shut',!on);b.setAttribute('aria-expanded',on);b.setAttribute('aria-label',on?'Hide the minimap':'Show the minimap')};
$('miniF').onclick=()=>{bgSetFold('minimap',$('miniBox').classList.contains('shut'));mmFold()};$('miniB').onclick=()=>open('mapSheet');mmFold();
/* the panel at the top left grows when it names a target, and the minimap makes room */
new ResizeObserver(()=>document.body.style.setProperty('--chip',$('chip').offsetHeight+'px')).observe($('chip'));
requestAnimationFrame(mmTick);
