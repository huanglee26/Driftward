"""One phone hosts, friends join it: the real door (nearby/Door.java) and several players in real browsers. Needs a JDK. Run: python3 tests/nearby.py
With DOOR=node it tries the door of the Windows app instead (windows/door.js), which needs only Node."""
import os,sys,time,json,socket,subprocess,tempfile,threading,http.server,functools,io,urllib.request,urllib.error
from playwright.sync_api import sync_playwright
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..'));SHOTS=os.path.join(ROOT,'test-shots');os.makedirs(SHOTS,exist_ok=True);bad=[];PORT=8951;WORD='secret'
def ok(n,v,x=''):
    print('PASS' if v else 'FAIL',n,x if not v else '',flush=True)
    if not v:bad.append(n)
def until(f,s=8):
    t=time.time()
    while time.time()-t<s:
        if f():return True
        time.sleep(.08)
    return False
NODE=os.environ.get('DOOR')=='node' # the computer's door (windows/door.js) in place of the phone's
if NODE:cmd=['node',os.path.join(ROOT,'tests','door.js')]
else:out=tempfile.mkdtemp();subprocess.run(['javac','-d',out,os.path.join(ROOT,'nearby','Door.java'),os.path.join(ROOT,'tests','java','DoorMain.java')],check=True,stderr=subprocess.DEVNULL);cmd=['java','-cp',out,'DoorMain']
D=subprocess.Popen(cmd+[os.path.join(ROOT,'game'),str(PORT),WORD],stdin=subprocess.PIPE,stdout=subprocess.PIPE,stderr=subprocess.DEVNULL,text=True)
def door(t):D.stdin.write(t+'\n');D.stdin.flush();return D.stdout.readline().strip()
# the app serves the host his own page; here a small server does
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
threading.Thread(target=http.server.ThreadingHTTPServer(('127.0.0.1',8952),functools.partial(Q,directory=os.path.join(ROOT,'game'))).serve_forever,daemon=True).start()
def get(p,h=''):
    s=socket.create_connection(('127.0.0.1',PORT),5);s.sendall(f'GET {p} HTTP/1.1\r\nHost: x\r\n{h}\r\n'.encode());b=b''
    try:
        while True:
            d=s.recv(65536)
            if not d:break
            b+=d
            if h:break
    except OSError:pass
    s.close();return b
