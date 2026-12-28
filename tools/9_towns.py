"""Makes game/towns.js: more real towns, then outposts in the empty lands. Run: python3 tools/9_towns.py cities.tsv
cities.tsv comes from the npm package all-the-cities (GeoNames, CC BY 4.0, https://www.geonames.org): name, latitude, longitude, people, country code, kind.
The list is APPENDED to PLACE_ROWS and saves refer to towns by number, so do not run this again with other settings once players have saves:
add new towns in a new file after this one instead."""
import sys,os,re,json,math,collections,base64,struct,functools
from playwright.sync_api import sync_playwright
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');S=19200;GAP=3000;RAD=[84,110,160,240,390,620,940,1400,2000,2000]
D=open(ROOT+'/game/data.js',encoding='utf8').read()
def arr(name):i=D.index('const '+name+'=')+len('const '+name+'=');return json.JSONDecoder().raw_decode(D[i:])[0]
OLD=arr('PLACE_ROWS');LANDS=arr('COUNTRY');NEWLAND={}
size=lambda p:0 if p<2500 else 1 if p<7000 else 2 if p<20000 else 3 if p<60000 else 4 if p<200000 else 5
C=[]
for l in open(sys.argv[1],encoding='utf8'):
    n,la,lo,p,c,f=l.rstrip('\n').split('\t')
    if f in('PPLX','PPLQ','PPLH','PPLW','STLMT','PPLCH','PPLR') or float(la)<-58 or not n.strip():continue # parts of towns, abandoned and disputed ones
    C.append((int(p),n.strip(),float(la),float(lo),c))
C.sort(key=lambda c:-c[0])
# which of the game's countries a code means: the country of the old town of the same name close by
byname=collections.defaultdict(list)
for r in OLD:byname[r[0]].append(r)
votes=collections.defaultdict(collections.Counter);near=collections.defaultdict(list)
for p,n,la,lo,c in C:
    for r in byname.get(n,()):
        if abs(r[1]-la)<.3 and abs(r[2]-lo)<.4:votes[c][r[5]]+=1
