/* The last three scenes of Corrin's Tale, act 1: the wall (8), song night (10) and one leaf (11), from the words chat's staging.
   Brom stands in for whoever walks with the player; his lines are from the table of the adventurers. The fight itself belongs to the game. Names begin with yn. */
/* ---------- scene 8: a hall at the bottom of a dungeon. 150 by 122, like the room of page five ---------- */
const YNL={A:[14,17,17,31,17,17,17],D:[30,17,17,17,17,17,30],E:[31,16,16,30,16,16,31],H:[17,17,17,31,17,17,17],I:[14,4,4,4,4,4,14],J:[7,2,2,2,2,18,12],K:[17,18,20,24,20,18,17],L:[16,16,16,16,16,16,31],M:[17,27,21,21,17,17,17],N:[17,25,21,19,17,17,17],O:[14,17,17,17,17,17,14],R:[30,17,17,30,20,18,17],S:[15,16,16,14,1,1,30],T:[31,4,4,4,4,4,4],U:[17,17,17,17,17,17,14],V:[17,17,17,17,17,10,4],W:[17,17,17,21,21,27,17],Y:[17,17,10,4,4,4,4]};
/* the four never move. The fifth has other letters whenever the light moves or the player looks away. "Oda" is known in the lore; the other three are stand-ins */
const YNFOUR=['ODA','TESS','WREN','IVO'],YNFIFTH=['MIREL','HADEN','SEVRA','JORUN','LINNE','TOVIN','ARLEN','OSMAY','KEREL','VIDAR'];
const ynNames=()=>[...YNFOUR,YNFIFTH[(drS.fifth||0)%YNFIFTH.length]];
/* one word, cut into stone: u is one letter pixel. First the light on the lower edges, then the cut itself */
const ynCut=(t,x,y,f,u,a,b)=>{for(const[o,q]of[[.45,b],[0,a]])[...t].forEach((c,i)=>YNL[c].forEach((r,j)=>{for(let n=0;n<5;n++)if(r&(16>>n))f(x+(i*6+n)*u,y+(j+o)*u,u,u,q)}))},ynLen=t=>t.length*6-1;
let ynHallV=null;
const ynHallArt=()=>ynHallV??=(()=>{const[v,g]=cv(150,122),f=(x,y,w,h,q)=>{g.fillStyle=q;g.fillRect(x,y,w,h)},O='#17131f';f(0,0,150,122,O);
  f(2,2,146,50,'#565468');for(let r=0;r<5;r++)for(let x=2+(r%2)*-9;x<148;x+=18){const a=max(2,x),w=min(148,x+18)-a,c=['#5c5a6e','#535164','#5f5d72'][floor(H(x,r,3502)*3)];f(a,2+r*10,w,10,c);f(a,2+r*10,w,1,'#6e6c82');f(a,11+r*10,w,1,'#3a384a');f(min(147,x+17),2+r*10,1,10,'#3a384a')}
  /* the smooth slab in the middle, where they cut their names */
  f(59,12,32,36,O);f(60,13,30,34,'#7a788c');f(60,13,30,1,'#9896aa');f(89,13,1,34,'#5a586c');f(60,46,30,1,'#5a586c');for(let i=0;i<9;i++)f(61+floor(H(i,1,3503)*26),15+floor(H(i,2,3503)*30),2,1,'#6e6c80');
  for(const x of[22,122]){f(x-1,0,12,54,O);f(x,0,10,53,'#6a687e');f(x,0,3,53,'#807e94');f(x+8,0,2,53,'#4c4a5e');f(x-2,48,14,7,O);f(x-1,49,12,5,'#7a788c')}
  f(2,52,146,2,O);for(let j=54;j<120;j+=11)for(let x=2-(j%2)*8;x<148;x+=16){const a=max(2,x),w=min(148,x+16)-a;f(a,j,w,min(11,120-j),['#45435a','#3f3d52','#4a485f'][floor(H(x,j,3504)*3)]);f(a,j,w,1,'#54526a');f(min(147,x+15),j,1,min(11,120-j),'#2e2c3e')}
  for(let i=0;i<14;i++)f(6+floor(H(i,1,3505)*136),58+floor(H(i,2,3505)*54),3,2,'#34324a');
  /* the way out is open, and there's day behind it */
  f(64,110,24,12,O);f(66,112,20,10,'#c8d8e0');f(66,112,20,2,'#8a98b0');f(66,116,20,1,'#a8b8c8');return v})();
