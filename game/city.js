'use strict';
/* The design of large cities, and building styles for every town. Loaded before wayside.js and rpg.js.
   A large city (size 5 and up) has, from the middle out: a square with a great hall, a walled old town with four gates, a boulevard,
   six quarters with a square each (a harbour where there is water), a ring road, then farms. Styles follow the ten lore regions
   (notes/LORE.md 6.5). Everything depends only on the town and the spot, so a city is the same every time. */
const REGIONS={SE:'Southeast Asia',EA:'East Asia',SA:'South Asia',ME:'Middle East and Central Asia',AF:'Africa',NE:'Northern and Eastern Europe',WE:'Western Europe',MD:'Mediterranean',AM:'The Americas',OC:'Oceania and the Pacific'};
const REGLIST={SE:'Christmas Island,Cocos Islands,Brunei,Cambodia,East Timor,Indonesia,Laos,Malaysia,Myanmar,Philippines,Singapore,Thailand,Vietnam',EA:'China,Hong Kong S.A.R.,Japan,Mongolia,North Korea,South Korea,Taiwan',SA:'Bangladesh,Bhutan,India,Maldives,Nepal,Sri Lanka',
  ME:'Afghanistan,Armenia,Azerbaijan,Bahrain,Iran,Iraq,Israel,Jordan,Kazakhstan,Kuwait,Kyrgyzstan,Lebanon,Oman,Pakistan,Palestine,Qatar,Saudi Arabia,Syria,Tajikistan,Turkmenistan,United Arab Emirates,Uzbekistan,Yemen,Egypt,Libya,Algeria,Tunisia,Morocco,Western Sahara,Mauritania',
  NE:'Aland,Belarus,Bulgaria,Denmark,Estonia,Faroe Islands,Finland,Georgia,Greenland,Hungary,Iceland,Latvia,Lithuania,Moldova,Norway,Poland,Romania,Russia,Svalbard and Jan Mayen Islands,Sweden,Ukraine',WE:'Guernsey,Jersey,Austria,Belgium,Czechia,France,Germany,Ireland,Isle of Man,Liechtenstein,Luxembourg,Netherlands,Slovakia,Switzerland,United Kingdom',
  MD:'Albania,Andorra,Bosnia and Herzegovina,Croatia,Cyprus,Gibraltar,Greece,Italy,Kosovo,Malta,Monaco,Montenegro,North Macedonia,Northern Cyprus,Portugal,San Marino,Serbia,Slovenia,Spain,Turkey',
  AM:'Anguilla,British Virgin Islands,Caribbean Netherlands,Montserrat,Saint Barthelemy,Saint Pierre and Miquelon,Sint Maarten,Antigua and Barbuda,Argentina,Aruba,Barbados,Belize,Bermuda,Bolivia,Brazil,Canada,Cayman Islands,Chile,Colombia,Costa Rica,Cuba,Curacao,Dominica,Dominican Republic,Ecuador,El Salvador,Falkland Islands,Grenada,Guatemala,Guyana,Haiti,Honduras,Jamaica,Mexico,Nicaragua,Panama,Paraguay,Peru,Puerto Rico,Saint Kitts and Nevis,Saint Lucia,Saint Vincent and the Grenadines,South Georgia and the Islands,Suriname,The Bahamas,Trinidad and Tobago,Turks and Caicos Islands,United States Virgin Islands,United States of America,Uruguay,Venezuela',
  OC:'Nauru,Norfolk Island,Pitcairn Islands,Wallis and Futuna,American Samoa,Australia,Chatham Islands,Cook Islands,Federated States of Micronesia,Fiji,French Polynesia,Guam,Kermadec Islands,Kiribati,Marshall Islands,New Caledonia,New Zealand,Niue,Northern Mariana Islands,Palau,Papua New Guinea,Samoa,Solomon Islands,Tokelau,Tonga,Tuvalu,Vanuatu'};
const REGOF={};for(const r in REGLIST)for(const c of REGLIST[r].split(','))REGOF[c]=r;
/* the lore region of a town: a key of REGIONS. Countries not listed are in Africa. */
const loreRegion=t=>REGOF[t.country]||'AF';
/* roof shape, walls [light, dark], roofs [middle, dark, light], paving [two stones, joint], half-timbering */
const STYLES={
  SE:{k:'steep',w:[['#ead2a4','#bf9a68'],['#d9b985','#a87f50'],['#efe3c8','#c4ab84']],r:[['#a9713c','#7c4f29','#cb9355'],['#b5523a','#86382b','#d87a56'],['#8a6a3a','#634a28','#ad8c55']],p:[[203,180,146],[190,165,130],[160,136,104]]},
  EA:{k:'curve',w:[['#f3ead8','#c9b79a'],['#e8d6bd','#b99c7c'],['#f6f1e6','#cfc4b2']],r:[['#4f6272','#37465a','#75899a'],['#3f7a63','#2b5748','#66a288'],['#8f3a36','#672a2b','#b85a50'],['#5a5668','#403d4e','#7f7b90']],p:[[188,186,182],[174,172,170],[146,144,146]]},
  SA:{k:'domed',w:[['#f2c9a4','#c9946c'],['#f0dba0','#c7ab68'],['#e8b9b4','#bd8580'],['#cfe0e4','#9db5bd']],r:[['#d9905a','#a9663d','#f0b683'],['#c9727a','#994f59','#e39aa0'],['#e6d3b2','#b99f78','#fbeed4']],p:[[214,176,146],[200,160,130],[168,128,102]]},
  ME:{k:'flat',w:[['#ecd6a6','#c2a26c'],['#e2c48e','#b48f59'],['#f3e6c6','#cbb48a']],r:[['#d8b980','#ab8a56','#ecd5a5'],['#3f97a0','#2b6d78','#6cc0c4'],['#cfa468','#9f7844','#e8c791']],p:[[222,200,158],[208,184,140],[178,152,110]]},
  AF:{k:'thatch',w:[['#cf8f5c','#a1663d'],['#dba873','#ad7c4c'],['#b97650','#8a5236'],['#ead0a0','#bb9b68']],r:[['#c9a35a','#977439','#e6c784'],['#a98449','#7b5c30','#cba869'],['#b88b54','#87623a','#d9b17a']],p:[[206,160,112],[192,144,98],[160,114,76]]},
  NE:{k:'tall',w:[['#b5493c','#85332d'],['#d8a548','#a87b32'],['#5f86a3','#43627c'],['#e9e0cf','#b9ac96'],['#8a5b3c','#633f2b']],r:[['#4c4f5e','#353745','#707486'],['#7b4a3c','#58332b','#a06a57'],['#58705c','#3d5143','#7d9780']],p:[[180,180,186],[166,166,174],[136,136,148]]},
  WE:{k:'gable',beam:true,w:[['#f3e7cb','#cdb891'],['#ead9b6','#bfa57a'],['#f0d9c4','#c4a288']],r:[['#a84a38','#7c342c','#cd6c52'],['#6d5148','#4c3834','#8f7064'],['#54617a','#3a4458','#7a89a4']],p:[[201,184,160],[190,171,148],[163,143,126]]},
  MD:{k:'hip',w:[['#fbf5e8','#d6c9b0'],['#f6e3c0','#cfb488'],['#f3d3b8','#caa07f']],r:[['#d0734a','#9e5135','#ec9a6c'],['#c4613f','#93452f','#e08862']],p:[[222,212,194],[210,198,178],[180,166,146]]},
  AM:{k:'flat2',w:[['#e0a06a','#b0744a'],['#e8c25e','#b9943f'],['#6fb3ad','#4b857f'],['#d9806a','#a75848'],['#efe2ca','#c2b194']],r:[['#b5573c','#85402f','#d87e5c'],['#8a5a42','#623e30','#ac7a5e'],['#a9743f','#7b522d','#cb9760']],p:[[206,172,140],[192,156,126],[160,126,102]]},
  OC:{k:'steep',w:[['#d8bd8a','#a88d5e'],['#efe6d0','#c1b596'],['#b98a5a','#89643f']],r:[['#8f7a45','#67572f','#b39e64'],['#a9713c','#7c4f29','#cb9355'],['#6f7f55','#4e5b3b','#94a577']],p:[[212,192,150],[198,176,134],[168,146,108]]}};
