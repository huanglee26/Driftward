'use strict';
/* Street talk (the owner's wish, 29 Dec 2026): while the hero walks, people talk to each other and to themselves in speech bubbles, about
   daily life, history and what is coming. What they say is coming is true: the raid, the rain, the season's creatures are read from the game.
   One bubble at a time, never in a fight, a dungeon or behind a page. The voice is the one of bonds.js. Names start with cb. Loaded after bonds.js. */

/* ---------- two people: [who, who, the lines in turn, when] ----------  '' is any grown person. Lines of 64 letters at most. {name} is a neighbour who is not here, {you} the one spoken to */
const CBDUO=[
 /* daily life */
 ['farmer|gardener','',['How are the {roots}?','Up. Crooked, but up.','Crooked will do. We ate worse.']],
 ['farmer|gardener','farmer|gardener|villager',['Did you water the far row?','I thought you did.','…I’ll get the bucket.']],
 ['villager|weaver','villager|innkeeper|weaver',['She’s had the baby. A girl.','At last! What’s she called?','{name}. After her aunt.']],
 ['','',['Is that my ladder?','You lent it to me.','In the war, {you}. That was in the war.']],
 ['','',['You’re limping.','New boots.','They’re not new if you’ve been saying it all month.']],
 ['','',['Have you eaten?','Not since the bell.','Then come by. There’s {root}. There’s always {root}.']],
 ['innkeeper|chef','',['You left your hat last night.','I left it on purpose. It has a hole.','Well, now it has two.']],
 ['merchant','',['Fresh pepper! First in five years!','What does it cost?','…Come closer, I don’t want to shout it.']],
 ['merchant','merchant|smith|courier',['The road from {far} is open again.','All of it?','Most of it. Take the long way at the bridge.']],
 ['smith|miner','',['Your hinge is ready.','It still squeaks.','It’s a door. It’s allowed to squeak.']],
 ['guard|knight','guard|knight|duelist',['Anything on the wall last night?','A cat. We challenged it twice.','Did it know the password?']],
 ['guard|knight','villager|farmer|weaver',['Keep the shutters closed on the field side.','Is it that bad?','No. I’d just sleep better.']],
 ['fisher|sailor','fisher|sailor|merchant',['Good catch?','Good enough to be tired.','That’s the best kind.']],
 ['healer|priest','',['You didn’t come back about that cough.','It went away.','I can hear it from here.']],
 ['weaver|noble','weaver|villager|dancer',['Is that the blue?','The last of it. Till the ships come.','It’s worth waiting for.']],
 ['bard|dancer','bard|dancer|innkeeper',['You’re singing it too fast.','I’m singing it so I can go home.','That’s not how the song ends.']],
 ['scholar|mage_npc','scholar|mage_npc|courier',['That book’s a week late.','I’m a slow reader.','It’s got eleven pages.']],
 ['hunter|ranger','hunter|ranger|guard',['Wind’s turned.','I felt it. From the fields.','We’ll go out tomorrow, then. Early.']],
 ['sweeper|lamplighter','',['Mind the wet part.','Which part’s wet?','That part. Where you’re standing.']],
 ['elder','',['In my day this was all beans.','You say that every morning.','And every morning it’s true.']],
 ['elder','elder|villager|farmer',['How’s the knee?','It says rain.','Mine says sit down.']],
 ['teen','teen|villager|courier',['Are you going to the well later?','Why? Who’s asking?','…Nobody. Nobody’s asking.']],
 ['teen','elder|villager|guard',['I’m old enough for the wall.','You’re old enough to carry water to it.','That’s what you said last year!']],
 ['child','child',['I can hold my breath till the bell.','No you can’t.','…I could if you stopped talking.']],
 ['child','child',['Let’s play Undying.','I’m always dead in that one.','Yes, but then you get up again.']],
 ['child','',['Is it supper yet?','You’ve just had lunch.','That was AGES ago.']],
 ['child','guard|knight|smith',['Can I hold it?','No.','Can I hold it if you hold it too?']],
 ['','',['Whose goat is that?','Nobody’s. It just comes.','It’s eating your washing.']],
 ['','',['Did you hear? The mill’s turning again.','I heard it. I stood there and listened.','So did half of {town}.']],
 ['','',['Your boy’s grown.','Out of every shirt he has.','Mine left some. I’ll bring them round.']],
 ['innkeeper|villager','villager|weaver|sweeper',['The house spirit’s been at the milk again.','Good. It stayed away a whole year.','I know. I put out cream.']],
 /* history: the war that has just ended, and the old tales */
 ['','',['A year ago today we had the lamps out.','Don’t.','I only mean, look at it now.']],
 ['','',['Do you still dream about it?','Less, since the thaw.','Yes. Less.']],
 ['guard|knight','guard|knight|monk',['Were you at the Five Roads?','After. We came after.','Somebody had to. Sit with me a while.']],
 ['','innkeeper|chef|merchant',['Did you ever meet one of the Undying?','Sold one a loaf, every day for a month.','What were they like?']],
 ['bard|innkeeper|dancer','',['They say Ysolde’s lantern is still burning.','Where?','On the other side of the door.']],
 ['fisher|sailor|elder','',['The sea’s got its sound back.','I’d forgotten it had one.','I hadn’t. Not one night.']],
 ['farmer|gardener|healer','farmer|gardener|villager',['This soil was grey right down to here.','And now there are worms!','I know. I nearly kissed one.']],
 ['priest|innkeeper|chef','',['Brother Tomas baked for a thousand, that winter.','And he still says it wasn’t enough.','It was enough for us.']],
 ['scholar|elder|noble','',['That lion at the gate is older than the wall.','They built the wall round it?','I think they asked it first.']],
 ['scholar|bard','child|teen|courier',['The world has ended three times, you know.','Three? And then what?','Then somebody got up and made breakfast.']],
 ['smith|miner','smith|miner|merchant',['The first card frame lasted one night.','And then?','And then they made another one.']],
 ['sailor|fisher','child|teen|scholar',['There’s a whole country under the North Sea.','With people in it?','With bells in it. That’s all I know.']],
 ['courier|sailor|traveler','',['When the storm came, the sky ships all came down.','Did they ever find them?','Some. They grow roses in one, over in {far}.']],
 ['elder','child|teen',['My gran said the sea once glowed for a whole year.','Weren’t they scared?','She said they danced.']],
 ['noble|knight','',['The Frost Queen spoke four words in all that time.','Which four?','Nobody who was there will say.']],
 /* what they look forward to */
 ['bard|dancer|weaver','',['Will there be lanterns this year?','If I have to make them all myself.','Give me some paper, then.']],
 ['villager|farmer','villager|farmer|innkeeper',['We’ll have a proper harvest feast again.','With what?','With whatever comes up. And with everyone.']],
 ['weaver|villager|elder','',['He writes that he’ll be home by autumn.','Your boy? From the Line?','I’ve read it so often it’s coming apart.']],
 ['merchant|courier','',['There’s a ship due from the south.','The first one?','The first one with people on it.']],
 ['smith|merchant','',['Come tomorrow, if there’s nothing for you today.','What’s tomorrow?','Other things. There always are.']],
 ['teen','teen|child',['When I’m grown I’m going to see the Rime Line.','My mum says there’s nothing there now.','That’s why I want to see it.']],
 /* at their hour, in their weather */
 ['','',['Can’t you sleep either?','I like the street when it’s empty.','So do I. Good night, then.'],'night'],
 ['guard|knight','',['You should be indoors at this hour.','I’m going. I heard something.','That was me.'],'night'],
 ['','',['The bread’s not out yet?','The baker overslept.','Good. It’s about time he did.'],'morning'],
 ['','',['You’re getting wet.','It’s only rain.','I know. I missed it, too.'],'rain'],
 ['farmer|gardener','',['Smell that?','It’s just rain.','It’s rain on GOOD soil.'],'rain'],
 ['','',['Close the door, you’ll let the snow in.','We’re outside.','…So we are. I’m that cold.'],'snow'],
 ['','',['I’ve got sand in my tea.','I’ve got sand in my bed.','I’ve got you beat, then.'],'dust']];

