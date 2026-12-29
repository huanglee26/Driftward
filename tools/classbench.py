# how every class does against ordinary and big monsters. usage: classbench.py GAMEDIR N levels dodge [classes] [monster ids or 'bosses']
import sys
from playwright.sync_api import sync_playwright
import os
SRC=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'bossbench.py')).read();NS={'sys':type('S',(),{'argv':['','x','1','x']})}
exec(SRC[SRC.index('SETUP='):SRC.index('with sync_playwright()')],NS);SETUP=NS['SETUP'].replace("kind==='full'?'TA':'W'","window.CLS").replace("w=ltRoll(pick(2,3).id,2,R,2)","w=ltRoll((pick(2,3)||pick(1,4)||pick(0,5)||pick(0,5,1)).id,2,R,2)");FIGHT=NS['FIGHT']
D,N=sys.argv[1],int(sys.argv[2]);LV=[int(x) for x in sys.argv[3].split(',')];RE=float(sys.argv[4]);ONLY=sys.argv[5].split(',') if len(sys.argv)>5 else 0;IDS=sys.argv[6].split(',') if len(sys.argv)>6 else ['wolf','tikbalang','manticore']
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':360,'height':640});er=[];g.on('pageerror',lambda e:er.append(str(e)));g.goto(f'file://{D}/index.html#steady');g.wait_for_function("document.getElementById('loading').hidden",timeout=60000)
    g.evaluate("()=>{window.GAP=0;cancelAnimationFrame(raf);cfg.time='day';let s=null;for(let i=0;i<4000&&!s;i++){const x=xOf(15+Math.random()*10),y=yOf(20+Math.random()*6);let k=1;for(let a=0;a<6.3;a+=.3)for(const r of[0,40,80,130,180,240])if(blocked(x+Math.cos(a)*r,y+Math.sin(a)*r,8))k=0;if(k)s=[x,y]}window.X0=s[0];window.Y0=s[1];arrive(...s)}")
    ids=IDS if IDS!=['bosses'] else g.evaluate('()=>MON.filter(isBoss).map(m=>m.id).slice(0,3)');print('class '+' '.join(f'Lv{l}:won/time/lost' for l in LV))
    for c in g.evaluate("()=>CKEYS"):
        if ONLY and ONLY!=[''] and c not in ONLY:continue
        o=[]
        for lv in LV:
            g.evaluate("c=>{window.CLS=c}",c);n=g.evaluate(SETUP,['mid',lv]);a=[f for i in ids for f in g.evaluate(FIGHT,[i,lv,N,RE])];w=sorted(f[0] for f in a if f[1]) or [0]
            o.append('%3d%% %5.1fs %.2f (%d skills)'%(100*len([f for f in a if f[1]])/len(a),w[len(w)//2],sum(f[4] for f in a)/len(a),n['skills']))
        print(c.ljust(3),' | '.join(o),flush=True)
    print(er[:3])
