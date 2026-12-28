"""Portraits of all monsters for the bestiary, cards and menus, drawn by the game's own engine (game/mob.js, game/mofolk.js) from game/mobs.js.
Run after changing what a monster looks like: python3 tools/2_monsters.py [picture of them all.png]   (needs playwright and Pillow)
Writes game/bigart.js: BIBOX, the place of each on the sheet, and BIART, the sheet."""
import sys,os,io,json,base64
from PIL import Image
from playwright.sync_api import sync_playwright
G=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','game'))
JS="""()=>{cancelAnimationFrame(raf);const o={};for(const m of MON){o[m.id]=evPort(m).c.toDataURL()}return o}"""
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page();g.on('pageerror',lambda e:print('ERROR',e));g.goto('file://'+G+'/index.html');g.wait_for_function("document.getElementById('loading').hidden",timeout=90000);P=g.evaluate(JS);b.close()
I={}
for k,u in P.items():
    a=Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGBA');I[k]=a.crop(a.getbbox())
W=1024;x=y=h=0;box={};S=Image.new('RGBA',(W,3000))
for k in sorted(I,key=lambda k:(-I[k].height,k)):
    a=I[k]
    if x+a.width>W:x=0;y+=h+1;h=0
    S.paste(a,(x,y));box[k]=[x,y,a.width,a.height];x+=a.width+1;h=max(h,a.height)
S=S.crop((0,0,W,y+h));f=io.BytesIO();S.save(f,'PNG',optimize=True)
open(G+'/bigart.js','w').write("// Made by tools/2_monsters.py: the portraits of all monsters, drawn by mob.js and mofolk.js.\nconst BIBOX="+json.dumps(box,separators=(',',':'))+";\nconst BIART='data:image/png;base64,"+base64.b64encode(f.getvalue()).decode()+"';\n")
print(len(I),'portraits,',S.size,len(f.getvalue())//1024,'KB')
if len(sys.argv)>1:B=Image.new('RGBA',S.size,(150,196,120,255));B.alpha_composite(S);B.save(sys.argv[1])
