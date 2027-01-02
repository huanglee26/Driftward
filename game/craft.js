'use strict';
/* Crafting, smithing and alchemy; what monsters leave behind; what grows in each land (the owner, 30 Dec 2026: "crafting, blacksmith, alchemy system",
   "monster drops that can be used for crafting", "plants gathered through regional specialties", "substitute items", "components only found through
   recipes given by NPCs, through rumors, or chests", "the player can experiment"). Data in craftdata.js, pictures in craftart.js, pages in craftui.js.
   Names start with cr. Loaded before rpg.js.
   In the save: G.mats what is owned (with the forge's materials, HDMAT). G.rec[id] is 1 when a recipe is known, or {s:[..]} for the parts one has heard of.
   G.virt[k] is how many virtues of a material the hero knows. G.dry counts bad luck. G.picked[spot] is the four hours in which it was picked.
   G.tried holds the mixtures that failed. Nothing on the play screen explains any of it: people do (BDHINT). */

/* ---------- materials ---------- */
const crElOf=m=>{const c={};for(const q of FOESK[m.id]||[])if(CRMOTE[q.el])c[q.el]=(c[q.el]||0)+1;const l=Object.entries(c).sort((a,b)=>b[1]-a[1])[0];return l?l[0]:/water|sea/.test(m.area)?'water':m.area==='dry'?'earth':({Go:'earth',Bi:'wind',Un:'dark',De:'dark'})[MOS[m.id]?.t]||''};
const crTypeOf=m=>CRTYPE[MOS[m.id]?.t]?MOS[m.id].t:'Be';
/* each creature of the two highest tiers has a trophy. It is strong in what the creature is made of and in its element */
const crTrophy=m=>{const id='tr_'+m.id;if(CRM[id])return id;const T=CRTYPE[crTypeOf(m)],a=Object.keys(CRM[T[1]].v),e=CRELV[crElOf(m)]||a[1],v={[a[0]]:3};v[e===a[0]?a[1]:e]=3;const n=CRTR[m.id],look=CRLOOK.find(q=>q[0].test(n)),mote=CRMOTE[crElOf(m)];CRM[id]={id,name:n,pic:look?look[1]:T[2],cols:mote&&H(hashStr(id),1,3024)<.75?CRM[mote].cols:T[3],v,rar:m.tier>4||m.area==='boss'?4:3,from:m.name,say:'There is only one kind of creature that this comes from.',land:'',trophy:m.id};return id};
for(const r of MON_ROWS)if(CRTR[r[0]])CRM['tr_'+r[0]]=null; // reserved here, filled in crStart, when the monsters are ready
const crHas=k=>max(0,floor(G.mats[k])||0);
const crGive=(k,n=1)=>{if(!CRM[k]||!(n>0))return;G.mats[k]=min(9999,crHas(k)+n);if(!(G.virt[k]>0))G.virt[k]=1};
const crTake=(k,n)=>{G.mats[k]=crHas(k)-n;if(G.mats[k]<=0)delete G.mats[k]};
/* its virtues, the strongest first. Whoever holds it sees the first; the second has to be found out */
const crVirt=k=>Object.keys(CRM[k].v).sort((a,b)=>CRM[k].v[b]-CRM[k].v[a]);
const crSees=k=>crVirt(k).slice(0,max(1,G.virt[k]||1));
const crReveal=k=>{const l=crVirt(k),n=G.virt[k]||1;if(n>=l.length)return'';G.virt[k]=n+1;return l[n]};
const crOwned=()=>Object.keys(CRM).filter(k=>CRM[k]&&crHas(k));

/* ---------- what monsters leave behind ----------
   Often: the thing of its type. Seldom: the better thing of its type, and a mote of its element. From tier 4 on: its trophy.
   [chance for often, how many, chance for seldom, for the mote, for the trophy] by tier. Measured with tools/dropbench.js */
const CRDROP=[null,[.62,[1,1],.05,.05,0],[.72,[1,2],.09,.09,0],[.85,[1,2],.17,.16,0],[1,[2,3],.5,.4,.3],[1,[3,4],.9,.7,.6]];
const crTabs={},crTable=m=>crTabs[m.id]??=(()=>{const[a,n,b,c,d]=CRDROP[m.area==='boss'?5:m.tier]||CRDROP[1],T=CRTYPE[crTypeOf(m)],e=crElOf(m),out=[{k:T[0],p:a,n,often:1},{k:T[1],p:b,n:m.tier>4?[1,2]:[1,1]}];if(e)out.push({k:CRMOTE[e],p:c,n:[1,1]});if(d&&CRTR[m.id])out.push({k:crTrophy(m),p:d,n:[1,1]});return out})();
/* bad luck ends: the misses are added up, and when twice the usual number has passed, the thing is there. Never shown */
const crLuck=(q,p)=>{if(q.often)return random()<p;const d=(G.dry[q.k]||0)+p;if(random()<p||d>=2){delete G.dry[q.k];return true}G.dry[q.k]=d;return false};
/* a creature that falls while it is broken leaves more: its shell did not shatter with it. Shining ones leave everything twice */
const crRoll=s=>{const out=[],w=s.broke>0,more=1+min(1,max(0,M('drops')));for(const q of crTable(s.m)){if(!crLuck(q,min(1,q.p*more*(w&&!q.often?1.6:1))))continue;let n=q.n[0]+floor(random()*(q.n[1]-q.n[0]+1));if(q.often)n+=(w?1:0)+(random()<min(.9,s.lv/120)?1:0);if(s.shiny)n*=2;out.push([q.k,n])}return out};
const crFell=s=>{if(!s.mine||s.kin||s.small||s.fake||s.prop||s.trap||s.pal)return;for(const[k,n]of crRoll(s))crDrop(s.x,s.y,k,n);if(crTypeOf(s.m)==='Fo'&&random()<.05){const t=crPage(1);if(t)setTimeout(()=>say(t,4200),700)}};

