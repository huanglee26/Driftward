'use strict';
/* Region sets: what the ten story regions of the lore give to a hero who carries their legends (notes/LORE_DRIFTWARD.md, section 8).
   Pieces: the weapon in hand, the second weapon, helmet, armor and trinket from the same region, so five at most.
   Two and three pieces give a bonus taken from the region's tales. With four, its Eldest answers: after 30 hits it appears once and does what
   its tale says, then rests 15 seconds. Loaded after grart.js, before combat.js. Names start with rs. */
const RSNEED=[2,3,4],RSCALL=30,RSREST=15;
/* two, three: [bonuses, an effect 'when:what' or '', extra rule, what the player reads]. eldest: [monster, name, what the player reads] */
const RSET={
 sea:{name:'Swallower of Moons',two:[[['hp',.06],['mdef',.06]]],three:[[['dmg',.14,'night']],'nth8:ward','','Pots and pans against the dark: +14% damage at night, and every 8th hit gives a ward'],eldest:['bakunawa','Bakunawa','rises and swallows the light: heavy dark damage all around, and you heal 10% HP']},
 eas:{name:'Red Lanterns',two:[[['atk',.05],['crit',.015]]],three:[[['buffLen',.12]],'nth6:burn','','Firecrackers: every 6th hit burns. Buffs last 12% longer'],eldest:['nian','Nian','charges through with a roar: enemies burn and flee']},
 sas:{name:'Bane of Serpents',two:[[['def',.06],['mag',.04]]],three:[[['ailRes',.2]],'','serpent','+25% damage to serpents and dragons, +20% ailment resistance'],eldest:['garuda','Garuda','dives from the sky: great damage that breaks shields, double against serpents and dragons']},
 mea:{name:'The Feather and the Fire',two:[[['heal',.12],['mdef',.06]]],three:[[['regen',.01,'low']],'','','Below half HP you heal 1% HP each second'],eldest:['simurgh','Simurgh','comes to her feather: you heal 25% HP, and every ailment leaves you']},
 afr:{name:'Every Story in the World',two:[[['cdr',.03],['xp',.05]]],three:[[['killCd',1],['stch',.05]],'','','Each kill is a story: cooldowns drop by 1 second. Ailments land 5% more often'],eldest:['anansi','Anansi','pulls his web tight: enemies are stunned and slowed, and your cooldowns drop by 3 seconds']},
 nee:{name:'Songs of the Long Winter',two:[[['st',.1],['def',.05]]],three:[[['dmg',.18,'wet']],'nth9:slow','','At home in bad weather: +18% damage in rain and snow. Every 9th hit slows'],eldest:['kraken','Kraken','reaches up from below: enemies take damage and are held fast']},
 weu:{name:'Castles in One Night',two:[[['hp',.07],['counter',.03]]],three:[[['dmg',.15,'ward']],'nth7:ward','','Every 7th hit gives a ward. +15% damage while you have one'],eldest:['melusine','Mélusine','builds you a castle: a ward that takes 30% of your HP in damage']},
 med:{name:'The Labours',two:[[['spd',.05],['opener',.08]]],three:[[['finish',.12]],'','great','What others flee from: +22% damage to great monsters, +12% to enemies below a quarter of their HP'],eldest:['pegasus','Pegasus','lands beside you: 8 seconds of speed, and +35% damage']},
 ame:{name:'Tall Tales',two:[[['atk',.04],['spd',.03]]],three:[[],'','tall','The tale grows in the telling: each kill adds 4% damage for 60 s, up to 24%'],eldest:['paulbunyan','Paul Bunyan','stamps his foot: great damage, a broken stance and stunned enemies']},
 oce:{name:'Children of the Current',two:[[['hp',.04],['spd',.04]]],three:[[['dmg',.12,'shore'],['spd',.08,'shore']],'','','The Ring Current carries you: +12% damage and +8% speed near water'],eldest:['taniwha','Taniwha','guards its people: a wave throws enemies back, and you take 25% less damage for 8 s']}};
