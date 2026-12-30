'use strict';
/* The lives of townsfolk (the owner's wish, 29 Dec): everyone has a look, a people, a trait, a name and a job of their own; they work, rest, hide
   from the rain, come over to talk, defend their town by what they are good at, can be hurt and die, and a healer brings them back.
   Loaded after people.js. Names start with nl. A person is an actor in `folk` with vil:1. The same people live in a town for good: o.key. */

/* ---------- peoples and traits ---------- one bonus and one price for the hero; for townsfolk the trait they are likely to have */
const NLRACE={human:['Human',[['st',.05],['basic',.03]],'They keep going.','brave'],
 elf:['Elf',[['mag',.1],['hp',-.04]],'Magic comes easily.','arcane'],dwarf:['Dwarf',[['def',.1],['spd',-.04]],'Hard to move, hard to hurt.','tough'],
 cat:['Catfolk',[['crit',.05],['eva',.03],['def',-.05]],'Seen only when they want to be.','sly'],fox:['Foxfolk',[['stch',.12],['mag',.04],['hp',-.05]],'Tricks, charms and false trails.','sly'],
 wolf:['Wolfkin',[['atk',.07],['pet',.08],['mdef',-.05]],'Strong alone, stronger together.','strong'],rabbit:['Rabbitfolk',[['spd',.1],['eva',.03],['hp',-.06]],'Gone before you look twice.','swift'],
 horned:['Hornkin',[['heal',.12],['mdef',.04],['atk',-.04]],'They keep the old cures.','kind'],dragon:['Drakekin',[['atk',.05],['mag',.05],['spd',-.06]],'An ember that never went out.','strong'],
 fin:['Tidefolk',[['mdef',.1],['st',.05],['atk',-.04]],'The current looks after its own.','kind'],orc:['Ogrekin',[['hp',.08],['basic',.06],['mag',-.06]],'Big hands, bigger hearts.','strong']};
const nlM=k=>{const r=NLRACE[G.look?.race]||NLRACE.human;let n=0;for(const[q,v]of r[1])if(q===k)n+=v;return n};
const NLTR={strong:'Strong',arcane:'Gifted in magic',sly:'Sly',kind:'Kind',tough:'Tough',swift:'Quick',brave:'Brave',learned:'Well read',lucky:'Lucky'};

/* ---------- jobs ---------- [name, part in a fight, hit, reach, element or weapon, what they do all day]
   parts: fight (goes to the enemy), arms (fights when it comes near), cast, bow, spy, heal, song, throw, run */
const NLJOB={
 guard:['Town guard','fight',.95,20,'spear',['patrol','drill','watch']],knight:['Knight','fight',1.1,20,'sword',['patrol','drill','watch']],
 healer:['Healer','heal',.3,80,'light',['herbs','read','tend']],priest:['Priest','heal',.35,80,'light',['read','pray','tend']],
 merchant:['Merchant','throw',.35,90,'coin',['stall','stall','count']],innkeeper:['Innkeeper','arms',.55,18,'hammer',['sweep','carry','cook']],
 smith:['Blacksmith','arms',.95,18,'hammer',['forge','forge','carry']],farmer:['Farmer','arms',.65,22,'spear',['hoe','hoe','carry']],
 fisher:['Fisher','arms',.6,24,'spear',['fish','fish','mend']],bard:['Bard','song',.3,90,'wind',['play','play','dance']],
 miner:['Miner','arms',.85,18,'hammer',['pick','carry','sit']],hunter:['Hunter','bow',.8,115,'bow',['drill','patrol','sit']],ranger:['Ranger','bow',.85,120,'bow',['patrol','watch','drill']],
 scholar:['Scholar','cast',.7,105,'arcane',['read','read','write']],chef:['Cook','arms',.6,18,'dagger',['cook','cook','carry']],gardener:['Gardener','arms',.5,20,'spear',['water','hoe','sit']],
 courier:['Courier','throw',.4,95,'dagger',['run','run','sit']],sailor:['Sailor','arms',.7,18,'sword',['carry','mend','sit']],noble:['Noble','throw',.45,90,'dagger',['stroll','read','sit']],
 weaver:['Weaver','run',0,0,'',['weave','weave','sit']],sweeper:['Street sweeper','arms',.4,20,'spear',['sweep','sweep','sit']],lamplighter:['Lamplighter','cast',.5,80,'fire',['lamp','stroll','lamp']],
 monk:['Monk','arms',.8,17,'fist',['drill','pray','sweep']],witch:['Hedge witch','cast',.75,100,'dark',['cook','herbs','read']],mage_npc:['Mage','cast',.85,110,'ice',['read','write','stroll']],
 spy:['Quiet stranger','spy',1.1,17,'dagger',['lean','stroll','watch']],duelist:['Duelist','fight',.9,18,'sword',['drill','stroll','sit']],dancer:['Dancer','song',.3,80,'wind',['dance','dance','sit']],
 traveler:['Traveller','arms',.55,20,'sword',['stroll','sit','stroll']],pilgrim:['Pilgrim','heal',.25,70,'light',['pray','stroll','sit']],gambler:['Card sharp','throw',.6,95,'arcane',['count','lean','sit']],
 villager:['Villager','throw',.35,85,'earth',['stroll','sit','carry','sweep']],child:['Child','run',0,0,'',['play tag','ball','stroll']],elder:['Elder','run',0,0,'',['sit','stroll','sit','feed']]};
const NLBASIC=['healer','guard','merchant','innkeeper'],NLPICK=['villager','villager','villager','farmer','farmer','fisher','smith','bard','miner','hunter','scholar','chef','gardener','courier','sailor','noble','weaver','sweeper','lamplighter','monk','witch','mage_npc','spy','duelist','dancer','traveler','pilgrim','gambler','ranger','knight','priest','guard','guard'];

/* given names by lore region: ordinary names of living people, used as names and nothing else */
const NLNAME={SE:'Amihan Bayani Dalisay Isagani Ligaya Makisig Tala Malaya Dewi Bagus Wayan Putri Somchai Malee Anong Niran Linh Minh Thuy Quan Sokha Rith Aung Thiri Farid Aisyah Hiraya Luntian',
 EA:'Haru Yuki Sora Ren Akira Mio Kaede Jiro Mei Lin Wei Jun Xiu Tao Hana Minjun Seoyeon Jiho Ara Hyun Bao Lan Temur Saran Nao Shiori Ming Yan',SA:'Asha Ravi Meera Arjun Kavya Dev Lata Nikhil Priya Rohan Sita Tenzin Dorji Nimal Kumari Anil Farah Imran Uma Vikram Pema Sunil Leela Hari',
 ME:'Yasmin Karim Leila Omar Samira Tariq Noor Hassan Zahra Navid Shirin Dariush Aigul Bekzat Dilnoza Rustam Ani Levon Amira Salim Tamar Idir Yusuf Hala',AF:'Amara Kofi Zuri Kwame Nia Tendai Abena Jabari Makena Sipho Thandi Ayo Chidi Ife Lerato Musa Safiya Desta Alem Baraka Imani Neema Oluwaseun Wanjiru',
 NE:'Astrid Bjorn Freya Leif Ingrid Soren Mila Ivan Katya Piotr Zofia Janos Ilona Eero Aino Jonas Ruta Dragan Vesna Nino Giorgi Olga Pavel Sigrid',WE:'Alice Thomas Emma Louis Claire Hugo Margot Finn Niamh Rhys Bronwyn Otto Greta Pieter Anneke Hamish Isla Edmund Rose Felix Odile Luc Una Walter',
 MD:'Elena Nikos Sofia Marco Lucia Paolo Ines Diego Marta Rui Beatriz Andrea Chiara Yannis Despina Luca Alba Ivo Petra Dario Carmen Tiago Livia Stavros',AM:'Itzel Mateo Quilla Nayeli Diego Luz Tomas Rosa Aiyana Dakota Winona Joaquin Camila Inti Killa Marisol Hector Ruby Caleb June Silas Pearl Emilio Xochitl',
 OC:'Mana Tane Aroha Leilani Kai Moana Sione Lani Tama Hine Koa Nalani Jarrah Kirra Bindi Mele Tevita Ana Wiremu Marama Keoni Malia Rangi Vaea'};
for(const k in NLNAME)NLNAME[k]=NLNAME[k].split(' ');

