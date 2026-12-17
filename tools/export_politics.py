# Exports data-hoi4-politics.js (leaders, parties, ideas) from a local HOI4 install and converts the sprites it uses into PNGs.
# Edit R below to your HOI4 folder and pass our tags as arguments, e.g. python export_politics.py GER SOV GBR. The PNGs are Paradox's art and are NOT committed.
import re,os,glob,json,sys
from PIL import Image
R=os.path.expanduser('~/mnt/Hearts of Iron IV/')
OUT=R+'_invicta_export/'
os.makedirs(OUT+'hoi',exist_ok=True)
def rd(f):return open(f,encoding='utf-8-sig',errors='ignore').read()
def tok(t):
    t=re.sub(r'#[^\n]*','',t)
    return re.findall(r'"[^"]*"|[{}=<>]|[^\s{}=<>"]+',t)
def parse(t):
    T=tok(t);i=0
    def block():
        nonlocal i
        L=[]
        while i<len(T):
            k=T[i]
            if k=='}':i+=1;return L
            i+=1
            if i<len(T) and T[i] in('=','<','>'):
                i+=1
                if i<len(T) and T[i]=='{':
                    i+=1;L.append((k,block()))
                else:
                    L.append((k,T[i].strip('"')));i+=1
            else:L.append((None,k.strip('"')))
        return L
    return block()
def g(L,k):
    for a,b in L:
        if a==k:return b
def ga(L,k):return [b for a,b in L if a==k]
# --- localisation
LOC={}
for f in glob.glob(R+'localisation/english/*_l_english.yml'):
    for m in re.finditer(r'^\s*([\w\.\-]+):\d*\s+"(.*)"\s*$',rd(f),re.M):LOC[m.group(1)]=m.group(2)
# --- sprites
SPR={}
for f in glob.glob(R+'interface/*.gfx'):
    t=rd(f)
    for m in re.finditer(r'name\s*=\s*"?([\w\-]+)"?[^}]*?texturefile\s*=\s*"([^"]+)"(?:[^}]*?noOfFrames\s*=\s*(\d+))?',t,re.I|re.S):
        SPR.setdefault(m.group(1),(m.group(2).replace('\\\\','/').replace('\\','/').replace('//','/'),int(m.group(3) or 1)))
# --- ideologies
IDG={}
for f in glob.glob(R+'common/ideologies/*.txt'):
    for a,b in (g(parse(rd(f)),'ideologies') or []):
        for ta,tb in (g(b,'types') or []):IDG[ta]=a
# --- ideas: token -> (slot,category)
IDEA={}
for f in glob.glob(R+'common/ideas/*.txt'):
    P=g(parse(rd(f)),'ideas') or []
    for cat,items in P:
        if not isinstance(items,list):continue
        for iid,body in items:
            if isinstance(body,list):IDEA.setdefault(iid,(cat,g(body,'picture')))
CH={}
for f in glob.glob(R+'common/characters/*.txt'):
    for cid,body in (g(parse(rd(f)),'characters') or []):
        if not isinstance(body,list):continue
        c={'name':g(body,'name')}
        pr=g(body,'portraits')
        if pr:
            for ptype,pv in pr:
                if isinstance(pv,list) and g(pv,'large'):c.setdefault('portrait',g(pv,'large'))
        cl=g(body,'country_leader')
        if cl:c['ideology']=g(cl,'ideology');c['expire']=g(cl,'expire')
        adv=g(body,'advisor')
        if adv:c['slot']=g(adv,'slot');c['token']=g(adv,'idea_token')
        CH[cid]=c
# alias: our tag -> HOI4 tag
AL={'ESP':'SPR','SVK':'SLO','IRL':'IRE','NED':'HOL','GBR':'ENG','IRN':'PER','FFR':'FRA'}
def hist(tag):
    fs=glob.glob(R+'history/countries/'+tag+' - *.txt')
    return parse(rd(fs[0])) if fs else None
def daten(k):
    try:p=[int(x) for x in k.split('.')];return tuple(p+[0]*(3-len(p)))[:3]
    except:return None
