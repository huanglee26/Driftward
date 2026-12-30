"""The game inside the Android app, with a stand-in for the phone: every stage of the updater, back, saving a file, camera hole. Also checks that
the page and the phone use the same names, and that the app holds every file of the game. Run: python3 tests/app.py"""
import json,os,re,sys
from playwright.sync_api import sync_playwright
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..'));SHOTS=os.path.join(ROOT,'test-shots');os.makedirs(SHOTS,exist_ok=True);bad=[]
def ok(n,v,x=''):
    print('PASS' if v else 'FAIL',n,x if not v else '',flush=True)
    if not v:bad.append(n)
read=lambda *p:open(os.path.join(ROOT,*p),encoding='utf8').read()
A='android/app/src/main/';main=read(A+'java/app/driftward/MainActivity.java');up=read(A+'java/app/driftward/Updater.java');app=read('game/app.js');rel=read(A+'java/app/driftward/Release.java')
near=read('nearby/Near.java');host=read('game/host.js');ok('playing nearby: both sides use the same names',set(re.findall(r'@JavascriptInterface\s+public (?:synchronized )?\w+ (\w+)\(',near))==set(re.findall(r"nhAsk\('(\w+)'",host)));man=read(A+'AndroidManifest.xml');ok('the app may do all it needs for that',all('android.permission.'+x+'"' in man for x in('INTERNET','ACCESS_NETWORK_STATE','ACCESS_WIFI_STATE','CHANGE_WIFI_MULTICAST_STATE','WAKE_LOCK')) and 'cleartextTrafficPermitted="true"' in read(A+'res/xml/network.xml'))
have=set(re.findall(r'@JavascriptInterface public \w+ (\w+)\(',main));used=set(re.findall(r'\bapN\.(\w+)\(',app));ok('the page asks the phone only for what it has',used==have,(used,have))
calls=set(re.findall(r'window\.(ap\w+)&&',main));given=set(re.findall(r'window\.(ap\w+)=',app));ok('the phone calls only what the page has',calls==given,(calls,given))
stages=set(re.findall(r'set\((?:\w+ [^"]*\? )?"(\w+)"',up))|set(re.findall(r'\? "\w+" : "(\w+)"',up))|{''};texts=app.split('const apSays=')[1].split('const apDo=')[0];ok('every stage has its words',all(s=='' or re.search(r'\b'+s+':',texts) for s in stages) and {'ready','found','failed','offline'}<=stages,stages)
g=read('android/app/build.gradle');ver=re.search(r"versionName '([\d.]+)'",g)[1];ok('this version has its notes',os.path.exists(os.path.join(ROOT,'notes/releases/v'+ver+'.md')),ver)
ok("the updater's addresses are encrypted",'BASE = "https://' in rel and 'http://' not in up)
html=read('game/index.html');refs=set(re.findall(r'(?:src|href)="([\w.-]+)"',html));miss=[f for f in refs if not os.path.exists(os.path.join(ROOT,'game',f))];ok('every file of the page is in the app',not miss and len(refs)>80,miss);tags=re.findall(r'<script src="([\w.]+)"',html);ok('every script is loaded once',len(tags)==len(set(tags)) and '<<<<' not in html and tags[-1]=='app.js',[t for t in set(tags) if tags.count(t)>1]);ok('nothing is fetched from elsewhere',not re.findall(r'(?:src|href)="(?:https?:)?//',html))
odd=[f for f in os.listdir(os.path.join(ROOT,'game')) if not re.fullmatch(r'[A-Za-z0-9_-]+(\.[A-Za-z0-9_-]+)*',f)];ok('the app can serve every file name',not odd,odd)
BASE=dict(version='0.1.0',stage='',percent=0,auto=True,name='',size=0,notes='',news='',fresh=False)
NOTES='Ten new places in the far south.\nMonsters now dodge.\nFixed: a button that was cut off.'
def st(**k):return json.dumps({**BASE,**k})
STUB="window.DriftNear={log:[],open(n){this.log.push('open');return JSON.stringify({error:'no wifi here'})},shut(){return 'null'},look(on){this.log.push('look '+on);return 'null'},found(){return '[]'}};window.DriftNative={log:[],s:%s,state(){return this.s},check(){this.log.push('check')},install(){this.log.push('install')},auto(v){this.log.push('auto '+v)},seen(){this.log.push('seen')},write(n,t){this.log.push('write '+n+' '+t.length)}}"
UP="document.getElementById('loading').hidden"
SW=re.search(r'SW=r"""(.*?)"""',read('tests/text_sweep.py'),re.S)[1]
def serve(c): # as the app does it: the files under http://localhost/, no server
    def f(r):
        n=r.request.url.split('localhost',1)[1].split('#')[0].split('?')[0].lstrip('/') or 'index.html';p=os.path.join(ROOT,'game',n)
        r.fulfill(path=p) if os.path.isfile(p) else r.fulfill(status=404,body='')
    c.route('http://localhost/**',f)
