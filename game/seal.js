'use strict';
/* Sealing and what becomes of the cards (the owner's wishes, 27 Dec 2026).
   Sealing: one tap throws the card and a ring of light closes around the monster. Broken, stopped or weakened monsters are easier, rarer ones harder.
   The Eldest (Legendary monsters and bosses) can only be sealed while broken, and three rings must hold, one after the other.
   Cards: one kept card of each kind, with a level, a rank and a look, and spare copies. A spare fed to any card gives levels; a spare of the same kind
   also raises its rank. Level and rank together let it evolve (game/evo.js). The kept card itself can never be fed. Loaded after bag.js. Names: sl. */
/* ---------- the odds ---------- */
const SLTIER=[1,1,.9,.75,.55,.42],slGreat=m=>isBoss(m)||m.tier>4;
const slWhy=f=>{const l=[],a=f.ail||{};if(f.broke>0)l.push(['broken',1.4]);if(a.sleep>0)l.push(['asleep',1.25]);else if(a.freeze>0)l.push(['frozen',1.25]);else if(a.stun>0)l.push(['stunned',1.25]);else for(const k in a)if(a[k]>0){l.push([(AIL[k]?.[0]||'ailing').toLowerCase(),1.08]);break}if(f.m.weak.every(k=>knows(f.m,k)))l.push(['weakness known',1.1]);return l};
const slChance=f=>{if(slGreat(f.m)&&!(f.broke>0))return 0;const left=f.hp/f.mhp,gap=f.lv-LV,up=gap>5?max(.1,1-(gap-5)*.06):1,R=slGreat(f.m)?SLTIER[5]:SLTIER[f.m.tier],w=min(1.7,slWhy(f).reduce((n,q)=>n*q[1],1));return clamp(((.08+.82*(1-left)**1.6)*up*(f.shiny?.8:1)*w+M('seal'))*R,.01,.95)};
const slText=f=>slGreat(f.m)&&!(f.broke>0)?'Break it first':'Seal '+round(slChance(f)*100)+'%';
/* the line under the health bar while a monster can be sealed */
const slHint=f=>{if(slGreat(f.m)&&!(f.broke>0))return f.m.name+' can only be sealed while its shield is broken';const l=slWhy(f).map(q=>q[0]);return l.length?'Easier to seal: '+l.join(', '):'Easier to seal if broken, stunned or asleep'};

/* ---------- the card in the air ---------- */
const SLFLY=.3,SLHOLD=.75,slRings=f=>slGreat(f.s.m)?3:1;
const slThrow=s=>{if(s.gone||s.hp<=0)return;if(slGreat(s.m)&&!(s.broke>0)){say(s.m.name+' is one of the great ones. Break its shield, then seal it.');return}const p=slChance(s),n=slGreat(s.m)?3:1;s.gone=true;fx.push({k:'seal',x:hero.x,y:hero.y-10,s,t:0,l:SLFLY+SLHOLD*n+.1,p,each:p**(1/n),held:0})};
const slCaught=s=>{const m=s.m,first=!G.cards[m.id];s.dead=-1;s.hp=0;if(first){G.cards[m.id]=1;G.mon[m.id]={lv:s.lv,xp:0,rank:0,ate:0,st:1,sp:[]}}else{const c=slCard(m.id);G.cards[m.id]++;let l=s.lv;if(l>c.lv){[l,c.lv]=[c.lv,l];c.xp=0}c.sp.push(l)}G.seals++;if(s.shiny)G.cards['*'+m.id]=1;puff(s.x,s.y-10,24,'#d9d0ff',60,50);fx.push({k:'column',x:s.x,y:s.y,t:0,l:.7,c:['#ffffff','#d9d0ff']});gain(round(6*s.lv**1.15*(1+.3*(m.tier-1))),0);say((first?'New card! ':'Sealed another ')+(s.shiny?'Shiny ':'')+m.name+', Lv '+s.lv+(first?'.':'. Feed the spare to a card.'),3000);slDot();save()};
const slFree=s=>{s.gone=false;if(!foes.includes(s)&&hypot(s.x-hero.x,s.y-hero.y)<400)foes.push(s);s.mad=true;s.sv=6;s.cd=.5;puff(s.x,s.y-10,10,'#fff6e0',50,40);say(s.m.name+' broke free.')};
/* a monster inside a flying card is still on the map: it comes back if the seal fails */
const slHeld=s=>fx.some(f=>f.k==='seal'&&f.s===s);
/* each ring is decided when it has closed, at the same moment at any frame rate */
const slStep=(f,dt)=>{if(f.done)return;const n=slRings(f);while(!f.done&&f.held<n&&f.t+dt>=SLFLY+SLHOLD*(f.held+1)){if(random()<f.each){f.held++;fx.push({k:'ringfx',x:f.s.x,y:f.s.y-8,t:0,l:.3,c:'#ffe27a'});if(f.held===n){f.done=true;slCaught(f.s)}}else{f.done=true;f.l=f.t;slFree(f.s)}}};
const slDraw=f=>{const s=f.s,n=slRings(f),up=min(1,f.t/SLFLY),x=f.x+(s.x-f.x)*up,y=f.y+(s.y-14-f.y)*up-sin(up*Math.PI)*16,t=max(0,f.t-SLFLY),i=min(n-1,floor(t/SLHOLD)),q=clamp((t-i*SLHOLD)/SLHOLD,0,1);
  /* the monster is drawn into the card as light */if(t<.28){const k=1-t/.28,b=s.m.box,w=max(2,round(b[2]*k)),h=max(2,round(b[3]*k)),fl=s.face>0;ctx.globalAlpha=.35+.65*k;ctx.drawImage(t>.04?ATW[fl?1:0]:fl?ATF:AT,fl?AW-b[0]-b[2]:b[0],b[1],b[2],b[3],X(s.x-w/2),Y(s.y-h-(1-k)*8),w*K,h*K);ctx.globalAlpha=1}
  const w=round(10*max(.15,abs(cos(f.t*(up<1?16:q<.8?5:0)))));ctx.fillStyle='#231c3a';ctx.fillRect(X(x-w/2-1),Y(y-8),(w+2)*K,16*K);ctx.fillStyle='#f2c44b';ctx.fillRect(X(x-w/2),Y(y-7),w*K,14*K);ctx.fillStyle='#5b4bb0';ctx.fillRect(X(x-w/2+1),Y(y-6),max(1,w-2)*K,12*K);
  if(up===1){const e=1-(1-q)**2,r=8+(s.m.box[2]*.5+14)*(1-e);oval(x,y,r,r*.9,'#d9d0ff',2,round(40+r),time*5,3);oval(x,y,r+3,(r+3)*.9,'#8a74e8',1,round(40+r),-time*4,4);if(n>1)for(let j=0;j<n;j++){dot(x-11+j*8,y-20,6,'#231c3a');dot(x-10+j*8,y-19,4,j<f.held?'#ffe27a':'#5a4f86')}}};

