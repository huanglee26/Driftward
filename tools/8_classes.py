"""Classes, hybrids and their skills, from Wake Me There to real time. Writes game/classdata.js.
Turn effects become real-time ones: DEF up is a ward, an extra turn is haste, SP cost is cooldown, Taunt and Guard are a short ward."""
import os,re,json,subprocess,collections,zlib,glob
WMT=os.path.abspath(os.environ.get('WMT','../wake-me-there'));ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..'))
A=WMT+'/source/app/src/main/';JV=A+'java/app/wakemethere/';D=json.JSONDecoder()
node=lambda f,v:json.loads(subprocess.run(['node','-e',"const fs=require('fs'),vm=require('vm');const c=vm.createContext({window:{}});vm.runInContext(fs.readFileSync(process.argv[1],'utf8'),c);console.log(JSON.stringify(vm.runInContext(process.argv[2],c)))",A+'assets/'+f,v],capture_output=True,text=True,check=True).stdout)
CT=node('classtree-data.js','CT_DATA');HP=node('hybrids-data.js','HY_P')
one=lambda src:''.join(json.loads('"'+p.replace("\\'","'")+'"') for p in re.findall(r'"((?:[^"\\\n]|\\.)*)"',src))
SK={};W={}
for f in('CatalogHy','CatalogW2'):
    t=one(open(JV+f+'.java').read())
    for m in re.finditer(r'"((?:hy|w2)_\w+)":(?=\{"name")',t):
        try:SK[m.group(1)]=D.raw_decode(t[m.end():])[0]
        except ValueError:pass
# every literal in the server, for jobs and who owns which skill
def lits(src):
    for m in re.finditer(r'"(?:[^"\\\n]|\\.)*"(?:\s*\+\s*"(?:[^"\\\n]|\\.)*")*',src):
        s=one(m.group(0))
        if len(s)>300:yield s
JOB={};own=collections.defaultdict(list)
def add(k,c):
    if c not in own[k]:own[k].append(c)
for f in sorted(glob.glob(JV+'*.java')):
    src=open(f).read()
    if 'CatalogHy' in f:continue
    for s in lits(src):
        for key in('"trees":','"jobs":','"classes":'):
            for m in re.finditer(key,s):
                try:o=D.raw_decode(s[m.end():])[0]
                except ValueError:continue
                if not isinstance(o,dict):continue
                for k,t in o.items():
                    if key=='"trees":' and isinstance(t,dict):[add(n['skill'],k) for n in t.get('nodes',[]) if 'skill' in n]
                    elif key=='"jobs":' and isinstance(t,dict):
                        if 'hp' in t:JOB[k]=t
                        [add(i,k) for l,i in t.get('skills',[])]
                    elif isinstance(t,list):[add(a['skill'],k) for a in t if isinstance(a,dict) and 'skill' in a]
        for m in re.finditer(r'"(ct_\w+)":(?=\{"name")',s):
            try:[add(m.group(1),c) for c in D.raw_decode(s[m.end():])[0].get('cls',[])]
            except ValueError:pass
