/* Seven quiet scenes of Corrin's Tale, act 1, round the Morning Door. The words chat's staging of act 1, scenes 1 to 4, 6, 7 and 9.
   The inn, the road and the shirts are stand-ins, drawn in code. Names begin with ih. */
const ihCan=(w,h,d)=>{const[v,g]=cv(w,h);d((x,y,a,b,q)=>{g.fillStyle=q;g.fillRect(x,y,a,b)},g);return v},IHO='#2b2030';
/* the inn from the front: windows only. The door is in the porch, on the side of the morning */
DRMAKE.inn=()=>ihCan(90,62,(f,g)=>{f(4,32,72,30,IHO);f(5,33,70,28,'#e4d6b8');for(let i=0;i<70;i+=2)for(let j=0;j<28;j+=2)if(H(i,j,3401)>.8)f(5+i,33+j,3,1,'#cdbb96');f(5,57,70,4,'#9a9488');for(let i=0;i<70;i+=7)f(5+i,57,1,4,'#7c766c');f(5,33,70,2,'#b8a67e');
  for(let r=0;r<30;r++){const a=2+round((29-r)*.45),b=78-round((29-r)*.45);f(a,3+r,b-a,1,IHO);if(r>0){f(a+1,3+r,b-a-2,1,r%5===4?'#4a5468':'#66748c');if(r%5!==4)for(let x=a+1+(r/5|0)%2*4;x<b-2;x+=8)f(x,3+r,1,1,'#4a5468')}}f(1,32,78,2,IHO);
  f(14,0,9,9,IHO);f(15,1,7,8,'#a8a094');f(15,1,7,2,'#7c766c');
  for(const x of[14,44]){f(x-1,39,16,14,IHO);f(x,40,14,12,'#7a5028');f(x+1,41,12,10,'#ffdf8a');f(x+1,46,12,1,'#7a5028');f(x+6,41,2,10,'#7a5028');f(x-2,53,18,2,'#96643a');for(const u of[1,5,9,12])f(x+u-1,51,2,2,['#d8453a','#ffd25e','#e88aa8'][u%3])}
  f(33,36,1,4,IHO);f(30,40,9,8,IHO);f(31,41,7,6,'#e8d8a8');f(32,44,5,1,'#f2a93a');f(33,43,3,1,'#f2a93a');f(31,45,7,2,'#4a8fb8');
  /* the porch on the right, open to the east */
  f(72,36,18,26,IHO);for(let r=0;r<8;r++)f(71+round(r*.2),34+r,19-round(r*.2),1,r?'#58657c':IHO);f(73,42,12,19,'#d6c6a4');f(73,42,12,1,'#b8a67e');f(83,43,6,18,'#3a2418');f(84,44,4,17,'#6a4426');f(85,45,3,16,'#ffd98a')});
