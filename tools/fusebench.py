# the same hero against every boss with plain, full and evolved, or joined skills. usage: fusebench.py GAMEDIR N levels dodge [classes] [js to run first]
import sys,re,os
from playwright.sync_api import sync_playwright
D,N,LV,RE=sys.argv[1],int(sys.argv[2]),[int(x) for x in sys.argv[3].split(',')],float(sys.argv[4]);CL=(sys.argv[5] if len(sys.argv)>5 else 'W').split(',')
S=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'bossbench.py')).read();SETUP,FIGHT=[re.search(k+r'=r"""(.*?)"""',S,re.S)[1] for k in('SETUP','FIGHT')]
SETUP=SETUP.replace("kind==='full'?'TA':'W'","window.CLS").replace("w=ltRoll(pick(2,3).id,2,R,2)","w=ltRoll((pick(2,3)||pick(1,4)||pick(0,5)||pick(0,5,1)).id,2,R,2)")
MODE=r"""mode=>{G.prof={};G.evo={};G.fused=[];G.spent={};mgClean();const all=G.skills.map(c=>c.slice());if(mode==='plain')return all.flat().filter(Boolean).length+' skills';for(const id of all.flat().filter(Boolean)){G.prof[id]=mgNeed(SKILLS[id]);G.evo[id]=0}mgFresh();if(mode==='evolved')return'';
 /* strong with strong: the way a player would choose */const own=Object.values(SKILLS).filter(s=>inClass(s.id)&&known(s)&&!s.link&&!s.fz&&!mgSup(s)).sort((a,b)=>b.pow-a.pow),n=own.filter(s=>!s.ult),u=own.filter(s=>s.ult),out=[];G.mats.dust=9999;G.lum=1e7;for(const s of own){G.prof[s.id]=mgNeed(s);if(mode==='best')G.evo[s.id]=1}mgFresh();for(const[l,m]of[[n,3],[u,1]])for(let i=0;i<m&&l[2*i+1];i++){const q=mgFuse(l[2*i],l[2*i+1]);if(q){out.push(q);if(mode==='best'){G.prof[q.id]=mgNeed(q);G.evo[q.id]=0}}}mgFresh();const f=out.filter(s=>!s.ult),z=out.filter(s=>s.ult),rest=own.filter(s=>known(s)),rn=rest.filter(s=>!s.ult),ru=rest.filter(s=>s.ult);G.skills=[[f[0],rn[0],rn[3]],[f[1],rn[1],rn[4]],[f[2],rn[2],SKILLS.heal],[z[0],ru[0]]].map(c=>[0,1,2,3].map(j=>c[j]?.id||''));fixSlots();skillButtons();return out.map(s=>s.name+' '+s.pow.toFixed(1)).join(', ')}"""
with sync_playwright() as p:
    g=p.chromium.launch().new_page(viewport={'width':360,'height':640});er=[];g.on('pageerror',lambda e:er.append(str(e)));g.goto(f'file://{D}/index.html#steady');g.wait_for_function("document.getElementById('loading').hidden",timeout=60000)
    g.evaluate("()=>{window.GAP=0;cancelAnimationFrame(raf);cfg.time='day';"+(sys.argv[6] if len(sys.argv)>6 else '')+";let s=null;for(let i=0;i<4000&&!s;i++){const x=xOf(15+Math.random()*10),y=yOf(20+Math.random()*6);let k=1;for(let a=0;a<6.3;a+=.3)for(const r of[0,40,80,130,180,240])if(blocked(x+Math.cos(a)*r,y+Math.sin(a)*r,8))k=0;if(k)s=[x,y]}window.X0=s[0];window.Y0=s[1];arrive(...s)}")
    ids=g.evaluate("()=>MON.filter(isBoss).map(m=>m.id)")
    for c in CL:
        for lv in LV:
            for m in('plain','evolved','joined','best'):
                g.evaluate("c=>{window.CLS=c;G.fused=[];G.spent={};G.prof={};G.evo={};mgClean()}",c);g.evaluate(SETUP,['mid',lv]);t=g.evaluate(MODE,m);a=[f for i in ids for f in g.evaluate(FIGHT,[i,lv,N,RE])];w=sorted(f[0] for f in a if f[1]) or [0]
                print(f'{c} Lv {lv} {m:8}: won {100*sum(f[1] for f in a)//len(a)}%, {w[len(w)//2]:.0f} s, lost {sum(f[4] for f in a)/len(a):.2f} bars  {t}',er[:2],flush=True)
