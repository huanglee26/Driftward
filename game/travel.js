'use strict';
/* Travel (asked for by the owner, 30 Dec 2026): riding, carriages, ferries, town bells, and flight as a reward. Names start with tv.
   This first part draws it all: mounts with a rider who really sits on them, the boat with its oars, the carriage and the ship.
   A mount is a monster of the engine in mob.js (three sides, eight steps), with a rug, a saddle and a seat. The rider is the hero's own look in a sitting pose. */

/* ---------- mounts ---------- v: times the walking speed; road: extra on roads; at home: sand, snow, water (no slowing there); H: height in pixels; st: seat, along the back */
const TVQ={t:'Be',f:'Q'},TVM={
 horse:{n:'Horse',v:1.75,road:.15,cost:900,d:{f1:'horse',c:'a8643c',b:'96562f',u:'c98858',a:'3e2a2a',mane:'horse',e:'321',ey:'kind',rug:'b8403c',H:36,m:'hf=3a3038'}},
 donkey:{n:'Donkey',v:1.45,road:.1,cost:320,d:{f1:'horse',er:'lg',c:'9a929a',b:'857d88',u:'e8dcd0',a:'4a4250',mane:'crest',mz:.6,tail:'tuft',e:'321',ey:'kind',leg:.28,nk:[1.2,.9],hr:.18,rug:'4a78a8',H:32}},
 camel:{n:'Camel',v:1.6,home:'sand',cost:800,d:{f1:'horse',c:'d6a868',b:'c4914e',u:'eeca92',a:'8a6238',er:'sd',tail:'tuft',mane:'',leg:.4,nk:[2.0,1.5],nkb:.6,hr:.14,rug:'a8385a',humps:[-.24,-.34],e:'321',ey:'sleepy',H:42,st:.02}},
 carabao:{n:'Carabao',v:1.4,home:'water',cost:420,d:{f1:'cow',c:'6a6470',b:'5a5462',u:'8a8490',a:'3a3644',hn:'bull',h:'cbb89a',er:'sd',e:'321',ey:'kind',rug:'d09a3a',H:32,st:.05}},
 yak:{n:'Yak',v:1.45,home:'snow',cost:650,d:{f1:'cow',c:'5a4640',b:'46342f',u:'7a6054',a:'2f2220',tx:'fur',hn:'bull',h:'e8dcc0',mane:'ruff',tail:'brush',e:'321',ey:'kind',rug:'c0483c',H:33,st:.05}},
 reindeer:{n:'Reindeer',v:1.65,home:'snow',cost:750,d:{f1:'deer',c:'8a7468',b:'75604f',u:'e8dccc',a:'efe6da',hn:'antler',h:'d8c4a0',mane:'ruff',e:'321',ey:'kind',rug:'3a6aa0',H:36,r:.15}},
 llama:{n:'Llama',v:1.5,home:'rock',cost:560,d:{f1:'goat',hd:'goat',er:'up',c:'f2e8d6',b:'e2d4bc',u:'fffaf0',a:'fffaf0',tx:'fur',leg:.28,nk:[2.2,.65],nw:.8,r:.17,hr:.14,e:'321',ey:'kind',rug:'c8486a',H:38}}};
/* the great flyer: the old design, as the owner wants it (30 Dec 2026), with pink hooves. A rainbow follows it (tvBow in voyage.js) */
const TVDOG={t:'Fe',f:'Q',f1:'horse',c:'fbfaff',b:'e8e8f4',u:'fff',a:'d8d0e8',tx:'',mane:'horse',wg:'feather',wa:'d4d8ec',wb:'fff',wz:.6,e:'36a',ey:'kind',m:'hf=f47ab8',H:52,st:.15};
const tvArt=new Map();
/* one step of a mount: view 0 front, 1 side (looking right), 2 back; i 0 to 7, or -1 for standing. seat: from the feet, x to the right and y up */
const tvSpr=(k,d,view,i)=>{const q=k+view+i;let s=tvArt.get(q);if(!s){if(tvArt.size>160)tvArt.clear();const r=MO.pose(d,i<0?'idle':'walk',i<0?.1:i/8,view,{});s=anRaw(r);s.seat=r.seat;tvArt.set(q,s)}return s};
const tvHas=(k,view,i)=>tvArt.has(k+view+i);
/* the sitting pose. sit: ride (reins in hand), row (boat), bench (carriage). Called from hrPose */
const tvPose=(h,P)=>{const side=h.dir===2,k=h.sit,c=cfg.calm?0:sin(h.sitP||0);P.wade=false;P.sit=h.sitPart||'all';P.y=0;P.x=0;P.run=0;P.leg=[[0,0],[0,0]];P.armTop=false;
  if(h.act||h.flash>.12)return;
  if(k==='row'){P.arm=side?[[round(9+c*2),13],[round(8+c*2),13]]:[[1,14+(c>.3?1:0)],[13,14+(c>.3?1:0)]];if(side){P.x=c>.4?-1:0;P.hx=c<-.4?1:0}}
  else P.arm=side?[[10,14],[9,14]]:h.dir?[[4,14],[10,14]]:[[5,15],[9,15]]};