DRMAKE.step=()=>ihCan(14,5,f=>{f(0,0,14,5,IHO);f(1,1,12,2,'#b8b2a6');f(1,3,12,1,'#8a8478')});
DRMAKE.lute=()=>ihCan(13,9,f=>{f(0,2,8,7,IHO);f(1,3,6,5,'#c8813e');f(1,3,6,1,'#e0a05a');f(3,5,2,2,'#3a2010');f(7,3,4,2,IHO);f(7,2,5,2,'#5a3218');f(10,0,3,3,IHO);f(11,1,1,1,'#c8813e')});
DRMAKE.lcase=()=>ihCan(17,8,f=>{f(0,1,17,7,IHO);f(1,2,15,5,'#5a3a4a');f(1,2,15,1,'#7a5468');f(7,3,3,2,'#e0b84a')});
DRMAKE.scroll=()=>ihCan(8,6,f=>{f(0,0,8,6,IHO);f(1,1,6,4,'#f4e6c0');f(0,1,2,4,'#d8c48c');f(6,1,2,4,'#d8c48c');f(3,2,2,2,'#c8453a')});
DRMAKE.cardup=()=>ihCan(6,8,f=>{f(0,0,6,8,IHO);f(1,1,4,6,'#ffe9a0');f(2,3,2,2,'#6ab0e0')});
DRMAKE.mstone=()=>ihCan(8,11,f=>{f(1,0,6,11,IHO);f(0,2,8,9,IHO);f(2,1,4,9,'#a8a69c');f(1,3,6,7,'#a8a69c');f(1,8,6,2,'#6f9a52');f(3,4,2,1,'#6a685e')});
DRMAKE.road=()=>ihCan(330,34,f=>{for(let x=0;x<330;x++){const a=round(5+sin(x/19)*3+sin(x/7)*1),b=round(29+sin(x/23+2)*3);f(x,a,1,b-a,'#b89a68');f(x,a,1,1,'#9a7f52');f(x,b-1,1,1,'#9a7f52');for(const c of[12,21])f(x,round(c+sin(x/21)*2.5),1,2,'#a5885a');if(H(x,1,3402)>.8)f(x,a+4+floor(H(x,2,3403)*(b-a-7)),2,1,H(x,3,3404)>.5?'#cdb486':'#8f774c')}});
/* eleven shirts, all in different sizes, moving in the wind */
const IHSH=[[7,9,'#e8e4da'],[9,11,'#7a94b8'],[6,8,'#d8b06a'],[10,12,'#e8e4da'],[8,9,'#a85a4a'],[5,7,'#e8e4da'],[9,12,'#6a8a5a'],[7,10,'#cfc4e0'],[11,12,'#e8e4da'],[6,9,'#8a6a4a'],[8,10,'#e0a8a0']];
const ihLine=(S,x0,y)=>{const t=drCalm()?0:S.anim||0;for(const p of[-60,0,60]){dot(x0+p-1,y-17,3,IHO);for(let i=0;i<17;i++){dot(x0+p-1,y-i,3,IHO)}for(let i=1;i<17;i++)dot(x0+p,y-i,1,'#96643a')}for(let i=-60;i<=60;i++)dot(x0+i,y-15+round(sin((mod(i+60,60))/60*Math.PI)*1.6),1,'#5a4a3a');
  let x=x0-57;IHSH.forEach(([w,h,c],i)=>{const r=hrRamp(c),top=y-14+round(sin(mod(x+w/2-x0+60,60)/60*Math.PI)*1.6);for(let j=0;j<h;j++){const k=round(sin(t*2.4+i*.8+j*.25)*j*.16),a=j<3?-2:0,b=j<3?w+4:w;ctx.fillStyle=IHO;ctx.fillRect(X(x+a+k-1),Y(top+j),(b+2)*K,K);ctx.fillStyle=j===0?r.L:r.B;ctx.fillRect(X(x+a+k),Y(top+j),b*K,K);ctx.fillStyle=r.S;ctx.fillRect(X(x+a+k+b-2),Y(top+j),2*K,K)}dot(x+1,top-1,1,'#c89a5a');dot(x+w-2,top-1,1,'#c89a5a');const k=round(sin(t*2.4+i*.8+h*.25)*h*.16);ctx.fillStyle=IHO;ctx.fillRect(X(x+k-1),Y(top+h),(w+2)*K,K);x+=w+3})};
/* the morning comes in from the right */
const ihSun=(S,x,y)=>{ctx.save();ctx.globalCompositeOperation='lighter';for(let i=0;i<3;i++){ctx.globalAlpha=.07;ctx.fillStyle='#ffd27a';ctx.beginPath();ctx.moveTo(X(x-4),Y(y-16+i*2));ctx.lineTo(X(x+130),Y(y-62+i*9));ctx.lineTo(X(x+130),Y(y+34-i*9));ctx.lineTo(X(x-4),Y(y+3-i*2));ctx.fill()}ctx.restore()};