/* ---------- to themselves, at work ---------- */
const CBSOLO={smith:['Come on. Bend, you stubborn thing.','That’s it. Now it’s a hinge.','Too hot. Wait. Wait… now.'],farmer:['Up you come. That’s it.','One more row. Then I sit.','You remember how to grow. I know you do.'],gardener:['Who’s been stepping on my mint?','There. Now you can breathe.'],fisher:['Bite. Go on. Just one.','You were bigger yesterday.'],
 merchant:['Pepper, thread, needles, good knives!','Two for you, and one because you smiled.','Where did I put the scales?'],innkeeper:['Beds are aired. Soup’s on. What did I forget?','One room left! The window sticks!'],chef:['More salt. No. Yes. More salt.','Who took my good spoon?'],miner:['Still warm. I don’t like it.','My back’s older than I am.'],bard:['…and the sea gave back… gave back… hm.','No, that’s the other verse.'],dancer:['One, two, turn… and where’s the foot?','Again. From the lantern.'],
 guard:['Quiet. Good quiet.','Left. Right. Yawn. Left.'],knight:['Guard up. Again. Guard up.','She’d have said my elbow’s too high.'],duelist:['One. Two. And there it is.'],monk:['Breathe. The broom knows the way.'],healer:['Yarrow, sage… I’ll need more of everything.'],priest:['Seven candles. There were six this morning.'],pilgrim:['Four down. Five to go.'],scholar:['That can’t be right. Unless… oh. Oh no.','Page forty. Again.'],mage_npc:['It hums louder on this side of the street.'],witch:['Three drops. Not four. We remember four.'],
 weaver:['Under, over, under. Drat.'],sweeper:['And tomorrow it’ll all be back.','There. For a minute, anyway.'],lamplighter:['Nine. Ten. Eleven. All lit.'],courier:['{far}, {far}… no, that’s the other bag.'],sailor:['Land’s so still. I never get used to it.'],hunter:['Two feathers short.'],ranger:['Somebody’s been by here. Heavy.'],noble:['The gate wants oil. I can do that. How hard can it be?'],spy:['Nobody. Good. …Hm. Somebody.'],gambler:['One more hand. No. No, I promised.'],traveler:['This looked nearer on the map.'],villager:['Now what did I come out for?','Eggs. Thread. And the other thing.'],
 child:['Forty-eight, forty-nine, forty-ten…','You’re the monster. And you’re the horse.','I’m not lost. The house is lost.'],elder:['There used to be a bench here. Oh. There it is.','Sun’s good today.']};

