"""Playing together: a private server and several players in real browsers. Run: python3 tests/coop.py"""
import os,sys,time,subprocess,json,tempfile,urllib.request
from playwright.sync_api import sync_playwright
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..'));SHOTS=os.path.join(ROOT,'test-shots');os.makedirs(SHOTS,exist_ok=True)
bad=[];PORT=8931
def ok(n,v,x=''):
    print('PASS' if v else 'FAIL',n,x if not v or x else '',flush=True)
    if not v:bad.append(n)
data=os.path.join(tempfile.mkdtemp(),'guilds.json')
def serve():
    s=subprocess.Popen(['node',os.path.join(ROOT,'server','server.js'),'--port',str(PORT),'--key','moon','--name','Test world','--data',data],stdout=subprocess.DEVNULL)
    for i in range(50):
        try:urllib.request.urlopen(f'http://127.0.0.1:{PORT}/status').read();return s
        except Exception:time.sleep(.1)
    raise SystemExit('the server did not start')
def until(f,s=6):
    t=time.time()
    while time.time()-t<s:
        if f():return True
        time.sleep(.08)
    return False
sv=serve()
try:
    with sync_playwright() as p:
        b=p.chromium.launch();errs=[]
        def player(name,cls,lv,w=360,h=740):
            c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=1);c.route('**/fonts.g*',lambda r:r.abort());g=c.new_page();g.on('pageerror',lambda e:errs.append(name+': '+str(e)[:300]));g.on('console',lambda m:errs.append(name+': '+m.text[:300]) if m.type=='error' and 'fonts' not in m.text and 'Failed to load' not in m.text else None)
            g.goto(f'http://127.0.0.1:{PORT}/#steady');g.wait_for_function("document.getElementById('loading').hidden",timeout=60000);g.evaluate("([c,l])=>{setClass(c);closeSheets();cfg.time='day';cfg.weather=false;cfg.chat=false;G.xp=need(l);LV=level();readTree();refill()}",[cls,lv]);return g
        A=player('Ana','W',20);B=player('Ben','M',20)
        def join(g,n,key='moon'):g.evaluate(f"()=>{{ntJoin('127.0.0.1:{PORT}','{n}','{key}');clearInterval(window.T0);window.T0=setInterval(()=>ntSkew=null,30)}}") # by day, whatever the hour of the server
        join(A,'Ana','sun');ok('a wrong password stays outside',until(lambda:A.evaluate("NT&&NT.over&&/password/.test(NT.why)")))
        join(A,'Ana');ok('a player joins',until(lambda:A.evaluate("ntOn()")));join(B,'Ana');ok('two of one name do not',until(lambda:B.evaluate("NT.over&&/already/.test(NT.why)")));join(B,'Ben');until(lambda:B.evaluate("ntOn()"))
        spot="()=>{const t=PLACES.find(q=>q.name==='Laoag');settle(t);for(let r=t.rad+190;r<t.rad+900;r+=20)for(let i=0;i<40;i++){const x=t.x+Math.cos(i*.157)*r,y=t.y+Math.sin(i*.157)*r;let n=0;for(let q=0;q<8;q++)for(const d of[25,60,95])n+=blocked(x+Math.cos(q*.8)*d,y+Math.sin(q*.8)*d,8)?1:0;if(!n)return[Math.round(x),Math.round(y)]}}"
        x,y=A.evaluate(spot)
        quiet="()=>{populate=populate}" # monsters come only when the test calls them
        for g,dx in((A,0),(B,40)):g.evaluate("([x,y])=>{arrive(x,y);folk=[];foes=[];wfAll=[];hero.x=x;hero.y=y}",[x+dx,y])
        ok('they see each other',until(lambda:A.evaluate("ntPeers().length")==1 and B.evaluate("ntPeers().length")==1));time.sleep(.6)
        ok('each stands where he says',until(lambda:A.evaluate("ntPeers().length")==1 and abs(A.evaluate("ntPeers()[0].x")-B.evaluate("hero.x"))<2) and A.evaluate("ntPeers()[0].name+ntPeers()[0].cls")=='BenM')
        B.evaluate("()=>{aim.x=1}");time.sleep(.6);B.evaluate("()=>{aim.x=0}");time.sleep(.5);ok('and moves with him',abs(A.evaluate("ntPeers()[0].x")-B.evaluate("hero.x"))<3 and B.evaluate("hero.x")>x+55)
        # a party
        A.evaluate("()=>ntSend({k:'party',do:'invite',who:[...NT.peers.keys()][0]})");ok('an invitation waits for an answer',until(lambda:B.evaluate("!$('netHud').hidden&&/Ana: party/.test($('netHud').textContent)")));B.click('#netHud .go');ok('a party of two',until(lambda:A.evaluate("ntParty()") and B.evaluate("ntParty()")))
        ok('its health stands under the map',until(lambda:A.evaluate("/Ben/.test($('netHud').textContent)")))
        bad0=[]
        for w,h in((360,740),(360,640),(740,360),(892,412)):
            A.set_viewport_size({'width':w,'height':h});A.evaluate("say('Found Steadfast Band! Riveted II. You put it on.')");time.sleep(.4)
            bad0+=A.evaluate("()=>{const b=e=>e.getBoundingClientRect(),h=(p,q)=>p.left<q.right&&q.left<p.right&&p.top<q.bottom&&q.top<p.bottom,n=$('netHud'),o=[];for(const e of document.querySelectorAll('#toast,#chip,#miniB,#uxFoe,#bMenu,#summon,#stick,.arc,#strike'))if(b(e).width&&h(b(n),b(e)))o.push(innerWidth+'x'+innerHeight+' '+e.id);return o}")
        A.set_viewport_size({'width':360,'height':740});ok('party frames cover nothing',not bad0,bad0)
        ok('the server sends the logo, icons and the page for the home screen',A.evaluate("async()=>{for(const f of['logo.png','icon-192.png','icon-512.png','icon-maskable-512.png','driftward.webmanifest'])if(!(await fetch(f)).ok)return false;return(await(await fetch('driftward.webmanifest')).json()).icons.length===3}"))
        ok('the server sends the styles',A.evaluate("getComputedStyle($('uxNav')).position")=='fixed')
        r=B.evaluate("()=>{G.team=[{k:'f',id:'brom'},{k:'c',id:'wolf'}];G.cards.wolf=1;G.mon.wolf={lv:20,xp:0,rank:0,ate:0,st:1,sp:[]};buildMates();const a=mates.map(m=>m.id).join();G.cls='TA';G.team=['wolf','boar','bat','slime'].map(id=>{G.cards[id]=1;G.mon[id]={lv:20,xp:0,rank:0,ate:0,st:1,sp:[]};return{k:'c',id}});buildMates();const t=mates.length;G.cls='M';G.team=[{k:'c',id:'wolf'}];buildMates();return[a,t,G.team.length]}");ok('one companion each, three for a Tamer, nobody sent home',r==['wolf',3,1],r)
        ok('companions are seen as well',until(lambda:A.evaluate("ntPeers()[0].mates.map(o=>o.id).join()")=='wolf'))
        # one monster for both
        A.evaluate("()=>{foes=[];const f=addFoe(MONS.troll,hero.x+30,hero.y+20,20,{shiny:false});f.hp=f.mhp=5000;f.cd=99;f.mad=true;window.F=f;window.K=setInterval(()=>{folk=[];for(const s of foes)if(!s.mir&&s!==F)s.gone=true;F.cd=99},50)}")
        B.evaluate("()=>{window.K=setInterval(()=>{folk=[];for(const s of foes)if(!s.mir)s.gone=true},50)}")
        ok('a monster of one is seen by the other',until(lambda:B.evaluate("foes.some(f=>f.mir&&f.m.id==='troll')")))
        h=A.evaluate("F.hp");B.evaluate("()=>{const f=foes.find(f=>f.mir&&f.m.id==='troll');for(let i=0;i<4;i++)strikeFoe(f,1,'staff',1,0,['#fff','#fff','#fff'],false,{phys:false});ail(f,'burn',1);chipShield(f,1.5)}");ok('blows reach it',until(lambda:A.evaluate("F.hp")<h-50 and A.evaluate("(F.ail&&F.ail.burn>0)&&F.sh<maxShield(F.m)")),[h,A.evaluate("F.hp")])
        ok('and both know how it is',until(lambda:abs(A.evaluate("F.hp/F.mhp")-B.evaluate("(f=>f.hp/f.mhp)(foes.find(f=>f.mir&&f.m.id==='troll'))"))<.06))
        # it goes for either, and its leap strikes the one it reaches
        r=A.evaluate("()=>{let me=0,he=0;for(let i=0;i<300;i++){F.ntT=0;F.preyAt=0;const T=tpPrey(F);T===hero?me++:T.net?he++:0}return[me,he]}");ok('it chooses between them',r[0]>40 and r[1]>40,r)
        hp=B.evaluate("()=>{G.hp=maxHp();hero.flash=0;return G.hp}");leap=lambda:A.evaluate("()=>{const p=ntPeers()[0];F.x=p.x-14;F.y=p.y;F.air=F.airT=1.2;F.vx=F.vy=0;F.lunge=1;F.ntP=p;F.ntT=time+9}") or until(lambda:B.evaluate("G.hp")<hp,2.5) # a companion may stand in the way, or he may dodge it
        ok('its leap strikes the other hero',any(leap() for _ in range(4)),[hp,B.evaluate("G.hp")])
        # marked ground stays where it was aimed, a shot flies, and they hurt whoever stands there (he may dodge, or be pulled aside by a song: four tries)
        fire="()=>{const p=ntPeers()[0];F.lunge=false;zones.push({x:p.x,y:p.y,r:22,t:0,l:.9,s:F,mul:1,k:'spit'});shots.push({x:p.x-60,y:p.y,z:9,dx:1,dy:0,v:90,mul:.5,t:0,l:2,c:['#fff','#fff','#fff'],m:F.m,lv:20,sh:F});return p.x}"
        def volley():
            B.evaluate("()=>{G.hp=maxHp();hero.flash=0;window.Z=null;window.Q=0;clearInterval(window.W);window.W=setInterval(()=>{const z=zones.find(z=>z.s.mir&&z.k==='spit');if(z)Z={x:z.x,on:!!z.on,away:Math.abs(z.x-z.s.x)};if(shots.some(q=>q.sh.mir))Q=1},8)}");time.sleep(.3)
            x=A.evaluate(fire);got=until(lambda:B.evaluate("Z&&Q"),2);z=B.evaluate("Z");return got,z,x,until(lambda:B.evaluate("G.hp<maxHp()"),2)
        v=[volley()]
        while not v[-1][3] and len(v)<4:time.sleep(.6);v.append(volley())
        ok('marked ground and shots are passed on',all(q[0] for q in v),v);ok('marked ground stays where it was aimed',all(q[1] and not q[1]['on'] and abs(q[1]['x']-q[2])<1 for q in v),v);ok('and they hurt him there',v[-1][3],v);B.evaluate("()=>clearInterval(window.W)")
        # the server writes these into a message, so no message may use them for something else
        import re;src=open(os.path.join(ROOT,'game','net.js')).read();ok('no message uses a name of the server',not [m for m in re.findall(r"ntE\('\w+',\{([^\n]*?)\}",src) if re.search(r'(^|,)(o|k|e|to):',m)])
        A.screenshot(path=os.path.join(SHOTS,'40-together.png'));B.screenshot(path=os.path.join(SHOTS,'41-together-other.png'))
        # it falls to the other: both are paid, each with finds of his own
        nid=A.evaluate("F.nid");A.evaluate("n=>{window.F0=n}",nid);B.evaluate("n=>{window.F0=n}",nid);a0=A.evaluate("[G.xp,G.wins,G.lum]");b0=B.evaluate("[G.xp,G.wins,G.lum]");A.evaluate("()=>{F.hp=5}");B.evaluate("()=>{const f=foes.find(f=>f.mir&&f.m.id==='troll');strikeFoe(f,1,'staff',1,0,['#fff','#fff','#fff'],false,{})}")
        ok('both are paid when it falls',until(lambda:A.evaluate("G.wins")>a0[1] and B.evaluate("G.wins")>b0[1]) and A.evaluate("G.xp")>a0[0] and B.evaluate("G.xp")>b0[0] and B.evaluate("G.lum")>b0[2],[a0,A.evaluate("[G.xp,G.wins,G.lum]"),b0,B.evaluate("[G.xp,G.wins,G.lum]")])
        time.sleep(.6);r=[g.evaluate("()=>{const n=G.wins;ntOver2({i:F0,x:hero.x,y:hero.y,b:[NT.me]});return G.wins-n}") for g in(A,B)];ok('once, and it is gone for both',r==[0,0] and not B.evaluate("foes.some(f=>f.m.id==='troll'&&f.hp>0)"),r)
        # health in the group grows with it; healing reaches the other
        ok('enemies are stronger for two',until(lambda:A.evaluate("dyPeers")==1) and A.evaluate("dyHp()")>1.6)
        A.evaluate("()=>{G.hp=round(maxHp()*.3)}");B.evaluate("()=>ntAid(.5)");ok('healing reaches a friend',until(lambda:A.evaluate("G.hp/maxHp()")>.5))
        # walking away hands the monster over
        A.evaluate("()=>{clearInterval(K);const f=addFoe(MONS.troll,hero.x+20,hero.y,20,{shiny:false});f.hp=f.mhp=9000;f.mad=true;f.cd=99;window.F=f}");until(lambda:B.evaluate("foes.some(f=>f.mir&&f.mhp===9000)"));A.evaluate("()=>{G.cards.pegadog=1;takeOff(true)}");ok('who leaves hands it over',until(lambda:B.evaluate("foes.some(f=>!f.mir&&f.mhp===9000)")),[A.evaluate("[hero.fly,foes.map(f=>[f.m.id,f.mhp,f.mir,f.nid,f.gone])]"),B.evaluate("foes.map(f=>[f.m.id,f.mhp,f.mir,f.nid,f.gone])")]);B.evaluate("()=>{for(const f of foes)f.gone=true}")
        A.evaluate("([x,y])=>{hero.fly=false;arrive(x,y);hero.x=x;hero.y=y}",[x,y])
        # a dungeon together
        for g in(A,B):g.evaluate("()=>{window.H0=setInterval(()=>{G.hp=maxHp();for(const k in hail)hail[k]=0},20)}")
        until(lambda:A.evaluate("ntPeers().length")==1);A.evaluate("([x,y])=>{foes=[];dnEnter({x,y,kind:'cave',v:1,b:0,name:'Test cave'});dn.fl=dn.of;dnFloor()}",[x,y]);B.evaluate("([x,y])=>{hero.x=x+10;hero.y=y+30;foes=[];folk=[]}",[x,y]);ok('a friend can follow',until(lambda:B.evaluate("()=>{foes=[];context();return $('ctx').textContent==='Follow'}")))
        a=A.evaluate("()=>{const p=dn.posts.findIndex(p=>!p.boss);dn.posts[p].done=1;return[dn.seed,dn.law,dn.posts.length,p]}");B.evaluate("()=>ntFollow()");ok('into the same rooms',until(lambda:B.evaluate("dn&&dn.seed")==a[0]) and B.evaluate("[dn.law,dn.posts.length]")==[a[1],a[2]]);ok('where they meet, and know what is done',until(lambda:A.evaluate("ntPeers().length")==1 and B.evaluate("i=>dn.posts[i].done===1",a[3])))
        A.evaluate("()=>{const p=dn.posts.find(p=>p.boss);foes=[];hero.x=p.x-40;hero.y=p.y;cam.x=hero.x;cam.y=hero.y;dnPopulate();window.F=p.f;F.cd=99}");B.evaluate("()=>{const p=dn.posts.find(p=>p.boss);hero.x=p.x+40;hero.y=p.y;foes=[]}");seen=until(lambda:B.evaluate("foes.filter(f=>f.dn&&f.dn.boss).length")==1 and B.evaluate("foes.some(f=>f.dn&&f.dn.boss&&f.mir)"));A.evaluate("()=>{F.mine=1;F.rose=9;F.hp=0;felled(F)}");ok('its ruler falls for both',seen and until(lambda:A.evaluate("dn.won")==1 and B.evaluate("dn.won")==1),[seen,A.evaluate("dn.won"),B.evaluate("dn.won")])
        # the friend lost sight of the guard at the very moment it fell: it falls for him all the same, once, and only in the same dungeon
        r=B.evaluate("()=>{const i=dn.posts.findIndex(p=>p.boss),p=dn.posts[i],o={},c=()=>G.cleared||0;const again=(m,f)=>{p.done=0;dn.won=0;foes=[];if(f)f();const n=c();ntOver2({b:[],x:p.x,y:p.y,...m});return[dn.won,c()-n].join()};o.gone=again({i:'zz1',w:ntKey(),q:i});o.twice=(n=>{ntOver2({i:'zz2',w:ntKey(),q:i,b:[],x:0,y:0});return c()-n})(c());o.other=again({i:'zz3',w:'elsewhere',q:i});o.own=again({i:'zz4',w:ntKey(),q:i},()=>{const f=addFoe(MONS.troll,p.x,p.y,20,{shiny:false});f.dn=p;p.f=f});p.done=1;dn.won=1;foes=[];return o}")
        ok('it falls for him too when he had lost sight of it',r=={'gone':'1,1','twice':0,'other':'0,0','own':'1,1'},r)
        for g in(A,B):g.evaluate("()=>{clearInterval(H0);dnLeave()}")
        ok('nobody inside, nothing to follow',until(lambda:not B.evaluate("!!ntDoorHere()")))
        # a guild, its talk, its deeds, and that it is kept
        A.evaluate("()=>{G.lum=9000;ntOpen();ntShow='guild';ntPanel()}");A.fill('#netGN','The Lamplighters');A.fill('#netGT','lamp');r=A.evaluate("()=>{$('netGN').focus();$('netGN').setSelectionRange(3,3);ntPanel();const i=$('netGN');return[i.value,$('netGT').value,document.activeElement===i,i.selectionStart]}");ok('what is typed stays when the page is drawn anew',r==['The Lamplighters','lamp',True,3],r);A.click('#netBox button.go');ok('a guild is founded',until(lambda:A.evaluate("NT.guild&&NT.guild.tag")=='LAMP') and until(lambda:A.evaluate("G.lum")<=7600),A.evaluate("[G.lum,NT.guild,NT.why]"))
        A.evaluate("()=>ntSend({k:'guild',do:'invite',who:[...NT.peers.keys()][0]})");until(lambda:B.evaluate("NT.ask&&NT.ask.what==='guild'"));B.evaluate("()=>{closeSheets();ntHud()}");B.click('#netHud .nta .go');ok('and a friend joins it',until(lambda:B.evaluate("NT.guild&&NT.guild.members.length")==2 and A.evaluate("ntPeers().concat([...NT.peers.values()])[0].tag")=='LAMP'))
        B.evaluate("()=>{G.wins+=40;NT.dAt=0;ntSlow()}");ok('deeds raise it, told twice in a row too',until(lambda:A.evaluate("NT.guild.deeds")>=40),A.evaluate("NT.guild.deeds"));n0=A.evaluate("NT.guild.deeds");B.evaluate("()=>{G.wins+=7;NT.dAt=0;ntSlow()}");time.sleep(.3);B.evaluate("()=>{G.wins+=6;NT.dAt=0;ntSlow()}");ok('and none are lost',until(lambda:A.evaluate("NT.guild.deeds")>=n0+13,12),[n0,A.evaluate("NT.guild.deeds")])
        A.evaluate("()=>{ntShow='guild';ntPanel()}");time.sleep(.2);A.screenshot(path=os.path.join(SHOTS,'42-guild.png'));A.evaluate("()=>{ntShow='near';ntPanel()}");time.sleep(.2);A.screenshot(path=os.path.join(SHOTS,'43-friends.png'));A.evaluate("()=>{ntShow='chat';ntPanel()}");A.fill('#netText','Hello <b>Ben</b>, ready?');A.press('#netText','Enter');ok('words arrive, as words',until(lambda:B.evaluate("NT.log.some(l=>/Hello bBen/.test(l[2]))||NT.log.some(l=>/ready/.test(l[2]))")) and B.evaluate("!document.querySelector('#netBox b b')"));A.screenshot(path=os.path.join(SHOTS,'44-chat.png'))
        # every word of it can be read, upright and sideways; nothing off the edge
        SW=open(os.path.join(ROOT,'tests','text_sweep.py')).read().split('r"""',1)[1].split('"""',1)[0];dim=[]
        for w,h in((360,740),(892,412)):
            A.set_viewport_size({'width':w,'height':h})
            for t in('near','guild','chat'):
                A.evaluate("t=>{ntOpen();ntShow=t;ntPanel()}",t);time.sleep(.3);dim+=[(w,t,x) for x in A.evaluate(SW)]
                if w>h:A.screenshot(path=os.path.join(SHOTS,'45-side-'+t+'.png'))
            A.evaluate("()=>closeSheets()");time.sleep(.3);dim+=[(w,"play",x) for x in A.evaluate(SW)]
            if w>h:A.screenshot(path=os.path.join(SHOTS,'45-side-play.png'))
        A.set_viewport_size({'width':360,'height':740});ok('its pages can be read at both sizes',not dim,dim)
        # names that no table holds, though every table answers to them, and a bill for a guild nobody asked for
        r=A.evaluate('''()=>{const o=[...NT.peers.keys()][0],n=foes.length,l=G.lum,row=['zz:9','constructor',hero.x+20,hero.y,5,10,10,0,0,0,0,0,1,0,.3,6,0,1,0,1,0,-1,1],c=NT.peers.get(o);ntGot({k:'e',o,e:'take',r:row});ntGot({k:'f',o,l:[row]});ntTake(c,[hero.x,hero.y,0,1,'',0,0,1,0,0,1,'constructor',[['c','constructor',0,0],['f','toString',0,0]],'valueOf']);ntGot({k:'founded'});ntGot({k:'founded'});return[foes.length-n,c.mates.length,typeof c.wep==='string'&&c.wep!=='constructor',ntSkillOf({st:'constructor',el:'constructor'}).st,l-G.lum]}''');q=A.evaluate('''()=>{const o=[...NT.peers.keys()][0],e=[];for(const[i,f]of[[1,4],[2,8]]){ntGot({k:'e',o,e:'take',r:['zz:'+i,'troll',hero.x+20,hero.y,5,10,10,0,0,0,f,0,1,0,.3,6,0,1,0,1,0,-1,1]});try{for(let k=0;k<30;k++)step(1/30)}catch(x){e.push(f+' '+x.message)}}foes=foes.filter(f=>!/^zz/.test(f.nid));return e}''');ok('a false image or one that lies down can be handed over',not q,q);ok('odd names and false bills from others do nothing',r==[0,0,True,'',0],r)
        # the server goes away and comes back: alone meanwhile, together again, the guild is still there
        time.sleep(5.2);sv.terminate();sv.wait();ok('without the server one goes on alone',until(lambda:A.evaluate("!ntOn()&&!ntPeers().length&&!!hero")));A.evaluate("()=>{for(let i=0;i<30;i++)step(1/30)}");sv=serve();ok('and is back when it returns',until(lambda:A.evaluate("ntOn()") and B.evaluate("ntOn()"),25));ok('with the guild',until(lambda:A.evaluate("NT.guild&&NT.guild.name")=='The Lamplighters' and A.evaluate("NT.guild.members.length")==2))
        A.evaluate("()=>ntQuit()");ok('leaving leaves nothing behind',until(lambda:A.evaluate("()=>NT===null&&!foes.some(f=>f.mir)&&dyPeers===0&&$('bNet').hidden")) and until(lambda:B.evaluate("NT.peers.size")==0))
        ok('no script errors',not errs,errs[:4])
    # nonsense from a stranger does not bring the server down; fifty players at once
    js=r"""
const net=require('net'),crypto=require('crypto');const P=+process.argv[2];
const cl=(on)=>new Promise(ok=>{const s=net.connect(P,'127.0.0.1',()=>s.write('GET /play HTTP/1.1\r\nHost: x\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Key: '+crypto.randomBytes(16).toString('base64')+'\r\nSec-WebSocket-Version: 13\r\n\r\n'));let up=false,buf=Buffer.alloc(0);const c={bytes:0,n:0,last:{},send(o){const b=Buffer.from(typeof o==='string'?o:JSON.stringify(o)),m=crypto.randomBytes(4),h=b.length<126?Buffer.from([129,128|b.length]):Buffer.from([129,254,b.length>>8,b.length&255]);for(let i=0;i<b.length;i++)b[i]^=m[i&3];s.write(Buffer.concat([h,m,b]))},raw:b=>s.write(b),end:()=>s.destroy()};s.on('error',()=>{});
 s.on('data',d=>{c.bytes+=d.length;buf=Buffer.concat([buf,d]);if(!up){const i=buf.indexOf('\r\n\r\n');if(i<0)return;up=true;buf=buf.subarray(i+4);ok(c)}for(;;){if(buf.length<2)return;let n=buf[1]&127,o=2;if(n===126){if(buf.length<4)return;n=buf.readUInt16BE(2);o=4}if(buf.length<o+n)return;const t=buf.subarray(o,o+n).toString();buf=buf.subarray(o+n);c.n++;try{const m=JSON.parse(t);c.last[m.k]=m}catch{}}})});
(async()=>{const z=await cl();for(const q of['{','null','[]','5','{"k":"p"}','{"k":"hello"}'])z.send(q);z.raw(Buffer.from([1,2,3,4,5,6,7]));const l=[];for(let i=0;i<52;i++){const c=await cl();c.send({k:'hello',v:2,id:'player-number-'+i+'-secret',name:'P'+i,key:'moon',lv:9,cls:'W',look:null});l.push(c)}await new Promise(r=>setTimeout(r,500));const x0=5000000,full=l.filter(c=>c.last.no).length;const y=l.slice(0,50);y[3].send({k:'e',e:'constructor'});y[3].send({k:'party',do:'accept'});y[3].send({k:'guild',do:'kick',h:'zz'});y[3].send({k:'f',l:'x'});y[3].send({k:'p',w:{},s:[NaN,1]});y[3].send({k:'deeds',wins:1e99});
 const c0=process.cpuUsage(),b0=y.reduce((n,c)=>n+c.bytes,0),t0=Date.now();const T=setInterval(()=>y.forEach((c,i)=>c.send({k:'p',w:'w',s:[x0+i*12+Math.random(),900000+i%7*20,0,1,'',0,0,1,8,1,0,'w_bsword',[]]})),83);await new Promise(r=>setTimeout(r,3000));clearInterval(T);const s=(Date.now()-t0)/1000;console.log(JSON.stringify({full,seen:y[10].last.w?.p.length,kb:Math.round((y.reduce((n,c)=>n+c.bytes,0)-b0)/1024/s),each:Math.round((y.reduce((n,c)=>n+c.bytes,0)-b0)/1024/s/50*10)/10}));process.exit()})()"""
    f=os.path.join(tempfile.mkdtemp(),'crowd.js');open(f,'w').write(js);r=json.loads(subprocess.run(['node',f,str(PORT)],capture_output=True,text=True,timeout=60).stdout or '{}');st=json.loads(urllib.request.urlopen(f'http://127.0.0.1:{PORT}/status').read())
    ok('fifty at once, the rest wait outside, nonsense does no harm',r.get('full')==2 and r.get('seen',0)>=16 and sv.poll() is None,r)
    ok('and it stays light',r.get('kb',9e9)<1500,r)
    # somebody who means harm: broken messages before and after the password, a member sent away while his deeds wait, silent lines, guessing
    js=r"""
const P=process.argv[2],wait=ms=>new Promise(r=>setTimeout(r,ms)),odd={toString:1,valueOf:1},o={};
const open=()=>new Promise(y=>{const w=new WebSocket('ws://127.0.0.1:'+P+'/play');w.log=[];w.tell=m=>w.send(JSON.stringify(m));w.onmessage=e=>w.log.push(JSON.parse(e.data));w.onerror=()=>{};w.onclose=()=>{w.shut=1;y(w)};w.onopen=()=>y(w)});
const join=async(n,key='moon')=>{const w=await open();w.tell({k:'hello',v:2,id:'somebody-called-'+n+'-here',name:n,key,lv:5,cls:'W'});await wait(150);return w};
(async()=>{const a=await join('Zoe'),b=await join('Yan');for(const m of[{k:'hello',v:2,key:odd},{k:'hello',v:2,key:'moon',name:odd},{k:'hello',v:2,key:'moon',name:'Odd',look:odd,cls:odd,c:odd}]){const w=await open();w.tell(m)}
 for(const m of[{k:'say',t:odd},{k:'guild',do:'found',name:odd,tag:odd},{k:'who',cls:odd},{k:'p',w:odd,s:[1,1]},{k:'e',e:odd},{k:'party',do:'invite',who:odd},{k:'deeds',wins:odd}])b.tell(m);await wait(300);o.stays=!b.shut;
 a.tell({k:'guild',do:'found',name:'Night Owls',tag:'OWL'});await wait(150);a.tell({k:'guild',do:'invite',who:b.log.find(m=>m.k==='hi').id});await wait(150);b.tell({k:'guild',do:'join'});await wait(150);b.tell({k:'deeds',wins:1});b.tell({k:'deeds',wins:1});await wait(150);b.close();await wait(150);
 const g=()=>a.log.filter(m=>m.k==='guild').at(-1);a.tell({k:'guild',do:'kick',h:g().members.find(m=>m.n==='Yan').h});await wait(4300);o.kicked=g().members.length===1&&!a.shut;
 const l=await Promise.all([...Array(90)].map(open));await wait(500);o.silent=l.filter(w=>!w.shut).length;const c=await join('Xia');o.comes=c.log.some(m=>m.k==='hi');
 let n=0;for(let i=0;i<14;i++)if((await join('Guess'+i,'no'+i)).log.some(m=>/Too many/.test(m.t)))n++;o.slowed=n;o.inside=!a.shut;console.log(JSON.stringify(o));process.exit()})()"""
    until(lambda:json.loads(urllib.request.urlopen(f'http://127.0.0.1:{PORT}/status').read())['players']==0)
    f=os.path.join(tempfile.mkdtemp(),'rude.js');open(f,'w').write(js);q=subprocess.run(['node',f,str(PORT)],capture_output=True,text=True,timeout=60);r=json.loads(q.stdout or '{}') or {'why':q.stderr[-400:]}
    ok('broken messages and a member sent away do not bring it down',r.get('stays') and r.get('kicked') and sv.poll() is None,r);ok('silent lines keep nobody out',r.get('silent',99)<=60 and r.get('comes'),r);ok('guessing the password is slowed down, and who is inside stays',r.get('slowed',0)>=3 and r.get('inside'),r)
finally:sv.terminate()
print('\nAll good' if not bad else '\nFAILED: '+'; '.join(bad));sys.exit(bool(bad))
