'use strict';
/* Where each monster lives (the owner, 30 Dec 2026: climates, neighbours for countries with few monsters of their own, cozy ones at home).
   Three circles: OWN monsters of the country, KIN from the countries near by, and the WIDE world (those without a homeland). Every one of them must
   also fit the climate of the spot. Now and then a cozy one is far from home. choose() in rpg.js asks hbPick. Names start with hb. Loaded before rpg.js.
   Climates are the biomes: 0 meadow, 1 deepwood, 2 steppe, 3 snow, 4 desert, 5 jungle, 6 savanna, 7 tundra. Who is not listed lives in all of them.
   A new monster needs nothing here, but snow, sand and jungle folk should be listed. The numbers are measured by tools/spawnbench.js. */
const HBCLIME={};for(const[c,l]of[
 ['37','frostfang icewolf snowguard frostjelly yeti'],['137','fenrirwhelp yukionna'],['0137','bigfoot wendigo troll draugr yulecat yulelad firebird dedmoroz babayaga jackfrost julbock tomte haltija nuckelavee selkie domovoi koschei'],
 ['01237','cragtroll wolf wight'],['012347','crystalgolem'],['013','tatzelwurm candywitch krampus kamaitachi tengu hokioi'],['01357','sprite'],['0123','ogre strigoi leshy ucumar wyvern skarbnik'],
 ['01','beanstalk shriek unicorn squonk jerseydevil pixie nue tsuchinoko patupaiarehe grindylow'],['012','bigbadwolf cockatrice thornbriar redcap hodag gevaudan lougarou tarasque cuelebre nian'],
 ['015','mirebeast mossling mushroom treant webqueen bogwitch rotwood kodama hojarasquin diwata'],['0157','wisp'],['0127','duskstag'],['0125','spider boar qilin'],['01256','slime beetle tortoise'],['0126','orc thornhog'],['0156','bee venomwasp duskmoth vampbat cadejo aswang manananggal tiyanak sigbin mambabarang kapre tikbalang nuno bungisngis amomongo lambana duwende saci kalanoro'],
 ['0124','golem pixiu'],['012456','ironbeetle minotaur yowie'],['01256','dropbear'],['01456','yaramayhawho'],['0246','basilisk harpy ghoul sphinx chupacabra'],['02346','skyroc'],['026','hawk stormhawk impundulu abatwa tokoloshe'],['0267','windkite'],['024','jackalope huma peri'],['0247','tulpar'],
 ['246','emberfox ifrit sunlion ashwraith emberimp mummy ammit bennu scarabswarm grootslang minmin'],['46','lavapup'],['24','deathworm'],['4','sandreaper duneskink sandworm dunescorpion glassgolem lavagolem magmasalamander mirageserpent obsidiandrake sanddjinn'],
 ['2456','manticore sunbird nahual'],['0256','rakshasa'],['056','sarimanok santelmo garuda alux boitata veli menehune anansi'],['0456','coralgolem coralwyrm reefcrab reefserpent'],
 ['56','minokawa adze aziza sasabonsam mmoatia kongamato kinnari pontianak bunian krasue papabois jengu mokelembembe toyol orangminyak'],['5','mapinguari ropen orangpendek monkeyman'],['15','curupira uirapuru']])for(const id of l.split(' '))HBCLIME[id]=c;
