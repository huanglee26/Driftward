"""Opens every panel on a small phone and a sideways one, and fails on faint, tiny, cut-off or off-screen text. Run: python3 tests/text_sweep.py"""
import os,sys
from playwright.sync_api import sync_playwright
SW=r"""()=>{const lum=c=>{const f=c.map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*f[0]+.7152*f[1]+.0722*f[2]},P=s=>{const m=s.match(/[\d.]+/g).map(Number);return m.length<4?[...m,1]:m};const out=new Set();
for(const e of document.querySelectorAll('body *')){if(![...e.childNodes].some(n=>n.nodeType===3&&n.data.trim()))continue;const r=e.getBoundingClientRect(),cs=getComputedStyle(e);if(!r.width||!r.height||cs.visibility==='hidden'||r.bottom<0||r.top>innerHeight)continue;if(['SCRIPT','STYLE'].includes(e.tagName))continue;
 const fs=parseFloat(cs.fontSize),t=e.textContent.trim().slice(0,26);if(fs<10.5)out.add('small '+fs+' '+t);if(e.scrollWidth>e.clientWidth+1&&cs.display!=='inline'&&cs.overflowX!=='auto'&&e.clientWidth&&!e.classList.contains('dot')&&!(e.id==='bMenu'&&document.querySelector('#menu .dot')))out.add('overflow '+e.scrollWidth+'>'+e.clientWidth+' '+t);if((r.right>innerWidth+1||r.left<-1)&&!e.closest('.twrap'))out.add('off screen '+t);
 let b=e,bg=null;while(b){const c=P(getComputedStyle(b).backgroundColor);if(c[3]>.95){bg=c;break}if(getComputedStyle(b).backgroundImage!=='none')break;b=b.parentElement}if(!bg)continue;const a=lum(P(cs.color)),q=lum(bg),k=(Math.max(a,q)+.05)/(Math.min(a,q)+.05);let op=1;for(let x=e;x;x=x.parentElement)op*=+getComputedStyle(x).opacity;const big=fs>=24||fs>=18.6&&+cs.fontWeight>=700;if(k*op<(big?3:4.5))out.add('contrast '+(k*op).toFixed(1)+' '+e.tagName+'.'+e.className+' '+t)}return[...out]}"""
