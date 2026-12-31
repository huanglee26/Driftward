/* The binder and summoning (the owner, 30 Dec 2026; UI chat). Names start with sm.
   The Summon button opens a small binder with up to nine cards (G.binder). A tap calls that monster: the card is thrown, opens like a gate, and the
   monster walks out of the light. How many may be out at once is the old rule (tmMax): when there is no room, the one that came first goes back into its card.
   A monster keeps its wounds in the card; one that fainted has to rest there first. Flying starts from the map now. */
/* Between summons: 10 seconds. A Tamer may call two, then waits 5 (the owner, 30 Dec 2026). Calling a monster back costs nothing.
   One call alone is forgotten after the same time, so a Tamer who waited always has both again. */
const SMN=9,SMWAIT=10,SMWAITT=5,SMREST=30,SMT={fly:.28,open:.42,out:1.05,end:1.35};
let smAt=-99,smN=0,smTap=-9;const smGap=()=>G.cls==='TA'?SMWAITT:SMWAIT,smMany=()=>G.cls==='TA'?2:1,smFree=()=>time-smAt>=smGap()?smMany():max(0,smMany()-smN),smLeft=()=>smFree()>0?0:smGap()-(time-smAt),smUse=()=>{if(time-smAt>=smGap())smN=0;smN++;smAt=time};
const smFell={};
const smBinder=()=>{if(!Array.isArray(G.binder))G.binder=[...new Set([...G.team.filter(t=>t.k==='c').map(t=>t.id),...Object.keys(G.cards).filter(i=>MONS[i]).sort((a,b)=>slPow(b)*MONS[b].tier-slPow(a)*MONS[a].tier)])].slice(0,SMN);return G.binder=G.binder.filter((k,i,l)=>MONS[k]&&G.cards[k]>0&&l.indexOf(k)===i).slice(0,SMN)};
const smIn=id=>smBinder().includes(id),smToggle=id=>{const l=smBinder(),i=l.indexOf(id);if(i>=0)l.splice(i,1);else{if(l.length>=SMN)return false;l.push(id)}save();return true};
const smMate=id=>mates.find(o=>o.m&&o.id===id),smOut=id=>G.team.some(t=>t.k==='c'&&t.id===id);
/* seconds until a monster that fainted can be called again */
const smTired=id=>{const o=smMate(id);if(o&&o.out>0)return o.out;if(tpKeep[id]!==0)return 0;const t=SMREST-(time-(smFell[id]??=time));if(t<=0){delete smFell[id];tpKeep[id]=.4;return 0}return t};
/* the party is built anew, but nobody already out there moves */
const smBuild=()=>{const was=new Map(mates.map(o=>[o.k+o.id,o]));buildMates();mates=mates.map(o=>{const w=was.get(o.k+o.id);return w||o})};
const smSpot=()=>{const f=target(150),a=f?atan2(f.y-hero.y,f.x-hero.x):atan2(hero.dy||0,hero.dx||1);for(const r of[34,26,18])for(const d of[0,.6,-.6,1.2,-1.2,2.2,-2.2,3.1]){const x=hero.x+cos(a+d)*r,y=hero.y+sin(a+d)*r*.85;if(!blocked(x,y,5,1))return[x,y]}return[hero.x,hero.y]};
const smBack=id=>{const o=smMate(id),i=G.team.findIndex(t=>t.k==='c'&&t.id===id);if(i<0)return;if(tmL?.o===o)tmEnd('The Soul Link ends.');if(o&&tpLive(o)){tpKeep[id]=clamp(o.hp/o.mhp,.01,1);fx.push({k:'smback',x:o.x,y:o.y,o,t:0,l:.55})}G.team.splice(i,1);if(o)tpPals.filter(q=>q.own===o).forEach(tpBye);smBuild()};
const smCan=()=>!hero.fly&&!hero.boat&&!hero.ride&&G.hp>0;
const smCall=id=>{if(!smCan()||!G.cards[id]||time-smTap<.6)return false;if(smTired(id)>0)return false;if(smOut(id)){smTap=time;smBack(id);save();return true}if(smLeft()>0)return false;smTap=time;smUse();
  const n=tmMax().c;while(tmHas('c')>=n){const t=G.team.find(t=>t.k==='c');if(!t)break;smBack(t.id)}
  G.team.push({k:'c',id});smBuild();const o=smMate(id);if(o){const[x,y]=smSpot();o.x=x;o.y=y;o.smT=time+SMT.end;o.safe=time+SMT.out+.4;o.cd=SMT.out+.2;o.skcd=SMT.out+.6;const f=target(150);o.flip=(f?f.x:x)<(f?x:hero.x)?-1:1;fx.push({k:'smcall',x:hero.x,y:hero.y-8,o,gx:x,gy:y,t:0,l:SMT.end})}save();return true};
