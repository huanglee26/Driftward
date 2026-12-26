"""Writes game/data.js: monsters, lands, recruits, dialogue and cities."""
import os
WMT=os.environ.get('WMT','../wake-me-there').rstrip('/')          # a clone of huanglee26/Wake-Me-There
NE=os.environ.get('NE','../natural-earth-vector').rstrip('/')     # a clone of nvkelso/natural-earth-vector
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..'));OUT=os.path.join(ROOT,'tools','out');os.makedirs(OUT,exist_ok=True)
WMT,NE=os.path.abspath(WMT),os.path.abspath(NE);os.chdir(OUT)
import json,subprocess,re,math
A=WMT+'/source/app/src/main/'
js='''const fs=require('fs'),vm=require('vm');const p=process.argv[1];const g={};
const src=f=>fs.readFileSync(p+f,'utf8');
let L=src('lore.js');let c=vm.createContext({window:{},document:{},localStorage:{getItem(){}},console});try{vm.runInContext(L,c)}catch(e){}
let s=src('personality.js');const i=s.indexOf('var PERSONA ='),j=s.indexOf('\\n};',s.indexOf('var PL ='))+3;let d=vm.createContext({});vm.runInContext(s.slice(i,j),d);
let sh={};for(const f of ['monsters.js'])for(const m of src(f).matchAll(/(\\w+): *\\["(beast|winged|tree|blob|humanoid|ghost|crab|octopus|jelly|serpent|dragon)"/g))sh[m[1]]=m[2];
console.log(JSON.stringify({lore:c.LORE,persona:d.PERSONA,of:d.PERSONA_OF,pl:d.PL,sh}))'''
o=json.loads(subprocess.run(['node','-e',js,A+'assets/'],capture_output=True,text=True,check=True).stdout)
mons=json.load(open('mons.json'));box=json.load(open('box.json'))
import glob
allsrc=''.join(open(f).read() for f in sorted(glob.glob(A+'assets/*.js')) if 'leaflet' not in f)
for m in re.finditer(r'(?<![\w"])"?(\w+)"?: *("(?:[^"\\\n]|\\.){50,}")',allsrc):
    if m.group(1) in mons and m.group(1) not in o['lore']:
        try:o['lore'][m.group(1)]=json.loads(m.group(2))
        except: pass
for m in re.finditer(r'(?<![\w"])"?(\w+)"?: *\[ *"(beast|winged|tree|blob|humanoid|ghost|crab|octopus|jelly|serpent|dragon)"',allsrc):
    if m.group(1) in mons:o['sh'].setdefault(m.group(1),m.group(2))
print('lore missing',[k for k in mons if k not in o['lore']][:9],'shape missing',len([k for k in mons if k not in o['sh']]))
M=[]
for k in sorted(mons):
    m=mons[k];fl=('c' if m.get('cozy') else '')+('n' if m.get('night') else '')+('d' if m.get('day') else '')+('r' if m.get('rare') or m.get('rumor') else '')+('s' if m.get('special') else '')
    M.append([k,m['name'],m['area'],m['tier'],m['hp'],m['atk'],m['def'],' '.join(m['weak']),fl,m.get('region') or m.get('origin') or '',o['sh'].get(k,'beast'),box[k],m.get('only') or 0,o['lore'].get(k,'')])
h=open(A+'java/app/wakemethere/Hero.java').read()
i=h.index('Object[][] REGIONS');R=re.findall(r'\{"([A-Z]{2})", ([-\d.]+), ([-\d.]+), ([-\d.]+), ([-\d.]+)\}',h[i:i+5000])
R=[[r[0]]+[float(v) for v in r[1:]] for r in R]
i=h.index('String[][] RECRUITS');rec=re.findall(r'\{"(\w+)", "([^"]+)", "(\w+)", "(\w+)", "([\d,]+)", "([^"]+)", "(\w+)", "(\d+)"\}',h[i:i+4500])
F=[[r[0],r[1],r[2],[int(v) for v in r[4].split(',')],r[6],int(r[7]),o['of'][r[0]]] for r in rec]
keys='hi open forest water town dawn morning noon golden night rain snow hot adv'.split()
PL={p:{k:[l for l in v.get(k,[]) if not re.search(r'\{(temp|food|season|storm|mission)\}',l)] for k in keys} for p,v in o['pl'].items()}
# places: biggest first, thinned so towns do not touch
feats=json.load(open(NE+'/geojson/ne_10m_populated_places_simple.geojson'))['features']
P=[]
for f in feats:
    p={k.lower():v for k,v in f['properties'].items()};lo,la=f['geometry']['coordinates'][:2]
    P.append((p['scalerank'],-(p.get('pop_max') or 0),p['name'],la,lo,1 if (p.get('featurecla') or '').startswith('Admin-0 capital') else 0,p['adm0name'].replace('Necw','New')))
