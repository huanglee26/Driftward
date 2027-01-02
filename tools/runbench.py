# plays whole dungeons, from the stairs to the ruler. usage: runbench.py GAMEDIR N levels kinds dodge [js to run first]
# the hero's level stands still during a run (a level fills HP); the XP is counted apart, as levels it would have given. LIVE=1 lets it rise
# the hero is set up and fights as in bossbench.py, walks from room to room, casts Heal and rests between fights, and leaves trap rooms alone
import sys,re,os,json,shutil,tempfile
from playwright.sync_api import sync_playwright
if __name__=="__main__":D,N,LV,KI,RE=sys.argv[1],int(sys.argv[2]),[int(x) for x in sys.argv[3].split(',')],sys.argv[4].split(','),float(sys.argv[5])
SETUP=re.search(r'SETUP=r"""(.*?)"""',open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'bossbench.py')).read(),re.S)[1]
def frozen(D):
    T=tempfile.mkdtemp()+'/game';shutil.copytree(D,T);s=open(T+'/rpg.js').read();a='G.xp+=round(xp*xpEarly()*ntPerk()*(1+M(\'xp\'))*svXp()*(rankWaits()?.5:1));';assert s.count(a)==1
    open(T+'/rpg.js','w').write(s.replace(a,'if(window.LIVE)'+a+'else window.XPS=(window.XPS||0)+round(xp*xpEarly()*ntPerk()*(1+M(\'xp\')));'));return T
RUN=r"""([q,react])=>{for(const k in cds)cds[k]=0;for(const k in hail)hail[k]=0;for(const k of['ward','wardT','haste','mightT','focus','edge','regenT','lifeT','lgGuard','flash'])hero[k]=0;hero.act=hero.dash=hero.leap=hero.next=hero.buf=null;G.mats={};G.items={antidote:2};refill();
 const sim=Date.now(),kinds=['cave','barrow','crypt','cave','ruin'];foes=[];dnEnter({x:hero.x,y:hero.y,kind:kinds[q%5],v:q,b:q%8,name:''});window.XPS=0;const D0=dn,R={law:dn.law,th:dn.th,of:dn.of,won:0,t:0,taken:0,trap:0,low:1,kills:0,fl:1,boss:0,bossTaken:0,warp:0,rest:0,why:'',heals:0},lum0=G.lum,xp0=G.xp,op0=G.opened,w0=G.wins;let last=G.hp,sk=new Map(),way=null,wayT=0,stuck=0,px=hero.x,py=hero.y,bossOn=false,fl=1;
 const see=z=>{if(!sk.has(z))sk.set(z,random()<react);return sk.get(z)},tile=(x,y)=>[floor((x-DNX)/DNT),floor((y-DNY)/DNT)-8];
 /* the way from here to there over the floor, as a list of tiles */
 const path=(x,y)=>{const[a,b]=tile(hero.x,hero.y),[c,d]=tile(x,y),P=new Int32Array(DNN*DNN).fill(-1),Q=[b*DNN+a];P[Q[0]]=Q[0];for(let h=0;h<Q.length;h++){const n=Q[h],i=n%DNN,j=(n/DNN)|0;if(i===c&&j===d){const o=[];let k=n;while(P[k]!==k){o.push(k);k=P[k]}return o.reverse()}for(const[u,v]of[[1,0],[-1,0],[0,1],[0,-1]]){const m=(j+v)*DNN+i+u;if(dnTile(i+u,j+v)&&P[m]<0){P[m]=n;Q.push(m)}}}return null};
 const go=(x,y)=>{if(!way||wayT<=0){way=path(x,y);wayT=.4}wayT-=1/30;let tx=x,ty=y;if(way&&way.length>1){let n=way[0];const c=dnXY(n%DNN,(n/DNN)|0);if(hypot(c[0]-hero.x,c[1]-hero.y)<7){way.shift();n=way[0]}[tx,ty]=dnXY(n%DNN,(n/DNN)|0)}const d=hypot(tx-hero.x,ty-hero.y)||1;aim.x=(tx-hero.x)/d;aim.y=(ty-hero.y)/d};
 let idle=0,slowT=0,goalT=0,goal=null;while(dn&&R.t<900){if(dn.chests.some(c=>c.bait)){dn.chests=dn.chests.filter(c=>!c.bait);chests=dn.chests}const near=foes.filter(f=>f.hp>0&&!f.gone&&hypot(f.x-hero.x,f.y-hero.y)<125).sort((a,b)=>hypot(a.x-hero.x,a.y-hero.y)-hypot(b.x-hero.x,b.y-hero.y));let fight=null,fightP=0;for(const f of near){const p=path(f.x,f.y);if(p&&p.length<=5){fight=f;fight.mad=true;fightP=p.length;break}}
  aim.x=aim.y=0;let Z=null,W=null,H=dn.haz;dn.haz=H.filter(z=>!z.trap||!see(z));const h1=dn.haz;
  if(fight){way=null;tmL={o:{x:hero.x,y:hero.y,m:fight.m},t:9,cd:{}};Z=zones;zones=Z.filter(see);const n0=zones;W=foes.map(f=>[f,f.wind]);for(const f of foes)if(f.wind>0&&!see(f.wmax+'|'+floor(f.ph)))f.wind=0;tmBrain(1/30);for(const[f,w]of W)f.wind=w;if(zones===n0)zones=Z;tmL=null;aim.x=tmGoal.x;aim.y=tmGoal.y;/* a wall between them: walk around it */{const ax=fight.x-hero.x,ay=fight.y-hero.y;let wall=false;for(let i=1;i<8;i++){const[u,v]=tile(hero.x+ax*i/8,hero.y+ay*i/8);if(!dnTile(u,v))wall=true}if(wall&&aim.x*ax+aim.y*ay>0){way=null;go(fight.x,fight.y)}}idle=0}
  else{idle+=1/30;const hp=G.hp/maxHp();if(hail.venom&&hdLeft()>0){hdCure()}
   if(hp<.6&&!(cds.heal>0)&&known(SKILLS.heal)&&G.mp>40&&idle>.4){useSkill('heal');R.heals++}
   if(hp<.55&&idle<25){R.rest+=1/30}
   else{const P=dn.posts.filter(p=>!p.done&&!p.boss),B=dn.posts.find(p=>p.boss&&!p.done);let best=null,bl=1e9;if(goalT<=0||!goal||goal.done||goal.open){goalT=1.5;for(const p of[...P,...dn.chests.filter(c=>!c.open&&!c.bait)]){const w=path(p.x,p.y);if(w&&w.length<bl){bl=w.length;best=p}}goal=best||(dn.fl<dn.of?dn.goal:B||dn.goal)}goalT-=1/30;const at=goal.f&&goal.f.hp>0?goal.f:goal;go(at.x,at.y);
    if(!best&&goal===dn.goal&&hypot(goal.x-hero.x,goal.y-hero.y)<26&&dn.fl<dn.of){dnUse(dn.goal);if(!dn)break;way=null;goal=null;sk=new Map();dn.haz.length;stuck=0}}}
  const F0=dn.fl,wasSeal=dn.seal;if(dn.seal&&!R.sealed)R.sealed=1;const D1=dn;step(1/30);if(!dn)break;if(dn===D1&&dn.haz===h1)dn.haz=H;aim.x=aim.y=0;R.t+=1/30;slowT-=1/30;if(slowT<=0){slowT=.2;slow()}
  const b=foes.find(f=>f.dn&&f.dn.boss&&f.hp>0),inB=b&&hypot(b.x-hero.x,b.y-hero.y)<150&&(b.mad||b.hp<b.mhp);if(inB){R.boss+=1/30;R.id=b.m.id;R.blv=b.lv}
  if(G.hp<last){const n=last-G.hp;R.taken+=n;if(inB)R.bossTaken+=n;else if(!fight)R.trap+=n}last=G.hp;R.low=min(R.low,G.hp/maxHp());R.fl=dn.fl;R.why=inB?'ruler':fight?fight.m.id+' '+fight.lv:'trap';
  if(dn.won){R.won=1;for(const c of dn.chests)if(!c.open&&!c.bait&&c.kind)openChest(c);break}
  if(hypot(hero.x-px,hero.y-py)>12||fight||hp0(G.hp)){px=hero.x;py=hero.y;stuck=0}else stuck+=1/30;if(stuck>5&&way&&way.length){const n=way[min(1,way.length-1)],c=dnXY(n%DNN,(n/DNN)|0);hero.x=c[0];hero.y=c[1];R.warp++;stuck=0;way=null}}
 R.lum=G.lum-lum0;{let l=LV,x=(LV>1?need(LV-1):0)+(window.LIVE?G.xp-xp0:XPS);while(need(l)<=x)l++;R.up=l-LV}R.mats=Object.values(G.mats).reduce((a,b)=>a+b,0);R.kills=G.wins-w0;R.chests=G.opened-op0;const m=maxHp();R.taken/=m;R.bossTaken/=m;R.trap/=m;R.ms=Date.now()-sim;for(const k in R)if(typeof R[k]==='number')R[k]=+R[k].toFixed(2);G.xp=xp0;LV=level();if(dn)dnLeave();foes=[];return R}"""