const smHid=o=>o.smT>time;
/* ---------- the light ---------- */
const smPic=o=>{const e=o.ev||evSprite(o.m,1,!!o.shiny);return o.flip<0?e.l:e.r||e.l},_smW=new WeakMap,smWhite=c=>{let w=_smW.get(c);if(!w){const[k,g]=cv(c.width,c.height);g.drawImage(c,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#ffffff';g.fillRect(0,0,c.width,c.height);_smW.set(c,w=k)}return w};
const smFx=f=>{const o=f.o,t=f.t,calm=cfg.calm;
  if(f.k==='smback'){const q=min(1,t/f.l),c=smWhite(smPic(o)),z=o.m.z*(1-q)**1.4,x=o.x+(hero.x-o.x)*q*q,y=o.y+(hero.y-10-o.y)*q*q-sin(q*Math.PI)*12;if(z>.03)ucSpr(c,x,y-c.height*z/2,z,z,.9);for(let j=1;j<7;j++){const u=max(0,q-j*.05);ctx.globalAlpha=1-j/7;dot(o.x+(hero.x-o.x)*u*u,o.y+(hero.y-10-o.y)*u*u-sin(u*Math.PI)*12-6,j<3?2:1,UCSEA[min(3,j>>1)])}ctx.globalAlpha=1;ucRing(f.x,f.y,14*(1-q)+4,-t*7,[0,0,0],1-q);return}
  const m={m:o.m},[w0,h0]=ucGate(m),gw=min(72,w0+8),gh=round(gw*1.4/2)*2,top=f.gy-gh*.5-1;
  if(t<SMT.fly){const up=t/SMT.fly,X0=u=>f.x+(f.gx-f.x)*u,Y0=u=>f.y+(top-f.y)*u-sin(u*Math.PI)*14;for(let j=1;j<9;j++){const u=max(0,up-j*.05);ctx.globalAlpha=1-j/9;dot(X0(u),Y0(u),1,j%2?'#ffe27a':UCSEA[min(3,j>>1)])}ctx.globalAlpha=1;ucSpr(ucTiny(),X0(up),Y0(up),max(.17,abs(cos(t*26))),1);return}
  const s=t-SMT.fly,g=min(1,s/(SMT.open-SMT.fly)),c=clamp((t-SMT.out+.12)/(SMT.end-SMT.out),0,1),k=.12+.88*(1-(1-g)**3),u=clamp((t-SMT.open)/(SMT.out-SMT.open),0,1),a=1-c,R=gw*.62;
  ucRing(f.gx,f.gy,R*g,(calm?0:s*3)-1.6,[g>=1?1:0,u>.35?1:0,u>.7?1:0],a);
  /* the light falls out of the card in a wide shaft, big enough to walk through */
  if(g>=1&&a>0){const l=sin(min(1,u*1.6+.15)*Math.PI/2)*a,B=gw*.5,W=gw*.78;for(let y=0;y<gh*.62;y++){const q=y/(gh*.62),h=B+(W-B)*q;ctx.globalAlpha=(.5-.2*q)*l;ctx.fillStyle=y%4<2?'#d8fff2':'#fff6d8';ctx.fillRect(X(f.gx-h/2),Y(top+gh*.04+y),round(h)*K,K)}ctx.globalAlpha=.35*l;oval(f.gx,f.gy,W*.5,W*.2,'#ffffff',2,60);ctx.globalAlpha=1}
  const cs=c<.5?1:1-(c-.5)*2;if(cs>.05){ucSpr(ucBack(w0,h0),f.gx,top-c*6,k*gw/w0*cs,k*gw/w0*cs,1);
    if(!calm&&a>.2)for(let q=0;q<3;q++)for(let j=0;j<16;j++){const v=j/16,r=gw*.36*v*g,A=q*TAU/3+v*3.4+t*11;ctx.globalAlpha=a*g*(1-.6*v);dot(f.gx+cos(A)*r,top+sin(A)*r*1.1,v>.6?1:2,v<.3?'#ffffff':UCSEA[v<.6?0:1])}ctx.globalAlpha=1;
    /* the heart of the card burns white while the way is open */if(g>=1&&u<1)ucSpr(smGlow(),f.gx,top,(.5+.5*sin(u*Math.PI))*gw/40,(.5+.5*sin(u*Math.PI))*gw/40,.85*a)}
  if(u>0){/* out it comes: a shape of light, growing, taking its colours on the last steps */const p=smPic(o),e=1-(1-u)**2,z=o.m.z*(.15+.85*e),y=top+(f.gy-top)*min(1,e*1.05)+p.height*z*.5*(1-e);ucSpr(p,f.gx,y-p.height*z/2,z,z);ucSpr(smWhite(p),f.gx,y-p.height*z/2,z,z,1-clamp((u-.55)/.45,0,1))}
  if(g>=1)for(let j=0;j<14;j++){const v=clamp((s-.12-j*.045)/.5,0,1);if(!v||v===1)continue;const A=j*2.4,r=gw*(.15+.7*v);ctx.globalAlpha=1-v;dot(f.gx+cos(A)*r,f.gy-4-sin(v*Math.PI)*12+sin(A)*r*.4,j%3?1:2,j%2?'#ffe27a':'#a9f5e6')}ctx.globalAlpha=1};
let _smG=null;const smGlow=()=>_smG??=(()=>{const[c,g]=cv(40,56);for(const[r,q]of[[.62,'#a9f5e6'],[.54,'#d8fff2'],[.44,'#ffffff']]){g.fillStyle=q;for(let y=0;y<56;y++)for(let x=0;x<40;x++)if(hypot((x-19.5)/20,(y-27.5)/28)<r)g.fillRect(x,y,1,1)}return c})();
/* ---------- the binder on the screen: the world goes on behind it ---------- */
const smBox=E('div','smbook');smBox.id='smBook';smBox.hidden=true;smBox.setAttribute('role','dialog');smBox.setAttribute('aria-label','Your binder');document.body.append(smBox);
const smShut=()=>{smBox.hidden=true;document.body.classList.remove('smopen');$('summon').setAttribute('aria-expanded',false)};
const smDraw=()=>{smBox.textContent='';const l=smBinder(),h=E('div','smhd'),x=E('button','smx','');x.setAttribute('aria-label','Close the binder');x.onclick=smShut;const n=tmMax().c;const w=E('small');w.id='smSay';w.dataset.n=tmHas('c')+' of '+n+' out';const ch=E('button','smch','Change');ch.setAttribute('aria-label','Change the binder');ch.onclick=()=>{smShut();umCall()};h.append(E('b','','Binder'),w,ch,x);const g=E('div','smgrid');
  for(let i=0;i<SMN;i++){const id=l[i],b=E('button','smc');if(!id){b.classList.add('none');b.append(E('span','','+'));b.setAttribute('aria-label','Empty pocket: choose a card');b.onclick=()=>{smShut();umCall()};g.append(b);continue}
    const c=slCard(id),o=smMate(id);b.dataset.id=id;b.append(ucCard(id,c.st,2,26,36),E('i','smlv','Lv '+c.lv));const hp=E('i','smhp'),f=E('i');hp.append(f);const nm=E('b','smnm',MONS[id].name);b.append(hp,E('i','smwait'),nm);b.onclick=()=>{if(smCall(id))smShut()};g.append(b)}
  smBox.append(h,g);for(const e of g.querySelectorAll('.smnm'))uxFit(e,74);smTick()};
const smTick=()=>{{const q=$('summon'),l=smLeft(),k=smMany();q.classList.toggle('smcool',l>0);if(l>0){q.style.setProperty('--smq',round(l/smGap()*360)+'deg');q.dataset.wait=Math.ceil(l)}q.dataset.free=k>1?smFree():''}if(smBox.hidden)return;if(!smCan()||SHEETS.some(s=>!$(s).hidden)){smShut();return}for(const b of smBox.querySelectorAll('.smc[data-id]')){const id=b.dataset.id,o=smMate(id),t=smTired(id),on=smOut(id),w=on?0:max(t,smLeft()),q=o?clamp(o.hp/o.mhp,0,1):tpKeep[id]??1;b.classList.toggle('on',on);b.classList.toggle('tired',t>0);b.disabled=w>0;b.setAttribute('aria-label',(on?'Call back ':'Summon ')+MONS[id].name+(t>0?', rests '+Math.ceil(t)+' s':''));b.querySelector('.smwait').textContent=t>0?Math.ceil(t):'';b.querySelector('.smhp i').style.width=q*100+'%'}const y=$('smSay'),l=smLeft();y.textContent=l>0?'Next in '+Math.ceil(l)+' s':smMany()>1&&smFree()>0?y.dataset.n+', '+smFree()+' ready':y.dataset.n;y.classList.toggle('hot',l>0)};
const smOpen=()=>{if(!smBox.hidden){smShut();return}if(!smCan())return;closeBubbles();smBox.hidden=false;document.body.classList.add('smopen');$('summon').setAttribute('aria-expanded',true);smDraw()};
setInterval(smTick,200);
press('summon',smOpen);addEventListener('pointerdown',e=>{if(!smBox.hidden&&!smBox.contains(e.target)&&!e.target.closest?.('#summon,#stick,#acts')&&!(e.target.id==='view'&&e.clientX<innerWidth*.5&&e.clientY>innerHeight*.45))smShut()/* walking and fighting go on beside the open binder */},true);
addEventListener('keydown',e=>{if(typing(e)||e.repeat)return;if(e.key==='b')smOpen();if(!smBox.hidden){if(e.key==='Escape')smShut();const id=smBinder()[+e.key-1];if(id){e.stopImmediatePropagation();if(smCall(id))smShut()}}},true);
$('mapFly').onclick=()=>{if(dn||hero.fly||!tvWings())return;closeSheets();takeOff(true);ui()};
/* things still on the ground when the game was closed (uxloot.js) */
ulStart();
