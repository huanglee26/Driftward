"""Collects every monster's own abilities from Wake Me There, gives each a real-time form and writes game/monskills.js."""
import os,re,json,subprocess,collections,zlib
WMT=os.path.abspath(os.environ.get('WMT','../wake-me-there'));ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..'))
js=r'''const fs=require('fs'),vm=require('vm'),d=process.argv[1];const ctx=vm.createContext({ABIL:{},ABIL_OWN:{}});let bad=0;
for(const f of fs.readdirSync(d).filter(f=>f.endsWith('.js'))){const s=fs.readFileSync(d+f,'utf8');const re=/(?:var (ABIL(?:_OWN)?) = |Object\.assign\((ABIL(?:_OWN)?), )\{/g;let m;while(m=re.exec(s)){let i=re.lastIndex-1,n=0,q='',j=i;for(;j<s.length;j++){const c=s[j];if(q){if(c==='\\')j++;else if(c===q)q=''}else if(c==='"'||c==="'")q=c;else if(c==='/'&&s[j+1]==='/')j=s.indexOf('\n',j);else if(c==='{')n++;else if(c==='}'&&!--n)break}
 try{vm.runInContext('Object.assign('+(m[1]||m[2])+','+s.slice(i,j+1)+')',ctx)}catch(e){bad++}}}
console.log(JSON.stringify({own:ctx.ABIL_OWN,base:ctx.ABIL,bad}))'''
o=json.loads(subprocess.run(['node','-e',js,WMT+'/source/app/src/main/assets/'],capture_output=True,text=True,check=True).stdout)
data=open(ROOT+'/game/data.js').read();rows=[json.loads(l.rstrip(',')) for l in data[data.index('MON_ROWS=[')+10:data.index('const LANDS')].split('\n') if l.startswith('["')]
KEEP={'fire','ice','thunder','wind','water','earth','light','dark'};out={};forms=collections.Counter()
for r in rows:
    i,shape=r[0],r[10];ab=o['own'].get(i) or o['base'].get(shape) or [];L=[]
    for k,a in enumerate(ab):
        a=list(a)+[None]*6;name,kind,x,pw,to,ex=a[:6];ex=ex if isinstance(ex,dict) else {};h=zlib.crc32((i+name).encode());all_=to=='all'
        el=x if x in KEEP else '';st=ex.get('st') or('poison' if ex.get('poison') else '');n=name.lower()
        if kind in('buff','heal'):form='self'
        elif kind=='drain':form='bite'
        elif re.search('cloud|smoke|mist|fog|storm|swarm|rain|spores',n) and kind!='hit':form='field'
        elif re.search('song|cry|lament|scream|keening|wail|shriek|sob|laugh',n) and kind!='hit':form='nova'
        elif re.search('breath|flame|spray|blast',n) :form='fan'
        elif re.search('wave|tide|beam|ray|charge|rush|path|horn|roar',n):form='line'
        elif re.search('quake|stomp|slam|crush|fist|club|hammer|boulder|leap|dive|drop',n):form='slam' if kind=='hit' else 'spot'
        elif kind=='hit':form=('nova','slam')[h%2] if all_ else ('rush','slam','bite')[h%3]
        elif kind=='status':form=('spot','nova')[h%2]
        else:form=('field','nova','barrage')[h%3] if all_ else ('bolt','barrage','spot','fan')[h%4]
        el=el or ('' if kind in('hit','drain','buff','heal') else 'dark' if shape in('ghost',) else 'arcane')
        L.append([name,form,el,round(float(pw or 0),2),st,round(float(ex.get('ch',1 if st else 0)),2),(x if kind=='buff' else 'heal' if kind=='heal' else '')]);forms[form]+=1
    if L:out[i]=L[:3]
print(len(out),'monsters,',sum(map(len,out.values())),'skills, own:',sum(1 for r in rows if r[0] in o['own']),dict(forms),'unread blocks:',o['bad'],'none:',[r[0] for r in rows if r[0] not in out][:9])
J=lambda v:json.dumps(v,ensure_ascii=False,separators=(',',':'))
open(ROOT+'/game/monskills.js','w').write("// Made by tools/7_monster_skills.py from Wake Me There. monster: [name, form, element, power, ailment, chance, self effect]\nconst MON_SKILLS={\n"+',\n'.join(J(k)+':'+J(v) for k,v in out.items())+'};\n')