with sync_playwright() as p:
    b=p.chromium.launch();bad=0
    for vw,vh in[(360,740),(892,412)]:
        c=b.new_context(viewport={'width':vw,'height':vh},device_scale_factor=2);c.route('**/fonts.g*',lambda r:r.abort());g=c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:200]));g.on('console',lambda m:er.append(m.text[:200]) if m.type=='error' and 'ERR_' not in m.text else None);g.goto('file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'..'))+'/game/index.html');g.wait_for_function("document.getElementById('loading').hidden",timeout=60000);J=g.evaluate
        J("()=>{cfg.time='day';setClass('W');G.xp=need(35);LV=level();G.lum=9000;for(const k of Object.keys(MONS).slice(0,60))G.cards[k]=1;learnSkills(true)}")
        def chk(n):
            global bad
            g.wait_for_timeout(250);r=J(SW);print(vw,n,r if r else 'ok');bad+=len(r)
        J("()=>closeSheets()");chk('game')
        for s in['mapSheet','cardSheet','heroSheet','setSheet']:
            J("s=>{closeSheets();open(s)}",s);chk(s)
            h=J("s=>{$(s).scrollTop=1e5;return $(s).scrollHeight}",s);chk(s+' bottom')
        J("()=>{G.weapons=['w_bsword','w_carbine~hSp2Bm1Ry3By1th2','w_tensuns~_WL2'];G.pack=['a_siegfried~_Hv3TF2lu1','h_pumpkin~_TD2','h_kabuto','x_lamp~_fi3','x_nazar','a_plate~oHv2Cr1'];for(const k of G.pack)grWear(k)}")
        for t in['weapon','head','body','trinket']:
            J("t=>{closeSheets();grTab=t;ltOpen=G.weapons[2];grOpen=G.pack.find(k=>grGet(k).slot===t)||'';open('gearSheet');bgPanel();document.querySelector('.grtabs').scrollIntoView()}",t);chk('gear '+t)
            for y in(500,1100,1800):J("y=>{const s=$('gearSheet');document.querySelector('.grtabs').scrollIntoView();s.scrollTop+=y}",y);chk('gear '+t+' '+str(y))
        J("()=>{for(const k of['gear sets','parts','smithy','tell lg','tell sea','tell eas','tell weu','hero info','hero train'])G.fold[k]=true;grTab='weapon';closeSheets();open('gearSheet');bgPanel();$('gearSheet').scrollTop=0}");chk('gear top');J("()=>{bgPick=new Set();bgPanel()}");chk('gear selling');J("()=>{bgPick=null;closeSheets();open('heroSheet')}");chk('hero open');J("()=>{$('heroSheet').scrollTop=1e5}");chk('hero open bottom')
        J("()=>{G.cards.wolf=6;slCard('wolf').lv=30;closeSheets();open('cardSheet');G.fold['card about']=true;slInfo(MONS.wolf)}");chk('card');J("()=>{$('cardSheet').scrollTop+=420}");chk('card feed');J("()=>{$('cardSheet').scrollTop+=500}");chk('card about');J("()=>{closeSheets();foes=[];const f=addFoe(MONS.simurgh,hero.x+30,hero.y,9,{});f.mad=true;f.hp=1;context();showTarget()}");chk('seal an Eldest');J("()=>{foes=[];context()}")
        J("()=>{window._c=G.cls;G.cls='TA';readTree();G.cards.wolf=G.cards.emberfox=1;G.team=[{k:'c',id:'wolf'},{k:'c',id:'emberfox'}];buildMates();closeSheets();tmLink(30);showTarget()}");chk('soul link');J("()=>{tmEnd();open('heroSheet');$('heroSheet').scrollTop=1e5}");chk('party');J("()=>{G.team=[];buildMates();G.cls=window._c;readTree()}")
        J("()=>{closeSheets();$('bMenu').click();$('miniF').click()}");chk('folded');J("()=>{$('bMenu').click();$('miniF').click()}")
        for t in['hair','body','clothes','hat']:J("t=>{G.look={outfit:'coat',hat:'beret'};lkOpen();lkTab=t;lkDraw()}",t);chk('look '+t);J("()=>{$('lookBox').scrollTop=1e5}");chk('look '+t+' bottom')
        J('()=>{G.look=null}')
        for t in['slots','tree']:J("t=>{closeSheets();skillTabTop=t;open('skillSheet')}",t);chk('skill '+t)
        J("()=>{const k=G.tree.W;k.push('r2','r3');G.ranks.W=1;G.subs.W='SG';changed();closeSheets();skillTabTop='tree';open('skillSheet')}");chk('tree with subclass');J("()=>{treeZoom(document.querySelector('.twrap'),.5)}");chk('tree zoomed out')
        J("()=>{pickCls='M';skillPanel()}");chk('class card');J("()=>{closeSheets();open('mapSheet');choosePlace(PLACES.find(p=>p.name==='Tokyo'))}");chk('map pick');J("()=>{closeSheets();const f=FOLK[0];talk({f})}");chk('talk');J("()=>{closeSheets();G.lum=900;talk({vil:1,id:'merchant',age:'adult',name:'Merchant',f:{id:''}})}");chk('merchant');J("()=>{$('talkSheet').scrollTop=400}");chk('merchant bottom');J("()=>{closeSheets();G.jobs=[];for(let i=0;i<60;i++){const o={vil:1,id:'guard',age:'adult',name:'Guard '+i,f:{id:''}};if(lnOffer(o)){talk(o);window.OO=o;break}}}");chk('mission');J("()=>{lnTake(OO);closeSheets();open('heroSheet');heroPanel()}");chk('missions list');J("()=>{closeSheets();skillTabTop='tree';pickCls='';open('skillSheet');[...document.querySelectorAll('#skillSheet .fh')].find(b=>/path/.test(b.textContent)).scrollIntoView();$('skillSheet').scrollTop-=60}");chk('class path');J("()=>closeSheets()")
        J("()=>{closeSheets();$('ctx').hidden=false;$('ctx').textContent='Touch';say('“The first promise in the world still holds.” HP restored, damage +20% for 2 minutes.')}");chk('toast');print('errors',er);bad+=len(er);c.close()
print('FAILED' if bad else 'All good');sys.exit(bool(bad))
