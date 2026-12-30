'use strict';
/* Pets and farm animals that live with people (asked for by the owner, 30 Dec 2026). Each town keeps its own: the same cat sits at the same corner on every visit.
   Which kinds live where follows what people of that land keep. Nobody can hurt them; stand still beside one, and it can be petted. A dog that was petted comes along
   for a while, and then goes home. All drawn in code, looking right. Loaded after fauna.js. Names start with bn. */

/* ---------- pictures ---------- L, B: length and depth of the body; g: legs; n: neck [up, forward]; h: head [long, high]; z: the way it is drawn beyond that.
   coats: [main, shade, light, second colour] */
const BNK={
 dog:{n:'Dog',L:8,B:4,g:3,k:[2,1],h:[4,4],ear:'flop',tail:'up',pet:1,coats:[['#c98a4a','#96602f','#e6b070','#fff1dc'],['#4a4350','#322c3c','#6a6272','#d9a468'],['#efe2cc','#c8b596','#fff8ea','#b0703c'],['#a5573a','#783a28','#c87a56','#f6e6d0']]},
 cat:{n:'Cat',L:7,B:3,g:2,k:[1,0],h:[4,4],ear:'point',tail:'cat',pet:1,coats:[['#e39a4c','#b06f30','#f6bd78','#fff1dc'],['#3c3848','#282434','#5a5468','#3c3848'],['#a9a4ac','#7c7684','#cac6cc','#f6f2ee'],['#f3ece0','#cbbfae','#ffffff','#d98a45']],stripe:1},
 pig:{n:'Pig',L:10,B:6,g:2,k:[-3,0],h:[5,5],ear:'flop',tail:'curl',snout:'#d9777f',coats:[['#f0a8a4','#c67a7c','#ffc8c0','#f0a8a4'],['#4a4048','#332b36','#6a5e68','#f0b8b0'],['#e8b49a','#bd8468','#ffd4bc','#5c4a4a']],spot:1},
 goat:{n:'Goat',L:9,B:5,g:4,k:[3,1],h:[4,3],ear:'side',tail:'stub',horn:'goat',beard:1,coats:[['#efe6d4','#c4b69c','#fffaf0','#efe6d4'],['#9a6a42','#704a2e','#bd8c5e','#fff1dc'],['#5a4c50','#3e343a','#7c6c70','#efe6d4']],spot:1},
 cow:{n:'Cow',L:15,B:8,g:4,k:[0,1],h:[6,5],ear:'side',tail:'long',horn:'cow',udder:1,snout:'#f0b8a8',coats:[['#f6efe2','#cbbfae','#ffffff','#4a3c40'],['#a9643c','#7c4529','#c98656','#fff1dc'],['#f6efe2','#cbbfae','#ffffff','#a05a38'],['#c99c68','#987044','#e6c08e','#c99c68']],spot:2},
 zebu:{n:'Zebu',L:15,B:7,g:5,k:[1,1],h:[6,5],ear:'side',tail:'long',horn:'zebu',hump:1,dew:1,snout:'#8a7a7c',coats:[['#ece6da','#bdb4a6','#ffffff','#b4aaa0'],['#c99c74','#976f4c','#e6c09a','#c99c74'],['#a6a0a4','#7a7480','#c8c4c6','#8a8490']]},
 carabao:{n:'Carabao',L:16,B:8,g:4,k:[0,1],h:[7,5],ear:'side',tail:'long',horn:'buffalo',snout:'#8a7f8c',coats:[['#6a6470','#484350','#8a8490','#6a6470'],['#565060','#3a3644','#767082','#565060'],['#c8a49c','#987672','#e2c4ba','#c8a49c']]},
 yak:{n:'Yak',L:15,B:8,g:4,k:[-1,1],h:[6,5],ear:'side',tail:'brush',horn:'yak',skirt:1,snout:'#b8aca8',coats:[['#4c3c3a','#342826','#6c5850','#4c3c3a'],['#7a5a44','#563c2c','#9c7a5e','#e8dccb'],['#d9cdbd','#ab9d8c','#f3eadc','#6c5850']]},
 horse:{n:'Horse',L:14,B:6,g:7,k:[6,3],h:[7,4],ear:'up',tail:'horse',mane:1,coats:[['#a8643c','#7a4428','#c98858','#3e2a2a'],['#6a4634','#482e22','#8e6450','#2a2028'],['#e9dfd0','#bcae9c','#fffaf0','#c8bcae'],['#d6a868','#a57c44','#f0cc92','#fff1dc']]},
 donkey:{n:'Donkey',L:11,B:6,g:5,k:[4,2],h:[6,4],ear:'long',tail:'long',mane:1,belly:1,snout:'#f3e9dc',coats:[['#9a929a','#6e6672','#b8b0b8','#4a4250'],['#8a6a54','#624838','#ac8a72','#42302c']]},
 camel:{n:'Camel',L:14,B:7,g:8,k:[7,4],h:[6,4],ear:'side',tail:'long',camel:1,coats:[['#d6a868','#a57c48','#eeca92','#b98a54'],['#b98656','#8a5e38','#d6a87a','#9a6c44'],['#ead8b8','#bca684','#fff2da','#d0ba96']]},
 llama:{n:'Llama',L:10,B:6,g:5,k:[8,1],h:[5,4],ear:'up',tail:'stub',wool:1,tassel:1,coats:[['#f6eddc','#cbbda6','#ffffff','#f6eddc'],['#a87450','#7a5036','#c8946e','#f6eddc'],['#6a5450','#4a3a3a','#8c7470','#f0e0cc']]},
 reindeer:{n:'Reindeer',L:12,B:6,g:6,k:[3,3],h:[6,4],ear:'side',tail:'stub',horn:'antler',ruff:1,coats:[['#8a7468','#625048','#a89286','#efe6da'],['#b8a89a','#8c7c70','#d8cabe','#fffaf0']]},
 hen:{n:'Hen',bird:'hen',coats:[['#f6ece0','#d0bda8','#ffffff','#f6ece0'],['#b5653a','#844526','#d68a58','#3c4438'],['#4a4350','#322c3c','#6c6474','#4a4350'],['#d9a45c','#a87738','#f0c684','#d9a45c']]},
 rooster:{n:'Rooster',bird:'rooster',coats:[['#b5482c','#80301e','#e6a03c','#1e5a54'],['#f0e2c8','#c4b090','#fff6e4','#3a3448']]},
 duck:{n:'Duck',bird:'duck',coats:[['#fbf6ea','#d2c6b2','#ffffff','#fbf6ea'],['#a08a78','#74604f','#c0aa96','#2e7a56'],['#a8845c','#7a5c3c','#c8a67c','#a8845c']]},
 goose:{n:'Goose',bird:'goose',coats:[['#fbf6ea','#ccc2b4','#ffffff','#fbf6ea'],['#a39a94','#766e6c','#c4bcb6','#8a807c']]}};
