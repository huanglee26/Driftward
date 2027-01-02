/* What chests and dungeons leave, by rarity, measured in the game itself without a screen. Run: node tools/lootbench.js [tries] [levels, comma separated] */
const R=(g=>c=>g.run(c))(require('../server/headless.js')({hash:'#steady'})),N=+process.argv[2]||1500,L=(process.argv[3]||'30,60').split(',').map(Number);
setTimeout(()=>{R(`var lbX={tally(n,f){const o={things:0,epic:0,unique:0,legendary:0,mythic:0,lumens:0};for(let i=0;i<n;i++){G.weapons=['w_short'].filter(k=>WEAP[k]);if(!G.weapons.length)G.weapons=[Object.keys(WEAP)[0]];const w0=G.weapons[0];G.main=w0;G.side='';G.pack=[];G.gear={};G.drops=[];if(typeof ulList!=='undefined')ulList=[];fx=[];parts=[];G.lum=0;f();o.lumens+=G.lum;
  for(const id of[...G.weapons.slice(1),...G.pack,...G.drops]){const w=ltGet(id)||grGet(id);if(!w||w.wk)continue;o.things++;if(w.rar===3)o.epic++;if(w.rar===4)o.unique++;if(w.rar===5)o.legendary++;if(w.rar===6)o.mythic++}}for(const k in o)o[k]/=n;return o}};globalThis.lbX=lbX`);
for(const lv of L){R(`G.cls='W';G.xp=need(${lv}-1);LV=${lv};dn=null;arrive(...HOMEXY())`);
 const go=(name,pre,f)=>{R(pre);const o=R(`lbX.tally(${N},()=>{G.xp=need(${lv}-1);LV=${lv};${f}})`);console.log(['Lv '+lv,name.padEnd(28),...Object.entries(o).map(([k,v])=>k+' '+(k==='lumens'?Math.round(v):v.toFixed(3)))].join(' | '))};
 const at='x:hero.x,y:hero.y-10';
 go('plain chest','dn=null',`G.chests={};openChest({${at},key:'e:1:1'})`);
 go('ruin or camp chest','dn=null',`G.chests={};openChest({${at},key:'s:x'})`);
 go('great monster outside','dn=null',`if(random()<.03){const id=ulRoll(true);ulDrop({${at}},id)}`);
 const d=`{const b=dn={th:'cave',b:0,kind:'cave',seed:1,fl:1,of:2,law:'vents',deep:0,back:[0,0],chests:[],posts:[],props:[],haz:[],gifts:[],got:[],boon:{},more:[],fall:[],darts:[],goal:{x:hero.x,y:hero.y},in:[hero.x,hero.y]}}`;
 go('small dungeon chest',d,`dnOpen({${at},dn:1})`);
 for(const k of['arms','wear','relic','hoard','craft'])go('chest: '+k,d,`hdOpen({${at},kind:'${k}',deep:0,mat:'vents'})`);
 go('dungeon ruler, all of it',d,`dn.chests=[];const f={m:MONS.ogre,x:hero.x,y:hero.y,slain:1,dn:{boss:1}};dnFell(f);for(const c of dn.chests)openChest(c)`);R('dn=null')}
process.exit()},1500);