const SNOWROOF=['#e4edf3','#b3c3d2','#ffffff'],INK='#2b1f3d';
const boxer=g=>(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h))};
/* a roof of height rh with its lower left corner row at y+rh-1 */
const roofOn=(f,x,y,w,rh,k,r)=>{const straw=k==='thatch'||k==='steep';
  if(k==='flat'||k==='flat2'||k==='domed'){const b=y+rh-7;if(k==='domed'){const R=min(9,w*.3|0),cx=x+w/2;for(let i=0;i<=R;i++){const h=round(sqrt(R*R-(R-i)*(R-i)));f(cx-h-1,b-R+i,h*2+2,1,INK);if(i)f(cx-h,b-R+i,h*2,1,i<3?r[2]:i>R-3?r[1]:r[0])}f(cx-1,b-R-3,2,4,INK)}
    f(x,b,w,7,INK);f(x+1,b+1,w-2,4,r[2]);f(x+1,b+4,w-2,2,r[1]);if(k==='flat')for(let i=1;i<w-3;i+=5)f(x+i,b-2,3,3,INK),f(x+i+1,b-1,1,2,r[2]);else if(k==='flat2'){f(x+w/2-6,b-3,12,4,INK);f(x+w/2-5,b-2,10,3,r[0])}return}
  for(let i=0;i<rh;i++){const u=(rh-1-i)/max(1,rh-1);let q=k==='gable'?(rh-1-i)*.45:k==='hip'?(rh-1-i)*.95:k==='tall'?(rh-1-i)*.58:k==='steep'?u*w*.4:k==='curve'?u**1.8*w*.36+(i>rh-3?0:1.5):(1-sqrt(max(0,1-u*u)))*w*.44;q=max(0,round(q));f(x+q,y+i,w-q*2,1,INK);if(i&&i<rh-1){const c=straw?null:k==='curve'?r[0]:i%3===2?r[1]:i<rh*.35?r[2]:r[0];if(c)f(x+q+1,y+i,w-q*2-2,1,c);else for(let s=q+1;s<w-q-1;s++)f(x+s,y+i,1,1,(s*7+i*3)%5<2?r[1]:(s*3+i)%4<2?r[2]:r[0]);if(k==='curve')for(let s=q+2;s<w-q-1;s+=3)f(x+s,y+i,1,1,i<rh*.4?r[2]:r[1])}}
  if(k==='curve'){f(x-1,y+rh-4,2,3,INK);f(x+w-1,y+rh-4,2,3,INK);f(x+w*.36,y-1,w*.28,2,INK)}if(k==='thatch')for(let s=1;s<w-1;s+=2)f(x+s,y+rh,1,1+(s*5%3>1?1:0),r[1])};
const ROOFH={steep:15,curve:11,domed:7,flat:7,thatch:15,tall:17,gable:12,hip:9,flat2:7};
/* Houses are seen partly from above, as in Wake Me There (the owner's sketch): mostly roof, with a short front wall and a door.
   Light comes from the left: left slopes are lit, right ones dark, and eaves, chimneys and roof windows cast a shadow (SHD).
   topRoof draws a roof w wide and d deep whose back left corner is x, y. v picks a variant, so a street is never one house over and over.
   shapes: long (ridge from side to side), front (ridge from back to front, with a gable), hip (four slopes), round (thatch), terrace (flat, lived on) */