const BNART={},BNW=44,BNH=38,BNX=20,BNY=35;
/* pose: 0 stands, 1 and 2 walk, 3 eats, 4 rests, 5 the same with closed eyes (cats and dogs sit in 4) */
const bnSpr=(k,ci,pose)=>BNART[k+ci+pose]??=(()=>{const K=BNK[k],[c,s,l,q]=K.coats[ci],a=new Map(),o='#2b1f3d',P=(x,y,v)=>{if(v)a.set(x+','+y,v)},R=(x,y,w,h,v)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)P(x+i,y+j,v)},walk=pose===1?1:pose===2?-1:0,eat=pose===3,rest=pose>=4,shut=pose===5,E='#1a1424',Y=BNY;
  if(K.bird){const big=K.bird==='goose',len=big?9:K.bird==='duck'?8:7,h=big?5:4,lg=rest?0:K.bird==='duck'?1:2,x=BNX-(len>>1),y=Y-lg-h,F=K.bird==='hen'||K.bird==='rooster'?'#e0a03a':'#f08a2a',hy=big?y-(eat?-1:6):y-(eat?-1:3),hx=x+len-(big?1:2)+(eat?2:0);
    if(lg){R(x+3+(walk>0?1:0),Y-lg,1,lg,F);R(x+len-4-(walk<0?1:0),Y-lg,1,lg,F);if(pose===0||eat){P(x+4,Y-1,F);P(x+len-3,Y-1,F)}}
    R(x+1,y,len-2,1,c);R(x,y+1,len,h-2,c);R(x+1,y+h-1,len-2,1,s);R(x+2,y+1,len-4,2,s);R(x+2,y+1,len-5,1,l);
    if(K.bird==='rooster'){const t=q;R(x-2,y-3,2,4,t);R(x-3,y-2,1,4,t);R(x,y-1,2,2,t);P(x-1,y-4,t);R(x+len-3,y-1,3,3,l)}else{R(x-1,y-(K.bird==='hen'?2:0),2,K.bird==='hen'?3:2,q)}
    if(big||eat)for(let j=min(hy+1,y);j<=max(hy,y+1);j++)R(hx,j,2,1,c);else R(hx-1,hy+1,3,3,c);
    R(hx,hy,3,3,K.bird==='duck'?q:c);R(hx,hy+2,3,1,K.bird==='duck'?q:s);P(hx+3,hy+1,F);if(K.bird==='duck'||big)P(hx+4,hy+1,F);P(hx+2,hy+1-(big?1:0),shut?s:E);
    if(K.bird==='duck'&&ci===1)R(hx,hy+3,3,1,'#fff6e0');if(K.bird==='hen'||K.bird==='rooster'){const r='#d8382e';P(hx+1,hy-1,r);P(hx+2,hy-1,r);if(K.bird==='rooster'){P(hx,hy-1,r);P(hx+1,hy-2,r);P(hx+3,hy+3,r)}P(hx+2,hy+3,r)}
  }else{const sit=rest&&K.pet,g=rest?1:K.g,L=K.L,B=K.B,x=BNX-(L>>1)-1,y=Y-g-B,big=L>10,lw=big?2:1,fx=x+L;
    /* far legs, then the body, then the near legs */
    if(!rest){const off=[[1,walk],[L-lw-1,-walk]];for(const[u,w]of off)R(x+u+1+w,Y-g,lw,g-(w?1:0),s)}
    if(K.tail==='long'||K.tail==='brush'){R(x-1,y+1,1,rest?B-1:B-1+(g>>1),s);R(x-1-(K.tail==='brush'?1:0),y+(rest?B-1:B+(g>>1)-1),K.tail==='brush'?2:1,K.tail==='brush'?3:2,K.tail==='brush'?q:o==='x'?q:'#3a2c30')}
    if(K.tail==='horse'){R(x-1,y,2,2,q);R(x-2,y+1,2,rest?B-1:B+1,q)}if(K.tail==='stub')R(x-1,y,1,2,l);if(K.tail==='curl'){P(x-1,y+1,s);P(x-2,y,s);P(x-2,y+2,s)}
    if(K.tail==='up'){if(rest){R(x-3,Y-2,3,1,c)}else{P(x-1,y,c);R(x-2,y-2,1,2,c);P(x-2,y-3,q)}}if(K.tail==='cat'){if(rest)R(x-1,Y-1,6,1,s);else{P(x-1,y,c);R(x-2,y-4,1,4,c);P(x-3,y-5,c)}}
    if(sit){/* sits up: the back slopes from the shoulders to the ground */const H=B+K.g-1;for(let j=0;j<H;j++){const w=round(L*.42+j*(L*.5)/H);R(fx-1-w,Y-H+j,w,1,c)}R(fx-3,Y-H+1,1,H-1,l);R(x+1,Y-2,4,2,s);R(fx-3,Y-1,3,1,q)}
    else{R(x+1,y,L-2,1,l);R(x,y+1,L,B-2,c);R(x+1,y+B-1,L-2,1,s);R(x,y+B-2,L,1,B>4?s:c);R(x+2,y+1,L-5,1,l)}
    if(K.spot&&q!==c&&!sit){if(K.spot===2){R(x+2,y+1,4,4,q);R(x+9,y,3,3,q);R(x+7,y+4,3,2,q)}else{R(x+2,y+1,3,2,q);R(x+L-4,y+2,2,2,q)}}
    if(K.stripe&&!sit&&ci!==1)for(const u of[1,3,5])R(x+u,y,1,2,s);if(k==='dog'&&!sit)R(x+L-3,y+B-2,3,2,q);
    if(K.hump){R(fx-7,y-3,4,3,l);R(fx-8,y-1,6,1,c);P(fx-4,y-2,s)}if(K.camel){R(x+4,y-1,7,1,c);R(x+5,y-3,5,2,l);R(x+6,y-4,3,1,l);R(x+9,y-2,1,2,s)}
    if(K.wool){for(let u=x;u<fx;u+=2){P(u,y-1,l);P(u+1,y+B-1,s)}R(x,y+2,L,1,c)}if(K.belly)R(x+2,y+B-1,L-4,1,'#efe6da');
    if(K.skirt)for(let u=x;u<fx;u++)R(u,y+B-1,1,rest?1:2+(u*7%3===0?1:0),u%3?s:c);if(K.udder&&!rest)R(x+4,y+B,3,1,'#f0b0a4');
    if(!rest)for(const[u,w]of[[1,-walk],[L-lw-1,walk]]){R(x+u+w,Y-g,lw,g-(w?1:0),c);P(x+u+w,Y-1-(w?1:0),big||K.horn?'#3a2c30':q);if(lw>1)P(x+u+w+1,Y-1-(w?1:0),'#3a2c30')}else if(!sit){R(x+2,Y-1,4,1,s);R(fx-4,Y-1,4,1,s)}
    /* neck and head: up, or down in the grass */
    const[up,fw]=K.k,[hw,hh]=K.h,ny=sit?Y-B-K.g+1:y;let hx=fx-2+fw,hy=ny-up-(up>0?hh-3:0);if(sit){hx=fx-3;hy=ny-hh+1}else if(up<=0)hy=y-up-1;
    if(eat){hx=fx+(big?1:0)+(up>4?1:0);hy=Y-hh+1-(up>4?1:0);const n=max(1,hy-y);for(let j=0;j<=n;j++){const u=round((hx+1-(fx-3))*j/n);R(fx-3+u,y+1+j,up>4?3:B>6?4:2,1,j<n/2?c:s)}}
    else if(up>0&&!sit){const n=ny-hy;for(let j=0;j<=n;j++){const u=round((fw+1)*j/max(1,n)),w=up>4?(j<2?5:3):(j<1?4:3);R(fx-3+u-(j<2?1:0),ny+1-j,w,1,c);P(fx-3+u-(j<2?1:0),ny+1-j,s)}}
    else if(!sit)R(fx-2,hy+1,3,hh-1,c);
    if(K.ruff&&!eat)R(fx-1,y,2,4,q);if(K.dew)R(fx-1,y+3,1,3,s);
    if(K.mane){if(eat)R(fx-3,y,3,2,q);else{const n=ny-hy;for(let j=0;j<=n;j++)R(fx-4+round((fw+1)*j/max(1,n)),ny+1-j,k==='horse'?2:1,1,q)}}
    R(hx,hy,hw,hh,c);if(hw>5){a.delete((hx+hw-1)+','+hy);if(hh>4)a.delete(hx+','+(hy+hh-1))}R(hx,hy+hh-1,hw-1,1,s);R(hx+1,hy,hw-3,1,l);
    const mz=K.snout||(K.pet?q:s);R(hx+hw-2,hy+hh-2,2,2,mz);if(K.pet){P(hx+hw-1,hy+hh-2,k==='cat'?'#e08a8a':E)}else P(hx+hw-1,hy+hh-2,K.snout?'#7a4a50':E);if(k==='pig')P(hx+hw,hy+hh-2,mz);
    P(hx+hw-3-(hw>5?1:0)+(K.pet?0:0),hy+1,shut?s:E);
    if(K.spot&&q!==c&&k==='goat')R(hx,hy,2,1,q);
    if(K.ear==='flop'){R(hx,hy+(k==='pig'?0:1),1,k==='pig'?2:3,s);P(hx+(k==='pig'?1:-1),hy+(k==='pig'?-1:1),s)}if(K.ear==='point'){P(hx,hy-1,c);P(hx+hw-1,hy-1,c);P(hx+1,hy,s);P(hx+hw-2,hy,s)}
    if(K.ear==='side'){R(hx-2,hy+1,2,1,s);P(hx-1,hy,c)}if(K.ear==='up'){R(hx,hy-2,1,2,c);P(hx+1,hy-1,s)}if(K.ear==='long'){R(hx-1,hy-4,1,4,c);R(hx+1,hy-4,1,4,s)}
    const h1='#e8dcc0',h2='#b8a488';
    if(K.horn==='goat'){R(hx,hy-2,1,2,h2);P(hx-1,hy-3,h1);P(hx-2,hy-3,h1)}if(K.horn==='cow'){R(hx+1,hy-2,1,2,h1);P(hx+2,hy-3,h1)}if(K.horn==='zebu'){R(hx+1,hy-4,1,4,h1);P(hx+2,hy-5,h1);P(hx,hy-3,h2)}
    if(K.horn==='buffalo'){const u='#cfc4b8',v='#8f8488';R(hx,hy-1,3,1,v);R(hx-3,hy-2,4,1,u);R(hx-5,hy-3,3,1,u);R(hx-6,hy-5,1,2,u);R(hx-5,hy-6,1,1,'#efe6da')}if(K.horn==='yak'){R(hx-1,hy-1,2,1,h2);R(hx-2,hy-3,1,2,h1);P(hx-1,hy-4,h1);R(hx+2,hy-3,1,3,h1);P(hx+3,hy-4,h1)}
    if(K.horn==='antler'){R(hx,hy-5,1,5,h2);P(hx-1,hy-6,h1);P(hx+1,hy-4,h1);P(hx-1,hy-3,h1);P(hx+2,hy-5,h1);R(hx-2,hy-8,1,2,h1);P(hx+3,hy-6,h1);P(hx+2,hy-2,h1)}
    if(K.beard&&!eat)R(hx+hw-3,hy+hh,1,2,l);if(K.tassel){P(hx-1,hy-1,'#d8483a');P(hx-1,hy,'#f3c040')}if(K.mane&&!eat)P(hx+1,hy-1,q)}
  const[cc,G]=cv(BNW,BNH),D=(x,y,v)=>{G.fillStyle=v;G.fillRect(x,y,1,1)};for(const e of a.keys()){const[x,y]=e.split(',').map(Number);for(const[i,j]of[[1,0],[-1,0],[0,1],[0,-1]])if(!a.has((x+i)+','+(y+j)))D(x+i,y+j,o)}for(const[e,v]of a){const[x,y]=e.split(',').map(Number);D(x,y,v)}return cc})();

