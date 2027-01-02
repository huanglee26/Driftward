# the first levels, as a new player meets them: roaming the wild by day and night, and the fights of the stories.
# usage: earlybench.py GAMEDIR roam|tales levels classes N [minutes] [js to run first]
# in the js to run first: dyOn=false (difficulty stands still), window.SEE=.9 (part of the blows he sees coming), window.PAR=.6 (part of them he parries)
# the hero buys nothing: a plain weapon and clothes that fit the level, half of the tree, dodges 60% of the blows, rests when hurt
import sys,os,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from runbench import frozen  # the level stands still, EXP is counted apart in XPS
from playwright.sync_api import sync_playwright
D,MODE,LV,CL,N=sys.argv[1],sys.argv[2],[int(x) for x in sys.argv[3].split(',')],sys.argv[4].split(','),int(sys.argv[5]);MIN=float(sys.argv[6]) if len(sys.argv)>6 else 4;PRE=sys.argv[7] if len(sys.argv)>7 else ''
SETUP=r"""([cls,lv,team])=>{G.toil=[0,0];G.cards={};G.mon={};G.known={};G.forks={};G.cls=cls;G.tree={[cls]:[]};G.subs={};G.ranks={[cls]:1};G.xp=lv>1?need(lv-1):0;LV=level();G.pts={};G.gear={};G.pack=[];G.skills=[[],[],[],[]].map(()=>['','','','']);G.got={};G.items={};G.tales={};if(typeof dyOn!=='undefined')G.form=0;G.team=team.map(id=>({k:'f',id}));readTree();
 const total=treePts();for(let i=0;i<200;i++){const all=treeNodes(cls,''),l=all.filter(n=>canBuy(n,all,ownNodes()));if(!l.length||spentPts()>=total*.5)break;l.sort((a,b)=>a.cost-b.cost);buyNode(l[i%l.length].id)}autoPts();
 const arms=CLASSES[cls].arms,l=Object.values(WEAP).filter(w=>arms.includes(w.type)&&w.rar<=(lv<5?0:lv<12?1:2)&&!w.set&&!w.reg).sort((x,y)=>x.atk+x.mag-y.atk-y.mag),w=lv<5?l[0]:l.at(-1);G.weapons=[w.id];G.main=w.id;G.side='';for(const id of lv<4?[]:lv<10?['a_leather','h_cap']:['a_chain','h_iron','x_band'])G.pack.push(id);for(const id of G.pack)grWear(id);grSet();buildMates();learnSkills(true);changed();
 const own=Object.values(SKILLS).filter(s=>inClass(s.id)&&known(s)&&!s.link).sort((a,b)=>b.pow-a.pow),u=own.filter(s=>s.ult),n=own.filter(s=>!s.ult);G.skills=[[n[0],n[3]],[n[1],n[4]],[n[2],n[5]],[u[0]]].map(c=>[0,1,2,3].map(j=>c[j]?.id||''));fixSlots();showWeapon();refill();return[w.name,maxHp(),G.skills.flat().filter(Boolean).length]}"""
PLAY=r"""window.PLAY=(goal,secs,until)=>{let t=0,falls=0,kills=0,low=1,rest=0,fightT=0,ang=random()*TAU,HZ=zoneOf(X0,Y0),seen=new Map(),w0=G.wins,x0=window.XPS||0,big='';while(t<secs){
  let near=null,bd=170;const mad=foes.filter(f=>f.mad&&f.hp>0&&!f.gone);if(mad.length)fightT+=1/30;
  if(!mad.length&&G.hp<maxHp()*.55){rest+=1/30;aim.x=aim.y=0}else{
   if(!mad.length&&!goal)for(const f of foes)if(f.hp>0&&!f.gone&&f.mode!==2&&f.lv<=LV+4&&f.m.tier<=(LV<12?2:3)){const d=hypot(f.x-hero.x,f.y-hero.y);if(d<bd){bd=d;near=f}}
   if(!mad.length){ang+=(random()-.5)*.1;if(!goal&&hypot(hero.x-X0,hero.y-Y0)>260)ang=atan2(Y0-hero.y,X0-hero.x);if(blocked(hero.x+cos(ang)*14,hero.y+sin(ang)*14,6))ang+=1.3}
   const T=near||(goal?{x:goal.x,y:goal.y}:{x:hero.x+cos(ang)*90,y:hero.y+sin(ang)*90});if(near&&bd<46)near.mad=true;
   /* a blow is seen coming six times in ten */
   const hid=[];for(const f of mad){if(!(f.wind>0)){seen.delete(f);continue}if(!seen.has(f))seen.set(f,random()<(window.SEE??.6));if(!seen.get(f)){hid.push([f,f.wind]);f.wind=0}}
   tmL={o:{x:T.x,y:T.y,m:MONS.wolf},t:9,cd:{}};tmBrain(1/30);tmL=null;if(window.PAR)for(const f of mad)if(f.air>0&&f.lunge&&hypot(f.x-hero.x,f.y-hero.y)<44&&f.parN!==f.wmax+f.cd){f.parN=f.wmax+f.cd;if(random()<window.PAR){hero.act=null;act('parry')}}for(const[f,q]of hid)f.wind=q;aim.x=tmGoal.x;aim.y=tmGoal.y}
  const hp=G.hp;let fell=false;step(1/30);aim.x=aim.y=0;t+=1/30;if((tick+=1/30)>.2){tick=0;slow()}low=min(low,G.hp/maxHp());if(window.FELL){falls++;window.FELL=0;if(until)return{t,falls,low};hero.x=X0;hero.y=Y0;clearLife();buildMates()}if(until&&until())return{t,falls,low}}
  return{t,falls,low,kills:G.wins-w0,xp:(window.XPS||0)-x0,rest,fightT}}"""