const SHD='rgba(35,28,58,.34)',SHD2='rgba(35,28,58,.2)',tint=(c,k)=>'#'+[1,3,5].map(i=>clamp(round(parseInt(c.slice(i,i+2),16)*k),0,255).toString(16).padStart(2,'0')).join('');
const ROOFV={gable:['long','front','long'],tall:['front','long','front'],hip:['hip','hip','long'],curve:['hip','hip','long'],steep:['long','front','hip'],thatch:['round','round','hip'],flat:['terrace','terrace','terrace'],flat2:['terrace','front','hip'],domed:['dome','terrace','dome']},ROOFD={gable:21,tall:22,hip:20,curve:21,steep:22,thatch:23,flat:19,flat2:20,domed:20};
const roofShape=(k,v)=>ROOFV[k][v%3];
const topRoof=(f,x,y,w,d,k,r,v,wall)=>{const sh=roofShape(k,v),straw=k==='thatch'||k==='steep',px=(a,b,c)=>f(x+a,y+b,1,1,c),dk=tint(r[1],.8);
  // surface of a slope, t: 1 lit, 0 middle, -1 dark. Tiles in rows, tiles in columns, or straw
  const skin=(a,b,t)=>{const m=t>0?r[2]:t<0?r[1]:r[0],q=t>0?r[0]:t<0?dk:r[1];if(straw)return(a*7+b*5+(a*b)%3)%7<2?q:(a*3+b)%11<1?(t<0?r[0]:r[2]):m;if(k==='curve'||k==='hip')return a%3===0?q:m;return b%3===2&&(a+(b/3|0)*2)%5?q:m};
  if(sh==='round'){const rx=w/2,ry=d/2,in_=(a,b)=>{const u=(a+.5-rx)/rx,z=(b+.5-ry)/ry;return u*u+z*z<=1};
    for(let b=0;b<d;b++)for(let a=0;a<w;a++){if(!in_(a,b))continue;if(!in_(a-1,b)||!in_(a+1,b)||!in_(a,b-1)||!in_(a,b+1)){px(a,b,INK);continue}
      // straw in three layers around the tip, each with a dark lower edge
      const u=(a+.5-rx)/rx,z=(b+.5-ry*.78)/(z0=>z0<0?ry*.78:ry*1.22)(b+.5-ry*.78),e=hypot(u,z),ring=e*3%1,lay=floor(e*3),l=-u*.75-z*.55,st=(floor((atan2(z,u)+lay*.35)*7)&1)*.16;px(a,b,e<.13?r[2]:ring>.8&&e<.9?(l>.1?r[1]:dk):l+st>.42?r[2]:l+st<-.3?(l<-.62?dk:r[1]):r[0])}
    const cy=round(ry*.78);f(x+rx-2,y+cy-3,4,1,INK);f(x+rx-1,y+cy-4,2,1,INK);f(x+rx-1,y+cy-3,1,1,r[2]);px(rx-3,cy-2,dk);px(rx-2,cy-2,r[2]);px(rx-1,cy-2,r[2]);px(rx,cy-2,r[0]);px(rx+1,cy-2,dk);px(rx+2,cy-1,dk);return}
  f(x,y,w,d,INK);
  if(sh==='terrace'||sh==='dome'){f(x+1,y+1,w-2,d-2,r[2]);f(x+3,y+3,w-6,d-6,INK);f(x+3,y+4,w-6,d-7,wall[0]);for(let a=6;a<w-4;a+=4)for(let b=8;b<d-4;b+=4)px(a+(b>>2&1)*2,b,wall[1]);f(x+3,y+4,w-6,2,SHD2);f(x+3,y+4,3,d-7,SHD2);f(x+w-3,y+1,2,d-2,r[0]);f(x+1,y+d-3,w-2,2,r[0]);f(x+1,y+d-2,w-2,1,r[1]);
    if(k==='flat')for(let a=1;a<w-3;a+=5){f(x+a,y-2,3,3,INK);px(a+1,-1,r[2])}
    if(sh==='dome'){const R=min(8,floor(d*.4)),cx=w>>1,cy=(d>>1)+1;for(let b=-1;b<=R*.45+2;b++){const h=round((R+1)*sqrt(max(0,1-((b-1)/(R*.55+1))**2)));if(h>0)f(x+cx-h+3,y+cy+b+1,h*2,1,SHD2)}for(let b=-R;b<=R*.45;b++){const u=b<0?b/(R+.3):b/(R*.5),h=round(R*sqrt(max(0,1-u*u)));if(h<1)continue;f(x+cx-h-1,y+cy+b,h*2+2,1,INK);for(let a=-h;a<h;a++){const l=-a*.09-b*.07;px(cx+a,cy+b,l>.4?r[2]:l<-.6?dk:l<-.3?r[1]:r[0])}}f(x+cx-1,y+cy-R-3,2,4,INK);px(cx-1,cy-R-3,'#ffd25e');return}
    const s=v*5+(w>>1)&3;if(s<2||w>40){const a=s?w-16:5;f(x+a+10,y+5,3,7,SHD);f(x+a,y+2,10,9,INK);f(x+a+1,y+3,8,3,r[2]);f(x+a+1,y+6,8,4,wall[0]);f(x+a+3,y+6,4,4,'#5b3a2a')}
    if(s!==1){const a=w-14,c=['#c4553f','#3f7fb5','#7a5aa0'][v%3];f(x+a+1,y+d-10,8,5,SHD2);f(x+a,y+d-11,8,5,c);for(let q=0;q<8;q+=2)px(a+q,d-9,'#ffd25e')}else{f(x+6,y+d-6,6,2,SHD2);f(x+5,y+d-9,4,4,INK);f(x+6,y+d-8,2,2,'#5aa24a');f(x+11,y+d-8,3,3,INK);px(12,d-7,'#e0563f')}return}
  if(sh==='long'){const g=round(d*(k==='tall'?.32:.38));for(let b=1;b<d-1;b++)for(let a=1;a<w-1;a++)px(a,b,b===g?dk:b===g-1?r[2]:b===d-2?dk:skin(a,b,b<g?1:0));f(x+1,y+g+1,w-2,1,SHD2);f(x+w-3,y+1,2,d-2,SHD2);
    if(k==='steep')for(const a of[1,w-4]){f(x+a,y+g-4,1,3,INK);f(x+a+2,y+g-4,1,3,INK);f(x+a,y+g-1,3,2,INK)}return}
  if(sh==='front'){const m=w>>1,h=round(w*(k==='tall'?.34:.28)),hw=m-3;for(let b=1;b<d-1;b++)for(let a=1;a<w-1;a++)px(a,b,a===m?dk:a===m-1?r[2]:skin(b,a<m?m-a:a-m,a<m?1:-1));
    // the gable: the front wall runs up to a point under the two slopes, which throw a shadow on it
    for(let i=0;i<=h;i++){const q=round(i*hw/h),b=d-h-1+i;f(x+m-q-2,y+b,q*2+4,1,INK);if(i>1){f(x+m-q,y+b,q*2,1,wall[0]);f(x+m-q,y+b,min(3,q),1,wall[1]);f(x+m+q-min(3,q),y+b,min(3,q),1,wall[1])}}
    f(x+m-2,y+d-6,4,5,INK);f(x+m-1,y+d-5,2,3,'#ffe08a');px(m-1,d-5,'#fff6d0');if(k==='steep'){f(x+m-3,y-3,1,3,INK);f(x+m+2,y-3,1,3,INK);f(x+m-2,y-1,4,1,INK)}return}
  const g=d*.42,mm=min(w*.32,k==='curve'?w*.22:d*.6);for(let b=1;b<d-1;b++)for(let a=1;a<w-1;a++){const s=[b/g,(d-1-b)/(d-1-g),a/mm,(w-1-a)/mm],z=min(...s),i=s.indexOf(z),t=s.filter(q=>q<z+.09).length>1||z>.93;px(a,b,b===d-2?dk:t?(a<w/2?r[2]:r[1]):i===0?skin(a,b,1):i===1?skin(a,b,0):i===2?(b%3?r[0]:r[2]):b%3?r[1]:dk)}
  const c0=round(mm),c1=round(w-mm);f(x+c0-1,y+round(g)-1,c1-c0+2,3,INK);f(x+c0,y+round(g),c1-c0,1,r[2]);f(x+c0,y+round(g)+2,c1-c0,1,SHD);
  if(k==='curve'){for(const a of[-1,w-1]){f(x+a,y+d-4,2,3,INK);f(x+a,y-1,2,3,INK)}f(x+c0-2,y+round(g)-3,2,4,INK);f(x+c1,y+round(g)-3,2,4,INK)}};
