# how hard the trap rooms are. usage: roombench.py GAMEDIR N levels kinds dodge   (the hero is played as in bossbench.py)
import sys,re,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from runbench import frozen  # a level gained in the middle would fill HP; LIVE=1 allows it
from playwright.sync_api import sync_playwright
D,N,LV,KI,RE=sys.argv[1],int(sys.argv[2]),[int(x) for x in sys.argv[3].split(',')],sys.argv[4].split(','),float(sys.argv[5])
SETUP=re.search(r'SETUP=r"""(.*?)"""',open(os.path.join(os.path.dirname(__file__),'bossbench.py')).read(),re.S)[1]
ROOM=r"""([n,react])=>{const out=[];for(let q=0;q<n;q++){for(const k in cds)cds[k]=0;for(const k in hail)hail[k]=0;for(const k of['ward','wardT','haste','mightT','focus','edge','regenT','lifeT','lgGuard','flash'])hero[k]=0;hero.act=hero.dash=hero.leap=hero.next=hero.buf=null;refill();const ths=['cave','barrow','crypt','sand','ice','ember','green'],th=ths[q%7];dn={th,b:0,kind:'cave',name:'',seed:q*31+7,fl:1,of:2,back:[hero.x,hero.y]};lrStart();dnFloor();foes=[];zones=[];shots=[];pwPatch=[];tpPals=[];dn.posts=[];dn.haz=[];dn.gifts=[];const L0=dn.law;dn.law='';const r=dn.rooms.slice(1,-1).sort((a,b)=>b.w*b.h-a.w*a.h)[0]||dn.rooms[0],[x,y]=dnXY(r.cx,r.cy),c={x,y,dn:1,key:'d',kind:'arms',bait:1,room:r};dn.chests=chests=[c];hero.x=x;hero.y=y+10;for(const o of mates){o.x=x;o.y=y;o.wind=o.dash=o.leap=o.volley=null}hdSpring(c);const xp=G.xp,D0=dn;let t=0,low=1,taken=0,last=G.hp,wave=0;const of=dn.seal.of,sk=new Map();
 while(dn===D0&&dn.seal&&t<400){tmL={o:{x:hero.x,y:hero.y,m:MONS.wolf},t:9,cd:{}};const Z=zones,see=z=>{if(!sk.has(z))sk.set(z,random()<react);return sk.get(z)};zones=Z.filter(see);const n0=zones,W=foes.map(f=>f.wind);for(const f of foes)if(f.wind>0&&!see(f.wmax+'|'+floor(f.ph)))f.wind=0;tmBrain(1/30);foes.forEach((f,i)=>{if(W[i]!==undefined)f.wind=W[i]});if(zones===n0)zones=Z;tmL=null;aim.x=tmGoal.x;aim.y=tmGoal.y;step(1/30);aim.x=aim.y=0;t+=1/30;if(dn!==D0)break;if(G.hp<last)taken+=last-G.hp;last=G.hp;low=min(low,G.hp/maxHp());wave=max(wave,dn.seal?.wave||0)}
 const won=dn===D0&&!dn.seal;out.push([won?1:0,+t.toFixed(0),+low.toFixed(2),+(taken/maxHp()).toFixed(2),wave,of]);G.xp=xp;LV=level();if(dn)dnLeave();foes=[]}return out}"""
with sync_playwright() as p:
    g=p.chromium.launch().new_page(viewport={'width':360,'height':640});er=[];g.on('pageerror',lambda e:er.append(str(e)));g.goto(f'file://{D if os.environ.get("LIVE") else frozen(D)}/index.html#steady');g.wait_for_function("document.getElementById('loading').hidden",timeout=60000);g.evaluate("()=>{cancelAnimationFrame(raf);cfg.time='day';"+(sys.argv[6] if len(sys.argv)>6 else '')+"}")
    for lv in LV:
        for k in KI:
            g.evaluate(SETUP,[k,lv]);r=g.evaluate(ROOM,[N,RE]);w=[x for x in r if x[0]];m=lambda i,l:sorted(x[i] for x in l)[len(l)//2] if l else 0
            print(f'Lv {lv} {k}: won {100*len(w)//len(r)}%, {m(1,w)} s, lowest HP {round(100*m(2,w))}%, HP lost {m(3,r)} bars, waves reached {m(4,r)} of {r[0][5]}',er[:2],flush=True)
