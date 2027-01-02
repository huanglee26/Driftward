'use strict';
/* Dungeons (notes/LORE.md 7.1): the land dreams, and the dream has rooms. Two or three floors, drawn anew at every descent, each made of what lies above it.
   A floor lies below the south edge of the map (y > DNY), so height(), blocked(), chunks, monsters and skills all work there as they do outside.
   dn is null outside. A save made inside remembers the entrance. Loaded after wilds.js. Names start with dn. */
const DNY=WH+CELL*2,DNX=CELL*8,DNT=24,DNN=46;let dn=null;
const dnIn=(y=hero.y)=>y>DNY;
/* does this floor have a ruler? The last one of a dungeon, every tenth of a labyrinth (labyrinth.js) */
const dnEnd=()=>dn.lab?dn.fl%10===0:dn.fl===dn.of;
/* floor light and dark, wall light and dark, rim, how dark it is, monsters by floor, the ruler of the last floor */
const DNK={cave:{f:[[74,62,66],[92,78,76],[110,94,86]],w:[[52,42,54],[84,70,76]],rim:[126,108,104],lamp:'mush',dark:.93,ids:['bat','spider','slime','kobold','goblin','mushroom','cragtroll'],boss:['webqueen','cragtroll','golem']},
 barrow:{f:[[70,66,70],[88,82,82],[106,98,92]],w:[[54,48,58],[90,82,86]],rim:[132,122,116],lamp:'torch',brick:1,dark:.9,ids:['skeleton','bonehound','ghost','bat','ghoul','wight'],boss:['draugr','wight','boneknight']},
 crypt:{f:[[72,68,84],[88,84,102],[106,102,118]],w:[[50,44,66],[86,78,104]],rim:[134,126,146],lamp:'torch',brick:1,dark:.88,ids:['skeleton','ghoul','ghost','cultist','candlewraith','wraith'],boss:['gravewarden','necro','boneknight']},
 sand:{f:[[150,116,78],[174,138,92],[196,160,108]],w:[[104,72,58],[154,114,80]],rim:[214,178,124],lamp:'torch',brick:1,dark:.76,ids:['dunescorpion','scarabswarm','skeleton','emberimp','bat','mummy'],boss:['mummy','sandreaper','glassgolem']},
 ice:{f:[[118,146,176],[146,176,202],[178,204,224]],w:[[66,88,128],[116,148,184]],rim:[222,238,248],lamp:'crys',dark:.78,ids:['icewolf','frostjelly','slime','bat','wisp','snowguard'],boss:['yeti','snowguard','frostfang']},
 ember:{f:[[58,44,50],[74,56,58],[92,70,66]],w:[[42,28,38],[78,54,58]],rim:[134,92,80],lamp:'lava',dark:.84,ids:['emberimp','magmasalamander','lavapup','bat','ashwraith','emberfox'],boss:['lavagolem','obsidiandrake','ifrit']},
 green:{f:[[56,72,62],[70,88,70],[86,106,78]],w:[[40,50,54],[72,88,80]],rim:[118,146,104],lamp:'mush',dark:.88,ids:['spider','thornbriar','mushroom','venomwasp','treant','bogwitch'],boss:['treant','mirebeast','basilisk']}};