/* a house: w wide, fl floors, v variant. o: {smoke chimney, shop awning} */
const bHouse=(S,w,fl,wi,ri,snow,o={},v=0)=>{const wall=S.w[wi%S.w.length],roof=snow?SNOWROOF:S.r[ri%S.r.length],sh=roofShape(S.k,v),rd=sh==='round',d=ROOFD[S.k]-(fl-1)+(w>40?7:0),top=o.smoke?5:3,bh=15+(fl-1)*5+(rd?2:0)+(o.shop?3:0),lap=rd?7:1,y=top+d-lap,h=y+bh,[c,g]=cv(w+2,h),f=boxer(g),in_=rd?4:1,x0=1+in_,ww=w-in_*2,mid=1+(w>>1),yw=y+lap;
  f(x0,y-2,ww,bh+2,INK);f(x0+1,y-1,ww-2,bh,wall[0]);f(x0+1,h-3,ww-2,2,wall[1]);f(x0+ww-3,y-1,2,bh,wall[1]);
  const cols=[];for(let q=x0+3;q<x0+ww-7;q+=8)cols.push(q);if(!cols.length)cols.push(x0+3);const sl=floor((x0+ww-3-(cols[cols.length-1]+5))/2);
  // timber frame: posts at the corners and between windows, a beam between floors
  if(S.beam){const T='#7b5140';for(let q=1;q<fl;q++)f(x0+1,yw+q*6+1,ww-2,1,T);for(const q of[x0+1,x0+ww-2,...cols.slice(0,-1).map(a=>a+sl+6)])if(fl>1||abs(q-mid)>5)f(q,y,1,(fl>1&&abs(q-mid)<6?bh-9:bh-1),T)}
  for(let q=0;q<fl;q++)for(const a of cols){const X0=a+sl,Y0=yw+2+q*6+(o.shop?4:0);if(o.shop&&(Y0<yw+6||Y0+5>h-6&&a===cols[0])||Y0+5>h-13&&X0+5>mid-6&&X0<mid+5||Y0+5>h-1||rd&&w<28)continue;f(X0,Y0,5,5,INK);f(X0+1,Y0+1,3,3,'#ffe08a');f(X0+1,Y0+1,1,1,'#fff6d0')}
  f(mid-5,h-13,9,13,INK);f(mid-4,h-12,7,12,'#8a5236');f(mid-4,h-12,3,12,'#a9713c');f(mid-4,h-12,7,1,'#6b3f2c');f(mid+1,h-6,1,2,'#ffd25e');
  // the roof's shadow on the wall
  if(rd){const rx=(w+2)/2,ry=d/2;for(let a=x0+1;a<x0+ww-1;a++){const u=(a+.5-rx)/rx,b=top+ry+ry*sqrt(max(0,1-u*u));f(a,floor(b)-1,1,4,SHD)}}else if(sh==='front'){f(x0+1,yw,2,1,SHD);f(x0+ww-3,yw,2,1,SHD)}else f(x0+1,yw,ww-2,2,SHD);
  topRoof(f,S.k==='curve'?1:0,top,S.k==='curve'?w:w+2,d,S.k,roof,v,wall);
  // two and three floors have a window in the roof
  if(fl>1&&sh==='long'&&S.k!=='curve')for(const a of w>40?[.25,.5,.75]:[.5]){const q=1+round(w*a)-4,b=top+round(d*.5);f(q+8,b+2,3,7,SHD);f(q+1,b+8,8,1,SHD);f(q,b,8,8,INK);f(q+1,b+1,6,2,roof[2]);f(q+1,b+3,6,4,wall[0]);f(q+2,b+4,4,2,'#ffe08a')}
  if(o.smoke){const a=w-10,u=rd?a-4:a;f(u+6,3,4,top+5,SHD);f(u,0,6,top+6,INK);f(u+1,1,4,2,'#b3a29b');f(u+2,1,2,1,'#3a2f38');f(u+1,3,4,top+2,'#8f7d78');f(u+3,3,2,top+2,'#75656a')}
  if(o.shop){for(let i=0;i<ww-2;i+=4){const q=(i>>2)%2?'#fff6e0':o.shop,n=min(4,ww-2-i);f(x0+1+i,yw,n,4,q);f(x0+1+i,yw,n,1,SHD2);f(x0+1+i,yw+4,min(3,n),1,q)}f(x0,yw-1,ww,1,INK);f(x0+1,yw+5,ww-2,1,SHD);f(x0+2,h-5,6,4,INK);f(x0+3,h-4,4,2,'#c98f52');f(x0+3,h-5,1,1,'#ffd25e');f(x0+5,h-5,1,1,'#e06a5a')}
  return c};
