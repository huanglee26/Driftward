"""What each gun deals in a second on one monster: tapping as fast as it goes, and holding each shot to the full. Run: python3 tools/gunbench.py [distance]"""
import sys,os
from playwright.sync_api import sync_playwright
D=int(sys.argv[1]) if len(sys.argv)>1 else 60
JS="""([id,mode,D,fps])=>{G.main=id;showWeapon();G.st=1e3;const W=curW(),X1=hero.x,Y1=hero.y;foes=[];const f=addFoe(MONS.wolf,X1+D,Y1,LV,{shiny:false});f.hp=f.mhp=1e9;foes=[f];lockT=null;hero.act=hero.draw=hero.shot=hero.buf=null;atkHeld=false;wpQ=[];bolts=[];wpAmmo[id]=gunOf(W).mag;wpLoad=null;hero.cAt=-9;const kind=wpHoldOf(W),full=kind==='auto'?0:WPHOLD[kind].full+.22;let n=0,wait=0;const T=70;
 for(let i=0;i<T*fps;i++){f.x=X1+D;f.y=Y1;f.vx=f.vy=f.kx=f.ky=0;f.cd=99;f.wind=0;f.ail={};f.sh=0;f.broke=0;f.hp=max(f.hp,5e8);G.st=1e3;hero.x=X1;hero.y=Y1;hero.vx=hero.vy=0;
  if(mode==='tap'){if(!hero.act)act('strike')}else if(kind==='auto'){if(i===0)wpDown()}else if(!hero.draw){if(!hero.act&&!wpQ.length)wpDown()}else if(hero.draw.t>=full)wpUp();step(1/fps)}wpUp(true);const d=(1e9-f.hp)/T;hero.x=X1;hero.y=Y1;return[W.name,kind,Math.round(d)]}"""
if __name__=='__main__':
    with sync_playwright() as p:
        g=p.chromium.launch().new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:300]));g.goto('file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'..','game','index.html'))+'#steady');g.wait_for_function("document.getElementById('loading').hidden",timeout=60000)
        g.evaluate("()=>{cancelAnimationFrame(raf);setClass('GU');closeSheets();cfg.time='day';G.xp=need(20);LV=level();const M0=Math.random;let s=1;arrive(xOf(20),yOf(22));let q=null;for(let i=0;i<3000&&!q;i++){const x=xOf(15+Math.random()*10),y=yOf(20+Math.random()*6);let k=1;for(let a=0;a<6.3;a+=.4)for(const r of[0,30,60,90,130])if(blocked(x+Math.cos(a)*r,y+Math.sin(a)*r,8))k=0;if(k)q=[x,y]}arrive(...q);folk=[];wfAll=[];fnAll=[]}")
        print('%-28s %-7s %6s %6s %6s   30fps'%('gun','hold','tap/s','hold/s','ratio'))
        for id in sys.argv[2].split(",") if len(sys.argv)>2 else g.evaluate("Object.keys(WGUN)"):
            a=g.evaluate(JS,[id,'tap',D,60]);b=g.evaluate(JS,[id,'hold',D,60]);c=g.evaluate(JS,[id,'hold',D,30]);print('%-28s %-7s %6d %6d %6.2f   %.2f'%(a[0],a[1],a[2],b[2],b[2]/max(1,a[2]),c[2]/max(1,a[2])),flush=True)
        print(er[:3])
