const dwWorld=(()=>{'use strict';
/* The rules of a shared world, and nothing else: who is where, who hears what, parties, guilds. No packages, no files, no sockets, so the same rules
   run on a computer (server/server.js) and on the phone of a friend who hosts (host.js). Whoever carries the messages calls
   const h=world.join({send(text),close()}) for each player, then h.text(what came) and h.close(). It does not run the fights: every player's device
   runs its own hero, and each monster is run by the device that met it. That is right for friends. */
const VERSION=2,NEAR=1000,WORLD=6912000,PARTY=4,LIMIT=65536;                // NEAR: how far others are seen, in art pixels
const CLEAN=/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069<>]/g,text=(t,n)=>(typeof t==='string'||typeof t==='number'?String(t):'').replace(CLEAN,'').trim().slice(0,n),num=(v,a,b,d=0)=>Number.isFinite(v)?Math.min(b,Math.max(a,v)):d;
/* SHA-256, written out: a page that a phone hands to another has no crypto.subtle */
const dwSha=s=>{const b=[...new TextEncoder().encode(s)],n=b.length*8,K=[],H=[],R=(x,k)=>x>>>k|x<<32-k;for(let c=2;K.length<64;c++){let p=1;for(let i=2;i*i<=c;i++)if(c%i===0){p=0;break}if(p){if(H.length<8)H.push((Math.sqrt(c)%1)*2**32|0);K.push((Math.cbrt(c)%1)*2**32|0)}}
  b.push(128);while(b.length%64!==56)b.push(0);for(let i=7;i>=0;i--)b.push(i>3?0:n>>>i*8&255);for(let o=0;o<b.length;o+=64){const w=[];for(let i=0;i<64;i++){if(i<16)w[i]=b[o+i*4]<<24|b[o+i*4+1]<<16|b[o+i*4+2]<<8|b[o+i*4+3];else{const x=w[i-15],y=w[i-2];w[i]=w[i-16]+(R(x,7)^R(x,18)^x>>>3)+w[i-7]+(R(y,17)^R(y,19)^y>>>10)|0}}
    let[A,B,C,D,E,F,G,Z]=H;for(let i=0;i<64;i++){const t=Z+(R(E,6)^R(E,11)^R(E,25))+(E&F^~E&G)+K[i]+w[i]|0,u=(R(A,2)^R(A,13)^R(A,22))+(A&B^A&C^B&C)|0;Z=G;G=F;F=E;E=D+t|0;D=C;C=B;B=A;A=t+u|0}[A,B,C,D,E,F,G,Z].forEach((v,i)=>H[i]=H[i]+v|0)}
  return H.map(v=>(v>>>0).toString(16).padStart(8,'0')).join('')};
const dwRandom=()=>[...globalThis.crypto.getRandomValues(new Uint8Array(16))].map(v=>v.toString(16)).join('');

const dwWorld=({key='',max=50,name='A private world',tz=null,kept=null,save=null,log=()=>{}}={})=>{
  const players=new Map(),parties=new Map(),guilds={};let nextId=1,nextParty=1,dirty=false;             // guilds: by name in small letters
  if(kept?.guilds)for(const k in kept.guilds)guilds[k]=kept.guilds[k];if(tz===null&&Number.isFinite(kept?.tz))tz=kept.tz;
  const keep=()=>{if(!save||!dirty)return;dirty=false;save({v:1,guilds,tz})};
  const hash=t=>dwSha('driftward '+t).slice(0,24);           // the secret of a player never leaves this place again
  const dist=(a,b)=>{let x=Math.abs(a.x-b.x);x=Math.min(x,WORLD-x);return Math.hypot(x,a.y-b.y)},near=(a,b,r=NEAR)=>a.where===b.where&&dist(a,b)<r;
  const all=o=>{const t=JSON.stringify(o);for(const p of players.values())p.ws.send(t)},say=(p,t)=>p.ws.send({k:'say',c:'system',t}),card=p=>({id:p.id,name:p.name,lv:p.lv,cls:p.cls,look:p.look,guild:p.guild?guilds[p.guild]?.tag||'':''});
  const byId=i=>players.get(i),partyOf=p=>parties.get(p.party),guildOf=p=>guilds[p.guild];

  /* parties: four players, the first one leads */
  const tellParty=g=>{const l=g.members.map(byId).filter(Boolean),t=JSON.stringify({k:'party',id:g.id,lead:g.members[0],members:l.map(p=>p.id)});for(const p of l)p.ws.send(t)};
  const leaveParty=p=>{const g=partyOf(p);p.party=0;p.ws.send({k:'party',id:0,members:[]});if(!g)return;g.members=g.members.filter(i=>i!==p.id);if(g.members.length<2){for(const i of g.members){const q=byId(i);if(q){q.party=0;q.ws.send({k:'party',id:0,members:[]})}}parties.delete(g.id)}else tellParty(g)};
  const partyDo=(p,m)=>{const g=partyOf(p),q=byId(m.who);
    if(m.do==='invite'){if(!q||q===p)return;if(q.party)return say(p,q.name+' is already in a party.');if(g&&g.members.length>=PARTY)return say(p,'A party holds '+PARTY+' players.');if(g&&g.members[0]!==p.id)return say(p,'Only the leader of the party can invite.');q.asked=p.id;q.askedAt=Date.now();q.ws.send({k:'ask',what:'party',who:p.id,name:p.name});say(p,'You asked '+q.name+' to join.')}
    if(m.do==='accept'){const h=byId(p.asked);if(!h||Date.now()-p.askedAt>12e4)return say(p,'That invitation is gone.');p.asked=0;if(p.party)leaveParty(p);let k=partyOf(h);if(!k){k={id:nextParty++,members:[h.id]};parties.set(k.id,k);h.party=k.id}if(k.members.length>=PARTY)return say(p,'That party is full.');k.members.push(p.id);p.party=k.id;tellParty(k);for(const i of k.members)if(i!==p.id)say(byId(i),p.name+' joins the party.')}
    if(m.do==='no'){const h=byId(p.asked);p.asked=0;if(h)say(h,p.name+' says: not now.')}
    if(m.do==='leave')leaveParty(p);
    if(m.do==='kick'&&g&&g.members[0]===p.id&&q&&q.party===p.party&&q!==p){leaveParty(q);say(q,'You are no longer in the party.')}
    if(m.do==='lead'&&g&&g.members[0]===p.id&&g.members.includes(m.who)){g.members=[m.who,...g.members.filter(i=>i!==m.who)];tellParty(g)}};

  /* guilds: kept on disk. Deeds of all members raise it; every week there is something to do together */
  const RANK=['Member','Officer','Leader'],GMAX=50,need=l=>200*l*l,week=()=>Math.floor((Date.now()/864e5+3)/7),level=g=>{let l=1;while(l<20&&g.deeds>=need(l))l++;return l};
  const GOALS=[['wins','Beat # monsters together',300],['big','Beat # great monsters together',15],['seals','Seal # cards together',40],['chests','Open # chests together',60],['tales','Finish # chapters of stories together',12]];
  const goal=g=>{const w=week();if(g.week!==w){g.week=w;g.did=0;g.done=0;g.goal=w%GOALS.length;g.size=Math.max(3,Math.min(20,Object.keys(g.members).length))}const[k,t,n]=GOALS[g.goal],of=Math.ceil(n*g.size/4);return{what:k,text:t.replace('#',of),n:Math.min(of,g.did),of,done:!!g.done}};
  const show=g=>{const l=level(g),on=new Set([...players.values()].filter(p=>p.guild===g.key).map(p=>p.key));return{k:'guild',name:g.name,tag:g.tag,c:g.c,motto:g.motto,level:l,deeds:g.deeds,need:need(l),from:l>1?need(l-1):0,goal:goal(g),members:Object.entries(g.members).map(([k,m])=>({n:m.name,r:m.rank,lv:m.lv,d:m.deeds,on:on.has(k),h:k.slice(0,8)})).sort((a,b)=>b.r-a.r||b.d-a.d)}};
  const tellGuild=g=>{for(const p of players.values())if(p.guild===g.key)p.ws.send({...show(g),me:g.members[p.key]?.rank??0})},outOf=p=>{p.guild='';p.ws.send({k:'guild',name:''});all({k:'who',p:card(p)})};
  const guildDo=(p,m)=>{const g=guildOf(p),r=g?g.members[p.key]?.rank??0:0;
    if(m.do==='found'){if(g)return say(p,'You already have a guild.');const n=text(m.name,24),t=text(m.tag,4).toUpperCase().replace(/[^\p{L}\p{N}]/gu,''),k=n.toLowerCase();if(n.length<3||t.length<2)return p.ws.send({k:'guildno',t:'A guild needs a name of 3 letters or more, and a tag of 2 to 4.'});if(guilds[k]||Object.values(guilds).some(q=>q.tag===t))return p.ws.send({k:'guildno',t:'That name or tag is taken.'});
      guilds[k]={key:k,name:n,tag:t,c:num(m.c,0,7)|0,motto:'',deeds:0,members:{[p.key]:{name:p.name,rank:2,lv:p.lv,deeds:0}},week:0};p.guild=k;dirty=true;p.ws.send({k:'founded'});tellGuild(guilds[k]);all({k:'who',p:card(p)});return}
    if(m.do==='join'){const h=guilds[p.gasked];p.gasked='';if(!h||p.guild)return say(p,'That invitation is gone.');if(Object.keys(h.members).length>=GMAX)return say(p,'The guild is full.');h.members[p.key]={name:p.name,rank:0,lv:p.lv,deeds:0};p.guild=h.key;dirty=true;tellGuild(h);all({k:'who',p:card(p)});return}
    if(!g)return;const who=Object.keys(g.members).find(k=>k.startsWith(text(m.h,8)||'-')),w=who&&g.members[who],there=who&&[...players.values()].find(q=>q.key===who);
    if(m.do==='invite'){const q=byId(m.who);if(r<1||!q)return;if(q.guild)return say(p,q.name+' already has a guild.');q.gasked=g.key;q.ws.send({k:'ask',what:'guild',who:p.id,name:p.name,guild:g.name});say(p,'You asked '+q.name+' to join '+g.name+'.')}
    if(m.do==='leave'){delete g.members[p.key];dirty=true;const l=Object.entries(g.members);if(!l.length)delete guilds[g.key];else{if(!l.some(([,q])=>q.rank===2))l.sort((a,b)=>b[1].rank-a[1].rank||b[1].deeds-a[1].deeds)[0][1].rank=2;tellGuild(g)}outOf(p)}
    if(m.do==='kick'&&w&&r>w.rank&&r>0){delete g.members[who];dirty=true;if(there)outOf(there);tellGuild(g)}
    if(m.do==='rank'&&w&&r===2&&who!==p.key){const to=num(m.r,0,2)|0;w.rank=to;if(to===2)g.members[p.key].rank=1;dirty=true;tellGuild(g)}
    if(m.do==='motto'&&r>0){g.motto=text(m.t,80);dirty=true;tellGuild(g)}};
  /* what a member has done since the last time he told: worth deeds, and part of the week's goal */
  const WORTH={wins:1,big:6,seals:4,chests:2,tales:15},CAP={wins:400,big:40,seals:60,chests:60,tales:9};
  const deeds=(p,m)=>{const g=guildOf(p);if(!g||!g.members[p.key])return;/* he may have been sent away meanwhile */const left=4000-(Date.now()-(p.told||0)),o=p.owed||(p.owed={});for(const k in WORTH)o[k]=Math.min(CAP[k],(o[k]||0)+(num(m[k],0,CAP[k])|0));
    /* told again too soon: kept, and counted when the time is up */
    if(left>0){if(!p.oweT){p.oweT=setTimeout(()=>{p.oweT=0;deeds(p,{})},left);p.oweT.unref&&p.oweT.unref()}return}m=o;p.owed=null;p.told=Date.now();const q=goal(g),l=level(g);let n=0;for(const k in WORTH){const v=num(m[k],0,CAP[k])|0;n+=v*WORTH[k];if(k===q.what)g.did+=v}if(!n)return;const me=g.members[p.key];g.deeds+=n;me.deeds+=n;me.lv=p.lv;me.name=p.name;
    if(!g.done&&g.did>=q.of){g.done=1;g.deeds+=100;for(const o of players.values())if(o.guild===g.key)o.ws.send({k:'goal',t:q.text})}if(level(g)>l)for(const o of players.values())if(o.guild===g.key)say(o,g.name+' is now a guild of level '+level(g)+'.');dirty=true;tellGuild(g)};

  const EVENTS=new Set(['hit','fell','zone','shot','beam','blow','take','ail','seal','skill','aid','dn','dq','da','raise','emote']);
  const join=raw=>{const ws={send:o=>raw.send(typeof o==='string'?o:JSON.stringify(o)),close(){raw.close();h.close()}},p={ws,id:0,name:'',x:0,y:0,where:'',st:null,lv:1,cls:'',look:null,party:0,guild:'',key:'',b:120,bt:Date.now(),asked:0,gasked:''};
        let gone=false;const h={close(){if(gone)return;gone=true;if(!p.id)return;leaveParty(p);players.delete(p.id);all({k:'left',id:p.id});if(p.guild&&guilds[p.guild])tellGuild(guilds[p.guild]);log(p.name+' left ('+players.size+')');if(!players.size)stop()},
    /* a message as it came over the line */
    text(t){if(gone||typeof t!=='string'||t.length>LIMIT)return;let m;try{m=JSON.parse(t)}catch{return}if(!m||typeof m!=='object')return;
      /* whatever one player sends, the world goes on for the others: he alone is sent away */try{h.message(m)}catch(e){log('a broken message: '+e.message);ws.close()}},
    get inside(){return !!p.id},
    message(m){if(gone)return;const now=Date.now();p.b=Math.min(160,p.b+(now-p.bt)*.09);p.bt=now;if(--p.b<0){if(p.b<-400)ws.close();return}   // about 90 messages a second at most
      if(!p.id){if(m.k!=='hello')return;const no=t=>{ws.send({k:'no',t});ws.close()};if(m.v!==VERSION)return no('Your game and this world are of different versions. Update both, then try again.');if(key){if(raw.tries?.()===false)return no('Too many wrong passwords. Wait a minute, then try again.');if(text(m.key,64)!==key){raw.wrong?.();return no('The password is not right.')}}const c=text(m.c,24),other=[...players.values()].find(q=>q.c);if(c&&other&&other.c!==c)return no('The others here play another version of the game. Update it on both sides, then try again.');const n=text(m.name,16);if(n.length<2)return no('Choose a name of at least 2 letters.');if(![...players.values()].some(q=>q.key===hash(text(m.id,64)))&&players.size>=max)return no('This world is full.');const me=hash(text(m.id,64)||dwRandom());for(const q of players.values())if(q.key===me)q.ws.close();if([...players.values()].some(q=>q.name.toLowerCase()===n.toLowerCase()))return no('Somebody here is already called '+n+'.');
        if(tz===null&&Number.isFinite(m.tz)){tz=num(m.tz,-900,900)|0;dirty=true}p.c=c;p.id=nextId++;p.name=n;p.key=me;p.lv=num(m.lv,1,9999,1)|0;p.cls=text(m.cls,4);p.look=m.look&&JSON.stringify(m.look).length<2500?m.look:null;for(const k in guilds)if(guilds[k].members[me])p.guild=k;players.set(p.id,p);start();
        ws.send({k:'hi',id:p.id,name,now,tz:tz||0,max,players:[...players.values()].filter(q=>q!==p).map(card)});for(const q of players.values())if(q!==p)q.ws.send({k:'join',p:card(p)});if(p.guild){guilds[p.guild].members[me].name=n;tellGuild(guilds[p.guild])}log(p.name+' joined ('+players.size+')');return}
      if(m.k==='p'){const s=m.s;if(!Array.isArray(s)||s.length>16||!Number.isFinite(s[0])||!Number.isFinite(s[1]))return;p.x=((s[0]%WORLD)+WORLD)%WORLD;p.y=s[1];p.where=text(m.w,40);p.st=s;p.new=1;/* his monsters come along with him */if(Array.isArray(m.l)&&m.l.length&&m.l.length<=30){const t=JSON.stringify({k:'f',o:p.id,l:m.l});for(const q of players.values())if(q!==p&&near(p,q,820))q.ws.send(t)}return}
      if(m.k==='who'){p.lv=num(m.lv,1,9999,p.lv)|0;p.cls=text(m.cls,4);if(m.look&&JSON.stringify(m.look).length<2500)p.look=m.look;for(const q of players.values())if(q!==p)q.ws.send({k:'who',p:card(p)});return}
      if(m.k==='e'){if(!EVENTS.has(m.e))return;const t=JSON.stringify({...m,o:p.id});if(m.to){const q=byId(m.to);if(q&&(near(p,q,1400)||q.party&&q.party===p.party))q.ws.send(t)}else{const g=m.p&&partyOf(p);for(const q of players.values())if(q!==p&&(g?g.members.includes(q.id):near(p,q,900)))q.ws.send(t)}return}
      if(m.k==='say'){const t=text(m.t,200);if(!t)return;const c=m.c==='party'&&p.party?'party':m.c==='guild'&&p.guild?'guild':m.c==='all'?'all':'near',o=JSON.stringify({k:'say',c,o:p.id,n:p.name,t});for(const q of players.values())if(q===p||c==='all'||c==='near'&&near(p,q)||c==='party'&&q.party===p.party||c==='guild'&&q.guild===p.guild)q.ws.send(o);return}
      if(m.k==='party')return partyDo(p,m);if(m.k==='guild')return guildDo(p,m);if(m.k==='deeds')return deeds(p,m)}};return h};
  /* ten times a second everybody hears where the others are: the 16 nearest each time, the rest twice a second, friends of the party always */
  let beat=0;const tick=()=>{beat++;const l=[...players.values()].filter(p=>p.st);for(const p of l){const o=[];let q=l.filter(z=>z!==p&&near(p,z));if(q.length>16){q.sort((a,b)=>dist(p,a)-dist(p,b));q=q.filter((z,i)=>i<16||(z.id+beat)%5===0)}for(const z of q)o.push([z.id,...z.st]);
      const far=[];if(p.party&&beat%5===0)for(const i of partyOf(p)?.members||[]){const z=byId(i);if(z&&z!==p&&z.st&&!q.includes(z))far.push([z.id,Math.round(z.x),Math.round(z.y),z.st[7]??1,z.where])}
      if(o.length||p.had||far.length)p.ws.send({k:'w',p:o,...(far.length?{f:far}:{})});p.had=o.length}};
  const watch=()=>{for(const p of players.values())if(!p.new)p.idle=(p.idle||0)+1;else{p.idle=0;p.new=0}for(const p of [...players.values()])if(p.idle>9)p.ws.close()};
  /* the clock runs only while somebody is here: an empty world costs nothing */
  let timers=[];const start=()=>{if(!timers.length)timers=[setInterval(tick,100),setInterval(keep,5000),setInterval(watch,10000)]},stop=()=>{timers.forEach(clearInterval);timers=[];keep()};
  return{join,players,parties,guilds,tick,keep,watch,get running(){return timers.length>0},stop(){for(const p of [...players.values()])p.ws.close();stop()}}};
dwWorld.VERSION=VERSION;dwWorld.LIMIT=LIMIT;dwWorld.sha=dwSha;return dwWorld})();
if(typeof module!=='undefined')module.exports=dwWorld;