const ynHall=S=>{const x=S.x-75,y=S.y-58;ctx.fillStyle='#0d0a14';ctx.fillRect(0,0,view.width,view.height);spr(ynHallArt(),x,y);
  const look=hero.dir===1;if(S.looked&&!look)S.fifth=(S.fifth||0)+1;S.looked=look;ynNames().forEach((t,i)=>ynCut(t,x+75-ynLen(t)*.27,y+17+i*5.6,(a,b,c,d,q)=>{ctx.fillStyle=q;const u=X(a),v=Y(b);ctx.fillRect(u,v,max(1,X(a+c)-u),max(1,Y(b+d)-v))},.54,'#2a2636','#9290a6'))};
/* the only light is the player's. When they or somebody else moves, it moves too */
const ynDark=S=>{const x=X(hero.x),y=Y(hero.y-10),q=S.dip!=null?S.t-S.dip:9,w=q<.5?sin(q/.5*Math.PI):0,r=K*62*(1-.55*w)*(drCalm()?1:1+.02*sin(S.t*7)+.015*sin(S.t*11.3)),g=ctx.createRadialGradient(x,y,r*.1,x,y,r);g.addColorStop(0,`rgba(13,10,20,${.7*w})`);g.addColorStop(.45,`rgba(13,10,20,${.18+.6*w})`);g.addColorStop(1,'rgba(13,10,20,.94)');ctx.fillStyle=g;ctx.fillRect(0,0,view.width,view.height)};
DRBIG.wall=(p,e,cx,y,k,tall)=>{const W=48,H2=58,f=(a,b,c,d,q)=>{ctx.fillStyle=q;const x0=round(cx+(a-W/2)*k),y0=round(y+b*k);ctx.fillRect(x0,y0,round(cx+(a+c-W/2)*k)-x0,round(y+(b+d)*k)-y0)},q=drS.dip!=null?drS.t-drS.dip:9,w=q<.5?sin(q/.5*Math.PI):0;y=round((tall?66:24)*view.width/innerWidth);ctx.save();ctx.globalAlpha=e;f(-1,-1,W+2,H2+2,'#17131f');f(0,0,W,H2,'#7a788c');f(0,0,W,1,'#a4a2b8');f(W-1,0,1,H2,'#5a586c');f(0,H2-1,W,1,'#5a586c');for(let i=0;i<16;i++)f(2+floor(H(i,1,3506)*42),2+floor(H(i,2,3506)*53),2,1,i%2?'#6e6c80':'#86849a');
  ynNames().forEach((t,i)=>ynCut(t,W/2-ynLen(t)*.67,3+i*11,f,1.34,'#1d1928','#b4b2c8'));if(w){ctx.globalAlpha=e*w*.94;f(0,0,W,H2,'#0d0a14')}ctx.restore()};

/* ---------- song night: the fire, the singers, the tree ---------- */
const YNBROM={name:'Brom',folk:'brom'},ynSit=(name,at,look,o={})=>({name,at,look,...o});
const YNCAST={
  corrin:ihCor(-6,-8),dilys:{...IHDIL,at:[-18,-3]},ilan:{...IHC.ilan,at:[-28,6]},mara:{...IHC.mara,at:[-33,17]},
  baker:ynSit('Baker',[8,-7],{skin:'#e8b890',hair:'short',haircol:'#8a5a3a',eyes:'#4a3a2a',outfit:'apron',cloth:'#c8b8a0',trim:'#f4f0e4',pants:'#5a4a3c',extras:['moustache']}),
  aunt1:ynSit('Aunt',[19,-1],{skin:'#f2c79a',hair:'bun',haircol:'#8a7a70',eyes:'#4a5a6a',outfit:'dress',cloth:'#8a4a6a',trim:'#e8c8d8',extras:['earrings']}),
  aunt2:ynSit('Aunt',[29,8],{skin:'#f2c79a',hair:'curly',haircol:'#b0a49a',eyes:'#4a5a6a',outfit:'dress',cloth:'#3f6a7a',trim:'#f0d8a0',extras:['scarf']}),
  guard:ynSit('Guard',[40,20],{skin:'#c98d5e',hair:'short',hat:'helmet',haircol:'#3a2a20',eyes:'#4a3a2a',outfit:'armor',cloth:'#7a8494',trim:'#c8ccd8',pants:'#3a3f52'})};