let dnTheme=s=>s.hot?'ember':s.b===3||s.b===7?'ice':s.b===4||s.b===6&&s.kind==='crypt'?'sand':s.kind==='barrow'?'barrow':s.kind==='crypt'?'crypt':s.b===5||s.b===1&&s.v&1?'green':'cave';
/* a floor: rooms joined by passages two tiles wide, with a loop or two. grid: 0 rock, 1 floor */
const dnMake=(seed,fl,of)=>{let k=0;const R=()=>H(seed,++k,2001+fl),N=DNN,g=new Uint8Array(N*N),rooms=[],n=6+(dn?.lab?2+floor(fl/34):fl)+floor(R()*2);for(let t=0;t<240&&rooms.length<n;t++){const last=!rooms.length&&fl===of,w=last?10:!rooms.length&&dn?.law==='riddle'?8:5+floor(R()*5),h=last?8:4+floor(R()*4),x=2+floor(R()*(N-w-4)),y=3+floor(R()*(N-h-5));if(rooms.some(r=>x<r.x+r.w+2&&x+w+2>r.x&&y<r.y+r.h+3&&y+h+3>r.y))continue;rooms.push({x,y,w,h,cx:x+(w>>1),cy:y+(h>>1)})}
  const cut=(x,y)=>{if(x>1&&y>1&&x<N-2&&y<N-2)g[y*N+x]=1};for(const r of rooms)for(let j=0;j<r.h;j++)for(let i=0;i<r.w;i++)cut(r.x+i,r.y+j);
  const join=(a,b)=>{let x=a.cx,y=a.cy;const f=R()<.5,go=q=>{while(q?x!==b.cx:y!==b.cy){if(q)x+=sign(b.cx-x);else y+=sign(b.cy-y);cut(x,y);cut(x+1,y);cut(x,y+1);cut(x+1,y+1)}};go(f);go(!f)},sign=v=>v<0?-1:v>0?1:0;
  // nearest rooms first; the first room is the goal, the one farthest along the way from it is where the hero comes in
  const seen=[rooms[0]],left=rooms.slice(1);rooms[0].far=0;while(left.length){let b=null,bd=1e9;for(const a of seen)for(const c of left){const d=abs(a.cx-c.cx)+abs(a.cy-c.cy);if(d<bd){bd=d;b=[a,c]}}join(...b);b[1].far=b[0].far+bd;seen.push(b[1]);left.splice(left.indexOf(b[1]),1)}
  if(rooms.length>4)join(rooms[1+floor(R()*(rooms.length-1))],rooms[1+floor(R()*(rooms.length-1))]);rooms.sort((a,b)=>a.far-b.far);return{g,rooms,R}};
const dnXY=(i,j)=>[DNX+(i+.5)*DNT,DNY+DNT*8+(j+.5)*DNT];
const dnTile=(i,j)=>i<0||j<0||i>=DNN||j>=DNN?0:dn.g[j*DNN+i];
const dnH=(x,y)=>{if(!dn)return .9;let u=(x-DNX)/DNT,v=(y-DNY)/DNT-8;if(DNK[dn.th].brick)return dnTile(floor(u),floor(v))?.24:.8;u+=noise(x/38,y/38,2101)*.42+noise(x/13,y/13,2102)*.16-.5;v+=noise(x/38,y/38,2103)*.42+noise(x/13,y/13,2104)*.16-.5;const i=floor(u),j=floor(v),a=u-i,b=v-j,q=(dnTile(i,j)*(1-a)+dnTile(i+1,j)*a)*(1-b)+(dnTile(i,j+1)*(1-a)+dnTile(i+1,j+1)*a)*b;return .24+clamp(.98-q*1.55,0,.6)};

/* ---------- what stands inside ---------- */
/* the stairs, in the stone of each dungeon, built with the culture kit so that light, shadow and slant fit everything else.
   Down: a well in the floor with a low wall on three sides; one steps in from the front, and every step away from us lies deeper and darker.
   Up: steps that climb to a doorway full of daylight */
const dnRamp=(T,k=1)=>{const[a,b]=T.w,c=T.rim,m=(p,q,t)=>p.map((v,i)=>min(255,(v+(q[i]-v)*t)*k));return[m(a,[14,10,24],.45),a,m(a,b,.75),m(b,c,.55),m(c,[255,255,255],.12)]};
const dnStair={down:T=>{const P=dnRamp(T),st=CUM.stone(P,8,4,41),F=[m=>wlP(P,m)][0],N=6;return cuBuild(40,27,8,b=>{
   b.free(4,3,32,24,(t,x,y)=>{const q=27-y,n=floor(q/4),e=q-n*4,u=min(x-4,35-x),w=n*.9,dk=1-n/N;if(n>=N||u<w)return wlMix(P[0],[10,8,18],.55+n*.07);const c=e<1?.98:e<3?.72:.4;return wlMix([12,9,22],F(clamp(c-(x>26?.12:0),0,.99)),clamp(dk*1.08,.06,1))},()=>[0,1]);
   b.box(0,0,40,4,0,7,st);b.box(0,3,4,22,0,7,st);b.box(36,3,4,22,0,7,st);for(const x of[0,35])b.box(x,21,5,5,0,9,CUM.plain(P))})},
 up:T=>{const P=dnRamp(T,1.06),st=CUM.stone(P,8,4,43);return cuBuild(38,26,34,b=>{b.box(5,1,28,7,0,32,st,{dec:[{x:19,z:12,w:18,h:19,f:(a,q)=>{const e=q<10?abs(a)/6:hypot(a/6,(q-10)/7);return e<=1?e<.55?[255,252,232]:[255,232,164]:e<1.45?P[4]:null}}]});
   b.box(3,0,32,9,31,2,CUM.plain(P));for(let i=0;i<4;i++)b.box(9,8+i*4,20,4,0,12-i*3,(t,x,y,z,h,l)=>t?mod(y,4)===3?P[4]:wlP(P,.76):wlP(P,.34));for(const x of[5,29])b.free(x,8,4,17,st,(X,Y)=>[0,15-(Y-8)*.62])})}};