/* is water near? looked up once a second */
let rsShoreAt=-9,rsShoreOn=false;
const rsShore=()=>{if(time-rsShoreAt>1||time<rsShoreAt){rsShoreAt=time;rsShoreOn=!!hero.boat||!!hero.wade;for(let r=60;r<=150&&!rsShoreOn;r+=45)for(let a=0;a<8&&!rsShoreOn;a++)if(height(hero.x+cos(a/8*TAU)*r,hero.y+sin(a/8*TAU)*r)<cfg.sea)rsShoreOn=true}return rsShoreOn};
/* ---------- counting ---------- */
let rsSum={},rsFx=[],rsTop='',rsHave={},rsHits=0,rsAt=-99,rsShow=null;
const rsCount=(m=curW(),s=ltGet(G.side))=>{const n={},add=r=>{if(r)n[r]=(n[r]||0)+1};add(m?.reg);if(s&&s.id!==m?.id)add(s.reg);for(const w of grWorn)add(w.reg);return n};
const rsTier=n=>RSNEED.filter(v=>n>=v).length;
/* called by wsCheck, whenever anything worn or carried changes */
const rsCheck=()=>{const old=rsTop;rsHave=rsCount();rsSum={};rsFx=[];rsTop='';for(const r in rsHave){const S=RSET[r],t=rsTier(rsHave[r]);if(!t)continue;for(const[k,v,c]of[...S.two[0],...(t>1?S.three[0]:[])])(rsSum[k]??=[]).push([v,c]);if(t>1&&S.three[1])rsFx.push({lg:lgRead(S.three[1]),hits:0,at:-9});if(t>2)rsTop=r}if(rsTop!==old)rsHits=0};
const rsOn=r=>rsTier(rsHave[r]||0)>1;
/* extra damage that depends on the monster, added to the attachments' */
const rsSnake=f=>/serpent|dragon/.test(f.m.shape);
const rsMul=f=>(rsOn('sas')&&rsSnake(f)?.25:0)+(rsOn('med')&&wsGreat(f)?.22:0)+(rsOn('ame')&&time-wsKillAt<60?.04*min(6,wsKills):0);

/* ---------- the Eldest ---------- */
const rsNear=r=>foes.filter(f=>f.hp>0&&!f.gone&&hypot(f.x-hero.x,(f.y-hero.y)*1.2)<r);
const rsBlow=(r,m,c,f=()=>{},o={})=>{const W=curW();for(const q of rsNear(r)){const x=q.x-hero.x,y=q.y-hero.y,d=hypot(x,y)||1;wpHit(q,m*(o.snake&&rsSnake(q)?2:1),{...W,elem:o.el||W.elem},x/d,y/d,true,{kb:o.kb??60,brk:o.brk??1},{sub:1});if(q.hp>0)f(q)}fx.push({k:'ringfx',x:hero.x,y:hero.y,t:0,l:.6,c:c[1]},{k:'burst',x:hero.x,y:hero.y,r:r*.7,t:0,l:.4,c});if(!cfg.calm)cam.shake=max(cam.shake,2.6)};
const RSDO={
 bakunawa:()=>{rsBlow(105,2.6,elemOf('dark').c,()=>{},{el:'dark'});lgHeal(.1)},
 nian:()=>{rsBlow(100,1.5,elemOf('fire').c,f=>ail(f,'burn',2.4),{el:'fire'});const f=rsNear(120)[0];if(f)for(const q of rsNear(120))LGDO.fear[2](q)},
 garuda:()=>rsBlow(105,2.3,elemOf('wind').c,f=>chipShield(f,maxShield(f.m)*.2),{el:'wind',snake:true,brk:2}),
 simurgh:()=>{lgHeal(.25);for(const k in hail)hail[k]=0;fx.push({k:'column',x:hero.x,y:hero.y,t:0,l:.8,c:['#ffffff','#fff3b0']})},
 anansi:()=>{for(const f of rsNear(130)){ail(f,'stun',1,1.6);ail(f,'slow',1,5);fx.push({k:'zap',x:hero.x,y:hero.y-20,x1:f.x,y1:f.y-8,t:0,l:.5,c:['#ffffff','#f3eee0','#9a94b8'],s:floor(random()*999)})}for(const k in cds)cds[k]-=3},
 kraken:()=>rsBlow(110,1.9,elemOf('water').c,f=>{ail(f,'stun',1,1.8);ail(f,'slow',1,4)},{el:'water',kb:0}),
 melusine:()=>{hero.ward=max(hero.wardT>0?hero.ward:0,maxHp()*.3);hero.wardT=12;fx.push({k:'column',x:hero.x,y:hero.y,t:0,l:.8,c:['#ffffff','#bff0ff']})},
 pegasus:()=>{hero.haste=max(hero.haste||0,8);hero.might=max(hero.mightT>0?hero.might:1,1.35);hero.mightT=max(hero.mightT||0,8);fx.push({k:'column',x:hero.x,y:hero.y,t:0,l:.8,c:['#ffffff','#ffe27a']})},
 paulbunyan:()=>{rsBlow(110,2.2,elemOf('earth').c,f=>{chipShield(f,maxShield(f.m)*.25);ail(f,'stun',1,1.2)},{el:'earth',brk:3});fx.push({k:'crack',x:hero.x,y:hero.y,t:0,l:1,s:floor(random()*99)})},
 taniwha:()=>{rsBlow(115,1.8,elemOf('water').c,()=>{},{el:'water',kb:260});hero.lgGuard=max(hero.lgGuard||0,time+8)}};
