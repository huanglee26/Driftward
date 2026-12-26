"""Plays the game in a headless phone browser and checks every system. Run: python3 tests/smoke.py
Needs: pip install playwright && playwright install chromium. Screenshots go to test-shots/. Exit code 1 if anything fails."""
import os,sys,time
from playwright.sync_api import sync_playwright
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..'));SHOTS=os.path.join(ROOT,'test-shots');os.makedirs(SHOTS,exist_ok=True)
bad=[]
def ok(name,cond,info=''):
    print(('PASS ' if cond else 'FAIL ')+name,info)
    if not cond: bad.append(name)
READY="document.getElementById('loading').hidden"
OVERLAP="""()=>{const e=['chip','bMap','bCards','bHero','bSet','bSkills','roll','s0','s1','s2','s3','strike','fly','ctx','stick'].map(i=>[i,$(i).getBoundingClientRect()]).filter(q=>q[1].width),o=[];
for(const[n,r]of e)if(r.left<0||r.top<0||r.right>innerWidth||r.bottom>innerHeight)o.push(n+' off screen');
for(let i=0;i<e.length;i++)for(let j=i+1;j<e.length;j++){const a=e[i][1],b=e[j][1];const rd=/^(s\\d|roll|strike|ctx|stick)$/;if(rd.test(e[i][0])&&rd.test(e[j][0])){if(Math.hypot((a.left+a.right-b.left-b.right)/2,(a.top+a.bottom-b.top-b.bottom)/2)<(a.width+b.width)/2-1)o.push(e[i][0]+'/'+e[j][0])}else if(a.left<b.right-3&&b.left<a.right-3&&a.top<b.bottom-3&&b.top<a.bottom-3)o.push(e[i][0]+'/'+e[j][0])}return o}"""
with sync_playwright() as p:
    b=p.chromium.launch();errs=[]
    c=b.new_context(viewport={'width':390,'height':760},device_scale_factor=2,has_touch=True,timezone_id='Asia/Manila')
    c.route('**/fonts.g*',lambda r:r.abort())
    g=c.new_page();g.on('pageerror',lambda e:errs.append(str(e)[:300]));J=g.evaluate
    shot=lambda n:g.screenshot(path=os.path.join(SHOTS,n+'.png'))
    g.goto('file://'+ROOT+'/game/index.html');g.wait_for_function(READY,timeout=40000);time.sleep(1);shot('01-start')
    # the tests step the game by hand from here, so results do not depend on this machine's speed
    J("()=>{cancelAnimationFrame(raf);cfg.time='day';cfg.weather=false}")
    r=J("()=>{const o={};for(const f of[30,60]){arrive(...HOMEXY());foes=[];hero.vx=hero.vy=0;aim.y=1;let t=0,full=0;for(let i=0;i<f/2;i++){step(1/f);t+=1/f;if(!full&&hero.vy>=76)full=t}aim.y=0;let q=0;while(Math.hypot(hero.vx,hero.vy)>4&&q<1){step(1/f);q+=1/f}o[f]=[full,q]}return o}")
    ok('full speed near 0.2 s and rest near 0.15 s at 30 and 60 fps',all(.1<v[0]<.27 and v[1]<.22 for v in r.values()),r)
    r=J("()=>{let n=0;for(const c of['Manila','Denver','Innsbruck','Oslo','Quito']){const p=PLACES.find(p=>p.name===c);if(!p)continue;settle(p);arrive(p.x,p.y+30);for(let k=0;k<20;k++){aim.x=Math.cos(k*2.4);aim.y=Math.sin(k*2.4);if(k%5==0)act('roll');for(let i=0;i<45;i++){foes=[];step(1/30);if(blocked(hero.x,hero.y,4,1))n++}}}aim.x=aim.y=0;return n}")
    ok('never stuck inside a wall',r==0,r)
    r=J("()=>{let o=[];for(const lv of[1,3]){arrive(...HOMEXY());foes=[];G.hp=maxHp();let s=null;for(let a=0;a<6.2&&!s;a+=.3){const x=hero.x+Math.cos(a)*26,y=hero.y+Math.sin(a)*20;if(!blocked(x,y,8))s=[x,y]}const f=addFoe(MONS.wolf,s[0],s[1],lv,{shiny:false});f.mad=true;let n=0;while(f.hp>0&&n<900){if(n%12==0)act('strike');step(1/30);n++}o.push(+(n/30).toFixed(1))}return o}")
    ok('a wolf falls to the sword',all(t<15 for t in r),str(r)+' seconds')
    FIELD="const field=()=>{arrive(xOf(20),yOf(22));let s=null;for(let i=0;i<3000&&!s;i++){const x=xOf(15+Math.random()*10),y=yOf(20+Math.random()*6);let k=1;for(let a=0;a<6.3;a+=.4)for(const r of[0,30,60,90])if(blocked(x+Math.cos(a)*r,y+Math.sin(a)*r,8))k=0;if(k)s=[x,y]}arrive(...s);foes=[];striders=[];hero.flash=0;hero.edge=0;G.hp=maxHp()};"
    r=J("()=>{"+FIELD+"field();const o={};for(const k in WT){const w=Object.values(WEAP).find(w=>w.type===k);G.main=w.id;shots=[];const f=addFoe(MONS.wolf,hero.x+24,hero.y,1,{shiny:false});foes=[f];f.hp=f.mhp=9999;f.cd=99;f.hold=99;for(let i=0;i<70;i++){if(!hero.act)act('strike');f.x=hero.x+24;f.y=hero.y;f.hold=1;step(1/30)}o[k]=9999-f.hp;act('roll');for(let i=0;i<30;i++)step(1/30)}G.main='w_bsword';foes=[];return o}")
    ok('all ten weapon types hit',len(r)==10 and all(v>0 for v in r.values()),r)
    r=J("()=>{"+FIELD+"field();const f=addFoe(MONS.wolf,hero.x+20,hero.y,1,{shiny:false});foes=[f];f.hp=f.mhp=9999;f.cd=99;const m=f.sh;for(let i=0;i<m;i++)strikeFoe(f,1,'sword',1,0,['#fff','#fff'],false,{phys:true});return[m,f.sh,f.broke>2,knows(MONS.wolf,'sword')]}");ok('weakness hits break the shield and are remembered',r[1]==0 and r[2] and r[3],r)
    r=J("()=>{"+FIELD+"field();const seen={};for(const id of['wolf','banshee','roc','hydra','dragon','treant','crab','kraken','frostjelly','slime','goblin','pegasus','turul']){if(!MONS[id])continue;const f=addFoe(MONS[id],hero.x+50,hero.y,1,{shiny:false});f.mode=0;foes=[f];f.mad=true;for(let i=0;i<3600;i++){f.hp=f.mhp;G.hp=maxHp();step(1/30);if(i%30===0)draw();if(f.wind>0||f.air>.3)seen[f.mk]=1}}foes=[];shots=[];zones=[];return Object.keys(seen).sort()}");ok('monsters use many different attacks',len(r)>=9,r)
    r=J("()=>{"+FIELD+"field();const f=addFoe(MONS.wolf,hero.x+30,hero.y,1,{shiny:false});foes=[f];const s=f.sh;act('roll');hitHero(f);return[G.hp===maxHp(),hero.edge>0,s-f.sh]}");ok('rolling through an attack is a perfect dodge',r==[True,True,1],r)
    r=J("()=>{arrive(...HOMEXY());slow();G.lum=5000;const t=here.t,w=stockOf(t).find(w=>!owns(w.id));heroPanel();const b=[...document.querySelectorAll('#heroBox .up button')].find(b=>b.textContent===w.price+' Lumens'&&b.closest('.up').textContent.includes(w.name));b.onclick();return[t.name,w.name,owns(w.id),G.lum===5000-w.price]}");ok('a town smithy sells a weapon',r[2] and r[3],r)
    J("()=>{G.side=G.weapons[1];const a=G.main;swapWeapon();return G.main!==a}")
    r=J("()=>{arrive(...HOMEXY());foes=[];G.hp=1;const f=addFoe(MONS.tikbalang,hero.x+20,hero.y,9,{});hitHero(f);return[G.hp===maxHp(),$('toast').textContent]}");ok('fainting wakes you rested in a town',r[0],r[1])
    r=J("()=>{hero.flash=0;let k=0;for(;k<40&&!G.cards.tikbalang;k++){foes=[];const f=addFoe(MONS.tikbalang,hero.x+20,hero.y,1,{});f.mad=true;f.hp=1;f.cd=99;context();if(ctxKind.startsWith('Seal'))doSeal(ctxObj);for(let i=0;i<40;i++)step(1/30)}return G.cards.tikbalang||0}");ok('sealing gives a card',r==1)
    r=J("()=>{G.wins=G.seals=G.opened=G.trips=G.big=999;G.walk=9999;let f=null;for(const t of PLACES.filter(p=>H(p.i,PERIOD(),401)<.6).slice(0,12)){settle(t);arrive(t.x,t.y+30);for(let i=0;i<9;i++)populate();foes=[];f=folk[0];if(f)break}if(!f)return'';hero.x=f.x+12;hero.y=f.y+4;context();if(ctxKind==='Talk')talk(ctxObj);return f.f.name}");ok('a recruit is in town',bool(r),r);shot('02-talk')
    g.click('#talkJoin');J("()=>{G.team.push({k:'c',id:'tikbalang'});buildMates()}");ok('recruit and card join the party',J("mates.length")==2)
    r=J("()=>{let c=null;for(let i=0;i<60&&!c;i++)for(let j=0;j<20&&!c;j++)c=chestAt(150+i,60+j);arrive(c.x-30,c.y);foes=[];hero.x=c.x-10;hero.y=c.y;populate();foes=[];const n=G.opened;step(1/30);return G.opened-n}");ok('a chest opens',r==1)
    r=J("()=>{hero.fly=false;foes=[];hero.x=xOf(118);hero.y=yOf(15);cam.x=hero.x;cam.y=hero.y;step(1/30);step(1/30);draw();return hero.boat}");ok('deep water means the boat',r);shot('03-boat')
    r=J("()=>{arrive(...HOMEXY());const p=settle(PLACES.find(p=>p.name==='Honolulu'));G.stop={name:p.name,x:p.x,y:p.y+p.rad*.5+8};startTrip();let t=0;while(hero.fly&&t<120){step(1/30);t+=1/30}for(let i=0;i<20;i++)step(1/30);slow();draw();return[+t.toFixed(1),$('biome').textContent,G.stop]}");ok('a flight over the date line lands in Honolulu',r[0]<60 and r[1]=='Honolulu' and r[2] is None,r);shot('04-arrive')
    r=J("()=>{arrive(xOf(20),yOf(-72));for(let i=0;i<30;i++)populate();return foes.map(f=>f.lv)}");ok('Monster Realm foes are Lv 60 or higher',bool(r) and min(r)>=60,r)
    J("()=>{arrive(...HOMEXY());run()}")
    for s in['bMap','bCards','bHero','bSet']:
        g.click('#'+s);time.sleep(.3);shot('05-'+s);g.click('.sheet:not([hidden]) [data-close]')
    g.click('#bMap');g.fill('#find','lisb');g.click('#found button');ok('map search finds Lisbon','Lisbon' in g.inner_text('#pickName'));g.click('#mapSheet [data-close]')
    w=J("()=>{save();return[G.wins,G.team.length]}");g.reload();g.wait_for_function(READY,timeout=40000);ok('progress survives a reload',J("()=>[G.wins,G.team.length]")==w)
    # every skill, for the hero and for the monsters
    r=J("""()=>{const bad=[],idle=[];G.xp=need(70);LV=level();arrive(...HOMEXY());const x=hero.x,y=hero.y;for(const s of Object.values(SKILLS)){clearLife();hero.act=null;hero.x=x;hero.y=y;G.hp=maxHp()*.5;for(const k of['ward','wardT','haste','mightT','lifeT','regenT','focus'])hero[k]=0;for(const[u,v]of[[26,3],[40,-12],[34,16]]){const f=addFoe(MONS.wolf,x+u,y+v,1,{shiny:false});f.hp=f.mhp=1e6}const h0=G.hp;cds[s.id]=0;try{useSkill(s.id);let ch=0;for(let i=0;i<90;i++){for(const f of foes)f.cd=9;step(1/30);if(i%9===0)draw();ch=ch||G.hp>h0+3||hero.ward>0||hero.haste>0||hero.mightT>0||hero.lifeT>0||hero.focus>0}if(!ch&&!foes.some(f=>f.hp<1e6)&&!s.reload&&!s.call)idle.push(s.id)}catch(e){bad.push(s.id+' '+e.message)}}clearLife();return[Object.keys(SKILLS).length,bad,idle]}""");ok('all skills work',r[0]>170 and not r[1] and not r[2],r)
    r=J("""()=>{const bad=[],hurt=new Set();let n=0;arrive(...HOMEXY());const x=hero.x,y=hero.y;for(const id in FOESK)for(const q of FOESK[id]){clearLife();hero.x=x;hero.y=y;hero.act=null;hero.flash=0;for(const k in hail)hail[k]=0;G.hp=maxHp();const m=MONS[id],f=addFoe(m,x+(/nova|bite/.test(q.form)?m.box[2]*.32+16:50),y,1,{shiny:false}),K=FOESK[id];f.mode=0;f.mad=true;f.hp=f.mhp*.5;FOESK[id]=[q];try{n+=foeCast(f,hero.x-f.x,hero.y-f.y,Math.hypot(hero.x-f.x,hero.y-f.y))?1:0;const h0=G.hp;for(let i=0;i<70;i++){f.cd=9;step(1/30);if(G.hp<h0-.5)hurt.add(q.form)}}catch(e){bad.push(id+' '+q.name+' '+e.message)}FOESK[id]=K}clearLife();for(const k in hail)hail[k]=0;G.hp=maxHp();return[n,bad.slice(0,4),[...hurt].sort()]}""");ok('all monster skills work',r[0]>680 and not r[1] and len(r[2])==10,r)
    # touch gestures, with real pointer moves
    J("()=>{G.xp=need(12);LV=level();G.skills=[['fire','ice','thunder'],['slash','heal',''],['s_razorwind','pierce',''],['t_blades','s_firestorm','']];G.weapons=['w_bsword','w_ispear'];G.main='w_bsword';G.side='w_ispear';showWeapon();fixSlots();skillButtons();closeSheets();$('toast').hidden=true;for(const k in cds)cds[k]=0;run()}")
    def mid(i):
        q=g.locator('#'+i).bounding_box();return q['x']+q['width']/2,q['y']+q['height']/2
    def foes2(): J("()=>{foes=[];for(const[u,v,id]of[[46,-20,'wolf'],[60,26,'tikbalang']]){const f=addFoe(MONS[id],hero.x+u,hero.y+v,1,{shiny:false});f.hp=f.mhp=1e5;f.cd=99;f.mad=true}}")
    foes2();x,y=mid('s0');g.mouse.move(x,y);g.mouse.down();time.sleep(.05);g.mouse.up();time.sleep(.25);ok('tap casts',J("cdLeft('fire')>0"))
    g.mouse.move(x,y);g.mouse.down();time.sleep(.45);shot('05-hold-skill');n=J("bubs.list.length");p2=J("()=>{const b=bubs.list[0];return[Math.cos(b.a),Math.sin(b.a)]}");g.mouse.move(x+p2[0]*50,y+p2[1]*50,steps=4);time.sleep(.2);shot('05-flick-skill');g.mouse.up();ok('hold and slide switches to a reserve skill',n==2 and J("G.skills[0][0]")=='ice',J("G.skills[0]"))
    x,y=mid('s2');J("()=>{hero.act=null}");g.mouse.move(x,y);g.mouse.down();g.mouse.move(x-20,y-30,steps=3);g.mouse.move(x-36,y-34,steps=3);time.sleep(.2);shot('05-aim-skill');a=J("!!aiming");q=mid('no');g.mouse.move(*q,steps=5);time.sleep(.1);shot('05-cancel');g.mouse.up();ok('dragging aims and X cancels',a and J("cdLeft('s_razorwind')")==0 and J("aiming===null"))
    g.mouse.move(x,y);g.mouse.down();g.mouse.move(x-40,y+4,steps=5);g.mouse.up();time.sleep(.15);ok('an aimed skill goes where you point',J("cdLeft('s_razorwind')>0&&hero.dx<-.8"))
    foes2();x,y=mid('strike');g.mouse.move(x,y);g.mouse.down();time.sleep(.6);n=J("bubs?bubs.list.length:0");r1=J("atkHeld");p2=J("()=>{const b=bubs.list.find(b=>b.weapon);return[Math.cos(b.a),Math.sin(b.a)]}");g.mouse.move(x+p2[0]*80,y+p2[1]*80,steps=4);time.sleep(.2);shot('05-hold-attack');g.mouse.up();ok('holding attack keeps attacking and offers the other weapon and targets',n>=3 and r1 and J("G.main")=='w_ispear' and not J("atkHeld"),[n,r1,J("G.main"),J("atkHeld")])
    foes2();g.mouse.move(x,y);g.mouse.down();time.sleep(.5);p2=J("()=>{const b=bubs.list.filter(b=>b.foe)[1];window._f=b.foe;return[Math.cos(b.a),Math.sin(b.a)]}");g.mouse.move(x+p2[0]*80,y+p2[1]*80,steps=4);g.mouse.up();time.sleep(.3);shot('05-lock');ok('sliding to a monster locks on to it',J("lockT===_f"))
    J("()=>{foes=[];G.xp=need(60);LV=level();G.got={fire:1,slash:1};learnSkills(true)}");g.click('#bSkills');time.sleep(.3);shot('05-bSkills');g.click('#slotGrid .slot:nth-child(5)');g.click('#skillBox .up button.go');ok('the Skills panel fills a slot',J("new Set(G.skills.flat().filter(Boolean)).size===G.skills.flat().filter(Boolean).length"));g.click('#skillSheet [data-close]')
    for vw,vh in[(360,740),(390,760),(892,412),(740,360)]:
        g.set_viewport_size({'width':vw,'height':vh});time.sleep(.4);J("()=>{$('ctx').hidden=false;$('ctx').textContent='Seal 67%';$('tgt').hidden=false;$('tgt').textContent='Manananggal: weak to spear, storm, light, ?'}");r=J(OVERLAP);shot(f'06-{vw}x{vh}');ok(f'no overlapping controls at {vw}x{vh}',not r,r)
    g.click('#bSet');g.click('[data-mode=random]');time.sleep(.6);ok('random worlds load',J("cfg.mode")=='random');shot('07-random')
    r=J("()=>{const have=new Set([...Object.keys(WT),...Object.values(SKILLS).map(s=>s.el)]);return MON.filter(m=>!m.weak.some(w=>have.has(w))).map(m=>m.name)}");ok('every monster has a weakness you can use',not r,r)
    ok('no script errors',not errs,errs[:4]);b.close()
print('\n%s'%('FAILED: '+', '.join(bad) if bad else 'All good'));sys.exit(bool(bad))