/* ---------- lying on the ground ---------- they jump out, land, and come to the hero when he is near. What he leaves behind is still his */
let crLoose=[],crFeedAt=-9,crFeedN=0;
const CRRAR=['#f4ead0','#a8e08a','#8fd0ff','#d8b0ff','#ffc06a'];
const crDrop=(x,y,k,n)=>{const a=random()*TAU,v=22+random()*26;crLoose.push({x,y,k,n,z:4,vx:cos(a)*v,vy:sin(a)*v*.7,vz:70+random()*30,t:0,ph:random()*9});if(crLoose.length>40)crCollect(crLoose.shift(),true)};
const crCollect=(q,quiet)=>{if(!CRM[q.k])return;const first=!(G.virt[q.k]>0);crGive(q.k,q.n);if(quiet)return;crFeedN=time-crFeedAt<.5&&time>=crFeedAt?crFeedN+1:0;crFeedAt=time;fx.push({k:'num',x:hero.x,y:hero.y-24-crFeedN*9,t:0,l:first?1.9:1.2,n:CRM[q.k].name+(q.n>1?' ×'+q.n:''),c:CRRAR[CRM[q.k].rar]});puff(hero.x,hero.y-6,5,CRM[q.k].cols[0],24,30)};
const crFlush=()=>{const l=crLoose;crLoose=[];for(const q of l)crCollect(q,true)};
const crStep=dt=>{if(crLoose.length){const h=hero;crLoose=crLoose.filter(q=>{q.t+=dt;const d=hypot(q.x-h.x,q.y-h.y);if(d>300||q.t>25){crCollect(q,true);return false}
    if(q.z>0||q.vz>0){q.vz-=300*dt;q.z+=q.vz*dt;const x=q.x+q.vx*dt,y=q.y+q.vy*dt;if(!solidGround(x,y)){q.x=x;q.y=y}if(q.z<=0){q.z=0;q.vz=q.vz<-40?-q.vz*.35:0;q.vx*=.4;q.vy*=.4}}
    if(q.t>.55&&d<52&&!h.fly&&G.hp>0){const v=ease(2+9*max(0,1-d/52),dt);q.x+=(h.x-q.x)*v;q.y+=(h.y-q.y)*v;if(d<9){crCollect(q);return false}}return true})}
  crTouch(dt)};
const crShift=o=>{for(const q of crLoose)q.x+=o;crNear=[]};
const crList=list=>{for(const q of crLoose)list.push({y:q.y,d:()=>{const c=crPic(q.k),b=q.z>0||cfg.calm?0:1.2+sin(time*4+q.ph)*1.2,r=CRM[q.k].rar;shade(SH.s,q.x,q.y,.26);ctx.drawImage(c,X(q.x-6),Y(q.y-12-q.z-b),12*K,12*K);if(r>1)lamps.push({x:q.x,y:q.y-5,s:null,dim:.16});if(random()<.03+r*.02)parts.push({x:q.x+(random()-.5)*10,y:q.y,z:3+random()*9,vx:0,vy:0,vz:7,g:0,t:0,l:.5,c:CRRAR[r],s:1})}});
  for(const q of crNear){if(crGone(q))continue;const c=crGrow(q.k,q.b),sway=cfg.calm||/ore|crystal|salt|shell|gum|barkm|lichen/.test(CRM[q.k].pic)?0:round(sin(time*1.7+q.x)*.6);list.push({y:q.y,d:()=>{shade(SH.s,q.x,q.y,.22);spr(c,q.x-(c.width>>1)+(q.shake>0?round(sin(q.shake*50)):sway*.5),q.y-c.height+2);if(q.k==='moonwort')lamps.push({x:q.x,y:q.y-6,s:null,dim:.34});if(CRM[q.k].rar>1&&random()<.035||q.k==='moonwort'&&random()<.05)parts.push({x:q.x+(random()-.5)*11,y:q.y,z:4+random()*9,vx:0,vy:0,vz:5,g:0,t:0,l:.8,c:CRM[q.k].cols[0],s:1})}})}};

/* ---------- growing ---------- one plant or stone may stand in each square of CRG art pixels, always the same one. It is back after four hours */
const CRG=208,crMemo=new Map();let crNear=[];
const crNight=()=>darkness()>.45,crGone=q=>G.picked[q.key]===PERIOD()||q.k==='moonwort'&&!crNight()&&dlW(q.x,q.y)<.5;
const crLandOf=(x,y)=>{if(cfg.mode!=='earth')return'';const t=nearTown(x,y,4200)?.t;return t?loreRegion(t):''};
const crKind=(m,j,x,y)=>{const h=k=>H(m,j,k),e=height(x,y),b=biomeAt(x,y);if(inRealm(y))return h(3011)<.7?'lichen':'moonwort';const own=dlGather(m,j,x,y);if(own)return own;
  const v=mtVolc(x,y);if(v&&mtAsh(v,x,y)>.25)return h(3012)<.75?'sulphur':'iron';
  let wet=0,rock=0;for(let i=0;i<8;i++){const c=cos(i*.785),s=sin(i*.785);if(height(x+c*34,y+s*34)<cfg.sea)wet++;if(solidGround(x+c*30,y+s*30))rock++}
  const land=CRLAND[crLandOf(x,y)],r=h(3013);
  if(rock&&r<.62)return r<.4||!land?'iron':land[2];
  if(wet&&r<.7)return cfg.mode==='earth'&&shoreAt(x,y)<240?r<.5?'seaholly':'salt':'reed';
  if(land&&r>.7)return land[h(3014)<.5?0:1];if(land&&r>.67)return land[2];if(r<.07)return'moonwort';
  const w=hbGrow(b);return w[floor(h(3015)*w.length)]};
