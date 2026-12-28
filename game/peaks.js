'use strict';
/* Mountains, crags, passes, volcanoes and river banks (the owner's wish, 28 Dec 2026: the land should feel tall and wild, and nothing may look slapped on).
   The shape comes from height(): everything above peakAt() is rock, drawn as terraces MTS apart, each with its own cliff face (engine.js, chunkWork).
   Everything here depends only on the spot, so chunks meet without seams. Loaded after roads.js. Names start with mt. */
const MTS=.1;
/* the heights that peaks, crags and passes add to the plain (heightE calls this away from towns). m is the real mountain raster, d the way from the shore */
const mtRise=(x,y,e,m,d)=>{const pk=peakAt();if(m>.04){if(e>pk)e=pk+(e-pk)*1.8+(noise(x/210,y/210,1304)+.2)*.16*min(1,(e-pk)*12)}
  // crags and mesas stand in open country too
  let c=noise(x/1350,y/1350,1301)+min(.12,m*.3);if(c>.12)c+=noise(x/330,y/330,1302)*.3+noise(x/90,y/90,1303)*.1;if(c>.5&&d>2)e=max(e,min(.22+(c-.5)*4.2,pk+.3)-max(0,3-d)*.2);
  // a walkable pass follows the winding line of the rock trails
  if(e>pk-.16){const n=rxField(x,y);if(abs(n)<.16){const a=rxField(x+5,y)-n,b=rxField(x,y+5)-n,t=abs(n)/(hypot(a,b)/5+1e-4);if(t<46)e=min(e,.25+max(0,t-13)*.016)}}
  return e};
/* the hill behind a cave mouth (wilds.js), so that the cave opens in a real cliff */
const mtHill=(h,x,y,e)=>{const u=(x-h.x)/h.r,v=(y-h.y)/(h.r*.8),q=hypot(u,v)+noise(x/34,y/34,1311)*.22+noise(x/11,y/11,1312)*.07;return q<1.3?max(e,.22+min(.5,(1.18-q)*.75)):e};

/* ---------- volcanoes ---------- */
/* name, latitude, longitude, kind: a lava, l lake, d asleep; size */
const MTV=`Mayon|13.257|123.685|a|1.1;Taal|14.01|120.99|l|1;Pinatubo|15.14|120.35|l|1;Kanlaon|10.41|123.13|a|.9;Apo|6.987|125.271|d|1;Fuji|35.361|138.727|d|1.2;Sakurajima|31.585|130.657|a|.8;Aso|32.884|131.104|a|1;Krakatau|-6.102|105.423|a|.8;Merapi|-7.54|110.446|a|1;Bromo|-7.942|112.95|a|.9;Tambora|-8.25|118|l|1.1;Rinjani|-8.42|116.47|l|.9;Kelimutu|-8.77|121.82|l|.8;Agung|-8.343|115.508|a|.8;Kerinci|-1.697|101.264|a|1;Etna|37.748|14.999|a|1.2;Vesuvius|40.821|14.426|d|.9;Teide|28.272|-16.642|d|.9;Hekla|63.98|-19.7|a|1;Katla|63.63|-19.05|a|1;Krafla|65.73|-16.78|a|.9;Ararat|39.702|44.298|d|1.2;Damavand|35.955|52.11|d|1.2;Elbrus|43.355|42.439|d|1.2;Kilimanjaro|-3.076|37.353|d|1.25;Nyiragongo|-1.52|29.25|a|1;Lengai|-2.764|35.914|a|.9;Erta Ale|13.6|40.67|a|1;Mount Cameroon|4.217|9.173|a|1;Jebel Marra|12.95|24.27|l|1;Emi Koussi|19.79|18.55|d|1.1;Piton de la Fournaise|-21.244|55.708|a|.8;Erebus|-77.53|167.17|a|1.1;Kilauea|19.421|-155.287|a|.9;Mauna Loa|19.475|-155.608|a|1.1;Mount St. Helens|46.2|-122.18|a|1;Rainier|46.853|-121.76|d|1.2;Mount Hood|45.374|-121.696|d|1;Mount Mazama|42.94|-122.1|l|1.1;Shasta|41.409|-122.195|d|1.1;Redoubt|60.485|-152.742|a|1;Katmai|58.28|-154.96|l|1;Popocatépetl|19.023|-98.622|a|1.1;Colima|19.514|-103.62|a|1;Fuego|14.473|-90.88|a|1;Masaya|11.984|-86.161|a|.8;Arenal|10.463|-84.703|a|.9;Cotopaxi|-.677|-78.436|a|1.1;Chimborazo|-1.469|-78.817|d|1.2;Nevado del Ruiz|4.895|-75.322|d|1.1;Misti|-16.294|-71.409|d|1.1;Lascar|-23.37|-67.73|a|1;Ojos del Salado|-27.109|-68.541|d|1.2;Villarrica|-39.42|-71.93|a|1;Osorno|-41.1|-72.493|d|1;Klyuchevskaya|56.056|160.644|a|1.2;Kronotsky|54.753|160.533|d|1;Paektu|41.998|128.078|l|1.1;Hallasan|33.362|126.529|l|.8;Tavurvur|-4.24|152.21|a|.8;Ulawun|-5.05|151.33|a|1;Yasur|-19.53|169.44|a|.7;Ruapehu|-39.28|175.57|l|1.1;Taranaki|-39.297|174.064|d|1.1;Mount Pelée|14.8|-61.17|a|.7`
  .split(';').map((r,i)=>{const[n,la,lo,k,s]=r.split('|');return{i,name:n,x0:xOf(+lo),y0:yOf(+la),k,R:round(520*s),rc:round(118*(+s*.6+.4)),a:Math.PI/2+(H(i,7,1320)-.5)*1.1}});