T=frozen(D);q=open(T+'/rpg.js').read();a='const faint=()=>{if(arFaint()||mkRing())return;';assert q.count(a)==1;open(T+'/rpg.js','w').write(q.replace(a,a+'window.FELL=1;'))
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':360,'height':640});er=[];g.on('pageerror',lambda e:er.append(str(e)));g.goto(f'file://{T}/index.html');g.wait_for_function("document.getElementById('loading').hidden",timeout=60000)
    g.evaluate("()=>{"+PLAY+";cancelAnimationFrame(raf);closeSheets();cfg.weather=false;"+PRE+"}")
    ZONE=os.environ.get('ZONE','rural')   # rural: the fields round a town, where everybody begins; open: farther out; wild
    # another place every time, open ground, in the zone asked for
    SPOT="""zone=>{for(let i=0;i<20000;i++){const t=PLACES[floor(random()*PLACES.length)];settle(t);const a=random()*TAU,d=t.rad+(zone==='rural'?130:zone==='open'?620:1500),x=t.x+cos(a)*d,y=t.y+sin(a)*d;if(abs(latOf(y))>58||height(x,y)<cfg.sea+.05||zoneOf(x,y)!==zone)continue;let k=0;for(let q=0;q<6.3;q+=.4)for(const r of[40,110])k+=blocked(x+cos(q)*r,y+sin(q)*r,8)?1:0;if(k<5){window.X0=x;window.Y0=y;arrive(x,y);return[t.name,zone]}}}"""
    g.evaluate(SPOT,ZONE)
    for cl in CL:
        for lv in LV:
            if MODE=='roam':
                for tm in([[]] if os.environ.get('SOLO') else ([],['brom'])):
                    for t in('day','night'):
                        R=[]
                        for i in range(N):
                            info=g.evaluate(SETUP,[cl,lv,tm]);g.evaluate(SPOT,ZONE);R.append(g.evaluate("([t,m])=>{cfg.time=t;clearLife();arrive(X0,Y0);stock();buildMates();refill();window.FELL=0;const w0=xpStep(LV);const r=PLAY(null,m*60);r.lv=r.xp/w0;r.form=G.form||0;return r}",[t,MIN]))
                        a=lambda k:sum(r[k] for r in R)/N
                        print(f"{ZONE:5s} {cl} Lv {lv:2d} {t:5s} {'with Brom' if tm else 'alone    '} | falls per 10 min {a('falls')*10/MIN:4.1f} | kills a min {a('kills')/MIN:4.1f} | min per level {MIN/max(1e-9,a('lv')):5.1f} | resting {a('rest')/MIN/60*100:3.0f}% fighting {a('fightT')/MIN/60*100:3.0f}% | form {a('form'):+.2f} | {info}",flush=True)
            else:
                ids=g.evaluate("()=>FOLK.map(f=>f.id)")
                for c in(0,1,2):
                    W=[];T=[]
                    for id in ids:
                        k=g.evaluate("([i,c])=>TL[i].ch[c].task.k",[id,c])
                        if k not in('lair','hold'):continue
                        for i in range(N):
                            g.evaluate(SETUP,[cl,lv,[]]);r=g.evaluate("""([id,c])=>{cfg.time='day';clearLife();const t=nearTown(X0,Y0,99999).t;G.tales={[id]:{c,s:1,n:0,f:'',t:t.i}};const s=tlSpot(id,c);place(s.x,s.y+6);foes=[];folk=[];refill();window.FELL=0;tlRest=0;return PLAY(s,240,()=>G.tales[id].s===2)}""",[id,c]);W.append(r['falls']==0 and r['t']<239);T.append(r['t'])
                    if W:print(f"{cl} Lv {lv:2d} chapter {c+1} | won {100*sum(W)/len(W):3.0f}% of {len(W)} | {sorted(T)[len(T)//2]:.0f} s",flush=True)
    print(er[:3])