with sync_playwright() as p:
    b=p.chromium.launch();er=[]
    for w,h,look,big in[(360,740,'dark',1),(892,412,'light',1),(320,568,'dark',1.4),(360,740,'light',1.4)]:
        c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=2,has_touch=True);serve(c);c.add_init_script(STUB%json.dumps(st(fresh=True,news=NOTES)))
        g=c.new_page();g.on('pageerror',lambda e:er.append(str(e)[:200]));g.on('console',lambda m:er.append(m.text[:200]) if m.type=='error' else None);g.goto('http://localhost/#steady');g.wait_for_function(UP,timeout=60000);J=g.evaluate
        J("k=>{setClass('W');G.op=0;closeSheets();cfg.time='day';cfg.uxtheme=k;uxTheme();uxApply();foes=[];$('toast').hidden=true}",look);J('t=>{cfg.uxText=t;uxApply();uxBig()}',big);tag=f' {w}x{h} text {big}'
        g.wait_for_function("DriftNative.log.includes('seen')",timeout=9000);ok('a new version says so once'+tag,'0.1.0 is here' in J("$('toast').textContent"))
        def stage(**k):J("s=>apState(s)",st(**k));g.wait_for_timeout(350)
        J("()=>{DriftNative.log.length=0;closeSheets();open('setSheet')}")
        for n,k,do in[('current',{},'check'),('checking',{},None),('offline',{},'check'),('found',dict(name='0.2.0',size=5400000,notes=NOTES,auto=False),'install'),('loading',dict(name='0.2.0',size=5400000,notes=NOTES,percent=43),None),
                      ('ready',dict(name='0.2.0',size=5400000,notes=NOTES),'install'),('asking',dict(name='0.2.0'),None),('failed',dict(name='0.2.0',notes=NOTES),'install'),('blocked',dict(name='0.2.0'),'install'),('off',{},None)]:
            stage(stage=n,**k);r=J("()=>{DriftNative.log.length=0;const b=$('apGo'),t=$('apText').textContent;if(!b.hidden)b.click();return[t.length>8&&!/undefined|NaN/.test($('apBox').textContent),DriftNative.log[0]||null]}")
            ok('stage '+n+tag,r==[True,do],r);sw=J(SW);ok('its words can be read'+tag,not sw,sw)
            if n in('found','ready'):g.screenshot(path=os.path.join(SHOTS,f'60-app-{n}-{w}-{big}.png'))
        stage(stage='ready',name='0.2.0',notes=NOTES)
        for t in['','{}','null','[]','{"version":1}']:J("s=>apState(s)",t)
        ok('a broken answer changes nothing'+tag,'0.2.0 is ready' in J("$('apText').textContent"))
        J("()=>{DriftNative.log.length=0;$('apAuto').click()}");ok('updating by itself can be switched off'+tag,J("DriftNative.log")==['auto false'])
        ok('back closes the open page, then leaves the game'+tag,J("[apBack(),$('setSheet').hidden,apBack()]")==[True,True,False])
        for s in[x for x in J('SHEETS') if x!='startSheet']:J("s=>{closeSheets();open(s)}",s);ok('back closes '+s+tag,J("s=>[apBack(),$(s).hidden,$('acts').hidden,apBack()]",s)==[True,True,False,False])
        ok('back closes the binder'+tag,J("()=>{closeSheets();smOpen();const a=!smBox.hidden;return[a,apBack(),smBox.hidden]}")==[True,True,True])
        ok('back keeps the choice of the first country'+tag,J("()=>{open('startSheet');const r=[apBack(),$('startSheet').hidden];closeSheets();return r}")==[True,False])
        ok('back never leaves a fight at the first press'+tag,J("()=>{foes=[];const f=addFoe(MONS.wolf||Object.values(MONS)[0],hero.x+60,hero.y,5,{});f.mad=1;const r=[apBack(),$('toast').textContent,apBack()];foes=[];r.push(apBack());return r}")==[True,'Press Back again to leave the game.',False,False])
        J("()=>{apTell.k='';localStorage.removeItem('windmere-told');$('toast').hidden=true;foes=[]}");g.wait_for_function("/0.2.0 is ready/.test($('toast').textContent)&&!$('toast').hidden",timeout=9000)
        J("()=>{$('toast').hidden=true;foes=[]}");g.wait_for_timeout(3600);ok('a ready update is told once'+tag,not J("!$('toast').hidden&&/0.2.0/.test($('toast').textContent)"))
        J("()=>{closeSheets();open('setSheet');cyMode='out';return cyPanel()}");g.wait_for_function("document.querySelector('.cya').value.length>50");J("()=>{DriftNative.log.length=0}");g.click('text=Save as a file')
        ok('the phone saves the hero as a file'+tag,(J("DriftNative.log")or[''])[0].startswith('write driftward-hero-lv1.txt '));says=[J("h=>{apDone=m=>$('cyBox').querySelector('.cyn').textContent=m;apSaved(h);return $('cyBox').querySelector('.cyn').textContent}",k) for k in('yes','no','none','failed')];ok('and says how it went'+tag,len(set(says))==4,says)
        J("()=>{closeSheets();ntOpen()}");ok("a friend's address starts empty, and is called without encryption"+tag,J("[$('netAddr').value,ntUrl('192.168.1.20:8080')]")==['','ws://192.168.1.20:8080/play'])
        J("()=>{$('toast').hidden=true;$('netKey').focus()}");g.set_viewport_size({'width':w,'height':min(h,340)});J("$('toast').hidden=true");g.wait_for_timeout(1000);J("$('toast').hidden=true");r=J("()=>{const i=$('netKey'),b=i.getBoundingClientRect(),q=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2);return[document.activeElement===i,q===i]}");J("$('netKey').value=''");g.keyboard.type('b j k');ok('a password is only typed, it moves nothing in the game'+tag,J("[$('netKey').value,smBox.hidden]")==['b j k',True]);ok('the keyboard hides no box one types in'+tag,r==[True,True],r);g.set_viewport_size({'width':w,'height':h});g.wait_for_timeout(200)
        J("()=>{closeSheets();apEdges(40,0,0,0)}");g.wait_for_timeout(150);ok('the camera hole pushes the panel down'+tag,J("$('chip').getBoundingClientRect().top")>=40,J("$('chip').getBoundingClientRect().top"));J("()=>apEdges(0,0,0,40)");g.wait_for_timeout(150);ok('and aside when the phone lies'+tag,J("$('chip').getBoundingClientRect().left")>=40);J("()=>apEdges(0,0,0,0)")
        r=J("()=>{open('setSheet');const x=document.createRange(),o=[];uxVital();o.push(uxVitN.textContent.includes(ceil2(G.hp)));for(const n of[132,9876]){uxVitN.textContent=uxVitN.textContent.replace(/\\d+/,n);x.selectNodeContents(uxVitN);const a=x.getBoundingClientRect(),b=uxVitN.getBoundingClientRect();o.push(a.height<24&&a.width<=b.width)}closeSheets();return o}");ok('the whole HP number shows on the menu'+tag,all(r),r)
        J("()=>{G.lum=777;save()}");g.reload();g.wait_for_function(UP,timeout=60000);ok('the hero is kept'+tag,g.evaluate("G.lum")==777);c.close()
    c=b.new_context(viewport={'width':360,'height':740});g=c.new_page();g.on('pageerror',lambda e:er.append(str(e)[:200]));g.goto('file://'+ROOT+'/game/index.html#steady');g.wait_for_function(UP,timeout=60000);ok('a browser shows none of it',g.evaluate("!$('apBox')&&!apWrite('a','b')&&!window.apBack"));c.close()
    ok('no errors',not er,er);b.close()
print('FAILED '+str(bad) if bad else 'All good');sys.exit(bool(bad))