/* lands by their letters in MON_ROWS: the country as PLACES names it */
const HBLAND={SG:'Singapore',TT:'Trinidad and Tobago',BT:'Bhutan',LK:'Sri Lanka',HI:'Hawaii',FJ:'Fiji',CU:'Cuba',DK:'Denmark',NL:'Netherlands',CZ:'Czechia',HU:'Hungary',RS:'Serbia',BJ:'Benin',CI:'Ivory Coast',NP:'Nepal',SE:'Sweden',FI:'Finland',IQ:'Iraq',MM:'Myanmar',PG:'Papua New Guinea',ZW:'Zimbabwe',ZM:'Zambia',MG:'Madagascar',CG:'Congo',NG:'Nigeria',TR:'Turkey',IR:'Iran',MN:'Mongolia',KZ:'Kazakhstan',CL:'Chile',AR:'Argentina',CO:'Colombia',IN:'India',VN:'Vietnam',MY:'Malaysia',NZ:'New Zealand',ZA:'South Africa',GH:'Ghana',PE:'Peru',PL:'Poland',IT:'Italy',ES:'Spain',IS:'Iceland',CA:'Canada',IE:'Ireland',KR:'South Korea',PH:'Philippines',JP:'Japan',GR:'Greece',GB:'United Kingdom',DE:'Germany',NO:'Norway',EG:'Egypt',ID:'Indonesia',MX:'Mexico',CN:'China',US:'United States of America',TH:'Thailand',FR:'France',AU:'Australia',BR:'Brazil',RU:'Russia'};
const hbReg=l=>l==='HI'?'OC':l?REGOF[HBLAND[l]]||'AF':'';
/* A new biome needs one thing: `like` in its row of BIOMES (engine.js), the old biomes it resembles, the nearest first: {name:'Mangrove',like:[5,0],...}.
   Whoever lives in one of those lives there too, and the plants of the first grow there. To name a new biome in HBCLIME, write its number in base 36 (8, 9, a, b...).
   The wondrous ones (the owner, 30 Dec 2026: seven biomes from the lore) are known here by name, whatever their number, and need no `like`: who = the only ones of
   the wide world that live there (the land's own and its neighbours still come if they know a biome in like), grow = what can be picked, sea = shore folk on dry land. */
const HBWONDER={
 'Glowcap Forest':{like:[1,5],who:'mushroom mossling treant shriek sprite wisp lantern duskmoth vampbat spider webqueen beetle tortoise thornbriar rotwood bogwitch mirebeast gleam pixie kodama lambana aziza mmoatia minmin',grow:['redcapm','redcapm','moonwort','mint']},
 'Crystal Fields':{like:[7,2],who:'crystalgolem glassgolem golem gleam ironbeetle sprite windkite skyroc duskstag unicorn wisp stormhawk hawk',grow:['iron','salt','lichen','moonwort']},
 'Everbloom':{like:[0,1],who:'bee venomwasp treant thornbriar shriek sprite mossling mushroom unicorn beetle tortoise slime duskmoth wisp gleam sunbird pixie lambana diwata hojarasquin uirapuru huma peri kinnari sarimanok',grow:['yarrow','mint','lemongrass','poppy']},
 'Starfall Plain':{like:[2,7],who:'glassgolem duskstag duskmoth skyroc windkite gleam sprite wisp obsidiandrake hawk stormhawk golem thornhog nightmare mothman jaderabbit',grow:['moonwort','iron','lichen']},
 'Cloud Meadow':{like:[0,7],who:'windkite hawk stormhawk skyroc harpy unicorn sprite slime bee sunbird gleam wisp duskmoth pegasus garuda huma samjoko hokioi kinnari tulpar simurgh turul',grow:['mint','flax','yarrow']},
 'Ember Garden':{like:[4,6],who:'emberfox emberimp lavapup lavagolem magmasalamander ashwraith ifrit obsidiandrake sunlion sunbird thornhog gleam firebird bulgae boitata santelmo',grow:['sulphur','wormwood','poppy']},
 'Sunken Reef':{like:[5,0],sea:1,who:'jelly frostjelly crab octo seahorse angler drowned serpent hydra zaratan tortoise slime mossling gleam beetle wisp kappa sirena',grow:['reed','seaholly','salt']}};