/* a volcano moves to the nearest ground that is clear of towns, roads and the sea, once. Uses only shores, roads and towns, so height() can ask about it */
const mtSettle=v=>{if(v.x!==undefined)return v;let best=null,bs=1e9;const w=[0,0];for(let r=0;r<=4200&&bs>0;r+=280)for(let i=0,n=max(1,round(r/230));i<n;i++){const a=i/n*TAU,x=round(v.x0+cos(a)*r),y=round(v.y0+sin(a)*r);bend(x,y,w);const sh=shoreD(mod(w[0],WW),w[1]);let q=max(0,v.R*.8-sh)*3+r*.02;if(q>=bs)continue;const t=nearTown(x,y,v.R+80);if(t)q+=max(0,v.R+40-t.e)*6;if(q>=bs)continue;q+=max(0,v.R*.7-roadAt(x,y));if(q<bs){bs=q;best=[x,y]}}[v.x,v.y]=best||[round(v.x0),round(v.y0)];return v};
const MTG=4096,mtMemo=new Map();
/* the volcano whose slopes or ash reach a spot, or null */
const mtVolc=(x,y)=>{const n=WW/MTG,i=mod(floor(x/MTG),n),j=floor(y/MTG),k=j*2000+i;let l=mtMemo.get(k);if(l===undefined){l=null;const cx=(i+.5)*MTG,cy=(j+.5)*MTG;for(const v of MTV){let dx=v.x0-cx;dx-=round(dx/WW)*WW;if(abs(dx)>8200||abs(v.y0-cy)>8200)continue;mtSettle(v);dx=v.x-cx;dx-=round(dx/WW)*WW;const r=MTG/2+v.R*1.8+40;if(abs(dx)<r&&abs(v.y-cy)<r)(l??=[]).push(v)}trim(mtMemo,4000);mtMemo.set(k,l)}
  if(l)for(const v of l){let dx=x-v.x;dx-=round(dx/WW)*WW;if(abs(dx)<v.R*1.8&&abs(y-v.y)<v.R*1.8)return v}return null};
/* how far a spot is from the middle, with gullies down the slopes: 1 is the foot */
const mtVD=(v,x,y)=>{let u=x-v.x;u-=round(u/WW)*WW;const w=(y-v.y)*1.14,d=hypot(u,w)||1,c=u/d,s=w/d;return d*(1+(noise(c*3.1+v.i,s*3.1,1321)*.16+noise(c*8+v.i,s*8,1322)*.09)*min(1,d/v.rc))+noise(x/58,y/58,1323)*20+noise(x/19,y/19,1324)*5};
const _mb=[0,0],mtBreach=(v,x,y)=>{let u=x-v.x;u-=round(u/WW)*WW;const w=y-v.y,c=cos(v.a),s=sin(v.a),t=u*c+w*s;_mb[0]=t;_mb[1]=abs(-u*s+w*c+noise(t/110+v.i,3.3,1325)*34*min(1,t/90));return _mb};
const mtCone=(v,x,y,e)=>{const d=mtVD(v,x,y),b=mtBreach(v,x,y);if(d>v.R)return b[0]>0&&b[0]<v.R*1.7&&b[1]<44?min(e,max(cfg.sea+.06,.23+max(0,b[1]-15)*.02)):e;const pk=peakAt(),R=v.R,rc=v.rc;let h;if(d>=rc)h=pk-.03+(R-d)/(R-rc)*.4;else h=.22+max(0,(d-rc+26)/26)*(pk+.37-.22);
  h=max(d<rc?0:e,h);if(b[0]>-10)h=min(h,.23+max(0,b[1]-15)*.02);
  if(v.k==='l'){const q=d-rc*.62;if(q<10)h=min(h,cfg.sea+.03+q*.004)}return h};
