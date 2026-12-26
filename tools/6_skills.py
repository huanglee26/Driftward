"""Turns Wake Me There's turn-based skills into real-time ones and writes game/skilldata.js.
Name, element, power and effects come from Wake Me There; FORM below says how each one works in real time.
The 34 skills written by hand in game/skills.js (SKILL_ROWS) are left out here."""
import os,re,json
WMT=os.path.abspath(os.environ.get('WMT','../wake-me-there'));ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..'))
s=open(WMT+'/source/app/src/main/java/app/wakemethere/Hero.java').read();s=re.sub(r'"\s*\n\s*\+\s*"','',s).replace('\\"','"')
D=json.JSONDecoder();W={}
for m in re.finditer(r'"(\w+)":(?=\{"name")',s):
    try:o,_=D.raw_decode(s[m.end():])
    except Exception: continue
    if 'sp' in o and o.get('kind') not in('accessory','item',None): W.setdefault(m.group(1),o)
hand=set(re.findall(r"^ (\w+):\[",open(ROOT+'/game/skills.js').read(),re.M))
# id: shape range size [extras]. Shapes are explained in game/skills.js.
FORM='''
guard buff ward=.3,8 | focus buff focus=1.7 | swift flurry 40 3 | steal arc 38 0 steal=1 | venom arc 40 0 | bless heal 0 0 regen=.35,6 | revive buff life=.5,30 | bolt spot 150 16
holy spot 150 24 fall | cure heal | purify heal ward=.12,6 | t_wall buff ward=.45,12 | t_unbreak buff ward=.75,10 | t_reckless arc 48 0 | t_rampage flurry 46 6 | t_breaker arc 40 0
t_inferno field 150 60 dur=5 | t_deathmark blink 130 | t_piercer line 180 8 | t_arrowstorm barrage 175 7 | t_mug dash 80 11 steal=1 | t_smokescreen nova 0 54 | t_regen heal 0 0 regen=.55,8
t_holynova nova 0 88 | t_smite spot 120 18 fall | t_blessmag buff might=1.35,12 | t_resurrect buff life=1,60 | c_holyblade arc 60 1 | c_dualcast barrage 160 4 | c_shadowclone flurry 48 8
c_headshot line 190 8 | c_chakra flurry 34 4 | aim line 170 6 | volley fan 150 5 | pinshot bolt 170 | huntmark bolt 170 0 mark=8 | a_eagle leap 130 24 | a_rain barrage 180 16 | a_trap field 120 24 dur=5
a_wind fan 160 5 | bite arc 34 0 | batswarm barrage 160 6 | nightveil buff haste=10 | feast nova 0 70 | v_mist buff ward=.35,6 haste=6 | v_charm spot 130 22 | v_blood field 150 46 dur=4 | v_drainall bolt 150
lash arc 56 0 | bond heal | packhowl buff might=1.3,12 | stampede line 170 24 | m_tame spot 120 18 | m_crack nova 0 54 | m_wild buff haste=12 | m_lord barrage 180 14
cointoss bolt 150 | appraise bolt 160 0 reveal=1 | goldrush nova 0 50 steal=1 | jackpot barrage 170 12 | r_barter spot 130 20 | r_vault buff ward=.4,12 | r_rich field 140 36 dur=3 | r_tycoon spot 110 44 fall
brew heal | toxicflask field 140 30 dur=4 | mist heal 0 0 regen=.45,6 | panacea heal ward=.2,8 | p_acid spot 140 24 | p_smoke spot 130 36 | p_elixir heal regen=.4,8 | p_bomb spot 150 54 fall
snipe line 200 6 | flashround nova 0 60 | overdrive barrage 185 14 | g_pierce line 190 9 | g_frost bolt 180 | g_blast spot 150 32 fall | g_rail line 210 16
invest buff might=1.3,12 | takeover flurry 38 4 steal=1 | bribe spot 120 18 | dividend heal 0 0 regen=.5,8 | b_merger nova 0 48 | b_audit arc 42 0 reveal=1 | b_bonus buff haste=12 | b_ipo nova 0 92
c_rangerlord barrage 190 18 | c_windwalker fan 180 9 | c_nosferatu nova 0 90 | c_bloodlord blink 140 | c_beastlord nova 0 84 | c_dragontamer fan 170 13 | c_tycoon barrage 180 16 | c_guildmaster field 130 56 dur=4
c_alchemist heal ward=.4,10 | c_plague field 150 58 dur=6 | c_deadeye line 220 7 | c_artillery field 180 56 dur=4 | c_ceo nova 0 86 | c_mogul heal regen=.5,8
forge arc 40 0 | temper buff ward=.3,10 | masterwork spot 60 34 | s_anvil spot 130 36 fall | s_quench heal | s_spark fan 120 7 | s_titan spot 50 40 | c_legend leap 120 48 | c_rune nova 0 80
s_flare spot 150 26 | s_frostnova nova 0 52 | s_glacier line 140 13 | s_chainbolt chain 140 7 | s_judgebolt spot 160 30 fall | s_cyclone field 150 40 dur=4 pull=38 | s_radiance nova 0 74
s_sleep spot 140 40 | s_slow spot 150 30 | s_silence spot 150 34 | s_blind spot 140 46 | s_protect buff ward=.35,12 | s_berserk buff might=1.6,8 | s_raise buff life=.4,45 | s_curaga heal
ct_warcry buff might=1.2,16 | ct_leap leap 140 40 | ct_nova nova 0 84 | ct_shadowcut blink 130 crit=1 | ct_gale line 190 9 | ct_alphacall buff call=1 | ct_smoke nova 0 64 | ct_life buff life=1,90 | ct_reload buff reload=1 | ct_anvil buff ward=.4,12 thorns=1'''
EL={'fire':'Fire','ice':'Ice','thunder':'Storm','wind':'Wind','light':'Light','dark':'Dark','arcane':'magic','coin':'coin','fist':'fist'}
ST={'burn':'Burn','freeze':'Freeze','stun':'Stun','poison':'Poison','slow':'Slow','blind':'Blind','charm':'Charm','sleep':'Sleep','silence':'Silence'}
ULT_SKIP={'t_resurrect','ct_life','t_rampage','ct_smoke','ct_reload','ct_anvil','s_raise','s_radiance','s_curaga','t_unbreak'}
rows=[];f=lambda v:int(v) if v==int(v) else round(v,2)
for part in FORM.replace('\n',' | ').split('|'):
    t=part.split()
    if not t: continue
    i,shape=t[0],t[1]
    if i in hand: continue
    o=W[i];nums=[float(x) for x in t[2:] if re.match(r'^[\d.]+$',x)]+[0,0];rng,size=nums[:2];x={}
    for e in t[2:]:
        if e=='fall': x['fall']=1
        elif '=' in e: k,v=e.split('=');v=[float(q) for q in v.split(',')];x[k]=f(v[0]) if len(v)==1 else [f(q) for q in v]
    sp=o['sp'];kind=o['kind'];pow_=o.get('pow',1) or 1;ult=(sp>=18 and i not in ULT_SKIP) or i in('c_headshot','v_blood','c_windwalker')
    els=(o.get('type') or '').split(',');el=els[0] or ('light' if kind in('heal','buff','cure','revive') else 'arcane')
    if len(els)>1:x['els']=els
    if ult:x['ult']=1
    for k in('brk','reveal','crit'):
        if o.get(k):x[k]=int(o[k])
    if o.get('drain'):x['drain']=.12 if not ult else .25
    st=o.get('st') or('poison' if o.get('poison') else '');ch=o.get('ch',1)
    if st:x['st']=st;x['ch']=min(1,round(ch*1.35+.1,2)) if kind!='status' else min(1,round(ch+.25,2))
    hits=o.get('hits',1)
    # power: turn power times real-time factor; many-hit shapes share it out
    p=pow_*(1.6 if not ult else 3)
    if shape=='flurry':p=pow_*hits*1.6/size
    if shape=='barrage':p=pow_*hits*(1.15 if not ult else 1.7)/size
    if shape=='fan':p=pow_*(1.5 if not ult else 2.4)/max(1,size/3.4)
    if shape=='field':p=pow_*(.62 if not ult else .95)
    if kind=='status':p=.35
    if shape=='heal':p=0 if x.get('regen') and i not in('p_elixir','c_mogul') else min(1,pow_*(.2 if not ult else .36))
    if i in('purify','panacea'):p=pow_*.3
    if shape=='buff':p=0
    if shape in('spot',) and 'fall' in x: x['wait']=.5 if ult else .32
    elif shape=='spot':x['wait']=.16
    cd=round(2.5+sp*.42+(1.5 if kind in('status','buff') else 0)+(3 if kind in('heal','cure') else 0),1) if not ult else 30+sp
    dur=max([x[k][1] if isinstance(x[k],list) else x[k] for k in('ward','haste','might','regen') if k in x]+[0])
    if dur and not ult:cd=max(cd,dur+(8 if 'ward' in x or 'regen' in x else 6))
    if kind in('heal','cure') and not ult:cd=max(cd,12)
    if kind=='cure':x['cure']=1
    if 'life' in x:cd=90
    if 'reload' in x or 'call' in x:cd=40
    ty='support' if kind in('heal','buff','cure','revive') else 'ailment' if kind=='status' else 'magic' if kind=='magic' else 'attack'
    x['ty']=ty
    dm='Deals '+(EL.get(el,el)+(' and '+EL.get(els[1],els[1]) if len(els)>1 else '')+(', '+EL[els[2]] if len(els)>2 else ''))+' damage'
    T={'bolt':dm+' to one enemy.','fan':dm+f' with {int(size)} shots in a spread.','line':dm+' to every enemy in a line.','spot':dm+' in an area.','field':dm+f' in an area for {int(x.get("dur",3))} seconds.','nova':dm+' to enemies around you.','arc':dm+(' all around you.' if size==1 else ' in front of you.'),'flurry':f'{int(size)} rapid hits in front of you.','barrage':f'{int(size)} shots seek nearby enemies.','dash':'Dash through enemies.','blink':'Appear behind an enemy and strike.','leap':'Leap up and crash down. Nothing can hit you in the air.','chain':f'Jumps between up to {int(size)} enemies.','heal':(f'Restores {round(p*100)}% of your HP.' if p else ''),'buff':''}[shape]
    if kind=='status':T={'spot':'Casts on an area.','nova':'Casts on enemies around you.','field':'Sets a trap for 5 seconds.'}[shape]
    b=[T] if T else []
    if 'regen' in x:b.append(f'Restores {round(x["regen"][0]*100)}% HP over {x["regen"][1]} seconds.')
    if 'ward' in x:b.append(f'Absorbs damage up to {round(x["ward"][0]*100)}% of your HP for {x["ward"][1]} seconds.')
    if 'haste' in x:b.append(f'Move and attack faster for {x["haste"]} seconds.')
    if 'might' in x:b.append(f'Damage +{round(x["might"][0]*100-100)}% for {x["might"][1]} seconds.')
    if 'focus' in x:b.append('Your next skill deals 70% more.')
    if 'life' in x:b.append(f'For {x["life"][1]} seconds, survive one deadly blow with {round(x["life"][0]*100)}% HP.')
    if 'thorns' in x:b.append('Attackers take damage back.')
    if 'reload' in x:b.append('Readies every other skill, except ultimates.')
    if 'call' in x:b.append('Your whole party strikes at once.')
    if 'cure' in x:b.append('Removes ailments.')
    if 'steal' in x:b.append('Steals Lumens.')
    if x.get('drain'):b.append(f'Restores {round(x["drain"]*100)}% of your HP.')
    if x.get('brk'):b.append(f'Breaks {x["brk"]} shields.')
    if x.get('crit'):b.append('Always a critical hit.')
    if x.get('reveal'):b.append('Reveals its weaknesses.')
    if 'mark' in x:b.append('It takes 30% more damage for 8 seconds.')
    if 'pull' in x:b.append('Pulls enemies in.')
    if st:b.append(('May inflict ' if x['ch']<1 else 'Inflicts ')+ST[st]+'.')
    rows.append([i,o['name'],el,shape,f(rng),f(size),f(cd),f(p),0,' '.join(b),x,sp*(1+pow_*.4)])
# learn order: cheap and simple skills first, spread over levels 3 to 60
for u,lo,hi in((0,3,60),(1,10,60)):
    r=sorted((q for q in rows if bool(q[10].get('ult'))==bool(u)),key=lambda q:(q[11],q[0]))
    for k,q in enumerate(r):q[8]=round(lo+(hi-lo)*k/(len(r)-1))
J=lambda v:json.dumps(v,ensure_ascii=False,separators=(',',':'))
missing=set(W)-hand-{r[0] for r in rows};print(len(rows),'converted;',len(hand),'by hand; not converted:',sorted(missing))
open(ROOT+'/game/skilldata.js','w').write('// Made by tools/6_skills.py from Wake Me There. id: name, damage type, shape, range, size, cooldown, power, level, text, extra\nconst SKILL_MORE={\n'+',\n'.join(J(r[0])+':'+J(r[1:11]) for r in rows)+'};\n')
