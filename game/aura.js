'use strict';
/* How large the hero's blows are (the owner's wish, 28 Dec 2026). Names start with au.
   The base size fits the hero's body, which is about half as tall as the old sprite and grows with rank. Aura widens physical blows and skills,
   Magic Proficiency widens magic. Both also turn single blows into small areas, and let shots pass through more enemies: arrows, bullets and
   physical shots with Aura, a staff's bolts with Magic Proficiency. They come from the lane on the right of the class tree (classes.js). */
const AUFIT=1.12; // reach against body height: the old reach was made for a body of height 1
const AUSTEP=[.12,.13,.15,.2,.25]; // what the five nodes give; all together the old, large look and a little more
const auFit=()=>peSize(hero)[1]*AUFIT;
/* 0 without training, .85 with all five nodes */
const auOf=phys=>max(0,M(phys?'aura':'prof'));
const auSize=phys=>auFit()*(1+auOf(phys));
/* enemies more that a shot passes through */
const auPierce=phys=>{const a=auOf(phys);return a>0?ceil2(a/.2-.001):0};
/* what a single blow does to those beside its target: [radius, share of the damage] */
const auSplash=phys=>{const a=auOf(phys);return a>0?[12+a*22,.25+a*.35]:null};
/* a skill at the hero's size. Distances of shots and falling spells stay: only what the blow itself covers changes */
const auSkill=s=>{const ph=s.ty==='attack',k=auSize(ph),o={...s,au:1,ph};
  if(/^(arc|flurry)$/.test(s.shape))o.range=s.range*k*1.05;else if(/^(nova|spot|field|leap|heal|line)$/.test(s.shape))o.size=max(4,s.size*k*1.1);else if(s.shape==='dash')o.wide=max(6,13*k);
  if(/^(bolt|fan|barrage)$/.test(s.shape)&&/^(bow|gun)$/.test(realEl(s.el)))o.thru=auPierce(true);
  if(/^(bolt|blink|chain)$/.test(s.shape)&&!o.thru)o.splash=auSplash(ph);return o};
let auIn=false;
/* those beside the target of a single blow */
const auNear=(f,s,m,dx,dy)=>{if(!s.splash||auIn)return;auIn=true;const[r,q]=s.splash,c=skCols(s);fx.push({k:'ringfx',x:f.x,y:f.y,t:0,l:.3,c:c[1]});for(const t of[...foes])if(t!==f&&t.hp>0&&!t.gone&&hypot(t.x-f.x,(t.y-f.y)*1.35)<r+t.r*.7)skHit(t,s,m*q,dx,dy,{kb:20,brk:.5});auIn=false};
/* marked ground of a monster fits its own size: small ones strike small places */
const auMark=m=>m.sz>4?1:m.sz===4?.85:.7;