/* ---------- how a person looks ---------- */
const NLSKIN={SE:['tan','olive','brown','light'],EA:['fair','light','olive','tan'],SA:['brown','tan','deep','olive'],ME:['olive','tan','light','brown'],AF:['deep','ebony','brown','ebony'],NE:['fair','rose','light','fair'],WE:['fair','rose','light','olive'],MD:['olive','light','tan','rose'],AM:['tan','brown','olive','light'],OC:['brown','deep','tan','olive']};
const NLHAIR=['#1e1626','#2a1a12','#3a2a22','#4a3020','#6b4630','#7a4a2a','#9a4a2e','#c8742a','#d8a86a','#ecc23e'],NLFANCY=['#5ab040','#2aa8c8','#3a68b8','#7a3a9a','#f08ab8','#d9504a','#e6e6ee'],NLGREY=['#e8e8ee','#c8c8d2','#a8a4ac','#d8d0c4'];
const NLCLOTH=['#5a8a4a','#c85a6a','#4a7ab0','#e8a030','#8a3a9a','#3a7a8a','#b0603a','#6a6aa8','#c8b060','#4a6a3a','#d87a90','#7a5a3a','#2e3f74','#1f6a7a','#c43a3a','#8a1f2e','#9aa6b4','#f3eee0','#d8c4a0','#4a5a34','#e07a3a','#5c7c8c','#a04a78','#364a5a'];
const NLRSKIN={elf:['fair','pale','light','olive','brown'],fin:['teal','blue','grey'],orc:['leaf','green','grey','red'],dragon:['red','violet','ebony','olive'],horned:['violet','rose','brown','tan']};
/* job: outfits, hats (by region where it matters), and what stays fixed */
const NLWEAR={guard:[['armor','vest'],['helmet'],{cape:.4}],knight:[['armor'],['helmet',''],{cape:1}],healer:[['robe','apron'],['','','coif'],{cloth:['#f6f0f0','#f3eee0','#e4eef0'],trim:['#e85a6a']}],priest:[['robe'],['hood','','coif'],{cloth:['#efeadf','#d8ccb0','#4a3a6a']}],
 merchant:[['vest','coat','apron'],['bandana','beret','cap',''],{}],innkeeper:[['apron'],['','bandana'],{}],smith:[['apron'],['','bandana','goggles'],{cloth:['#6a6a72','#5a4a42','#4a4a5c'],trim:['#7a4a2a','#5a3a2a']}],farmer:[['tunic','vest'],['straw','straw','bandana'],{}],
 fisher:[['tunic','vest','coat'],['visor','straw','bandana'],{}],bard:[['tunic','vest','coat'],['beret','tricorn',''],{cape:.6}],miner:[['tunic','vest'],['helmet'],{hatc:['#e8b030','#c87a2a']}],hunter:[['vest','tunic'],['hood',''],{cloth:['#6a4a2a','#4a5a34','#5a4a3a']}],ranger:[['tunic','coat'],['hood'],{cloth:['#4a6a3a','#3a5a4a'],cape:1}],
 scholar:[['robe','coat','suit'],['','beret'],{glass:.6}],chef:[['apron'],['chef'],{cloth:['#efefef','#d8d8e0','#f3eee0']}],gardener:[['apron','tunic'],['straw',''],{}],courier:[['tunic','vest'],['visor','cap'],{}],sailor:[['vest','tunic','coat'],['bandana','tricorn'],{}],noble:[['suit','coat','dress'],['','tophat','tricorn'],{cape:.6}],
 weaver:[['dress','vest','apron'],['','coif'],{}],sweeper:[['tunic','rags','vest'],['cap','bandana',''],{}],lamplighter:[['coat'],['cap','tophat'],{}],monk:[['robe'],[''],{bald:.7,cloth:['#e8802a','#8a3a1a','#7a6a4a']}],witch:[['robe','dress'],['witch'],{cloth:['#3a2a4a','#2e3f34','#4a2a3a']}],mage_npc:[['robe'],['witch','hood'],{cape:.7}],
 spy:[['vest','coat','rags'],['hood','hood',''],{cloth:['#2a2a34','#34303c','#2e3a34'],cape:.7}],duelist:[['vest','coat'],['','tricorn','headband'],{cape:.8}],dancer:[['dress','vest'],['','headband'],{}],traveler:[['coat','tunic'],['hood','straw',''],{cape:.5}],pilgrim:[['robe','tunic'],['straw','hood'],{cloth:['#a89070','#c8b898']}],gambler:[['suit','vest'],['visor','tophat'],{}],
 villager:[['tunic','vest','dress','coat','tunic'],['','','','cap','headband','bandana','coif'],{}],child:[['tunic','vest','dress'],['','','','cap','straw'],{}],elder:[['robe','coat','dress','vest'],['','','coif','cap'],{}]};
const NLHELM={SE:'helmet',EA:'kabuto',SA:'dome',ME:'kulah',AF:'helmet',NE:'spangen',WE:'morion',MD:'galea',AM:'helmet',OC:'helmet'};
const nlMemo=new Map(),nlWho=(t,n)=>{const k=t.i+':'+n;let q=nlMemo.get(k);if(q)return q;let j=0;const h=()=>H(t.i*7+n*131,j++,2500),pk=l=>l[floor(h()*l.length)],reg=loreRegion(t);
  const a=h(),basic=NLBASIC[n]||(n>=60&&n<64?'merchant':''),age=basic?'adult':a<.15?'child':a<.28?'teen':a<.82?'adult':'elder';let id=basic||(age==='child'?'child':age==='elder'&&h()<.6?'elder':pk(NLPICK));if(age==='teen'&&/knight|priest|smith|noble|witch|healer|innkeeper/.test(id))id='villager';
  const race=h()<.62?'human':pk(['elf','dwarf','cat','fox','wolf','rabbit','horned','dragon','fin','orc']),W=NLWEAR[id],[O,HT,x]=W,s={race};
  s.skin=NLRSKIN[race]&&h()<.8?pk(NLRSKIN[race]):h()<.78?pk(NLSKIN[reg]):pk(['fair','light','tan','brown','deep','rose','olive','ebony']);
  s.hair=pk(LKC.hair.slice(0,-1));if(age==='elder'&&h()<.25||h()<(x.bald||.03))s.hair='bald';s.fringe=pk(LKC.fringe);s.haircol=age==='elder'?pk(NLGREY):h()<.14?pk(NLFANCY):pk(/fox/.test(race)?['#c8742a','#d9742a','#e8e4e0','#9a4a2e']:NLHAIR);s.eyes=pk(LKC.eyes);
  s.outfit=pk(O);s.cloth=pk(x.cloth||NLCLOTH);s.trim=pk(x.trim||[...LKC.trim,...NLCLOTH.slice(0,6)]);s.pants=pk([...LKC.pants,...NLCLOTH.slice(6,16)]);s.boots=pk(LKC.boots);s.sleeve=h()<.35?pk(NLCLOTH):s.cloth;if(h()<.3)s.collar=pk(LKC.trim);if(/robe|dress/.test(s.outfit)||h()<.4){s.belt=true;s.beltc=pk([...LKC.trim,'#6b4a2e','#4a3a2a'])}
  let hat=pk(HT);if(hat==='helmet'&&/guard|knight/.test(id))hat=NLHELM[reg];if(id==='farmer'&&reg==='SE'&&h()<.6)hat='salakot';if(hat){s.hat=hat;s.hatc=pk(x.hatc||(hat==='straw'||hat==='salakot'?['#e8c86a','#d8b870','#c9a25a']:/helmet|kabuto|dome|kulah|spangen|morion|galea/.test(hat)?['#a8b0b8','#b8c0cc','#8a92a0','#c9a25a']:NLCLOTH));if(h()<.6)s.band=pk(NLCLOTH)}if(hat==='goggles')delete s.hat;
  if(h()<(x.cape||.05))s.cape=pk(NLCLOTH);const ex=[],ph=h();if(hat==='goggles')ex.push('goggles');if(age!=='child'&&age!=='teen'&&ph<.3)ex.push(pk(['beard','stubble','moustache']));if(race==='dwarf'&&age!=='child'&&h()<.6&&!ex.includes('beard'))ex.push('beard');for(const[e,c]of[['glasses',x.glass||.08],['freckles',.14],['scar',age==='child'?0:.07],['eyepatch',age==='child'?0:.03],['earrings',.16],['flower',.08],['scarf',.16]])if(h()<c)ex.push(e);s.extras=ex;s.scarfc=pk(LKC.scarfc);
  const tr=h()<.55?NLRACE[race][3]:pk(Object.keys(NLTR)),name=NLNAME[reg][floor(H(t.i,0,2520)*7+n*5+floor(n/5))%NLNAME[reg].length];
  q={key:k,age,id:id==='villager'?s.outfit==='dress'?'villager_f':'villager_m':id,job:id,race,trait:tr,name,look:ctLook(s,'n'+k)};trim(nlMemo,500);nlMemo.set(k,q);return q};