const dnSpr={},dnSized=(n,s)=>{if(DNZ[n])s.z=DNZ[n];return s};const DNZ={coffin:.62,pot:.66,spike:.8},dnS=(n)=>dnStair[n]?dnSpr[n+dn.th]??=dnStair[n](DNK[dn.th]):dnSpr[n]??=dnSized(n,({
 torch:()=>strs(['..oo..','.oyyo.','oyYYyo','oyYYyo','.oyyo.','..oo..','..ob..','..ob..','..oo..'],{o:'#2b1f3d',y:'#ff9a3c',Y:'#ffe9a0',b:'#8a5236'}),
 mush:()=>strs(['...oooo....','..occcco...','.ocCccCco..','occcccccco.','.oowwwoo.oo','...oWo..oco','...owo.occco','...oWo..ow.','...ooo..oo.'],{o:'#23304a',c:'#5fd0c0',C:'#d2fff0',w:'#d8d2c0',W:'#aaa294'}),
 crys:()=>strs(['....oo....','...owco...','...owco.o.','.o.owcooco','ocoowcowco','owcowcowco','owcoccocCo','.oooooooo.'],{o:'#2b3f6d',w:'#ffffff',c:'#9fe8ff'}),
 lava:()=>strs(['....oo....','...oyyo...','..oyYYyo..','.oryYYyro.','.orryyrro.','..oooooo..'],{o:'#2b1520',y:'#ffb63f',Y:'#fff0b0',r:'#e2552c'}),
 coffin:()=>wlMk(18,30,(x,y)=>{const u=abs(x+.5-9),w=y<8?5+y*.45:8.6-(y-8)*.14;if(u>w)return null;if(y>24)return[70,62,80];return u>w-1.6?[156,148,164]:abs(u)<1.2&&y>4&&y<18||y>7&&y<10&&u<4?[150,142,158]:[118,110,130]}),
 spike:()=>wlMk(13,20,(x,y)=>{const u=abs(x+.5-6.5+noise(y/5,1,2110)),w=y*.31;return u<w?wlP([[60,52,66],[92,80,90],[128,112,114],[166,148,140]],.9-(x/13)*.6-(y/20)*.2):null}),
 pot:()=>wlMk(12,13,(x,y)=>{const u=(x+.5-6)/6,w=y<2?.6:y<4?.42:1-abs(y-8)*.07;return abs(u)<w?y===6?[222,186,120]:wlP([[96,54,44],[136,76,54],[176,104,70],[212,140,96]],.85-u*.4-y*.02):null})}[n]()));
