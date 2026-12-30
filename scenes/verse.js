/* "The verse without a name": Corrin's Tale, act 1, quest 6. Scene 12 of the words chat's staging of act 1.
   One sentence: it could be about you. The first choice that is remembered: skipping stops there. */
const VSWALL=[...PFWALL.map((p,i)=>['put','w'+i,{art:'wallpage',at:p,shade:0,by:-20}]),['put','nail',{art:'nail',at:[44,-41],shade:0,by:-20}]],VSBOOK={art:'book',at:[6,8],lift:8,by:1};
DRSCENES.verse={at:[52.15,-4.37],hour:8,colour:1,clear:260,inside:pfInside,zoom:[6,5],box:[-66,-6,66,53],hero:[4,49],look0:[5,14],look:[4,-6],last:true,
  cast:{corrin:{name:'Corrin',at:[-13,6],look:DRSCENES.carrots.cast.corrin.look}},
  things:[{art:'table',at:[6,8],r:12,dep:7,shade:0},{art:'stool',at:[-13,7],by:-3,r:4,dep:3,shade:0},{art:'stool',at:[26,7],by:-3,r:4,dep:3,shade:0},{art:'bucket',at:[24,49],r:5,dep:4}],
  set:[...VSWALL,['put','book',VSBOOK],['face','corrin','right'],['pose','corrin','seat']],
  steps:[
    ['near',[6,8],24],['face','corrin','hero'],                                  // 1: she calls you over, then the player sits down
    ['say','corrin','Sit down. No, over here, in the light.'],['face','corrin','right'],
    ['do',[24,12],'Sit',22,true],['all',['look',[5,-6],1],['seq',['walk','hero',[26,13],26],['place','hero',26,6],['face','hero','left'],['pose','hero','seat']]],['wait',.4],
    ['say','corrin','I want you to look at something, and to tell me that I’m not going mad.'],['wait',.4],
    ['pose','corrin','seatlay'],['put','book',{...VSBOOK,art:'bookturn'}],['wait',.25],['put','book',VSBOOK],['wait',.3],['put','book',{...VSBOOK,art:'bookturn'}],['wait',.25],['put','book',VSBOOK],['wait',.3],['put','book',{...VSBOOK,art:'bookturn'}],['wait',.25],['put','book',VSBOOK],['pose','corrin','lap'],   // 2: she turns to the last page
    ['say','corrin','I got out my very first copy, from the morning after the war, to see what I’ve lost.'],
    ['say','corrin','And on the last page, there’s a verse that I don’t know.'],['wait',.4],
    ['pose','corrin','lapdown'],['verse','in'],['wait',.4],['all',['read',4.4],['say','corrin','‘And one came late, by the morning door, and asked us what the song was for.’']],['wait',2],   // 3
    ['finger'],['pose','corrin','lap'],['wait',.4],                              // 4
    ['say','corrin','That’s my writing. It slopes to the left. The ink is as old as the rest.'],['wait',.4],
    ['ask',[                                                                     // 5
      ['“When did you write it?”',[['say','corrin','The morning after they vanished. I must have.'],['wait',1.2],['say','corrin','But nobody had ever asked me that. Not until you did.']]],
      ['“It sounds like me.”',[['say','corrin','It does, doesn’t it?'],['say','corrin','Or it’s about somebody who’s been eaten, and all that’s left is the hole.'],['say','corrin','I don’t know which one frightens me more.']]]]],
    ['wait',.4],['verse','out',.3],['pose','corrin','lapdown'],['wait',.8],       // 6: she looks at her boots
    ['say','corrin','Every land has somebody who knows a verse. If I’m losing mine, I’ll have to borrow theirs.'],
    ['say','corrin','I’d go myself. I’ve got the boots on.'],
    ['say','corrin','I’ve had them on since Tuesday, and I can’t think why I don’t go.'],['wait',.4],
    ['stop',[...VSWALL,['put','book',VSBOOK],['place','hero',26,6],['face','hero','left'],['pose','hero','seat'],['place','corrin',-13,6],['face','corrin','right'],['pose','corrin','seat'],['look',[5,-6]]]],
    ['pose','corrin','lap'],['hold','corrin','pen'],['wait',.4],                 // 7: she takes the pen
    ['say','corrin','One thing first. I need to call you something, in the song. What shall I write?'],
    ['ask',[                                                                     // 8: remembered
      ['“Leave it blank. I haven’t earned it yet.”',[['say','corrin','That’s what they all said. Every one of them.'],['wait',.8],['say','corrin','…I’ll leave a space. A big one.']]],
      ['“Write that somebody came.”',[['say','corrin','‘Somebody came.’'],['wait',.8],['say','corrin','Do you know, in the whole war, that was the only news we ever wanted.']]]],'verse'],
    ['wait',.4],['pose','corrin','seatwrite'],['wait',1.1],['hold','corrin',''],['pose','corrin','lapdown'],['wait',.6],   // 9: she writes, and blows on the ink
    ['pose','hero',''],['all',['look',[5,26],1.4],['seq',['walk','corrin',[-10,20],40],['walk','corrin',[4,28],40]],['seq',['wait',.35],['place','hero',26,13],['walk','hero',[5,37],34]]],   // 10: up, and to the door
    ['face','corrin','down'],['pose','corrin','give'],['face','hero','corrin'],['wait',.3],
    ['say','corrin','Off with you, then. I hate goodbyes.'],['pose','corrin',''],
    ['say','corrin','I always rhyme them with ‘die’, and then everybody’s upset.'],
    ['say','corrin','Look after that leaf. And come and have breakfast.'],
    ['near',[3,52],8],['gone',true],['wait',.5],                                 // 11: the player goes out. Nobody says anything about what comes now
    ['walk','corrin',[15,47],18],['face','corrin','right'],['wait',.6],['pose','corrin','down'],['wait',2],['pose','corrin',''],['wait',1],['fade']],
  end:[...VSWALL,['put','book',VSBOOK],['gone',true],['pose','hero',''],['hold','corrin',''],['place','corrin',15,47],['face','corrin','right'],['pose','corrin',''],['note','quest','done']],
  after:S=>{if(!S.card&&S.after>.8){S.card=true;S.done?.('card')}}};
