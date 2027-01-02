'use strict';
/* Playing together without a computer (the owner, 31 Dec 2026): one phone hosts, friends on the same Wi-Fi or on its hotspot join. The world (world.js)
   runs in this page; the app only opens a door on the network and carries the messages (nearby/Door.java). In a browser there is no door, and none of
   this shows. What the app offers is window.DriftNear, and every answer is JSON:
     open(name)  opens the door and lets the world be found: {port,word,at:['192.168.1.20',…]} or {error:'why'}
     shut()      closes it again
     look(on)    begins or ends looking for worlds nearby
     found()     what has been found so far: [{name,at:'192.168.1.20:8787'},…]
   Names start with nh. Loaded after net.js. */
let nhOnly=[]; // [true]: the door opens only for the second player at this computer (split.js)
let NH=null,nhSeen=[],nhLooks=false,nhLast='';const NHMAX=8;
const nhCan=()=>typeof DriftNear==='object'&&!!DriftNear&&!!DriftNear.open,nhAsk=(f,...a)=>{try{return JSON.parse(DriftNear[f](...a)||'null')}catch(e){return null}};
const nhKept=()=>{try{return JSON.parse(ntStore('world')||'null')}catch{return null}};
/* what this game holds: two phones with different monsters must not meet */
let nhMark='';const nhStamp=()=>{if(nhMark)return nhMark;let h=5381;for(const o of[MONS,FOLKS,CLASSES,DNK])for(const k of Object.keys(o).sort())for(const c of k+' ')h=(h*33^c.charCodeAt(0))>>>0;return nhMark=h.toString(36)};

/* ---------- the host ---------- */
const nhHost=name=>{name=name.trim();if(name.length<2){ntWhy('Choose a name of at least 2 letters.');return}ntQuit(true);ntStore('name',name);const w=name+'’s world',r=nhAsk('open',w,...nhOnly);
  if(!r||r.error||!r.port){ntWhy(r?.error||'The door could not be opened. Is Wi-Fi or your hotspot on?');return}
  const world=dwWorld({name:w,max:NHMAX,tz:new Date().getTimezoneOffset(),kept:nhKept(),save:o=>ntStore('world',JSON.stringify(o))}),H=NH={world,port:r.port,at:Array.isArray(r.at)?r.at.map(String).slice(0,4):[],guests:new Map(),ok:new Set(),line:null,beat:0,over:false};
  const line=H.line=new WebSocket('ws://127.0.0.1:'+r.port+'/host?'+r.word),to=t=>{if(line.readyState===1)line.send(t)};H.to=to;
  line.onopen=()=>{H.beat=setInterval(()=>{to('.');/* who comes in and says no word takes the place of a friend */for(const g of H.guests.values())if(!g.hello&&Date.now()-g.since>10000)to('-'+g.id)},1000);to('.')};line.onclose=()=>{if(NH===H){ntQuit(true);say('Your world is closed to friends. You go on alone.',4200)}};line.onerror=()=>{};
  line.onmessage=e=>{const t=String(e.data);if(t[0]==='+'){H.guests.set(t.slice(1),{id:t.slice(1),h:null,name:'',hello:'',since:Date.now()});return}if(t[0]==='-'){const g=H.guests.get(t.slice(1));H.guests.delete(t.slice(1));g?.h?.close();if(g)nhDoor();return}
    const i=t.indexOf('|'),g=H.guests.get(t.slice(0,i)),m=t.slice(i+1);if(!g)return;if(g.h)g.h.text(m);else if(!g.hello)nhKnock(g,m)};
  /* the host's own game sits right beside the world: no network in between */
  const me={readyState:1,send:t=>mine.text(t),close(){if(me.readyState!==1)return;me.readyState=3;mine.close();queueMicrotask(()=>me.onclose?.())}},mine=world.join({send:t=>queueMicrotask(()=>{if(me.readyState===1)me.onmessage?.({data:t})}),close(){if(me.readyState===1){me.readyState=3;queueMicrotask(()=>me.onclose?.())}}});
  ntBegin({url:'',name,key:'',dial:()=>{queueMicrotask(()=>me.onopen?.());return me}});ntShow='near'};