/* lava: more than 0 in the crater's pool and in the streams that run down the flanks */
const mtLava=(v,x,y)=>{if(v.k!=='a')return 0;const d=mtVD(v,x,y),q=(v.rc*.5-d)/9;if(q>0)return min(1,q);if(d>v.R*.97||d<v.rc)return 0;let u=x-v.x;u-=round(u/WW)*WW;const w=(y-v.y)*1.14;for(let k=0;k<3;k++){const a=v.a+(k+1)*1.55+(H(v.i,k,1326)-.5)*.5,c=cos(a),s=sin(a),t=u*c+w*s;if(t<v.rc*.7||t>v.R*(.62+.33*H(v.i,k,1327)))continue;const p=abs(-u*s+w*c+noise(t/70+k*9,v.i,1328)*44*min(1,(t-v.rc)/120+.3)),l=(6.5-t/v.R*3-p)/3;if(l>0)return min(1,l)}return 0};
const mtHot=(x,y)=>{const v=mtVolc(x,y);return!!v&&mtLava(v,x,y)>0};
const MTL=[[92,26,30],[178,44,28],[238,98,34],[255,170,58],[255,232,140]],MTA=[[74,66,72],[88,79,82],[104,94,93]];
const mtLavaC=(q,x,y,r)=>{const n=noise(x/9,y/7,1329)+noise(x/3.5,y/3.5,1330)*.4+q*.9+r*.12;return MTL[clamp(floor(n*2.6+1),0,4)]};
/* how much ash covers a spot: whole on the slopes, gone well past the foot */
const mtAsh=(v,x,y)=>{const d=mtVD(v,x,y)/v.R;return clamp((1.42-d+noise(x/120,y/120,1331)*.3+noise(x/24,y/24,1332)*.12)*2.2,0,1)*(v.k==='a'?1:.55)};

/* ---------- colours of the rock ---------- */
const _mt=[0,0,0],_ma=[0,0,0],_mc=[0,0,0],mtShade=(a,b,t,o=_mt)=>{for(let i=0;i<3;i++)o[i]=a[i]+(b[i]-a[i])*t;return o};
/* the top of a terrace: t its number, k the way up to the next one (0 to 1), l the light on it (left is lit), g the grass here, sn snow, as ash */
const mtTop=(b,t,k,l,x,y,r,g,sn,as)=>{const n=noise(x/19,y/13,1341)*.55+noise(x/6.5,y/5,1342)*.42,cr=abs(noise(x/15,y/21,1343)+noise(x/6,y/7,1344)*.3);let q=.5+l+n*.42+(t-2)*.05;if(cr<.045)q-=.3;q=clamp(floor((q+(r-.5)*.12)*6)/6,0,1);
  mtShade(b.face[1],b.top[1],q);if(q>.95)mtShade(_mt,[255,255,255],.1);
  if(as)mtShade(_mt,MTA[q<.34?0:q<.67?1:2],min(1,as*1.5)*.88);
  const gr=(1.45-t*.55-k*.35+noise(x/46,y/38,1345)*.9)*(1-as)*(1-sn);if(gr>0){const w=clamp(floor((gr+(r-.5)*.5)*4)/4,0,.86);if(w>0)mtShade(_mt,g,w)}
  if(sn>0){const w=clamp(floor((sn+n*.5+(r-.5)*.3)*5)/5,0,1);if(w>0)mtShade(_mt,q<.3?[186,202,224]:q<.62?[216,228,241]:[243,248,252],w*.96)}return _mt};