const YNALL=['corrin','dilys','ilan','mara','baker','aunt1','aunt2','guard'],YNREST=YNALL.filter(i=>i!=='corrin');
const ynLog=(S,x,y)=>{shade(SH.m,x,y,.25);const f=(a,b,c,d,q)=>{ctx.fillStyle=q;ctx.fillRect(X(x+a),Y(y+b),c*K,d*K)};f(-7,-6,14,7,IHO);f(-6,-5,12,5,'#7a5028');f(-6,-5,12,1,'#96643a');f(-6,-4,2,3,'#d8a468')};
const ynPot=big=>(S,x,y)=>{const p=nlArt('pot'),z=big?.8:.6;ctx.drawImage(p,X(x-p.width*z/2),Y(y-p.height*z),p.width*z*K,p.height*z*K)};
const ynFire=(S,x,y)=>{const s=HMART.fire,o=drCalm()?0:floor((S.anim||0)*6)%2,z=1.5;shade(SH.m,x,y,.25);if(S.hour){/* in the morning only the stones and the ashes are left */const h=6;ctx.drawImage(s,0,s.height-h,s.width,h,X(x-s.width*z/2),Y(y-h*z),s.width*z*K,h*z*K);return}ctx.drawImage(s,X(x-s.width*z/2),Y(y-s.height*z-o),s.width*z*K,(s.height*z+o)*K);lamps.push({x,y,lamp:1,fire:1,gy:8,s:{}});if(!drCalm()&&!S.still&&H(floor(S.t*12),1,3507)>.7&&S.spk!==floor(S.t*12)){S.spk=floor(S.t*12);parts.push({x:x+random()*10-5,y,z:16,vx:random()*6-3,vy:0,vz:18,g:0,t:0,l:1.1,c:random()<.5?'#ffd25e':'#ff8a3c',s:1})}};
/* the Rotwood is the game's own, darkened: black at the edge of the light, only its eyes to be seen. Its horns are its dead branches */
const ynTreeArt=d=>DRART['yn'+d]??=(()=>{const s=evSprite(MONS.rotwood,1).l,[v,g]=cv(s.width,s.height);g.drawImage(s,0,0);const m=g.getImageData(0,0,v.width,v.height),D=m.data;for(let i=0;i<D.length;i+=4)if(D[i+3]){const e=D[i]>190&&D[i+2]>220&&D[i+1]<175;if(e){if(d===2){D[i]=90;D[i+1]=72;D[i+2]=84}continue}const q=d===1?.42:.92;D[i]*=q;D[i+1]*=q;D[i+2]*=q}g.putImageData(m,0,0);return v})();
const YNTIP=[45,4],ynLeafAt=T=>[T.x-31+YNTIP[0],T.y-66*(T.bent?.92:1)+YNTIP[1]];
const ynLeafDot=(x,y,z)=>{const f=(a,b,c,d,q)=>{ctx.fillStyle=q;ctx.fillRect(X(round(x)+a),Y(round(y)+b),c*K,d*K)};if(z<1){f(-1,-1,3,3,'#1d4a22');f(0,0,1,1,'#8ee05a');return}f(-1,-1,7,6,'#1d4a22');f(0,1,2,2,'#4fb43c');f(1,0,4,4,'#5fcf46');f(2,0,3,2,'#a8f070');f(1,2,2,1,'#3a8a2c')};
const ynTree=(S,x0,y0)=>{const T=S.tree;if(!T)return;const x=S.x+T.x,y=S.y+T.y,s=ynTreeArt(T.lit?T.calm?2:3:1),z=T.bent?.92:1,sh=drCalm()?0:round(sin((S.anim||0)*.9)*.6);shade(SH.l||SH.m,x,y,.35);ctx.drawImage(s,X(x-31),Y(y-66*z+(T.bent?0:sh)),62*K,(66*z-(T.bent?0:sh))*K);
  if(T.leaf&&!T.calm){const[a,b]=ynLeafAt(T);lamps.push({x:S.x+a+3,y:S.y+b+6,dim:1})}};