const[tvHC,tvHG]=cv(48,48);
/* paints the rider's picture; part: all, body or legs. Returns a canvas with the hips at 24, 37 */
const tvRider=(h,view,kind,part,ph)=>{const dir=view===1?2:view===2?1:0,o={dir,flip:1,vx:0,vy:0,ph:0,moving:false,wade:false,still:h.still||0,act:null,flash:h.flash||0,look:h.look,sit:kind,sitP:ph,sitPart:part,x:h.x||0};
  const keep=[[...hrHand[0]],[...hrHand[1]]],m=hrCompose(o,h===hero||!h.look?ctMe():h.look);tvHG.clearRect(0,0,48,48);tvHG.drawImage(m,0,0);for(const i of[0,1]){hrHand[i][0]=keep[i][0];hrHand[i][1]=keep[i][1]}return tvHC};
/* rider and mount as one picture, feet at x, y. put(canvas, x from the feet, y above the feet) draws; view 1 may be mirrored by fl */
const tvLifts={},tvLift=(k,d)=>tvLifts[k]??=(()=>{const s=tvSpr(k,d,0,-1),g=s.c.getContext('2d').getImageData(0,0,s.W,s.H).data;let y=0;for(;y<s.oy;y++){let n=0;for(let x=s.ox-2;x<s.ox+2;x++)if(g[(y*s.W+x)*4+3])n++;if(n>2)break}return clamp(s.oy-y-round(s.seat[1])-1,6,26)})();
const tvStack=(k,d,view,i,h,kind='ride')=>{const q='S'+k+view+i+(h===hero?ctMe().id:h.look?.id||'')+(h.flash>.12?'f':''),old=!((h.still||0)>.3)&&tvArt.get(q);if(old)return old;const s=tvSpr(k,d,view,i),up=26,[c,g]=cv(s.W+16,s.H+up),ox=s.ox+8,oy=s.oy+up,sx=ox+round(s.seat[0])-24,lift=view?2:tvLift(k,d),sy=oy-round(s.seat[1])-37-lift; // from the front the rider is behind the neck, so stands higher on the screen
  if(view===0){g.drawImage(tvRider(h,0,kind,'body',0),sx,sy);g.drawImage(s.c,8,up);g.drawImage(tvRider(h,0,kind,'legs',0),sx,sy+lift-1)}
  else{g.drawImage(s.c,8,up);g.drawImage(tvRider(h,view,kind,'all',0),sx,sy)}
  const r={c,ox,oy,W:c.width,H:c.height,top:sy+16};tvArt.set(q,r);return r};

