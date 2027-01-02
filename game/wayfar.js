'use strict';
/* People on the way (the owner's wish, 29 Dec 2026): travelling merchants who keep to the roads, people out gathering who are glad of help,
   adventurers who hunt monsters (the ones with names among them), and pilgrims, couriers, patrols and families going home. They are townsfolk
   (lives.js) with a road of their own: health, death, defence, talk and friendship work as in town. Names start with wf. Loaded after chatter.js. */

/* ---------- the kinds ---------- [how often, who, pace, on a road, what they do] */
const WFK={
 caravan:[22,['merchant','guard'],22,1],courier:[8,['courier'],52,1],pilgrims:[10,['pilgrim','traveler','pilgrim'],18,1],patrol:[10,['knight','guard'],25,1],family:[7,['villager','weaver','child'],19,1],
 gather:[24,['healer'],24,0],party:[20,['duelist','mage_npc','healer'],30,0],named:[13,[],30,0],shepherd:[7,['farmer'],16,0]};
/* what people gather: [name, for how many, who, lands, why] */
const WFG={
 herb:['moonwort',/[0125]/,['healer','witch','priest'],'It’s for the fever ward. I’ve got four beds and one jar left.'],
 shroom:['redcaps',/[1258]/,['chef','villager','witch'],'They only come up for two days after rain, and I’m slow on my knees.'],
 berry:['brambleberries',/[0126]/,['innkeeper','villager','gardener'],'I promised pies for the whole street. I may have promised too much.'],
 reed:['marsh reeds',/[0-9]/,['weaver','fisher','villager'],'There are six families without a roof. Reeds I can find. Hands I can’t.'],
 ore:['bright pebbles',/[3467]/,['miner','smith','scholar'],'They ring when you tap them. The smith wants a dozen. I’ve only got two pockets.']};
const WFCLS={warrior:'knight',thief:'duelist',mage:'mage_npc',cleric:'healer',archer:'ranger',vampire:'duelist',tamer:'ranger',merchant:'traveler',apothecary:'healer',gunner:'hunter',business:'noble',smith:'smith'};

/* ---------- what they say ---------- */
const WFSAY={
 caravan:['Buying or only looking? Looking’s free, on this road.','You’re the first friendly face since the bridge.'],courier:['Can’t stop! Well. A moment.','If it’s about a letter, I haven’t opened it.'],
 pilgrims:['We’re walking to a shrine. No hurry. That’s rather the point.','Peace on your road.'],patrol:['Road’s clear behind us. I can’t speak for what’s in front.','Keep to the lanterns after dark. They don’t like the light.'],
 family:['We’re going home. If it’s still there.','She’s carried that doll all the way from the coast.'],party:['You hunt here, too? There’s enough for everybody.','Did you see which way it went? Big. Angry. A bit on fire.'],shepherd:['Mind the flock. They scare easily, since the grey.','I count them every hour. It’s the same number. I like that.']};
const WFDUO={
 caravan:[['How far is it to {far}?','A day. Two, if the donkey has opinions.','He’s always got opinions.'],['What’s that smell?','Pepper. Or you.','…Let’s say pepper.'],['We should have stayed at the inn.','You said it was too dear.','I say a lot of things.']],
 pilgrims:[['My feet have started praying on their own.','What do they ask for?','Better shoes.'],['Did you hear bells?','There’s no church out here.','I know.']],
 patrol:[['Quiet stretch, this.','Don’t say that.','I only said…'],['My brother lit these lanterns, before the war.','All of them?','From here to the river. I still count them.']],
 family:[['Are we nearly there?','See that hill? Behind that one.','You said that at the LAST hill.'],['Do you think the pear tree’s still standing?','If it isn’t, we’ll plant one.','Two.']],
 party:[['That’s eleven to nine.','You’re counting the small one?','It bit me. It counts.'],['When we’ve sold this, I’m buying a bath.','A whole bath?','With a door on it.'],['Next one’s mine.','You said that last time, from up a tree.','It was a good tree.']]};