const nlCount=t=>t.size>=5?40:t.size>=3?26:t.size>=1?16:9;
const nlKind=o=>o.tl?TL[o.tl].role:o.nb?NB[o.nb].role:o.job==='merchant'&&o.age==='adult'?MKT[mkTrade(o)][0]+', '+NLRACE[o.race][0]+'. '+NLTR[o.trait]+'.':o.f?.name?o.f.job[0].toUpperCase()+o.f.job.slice(1):(o.age==='child'?'Child':o.age==='teen'?'Young '+NLJOB[o.job][0].toLowerCase():o.age==='elder'&&o.job!=='elder'?'Old '+NLJOB[o.job][0].toLowerCase():NLJOB[o.job][0])+', '+NLRACE[o.race][0]+'. '+NLTR[o.trait]+'.';

/* ---------- health ---------- grows with the hero, so that nobody becomes glass */
const nlFull=o=>round(100*(1+.14*(LV-1))*({fight:1.6,bow:1.15,arms:1.1,spy:1.1}[NLJOB[o.job][1]]||.85)*({child:.7,teen:.8,elder:.65}[o.age]||1)*(o.trait==='tough'?1.4:1));
const nlLive=o=>o.vil&&!o.dead&&!o.home&&o.hp>0,nlSpeed=o=>peSize(o)[2]*(o.trait==='swift'?1.3:1);
const nlHurt=(o,s,mul=1)=>{s=s.foe||s;if(!nlLive(o)||s.fake||time<(o.safe||0))return;o.safe=time+.5;if(o.trait==='lucky'&&random()<.3||o.hid>0){fx.push({k:'num',x:o.x,y:o.y-20,t:0,l:.6,n:'Miss',c:'#cbbfe0'});return}
  const n=max(1,round((1+growth(s.lv)*.25)*s.m.atk*(1+.14*(s.lv-1))*(.85+random()*.3)*mul*dkMight(s)*(isBoss(s.m)?1.4:.8)*max(.4,min(2,1+.04*(s.lv-LV)))));o.hp-=n;o.flT=.16;o.hurtAt=time;{const x=o.x-s.x,y=o.y-s.y,l=hypot(x,y)||1;bvHit(o.x,o.y,x/l,y/l,n/nlFull(o),BVRED);if(o.hp<=0)bvPool(o.x,o.y,7,BVRED)}fx.push({k:'num',x:o.x+random()*8-4,y:o.y-16,t:0,l:.6,n,c:'#ffb48a'});puff(o.x,o.y-6,5,'#fff1cf',30,20);
  /* people with a story of their own are beaten, never lost */
  if(o.hp<=0&&(o.f?.name||o.tl||o.nb)){o.hp=round(nlFull(o)*.2);o.safe=time+7;o.say=['!',1.5];return}
  /* the young are never killed: hurt, they run home */
  if((o.age==='child'||o.age==='teen')&&!o.f?.name){if(o.hp<=nlFull(o)*.4)nlHome(o);return}
  if(o.hp<=0){o.hp=0;o.dead=time;o.nlp=null;o.at=null;o.act=null;o.moving=false;o.vx=o.vy=0;o.fall=0;puff(o.x,o.y-4,12,'#cbbfe0',30,30);if(nlTalkTo===o)nlTalkTo=null}};
const nlHome=o=>{o.home=time;puff(o.x,o.y-6,10,'#f3ead8',30,30);if(nlTalkTo===o)nlTalkTo=null};
const nlRise=(o,by)=>{o.dead=0;o.hp=round(nlFull(o)*.5);o.safe=time+3;o.mind=null;o.say=['♥',2.5];fx.push({k:'column',x:o.x,y:o.y,t:0,l:.8,c:['#ffffff','#fff3b0']},{k:'ringfx',x:o.x,y:o.y,t:0,l:.6,c:'#a8f0a0'});if(by==='hero'&&o.key){nlBond(o,8);const f=bdMem(o).f;f.saved=1}};
const nlHeal=(o,k)=>{if(!nlLive(o))return;const m=nlFull(o),n=min(m-o.hp,round(m*k));if(n<1)return;o.hp+=n;fx.push({k:'num',x:o.x,y:o.y-20,t:0,l:.8,n:'+'+n,c:'#a8f0a0'})};
/* the hero's own healing reaches people near him, the dead too */
const nlHeroHeal=s=>{if(!(s.shape==='heal'||s.song||s.life))return;for(const o of folk)if(o.vil&&hypot(o.x-hero.x,o.y-hero.y)<46){if(o.dead)nlRise(o,'hero');else{if(o.hp<nlFull(o)*.9&&time>(o.thx||0)){o.thx=time+60;nlBond(o,2);o.say=['♥',2]}nlHeal(o,.4)}}};
/* friendship: kept by person. More of it comes with the next step */
const nlTidy=b=>{const c={};if(b&&!Array.isArray(b))for(const k in b)if(Number.isFinite(b[k])&&b[k])c[k]=clamp(b[k],-40,100);return c};   // friendships from a damaged save
const nlBond=(o,n)=>{if(!o.key)return;G.bonds={...G.bonds,[o.key]:clamp((G.bonds[o.key]||0)+n,-40,100)}};

/* ---------- enemies and people ---------- streets and yards are free of wild monsters: danger comes in as a raid, or behind the hero */
const nlSafe=(x,y)=>{if(cfg.mode!=='earth')return false;const n=nearTown(x,y,20);return!!n&&townQ(n.t,x,y)<.82};
const nlPrey=s=>{if(s.fake||s.trap||dn)return null;const p=s.nlP;if(p&&nlLive(p)&&time<s.nlT&&hypot(p.x-s.x,p.y-s.y)<130)return p;if(p&&time<s.nlT)return null;s.nlT=time+1.2+random();s.nlP=null;if(!s.raid&&!s.mad)return null;let b=null,bd=s.raid?170:80;const hd=hypot(hero.x-s.x,hero.y-s.y);for(const o of folk)if(nlLive(o)&&!(o.hid>0)){const d=hypot(o.x-s.x,o.y-s.y);if(d<bd){bd=d;b=o}}if(b&&(bd<hd*.8||!s.mine&&random()<.7)){s.mad=true;return s.nlP=b}return null};
const nlZone=(z,k=1)=>{if(z.fn)return;for(const o of folk)if(nlLive(o)&&hypot(z.x-o.x,(z.y-o.y)*1.45)<z.r+3)nlHurt(o,z.s,z.mul*k)};
const nlShot=q=>{for(const o of folk)if(nlLive(o)&&hypot(q.x-o.x,(q.y-o.y)*1.2)<8){nlHurt(o,{foe:q.sh},q.mul);puff(q.x,q.y-q.z,6,q.c[1],36,10);return true}return false};
/* what an enemy beaten by the town is worth to the hero, when he never touched it */
const nlTook=s=>s.nlBy&&!s.mine?.25:1;
let nlArrows=[];
/* what the hero has worn down is his to finish or to seal */
const nlLeave=f=>f.hp<f.mhp*.3&&(f.mine||!f.raid)&&time-foughtAt<8&&hypot(f.x-hero.x,f.y-hero.y)<150;
const nlHit=(o,f,p,el,big)=>{if(!f||f.hp<=0||f.gone||nlLeave(f))return;const sly=o.trait==='sly'||NLJOB[o.job][1]==='spy',d=hypot(f.x-o.x,f.y-o.y)||1;if(o.trait==='learned')el=f.m.weak.find(w=>elemOf(w))||el;p*=1+max(0,bdOf(o))*.004;p*=(o.trait==='strong'?1.3:1)*(o.trait==='arcane'&&elemOf(el)?1.35:1)*(sly&&random()<.35?2:1)*(o.up>time?1.25:1);f.nlBy=1;const m=f.mine;strikeFoe(f,p*1.6,el,(f.x-o.x)/d,(f.y-o.y)/d,tmCols(elemOf(el)?el:'wind'),big,{ally:true,town:1});f.mine=m;if(f.hp>0){f.mad=true;if(random()<.7){f.nlP=o;f.nlT=time+2}}};
const nlStrike=(o,f)=>{const[,part,p,far,el]=NLJOB[o.job];o.cd=(part==='fight'||part==='spy'?1.1:1.5)*(o.trait==='swift'?.75:1)*(.9+random()*.3);o.dx=f.x-o.x;o.dy=f.y-o.y;const magic=o.trait==='arcane'&&!/cast|heal|song/.test(part);if(far>40||magic&&hypot(o.dx,o.dy)>26){o.nlp={k:part==='bow'?'bow':'cast',t:0,l:.5};const e=magic&&!elemOf(el)?'arcane':el;nlArrows.push({o,f,x:o.x,y:o.y-9,t:0,p:p||.5,el:e,c:part==='bow'||part==='throw'?'#f0e0c0':skCols({el:elemOf(e)?e:'arcane'})[1]})}
  else{o.nlp={k:'hit',t:0,l:.4};nlHit(o,f,p,el);if(part==='spy')o.hid=0}};