const crSpot=(i,j)=>{const m=cfg.mode==='earth'?mod(i,floor(WW/CRG)):i,key=m+':'+j;let q=crMemo.get(key);if(q===undefined){q=null;if(H(m,j,3001)<.56)for(let n=0;n<4&&!q;n++){const x=m*CRG+14+floor(H(m,j,3002+n)*(CRG-28)),y=j*CRG+14+floor(H(m,j,3006+n)*(CRG-28));if(y<40||cfg.mode==='earth'&&y>WH-40||height(x,y)<cfg.sea+.022||solidGround(x-7,y)||solidGround(x+7,y)||solidGround(x,y-6)||mtHot(x,y))continue;if(cfg.mode==='earth'&&(roadAt(x,y)<9||townsNear(x,y,24).length)||sitesNear(x,y,64).length)continue;const k=crKind(m,j,x,y);if(CRM[k])q={x,y,k,key,b:biomeAt(x,y),n:CRM[k].rar?1:1+floor(H(m,j,3016)*2)}}trim(crMemo,900);crMemo.set(key,q)}return q&&(m===i?q:{...q,x:q.x+(i-m)*CRG})};
/* trees, rocks and houses are only known where the ground is built, and building it takes long (blocked() would force it). So a plant takes its exact place
   when the ground under it is there: the first free one of nine, always in the same order. crForce builds the ground, for the one place somebody tells of */
const CRNUDGE=[[0,0],[13,3],[-13,3],[0,13],[0,-12],[18,14],[-18,14],[20,-10],[-20,-10]];
const crReady=(q,force)=>{if(q.ok!==undefined)return q.ok;if(!force)for(let j=floor((q.y-30)/C);j<=floor((q.y+34)/C);j++)for(let i=floor((q.x-50)/C);i<=floor((q.x+50)/C);i++)if(!chunks.has(i+','+j))return false;for(const[u,v]of CRNUDGE)if(!blocked(q.x+u,q.y+v,6,0)&&height(q.x+u,q.y+v)>cfg.sea+.015){q.x+=u;q.y+=v;return q.ok=true}return q.ok=false};
const crSlow=()=>{const l=[];if(!dn&&!hero.fly&&!hero.boat){const R=max(VW,VH)*.5+60,a=floor((hero.x-R)/CRG),b=floor((hero.x+R)/CRG),c=floor((hero.y-R)/CRG),d=floor((hero.y+R)/CRG);for(let j=c;j<=d;j++)for(let i=a;i<=b;i++){const q=crSpot(i,j);if(q&&crReady(q))l.push(crNear.find(z=>z.key===q.key&&abs(z.x-q.x)<1)||q)}for(const s of ruNear(hero.x,hero.y,R+40)){const q=ruFind(s);if(q&&crReady(q))l.push(q)}}crNear=l};
/* the hand goes out by itself. A plant rustles first, a stone is knocked loose */
const crTouch=dt=>{if(dn||hero.fly||hero.boat||G.hp<=0)return;for(const q of crNear){if(crGone(q)){q.shake=0;continue}if(hypot(q.x-hero.x,(q.y-hero.y)*1.25)>14){q.shake=0;continue}q.shake=(q.shake||0)+dt;const stone=/ore|crystal|salt|shell/.test(CRM[q.k].pic);if(random()<dt*26)puff(q.x,q.y-4,2,stone?'#d8d0cc':CRM[q.k].cols[0],26,26);if(q.shake<(stone?.5:.28))continue;q.shake=0;crPick(q)}};
const crPick=q=>{const P=PERIOD();if(Object.keys(G.picked).length>500)for(const k in G.picked)if(G.picked[k]!==P)delete G.picked[k];G.picked[q.key]=P;const n=q.n+(random()<min(.6,M('drops'))?1:0);crDrop(q.x,q.y-2,q.k,n);G.herbs=(G.herbs||0)+1;puff(q.x,q.y-5,12,CRM[q.k].cols[1],40,40)};
/* the nearest place where something of this land grows, for those who tell of it */
const crWhere=(want,R=9)=>{const a=floor(hero.x/CRG),b=floor(hero.y/CRG);for(let r=1;r<=R;r++)for(let j=b-r;j<=b+r;j++)for(let i=a-r;i<=a+r;i++){if(max(abs(i-a),abs(j-b))!==r)continue;const q=crSpot(i,j);if(q&&q.ok!==false&&want(q)&&!crGone(q)&&crReady(q,true))return q}return null};

