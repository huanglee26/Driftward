'use strict';
/* Gear on the ground (the owner, 30 Dec 2026; UI chat). Names start with ul.
   A monster that is KILLED may drop a weapon, armor or a trinket; a monster that is SEALED drops nothing (seal.js). What drops, and how often, is decided
   by felled in rpg.js and the tables of loot.js and gear.js, as before. Here it leaps out, lies on the ground and glows:
   its colour and its beam tell the rarity, one small light circles it for each attachment (green I, blue II, orange III, as in the bag).
   Walk up to it to take it. Nothing is ever lost: left behind, it comes to the hero by itself, and what still lay there when the game was closed
   (G.drops) is given at the next start. */
const ULC=[['#efe8da','#a79f94'],['#8ae88a','#3f9a52'],['#7cc4ff','#2f74c8'],['#d0a0ff','#8446d0'],['#ffc65a','#d07a18'],['#ff8a72','#d8362c']],ULG=['','#8ff09a','#7cc8ff','#ffb347'];
const ULAIR=.55,ULREST=1.1,ULNEAR=24,ULFAR=400,ULKEEP=60,ULPULL=.4;
let ulList=[];
const ulGet=id=>wkGet(id)||ltGet(id)||grGet(id),ulTake=id=>wkGet(id)?wkTake(id):ltGet(id)?takeWeapon(id):grTake(id);
const ulRoll=(rare,ruin)=>{rare=rare||!ruin&&!!dn&&random()<PYDEEP;return random()<.5?ruin?wsRuin():findWeapon(rare):grFind(rare,ruin)};
const ulDrops=()=>Array.isArray(G.drops)?G.drops:G.drops=[];
/* puts one piece on the ground beside the monster, on the side away from the hero if it can, so that it is seen */
const ulDrop=(s,id)=>{const w=ulGet(id);if(!w)return;const a0=atan2(s.y-hero.y,s.x-hero.x)+(random()-.5)*1.6;let x=s.x,y=s.y;
  find:for(const r of[24,16,9])for(const d of[0,.7,-.7,1.5,-1.5,2.4,-2.4,3.1]){const u=s.x+cos(a0+d)*r,v=s.y+sin(a0+d)*r*.8;if(!blocked(u,v,4,1)&&!ulList.some(o=>hypot(o.x-u,o.y-v)<14)){x=u;y=v;break find}}
  ulDrops().push(id);const p=w.parts||[];ulList.push({id,w,fx:s.x,fy:s.y-6,x,y,t:0,rar:clamp(w.rar||0,0,5),p,seed:random()*9,far:0,go:0});save();return ulList[ulList.length-1]};
const ulGive=o=>{const l=ulDrops(),i=l.indexOf(o.id);if(i>=0)l.splice(i,1);const c=ULC[o.rar];const t=ulTake(o.id);fx.push({k:'ringfx',x:hero.x,y:hero.y,t:0,l:.35,c:c[0]});return t};
const ulStep=dt=>{if(!ulList.length)return;const done=[];for(const o of ulList){const was=o.t;o.t+=dt;if(was<ULAIR&&o.t>=ULAIR){puff(o.x,o.y,6+o.rar*4,ULC[o.rar][0],36+o.rar*6,40);if(o.rar>=3)fx.push({k:'ringfx',x:o.x,y:o.y,t:0,l:.45,c:ULC[o.rar][0]});if(o.rar>=4&&!cfg.calm)cam.shake=max(cam.shake,1.6)}
    if(!o.go){const d=hypot(o.x-hero.x,o.y-hero.y);if(d>ULFAR||hero.fly||o.t>ULKEEP&&!foes.some(f=>f.mad&&!f.gone&&f.hp>0)){done.push(o);continue}if(o.t>=ULREST&&d<ULNEAR&&G.hp>0)o.go=1e-6}
    if(o.go){o.go+=dt;if(o.go>=ULPULL)done.push(o)}}
  if(done.length){ulList=ulList.filter(o=>!done.includes(o));const t=done.map(ulGive);say(t.length>2?'You picked up '+t.length+' things.':t.join(' '),4200);save()}};
