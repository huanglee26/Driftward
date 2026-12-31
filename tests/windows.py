"""The Windows app (windows/), the real program, run here as it is: its window, save file, updates, saving a file, playing nearby. Needs `npm install`
in windows/ and, without a screen, xvfb. Run: python3 tests/windows.py [path of a packed program]"""
import json,os,re,shutil,signal,socket,subprocess,sys,tempfile,time,urllib.request
from playwright.sync_api import sync_playwright
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..'));SHOTS=os.path.join(ROOT,'test-shots');os.makedirs(SHOTS,exist_ok=True);W=os.path.join(ROOT,'windows');bad=[]
def ok(n,v,x=''):
    print('PASS' if v else 'FAIL',n,x if not v else '',flush=True)
    if not v:bad.append(n)
def until(f,s=15):
    t=time.time()
    while time.time()-t<s:
        try:
            if f():return True
        except Exception:pass
        time.sleep(.1)
    return False
read=lambda *p:open(os.path.join(ROOT,*p),encoding='utf8').read()
app,pre,main,near,host=read('game/app.js'),read('windows/preload.js'),read('windows/main.js'),read('windows/near.js'),read('game/host.js')
have=set(re.findall(r'(\w+):(?:\(\)|v|\(n,t\))=>say',pre))|{'state'};used=set(re.findall(r'\bapN\.(\w+)\(',app))|set(re.findall(r'\bapPC\.(\w+)\(',app))
ok('the page asks the computer only for what it has',used==have,(used,have));ok('playing nearby: both sides use the same names',set(re.findall(r"nhAsk\('(\w+)'",host))==set(re.findall(r'(\w+):(?:n|\(\)|v)=>ask',pre)))
says=set(re.findall(r"say\('([\w-]+)'",pre))|set('near-'+k for k in re.findall(r"ask\('(\w+)'",pre));hears=set(re.findall(r"\b(?:on|ask)\('([\w-]+)'",main));ok('and what it asks is heard',says<=hears,says-hears)
stages=set(re.findall(r"set\('(\w+)'",main))|{'failed','ready','offline'};ok('every stage has its words',all(re.search(r'\b'+s+':',app.split('const apSays=')[1].split('const apDo=')[0]) for s in stages),stages)
EXE=[sys.argv[1]] if len(sys.argv)>1 else [subprocess.run(['node','-p',"require('electron')"],cwd=W,capture_output=True,text=True,check=True).stdout.strip().split('\n')[-1],W] # fetches it the first time
D=tempfile.mkdtemp();PORT=9333;errs=[];runs=[]
import atexit;atexit.register(lambda:[kill(q) for q in runs if q.poll() is None])
def free(port):
    try:socket.create_connection(('127.0.0.1',port),1).close();return False
    except OSError:return True
def start(p,port=PORT,data=D):
    if not until(lambda:free(port),10):raise SystemExit('an old copy still runs on port '+str(port)+': end it first')
    cmd=EXE+['--remote-debugging-port='+str(port)]+([] if os.name=='nt' else ['--no-sandbox']);env={**os.environ,'DRIFTWARD_DATA':data,'DRIFTWARD_NET':'any'}
    if os.name!='nt' and not os.environ.get('DISPLAY'):cmd=['xvfb-run','-a','-s','-screen 0 1920x1080x24']+cmd
    P=subprocess.Popen(cmd,env=env,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,**({} if os.name=='nt' else {'start_new_session':True}))
    runs.append(P)
    def up():
        urllib.request.urlopen(f'http://127.0.0.1:{port}/json/version',timeout=1).read();return True
    if not until(up,40):raise SystemExit('the program does not start')
    b=p.chromium.connect_over_cdp(f'http://127.0.0.1:{port}');until(lambda:b.contexts and b.contexts[0].pages);g=b.contexts[0].pages[0];g.on('pageerror',lambda e:errs.append(str(e)[:300]));g.wait_for_url('http://localhost/',timeout=60000);g.wait_for_function("document.getElementById('loading')?.hidden",timeout=90000);return P,b,g
def quit(P,b,g): # as the player does it: the button in Settings
    try:g.evaluate("()=>{apPC.quit()}")
    except Exception:pass
    r=until(lambda:P.poll() is not None,12)
    if not r:kill(P)
    return r
def kill(P):
    try:subprocess.run(['taskkill','/F','/T','/PID',str(P.pid)],capture_output=True) if os.name=='nt' else os.killpg(P.pid,signal.SIGKILL)
    except Exception:pass
    P.wait(10)