const hbPlain=s=>s.toLowerCase().replace(/^the /,'').replace(/[^a-z]/g,''),_hbW={};for(const k in HBWONDER){const w=HBWONDER[k];w.set=new Set(w.who.split(' '));_hbW[hbPlain(k)]=w}
/* the fantasy lands are no rows of BIOMES: they answer with these numbers (dlB in dreamland.js) */
const HBDL={cap:31,gem:32,star:33},_hbDL={31:'Glowcap Forest',32:'Crystal Fields',33:'Starfall Plain'};
const hbWonder=b=>b<8?null:_hbW[hbPlain(_hbDL[b]||BIOMES[b]?.name||'')]||null;
const hbLike=b=>b<8?[b]:BIOMES[b]?.like||hbWonder(b)?.like||[0],hbBase=b=>hbLike(b)[0],hbGrow=b=>hbWonder(b)?.grow||CRWILD[b]||CRWILD[hbBase(b)];
const hbFits=(m,b)=>{const c=HBCLIME[m.id];if(b<8)return!c||c.includes(b);const w=hbWonder(b),near=()=>!c||c.includes(b.toString(36))||hbLike(b).some(i=>c.includes(i));return w?w.set.has(m.id)||(!c||m.land)&&near():near()};
/* folk of the shore, and two great ones of the deep, stay by water */
const hbShore=m=>m.area==='sea'||m.id==='kraken'||m.id==='chipfalamfula';
const hbWet=(x,y,e)=>{if(e<cfg.sea+.05)return true;for(let i=0;i<8;i++)if(height(x+cos(i*.785)*150,y+sin(i*.785)*150)<cfg.sea)return true;return false};
/* the hour and the day: as the old lists had it. Cozy ones are about by day; at night only those of the land itself */
const hbHour=(m,n,own)=>{if(/s/.test(m.fl)||!inWindow(m.only))return false;if(/n/.test(m.fl)&&!n||/d/.test(m.fl)&&n)return false;return!/c/.test(m.fl)||!n||own||/n/.test(m.fl)};
/* how far a spot is from a land, in degrees */
const hbFar=(l,la,lo)=>{let b=9e9;for(const r of LANDS)if(r[0]===l){const u=max(0,r[1]-la,la-r[3]),q=v=>{v=abs(v)%360;return v>180?360-v:v},v=lo>=r[2]&&lo<=r[4]?0:min(q(lo-r[2]),q(lo-r[4]))*cos(clamp(la,-80,80)*Math.PI/180);b=min(b,hypot(u,v))}return b};
const HBNEAR=8,HBSAME=24,hbKins=new Map();
/* the lands near a spot: next door, or not too far within the same lore region. One answer for every two degrees */
const hbKin=(la,lo)=>{const i=floor(la/2),j=floor(lo/2),k=i+':'+j;let r=hbKins.get(k);if(r)return r;const y=i*2+1,x=j*2+1,d=Object.keys(HBLAND).map(l=>[hbFar(l,y,x),l]).sort((a,b)=>a[0]-b[0]),reg=hbReg(d[0][1]);r=new Set(d.filter(q=>q[0]<HBNEAR||q[0]<HBSAME&&hbReg(q[1])===reg).map(q=>q[1]));if(r.size<3)for(const q of d.slice(0,4))r.add(q[1]);trim(hbKins,400);hbKins.set(k,r);return r};
const hbMemo=new Map(),hbSet=(k,f)=>{let l=hbMemo.get(k);if(!l){trim(hbMemo,500);hbMemo.set(k,l=MON.filter(f))}return l};
/* who may be met: how = own, kin, wide, far. b = climate, wt = in the water, sh = by the shore */
const hbList=(how,la,lo,land,b,n,wt,sh)=>{const near=how==='kin'||how==='far'?hbKin(la,lo):null,k=[how,near?floor(la/2)+':'+floor(lo/2):'',land,b,n,wt,sh].join();return hbSet(k,m=>m.area!=='boss'&&(m.area==='water')===wt&&(sh||!hbShore(m))&&hbFits(m,b)&&hbHour(m,n,how==='own')&&(how==='own'?m.land===land:how==='kin'?m.land&&m.land!==land&&near.has(m.land):how==='far'?/c/.test(m.fl)&&m.land&&m.land!==land&&!near.has(m.land):!m.land))};
const hbWide=(area,b,n)=>hbSet('w'+area+b+n,m=>m.area===area&&!m.land&&hbFits(m,b)&&hbHour(m,n,false));
const hbBoss=(la,lo,land,b,n,sh)=>{const near=land===null?null:hbKin(la,lo);return hbSet(['b',near?floor(la/2)+':'+floor(lo/2):'',land,b,n,sh].join(),m=>m.area==='boss'&&(sh||!hbShore(m))&&hbFits(m,b)&&hbHour(m,n,m.land===land)&&(!m.land||!near||m.land===land||near.has(m.land)))};
/* shares: a land with four monsters or more of its own shows them in a third of all meetings, one with fewer less often */
const HBOWN=.34,HBKIN=.24,HBFAR=.015;
/* in a wondrous land three meetings in four are with those who belong there */
const HBSELF=.75,hbSelf=(b,n)=>hbSet('self'+b+n,m=>hbWonder(b).set.has(m.id)&&m.area!=='boss'&&m.area!=='water'&&(hbWonder(b).sea||!hbShore(m))&&hbHour(m,n,true));
const hbPick=(x,y,zone,e,b)=>{const earth=cfg.mode==='earth',la=earth?latOf(y):0,lo=earth?lonOf(x):0,land=earth?landAt(la,lo):null,n=isNight(),wt=e<cfg.sea-.05,W=hbWonder(b),sh=wt||!!W?.sea||hbWet(x,y,e);
  const own=land?hbList('own',la,lo,land,b,n,wt,sh):[],kin=earth?hbList('kin',la,lo,land,b,n,wt,sh):hbSet(['r',b,n,wt,sh].join(),m=>/c/.test(m.fl)&&m.land&&m.area!=='boss'&&(m.area==='water')===wt&&(sh||!hbShore(m))&&hbFits(m,b)&&hbHour(m,n,false)),pOwn=HBOWN*min(1,own.length/4),pKin=kin.length?HBKIN*min(1,kin.length/4)+(HBOWN-pOwn)*.7:0;
  for(let i=0;i<24;i++){let r=random(),m=null;if(W&&!wt&&random()<HBSELF)m=pickFrom(hbSelf(b,n));else if((r-=pOwn)<0)m=pickFrom(own);else if((r-=pKin)<0)m=pickFrom(kin);else if((r-=HBFAR)<0&&earth)m=pickFrom(hbList('far',la,lo,land,b,n,wt,sh));
    if(!m){const q=random();m=!wt&&zone==='wild'&&q<.03?pickFrom(hbBoss(la,lo,land,b,n,sh)):pickFrom(hbWide(wt?'water':(W?.sea||e<cfg.sea+.05)&&q<.6?'sea':hbBase(b)===4&&q<.6?'dry':zone==='rural'&&q<.75?'town':q<(n?.45:.2)?'spirit':'wild',b,n))}
    if(m&&m.tier<=MAXT[zone]&&!(/r/.test(m.fl)&&random()<.6)&&!(m.tier===5&&random()<.65)&&!(m.tier>3&&random()>.1+LV/20))return m}};
