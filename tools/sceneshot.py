"""Pictures of the small scenes between towns (game/byways.js), from above. Run: python3 tools/sceneshot.py out.png [scene names, comma separated, default all]
or python3 tools/sceneshot.py out.png @Town [pixels across]: the land round a town."""
import os,sys,base64
from playwright.sync_api import sync_playwright
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..'));out=sys.argv[1];arg=sys.argv[2] if len(sys.argv)>2 else '';span=int(sys.argv[3]) if len(sys.argv)>3 else 200
SHOT="""([arg,span])=>{cancelAnimationFrame(raf);cfg.time='day';cfg.weather=false;const L=[];if(arg[0]==='@'){const t=settle(PLACES.find(p=>p.name===arg.slice(1)));L.push([t.x+t.rad+span*.3,t.y,arg])}
else{const want=arg?arg.split(','):Object.keys(RUX),n={};for(let k=0;k<PLACES.length&&L.length<want.length*(arg?2:1);k+=41){const t=settle(PLACES[k]);for(const s of ruNear(t.x+1400,t.y,1500))if(want.includes(s.l)&&(n[s.l]||0)<(arg?2:1)){n[s.l]=(n[s.l]||0)+1;L.push([s.x,s.y,s.l+' '+s.b+' '+t.name])}}}
const cols=L.length===1?1:6,z=L.length===1?1000/span:1.25,w=Math.round(span*z),O=document.createElement('canvas');O.width=cols*w;O.height=Math.ceil(L.length/cols)*(w+14);const g=O.getContext('2d');g.imageSmoothingEnabled=false;g.font='11px sans-serif';
L.forEach(([x,y,n],i)=>{const ox=i%cols*w,oy=(i/cols|0)*(w+14),P=[];g.save();g.beginPath();g.rect(ox,oy,w,w);g.clip();g.translate(ox,oy);g.scale(z,z);g.translate(span/2-x,span/2-y);for(let b=Math.floor((y-span/2)/128);b<=(y+span/2+60)/128;b++)for(let a=Math.floor((x-span/2)/128);a<=(x+span/2)/128;a++){const c=makeChunk(a,b);g.drawImage(c.base,a*128,b*128);for(const p of c.props)if(p.s)P.push(p)}
P.sort((a,b)=>a.y-b.y);for(const p of P){const k=p.s.z||1;g.drawImage(p.s,p.x-p.s.width*k/2,p.y-p.s.height*k+1-(p.t===1?3:0),p.s.width*k,p.s.height*k)}g.restore();g.fillStyle='#fff';g.fillText(n,ox+3,oy+w+11)});return O.toDataURL('image/png')}"""
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page();g.on('pageerror',lambda e:print('ERROR',e));g.route('**/fonts.g*',lambda r:r.abort())
    g.goto('file://'+ROOT+'/game/index.html#steady');g.wait_for_function("document.getElementById('loading').hidden",timeout=60000)
    g.set_default_timeout(300000);open(out,'wb').write(base64.b64decode(g.evaluate(SHOT,[arg,span]).split(',')[1]));b.close()