const IHAT=[52.15,-4.37],IHC=DRSCENES.carrots.cast,IHDIL={name:'Dilys',look:DRSCENES.page5.cast.dilys.look},ihCor=(x,y,o={})=>({name:'Corrin',at:[x,y],look:IHC.corrin.look,...o});
const IHYARD=[{art:'inn',at:[-18,-12],r:40,dep:12},{art:'step',at:[33,-9],by:-6,shade:0}];
const ihCard=(w=1.2)=>S=>{if(!S.card&&S.after>w){S.card=true;S.done?.('card')}};
const IHBASE={at:IHAT,colour:1,clear:104,room:60,last:true};
const ihRoad={...IHBASE,wide:-9,hour:15.5,look:[4,2],things:[{art:'road',at:[0,34],by:-1000,shade:0},{art:'bench',z:.85,at:[0,4],by:-6,r:12,dep:4},{art:'mstone',at:[34,8],r:3,dep:3},{art:'lcase',at:[-19,9],by:-2,shade:0}]};
const VERSE1='They came in the spring, and they came without names,';

/* scene 1. A singer loses her own song, because you came */
DRSCENES.song={...ihRoad,hero:[6,62],look0:[4,30],cast:{corrin:ihCor(-3,3)},
  set:[['face','corrin','right'],['pose','corrin','seatlute'],['hold','corrin','lute'],['sing','corrin',1.6]],
  steps:[
    ['while',[['sing','corrin',1.6],['pose','corrin','seatlute'],['say','corrin',VERSE1,2.8],['say','corrin','and they… and they…',1.8],['sing','corrin',0],['air'],['pose','corrin','seatshake'],['wait',1.6]],['do',[4,8],'Talk',26,true]],   // she never looks up
    ['all',['look',[6,2],1],['seq',['sing','corrin',1.6],['pose','corrin','seatlute'],['say','corrin',VERSE1]]],['say','corrin','and they… and they…'],   // 1, 2
    ['sing','corrin',0],['air'],['pose','corrin','seatflat'],['wait',.8],        // 3: the notes stop in the air, and fall
    ['face','corrin','hero'],['pose','corrin','lap'],                            // 4
    ['say','corrin','Sorry. I had it a moment ago.'],['say','corrin','I’ve sung this two hundred times. I WROTE it.'],['wait',.4],
    ['ask',[
      ['“Are you all right?”',[['say','corrin','I’m a singer who has forgotten the words.'],['say','corrin','It’s like a baker who can’t find the bread.'],['wait',.4],['say','corrin','Wait. Show me your hand.']]],
      ['“They fell, and got up?”',[['pose','corrin','seat'],['hop','corrin'],['say','corrin','And got up! Yes! Thank you.'],['wait',.4],['say','corrin','How did you… Wait. Show me your hand.']]]]],
    ['hold','corrin',''],['put','lute',{art:'lute',at:[-4,4],lift:7,by:1}],['wait',.3],['come','corrin','hero',11],['face','corrin','hero'],['face','hero','corrin'],   // 6
    ['pose','hero','give'],['mark','hero',true],['pose','corrin','hold2'],['wait',1.5],['pose','corrin','give'],
    ['say','corrin','That’s the Mark. I saw it on every one of them, before they vanished.'],   // 7
    ['say','corrin','A few people have it again, since the spring.'],['wait',.4],
    ['say','corrin','But my song never stopped for any of them. It stopped for you.'],['wait',1.2],
    ['ask',[                                                                     // 8
      ['“Who were they?”',[['say','corrin','The Undying. They won us the war.'],['say','corrin','They died, and got up, and complained about it.'],['wait',.4],['say','corrin','And one morning, there was only their washing on the line.']]],
      ['“It just appeared.”',[['say','corrin','It always just appears. That’s what they said, too.'],['say','corrin','They were as surprised as you are.']]]]],
    ['wait',.4],['mark','hero',false],['pose','hero',''],['pose','corrin',''],['walk','corrin',[-3,9],24],['take','lute'],['hold','corrin','lute'],['pose','corrin','lute'],['face','corrin','hero'],['wait',.3],   // 9
    ['say','corrin','I need to know if it’s real. Theirs could put a living creature on a card.'],
    ['say','corrin','Would you show me? Anything will do. Something small.'],
    ['ask',[['“I’ll show you.”',[]],['“Not now.”',[]]]],['wait',.3],
    ['place','corrin',-3,3],['face','corrin','right'],['pose','corrin','seatflat'],['hold','corrin','lute'],['wait',1]],
  end:[['mark','hero',false],['pose','hero',''],['sing','corrin',0],['place','corrin',-3,3],['face','corrin','right'],['pose','corrin','seatlute'],['hold','corrin','lute'],['note','quest','begun']],after:ihCard()};

