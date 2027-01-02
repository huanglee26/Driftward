"""Pictures of skills frame by frame, one row for each skill; fire+ice is a combination, fire*ice the joined skill. Run: python3 tools/fxsheet.py out.png fire,ice,light [night] [GAMEDIR]
The columns are moments after the button, in seconds; AT=.3,.4,.5 in front chooses others. Put the old game folder last to see it before a change."""
import sys,os,io,base64
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
OUT=sys.argv[1];IDS=sys.argv[2].split(',');NIGHT='night' in sys.argv[3:];DIR=next((a for a in sys.argv[3:] if a!='night'),os.path.join(os.path.dirname(__file__),'..','game'))
AT=[.06,.14,.2,.26,.32,.4,.5,.62,.8,1.05]
if os.environ.get('AT'): AT=[float(t) for t in os.environ['AT'].split(',')]
START="""n=>{cancelAnimationFrame(raf);setClass('W');closeSheets();cfg.time=n?'night':'day';cfg.weather=false;G.xp=need(40);LV=level();
 const M=Math.random;let s=7;Math.random=()=>(s=(s*16807)%2147483647)/2147483647;let q=null;
 for(let i=0;i<4000&&!q;i++){const x=xOf(15+Math.random()*10),y=yOf(44+Math.random()*6);let k=1;for(let v=-90;v<=90&&k;v+=15)for(let u=-90;u<=90&&k;u+=15)if(height(x+u,y+v)<cfg.sea+.03||blocked(x+u,y+v,8,1))k=0;if(k)q=[x,y]}
 Math.random=M;arrive(...q);window.Q=q;for(let i=0;i<60;i++){draw()}}"""
ROW="""([id,at])=>{const two=id.split(/[+*]/),mix=two.length>1;let s=SKILLS[id];if(mix&&id.includes('*')){s=mgBuild({k:900,a:two[0],b:two[1]});SKILLS[s.id]=s;EFF={};id=s.id}else if(mix)s=SKILLS[two[1]];if(!s)return null;clearLife();hero.act=null;hero.flash=0;hero.ward=hero.wardT=0;hero.haste=0;hero.x=Q[0];hero.y=Q[1];hero.vx=hero.vy=hero.kx=hero.ky=0;hero.dx=1;hero.dy=0;face(1,0);cam.x=hero.x+34;cam.y=hero.y-6;cam.shake=0;G.sp=G.st=1e3;G.hp=maxHp();for(const k in cds)delete cds[k];mgLast=null;phAgain=[];hail.venom=0;refill();
 const l=[],d=s.shape==='arc'||s.shape==='flurry'||s.shape==='nova'||s.range<50?26:62;for(const[a,b]of[[d,0],[d+20,-22],[d+16,24]]){const f=addFoe(MONS.wolf,hero.x+a,hero.y+b,20,{shiny:false});f.hp=f.mhp=1e7;f.mad=true;f.sh=99;l.push([f,f.x,f.y])}foes=l.map(q=>q[0]);
 const out=[];if(mix&&!s.fz){mgCool={};mgCombo(SKILLS[two[0]],SKILLS[two[1]],{t0:l[0][0]})}else useSkill(id);let t=0;for(const w of at){while(t<w-1e-6){step(1/60);t+=1/60;for(const[f,x,y]of l){f.cd=99;f.wind=0;f.x+=(x-f.x)*.2;f.y+=(y-f.y)*.2}cam.x=Q[0]+34;cam.y=Q[1]-6}
  const t0=performance.now();draw();const W=150*K,H=104*K,c=document.createElement('canvas');c.width=W/K*2;c.height=H/K*2;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(view,(VW/2-75)*K,(VH/2-62)*K,W,H,0,0,c.width,c.height);out.push(c.toDataURL())}const nm=mix&&!s.fz?two.join(' + ')+': '+MGPAIR[mgKey(mgFam(SKILLS[two[0]]),mgFam(SKILLS[two[1]]))].slice(0,2).join(' '):s.name;return[nm+' '+s.el+' '+s.shape+(s.ult?' ult':''),out]}"""
with sync_playwright() as p:
    g=p.chromium.launch().new_page(viewport={'width':760,'height':560});er=[];g.on('pageerror',lambda e:er.append(str(e)[:300]));g.route('**/fonts.g*',lambda r:r.abort())
    g.goto('file://'+os.path.abspath(os.path.join(DIR,'index.html'))+'#steady');g.wait_for_function("document.getElementById('loading').hidden",timeout=90000);g.evaluate(START,NIGHT)
    rows=[r for r in (g.evaluate(ROW,[i,AT]) for i in IDS) if r]
    sheet=Image.new('RGB',(len(AT)*302,len(rows)*222),'#1a1626');d=ImageDraw.Draw(sheet)
    for j,(n,l) in enumerate(rows):
        for i,u in enumerate(l): sheet.paste(Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB'),(i*302,j*222+14))
        d.text((4,j*222+1),n,fill='#fff6e0')
    sheet.save(OUT);print(OUT,sheet.size,er[:3])