const WFSOLO={gather:['There you are, you little thing.','One for the basket, one for the roots.','My back. Oh, my back.','Leave some. Always leave some.'],courier:['Left at the stone, right at the… no.','Rain, dogs, bridges. Mostly dogs.'],shepherd:['Come on, girls. This way. No. THIS way.'],caravan:['Good knives! Fresh news! Slightly fresh news!']};

/* ---------- groups ---------- */
let wfAll=[];const _wf=[0,0,0];
/* onto the middle of the road nearby, with the way it runs. null when there is none */
const wfSnap=(x,y)=>{for(let k=0;k<5;k++){rxRoad(x,y,_wf);if(!_wf[2]||abs(_wf[0])>110)return null;const d=_wf[0],a=rxRoad(x+3,y,_wf)[0],b=rxRoad(x-3,y,_wf)[0],c=rxRoad(x,y+3,_wf)[0],e=rxRoad(x,y-3,_wf)[0],gx=(a-b)/6,gy=(c-e)/6,l=gx*gx+gy*gy;if(l<.15||l>8)return null;if(abs(d)<2)return{x,y,tx:-gy/sqrt(l),ty:gx/sqrt(l)};x-=gx/l*d;y-=gy/l*d}return null};
/* a way along the road: points 14 apart, for as long as it can be walked */
const wfTrace=(p,s,n=70)=>{const out=[[p.x,p.y]];let{x,y}=p,ux=p.tx*s,uy=p.ty*s;for(let i=0;i<n;i++){const q=wfSnap(x+ux*14,y+uy*14);if(!q||hypot(q.x-x,q.y-y)<5||!nlFree(q.x,q.y))break;const l=q.tx*ux+q.ty*uy<0?-1:1,vx=q.tx*l,vy=q.ty*l;if(vx*ux+vy*uy<.1)break;ux=vx;uy=vy;x=q.x;y=q.y;out.push([x,y])}return out};
const wfPerson=(g,job,x,y,o={})=>{const t=nearTown(x,y,20000)?.t||PLACES[0];let n=100+floor(random()*4000),w=nlWho(t,n);for(let i=0;i<60&&(w.age!==(o.age||'adult'));i++)w=nlWho(t,++n);
  /* the look of the job, on a person of these parts */
const want=o.age||'adult',b=NLBASIC.indexOf(job);let L=w;for(let i=0;i<600&&(L.job!==job||L.age!==want);i++)L=b>=0?nlWho(PLACES[floor(random()*PLACES.length)],b):nlWho(t,++n);
  const q=actor({vil:1,...L,name:w.name,race:L.race,job,id:job,age:want,...o,f:o.f||{id:''},x,y,hx:x,hy:y,t:0,mode:0,walk:0,wf:g,slot:n});g.ppl.push(q);folk.push(q);return q};
