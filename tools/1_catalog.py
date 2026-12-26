"""Reads every monster out of the Wake Me There Java catalogs into tools/out/mons.json."""
import os
WMT=os.environ.get('WMT','../wake-me-there').rstrip('/')          # a clone of huanglee26/Wake-Me-There
NE=os.environ.get('NE','../natural-earth-vector').rstrip('/')     # a clone of nvkelso/natural-earth-vector
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..'));OUT=os.path.join(ROOT,'tools','out');os.makedirs(OUT,exist_ok=True)
WMT,NE=os.path.abspath(WMT),os.path.abspath(NE);os.chdir(OUT)
import re,json,glob,collections,os
J=WMT+'/source/app/src/main/java/app/wakemethere/'
mons={};D=json.JSONDecoder()
def un(p):
    try:return json.loads('"'+p.replace("\\'","'")+'"')
    except: return p
for f in ['Hero.java']+sorted(x.split('/')[-1] for x in glob.glob(J+'Catalog*.java')):
    src=open(J+f).read()
    src=re.sub(r'"\s*\n\s*\+\s*"','',src); n=0
    for m in re.finditer(r'"((?:[^"\\\n]|\\.)*)"',src):
        if len(m.group(1))<80: continue
        s=un(m.group(1))
        for q in re.finditer(r'"(\w+)":(?=\{"name")',s):
            try:o,_=D.raw_decode(s[q.end():])
            except: continue
            if 'area' in o and 'hp' in o and 'spd' in o: mons.setdefault(q.group(1),{}).update(o);n+=1
    print(f,n) if n else 0
h=open(J+'Hero.java').read()
tl=re.search(r'TIER_LIST\s*=\s*\{(.*?)\};',h,re.S).group(1)
T={}
for r in re.findall(r'"((?:[^"\\])*)"',re.sub(r'"\s*\+\s*"','',tl)): 
    for k in r[2:].split(): T.setdefault(k,int(r[0]))
for k,m in mons.items(): m.setdefault('tier',T.get(k,2))
A=WMT+'/source/app/src/main/assets/art/map/'
ids={x[:-4] for x in os.listdir(A)}
print(len(mons),'no data',sorted(ids-set(mons)),'no art',sorted(set(mons)-ids))
print({k:v for k,v in mons.items() if v.get('special')}.keys(), mons.get('tikbalang'), collections.Counter(m['tier'] for m in mons.values()))
json.dump(mons,open('mons.json','w'))