/* ---------- recipes ---------- id: {id, kind brew or smith, out, name, lv, slots [virtue, how many, how strong at least], type, land, fee} */
const CRR={};
const crNamed=n=>CRNAME.filter(q=>q[0].test(n)).map(q=>q[1]);
const crSmithSlots=w=>{const arm=!!w.type,R=w.rar>2?2:w.rar,p=w.price;let v=arm?CRSMITH[w.type].slice():[...new Set((w.look?.outfit&&w.look.outfit!=='armor'||/^(cap|hood|witch)$/.test(w.look?.hat||'')?['supple']:[]).concat(w.mods.map(q=>CRGIVE[q[0]]).filter(Boolean)))].slice(0,3);if(!arm&&v.length<3&&!v.includes('bind'))v.push('bind');if(v.length<2)v.push(v[0]==='hard'?'warm':'hard');
  const more=crNamed(w.name).find(q=>!v.includes(q)),big=arm?1:w.slot==='body'?1.2:w.slot==='head'?.7:.45,q=n=>max(1,round(n*big)),n=R===0?p<=100?[2,1,1]:p<=300?[3,2,1]:[4,2,2]:R===1?[5,3,2]:[6,3,3];
  const out=v.map((k,i)=>[k,q(n[i]),R===2&&i===0&&w.set!=='rw'||R===1&&i===1?2:1]);if(w.home)out[out.length>3?3:out.length]=['@'+(REGOF[w.home[0]]||'AF'),q(3),2];else if(more){if(out.length>3)out.pop();out.push([more,q(R+1),R?2:1])}return out};
const crStart=()=>{for(const id in CRTR){const m=MONS[id];delete CRM['tr_'+id];if(m)crTrophy(m)}
  for(const k in CRBREW){const[lv,...slots]=CRBREW[k];CRR['b_'+k]={id:'b_'+k,kind:'brew',out:k,name:MKI[k][0],lv,slots,type:'',land:'',fee:0}}
  for(const w of[...Object.values(WEAP),...Object.values(GEAR)])if(w.price&&(!w.set||w.set==='rw')){const p=w.price,lv=w.rar===0?p<=100?1:p<=200?3:p<=400?6:10:w.rar===1?round(10+p/80):20;CRR['s_'+w.id]={id:'s_'+w.id,kind:'smith',out:w.id,name:w.name,lv,slots:crSmithSlots(w),type:w.type||w.slot,land:w.home?REGOF[w.home[0]]||'AF':'',fee:round(p*.15/5)*5}}};
const crItem=r=>r.kind==='brew'?null:WEAP[r.out]||GEAR[r.out];
const crFits=(k,s)=>{const m=CRM[k];return!!m&&(s[0][0]==='@'?m.land===s[0].slice(1):(m.v[s[0]]||0)>=s[2])};
const crPow=(k,s)=>s[0][0]==='@'?2:CRM[k].v[s[0]]||0;
const crSlotName=s=>s[0][0]==='@'?'From '+REGIONS[s[0].slice(1)]:CRV[s[0]][0]+(s[2]>1?', strong':'');
const crSlotSay=s=>s[0][0]==='@'?'something that only grows or lies in the ground in '+REGIONS[s[0].slice(1)]:CRV[s[0]][1];
const crKnown=id=>G.rec[id]===1,crHeard=id=>G.rec[id]?.s||null;
const crList2=kind=>Object.values(CRR).filter(r=>r.kind===kind);
const crLearn=id=>{const r=CRR[id];if(!r||crKnown(id))return'';G.rec[id]=1;save();fx.push({k:'column',x:hero.x,y:hero.y,t:0,l:.8,c:['#ffffff','#ffd25e']});return'You can make this now: '+r.name+'.'};
/* one part of a recipe. With the last part it is complete */
const crHint=(id,i)=>{if(crKnown(id))return false;const s=crHeard(id)||[];if(s.includes(i))return false;const l=[...s,i].sort();if(l.length>=CRR[id].slots.length){crLearn(id);return true}G.rec[id]={s:l};save();return true};
const crNew=(kind,lv=LV+3)=>crList2(kind).filter(r=>!crKnown(r.id)&&r.lv<=lv);

/* ---------- making ----------
   A slot takes what the hero chose for it, and when there is too little, whatever else he has that serves, the weakest first. So half a wolf and half a
   bandit's cloak make one good grip */
const crFill=(r,pick=[])=>{const left={},out=[];for(const k of crOwned())left[k]=crHas(k);let ok=true;const order=r.slots.map((s,i)=>i).sort((a,b)=>(pick[b]?1:0)-(pick[a]?1:0)||crCan(r.slots[a])-crCan(r.slots[b]));
  for(const i of order){const s=r.slots[i];let need=s[1];const f=[],l=Object.keys(left).filter(k=>left[k]>0&&crFits(k,s)).sort((a,b)=>(b===pick[i])-(a===pick[i])||CRM[a].rar-CRM[b].rar||crPow(a,s)-crPow(b,s)||left[b]-left[a]);for(const k of l){const n=min(need,left[k]);f.push([k,n]);left[k]-=n;need-=n;if(!need)break}out[i]={f,need};if(need)ok=false}return{ok,out}};
