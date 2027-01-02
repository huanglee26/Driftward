'use strict';
/* The fantasy lands made worth the walk (the owner, 2 Jan 2027: "useless and small, without any excitement to what to expect" and "probably a special dungeon").
   Each land has its own monsters (HBWONDER in habitat.js knew them, but no land ever asked), sparks that drift out to meet the traveller, its name on arrival,
   and under its landmark a dungeon of three floors with its own floor, lamps, chest and guardian. Names start with dw. Loaded after labart.js, labyrinth.js and ux.js. */
/* law: the rule of the place (LRLAW has the rules of each monster; here the place decides). lamp and grow: plants of the land (DLART) */
const DWK={
 cap:{name:'Under the Glowcap',law:'bog',ruler:'rotwood',skin:'cave',w:'#35606a',m:'#8ff0dc',lamp:'capa',grow:['cap3','capb','capa'],trap:['snare','darts'],
  f:['#1d3f4a','#28545c','#336a6a'],wall:['#13283a','#2b5a66'],rim:'#5cc4a8',gem:'#8ff0dc',dark:.84,ids:['mossling','mushroom','shriek','beetle','thornbriar','bogwitch','treant'],
  /* threads of light run through the soil */
  pat:(x,y,c,r,T)=>{const m=abs(noise(x/34,y/26,4150)+noise(x/11,y/9,4151)*.3);return m<.022?wlMix(c,T.gem,.75):m<.06?wlMix(c,T.gem,.25):r>.993?[216,255,240]:c}},
 gem:{name:'Inside the Crystal',law:'storm',ruler:'crystalgolem',skin:'ice',w:'#a884e0',m:'#f6e6ff',lamp:'gema',grow:['gem2','gemb','gem1'],trap:['darts','spikes'],
  f:['#4a3c74','#5e4e8e','#7868ac'],wall:['#33265a','#7452a8'],rim:'#e2ccff',gem:'#fbf0ff',dark:.72,ids:['sprite','gleam','windkite','ironbeetle','golem','stormhawk','glassgolem'],
  /* great facets, each with its own shade and a bright edge */
  pat:(x,y,c,r,T)=>{const a=floor((x+y*1.3)/30),b=floor((x-y*1.3)/30),e=min(mod(x+y*1.3,30),mod(x-y*1.3,30));return e<1?wlMix(c,T.gem,.42):lbMul(c,.86+.3*H(a,b,4152))}},
 star:{name:'The Crater',law:'rocks',ruler:'obsidiandrake',skin:'ember',w:'#2a2c4c',m:'#ffe08a',lamp:'ray',grow:['gla1','met','ray'],trap:['jet','floor'],
  f:['#191c3c','#23274f','#2e3468'],wall:['#101228','#3a3f70'],rim:'#8490c4',gem:'#ffe9a0',dark:.86,ids:['sprite','duskmoth','windkite','thornhog','glassgolem','duskstag','skyroc'],
  /* the night sky lies on the floor, and the star has left cracks of gold */
  pat:(x,y,c,r,T)=>{const m=abs(noise(x/46,y/36,4153)+noise(x/13,y/11,4154)*.25);return m<.012?[255,240,190]:m<.03?[200,130,50]:r>.99?[255,255,255]:r>.982?wlMix(c,T.gem,.6):c}}};
for(const k in DWK){const q=DWK[k],th='dl_'+k,h=l=>l.map(rgb);DNK[th]={f:h(q.f),w:h(q.wall),rim:rgb(q.rim),gem:rgb(q.gem),lamp:'dw'+k,dark:q.dark,pat:q.pat,name:q.name,ids:q.ids,boss:[q.ruler],dw:k};HDSKIN[th]={...HDSKIN[q.skin],w:q.w,m:q.m};HDTRAP[th]=q.trap;Object.defineProperty(dnSpr,'dw'+k,{get:()=>dlK(q.lamp).c})}
/* both guardians also know a rule when they rule elsewhere, as every ruler does */
LRLAW.rotwood='bog';LRLAW.crystalgolem='storm';
const dwOf=()=>dn&&DNK[dn.th]?.dw||'';

