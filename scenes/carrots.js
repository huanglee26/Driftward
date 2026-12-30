/* "Mara doesn't like carrots": Corrin's Tale, act 1, quest 3, the return. The table is section 6 of the staging guide; the words are the words chat's.
   One sentence: a father doesn't know his daughter, and a bowl of soup brings him back. */
DRSCENES.carrots={at:[52.15,-4.37],hour:18.5,colour:.5,clear:104,room:46,hero:[4,74],look0:[5,36],look:[6,2],
  cast:{
    ilan:{name:'Ilan',at:[17,3],look:{skin:'#e8b890',hair:'short',haircol:'#4a3020',eyes:'#6a4a2a',outfit:'apron',cloth:'#4f6f8f',trim:'#a8733e',pants:'#4a4038',extras:['beard']}},
    mara:{name:'Mara',age:'child',at:[-21,6],look:{skin:'#f2c79a',hair:'long',fringe:'straight',haircol:'#5a3a24',eyes:'#6a4a2a',outfit:'coat',cloth:'#d8453a',trim:'#f0d8a0',pants:'#4a3f5c'}},
    corrin:{name:'Corrin',at:[37,-6],look:{skin:'#f2c79a',hair:'bun',fringe:'swept',haircol:'#c8c8d2',eyes:'#4a7a5a',outfit:'dress',cloth:'#5a7a4a',trim:'#d8a840',collar:'#fff3d6'}}},
  things:[{art:'house',at:[2,-40],r:26,dep:14},{art:'pot',z:.75,at:[17,-7],r:8,dep:7,lamp:.45,up:4,steam:1},{art:'bench',z:.85,at:[-20,7],by:-6,r:12,dep:4},{art:'lantern',at:[45,-10],r:3,dep:4,lamp:.45,up:16}],
  set:[['face','ilan','up'],['pose','ilan','stir'],['face','mara','right'],['pose','mara','seat'],['face','corrin','left'],['pose','corrin','write'],['hold','corrin','paper']],
  steps:[
    ['near',[6,6],27],                                                           // 1: the player walks up to the fire. Then only the camera moves
    ['all',['look',[6,2],1],['aside','hero',[-40,-30,40,20],[3,26]]],['face','hero','ilan'],['wait',.4],
    ['pose','ilan',''],['face','ilan','hero'],                                   // 2
    ['say','ilan','You must be hungry. There’s soup.'],['wait',.4],
    ['face','ilan','up'],['pose','ilan','stir'],['wait',.4],                     // 3
    ['say','ilan','I don’t know why I made so much. I’m on my own.'],
    ['face','mara','down'],['pose','mara','seatdown'],['wait',.8],               // 4: she turns away from him
    ['pose','ilan','give'],['hold','ilan','bowl'],['face','ilan','down'],        // 5
    ['do','ilan','Take',34],                                                     // 6: the player carries it. Nothing hurries
    ['hold','ilan',''],['pose','ilan',''],['hold','hero','bowl'],['pose','hero','carry'],
    ['do','mara','Give',22],
    ['hold','hero',''],['pose','hero',''],['face','hero','mara'],['hold','mara','bowl'],['face','mara','right'],['pose','mara','lapdown'],['wait',.4],   // 7: she turns back to her father
    ['walk','hero',[1,27],24],['face','hero','up'],                              // two steps back: the middle is theirs
    ['face','ilan','mara'],['pose','ilan','rub'],['wait',.4],
    ['say','ilan','I put the carrots on the side, because Mara doesn’t…'],
    ['still',true],['pose','ilan',''],['pose','corrin','hold'],['wait',2],['still',false],                                  // 8: everybody stops, even the ladle
    ['pose','mara','lap'],['wait',.3],                                           // she hears it before he does
    ['walk','ilan',[10,5],22],['face','ilan','mara'],['wait',.3],               // 9: one step
    ['say','ilan','Mara doesn’t like carrots.'],['wait',.4],
    ['walk','ilan',[-5,12],40],['face','ilan','left'],                          // 10
    ['hold','mara',''],['put','bowl',{art:'bowl',z:.7,at:[-27,7],lift:6,by:-5}],['pose','mara',''],['place','mara',-20,12],['all',['colour',1,1.5,'mara'],['walk','mara',[-12,12],22]],
    ['face','mara','right'],['face','ilan','left'],['pose','ilan','hold2'],['pose','mara','hold2'],['wait',.4],   // 11
    ['say','ilan','Mara.',1.2],['wait',1.2],
    ['ask',[                                                                     // 12
      ['Say nothing',[['say','mara','You’re squashing me, Dad.'],['say','ilan','Yes. I know. I’m going to do it for a bit longer.']]],
      ['“Welcome back.”',[['say','ilan','Have I been away? …I have, haven’t I?'],['say','mara','Only since Tuesday.']]]]],
    ['wait',.4],['look',[12,0],1],
    ['face','corrin','up'],['pose','corrin','down'],['wait',1.2],['pose','corrin','hold'],['face','corrin','left'],['wait',.3],   // 13: she turns her back, to the lamp
    ['say','corrin','He got it back because she stood there, and told him, and told him.'],
    ['wait',.8],['say','corrin','Three days. She’s seven.'],                     // 14
    ['wait',.4],['face','corrin','left'],['pose','corrin','write'],['wait',.6],  // 15
    ['say','corrin','I’m going to write that down before I lose it.'],
    ['pose','ilan',''],['pose','mara',''],['all',['walk','mara',[-25,9],22],['walk','ilan',[-14,9],22]],['wait',.3]],
  /* true afterwards, played or skipped */
  end:[['colour',1],['place','mara',-25,6],['place','ilan',-14,6],['face','mara','right'],['face','ilan','left'],['pose','mara','lap'],['hold','mara','bowl'],['pose','ilan','seat'],['hold','ilan',''],['hold','hero',''],['pose','hero',''],
    ['pose','corrin','write'],['hold','corrin','paper'],['face','corrin','left'],['note','quest','done']],
  /* the bread comes when the player leaves the fire, not before */
  after:S=>{S.was??=[hero.x,hero.y];const d=hypot(hero.x-S.was[0],hero.y-S.was[1]);if(!S.bread&&S.after>1&&d>12){S.bread=time;(S.facts??={}).bread=3;drBubble(S.cast.mara,'It’s soup bread. It’s only good with soup. But you can have it.',false)}
    if(S.bread&&!S.card&&time-S.bread>5||!S.bread&&!S.card&&S.after>25){S.card=true;drBubble(null);S.done?.('card')}}};