/* ---------- the cards ---------- */
const SLRANK=6,slMax=()=>LV+5,slNeed=lv=>round(14*lv**1.25),slGive=(id,lv)=>round(14*lv**1.25*(1+.35*(MONS[id].tier-1)));
/* how many of its own kind each rank takes, by tier: every rank more than the last, rare monsters fewer because they are harder to seal */
const SLEAT=[0,[2,3,4,5,6,7],[2,3,4,5,6,7],[1,2,3,4,5,6],[1,2,3,3,4,4],[1,1,2,2,3,3]],slEat=id=>SLEAT[slGreat(MONS[id])?5:MONS[id].tier];
/* own kind still to be eaten before a rank is reached */
const slLeft=(id,rank)=>{const c=slCard(id);let n=-c.ate;for(let r=c.rank;r<rank;r++)n+=slEat(id)[r];return max(0,n)};
/* a card from before 27 Dec 2026 starts at the hero's own level, so nobody's party grows weaker */
const slCard=id=>{const m=MONS[id];let c=G.mon[id];if(!c||typeof c!=='object')c=G.mon[id]={lv:max(1,LV),xp:0,rank:0,ate:0,st:1,sp:[]};if(!Array.isArray(c.sp))c.sp=[];if(!(c.lv>=1))c.lv=1;if(!(c.xp>=0))c.xp=0;c.rank=clamp(floor(c.rank)||0,0,SLRANK);c.ate=c.rank<SLRANK?clamp(floor(c.ate)||0,0,slEat(id)[c.rank]-1):0;c.st=clamp(floor(c.st)||1,1,evStages(m));const n=max(0,(G.cards[id]||1)-1);while(c.sp.length<n)c.sp.push(BAND[m.tier][0]);c.sp.length=n;return c};
const slEvo=id=>{const m=MONS[id],c=slCard(id);if(c.st>=evStages(m))return null;const lv=m.tier===4?50:c.st===1?20:40,rank=c.st===1?3:6;return{lv,rank,ok:c.lv>=lv&&c.rank>=rank}};
const slXp=(id,n)=>{const c=slCard(id),l=c.lv;if(c.lv>=slMax())return 0;c.xp+=n;while(c.lv<slMax()&&c.xp>=slNeed(c.lv)){c.xp-=slNeed(c.lv);c.lv++}if(c.lv>=slMax())c.xp=0;return c.lv-l};
/* a stronger card strikes harder: its level against the hero's, its rank, its look */
const slPow=id=>{const c=slCard(id),l=min(c.lv,slMax()),q=x=>1+.22*(x-1);return clamp(q(l)/q(LV),.55,1.35)*(1+c.rank*(evStages(MONS[id])===1?.25:.06))*(c.st===1?1:c.st===3?2.2:evStages(MONS[id])===2?2:1.5)};
/* feeds up to n spares of kind b to card a; returns how many were eaten */
const slCan=(a,b)=>slCard(b).sp.length>0&&(slCard(a).lv<slMax()||a===b&&slCard(a).rank<SLRANK);
const slFeed=(a,b,n=1)=>{let k=0;while(k<n&&slCan(a,b)){const c=slCard(a),f=slCard(b);f.sp.sort((x,y)=>y-x);const l=f.sp.pop();G.cards[b]--;if(a===b&&c.rank<SLRANK&&++c.ate>=slEat(a)[c.rank]){c.rank++;c.ate=0}slXp(a,slGive(b,l));k++}if(k){slDot();save()}return k};
const slEvolve=id=>{const e=slEvo(id);if(!e||!e.ok)return false;const c=slCard(id);c.st++;buildMates();slDot();save();return true};
const slReady=()=>Object.keys(G.cards).some(i=>MONS[i]&&G.mon[i]&&slEvo(i)?.ok);
const slDot=()=>$('bCards').classList.toggle('dot',slReady());
/* cards in the party learn from every monster beaten */
const slKill=s=>{for(const t of G.team)if(t.k==='c'&&G.cards[t.id]){const up=slXp(t.id,slGive(s.m.id,s.lv)*.12);if(up){const o=mates.find(o=>o.id===t.id);if(o)fx.push({k:'num',x:o.x,y:o.y-26,t:0,l:1,n:'Lv '+slCard(t.id).lv,c:'#a8f0a0'});slDot()}}};
/* an evolved monster uses its own skill at every fourth attack, in its final form at every third */
const slCast=(o,b)=>{if(!o.m||!(o.st>1||evStages(o.m)===1&&slCard(o.id).rank>=3))return false;const ev=o.st===evStages(o.m)?3:4;o.n=(o.n||0)+1;if(o.n%ev)return false;const l=(FOESK[o.id]||[]).filter(q=>q.form!=='self');if(!l.length)return false;const q=l[(o.n/ev)%l.length],c=foeCols(q),el=q.el||'arcane',p=(.28+.05*o.m.tier)*slPow(o.id)*(ev===3?2.2:1.8);fx.push({k:'num',x:o.x,y:o.y-o.m.box[3]-12,t:0,l:1,n:q.name,c:c[1]},{k:'ringfx',x:b.x,y:b.y,t:0,l:.4,c:c[1]});puff(b.x,b.y-8,16,c[1],60,40);const d=hypot(b.x-o.x,b.y-o.y)||1;for(const f of ev===3?foes.filter(f=>f.hp>0&&!f.gone&&hypot(f.x-b.x,f.y-b.y)<44):[b])strikeFoe(f,p,el,(f.x-o.x)/d,(f.y-o.y)/d,c,ev===3,{ally:true});return true};