/* ---------- the way down ---------- */
{const o=dnTheme;dnTheme=s=>s.dl?s.l:o(s)}
{const o=dnEnter;dnEnter=s=>{o(s);if(dn&&s.dl){dn.of=3;dn.back=[s.x+40,s.y+88]}}}
{const o=lrStart;lrStart=()=>{o();const k=dwOf();if(k){dn.ruler=DWK[k].ruler;dn.law=DWK[k].law}}}
{const o=lrBoss;lrBoss=f=>{o(f);if(dwOf())f.hp=f.mhp=round(f.mhp*1.25)}}
{const o=dnTitle;dnTitle=()=>dwOf()&&!dn.lab?DNK[dn.th].name:o()}
/* what grows inside: the land's own plants, with their light */
{const o=lrFill;lrFill=(free,put)=>{const k=dwOf();o(free,put);if(!k)return;const R=dn.R;let lit=0;/* stones of the land instead of brown ones */for(const p of dn.props)if(p.s===dnSpr.spike||MTB[dn.b].includes(p.s))p.s=dlStone(k,p.s===dnSpr.spike?0:1);for(const r of dn.rooms){const[x0,y0]=dnXY(r.x,r.y),[x1,y1]=dnXY(r.x+r.w-1,r.y+r.h-1);for(let i=0;i<2+(r.w>7?1:0);i++){const x=x0+R()*(x1-x0),y=y0+10+R()*(y1-y0-10),G0=DWK[k].grow,g=floor(R()*3),e=dlK(lit?G0[g]:G0.find(n=>DLART[n][2]));if(!free(x,y,8)||hypot(x-dn.goal.x,y-dn.goal.y)<46||hypot(x-dn.in[0],y-dn.in[1])<46||dn.posts.some(p=>hypot(p.x-x,p.y-y)<22)||dn.gifts.some(p=>hypot(p.x-x,p.y-y)<22)||dn.haz.some(p=>hypot(p.x-x,p.y-y)<p.r+10))continue;lit=1;put(e.c,x,y,5,e.l?{glow:e.l[0],gh:e.l[1],gr:e.l[2]}:{})}}}}
/* the first time in a week that the guardian falls, one of the three chests is the rare one */
const dwWeek=k=>!((G.sites['dw'+k]||0)>Date.now()-6048e5);
const dwSure=()=>{const k=dwOf();if(!k||dn.deep||!dwWeek(dn.key))return undefined;G.sites['dw'+dn.key]=Date.now();return'relic'};

/* ---------- arriving ---------- */
/* sparks of the land drift out over its edge, thicker the nearer it is */
const DWFAR=760;let dwName='';
const dwStep=dt=>{if(dn||cfg.mode!=='earth'||hero.fly||sky>.5||cfg.calm&&random()<.6)return;const i=floor(hero.x/DLG),j=floor(hero.y/DLG),q=dlAt(i,j);if(!q)return;const dx=q.x-hero.x,dy=q.y-hero.y,d=hypot(dx,dy*1.1)-q.R;if(d<-60||d>DWFAR||dlIn(q,hero.x,hero.y)>.2)return;
  const near=1-max(0,d)/DWFAR;if(random()>dt*(1+9*near*near))return;const a=atan2(dy,dx)+(random()-.5)*1.5,r=70+random()*90,v=9+random()*8;parts.push({x:hero.x+cos(a)*r,y:hero.y+sin(a)*r,z:6+random()*22,vx:-cos(a)*v,vy:-sin(a)*v,vz:1+random()*3,g:0,t:0,l:2.4+random()*1.6,c:pickFrom(q.D.mote),s:random()<.35?2:1})};
{const o=dlStep;dlStep=dt=>{o(dt);dwStep(dt)}}
const dwSlow=()=>{if(dn||hero.fly||cfg.mode!=='earth')return;const q=dlOf(hero.x,hero.y),w=q?dlIn(q,hero.x,hero.y):0;if(w>.6&&dwName!==q.s.key){dwName=q.s.key;if(cfg.uxPlace&&!foes.some(f=>f.mad))uxBanner(q.D.name,'')}else if(!w)dwName=''};
