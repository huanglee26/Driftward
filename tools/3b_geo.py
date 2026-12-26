"""Packs real coasts, lakes, rivers and roads (Natural Earth 1:10m, public domain) into game/geodata.js as delta-coded lines.
One unit is 1/2000 degree (about 55 m). Every ring is turned so that land lies on its left when drawn with y pointing down."""
import os,json,zlib,base64,struct
import numpy as np,cv2
NE=os.path.abspath(os.environ.get('NE','../natural-earth-vector'));ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..'));G=NE+'/geojson/'
Q=2000
def feats(f): return json.load(open(G+f+'.geojson'))['features']
low=lambda p:{k.lower():v for k,v in p.items()}
def rings(g): return [] if not g else g['coordinates'] if g['type']=='Polygon' else [r for p in g['coordinates'] for r in p] if g['type']=='MultiPolygon' else []
def lines(g): return [] if not g else [g['coordinates']] if g['type']=='LineString' else g['coordinates'] if g['type']=='MultiLineString' else []
def pts(c): a=np.array([p[:2] for p in c],float);return np.stack([(a[:,0]+180)*Q,(90-a[:,1])*Q],1)
def simp(a,eps,closed):
    r=cv2.approxPolyDP(a.astype(np.float32).reshape(-1,1,2),eps,closed).reshape(-1,2);r=np.round(r).astype(np.int64)
    keep=np.ones(len(r),bool);keep[1:]=(np.diff(r,axis=0)!=0).any(1);return r[keep]
def area(a): x,y=a[:,0],a[:,1];return float((x*np.roll(y,-1)-np.roll(x,-1)*y).sum())/2
out=[[],[],[]]   # shore rings, rivers, roads
stat={}
def ring(c,land,eps):
    a=pts(c);
    if len(a)>1 and (a[0]==a[-1]).all(): a=a[:-1]
    a=simp(a,eps,True)
    if len(a)<3 or abs(area(a))<150: return
    # y down: positive shoelace is clockwise on screen, land on the right. We want land on the left.
    if (area(a)>0)==land: a=a[::-1]
    out[0].append((0 if land else 1,a))
def poly(g,land,eps):
    if not g: return
    for p in ([g['coordinates']] if g['type']=='Polygon' else g['coordinates']):
        ring(p[0],land,eps)
        for h in p[1:]: ring(h,not land,eps)
for f in feats('ne_10m_land'): poly(f['geometry'],True,1.2)
for f in feats('ne_10m_minor_islands'): poly(f['geometry'],True,1.2)
for f in feats('ne_10m_lakes'): poly(f['geometry'],False,2)
for f in feats('ne_10m_rivers_lake_centerlines_scale_rank'):
    p=low(f['properties'])
    if 'lake' in (p.get('featurecla') or '').lower() and 'river' not in (p.get('featurecla') or '').lower(): continue
    r=p.get('scalerank');r=6 if r is None else int(r)
    for l in lines(f['geometry']):
        a=simp(pts(l),2.5,False)
        if len(a)>1: out[1].append((min(12,max(0,r)),a))
for f in feats('ne_10m_roads'):
    p=low(f['properties']);r=int(p.get('scalerank') or 9)
    if 'ferry' in (str(p.get('featurecla'))+str(p.get('type'))).lower(): continue
    if p.get('continent')=='North America' and r>7 and (f['geometry'] and 1): 
        if p.get('sov_a3') in('USA','CAN'): continue
    for l in lines(f['geometry']):
        a=simp(pts(l),9,False)
        if len(a)>1: out[2].append((r,a))
# country roads: every town joins the nearest road, or the nearest towns when there is none, as long as the way stays on land
from scipy.spatial import cKDTree
LW,LH=11520,5760;mask=np.zeros((LH,LW),np.uint8)
for c,a in out[0]: cv2.fillPoly(mask,[np.round(a*(LW/(360*Q))).astype(np.int32)],1 if c==0 else 0)
def onland(a,b):
    n=max(2,int(np.hypot(*(b-a))/50));t=np.linspace(0,1,n)[:,None];q=((a+(b-a)*t)*(LW/(360*Q))).astype(int);return mask[np.clip(q[:,1],0,LH-1),q[:,0]%LW].mean()>.93
R=np.concatenate([np.concatenate([a[:-1]+(a[1:]-a[:-1])*t for t in(0,.25,.5,.75)]+[a[-1:]]) for _,a in out[2]]);T=cKDTree(R)
pl=[];seen=set()
for f in feats('ne_10m_populated_places_simple'):
    x,y=f['geometry']['coordinates'][:2]
    if y>-60: pl.append(((x+180)*Q,(90-y)*Q))
pl=np.array(pl);PT=cKDTree(pl);spur=link=0
for i,p in enumerate(pl):
    d,k=T.query(p)
    if d<25: continue
    if d<900 and onland(p,R[k]): out[2].append((9,np.round(np.array([p,R[k]])).astype(np.int64)));spur+=1;continue
    n=0
    for d,k in zip(*PT.query(p,8)):
        if k==i or d>5000 or n>=2: continue
        e=(min(i,k),max(i,k))
        if e in seen: n+=1;continue
        if onland(p,pl[k]):
            seen.add(e);n+=1;link+=1;m=(p+pl[k])/2+np.array([-(pl[k]-p)[1],(pl[k]-p)[0]])*.08*(1 if (i+k)%2 else -1)
            out[2].append((9,np.round(np.array([p,m,pl[k]])).astype(np.int64)))
print('spurs',spur,'links',link)
def enc(L):
    b=bytearray()
    def vi(n):
        while n>127: b.append(n&127|128);n>>=7
        b.append(n)
    z=lambda n:(n<<1)^(n>>63)
    L=sorted(L,key=lambda q:(int(q[1][0][1])//20000,int(q[1][0][0])));vi(len(L));px=py=0
    for c,a in L:
        vi(c);vi(len(a))
        for x,y in a.tolist(): vi(z(x-px));vi(z(y-py));px,py=x,y
    return bytes(b)
raw=[enc(L) for L in out]
for n,L,r in zip(('shore','river','road'),out,raw): print(n,len(L),'lines',sum(len(a) for _,a in L),'points',len(r),'bytes',len(zlib.compress(r,9)),'packed')
b=lambda r:base64.b64encode(zlib.compress(r,9)).decode()
open(ROOT+'/game/geodata.js','w').write('// Made by tools/3b_geo.py from Natural Earth (public domain): shores and lakes, rivers, roads. Delta-coded, 1/2000 degree.\nconst GEO={\n'+',\n'.join(f"{n}:'{b(r)}'" for n,r in zip(('shore','river','road'),raw))+'};\n')
print(os.path.getsize(ROOT+'/game/geodata.js'))
