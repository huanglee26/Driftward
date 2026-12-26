"""Turns Natural Earth coastlines, lakes, rivers, ranges and deserts into earth.png and river.png (2880 x 1440, 1/8 degree per cell)."""
import os
WMT=os.environ.get('WMT','../wake-me-there').rstrip('/')          # a clone of huanglee26/Wake-Me-There
NE=os.environ.get('NE','../natural-earth-vector').rstrip('/')     # a clone of nvkelso/natural-earth-vector
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..'));OUT=os.path.join(ROOT,'tools','out');os.makedirs(OUT,exist_ok=True)
WMT,NE=os.path.abspath(WMT),os.path.abspath(NE);os.chdir(OUT)
import json,numpy as np,cv2
from scipy.ndimage import distance_transform_edt as edt, gaussian_filter as gf
G=NE+'/geojson/'
W,H=2880,1440;S=4;FW,FH=W*S,H*S
P=lambda r:np.round(np.stack([(np.array(r)[:,0]+180)/360*FW,(90-np.array(r)[:,1])/180*FH],1)*16).astype(np.int32)
def feats(f): return json.load(open(G+f))['features']
def polys(g): return [] if not g else [g['coordinates']] if g['type']=='Polygon' else g['coordinates'] if g['type']=='MultiPolygon' else []
def fill(m,g,v=1):
    for p in polys(g): cv2.fillPoly(m,[P(r) for r in p],v,cv2.LINE_8,4)
land=np.zeros((FH,FW),np.uint8)
for f in feats('ne_10m_land.geojson'):
    # one polygon at a time so holes stay holes
    for p in polys(f['geometry']): 
        cv2.fillPoly(land,[P(r) for r in p],1,cv2.LINE_8,4)
# keep small islands visible: at least a few cells wide
for f in feats('ne_10m_land.geojson'):
    for p in polys(f['geometry']):
        q=P(p[0])/16; 
        if np.ptp(q[:,0])<S*2.2 and np.ptp(q[:,1])<S*2.2 and np.ptp(q[:,0])*np.ptp(q[:,1])>S*S*.12: cv2.circle(land,tuple(int(v) for v in q.mean(0)),int(S*1.05),1,-1)
for f in feats('ne_50m_lakes.geojson'):
    fill(land,f['geometry'],0)
def small(a): return a.reshape(H,S,W,S).mean((1,3))
wrap=lambda a:np.concatenate([a[:,-200:],a,a[:,:200]],1)
L=wrap(land);sd=np.where(L>0,edt(L),-edt(1-L))[:,200:-200]/S
sd=small(sd.astype(np.float32))
del L
# rivers
rv=np.ones((FH,FW),np.uint8)
for f in feats('ne_50m_rivers_lake_centerlines_scale_rank.geojson'):
    g=f['geometry']
    if not g: continue
    for l in ([g['coordinates']] if g['type']=='LineString' else g['coordinates']): cv2.polylines(rv,[P(l)],False,0,1,cv2.LINE_8,4)
