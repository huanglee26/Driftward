"""Pixel sprites for the large monsters, made from the owner's own 256 px pictures (Wake Me There, assets/art/hd).
Each one is drawn at the size it has in the game, in the same pixel size as the hero, with few and bright colours and the game's ink outline.
Usage: WMT=<clone of Wake-Me-There> python3 tools/2b_big.py sizes.json   ({id: height in sprite pixels}; DPS in game/depth.js divided by .56, the size of a person)
Writes game/bigart.js."""
import sys,os,json,io,base64
import numpy as np
from PIL import Image,ImageEnhance,ImageFilter
from scipy.ndimage import binary_dilation,label
WMT=os.environ.get('WMT','../wake-me-there').rstrip('/');ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..'))
SRC=WMT+'/source/app/src/main/assets/art/hd/';INK=(43,31,61)
FLIP=set('abyssangler emela fenrirwhelp obsidiandrake sunlion hokioi mokelembembe skyroc basilisk webqueen mapinguari pegasus'.split())   # pictures that face right: every sprite in the game faces left
def one(i,H):
    im=Image.open(SRC+i+'.webp').convert('RGBA');a=np.array(im);m=a[...,3]>96
    l,n=label(m,np.ones((3,3)));c=np.bincount(l.ravel());c[0]=0;keep=c>=max(40,c.max()*.012);keep[0]=False;m&=keep[l]
    ys,xs=np.where(m);y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1;a=a[y0:y1,x0:x1];m=m[y0:y1,x0:x1]
    h,w=m.shape;H=H-2;W=max(6,round(w*H/h))
    if W>H*1.55:W=round(H*1.55);H=max(6,round(h*W/w))
    # the picture without its see-through edge, in area averages weighted by what is really there
    f=a[...,:3].astype(np.float32)*m[...,None];area=lambda q:np.array(Image.fromarray(q.astype(np.float32)).resize((W,H),Image.BOX))
    cov=area(m.astype(np.float32));rgb=np.stack([area(f[...,k])/np.maximum(cov,1e-3) for k in range(3)],-1);M=cov>=.42
    p=Image.fromarray(np.clip(rgb,0,255).astype(np.uint8))
    p=p.filter(ImageFilter.UnsharpMask(1,90,0));p=ImageEnhance.Color(p).enhance(1.32);q=np.array(p).astype(np.float32)/255
    # lift the middle tones, so that it is as bright as the meadow it stands on
    lum=(q@[.3,.59,.11])[M];g=np.clip(np.log(.47)/np.log(max(.08,np.median(lum))),.62,1);q=np.clip(q**g,0,1);q=np.clip((q-.5)*1.12+.51,0,1)
    n=30 if H>90 else 26 if H>60 else 22;u=(q*255).astype(np.uint8);px=Image.fromarray(u[M][None]).quantize(n,method=Image.Quantize.MEDIANCUT,kmeans=4)
    pal=np.array(px.getpalette()[:n*3]).reshape(-1,3);d=((u[...,None,:].astype(int)-pal[None,None])**2@[3,5,2]);ix=d.argmin(-1)
    # a lone pixel between equals takes their colour
    P=np.pad(ix,1,mode='edge');nb=np.stack([P[:-2,1:-1],P[2:,1:-1],P[1:-1,:-2],P[1:-1,2:]]);same=(nb==ix).any(0);
    for y,x in zip(*np.where(~same&M)):
        v=nb[:,y,x];c=np.bincount(v,minlength=n)
        if c.max()>=3:ix[y,x]=c.argmax()
    l,k=label(M,np.ones((3,3)));c=np.bincount(l.ravel());c[0]=0;M&=(c>=max(3,c.max()*.004))[l]&(l>0)
    o=np.zeros((H+2,W+2,4),np.uint8);o[1:-1,1:-1,:3]=pal[ix];o[1:-1,1:-1,3]=255*M;o[o[...,3]==0]=0;mm=o[...,3]>0;ol=binary_dilation(mm)&~mm;o[ol]=(*INK,255)
    ys,xs=np.where(o[...,3]>0);o=o[ys.min():ys.max()+1,xs.min():xs.max()+1]
    return o[:,::-1] if i in FLIP else o
if __name__=='__main__':
    size=json.load(open(sys.argv[1]));out=sorted(((i,one(i,h)) for i,h in size.items()),key=lambda t:(-t[1].shape[0],t[0]));AW=1024;x=y=rh=0;box={}
    for i,p in out:
        h,w=p.shape[:2]
        if x+w>AW:x=0;y+=rh;rh=0
        box[i]=[x,y,w,h];x+=w;rh=max(rh,h)
    at=np.zeros((y+rh,AW,4),np.uint8)
    for i,p in out:
        X,Y,w,h=box[i];at[Y:Y+h,X:X+w]=p
    im=Image.fromarray(at);b=io.BytesIO();im.save(b,'PNG',optimize=True);im.save('/tmp/big.png')
    open(ROOT+'/game/bigart.js','w').write("'use strict';\n/* The large monsters, from the owner's own pictures, made by tools/2b_big.py. Names start with bi. */\nconst BIBOX="+json.dumps(box,separators=(',',':'))+";\nconst BIART='data:image/png;base64,"+base64.b64encode(b.getvalue()).decode()+"';\n");print(at.shape,len(b.getvalue())//1024,'KB',len(out))