const dnProps=(ox,oy,C0)=>dn.props.filter(p=>p.x>=ox&&p.x<ox+C0&&p.y>=oy&&p.y<oy+C0);
const dnFill=()=>{const T=DNK[dn.th],R=dn.R,out=dn.props=[],put=(n,x,y,r,o={})=>out.push({k:'town',x:round(x),y:round(y),s:typeof n==='string'?dnS(n):n,r,dep:5,...o}),rooms=dn.rooms;dn.posts=[];dn.chests=[];
  const start=rooms[rooms.length-1],goal=rooms[0],free=(x,y,q=9)=>!solidGround(x-q,y)&&!solidGround(x+q,y)&&!solidGround(x,y-8)&&!solidGround(x,y+7)&&!out.some(p=>abs(p.x-x)<p.r+q+5&&abs(p.y-y)<14)&&!dn.chests.some(c=>hypot(c.x-x,c.y-y)<18);
  {const[x,y]=dnXY(start.cx,start.cy);dn.in=[x,y+16];put('up',x,y-4,0);dn.up={kind:'dnUp',x,y:y+4}}
  {const[x,y]=dnXY(goal.cx,goal.cy);dn.goal={kind:dn.fl<dn.of?'dnDown':'dnOut',x,y:y-4};if(dn.fl<dn.of&&!dnEnd())out.push({k:'town',x,y:y+4,s:dnS('down'),r:0,flat:1})}
  rooms.forEach((r,n)=>{const[x0,y0]=dnXY(r.x,r.y),[x1,y1]=dnXY(r.x+r.w-1,r.y+r.h-1);
    // light along the north wall
    const m=r.w>6?2:1;for(let i=0;i<m;i++){const x=x0+(x1-x0)*(m===1?.5:i?.82:.18);if(T.lamp==='torch'){for(let q=0;q<40;q++)if(!solidGround(x,y0-12+q)){put('torch',x,y0-13+q-1,0,{lamp:1});break}}else if(free(x,y0+8))put(T.lamp,x,y0+8,3,{lamp:1})}
    if(r.w>=8&&r.h>=5)for(const a of[.26,.74])for(const b of[.3,.78]){const x=x0+(x1-x0)*a,y=y0+(y1-y0)*b;if(free(x,y,6)&&n)put(T.brick?SPR.col:'spike',x,y,5)}
    for(let i=0;i<3+floor(R()*4);i++){const x=x0+R()*(x1-x0),y=y0+6+R()*(y1-y0-6);if(!free(x,y,6)||hypot(x-dn.goal.x,y-dn.goal.y)<34||r===start&&hypot(x-dn.in[0],y-dn.in[1])<40)continue;const q=R();put(dn.th==='crypt'&&q<.35||dn.th==='barrow'&&q<.25?'coffin':q<.5?(T.brick?'pot':'spike'):q<.75?wlSpr('bones'):T.brick?SPR.stump:MTB[dn.b][0],x,y,q>=.5&&q<.75?0:6)}
    if(r===start)return;const c=r===goal&&dnEnd()?0:1+floor(R()*2.4)+(dn.fl>1?1:0);for(let i=0;i<c;i++){const x=x0+R()*(x1-x0),y=y0+8+R()*(y1-y0-8);if(free(x,y))dn.posts.push({id:T.ids[dn.lab?floor(R()*T.ids.length):min(T.ids.length-1,floor(R()*(T.ids.length-1.6+dn.fl*.8)))],x,y})}
    if(n&&R()<(dn.lab?.55:.42)){const x=x0+(R()<.5?.12:.88)*(x1-x0),y=y0+10;if(free(x,y))dn.chests.push({x,y,dn:1,key:'d'})}});
  if(!dn.chests.length){const r=rooms[1],[x,y]=dnXY(r.x+1,r.y+1);dn.chests.push({x,y,dn:1,key:'d'})}
  if(dnEnd()){const[x,y]=dnXY(goal.cx,goal.cy);dn.posts.push({id:dn.ruler||T.boss[floor(R()*T.boss.length)],x,y:y+10,boss:1})}lrFill(free,put);hdFill(free);if(dn.lab)lbFill(free,put);
  const seenF=new Set();for(const p of dn.posts)if(!MONS[p.id])p.id='skeleton';seenF.clear()};