/* ---------- a mind ---------- */
const nlFree=(x,y)=>!blocked(x,y,5,0)&&height(x,y)>cfg.sea+.02&&!mtHot(x,y);
const nlFire=()=>/rain|storm|snow/.test(weatherNow().k);
/* a place for the task: work that stands still goes against a wall, fishing by the water, the rest anywhere */
const NLWALL=/^(forge|stall|cook|weave|sit|lean|herbs|write|read|shelter|count|mend|feed)$/;
const nlPlace=(o,k)=>{for(let i=0;i<16;i++){const a=random()*TAU,r=14+random()*(k==='run'?150:NLWALL.test(k)?90:66),x=round(o.hx+cos(a)*r),y=round(o.hy+sin(a)*r);if(!nlFree(x,y)||folk.some(q=>q!==o&&q.at&&hypot(q.at.x-x,q.at.y-y)<22))continue;if(k==='fish'){if(height(x,y+20)<cfg.sea-.005)return[x,y,0];if(height(x+20,y)<cfg.sea-.005)return[x,y,2,1];if(height(x-20,y)<cfg.sea-.005)return[x,y,2,-1];continue}if(NLWALL.test(k)&&i<13&&!blocked(x,y-15,3,0))continue;return[x,y]}return null};
const NLLONG={forge:26,stall:60,fish:40,sit:24,play:26,cook:26,weave:34,read:22,write:22,hoe:18,sweep:14,patrol:3,stroll:2,run:1,carry:2,watch:14,drill:14,dance:18,lean:26,shelter:20,pray:16,ball:12};
/* what to do now: the hour and the weather first, then the job */
const nlNext=o=>{const h=hourNow(),wet=nlFire(),J=NLJOB[o.job][5];let k=pickFrom(J);if(wet&&!/guard|knight|ranger|sailor|fisher/.test(o.job)&&!o.look.s.hat&&random()<.75)k='shelter';else if(h>=12&&h<13.5&&random()<.5)k='sit';else if(h>=18&&random()<.4&&o.age!=='child')k=pickFrom(['sit','stroll','dance','read']);if(isNight()&&/guard|knight|ranger/.test(o.job))k='patrol';if(isNight()&&o.job==='lamplighter')k='lamp';
  if(o.age==='child'&&k==='play tag'){const f=folk.find(q=>q!==o&&q.age==='child'&&nlLive(q));k=f?'tag':'ball'}
  let p=nlPlace(o,k);if(!p&&k==='fish'){k='mend';p=nlPlace(o,k)}if(!p){k='stroll';p=nlPlace(o,k)}if(!p){o.mind={k:'idle',t:3};return}o.mind={k,x:p[0],y:p[1],d:p[2],f:p[3],t:(NLLONG[k]||14)*(.7+random()*.6),go:9+random()*4}};
