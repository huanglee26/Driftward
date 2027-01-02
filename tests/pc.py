"""Plays the game on a computer: mouse, keyboard and a pretend controller, at three screen sizes. Run: python3 tests/pc.py
Needs the same as smoke.py. Screenshots go to test-shots/pc-*.png. Exit code 1 if anything fails."""
import os,sys,time
from playwright.sync_api import sync_playwright
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..'));SHOTS=os.path.join(ROOT,'test-shots');os.makedirs(SHOTS,exist_ok=True)
bad=[]
def ok(n,c,i=''):
    print(('PASS ' if c else 'FAIL ')+n,i,flush=True)
    if not c: bad.append(n)
PAD="""(()=>{let pad=null;window._pad={on(id='Xbox 360 Controller (STANDARD GAMEPAD Vendor: 045e Product: 028e)'){pad={id,index:0,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0})),vibrationActuator:{playEffect(){window._pad.rumbles++;return Promise.resolve()}}}},
 off(){pad=null},b(i,v){pad.buttons[i]={pressed:v>.1,value:+v}},ax(...a){pad.axes=a},rumbles:0};navigator.getGamepads=()=>[null,pad]})()"""
FOE="""(dx,dy)=>{foes=[];parts=[];bolts=[];zones=[];lockT=null;hero.act=null;hero.buf=null;hero.draw=null;hero.fly=false;G.hp=maxHp();G.mp=maxMp();G.st=maxSt();for(const k in cds)delete cds[k];const f=addFoe(MONS.wolf,hero.x+dx,hero.y+dy);f.hp=f.mhp=1e6;f.lv=1;f.mad=false;f.cd=99;return foes.length}"""
OVER="""()=>{const r=['swap','strike','s0','s1','s2','s3','roll','pcPa','ctx','chip','miniB','bMenu','summon','ride','fly','uxFoe'].map(i=>[i,$(i)]).filter(q=>q[1].offsetWidth&&!q[1].hidden).map(q=>[q[0],q[1].getBoundingClientRect()]),o=[];
 for(const[n,a]of r)if(a.left<0||a.top<0||a.right>innerWidth||a.bottom>innerHeight)o.push(n+' off screen');for(let i=0;i<r.length;i++)for(let j=i+1;j<r.length;j++){const a=r[i][1],b=r[j][1];if(a.left<b.right&&b.left<a.right&&a.top<b.bottom&&b.top<a.bottom)o.push(r[i][0]+'/'+r[j][0])}
 for(const k of document.querySelectorAll('#pcKeys kbd,#menu kbd')){const b=k.getBoundingClientRect();if(k.parentElement.id==='menu'&&b.width&&b.top<$('fly').getBoundingClientRect().bottom-4)o.push('label on a button');if(b.width&&(b.bottom>innerHeight||b.right>innerWidth))o.push('label '+k.textContent)}return o}"""