const HMEMO=new Map(),cityHouse=(reg,w,fl,wi,ri,snow,o)=>{/* a split region has its own homes (vernacular.js) */const V=VN[reg];if(V){const k=[reg,w,fl,wi%V.w.length,ri%V.r.length,snow?1:0,o?.smoke?1:0,o?.shop||''].join();let s=HMEMO.get(k);if(!s&&vnWant){vnWant.push([k,[reg,w,fl,wi%V.w.length,ri%V.r.length,snow,o||{}]]);return vnBlank}if(!s)HMEMO.set(k,s=vnHouse(reg,w,fl,wi%V.w.length,ri%V.r.length,snow,o||{}));return s}const S=STYLES[reg],v=fl>1&&S.k==='thatch'?2:(wi*2+ri+(w>>1))%3,k=[reg,w,fl,wi%S.w.length,ri%S.r.length,snow?1:0,o?.smoke?1:0,o?.shop||'',v].join();let s=HMEMO.get(k);if(!s)HMEMO.set(k,s=bHouse(S,w,fl,wi,ri,snow,o||{},v));return s};
/* the great hall of each region, a landmark at the head of the square */
const HALLS={},greatHall=(reg,snow)=>HALLS[reg+(snow?1:0)]??=(()=>{const S=STYLES[reg],W=74,Hh=88,[c,g]=cv(W,Hh),f=boxer(g),wa=S.w[0],r=snow?SNOWROOF:S.r[reg==='ME'?1:0],m=W/2;
  const body=(w,h,y)=>{f(m-w/2,y,w,h,INK);f(m-w/2+1,y+1,w-2,h-2,wa[0]);f(m+w/2-6,y+1,5,h-2,wa[1])},win=(x,y,h=7)=>{f(x-2,y,5,h,INK);f(x-1,y+1,3,h-2,'#ffe08a')},steps=()=>{f(m-13,Hh-5,26,5,INK);f(m-12,Hh-4,24,1,'#e6dccb');f(m-12,Hh-2,24,1,'#cdbfa8')},door=()=>{f(m-6,Hh-19,12,15,INK);f(m-5,Hh-18,10,14,'#8a5236');f(m,Hh-18,1,14,INK);f(m-2,Hh-12,1,2,'#ffd25e');f(m+2,Hh-12,1,2,'#ffd25e')},flag=(x,y)=>{f(x,y,1,12,INK);f(x+1,y,7,5,INK);f(x+1,y+1,6,3,'#ff7a59')};
  if(reg==='EA'||reg==='SE'||reg==='OC'){const k=S.k,t=reg==='OC'?1:3;body(56,22,Hh-24);for(let i=0;i<3;i++)win(m-22+i*7,Hh-18),win(m+8+i*7,Hh-18);let y=Hh-24;for(let i=0;i<t;i++){const w=68-i*18,rh=reg==='OC'?34:k==='curve'?11:15;roofOn(f,m-w/2,y-rh+3,w,rh,k,r);y-=rh-3;if(i<t-1){body(w-26,8,y-7);y-=7}}f(m-1,y-8,2,9,INK);f(m-1,y-9,2,2,'#ffd25e')}
  else if(reg==='SA'||reg==='ME'){body(60,34,Hh-36);const dome=(x,y,R)=>{for(let i=0;i<=R*1.15;i++){const u=1-i/(R*1.15),h=round(R*sqrt(max(0,1-u*u)));f(x-h-1,y-R*1.15+i,h*2+2,1,INK);if(i>0)f(x-h,y-R*1.15+i,h*2,1,u>.6?r[2]:u<.2?r[1]:r[0])}f(x-1,y-R*1.15-6,2,7,INK);f(x-1,y-R*1.15-7,2,2,'#ffd25e')};dome(m,Hh-36,17);for(const s of[-1,1]){f(m+s*31-4,Hh-58,8,56,INK);f(m+s*31-3,Hh-57,6,54,wa[0]);f(m+s*31+1,Hh-57,2,54,wa[1]);f(m+s*31-5,Hh-46,10,2,INK);dome(m+s*31,Hh-57,5)}for(const x of[-22,-14,14,22])win(m+x,Hh-28,12);f(m-30,Hh-37,60,3,INK);f(m-29,Hh-36,58,1,r[2])}
  else if(reg==='AF'){for(const[x,w,h]of[[-24,18,34],[24,18,34],[0,34,44]]){f(m+x-w/2,Hh-h,w,h-2,INK);f(m+x-w/2+1,Hh-h+1,w-2,h-4,wa[0]);f(m+x+w/2-5,Hh-h+1,4,h-4,wa[1]);for(let i=4;i<w-3;i+=5)f(m+x-w/2+i,Hh-h-5,3,6,INK),f(m+x-w/2+i+1,Hh-h-4,1,5,wa[0]);for(let y=8;y<h-14;y+=9)for(let i=2;i<w-2;i+=6)f(m+x-w/2+i,Hh-h+y,3,2,'#5b3a2a')}win(m-24,Hh-20);win(m+24,Hh-20);roofOn(f,m-19,Hh-64,38,22,'thatch',r)}
  else if(reg==='NE'){body(58,28,Hh-30);roofOn(f,m-31,Hh-44,62,16,'tall',r);for(const[x,h,R]of[[-20,50,6],[20,50,6],[0,62,8]]){f(m+x-R+1,Hh-h,R*2-2,h-28,INK);f(m+x-R+2,Hh-h+1,R*2-4,h-29,S.w[3][0]);const col=[['#3f8f7a','#2b6b5c','#6fc0a4'],['#d8a548','#a87b32','#f0cc7a'],['#4f79ad','#385a86','#7ba3d1']][x<0?0:x>0?1:2];for(let i=0;i<R*2;i++){const u=i/(R*2),q=round(R*(u<.35?u*1.5:1-abs(u-.68)*1.1)+.6);f(m+x-q-1,Hh-h-R*2+i,q*2+2,1,INK);if(q>0)f(m+x-q,Hh-h-R*2+i,q*2,1,(i>>1)%2?col[0]:u<.5?col[2]:col[1])}f(m+x-1,Hh-h-R*2-5,2,6,INK);win(m+x,Hh-h+5)}for(const x of[-22,-13,13,22])win(m+x,Hh-22,9)}
  else if(reg==='WE'){body(58,30,Hh-32);f(m-28,Hh-22,56,1,'#6b4433');for(let x=-26;x<=26;x+=9)f(m+x,Hh-31,1,28,'#6b4433');roofOn(f,m-31,Hh-50,62,20,'gable',r);f(m-9,Hh-66,18,38,INK);f(m-8,Hh-65,16,36,wa[0]);f(m+4,Hh-65,4,36,wa[1]);roofOn(f,m-11,Hh-86,22,22,'tall',r);f(m-5,Hh-60,10,10,INK);f(m-4,Hh-59,8,8,'#fff6d0');f(m,Hh-58,1,4,INK);f(m,Hh-55,3,1,INK);for(const x of[-21,-12,13,22])win(m+x,Hh-29),win(m+x,Hh-17)}
  else if(reg==='MD'){f(m-32,Hh-38,64,36,INK);f(m-31,Hh-37,62,34,wa[1]);for(let x=-28;x<=24;x+=10){if(x===-8||x===2)continue;f(m+x-1,Hh-37,6,34,INK);f(m+x,Hh-36,4,32,'#fffaf0');f(m+x+3,Hh-36,1,32,wa[1]);f(m+x-2,Hh-38,8,3,INK);f(m+x-2,Hh-6,8,3,INK)}f(m-35,Hh-44,70,7,INK);f(m-34,Hh-43,68,4,wa[0]);for(let i=0;i<14;i++){f(m-34+i*2.4,Hh-45-i,68-i*4.8,1,INK);if(i<13)f(m-32+i*2.4,Hh-45-i,64-i*4.8,1,i<2?r[0]:wa[0])}f(m-3,Hh-53,6,5,INK);f(m-2,Hh-52,4,3,'#ffd25e')}
  else{for(const[w,h,y]of[[70,14,Hh-16],[58,14,Hh-29],[46,14,Hh-42]]){body(w,h,y);for(let x=4;x<w-6;x+=8)f(m-w/2+x,y+4,4,4,wa[1])}body(32,22,Hh-62);roofOn(f,m-19,Hh-72,38,12,'flat',S.r[0]);win(m-9,Hh-56,9);win(m+9,Hh-56,9);f(m-8,Hh-42,16,40,INK);for(let i=0;i<19;i++)f(m-7,Hh-41+i*2,14,1,i%2?'#e6dccb':'#cdbfa8');flag(m-1,Hh-86);return c}
  door();steps();if(reg==='WE'||reg==='MD'||reg==='AF'){flag(m-30,Hh-60)}return c})();
