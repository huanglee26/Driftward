# how long bosses last. usage: bossbench.py GAMEDIR N out.json levels dodges kinds [level gap] ['#done': every skill full and evolved]
import sys,json
from playwright.sync_api import sync_playwright
D,N,OUT=sys.argv[1],int(sys.argv[2]),sys.argv[3]
SETUP=r"""([kind,lv])=>{const cls=kind==='full'?'TA':'W';G.toil=[0,0];G.team=[];mates=[];G.cards={};G.mon={};G.known={};G.forks={};G.cls=cls;G.tree={[cls]:[]};G.subs={};G.ranks={[cls]:lv>=60?3:lv>=30?2:1};G.xp=need(lv)-1;LV=level();G.pts={};G.gear={};G.pack=[];G.skills=[[],[],[],[]].map(()=>['','','','']);G.got={};
 for(const k of['seen'])for(let i=0;i<(kind==='new'?3:kind==='mid'?15:60);i++)G[k]['b'+i]=1;readTree();
 /* tree: none, half of the points, all */
 const cap=kind==='new'?0:kind==='mid'?.5:1,total=treePts();for(let i=0;i<400;i++){const all=treeNodes(cls,''),l=all.filter(n=>canBuy(n,all,ownNodes()));if(!l.length||spentPts()>=total*cap)break;l.sort((a,b)=>a.cost-b.cost);buyNode(l[i%l.length].id)}
 autoPts();const arms=CLASSES[cls].arms;let r=11;const R=()=>(r=(r*16807)%2147483647)/2147483647;
 const pick=(a,b,set)=>Object.values(WEAP).filter(w=>arms.includes(w.type)&&w.rar>=a&&w.rar<=b&&!!w.set===!!set).sort((x,y)=>y.atk+y.mag-x.atk-x.mag)[0];
 let w;if(kind==='new')w=pick(0,1).id;else if(kind==='mid')w=ltRoll(pick(2,3).id,2,R,2);else w=ltRoll(Object.values(WEAP).filter(x=>x.reg==='ame'&&arms.includes(x.type)).sort((x,y)=>y.atk-x.atk)[0].id,3,R,5);
 if(!ltGet(w))w=pick(0,3).id;G.weapons=[w];G.main=w;G.side='';
 const S=(slot,f)=>Object.values(GEAR).filter(x=>x.slot===slot&&f(x))[0]?.id;
 if(kind==='mid'){for(const id of['a_plate','h_plate','x_bracer'])G.pack.push(grRoll(id,1,R,2))}
 if(kind==='full'){for(const s of['head','body','trinket'])G.pack.push(grRoll(S(s,x=>x.reg==='ame'),3,R,5));G.pack.push('x_whistle')}
 for(const id of G.pack)if(grGet(id))grWear(id);grSet();
 const T=kind==='mid'?['kelpie']:kind==='full'?['wolf','kelpie','tikbalang','emberfox','manticore']:[];for(const id of T){G.cards[id]=1;const n=evStages(MONS[id]);G.mon[id]={lv,xp:0,rank:kind==='full'?6:0,ate:0,st:kind==='full'?n:1,sp:[]}}G.team=T.map(id=>({k:'c',id}));buildMates();learnSkills(true);changed();
 /* the class's own skills first */const own=Object.values(SKILLS).filter(s=>inClass(s.id)&&known(s)&&!s.link).sort((a,b)=>b.pow-a.pow),u=own.filter(s=>s.ult),n=own.filter(s=>!s.ult);G.skills=[[n[0],n[3],n[6]],[n[1],n[4],n[7]],[n[2],n[5],SKILLS.heal],[u[0],u[1]]].map(c=>[0,1,2,3].map(j=>c[j]?.id||''));fixSlots();if(window.DONE&&typeof mgNeed==='function'){G.prof={};G.evo={};for(const id of G.skills.flat().filter(Boolean)){G.prof[id]=mgNeed(SKILLS[id]);G.evo[id]=0}mgFresh()}showWeapon();refill();
 return{w:curW().name,atk:curW().atk,hp:maxHp(),gear:Object.values(G.gear).filter(Boolean).length,mates:mates.length,nodes:ownNodes().length,skills:G.skills.flat().filter(Boolean).length}}"""