/* seen through the dark: its eyes, and then the leaf */
let ynEyeL=null;const ynEyes=()=>ynEyeL??=(()=>{const s=evSprite(MONS.rotwood,1).l,D=s.getContext('2d').getImageData(0,0,s.width,s.height).data,L=[];for(let i=0;i<D.length;i+=4)if(D[i+3]&&D[i]>190&&D[i+2]>220&&D[i+1]<175)L.push([i/4%s.width,floor(i/4/s.width)]);return L})();
const ynOver=S=>{const T=S.tree;if(!T)return;if(T.shield>0){ctx.save();ctx.globalAlpha=T.shield*(drCalm()?.5:.42+.12*sin(S.t*5));ctx.strokeStyle='#8fd8ff';ctx.lineWidth=2*K;ctx.beginPath();ctx.ellipse(X(S.x+T.x),Y(S.y+T.y-32),38*K,38*K,0,0,TAU);ctx.stroke();ctx.globalAlpha*=.3;ctx.fillStyle='#8fd8ff';ctx.fill();ctx.restore()}const x=S.x+T.x-31,z=T.bent?.92:1,y=S.y+T.y-66*z;
  if(!T.calm){const p=drCalm()?.7:.7+.15*sin(S.t*1.7);for(const[a,b]of ynEyes()){ctx.globalAlpha=(T.lit?.55:1)*p;ctx.fillStyle=T.lit?'#f0c8a0':'#c78cff';ctx.fillRect(X(round(x)+a),Y(round(y)+round(b*z)),K,K)}ctx.globalAlpha=1}
  const[a,b]=ynLeafAt(T),glow=(u,v,r)=>{ctx.save();ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(X(u),Y(v),0,X(u),Y(v),r*K);g.addColorStop(0,'rgba(120,230,90,.4)');g.addColorStop(1,'rgba(120,230,90,0)');ctx.fillStyle=g;ctx.fillRect(X(u-r),Y(v-r),r*2*K,r*2*K);ctx.restore()};
  if(T.leaf){glow(S.x+a+3,S.y+b+2,14);ynLeafDot(S.x+a,S.y+b,1)}if(T.small)ynLeafDot(S.x+a+1,S.y+b+1,.5);
  if(S.fall){const F=S.fall,q=min(1,(S.t-F.t)/F.l);if(q<1){const u=S.x+F.x+(F.x1-F.x)*q+(drCalm()?0:sin(q*9)*5*(1-q)),v=S.y+F.y+(F.y1-F.y)*q;glow(u+3,v+2,12);ynLeafDot(u,v,1)}}};
/* the tree is changed by steps of its own: ['call', ynT({...})] sets, ynMove walks one heavy step */
const ynT=o=>['call',()=>{Object.assign(drS.tree??={x:0,y:0},o)}];
const ynDust=()=>{const T=drS.tree;for(const d of[-1,1])for(let i=0;i<5;i++)parts.push({x:drS.x+T.x+d*(20+random()*8),y:drS.y+T.y,z:1,vx:d*(6+random()*10),vy:0,vz:8+random()*8,g:0,t:0,l:.8,c:'#8a7a68',s:2})};
DRMAKE.leafy=()=>ihCan(6,5,f=>{f(0,0,6,5,'#1d4a22');f(1,1,4,3,'#5fcf46');f(3,1,2,1,'#a8f070')});
DRMAKE.namelist=()=>ihCan(7,9,f=>{f(0,0,7,9,IHO);f(1,1,5,7,'#fffaf0');for(const y of[2,4,6])f(2,y,3,1,'#6a6488')});
DRBIG.leaf=(p,e,cx,y,k)=>{const f=(a,b,c,d,q)=>{ctx.fillStyle=q;ctx.fillRect(round(cx+(a-13)*k),round(y+b*k),ceil2(c*k),ceil2(d*k))},g=drCalm()?.4:.4+.12*sin(drS.t*2.5);ctx.save();for(let i=4;i>0;i--){ctx.globalAlpha=e*g*.2;ctx.fillStyle='#c8ff9a';ctx.beginPath();ctx.arc(cx,y+13*k,(12+i*2.5)*k,0,TAU);ctx.fill()}ctx.globalAlpha=e;
  /* 26 by 26, from the stalk below left to the tip above right */
  const w=n=>n<2?1:n<5?n+1:n<13?7:n<17?19-n:max(1,20-n);for(const o of[1,0])for(let n=0;n<20;n++){const c=5+n*.8,d=22-n*.95,h=w(n)*.62+o;f(c-h,d-h*.55,h*2,h*1.3,o?'#1d4a22':n%4===3?'#54bf3e':'#5fcf46')}for(let n=2;n<16;n++){const h=w(n)*.5;f(5+n*.8-h*.2,22-n*.95-h*.6,h,h*.5,'#8fe862')}for(let n=-3;n<18;n++)f(5+n*.8,22-n*.95,1,1,n<0?'#6a4a28':'#2c7a2c');for(const n of[4,8,12])for(let i=1;i<4;i++){f(5+n*.8+i,22-n*.95-i*.25,1,.8,'#3a9a34');f(5+n*.8-i*.3,22-n*.95-i,.8,1,'#3a9a34')}ctx.restore()};