hero=lambda n='':json.load(open(os.path.join(D,'saves','hero'+n+'.json'),encoding='utf8'))
with sync_playwright() as p:
    P,b,g=start(p);J=g.evaluate
    try:
        ok('the game runs under its own address',J('location.href')=='http://localhost/',J('location.href'));ok('and is allowed to call a friend',J("isSecureContext&&location.protocol==='http:'"))
        ok('the page has no way to the computer but its own',J("typeof require==='undefined'&&typeof process==='undefined'&&typeof module==='undefined'"));ok('files outside the game stay shut',J("Promise.all(['/../main.js','/%2e%2e/main.js','/x/y.js','/nothing.js'].map(u=>fetch(u).then(r=>r.status)))")==[404]*4)
        ok('nothing else is loaded from anywhere',J("fetch('http://example.com/').then(r=>r.status,()=>404)")==404);J("()=>{location.href='http://example.com/'}");time.sleep(.6);ok('no other page takes the window',g.url=='http://localhost/');ok('no second window',J("window.open('http://example.com/')===null"))
        J("()=>{G.cls='W';G.xp=need(12);LV=level();readTree();closeSheets();cfg.time='day';ui();$('bSet').click();document.querySelector('.fold[data-key=\"set app\"]').scrollIntoView()}");time.sleep(.6);t=g.inner_text('#apBox');ok('Settings know that this is a computer','Driftward ' in t and 'Quit the game' in t and 'phone' not in t.split('New in')[0] and 'Fi' not in t.split('New in')[0] and 'does not update itself' in t,t);ok('and a controller or mouse layout is there',J("pcFine.matches&&document.body.classList.contains('pc')"));g.screenshot(path=os.path.join(SHOTS,'win-settings.png'));J("closeSheets()");time.sleep(.4);g.screenshot(path=os.path.join(SHOTS,'win-play.png'))
        w=J("[innerWidth,innerHeight]");J("apPC.full()");time.sleep(1);f=J("[innerWidth,innerHeight,screen.width,screen.height]");ok('full screen fills the screen',f[:2]==f[2:],[w,f]) if os.name=='nt' else print('SKIP full screen: needs a real desktop');J("apPC.full()");time.sleep(1)
        # a hidden or lost controller must not stop the clock of the page
        # nearby: this computer hosts, a browser comes in
        r=json.loads(J("DriftNear.open('Test world')"));ok('it can host a world',r.get('port') and len(r['word'])>30 and r['at'] or 'no home network' in r.get('error',''),r)
        if r.get('port'):
            ok('and hands the game to a browser',b'host.js' in urllib.request.urlopen(f"http://127.0.0.1:{r['port']}/",timeout=5).read());J("DriftNear.shut()");time.sleep(.8)
            try:socket.create_connection(('127.0.0.1',r['port']),2).close();shut=False
            except OSError:shut=True
            ok('and shuts the door again',shut)
        if not r.get('port'):print('SKIP two players: this machine is in no home network')
        else:
            # the whole way with the page: Ana hosts on this computer, Ben comes with a second copy of the program
            D2=tempfile.mkdtemp();P2,b2,g2=start(p,PORT+1,D2);ok('two copies with their own saves can run',True);g2.evaluate("()=>{G.cls='M';G.xp=need(12);LV=level();readTree();closeSheets()}")
            J("()=>nhHost('Ana')");at=until(lambda:J("!!NH&&NT?.world?1:0")) and J("NH.at[0]+':'+NH.port");ok('the page opens its world',bool(at),J("$('netBox').innerText")[:200])
            if at:
                g2.evaluate("()=>ntOpen()");ok('the other finds it by itself',until(lambda:g2.evaluate("nhSeen.map(q=>q.at)")==[at],12),g2.evaluate("nhSeen"));g2.evaluate("a=>ntJoin(a,'Ben','')",at);ok('the host is asked',until(lambda:J("nhWaiting().map(g=>g.name)")==['Ben']));J("()=>{const g=nhWaiting()[0];if(g)nhLet(g)}");ok('and they see each other',until(lambda:J('NT.peers.size')==1 and g2.evaluate('NT.peers.size')==1));J("()=>closeSheets()")
            ok('he leaves, and she stays',quit(P2,b2,g2) and until(lambda:J('NT.peers.size')==0));J("()=>ntQuit(true)");shutil.rmtree(D2,ignore_errors=True)
        # the save
        J("()=>{G.lum=4321;hero.x+=7}");ok('the program ends when asked',quit(P,b,g));k=hero()['keys'];s=json.loads(k['windmere-2']);ok('the hero is in the file, as he was at the end',s['G']['lum']==4321 and s['G']['cls']=='W',s['G'].get('lum'))
        P,b,g=start(p);J=g.evaluate;ok('he is back at the next start',J("G.lum===4321&&G.cls==='W'"));ok('the last save has moved on',json.loads(hero('-1')['keys']['windmere-2'])['G']['lum']==4321);J("()=>{G.lum=5000}");quit(P,b,g)
        for n in os.listdir(D):
            if n!='saves':shutil.rmtree(os.path.join(D,n),ignore_errors=True) if os.path.isdir(os.path.join(D,n)) else os.remove(os.path.join(D,n))
        P,b,g=start(p);J=g.evaluate;ok('a lost store is filled from the file',J("G.lum===5000&&G.cls==='W'"),J("[G.lum,G.cls]"));quit(P,b,g)
        for n in os.listdir(D):
            if n!='saves':shutil.rmtree(os.path.join(D,n),ignore_errors=True) if os.path.isdir(os.path.join(D,n)) else os.remove(os.path.join(D,n))
        open(os.path.join(D,'saves','hero.json'),'w').write('{"at":"x","keys":{"wind');P,b,g=start(p);J=g.evaluate;ok('a broken file: the one before it counts',J("G.lum")in(4321,5000),J("G.lum"))
        # killed in the middle: at most half a minute is lost
        J("()=>{G.lum=7777;save()}");ok('it is written while he plays',until(lambda:json.loads(hero()['keys']['windmere-2'])['G']['lum']==7777,40));kill(P);P,b,g=start(p);ok('and there after a crash',g.evaluate('G.lum')==7777,g.evaluate('G.lum'))
        ok('no errors',not errs,errs[:4]);ok('and it ends',quit(P,b,g))
    finally:
        if P.poll() is None:kill(P)
        shutil.rmtree(D,ignore_errors=True)
print('All good' if not bad else str(len(bad))+' failed: '+', '.join(bad));sys.exit(bool(bad))