const crCan=s=>crOwned().filter(k=>crFits(k,s)).length;
/* where one can work: any smith in a town; a pot and a fire in a town, at an inn, by a camp fire */
const crPlace=kind=>{if(hero.fly||dn)return'';if(here&&here.d<here.t.rad+40)return here.t.name;return kind==='brew'&&siteHere&&/^(inn|camp)$/.test(siteHere.kind)&&hypot(siteHere.x-hero.x,siteHere.y-hero.y)<95?siteHere.kind==='inn'?'the inn':'the camp fire':''};
/* what the chosen things add to the piece: the virtue that was not asked for goes into it */
const crAdds=(r,fill)=>{if(r.kind!=='smith')return[];const w=crItem(r),arm=!!w.type,P=arm?LTPART:GRPART,by={},top=w.rar?3:2,good=G.cls==='BS'?1:0;r.slots.forEach((s,i)=>{const k=fill.out[i]?.f[0]?.[0];if(!k)return;const m=CRM[k],l=crVirt(k),v=l.find(q=>q!==s[0])||l[0],p=CRV[v][arm?2:3],at=P[p]?.[0];if(at===undefined||arm&&!P[p][2].split(' ').includes(ltGroup(w))||!arm&&!P[p][2].includes(w.slot))return;const n=min(top,max(1,m.v[v]+good-(w.rar?0:1)));if(!by[at]||by[at].n<n)by[at]={k:p,n,at,from:k}});return Object.values(by)};
const crFee=r=>r.fee?max(5,round(r.fee*bdPrice()/5)*5):0;
/* how many bottles: better things go further. An Apothecary always gets one more */
const crMany=(r,fill)=>{let n=0,q=0;r.slots.forEach((s,i)=>{for(const[k,c]of fill.out[i].f){n+=c;q+=c*crPow(k,s)}});const a=q/max(1,n);return 1+(a>=1.5?1:0)+(a>=2.4?1:0)+(G.cls==='AP'?1:0)};
/* makes it. Returns [did it work, what happened] */
const crMake=(id,pick)=>{const r=CRR[id];if(!r||!crKnown(id))return[false,'You don’t know how.'];if(!crPlace(r.kind))return[false,r.kind==='smith'?'A smith in any town has the tools.':'It takes a pot and a fire: a town, an inn or a camp.'];const f=crFill(r,pick);if(!f.ok)return[false,'Something is still missing.'];const c=crFee(r);if(G.lum<c)return[false,'You need '+c+' Lumens.'];
  const adds=crAdds(r,f),n=r.kind==='brew'?crMany(r,f):1;if(r.kind==='brew'&&mkHas(r.out)>98)return[false,'You can’t carry more of these.'];for(const s of f.out)for(const[k,q]of s.f)crTake(k,q);G.lum-=c;G.made=(G.made||0)+1;for(const s of f.out)for(const[k]of s.f)if(random()<.25)crReveal(k);
  if(r.kind==='brew'){mkPut(r.out,n);save();return[true,'You made '+r.name+(n>1?' ×'+n:'')+'.']}const w=crItem(r),key=ltId(w.id,'',adds.map(({k,n,at})=>({k,n,at}))),t=(w.type?takeWeapon(key):grTake(key)).replace('Found','Made');save();return[true,t]};

/* ---------- trying things out ---------- two to four kinds, one of each. It costs what goes in, and it always teaches something */
const crFitAll=(kinds,slots)=>{let best=0;const go=(i,used,sum)=>{if(i===slots.length){best=max(best,sum);return}kinds.forEach((k,j)=>{if(!(used&1<<j)&&crFits(k,slots[i]))go(i+1,used|1<<j,sum+crPow(k,slots[i]))})};go(0,0,1);return best};
const crMost=(kinds,slots)=>{let best=[0,[]];const go=(i,used,got)=>{if(i===slots.length){if(got.length>best[0])best=[got.length,got];return}go(i+1,used,got);kinds.forEach((k,j)=>{if(!(used&1<<j)&&crFits(k,slots[i]))go(i+1,used|1<<j,[...got,i])})};go(0,0,[]);return best};
const crKey=(kind,type,kinds)=>kind[0]+(type||'')+':'+[...kinds].sort().join('+');
/* returns {ok, id, t}: t is what one sees in the pot or on the anvil */
const crTry=(kind,type,kinds)=>{kinds=[...new Set(kinds)].filter(k=>crHas(k));if(!crPlace(kind))return{ok:false,t:kind==='smith'?'A smith in any town has the tools.':'It takes a pot and a fire: a town, an inn or a camp.'};if(kinds.length<2)return{ok:false,t:'One thing alone only gets hot. Put in two or more.'};
  const key=crKey(kind,type,kinds);if(G.tried[key])return{ok:false,t:'You have tried that before. You still remember the smell.'};
  const all=crList2(kind).filter(r=>kind==='brew'||r.type===type),hit=all.filter(r=>r.slots.length===kinds.length).map(r=>[r,crFitAll(kinds,r.slots)]).filter(q=>q[1]>0).sort((a,b)=>crKnown(a[0].id)-crKnown(b[0].id)||(a[0].kind==='brew'?b[1]-a[1]:0)||a[0].lv-b[0].lv)[0];
  if(hit&&crKnown(hit[0].id))return{ok:false,id:hit[0].id,t:'That would be '+hit[0].name+'. You know that one.'};
  if(hit&&hit[0].lv>LV+8)return{ok:false,t:'It pulls together, and slips out of your hands. You are close to something that is still too much for you.'};
  for(const k of kinds)crTake(k,1);if(hit){const r=hit[0];crLearn(r.id);let t='';for(const k of kinds)if(crReveal(k))break;if(kind==='brew'){mkPut(r.out,1);t='It clears, all at once. You made '+r.name+'!'}else t='It rings. You know how to make this now: '+r.name+'.';G.finds=(G.finds||0)+1;save();return{ok:true,id:r.id,t}}
  G.tried[key]=1;const K=Object.keys(G.tried);if(K.length>400)for(const k of K.slice(0,80))delete G.tried[k];let near=null;for(const r of all)if(!crKnown(r.id)&&r.lv<=LV+8){const[n,got]=crMost(kinds,r.slots),q=n/max(r.slots.length,kinds.length);if(!near||q>near.q)near={q,n,r,got}}
  const lost=near&&near.r.slots.findIndex((s,i)=>!near.got.includes(i));let t=near&&near.n>=2&&near.n===near.r.slots.length?'It nearly holds. There’s one thing too many in it.':near&&near.n>=2&&near.r.slots.length-near.n===1?'So close! It wants '+crSlotSay(near.r.slots[lost])+'.':near&&near.n>=1?(kind==='brew'?'It turns over once, and goes grey. Something in it was right.':'It holds for a breath, and cracks. Something in it was right.'):kind==='brew'?'It goes flat and cold. That was only soup.':'It falls apart under the hammer.';
  const k=pickFrom(kinds.filter(k=>(G.virt[k]||1)<crVirt(k).length));if(k){const v=crReveal(k);t+=' But you noticed something about '+CRM[k].name+': '+CRV[v][0].toLowerCase()+'.'}save();return{ok:false,t}};

