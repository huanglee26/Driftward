'use strict';
/* Evolved looks of the monsters (the owner's wish, 27 Dec 2026). The second and third are larger, tinted with the monster's element, and grow
   spines, horns, capes and crowns (grow in mob.js, mfLook in mofolk.js). Minor, Common and Dangerous monsters have three looks, Great ones two, Legendary ones one.
   All sprites in the atlas face left. Names start with ev. */
const evStages=m=>isBoss(m)||m.tier>4?1:m.tier===4?2:3;
const EVCOL={fire:['#7a1f1c','#e8542a','#ffb347','#fff0b0'],ice:['#24507f','#5fb4e6','#b4ebff','#ffffff'],thunder:['#5a3a8c','#b07cf0','#ffe05a','#fffbd0'],water:['#1c4a78','#2f8fd0','#7fdcf0','#eafcff'],wind:['#1f5f57','#3fb39a','#a8f0cf','#f2fff6'],earth:['#4f3424','#a8753f','#e6bd6a','#fff0c2'],light:['#8a5a1c','#e8b13c','#ffe98a','#fffdf0'],dark:['#2b1848','#6b3fb0','#b98cff','#f0dcff'],arcane:['#472a78','#8a5cf0','#cdaeff','#ffffff']};
const evEl=m=>{const c={};for(const q of FOESK[m.id]||[])if(EVCOL[q.el])c[q.el]=(c[q.el]||0)+1;delete c.arcane;const l=Object.entries(c).sort((a,b)=>b[1]-a[1])[0];return l?l[0]:evHue(m)};
/* no element of its own: the strongest colour of its picture decides */
const evHues=new Map(),evHue=m=>{let v=evHues.get(m.id);if(v)return v;const[x,y,w,h]=m.box,[,g]=cv(w,h);g.drawImage(AT,x,y,w,h,0,0,w,h);const d=g.getImageData(0,0,w,h).data,n={};let all=0,light=0;for(let i=0;i<d.length;i+=4){if(d[i+3]<128)continue;const a=max(d[i],d[i+1],d[i+2]),b=min(d[i],d[i+1],d[i+2]);if(a<45)continue;all++;light+=a;const s=(a-b)/a;if(s<.3)continue;const u=a===d[i]?((d[i+1]-d[i+2])/(a-b)+6)%6:a===d[i+1]?(d[i+2]-d[i])/(a-b)+2:(d[i]-d[i+1])/(a-b)+4,k=u<.45||u>5.4?'fire':u<.62?'earth':u<1.2?'light':u<2.9?'wind':u<3.35?'ice':u<4.1?'water':u<4.5?'thunder':'dark';n[k]=(n[k]||0)+s}const b=Object.entries(n).sort((p,q)=>q[1]-p[1])[0];v=b&&b[1]>all*.16?b[0]:light/max(1,all)>150?'ice':m.area==='spirit'?'arcane':'dark';evHues.set(m.id,v);return v};
const evRgb=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const evMemo=new Map();
/* the view that shows a face best: beasts, serpents and fish from the side, turned left, everyone else from the front */
const evPort=(m,o={})=>{const d=anSpec(m);if(d.f==='P')return mfDraw(m.id,d,'idle',0,0,o);const side=/[QNWK]/.test(d.f),q=anRaw(MO.pose(d,'idle',0,side?1:0,o));if(side)q.c=anFlip(q.c);return q};
/* the portrait of a look: {l: turned left, r: turned right, w, h: the picture, bw, bh: the body, st: the look}. Feet on the lowest row, body in the middle.
   The first look comes from the sheet of portraits (bigart.js), the others are drawn by the same engine as the living monster (mob.js), when first needed */
const evSprite=(m,st,shiny)=>{st=min(st,evStages(m));const key=m.id+st+(shiny?'*':'');let S=evMemo.get(key);if(S)return S;const[bx,by,bw,bh]=m.box;
  if(st<2&&!m.own){const[c,g]=cv(bw,bh);if(shiny)g.drawImage(hueCopy(m)[0],0,0);else g.drawImage(AT,bx,by,bw,bh,0,0,bw,bh);S={l:c,w:bw,h:bh,bw,bh,st}}
  else{const w=anWho(m,{st},shiny),q=evPort(m,{ev:st-1,evc:w.evc,hue:w.hue}),d=q.c.getContext('2d').getImageData(0,0,q.W,q.H).data;let x0=q.W,x1=0,y0=q.H,y1=0;for(let y=0;y<q.H;y++)for(let x=0;x<q.W;x++)if(d[(y*q.W+x)*4+3]){x0=min(x0,x);x1=max(x1,x);y0=min(y0,y);y1=max(y1,y)}const W=x1-x0+1,H1=y1-y0+1,[c,g]=cv(W+4,H1+2);g.drawImage(q.c,2-x0,2-y0);const k=anSpec(m).f==='P'?1+.09*(st-1):1;S={l:c,w:W+4,h:H1+2,bw:ceil2(W*k),bh:ceil2(H1*k),st}}
  const[r,gr]=cv(S.w,S.h);gr.translate(S.w,0);gr.scale(-1,1);gr.drawImage(S.l,0,0);S.r=r;if(evMemo.size>160)evMemo.delete(evMemo.keys().next().value);evMemo.set(key,S);return S};