/* ---------- drawing ---------- */
const ulPics=new Map(),ulPic=o=>{let c=ulPics.get(o.id);if(!c){const s=o.w.wk?wkSmall(o.w.wk):ltGet(o.id)?wpIcon(o.id,32):grIcon(o.id,32),n=20,z=min(1,(n-2)/max(s.width,s.height)),w=max(1,round(s.width*z)),h=max(1,round(s.height*z)),[k,g]=cv(w+2,h+2);g.imageSmoothingEnabled=false;const[t,q]=cv(w+2,h+2);q.imageSmoothingEnabled=false;q.drawImage(s,1,1,w,h);q.globalCompositeOperation='source-in';q.fillStyle=ULC[o.rar][0];q.fillRect(0,0,w+2,h+2);for(const[x,y]of[[1,0],[-1,0],[0,1],[0,-1]])g.drawImage(t,x,y);g.drawImage(s,1,1,w,h);if(ulPics.size>80)ulPics.clear();ulPics.set(o.id,c=k)}return c};
const ulGlows={},ulGlow=r=>ulGlows[r]??=(()=>{const[c,g]=cv(48,28);for(let y=0;y<28;y++)for(let x=0;x<48;x++){const d=hypot((x-23.5)/24,(y-13.5)/14);if(d<1){const v=(1-d)**1.5,q=floor(v*6+((x+y)%2)*.5)/6;if(q>0){g.globalAlpha=q*.85;g.fillStyle=v>.6?'#ffffff':ULC[r][v>.25?0:1];g.fillRect(x,y,1,1)}}}return c})();
/* its own light: the shape of the thing, three points wider, in the colour of its rarity */
const ulHalos=new Map(),ulHalo=o=>{let c=ulHalos.get(o.id);if(!c){const s=ulPic(o),w=s.width+8,h=s.height+8,[t,q]=cv(w,h);q.drawImage(s,4,4);q.globalCompositeOperation='source-in';q.fillStyle=ULC[o.rar][1];q.fillRect(0,0,w,h);const[k,g]=cv(w,h);for(const[r,a]of[[3,.2],[2,.3],[1,.5]]){const[u,v]=cv(w,h);for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++)if(hypot(x,y)<=r+.3)v.drawImage(t,x,y);g.globalAlpha=a;g.drawImage(u,0,0)}if(ulHalos.size>80)ulHalos.clear();ulHalos.set(o.id,c=k)}return c};
/* top: once more over the dark of the night, so that it shines */
const ulDraw=(o,top)=>{const[A,B]=ULC[o.rar],n=o.p.length,sum=o.p.reduce((s,p)=>s+p.n,0),pic=ulPic(o),calm=cfg.calm;
  if(o.t<ULAIR){/* it leaps out of the monster and turns in the air */const q=o.t/ULAIR,at=u=>[o.fx+(o.x-o.fx)*u,o.fy+(o.y-o.fy)*u-sin(u*Math.PI)*26-6*u];for(let j=1;j<7;j++){const[x,y]=at(max(0,q-j*.06));ctx.globalAlpha=(1-j/7)*.9;dot(x-1,y-1,j<3?2:1,j%2?A:B)}const[x,y]=at(q);ucSpr(pic,x,y,calm?1:cos(q*TAU*1.5),1);return}
  const q=o.go?clamp(o.go/ULPULL,0,1)**2:0,u=min(1,(o.t-ULAIR)/.35),x=o.x+(hero.x-o.x)*q,g0=o.y+(hero.y-o.y)*q,bob=calm?0:sin(time*2.6+o.seed)*1.4,y=g0-11-bob-(1-u)*sin(u*Math.PI)*8-q*4,a=1-q,pulse=calm?1:.86+.14*sin(time*(2+o.rar*.35)+o.seed);
  /* the light on the ground: wider for rare things, stronger with every attachment */
  const R=(o.w.wk?.6:1)*(.62+o.rar*.13+sum*.025)*u*(1-.4*q);ucSpr(ulGlow(o.rar),x,g0,R*pulse,R*pulse,min(1,(.62+.07*o.rar+.05*sum)*a));
  if(!top)lamps.push({x,y:g0+6,s:null,dim:min(.5,.1+.05*o.rar+.02*sum)});
  /* a beam from Rare on, or with four attachments; the higher the rarity the higher it stands */
  if(a>.02&&(o.rar>=2||n>=4)){const h=round((10+o.rar*10+sum*2)*u*(o.w.wk?.6:1)),w=2+(o.rar>>1);for(let i=0;i<h;i++){const v=1-i/h,k=w+(i<5?5-i:0);const m=(i+floor(time*14))%7<1&&!calm;for(const[e,c,z]of[[4,B,.34],[1,A,.62],[-(k>>1),'#ffffff',m?.95:.7]]){const l=max(1,k+e);ctx.globalAlpha=z*v**.8*a*pulse;ctx.fillStyle=c;ctx.fillRect(X(x-l/2),Y(g0-i),l*K,K)}}ctx.globalAlpha=1}
  /* Unique and Legendary: slow rays behind it */
  if(o.rar>=4&&a>.05){const m=o.rar===5?8:5;for(let i=0;i<m;i++){const t=i/m*TAU+(calm?0:time*.7),L=(o.rar===5?19:15)*u*(i%2?.72:1);for(let r=7;r<L;r+=1.5){ctx.globalAlpha=(1-r/L)*.85*a;dot(x+cos(t)*r,y+sin(t)*r,r<11?2:1,r<10?'#fff6d8':A)}}ctx.globalAlpha=1}
  const orbit=front=>{for(let i=0;i<n;i++){const t=i/n*TAU+(calm?.5:time*1.7)+o.seed,d=sin(t);if(d>0!==front)continue;ctx.globalAlpha=a*u;const X1=x+cos(t)*14,Y1=y+3+d*5;dot(X1-1.5,Y1-1.5,3,'#231c3a');dot(X1-1,Y1-1,2,ULG[o.p[i].n]||ULG[1])}ctx.globalAlpha=1};
  orbit(false);if(!top)shade(SH.s,x,g0,.25);if(o.rar||n)ucSpr(ulHalo(o),x,y,1-.5*q,1-.5*q,min(1,.45+.09*o.rar+.05*sum)*pulse*a);ucSpr(pic,x,y,1-.5*q,1-.5*q,1);orbit(true);
  /* sparks rise from it */
  if(!calm&&a>.3)for(let i=0;i<o.rar+(sum>>1);i++){const v=(time*(.45+i%3*.12)+i*.37+o.seed)%1;ctx.globalAlpha=(1-v)*a;dot(x+sin(i*2.4+o.seed)*(8+o.rar),g0-2-v*(14+o.rar*5),1,i%2?'#ffffff':A)}ctx.globalAlpha=1};
const ulItems=list=>{for(const o of ulList)if(o.x>OX-40&&o.x<OX+VW+40&&o.y>OY-20&&o.y<OY+VH+80)list.push({y:o.y,d:()=>ulDraw(o)})};
/* names over everything: of what lies near, so that a crowd of drops stays readable */
const ulNames=()=>{if(darkness()>.15)for(const o of ulList)if(!(hypot(o.x-hero.x,o.y-hero.y)<12&&o.y<hero.y))ulDraw(o,1);for(const o of ulList)if(o.t>ULAIR+.1&&!o.go&&hypot(o.x-hero.x,o.y-hero.y)<150)label(o.w.name,o.x,o.y+9,9,ULC[o.rar][0])};
/* what was still on the ground when the game was closed */
const ulStart=()=>{const l=ulDrops().filter(ulGet);G.drops=[];if(!l.length)return;let t='';for(const id of l)t=ulTake(id);setTimeout(()=>say(l.length>1?'You picked up the '+l.length+' things you had left on the ground.':t,4200),2500);save()};