/* scene 2. Somebody who has only sung about it sees it with her own eyes */
DRSCENES.small={...ihRoad,card:'slime',hero:[8,62],look0:[4,30],cast:{corrin:ihCor(-3,3)},
  set:[['face','corrin','right'],['pose','corrin','seatlute'],['hold','corrin','lute']],
  steps:[
    ['near',[4,8],34],['hold','corrin',''],['put','lute',{art:'lute',at:[-4,4],lift:7,by:1}],['pose','corrin',''],['place','corrin',-3,9],['face','corrin','hero'],['wait',.3],   // 1: she gets up when she sees you
    ['do','corrin','Show',34],['look','hero',1],['come','corrin','hero',12],['face','corrin','hero'],['face','hero','corrin'],['pose','hero','give'],['hold','hero','cardup'],['card','in'],['pose','corrin','hold2'],['wait',.8],   // 2
    ['say','corrin','Let me see. …Oh. Look at it. It isn’t even angry.'],['wait',1.2],
    ['card','out'],['hold','hero',''],['pose','hero',''],['pose','corrin',''],['hop','corrin'],['wait',.4],   // 3: her manners
    ['say','corrin','It’s real, then. I’m Corrin. Corrin Ashvale.'],['say','corrin','I should have said that first. I’m usually better at beginnings.'],['wait',.4],
    ['ask',[
      ['“What does it mean?”',[['say','corrin','I don’t know. I only know that it means something. That’s most of my job.']]],
      ['“So am I one of them?”',[['say','corrin','They never remembered to pay for anything. Do you?'],['wait',1.5]]]]],
    ['wait',.4],['walk','corrin',[-12,12],26],['face','corrin','left'],['pose','corrin','mend'],['wait',.9],['pose','corrin',''],['come','corrin','hero',12],['face','corrin','hero'],['pose','corrin','give'],['hold','corrin','scroll'],   // 5: from her case
    ['say','corrin','Come and see me, will you? I live at an inn by the sea, with its door on the wrong side.'],
    ['say','corrin','The Morning Door. Here, this scroll goes there and back.'],
    ['say','corrin','I’d like to finish my song, and I think I’d rather not be alone while I do it.'],
    ['do','corrin','Take',34],['hold','corrin',''],['pose','corrin',''],['hold','hero','scroll'],['pose','hero','carry'],['wait',.6],['hold','hero',''],['pose','hero',''],['face','hero','corrin'],   // 6
    ['walk','corrin',[-11,12],26],['take','lute'],['face','corrin','left'],['pose','corrin','mend'],['wait',.8],   // 7: she packs up her lute
    ['ask',[['“What’s the song for?”',[['pose','corrin','hold'],['still',true],['wait',1.5],['still',false]]]]],
    ['pose','corrin',''],['face','corrin','hero'],['wait',.3],                   // 8: she looks at you, not at the lute
    ['say','corrin','What’s it FOR? …Two hundred times, and nobody has ever asked me that.'],['wait',.8],
    ['say','corrin','So that they aren’t gone. I think.'],['wait',.4],['say','corrin','Ask me again when it’s finished.'],
    ['set','cased',true],['walk','corrin',[-70,20],30],['out','corrin',true],['wait',.6]],
  end:[['hold','hero',''],['pose','hero',''],['out','corrin',true],['hold','corrin',''],['place','corrin',-70,20],['face','corrin','left'],['pose','corrin',''],['set','cased',true],['note','scroll',true]],after:ihCard()};
{const T=DRSCENES.small.things=ihRoad.things.map(q=>q.art==='lcase'?{at:q.at,by:-2,draw:(S,x,y)=>{if(!S.cased)spr(drArt('lcase'),round(x-8),round(y-8))}}:q)}