/* street furniture */
const CITYART=(()=>{const mk=(w,h,d)=>{const[c,g]=cv(w,h);d(boxer(g),g);return c},A={};
  A.stall=['#e0563f','#3f7fb5','#4f9a57','#e0a53a','#8a5fb5'].map(q=>mk(26,24,f=>{f(1,10,2,13,INK);f(23,10,2,13,INK);f(2,14,22,9,INK);f(3,15,20,3,'#c98f52');f(3,18,20,4,'#9a6a3a');for(let i=0;i<5;i++)f(4+i*4,12,3,3,['#e0563f','#ffd25e','#7bbf57','#f0a04a','#c2527a'][i]);f(0,2,26,9,INK);for(let i=0;i<6;i++)f(1+i*4,3,4,6,i%2?'#fff6e0':q);for(let i=0;i<6;i++)f(1+i*4,9,3,1,i%2?'#d9cdb4':q)}));
  A.fountain=mk(44,34,f=>{const el=(y,rx,ry,c)=>{for(let i=-ry;i<=ry;i++){const h=round(rx*sqrt(1-(i/ry)**2));f(22-h,y+i,h*2,1,c)}};el(24,21,9,INK);el(23,20,8,'#c8c2bd');el(23,17,6,'#5cc0bd');el(23,11,4,'#8fe0da');f(19,8,6,16,INK);f(20,9,4,14,'#c8c2bd');el(10,8,3,INK);el(9,7,2,'#8fe0da');f(21,1,2,8,'#d8fbf7');f(17,5,1,4,'#d8fbf7');f(26,5,1,4,'#d8fbf7')});
  A.statue=mk(22,40,f=>{f(1,28,20,12,INK);f(2,29,18,10,'#a19aa1');f(2,35,18,4,'#8f8794');f(7,31,8,3,'#ffd25e');f(6,8,10,21,INK);f(7,14,8,14,'#7fa595');f(12,14,3,14,'#5f8576');f(8,6,6,7,INK);f(9,7,4,5,'#8fb5a5');f(15,3,2,18,INK);f(15,1,2,3,'#c9fbff');f(4,15,3,9,INK)});
  A.crates=mk(26,20,f=>{const b=(x,y,s)=>{f(x,y,s,s,INK);f(x+1,y+1,s-2,s-2,'#c98f52');f(x+1,y+s-4,s-2,2,'#9a6a3a');f(x+(s>>1),y+1,1,s-2,'#9a6a3a')};b(0,8,12);b(13,8,12);b(7,0,10)});
  A.barrels=mk(20,14,f=>{for(const x of[0,10]){f(x+1,0,8,14,INK);f(x,2,10,10,INK);f(x+1,2,8,10,'#a9713c');f(x+1,4,8,1,'#5f5969');f(x+1,9,8,1,'#5f5969');f(x+3,1,2,11,'#c98f52')}});
  A.bench=mk(18,9,f=>{f(0,0,18,5,INK);f(1,1,16,1,'#c98f52');f(1,3,16,1,'#9a6a3a');f(2,5,2,4,INK);f(14,5,2,4,INK)});
  A.hedge=mk(24,12,f=>{f(0,1,24,11,INK);f(1,2,22,5,'#5aa04f');f(1,7,22,4,'#3a7a44');for(let i=2;i<22;i+=5)f(i,3+(i%2),2,1,'#86c25a');f(6,5,1,1,'#ff8fa3');f(16,4,1,1,'#fff3d6')});
  A.anvil=mk(16,12,f=>{f(0,1,16,5,INK);f(1,2,14,2,'#8f8794');f(1,4,14,1,'#6d6577');f(5,5,6,4,INK);f(3,9,10,3,INK);f(4,10,8,1,'#7b4b3a')});
  A.scope=mk(18,22,f=>{for(let i=0;i<12;i++)f(2+i,12-i*.8,5,4,INK);for(let i=1;i<11;i++)f(3+i,13-i*.8,3,2,'#d8a548');f(8,13,2,9,INK);f(4,18,2,4,INK);f(12,18,2,4,INK)});
  A.lantern=mk(12,20,f=>{f(1,3,10,3,INK);f(2,6,8,6,INK);f(3,7,6,4,'#ffe08a');f(4,12,4,6,INK);f(5,12,2,5,'#a19aa1');f(2,17,8,3,INK);f(4,0,4,3,INK);f(2,4,8,1,'#a19aa1')});
  A.crane=mk(40,52,f=>{f(8,46,16,6,INK);f(9,47,14,3,'#7b4b3a');f(13,10,6,38,INK);f(14,11,4,36,'#a9713c');for(let i=0;i<9;i++)f(14,13+i*4,4,1,'#7b4b3a');f(4,8,34,4,INK);f(5,9,32,2,'#a9713c');for(let i=0;i<8;i++){f(19+i,17-i,2,2,INK)}f(34,12,1,16,INK);f(30,28,9,8,INK);f(31,29,7,6,'#c98f52')});
  A.light=mk(28,72,f=>{for(let y=18;y<70;y++){const h=6+round((y-18)*.09);f(14-h-1,y,h*2+2,1,INK);f(14-h,y,h*2,1,((y-18)/9|0)%2?'#e0563f':'#fff6e0');f(14+h-3,y,3,1,((y-18)/9|0)%2?'#b53f30':'#d9cdb4')}f(5,8,18,11,INK);f(7,9,14,8,'#ffe08a');f(9,10,4,5,'#fffbe0');f(6,3,16,6,INK);f(8,4,12,4,'#c4553f');f(13,0,2,4,INK);f(11,60,6,10,INK);f(12,61,4,9,'#8a5236');f(3,69,22,3,INK)});
  A.mill=mk(58,66,(f,g)=>{for(let y=24;y<64;y++){const h=9+round((y-24)*.13);f(29-h-1,y,h*2+2,1,INK);f(29-h,y,h*2,1,'#efe2ca');f(29+h-4,y,4,1,'#c9b390')}for(let i=0;i<10;i++)f(29-1-i,14+i,i*2+2,1,INK),i>1&&f(29-i+1,14+i,i*2-2,1,'#9c3b35');f(25,54,8,10,INK);f(26,55,6,9,'#8a5236');f(26,36,6,7,INK);f(27,37,4,5,'#ffe08a');for(let a=0;a<4;a++){const q=a*Math.PI/2+.5;for(const[w,c]of[[7,INK],[5,'#fff6e0']])for(let i=6;i<26-(w<6?1:0);i++)f(29+cos(q)*i-w/2+(-sin(q))*3,24+sin(q)*i-w/2+cos(q)*3,w,w,c);for(let i=0;i<26;i++)f(29+cos(q)*i-1,24+sin(q)*i-1,2,2,'#7b4b3a')}f(26,21,6,6,INK);f(27,22,4,4,'#ffd25e')});
  A.wall=mk(16,26,f=>{f(0,3,16,23,INK);for(let i=0;i<16;i+=6)f(i,0,4,5,INK),f(i+1,1,2,4,'#c8c2bd');f(0,4,16,4,'#c8c2bd');f(0,8,16,1,INK);f(0,9,16,16,'#8f8794');for(let y=9;y<25;y+=4)for(let x=(y>>2)%2*4;x<16;x+=8)f(x,y,1,4,'#6d6577');for(let y=12;y<25;y+=4)f(0,y,16,1,'#6d6577')});
  A.tower=mk(28,46,f=>{f(1,6,26,40,INK);f(2,8,24,37,'#a19aa1');f(18,8,8,37,'#7d7684');for(let y=14;y<44;y+=5)for(let x=2+(y%2)*4;x<26;x+=9)f(x,y,5,1,'#6d6577');for(let i=0;i<5;i++)f(i*6,0,5,8,INK),f(i*6+1,1,3,6,'#c8c2bd');f(0,7,28,3,INK);f(1,8,26,1,'#c8c2bd');f(12,20,4,8,INK);f(13,21,2,6,'#ffe08a')});
  A.banner=['#c4553f','#3f6fa8','#7a5aa0','#4f8a5a'].map(q=>mk(12,30,f=>{f(5,0,2,30,INK);f(0,2,12,16,INK);f(1,3,10,12,q);f(4,6,4,4,'#ffd25e');f(1,15,3,2,q);f(8,15,3,2,q)}));
  return A})();
const QUARTERS={market:'Market quarter',craft:'Craft quarter',scholar:'Scholars’ quarter',garden:'Garden quarter',temple:'Temple quarter',rest:'Travellers’ quarter',harbour:'Harbour',old:'Old town',farm:'Farmlands'};
const isBig=t=>t.size>=5;
/* the plan of a large city, in offsets from its middle */
const planMemo=new Map(),cityPlan=t=>{let p=planMemo.get(t.i);if(p)return p;const h=k=>H(t.i,k,1201),R1=clamp(t.rad*.3,235,520),R2=t.rad*.7,ty=['market','craft','scholar','garden','temple','rest'];for(let i=5;i>0;i--){const j=floor(h(i)*(i+1));[ty[i],ty[j]]=[ty[j],ty[i]]}
  const rot=h(20)*.4,rc=(R1+58+R2)/2,b=biomeAt(t.x,t.y);p={R1,R2,rot,ty,reg:loreRegion(t),snow:b===3||b===7,farm:!(b===3||b===4||b===7),cs:ty.map((k,i)=>{const a=(i+.5)/6*TAU+rot;return{k,u:round(cos(a)*rc),v:round(sin(a)*rc/1.12)}})};if(planMemo.size>40)planMemo.clear();planMemo.set(t.i,p);return p};