J2C={'warrior':'W','mage':'M','thief':'T','cleric':'C','archer':'AR','vampire':'VA','tamer':'TA','merchant':'ME','business':'ME','apothecary':'AP','gunner':'GU','smith':'BS','guardian':'GD','cartographer':'CA','wayfarer':'WF','stargazer':'SG','geomancer':'GE','chronomancer':'CH','hermit':'HE','pilgrim':'PI','bard':'BA'}
OWN={k:sorted({J2C[c] for c in v if c in J2C}) for k,v in own.items()}
for k,c in{'fireball':'M','blizzard':'M','bolt':'M','gale':'M','holy':'C','shadow':'VA','drain':'VA','cure':'C','haste':'CH','barrier':'GD','s_flare':'M','s_firestorm':'M','s_frostnova':'M','s_glacier':'M','s_chainbolt':'M','s_judgebolt':'M','s_cyclone':'GE','s_razorwind':'AR','s_radiance':'C','s_darkpulse':'VA','s_sleep':'BA','s_slow':'CH','s_silence':'CH','s_blind':'SG','s_berserk':'W','s_raise':'C','s_curaga':'C','s_protect':'GD','stonespike':'GE','tidal':'SG','meteor':'M','smokestep':'T','sanctuary':'C','t_wall':'GD'}.items():OWN[k]=sorted(set(OWN.get(k,[]))|{c})
# ---------- skills ----------
EL={'fire':'Fire','ice':'Ice','thunder':'Storm','wind':'Wind','light':'Light','dark':'Dark','earth':'Earth','water':'Water','arcane':'magic','weapon':'weapon','best':'elemental'}
ST={'burn':'Burn','freeze':'Freeze','stun':'Stun','poison':'Poison','slow':'Slow','blind':'Blind','charm':'Charm','sleep':'Sleep','silence':'Silence'}
f2=lambda v:int(v) if v==int(v) else round(v,2)
def convert(i,o,ult,lv):
    st=[];walk=lambda a:[(st.append(x),walk(x.get('then') or [])) for x in a if isinstance(x,dict) and 't' in x];walk(o.get('a',[]))
    n=(o['name']+' '+o['d']).lower();nm=o['name'].lower();h=zlib.crc32(i.encode());x={};dm=[q for q in st if q['t'] in('dmg','bomb','allatk','burst')];T=collections.Counter(q['t'] for q in st);by=lambda t:[q for q in st if q['t']==t]
    el='arcane';mag=False
    if dm:
        d=dm[0];ty=d.get('ty','weapon');tys=ty if isinstance(ty,list) else [ty];tys=['best' if re.match('rnd|best',t) else t for t in tys];el=tys[0];mag=d.get('k')=='magic'
        if len(tys)>1:x['els']=tys
        elif len(dm)>1 and isinstance(dm[1].get('ty'),list) and dm[1]['ty'][0]!=el and not re.match('rnd|best',dm[1]['ty'][0]):x['els']=[el,dm[1]['ty'][0]]
    else:el='light' if T['heal'] or T['cure'] or T['regen'] or T['barrier'] else 'weapon' if o['kind'] in('buff',) else 'dark' if o['kind']=='status' else 'arcane'
    pw=sum(q.get('pow',1.5)*q.get('hits',1)*(1 if k==0 else .6) for k,q in enumerate(dm));to=dm[0].get('to','one') if dm else o.get('to','one');rng,size=0,0;shape='buff'
    has=lambda r:re.search(r,nm)
    far=el in('bow','gun') or mag
    if dm:
        if to=='rnd':shape,rng,size='barrage',170,max(6,int(sum(q.get('hits',1) for q in dm)*(3 if ult else 2)))
        elif T['bomb'] or has('bomb|flask|grenade|mortar|shell'):shape,rng,size='spot',140,38 if to!='all' else 52
        elif has('charge|lunge|dash|rush|step|sprint|ride|gallop'):shape,rng,size='dash',92,13
        elif has('leap|dive|drop|jump|pounce'):shape,rng,size='leap',125,34 if not ult else 48
        elif has('ambush|shadow|behind|backstab|assassin|reap'):shape,rng='blink',125
        elif to=='all':
            if has('storm|rain|swarm|cloud|garden|field|shower|eclipse|blizzard|tempest|plague|winter|season'):shape,rng,size='field',140,44 if not ult else 58;x['dur']=3 if not ult else 4
            elif has('wave|beam|ray|line|road|tide|river|horizon|path|march'):shape,rng,size='line',160,22
            elif has('salvo|volley|scatter|barrage|arrows'):shape,rng,size='fan',165,7 if not ult else 13
            else:shape,rng,size=[('nova',0,56 if not ult else 92),('spot',140,40 if not ult else 58),('field',140,40 if not ult else 58),('fan',150,7 if not ult else 11)][h%(4 if far else 3)];x.update({'dur':3} if shape=='field' else {})
        elif far:shape,rng,size=[('line',165,8),('bolt',165,0),('spot',150,24),('bolt',165,0)][h%4] if not has('shot|arrow|round|bolt') else [('line',175,7),('bolt',175,0)][h%2]
        else:shape,rng,size=[('arc',44,0),('flurry',42,4),('spot',46,24),('arc',50,1),('line',84,12)][h%5]
        if shape=='spot':
            x['wait']=1.1 if T['bomb'] else (.5 if ult else .24)
            if ult or has('star|meteor|comet|fall|heaven|sky|moon'):x['fall']=1
    elif T['st'] or T['stun'] or T['mark'] or T['debuff'] or T['push'] or T['reveal'] or T['steal']:
        shape,rng,size=('nova',0,62 if not ult else 100) if o.get('to')=='all' or ult else ('spot',140,28);x.update({'wait':.16} if shape=='spot' else {});pw=.35
    p=0
    if shape!='buff':
        k=(1.6 if not ult else 2.7);p=pw*k
        if shape=='flurry':p=p*1.15/size
        if shape=='barrage':p=pw*(1.3 if not ult else 2.2)/size*1.6
        if shape=='fan':p=p*1.7/size
        if shape=='field':p=p*.33
        if T['bomb']:p*=1.25
    # support steps
    S={}
    for q in by('buff')+by('meta'):
        for a,v in (q.get('stats') or {}).items():
            v=v if isinstance(v,(int,float)) else 1.15;v=min(.45,max(.05,v-1))
            if a in('def','mdef','all','stats'):S['ward']=max(S.get('ward',0),.1+v)
            if a in('atk','mag','all','stats','dex','crit'):S['might']=max(S.get('might',0),v+.05)
            if a in('spd','all','stats'):S['haste']=max(S.get('haste',0),6)
    if T['barrier']:S['ward']=max(S.get('ward',0),by('barrier')[0].get('pct',.15)+.08)
    if T['guard'] or T['taunt'] or T['cut'] or T['reflect'] or T['counter']:S['ward']=max(S.get('ward',0),.22)
    if T['extra'] or T['chimes'] or T['rain']:S['haste']=max(S.get('haste',0),6)
    if T['rain']:S['might']=.2
    dur=10 if ult else 8
    if 'ward' in S:x['ward']=[f2(min(.7,S['ward']*(1.6 if ult else 1))),dur]
    if 'might' in S:x['might']=[f2(1+S['might']*(1.6 if ult else 1)),dur]
    if 'haste' in S:x['haste']=S['haste']+(4 if ult else 0)
    if T['counter'] or T['reflect']:x['thorns']=1
    if T['repeat'] or T['owe']:x['reload']=1
    if T['allatk'] and not dm:x['call']=1
    if T['next'] or T['hpcost']:x['focus']=f2(1+max([q.get('v',.5) for q in by('next')]+[.4 if T['hpcost'] else 0])+.1)
    if T['heal'] or T['rewind']:
        q=(by('heal')+by('rewind'))[0];v=min(1,(q.get('pct') or (.24 if o.get('to')!='party' else .2))*(1.7 if ult else 1))
        if shape=='buff':shape='heal';p=v if q['t']=='heal' else .4
        else:x['mend']=f2(v*.55)
    if T['regen']:x['regen']=[f2(min(.6,by('regen')[0].get('pct',.06)*6)),6]
    if T['cure']:x['cure']=1
    if re.search('reviv',o['d'].lower()):x['life']=[.6 if not ult else 1,45]
    if T['shred']:x['brk']=1+by('shred')[0].get('n',1)
    if T['mark'] or T['finish'] or T['debuff']:x['mark']=8
    if T['steal'] or T['loot']:x['steal']=1
    if T['reveal']:x['reveal']=1
    if T['push']:x['kb']=220
    if re.search('absorb',o['d'].lower()):x['drain']=.1 if not ult else .22
    if by('next') and by('next')[0].get('crit') and shape in('arc','blink','dash'):x['crit']=1
    a=''
    if T['stun']:a,c='stun',1
    elif T['st']:q=by('st')[0];a=(q.get('st') or ['slow'])[0];c=min(1,q.get('ch',.6)*1.2+.1)
    elif T['burst']:a,c='poison',1
    if a in ST:x['st']=a;x['ch']=f2(c)
    if shape=='buff' and not any(k in x for k in('ward','might','haste','focus','reload','call','regen','cure','life')):x['ward']=[.25,dur];x['might']=[1.15,dur]
    sup=shape in('buff','heal');ty='support' if sup else 'ailment' if not dm else 'magic' if mag else 'attack'
    sp=o.get('sp',12);cd=38+(h%9) if ult else 3+sp*.38
    if not ult and any(k in x for k in('ward','might','haste','regen')):cd=max(cd,15 if sup else 11)
    if not ult and shape=='heal':cd=max(cd,14)
    if 'reload' in x or 'life' in x:cd=max(cd,45)
    if ult:x['ult']=1
    x['ty']=ty;en=EL.get(el,el);en2=(' and '+EL.get(x['els'][1],x['els'][1])) if 'els' in x and len(x['els'])==2 else '';d='Deals '+('elemental' if len(x.get('els',[]))>2 else en+en2)+' damage'
    if ty=='ailment':d='Casts'
    b=[]
    if not sup:b.append({'bolt':d+' to one enemy.','fan':d+f' with {size} shots in a spread.','line':d+' to every enemy in a line.','spot':d+(' in an area after a moment.' if T['bomb'] else ' in an area.' if d!='Casts' else ' on an area.'),'field':d+f' in an area for {x.get("dur",3)} seconds.','nova':d+(' to enemies around you.' if d!='Casts' else ' on enemies around you.'),'arc':d+(' all around you.' if size==1 else ' in front of you.'),'flurry':f'{size} rapid hits in front of you.','barrage':f'{size} shots seek nearby enemies.','dash':'Dash through enemies.','blink':'Appear behind an enemy and strike.','leap':'Leap up and crash down. Nothing can hit you in the air.'}[shape])
    if shape=='heal':b.append(f'Restores {round(p*100)}% of your HP.')
    if 'mend' in x:b.append(f'Restores {round(x["mend"]*100)}% of your HP.')
    if 'regen' in x:b.append(f'Restores {round(x["regen"][0]*100)}% HP over 6 seconds.')
    if 'ward' in x:b.append(f'Absorbs damage up to {round(x["ward"][0]*100)}% of your HP for {x["ward"][1]} seconds.')
    if 'might' in x:b.append(f'Damage +{round(x["might"][0]*100-100)}% for {x["might"][1]} seconds.')
    if 'haste' in x:b.append(f'Move and attack faster for {x["haste"]} seconds.')
    if 'focus' in x:b.append(f'Your next skill deals {round(x["focus"]*100-100)}% more.')
    if 'life' in x:b.append(f'For {x["life"][1]} seconds, survive one deadly blow with {round(x["life"][0]*100)}% HP.')
    if 'thorns' in x:b.append('Attackers take damage back.')
    if 'reload' in x:b.append('Readies every other skill, except ultimates.')
    if 'cure' in x:b.append('Removes ailments.')
    if 'steal' in x:b.append('Steals Lumens.')
    if 'drain' in x:b.append(f'Restores {round(x["drain"]*100)}% of your HP.')
    if 'brk' in x:b.append(f'Breaks {x["brk"]} shields.')
    if 'crit' in x:b.append('Always a critical hit.')
    if 'reveal' in x:b.append('Reveals weaknesses.')
    if 'mark' in x:b.append('Targets take 30% more damage for 8 seconds.')
    if 'kb' in x:b.append('Knocks enemies back.')
    if 'st' in x:b.append(('May inflict ' if x['ch']<1 else 'Inflicts ')+ST[x['st']]+'.')
    return [o['name'].replace("'","’"),el,shape,f2(rng),f2(size),f2(round(cd,1)),f2(p),lv,' '.join(b),x]