/* scene 3. Somebody here is still waiting */
DRSCENES.shirts={...IHBASE,hour:7.6,box:[-60,-8,70,64],hero:[40,56],look0:[34,26],look:[26,-2],cast:{dilys:{...IHDIL,at:[34,-12]}},
  things:[...IHYARD,{at:[-20,-72],draw:ihLine},{at:[30,-10],by:200,draw:ihSun}],
  set:[['face','dilys','down'],['pose','dilys','rub']],
  steps:[
    ['near',[34,6],34],['look',[-52,-66],1],['look',[14,-66],2.5],['look',[24,-4],1.2],['wait',.3],   // 1: all eleven, and then the door
    ['face','dilys','hero'],['say','dilys','You’re the one with the hand.'],['say','dilys','She’s told me. Four times. Wipe your feet.'],['wait',.4],   // 2
    ['ask',[
      ['“Whose shirts are those?”',[['face','dilys','down'],['pose','dilys','rub'],['say','dilys','They went out one night, and said, ‘Back for breakfast.’'],['wait',.8],['say','dilys','That’s all. They’ll want them.']]],   // she doesn't look at them
      ['“Why is the door on that side?”',[['say','dilys','So the morning can find it.']]]]],
    ['wait',.6],['pose','dilys',''],['walk','dilys',[25,-13],16],['out','dilys',true],                 // 4: she leaves the door open
    ['near',[31,-6],9],['gone',true],['wait',1]],
  end:[['out','dilys',true],['place','dilys',25,-13],['face','dilys','left'],['pose','dilys',''],['gone',true],['note','seen','inn']],after:ihCard(.8)};

/* scene 4. She has an explanation, and she's glad of it */
const ihFly=(i,x,y,r,s)=>['put','f'+i,{art:'sheet',at:[x,y+30],lift:30,by:20,fly:[r,s,i*1.7],shade:0}],ihLie=(i,x,y)=>['put','f'+i,{art:'sheet',at:[x,y],by:-40,shade:0}];
DRSCENES.window={...IHBASE,hour:9,clear:260,inside:pfInside,open:true,wide:-6,zoom:[6,5],box:[-66,-6,66,53],hero:[4,49],look0:[5,18],look:[4,10],cast:{corrin:ihCor(-6,22)},
  things:[{art:'table',at:[6,8],r:12,dep:7,shade:0},{art:'stool',at:[-13,7],by:-3,r:4,dep:3,shade:0}],
  set:[ihFly(1,-14,2,9,1.9),ihFly(2,16,-6,11,1.5),ihFly(3,2,14,13,1.2),['face','corrin','right'],['pose','corrin','reach']],
  steps:[
    ['while',[['pose','corrin','reach'],['walk','corrin',[2,20],34],['hop','corrin'],['wait',.7],['walk','corrin',[-12,20],34],['hop','corrin'],['wait',.7]],['near',[0,16],25]],   // she tries to catch a page, and misses
    ['pose','corrin',''],['all',['look',[4,10],1],['come','corrin','hero',14]],['face','corrin','hero'],['face','hero','corrin'],['hop','corrin'],['wait',.4],   // 1: much too cheerful
    ['say','corrin','There you are! It’s not my memory. It’s the wind.'],['say','corrin','I write everything down, every verse, and this morning the window was open.'],['wait',.4],
    ['ask',[
      ['“How many pages?”',[['say','corrin','Five. They’ll be all over the meadow by now.'],['say','corrin','Paper loves to travel. It gets that from me.']]],
      ['“You can’t remember them?”',[['say','corrin','I’m sixty. I remember what I had for lunch, and the war. The middle’s a bit thin.']]]]],
    ['wait',.4],['walk','corrin',[-15,14],40],['walk','corrin',[-14,-7],40],['walk','corrin',[8,-8],40],['face','corrin','up'],['pose','corrin','reach'],['wait',.4],['set','open',false],ihLie(1,-20,20),ihLie(2,24,16),ihLie(3,2,32),['wait',.6],   // 3: she closes the window
    ['pose','corrin',''],['walk','corrin',[13,-8],20],['face','corrin','down'],['wait',.5],['face','corrin','up'],['pose','corrin','reach'],['wait',.7],['pose','corrin',''],['face','corrin','hero'],['wait',.3],   // she checks that it's closed
    ['say','corrin','Would you fetch them? If something is sitting on one, ask it nicely.'],['say','corrin','And then ask it the other way.'],
    ['ask',[['“I’ll find them.”',[]],['“Not now.”',[]]]],['wait',.6]],
  end:[['set','open',false],ihLie(1,-20,20),ihLie(2,24,16),ihLie(3,2,32),['place','corrin',13,-8],['face','corrin','up'],['pose','corrin',''],['note','quest','begun']],after:ihCard()};

