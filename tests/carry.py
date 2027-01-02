"""Moving a hero from one address to another, and what happens when that goes wrong. Run: python3 tests/carry.py"""
import os,sys,time,threading,http.server,functools
from playwright.sync_api import sync_playwright
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..'));SHOTS=os.path.join(ROOT,'test-shots');os.makedirs(SHOTS,exist_ok=True);bad=[]
def ok(n,v,x=''):
    print('PASS' if v else 'FAIL',n,x if not v else '',flush=True)
    if not v:bad.append(n)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
def serve(p):threading.Thread(target=http.server.ThreadingHTTPServer(('127.0.0.1',p),functools.partial(Q,directory=os.path.join(ROOT,'game'))).serve_forever,daemon=True).start()
serve(8941);serve(8942)
UP="document.getElementById('loading').hidden"
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':360,'height':740},device_scale_factor=2,accept_downloads=True);c.route('**/fonts.g*',lambda r:r.abort());er=[]
    def page(port):
        g=c.new_page();g.on('pageerror',lambda e:er.append(str(e)[:200]));g.goto(f'http://127.0.0.1:{port}/#steady');g.wait_for_function(UP,timeout=60000);return g
    def settle(g):
        t=time.time();n=0
        while time.time()-t<40 and n<8: # it may start twice
            try:n=n+1 if g.evaluate("!!document.getElementById('loading')?.hidden&&typeof hero!=='undefined'") else 0
            except Exception:n=0
            time.sleep(.25)
    A=page(8941)
    A.evaluate("()=>{setClass('GU');closeSheets();G.op=0;G.xp=need(32);LV=level();G.lum=4321;G.weapons.push('w_musket');G.main='w_musket';G.cards.wolf=3;G.look={outfit:'coat',hat:'beret'};G.bonds={};G.wins=77;cfg.fps30=false;cfg.uxtheme='dark';save()}")
    full=A.evaluate("()=>{fgNote(MONS.kapre);fgNote(MONS.wolf);G.met.wolf.k=3;const g=JSON.parse(JSON.stringify(G));return g}")
    tab="k=>{closeSheets();open('setSheet');cyMode=k;return cyPanel().then(()=>{$('cyBox').scrollIntoView({block:'center'})})}"
    A.evaluate(tab,'out');A.wait_for_function("document.querySelector('.cya').value.length>50");A.wait_for_timeout(300);A.screenshot(path=os.path.join(SHOTS,'50-carry-out.png'));code=A.evaluate("document.querySelector('.cya').value")
    ok('a hero becomes a code',code.startswith('DRIFT1.z.') and len(code)<30000,len(code));print('  letters in the code:',len(code))
    with A.expect_download() as d:A.click('text=Save as a file')
    f=os.path.join(SHOTS,'hero.txt');d.value.save_as(f);ok('and a file with the same in it',open(f).read()==code and d.value.suggested_filename=='driftward-hero-lv33.txt',d.value.suggested_filename)
    A.click('text=Copy the code');A.wait_for_timeout(200);ok('copying answers one way or the other',len(A.evaluate("document.querySelector('.cyn').textContent"))>10)
    # the other address: somebody else plays there already
    B=page(8942);B.evaluate("()=>{setClass('W');closeSheets();G.op=0;G.xp=need(3);LV=level();G.lum=55;cfg.uxtheme='light';save()}");ok('the other address knows nothing of this hero',B.evaluate("LV")==4)
    B.evaluate(tab,'in');why=[]
    for t in['','hello','DRIFT1.z.',code[:-9],code[:200]+('y' if code[200]=='x' else 'x')+code[201:],'DRIFT9.z.abc.def','DRIFT1.p.'+B.evaluate("cyHash('e30')")+'.e30']:
        B.fill('#cyIn',t);B.click('text=Who is it?');B.wait_for_timeout(120);why.append(B.evaluate("[document.querySelector('#cyBox .cyn').textContent.length>10,document.querySelector('#cyOut').textContent==='']"))
    ok('what is no hero is refused in words',all(q==[True,True] for q in why) and B.evaluate("LV")==4,why)
    B.fill('#cyIn','Here you go:\n'+code[:900]+'\n  '+code[900:]+'\n');B.click('text=Who is it?');B.wait_for_function("document.querySelector('#cyOut').textContent");B.wait_for_timeout(200);B.screenshot(path=os.path.join(SHOTS,'51-carry-in.png'));t=B.evaluate("document.querySelector('#cyOut').textContent");ok('one sees who it is before anything changes','Lv 33 Gunner' in t and '4,321' in t and 'Lv 4' in t and B.evaluate("LV")==4,t)
    with B.expect_navigation():B.click('text=Play as this hero')
    B.wait_for_function(UP,timeout=60000);g=B.evaluate("()=>JSON.parse(JSON.stringify(G))");diff=[k for k in full if g.get(k)!=full[k] and k not in('got','met','hp','mp','st','walk','seen','form','toil','learnt','skills')];ok('the whole hero is there',not diff and full['met'] and all(k in g['met'] and g['met'][k]['n']>=v['n'] and g['met'][k]['k']>=v['k'] and g['met'][k]['w']==v['w'] for k,v in full['met'].items()) and B.evaluate("LV")==33 and B.evaluate("curW().id")=='w_musket',diff)
    ok('the settings of the device stay, and are read again',B.evaluate("cfg.uxtheme")=='light' and B.evaluate("document.documentElement.classList.contains('uxlight')"));B.wait_for_timeout(700);ok('and it is said',B.evaluate("$('toast').textContent")=='Your hero is here.',B.evaluate("$('toast').textContent"))
    ok('the start is not watched any longer',B.evaluate("localStorage.getItem(KEY+'-try')")is None and B.evaluate("localStorage.getItem(KEY+'-in')")is None)
    B.evaluate(tab,'');B.wait_for_timeout(200);B.screenshot(path=os.path.join(SHOTS,'52-carry-back.png'))
    with B.expect_navigation():B.click('text=Change back')
    B.wait_for_function(UP,timeout=60000);ok('one can change back',B.evaluate("LV")==4 and B.evaluate("G.lum")==55)
    with B.expect_navigation():B.evaluate("()=>{cyPut(cyOld());cyAgain()}")
    B.wait_for_function(UP,timeout=60000);ok('and forth',B.evaluate("LV")==33)
    # a hero that breaks the start: the one from before wakes again by himself
    er.clear();B.evaluate("()=>{const s=JSON.parse(JSON.stringify(state()));s.G.team=[null,{k:'c',id:7}];s.G.skills=[1,2,3,4];s.G.tree={W:'no'};s.G.weapons=[5,{},null];cyPut(s);cyAgain()}");settle(B)
    ok('a broken hero does not cost the good one',B.evaluate("LV")==33 and B.evaluate("Number.isFinite(maxHp())&&!!curW()"),[B.evaluate("LV"),er[:2]])
    B.evaluate("()=>{localStorage.setItem(KEY+'-before',localStorage.getItem(KEY));localStorage.setItem(KEY,'{\"G\":{\"xp\":0}}');localStorage.setItem(KEY+'-try','2');window.S0save=1}");B.goto('about:blank');B.goto('http://127.0.0.1:8942/#steady');B.wait_for_function(UP,timeout=60000);B.wait_for_timeout(700);ok('nor does one that hangs, at the third try',B.evaluate("LV")==33 and 'Yours is back' in B.evaluate("$('toast').textContent"),[B.evaluate("LV"),B.evaluate("$('toast').textContent")])
    # nobody was here before; a browser without the packer; every kind of hero
    er.clear();C2=b.new_context(viewport={'width':892,'height':412});C2.route('**/fonts.g*',lambda r:r.abort());N=C2.new_page();N.on('pageerror',lambda e:er.append(str(e)[:200]));N.goto('http://127.0.0.1:8941/#steady');N.wait_for_function(UP,timeout=60000)
    N.evaluate("()=>{closeSheets();ntOpen()}");N.click('text=Bring your hero here');N.wait_for_timeout(300);ok('the Friends page leads there',N.evaluate("!$('setSheet').hidden&&!!$('cyIn')&&$('cyIn').getBoundingClientRect().height>0"));N.screenshot(path=os.path.join(SHOTS,'53-carry-side.png'))
    N.set_input_files('#cyBox input[type=file]',f);N.wait_for_function("document.querySelector('#cyOut').textContent")
    with N.expect_navigation():N.click('text=Play as this hero')
    N.wait_for_function(UP,timeout=60000);ok('a file works as well, on a new device',N.evaluate("LV")==33)
    r=N.evaluate("async()=>{const o=[],k=window.CompressionStream;window.CompressionStream=undefined;const p=await cyPack(state());o.push(p.startsWith('DRIFT1.p.'),(await cyRead(p)).lv);window.CompressionStream=k;const z=await cyPack({G:{xp:5,weapons:[],x:'a'.repeat(9e6)}});o.push((await cyRead(z)).why?.length>5);const n=await cyPack({...state(),G:{...G,cls:'zz',cards:null,lum:'x'}});o.push((await cyRead(n)).lv);cyWho({cls:'zz',cards:null,lum:'x'},3);return o}");ok('plain codes, oversized ones and odd ones',r==[True,33,True,33],r)
    SW=open(os.path.join(ROOT,'tests','text_sweep.py')).read().split('r"""',1)[1].split('"""',1)[0];dim=[]
    for g in(B,N):
        for th in('dark','light'):
            for k in('','out','in'):
                g.evaluate("t=>{cfg.uxtheme=t;uxTheme()}",th);g.evaluate(tab,k);g.wait_for_timeout(300);dim+=[(th,k,x) for x in g.evaluate(SW)]
    ok('all of it can be read, dark and light, upright and sideways',not dim,dim);ok('no errors on the page',not er,er[:4])
    # every start reads the save again (2 Jan 2027: one answer to a tavern keeper's question, and the game stayed on its first screen for ever)
    D=b.new_context(viewport={'width':360,'height':740},device_scale_factor=2,accept_downloads=True);D.route('**/fonts.g*',lambda r:r.abort());er.clear();live="document.getElementById('loading').hidden&&typeof cmTidy==='function'"
    def start(stub=None):
        g=D.new_page();g.on('pageerror',lambda e:er.append(str(e)[:200]))
        if stub:g.add_init_script(stub)
        g.goto('http://127.0.0.1:8941/#steady');return g
    g=start();g.wait_for_function(live,timeout=60000);J=g.evaluate
    r=J("""()=>{setClass('W');closeSheets();G.op=0;G.xp=need(20);LV=level();G.lum=5000;const t=PLACES.find(p=>p.name==='Manila');settle(t);arrive(t.x,t.y+30);
      svAsk({t,kind:'tavern'},{key:'k:1',name:'Ana',id:'merchant'});[...$('talkRep').querySelectorAll('button')][0].click();const q=Object.keys(G.town.q).length;closeSheets();
      for(const j of cmBoard(t))cmTake(j);const n=cmG().l.length;for(let i=0;i<2;i++)svTake(svOffer(t,i),'',t.i+':'+i);G.dream={a:['minotaur',PERIOD()]};G.picked={a:PERIOD()};save();return[q,n>0&&n===CMMAX,G.hunts.length]}""")
    ok('a tavern quiz, guild work and quests are in the save',r==[1,True,2],r);g.close()
    g=start();g.wait_for_function(live,timeout=60000);r=g.evaluate("[LV,G.lum,Object.keys(G.town.q).length,G.guild.l.length===CMMAX,G.hunts.length]");ok('and the game starts with them',r==[21,5000,1,True,2] and not er,[r,er[:2]]);g.close()
    g=D.new_page();g.on('pageerror',lambda e:er.append(str(e)[:200]))
    def late(r):time.sleep(4);r.continue_()
    g.route('**/commission.js',late);g.goto('http://127.0.0.1:8941/#steady');g.wait_for_timeout(300);ok('a slow phone waits for the last file, then starts',not g.evaluate("!!document.getElementById('sosRow')"));g.wait_for_function(live,timeout=60000);ok('with the same hero',g.evaluate("LV")==21 and not er,er[:2]);g.close()
    g=start();g.wait_for_function(live,timeout=60000);g.evaluate("()=>{const s=JSON.parse(JSON.stringify(state()));for(const k of['team','pts','cards','toil','mats'])s.G[k]=null;localStorage.setItem(KEY,JSON.stringify(s));Storage.prototype.setItem=()=>{}}");g.close()
    g=start();g.wait_for_function(live,timeout=60000);ok('empty places in a save do not stop it',g.evaluate("LV")==21 and not er,er[:2]);g.evaluate("()=>{G.lum=4242;save()}");g.goto('about:blank');g.close()
    # whatever breaks: it is said, and the hero can be taken out. In the app the phone writes the file
    def snap(r):r.fulfill(body="throw new Error('broken on purpose')",content_type='text/javascript')
    D.route('**/services.js',snap)
    for w,h in((360,740),(892,412)):
        g=start();g.set_viewport_size({'width':w,'height':h});g.wait_for_selector('#sosRow',timeout=60000);t=g.evaluate("document.querySelector('#loading p').textContent");ok(f'a start that breaks off says so {w}',t=='Driftward could not start. Your hero is safe.',t)
        g.screenshot(path=os.path.join(SHOTS,f'54-start-{w}.png'));box=g.evaluate("[...document.querySelectorAll('#sosRow button')].map(b=>{const r=b.getBoundingClientRect(),q=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return r.height>=44&&r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&q===b})");ok(f'both buttons can be pressed {w}',box==[True,True],box)
        if w==360:
            with g.expect_download() as d:g.click('text=Save your hero as a file')
            d.value.save_as(os.path.join(SHOTS,'hero2.txt'))
        g.close()
    g=start("window.DriftNative={write(n,t){window.wrote=[n,t];apSaved('yes')},state(){return''}}");g.wait_for_selector('#sosRow',timeout=60000);g.click('text=Save your hero as a file');r=g.evaluate("[wrote[0],wrote[1].startsWith('DRIFT1.p.'),document.querySelector('#loading p').textContent]");ok('the phone writes the file',r[:2]==['driftward-hero.txt',True] and r[2].startswith('Saved.'),r);g.close()
    D.unroute('**/services.js',snap);er.clear();g=start();g.wait_for_function(live,timeout=60000);ok('the hero is still there when the game is well again',g.evaluate("[LV,G.lum]")==[21,4242]);r=g.evaluate("async t=>{const o=await cyRead(t);return[o.why||'',o.lv,o.s?.G.lum]}",open(os.path.join(SHOTS,'hero2.txt')).read());ok('and the file brings him back as well',r==['',21,4242],r);ok('no errors at any start',not er,er[:3]);D.close()
print('\nAll good' if not bad else '\nFAILED: '+'; '.join(bad));sys.exit(bool(bad))
