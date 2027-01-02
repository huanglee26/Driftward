"""How empty the land between towns is. Walks straight lines from town to town and out into the wild, and notes when something worth a look
(a place, a town, a fantasy land) comes into view. Run: python3 tools/walkbench.py [walks, default 60]"""
import os,sys
from playwright.sync_api import sync_playwright
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..'));N=int(sys.argv[1]) if len(sys.argv)>1 else 60
BENCH="""N=>{cancelAnimationFrame(raf);const pace=76,see=95,o={};const walk=(x,y,a,len)=>{const seen=new Set(),gaps=[];let last=0,n=0;for(let d=0;d<len;d+=40){const u=x+Math.cos(a)*d,v=y+Math.sin(a)*d;if(height(u,v)<cfg.sea)break;n=d;let hit=false;const t=nearTown(u,v,1500);if(t&&t.e<60){seen.add('town');hit=true}for(const s of sitesNear(u,v,260)){if(s.kind==='tale')continue;const r=(s.R||46)*.6+see;if(hypot(s.x-u,s.y-v)<r){if(!seen.has(s.key))seen.add(s.key);hit=true}}if(typeof ruNear==='function')for(const s of ruNear(u,v,see+40))if(hypot(s.x-u,s.y-v)<see+s.r*.5){seen.add(s.key);hit=true}if(hit){if(d-last>40)gaps.push(d-last);last=d}}gaps.push(n-last);return{n,seen:seen.size,gaps}};
const L=PLACES.filter((p,i)=>i%Math.floor(PLACES.length/N)===5);for(const[k,f]of[['town to town',t=>{const q=townsNear(t.x,t.y,9000).filter(q=>q!==t&&hypot(q.x-t.x,q.y-t.y)>1500).sort((a,b)=>hypot(a.x-t.x,a.y-t.y)-hypot(b.x-t.x,b.y-t.y))[0];return q&&[atan2(q.y-t.y,q.x-t.x),hypot(q.x-t.x,q.y-t.y)]}],['into the wild',t=>[t.i*2.4,6000]]]){let n=0,s=0;const G=[];for(const p of L){const t=settle(p),w=f(t);if(!w)continue;const r=walk(t.x,t.y,w[0],w[1]);if(r.n<800)continue;n+=r.n;s+=r.seen;G.push(...r.gaps)}G.sort((a,b)=>a-b);let half=0,med=0;const sum=G.reduce((a,b)=>a+b,0);for(const g of G){half+=g;if(half>sum/2){med=g;break}}o[k]={'seconds between sights':+(n/pace/s).toFixed(1),'typical empty stretch, s':+(med/pace).toFixed(1),'longest, s':+(G.at(-1)/pace).toFixed(0),'share of the way with nothing in view':+(sum/n).toFixed(2),walks:L.length}}return o}"""
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page();g.on('pageerror',lambda e:print('ERROR',e));g.route('**/fonts.g*',lambda r:r.abort())
    g.goto('file://'+ROOT+'/game/index.html#steady');g.wait_for_function("document.getElementById('loading').hidden",timeout=60000)
    for k,v in g.evaluate(BENCH,N).items():print(k,v)
    b.close()