const wfKindAt=(road,night)=>{const l=Object.keys(WFK).filter(k=>!!WFK[k][3]===road&&!(night&&/gather|shepherd|family/.test(k)));let r=random()*l.reduce((n,k)=>n+WFK[k][0],0);for(const k of l){r-=WFK[k][0];if(r<0)return k}return l[0]};
const wfMake=(k,x,y,path,who='')=>{const g={k,ppl:[],path:path||null,i:0,t:0,x,y,amb:false,rest:0,born:time};const jobs=k==='party'?['duelist','knight','mage_npc','healer','ranger','hunter'].sort(()=>random()-.5).slice(0,2+floor(random()*2)):WFK[k][1];
  if(k==='named'){const l=who?[FOLKS[who]]:FOLK.filter(f=>!G.team.some(q=>q.id===f.id)&&!folk.some(q=>q.f===f)&&!adBusy(f.id));if(!l.length)return null;const f=pickFrom(l),q=wfPerson(g,WFCLS[f.job]||'knight',x,y,{f});Object.assign(q,{...adWho(f.id),age:PEF[f.id]||'adult'});if(q.age==='elder')q.age='adult';g.hunt=true}
  else if(k==='gather'){const b=''+biomeAt(x,y),l=Object.keys(WFG).filter(q=>WFG[q][1].test(b)&&(q!=='reed'||height(x,y)<cfg.sea+.12));if(!l.length)return null;g.what=pickFrom(l);wfPerson(g,pickFrom(WFG[g.what][2]),x,y,{trait:'kind'});wfPatch(g,5,18,62)}
  else jobs.forEach((j,i)=>wfPerson(g,j,x-i*7,y+(i%2)*5,j==='child'?{age:'child'}:{}));
  if(k==='party')g.hunt=true;if(k==='caravan')g.pack={x:x-18,y,f:1,ph:0};if(k==='shepherd')for(let i=0;i<5;i++)fnAdd('sheep',x+(random()-.5)*50,y+(random()-.5)*34);
  if(path&&random()<.2+.2*dkNight()&&/caravan|pilgrims|family|courier/.test(k))g.amb=true;if(k==='caravan'&&isNight())g.camp=true;for(const o of g.ppl)o.hunt=g.hunt;wfAll.push(g);return g};
/* things to gather lie about where the person looks for them */
const wfPatch=(g,n,a,b,hero2=false)=>{g.spots=(g.spots||[]).filter(s=>!s.done);const c=g.ppl[0];for(let i=0;i<n*14&&g.spots.length<n;i++){const q=random()*TAU,r=a+random()*(b-a),x=round(c.x+cos(q)*r),y=round(c.y+sin(q)*r*.8);if(nlFree(x,y)&&roadAt(x,y)>4&&!g.spots.some(s=>hypot(s.x-x,s.y-y)<16))g.spots.push({x,y,v:floor(random()*3)})}g.need=hero2?g.spots.length:0;g.got=0};
const wfPopulate=far=>{wfAll=wfAll.filter(g=>g.ppl.some(o=>folk.includes(o)));if(dn||hero.fly||hero.boat||cfg.mode!=='earth'||inRealm(hero.y))return;const near=wfAll.filter(g=>!g.stay).length;if(near>=3||random()>(stock.on?.05:near?.035:.1))return;
  const night=isNight(),far2=stock.on?60+random()*130:far*(.8+random()*.15);let a=random()*TAU,road=random()<.62;
  if(road)for(let i=0;i<16;i++,a+=TAU/16){const p=wfSnap(hero.x+cos(a)*far2,hero.y+sin(a)*far2);if(!p||!nlFree(p.x,p.y))continue;const t=nearTown(p.x,p.y,60);if(t&&townQ(t.t,p.x,p.y)<.9)continue;if(wfAll.some(g=>hypot(g.ppl[0].x-p.x,g.ppl[0].y-p.y)<150))continue;const s=(hero.x-p.x)*p.tx+(hero.y-p.y)*p.ty>0?1:-1,w=wfTrace(p,s);if(w.length<12)continue;wfMake(wfKindAt(true,night),p.x,p.y,w);return}
  const x=hero.x+cos(a)*far2,y=hero.y+sin(a)*far2,t=nearTown(x,y,60);if(!nlFree(x,y)||t&&townQ(t.t,x,y)<1.05||sitesNear(x,y,150).some(s=>/camp|tale/.test(s.kind))||wfAll.some(g=>hypot(g.ppl[0].x-x,g.ppl[0].y-y)<190))return;wfMake(wfKindAt(false,night),x,y)};