const YNSEATS=[...YNALL.map(i=>({at:YNCAST[i].at,by:-1,draw:ynLog})),{at:[-32,13],by:3,draw:ynPot()},{at:[-37,25],by:2,draw:ynPot(true)},{at:[0,20],r:9,dep:6,draw:ynFire},{at:[0,-34],by:-6,draw:ynTree},{art:'barn',at:[-96,-30],r:24,dep:12}];
DRMAKE.barn=()=>HMART.barn;
/* everybody sits and sings; the tinker and his daughter have pots */
const YNSING=n=>[...YNALL.map(i=>['sing',i,n]),['pose','ilan',n?'seatbeat':'seat'],['pose','mara',n?'seatbeat':'seat']],ynSeat=()=>[...YNREST.map(i=>['face',i,'down']),...YNREST.map(i=>['pose',i,'seat'])];
const YNBASE={at:IHAT,over:ynOver,clear:170,zoom:[4,3],box:[-60,-24,60,62]};

/* scene 8. You read it, and it's gone */
DRSCENES.wall={at:IHAT,hour:12,colour:1,clear:260,inside:ynHall,over:ynDark,zoom:[6,5],box:[-62,3,62,56],hero:[0,46],look0:[0,14],look:[0,-6],wide:-6,last:true,
  cast:{brom:{...YNBROM,at:[16,52],follow:'hero'}},things:[],
  set:[['face','hero','up'],['face','brom','up']],
  steps:[
    ['do',[0,4],'Read',17,true],                                                 // 1
    ['all',['look',[0,-10],1,-6],['walk','hero',[-7,12],30]],['face','hero','up'],['wall','in'],['wait',1.5],   // 2: sharp and clear, and you could read it
    ['all',['walk','brom',[9,12],30],['seq',['wait',.35],['dip']]],['face','brom','up'],['wait',.8],         // 3: the light moves
    ['wall','out'],['wait',.3],['face','brom','hero'],['wait',.3],['face','brom','up'],                      // 4: at the wall, and at you
    ['say','brom','There’s one name already that I never asked for. I won’t lose this one.'],['face','brom','hero'],['wait',.3],['say','brom','…It’s gone. How is it gone?'],['wait',1.2],
    ['again',[0,4],'Read',17,[['face','hero','up'],['wait',.2],['call',()=>{drS.fifth=(drS.fifth||0)+1}],['wall','in'],['wait',.9],['dip'],['wait',.9],['wall','out'],['face','brom','hero'],['pose','brom','no'],['wait',1.3],['pose','brom','']],[0,56],10],   // 5: as often as they like. Then out into the day
    ['gone',true],['out','brom',true],['wait',.6]],
  end:[['gone',true],['out','brom',true],['pose','brom',''],['note','read','five']],after:ihCard(.8)};