/* one piece of the floor, in the same shape that chunkWork gives */
function*dnChunk(cx,cy){const ox=cx*C,oy=cy*C,[base,g]=cv(C,C),im=g.createImageData(C,C),D=im.data;if(!dn){g.fillStyle='#0b0a14';g.fillRect(0,0,C,C);return{base,foam:null,props:[],solid:[],used:0}}
  const T=DNK[dn.th],W=C,N=C+18,S=new Uint8Array(W*(N+4)),pk=peakAt();for(let y=0;y<N+4;y++){for(let x=0;x<W;x++)S[y*W+x]=dnH(ox+x,oy+y-18)>pk?1:0;if(y%24===23)yield}
  for(let y=0;y<C;y++){if(y%24===23)yield;for(let x=0;x<C;x++){const wx=ox+x,wy=oy+y,p=(y+18)*W+x,r=H(wx,wy,2121),o=(y*C+x)*4;let c;if(S[p]){let e=9;for(let q=1;q<=3;q++)if(!S[p+q*W]){e=q;break}const side=x>1&&!S[p-2]||x<C-2&&!S[p+2]||!S[p-2*W];c=e<3?T.rim:e<4||side?wlMix(T.w[0],T.rim,.45):wlMix(T.w[0],[10,8,18],.62+noise(wx/14,wy/11,2122)*.3)}
    else{let d=0;for(let q=1;q<=17;q++)if(S[p-q*W]){d=q;break}if(d&&d<=FACE){let t=.62-d/FACE*.42;if(T.brick){const b=5,row=floor(d/4),u=mod(wx+(row&1)*b,b*2);t+=(!u||d%4===0?-.3:(H(floor((wx+(row&1)*b)/(b*2)),row+floor(wy/9),2123)-.5)*.25)}else t+=noise(wx/5,(wy+d*2)/6,2124)*.5;c=wlMix(T.w[0],T.w[1],clamp(t+.3,0,1.1))}
      else{let t;if(T.brick){const sx=mod(wx,16),sy=mod(wy,12),id=H(floor(wx/16),floor(wy/12),2125);t=!sx||!sy?-.12:.4+id*.35+noise(wx/6,wy/5,2126)*.25;if(id<.05&&sx>2&&sy>2)t-=.3}else t=.46+noise(wx/22,wy/16,2127)*.6+noise(wx/6,wy/5,2128)*.25+(r>.985?.4:0);t=clamp(t,0,1)*2;c=t<1?wlMix(T.f[0],T.f[1],floor(t*3+r*.4)/3):wlMix(T.f[1],T.f[2],floor((t-1)*3+r*.4)/3);if(dn.th==='green'||dn.th==='cave'){const m=noise(wx/34,wy/28,2129)+noise(wx/8,wy/7,2130)*.3;if(m>.34)c=wlMix(c,[70,112,72],.45)}if(dn.th==='ember'){const m=abs(noise(wx/40,wy/34,2131)+noise(wx/12,wy/11,2132)*.25);if(m<.035)c=m<.014?[255,170,58]:[190,62,34]}if(T.pat)c=T.pat(wx,wy,c,r,T);if(dn.th==='sand'){const m=noise(wx/44,wy/30,2133)+noise(wx/9,wy/8,2134)*.25;if(m>.22)c=wlMix(c,[224,186,124],.7)}
        const near=x>0&&S[p-1]||x<C-1&&S[p+1];if(d)c=wlMix(c,[14,10,24],.42*(1-(d-FACE)/6));if(near)c=wlMix(c,[14,10,24],.35)}}
    D[o]=c[0];D[o+1]=c[1];D[o+2]=c[2];D[o+3]=255}}
  g.putImageData(im,0,0);const props=dnProps(ox,oy,C);/* what lies flat may reach over the edge of a chunk: every chunk it touches draws its part */for(const p of dn.props)if(p.flat){const u=p.x-ox-(p.s.width>>1),v=p.y-oy-p.s.height+8;if(u<C&&v<C&&u+p.s.width>0&&v+p.s.height>0)g.drawImage(p.s,u,v)}return{base,foam:null,props:props.filter(p=>!p.flat),solid:props.filter(p=>p.r),used:0}}