/* ---------- pages in chests ---------- half of them are torn */
const crPage=(p=1,rich=0)=>{if(random()>=p)return'';const l=[...crNew('brew',LV+3+rich*5),...crNew('smith',LV+2+rich*5)];if(!l.length)return'';const b=l.filter(r=>r.kind==='brew'),r=pickFrom(b.length&&random()<.5?b:l),half=l.filter(q=>crHeard(q.id)),q=half.length&&random()<.5?pickFrom(half):r;if(random()<.4+rich*.3)return'A page fell out: '+crLearn(q.id);const left=q.slots.map((s,i)=>i).filter(i=>!(crHeard(q.id)||[]).includes(i)),i=pickFrom(left);crHint(q.id,i);return'Half a page, about '+q.name+'. It takes '+crSlotSay(q.slots[i])+'.'+(crKnown(q.id)?' That was the last part.':'')};

/* ---------- people who know ---------- */
/* a name as one says it: "a blue vial", "leather armor", "a Kampilan" */
const crWord=(n,own)=>{const t=own?n:n.toLowerCase();return/^Elixir/.test(n)?'the '+n:/(armor|mail|garb|salts|drops|ink|oil|tea|smoke|gauntlets|claws|knuckles|axes|javelins|needles|beads|dolls|segmentata|lamellar|hair|dust|clay|bark|sap|blood|jelly|bile|breath|thread|flax|mint|resin|yarrow|grass|wormwood|lichen|vine|gum|holly|moonwort| ore|salt|sulphur|sampaguita|labuyo|pearl|ginseng|lingzhi|jade|turmeric|cardamom|saffron|frankincense|lazuli|claw| gold|chaga|amber|foxglove|tin|dittany|laurel|copper|cacao|obsidian|kava|kawakawa|opal)$/i.test(n)&&!/^cloudy/i.test(n)?t:(/^[aeiouō]/i.test(n)?'an ':'a ')+t},crLot=(k,n)=>{const w=crWord(CRM[k].name),q=['','one','two','three','four'][n];return/^an? /.test(w)?q+' '+w.replace(/^an? /,'').replace(/y$/,'ie')+'s':q+' handfuls of '+w},crRName=r=>crWord(r.name,!!r.land);
const CRJOB={smith:'smith',miner:'smith',knight:'smith',guard:'smith',hunter:'smith',healer:'brew',priest:'brew',witch:'brew',chef:'brew',gardener:'brew',innkeeper:'brew',monk:'brew',sailor:'brew',fisher:'brew'};
const crJob=o=>!o.vil||o.tl||!o.key||!/adult|elder/.test(o.age)||o.f?.name?'':o.job==='merchant'&&!o.wf&&mkTrade(o)==='cure'?'brew':CRJOB[o.job]||'';
/* what this person could teach: always the same two things, those of the land first. Most who are not of the trade know nothing */
const crTeach=o=>{const kind=crJob(o);if(!kind)return null;const h=hashStr(o.key),core=/^(smith|healer|witch|merchant)$/.test(o.job);if(!core&&H(h,1,3020)>.35)return null;const T=here?.t,land=T?loreRegion(T):'',l=crList2(kind).filter(r=>r.lv<=LV+2&&(!r.land||r.land===land)).map(r=>[H(h,hashStr(r.id),3021)-(r.land?.35:0),r]).sort((a,b)=>a[0]-b[0]).slice(0,core?3:1).map(q=>q[1]),r=l.find(r=>!crKnown(r.id));return r?{r,ask:crAsked(o,r)}:null};
/* what they want for it: some of a common thing that goes into it, which is a hint in itself */
const crAsked=(o,r)=>{const s=r.slots.find(s=>s[0][0]!=='@'&&s[2]<2)||r.slots[0],l=Object.keys(CRM).filter(k=>CRM[k].rar===0&&crFits(k,s)),k=l.length?l[floor(H(hashStr(o.key),hashStr(r.id),3022)*l.length)]:'yarrow';return{k,n:r.kind==='brew'?2:3}};
const crPay=r=>round((45+r.lv*14+(crItem(r)?.price||120)*.25)/5)*5;
const CRTELL={brew:['You want to make {it}? My mother taught me. I’ll write it down, if you bring me {k}. I’m out, and my knees are bad.','I know how to make {it}. It isn’t a secret, it’s only work. Bring me {k}, and I’ll show you.'],
 smith:['I could teach you to make {it}. But my box is empty. Bring me {k}, and I’ll draw it for you.','You want to make {it} yourself? Good. Nobody asks any more. Get me {k} first.']};