rows={}
for i,o in SK.items():
    if i.startswith('w2_'):rows[i]=convert(i,o,i[-1]=='6' and i not in('w2_pi_6x',),[4,8,14,20,28,38][int(i[-1])-1]);OWN[i]=[i.split('_')[1].upper()]
    else:rows[i]=convert(i,o,bool(o.get('ult')),999)
MAN={'meteor':['Meteor','fire','spot',150,44,11,4.4,30,'A meteor strikes a wide area. May inflict Burn.',{'wait':.5,'fall':1,'st':'burn','ch':.6,'ty':'magic'}],
 'smokestep':['Smoke Step','dagger','blink',130,0,9,2.2,18,'Vanish and strike from behind. Inflicts Blind.',{'st':'blind','ch':1,'haste':3,'ty':'attack'}],
 'sanctuary':['Sanctuary','light','heal',0,0,30,.35,34,'Restores 35% of your HP. Absorbs damage up to 30% of your HP for 10 seconds.',{'ward':[.3,10],'ty':'support'}]}
rows.update(MAN)
# ---------- classes ----------
K={'HP':'hp','ATK':'atk','DEF':'def','MAG':'mag','SP':'cdr','MDEF':'mdef','SPD':'spd','Crit':'crit'}
SP={'Iron Will':[['surv',1]],'Counter':[['counter',.2]],'Element Mastery':[['weak',.1]],'Mana Flow':[['cdr',.05]],'Light Fingers':[['steal',.15]],'Evasion':[['eva',.06]],'Healer’s Grace':[['heal',.2]],'Holy Ward':[['mdef',.1]],'Eagle Eye':[['critDmg',.25]],'First Arrow':[['opener',.2]],'Night Power':[['dmg',.1,'night']],'Blood Thirst':[['drain',.02]],'Monster Bond':[['pet',.25]],'Seal Sense':[['seal',.1]],'Haggler':[['shop',.15]],'Lucky Coin':[['lum',.25]],'Item Lore':[['heal',.15]],'Herb Finder':[['killHeal',.03]],'Armour Piercer':[['pierce',.3]],'Quick Reload':[['killCd',1]],'Master Refiner':[['refine',.15]],'Seal Forger':[['seal',.05]],'Stalwart':[['ailRes',.25]],'Long Taunt':[['buffLen',.25]],'Surveyor’s Eye':[['reveal',1]],'Field Notes':[['xp',.1]],'Second Wind':[['wind2',.2]],'Light Pack':[['killHeal',.03]],'Star Chart':[['cdr',.1,'night']],'Clear Sky':[['noBlind',1]],'Weather Sense':[['mag',.1,'wet']],'Terrain Bond':[['all',.05]],'Quick Hands':[['cdr',.06]],'Steady Clock':[['noSlow',1]],'Inner Calm':[['ailRes',.2]],'Frugal':[['buffLen',.2]],'Devotion':[['heal',.15]],'Steady Faith':[['noSilence',1]],'Long Song':[['buffLen',.3]],'Crowd Favour':[['shop',.1]]}
names=collections.defaultdict(list);more=json.loads(re.search(r'=(\{.*\});',open(ROOT+'/game/skilldata.js').read(),re.S).group(1));hand=dict(re.findall(r"^ (\w+):\[['\"]([^,]+?)['\"],",open(ROOT+'/game/skills.js').read(),re.M))
for k,v in[*hand.items(),*((k,v[0]) for k,v in more.items()),*((k,v[0]) for k,v in rows.items() if not k.startswith('hy_'))]:names[v.replace('’',"'").lower()].append(k)
C={};AVG={s:sum(j[s] for j in JOB.values())/len(JOB) for s in('hp','atk','def','mag','mdef','spd')}
for key,c in CT['classes'].items():
    ids=[]
    for n in c['skills']:
        l=names[n[0].replace('’',"'").lower()];pref=[k for k in l if k.startswith('w2_'+key.lower()+'_')] or [k for k in l if key in OWN.get(k,[])] or l
        assert pref,(key,n[0]);ids.append(pref[0]);OWN[pref[0]]=sorted(set(OWN.get(pref[0],[]))|{key})
    j=JOB[[a for a,b in J2C.items() if b==key and a in JOB][0]];sp=[]
    for s in c['specials']:
        assert s[0] in SP,s;sp.append([s[0],SP[s[0]]])
    C[key]={'name':c['name'],'arms':j['arms'],'base':{s:f2(.7+.3*j[s]/AVG[s]) for s in AVG},'stats':[K[s] for s in c['stats']],'sp':sp,'skills':ids,'cap':c['cap'],'ring':c['ring']}