with sync_playwright() as p:
    b=p.chromium.launch()
    def start(w,h,dpr=1,**kw):
        c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=dpr,timezone_id='Asia/Manila',**kw);c.route('**/fonts.g*',lambda r:r.abort());c.add_init_script(PAD)
        g=c.new_page();g.errs=[];g.on('pageerror',lambda e:g.errs.append(str(e)[:300]));g.on('console',lambda m:g.errs.append(m.text[:200]) if m.type=='error' and 'ERR_FAILED' not in m.text else None)
        g.goto('file://'+ROOT+'/game/index.html#steady');g.wait_for_function("document.getElementById('loading').hidden",timeout=60000)
        g.evaluate("()=>{cfg.time='day';cfg.weather=false;G.cls='W';G.op=0;G.hp=maxHp();readTree();populate=undefined}" if False else "()=>{cfg.time='day';cfg.weather=false;G.cls='W';readTree();ui()}");time.sleep(1.2);g.evaluate("closeSheets()");return c,g
    shot=lambda g,n:g.screenshot(path=os.path.join(SHOTS,'pc-'+n+'.png'))
    # ---------- mouse and keyboard ----------
    c,g=start(1920,1080);J=g.evaluate;KB=g.keyboard;M=g.mouse
    ok('a computer gets the bar, not the stick',J("document.body.classList.contains('pc')&&!$('stick').offsetWidth&&$('s0').offsetWidth>0"));ok('nothing overlaps or leaves the screen',J(OVER)==[],J(OVER))
    ok('at most 430 art pixels across',J("VW")<=430,J("[K,VW,VH]"))
    ok('League style is the first choice',J("cfg.pcLay")=='lol' and J("pcTag.s3.textContent")=='R');J("()=>{document.querySelector('[data-lay=wasd]').click()}");ok('the other layout can be chosen',J("cfg.pcLay")=='wasd' and J("pcTag.s0.textContent")=='1')
    # a quiet place, no strangers
    J("()=>{populate.off=1;const o=PLACES.find(p=>p.name==='Manila');hero.x=o.x;hero.y=o.y+60}");shot(g,'town')
    at=lambda dx,dy:J(f"()=>[(hero.x+({dx})-OX)*K*innerWidth/view.width,(hero.y-6+({dy})-OY)*K*innerWidth/view.width]")
    J("()=>{setInterval(()=>{if(window._calm)folk=[]},15)}") # nobody else near: a town's guard helps in a fight, and his blows are not the hero's
    def hits(dx,dy,press,wait=.7):
        J("()=>{_calm=true;folk=[]}");J("f=>("+FOE+")(...f)",[dx,dy]);h=J("foes[0].hp");press();time.sleep(wait);r=h-J("foes.length?foes[0].hp:0");J("()=>{_calm=false}");return r
    hit3=lambda *a:next((n for n in(hits(*a) for _ in range(3)) if n>0),0) # the wolf steps out of reach about once in 25 blows, also on a phone
    J("()=>{G.main='w_bsword';showWeapon()}")
    def click(dx,dy,t=.12):
        q=at(dx,dy);M.move(*q);M.down();time.sleep(t);M.up()
    time.sleep(1);J("()=>{foes=[];hero.act=null}");click(-60,0);time.sleep(.05);ok('a click attacks where it points, left',J("hero.act?.n==='strike'&&hero.dx<-.95"),J("[hero.act?.n,hero.dx]"));time.sleep(.6)
    click(0,60);time.sleep(.05);ok('and down',J("hero.act?.n==='strike'&&hero.dy>.95"));time.sleep(.6)
    a=hit3(22,0,lambda:click(60,0));z=hits(22,0,lambda:click(-60,0));ok('it hits what it points at and not what is behind',a>0 and z==0,[a,z])
    J("f=>("+FOE+")(...f)",[22,0]);a=hit3(22,0,lambda:(J('()=>{lockT=foes[0]}'),click(-60,0)));ok('a locked enemy is hit wherever the pointer is',a>0,a)
    q=at(60,0);J("()=>{foes=[];lockT=null;window._n=0;window._t=setInterval(()=>{if(hero.act&&hero.act!==window._a&&hero.act.n==='strike'){window._a=hero.act;_n++}},8)}");M.move(*q);M.down();time.sleep(1.8);M.up();n=J("_n");time.sleep(.7);J("()=>{_n=0}");time.sleep(.8);ok('holding keeps attacking, letting go stops',n>=3 and J("_n")==0 and not J("atkHeld"),n);J("clearInterval(_t)")
    # bow: tap, volley, line
    J("()=>{G.main='w_sbow';showWeapon()}")
    def bow(t,sh=False):
        J("()=>{foes=[];bolts=[];hero.act=null;hero.buf=null;window._b=new Set();window._t=setInterval(()=>bolts.forEach(b=>_b.add(b)),5)}");M.move(*at(80,0))
        if sh: KB.down('Shift')
        M.down();time.sleep(t);d=J("hero.draw&&hero.draw.aim&&hero.draw.aim.fan")
        if t>1: shot(g,'bow-'+('line' if sh else 'wide'))
        M.up();KB.up('Shift') if sh else None;time.sleep(.6);J("clearInterval(_t)");return J("[_b.size,new Set([..._b].map(b=>Math.atan2(b.dy,b.dx).toFixed(2))).size]")
    r=[bow(.05),bow(1.3),bow(1.3,True)];ok('bow: one arrow, a wide volley, a line',r[0]==[1,1] and r[1]==[5,5] and r[2]==[5,1],r)
    J("()=>{G.main='w_musket';showWeapon();wpAmmo.w_musket=gunOf(curW()).mag;bolts=[];hero.act=null}");M.move(*at(0,-80));M.down();time.sleep(.5);s=J("hero.draw?.aim?.dy");M.up();time.sleep(.3);ok('a gun aims at the pointer',s is not None and s<-.95,s);J("()=>{G.main='w_bsword';showWeapon()}");time.sleep(.6)
    # rolling and parrying: two keys
    J("()=>{foes=[];hero.act=null;paAt=-9}");M.move(*at(60,40));M.down(button='right');M.up(button='right');time.sleep(.03);ok('right button parries',J("hero.act?.n")=='parry');time.sleep(1)
    KB.down('d');time.sleep(.3);M.down(button='right');M.up(button='right');time.sleep(.03);ok('also while he walks',J("hero.act?.n")=='parry');KB.up('d');time.sleep(1)
    M.move(*at(-80,0));KB.press(' ');time.sleep(.03);ok('Space rolls toward the pointer, also standing',J("hero.act?.n==='roll'&&hero.dx<-.9"),J("[hero.act?.n,hero.dx]"));time.sleep(.6);KB.down('d');time.sleep(.3);KB.press(' ');time.sleep(.03);ok('and the way he walks',J("hero.act?.n==='roll'&&hero.dx>.9"));KB.up('d');time.sleep(.6)
    M.down();M.down(button='right');time.sleep(.05);b2=J("pcMouse.down");M.up(button='right');M.up();ok('both buttons work at once',b2 and not J("pcMouse.down||pcMouse.right"));time.sleep(1)
    x=J("hero.x");KB.down('a');time.sleep(.3);M.down();time.sleep(.3);M.up();KB.up('a');ok('he walks and fights at the same time',J("hero.x")<x-5);time.sleep(.6)
    # skills
    J("()=>{G.skills[0][0]='fire';G.skills[0][1]='s_razorwind';skillButtons();window._k=G.skills[0].slice()}");J("f=>("+FOE+")(...f)",[60,-20]);J("lockT=null");M.move(*at(-70,30))
    KB.down('1');time.sleep(.25);ok('holding a skill key shows where it goes',J("!!aiming&&aiming.dx<0"));shot(g,'skill-aim');KB.press('Escape');ok('Esc cancels it',J("!aiming&&!pcSk&&!(cdLeft('fire')>0)&&!pcOpen()"));KB.up('1');time.sleep(.1);ok('and nothing is cast',not J("cdLeft('fire')>0"))
    KB.press('1');time.sleep(.1);ok('a skill goes to the pointer',J("cdLeft('fire')>0&&hero.dx<-.5"),J("[cdLeft('fire'),hero.dx]"));time.sleep(.8)
    KB.down('Shift');KB.press('Digit1');KB.up('Shift');ok('Shift and the number take the reserve skill',J("G.skills[0][0]")=='s_razorwind',J("G.skills[0]"));KB.down('Shift');KB.press('Digit1');KB.up('Shift');ok('and it comes round',J("G.skills[0].join()===_k.join()"),J("G.skills[0]"))
    KB.press('Tab');ok('Tab locks on',J("lockT===foes[0]"));KB.press('Tab');time.sleep(.05)
    # pages
    J("()=>{foes=[];lockT=null}");KB.press('Escape');time.sleep(.3);ok('Esc opens the menu',J("pcOpen()?.id")=='heroSheet');shot(g,'hero');KB.press('ArrowDown');KB.press('ArrowDown');f=J("document.activeElement.tagName");ok('arrows walk through a page',f=='BUTTON',f)
    KB.press('Escape');ok('Esc closes it',J("!pcOpen()"))
    for k,s in dict(c='heroSheet',i='gearSheet',k='skillSheet',v='cardSheet',m='mapSheet').items():
        KB.press(k);time.sleep(.35);ok(k+' opens '+s,J("pcOpen()?.id")==s,J("pcOpen()?.id"));shot(g,s);KB.press(k);ok(k+' closes it',J("!pcOpen()"))
    KB.press('m');time.sleep(.3);z=J("mv.z");M.move(900,400);M.wheel(0,-100);time.sleep(.15);ok('the wheel zooms the map',J("mv.z")==z+1);g.click('#find');g.keyboard.type('Cebu');time.sleep(.2);ok('letters go into the search box',J("$('find').value")=='Cebu' and J("pcOpen()?.id")=='mapSheet',J("[$('find').value,pcOpen()?.id]"));KB.press('Escape');KB.press('Escape');ok('Esc leaves the box, then the page',J("!pcOpen()"))
    J("()=>$('bSet').click()");time.sleep(.3);J("()=>{const b=document.querySelector('.fold[data-key=\"set controls\"] .fh');if(b.getAttribute('aria-expanded')!=='true')b.click()}");J("()=>$('pcRumble').scrollIntoView()");time.sleep(.2);shot(g,'controls');ok('the key list is there',J("pcHelpBox.offsetHeight>200"));J("()=>{cfg.uxtheme='light';uxTheme();closeSheets()}");time.sleep(.2);shot(g,'light');J("()=>{cfg.uxtheme='dark';uxTheme();$('bSet').click()}");KB.press('Escape')
    # flying toward the pointer
    J("()=>{G.cards.pegadog=1;takeOff(true);ui()}");time.sleep(.2);ok('he takes off',J("hero.fly"));time.sleep(.1);x=J("hero.x");M.move(1500,540);M.down();time.sleep(.6);M.up();time.sleep(.1);ok('in the air he flies toward the pointer',J("hero.x")>x+20 and J("aim.x===0"));J("()=>{takeOff(false);delete G.cards.pegadog;closeSheets();ui()}");time.sleep(.2)
    # ---------- League style ----------
    J("()=>{const o=PLACES.find(p=>p.name==='Manila');hero.x=o.x;hero.y=o.y+60;foes=[];lockT=null;document.querySelector('[data-lay=lol]').click()}");time.sleep(1.2)
    R=lambda dx,dy,t=.05:(M.move(*at(dx,dy+6)),M.down(button='right'),time.sleep(t),M.up(button='right'))
    def go(dx,dy,wait=3):
        J("([x,y])=>{window._g=[hero.x+x,hero.y+y]}",[dx,dy]);R(dx,dy);t=time.time()
        while time.time()-t<wait and J("!!pcWay"): time.sleep(.05)
        time.sleep(.25);return J("hypot(hero.x-_g[0],hero.y-_g[1])")
    J("()=>{window._keep=folk;setInterval(()=>{if(window._quiet){folk=[];bnAll.length=0}},50);_quiet=true}");time.sleep(.2)
    d=[go(50,0),go(-60,20),go(20,-24)];ok('a right click walks there',max(d)<9,d);J("cfg.fps30=true");d=[go(50,0),go(-60,20),go(20,-24)];ok('also at 30 frames',max(d)<9,d);J("cfg.fps30=false")
    R(60,20,.02);ok('a mark shows where',J("fx.some(f=>f.k==='pcmark')"));KB.press('s')
    M.move(*at(90,6));M.down(button='right');time.sleep(.5);a=J("aim.x");M.move(*at(-90,6));time.sleep(.35);z=J("aim.x");M.up(button='right');ok('held down, he follows the pointer',a>.8 and z<-.8,[a,z]);KB.press('s');ok('S stops him',J("!pcWay&&aim.x===0"))
    R(80,0);time.sleep(.2);KB.down('ArrowLeft');time.sleep(.1);ok('an arrow key takes over',J("!pcWay&&aim.x===-1"));KB.up('ArrowLeft')
    R(80,0);time.sleep(.2);KB.press('i');time.sleep(.2);ok('a page ends the walk',J("!pcWay&&aim.x===0"));KB.press('i');time.sleep(.2)
    # round the houses: every free spot that can be reached on the screen
    way=J("""async()=>{const out=[];let ms=0;const x0=hero.x,y0=hero.y;for(let i=0;i<14;i++){hero.x=x0;hero.y=y0;hero.vx=hero.vy=0;const a=i/14*TAU,tx=x0+cos(a)*150,ty=y0+sin(a)*85;let t=performance.now();pcPath(tx,ty);const t1=performance.now()-t;t=performance.now();const L=pcPath(tx,ty);ms=max(ms,min(t1,performance.now()-t));const e=L[L.length-1];if(!e){out.push([i,'none']);continue}
      pcWay={k:'go',x:e[0],y:e[1],L:[],at:-9,best:1e9,t:time};pcWas=null;const s=performance.now();while(pcWay&&performance.now()-s<7000)await new Promise(r=>setTimeout(r,30));const d=hypot(hero.x-e[0],hero.y-e[1]);if(d>7)out.push([i,round(d),L.length])}hero.x=x0;hero.y=y0;return[out,round(ms),1]}""");ok('he finds the way round houses in a town',len(way[0])==0,way);ok('and thinks about it for less than 40 ms',way[1]<40,way[1])
    shot(g,'league')
    # fighting by click
    def fight(w,dist,t=2.6):
        # open ground: with a tree or a wall between them he steps round it first, as he should
        J("()=>{pcStop();const o=window._open||(()=>{const p=PLACES.find(p=>p.name==='Manila');for(let r=0;r<2000;r+=12)for(let i=0;i<24;i++){const x=p.x+cos(i/24*TAU)*r,y=p.y+60+sin(i/24*TAU)*r;if([-24,-12,0,12,24].every(v=>pcFree(x-30,y+v)&&pcLine(x-30,y+v,x+130,y+v)))return[x,y]}return null})();window._open=o;if(o){hero.x=o[0];hero.y=o[1];hero.vx=hero.vy=0;hero.act=null}}");time.sleep(.5)
        J("w=>{G.main=w;showWeapon();wpAmmo[w]=99}",w);J("f=>("+FOE+")(...f)",[dist,0]);J("()=>{const f=foes[0];window._f=f;f.hold=99;window._first=-1;const hx=hero.x,hy=hero.y;clearInterval(window._fi);window._fi=setInterval(()=>{if(_first<0&&f.hp<f.mhp)_first=Math.round(hypot(hero.x-hx,hero.y-hy))},4);const n=addFoe(MONS.wolf,hero.x-16,hero.y-14);n.hp=n.mhp=1e6;n.cd=99;n.hold=99;window._n2=n}");time.sleep(.15)
        q=J("[(foes[0].x-OX)*K*innerWidth/view.width,(foes[0].y-8-OY)*K*innerWidth/view.width]");M.move(*q);M.down(button='right');M.up(button='right');time.sleep(t);r=J("[_f.mhp-_f.hp,round(hypot(_f.x-hero.x,_f.y-hero.y)),pcWay?.o===_f]");KB.press('s');time.sleep(.1);r.append(J("!atkHeld&&!hero.draw&&!pcHit"));time.sleep(.5);return r
    fight('w_bsword',60,.4);ok('there is open ground to fight on',J('!!_open'))
    for w,far in(('w_bsword',0),('w_spear',0) if J("!!WEAP.w_spear") else ('w_bsword',0),('w_sbow',60),('w_musket',60),(J("Object.values(WEAP).find(w=>w.type==='staff').id"),50)):
        r=fight(w,95);ok(f'a right click on a monster fights it with {w}',r[0]>0 and r[2] and r[3] and (0<=J('_first')<22 if far else J('_first')>=22),r+[J('_first')]) # how far he had walked when his first blow landed: with a bow or gun hardly at all
    J("()=>{G.main='w_bsword';showWeapon()}");J("f=>("+FOE+")(...f)",[60,0]);J("()=>{foes[0].hp=1;window._f=foes[0]}");KB.press('a');time.sleep(2);ok('A goes for the nearest, and he stops when it falls',J("(_f.hp<=0||_f.gone)&&!pcWay&&!atkHeld"),J("[_f.hp,!!pcWay,atkHeld]"))
    J("f=>("+FOE+")(...f)",[60,-20]);J("()=>{foes[0].hold=99;pcNear()}");M.move(*at(-70,30));J("()=>{for(const k in cds)delete cds[k];G.skills[0][0]='fire';skillButtons()}");KB.down('q');time.sleep(.15);A=J("!!aiming&&aiming.dx<0");KB.up('q');time.sleep(.1);ok('Q casts at the pointer, not at the monster he fights',A and J("cdLeft('fire')>0&&hero.dx<-.5"),[A,J("hero.dx")]);KB.press('s');time.sleep(.8)
    J("()=>{foes=[];hero.act=null;hero.buf=null;paAt=-9}");KB.press('d');time.sleep(.03);ok('D parries',J("hero.act?.n")=='parry');time.sleep(1)
    J("()=>{G.side='w_sbow';G.main='w_bsword';showWeapon()}");KB.press('x');time.sleep(.1);ok('X swaps',J("G.main")=='w_sbow');KB.press('r');time.sleep(.1);ok('R does not',J("G.main")=='w_sbow');J("()=>{G.main='w_bsword';showWeapon()}")
    J("()=>{hero.x=PLACES.find(p=>p.name==='Manila').x;_quiet=false;foes=[];folk=[]}");time.sleep(2.5);n=J("()=>{const o=folk.filter(o=>!o.dead&&!o.home&&!o.foe).sort((a,b)=>hypot(a.x-hero.x,a.y-hero.y)-hypot(b.x-hero.x,b.y-hero.y))[0];window._o=o;return o?hypot(o.x-hero.x,o.y-hero.y):null}")
    if n:
        u=False
        for k in range(8): # somebody who stands in sight, with a free way to him; people walk about, so look and click at once
            J("""k=>{pcStop();closeSheets();const l=folk.filter(o=>!o.dead&&!o.home&&!o.foe&&!dn);const o=l[k%max(1,l.length)];if(!o)return;for(let i=0;i<48;i++){const a=i/48*TAU,x=o.x+cos(a)*48,y=o.y+sin(a)*30;if(!blocked(x,y,4,1)){hero.x=x;hero.y=y;hero.vx=hero.vy=0;if(pcLine(x,y,o.x,o.y))break}}}""",k);time.sleep(1.2)
            q=J("""()=>{const o=folk.filter(o=>!o.dead&&!o.home&&!o.foe&&hypot(o.x-hero.x,o.y-hero.y)<90&&pcLine(hero.x,hero.y,o.x,o.y)).sort((a,b)=>hypot(a.x-hero.x,a.y-hero.y)-hypot(b.x-hero.x,b.y-hero.y))[0];if(!o)return null;const z=K*innerWidth/view.width,x=(o.x-OX)*z,y=(o.y-10-OY)*z;return document.elementFromPoint(x,y)===view?[x,y]:null}""")
            if not q:continue
            M.move(*q);M.down(button='right');M.up(button='right');u=J("pcWay?.k==='use'||!$('talkSheet').hidden")
            if u: break
        time.sleep(3.2);cur=''
        ok('a right click on a person walks there and talks',u and J("!$('talkSheet').hidden"),[n,u]);J('closeSheets()')
    KB.press('b');time.sleep(.2);ok('B opens the binder',J("!smBox.hidden"));KB.press('Escape');ok('Esc closes only the binder',J("smBox.hidden&&!pcOpen()"))
    J("()=>{_quiet=true;foes=[];closeSheets();G.skills[0]=_k.slice();skillButtons()}")
    # ---------- controller ----------
    J("()=>{const o=PLACES.find(p=>p.name==='Manila');hero.x=o.x;hero.y=o.y+60;foes=[];_pad.on()}");time.sleep(.2);ok('a controller that lies still changes nothing',J("pcDev")=='key')
    def btn(i,t=.08): J(f"_pad.b({i},1)");time.sleep(t);J(f"_pad.b({i},0)");time.sleep(.08)
    x=J("hero.x");J("_pad.ax(1,0,0,0)");time.sleep(.5);full=J("hypot(hero.vx,hero.vy)");J("_pad.ax(.5,0,0,0)");time.sleep(.4);half=J("hypot(hero.vx,hero.vy)");J("_pad.ax(0,0,0,0)");time.sleep(.3)
    ok('the left stick walks, a little push walks slowly',J("hero.x")>x+20 and 5<half<full*.7,[full,half]);ok('letting go stops him',J("aim.x===0&&aim.y===0"));ok('the buttons show the controller',J("pcTag.strike.textContent")=='RT' and J("getComputedStyle(view).cursor")=='none');shot(g,'pad')
    J("_pad.ax(.1,.08,0,0)");time.sleep(.15);ok('a worn stick does not walk by itself',J("aim.x===0"));J("_pad.ax(0,0,0,0)")
    a=hit3(22,0,lambda:btn(7));ok('RT attacks the nearest enemy',a>0,a);J("_pad.ax(0,0,-1,0)");time.sleep(.05);a=hits(22,0,lambda:btn(7));ok('the right stick aims elsewhere',a==0 and J("hero.dx<-.9"),a);J("_pad.ax(0,0,0,0)")
    J("()=>{G.main='w_sbow';showWeapon();foes=[];hero.act=null}");J("_pad.b(7,1)");time.sleep(.9);w=J("[!!hero.draw,hero.draw?.aim]");J("_pad.ax(0,0,0,-1)");time.sleep(.1);l=J("hero.draw?.aim?.dy");J("_pad.b(7,0)");time.sleep(.3);J("_pad.ax(0,0,0,0)");ok('bow: hold is the volley, the right stick makes the line',w==[True,None] and l is not None and l<-.95,[w,l]);J("()=>{G.main='w_bsword';showWeapon()}");time.sleep(.5)
    J("()=>{foes=[];hero.act=null;hero.buf=null;paAt=-9}");J("_pad.b(1,1)");time.sleep(.05);ok('B parries',J("hero.act?.n")=='parry',J("hero.act?.n"));J("_pad.b(1,0)");time.sleep(1);J("_pad.ax(0,1,0,0)");time.sleep(.2);J("_pad.b(1,1)");time.sleep(.05);ok('B rolls with the stick',J("hero.act?.n")=='roll');J("_pad.b(1,0)");J("_pad.ax(0,0,0,0)");time.sleep(.6)
    J("()=>{for(const k in cds)delete cds[k];hero.act=null}");J("_pad.ax(0,0,.9,0)");J("_pad.b(6,1)");time.sleep(.2);A=J("!!aiming&&aiming.dx>.9");J("_pad.b(6,0)");time.sleep(.1);ok('LT aims and casts',A and J("cdLeft('fire')>0"));J("_pad.ax(0,0,0,0)");time.sleep(.6)
    J("()=>{for(const k in cds)delete cds[k]}");J("_pad.b(6,1)");time.sleep(.1);btn(1);J("_pad.b(6,0)");time.sleep(.1);ok('B cancels a skill',not J("cdLeft('fire')>0"));J("_pad.b(13,1)");time.sleep(.05);btn(6);J("_pad.b(13,0)");ok('cross down and a skill take the reserve',J("G.skills[0][0]")=='s_razorwind');J("()=>{G.skills[0]=_k.slice();skillButtons()}")
    J("f=>("+FOE+")(...f)",[60,-20]);btn(11);ok('the right stick pressed locks on',J("lockT===foes[0]"));J("()=>{lockT=null;foes=[]}")
    n=J("_pad.rumbles");J("G.hp-=20");time.sleep(.1);ok('it shakes when he is hurt',J("_pad.rumbles")>n)
    btn(9);time.sleep(.3);ok('Menu opens the pages',J("pcOpen()?.id")is not None);ok('something is chosen at once',J("pcList().includes(document.activeElement)"));seen=[]
    for _ in range(7): seen.append(J("pcOpen()?.id"));shot(g,'pad-page') if len(seen)==1 else None;btn(5);time.sleep(.25)
    ok('RB goes through all pages',len(set(seen))==6,seen)
    J("()=>$('bHero').click()");time.sleep(.3);seen=set()
    for _ in range(4): btn(7);seen.add(J("uxHt"))
    ok('RT goes through the parts of a page',len(seen)==4,seen);J("()=>{uxHeroTab('stats')}")
    # every button of each page can be reached with the cross
    miss={}
    for s in('bHero','bGear','bSkills','bMap','bSet'):
        J("s=>{closeSheets();$(s).click()}",s);time.sleep(.35)
        miss[s]=J("""()=>{const l=pcList(),seen=new Set(),todo=[pcNow()];while(todo.length){const e=todo.pop();if(seen.has(e))continue;seen.add(e);for(const d of['up','down','left','right']){pcNow.s=pcOpen().id;e.focus();pcGo(d);const n=document.activeElement;if(!seen.has(n))todo.push(n)}}return l.filter(e=>!seen.has(e)).map(e=>e.textContent||e.id||e.type)}""")
    ok('the cross reaches everything on every page',not any(miss.values()),miss)
    J("()=>{closeSheets();$('bHero').click();G.pts={};heroPanel()}");time.sleep(.3);J("()=>pcPick($('heroBox').querySelector('.srow button'))");n=J("freeStat()");btn(0);ok('A presses what is chosen',J("freeStat()")<n);btn(1);ok('B closes the page',J("!pcOpen()"));time.sleep(.1);ok('and does not roll',J("hero.act?.n")!='roll')
    # talk
    J("()=>{_quiet=false}");time.sleep(1.5)
    btn(8);time.sleep(.2);ok('View opens the binder, B closes it',J("!smBox.hidden"));btn(1);ok('closed',J("smBox.hidden"))
    J("()=>{const o=folk.find(q=>q.vil)||peNear?.();window._o=o;if(o)talk(o)}");time.sleep(.4)
    if J("!!window._o"):
        shot(g,'pad-talk');t=J("$('talkText').textContent+$('talkRep').textContent");J("_pad.ax(0,1,0,0)");time.sleep(.1);J("_pad.ax(0,0,0,0)");time.sleep(.1);btn(0);time.sleep(.2);ok('a talk works with the stick and A',J("$('talkSheet').hidden||$('talkText').textContent+$('talkRep').textContent")!=t);J("closeSheets()")
    J("_pad.off()");time.sleep(.1);ok('pulling the plug stops him',J("aim.x===0&&aim.y===0&&!pcHit"));J("_pad.on('Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)')");KB.press('l');time.sleep(.1);ok('a key brings the keyboard back',J("pcDev")=='key');btn(12);time.sleep(.1);ok('a PlayStation controller shows its own signs',J("pcTag.strike.textContent")=='R2',J("[pcDev,pcTag.strike.textContent]"));J("()=>{if(hero.fly)takeOff(false);_pad.off()}")
    J("()=>{cfg.pcLay='wasd';save()}");g.reload();g.wait_for_function("document.getElementById('loading').hidden",timeout=60000);ok('the layout is remembered',J("cfg.pcLay")=='wasd')
    ok('no errors',not g.errs,g.errs[:4]);c.close()
    # ---------- other sizes, and the phone stays as it was ----------
    for w,h,d in((1366,768,1),(2560,1440,1),(3440,1440,1),(1280,800,1),(1536,864,1.25)):
        c,g=start(w,h,d);J=g.evaluate;J("()=>{G.side='w_sbow';showWeapon();ctxKind='x';$('ctx').hidden=false;$('ctx').textContent='Talk'}");r=J(OVER);ok(f'{w} x {h}: nothing overlaps',r==[],r);shot(g,f'{w}');J("$('bGear').click()");time.sleep(.4);shot(g,f'{w}-gear');v=J("()=>{const s=$('gearSheet');return[s.scrollWidth<=s.clientWidth+1,innerWidth>=$('uxNav').getBoundingClientRect().right,$('bSet').getBoundingClientRect().bottom<=innerHeight]}");ok(f'{w} x {h}: a page fits',all(v),v);ok('no errors',not g.errs,g.errs[:3]);c.close()
    for w,h in((390,760),(892,412)):
        c,g=start(w,h,2,has_touch=True,is_mobile=True);J=g.evaluate;ok(f'phone {w} x {h}: stick and arcs as before',J("!document.body.classList.contains('pc')&&$('stick').offsetWidth>0&&$('s0').style.clipPath!==''&&!$('pcKeys').offsetWidth&&pcAim()===null"));shot(g,f'phone-{w}');J("_pad.on()");J("_pad.ax(1,0,0,0)");time.sleep(.3);ok('a controller works on a phone too',J("aim.x>.5&&pcDev==='pad'&&!$('stick').offsetWidth"));J("_pad.ax(0,0,0,0)");time.sleep(.1);shot(g,f'phone-{w}-pad');J("_pad.off()");g.touchscreen.tap(w//2,h//2);time.sleep(.1);ok('a finger brings the stick back',J("pcDev==='touch'&&$('stick').offsetWidth>0"));ok('no errors',not g.errs,g.errs[:3]);c.close()
print(len(bad),'failed:' if bad else 'failed',*bad);sys.exit(bool(bad))