/* walk towards a point. Returns true when there; gives up when a wall holds him */
const nlWalk=(o,x,y,v,dt,near=3)=>{const dx=x-o.x,dy=y-o.y,d=hypot(dx,dy);if(d<near)return true;let ux=dx/d,uy=dy/d;if(o.side>0){o.side-=dt;const q=ux;ux=-uy*o.turn;uy=q*o.turn}o.vx+=(ux*v-o.vx)*ease(8,dt);o.vy+=(uy*v-o.vy)*ease(8,dt);const ox=o.x,oy=o.y;tryMove(o,o.vx*dt,o.vy*dt,4);const mv=hypot(o.x-ox,o.y-oy);if(mv<v*dt*.3&&!(o.side>0)){o.side=.5;o.turn=random()<.5?1:-1}o.moving=mv/(dt||1)>4;o.ph+=mv/30*TAU;o.still=0;if(o.moving){if(abs(o.vx)>abs(o.vy)*.9){o.dir=2;o.flip=o.vx<0?-1:1}else o.dir=o.vy<0?1:0}return false};
const nlFace=(o,x,y)=>{const a=x-o.x,b=y-o.y;if(abs(a)>abs(b)*.9){o.dir=2;o.flip=a<0?-1:1}else o.dir=b<0?1:0};
const nlStop=(o,dt)=>{o.vx*=exp(-10*dt);o.vy*=exp(-10*dt);o.moving=false;o.still+=dt;o.ph+=(round(o.ph/Math.PI)*Math.PI-o.ph)*ease(18,dt)};
let nlTalkTo=null,nlTalkAt=20;                               // who is on the way to the hero, and when the next may come
const nlStep=(o,dt)=>{if(o.hp===undefined){o.hp=nlFull(o);o.lv=LV;o.cd=random()}if(o.lv!==LV){o.hp=round(o.hp*(1+.14*(LV-1))/(1+.14*(o.lv-1)));o.lv=LV}
  if(o.say&&(o.say[1]-=dt)<=0)o.say=null;if(o.dead){o.fall=min(1,(o.fall||0)+dt*4);return}if(o.home)return;if(o.nlp){o.nlp.t+=dt;if(o.nlp.l&&o.nlp.t>o.nlp.l)o.nlp=null}o.cd-=dt;o.hid=max(0,(o.hid||0)-dt);if(o.flT>0)o.flT-=dt;if(time-(o.hurtAt||-99)>8&&o.hp<nlFull(o))o.hp=min(nlFull(o),o.hp+nlFull(o)*.04*dt);
  const v=nlSpeed(o),[,part,,far]=NLJOB[o.job],grown=o.age==='adult'||o.age==='elder'&&/cast|heal/.test(part)&&o.job!=='elder';
  /* danger: the nearest enemy that is awake or close */
  o.look2=(o.look2||0)-dt;if(o.look2<=0){o.look2=.35+random()*.2;o.foe=wwFolkPick(o,part==='fight'||part==='bow'?210:part==='spy'?170:135)}
  const f=o.foe&&o.foe.hp>0&&!o.foe.gone?o.foe:null,d=f?hypot(f.x-o.x,f.y-o.y):0;
  if(part==='heal'&&grown&&nlMercy(o,dt,v))return;
  if(f){o.at=null;if(o.mind){o.mind=null;if(!(o.say&&o.say[0]==='!'))o.say=['!',1.2]}if(nlTalkTo===o)nlTalkTo=null;const low=o.hp<nlFull(o)*.3&&o.trait!=='brave';
    if(grown&&!low&&part!=='run'||o.trait==='brave'&&o.age!=='child'&&!low&&part!=='run'){
      if(/fight|spy|arms/.test(part)&&wwFolkDodge(o,f,dt))return;
      if(part==='song'){if(d<60)nlAway(o,f,v*1.7,dt);else nlStop(o,dt);if(!o.nlp)o.nlp={k:'strum',t:0};if(o.cd<=0){o.cd=5;o.say=['♪',1.5];for(const q of folk)if(nlLive(q)&&hypot(q.x-o.x,q.y-o.y)<140)q.up=time+6;if(hypot(hero.x-o.x,hero.y-o.y)<140&&!(hero.mightT>0)){hero.might=1.1;hero.mightT=6}fx.push({k:'ringfx',x:o.x,y:o.y,t:0,l:.7,c:'#ffd9f0'})}return}
      if(part==='spy'&&d>30)o.hid=.4;
      if(far>40){if(d<44){nlAway(o,f,v*1.9,dt);if(o.cd<=0)nlStrike(o,f)}else if(d>far)nlWalk(o,f.x,f.y,v*2.1,dt);else{nlStop(o,dt);nlFace(o,f.x,f.y);if(o.cd<=0)nlStrike(o,f)}return}
      if(d>far+f.r*.7){if(part==='arms'&&d>80&&o.trait!=='brave'){nlStop(o,dt);nlFace(o,f.x,f.y);if(!o.nlp)o.nlp={k:'guard',t:0,l:.6}}else nlWalk(o,f.x,f.y,v*2.4,dt)}else{nlStop(o,dt);nlFace(o,f.x,f.y);if(o.cd<=0)nlStrike(o,f)}return}
    nlAway(o,f,v*2.2,dt);if(o.age!=='adult'&&d>90&&random()<dt*.5)nlHome(o);return}
  /* a word with the hero */
  if(nlTalkTo===o){const q=hypot(hero.x-o.x,hero.y-o.y);o.at=null;o.near=(o.near||0)+dt;if(o.near>14||q>230||hero.fly||hero.boat||dn||time-foughtAt<3){if(o.near>14&&bdOf(o)>0)nlBond(o,-1);nlTalkTo=null;nlTalkAt=time+45;o.near=0;o.mind=null}else if(q>21)nlWalk(o,hero.x,hero.y,min(80,max(v*1.8,q>70?70:0)),dt,20);else{nlStop(o,dt);nlFace(o,hero.x,hero.y);if(!o.nlp)o.nlp={k:'wave',t:0,l:1.4}}if(!o.say)o.say=['…',1];return}
  if(!SHEETS.every(s=>$(s).hidden)&&nlWith===o){nlStop(o,dt);nlFace(o,hero.x,hero.y);o.nlp=null;return}
  if(cbNow&&cbHold(o,dt,v))return;
  if(o.wf){wfStep(o,dt,v);return}
  if(!o.mind)nlNext(o);const m=o.mind;m.t-=m.on?dt:0;
  if(m.k==='tag'){const q=folk.filter(q=>q!==o&&q.age==='child'&&nlLive(q)).sort((a,b)=>hypot(a.x-o.x,a.y-o.y)-hypot(b.x-o.x,b.y-o.y))[0];m.t-=dt;if(!q||m.t<=0){o.mind=null;return}if(o.it){if(nlWalk(o,q.x,q.y,v*1.7,dt,9)){o.it=false;q.it=true;q.mind={k:'tag',t:12};q.say=['!',.6]}}else if(q.it){if(hypot(q.x-o.x,q.y-o.y)<70)nlAway(o,q,v*1.5,dt);else nlStop(o,dt)}else{if(!folk.some(q=>q.it&&nlLive(q)))o.it=true;const c=o.t0??=random()*TAU;nlWalk(o,o.hx+cos(c+time*.35)*30,o.hy+sin(c+time*.35)*22,v,dt)}return}
  if(m.k==='idle'){nlStop(o,dt);if((m.t-=dt)<=0)o.mind=null;return}
  if(!m.on){m.go-=dt;if(nlWalk(o,m.x,m.y,m.k==='run'?v*2:m.k==='carry'?v*.8:v,dt)){m.on=1;if(!/stroll|run|patrol/.test(m.k)){o.x=m.x;o.y=m.y;o.at={k:m.k,x:m.x,y:m.y}}}else{if(m.k==='carry'&&!o.nlp)o.nlp={k:'carry',t:0};if(m.go<=0){o.mind=null;o.nlp=null}}return}
  nlStop(o,dt);if(m.t<=0){o.mind=null;o.at=null;o.nlp=null;return}
  if(o.age!=='child'&&hypot(hero.x-o.x,hero.y-o.y)<24&&!/fish|forge|hoe|pick/.test(m.k)){nlFace(o,hero.x,hero.y);if(/sweep|dance|drill|hoe/.test(m.k)){o.nlp=null;return}}
  else if(m.d!==undefined){o.dir=m.d;if(m.f)o.flip=m.f}else if(NLWALL.test(m.k))o.dir=0;else if(/hoe|pick|sweep|water|drill/.test(m.k))o.dir=2;
  const P=NLDO[m.k];if(P&&!o.nlp)o.nlp={k:P[0],t:random(),tool:P[1]};
  if(m.k==='play'&&random()<dt*.5)o.say=['♪',1.1];if(m.k==='forge'&&o.nlp&&mod(o.nlp.t,1.1)<dt)for(let i=0;i<5;i++)parts.push({x:m.x+7*o.flip,y:m.y+4,z:8,vx:(random()-.5)*50,vy:(random()-.5)*14,vz:30+random()*30,g:120,t:0,l:.4,c:i%2?'#ffd25e':'#ff8a3a',s:1});
  if(m.k==='cook'&&random()<dt*2)parts.push({x:m.x+10,y:m.y+3,z:12,vx:2,vy:0,vz:12,g:0,t:0,l:1.1,c:'#f3eee4',s:2});if(/sweep|hoe/.test(m.k)&&o.nlp&&mod(o.nlp.t,1.1)<dt)puff(o.x+8*o.flip,o.y,3,'#d8c8a0',14,6);
  if(m.k==='sit'&&o.age==='elder'&&isNight()&&random()<dt*.1)o.say=['z',1.5];
  /* two who stand close have a chat */
  if(random()<dt*.12&&!o.say){const q=folk.find(q=>q!==o&&nlLive(q)&&!q.moving&&hypot(q.x-o.x,q.y-o.y)<30);if(q){o.say=['…',1.4];q.say=['…',2.4]}}};
const nlAway=(o,f,v,dt)=>{const dx=o.x-f.x,dy=o.y-f.y,d=hypot(dx,dy)||1,t=here?.t,tx=t?t.x-o.x:0,ty=t?t.y-o.y:0,td=hypot(tx,ty)||1,away=tx*dx+ty*dy>0?.8:0;nlWalk(o,o.x+(dx/d+tx/td*away)*40,o.y+(dy/d+ty/td*away)*40,v,dt)};
/* healers: the dead first, then the hurt. The hero too, when he stands by */
const nlMercy=(o,dt,v)=>{o.seek=(o.seek||0)-dt;if(o.seek<=0){o.seek=.6;let b=null,bd=260;for(const q of folk)if(q.vil&&q!==o&&!q.home&&(q.dead&&!(q.by&&q.by!==o&&nlLive(q.by)))){const d=hypot(q.x-o.x,q.y-o.y);if(d<bd){bd=d;b=q}}if(!b){bd=150;for(const q of folk)if(nlLive(q)&&q.hp<nlFull(q)*.6){const d=hypot(q.x-o.x,q.y-o.y);if(d<bd){bd=d;b=q}}}o.care=b}
  const q=o.care;if(!q||!(q.dead||q.hp<nlFull(q)*.75)){if(o.care){o.care=null;o.nlp=null;o.mind=null}o.work=0;return false}
  if(o.foe&&hypot(o.foe.x-o.x,o.foe.y-o.y)<34)return false;if(q.dead)q.by=o;o.at=null;o.mind=null;if(nlTalkTo===o)nlTalkTo=null;
  /* beside the fallen; when a wall is in the way, from as near as she can get, and after a while from farther off */
  if(o.careOf!==q){o.careOf=q;o.careT=0}o.careT+=dt;const near=hypot(q.x-o.x,q.y-o.y),stuck=near<14+max(0,o.careT-3)*14;
  if(!(o.work>0&&near<150)&&!nlWalk(o,q.x+(o.x<q.x?-13:13),q.y+2,v*2.1,dt,5)&&!(stuck&&o.careT>3)){o.work=0;return true}
  nlStop(o,dt);nlFace(o,q.x,q.y);if(o.nlp?.k!=='mend')o.nlp={k:'mend',t:0};o.work=(o.work||0)+dt*(o.trait==='kind'?1.5:1);if(random()<dt*9)parts.push({x:q.x+(random()-.5)*16,y:q.y+(random()-.5)*4,z:2,vx:0,vy:0,vz:20,g:0,t:0,l:.8,c:random()<.5?'#a8f0a0':'#fff3b0',s:1});
  if(o.work>(q.dead?3:1.2)){o.work=0;o.nlp=null;if(q.dead)nlRise(q);else nlHeal(q,.45);o.care=o.careOf=null}return true};
