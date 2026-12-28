'use strict';
/* Evolved looks of the monsters (the owner's wish, 27 Dec 2026). The first look is the owner's own sprite from the atlas. The second and third are made
   here from it, once, when first needed: grown without blurring (evGrow), tinted with the monster's element, and given parts that fit its body: horns,
   spines, wings, capes, crowns, blossoms. Minor, Common and Dangerous monsters have three looks, Great ones two, Legendary ones one.
   All sprites in the atlas face left. Names start with ev. */
const evStages=m=>isBoss(m)||m.tier>4?1:m.tier===4?2:3;
const EVCOL={fire:['#7a1f1c','#e8542a','#ffb347','#fff0b0'],ice:['#24507f','#5fb4e6','#b4ebff','#ffffff'],thunder:['#5a3a8c','#b07cf0','#ffe05a','#fffbd0'],water:['#1c4a78','#2f8fd0','#7fdcf0','#eafcff'],wind:['#1f5f57','#3fb39a','#a8f0cf','#f2fff6'],earth:['#4f3424','#a8753f','#e6bd6a','#fff0c2'],light:['#8a5a1c','#e8b13c','#ffe98a','#fffdf0'],dark:['#2b1848','#6b3fb0','#b98cff','#f0dcff'],arcane:['#472a78','#8a5cf0','#cdaeff','#ffffff']};
const evEl=m=>{const c={};for(const q of FOESK[m.id]||[])if(EVCOL[q.el])c[q.el]=(c[q.el]||0)+1;delete c.arcane;const l=Object.entries(c).sort((a,b)=>b[1]-a[1])[0];return l?l[0]:evHue(m)};
/* no element of its own: the strongest colour of its picture decides */
const evHues=new Map(),evHue=m=>{let v=evHues.get(m.id);if(v)return v;const[x,y,w,h]=m.box,[,g]=cv(w,h);g.drawImage(AT,x,y,w,h,0,0,w,h);const d=g.getImageData(0,0,w,h).data,n={};let all=0,light=0;for(let i=0;i<d.length;i+=4){if(d[i+3]<128)continue;const a=max(d[i],d[i+1],d[i+2]),b=min(d[i],d[i+1],d[i+2]);if(a<45)continue;all++;light+=a;const s=(a-b)/a;if(s<.3)continue;const u=a===d[i]?((d[i+1]-d[i+2])/(a-b)+6)%6:a===d[i+1]?(d[i+2]-d[i])/(a-b)+2:(d[i]-d[i+1])/(a-b)+4,k=u<.45||u>5.4?'fire':u<.62?'earth':u<1.2?'light':u<2.9?'wind':u<3.35?'ice':u<4.1?'water':u<4.5?'thunder':'dark';n[k]=(n[k]||0)+s}const b=Object.entries(n).sort((p,q)=>q[1]-p[1])[0];v=b&&b[1]>all*.16?b[0]:light/max(1,all)>150?'ice':m.area==='spirit'?'arcane':'dark';evHues.set(m.id,v);return v};
const evRgb=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
/* doubles pixel art and rounds its steps (the Scale2x rule), three times, then takes one pixel from each new cell: any size, still hard pixels */
const evDouble=(A,w,h)=>{const B=new Uint32Array(w*h*4),W2=w*2;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const p=A[y*w+x],a=y?A[(y-1)*w+x]:0,b=x<w-1?A[y*w+x+1]:0,c=x?A[y*w+x-1]:0,d=y<h-1?A[(y+1)*w+x]:0,o=y*2*W2+x*2;B[o]=c===a&&c!==d&&a!==b?a:p;B[o+1]=a===b&&a!==c&&b!==d?b:p;B[o+W2]=d===c&&d!==b&&c!==a?c:p;B[o+W2+1]=b===d&&b!==a&&d!==c?d:p}return B};
const evGrow=(A,w,h,f)=>{let B=A,a=w,b=h;for(let i=0;i<3;i++){B=evDouble(B,a,b);a*=2;b*=2}const nw=round(w*f),nh=round(h*f),N=new Uint32Array(nw*nh);for(let y=0;y<nh;y++)for(let x=0;x<nw;x++)N[y*nw+x]=B[floor((y+.5)/nh*b)*a+floor((x+.5)/nw*a)];return[N,nw,nh]};
const evPack=(c,a=255)=>(a<<24|clamp(round(c[2]),0,255)<<16|clamp(round(c[1]),0,255)<<8|clamp(round(c[0]),0,255))>>>0;
const EVM0=15; // room around the body for the parts
const evMemo=new Map();
/* {l: facing left, r: facing right, w, h}: feet on the lowest row, body in the middle */
const evSprite=(m,st,shiny)=>{st=min(st,evStages(m));const key=m.id+st+(shiny?'*':'');let S=evMemo.get(key);if(S)return S;const[bx,by,bw,bh]=m.box,[c0,g0]=cv(bw,bh);if(shiny)g0.drawImage(hueCopy(m)[0],0,0);else g0.drawImage(AT,bx,by,bw,bh,0,0,bw,bh);const sc=max(1,max(bw,bh)/48),EVM=round(EVM0*sc); // parts grow with large sprites
  if(st<2){S={l:c0,w:bw,h:bh,bw,bh}}else{
    const src=new Uint32Array(g0.getImageData(0,0,bw,bh).data.buffer),big=max(bw,bh)>46,[P,w,h]=evGrow(src,bw,bh,st===2?(big?1.1:1.16):big?1.2:1.32),W=w+EVM*2,Hh=h+EVM,X0=EVM,Y0=EVM,C=EVCOL[evEl(m)].map(evRgb),hs=hashStr(m.id),back=new Uint32Array(W*Hh),front=new Uint32Array(W*Hh);
    const at=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&P[y*w+x]>>>24>128;
    /* deeper shadows and brighter lights in the colour of the element */
    const k=st===2?.16:.27;for(let i=0;i<P.length;i++){const v=P[i];if(v>>>24<128){P[i]=0;continue}const r=v&255,g=v>>8&255,b=v>>16&255,L=(r*.3+g*.59+b*.11)/255;if(L<.16)continue;const q=L<.42?C[0]:L<.7?C[1]:C[2],n=L>.86?0:k*(L<.42?1.1:.8),u=L<.42?.94:1.05;P[i]=evPack([(r+(q[0]-r)*n)*u,(g+(q[1]-g)*n)*u,(b+(q[2]-b)*n)*u])}
    const top=[],lo=[];for(let x=0;x<w;x++){let y=0;while(y<h&&!at(x,y))y++;top.push(y)}const left=[],right=[];for(let y=0;y<h;y++){let x=0;while(x<w&&!at(x,y))x++;left.push(x);x=w-1;while(x>=0&&!at(x,y))x--;right.push(x)}
    const put=(L,x,y,c)=>{x=round(x);y=round(y);if(x>0&&y>0&&x<W-1&&y<Hh)L[y*W+x]=evPack(c)};
    /* a tapering horn, spine, flame or feather: from (x,y) along angle a, length n, width v, bending by q */
    const spike=(x,y,a,n,v,q=0,cs=[C[0],C[1],C[2]],L=back)=>{n*=n>14?1:sc;v*=sc; // lengths over 14 already follow the body
      x+=X0;y+=Y0;for(let i=0;i<=n*2;i++){const t=i/(n*2),r=max(.45,v*(1-t)/2);for(let j=-r;j<=r;j+=.5)put(L,x-sin(a)*j,y+cos(a)*j,t>.72?cs[2]:j>r*.3?cs[0]:cs[1]);a+=q/(n*2);x+=cos(a)*.5;y+=sin(a)*.5}};
    const disc=(x,y,r,cs,L=back)=>{r=round(r*sc);for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(i*i+j*j<=r*r+.4)put(L,x+X0+i,y+Y0+j,i+j<-r*.5?cs[2]:i+j>r*.6?cs[0]:cs[1])};
    const ring=(x,y,rx,ry,c,L=back)=>{for(let i=0;i<120;i++){const a=i/120*TAU;put(L,x+X0+cos(a)*rx,y+Y0+sin(a)*ry,c)}};
    const wing=(x,y,dir,n)=>{const f=st===3?5:4;for(let i=0;i<f;i++){const a=-1.95+i*.36;spike(x,y,dir>0?Math.PI*0+(-1.2+i*.33):Math.PI-(-1.2+i*.33),n*(1-.1*i),4.2,dir*.5,[C[0],C[1],C[3]])}};
    /* where things are on this body */
    let hx=0,hy=h;for(let x=floor(w*.08);x<w*.58;x++)if(top[x]<hy-.5){hy=top[x];hx=x}const mid=round(w/2),cx=(()=>{let s=0,n=0;for(let y=0;y<h*.35;y++)for(let x=0;x<w;x++)if(at(x,y)){s+=x;n++}return n?s/n:mid})();let ty=0,tx=w-1;for(let y=0;y<h*.8;y++)if(right[y]>=max(...right.slice(0,ceil2(h*.8)))-2){ty=y;tx=right[y];break}
    const up=-Math.PI/2,n3=st===3,sp=m.shape,v=hs%3,big1=n3?1.45:1,bone=[[120,92,78],[232,214,180],[255,250,232]],own=[C[0],C[1],C[3]];
    if(sp==='beast'||sp==='dragon'||sp==='serpent'||sp==='octopus'){
      const wide=w>h*1.45;const n=n3?6:4;for(let i=0;i<n;i++){const x=round(w*(.44+.4*i/(n-1)));if(top[x]<h*.75)spike(x,top[x]+2,up+.55,(5.5+(i%2?0:2))*big1*(1-.05*i),4,.35)}
      if(!wide&&sp!=='octopus'){const cs=v?bone:own;spike(hx+1,hy+3,up+.35,6*big1,3.4,.9,cs);spike(hx+5,(top[min(w-1,hx+5)]??hy)+3,up+.6,6.5*big1,3.4,.9,cs)}else spike(hx+2,hy+2,up+.5,6*big1,4,.6);
      if(n3){if(v===0||sp==='dragon'){wing(w*.6,h*.42,1,h*.4)}else for(let i=0;i<4;i++)spike(tx-2,ty+4,up+.1+i*.38,8-i,4,-.5,[C[1],C[2],C[3]]);if(v===2)for(let i=0;i<5;i++)spike(w*.3,h*.42,Math.PI*.75+i*.35,w*.34,4,.3)}
      else spike(tx-1,ty+3,up+.5,6,4,-.4,[C[1],C[2],C[3]])}
    else if(sp==='crab'){const n=n3?7:5;for(let i=0;i<n;i++){const q=i/(n-1),x=round(w*(.22+.56*q));spike(x,top[x]+3,up+(q-.5)*1.3,(6+(i%2?0:3))*big1,4.4,0,own)}}
    else if(sp==='winged'){for(let i=0;i<(n3?3:2);i++)spike(w*.52+i*2,h*.78,Math.PI*.18+i*.3,(n3?12:8),3.4,.5,own);for(let i=-1;i<=1;i++)spike(cx+i*2,top[clamp(round(cx+i*2),0,w-1)]+2,up+i*.5+.2,(5-abs(i))*big1,3,.4);if(n3){for(const d of[-1,1]){const x=d<0?floor(w*.12):ceil2(w*.88);spike(x,min(top[x]??h*.4,h*.6)+4,up+d*.5,9,4.4,d*.4,own);spike(x,min(top[x]??h*.4,h*.6)+8,up+d*1.1,8,4,d*.4,own)}ring(cx,h*.36,w*.3,w*.3,C[2]);ring(cx,h*.36,w*.3-1,w*.3-1,C[1])}}
    else if(sp==='blob'||sp==='jelly'){const n=n3?5:3;for(let i=0;i<n;i++){const q=i/(n-1)-.5,x=clamp(round(w*(.5+q*.62)),0,w-1);spike(x,min(top[x],h-3)+3,up+q*1.1,(5+(1-abs(q)*2)*3)*big1,4.6,0,own)}const o=n3?3:1;for(let i=0;i<o;i++){const a=.5+i*2.1;disc(w/2+cos(a)*(w*.5+5),h*.45+sin(a)*h*.38,n3?2:1,own)}}
    else if(sp==='tree'){const n=n3?9:5;for(let i=0;i<n;i++){const x=clamp(round(w*(.12+.76*i/(n-1))),0,w-1),y=top[x]+1;if(y>h*.7)continue;spike(x,y+2,up+(i/(n-1)-.5)*1.6,n3?7:4.5,3.6,0,[[45,84,46],[88,150,66],[168,214,104]]);if(n3?i%2===0:i%2)disc(x+(i/(n-1)-.5)*8,y-(n3?5:3),n3?2:1,[C[1],C[2],C[3]])}}
    else if(/golem|guard|gargoyle|colossus|titan|stone|rock/.test(m.id)||m.id==='glassgolem'){const n=n3?8:5;for(let i=0;i<n;i++){const q=i/(n-1),x=clamp(round(w*(.1+.8*q)),0,w-1);spike(x,min(top[x],h*.6)+4,up+(q-.5)*1.5,(6+(i%3)*2)*big1,5,0,own)}}
    else{/* people and spirits: a mantle behind, points on the shoulders, then a crown or a halo */
      const sy=round(h*.44),lx=left[sy]??0,rx=right[sy]??w-1,ghost=sp==='ghost';if(ghost){const n=n3?9:6;for(let i=0;i<n;i++){const q=i/(n-1)-.5;spike(w*(.5+q*.7),h*.62,up+q*2,(h*.34+(i%2?0:4))*(n3?1.2:1),n3?6:5,(i%2?1:-1)*.5,[C[0],C[1],C[2]])}}
      else{const f=n3?1:.62,x0=cx,y0=h*.34;for(let y=round(y0);y<h-1;y++){const t=(y-y0)/(h-1-y0),r=(rx-lx)*.3+t*w*.34*f;for(let x=-r;x<=r;x++)put(back,x0+x+X0+sin(y*.5)*t*1.2+t*2,y+Y0,abs(x)>r-1.5?C[1]:floor(x+r)%5===2?C[1]:C[0])}for(const d of[-1,1]){const x=d<0?lx+2:rx-2;spike(x,sy-1,up+d*.75,(n3?8:5.5),4.6,d*.2,v===1?bone:own);if(n3)spike(x,sy+2,up+d*1.25,6.5,4,d*.2,v===1?bone:own)}}
      const cxr=clamp(round(cx),0,w-1);let ct=h;for(let x=max(0,cxr-3);x<=min(w-1,cxr+3);x++)ct=min(ct,top[x]);if(n3){const calm=/light|ice|wind|water/.test(evEl(m));if(ghost&&calm){ring(cx,ct-2,6,2.2,C[3],front);ring(cx,ct-2,5,1.4,C[2],front)}else if((ghost||v===2)&&!/c/.test(m.fl)){for(const d of[-1,1])spike(cx+d*3,ct+3,up+d*.75,8,3.6,-d*.9,bone)}else for(let i=-2;i<=2;i++)spike(cx+i*2.2,ct+2,up+i*.16,(i%2?4:6.5),2.6,0,[[138,90,28],[232,177,60],[255,240,160]],front)}else spike(cx,ct+2,up+.25,5.5,3.4,.5,own)}
    /* put it together: parts behind, body, parts in front, a dark outline around all of it, and light on the last look */
    const O=new Uint32Array(W*Hh);for(let i=0;i<O.length;i++)O[i]=back[i];for(let y=0;y<h;y++)for(let x=0;x<w;x++){const q=P[y*w+x];if(q)O[(y+Y0)*W+x+X0]=q}for(let i=0;i<O.length;i++)if(front[i])O[i]=front[i];const INK=evPack([35,24,48]),D=O.slice(),full=(x,y)=>x>=0&&y>=0&&x<W&&y<Hh&&O[y*W+x];for(let y=0;y<Hh;y++)for(let x=0;x<W;x++)if(!O[y*W+x]&&(full(x-1,y)||full(x+1,y)||full(x,y-1)||full(x,y+1)))D[y*W+x]=INK;
    if(n3){const Q=D.slice(),f2=(x,y)=>x>=0&&y>=0&&x<W&&y<Hh&&D[y*W+x];for(let y=0;y<Hh-3;y++)for(let x=0;x<W;x++)if(!D[y*W+x]&&(f2(x-1,y)||f2(x+1,y)||f2(x,y-1)||f2(x,y+1)))Q[y*W+x]=evPack(C[2],150);D.set(Q)}
    const[c,g]=cv(W,Hh),im=g.createImageData(W,Hh);new Uint32Array(im.data.buffer).set(D);g.putImageData(im,0,0);if(shiny)S=null;S={l:c,w:W,h:Hh,bw:w,bh:h}}
  const[r,gr]=cv(S.w,S.h);gr.translate(S.w,0);gr.scale(-1,1);gr.drawImage(S.l,0,0);S.r=r;if(evMemo.size>160)evMemo.delete(evMemo.keys().next().value);evMemo.set(key,S);return S};