# ---------- hybrids ----------
def mods(l,k=1):
    out=[]
    for q in l:
        t,v,w=q['t'],q.get('v',.1) or .1,{'low':'low','night':'night','rain':'wet','storm':'wet','guard':'ward','pet':'pet'}.get(q.get('w') or '','')
        v=abs(v if isinstance(v,(int,float)) else .1)
        if q.get('each') or q.get('per'):v=min(q.get('cap',.15),.15)*.5
        elif q.get('w') and not w:v*=.6
        a={'stat':({'stats':'all','sp':'cdr','dex':'crit'}.get(q.get('k'),q.get('k') or 'all'),v),'heal':('heal',v),'srv':('refine' if 'refine' in q.get('k','') else 'lum',.1),'drain':('drain',max(.01,v*.12)),'longer':('buffLen',.2),'coins':('lum',v),'petstat':('pet',v),'taken':('def',v),'eva':('eva',v),'proc':('basic',.12),'crit':('crit',v*.7),'steal':('steal',v),'stchance':('stch',v),'regen':('regen',.004),'shop':('shop',v),'walkx':('spd',.04),'drops':('drops',.25),'spcost':('cdr',v*.7),'shred':('shred',1),'stres':('ailRes',v),'res':('mdef',.08),'rally':('pet',v),'exp':('xp',v),'endure':('surv',1),'critdmg':('critDmg',v),'splash':('splash',v),'opener':('opener',.12),'gear':('atk',.05),'reveal':('reveal',1),'prio':('spd',.05),'firstcrit':('firstcrit',1),'firstskill':('skill',.08),'cover':('def',.06),'counter':('counter',v),'pierce':('pierce',.2),'sure':('crit',.05),'taunt':('def',.05),'overheal':('heal',.1),'seal':('seal',v),'finish':('finish',v),'beam':('mag',.06),'bless':('mdef',.05),'vow':('skill',.1),'killatk':('dmg',.05),'runes':('weak',.1),'defdown':('pierce',.12),'killsp':('killCd',1),'cleanse':('ailRes',.15),'restfull':('killHeal',.03),'forgedel':('refine',.1),'itemguard':('def',.04),'itembar':('heal',.12),'onhit':('stch',.1),'flavor':('stch',.08),'gunfx':('stch',.08),'blood':('drain',.012),'hitdef':('def',.06),'drainpush':('drain',.012),'faith':('heal',.1),'faithrest':('heal',.1),'lightheal':('heal',v),'sell':('lum',v),'golem':('pet',.12),'revive':('pet',.12),'petbuff':('pet',.12)}.get(t)
        if t=='dmg':a=('mag',v) if q.get('f')=='magic' else ('basic',v) if q.get('f') in('basic','melee') else ('marked',v) if q.get('marked') else ('dmg',v*.7)
        if not a:a=('cdr',.04)
        if a[0]=='hp' and not a[1]:continue
        nv=a[1]*k if a[0] not in('surv','reveal','shred','firstcrit','killCd') else a[1];out.append([a[0],round(nv,4)]+([w] if w else []))
    return out[:2] or [['all',.03]]