/* ---------- who lives where ---------- */
/* farm animals of each lore region, the usual ones first; own lists for countries that keep others. Dogs, cats and hens live everywhere */
const BNREG={SE:['carabao','duck','pig','goat','carabao','duck'],EA:['duck','pig','cow','goose','goat'],SA:['zebu','goat','carabao','zebu','duck'],ME:['goat','donkey','camel','horse','goat'],AF:['goat','zebu','donkey','goat','zebu'],
  NE:['cow','horse','goose','goat','pig'],WE:['cow','pig','horse','goose','cow','duck'],MD:['goat','donkey','cow','goose','horse'],AM:['cow','horse','pig','cow','duck'],OC:['pig','duck','goat','pig']};
const BNOWN={Mongolia:['horse','goat','yak','camel','horse'],Nepal:['yak','goat','zebu','yak'],Bhutan:['yak','cow','yak'],Peru:['llama','llama','cow','donkey'],Bolivia:['llama','llama','donkey','goat'],Ecuador:['llama','cow','pig'],
  Iceland:['horse','goat','cow','horse'],Australia:['cow','horse','goat','cow'],'New Zealand':['cow','goat','horse'],Kazakhstan:['horse','camel','goat','horse'],Kyrgyzstan:['horse','yak','goat'],Tajikistan:['yak','goat','donkey']};