/* somebody knocks: whoever was let in once today comes in by himself, everybody else waits for the host's word */
const nhKnock=(g,t)=>{if(t.length>8000)return;let m;try{m=JSON.parse(t)}catch{return}if(!m||m.k!=='hello')return;g.hello=t;g.key=String(m.id||'').slice(0,64);g.name=String(m.name??'').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069<>]/g,'').trim().slice(0,16)||'Somebody';if(g.key&&NH.ok.has(g.key)){nhLet(g);return}if(NH.world.players.size>=NHMAX){NH.to(g.id+'|'+JSON.stringify({k:'no',t:'This world is full.'}));NH.to('-'+g.id);NH.guests.delete(g.id);return}NH.to(g.id+'|'+JSON.stringify({k:'wait',t:NT?.name||''}));nhDoor()};
const nhLet=g=>{if(!NH||g.h||!NH.guests.has(g.id))return;const H=NH;if(g.key)H.ok.add(g.key);g.h=H.world.join({send:t=>H.to(g.id+'|'+t),close:()=>H.to('-'+g.id)});g.h.text(g.hello);nhDoor()};
const nhNo=g=>{if(!NH||g.h)return;NH.to(g.id+'|'+JSON.stringify({k:'no',t:'Not now, says '+(NT?.name||'the host')+'.'}));NH.to('-'+g.id);NH.guests.delete(g.id);nhDoor()};
const nhWaiting=()=>NH?[...NH.guests.values()].filter(g=>g.hello&&!g.h):[];
/* the question stands where invitations stand, one at a time */
const nhDoor=()=>{if(!NT)return;const w=nhWaiting(),a=NT.ask;if(a?.what==='door'&&!w.includes(a.g))NT.ask=null;if(!NT.ask&&w.length){const g=w[0];NT.ask={what:'door',g,name:g.name,at:Infinity};say(g.name+' is at the door.',3600)}ntHud(true);ntPanel()};
const nhShut=()=>{const H=NH;if(!H)return;NH=null;clearInterval(H.beat);for(const g of H.guests.values()){H.to(g.id+'|'+JSON.stringify({k:'no',t:'The world is closed.'}));H.to('-'+g.id)}H.world.stop();try{H.line.close()}catch{}nhAsk('shut')};

/* ---------- worlds nearby ---------- */
const nhLook=()=>{const on=nhCan()&&!ntOn()&&!$('netSheet').hidden;if(on!==nhLooks){nhLooks=on;nhAsk('look',on);if(!on){nhSeen=[];nhLast=''}}if(!on)return;const l=nhAsk('found'),t=JSON.stringify(l||[]);if(t===nhLast)return;nhLast=t;nhSeen=(Array.isArray(l)?l:[]).filter(q=>q&&ntUrl(String(q.at))).slice(0,12).map(q=>({name:String(q.name||'').replace(/[<>\u0000-\u001f]/g,'').slice(0,40),at:String(q.at)}));if(!NT||NT.over)ntPanel()};
setInterval(()=>{if(nhCan())nhLook()},700);

/* ---------- the pages ---------- */
/* before joining: host a world, or walk into one that is near */
const nhPage=(box,btn)=>{if(!nhCan())return;const wait=NT&&!NT.over;if(window.DriftTwo&&!wait)box.append(E('h3','','On this computer'),btn('Play together on this PC','go',()=>twoStart()));box.append(E('h3','','Worlds near you'));if(!nhSeen.length)box.append(E('p','','None yet. Friends must be on the same Wi-Fi, or on the hotspot of whoever hosts.'));for(const q of nhSeen){const r=E('div','up'),d=E('div');d.append(E('b','',q.name),E('small','',q.at));const b=btn('Join','go',()=>ntJoin(q.at,$('netName').value,''),'Join '+q.name);b.disabled=!!wait;r.append(d,b);box.append(r)}
  box.append(E('h3','','Host a world'),E('p','','Your '+(window.DriftNative?.pc?'computer':'phone')+' keeps the world, and up to '+(NHMAX-1)+' friends come to you. You keep your own hero, and so do they.'));const b=btn('Open your world','go',()=>nhHost($('netName').value));b.disabled=!!wait;box.append(b,E('h3','','Join by address'))};