H={};SH={'hp','atk','def','mag','mdef','spd','cdr','crit'}
for key,h in CT['hybrids'].items():
    a,b=key.split('|');q='hy_%s_%s'%(a.lower(),b.lower());p=HP[q];A1,B1=C[a]['stats'],C[b]['stats'];s2=B1[0] if B1[0]!=A1[0] else B1[1]
    H[key]=[h['name'],h['legend'],h['role'],mods(p['sig'],1.4),[[x[0],mods(m)] for x,m in zip(h['p'],p['p'])],[q+'_1',q+'_2'],q+'_u',[A1[0],s2]]
    for s in(q+'_1',q+'_2',q+'_u'):assert s in rows,s
J=lambda v:json.dumps(v,ensure_ascii=False,separators=(',',':'))
R=lambda d:'{\n'+',\n'.join(J(k)+':'+J(v) for k,v in d.items())+'}'
OWN={k:v for k,v in OWN.items() if v and (k in hand or k in more or k in rows)}
print(len(C),'classes,',len(H),'hybrids,',len(rows),'skills;',collections.Counter(r[2] for r in rows.values()),'no owner:',[k for k in[*hand,*more] if k not in OWN][:9])
open(ROOT+'/game/classdata.js','w').write('// Made by tools/8_classes.py from Wake Me There.\n// class: name, weapons, base stats (1 is average), main stats, specials [name, [[effect, value, when]]], six skills, capstone\nconst CLASSES='+R(C)+';\n// hybrid: name, legend, role, signature, passives, skills, ultimate, main stats\nconst HYBRIDS='+R(H)+';\nconst SKILL_CLASS='+R(rows)+';\n// which classes a skill belongs to\nconst SKILL_OWN='+J(OWN)+';\n')