/* ---------- about the hero, as he goes by ---------- */
const CBHERO={cold:['Don’t look. Just walk.','That one. Yes. That’s who I meant.'],friend:['There you are! Don’t run off without saying hello!','Look who’s back! You’ve lost weight.','I’ve got something on the stove, if you’re hungry!'],known:['Morning! Mind how you go!','Back again? Good.','Oh, it’s you. Hello!'],
 fresh:['Is that one of the Drifters?','New face.','Look at the Mark on that hand.'],hurt:['You’re bleeding! Sit down, for pity’s sake!','Somebody get that one a chair.'],strong:['That’s the one from the stories, isn’t it?','They say nothing out there has stopped that one yet.','My boy wants to be you. Thanks for that.'],beast:['Is that thing… with you?','It’s looking at me. Is it friendly?','Can I pet it? No? No. All right.'],
 saved:['That’s the one who called me back.','I’d be under the grass, if it weren’t for you.'],kid:['It’s the Drifter! It’s the DRIFTER!','Where are you going? Can I come?','I can run faster than you!'],job:['That’s the one who said they’d help us.','Any luck out there?']};

/* ---------- what is coming, and what has just been: only when it is so ---------- */
const CBNEWS={raid:['The dogs have gone quiet.','Something’s moving in the fields.','Get the washing in. And the children.','Do you hear that? No. That’s what I mean.'],after:['Is everyone all right? Count the children!','That’s the last of them. I think.','My hands won’t stop shaking.','Well. We’re still here.'],dead:['A healer! Quickly!','Hold on. Somebody’s coming. Hold on.'],
 rain:['Rain’s coming. Smell that?','Get that hay under the roof, it’ll pour.','My knee says rain. My knee’s never wrong.'],snow:['There’s snow on the way. Look at that sky.'],dust:['Dust’s coming in. Tie that down.'],dry:['It’s letting up, look.'],dusk:['Lamps soon. Finish up.','Bring the little ones in, it’s getting dark.'],dawn:['There’s the bell. Another one.','Up already? So’s the baker.'],
 camp:['There’s smoke to the #. That’s no farm.','I wouldn’t take the road to the #. Not with that smoke.'],wares:['Everything new at the stalls tomorrow. Come early!']};