/* ---------- going in and out ---------- */
const dnFloor=()=>{ntLeave(-1);dn.jarF=null;if(dn.lab)lbSet();Object.assign(dn,(dn.lab?lbMake:dn.law==='maze'?lrMaze:dnMake)(dn.seed,dn.fl,dn.of));dn.seen=new Uint8Array(DNN*DNN);for(const s of['props','posts','chests'])dn[s]=[];dnFill();foes=[];zones=[];shots=[];pwPatch=[];tmZ=[];chunks.clear();work.clear();mmX=NaN;mmJob=null;const[x,y]=dn.in;arrive(x,y);for(const o of tpPals){o.x=x;o.y=y}lrFriend();ntDive();fx.push({k:'dnfade',x,y,t:0,l:.9});if(dn.lab)lbFloorSay()};
let dnEnter=s=>{if(dn||hero.fly)return;hero.act=null;dn={th:dnTheme(s),b:s.b===undefined?0:s.b,name:s.name||'',key:s.key,kind:s.kind,seed:floor(random()*1e6),fl:1,of:2+(s.v&1),back:[s.x,s.y+(s.kind==='cave'?16:18)],hot:s.hot};lrStart();G.dives=(G.dives||0)+1;dnFloor()};
const dnLeave=()=>{if(!dn)return;const b=dn.back;dn=null;lrClear();chunks.clear();work.clear();mmX=NaN;mmJob=null;arrive(...b);fx.push({k:'dnfade',x:hero.x,y:hero.y,t:0,l:.9})};
const dnUse=s=>{if(!dn)return false;if(s.kind==='dnUp'||s.kind==='dnOut'&&dn.won){dnLeave();return true}if(s.kind==='dnDown'){if(s.lie){lrLie();return true}dn.fl++;dnFloor();return true}return false};
Object.assign(SITE,{dnUp:['','Climb out'],dnDown:['','Go down'],dnOut:['','Leave']});
/* every fifth of a second: what is near, what is seen, who comes */
const dnSlow=()=>{siteHere=null;for(const s of[dn.up,dn.goal,...dn.more||[]])if(hypot(s.x-hero.x,s.y-hero.y)<34&&(s.kind!=='dnOut'&&!(dn.lab&&s.kind==='dnDown'&&dnEnd())||dn.won))siteHere=s;const u=floor((hero.x-DNX)/DNT),v=floor((hero.y-DNY)/DNT)-8;for(let j=-5;j<=5;j++)for(let i=-6;i<=6;i++){const a=u+i,b=v+j;if(a>=0&&b>=0&&a<DNN&&b<DNN&&hypot(i,j*1.2)<6.4&&!dn.seen[b*DNN+a]){dn.seen[b*DNN+a]=1;dn.fresh=1}}};
const dnPopulate=()=>{const far=hypot(VW,VH)*.9;for(const p of dn.posts){if(p.done||p.f&&foes.includes(p.f)||hypot(p.x-hero.x,p.y-hero.y)>far*.7)continue;const m=MONS[p.id],old=p.f&&p.f.hp>0&&!p.boss?p.f.hp:0,f=addFoe(m,p.x,p.y,dn.lab?lbLv()+(p.boss?3:floor(random()*3)):clamp(levelFor(m,'open',p.y),LV-3,LV+7)+dn.fl-1+(p.boss?2:0)+(dn.deep||0)*5,{});f.dn=p;p.f=f;if(old)f.hp=min(f.mhp,old);if(p.boss){f.hp=f.mhp=round(f.mhp*(isBoss(m)?.5:m.tier>4?3.4:5.4)*(1+LV*.02));lrBoss(f);f.lead=1;f.sh=f.shm=maxShield(m)*1.5;if(dn.lab)lbUp(f,p)}}chests=dn.chests};
const dnFell=f=>{const p=f.dn;if(!p||!dn)return;p.done=1;if(!p.boss)return;if(dn.lab){lbFell(f);return}dn.won=1;G.cleared=(G.cleared||0)+1;const l=round(60+LV*12);gain(xpPart(.6),l);if(f.slain)hdDrop(f.x,f.y,dn.law,dn.deep||0);hdSummon(dn.goal.x+4,dn.goal.y+34,dn.chests,dn.law,{dn:2,deep:dn.deep||0,sure:dwSure()});dn.props.push({k:'town',x:round(dn.goal.x),y:round(dn.goal.y+4),s:dnS('up'),r:0,lamp:1});chunks.clear();work.clear();fx.push({k:'column',x:dn.goal.x,y:dn.goal.y,t:0,l:1.2,c:['#ffffff','#ffd25e']})};
const dnOpen=c=>{if(c.open)return;if(c.bait){hdSpring(c);return}if(c.kind){hdOpen(c);return}c.open=true;G.opened++;lrGreed(c);if(random()<.5)hdGive('dust',1+(dn.deep||0));if(random()<.35)hdFind();const big=c.dn===2,l=round(((big?90:26)+LV*(big?16:5)*(.8+random()*.5))*(1+.5*(dn.deep||0)));gain(xpPart(big?.25:.05),l);fx.push({k:'column',x:c.x,y:c.y,t:0,l:.7,c:['#fff6e0','#ffd25e']});puff(c.x,c.y,big?34:16,'#ffd25e',60,60);const w=big?grLoot(random()<.3,true):random()<.22+.15*(dn.deep||0)?grLoot(false,random()<.5):'';if(big){G.hp=maxHp();G.mp=maxMp()}const k=lnChest(big?.35:.05,big?.8:.3);say('Treasure! '+l+' Lumens.'+(w?' '+w:'')+(k?' '+k:''),w||k?4600:2600)};
const dnFade=(f,q)=>{ctx.globalAlpha=1-q;ctx.fillStyle='#0b0a14';ctx.fillRect(0,0,view.width,view.height);ctx.globalAlpha=1};
let dnTitle=()=>dn.lab?DNK[dn.th].name:LRNAME[dn.law]||({cave:'Cave',barrow:'Barrow',crypt:'Crypt',sand:'Buried halls',ice:'Ice cave',ember:'Ember cave',green:'Root cave',maze:'Labyrinth'})[dn.th];