/* scene 6. He's kind to her, and that's the terrible part */
DRSCENES.child={...IHBASE,hour:12,hero:[12,64],look0:[10,34],look:[12,6],
  cast:{ilan:{...IHC.ilan,at:[-10,17]},mara:{...IHC.mara,at:[-2,18]},corrin:ihCor(26,-12,{out:true})},
  things:[...IHYARD,{at:[-26,16],draw:(S,x,y)=>{const s=HMART.cart,p=nlArt('pot');shade(SH.m,x,y-1,.25);for(const[u,v]of[[-5,-9],[4,-10]])ctx.drawImage(p,X(x+u-5),Y(y+v-9),10*K,11*K);spr(s,round(x-s.width/2),round(y-s.height))}}],
  set:[['patch','ilan',24,.55],['face','ilan','down'],['face','mara','left'],['pose','mara','hold2']],
  steps:[
    ['near',[6,18],32],['all',['look',[10,8],1],['seq',['pose','mara',''],['all',['walk','mara',[7,23],20],['walk','ilan',[-2,22],19]]]],   // 1: she pulls him over
    ['face','mara','hero'],['face','ilan','hero'],['wait',.3],
    ['say','mara','This is my dad. He’s called Ilan. He mends pots. I’m Mara.'],['say','mara','You have to tell him that, because he’s forgotten.'],['wait',.4],
    ['say','ilan','She’s a lovely child.'],['say','ilan','I keep telling her that her father must be looking for her.'],['wait',1.5],   // 2
    ['face','ilan','mara'],['pose','ilan','give'],['wait',.4],['pose','ilan',''],['walk','ilan',[-5,22],12],['wait',.8],['face','mara','ilan'],['walk','mara',[3,23],12],['face','mara','left'],['pose','mara','hold2'],['wait',.6],   // 3: he takes his sleeve back. She takes it again
    ['face','ilan','hero'],
    ['ask',[
      ['“She’s your daughter.”',[['say','ilan','So she says. I’d be very lucky, wouldn’t I?']]],
      ['“When did it start?”',[['face','mara','hero'],['say','mara','When we slept by the grey place.'],['say','mara','I had my blanket over my head. Dad gave me his, too.']]]]],
    ['wait',.4],['place','corrin',34,-10],['out','corrin',false],['face','corrin','down'],['look',[16,2],.8],['wait',.5],   // 5: she stands still in the doorway
    ['say','corrin','I’ve seen this. All through the war, I saw this.'],['say','corrin','But it’s over. It’s supposed to be OVER.'],['wait',.8],
    ['all',['look',[12,12],.8,15],['come','corrin','hero',15]],['under','corrin',true],['face','corrin','hero'],['face','hero','corrin'],['wait',.3],            // 6: quietly
    ['say','corrin','Something is still sitting out there, in the place where they slept.'],['say','corrin','In the war, when we drove those things off, it sometimes came back.'],['wait',.8],['say','corrin','Not always. Sometimes.'],['under','corrin',false],
    ['ask',[['“Where did they sleep?”',[]],['“Give me a moment.”',[]]]],
    ['wait',.3],['pose','mara',''],['all',['walk','ilan',[-14,20],20],['seq',['wait',.4],['walk','mara',[-5,21],20]]],['face','ilan','left'],['pose','ilan','mend'],['face','mara','left'],['pose','mara','seat'],['wait',1.4]],
  end:[['patch','ilan',24,.55],['out','corrin',false],['beside','corrin','hero',15],['under','corrin',false],['place','ilan',-14,20],['face','ilan','left'],['pose','ilan','mend'],['place','mara',-5,21],['face','mara','left'],['pose','mara','seat'],['note','quest','begun']],after:ihCard()};