/* everyone who may turn up around a spot, at any hour of today: for the monster book */
const hbAround=(x,y)=>{const earth=cfg.mode==='earth',la=earth?latOf(y):0,lo=earth?lonOf(x):0,land=earth?landAt(la,lo):'',e=height(x,y),near=earth?hbKin(la,lo):null,B=new Set([dlB(x,y,biomeAt(x,y))]);for(let i=0;i<8;i++)B.add(biomeAt(x+cos(i*.785)*300,y+sin(i*.785)*300));const wet=hbWet(x,y,e),sh=wet||[...B].some(b=>hbWonder(b)?.sea);return MON.filter(m=>!/s/.test(m.fl)&&inWindow(m.only)&&(m.area!=='water'||wet)&&(sh||!hbShore(m))&&(!m.land||!near||m.land===land||near.has(m.land))&&[...B].some(b=>hbFits(m,b)))};
const HBSAY=['meadows','deep woods','steppe','snow','desert','jungle','savanna','tundra'];
const hbName=i=>HBSAY[i]||BIOMES[i].name.toLowerCase(),hbSay=m=>{if(m.area==='water')return'open water';const c=HBCLIME[m.id],l=c?[...c].map(i=>hbName(parseInt(i,36))).concat(BIOMES.filter((q,b)=>hbWonder(b)?.set.has(m.id)).map(q=>q.name),Object.values(HBDL).filter(b=>hbWonder(b).set.has(m.id)).map(b=>_hbDL[b])):[],t=!c?'any climate':l.length>1?l.slice(0,-1).join(', ')+' and '+l[l.length-1]:l[0];return(m.area==='sea'?'shores':t)+(m.area==='sea'&&c?' in '+t:'')};