/* 1 great square, 2 avenue, 3 street, 4 garden, 5 foot of the wall, 6 paved yard, 7 quarter square, 8 field, 9 farm lane, 10 rock footpath */
const bigPart=(t,q,x,y)=>{const u=x-t.x,v=y-t.y;if(hypot(u,v*1.2)<t.core)return 1;if(q>=1)return 0;const p=cityPlan(t),r=hypot(u,v*1.12);if(abs(u)<17||abs(v)<15)return 2;
  if(r>p.R1){if(r<p.R1+12)return 5;if(r<p.R1+56)return 2;if(r<p.R2){for(const c of p.cs)if(hypot(u-c.u,(v-c.v)*1.2)<50)return 7;if(abs(abs(u)-abs(v)*1.12)<18)return 2}else if(r<p.R2+26)return 2;
    else if(p.farm){const a=mod(u,BX*2),b=mod(v,BY*2);return a<8||a>BX*2-8||b<7||b>BY*2-7?9:H(floor(u/BX/2),floor(v/BY/2),1210+t.i)<.62?8:4}}
  const s=rxBend(t,u,v),z=rxStreet(t,s[0],s[1]);return r<p.R1&&(z===4||z===10&&hypot(u,v*1.2)<t.core+70)?6:z};
/* ground colour for a part of any town, or null for the land itself */
const cityGround=(t,z,x,y,r)=>{const c=cityGround0(t,z,x,y,r);return c&&(z===5||z===6||z===2||z===3)&&dpShade(t,x,y)?[c[0]*.68,c[1]*.66,c[2]*.74]:c};
const cityGround0=(t,z,x,y,r)=>{if(z===4||!z)return null;if(hmIs(t)&&z!==11)return hmGround(t,mdPlan(t),z,x,y,r);const P=STYLES[isBig(t)?cityPlan(t).reg:loreRegion(t)].p,brick=()=>!(y&3)||!((x+(y>>2&1)*4)&7)?P[2]:(((x+(y>>2&1)*4)>>3)+(y>>2)&1)?P[0]:P[1];
  if(z===1||z===2)return brick();if(z===3){if(t.size===3)return fdDirt(x,y,r);const row=floor(y/5),o=mod(x+(row&1)*3,7);if(!mod(y,5)||!o)return P[1].map(k=>k-13);const k=H(floor((x+(row&1)*3)/7),row,45);return k<.3?P[0]:k<.75?P[1]:P[1].map(k=>k-6)}
  if(z===5)return PAVE[2];if(z===11)return PLANK[mod(y,5)<1?1:0];if(z===8){const f=fdAt(t,x,y);return f&&fdPix(f,x,y,r)}if(z===6)return(x>>3)+(y>>3)&1?P[0]:P[1].map(v=>v+5);if(z===7){const u=x-t.x,v=y-t.y,d=floor(hypot(u,v*1.2)/7)&1;for(const c of cityPlan(t).cs){const k=hypot(u-c.u,(v-c.v)*1.2);if(k<50)return k>46?P[2]:floor(k/8)&1?P[0]:P[1]}return d?P[0]:P[1]}
  if(!fdLane(t,x,y))return null;const a=mod(x-t.x+20,BX*2)-20,b=mod(y-t.y+20,BY*2)-20;return fdDirt(x,y,r,abs(a)<9&&abs(b)>12?a:abs(b)<8&&abs(a)>12?b:99)};