rd=small((edt(rv)/S).astype(np.float32))
# regions
reg=feats('ne_10m_geography_regions_polys.geojson')
def mask(pred):
    m=np.zeros((FH//4,FW//4),np.uint8)
    for f in reg:
        p={k.lower():v for k,v in f['properties'].items()}
        if pred(p):
            for q in polys(f['geometry']): cv2.fillPoly(m,[P(r)//4 for r in q],1,cv2.LINE_8,4)
    return m.astype(np.float32)
HIGH={'HIMALAYAS','ANDES','KARAKORAM RA.','KUNLUN MOUNTAINS','PAMIRS','GREAT HIMALAYA','HINDU KUSH','ALPS','CAUCASUS MTS.','TIAN SHAN','KUNLUN MTS.','ROCKY MOUNTAINS','PLATEAU OF TIBET','PAMIRS','ALASKA RANGE'}
names=sorted({(f['properties'].get('NAME') or f['properties'].get('name') or '') for f in reg if (f['properties'].get('FEATURECLA') or f['properties'].get('featurecla'))=='Range/mtn'})
print([n for n in names if n.isupper()])
mt=mask(lambda p:p['featurecla']=='Range/mtn');pl=mask(lambda p:p['featurecla']=='Plateau');hi=mask(lambda p:p['featurecla']=='Range/mtn' and (p['name'] or '').upper() in HIGH)
mtn=np.clip(gf(mt,1.6)*.75+gf(hi,3)*.35+gf(pl,4)*.16,0,1)
des=gf(mask(lambda p:p['featurecla']=='Desert'),2)
tun=gf(mask(lambda p:p['featurecla']=='Tundra'),4)
gl=np.zeros((FH//4,FW//4),np.uint8)
for f in feats('ne_50m_glaciated_areas.geojson'):
    for q in polys(f['geometry']): cv2.fillPoly(gl,[P(r)//4 for r in q],1,cv2.LINE_8,4)
gl=gf(gl.astype(np.float32),1)
lon,lat=np.meshgrid((np.arange(W)+.5)/W*360-180,90-(np.arange(H)+.5)/H*180);al=abs(lat)
box=lambda a,b,c,d:(lat>=a)&(lat<=c)&(lon>=b)&(lon<=d)
# approximate climate zones: 0 meadow 1 deepwood 2 steppe 3 snow 4 desert 5 jungle 6 savanna 7 tundra
B=np.zeros((H,W),np.uint8)
B[(lat>50)]=1
B[box(43,-95,50,-60)|box(41,8,50,26)|box(40,125,50,146)|box(-55,-76,-38,-71)|box(42,-125,50,-120)|box(-47,166,-41,172)|box(-44,144,-40,149)]=1
B[box(44,-8,55,20)&(lat<54)]=0;B[box(50,-11,59,2)]=0
B[box(26,-110,51,-97)|box(41,28,52,88)|box(41,88,50,122)|box(-50,-72,-34,-62)|box(34,-122,43,-108)|box(30,28,41,62)|box(-34,18,-28,28)]=2
B[(al<24)]=6
B[box(-13,-79,9,-44)|box(-24,-48,-8,-34)|box(-6,8,6,31)|box(4,-14,8,9)|box(-12,92,20,180)|box(20,90,27,110)|box(7,-93,19,-77)|box(17,-79,20,-61)|box(6,74,16,77)|box(5,79,8,82)|box(-26,47,-12,51)|box(10,-62,19,-59)]=5
B[box(-20,112,-11,154)|box(16,97,20,105)|box(12,99,16,106)]=6
B[box(-35,113,-20,150)]=2
B[box(15,-18,32,36)|box(13,34,33,60)|box(8,42,13,52)|box(23,60,31,72)|box(-32,-72,-17,-69)|box(-28,12,-18,19)|box(-31,120,-20,141)]=4
B[box(10,-17,15.5,36)]=6
B[box(37,76,41.5,90)|box(39.5,96,45,109)|box(28,-117,36,-111)]=4

rng=np.random.default_rng(7)
def nz(sig):
    n=gf(rng.standard_normal((H//4,W//4)).astype(np.float32),sig/4,mode=('nearest','wrap'));n/=n.std();return cv2.resize(n,(W,H),interpolation=cv2.INTER_CUBIC)
mx=np.arange(W)[None,:]+nz(34)*15+nz(11)*6;my=np.arange(H)[:,None]+nz(34)*13+nz(11)*6
B=cv2.remap(B,(mx%W).astype(np.float32),np.clip(my,0,H-1).astype(np.float32),cv2.INTER_NEAREST)
des[box(-20,-50,0,-34)]=0
B[des>.45]=4
B[(box(26,68,37,104))&(mtn>.5)]=7
tl=lat+nz(20)*1.3
B[(tl>66)|(tun>.5)&(tl>60)|box(56,-96,70,-60)&(tl>58)]=7
B[(tl>74)|(gl>.4)|(lat<-60)]=3
# deserts have no permanent small streams; keep the big rivers
enc=lambda v,a,b:np.clip(np.round((v-a)/(b-a)*255),0,255).astype(np.uint8)
im=np.dstack([B*32,enc(mtn,0,1),enc(sd,-6,6)])   # cv2 is BGR: R=coast distance, G=mountains, B=biome
cv2.imwrite('earth.png',im);cv2.imwrite('river.png',enc(rd,0,4))
for n in['earth.png','river.png']: import os;print(n,os.path.getsize(n))
pal=np.array([[80,190,125],[86,145,74],[82,174,219],[245,240,232],[130,205,240],[60,130,40],[90,195,190],[170,185,165]],np.uint8)
v=pal[B].copy();v[mtn>.45]=(v[mtn>.45]*.6).astype(np.uint8);v[rd<.6]=(190,150,60);v[sd<0]=(170,140,60);cv2.imwrite('prev.jpg',cv2.resize(v,(1800,900),interpolation=cv2.INTER_AREA))
