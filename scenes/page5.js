/* "Page five": Corrin's Tale, act 1, quest 2, the return. Scene 5 of the words chat's staging of act 1.
   One sentence: it wasn't the wind. */
/* the room with the table, on the ground floor, drawn in code: 150 by 122, the wall is 46 high. The window is a hole, and people walk past behind it */
const PFWIN=[70,10,26,20];let pfWall=null;
const pfRoom=()=>pfWall??=(()=>{const[v,g]=cv(150,122),f=(x,y,w,h,q)=>{g.fillStyle=q;g.fillRect(x,y,w,h)},O='#2b2030';
  f(0,0,150,122,O);f(2,2,146,44,'#e6d2a6');for(let i=0;i<150;i+=3)for(let j=3;j<44;j+=3)if(H(i,j,3310)>.86)f(i,j,2,1,'#d8c08e');f(2,2,146,3,'#7a5028');f(2,5,146,1,'#5a3a22');for(const x of[2,48,144])f(x,2,4,44,'#7a5028'),f(x,2,1,44,'#96643a');f(2,40,146,6,'#96643a');f(2,40,146,1,'#b07a44');f(2,45,146,1,'#5a3a22');
  for(let j=46;j<120;j+=8){f(2,j,146,8,(j>>3)%2?'#a8794a':'#9e7044');f(2,j+7,146,1,'#7e5632');for(let x=(j*7)%37;x<148;x+=37)f(max(2,x),j,1,7,'#7e5632')}
  /* light from the window on the floor */
  g.globalAlpha=.2;for(let i=0;i<34;i++){g.fillStyle='#fff0b0';g.fillRect(66+floor(i*.35),48+i,34,1)}g.globalAlpha=1;
  /* a rug, a shelf with books and jars, a chest, a lute on the wall, the door below */
  f(56,72,48,26,'#6a2e3a');f(58,74,44,22,'#a8485a');f(61,77,38,16,'#8a3a4a');f(64,80,32,10,'#c8707a');
  f(10,14,34,3,O);f(11,14,32,2,'#a8733e');[['#8a3a4a',8],['#3a5a8a',9],['#c8a050',7],['#4a7a4a',9],['#6a4a8a',8]].forEach(([q,h],i)=>{f(13+i*4,14-h,4,h,O);f(14+i*4,15-h,2,h-1,q)});f(35,8,6,6,O);f(36,9,4,4,'#7ab0c8');f(10,30,34,16,O);f(11,31,32,14,'#8a5a34');f(11,31,32,3,'#b07a44');f(25,34,4,4,'#e0b84a');
  f(127,12,3,14,'#5a3218');f(123,24,11,13,O);f(124,25,9,11,'#c8813e');f(127,29,3,3,'#3a2010');f(126,12,5,3,O);
  f(66,114,24,8,'#5a3a22');f(68,116,20,6,'#c8a878');
  const[a,b,w,h]=PFWIN;f(a-2,b-2,w+4,h+5,'#5a3a22');f(a-1,b-1,w+2,h+2,'#96643a');f(a-3,b+h+1,w+6,2,'#b07a44');g.clearRect(a,b,w,h);return v})();
const pfInside=S=>{const x=S.x-75,y=S.y-58,[a,b,w,h]=PFWIN;ctx.fillStyle='#191420';ctx.fillRect(0,0,view.width,view.height);const r=(u,v,p,q,c)=>{ctx.fillStyle=c;ctx.fillRect(X(x+a+u),Y(y+b+v),p*K,q*K)};
  r(0,0,w,h,'#a8d8ec');r(0,2,9,2,'#e8f6fa');r(15,5,8,2,'#e8f6fa');r(0,10,w,4,'#8ab86a');r(0,12,w,8,'#6fa452');r(4,13,2,1,'#c8dc8a');r(18,14,2,1,'#c8dc8a');
  ctx.save();ctx.beginPath();ctx.rect(X(x+a),Y(y+b),w*K,h*K);ctx.clip();for(const o of Object.values(S.cast))if(o.out)drBody(o);ctx.restore();
  spr(pfRoom(),x,y);if(!S.open){r(12.5,0,1,h,'#96643a');r(0,9.5,w,1,'#96643a')}
  else for(const s of[-1,1]){/* the two halves stand open, into the room */const u=s<0?-9:w+1;r(u,-2,8,h+5,'#5a3a22');r(u+1,-1,6,h+3,'#96643a');r(u+2,1,4,8,'#bfe4f0');r(u+2,11,4,8,'#bfe4f0')}};