/* ---------- the boat ---------- two layers, the rower between them: the far side with the thwart, and the near side. Middle of the water line at 24, 24 */
const TVW={o:'#2b1f3d',b:'#a9623f',B:'#d99a5e',L:'#f0c088',d:'#7b4530',D:'#54302a'};
const tvPix=(w,h,f)=>{const a=new Map(),P=(x,y,c)=>c?a.set(x+','+y,c):a.delete(x+','+y),R=(x,y,n,m,c)=>{for(let j=0;j<m;j++)for(let i=0;i<n;i++)P(x+i,y+j,typeof c==='function'?c(x+i,y+j):c)};f(P,R,a);const[c,g]=cv(w,h);for(const[k,v]of a){const[x,y]=k.split(',').map(Number);for(const[i,j]of[[1,0],[-1,0],[0,1],[0,-1]])if(!a.has((x+i)+','+(y+j))){g.fillStyle=TVW.o;g.fillRect(x+i,y+j,1,1)}g.fillStyle=v;g.fillRect(x,y,1,1)}return c};
const tvBoats=[0,1,2].map(v=>v===1?[tvPix(48,40,(P,R)=>{for(let x=-16;x<=16;x++){const s=round((abs(x)/16)**2.4*5);R(24+x,17-s,1,7,y=>TVW.D);P(24+x,17-s,TVW.B)}R(17,20,5,2,TVW.b);R(27,20,5,2,TVW.b)}),tvPix(48,40,(P,R)=>{for(let x=-18;x<=18;x++){const q=abs(x)/18,s=round(q**2.4*6),b=28-round(q**3*8);for(let y=21-s;y<=b;y++)P(24+x,y,y===21-s?TVW.L:y===22-s?TVW.B:y>b-2?TVW.d:(y+s)%4===1?TVW.d:TVW.b)}})]
  :[tvPix(48,40,(P,R)=>{for(let y=0;y<16;y++){const q=(y-8)/8.5,w=round(9*sqrt(max(0,1-abs(q)**2.4)))+1;R(24-w,12+y,w*2,1,x=>x<26-w||x>21+w?TVW.B:TVW.D)}R(17,20,14,2,TVW.b)}),tvPix(48,40,(P,R)=>{for(let x=-10;x<10;x++){const q=abs(x+.5)/10,t=24+round((1-q*q)*(v===0?4:3)),b=t+5-round(q*q*3);for(let y=t;y<=b;y++)P(24+x,y,y===t?TVW.L:y===b?TVW.d:v===0&&(x===0||x===-1)?TVW.B:TVW.b)}for(let y=18;y<24;y++){P(14,y,TVW.B);P(33,y,TVW.B)}})]);
/* rowing: the blades dip, pull and lift. ph runs with the way covered */
const tvOar=(x0,y0,x1,y1,wet)=>{line(x0,y0,x1,y1,2,TVW.d);const l=hypot(x1-x0,y1-y0)||1,u=(x1-x0)/l,w=(y1-y0)/l;line(x1,y1,x1+u*4,y1+w*4,3,TVW.B);if(wet)oval(x1+u*3,y1+w*4,4,1.5,'#eafcf8',1,10,time*3,2)};
const tvBoatLay=(h,i)=>{const v=h.dir===2?1:h.dir===1?2:0,b=cfg.calm?0:round(sin(time*2.4)*.8);if(i===0&&v===2)spr(tvBoats[v][1],round(h.x*K)/K-24,h.y+b-24);if(i===1&&v===2)return;const c=tvBoats[v][i];if(v===1&&h.flip<0){ctx.save();ctx.translate(X(round(h.x*K)/K),0);ctx.scale(-1,1);ctx.drawImage(c,-24*K,Y(h.y+b-24),c.width*K,c.height*K);ctx.restore()}else spr(c,round(h.x*K)/K-24,h.y+b-24)};
const tvBoatDraw=h=>{const v=h.dir===2?1:h.dir===1?2:0,fl=v===1&&h.flip<0,ph=h.moving?(h.rowP||0):.6,b=cfg.calm?0:round(sin(time*2.4)*.8),[a,z]=tvBoats[v],x=round(h.x*K)/K,y=h.y+b,m=fl?-1:1,put=(c,px,py)=>{if(!fl){spr(c,x-px,y-py);return}ctx.save();ctx.translate(X(x),0);ctx.scale(-1,1);ctx.drawImage(c,-round(px*K),Y(y-py),c.width*K,c.height*K);ctx.restore()},c=cos(ph),s=sin(ph),up=max(0,-s)*4;
  shade(SH.l,h.x,h.y+4,.3);
  if(v===1){tvOar(x+m*3,y-7,x+m*(1-c*9),y-9-up*.4,false);put(a,24,24);put(tvRider(h,1,'row','body',ph),24,40);put(z,24,24);tvOar(x+m*4,y-6,x+m*(1-c*11),y+6-up,s>0&&h.moving)}
  else{put(a,24,24);if(v===2)put(z,24,24);const r=tvRider(h,v,'row','body',ph);put(r,24,40);if(v===0)put(z,24,24);const k=v===0?1:-1;for(const e of[-1,1])tvOar(x+e*8,y-4,x+e*17,y+k*c*5-up,s>0&&h.moving)}};