/* counts direct hits; the call comes with the thirtieth */
const rsStrike=()=>{if(!rsTop)return;rsHits=min(RSCALL,rsHits+1);if(rsHits<RSCALL||time-rsAt<RSREST&&time>=rsAt)return;const[id,name]=RSET[rsTop].eldest;rsHits=0;rsAt=time;rsShow={id,t:0,face:hero.flip};fx.push({k:'num',x:hero.x,y:hero.y-46,t:0,l:1.5,n:name+'!',c:'#ffe27a'});RSDO[id]()};
const rsStep=dt=>{if(rsShow&&(rsShow.t+=dt)>1.5)rsShow=null};
/* the Eldest appears behind the hero, larger than in the wild, half made of light. Drawn before everything that stands, so it never hides the fight */
const rsDraw=()=>{if(!rsShow)return;const m=MONS[rsShow.id],b=m.box,t=rsShow.t/1.5,z=1.6,w=round(b[2]*z),h=round(b[3]*z),up=cfg.calm?0:round(-14*(1-(1-min(1,t*3))**2)-5*sin(t*4)),fl=rsShow.face>0;ctx.globalAlpha=.78*min(1,t*6)*min(1,(1-t)*3);ctx.drawImage(fl?ATF:AT,fl?AW-b[0]-b[2]:b[0],b[1],b[2],b[3],X(round(hero.x)-(w>>1)),Y(round(hero.y)-h-2+up),w*K,h*K);ctx.globalAlpha=1};

/* ---------- what the player reads ---------- */
const rsCard=reg=>{const S=RSET[reg],n=rsHave[reg]||0,t=rsTier(n),d=E('div','wsb'),h=E('b','',S.name+', '+n+' of 5');h.style.color='#7a2f5a';d.append(h);const L=[mText(S.two[0]),S.three[3]+'.',S.eldest[1]+' '+S.eldest[2]+'. Comes with every '+RSCALL+'th hit, at most every '+RSREST+' s.'];L.forEach((x,i)=>d.append(E('small',i<t?'on':'off',RSNEED[i]+': '+x)));return d};
/* the same box folded away inside an item */
const rsFold=reg=>{const n=rsHave[reg]||0,[f,x]=bgFold('tell '+reg,'Set: '+RSET[reg].name,false,n+' of 5');x.append(rsCard(reg));return f};