P.sort(key=lambda p:(-p[5],p[0],p[1]));out=[];grid={}
for sr,pop,n,la,lo,cap,adm in P:
    x,y=(lo+180)*8,(90-la)*8;g=(int(x//4),int(y//4))
    if any((x-a)**2+(y-b)**2<3.6**2 for i in(-1,0,1) for j in(-1,0,1) for a,b in grid.get((g[0]+i,g[1]+j),[])): continue
    if la<-60 or len(out)>=3600: continue
    grid.setdefault(g,[]).append((x,y));out.append([n,round(la,3),round(lo,3),min(9,max(0,round(math.log10(max(1,-pop))*1.6-4))),cap,adm])
# the 50x world has room for the rest: every place at least 1.1 cells (15 km) from its neighbours. Appended, so saved town numbers stay right.
for sr,pop,n,la,lo,cap,adm in P:
    x,y=(lo+180)*8,(90-la)*8;g=(int(x//4),int(y//4))
    if la<-60 or any((x-a)**2+(y-b)**2<1.1**2 for i in(-1,0,1) for j in(-1,0,1) for a,b in grid.get((g[0]+i,g[1]+j),[])): continue
    grid.setdefault(g,[]).append((x,y));out.append([n,round(la,3),round(lo,3),min(9,max(0,round(math.log10(max(1,-pop))*1.6-4))),cap,adm])
adms=sorted({p[5] for p in out});
for p in out:p[5]=adms.index(p[5])
print(len(M),len(R),len(F),len(out),[p[0] for p in out if adms[p[5]]=='Philippines'][:60])
J=lambda v:json.dumps(v,ensure_ascii=False,separators=(',',':'))
rows=lambda v:'[\n'+',\n'.join(J(r) for r in v)+'\n]'
open(os.path.join(ROOT,'game','data.js'),'w').write('// Taken from Wake Me There (monsters, lands, recruits, dialogue) and Natural Earth (places, public domain).\n'
 '// id, name, area, tier, hp, atk, def, weak to, flags (c cozy, n night, d day, r rare, s special), land, shape, [atlas x,y,w,h], date window, lore\nconst MON_ROWS='+rows(M)+';\n// land, south, west, north, east\nconst LANDS='+rows(R)+';\n// id, name, job, [skin, hair, hair colour, outfit], mission kind, amount, personality\nconst FOLK_ROWS='+rows(F)+';\nconst PERSONA_NAME='+J({k:v['name'] for k,v in o['persona'].items()})+';\nconst LINES='+J(PL)+';\nconst COUNTRY='+J(adms)+';\n// name, latitude, longitude, size 0-9, capital, country\nconst PLACE_ROWS='+rows(out)+';\n')

# weapons: id, name, type, attack, magic, element, price, rarity
W={};src=re.sub(r'"\s*\n\s*\+\s*"','',open(A+'java/app/wakemethere/Hero.java').read())
for m in re.finditer(r'\\"(w_\w+)\\":(\{\\"kind\\":\\"weapon\\".*?\})(?=,\\"|\})',src): W[m.group(1)]=json.loads(m.group(2).replace('\\"','"'))
w=[[k,v['name'],v['type'],v['atk'],v.get('mag',0),v.get('elem',''),v['price'],v.get('rar',0)] for k,v in W.items()]
print(len(w),'weapons')
open(os.path.join(ROOT,'game','data.js'),'a').write('// id, name, type, attack, magic, element, price (0: found, not sold), rarity\nconst WEAPON_ROWS='+rows(w)+';\n// shield points that a weakness wears down\nconst SHIELDS='+J({k:mons[k].get('sh',3) for k in sorted(mons)})+';\n')