/* ---------- walking, gathering, hunting ---------- called by nlStep when there is no danger and nobody to talk to */
const wfStep=(o,dt,v)=>{if(o.stay){ruStay(o,dt);return}const g=o.wf,k=g.ppl.indexOf(o),lead=g.ppl.find(q=>nlLive(q))||o,pace=WFK[g.k][2]*(o.trait==='swift'?1.1:1);
  if(g.camp){if(k===0&&!o.at){o.at={k:'cook',x:o.x,y:o.y}}nlStop(o,dt);if(!o.nlp)o.nlp={k:k?'guard':'sit',t:0,...(k?{tool:'spear'}:{})};if(!isNight()){g.camp=false;for(const q of g.ppl){q.at=null;q.nlp=null}}return}
  if(g.k==='gather'){const s=g.spots.find(s=>s.by===o&&!s.done)||(g.need?null:g.spots.filter(s=>!s.done&&!s.by).sort((a,b)=>hypot(a.x-o.x,a.y-o.y)-hypot(b.x-o.x,b.y-o.y))[0]);
    if(!s){if(g.need){nlStop(o,dt);nlFace(o,hero.x,hero.y);if(!o.nlp)o.nlp={k:'write',t:0,tool:'herb',l:4};return}nlStop(o,dt);g.t-=dt;if(!o.nlp)o.nlp={k:'sit',t:0,l:9};if(g.t<=0){o.nlp=null;wfPatch(g,5,24,80);g.t=14+random()*10}return}
    s.by=o;if(nlWalk(o,s.x,s.y+3,pace,dt,6)){nlStop(o,dt);if(o.nlp?.k!=='write')o.nlp={k:'write',t:0,tool:'herb'};s.t=(s.t||0)+dt;if(s.t>3.2){s.done=1;g.picked=(g.picked||0)+1;o.nlp=null}}else if((s.w=(s.w||0)+dt)>14)s.done=1;return}
  if(o!==lead){const q=g.ppl[k-1]&&nlLive(g.ppl[k-1])?g.ppl[k-1]:lead,d=hypot(q.x-o.x,q.y-o.y);if(d>13)nlWalk(o,q.x,q.y,pace*(d>34?1.7:1.02),dt,12);else{nlStop(o,dt);o.dir=q.dir;o.flip=q.flip}return}
  /* the one in front keeps to the road, waits for the slow ones, and looks for a new way at the end of it */
  if(g.ppl.some(q=>q!==o&&nlLive(q)&&hypot(q.x-o.x,q.y-o.y)>70)){nlStop(o,dt);return}
  if(g.path){const p=g.path[g.i];if(!p){const n=wfSnap(o.x,o.y),l=g.path.length>1?g.path[g.path.length-2]:null,s=n&&l&&(n.x-l[0])*n.tx+(n.y-l[1])*n.ty<0?-1:1,w=n?wfTrace(n,s):[];if(w.length>4){g.path=w;g.i=1}else{g.path=null;g.rest=0}return}
    if(nlWalk(o,p[0],p[1],pace,dt,7)){g.i++;g.w=0}else if((g.w=(g.w||0)+dt)>5){g.i++;g.w=0}return}
  g.rest-=dt;if(!g.to||g.rest<=0){for(let i=0;i<9;i++){const a=(g.a??=random()*TAU)+(random()-.5)*(i<5?1.2:TAU),x=o.x+cos(a)*(g.k==='shepherd'?40:110),y=o.y+sin(a)*(g.k==='shepherd'?30:90),t=nearTown(x,y,40);if(nlFree(x,y)&&!(t&&townQ(t.t,x,y)<1)){g.to=[x,y];g.a=a;break}}g.rest=g.k==='shepherd'?14:6+random()*4}
  if(!g.to||nlWalk(o,g.to[0],g.to[1],pace,dt,8)){nlStop(o,dt);if(!o.nlp&&random()<dt*.5)o.nlp={k:'guard',t:0,l:2}}};