const PFWALL=[[27,-37],[36,-36],[26,-25],[35,-24]];
DRSCENES.page5={at:[52.15,-4.37],hour:10,colour:1,clear:260,inside:pfInside,zoom:[6,5],box:[-66,-6,66,52],hero:[6,48],look0:[5,14],look:[4,-6],
  cast:{
    corrin:{name:'Corrin',at:[-13,6],look:DRSCENES.carrots.cast.corrin.look},
    dilys:{name:'Dilys',at:[34,-29],out:true,look:{skin:'#e8b890',hair:'bun',haircol:'#6a4a34',eyes:'#4a3a2a',outfit:'apron',cloth:'#6a4a5c',trim:'#f0e6d0',pants:'#4a3f5c'}}},
  things:[{art:'table',at:[6,8],r:12,dep:7,shade:0},{art:'stool',at:[-13,7],by:-3,r:4,dep:3,shade:0}],
  set:[['face','corrin','right'],['pose','corrin','seat'],['hold','hero','pages'],['pose','hero','carry'],['face','dilys','left']],
  steps:[
    ['do',[2,8],'Give',20,true],                                                 // 1: the player brings the pages
    ['hold','hero',''],['pose','hero',''],['all',['look',[4,-6],1],['aside','hero',[-60,-10,19,30],[24,11]],
      ['seq',['pose','corrin','seatlay'],['wait',.3],['put','p1',{art:'sheet',at:[-2,8],lift:9,by:1}],['wait',.4],['put','p2',{art:'sheet',at:[4,8],lift:10,by:1.1}],['wait',.4],['put','p3',{art:'sheet',at:[10,8],lift:9,by:1.2}],['wait',.4],['put','p4',{art:'sheet',at:[15,8],lift:10,by:1.3}],['pose','corrin','seat']],
      ['say','corrin','One, two, three, four. Lovely. A bit wet.']],['face','hero','left'],['wait',.4],
    ['hold','corrin','blank'],['pose','corrin','seatshow'],['page','in'],['wait',.4],['page','flip',.6],['wait',.5],['page','flip',.6],['wait',.4],   // 2: she turns it over, and back
    ['say','corrin','And five is… five is empty.'],['wait',2],
    ['ask',[                                                                     // 3
      ['“Maybe it was never written on.”',[['face','corrin','hero'],['say','corrin','Feel it. Go on. You can feel where the pen pressed. There were words here.']]],
      ['“Did the rain wash it off?”',[['say','corrin','The rain washed all of them. The other four are only wet.']]]]],
    ['pose','corrin','seatshow'],['do','corrin','Touch',46],['face','hero','corrin'],['pose','hero','give'],['wait',.3],['page','press',1.5],['wait',1],['pose','hero',''],   // 4: for a moment, lines. Then nothing
    ['page','out',.3],['hold','corrin',''],['put','p5',{art:'blanksheet',at:[-4,8],lift:7,by:1.4}],
    ['face','corrin','down'],['pose','corrin','lapdown'],['hands','in'],['wait',.6],['hands','flip',1.2],['wait',.4],   // 5: her hands, both sides
    ['say','corrin','I wrote on this last night. I had ink on my hands.'],
    ['say','corrin','Look, I’ve still got ink on my hands.'],['hands','out',.3],['wait',.3],
    ['all',['walk','dilys',[-20,-29],15],['seq',['wait',.9],['face','corrin','up'],['pose','corrin','seat'],['wait',.7],['face','corrin','right'],['pose','corrin','seatlay'],['take','p5'],['wait',.6],['pose','corrin','seat']]],   // 6: Dilys walks past outside. The page goes under the others
    ['wait',.4],['say','corrin','Let’s not tell anyone yet. People have only just started to sleep again.'],['wait',.4],['fade']],
  /* four pages hang on the wall, and a nail for the fifth */
  end:[['place','dilys',-60,-29],['face','corrin','up'],['pose','corrin','seat'],['hold','corrin',''],['hold','hero',''],['pose','hero',''],
    ...PFWALL.map((p,i)=>['put','w'+i,{art:'wallpage',at:p,shade:0,by:-20}]),['put','nail',{art:'nail',at:[44,-41],shade:0,by:-20}],['note','quest','done']],
  after:S=>{if(!S.card&&(S.after>14||S.after>3&&hero.y-S.y>44)){S.card=true;S.done?.('card')}}};
