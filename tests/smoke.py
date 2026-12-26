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
OVERLAP="""()=>{const e=['chip','bMap','bCards','bHero','bSet','roll','elem','cast','strike','fly','ctx','stick'].map(i=>[i,$(i).getBoundingClientRect()]).filter(q=>q[1].width),o=[];
for(const[n,r]of e)if(r.left<0||r.top<0||r.right>innerWidth||r.bottom>innerHeight)o.push(n+' off screen');
for(let i=0;i<e.length;i++)for(let j=i+1;j<e.length;j++){const a=e[i][1],b=e[j][1];if(a.left<b.right-3&&b.left<a.right-3&&a.top<b.bottom-3&&b.top<a.bottom-3)o.push(e[i][0]+'/'+e[j][0])}return o}"""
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
    for vw,vh in[(360,740),(390,760),(892,412),(740,360)]:
        g.set_viewport_size({'width':vw,'height':vh});time.sleep(.4);J("()=>{$('ctx').hidden=false;$('ctx').textContent='Seal 67%'}");r=J(OVERLAP);shot(f'06-{vw}x{vh}');ok(f'no overlapping controls at {vw}x{vh}',not r,r)
    g.click('#bSet');g.click('[data-mode=random]');time.sleep(.6);ok('random worlds load',J("cfg.mode")=='random');shot('07-random')
    r=J("()=>{const have=new Set(['sword','fire','ice','thunder','dark']);return MON.filter(m=>!m.weak.some(w=>have.has(w))).length}");print('INFO monsters whose weakness you cannot use yet:',r)
    ok('no script errors',not errs,errs[:4]);b.close()
print('\n%s'%('FAILED: '+', '.join(bad) if bad else 'All good'));sys.exit(bool(bad))