const wfTick=dt=>{for(const g of wfAll){const a=g.ppl[0];if(g.pack&&!g.camp){const b=g.pack,l=g.ppl.find(nlLive)||a,d=hypot(l.x-b.x,l.y-b.y);if(d>20){const s=min(60,WFK[g.k][2]*(d>44?1.8:1.05)),q=(l.x-b.x)/d*s,w=(l.y-b.y)/d*s;b.x+=q*dt;b.y+=w*dt;if(abs(q)>2)b.f=q<0?-1:1;b.ph+=dt*6}}
    /* an ambush waits until the hero is near enough to help */
    if(g.amb&&hypot(a.x-hero.x,a.y-hero.y)<145&&time-g.born>1){g.amb=false;let n=0;const m=choose(a.x,a.y,'open'),M=m&&m.tier<=3&&m.area!=='water'?m:MONS.wolf;for(let i=0;i<18&&n<2+(LV>12?1:0);i++){const q=random()*TAU,x=a.x+cos(q)*70,y=a.y+sin(q)*56;if(blocked(x,y,7,0)||height(x,y)<cfg.sea+.02||hypot(x-hero.x,y-hero.y)<40)continue;const f=addFoe(M,x,y,max(1,LV-2+floor(random()*3)),{});f.raid=1;f.mad=true;n++}}
    /* the hero helps to gather by walking over what lies there */
    if(g.need&&!hero.fly)for(const s of g.spots)if(!s.done&&hypot(s.x-hero.x,(s.y-hero.y)*1.2)<12){s.done=1;g.got++;puff(s.x,s.y-3,8,'#c8f0a0',22,30);fx.push({k:'num',x:s.x,y:s.y-12,t:0,l:.9,n:g.got+' / '+g.need,c:'#e8ffd0'});if(g.got>=g.need)wfDone(g)}}};
const wfDone=g=>{const o=g.ppl[0],l=bdSum(4);g.need=0;g.t=30;g.full=1;nlBond(o,9);bdMem(o).f.gat=1;o.say=['♥',3];gain(xpPart(.12),l);let t='';if(random()<.4){G.items={...G.items,antidote:hdLeft()+1};t=' and an antidote'}save();say('The basket is full. '+o.name+' gives you '+l+' Lumens'+t+'.',4200)};
const wfShift=o=>{for(const g of wfAll){if(g.path)for(const p of g.path)p[0]+=o;if(g.to)g.to[0]+=o;for(const q of g.ppl)if(q.stay)q.stay.x+=o;if(g.pack)g.pack.x+=o;if(g.spots)for(const s of g.spots)s.x+=o}};

/* ---------- talking on the road ---------- called first by bdTalk. True when it took the word */
const wfTalk=o=>{const g=o.wf,m=bdMem(o);if(!g||bdOf(o)<-9)return false;
  if(g.k==='gather'){const W=WFG[g.what];if(g.need){bdSay('There’s still '+(g.need-g.got)+' out there. You can see the '+W[0]+' if you look low.',[['I’ll keep looking.',closeSheets]]);return true}
    if(g.full){bdHub(o,'Look at that basket! I’d never have managed it before dark.');return true}
    bdSay('I’m out here for '+W[0]+', and I’m not half done. '+W[3],[['Let me help you.',()=>{wfPatch(g,5+floor(random()*3),30,130,true);save();bdSay('You would? They’re all round here, low to the ground. Just bring me what you find.',[['I’ll look.',closeSheets,1]])},1],['I can’t stay.',()=>bdHub(o,'No, no. You’ve got your own road.')]]);return true}
  if(m.f.saved&&!m.f.thx||m.f.def)return false;if(o.job==='merchant'&&g.k==='caravan'){bdSay(pickFrom(WFSAY.caravan),[['What have you got?',()=>{bdSay('Some of it’s come a very long way.',[['Let’s talk about something else.',()=>bdHub(o,'Of course.')]]);lnTalk(o)},1],['What’s the road like?',()=>bdNews(o)]]);return true}
  const l=WFSAY[g.k];if(!l||m.d===PERIOD())return false;m.d=PERIOD();bdHub(o,pickFrom(l));return true};