/* pigs are not kept, or hardly, in lands whose people do not eat them */
const BNNOPIG=/^(Indonesia|Malaysia|Brunei.*|Pakistan|Bangladesh|Maldives|Afghanistan|Turkey|Türkiye|Morocco|Algeria|Tunisia|Libya|Egypt|Israel|Azerbaijan|Kosovo)$/;
const bnKinds=t=>{const r=loreRegion(t),b=biomeAt(t.x,t.y);let l=BNOWN[t.country]||BNREG[r]||BNREG.AF;if((b===3||b===7)&&(r==='NE'||t.country==='Mongolia'))l=['reindeer','reindeer','horse'];else if(b===4&&/ME|AF|MD/.test(r))l=['camel','goat','camel','donkey'];return BNNOPIG.test(t.country)?l.filter(k=>k!=='pig'):l};
/* the animals of a town, always the same: [kind, coat, home x, home y, how far it strays]. Pets and hens between the houses, herds at the edge of small towns */
/* a town is worked out a little in each frame (bnWork), from the land alone: walls and trees are only looked at once the piece of the map is there (bnSettle) */
const bnMemo=new Map(),bnFind=function*(t,L){const rnd=lnRnd(hashStr('barn'+t.i)),any=l=>l[floor(rnd()*l.length)],coat=k=>floor(rnd()*BNK[k].coats.length),reg=loreRegion(t),small=t.size<3;
  const dry=(x,y)=>height(x,y)>cfg.sea+.02&&!mtHot(x,y)&&!bnCrop(t,x,y),free=(x,y,q0,q1)=>{if(!dry(x,y)||roadAt(x,y)<4)return false;const q=townQ(t,x,y);return q>=q0&&q<q1},spot=function*(q0,q1){for(let i=0;i<14;i++){yield;const a=rnd()*TAU,r=t.rad*(q0+(q1-q0)*rnd()),x=t.x+cos(a)*r,y=t.y+sin(a)*r*.9;if(free(x,y,q0,q1))return[x,y]}return null};
  const herd=function*(k,n,q0,q1,w){const s=yield*spot(q0,q1);if(!s)return;for(let i=0;i<n;i++){let x=s[0],y=s[1];for(let j=0;j<5&&i;j++){yield;x=s[0]+(rnd()-.5)*w*2;y=s[1]+(rnd()-.5)*w*1.4;if(dry(x,y))break}if(dry(x,y))L.push([k==='hen'&&!i?'rooster':k,coat(k==='hen'&&!i?'rooster':k),round(x),round(y),k==='hen'||k==='duck'||k==='goose'?22:34])}};
  if(small&&mdPlan(t).hm)for(const o of mdPlan(t).spots){if(!bnStatue(o.s))continue;const l=bnKinds(t),big=l.filter(k=>!/duck|goose/.test(k)),k=any(big.length?big:l),x=t.x+o.u,y=t.y+o.v;L.push([k,coat(k),x,y,o.force?5:26])} // the ones that used to be painted
  const pets=clamp(round(t.rad/38),2,24);for(let i=0;i<pets;i++){const k=rnd()<(/MD|ME|EA/.test(reg)?.4:.56)?'dog':'cat',s=yield*spot(.08,.95);if(s)L.push([k,coat(k),round(s[0]),round(s[1]),k==='cat'?20:46])}
  for(let i=0,n=t.size<2?1:2;i<n;i++)yield*herd('hen',3+floor(rnd()*3),small?.15:.5,.95,20);
  if(reg==='SA'&&!small)for(let i=0;i<clamp(round(t.rad/110),1,6);i++)yield*herd('zebu',1+floor(rnd()*2),.1,.95,16); // cows walk where they like
  if(small){const l=bnKinds(t),n=t.size?2+floor(rnd()*2):2;for(let i=0;i<n;i++){const k=l[(floor(rnd()*2)+i*2)%l.length];yield*herd(k,/camel|horse|carabao|yak/.test(k)?2+floor(rnd()*2):2+floor(rnd()*3),.72,1.3,30)}}};