FIGHT=r"""([id,lv,n,react])=>{const out=[];let seen=-1,skip=false,atk=0,hits=0;const seenZ=new Map();for(let q=0;q<n;q++){for(const k in cds)cds[k]=0;for(const k in hail)hail[k]=0;for(const k of['ward','wardT','haste','mightT','focus','edge','regenT','lifeT','lgGuard','flash'])hero[k]=0;hero.x=X0;hero.y=Y0;hero.vx=hero.vy=hero.kx=hero.ky=0;hero.act=hero.dash=hero.leap=hero.next=hero.buf=null;refill();foes=[];bolts=[];shots=[];zones=[];pz=[];tmZ=[];fx.length=0;for(const o of mates){o.x=X0;o.y=Y0;o.wind=o.dash=o.leap=o.volley=null;o.cd=1;o.skcd=2}
 const xp=G.xp,mon=JSON.stringify(G.mon),f=addFoe(MONS[id],hero.x+70,hero.y,lv+(+(window.GAP||0)),{shiny:false});f.mad=true;let t=0,low=1,brk=0,died=false,taken=0,last=G.hp;const flags=document.querySelectorAll.length;while(f.hp>0&&t<300){tmL={o:{x:hero.x,y:hero.y,m:MONS[id]},t:9,cd:{}};{const w0=f.wind;if(w0>0&&!(seen>0)){atk++;skip=random()>=react}seen=w0;const Z=zones,bad=[];for(const z of zones){if(!seenZ.has(z))seenZ.set(z,random()>=react);if(!seenZ.get(z))bad.push(z)}zones=bad;if(skip)f.wind=0;const n0=zones;tmBrain(1/30);if(skip)f.wind=w0;if(zones===n0)zones=Z}tmL=null;aim.x=tmGoal.x;aim.y=tmGoal.y;const hx=hero.x;step(1/30);aim.x=aim.y=0;t+=1/30;if(f.broke>0)brk+=1/30;if(G.hp<last){taken+=last-G.hp;hits++}last=G.hp;low=min(low,G.hp/maxHp());if(!foes.includes(f)&&f.hp>0){died=true;break}if(hypot(f.x-hero.x,f.y-hero.y)>220){f.x=hero.x+60;f.y=hero.y}f.mad=true}
 out.push([+t.toFixed(1),f.hp<=0?1:0,+low.toFixed(2),+(brk/t).toFixed(2),+(taken/maxHp()).toFixed(2),+(1-max(0,f.hp)/f.mhp).toFixed(2),atk,hits]);atk=hits=0;G.xp=xp;LV=level();G.mon=JSON.parse(mon)}foes=[];return out}"""
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':360,'height':640});er=[];g.on('pageerror',lambda e:er.append(str(e)));g.goto(f'file://{D}/index.html'+(sys.argv[8] if len(sys.argv)>8 else '#steady'));g.wait_for_function("document.getElementById('loading').hidden",timeout=60000)
    print(g.evaluate("()=>{cancelAnimationFrame(raf);save=()=>0}") if False else g.evaluate("()=>{window.DONE=location.hash==='#done';window.GAP=%s;cancelAnimationFrame(raf);cfg.time='day';let s=null;for(let i=0;i<4000&&!s;i++){const x=xOf(15+Math.random()*10),y=yOf(20+Math.random()*6);let k=1;for(let a=0;a<6.3;a+=.3)for(const r of[0,40,80,130,180,240])if(blocked(x+Math.cos(a)*r,y+Math.sin(a)*r,8))k=0;if(k)s=[x,y]}window.X0=s[0];window.Y0=s[1];arrive(...s);return s.map(Math.round)}"%(sys.argv[7] if len(sys.argv)>7 else 0)))
    ids=g.evaluate("()=>MON.filter(isBoss).map(m=>[m.id,m.name,m.tier])");R={}
    LV=[int(x) for x in sys.argv[4].split(',')];RE=[float(x) for x in sys.argv[5].split(',')];KI=sys.argv[6].split(',')
    for lv in LV:
        for kind in KI:
            info=g.evaluate(SETUP,[kind,lv]);print(lv,kind,json.dumps(info)[:260],flush=True)
            for re_ in RE:
                for i,n,t in ids:R[f'{lv}|{kind}|{re_}|{i}']=g.evaluate(FIGHT,[i,lv,N,re_])
                a=[f for i,n,t in ids for f in R[f'{lv}|{kind}|{re_}|{i}']];w=[f for f in a if f[1]];T=sorted(f[0] for f in w) or [0];md=lambda k:sorted(f[k] for f in a)[len(a)//2]
                print('   dodges %d%% | won %d%% | time %s (fast %s, slow %s) | lowest HP %d%% | broken %d%% | HP lost %.2f bars | attacks %d hits %d | per hit %.1f%%'%(re_*100,100*len(w)/len(a),T[len(T)//2],T[len(T)//10],T[len(T)*9//10],100*md(2),100*sum(f[3] for f in a)/len(a),md(4),md(6),md(7),100*sum(f[4] for f in a)/max(1,sum(f[7] for f in a))),flush=True)
            json.dump({'R':R,'ids':ids},open(OUT,'w'))
    print(er[:3])