/* a cliff face: d pixels below its edge, H its height; strata, cracks and darker feet */
const mtFace=(b,d,H0,x,y,r,l,sn,as)=>{const col=H(floor(x/3),floor((y+d)/7),31),st=noise(x/40,(y+d*2.2)/5,1346),ck=H(floor(x/2),floor(y/9),1347)<.09;let q=.55+(col-.5)*.5+st*.3+l*.8-d/H0*.42;if(ck)q-=.3;for(let i=0;i<3;i++){_ma[i]=b.face[0][i]*.72;_mc[i]=b.face[1][i]*.65+b.top[0][i]*.35}mtShade(_ma,_mc,clamp(floor((q+(r-.5)*.1)*6)/6,0,1));if(as)mtShade(_mt,MTA[0],as*.7);if(sn>.45&&d<3+col*3)mtShade(_mt,[232,240,248],.85);return _mt};
/* snow on the rock, 0 to 1: it starts lower towards the poles and on the greatest ranges. rise is the height above the first cliff */
const mtSnow=(b,lat,m,rise,x,y)=>{const n=noise(x/90,y/90,38);if(b===3)return .75+n*.9;const L=clamp(.34-(lat-30)*.0048-max(0,m-.6)*.08,.1,.5)+(b===4?.4:b===2||b===6?.12:0)+(b===7?0:max(0,.25-m)*1.6);return(rise-L+n*.05)/.05};
/* stones and gravel at the foot of a cliff, 0 to 1 */
const mtScree=(e,x,y,pk)=>clamp((e-(pk-.13))/.11+noise(x/21,y/17,1348)*.55,0,1);

/* ---------- what grows and lies there ---------- */
const MTB=BIOMES.map((b,k)=>[[20,16,[[10,9,8.5],[5,11,5]]],[27,20,[[13,11,10.5],[6,14,6],[21,14,6]]],[14,11,[[7,6.5,5.5],[4,8,3.5]]]].map(([w,h,c])=>{const m=(a,t)=>'#'+a.map(v=>clamp(round(v*t),0,255).toString(16).padStart(2,'0')).join(''),s=blob(w,h,c,[m(b.face[0],.9),m(b.face[1],1),m(b.top[0],1),m(b.top[1],1.08)],m(b.face[0],.5)),g=s.getContext('2d'),d=g.getImageData(0,0,w,h).data;
    // moss or snow lies on top, so that a stone belongs to its land
    const cap=k===3||k===7?'#f3f8fb':k===4||k===2?null:m(b.g[1],1),lo=m(b.g[0],.86);if(cap)for(let x=0;x<w;x++)for(let y=1;y<h;y++)if(d[(y*w+x)*4+3]){const n=1+floor(H(x>>1,k,1351)*4);for(let i=1;i<=n&&y+i<h-3;i++){g.fillStyle=i===n?lo:cap;if(k===3&&i===n)g.fillStyle='#c4d4e4';g.fillRect(x,y+i,1,1)}break}return s}));
const MTR=(()=>{const mk=(a,b,cat)=>[0,1,2].map(v=>{const[c,g]=cv(15,17);for(let i=0;i<7;i++){const x=2+((i*5+v*3)%11),h=7+((i*7+v*5)%8),ln=((i+v)%3)-1;for(let q=0;q<h;q++){g.fillStyle=q<h*.35?a:b;g.fillRect(x+round(ln*(q/h)**2*2),16-q,1,1)}if(cat&&i%2===0){g.fillStyle='#6b4326';g.fillRect(x+ln*2,16-h-2,1,4);g.fillStyle='#8d5c35';g.fillRect(x+ln*2+1,16-h-2,1,3)}}return c});return{green:mk('#2f6b45','#79b356',true),dry:mk('#8a7a3e','#cdbb6a',true),cold:mk('#71806a','#b3bd98',false)}})();
const MTLILY=[0,1].map(v=>{const[c,g]=cv(20,11),pad=(x,y,w,h)=>{g.fillStyle='#2f7d55';g.fillRect(x+1,y,w-2,h);g.fillRect(x,y+1,w,h-2);g.fillStyle='#58ab63';g.fillRect(x+1,y,w-3,h-2);g.clearRect(x+(w>>1),y,1,2)};pad(1,2,7,4);pad(10,5,8,5);if(v){pad(12,0,5,3);g.fillStyle='#fff';g.fillRect(3,1,3,2);g.fillStyle='#ff9fc0';g.fillRect(3,2,3,1);g.fillStyle='#ffd25e';g.fillRect(4,1,1,1)}return c});
/* water plants and stones along rivers and lakes, not the sea. Called for every plant square near water */
const mtBank=(x,y,e,b,r,v,out)=>{const sea=cfg.sea;if(b===3||b===4&&r>.3||r>.5||shoreAt(x,y)<150)return;const set=b===4||b===2||b===6?MTR.dry:b===7?MTR.cold:MTR.green,k=noise(x/170,y/170,1352);
  if(e>sea-.02&&e<sea+.012&&k>-.12&&r<.34){out.push({k:'bush',x,y,s:set[floor(v*3)],ph:v*9});return}
  if(e>sea-.034&&e<sea-.012&&r<.42&&k>.1&&b!==7&&b!==4)out.push({k:'pad',x,y,s:MTLILY[v<.6?0:1],ph:v*9});
  else if(e>sea-.03&&e<sea-.006&&r>.42&&k<.05)out.push({k:'rock',x,y,s:MTB[b][2],r:6,wash:1})};