/* what each task looks like: pose, tool */
const NLDO={forge:['swing','hammer'],hoe:['swing','hoe'],pick:['swing','pick'],sweep:['sweep','broom'],fish:['rod','rod'],play:['strum','lute'],read:['hold','book'],write:['write','book'],cook:['stir','ladle'],stall:['wave2',''],sit:['sit',''],drill:['swing','sword'],watch:['guard','spear'],dance:['dance',''],water:['pour','can'],weave:['write','cloth'],pray:['pray',''],herbs:['write','herb'],tend:['pray',''],lean:['lean',''],shelter:['lean',''],count:['write','coin'],mend:['write','net'],lamp:['wave2','torch'],feed:['pour','bag'],ball:['wave2','ball'],carry:['carry','crate']};

/* ---------- poses ---------- see hrPose: numbers are arms at the side, [x,y] reaches there */
const nlPose=(h,P)=>{const{k,t}=h.nlp,side=h.dir===2,back=h.dir===1,q=mod(t,1.1)/1.1,o=sin(t*5)>0?1:0;P.eyes=P.eyes||0;
  if(k==='swing'||k==='hit'){const n=k==='hit'?(t<.12?0:t<.26?1:2):q<.45?0:q<.6?1:2;P.armTop=true;if(side){P.arm=[[[8,8],[13,14],[12,15]][n],[[9,9],[12,15],[11,16]][n]];P.x=[-1,1,1][n];P.leg=[[2,0],[-2,0]]}else{P.arm=[[2,8],[13,8]].map((a,i)=>n?[6+i*3,15]:a);P.y+=n?1:0}}
  else if(k==='sweep'){P.armTop=true;P.arm=side?[[9+o*3,14],[8+o*2,12]]:[[5+o*3,14],[8+o*3,13]]}
  else if(k==='rod'){P.armTop=true;P.arm=side?[[12,13],[10,14]]:back?[1,1]:[[6,14],[8,14]];P.y+=q<.5?0:1}
  else if(k==='strum'){P.armTop=true;P.arm=side?[[9+o,15],[12,13]]:back?[1,1]:[[5+o,15],[11,13]];P.hx=side?0:o?0:1;P.y+=o}
  else if(k==='hold'||k==='write'){P.armTop=true;P.arm=side?[[11,14],[11,k==='write'&&o?15:14]]:back?[1,1]:[[5,15],[k==='write'?8+o*2:9,15]];P.hy=1}
  else if(k==='stir'){P.armTop=true;P.arm=side?[[12,14+o],0]:[1,[10+round(cos(t*4)*2),14+round(sin(t*4))]]}
  else if(k==='wave'||k==='wave2'){const w=k==='wave'||q<.5;P.armTop=w;P.arm=w?side?[[11,7+o],0]:back?[1,1]:[0,[14,6+o*2]]:[0,0]}
  else if(k==='guard'){P.armTop=!back;P.arm=side?[[11,13],0]:back?[0,1]:[0,[13,12]]}
  else if(k==='dance'){const n=mod(floor(t*3),4);h.dir=[0,2,1,2][n];h.flip=n===3?-1:1;P.dir=h.dir;P.armTop=true;P.arm=h.dir===2?[[12,7],[3,8]]:h.dir?[1,1]:[[0,7+o],[15,8-o]];P.y+=o}
  else if(k==='pour'){P.armTop=true;P.arm=side?[[13,13+o],0]:back?[1,0]:[0,[11,14+o]]}
  else if(k==='pray'){P.armTop=true;P.eyes=1;P.hy=1;P.arm=side?[[10,13],[10,13]]:back?[1,1]:[[6,13],[8,13]]}
  else if(k==='mend'||k==='cast'){P.armTop=true;P.y+=k==='mend'?2:0;P.arm=side?[[14,k==='mend'?14:9+o],[13,13]]:back?[1,1]:[[3,14-o],[12,14-o]]}
  else if(k==='bow'){P.armTop=true;P.arm=side?[[14,12],[7,12]]:back?[0,[9,9]]:[1,[6,15]]}
  else if(k==='sit'){P.y=3;P.leg=side?[[4,0],[3,0]]:[[0,0],[0,0]];P.arm=[0,0];P.hy=0}
  else if(k==='lean'){P.arm=side?[[9,14],[8,14]]:back?[0,0]:[[6,15],[9,15]];P.armTop=true;P.x=0}
  else if(k==='carry'){P.armTop=true;P.arm=side?[[11,12],[12,13]]:back?[1,1]:[[4,13],[10,13]]}};
/* tools, drawn at the hand of the last drawing */
const nlTool=o=>{const k=o.nlp?.tool||({hit:NLJOB[o.job][4],bow:'bow',strum:'lute',carry:'crate',guard:NLJOB[o.job][1]==='fight'?'spear':''}[o.nlp?.k]);if(!k||o.dir===1&&!/hammer|sword|spear/.test(k))return;const s=o.dir===2,f=s&&o.flip<0?-1:1,[ax,ay]=hrHand[s?0:1],x=o.x+ax,y=o.y+ay,q=o.nlp.k==='hit'?(o.nlp.t<.12?0:1):mod(o.nlp.t,1.1)/1.1<.45?0:1,W='#8a5a34',w='#6a4226',M='#c8d0da',m='#8a94a4',L=(a,b,c,e,t,col)=>line(x+a*f,y+b,x+c*f,y+e,t,col),D=(a,b,n,col)=>dot(x+a*f-n/2,y+b-n/2,n,col);
  if(/hammer|pick|hoe|sword|dagger/.test(k)){const[u,v]=q?[8,3]:[-3,-9];if(k==='sword'||k==='dagger'){const n=k==='dagger'?.6:1.1;L(0,0,u*n,v*n,3,'#2b2440');L(0,0,u*n,v*n,1.6,M);return}L(0,0,u,v,2,W);if(k==='hammer'){D(u,v,6,'#2b2440');D(u,v,4.6,m);D(u-1,v-1,2,M)}else if(k==='pick'){L(u-3,v+(q?-4:1),u+2,v+(q?3:-3),2,m)}else L(u,v,u+(q?0:-3),v+(q?4:0),2.4,m)}
  else if(k==='spear'){if(o.nlp.k==='hit')L(q?-4:-8,1,q?14:6,-1,2,W),D(q?15:7,-1,3,M);else L(1,8,1,-13,2,W),D(1,-14,3.4,M),D(1,-16,2,M)}
  else if(k==='broom'){L(-1,-6,4,6,2,W);L(2,7,7,7,3.4,'#d8b050');L(3,9,7,9,2,'#a8802e')}
  else if(k==='rod'){L(0,0,14,-12,1.6,W);const b=round(sin(time*2)*1);line(x+14*f,y-12,x+17*f,y+7+b,.8,'#e8f0f4');dot(x+16*f,y+7+b,2,'#e0503a')}
  else if(k==='lute'){L(-6,1,-1,-1,6,'#5a3218');L(-6,0,-2,-1,4.4,'#c8813e');D(-4,0,2,'#3a2010');L(0,-2,5,-5,2,'#5a3218')}
  else if(k==='book'){L(-5,-1,1,-1,5,'#7a2e3a');L(-4,-2,0,-2,3,'#f6eedc');D(-2,-2,1,'#b8a888')}
  else if(k==='ladle'){L(0,0,3,6,1.6,W)}else if(k==='can'){L(1,1,5,1,4,'#6a8aa0');L(6,-1,9,0,1.4,'#8ab0c4');if(random()<.5)parts.push({x:x+10*f,y:o.y+2,z:o.y-y,vx:8*f,vy:0,vz:0,g:60,t:0,l:.35,c:'#9fdcf0',s:1})}
  else if(k==='cloth')L(-6,2,2,2,5,o.look.s.trim||'#c85a6a');else if(k==='herb'){L(-1,0,-1,-4,1.4,'#4f8a3a');D(-1,-5,2.6,'#8ac05a')}else if(k==='coin')D(-1,-2,2.4,'#ffd25e');else if(k==='net'){for(let i=0;i<4;i++)L(-5+i*2,1,-6+i*2,7,.9,'#c8b48a');L(-6,3,1,3,.9,'#a08a60')}
  else if(k==='torch'){L(0,1,0,-6,2,W);D(0,-8,4,'#ffb03a');D(0,-9,2,'#fff0a0')}else if(k==='bag')D(1,1,4,'#c8a870');else if(k==='ball'){const h=abs(sin(o.nlp.t*4))*12;dot(o.x+8*f-2,o.y-4-h,4,'#e0503a');dot(o.x+8*f-1,o.y-4-h,1.6,'#ffb0a0')}
  else if(k==='bow'){for(let i=-4;i<=4;i++)D(4-abs(i)*abs(i)*.18,i*1.6,1.7,W)}
  else if(k==='crate'){const cx=s?x-1*f:o.x;dot(cx-5,y-8,10,'#3a2616');dot(cx-4,y-7,8,'#b0793f');line(cx-4,y-3,cx+4,y-3,1,'#7a5028')}};

