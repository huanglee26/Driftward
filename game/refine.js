'use strict';
/* Refining (the owner, 30 Dec 2026: "a blacksmith to refine and craft weapons and armors. Refinement is guaranteed, however needs to farm materials").
   Never a chance to fail, never a loss: only materials, by virtue (craftdata.js), and Lumens. The step is part of the id, base~MPp1Pp2+3, so it goes
   wherever the piece goes: saves, friends, other addresses. ltGet and grGet hand such ids to rfUp. Loaded after craft.js. Names start with rf. */
const RFMAX=10,RFATK=.08,RFGEAR=.05;
const rfSplit=id=>{const m=/^(.+)\+(\d{1,2})$/.exec(id);return m&&+m[2]>0?[m[1],min(RFMAX,+m[2])]:null};
/* the refined copy of a weapon or a piece of gear */
const rfUp=(w,n,id)=>{const o={...w,id,base:w.base||w.id,plain:w.id,parts:w.parts||[],maker:w.maker||'',up:n,name:w.name+' +'+n,worth:round((w.worth||w.price||(w.atk||10)*30)*(1+.03*n))};
  if(w.type){o.mod=o.gun=undefined;o.atk=max(w.atk+n,round(w.atk*(1+RFATK*n)));if(w.mag)o.mag=max(w.mag+ceil2(n/2),round(w.mag*(1+RFATK*n)))}else o.mods=w.mods.map(([k,v,...c])=>[k,v>0?round(v*(1+RFGEAR*n)*1e4)/1e4:v,...c]);return o};
const rfGet=id=>ltGet(id)||grGet(id);
/* what the next step takes: [virtue, how many, how strong at least], as in a recipe. Strong things from +4 on, a trophy for the last */
const rfSlots=w=>{const n=(w.up||0)+1,b=w.type?WEAP[w.base||w.id]:GEAR[w.base||w.id],v=crSmithSlots({...b,rar:0,price:200,home:undefined}).map(s=>s[0]).filter(k=>k[0]!=='@'),k=1+w.rar*.12,q=c=>max(1,round(c*k)),out=[[v[0],q(n<7?n+2:n),n<7?1:2],[v[1],q(1+ceil2(n/2)),n<4?1:2]];if(n===RFMAX)out.push([v[0],1,3]);return out};
/* weapons are where Lumens go since training is no longer bought (the owner, 31 Dec 2026): dearer, and twice as strong a step. The Blacksmith's bonus lowers it */
const rfFee=w=>max(10,round((w.type?90*((w.up||0)+1)**1.3:45*((w.up||0)+1))*(1+w.rar*.3)*(1-min(.5,M('refine')))*bdPrice()/5)*5);
const rfPlan=w=>{const slots=rfSlots(w),f=crFill({slots});return{slots,f,fee:rfFee(w),can:f.ok&&G.lum>=rfFee(w)}};
/* one step up. Returns [did it work, what happened, the new id] */
const rfDo=id=>{const w=rfGet(id),arm=!!w?.type,L=arm?G.weapons:G.pack,i=L.indexOf(id);if(!w||i<0)return[false,'You don’t have that any more.',id];const n=(w.up||0)+1;if(n>RFMAX)return[false,'There is nothing left to make better.',id];
  const to=(w.plain||id)+'+'+n;if(L.includes(to))return[false,'You carry one just like that already. Refine or sell that one first.',id];const p=rfPlan(w);if(!p.f.ok)return[false,'Something is still missing.',id];if(G.lum<p.fee)return[false,'You need '+p.fee+' Lumens.',id];
  for(const s of p.f.out)for(const[k,q]of s.f)crTake(k,q);G.lum-=p.fee;L[i]=to;if(arm){if(G.main===id)G.main=to;if(G.side===id)G.side=to;showWeapon()}else{for(const s of GRWEAR)if(G.gear[s]===id)G.gear[s]=to;grSet()}
  bdBought();save();return[true,w.name.replace(/ \+\d+$/,'')+' is +'+n+' now.',to]};
/* what a step adds, in one line */
const rfGain=w=>{const n=(w.up||0)+1,a=w.plain?rfGet(w.plain):w,o=rfUp(a,n,'');return w.type?'ATK '+w.atk+' → '+o.atk+(w.mag?', MAG '+w.mag+' → '+o.mag:''):mText(w.mods)+' → '+mText(o.mods)};
/* the part "Refine" in the details of a weapon or a piece of gear on the Gear page. again(id) draws the page with the refined piece */
const rfPart=(w,again)=>{const n=w.up||0,[f,b]=bgFold('refine','Refine',true,n>=RFMAX?'+'+RFMAX+', as good as it gets':n?'+'+n+' of '+RFMAX:'up to +'+RFMAX);f.classList.add('rfp');if(n>=RFMAX)return f;const p=rfPlan(w),at=crPlace('smith'),r=E('div','up'),l=E('div'),u=E('button',p.can&&at?'go':'','Refine, '+p.fee.toLocaleString('en')+' Lumens');
  l.append(E('b','','To +'+(n+1)),E('small','rfg',rfGain(w)));r.append(l,u);b.append(r);p.slots.forEach((q,i)=>{const o=p.f.out[i],d=E('div','rfn'+(o.need?' no':''));d.append(E('i','',o.need?'✕':'✓'),E('span','',crSlotName(q)+' ×'+q[1]),E('small','',o.f.length?o.f.map(([k,c])=>CRM[k].name+' ×'+c).join(', ')+(o.need?', '+o.need+' more needed':''):'you have none yet'));b.append(d)});
  u.disabled=!p.can||!at;u.setAttribute('aria-label','Refine '+w.name+' for '+p.fee+' Lumens');u.onclick=()=>{const[ok,t,to]=rfDo(w.id);say(t,ok?3400:2600);again(ok?to:w.id)};b.append(E('p','',at?'It never fails, and it keeps its attachments.':'A smith in any town does this. It never fails, and it keeps its attachments.'));return f};