const bnJob=t=>{let m=bnMemo.get(t.i);if(!m){if(bnMemo.size>40)bnMemo.clear();const L=[];bnMemo.set(t.i,m={L,g:bnFind(t,L),ok:false})}return m};
/* all at once, for tests */
const bnTown=t=>{const m=bnJob(t);while(!m.ok)m.ok=m.g.next().done;return m.L};
const bnWork=()=>{if(dn||hero.fly)return;for(const m of bnMemo.values())if(!m.ok){const a=performance.now();do m.ok=m.g.next().done;while(!m.ok&&performance.now()-a<1.5);return}};
const bnStatue=s=>s===HMART.cow||s===HMART.goat||s===HMART.horse||s===HMART.sheep;

/* ---------- alive ---------- */
let bnAll=[],bnPal=null;
/* standing crops and rice water: nobody lives there, and only ducks and carabaos walk through */
const bnCrop=(t,x,y)=>t.size<3?!!mdPlan(t).fields?.some(f=>abs(x-t.x-f.u)<f.w/2+4&&abs(y-t.y-f.v)<f.h/2+4):!!fdAt(t,x,y);
const bnThere=(x,y)=>chunks.has(floor(x/C)+','+floor(y/C));
/* the nearest free ground to where it wants to live, or null when that place is full */
const bnSettle=(x,y,w)=>{for(let i=0;i<(w<9?1:26);i++){const a=i*2.4,r=i?5+i*1.6:0,u=round(x+cos(a)*r),v=round(y+sin(a)*r*.8);if(bnThere(u,v)&&nlFree(u,v))return[u,v]}return w<9?[x,y]:null};
/* those near the hero wake up at home; the others are put away */
const bnPopulate=()=>{bnAll=bnAll.filter(q=>q===bnPal||hypot(q.x-hero.x,q.y-hero.y)<470);if(dn||hero.fly||cfg.mode!=='earth'){if(dn||hero.fly)bnPal=null,bnAll=[];return}for(const t of townsNear(hero.x,hero.y,460)){let ox=t.x-hero.x;ox=-round(ox/WW)*WW;const m=bnJob(t),L=m.L;if(m.ok)for(let i=0;i<L.length;i++){const[k,c,x,y,w]=L[i],id=t.i+':'+i;if(hypot(x+ox-hero.x,y-hero.y)>380||bnAll.some(q=>q.id===id)||!bnThere(x+ox,y))continue;const h=bnSettle(x+ox,y,w);if(h)bnAll.push({bn:1,id,town:t,k,c,x:h[0],y:h[1],hx:h[0],hy:h[1],w,f:H(t.i,i,3101)<.5?-1:1,m:0,t:H(t.i,i,3102)*5,vx:0,vy:0,ph:0,pet:-99})}}};
const bnGo=(q,x,y,v)=>{const d=hypot(x-q.x,y-q.y)||1;q.vx=(x-q.x)/d*v;q.vy=(y-q.y)/d*v*.85;q.m=1;q.t=min(4,d/v)};
const bnStep=dt=>{bnWork();const night=isNight();for(const q of bnAll){if(!bnThere(q.x,q.y))continue;const K=BNK[q.k],bird=!!K.bird,run=bird?46:62;q.t-=dt;q.ph+=dt;const dx=q.x-hero.x,dy=q.y-hero.y,d=hypot(dx,dy);
    let bad=null,bd=70;for(const s of foes)if(s.mad&&!s.gone&&s.hp>0){const e=hypot(s.x-q.x,s.y-q.y);if(e<bd){bd=e;bad=s}}
    if(bad&&q.m!==2){const a=atan2(q.y-bad.y,q.x-bad.x)+(random()-.5)*.7;q.vx=cos(a)*run;q.vy=sin(a)*run*.8;q.m=2;q.t=.8+random()*.5}
    else if(d<(bird?15:K.pet?6:11)&&q.m<2&&time-q.pet>3&&hypot(hero.vx||0,hero.vy||0)>12){const a=atan2(dy,dx)+(random()-.5)*.6,v=bird?40:22;q.vx=cos(a)*v;q.vy=sin(a)*v*.8;q.m=2;q.t=.45} // makes room
    if(q===bnPal&&q.m!==2){if(time>q.till||d>260){bnPal=null;q.t=0}else if(d>30)bnGo(q,hero.x+(dx>0?16:-16),hero.y+6,d>80?92:d>46?66:34);else if(q.m===1){q.m=0;q.t=2+random()*3}}
    if(q.m===1||q.m===2){const x=q.x+q.vx*dt,y=q.y+q.vy*dt;if(abs(q.vx)>2)q.f=q.vx<0?-1:1;if(nlFree(x,y)&&!(q.town&&q!==bnPal&&!/duck|carabao/.test(q.k)&&bnCrop(q.town,x-round((x-q.town.x)/WW)*WW,y))||!nlFree(q.x,q.y)){q.x=x;q.y=y}else{q.vx*=-1;q.vy*=-1;q.t=min(q.t,.2)}if(q.t<=0){q.m=0;q.t=1+random()*2}}
    else if(q.t<=0&&q!==bnPal){const far=hypot(q.x-q.hx,q.y-q.hy),r=random();if(far>q.w*1.6)bnGo(q,q.hx,q.hy,20);
      else if(night&&q.k!=='cat'?r<.93:r<(K.pet?.42:.16)){q.m=night&&q.k!=='cat'?5:4;q.t=5+random()*9}
      else if(!K.pet&&r<.62){q.m=3;q.t=2+random()*4}else if(r<.72){q.m=0;q.t=1+random()*3}
      else{const a=random()*TAU,u=random()*q.w;bnGo(q,q.hx+cos(a)*u,q.hy+sin(a)*u*.8,K.pet?20:bird?16:9)}}}};