/* boulders below cliffs, firs on the ledges. True when the spot is taken */
const mtProp=(x,y,e,b,r,v,out)=>{const pk=peakAt();
  if(e>pk){if(e>pk+MTS*3||b===4||b===2)return true;const t=floor((e-pk)/MTS),q=(a,c)=>{const h=height(x+a,y+c);return h>pk&&floor((h-pk)/MTS)>=t};if(r<(b===3||b===7?.12:.26)&&q(0,7)&&q(-7,2)&&q(7,2)&&floor((height(x,y-13)-pk)/MTS)<=t){const sn=mtSnow(b,abs(latOf(y)),bilM(x,y),e-pk,x,y);if(sn>.2&&r>.08)return true;const s=flTree(sn>.2?3:b,x,y);out.push({k:'tree',x,y,s:s.c,ph:v*9,r:0,t:s.t})}else if(r<.36&&q(0,5))out.push({k:'rock',x,y,s:MTB[b][2],r:0});return true}
  if(e>pk-.1&&r<.3){const s=MTB[b][r<.06?1:r<.15?0:2];out.push({k:'rock',x,y,s,r:s.width*.42});return true}return false};
/* smoke, sparks and the light of lava, near the hero only */
let mtNear=null;const mtSlow=()=>{const v=hero.fly||cfg.mode!=='earth'?null:mtVolc(hero.x,hero.y);mtNear=v;if(!v)return;const d=hypot(mmWrap(hero.x-v.x),hero.y-v.y);if(d<v.R*1.05&&!G.sites['v'+v.i]){G.sites['v'+v.i]=1;G.found++;const l=round(30+LV*4);gain(round(20*LV**1.1),l);say(v.name+'. '+l+' Lumens.',3200)}};
const mtStep=dt=>{const v=mtNear;if(!v||v.k!=='a'||cfg.calm)return;const x0=v.x+round((hero.x-v.x)/WW)*WW;if(abs(x0-hero.x)<VW&&abs(v.y-hero.y)<VH*1.2&&random()<dt*7)parts.push({x:x0+(random()-.5)*50,y:v.y+(random()-.5)*34,z:3,vx:6+random()*6,vy:0,vz:26,g:-1,t:0,l:2.6+random()*2,c:random()<.5?'#6a5f68':'#857a80',s:random()<.5?5:3});
  if(random()<dt*10){const x=cam.x+(random()-.5)*VW,y=cam.y+(random()-.5)*VH;if(mtLava(v,x,y)>.3)parts.push({x,y,z:1,vx:0,vy:0,vz:24+random()*20,g:5,t:0,l:.9,c:random()<.5?'#ffd25e':'#ff8a3c',s:random()<.3?2:1})}};
/* lava is hot to walk beside a glow: a few lamps, found by the spot */
const mtLamps=(v,ox,oy,C0,out)=>{if(v.k!=='a')return;for(let j=0;j<4;j++)for(let i=0;i<4;i++){const x=ox+i*32+16,y=oy+j*32+16;if(mtLava(v,x,y)>.2||mtLava(v,x+7,y+5)>.2)out.push({k:'glow',x,y,lamp:1})}};
const mtFoes=['lavapup','magmasalamander','emberimp','ashwraith','emberfox','lavagolem','obsidiandrake','ifrit'];