/* scene 10, before: at the inn, with a list */
DRSCENES.list={...IHBASE,hour:17.4,hero:[8,66],look0:[10,34],look:[12,4],cast:{corrin:ihCor(16,8)},things:IHYARD,
  set:[['face','corrin','down'],['hold','corrin','namelist'],['pose','corrin','hold2']],
  steps:[
    ['near',[12,14],28],['look',[12,4],1],['pose','corrin',''],['face','corrin','hero'],['face','hero','corrin'],
    ['say','corrin','In the war, we found out one thing. It can’t eat a song while somebody’s still singing it.'],['say','corrin','So we sang in shifts, on the walls, all night.'],['wait',.4],   // 1
    ['hold','corrin',''],['face','corrin','down'],['pose','corrin','point'],['wait',.4],                      // 2: past the barn, without looking there
    ['say','corrin','There’s a tree beyond the barn, at the grey place. It moved last night. Trees don’t.'],['say','corrin','I think it’s hungry, and I think it’s coming here.'],['pose','corrin',''],['wait',.3],['face','corrin','hero'],['say','corrin','So tonight, we’re going out to sing at it.'],['wait',.4],
    ['ask',[
      ['“Sing at it?”',[['say','corrin','Have you got a better idea? You can fight. That’s a different idea. Bring that as well.']]],
      ['“Who’s coming?”',[['hold','corrin','namelist'],['pose','corrin','hold2'],['say','corrin','Everyone! Dilys, the baker from the next village, the guard, two aunts.'],['say','corrin','Ilan has a pot to hit. Mara has a bigger pot.'],['pose','corrin',''],['hold','corrin','']]]]],
    ['wait',.4],['say','corrin','I’ll start, and they’ll come in on ‘Get up, get up’.'],['say','corrin','You keep the things away that don’t like music.'],   // 4
    ['ask',[['“Let’s sing.”',[]],['“I need to get ready.”',[]]]],['wait',.3],['hold','corrin','namelist'],['pose','corrin','hold2'],['face','corrin','down'],['wait',.8]],
  end:[['hold','corrin','namelist'],['pose','corrin','hold2'],['face','corrin','down'],['note','quest','begun']],after:ihCard()};

/* scene 10, between the second and the third wave. Everybody's afraid, and they sing anyway, badly. Skipping stops at the answer: it comes back in the last act */
const YNSTILL=[...YNSING(0),['airout'],...ynSeat(),['pose','corrin',''],['place','corrin',-6,-4],['hold','corrin','lute'],['pose','corrin','lute'],['face','corrin','hero'],['face','aunt1','right'],['face','aunt2','left'],ynT({x:16,y:-32}),['colour',.45]];
DRSCENES.night={...YNBASE,hour:20.4,colour:.75,hero:[4,58],look0:[2,20],look:[2,-8],wide:-8,last:true,
  cast:{...YNCAST,brom:{...YNBROM,at:[17,37]}},things:YNSEATS,
  set:[...ynSeat(),...YNSING(.45),['face','corrin','down'],['pose','corrin','seatlute'],['hold','corrin','lute'],['face','brom','up'],['face','hero','up'],ynT({x:24,y:-44})],
  steps:[
    ['while',[['say','aunt1','Get up, get up, the bread’s still warm.',2.4],['wait',.3],['say','guard','There’s one more road, and then the storm.',2.4],['wait',1.2]],['near',[2,38],8]],
    ['look',[2,-8],1.2],['wait',.6],
    ...YNREST.map(i=>['sing',i,0]),['pose','ilan','seat'],['pose','mara','seat'],['pose','corrin',''],['place','corrin',-6,-4],['pose','corrin','lute'],['face','corrin','down'],['sing','corrin',1.6],   // 6: alone
    ['say','corrin','They came in the spring, and they…'],
    ['sing','corrin',0],['airout'],['wait',.5],['face','aunt1','right'],['face','aunt2','left'],                // 7: one after the other, they go out
    ['all',['colour',.45,1],['call',ynDust],ynT({x:20,y:-38}),['seq',['wait',.35],ynT({x:16,y:-32}),['call',ynDust]],['wait',1.5]],
    ['face','corrin','hero'],['say','corrin','No. Not now. Not NOW. It’s gone. I’ve got nothing.'],['say','corrin','Give me something, anything, as long as it’s true!'],
    ['stop',YNSTILL],
    ['ask',[                                                                     // 9
      ['“A girl told her father who he was, for three days.”',[['face','ilan','mara'],['wait',1]]],
      ['“We were afraid, and we came anyway.”',[['pose','guard','wipe'],['wait',1],['pose','guard','seat'],['sing','guard',2.2],['wait',.6]]]],'night'],
    ['face','corrin','down'],['sing','corrin',.9],['wait',1.3],['sing','corrin',2.6],['wait',1],...ynSeat(),...YNSING(1),['sing','corrin',1.6],   // 10: badly, and then well
    ['all',['colour',.85,2],['seq',['flood',26],['wait',2]]],['flood',7],['wait',.8]],
  end:[...ynSeat(),...YNSING(.7),['place','corrin',-6,-4],['hold','corrin','lute'],['pose','corrin','lute'],['face','corrin','down'],ynT({x:16,y:-32}),['colour',.85],['flood',7],['note','wave',3]],after:ihCard(2)};

