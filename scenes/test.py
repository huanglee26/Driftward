"""Checks the test scene. Run: python3 scenes/test.py  (builds the page itself)"""
import os,subprocess,sys,tempfile
from playwright.sync_api import sync_playwright
here=os.path.dirname(os.path.abspath(__file__));out=os.path.join(tempfile.gettempdir(),'driftward-scene');subprocess.check_call([sys.executable,here+'/build.py',out])
sweep=open(here+'/../tests/text_sweep.py',encoding='utf-8').read().split('SW=r"""')[1].split('"""')[0]
bad=0
def ok(n,v,w=True):
    global bad
    print('PASS' if v==w else 'FAIL',n,'' if v==w else v)
    if v!=w:bad+=1
HELP="""()=>{cancelAnimationFrame(raf);window.zAdv=(t,f=30)=>{for(let i=0;i<round(t*f);i++)step(1/f)};
 // plays the scene by itself. stop(state) may end it early. Gives what was said and how long it took
 window.zPlay=(pick=0,f=30,stop=()=>false)=>{const said=[],when=[],o={};let t=0,last='';for(;t<150&&!drS.over;t+=1/f){step(1/f);const b=$('drSay'),q=!b.hidden&&b.textContent;if(q&&q!==last){said.push(drS.who.name+': '+q);when.push(+t.toFixed(1))}last=q||'';if(stop())return{said,when,t,cut:1};if(q)drS.tap=true;
   if(drS.roam&&!drS.act){const x=drS.x+6-hero.x,y=drS.y+6-hero.y,l=hypot(x,y);aim.x=x/l;aim.y=y/l}
   if(drS.act){const a=drS.act,x=a.at.x-hero.x,y=a.at.y+7-hero.y,l=hypot(x,y);aim.x=l>5?x/l:0;aim.y=l>5?y/l:0;if(!$('drAct').hidden){aim.x=aim.y=0;(o.words??=[]).push($('drAct').textContent);a.hit=true}}if(!$('drAsk').hidden)$('drAsk').children[pick].click()}return{said,when,t:+t.toFixed(1),...o,chose:drS.chose}};
 window.zSnap=()=>JSON.stringify({x:drS.extra,g:drS.page,c:drS.colour,ring:drS.ring,f:drS.facts,h:[hero.has||'',hero.nlp],p:Object.values(drS.cast).map(o=>[o.id,round(o.x-drS.x),round(o.y-drS.y),o.dir,o.flip,o.nlp?.k||'',o.has||'',!!o.ink]),hid:['drSay','drAsk','drAct','drSkip'].map(i=>$(i).hidden)});
 window.zAgain=()=>{hero.has='';hero.nlp=null;drPlay(drS.id,drS.done);$('drSkip').hidden=false}}"""