if __name__=='__main__':
  with sync_playwright() as p:
    g=p.chromium.launch().new_page(viewport={'width':360,'height':640});er=[];g.on('pageerror',lambda e:er.append(str(e)));g.goto(f'file://{frozen(D)}/index.html#steady');g.wait_for_function("document.getElementById('loading').hidden",timeout=60000);g.evaluate("()=>{cancelAnimationFrame(raf);cfg.time='day';"+("window.LIVE=1;" if os.environ.get("LIVE") else "")+"window.hp0=h=>h/maxHp()<.55;"+(sys.argv[6] if len(sys.argv)>6 else '')+"}")
    ALL=[]
    for lv in LV:
        for k in KI:
            g.evaluate(SETUP,[k,lv]);r=[]
            for q in range(N):
                x=g.evaluate(RUN,[q,RE]);x['lv'],x['kind']=lv,k;r.append(x);ALL.append(x)
                if os.environ.get('V'):print('  ',json.dumps(x),flush=True)
            lost=[x for x in r if x['t']>=900];r=[x for x in r if x['t']<900] or r;w=[x for x in r if x['won']];m=lambda i,l:sorted(x[i] for x in l)[len(l)//2] if l else 0;from collections import Counter
            print(f"Lv {lv} {k}: won {100*len(w)//len(r)}% | {m('t',w)/60:.1f} min, ruler {m('boss',w):.0f} s | HP lost {m('taken',r):.1f} bars (ruler {m('bossTaken',r):.1f}, traps {m('trap',r):.1f}) | rests {m('rest',r):.0f} s | {m('kills',w)} foes, {m('mats',w)} materials, {m('lum',w):.0f} Lumens, +{m('up',w)} levels | fell to {Counter(x['why'].split()[0] for x in r if not x['won']).most_common(4)} | bot got lost {len(lost)} | warps {sum(x['warp'] for x in r)}",er[:2],flush=True)
    json.dump(ALL,open('/tmp/runs.json','w'))