/* ---------- carriage and ship ---------- both as pictures in three views; where people sit is given from the middle of the ground line */
const TVC={r:'#b8403c',R:'#dc6a50',s:'#7e2a34',c:'#f0dcb0',C:'#cdb084',g:'#f4c24a',w:'#8a5a38',W:'#b88050',k:'#4a3028'};
const tvWheel=(P,cx,cy,r,a)=>{for(let i=0;i<40;i++){const t=i/40*TAU;P(round(cx+cos(t)*r),round(cy+sin(t)*r),TVC.w)}for(let i=0;i<4;i++){const t=a+i*TAU/4;for(let q=0;q<r;q++)P(round(cx+cos(t)*q),round(cy+sin(t)*q),TVC.W)}P(cx,cy,TVC.g)};
const tvCoachArt={},tvCoach=(v,i)=>tvCoachArt[v+'/'+i]??=(()=>{const a=i/4*TAU/4;
  if(v===1)return[tvPix(64,56,(P,R)=>{R(12,30,30,8,TVC.s);R(12,16,2,16,TVC.k);R(38,16,2,16,TVC.k);R(16,30,3,6,TVC.C)}),tvPix(64,56,(P,R)=>{for(let x=0;x<34;x++){const t=round((abs(x-16.5)/17)**2*4);R(9+x,9+t,1,5,(q,y)=>y===9+t?'#fff2d0':x%6<3?TVC.c:TVC.R)}for(let x=0;x<34;x++)P(9+x,14+(x%6<3?1:0)+round((abs(x-16.5)/17)**2*4),x%6<3?TVC.C:TVC.r);R(10,36,33,8,(x,y)=>y===36?TVC.g:y>41?TVC.s:TVC.r);R(43,40,8,3,TVC.w);R(43,33,2,8,TVC.r);R(50,41,13,1,TVC.k);tvWheel(P,16,46,6,a);tvWheel(P,38,46,6,a)})];
  return[tvPix(64,60,(P,R)=>{R(20,16,2,20,TVC.k);R(42,16,2,20,TVC.k);R(20,34,24,8,TVC.s)}),tvPix(64,60,(P,R)=>{R(18,9,28,6,(x,y)=>y===9?'#fff2d0':(x-18)%6<3?TVC.c:TVC.R);for(let x=18;x<46;x++)P(x,15,(x-18)%6<3?TVC.C:TVC.r);R(19,38,26,9,(x,y)=>y===38?TVC.g:y>44?TVC.s:x===31||x===32?TVC.R:TVC.r);R(17,42,2,12,TVC.w);R(45,42,2,12,TVC.w);for(let j=0;j<12;j+=3)if((j/3+i)%2<1){P(17,42+j,TVC.W);P(45,42+j,TVC.W)}})]})();
const tvShipArt={},tvShip=v=>tvShipArt[v]??=v===1?[tvPix(96,96,(P,R)=>{R(46,14,3,56,TVC.w);for(let y=0;y<34;y++){const w=round(9+sin(y/34*Math.PI)*13);for(let x=0;x<w;x++)P(50+x,18+y,x>w-3?'#fff8e6':y%11===10?TVC.C:TVC.c)}for(let y=0;y<30;y++)for(let x=0;x<y*.62;x++)P(44-x,20+y,x>y*.62-2?TVC.C:'#fbeed0');for(let i=0;i<7;i++)R(49+i,14+(i>3?1:0),1,3,TVC.r);for(let x=-34;x<=34;x++)P(48+x,68-round((abs(x)/34)**2.6*9),TVW.d)}),tvPix(96,96,(P,R)=>{for(let x=-36;x<=36;x++){const q=abs(x)/36,s=round(q**2.6*10),b=84-round(q**4*12);for(let y=71-s;y<=b;y++)P(48+x,y,y===71-s?TVW.L:y===72-s?TVW.B:y===76-s?TVC.g:y>b-3?TVW.d:(y+s)%4===0?TVW.d:TVW.b)}})]
  :[tvPix(96,96,(P,R)=>{R(47,12,3,56,TVC.w);for(let y=0;y<34;y++){const w=round(13+sin(y/34*Math.PI)*5);R(48-w,17+y,w*2,1,x=>x<50-w||x>45+w?TVC.C:y%11===10?TVC.C:TVC.c)}R(48,9,6,3,TVC.r);R(34,60,28,9,TVW.D)}),tvPix(96,96,(P,R)=>{for(let x=-15;x<15;x++){const q=abs(x+.5)/15,b=88-round(q*q*8);for(let y=70-round((1-q)*(v===0?3:0));y<=b;y++)P(48+x,y,y<72-round((1-q)*(v===0?3:0))?TVW.L:v===0&&(x===0||x===-1)?TVW.B:y>b-3?TVW.d:y%4===0?TVW.d:TVW.b)}})];