with sync_playwright() as p:
    b=p.chromium.launch()
    def page(w,h,scene='carrots',**k):
        for o in b.contexts:o.close()   # one page at a time: each holds the whole world
        c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=2,**k);g=c.new_page();g.er=[];g.on('pageerror',lambda e:g.er.append(str(e)[:200]))
        g.goto('file://'+out+'/index.html#'+scene);g.wait_for_function('drOn',timeout=60000);g.evaluate(HELP);return g
    g=page(360,740)
    r=g.evaluate("()=>{zAgain();const r=zPlay(0);r.state=zSnap();return r}")
    A=['Ilan: You must be hungry. There’s soup.','Ilan: I don’t know why I made so much. I’m on my own.','Ilan: I put the carrots on the side, because Mara doesn’t…','Ilan: Mara doesn’t like carrots.','Ilan: Mara.'];Z=['Corrin: He got it back because she stood there, and told him, and told him.','Corrin: Three days. She’s seven.','Corrin: I’m going to write that down before I lose it.']
    ok('every line, in order (say nothing)',r['said'],A+['Mara: You’re squashing me, Dad.','Ilan: Yes. I know. I’m going to do it for a bit longer.']+Z);ok('take, then give',r['words'],['Take','Give']);print('   seconds with quick taps',r['t'])
    r2=g.evaluate("()=>{zAgain();const r=zPlay(1,60);r.state=zSnap();return r}")
    ok('every line, in order (welcome back)',r2['said'],A+['Ilan: Have I been away? …I have, haven’t I?','Mara: Only since Tuesday.']+Z);ok('the same length at 30 and 60 fps',abs(r['t']-g.evaluate("()=>{zAgain();return zPlay(0,60).t}"))<.8);ok('no pause longer than four seconds by itself',max(y-x for x,y in zip(r['when'][3:],r['when'][4:]))<5.6 or r['when'])
    ok('the end is the same for both answers',r['state']==r2['state'])
    # skipping at every line and at every task gives the same end
    ends=g.evaluate("""()=>{const L=new Set();for(let n=0;n<14;n++){zAgain();let k=0,last='';zPlay(0,30,()=>{const q=$('drSay').hidden?drS.act?drS.act.word:drS.still?'still':drS.ring?'ring':'':$('drSay').textContent;if(q&&q!==last)k++;last=q||last;return k>n});drEnd();zAdv(.5);L.add(zSnap())}return[...L]}""")
    ok('skipping at any moment gives that same end',ends==[r['state']] or ends)
    ok('the pause after "Mara doesn’t…" is two seconds, and everybody stands still',g.evaluate("()=>{zAgain();zPlay(0,30,()=>drS.still);const a=Object.values(drS.cast).map(o=>[o.x,o.y,o.nlp?.t]).join(),n=drS.anim;let t=0;while(drS.still&&t<9){step(1/30);t+=1/30;if(drS.still&&(a!==Object.values(drS.cast).map(o=>[o.x,o.y,o.nlp?.t]).join()||n!==drS.anim))return'moved'}return abs(t-2)<.1||t}"))
    ok('nobody hurries: a minute with the bowl changes nothing',g.evaluate("()=>{zAgain();zPlay(0,30,()=>drS.act?.word==='Give');zAdv(60);return drS.act?.word==='Give'&&hero.has==='bowl'&&!drS.over}"))
    ok('she cannot be given the bowl from far away, and the player cannot leave with it',g.evaluate("()=>{const L=[];for(const[x,y]of[[0,1],[1,0],[0,-1],[-1,1]]){aim.x=x;aim.y=y;zAdv(6);L.push(hypot(hero.x-drS.x,hero.y-drS.y)<=drS.d.room+1)}aim.x=0;aim.y=1;zAdv(4);aim.y=0;zAdv(.3);return !L.includes(false)&&$('drAct').hidden}"))
    ok('no fighting, no enemies, no strangers',g.evaluate("()=>{dispatchEvent(new KeyboardEvent('keydown',{key:'j',bubbles:true}));zAdv(.2);return !hero.act&&!foes.length&&!folk.length}"))
    ok('somebody who cannot get there is put there after four seconds',g.evaluate("()=>{zAgain();const o=drS.cast.ilan,f=drDo(['walk','ilan',[300,0],1]);let t=0;while(!f(1/30)&&t<9)t+=1/30;return abs(t-4)<.1&&o.x===drS.x+300||t}"))
    ok('the bread comes when the player leaves the fire, not before',g.evaluate("()=>{zAgain();zPlay();zAdv(6);const no=!drS.facts.bread;aim.y=1;let q=0;while(!drS.facts.bread&&q++<200)step(1/30);aim.y=0;zAdv(.4);const m=drS.cast.mara,sx=(m.x-cam.x)+VW/2,sy=(m.y-cam.y)+VH/2;return no&&sx>4&&sx<VW-4&&sy>20&&sy<VH&&drS.facts.bread===3&&$('drSay').textContent.startsWith('It’s soup bread')}"))
    ok('then the three questions',g.evaluate("()=>{zAdv(6);return !$('drCard').hidden&&$('drCard').querySelectorAll('li').length===3}"))
    ok('page errors',g.er,[])
    # pictures and text at two sizes, played with real taps
    os.makedirs(here+'/../test-shots',exist_ok=True)
    for w,h in((360,740),(892,412)):
        g=page(w,h);g.evaluate('()=>zAgain()');n=0;out2=[]
        for stop in["$('drSay').textContent.startsWith('You must')&&!$('drSay').hidden&&drS.run","drS.act?.word==='Take'&&!$('drAct').hidden","drS.act?.word==='Give'&&!$('drAct').hidden","$('drSay').textContent.startsWith('I put')&&!$('drSay').hidden","!$('drAsk').hidden","$('drSay').textContent.startsWith('He got')&&!$('drSay').hidden","drS.over"]:
            g.evaluate("f=>{const q=new Function('return '+f);zPlay(0,30,()=>{const v=q();return v})}",stop);g.evaluate("()=>{draw();draw()}");n+=1;g.screenshot(path=here+f'/../test-shots/scene-{w}-{n}.png');t=g.evaluate(sweep);out2+=t
            v=g.evaluate("()=>{if(drS.over)return true;const cs=[...Object.values(drS.cast)].map(o=>[(o.x-OX)*K/devicePixelRatio,(o.y-OY)*K/devicePixelRatio]);return cs.every(([x,y])=>x>8&&x<innerWidth-8&&y>40&&y<innerHeight-6)}")
            if n>1 and not v:out2.append('somebody is outside the picture at '+str(n))
        ok(f'text and people at {w}x{h}',out2,[]);ok(f'page errors at {w}',g.er,[])
    # row changes the words chat asked for
    g=page(360,740);ok('the scene waits until the player walks up',g.evaluate("()=>{zAgain();zAdv(8);return !!drS.roam&&$('drSay').hidden}"))
    ok('Mara: watches her father, turns away, turns back, lifts her head before he steps, gets up to walk',g.evaluate("""()=>{zAgain();const m=()=>drS.cast.mara,L=[],see=(c)=>{zPlay(0,30,c);L.push([m().dir,m().flip,m().nlp?.k||'']+'')};const said=t=>()=>!$('drSay').hidden&&$('drSay').textContent.startsWith(t);see(said('You must'));see(()=>drS.act?.word==='Take');see(()=>drS.still);see(said('Mara doesn'));
        let up=true;zPlay(0,30,()=>{if(m().moving&&m().nlp)up=false;return drS.colour===1});return L.join(' | ')+' | '+up}"""),'2,1,seat | 0,1,seatdown | 2,1,lapdown | 2,1,lap | true')
    # scene two: page five
    g=page(360,740,'page5');P=['Corrin: One, two, three, four. Lovely. A bit wet.','Corrin: And five is… five is empty.'];Q=['Corrin: I wrote on this last night. I had ink on my hands.','Corrin: Look, I’ve still got ink on my hands.','Corrin: Let’s not tell anyone yet. People have only just started to sleep again.']
    a=g.evaluate("()=>{zAgain();const r=zPlay(0);r.state=zSnap();return r}");c=g.evaluate("()=>{zAgain();const r=zPlay(1,60);r.state=zSnap();return r}")
    ok('page five: every line (never written on)',a['said'],P+['Corrin: Feel it. Go on. You can feel where the pen pressed. There were words here.']+Q);ok('page five: every line (the rain)',c['said'],P+['Corrin: The rain washed all of them. The other four are only wet.']+Q);ok('give, then touch',a['words'],['Give','Touch']);ok('the same end, at 30 and 60 fps, and about the same length',a['state']==c['state'] and abs(a['t']-c['t'])<1 or (a['t'],c['t'],a['state'],c['state']));print('   seconds with quick taps',a['t'])
    ends=g.evaluate("""()=>{const L=new Set();for(let n=0;n<11;n++){zAgain();let k=0,last='';zPlay(0,30,()=>{const q=$('drSay').hidden?drS.act?drS.act.word:drS.page?.ink>0?'ink':'':$('drSay').textContent;if(q&&q!==last)k++;last=q||last;return k>n});drEnd();zAdv(.5);L.add(zSnap())}return[...L]}""");ok('page five: skipping at any moment gives that same end',ends==[a['state']] or ends)
    ok('four pages and a nail on the wall, none on the table',g.evaluate("()=>Object.keys(drS.extra).sort().join()"),'nail,w0,w1,w2,w3')
    ok('after "five is empty" two seconds of nothing',g.evaluate("()=>{zAgain();let t=0,on=false;zPlay(0,30,()=>{const q=!$('drSay').hidden&&$('drSay').textContent.startsWith('And five');if(q)on=true;else if(on&&$('drAsk').hidden)t+=1/30;return on&&!$('drAsk').hidden});return t>1.95&&t<2.6||t}"))
    ok('the pressed lines come only when the page is touched, and go again',g.evaluate("()=>{zAgain();zPlay(0,30,()=>drS.act?.word==='Touch');const no=!(drS.page.ink>0);let top=0;zPlay(0,30,()=>{top=max(top,drS.page?.ink||0);return top>0&&!(drS.page?.ink>0)});return no&&top>.9}"))
    ok('then a second of empty page',g.evaluate("()=>{zAgain();let t=0,on=false,end=false;zPlay(0,30,()=>{const p=drS.page;if(p?.ink>0)on=true;else if(on&&p?.kind==='page'&&p.on===1&&!end)t+=1/30;else if(on)end=true;return end});return t>.95&&t<1.2||t}"))
    ok('her hands come before the line and go after "Look"',g.evaluate("()=>{zAgain();const L=[];zPlay(0,30,()=>{const h=drS.page?.kind==='hands',q=$('drSay').hidden?'':$('drSay').textContent.slice(0,4),k=(h?'hands ':'- ')+q;if((h||/^(I wr|Look|Let)/.test(q))&&L[L.length-1]!==k)L.push(k);return false});return L.join('|')}"),'hands |hands I wr|hands |hands Look|hands |- Let’')
    ok('everybody walks the same way each time, straight',g.evaluate("()=>{const L=new Set();let off=0;for(let n=0;n<6;n++){zAgain();const P=[];zPlay(0,30,()=>{const d=drS.cast.dilys;if(d.moving){off=max(off,abs(d.y-drS.y+29));P.push(round(d.x-drS.x))}return false});L.add(P.join())}return L.size===1&&off<.01||[L.size,off]}"))
    ok('Dilys passes the window',g.evaluate("()=>{zAgain();let seen=0;zPlay(0,30,()=>{const x=drS.cast.dilys.x-drS.x;if(x>-5&&x<21)seen++;return false});return seen>30}"))
    ok('nobody walks out of the room, and the questions come',g.evaluate("()=>{zAdv(1);const L=[];for(const[x,y]of[[0,-1],[1,0],[0,1],[-1,0]]){aim.x=x;aim.y=y;zAdv(5);L.push(abs(hero.x-drS.x)<=67&&hero.y-drS.y>=-7&&hero.y-drS.y<=53)}aim.x=aim.y=0;return !L.includes(false)&&!$('drCard').hidden}"));ok('page errors',g.er,[])
    for w,h in((360,740),(892,412)):
        g=page(w,h,'page5');g.evaluate('()=>zAgain()');n=0;out2=[]
        for stop in["$('drSay').textContent.startsWith('One')&&!$('drSay').hidden","$('drSay').textContent.startsWith('And five')&&!$('drSay').hidden","!$('drAsk').hidden","$('drSay').textContent.startsWith('Feel')&&!$('drSay').hidden","drS.act?.word==='Touch'&&!$('drAct').hidden","drS.page?.ink>.9","$('drSay').textContent.startsWith('I wrote')&&!$('drSay').hidden","drS.cast.dilys.x<drS.x+13","$('drSay').textContent.startsWith('Let')&&!$('drSay').hidden","drS.over"]:
            g.evaluate("f=>{const q=new Function('return '+f);zPlay(0,30,()=>q())}",stop);g.evaluate("()=>{if(drS.over)for(let i=0;i<50;i++)step(1/30);draw();draw()}");n+=1;g.wait_for_timeout(280);g.screenshot(path=here+f'/../test-shots/page5-{w}-{n}.png');out2+=g.evaluate(sweep)
        ok(f'page five: text at {w}x{h}',out2,[]);ok(f'page errors at {w}',g.er,[])
    g=page(360,740,reduced_motion='reduce');ok('calm: colour fades, no ring, no steam',g.evaluate("()=>{zAgain();let ring=0;zPlay(0,30,()=>{if(drS.ring)ring++;return false});return !ring&&!parts.length&&drS.colour===1}"))
    b.close()
# the game itself knows nothing of the scene
G=here+'/../game/';ok('the normal game is untouched',[f for f in os.listdir(G) if f.endswith(('.js','.html')) and any(w in open(G+f,encoding='utf-8').read() for w in('drOn','DRSCENES','stage.js','like carrots'))],[])
print('All good' if not bad else f'{bad} bad');sys.exit(bool(bad))