const bnPose=q=>q.m===1||q.m===2?1+floor(q.ph*(q.m===2||hypot(q.vx,q.vy)>40?11:6))%2:q.m===3?(q.ph%1.6<1.2?3:0):q.m>=4?q.m:0;
const bnList=list=>{if(!dn)for(const q of bnAll)list.push({y:q.y,d:()=>{const s=bnSpr(q.k,q.c,bnPose(q)),w=BNK[q.k].L||7;ctx.globalAlpha=.24;ctx.fillStyle='#1a1430';ctx.fillRect(X(q.x-w*.6),Y(q.y-1),w*1.2*K,2.4*K);ctx.globalAlpha=1;ctx.save();ctx.translate(X(q.x),Y(q.y-BNY));if(q.f<0)ctx.scale(-1,1);ctx.drawImage(s,-BNX*K,0,BNW*K,BNH*K);ctx.restore();
  const e=time-q.pet;if(e<1.5){const y=q.y-(BNK[q.k].bird?14:20)-e*9;ctx.globalAlpha=min(1,(1.5-e)*2);for(const[a,b,v]of BNHEART)dot(q.x-3+a,y+b,1,v);ctx.globalAlpha=1}}})};
const BNHEART=['.oo.oo.','oRWoRRo','oRRRRRo','.oRRRo.','..oRo..','...o...'].flatMap((r,b)=>[...r].map((c,a)=>[a,b,{o:'#2b1f3d',R:'#f0567a',W:'#ffd0dc'}[c]])).filter(q=>q[2]);
const bnShift=o=>{for(const q of bnAll){q.x+=o;q.hx+=o}};

/* ---------- petting ---------- the one close by, when the hero stands still and has not just petted it */
const bnNear=()=>{if(dn||hero.fly||hero.boat||hero.act||hypot(hero.vx||0,hero.vy||0)>6||foes.some(s=>s.mad&&!s.gone&&s.hp>0&&hypot(s.x-hero.x,s.y-hero.y)<160))return null;let b=null,e=99;for(const q of bnAll){if(BNK[q.k].bird||q.m===2||time-q.pet<9)continue;const d=hypot(q.x-hero.x,q.y-hero.y);if(d<(BNK[q.k].L>10?21:16)&&d<e){e=d;b=q}}return b};
const bnPet=q=>{if(!bnAll.includes(q))return;q.pet=time;q.f=hero.x<q.x?-1:1;q.m=BNK[q.k].pet?4:0;q.t=3;hero.dx=q.x-hero.x;hero.dy=q.y-hero.y;if(q.k==='dog'){bnPal=q;q.till=time+90}};
