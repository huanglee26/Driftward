"""Packs the three images into game/art.js as text, so the game runs from a single folder with no server."""
import os
WMT=os.environ.get('WMT','../wake-me-there').rstrip('/')          # a clone of huanglee26/Wake-Me-There
NE=os.environ.get('NE','../natural-earth-vector').rstrip('/')     # a clone of nvkelso/natural-earth-vector
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..'));OUT=os.path.join(ROOT,'tools','out');os.makedirs(OUT,exist_ok=True)
WMT,NE=os.path.abspath(WMT),os.path.abspath(NE);os.chdir(OUT)
import base64
b=lambda n:'data:image/png;base64,'+base64.b64encode(open(n,'rb').read()).decode()
open(os.path.join(ROOT,'game','art.js'),'w').write("// Images as text: earth (red: distance to coast, green: mountains, blue: climate), river distance, monster atlas.\nconst ART={\nearth:'%s',\nriver:'%s',\nmon:'%s'};\n"%(b('earth.png'),b('river.png'),b('mon.png')))
