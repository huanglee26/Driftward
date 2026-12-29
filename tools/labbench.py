# the bosses of the labyrinths: who wins, how long it takes. usage: labbench.py [health] [d for details]   (the hero is played as in bossbench.py)
import sys,os,re
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..'))
from playwright.sync_api import sync_playwright
src=open(ROOT+'/tools/bossbench.py').read()
SETUP=re.search(r'SETUP=r"""(.*?)"""',src,re.S)[1]
FIGHT=r"""([k,fl,react])=>{dn=null;const s=lbSite(k);arrive(s.x,s.y+58);foes=[];lbGo(k,s,fl);for(const p of dn.posts)if(!p.boss)p.done=1;for(const j in cds)cds[j]=0;for(const j in hail)hail[j]=0;for(const j of['ward','wardT','haste','mightT','focus','edge','regenT','lifeT','lgGuard','flash'])hero[j]=0;refill();const X=dn.goal.x,Y=dn.goal.y;hero.x=X;hero.y=Y+60;for(const o of mates){o.x=X;o.y=Y+60;o.wind=o.dash=o.leap=o.volley=null}cam.x=X;cam.y=Y+30;slow();let f=lbBoss();if(!f)return null;f.mad=true;let t=0,seen=-1,skip=false,low=1;const back=faint;let died=false;const seenZ=new Map();
 while(f.hp>0&&t<240&&dn){tmL={o:{x:hero.x,y:hero.y,m:f.m},t:9,cd:{}};{const w0=f.wind;if(w0>0&&!(seen>0))skip=random()>=react;seen=w0;const Z=zones,bad=[];for(const z of zones){if(!seenZ.has(z))seenZ.set(z,random()>=react);if(!seenZ.get(z))bad.push(z)}zones=bad;if(skip)f.wind=0;const n0=zones;tmBrain(1/30);if(skip)f.wind=w0;if(zones===n0)zones=Z}tmL=null;aim.x=tmGoal.x;aim.y=tmGoal.y;step(1/30);if((t*30|0)%6===0)slow();{const q=lbBoss();if(q)f=q}aim.x=aim.y=0;t+=1/30;low=min(low,G.hp/maxHp());if(dn&&hypot(f.x-hero.x,f.y-hero.y)>200){f.x=hero.x+50;f.y=hero.y}f.mad=true}
 const won=f.hp<=0?1:0;window.D=[f.hp,f.mhp,G.hp,maxHp(),G.main,hero.act&&hero.act.n,f.x-hero.x|0,f.y-hero.y|0,foes.length,G.st,G.cls,dn&&dn.fl,foes.includes(f),f.gone,time];const r=[+t.toFixed(0),won,+low.toFixed(2),+(1-max(0,f.hp)/f.mhp).toFixed(2)];dn=null;foes=[];return r}"""
DBG=len(sys.argv)>2
HP=sys.argv[1] if len(sys.argv)>1 else ''
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':390,'height':700});er=[];g.on('pageerror',lambda e:er.append(str(e)[:300]));g.route('**/fonts.g*',lambda r:r.abort())
    g.goto('file://'+ROOT+'/game/index.html#steady');g.wait_for_function("document.getElementById('loading').hidden",timeout=60000)
    g.evaluate("(h)=>{cancelAnimationFrame(raf);cfg.time='day';setClass('W');closeSheets();G.op=0;if(h)LBHP=+h}",HP)
    for kind in ['mid','full']:
        for fl in [10,30,50,70,90,100]:
            lv=round(50+(fl-1)*60/99);out=[]
            for k in ['sea','med','weu']:
                for _ in range(3):
                    g.evaluate(SETUP,[kind,lv]);r=g.evaluate(FIGHT,[k,fl,.6]);out.append(r);print(g.evaluate('D')) if DBG else 0
            print(kind,'floor',fl,'Lv',lv,'won',sum(r[1] for r in out),'/',len(out),'time',sorted(r[0] for r in out),'low',[r[2] for r in out],'dealt',[r[3] for r in out],flush=True)
    print(er[:3]);b.close()