const waterNear=(x,y)=>shoreAt(x,y)<240||riverAt(x,y)<110;
/* the name of the part of a large city around a spot, for the screen */
const districtAt=(t,x,y)=>{if(mdPlanned(t))return mdPlan(t).name;if(!isBig(t))return'';const u=x-t.x,v=y-t.y,p=cityPlan(t),r=hypot(u,v*1.12);return QUARTERS[r<p.R1?'old':r>p.R2+26?'farm':waterNear(x,y)?'harbour':quarterOf(p,u,v)]};
const quarterOf=(p,u,v)=>p.ty[floor(mod((atan2(v*1.12,u)-p.rot)/TAU,1)*6)];
const bigProps=(t,x0,y0,x1,y1,out)=>{const p=cityPlan(t),{R1,R2,reg,snow}=p,A={...CITYART,stall:cuStalls(reg)},LAMP=cuLamp(reg),h=(k,a,b)=>H(t.i*131+a,b,k),inside=(x,y)=>x>=x0&&x<x1&&y>=y0&&y<y1;
  const dry=(x,y,w=14)=>height(x,y)>cfg.sea+.02&&height(x-w,y)>cfg.sea+.01&&height(x+w,y)>cfg.sea+.01&&!solidGround(x,y)&&!solidGround(x-12,y-8)&&!solidGround(x+12,y-8),partAt=(x,y)=>bigPart(t,.5,x,y);
  const add=(s,u,v,r,o={})=>{const x=round(t.x+u),y=round(t.y+v);if(inside(x,y)&&dry(x,y,min(14,s.width/2)))out.push({k:'town',x,y,s,r,dep:6,...o})},tree=(u,v,i,s)=>{const x=round(t.x+u),y=round(t.y+v);if(inside(x,y)&&dry(x,y,4)){const e=flTree(biomeAt(x,y),x,y);out.push({k:'tree',x,y,s:e.c,ph:u+v,r:5,t:e.t})}};
  // only where the whole footprint is a yard
  const build=(s,u,v,o={})=>{const x=t.x+u,y=t.y+v,w=s.width/2-1;if(!inside(round(x),round(y)))return false;for(const[a,b]of[[-w,-1],[w,-1],[-w,-11],[w,-11]]){const z=partAt(x+a,y+b);if(z!==4&&z!==6&&z!==8)return false}const n=out.length;add(s,u,v,w,{dep:11,win:1,...o});return out.length>n};
  if(t.x+90>x0&&t.x-90<x1&&t.y+90>y0&&t.y-100<y1){add(cuHeart(t),0,8,cuHeartR(t),{dep:reg==='WE'?6:18});add(greatHall(reg,snow),0,-t.core*.78,34,{dep:15,win:1});for(const s of[-1,1]){add(LAMP,s*(t.core-10),10,3,{dep:3,lamp:1});add(A.banner[t.i%4],s*44,-t.core*.62,3,{dep:3});}
    for(let i=0;i<12;i++){const a=i/12*TAU+.26,u=cos(a)*(t.core-14),v=sin(a)*(t.core-14)/1.2;if(abs(u)<24||abs(v)<24||v<-t.core*.5)continue;add(A.stall[floor(h(1230,i,0)*5)],u,v+8,11,{dep:7})}}
  // the wall and its gates
  dpWall(t,x0,y0,x1,y1,out);
  // trees and lamps along the boulevard
  for(const[R,st]of[[R1+21,54],[R1+50,54]]){const m=floor(TAU*R/st);for(let k=0;k<m;k++){const a=k/m*TAU,u=cos(a)*R,v=sin(a)*R/1.12;if(!inside(round(t.x+u),round(t.y+v))||abs(u)<30||abs(v)<28||R>R1+40&&abs(abs(u)-abs(v)*1.12)<30)continue;if(k%4===3)add(LAMP,u,v,3,{dep:3,lamp:1});else tree(u,v,0)}}
  // one feature on each quarter square
  for(const c of p.cs){if(t.x+c.u+70<x0||t.x+c.u-70>x1||t.y+c.v+70<y0||t.y+c.v-70>y1)continue;const M=(s,a,b,r,o)=>add(s,c.u+a,c.v+b,r,o);
    if(c.k==='market'){M(A.fountain,0,4,19,{dep:14});for(const[a,b,i]of[[-32,-10,0],[32,-10,1],[-28,24,2],[28,24,3]])M(A.stall[i],a,b,11,{dep:7})}
    else if(c.k==='craft'){M(A.statue,0,0,9,{dep:9});M(A.anvil,-24,8,7,{dep:5});M(A.crates,26,-6,11,{dep:7});M(A.barrels,24,18,8,{dep:5})}
    else if(c.k==='scholar'){M(A.scope,0,2,7);for(const[a,b]of[[-28,-12],[28,-12],[-28,18],[28,18]])M(A.bench,a,b,7,{dep:4})}
    else if(c.k==='garden'){M(A.fountain,0,4,19,{dep:14});for(const[a,b]of[[-30,-16],[30,-16],[-30,24],[30,24]])M(A.hedge,a,b,11,{dep:7})}
    else if(c.k==='temple'){M(SPR.pillar,0,0,6);for(const[a,b]of[[-26,-14],[26,-14],[-26,18],[26,18]])M(A.lantern,a,b,5,{dep:4,lamp:1})}
    else{M(WELL,0,2,6);M(SPR.bell,-26,6,5);M(A.hay,28,-6,10,{dep:7});M(SPR.sign,20,22,3,{dep:3})}
    for(const s of[-1,1])M(LAMP,s*42,4,3,{dep:3,lamp:1})}
  // the blocks
  for(let j=floor((y0-t.y-60)/BY);j<=floor((y1-t.y+60)/BY);j++)for(let i=floor((x0-t.x-60)/BX);i<=floor((x1-t.x+60)/BX);i++){const at0=rxUnbend(t,(i+.5)*BX,(j+.5)*BY),cu=at0[0],cv2=at0[1],cx=t.x+cu,cy=t.y+cv2,q=townQ(t,cx,cy);if(q>=1.02)continue;const own=townOf(cx,cy);if(own&&own.t.i!==t.i)continue;const r=hypot(cu,cv2*1.12),g=(k)=>h(1240+k,i,j),far=hypot(cu,cv2*1.2)<t.core+16;
    const hs=(a,b,w,fl,o)=>build(cityHouse(vnOf(t),w,fl,floor(g(a+40)*9),floor(h(1300,i>>1,j>>1)*9+(g(b+60)<.25?1:0)),snow,o),cu+a,cv2+b,o?.smoke?{smoke:1}:{}),tr=(a,b)=>{const z=partAt(cx+a,cy+b);if(z===4||z===6)tree(cu+a,cv2+b,g(a+b)<.6?0:1)},it=(s,a,b,rr,o)=>{const z=partAt(cx+a,cy+b);if(z===4||z===6||z===8)add(s,cu+a,cv2+b,rr,o)};
    if((i+j&1)===0&&r<R2){const l=rxUnbend(t,i*BX+15,j*BY+15),z=partAt(t.x+l[0],t.y+l[1]);if(z===4||z===6)add(LAMP,l[0],l[1],3,{dep:3,lamp:1})}
    if(far)continue;
    if(r<R1){if(g(1)<.08){it(WELL,0,4,6);for(const a of[-26,26])tr(a,-6),tr(a,26);continue}for(const a of[-27,0,27])for(const b of[-3,32])if(g(a+b+70)<.93)hs(a,b,24,g(a+b+80)<.35?3:2,b===32&&g(a+90)<.3?{shop:['#e0563f','#3f7fb5','#4f9a57'][floor(g(a)*3)]}:null);continue}
    if(r>R2+20){if((i&1)||(j&1)){if(g(2)<.1)it(A.hay,g(3)*30-15,g(4)*30-10,10,{dep:7});continue}const z=partAt(cx,cy);if(!p.farm){if(g(5)<.6)hs(-20,-3,28,1);if(g(6)<.5)hs(20,31,24,1);if(g(7)<.5)tr(20,-6);continue}
      if(z===8&&g(8)<.1){it(A.mill,-8,20,10,{dep:9,win:1});it(A.hay,28,24,10,{dep:7});continue}if(z===4||g(9)<.45){hs(-18,2,30,1,g(10)<.4?{smoke:1}:null);if(g(11)<.6)it(A.hay,20,8,10,{dep:7});tr(24,30);if(g(12)<.5)it(WELL,-20,30,6)}continue}
    const k=waterNear(cx,cy)?'harbour':quarterOf(p,cu,cv2);
    if(k==='market'){for(const a of[-20,20])for(const b of[-3,31])hs(a,b,30,2,g(a+b+100)<.6?{shop:['#e0563f','#3f7fb5','#4f9a57','#e0a53a'][floor(g(a+b)*4)]}:null)}
    else if(k==='craft'){hs(-20,-3,32,1,{smoke:1});hs(20,-3,28,2);hs(-20,31,28,2);if(g(13)<.5)hs(20,31,32,1,{smoke:1});else{it(A.anvil,14,22,7,{dep:5});it(A.crates,24,32,11,{dep:7});it(A.barrels,8,32,8,{dep:5})}}
    else if(k==='scholar'){if(g(14)<.42){hs(0,12,52,3);tr(-32,30);tr(32,30)}else{hs(-20,-3,28,2);hs(20,-3,28,2);hs(-20,31,30,2);tr(20,26);if(g(15)<.3)it(A.scope,26,34,7)}}
    else if(k==='garden'){if(g(16)<.62){hs(0,2,46,2);for(const a of[-28,0,28])if(a||g(17)<.5)it(A.hedge,a,32,11,{dep:7});tr(-34,-4);tr(34,-4)}else{for(const[a,b]of[[-28,-8],[28,-8],[-28,28],[28,28],[0,10]])tr(a,b);it(A.bench,0,30,7,{dep:4})}}
    else if(k==='temple'){if(g(18)<.35){it(SPR.pillar,0,6,6);for(const a of[-22,22])it(A.lantern,a,18,5,{dep:4,lamp:1}),tr(a*1.4,-8)}else{hs(-18,2,36,2);tr(22,-2);tr(24,28);it(A.lantern,2,30,5,{dep:4,lamp:1});if(g(19)<.5)hs(-22,32,24,1)}}
    else if(k==='rest'){hs(-18,-1,38,2);it(SPR.sign,8,6,3,{dep:3});hs(24,-3,24,1);if(g(20)<.5){it(A.hay,24,28,10,{dep:7});it(A.barrels,2,30,8,{dep:5});hs(-24,32,26,1)}else{hs(-22,32,28,2);hs(16,32,28,2)}}
    else{hs(-18,0,40,1);if(g(21)<.6)hs(22,-2,28,2);it(A.crates,20,26,11,{dep:7});it(A.barrels,-4,30,8,{dep:5});if(g(22)<.5)it(A.crates,-26,30,11,{dep:7});if(g(23)<.35)it(A.crane,30,34,9,{dep:7})}}
  // one lighthouse where the avenues meet the sea
  if(p.lh===undefined){p.lh=null;let best=1e9;for(let a=0;a<24&&!p.lh;a++)for(let R=R1+90;R<R2;R+=30){const u=cos(a/24*TAU)*R,v=sin(a/24*TAU)*R/1.12,d=shoreAt(t.x+u,t.y+v);if(d<46&&d>26&&partAt(t.x+u,t.y+v)!==2){p.lh={u,v};break}if(d<20)break}}
  if(p.lh)add(A.light,p.lh.u,p.lh.v,10,{dep:9,lamp:1,big:1});
  return out};
