"""Cleans the owner's 64 px monster art, resizes it to one art-pixel size and packs mon.png and box.json."""
import os
WMT=os.environ.get('WMT','../wake-me-there').rstrip('/')          # a clone of huanglee26/Wake-Me-There
NE=os.environ.get('NE','../natural-earth-vector').rstrip('/')     # a clone of nvkelso/natural-earth-vector
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..'));OUT=os.path.join(ROOT,'tools','out');os.makedirs(OUT,exist_ok=True)
WMT,NE=os.path.abspath(WMT),os.path.abspath(NE);os.chdir(OUT)
import json,numpy as np,os
from PIL import Image
from scipy.ndimage import label,binary_dilation
A=WMT+'/source/app/src/main/assets/art/mon32/'
mons=json.load(open('mons.json'));ids=sorted(mons)
def clean(im):
    a=np.array(im.convert('RGBA')).astype(int);m=a[...,3]>127
    # magenta fringe left by the cut-out
    r,g,b=a[...,0],a[...,1],a[...,2];edge=m&binary_dilation(~m,iterations=1)
    m&=~(edge&(r>g+45)&(b>g+45)&(abs(r-b)<70)&(r>110))
    # thin guide lines: rows whose pixels have nothing above or below
    up=np.roll(m,1,0);dn=np.roll(m,-1,0);thin=m&~up&~dn;thin[:46]=False;m&=~thin
    l,n=label(m,np.ones((3,3)))
    if n>1:
        c=np.bincount(l.ravel());c[0]=0;big=c.max();bot=np.where(l==c.argmax())[0].max();keep=c>=max(5,big*.03)
        for k in range(1,n+1):
            if k!=c.argmax() and np.where(l==k)[0].min()>=bot-1: keep[k]=False
        keep[0]=False;m&=keep[l]
    # small leftovers under the body
    a[~m]=0;a[m,3]=255;return a
def kc(a,h2):   # k-centroid downscale: each block keeps its most common colour
    m=a[...,3]>0;ys,xs=np.where(m);a=a[ys.min():ys.max()+1,xs.min():xs.max()+1];h,w=a.shape[:2];s=h2/64;H=max(6,round(h*s));W=max(6,round(w*s))
    q=Image.fromarray(a[...,:3].astype(np.uint8)).quantize(20,kmeans=2);pal=np.array(q.getpalette()[:60]+[0]*60)[:60].reshape(-1,3);q=np.array(q);o=np.zeros((H,W,4),np.uint8)
    for y in range(H):
        for x in range(W):
            y0,y1=int(y*h/H),max(int(y*h/H)+1,int(np.ceil((y+1)*h/H)));x0,x1=int(x*w/W),max(int(x*w/W)+1,int(np.ceil((x+1)*w/W)))
            al=a[y0:y1,x0:x1,3]>0
            if al.mean()>=.45: o[y,x,:3]=pal[np.bincount(q[y0:y1,x0:x1][al]).argmax()];o[y,x,3]=255
    p=np.zeros((H+2,W+2,4),np.uint8);p[1:-1,1:-1]=o;mm=p[...,3]>0;ol=binary_dilation(mm)&~mm;p[ol]=(43,31,61,255);return p
SZ={1:30,2:34,3:40,4:50,5:62}
out=[]
for i in ids: out.append((i,kc(clean(Image.open(A+i+'.png')),SZ[mons[i]['tier']])))
order=sorted(out,key=lambda t:-t[1].shape[0]);AW=1024;x=y=rh=0;box={}
for i,p in order:
    h,w=p.shape[:2]
    if x+w>AW:x=0;y+=rh;rh=0
    box[i]=[x,y,w,h];x+=w;rh=max(rh,h)
at=np.zeros((y+rh,AW,4),np.uint8)
for i,p in order:
    X,Y,w,h=box[i];at[Y:Y+h,X:X+w]=p
im=Image.fromarray(at);im=im.quantize(255,method=2,dither=0) if 0 else im;im.save('mon.png');json.dump(box,open('box.json','w'));print(at.shape,os.path.getsize('mon.png'))