/* scene 7. She sends you into danger, and she knows it */
DRSCENES.alone={...IHBASE,hour:17.9,hero:[6,74],look0:[7,38],look:[8,2],cast:{corrin:ihCor(17,3)},things:DRSCENES.carrots.things,
  set:[['face','corrin','up'],['pose','corrin','stir']],
  steps:[
    ['near',[10,8],27],['look',[8,2],1],['face','hero','corrin'],['wait',.4],    // 1: she doesn't look at you
    ['say','corrin','I asked around. Before the grey sat down by the road, people here had bad dreams.'],['say','corrin','All of them had the same one. Do you know what that means?'],['wait',.4],
    ['ask',[
      ['“A dungeon.”',[['say','corrin','And something at the bottom of it. Yes.'],['face','corrin','hero'],['pose','corrin',''],['wait',.4],['say','corrin','You’re getting good at this. I’m sorry about that.']]],
      ['“They ate the same soup?”',[['wait',.8],['pose','corrin',''],['face','corrin','hero'],['say','corrin','I like you. No. It means a dungeon, with something at the bottom of it.']]]]],
    ['wait',.4],['pose','corrin',''],['face','corrin','hero'],                   // 3: the ladle is down
    ['say','corrin','The Undying used to go into those places.'],['say','corrin','They cut their names into the wall at the very end.'],['say','corrin','If there’s one near here, I want to know what it says.'],['wait',.4],
    ['come','corrin','hero',9],['face','corrin','hero'],['face','hero','corrin'],['pose','corrin','give'],['wait',.8],   // 4: by the sleeve
    ['say','corrin','But don’t go alone. I mean it.'],['say','corrin','They could get up again. You, I’m not sure about. Find somebody to go with.'],['wait',.4],
    ['ask',[
      ['“Who?”',[['pose','corrin',''],['say','corrin','There are people on every road who are waiting to be asked.'],['say','corrin','They’ve all got a reason not to come. Ask anyway.']]],
      ['“I’m not afraid.”',[['pose','corrin',''],['say','corrin','Good. Then you won’t be afraid to ask for help.']]]]],
    ['wait',.4],['ask',[['“I’ll find somebody.”',[]],['“Not yet.”',[]]]],
    ['wait',.3],['walk','corrin',[17,3],26],['face','corrin','up'],['pose','corrin','stir'],['wait',.8]],
  end:[['place','corrin',17,3],['face','corrin','up'],['pose','corrin','stir'],['note','quest','begun']],after:ihCard()};

/* scene 9. Now she knows that it isn't only her. The friend is a stand-in for whoever walks with the player */
DRSCENES.stone={...IHBASE,hour:16.5,hero:[36,66],look0:[32,32],look:[24,0],
  cast:{corrin:ihCor(34,-5),brom:{name:'Brom',folk:'brom',at:[42,80],follow:'hero'}},things:IHYARD,
  set:[['face','corrin','down'],['pose','corrin','']],
  steps:[
    ['near',[34,2],26],['look',[24,2],1],['face','hero','corrin'],['face','corrin','hero'],['wait',.4],['face','corrin','brom'],['wait',.4],['face','corrin','hero'],['wait',.3],   // 1: she counts you
    ['say','corrin','And? What did it say?'],['wait',.4],                        // 2
    ['ask',[
      ['“Four names, and one that won’t stay.”',[['say','corrin','Won’t stay. That’s it. That’s exactly what it’s like.'],['say','corrin','I’ve been looking for that word for a week.']]],
      ['“I read it. I can’t say it.”',[['say','corrin','Because it’s gone when you open your mouth. I know. Oh, I know.']]]]],
    ['wait',.4],['place','corrin',34,-8],['face','corrin','left'],['pose','corrin','seat'],['wait',.8],   // 4: she sits down on the doorstep
    ['say','corrin','It isn’t only my song, then. It’s in the stone.'],['pose','corrin','lapdown'],['say','corrin','Something is eating them, one name at a time.'],['wait',.8],
    ['say','corrin','And stone was supposed to be the safe place.'],['wait',1.2]],
  end:[['place','corrin',34,-8],['face','corrin','left'],['pose','corrin','lapdown'],['note','quest','done']],after:ihCard()};