/* ---------- drawing ---------- */
const WFART={};
const wfDonkey=f=>WFART['d'+f]??=strs(['..oo.................','.oBBo................','.oBBo..oooooooo......','oBeBBooRRrRRrRRoo....','oWBBBBoRRrRRrRRoBo...','.ooBBBBorrrrrroBBBo..','...oBBBBBBBBBBBBBBoo.','...oBBBBBBBBBBBBBBo.o','....oWWWWWWWWWWBBo.o.',...(f?['....oBoooooooooBBo...','...oB.oBo..oBo.oBo...','...oB.oBo..oBo.oBo...','...oo.ooo..ooo.ooo...']:['....oBBooooooooBBo...','....oBoBo...oBoBo....','....oBoBo...oBoBo....','....ooooo...ooooo....'])],{o:'#2b2440',B:'#8d8494',W:'#d8d0d8',e:'#2b2440',R:'#c4553f',r:'#e8a04a'});
const wfItem=(k,v)=>WFART[k+v]??=strs({herb:['..o.o..','.oWoWo.','..oGo..','.oGGGo.','oGGoGGo','.oo.oo.'],shroom:['..ooo..','.oRWRo.','oRRRWRo','.ooooo.','..oWo..','..ooo..'],berry:['..ooo..','.oGGGo.','oGRGRGo','oRGGGRo','.oGRGo.','..ooo..'],reed:['.o.o.o.','oBoBoB.','oBoBoBo','.GoGoG.','.GoGoG.','..ooo..'],ore:['...o...','..oCo..','.oCWCo.','.oCCco.','oCccco.','.oooo..']}[k],{o:'#2b2440',G:'#5aa04a',W:'#f4f0ff',R:k==='shroom'?'#d8483a':'#8a3a9a',B:'#8a5a34',C:'#8fd8ff',c:'#4a8fd0'});
const wfList=list=>{for(const g of wfAll){if(g.pack){const b=g.pack,s=wfDonkey(floor(b.ph)%2);list.push({y:b.y,d:()=>{const z=.74,w=s.width*z,h=s.height*z;shade(SH.m,b.x,b.y,.3);ctx.save();ctx.translate(X(b.x),Y(b.y-h));if(b.f>0)ctx.scale(-1,1);ctx.drawImage(s,-w/2*K,0,w*K,h*K);ctx.restore()}})}
    if(g.spots)for(const q of g.spots)if(!q.done)list.push({y:q.y,d:()=>{const s=wfItem(g.what,0),b=g.need?abs(sin(time*2.4+q.x))*2:0;ctx.drawImage(s,X(q.x-3.5),Y(q.y-5-b),7*K,6*K);if(g.need){if(random()<.03)parts.push({x:q.x+(random()-.5)*8,y:q.y,z:6,vx:0,vy:0,vz:14,g:0,t:0,l:.7,c:'#f4ffc0',s:1});lamps.push({x:q.x,y:q.y,s:null,dim:.35})}}})}};
/* names of the adventurers, in their own blue, as in the towns */
const wfOver=()=>{for(const o of folk)if(o.wf&&o.f?.name&&!o.dead&&hypot(o.x-hero.x,o.y-hero.y)<90&&cbNow?.who!==o)label(o.name,o.x,o.y-(o.foe||o.hp<nlFull(o)*.995?27:20),8.5,'#c9f2ff')};
/* what is said on the road, for chatter.js */
const wfChat=near=>{const l=near.filter(o=>o.wf);if(!l.length)return false;const a=pickFrom(l),g=a.wf,b=g.ppl.find(q=>q!==a&&cbFree(q)&&hypot(q.x-a.x,q.y-a.y)<60),D=(WFDUO[g.k]||[]).filter(d=>!cbUsed.includes(d[0]));if(b&&D.length&&random()<.75){const d=pickFrom(D);cbUsed.push(d[0]);const c=cbSay(a,d,b);c.walk=true;c.wait=false;return true}const t=cbNew(WFSOLO[g.k]||[]);if(!t)return false;cbSay(a,[t]).walk=true;return true};