/* ---------- what stands beside a task ---------- */
const NLART={},nlArt=(k,c='#c43a3a')=>NLART[k+c]??=(()=>{const S={anvil:[22,18],stall:[42,40],pot:[20,22],bench:[26,12],crops:[26,12],loom:[22,24],drill:[14,26],basket:[14,12],flowers:[22,12]}[k.startsWith('stall')?'stall':k];if(!S)return null;const[v,g]=cv(...S),f=(x,y,w,h,q)=>{g.fillStyle=q;g.fillRect(x,y,w,h)},K0='#2b2030';
  if(k==='anvil'){f(6,9,10,8,K0);f(7,10,8,6,'#7a4e2a');f(7,10,8,1,'#a06c3c');f(1,2,19,7,K0);f(2,3,16,3,'#8a94a4');f(2,3,16,1,'#d0d8e2');f(5,6,10,2,'#5c6676');f(17,4,3,2,'#6c7686')}
  if(k.startsWith('stall')){const r=hrRamp(c);f(3,14,3,24,K0);f(36,14,3,24,K0);f(4,14,1,24,'#9a6a3c');f(37,14,1,24,'#9a6a3c');f(2,24,38,13,K0);f(3,25,36,11,'#a8733e');f(3,25,36,2,'#cf9a5c');for(let i=0;i<6;i++)f(5+i*6,29,4,6,i%2?'#8a5a30':'#96643a');if(k==='stallbooks')for(const[x,h2,q]of[[5,7,'#8a3a4a'],[9,8,'#3a5a8a'],[13,6,'#c8a050'],[17,8,'#4a7a4a'],[22,4,'#6a4a8a'],[29,7,'#a85a3a'],[33,8,'#3a7a8a']]){f(x,24-h2,x===22?7:4,h2,K0);f(x+1,25-h2,x===22?5:2,h2-1,q);if(x===22)f(x+1,23,5,1,'#fff3d6');else f(x+1,26-h2,2,1,'#ffd25e')}
    else if(k==='stallarms')for(const x of[7,14,21,28]){f(x,13,3,9,K0);f(x+1,13,1,8,'#d8e0ea');f(x-1,21,5,2,K0);f(x,21,3,1,'#d8a840');f(x,23,3,2,'#6a4226')}
    else if(k==='stallwear')for(const[x,q]of[[5,'#c85a6a'],[15,'#4a7ab0'],[25,'#7a9a4a']]){f(x,15,9,9,K0);f(x+1,16,7,8,q);f(x+3,16,3,2,'#fff3d6');f(x+1,16,1,7,'#ffffff55')}
    else if(k==='stallcure')for(const[x,q]of[[5,'#e0503a'],[11,'#8ad05a'],[17,'#4a8fe0'],[23,'#d8702a'],[29,'#c87ad0'],[34,'#8ad05a']]){f(x+1,17,2,3,K0);f(x,19,4,5,K0);f(x+1,20,2,3,q);f(x+1,20,1,1,'#fff6e0')}
    else for(const[x,q]of[[5,'#e0503a'],[10,'#e8a030'],[15,'#7ac25a'],[21,'#8fc8e0'],[27,'#c87ad0'],[32,'#f0d060']]){f(x,20,5,5,K0);f(x+1,21,3,3,q);f(x+1,21,1,1,'#fff6e0')}f(0,2,42,13,K0);for(let i=0;i<7;i++){const q=i%2?{L:'#fff6e4',B:'#f0e4cc',S:'#cdbf9f'}:r;f(1+i*6,3,i===6?4:6,8,q.B);f(1+i*6,3,i===6?4:6,2,q.L);f(1+i*6,11,i===6?4:5,3,q.S)}}
  if(k==='pot'){f(3,16,14,4,'#5a3a22');f(5,15,3,4,'#ff8a3a');f(9,14,3,5,'#ffd25e');f(13,15,3,4,'#ff8a3a');f(2,5,16,11,K0);f(3,6,14,9,'#4a4e5a');f(4,7,3,6,'#7a8090');f(1,4,18,3,K0);f(3,5,14,1,'#d8a85a')}
  if(k==='bench'){f(1,3,24,5,K0);f(2,4,22,3,'#b07a44');f(2,4,22,1,'#d8a468');f(3,8,3,4,K0);f(20,8,3,4,K0)}
  if(k==='crops')for(const x of[2,10,18]){f(x,9,7,3,'#6a4a2e');f(x+2,4,1,6,'#4f8a3a');f(x+4,3,1,7,'#6fae4a');f(x+1,5,1,2,'#8acb5a');f(x+5,4,1,2,'#8acb5a')}
  if(k==='flowers')for(const[x,q]of[[2,'#ff96aa'],[8,'#ffd65c'],[14,'#c87ad0'],[18,'#ffffff']]){f(x+1,5,1,6,'#4f8a3a');f(x,3,3,3,q);f(x+1,4,1,1,'#ffb03a')}
  if(k==='loom'){f(1,1,20,22,K0);f(2,2,2,20,'#a8733e');f(18,2,2,20,'#a8733e');f(2,2,18,2,'#cf9a5c');f(5,5,12,14,c);for(let i=0;i<4;i++)f(5,6+i*4,12,1,'#fff3d6')}
  if(k==='drill'){f(6,8,3,18,K0);f(7,8,1,17,'#a8733e');f(2,11,11,3,K0);f(3,12,9,1,'#a8733e');f(3,2,9,9,K0);f(4,3,7,7,'#d8b878');f(5,5,2,1,K0);f(9,5,2,1,K0)}
  if(k==='basket'){f(1,4,12,8,K0);f(2,5,10,6,'#c8954e');f(2,7,10,1,'#9a6c34');f(3,2,8,3,'#7ac25a');f(5,1,3,3,'#e0503a')}return v})();
const NLPROP={forge:['anvil',10,3],stall:['stall',0,9],cook:['pot',10,4],sit:['bench',0,1],hoe:['crops',10,3],water:['flowers',11,3],weave:['loom',14,1],drill:['drill',15,1],herbs:['basket',10,3],mend:['basket',10,3]};
const nlList=list=>{for(const o of folk)if(o.vil&&o.at){const p=NLPROP[o.at.k];if(!p||p[0]==='drill'&&o.nlp?.tool!=='sword')continue;const s=nlArt(p[0]==='stall'?'stall'+(o.job==='merchant'?mkTrade(o):''):p[0],o.look.s.trim||'#c43a3a'),z=.62,x=o.at.x+p[1]*(p[1]&&/hoe|water|drill|forge/.test(o.at.k)?o.flip:1)*.8,y=o.at.y+p[2];list.push({y:y+(o.at.k==='sit'?-3:0),d:()=>{ctx.globalAlpha=.25;ctx.fillStyle='#1a1430';ctx.fillRect(X(x-s.width*z/2+2),Y(y-3),s.width*z*K,4*K);ctx.globalAlpha=1;ctx.drawImage(s,X(x-s.width*z/2),Y(y-s.height*z),s.width*z*K,s.height*z*K);if(p[0]==='pot'||p[0]==='anvil')lamps.push({x,y,s:null,dim:.3})}})}};
const nlDraw=o=>{if(o.home)return;if(o.dead){const u=o.fall||1;peAt(o,()=>{shade(SH.m,o.x,o.y,.3);o.dir=2;hrCompose(o);ctx.save();const cx=X(o.x),cy=Y(o.y-4);ctx.translate(cx,cy);ctx.rotate(-Math.PI/2*u*(o.flip||1));ctx.translate(-cx,-cy);ctx.filter='saturate(.6) brightness(.95)';spr(hc,o.x-24,o.y-31);ctx.restore()});return}
  peAt(o,()=>{shade(SH.s,o.x,o.y,.3);if(o.hid>0)ctx.globalAlpha=.4;compose(o);const back=o.dir===1;if(back)nlTool(o);spr(hc,o.x-24,o.y-40);if(o.flT>0){ctx.globalAlpha=.5;ctx.globalCompositeOperation='lighter';spr(hc,o.x-24,o.y-40);ctx.globalCompositeOperation='source-over'}if(!back)nlTool(o);ctx.globalAlpha=1})};
