'use strict';
/* Finding dungeons (the owner, 31 Dec 2026: "an item that shows a nearby dungeon. And once discovered, it can show on the map"). Names start with df.
   The Delver's chart (MKI.delve in market.js) looks for the nearest cave, barrow or crypt the hero does not know, marks it and shows it on the map.
   In G.sites: 'f'+key = been there (wayside.js), 'm'+key = marked by a chart. Both stand on the map from then on, as do labyrinths the hero has seen
   or been told about. Nothing else is given away: not the places of the Tales, not a labyrinth. Loaded after labyrinth.js and market.js. */
const DFFAR=8,DFLOOK={cave:'#c98a5a',barrow:'#7fb26a',crypt:'#a9a3c4',lab:'#ffd25e'};
const dfIs=s=>!!s&&/^(cave|barrow|crypt)$/.test(s.kind),dfNew=s=>!G.sites['f'+s.key]&&!G.sites['m'+s.key];
/* the nearest one, looked for in squares round the hero, no farther than DFFAR squares */
const dfNearest=()=>{if(cfg.mode!=='earth'||dn||hero.y>WH)return null;const a=floor(hero.x/WG),b=floor(hero.y/WG);let best=null,bd=1e9;for(let r=0;r<=DFFAR&&(r-1)*WG<bd;r++)for(let j=b-r;j<=b+r;j++)for(let i=a-r;i<=a+r;i++){if(max(abs(i-a),abs(j-b))!==r)continue;const s=wlAt(i,j);if(!dfIs(s)||!dfNew(s))continue;const d=hypot(s.x-hero.x,s.y-hero.y);if(d<bd){bd=d;best=s}}return best};
/* everything known, as [site, been there]. Counted anew only when a place was added */
let dfMemo=[-1,null];
const dfKnown=()=>{const n=Object.keys(G.sites).length+':'+Object.keys(G.lab||{}).map(k=>G.lab[k]?.h).join('');if(dfMemo[0]===n)return dfMemo[1];const l=[],had=new Set();for(const k in G.sites){const q=/^([fm])(w(\d+),(-?\d+))$/.exec(k);if(!q||had.has(q[2]))continue;const s=wlAt(+q[3],+q[4]);if(!dfIs(s))continue;had.add(q[2]);l.push([s,!!G.sites['f'+q[2]]])}
  for(const s of WLF)if(s.lab&&(G.sites['f'+s.key]||G.lab?.[s.lab]?.h===2))l.push([wlPlain(()=>wlFamSettle(s)),!!G.sites['f'+s.key]]);dfMemo=[n,l];return l};
const dfName=s=>s.lab?s.name:SITE[s.kind][0];
const dfWay=s=>{const x=(cfg.mode==='earth'?s.x-hero.x-round((s.x-hero.x)/WW)*WW:s.x-hero.x);return PED[mod(round(atan2(s.y-hero.y,x)/TAU*8),8)]};
/* on the map: a small doorway, bright where the hero has been, only a rim where he has not */
const DFDOOR=['..ooooo..','.orrrrro.','orrkkkrro','orkkkkkro','orkkkkkro','orkkkkkro','orkkkkkro','orkkkkkro','ooooooooo'];
const dfPaint=(g,x,y,u,c,been)=>{DFDOOR.forEach((r,j)=>[...r].forEach((q,i)=>{if(q==='.')return;g.fillStyle=q==='o'?'#231c3a':q==='r'?c:been?'#4a3a5e':'#fff6e0';g.fillRect(round(x+(i-4.5)*u),round(y+(j-4.5)*u),ceil2(u),ceil2(u))}))};
/* called by drawMap (rpg.js): at() turns a place into a point, hits takes what can be tapped */
const dfMap=(g,at,d,zoom,w,h,hits)=>{if(cfg.mode!=='earth')return;for(const[s,been]of dfKnown()){if(!s.lab&&zoom>1)continue;const[x,y]=at(s.x,s.y);if(x<8*d||y<8*d||x>w-8*d||y>h-8*d)continue;if(pick&&abs(pick.x-mod(s.x,WW))<2&&abs(pick.y-s.y-40)<2){g.fillStyle='#231c3a';g.fillRect(x-15*d,y-15*d,30*d,30*d);g.fillStyle='#ff7a59';g.fillRect(x-13*d,y-13*d,26*d,26*d);g.fillStyle='#fff6e0';g.fillRect(x-11*d,y-11*d,22*d,22*d)}dfPaint(g,x,y,(zoom>.3?1.5:2)*d,DFLOOK[s.lab?'lab':s.kind],been);hits.push([x/d,y/d,{name:dfName(s),sub:been?'been there':'not visited yet',wx:mod(s.x,WW),wy:s.y+40}])}};
/* using the chart. '' when it worked, else why not */
const dfUse=()=>{if(dn)return'It only shows the way from outside.';const s=dfNearest();if(!s)return'You know every dungeon this chart shows.';G.sites['m'+s.key]=1;const x=mod(s.x,WW),name=dfName(s);G.stop={name,x,y:s.y+40};closeSheets();open('mapSheet');const far=hypot(s.x-hero.x,s.y-hero.y);mv={x:(hero.x+s.x)/2/CELL,y:(hero.y+s.y)/2/CELL,z:ZOOMS.length-1};while(mv.z>2&&far/CELL/ZOOMS[mv.z]>min(mapC.clientWidth,mapC.clientHeight)*.42)mv.z--;choosePlace({name,sub:'not visited yet',wx:x,wy:s.y+40});say(name+' to the '+dfWay(s)+'. Follow the arrow.',3800);return''};