/* the season's creatures: [what is said shortly before, what is said while they walk] */
const CBFEST={befana:['La Befana flies soon. Have you swept the hearth?','La Befana’s about. Leave the chimney clear.'],cagatio:['Time to feed the Tió again. Keep the blanket on him.','Don’t hit the log too hard. He remembers.'],cupid:['It’s nearly the week when people lose their heads.','Mind yourself. There’s an archer about, and it’s not that kind of arrow.'],dedmoroz:['Grandfather Frost will be on the road soon.','They saw Grandfather Frost, with his staff, over the snow.'],eastbunny:['The hare will be out soon. Hide some eggs for the little ones.','Somebody’s hidden eggs in my boots again.'],fatherxmas:['The old man in the fur coat comes round soon.','I heard bells on the roof. I’m not a child. I heard bells.'],
 jackolantern:['Soon it’ll be turnip lanterns in every window.','If you see a light in the marsh with a face, go home.'],julbock:['The Yule goat’s due. Tie the straw tight.','The Yule goat’s about till Twelfth Night. Leave him some straw.'],yulelad:['Hide the spoons. The Lads come soon.','One of the Yule Lads licked my spoons. All of them.']};

/* where each is at home: people elsewhere do not talk about them */
const CBHOME={befana:'MD',cagatio:'MD',cupid:'MD',dedmoroz:'NE',eastbunny:'WE',fatherxmas:'WE',jackolantern:'WE',julbock:'NE',yulelad:'NE'};
const CBYEAR=['Nearly the new year. We’ll have made it through another one.','What will you wish for, when the year turns?','A new year! Who’d have thought we’d see it?','Happy new year! Mind the step.'];
/* ---------- which of it is true just now ---------- */
const cbWx=s=>{const t=time;if(!cfg.weather||dn)return'';const b=biomeAt(hero.x,hero.y),n=noise((t+s)/70+hero.x/2600,hero.y/2600,501);return b===3||b===7?n>.06?'snow':'':b===4?n>.28?'dust':'':n>(b===5?.14:b===2||b===6?.38:.26)?'rain':''};
const cbFest=(d=new Date(),reg=here?loreRegion(here.t):'')=>{const day=(m,q)=>Date.UTC(2001,m-1,q)/864e5,now=day(d.getMonth()+1,d.getDate()),l=[],N=d.getMonth()*100+d.getDate();if(N>=1127)l.push(CBYEAR[0],CBYEAR[1]);if(N<=3)l.push(CBYEAR[2],CBYEAR[3]);for(const id in CBFEST){const m=MONS[id];if(!m||!m.only||CBHOME[id]!==reg)continue;const[a,b,c,e]=m.only[0],w=mod(day(a,b)-now,365);if(mod(now-day(a,b),365)<=mod(day(c,e)-day(a,b),365))l.push(CBFEST[id][1]);else if(w>0&&w<=12)l.push(CBFEST[id][0])}return l};
let cbTold={},cbRaid=-999,cbNow=null,cbAt=0,cbUsed=[];
/* [how much it matters, the lines] */
const cbNews=()=>{const l=[],add=(p,k)=>l.push([p,CBNEWS[k],k]),h=hourNow(),w=cbWx(0),s=cbWx(35);
  if(folk.some(o=>o.vil&&o.dead&&hypot(o.x-hero.x,o.y-hero.y)<150))add(9,'dead');if(time-cbRaid<45&&!foes.some(f=>f.raid&&f.hp>0))add(8,'after');if(nlRaidAt&&nlRaidAt-time<45&&nlRaidAt-time>2)add(8,'raid');
  if(s&&!w)add(4,s);if(w&&!s)add(2,'dry');if(cfg.time==='auto'){if(h>=17.3&&h<19.8)add(2,'dusk');if(h>=5&&h<6.6)add(2,'dawn')}
  /* a season, new wares and a camp are news once in a while */
  const old=k=>time-(cbTold[k]??-999)>200;const f=cbFest();if(f.length&&old('fest'))l.push([2,f,'fest']);if(old('wares'))add(1,'wares');const c=here&&sitesNear(hero.x,hero.y,2600).find(s=>s.kind==='camp'&&!G.sites['f'+s.key]);if(c&&old('camp'))l.push([2,CBNEWS.camp.map(t=>t.replace('#',PED[mod(round(atan2(c.y-hero.y,c.x-hero.x)/TAU*8),8)])),'camp']);return l};