/* over their heads: health when hurt or in danger, a bubble, the name when close */
const nlOver=()=>{for(const o of folk)if(o.vil&&!o.home){const h=34*peSize(o)[1]+(o.look.s.hat?3:0),d=hypot(o.x-hero.x,o.y-hero.y);if(o.dead)continue;if(o.hp<nlFull(o)*.995||o.foe&&d<130){const w=16,p=clamp(o.hp/nlFull(o),0,1),x=o.x-w/2,y=o.y-h-3;ctx.fillStyle='#231c3a';ctx.fillRect(X(x-1),Y(y-1),(w+2)*K,4*K);ctx.fillStyle='#4a3f66';ctx.fillRect(X(x),Y(y),w*K,2*K);ctx.fillStyle=p<.35?'#ff7a5c':'#8ae07a';ctx.fillRect(X(x),Y(y),max(1,round(w*p))*K,2*K)}
    else if(d<26&&!o.tl&&!o.nb&&!o.f?.name&&!o.say&&cbNow?.who!==o)label(o.name,o.x,o.y-h-1,7.5,'#fff6e0');
    if(o.say&&cbNow?.who!==o){const[t]=o.say,x=round(o.x+3),y=round(o.y-h-9);ctx.fillStyle='#231c3a';ctx.fillRect(X(x-1),Y(y-1),9*K,9*K);ctx.fillRect(X(x+1),Y(y+8),3*K,2*K);ctx.fillStyle='#fffaf0';ctx.fillRect(X(x),Y(y),7*K,7*K);ctx.fillRect(X(x+2),Y(y+7),K,2*K);ctx.font=`700 ${round(7*K)}px "Jersey 15",ui-monospace,monospace`;ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.fillStyle=t==='!'?'#d9403a':t==='♥'?'#e0507a':'#3a2e54';ctx.fillText(t,X(x+3.5),Y(y+6))}}
  for(const a of nlArrows){const k=min(1,a.t*(1/max(.12,hypot(a.f.x-a.x,a.f.y-a.y)/260))),x=a.x+(a.f.x-a.x)*k,y=a.y+(a.f.y-8-a.y)*k;line(x,y,x-(a.f.x-a.x)*.05,y-(a.f.y-a.y)*.05,2,a.c)}};

/* ---------- a town as a whole ---------- */
let nlRaidAt=0,nlWith=null;
const nlSlow=()=>{if(dn||hero.fly||!here){nlTalkTo=null;return}const t=here.t,inT=here.d<t.rad;
  for(const o of folk)if(o.vil&&o.home&&time-o.home>40&&!foes.some(f=>f.mad&&hypot(f.x-o.x,f.y-o.y)<220)){o.home=0;o.hp=nlFull(o);o.mind=null}
  /* nobody left to heal? one comes from the next street */
  const dead=folk.filter(o=>o.vil&&o.dead&&time-o.dead>7);if(dead.length&&!folk.some(o=>nlLive(o)&&NLJOB[o.job][1]==='heal')){const s=pwSpot(dead[0].x,dead[0].y,70,150);if(s)nlPut(t,nlFind(t,'heal'),s[0],s[1])}
  if(!inT)return;
  if(!nlTalkTo&&time>nlTalkAt&&time-foughtAt>6&&SHEETS.every(s=>$(s).hidden)){const l=folk.filter(o=>nlLive(o)&&!o.foe&&!o.near&&o.age!=='child'&&bdOf(o)>=-9&&hypot(o.x-hero.x,o.y-hero.y)<130&&(lnOffer(o)&&G.jobs.length<3||(G.bonds[o.key]||0)>=10||random()<.15));if(l.length){nlTalkTo=pickFrom(l);nlTalkTo.near=0;nlTalkTo.say=['!',2];nlTalkTo.nlp=null;nlTalkTo.mind=null}nlTalkAt=time+30}
  /* now and then something comes in from the fields */
  if(!nlRaidAt)nlRaidAt=time+100+random()*160;if(time>nlRaidAt&&folk.filter(nlLive).length>=3&&foes.filter(f=>f.mad).length<2){nlRaidAt=time+260+random()*320;nlRaid(t)}};
const nlRaid=(t,n=2+min(3,t.size>>1))=>{const a=random()*TAU,far=hypot(VW,VH)*.42;let k=0;const w=choose(hero.x,hero.y,'rural')||MONS.wolf,m=w.area==='water'||w.tier>3||w.fly&&random()<.5?MONS.wolf:w;for(let i=0;i<30&&k<n;i++){const b=a+(random()-.5)*.8,x=hero.x+cos(b)*far,y=hero.y+sin(b)*far;if(blocked(x,y,7,0)||height(x,y)<cfg.sea+.02)continue;const f=addFoe(m,x,y,max(1,LV-2+floor(random()*3)),{});if(f){f.raid=1;f.mad=true;k++}}if(k){say('The town bell is ringing.',2600);if(!cfg.calm)cam.shake=2}return k};
const nlFind=(t,part)=>{for(let n=0;n<nlCount(t);n++){const w=nlWho(t,n);if(NLJOB[w.job][1]===part&&w.age==='adult'&&!folk.some(o=>o.key===w.key))return n}return 0};
const nlPut=(t,n,x,y)=>{const w=nlWho(t,n);if(folk.some(o=>o.key===w.key))return null;const o=actor({vil:1,...w,f:{id:''},x,y,hx:x,hy:y,t:0,mode:0,walk:0,slot:n});folk.push(o);return o};
/* people come into view from the streets around, those a town cannot do without first. Fewer at night */
const nlPopulate=far=>{if(dn||hero.fly||hero.boat||cfg.mode!=='earth')return;const n=nearTown(hero.x,hero.y,60);if(!n)return;const t=n.t,night=isNight(),want=round((t.size>=5?11:t.size>=3?8:t.size>=1?6:4)*(night?.5:1)),R=nlCount(t);let c=0;for(const f of folk)if(f.vil&&!f.wf&&!f.tl&&!f.nb)c++;
  for(let k=0;k<4&&c<want;k++){const a=random()*TAU,r=stock.on?30+random()*150:far*(.72+random()*.2),x=round(hero.x+cos(a)*r),y=round(hero.y+sin(a)*r);if(!PEP[cityPart(t,townQ(t,x,y),x,y)]&&townQ(t,x,y)>.5||townQ(t,x,y)>1||!nlFree(x,y))continue;let s=NLBASIC.findIndex((j,i)=>i<3&&!folk.some(f=>f.vil&&!f.wf&&f.job===j));if(s<0&&!night&&random()<.4)s=mkSlots(t).find(n=>!folk.some(f=>f.key===t.i+':'+n))??-1;if(s<0||c<2&&random()<.5)s=floor(random()*R);const w=nlWho(t,s);if(night&&(w.age==='child'||w.age==='elder'&&random()<.7))continue;if(nlPut(t,s,x,y))c++}};
const nlTick=dt=>{nlArrows=nlArrows.filter(a=>{a.t+=dt;if(a.f.hp<=0)return false;if(a.t<max(.12,hypot(a.f.x-a.x,a.f.y-a.y)/260))return true;nlHit(a.o,a.f,a.p,a.el);return false})};
const nlShift=o=>{for(const q of folk){if(q.mind&&q.mind.x!==undefined)q.mind.x+=o;if(q.at)q.at.x+=o}for(const a of nlArrows)a.x+=o};