def state(L,date):
    S={'ideas':[], 'chars':[], 'pol':{}, 'pop':{}}
    def apply(L):
        for a,b in L:
            if a=='set_politics' and isinstance(b,list):S['pol'].update({x:y for x,y in b if isinstance(y,str)})
            elif a=='set_popularities' and isinstance(b,list):S['pop']={x:float(y) for x,y in b if re.match(r'^[\d.]+$',str(y))} or S['pop']
            elif a=='add_ideas':
                v=[b] if isinstance(b,str) else [y for x,y in b if x is None]
                S['ideas']+=v
            elif a=='remove_ideas':
                v=[b] if isinstance(b,str) else [y for x,y in b if x is None]
                S['ideas']=[i for i in S['ideas'] if i not in v]
            elif a=='recruit_character':S['chars'].append(b)
            elif a=='create_country_leader' and isinstance(b,list):S['cl']={'name':g(b,'name'),'picture':g(b,'picture'),'ideology':g(b,'ideology')}
            elif a=='set_country_flag':pass
    apply([x for x in L if not (daten(x[0] or '') )])
    for a,b in L:
        d=daten(a or '')
        if d and d<=date and isinstance(b,list):apply(b)
    return S
DATES={'1939':(1939,8,1),'1941':(1941,1,1)}
res={}
tags=sys.argv[1:]
used_sprites=set();used_portraits=set()
for ot in tags:
    tag=AL.get(ot,ot);H=hist(tag)
    if not H:print('no history',ot);continue
    res[ot]={}
    for sid,date in DATES.items():
        S=state(H,date);rp=S['pol'].get('ruling_party')
        leader=None
        for c in S['chars']:
            ch=CH.get(c)
            if ch and ch.get('ideology') and IDG.get(ch['ideology'])==rp and 'slot' not in ch and (not ch.get('expire') or daten(ch['expire'])>date):
                leader={'name':LOC.get(ch['name'],ch['name']),'portrait':ch.get('portrait'),'sub':ch['ideology']}
        if not leader and 'cl' in S:
            cl=S['cl'];leader={'name':LOC.get(cl['name'],cl['name']),'portrait':None,'pic':cl['picture'],'sub':cl['ideology']}
        ideas=[]
        for tk in S['ideas']:
            cat=None;pic=None;kind=None
            if tk in IDEA:cat,pic=IDEA[tk];kind='idea'
            else:
                for cid,ch in CH.items():
                    if ch.get('token')==tk:cat=ch['slot'];kind='adv';break
            if not cat:continue
            ideas.append({'id':tk,'cat':cat,'name':LOC.get(tk,tk),'spr':pic or ('GFX_idea_'+tk)})
        parties={ide:LOC.get('%s_%s_party'%(tag,ide),LOC.get('%s_party'%ide,ide)) for ide in S['pop']}
        res[ot][sid]={'ruling':rp,'pop':S['pop'],'elections':S['pol'].get('elections_allowed','yes'),'parties':parties,'leader':leader,'ideas':ideas,'sub':(leader or {}).get('sub')}
        if leader and leader.get('portrait'):used_portraits.add(leader['portrait'])
        for i in ideas:used_sprites.add(i['spr'])
# --- convert sprites / portraits
def conv(path,name):
    f=R+path
    if not os.path.exists(f):return False
    try:
        im=Image.open(f).convert('RGBA');im.save(OUT+'hoi/'+name+'.png');return True
    except Exception as e:print('ERR',path,e);return False
ok={}
for s in sorted(used_sprites):
    sp=SPR.get(s) or SPR.get('GFX_idea_'+s) or SPR.get(s if s.startswith('GFX') else 'GFX_'+s)
    if sp and conv(sp[0],s):ok[s]=sp[1]
pk={}
for p in sorted(used_portraits):
    sp=SPR.get(p)
    if sp and conv(sp[0],p):pk[p]=1
for ot in res:
    for sid in res[ot]:
        for i in res[ot][sid]['ideas']:i['ok']=i['spr'] in ok
        l=res[ot][sid]['leader']
        if l:l['ok']=bool(l.get('portrait') in pk)
open(OUT+'data-hoi4-politics.js','w').write('/* generated from the HOI4 game files by tools/export_politics.py - do not edit by hand */\nwindow.HOI4POL='+json.dumps(res,ensure_ascii=False,separators=(',',':'))+';\n')
print(len(res),'tags',len(ok),'idea sprites',len(pk),'portraits')