UPG='Upgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==\r\n'
try:
    P=int(door('open'));ok('the door opens',P==PORT,P)
    r=get('/');ok('it hands out the game',b'200 OK' in r and b'<script src="host.js">' in r and get('/engine.js').endswith(open(os.path.join(ROOT,'game','engine.js'),'rb').read()))
    ok('and nothing else',all(b'404' in get(p)[:30] for p in('/../CLAUDE.md','/..%2fCLAUDE.md','/x/y.js','/nothing.js','/.git/config','/index.html%00.js','//etc/passwd')))
    ok('only the host gets in as the host',b'404' in get('/host?wrong',UPG)[:30] and b'404' in get('/host',UPG)[:30]);ok('the handshake is right',b's3pPLMBiTxaQ9kYGzzhZRbK+xOo=' in get('/play',UPG))
    for t in(b'\x00'*300,b'GET',b'\r\n\r\n',b'GET / HTTP/1.1\r\n'+b'a: b\r\n'*4000):
        s=socket.create_connection(('127.0.0.1',PORT),5);s.sendall(t);s.close()
    ok('nonsense does it no harm',b'200 OK' in get('/'));door('shut')
    with sync_playwright() as p:
        b=p.chromium.launch();errs=[]
        def player(name,cls,lv,host=False,at=None,w=360,h=740):
            c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=2 if host else 1);c.route('**/fonts.g*',lambda r:r.abort());g=c.new_page();g.on('pageerror',lambda e:errs.append(name+': '+str(e)[:300]));g.on('console',lambda m:errs.append(name+': '+m.text[:300]) if m.type=='error' and 'fonts' not in m.text and 'Failed to load' not in m.text and 'WebSocket' not in m.text else None)
            if host:
                calls.clear()
                def native(f,a):
                    calls.append(f)
                    if f=='open':return json.dumps({'port':int(door('open')),'word':WORD,'at':['127.0.0.1','192.168.43.1']})
                    if f=='shut':door('shut')
                    if f=='found':return json.dumps(found)
                    return 'null'
                # the app answers at once; a page of a browser can only ask, so the test keeps the answers ready
                c.expose_function('zNative',native);c.add_init_script("""window.zDoor=null;window.zFound=[];window.zLog=[];window.DriftNear={open(n){zLog.push('open '+n);return JSON.stringify(window.zDoor||{error:'The door could not be opened.'})},shut(){zLog.push('shut');zNative('shut','')},look(on){zLog.push('look '+on)},found(){return JSON.stringify(zFound)}}""")
            g.goto(at or 'http://127.0.0.1:8952/#steady');g.wait_for_function("document.getElementById('loading').hidden",timeout=60000);g.evaluate("([c,l])=>{setClass(c);closeSheets();cfg.time='day';cfg.weather=false;cfg.chat=false;G.xp=need(l);LV=level();readTree();refill();setInterval(()=>ntSkew=null,30)}",[cls,lv]);return g
        calls=[];found=[]
        A=player('Ana','W',20,True)
        SW=open(os.path.join(ROOT,'tests','text_sweep.py')).read().split('r"""',1)[1].split('"""',1)[0];dim=[]
        def look(g,n):
            for w,h in((360,740),(892,412)):
                g.set_viewport_size({'width':w,'height':h});time.sleep(.3);dim.extend((n,w,x) for x in g.evaluate(SW));dim.extend((n,w,'off the side',x) for x in g.evaluate("[...$('netBox').querySelectorAll('button,p,b,small,input,canvas')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.right>innerWidth+1||r.left<-1)}).map(e=>e.textContent.slice(0,20))"));g.screenshot(path=os.path.join(SHOTS,f'60-{n}-{w}.png'))
            g.set_viewport_size({'width':360,'height':740})
        # the page before
        A.evaluate("()=>ntOpen()");ok('the page looks for worlds while it is open',until(lambda:'look true' in A.evaluate('zLog')));A.evaluate("()=>{zFound=[{name:'Kai’s world',at:'192.168.1.7:8787'},{name:'<b>x</b>',at:'nonsense here'}]}");ok('and shows what is near, and only real addresses',until(lambda:A.evaluate("nhSeen.length")==1 and 'Kai’s world' in A.inner_text('#netBox')));look(A,'nearby')
        A.fill('#netName','Ana');A.click('text="Open your world"');ok('if the door stays shut he is told why',until(lambda:'could not be opened' in A.inner_text('#netBox')) and A.evaluate('NT===null&&NH===null'))
        port=int(door('open'));A.evaluate("q=>{zDoor=q;zFound=[]}",{'port':port,'word':WORD,'at':['127.0.0.1','192.168.43.1']});A.fill('#netName','Ana');A.click('text="Open your world"');ok('a phone hosts a world',until(lambda:A.evaluate("ntOn()&&NT.world")=='Ana’s world'));ok('and stops looking',until(lambda:A.evaluate('zLog').count('look false')==1))
        A.evaluate("()=>ntOpen()");look(A,'hosting');ok('the address is there to read',f'127.0.0.1:{port}' in A.inner_text('#netBox') and f'192.168.43.1:{port}' in A.inner_text('#netBox'))
        try:
            import zxingcpp;from PIL import Image
            q=A.evaluate("()=>{const r={};for(const t of ['http://1.2.3.4:80','http://127.0.0.1:8951','http://192.168.100.200:8787','http://a-very-long-name-of-a-phone.fritz.box:8787'])r[t]=nhQr(t).toDataURL();return r}");import base64;w=[t for t in q if [z.text for z in zxingcpp.read_barcodes(Image.open(io.BytesIO(base64.b64decode(q[t].split(',')[1]))))]!=[t]];ok('the QR code can be read',not w,w)
        except ImportError:print('SKIP the QR code: pip install zxing-cpp pillow')
        # a friend without the app, from the browser
        web=f'http://127.0.0.1:{port}/#steady';B=player('Ben','M',20,at=web);C=player('Cem','W',12,at=web)
        jo=lambda g,n:g.evaluate(f"()=>ntJoin('127.0.0.1:{port}','{n}','')")
        ok('the two games know that they are the same',A.evaluate('nhStamp()')==B.evaluate('nhStamp()'));B.evaluate("()=>ntOpen()");ok('his page has the address already',B.input_value('#netAddr')==f'127.0.0.1:{port}');look(B,'browser');B.fill('#netName','Ben');B.click('#netBox .two button');ok('he waits at the door',until(lambda:'Ana must let you in' in B.inner_text('#netBox')));look(B,'waiting')
        ok('the host is asked',until(lambda:'Ben' in A.inner_text('#netBox') and A.evaluate("/Ben: let in/.test($('netHud').textContent)")));look(A,'door');ok('nobody is in before that',A.evaluate('NT.peers.size')==0);A.evaluate("()=>closeSheets()");A.click('#netHud .go');ok('and lets him in',until(lambda:B.evaluate('ntOn()') and A.evaluate('NT.peers.size')==1))
        jo(C,'Cem');until(lambda:A.evaluate("!!NT.ask"));A.click('#netHud .nta button:not(.go)');ok('or not',until(lambda:C.evaluate("NT.over&&/Not now, says Ana/.test(NT.why)")) and A.evaluate('NT.peers.size')==1);C.evaluate("()=>ntQuit(true)")
        C.evaluate("()=>{NTx=nhMark;nhMark='other'}");jo(C,'Cem');until(lambda:A.evaluate("!!NT.ask"));A.click('#netHud .go');ok('another version of the game stays outside, and is told',until(lambda:C.evaluate("NT.over&&/another version/.test(NT.why)")));C.evaluate("()=>{nhMark=NTx;ntQuit(true)}");jo(C,'Cem');ok('who was let in once needs no second word',until(lambda:C.evaluate('ntOn()')) and A.evaluate('NT.peers.size')==2)
        # one device cannot fill the door, and who says no word is sent away
        def knock(ip):s=socket.create_connection((ip,port),5);s.sendall(('GET /play HTTP/1.1\r\nHost: x\r\n'+UPG+'\r\n').encode());return s
        def shut(s,t=.3):
            s.settimeout(t);b=b''
            try:
                while True:
                    d=s.recv(4096)
                    if not d:return True
                    b+=d
            except ConnectionError:return True
            except OSError:return False
        mute=knock('127.0.0.1');muteAt=time.time()
        try:
            u=socket.socket(socket.AF_INET,socket.SOCK_DGRAM);u.connect(('192.0.2.1',9));lan=u.getsockname()[0];u.close()
        except OSError:lan='127.0.0.1'
        if lan.startswith('127.'):print('SKIP one device at the door: this computer is in no network')
        else:
            l=[knock(lan) for _ in range(6)];time.sleep(.6);n=sum(not shut(s) for s in l);ok('one device has three places at the door, not all',n==3,n)
            for s in l:s.close()
            more=[]
            for _ in range(30):
                try:more.append(socket.create_connection((lan,port),5))
                except OSError:pass
            time.sleep(.5);n=sum(not shut(s,.05) for s in more);ok('and not every line',n<=16 and b'200 OK' in get('/'),n)
            for s in more:s.close()
        # they play
        x,y=A.evaluate("()=>{const t=PLACES.find(q=>q.name==='Laoag');settle(t);for(let r=t.rad+190;r<t.rad+900;r+=20)for(let i=0;i<40;i++){const x=t.x+Math.cos(i*.157)*r,y=t.y+Math.sin(i*.157)*r;let n=0;for(let q=0;q<8;q++)for(const d of[25,60,95])n+=blocked(x+Math.cos(q*.8)*d,y+Math.sin(q*.8)*d,8)?1:0;if(!n)return[Math.round(x),Math.round(y)]}}")
        for g,dx in((A,0),(B,40),(C,-40)):g.evaluate("([x,y])=>{arrive(x,y);folk=[];foes=[];wfAll=[];hero.x=x;hero.y=y;setInterval(()=>{folk=[];for(const s of foes)if(!s.mir&&s!==window.F)s.gone=true;G.hp=Math.max(G.hp,maxHp()*.5)},50)}",[x+dx,y])
        ok('three see each other',until(lambda:all(g.evaluate('ntPeers().length')==2 for g in(A,B,C))))
        B.evaluate("()=>{aim.x=1}");time.sleep(.6);B.evaluate("()=>{aim.x=0}");ok('and where each one goes',until(lambda:abs(A.evaluate("ntPeers().find(p=>p.name==='Ben').x")-B.evaluate('hero.x'))<3 and abs(C.evaluate("ntPeers().find(p=>p.name==='Ben').x")-B.evaluate('hero.x'))<3))
        for g in(A,B,C):g.evaluate("()=>{const f=NT.ws.send.bind(NT.ws);window.zN=0;NT.ws.send=t=>{zN++;f(t)}}")
        rate=lambda g,s=3:(g.evaluate('zN=0'),time.sleep(s),g.evaluate('zN')/s)[2]
        q=rate(B);ok('a hero who stands still says little',q<=3.5,q);print('  messages a second, standing:',round(q,1))
        A.evaluate("()=>{foes=[];const f=addFoe(MONS.troll,hero.x+20,hero.y+20,20,{shiny:false});f.hp=f.mhp=5e6;f.cd=99;f.mad=true;window.F=f;setInterval(()=>{F.cd=99},50)}");ok('a monster of the host is there for all',until(lambda:all(g.evaluate("foes.some(f=>f.mir&&f.m.id==='troll')") for g in(B,C))))
        h=A.evaluate('F.hp');B.evaluate("()=>{const f=foes.find(f=>f.mir&&f.m.id==='troll');for(let i=0;i<4;i++)strikeFoe(f,1,'staff',1,0,['#fff','#fff','#fff'],false,{phys:false})}");ok('blows reach it',until(lambda:A.evaluate('F.hp')<h-50));q=rate(A);ok('and in a fight there is one message for hero and monsters, ten times a second',8<=q<=14,q);print('  messages a second, fighting:',round(q,1))
        A.evaluate("()=>ntSend({k:'party',do:'invite',who:[...NT.peers.values()].find(p=>p.name==='Ben').id})");ok('an invitation can be answered on the page',until(lambda:B.locator('#netBox button:text-is("Yes")').count()==1));look(B,'invited');B.click('#netBox button:text-is("Yes")');B.evaluate('()=>closeSheets()');ok('a party',until(lambda:A.evaluate('ntParty()') and B.evaluate('ntParty()')))
        A.evaluate("()=>{ntOpen();ntShow='near';ntPanel()}");look(A,'friends')
        # the host looks at a message: the page stands still, as Android does it
        cd=A.context.new_cdp_session(A);A.evaluate("()=>closeSheets()")
        cd.send('Emulation.setScriptExecutionDisabled',{'value':False});cd.send('Debugger.enable');cd.send('Debugger.pause')
        ok('while the host is away the world waits, and friends know it',until(lambda:B.evaluate("NT.rest===true&&/stepped away/.test($('toast').textContent)"),6));time.sleep(1);cd.send('Debugger.resume');cd.send('Debugger.disable');ok('and goes on when he is back',until(lambda:B.evaluate("NT.rest===false") and B.evaluate('ntPeers().length')==2 and A.evaluate('ntPeers().length')==2,8))
        time.sleep(max(0,13-(time.time()-muteAt)));ok('who says no word is sent away',shut(mute))
        # Wi-Fi drops for a moment
        C.evaluate("()=>NT.ws.close()");ok('who drops out comes back by himself',until(lambda:C.evaluate('NT.tries>0||ntOn()')) and until(lambda:C.evaluate('ntOn()') and C.evaluate('ntPeers().length')==2,12),C.evaluate("[NT.why,NT.tries,NT.up]"))
        ok('and nobody is there twice',A.evaluate('NT.peers.size')==2,A.evaluate('NT.peers.size'))
        # guilds stay with the phone that hosts
        A.evaluate("()=>{G.lum=9000;ntSend({k:'guild',do:'found',name:'The Lamplighters',tag:'lamp'})}");until(lambda:A.evaluate('!!NT.guild'));
        # away for too long
        cd.send('Debugger.enable');cd.send('Debugger.pause');ok('away for too long, and friends go on alone',until(lambda:B.evaluate("NT.over&&!ntOn()&&/go on alone/.test(NT.why)"),12),B.evaluate('NT.why'));cd.send('Debugger.resume');cd.send('Debugger.disable');B.evaluate("()=>{for(let i=0;i<30;i++)step(1/30)}")
        jo(B,'Ben');ok('they can come again',until(lambda:B.evaluate('ntOn()')) and until(lambda:A.evaluate('NT.peers.size')==1,4),[B.evaluate('NT.why'),A.evaluate('NT&&NT.peers.size')])
        jo(C,'Cem');until(lambda:C.evaluate('ntOn()'));C.evaluate("()=>ntQuit(true)");cd.send('Debugger.enable');cd.send('Debugger.pause');until(lambda:B.evaluate("NT.rest===true"));jo(C,'Cem');time.sleep(1);cd.send('Debugger.resume');cd.send('Debugger.disable');ok('who knocks while the host is away is heard when he is back',until(lambda:C.evaluate('ntOn()')),C.evaluate('[NT.why,NT.waits]'))
        # the host closes
        A.evaluate("()=>{ntOpen();ntShow='near';ntPanel()}");A.click('text="Close this world"');ok('closing asks first when friends are there',A.evaluate('ntOn()') and 'Send everybody home?' in A.inner_text('#netBox'));A.click('text="Send everybody home?"');ok('then it is closed for all',until(lambda:B.evaluate('!ntOn()&&NT.over')) and A.evaluate('NT===null&&NH===null') and until(lambda:'shut' in A.evaluate('zLog')))
        ok('without a word about an error',B.evaluate('NT.why')=='The world is closed.',B.evaluate('NT.why'));until(lambda:'shut' in calls);time.sleep(.5)
        ok('and the door is shut',not get_ok(port) if (get_ok:=lambda q:socket.socket().connect_ex(('127.0.0.1',q))==0) else False)
        A.evaluate("q=>{zDoor=q}",{'port':int(door('open')),'word':WORD,'at':[]});A.evaluate("()=>{ntOpen()}");A.click('text="Open your world"');ok('the next evening the guild is still there',until(lambda:A.evaluate("!!NT&&NT.guild&&NT.guild.name")=='The Lamplighters'));ok('and without a network he is told so','No Wi-Fi and no hotspot' in A.inner_text('#netBox') or until(lambda:'No Wi-Fi and no hotspot' in A.inner_text('#netBox')))
        ok('every page can be read at both sizes',not dim,dim[:8]);ok('no script errors',not errs,errs[:4]);b.close()
finally:D.stdin.close();D.terminate()
print('\nAll good' if not bad else '\nFAILED: '+'; '.join(bad));sys.exit(bool(bad))
