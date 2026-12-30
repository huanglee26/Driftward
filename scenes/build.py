"""Makes a test page for a story scene: a copy of game/ with the director's hooks put in. The game itself is not changed.
Run: python3 scenes/build.py OUTDIR [one]   ("one" joins all scripts in one file, for a page that is sent somewhere)"""
import os,shutil,sys
here=os.path.dirname(os.path.abspath(__file__));out=sys.argv[1]
shutil.rmtree(out,ignore_errors=True);shutil.copytree(os.path.join(here,'..','game'),out)
def ed(f,l):
    p=os.path.join(out,f);s=open(p,encoding='utf-8').read()
    for a,b in l:
        assert s.count(a)==1,(f,s.count(a),a[:90]);s=s.replace(a,b)
    open(p,'w',encoding='utf-8').write(s)
ed('engine.js',[('const step=dt=>{time+=dt;','const step=dt=>{if(drOn&&drStep(dt))return;time+=dt;'),
 ('lifeList(list);ntList(list);','lifeList(list);drList(list);ntList(list);'),
 ('d:()=>{if(hero.fly)drawHero();else','d:()=>{if(drOn)drBody(hero);else if(hero.fly)drawHero();else'),
 ('for(let y=floor(sy/cs)*cs;y<sy+VH;y+=cs)','for(let y=floor(sy/cs)*cs;y<sy+VH&&!(drOn&&drS.d.inside);y+=cs)'),
 ('overlay();pwTop();if(sky>0)drawSky()','overlay();if(drOn)drOver();else pwTop();if(sky>0)drawSky()')])
ed('rpg.js',[('tick=0;slow()}draw()','tick=0;if(!drOn)slow()}draw()'),('const hourNow=()=>ntHour()??','const hourNow=()=>drHour()??ntHour()??')])
ed('lives.js',[('P.eyes=P.eyes||0;','P.eyes=P.eyes||0;drPose(k,h,P,side,back,t);')])
s=open(os.path.join(out,'engine.js'),encoding='utf-8').read();assert "'windmere-2'" in s;open(os.path.join(out,'engine.js'),'w',encoding='utf-8').write(s.replace("'windmere-2'","'driftward-scene'"))
for f in('stage.js','carrots.js','page5.js','verse.js','morning.js','night.js','test_page.js'):shutil.copy(os.path.join(here,f),out)
i=os.path.join(out,'index.html');s=open(i,encoding='utf-8').read();k=s.rindex('<script src="');e=s.index('</script>',k)+9
s=s[:k]+s[k:e]+'<script src="stage.js"></script><script src="carrots.js"></script><script src="page5.js"></script><script src="verse.js"></script><script src="morning.js"></script><script src="night.js"></script><script src="test_page.js"></script>'+s[e:];open(i,'w',encoding='utf-8').write(s)
if 'one' in sys.argv[2:]:
    import re
    L=re.findall(r'<script src="([^"]+)"></script>',s);t='\n;\n'.join(open(os.path.join(out,f),encoding='utf-8').read() for f in L)
    a=s.index('<script src="');b=s.rindex('<script src="');b=s.index('</script>',b)+9;assert not re.sub(r'<script src="[^"]+"></script>','',s[a:b]).strip();s=s[:a]+'<script src="scene.js"></script>'+s[b:]
    for f in os.listdir(out):
        if f.endswith('.js'):os.remove(os.path.join(out,f))
    open(os.path.join(out,'scene.js'),'w',encoding='utf-8').write(t);open(i,'w',encoding='utf-8').write(s.replace('<link rel="manifest" href="driftward.webmanifest">',''))
print('ok',out)