code={c:v.most_common(1)[0][0] for c,v in votes.items()}
B=4000;G=collections.defaultdict(list)
def add(x,y,r):G[(int(x//B),int(y//B))].append((x,y,r))
def free(x,y,R,gap):
    I,J=int(x//B),int(y//B)
    return not any((qx-x)**2+(qy-y)**2<(R+qr+gap)**2 for a in range(I-2,I+3) for b in range(J-2,J+3) for qx,qy,qr in G.get((a,b),()))
with sync_playwright() as p:
    g=p.chromium.launch().new_page();g.goto('file://'+os.path.abspath(ROOT)+'/game/index.html');g.wait_for_function("document.getElementById('loading').hidden",timeout=120000)
    n0=g.evaluate("PLACES.length");
    # where each town ends up once the game has moved it to dry ground, and whether it stands there well
    J="""L=>{cancelAnimationFrame(raf);return L.map(([la,lo,R])=>{const p=settle({lat:la,lon:lo,rad:R,i:0}),d=shoreAt(p.x,p.y);return[p.x,p.y,d,height(p.x,p.y+30)-cfg.sea,Math.hypot(p.x-xOf(lo),p.y-yOf(la))]})}"""
    for q in g.evaluate(J,[[r[1],r[2],1] for r in OLD])and[]:pass
    pos=[]
    for i in range(0,len(OLD),2000):pos+=g.evaluate(J,[[r[1],r[2],1] for r in OLD[i:i+2000]])
    for r,q in zip(OLD,pos):add(q[0],q[1],RAD[r[3]]*(1.15 if r[4] else 1))
    first=[c for c in C if free((c[3]+180)*S,(90-c[2])*S,RAD[size(c[0])],GAP*.6)];print('may fit',len(first),flush=True);pos=[]
    for i in range(0,len(first),2000):pos+=g.evaluate(J,[[c[2],c[3],1] for c in first[i:i+2000]]);print(i,end=' ',flush=True)
    new=[];lost=collections.Counter()
    for (pp,n,la,lo,c),(x,y,d,h,mv) in zip(first,pos):
        s=size(pp);R=RAD[s]
        if d<60 or h<.0 or mv>900:lost['wet']+=1;continue
        while s and d<R*.35:s-=1;R=RAD[s] # on a small island: a smaller town
        if not free(x,y,R,GAP):lost['close']+=1;continue
        if c not in code:
            if c not in NEWLAND:NEWLAND[c]=0
        add(x,y,R);new.append([n,round(la,3),round(lo,3),s,c])
    print('\nreal',len(new),dict(lost),'codes without a country',collections.Counter(r[4] for r in new if r[4] not in code).most_common(20),flush=True)
    # outposts: wherever land is still far from everything
    ALL=[(r[0],r[1],r[2],LANDS[r[5]],None) for r in OLD]+[(r[0],r[1],r[2],None,r[4]) for r in new]
    STEP=float(sys.argv[2]) if len(sys.argv)>2 else 9500
    import random;random.seed(50);W,H=360*S,180*S;cand=[]
    y=20*S/2
    while y<(90+57)*S:
        x=0
        while x<W:cand.append((x+random.random()*STEP*.6,y+random.random()*STEP*.6));x+=STEP*.8
        y+=STEP*.8
    random.shuffle(cand);pool=[c for c in cand if free(c[0],c[1],90,STEP*.75)]
    dry=[]
    for i in range(0,len(pool),4000):
        L=pool[i:i+4000];dry+=g.evaluate("L=>L.map(([x,y])=>shoreAt(x,y)>200?1:0)",L)
    pool=[c for c,k in zip(pool,dry) if k];pos=[]
    for i in range(0,len(pool),2000):pos+=g.evaluate("""L=>L.map(([x,y])=>{const p=settle({lat:latOf(y),lon:lonOf(x),rad:90,i:0});let k=0;for(let a=0;a<TAU;a+=.4)for(const r of[30,80])if(height(p.x+Math.cos(a)*r,p.y+Math.sin(a)*r)<cfg.sea||height(p.x+Math.cos(a)*r,p.y+Math.sin(a)*r)>peakAt())k++;return[p.x,p.y,k,biomeAt(p.x,p.y),shoreAt(p.x,p.y),riverAt(p.x,p.y)]})""",pool[i:i+2000])
    NB=collections.defaultdict(list)
    for i,a in enumerate(ALL):NB[(int((a[2]+180)//3),int((90-a[1])//3))].append(i)
    def nearest(la,lo):
        I,J=int((lo+180)//3),int((90-la)//3);b=None;k=1
        while b is None and k<14:
            for a in range(I-k,I+k+1):
                for c in range(J-k,J+k+1):
                    for i in NB.get((a%120,c),()):
                        q=ALL[i];dx=(q[2]-lo+180)%360-180;d=dx*dx+(q[1]-la)**2
                        if b is None or d<b[0]:b=(d,i,dx,q[1]-la)
            k+=1 if b is None else 99
        return b
    WORD={3:['{} Winter Camp','{} Ice Post','{} Snow Rest','Far {}'],7:['{} Winter Camp','{} Reindeer Camp','{} Post','Far {}'],4:['{} Wells','{} Oasis','{} Caravan Rest','{} Dunes'],1:['{} Woods','{} Clearing','{} Timber Camp','Upper {}'],5:['{} Clearing','{} River Camp','{} Canopy','Upper {}'],2:['{} Steppe Camp','{} Grassland','{} Watch','Far {}'],6:['{} Savanna Camp','{} Acacias','{} Watch','Far {}'],0:['{} Meadow','{} Mill','{} Crossing','Old {}']}
    used=collections.Counter();out=[]
    for (x0,y0),(x,y,k,b,d,rv) in zip(pool,pos):
        if k or d<150 or not free(x,y,90,STEP*.75):continue
        la,lo=90-y/S,(x/S-180+180)%360-180;q=nearest(la,lo)
        if not q:continue
        a=ALL[q[1]];base=a[0].split(' (')[0].split(',')[0].split('/')[0].strip()
        if len(base)>18:base=base.split()[0]
        L=['{} Landing','{} Haven']+WORD[b][:2] if d<600 else ['{} Ford','{} Bridge']+WORD[b][:2] if rv<400 else WORD[b];h=int(x*7+y*13);nm=None
        for t in range(len(L)):
            c=L[(h+t)%len(L)].format(base)
            if not used[c+str(a[3])+str(a[4])]:nm=c;break
        if not nm:
            deg=math.degrees(math.atan2(-q[3],-q[2]))%360;w=['East','North-east','North','North-west','West','South-west','South','South-east'][int((deg+22.5)//45)%8];nm=w+' '+L[h%len(L)].format(base).replace('Far ','').replace('Upper ','').replace('Old ','')
            if used[nm+str(a[3])+str(a[4])]:continue
        used[nm+str(a[3])+str(a[4])]+=1;add(x,y,90);out.append([nm,round(la,3),round(lo,3),0 if h%3 else 1,a[4],a[3]])
    print('outposts',len(out),out[:12],flush=True)
COUNTRY=list(LANDS);extra=[]
def idx(c,name=None):
    if name:return COUNTRY.index(name)
    if c in code:return code[c]
    nm=LANDNAME[c]
    if nm not in COUNTRY:COUNTRY.append(nm);extra.append(nm)
    return COUNTRY.index(nm)
LANDNAME={'RE':'Reunion','JE':'Jersey','GG':'Guernsey','VI':'United States Virgin Islands','MP':'Northern Mariana Islands','MV':'Maldives','FM':'Federated States of Micronesia','SX':'Sint Maarten','VG':'British Virgin Islands','PM':'Saint Pierre and Miquelon','BL':'Saint Barthelemy','BQ':'Caribbean Netherlands','GU':'Guam','NR':'Nauru','AD':'Andorra','AG':'Antigua and Barbuda','MS':'Montserrat','NF':'Norfolk Island','SH':'Saint Helena','CX':'Christmas Island','WF':'Wallis and Futuna','CC':'Cocos Islands','PN':'Pitcairn Islands','TF':'French Southern Lands','AI':'Anguilla'}
rows=[[r[0],r[1],r[2],r[3],idx(r[4])] for r in new]+[[r[0],r[1],r[2],r[3],idx(r[4],r[5])] for r in out]
b=b''.join(struct.pack('<ii',round(r[1]*1000),round(r[2]*1000)) for r in rows)
j=lambda v:json.dumps(v,ensure_ascii=False,separators=(',',':'))
open(ROOT+'/game/towns.js','w',encoding='utf8').write("""// Made by tools/9_towns.py. The first %d are real towns from GeoNames (https://www.geonames.org), CC BY 4.0; the other %d are outposts of this game.
// They follow PLACE_ROWS in data.js and saves refer to towns by number: never change their order.
const TOWNS_REAL=%d;
{const N=%s.split('\\n'),b=atob('%s'),v=new DataView(Uint8Array.from(b,c=>c.charCodeAt(0)).buffer),S='%s',L=%s;
COUNTRY.push(...%s);
for(let i=0;i<N.length;i++)PLACE_ROWS.push([N[i],v.getInt32(i*8,true)/1000,v.getInt32(i*8+4,true)/1000,+S[i],0,L.charCodeAt(i)-48])}
"""%(len(new),len(out),len(new),j('\n'.join(r[0].replace('\n',' ') for r in rows)),base64.b64encode(b).decode(),''.join(str(r[3]) for r in rows),j(''.join(chr(48+r[4]) for r in rows)),j(extra)))
print(os.path.getsize(ROOT+'/game/towns.js'),'bytes')