const CRTHANK={brew:['Lovely. Now watch my hands. …There. You’ll burn the first one. Everybody does.','Here, I’ve written it all down. The smudge is honey.'],smith:['That’s the stuff. Now stand here, and don’t blink. …Did you see it? That’s all there is to it.','Here’s the drawing. The numbers are finger widths. My fingers.']};
const crTalk=o=>{const q=crTeach(o);if(!q){bdHub(o,'You know as much as I do, by now.');return}const{r,ask:{k,n}}=q,back=()=>bdHub(o,'No hurry. It has waited this long.'),done=t=>{nlBond(o,4);const m=crLearn(r.id);save();bdHub(o,t);say(m,4200)};
  if(bdOf(o)>=30){bdSay('For you? You don’t need to ask twice. Come here, I’ll show you how I make '+crRName(r)+'.',[['Thank you.',()=>done(pickFrom(CRTHANK[r.kind])),1]]);return}
  const i=floor(H(hashStr(o.key),3,3023)*2),c=crPay(r),t=CRTELL[r.kind][i].replace('{it}',crRName(r)).replace('{k}',crLot(k,n)),l=[];
  if(crHas(k)>=n)l.push(['I have them here.',()=>{if(crHas(k)<n)return;crTake(k,n);done(pickFrom(CRTHANK[r.kind]))},1]);if(G.lum>=c)l.push(['Let me pay you instead. ('+c+' Lumens)',()=>{if(!bdPay(c))return;done('Money works, too. Here. Read it twice.')}]);l.push([crHas(k)>=n?'Another time.':'I’ll look for them.',back]);bdSay(t,l)};
/* rumours: one part of something one cannot make yet, or where a specialty of the land grows. True when it took the word */
const CRRUM={brew:['My gran made {it}. She never told us how, but it always had {v} in it. {ex}, if she could get it.','I once saw the healer make {it}. I was sick, so I watched. She put {v} in. {ex}, I think it was.','They say you can’t make {it} without {v}. My uncle used {ex}. He said anything like that will do.'],
 smith:['The smith had one drink too many, and told us. For {it}, you need {v}. {ex}, for example.','My brother carried {it} in the war. He looked inside the grip once. There was {v} in it, like {ex}.','You know why {it} doesn’t break? There’s {v} in it. They used {ex}, where I come from.']};
const CRGROWS=['There’s {k} # of here. My sister picks it before the bell, so the goats don’t get it.','If you’re going #, look down! There’s {k} out there, and people walk right over it.'],CRLIES=['There’s {k} # of here, just lying in the rock. The children bring it home in their pockets.','Looking for {k}? Go #, and look at the foot of the stones. Take a hammer.'];
const crRumour=o=>{if(o.age==='child'||o.tl)return false;const r=random();if(r<.1){const q=crWhere(z=>CRM[z.k].rar>1);if(q){const stone=/ore|crystal|shell/.test(CRM[q.k].pic),t=pickFrom(stone?CRLIES:CRGROWS).replace('{k}',CRM[q.k].name.toLowerCase()).replace('#',PED[mod(round(atan2(q.y-hero.y,q.x-hero.x)/TAU*8),8)]);bdSay(t[0].toUpperCase()+t.slice(1),[['Show me the way.',()=>bdMark(q,'Where they find '+CRM[q.k].name),1],['I’ll keep my eyes open.',()=>bdHub(o,'Leave some for the next one.')]]);return true}}
  if(r>.36)return false;const job=crJob(o),l=[...crNew('brew'),...(random()<.6||job==='smith'?crNew('smith').filter(q=>!q.land||q.land===(here?loreRegion(here.t):'')):[])];if(!l.length)return false;const half=l.filter(q=>crHeard(q.id)),q=half.length&&random()<.55?pickFrom(half):pickFrom(l),left=q.slots.map((s,i)=>i).filter(i=>!(crHeard(q.id)||[]).includes(i)),i=pickFrom(left),s=q.slots[i],ex=pickFrom(Object.keys(CRM).filter(k=>CRM[k].rar<3&&crFits(k,s)&&crVirt(k)[0]===(s[0][0]==='@'?crVirt(k)[0]:s[0])));if(ex===null||ex===undefined)return false;
  crHint(q.id,i);const t=pickFrom(CRRUM[q.kind]).replace('{it}',crRName(q)).replace('{v}',crSlotSay(s)).replace(/\{ex\}/g,(m,i,a)=>{const w=crWord(CRM[ex].name);return i===0||/[.!?] $/.test(a.slice(0,i))?w[0].toUpperCase()+w.slice(1):w});bdSay(t,[['I’ll remember that.',()=>{nlBond(o,1);bdHub(o,crKnown(q.id)?'Then you’ve got all of it, haven’t you? Go on, try it.':'Ask around. Somebody knows the rest.')},1]]);return true};