const cbHeroSay=o=>{const b=bdOf(o),k=[],m=G.mem[o.key]?.f||{};if(G.hp<maxHp()*.35)return'hurt';if(b<-9)return'cold';if(m.saved)k.push('saved');if(G.jobs.some(j=>j.w===o.key))k.push('job');if(o.age==='child')k.push('kid');else k.push(b>=30?'friend':b>=10?'known':'fresh');if(LV>=30)k.push('strong');if(mates.some(q=>q.k==='c'&&!(q.out>0)))k.push('beast');return pickFrom(k)};
const cbIf={night:()=>isNight(),morning:()=>/dawn|morning/.test(tod()),rain:()=>cbWx(0)==='rain',snow:()=>cbWx(0)==='snow',dust:()=>cbWx(0)==='dust'};
const cbIs=(o,w)=>{const l=w.split('|');return o.age==='child'||o.age==='teen'?l.includes(o.age):!w||l.includes(o.job)||l.includes(o.age)};
const cbNew=l=>{const q=l.filter(t=>!cbUsed.includes(t)),t=q.length?pickFrom(q):'';if(t){cbUsed.push(t);if(cbUsed.length>70)cbUsed.shift()}return t};

/* ---------- who speaks, and when ---------- */
/* well inside the picture, clear of the buttons */
const cbSeen=o=>{const x=(o.x-cam.x)/VW+.5,y=(o.y-cam.y)/VH+.5;return VH>VW?x>.1&&x<.9&&y>.36&&y<.68:x>.27&&x<.76&&y>.34&&y<.86};
const cbFree=o=>nlLive(o)&&o.key&&!o.foe&&!(o.hid>0)&&nlTalkTo!==o&&!(o.mind?.k==='tag');
const cbQuiet=()=>!cfg.chat||dn||hero.fly||hero.boat||!here&&!wfAll.length||G.hp<=0||time-foughtAt<5||!SHEETS.every(s=>$(s).hidden);
const cbLong=t=>1.7+t.length*.055;
const cbSay=(who,lines,b=null,hero=false)=>{const t=lines.map((q,i)=>bdFill(q,who,b&&(i%2?who:b)));cbNow={a:who,b,lines:t,i:0,who,until:time+cbLong(t[0]),wait:!!b,from:time,hero};return cbNow};
const cbPick=()=>{const near=folk.filter(o=>cbFree(o)&&cbSeen(o));if(!near.length)return null;const news=cbNews(),top=news.filter(n=>n[0]>=8);
  if(top.length){const t=cbNew(top[0][1]);if(t){const l=near.filter(o=>o.age!=='child');if(l.length)return cbSay(pickFrom(l),[t])}}
  if(random()<.75&&wfChat(near))return cbNow;near.splice(0,near.length,...near.filter(o=>!o.wf));if(!near.length)return null;
  const r=random();
  if(r<.62)for(const a of near.slice().sort(()=>random()-.5)){const l=folk.filter(o=>o!==a&&!o.wf&&cbFree(o)&&hypot(o.x-a.x,o.y-a.y)<125&&hypot(o.x-hero.x,o.y-hero.y)<150);if(!l.length)continue;const b=pickFrom(l),q=CBDUO.filter(d=>cbIs(a,d[0])&&cbIs(b,d[1])&&(!d[3]||cbIf[d[3]]())&&!cbUsed.includes(d[2][0]));if(!q.length)continue;
    const w=q.map(d=>(d[3]?3:1)*(d[0]?2:1));let z=random()*w.reduce((x,y)=>x+y),i=0;while(i<q.length-1&&(z-=w[i])>0)i++;cbUsed.push(q[i][2][0]);return cbSay(a,q[i][2],b)}
  const r2=random();if(r2<.3){const l=near.filter(o=>o.age!=='child');for(const n of news.filter(n=>n[0]<8).sort(()=>random()-.5)){const t=l.length&&cbNew(n[1]);if(t)cbTold[n[2]]=time;if(t)return cbSay(pickFrom(n[2]==='wares'&&l.some(o=>/merchant|smith/.test(o.job))?l.filter(o=>/merchant|smith/.test(o.job)):l),[t])}}
  if(r2<.62){const l=near.filter(o=>hypot(o.x-hero.x,o.y-hero.y)<70);if(l.length){const o=pickFrom(l),q=cbHeroSay(o),t=cbNew(q==='fresh'?[...CBHERO.fresh,opHear()]:CBHERO[q]);if(t)return cbSay(o,[t],null,true)}}
  const o=pickFrom(near),t=cbNew(CBSOLO[o.age==='child'?'child':o.age==='elder'&&!CBSOLO[o.job]?'elder':o.job]||[]);return t?cbSay(o,[t]):null};