/* ---------- the album ---------- */
const slFace=(id,size,st=slCard(id).st,dark,tight)=>{const m=MONS[id],S=evSprite(m,st,!!G.cards['*'+id]),F=tight?evSprite(m,evStages(m),!!G.cards['*'+id]):null,n=tight?max(30,F.w,F.h):max(st>1?80:64,S.w,S.h),c=E('canvas');c.width=c.height=n;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(S.l,(n-S.w)>>1,n-S.h);if(dark){g.globalCompositeOperation='source-in';g.fillStyle='#4a4266';g.fillRect(0,0,n,n)}c.style.width=c.style.height=size+'px';return c};
const slPips=c=>{const p=E('span','slp');p.setAttribute('aria-label','Rank '+c.rank+' of '+SLRANK);for(let i=0;i<SLRANK;i++)p.append(E('i',i<c.rank?'on':''));return p};
const slBar=(v,n)=>{const b=E('div','slbar'),i=E('i');i.style.width=clamp(v/n*100,0,100)+'%';b.append(i);return b};
const slInfo=(m,seen)=>{const id=m.id,c=slCard(id),box=$('cardInfo'),e=slEvo(id),n=evStages(m),again=()=>{cardList();slInfo(m,true)};box.hidden=false;box.textContent='';const pic=slFace(id,128,c.st,false,true),t=E('div','ct');pic.id='slPic';
  t.append(E('h3','',m.name),E('p','sub',TIER[m.tier]+', Lv '+c.lv+(c.lv>=slMax()?', the most for now':'')+', rank '+c.rank+' of '+SLRANK),slBar(c.lv>=slMax()?1:c.xp,c.lv>=slMax()?1:slNeed(c.lv)),slPips(c),E('p','sub',c.rank<SLRANK?'Next rank: '+c.ate+' of '+slEat(id)[c.rank]+' of its own kind eaten':'Highest rank'));
  const on=G.team.findIndex(q=>q.k==='c'&&q.id===id),r=E('div','slrow'),b=E('button',on>=0?'':'go',on>=0?'Send home':'Call to party');b.onclick=()=>{if(on>=0)G.team.splice(on,1);else if(G.team.length>=3){say('Your party is full. Send someone home first.');return}else G.team.push({k:'c',id});buildMates();save();slInfo(m,true)};r.append(b);if(e){const v=E('button',e.ok?'go':'','Evolve');v.disabled=!e.ok;v.onclick=()=>{if(!slEvolve(id))return;again();$('slPic').classList.add('evolve');say(m.name+' evolved! It fights harder'+(c.st<evStages(m)?' and uses its own skill.':', and its skill strikes everything around.'),3600)};r.append(v)}t.append(r);box.append(pic,t);
  /* its looks: the next ones stay dark until reached */
  const[fw,fb]=bgFold('card forms',n>1?'Evolution, '+c.st+' of '+n:'Evolution');fw.classList.add('slw');const fr=E('div','slforms');for(let i=1;i<=n;i++){const q=E('div',i===c.st?'on':'');q.append(slFace(id,96,i,i>c.st),E('small','',i<=c.st?['','First form','Second form','Final form'][i===n&&n>1?3:i]:'Lv '+(m.tier===4?50:i===2?20:40)+', rank '+(i===2?3:6)));fr.append(q)}fb.append(fr,E('p','',n===1?'This is already its greatest form. Rank makes it stronger, and from rank 3 it uses its own skill.':e?e.ok?'Ready to evolve!':'Next form at Lv '+e.lv+' and rank '+e.rank+'.'+(slLeft(id,e.rank)?' Feed it '+slLeft(id,e.rank)+' more of its own kind.':' Its rank is high enough, now raise its level.'):'It has reached its final form.'));box.append(fw);
  /* feeding */
  const l=Object.keys(G.cards).filter(i=>MONS[i]&&slCard(i).sp.length).sort((a,b)=>(b===id)-(a===id)||MONS[a].tier-MONS[b].tier||(MONS[a].name<MONS[b].name?-1:1)),[dw,db]=bgFold('card feed','Feed',true,l.length?l.reduce((s,i)=>s+slCard(i).sp.length,0)+' spare':'no spares');dw.classList.add('slw');
  db.append(E('p','','Any spare card gives levels. Its own kind also raises rank, and each rank takes more than the last. The last card of each kind is always kept.'));
  if(c.lv>=slMax())db.append(E('p','','It is as strong as you can lead: five levels above you. Level up to feed it more.'));
  for(const i of l){const s=slCard(i).sp,q=E('div','up'),w=E('div'),z=E('div','seg2');w.append(slFace(i,40,slCard(i).st,false,true),E('b','',MONS[i].name),E('small','',s.length+(s.length>1?' spares':' spare')+', Lv '+[...s].sort((a,b)=>a-b)[0]));w.append(E('span','bgd',''));w.lastChild.append(E('span','more',i===id&&c.rank<SLRANK?'Rank and EXP':'EXP'));const go=k=>{const l0=c.lv,r0=c.rank,had=!!slEvo(id)?.ok,g=slFeed(id,i,k);again();if(g)say(m.name+(c.lv>l0?' is now Lv '+c.lv:' gained EXP')+(c.rank>r0?', rank '+c.rank:i===id&&c.rank<SLRANK?', '+c.ate+' of '+slEat(id)[c.rank]+' to the next rank':'')+'.'+(!had&&slEvo(id)?.ok?' It can evolve!':''))};const f=E('button','','Feed');f.onclick=()=>go(1);f.disabled=!slCan(id,i);z.append(f);if(s.length>1){const a=E('button','','All');a.setAttribute('aria-label','Feed all '+s.length);a.onclick=()=>go(s.length);a.disabled=!slCan(id,i);z.append(a)}q.append(w,z);db.append(q)}box.append(dw);
  /* the tale */
  const[aw,ab]=bgFold('card about','About',false);aw.classList.add('slw');ab.append(E('p','','Weak to '+m.weak.map(k=>k==='thunder'?'storm':k).join(', ')+'.'));if(FOESK[id])ab.append(E('p','','Skills: '+FOESK[id].map(q=>q.name).join(', ')+'.'));if(m.lore)ab.append(E('p','',m.lore));box.append(aw);if(!seen)box.scrollIntoView({block:'nearest'})};
/* what a tile of the album says */
const slTile=(b,id)=>{const c=slCard(id);b.append(slFace(id,64),E('b','',MONS[id].name),E('small','','Lv '+c.lv+(c.sp.length?', +'+c.sp.length:'')),slPips(c));if(slEvo(id)?.ok)b.append(E('small','newt','Can evolve'))};
slDot();