/* while hosting: who is at the door, and how friends find it */
const nhHere=(box,btn)=>{if(!NH)return;const w=nhWaiting();if(w.length){box.append(E('h3','','At the door'));for(const g of w){const r=E('div','up'),d=E('div');d.append(E('b','',g.name));r.append(d,btn('Let in','go',()=>nhLet(g),'Let '+g.name+' in'),btn('Not now','',()=>nhNo(g),'Send '+g.name+' away'));box.append(r)}}
  if(nhOnly.length){box.append(E('p','','The two of you play on this computer. To let friends in as well, stop playing together, open your world here, and begin again.'));return}
  const f=E('div','nhq'),d=E('div');d.append(E('b','','Friends can come in'),E('p','','They join the same Wi-Fi, or your hotspot, and find your world under Friends. A phone or computer without the app opens this in its browser:'));for(const a of NH.at)d.append(E('p','nha',a+':'+NH.port));if(!NH.at.length)d.append(E('p','','No Wi-Fi and no hotspot right now.'));f.append(d);if(NH.at.length){const c=nhQr('http://'+NH.at[0]+':'+NH.port);if(c)f.append(c)}box.append(f)};

/* ---------- a QR code ---------- bytes, level L, versions 2 and 3: room for 53 letters, more than any address here */
const nhBits=t=>{const d=[...new TextEncoder().encode(t)],v=d.length<=32?2:3,n=v===2?34:55,e=v===2?10:15;if(d.length>53)return null;const b=[];const put=(x,k)=>{for(let i=k-1;i>=0;i--)b.push(x>>i&1)};put(4,4);put(d.length,8);d.forEach(x=>put(x,8));put(0,min(4,n*8-b.length));while(b.length%8)b.push(0);const w=[];for(let i=0;i<b.length;i+=8)w.push(parseInt(b.slice(i,i+8).join(''),2));for(let i=0;w.length<n;i++)w.push(i%2?17:236);
  const X=[1],L=[];for(let i=1;i<256;i++)X[i]=X[i-1]<<1^(X[i-1]>127?285:0);X.forEach((x,i)=>{if(i<255)L[x]=i});const mul=(a,c)=>a&&c?X[(L[a]+L[c])%255]:0;let g=[1];for(let i=0;i<e;i++){const q=Array(g.length+1).fill(0);g.forEach((c,j)=>{q[j]^=c;q[j+1]^=mul(c,X[i])});g=q}
  const r=[...w,...Array(e).fill(0)];for(let i=0;i<n;i++){const c=r[i];if(c)g.forEach((q,j)=>r[i+j]^=mul(q,c))}return{v,w:[...w,...r.slice(n)]}};
const nhGrid=t=>{const q=nhBits(t);if(!q)return null;const s=17+4*q.v,M=Array.from({length:s},()=>Array(s).fill(null)),set=(x,y,k)=>{if(x>=0&&y>=0&&x<s&&y<s)M[y][x]=k?1:0};
  for(const[a,b]of[[0,0],[s-7,0],[0,s-7]])for(let y=-1;y<8;y++)for(let x=-1;x<8;x++){const m=max(abs(x-3),abs(y-3));set(a+x,b+y,m===3||m<2)}const c=s-7;for(let y=-2;y<3;y++)for(let x=-2;x<3;x++)set(c+x,c+y,max(abs(x),abs(y))!==1);for(let i=8;i<s-8;i++){set(i,6,i%2===0);set(6,i,i%2===0)}
  /* level L, mask 0 */let f=8<<10;for(let i=14;i>=10;i--)if(f>>i&1)f^=1335<<i-10;f=(8<<10|f)^21522;const F=i=>f>>i&1;for(let i=0;i<6;i++)set(8,i,F(i));set(8,7,F(6));set(8,8,F(7));set(7,8,F(8));for(let i=9;i<15;i++)set(14-i,8,F(i));for(let i=0;i<8;i++)set(s-1-i,8,F(i));for(let i=8;i<15;i++)set(8,s-15+i,F(i));set(8,s-8,1);
  let i=0;for(let x=s-1,up=true;x>0;x-=2,up=!up){if(x===6)x--;for(let k=0;k<s;k++){const y=up?s-1-k:k;for(const u of[x,x-1])if(M[y][u]===null){const b=i<q.w.length*8?q.w[i>>3]>>7-i%8&1:0;i++;M[y][u]=b^((u+y)%2===0?1:0)}}}return M};
const nhQr=t=>{const M=nhGrid(t);if(!M)return null;const n=M.length,z=4,c=E('canvas','nhc');c.width=c.height=(n+8)*z;c.setAttribute('role','img');c.setAttribute('aria-label','QR code of '+t);const g=c.getContext('2d');g.fillStyle='#ffffff';g.fillRect(0,0,c.width,c.height);g.fillStyle='#000000';M.forEach((r,y)=>r.forEach((k,x)=>{if(k)g.fillRect((x+4)*z,(y+4)*z,z,z)}));return c};