const cbStop=()=>{cbNow=null;cbAt=time+4+random()*6};
const cbSlow=()=>{if(foes.some(f=>f.raid&&f.hp>0))cbRaid=time;const c=cbNow;
  if(c){const gone=o=>!cbFree(o)||hypot(o.x-hero.x,o.y-hero.y)>190||!folk.includes(o);if(cbQuiet()||gone(c.a)||c.b&&gone(c.b)){cbStop();return}
    if(c.wait){if(hypot(c.a.x-c.b.x,c.a.y-c.b.y)<34){c.wait=false;c.until=time+cbLong(c.lines[0])}else if(time-c.from>7)cbStop();return}
    if(time>c.until){if(++c.i>=c.lines.length){cbStop();return}c.who=c.i%2?c.b||c.a:c.a;c.until=time+cbLong(c.lines[c.i])}return}
  if(cbQuiet()){cbAt=max(cbAt,time+2);return}if(time>cbAt&&!cbPick())cbAt=time+2};
/* the two stand and look at each other; whoever is at work goes on working */
const cbHold=(o,dt,v)=>{const c=cbNow;if(!c||c.walk||o!==c.a&&o!==c.b)return false;if(c.hero){nlStop(o,dt);nlFace(o,hero.x,hero.y);return true}if(!c.b)return false;const p=o===c.a?c.b:c.a,d=hypot(p.x-o.x,p.y-o.y);
  if(o.mind?.on&&o.at&&d<34){o.mind.t=max(o.mind.t,1.5);return false}if(o===c.b&&d>24){o.at=null;nlWalk(o,p.x,p.y,v*1.7,dt,22);return true}nlStop(o,dt);nlFace(o,p.x,p.y);return true};

/* ---------- the bubble ---------- */
const cbWrap=(t,w)=>{const l=[];let q='';for(const s of t.split(' ')){const n=q?q+' '+s:s;if(q&&ctx.measureText(n).width>w){l.push(q);q=s}else q=n}l.push(q);return l};
const cbDraw=()=>{const c=cbNow;if(!c||c.wait||cbQuiet())return;const o=c.who,u=ctx.canvas.width/innerWidth,fs=round(13*u);ctx.font=`600 ${fs}px "Nunito Sans",system-ui,sans-serif`;ctx.textAlign='left';ctx.textBaseline='alphabetic';
  const L=cbWrap(c.lines[c.i],168*u),w=max(...L.map(t=>ctx.measureText(t).width))+18*u,h=L.length*17*u+11*u,p=round(2*u),W=ctx.canvas.width,sx=X(o.x),top=Y(o.y-13*peSize(o)[1]-(o.look.s.hat||/cat|fox|wolf|rabbit|horned/.test(o.race)?5:2)),x=round(clamp(sx-w/2,8*u,W-w-8*u)),y=round(max(8*u,top-h-7*u));
  /* corners stepped like the rest of the drawing */
  const box=(d,q)=>{ctx.fillStyle=q;ctx.fillRect(x+p-d,y-d,w-2*p+2*d,h+2*d);ctx.fillRect(x-d,y+p-d,w+2*d,h-2*p+2*d)};box(p,'#231c3a');box(0,'#fffaf0');
  const tx=round(clamp(sx,x+9*u,x+w-9*u));for(let i=0;i<3;i++){ctx.fillStyle='#231c3a';ctx.fillRect(tx-(4-i)*p+p,y+h+i*p,(6-2*i)*p,p);ctx.fillStyle='#fffaf0';if(i<2)ctx.fillRect(tx-(4-i)*p+2*p,y+h+(i-1)*p+p,(4-2*i)*p,p)}
  ctx.fillStyle='#231c3a';L.forEach((t,i)=>ctx.fillText(t,round(x+9*u),round(y+(i+1)*17*u+1*u)))};