/* scene 11. We gave it something, and it gave something back */
const ynUp=YNALL.map(i=>['face',i,'up']);
DRSCENES.leaf={...YNBASE,hour:21,colour:.5,hero:[46,8],look0:[13,-10],look:[9,-34],wide:4,box:[-60,-27,60,62],last:true,
  cast:{...YNCAST,brom:{...YNBROM,at:[41,-13]}},things:YNSEATS,
  set:[...ynSeat(),...YNSING(.8),['place','corrin',-6,-4],['hold','corrin','lute'],['pose','corrin','lute'],['face','brom','up'],['face','hero','left'],ynT({x:16,y:-32,shield:1})],
  steps:[
    ['near',[23,-18],6],['face','hero','up'],['look',[9,-34],1],                // you stand before it
    ['call',()=>{const T=drS.tree;for(let i=0;i<34&&!drCalm();i++){const a=i/34*TAU;parts.push({x:drS.x+T.x+cos(a)*38,y:drS.y+T.y+1,z:32-sin(a)*38,vx:cos(a)*22,vy:0,vz:-sin(a)*22+6,g:0,t:0,l:.9,c:i%2?'#8fd8ff':'#e4f6ff',s:2})}}],ynT({shield:0}),['wait',.4],ynT({bent:true}),['wait',1.1],   // 1
    ...YNALL.map(i=>['sing',i,.25]),['wait',.6],...YNSING(0),['pose','corrin','hold'],...ynUp,['under','corrin',true],['wait',1],       // 2
    ynT({leaf:true,lit:true}),['bloom',[34,-88],112,1.5],                         // 3: only as far as the fire
    ['face','brom','up'],['say','brom','Nobody had to step in front of anyone tonight. I could get used to that.'],['wait',.6],   // 4
    ['all',['walk','mara',[-1,-31],32],['seq',['wait',.9],['walk','ilan',[-22,0],20]]],['face','mara','up'],['face','ilan','mara'],['wait',1],['face','mara','down'],['wait',.3],   // 5: she walks past everybody, right up to it. He lets her go. She looks, and then she tells them
    ['say','mara','It’s got a leaf. It’s only one. But it’s GREEN.'],['wait',.5],['face','mara','up'],['wait',.5],
    ['pose','corrin','lute'],['say','corrin','I’ve sung to kings. I’ve sung at the end of a war.'],['say','corrin','Nobody ever grew me a leaf.'],['wait',.6],   // 6
    ['ask',[
      ['“What happened?”',[['face','corrin','hero'],['say','corrin','We gave it something. It wasn’t trying to hurt us.'],['say','corrin','It was… no. I don’t know yet. I nearly had it.']]],
      ['“It was the song.”',[['face','corrin','hero'],['say','corrin','It wasn’t MY song. I’d lost mine. It was the bit that you gave me.']]]]],
    ['wait',.4],['do',[20,-27],'Touch',12,true],['walk','hero',[20,-25],24],['face','hero','up'],['pose','hero','reach'],['look',[14,-34],.6],   // 8
    ['call',()=>{const T=drS.tree,[a,b]=ynLeafAt(T);T.leaf=false;T.small=true;drS.fall={x:a,y:b,x1:hero.x-drS.x,y1:hero.y-drS.y-9,t:drS.t,l:1.2}}],['wait',1.2],
    ['pose','hero','carry'],['hold','hero','leafy'],['leaf','in'],['wait',1.8],['leaf','out'],['wait',.5],['fade'],['wait',.3]],
  /* it's morning. The tree stays, and most of them have gone to breakfast */
  end:[...YNALL.map(i=>['sing',i,0]),...['dilys','baker','aunt1','aunt2','guard'].map(i=>['out',i,true]),['pose','hero',''],['hold','hero',''],['place','mara',-1,-31],['pose','mara',''],['face','mara','up'],['place','ilan',-11,-26],['pose','ilan',''],['face','ilan','mara'],['place','corrin',-6,-4],['hold','corrin','lute'],['pose','corrin','lute'],['face','corrin','up'],['set','fall',null],ynT({x:16,y:-32,shield:0,bent:true,leaf:false,small:true,lit:true,calm:true}),['set','hour',7.4],['bloom',[34,-88],112],['colour',.8],['note','trinket','leaf']],after:ihCard(2)};
