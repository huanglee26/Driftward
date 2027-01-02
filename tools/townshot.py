"""Pictures of whole towns from above, to compare how different they look. Nothing here is part of the game.
Run: python3 tools/townshot.py out.png "Lyon,Beijing,Cairo" [how many art pixels across, default the whole town] [width of one picture, default 620] [columns, default 3]"""
import os,sys,base64
from playwright.sync_api import sync_playwright
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..'))
out,names=sys.argv[1],sys.argv[2].split(',');span,size,cols=[int(a) if a!='-' else 0 for a in (sys.argv[3:]+['-']*3)[:3]];size=size or 620;cols=cols or 3
SHOT="""([names,span,size,cols])=>{cancelAnimationFrame(raf);cfg.time='day';cfg.weather=false;const rows=Math.ceil(names.length/cols),O=document.createElement('canvas');O.width=cols*size;O.height=rows*(size+22);const g=O.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,O.width,O.height);const info=[];
names.forEach((n,i)=>{const[nm,co]=n.split('|'),t=settle(PLACES.find(p=>p.name===nm&&(!co||p.country===co)));const S=span||Math.min(t.rad*2.1,5200),z=size/S,ox=(i%cols)*size,oy=(i/cols|0)*(size+22);g.save();g.beginPath();g.rect(ox,oy,size,size);g.clip();g.translate(ox,oy);g.scale(z,z);g.translate(S/2-t.x,S/2-t.y);const L=[];
 for(let b=Math.floor((t.y-S/2)/128);b<=(t.y+S/2+60)/128;b++)for(let a=Math.floor((t.x-S/2)/128);a<=(t.x+S/2)/128;a++){const c=makeChunk(a,b);g.drawImage(c.base,a*128,b*128,128.6,128.6);for(const p of c.props)if(p.s)L.push(p)}
 L.sort((a,b)=>a.y-b.y);for(const p of L)g.drawImage(p.s,p.x-p.s.width/2,p.y-p.s.height+1-(p.t===1?3:0));g.restore();g.fillStyle='#000';g.font='15px sans-serif';const P=isBig(t)?cityPlan(t):mdPlan(t);g.fillText(nm+', '+t.country+' · size '+t.size+' · '+(P.kind||P.lay||'ring'),ox+6,oy+size+16);info.push([nm,t.size,P.kind||P.lay])});return[O.toDataURL('image/png'),info]}"""
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page();g.on('pageerror',lambda e:print('ERROR',e));g.route('**/fonts.g*',lambda r:r.abort())
    g.goto('file://'+ROOT+'/game/index.html#steady');g.wait_for_function("document.getElementById('loading').hidden",timeout=60000)
    g.set_default_timeout(600000);d,info=g.evaluate(SHOT,[names,span,size,cols]);print(info);open(out,'wb').write(base64.b64decode(d.split(',')[1]));b.close()