/* lessons, told in town like all the others (bonds.js) */
Object.assign(BDHINT,{
 instead:['chef|innkeeper|healer|gardener',1,'My mother’s soup needed leeks. We never had leeks. We had something else every time, and it was always the same soup.','When a recipe wants something that mends, it doesn’t care what it is. A flower from here will do as well as a berry from the far north.'],
 broken:['hunter|smith|chef|ranger',3,'My father only skinned what fell quietly. The ones that burst into light, he said, take half of themselves along.','Finish a creature while it stands there dazed, with its shell broken. It leaves more behind, and better things.'],
 pots:['witch|chef|child|scholar',1,'I put a mushroom, a feather and some salt in Mother’s pot. It turned blue! She was so angry that she wrote it down.','You don’t need a recipe to try something. Put two or three things together and see. Even when it goes wrong, you learn what they’re good for.'],
 moonwort:['witch|elder|lamplighter|healer',2,'I used to walk here with my husband at night, when the white flowers were open. In the morning I could never find them.','Moonwort only opens in the dark. It shines a little, so you can see it from the road.'],
 specialty:['merchant|courier|sailor|traveler',4,'I carry amber south, and I carry pepper north. In each place, they laugh at what I paid for it at home.','Every land has things that grow or lie nowhere else. The best smiths and healers use them, so keep your eyes on the ground when you travel.'],
 shape:['smith|miner|knight',5,'Two knives, same smith, same day. One was made with a stinger, and one with a feather. You wouldn’t want to mix them up.','What you put into a blade stays in it. Use something warm, and it burns. Use something light, and it’s quick. Choose with care.'],
 coat:['hunter|spy|duelist',5,'The old hunters didn’t carry a second knife. They carried a second jar.','You can brush a coating onto any weapon. Venom, embers, frost. It wears off after a minute or two, so do it just before the fight.'],
 kinds:['ranger|hunter|scholar',2,'Ask me what I’m hunting, and I’ll ask you what you’re building.','Creatures of one kind leave the same things behind. If you need feathers, look for anything with wings.']});

/* ---------- using what one has made ---------- called by mkUse. undefined: not one of these. '' when it worked */
let crOn={},crWet=null;
const crM=k=>{let n=0;for(const b in crOn)if(time<crOn[b])n+=CRBUFF[b][2][k]||0;return n};
/* a coating joins the effects of the weapon in hand while it lasts */
const crCoat=mod=>{if(!crWet||time>crWet.t||!mod)return mod;const c=crWet;if(c.of!==mod){const e=CRCOAT[c.k][1];c.of=mod;c.mod={...mod,...(e.el3&&!mod.el3?{el3:e.el3}:{}),crit:(mod.crit||0)+(e.crit||0),ails:(mod.ails||[]).concat(e.ails||[])}}return c.mod};
const crUse=k=>{if(k==='green'||k==='elixir'){if(time<mkRest)return'Your stomach is still turning. Wait '+ceil2(mkRest-time)+' seconds.';const all=k==='elixir';if(G.hp>=maxHp()&&!(all&&(G.mp<maxMp()||G.st<maxSt())))return'You are not hurt.';G.hp=min(maxHp(),G.hp+maxHp()*(all?1:.7));if(all){G.mp=maxMp();G.st=maxSt()}mkRest=time+25;mkFx(all?'Whole again':'+'+round(maxHp()*.7),all?'#ffe27a':'#a8f0a0');return''}
  if(CRBUFF[k]){const[l,c,,t]=CRBUFF[k];crOn[k]=time+l*(1+M('buffLen'));mkFx(t,c);return''}
  if(CRCOAT[k]){crWet={k,t:time+90*(1+M('buffLen'))};mkFx(CRCOAT[k][2],CRCOAT[k][0]);return''}
  if(k==='smoke'){const l=foes.filter(f=>f.hp>0&&!f.gone&&!f.mir&&!isBoss(f.m)&&!f.trap&&hypot(f.x-hero.x,f.y-hero.y)<190);if(!l.length)return'Nothing is after you.';for(const f of l){f.mad=false;f.wind=0;f.cd=1.5;f.fullT=time+9}zones=zones.filter(z=>!l.includes(z.s));for(let i=0;i<5;i++)puff(hero.x+(random()-.5)*50,hero.y+(random()-.5)*36,16,i%2?'#8a80a8':'#c8c0dc',50,40);mkFx('Out of sight','#c8c0dc');return''}
  if(k==='lure'){if(dn||hero.boat||nlSafe(hero.x,hero.y)||here&&here.e<0)return'Not here.';let n=0;for(let i=0;i<60&&n<4;i++){const a=random()*TAU,r=80+random()*40,f=trySpawn(hero.x+cos(a)*r,hero.y+sin(a)*r);if(f){f.mad=true;n++}}if(!n)return'Nothing here would come.';mkFx('Something heard you','#f0a080');return''}return undefined};

/* ---------- saves ---------- what is not known is dropped, old saves get empty lists */
const crTidy=()=>{const obj=k=>{if(!G[k]||typeof G[k]!=='object'||Array.isArray(G[k]))G[k]={}};for(const k of['mats','rec','virt','dry','picked','tried'])obj(k);crStart();for(const k in G.mats)if(!(HDMAT[k]||CRM[k])||!(G.mats[k]>=0))delete G.mats[k];for(const k in G.rec){const r=CRR[k],v=G.rec[k];if(!r){delete G.rec[k];continue}if(v===1)continue;const s=Array.isArray(v?.s)?[...new Set(v.s)].filter(i=>Number.isInteger(i)&&i>=0&&i<r.slots.length):[];if(s.length>=r.slots.length)G.rec[k]=1;else if(s.length)G.rec[k]={s};else delete G.rec[k]}for(const k in G.virt)if(!CRM[k])delete G.virt[k];else G.virt[k]=clamp(floor(G.virt[k])||1,1,3);const P=PERIOD();for(const k in G.picked)if(G.picked[k]!==P)delete G.picked[k];for(const k in G.dry)if(!(G.dry[k]>0))delete G.dry[k]};
