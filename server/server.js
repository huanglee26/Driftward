'use strict';
/* A private Driftward server for 2 to 50 friends. No packages needed: node server/server.js [--port 8080] [--key word] [--max 50] [--name "Our world"] [--data file]
   It hands out the game itself, so friends only open http://<this computer>:8080 . It knows who is where, tells each player about those near, keeps
   parties and guilds, and passes on what happens in fights. It does not run the fights: every player's device runs its own hero, and each monster
   is run by the device that met it. The rules of the world are in game/world.js; this file only carries them on a computer. */
const dwWorld=require('../game/world.js'),http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const arg=(k,d)=>{const i=process.argv.indexOf('--'+k);return i>0?process.argv[i+1]:d};

/* ---------- WebSocket, as little of it as is needed ---------- */
const frame=(s,op=1)=>{const b=Buffer.from(s),n=b.length,h=n<126?Buffer.from([128|op,n]):n<65536?Buffer.from([128|op,126,n>>8,n&255]):(()=>{const q=Buffer.alloc(10);q[0]=128|op;q[1]=127;q.writeUInt32BE(0,2);q.writeUInt32BE(n,6);return q})();return Buffer.concat([h,b])};
const LIMIT=dwWorld.LIMIT;
const wire=(sock,on)=>{let buf=Buffer.alloc(0),parts=[],size=0;const ws={open:true,send(o){if(!ws.open||sock.writableLength>1<<20)return;sock.write(frame(typeof o==='string'?o:JSON.stringify(o)))},close(){if(!ws.open)return;ws.open=false;try{sock.write(frame('',8));sock.end()}catch{}setTimeout(()=>sock.destroy(),3000).unref();on.close()}};
  sock.on('data',d=>{if(!ws.open)return;buf=buf.length?Buffer.concat([buf,d]):d;while(ws.open){if(buf.length<2)return;const fin=buf[0]&128,op=buf[0]&15,mask=buf[1]&128;let n=buf[1]&127,o=2;if(n===126){if(buf.length<4)return;n=buf.readUInt16BE(2);o=4}else if(n===127){ws.close();return}
    if(!mask||n>LIMIT){ws.close();return}if(buf.length<o+4+n)return;const k=buf.subarray(o,o+4),b=Buffer.from(buf.subarray(o+4,o+4+n));for(let i=0;i<n;i++)b[i]^=k[i&3];buf=buf.subarray(o+4+n);
    if(op===8){ws.close();return}if(op===9){sock.write(frame(b,10));continue}if(op===10)continue;parts.push(b);size+=n;if(size>LIMIT||parts.length>256){ws.close();return}if(!fin)continue;const t=Buffer.concat(parts).toString();parts=[];size=0;on.text(t)}});
  const end=()=>{if(ws.open){ws.open=false;on.close()}};sock.on('close',end);sock.on('error',end);return ws};

/* ---------- one world, its guilds in a file ---------- */
module.exports=({key='',max=50,name='A private world',data='',log=()=>{}}={})=>{
  let kept=null;try{if(data&&fs.existsSync(data))kept=JSON.parse(fs.readFileSync(data,'utf8'))}catch(e){log('the guild file could not be read: '+e.message);try{fs.copyFileSync(data,data+'.broken')}catch{}}
  const save=data?o=>{try{fs.writeFileSync(data+'.new',JSON.stringify(o));fs.renameSync(data+'.new',data)}catch(e){log('could not save: '+e.message)}}:null;
  const world=dwWorld({key,max,name,log,save,kept,tz:new Date().getTimezoneOffset()});
  /* ---------- the game itself, for the browser ---------- */
  const ROOT=path.join(__dirname,'..','game'),TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webmanifest':'application/manifest+json','.png':'image/png','.ogg':'audio/ogg','.woff2':'font/woff2'};
  const server=http.createServer((q,r)=>{let f;try{f=decodeURIComponent(q.url.split('?')[0])}catch{f='/'}if(f==='/status'){r.writeHead(200,{'content-type':'application/json'});r.end(JSON.stringify({name,players:world.players.size,max,v:dwWorld.VERSION}));return}if(f==='/')f='/index.html';const t=TYPES[path.extname(f)];if(q.method!=='GET'||!t||!/^\/[\w./-]+$/.test(f)||f.includes('..')){r.writeHead(404);r.end();return}
    fs.readFile(path.join(ROOT,f),(e,b)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':t,'cache-control':'no-cache','x-content-type-options':'nosniff'});r.end(b)})});
  /* who has not said his name yet: at most WAIT at once (the one who waits longest makes room), and not for long */
  const waiting=new Map(),WAIT=60,PATIENCE=15000;
  /* ten wrong passwords in a minute from one address, then it has to wait. Behind a tunnel all share one address: who is inside stays inside */
  const wrong=new Map(),TRIES=10,MINUTE=60000,fresh=a=>{const w=wrong.get(a);if(w&&Date.now()-w.at<MINUTE)return w;wrong.delete(a);return null};
  const guard=a=>({tries:()=>!((fresh(a)?.n||0)>=TRIES),wrong(){const w=fresh(a);if(w)w.n++;else{if(wrong.size>5000)for(const k of[...wrong.keys()])fresh(k);wrong.set(a,{n:1,at:Date.now()})}}});
  server.on('upgrade',(q,sock)=>{const k=q.headers['sec-websocket-key'];if(!k||q.url.split('?')[0]!=='/play'){sock.destroy();return}sock.setNoDelay(true);sock.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: '+crypto.createHash('sha1').update(k+'258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64')+'\r\n\r\n');let h;
    const late=setTimeout(()=>{if(!h.inside)ws.close()},PATIENCE),ws=wire(sock,{text(t){h.text(t);if(h.inside)waiting.delete(ws)},close(){clearTimeout(late);waiting.delete(ws);h.close()}});h=world.join(Object.assign(ws,guard(sock.remoteAddress||'')));
    waiting.set(ws,h);if(waiting.size>WAIT)waiting.keys().next().value.close()});
  return{server,world,players:world.players,parties:world.parties,guilds:world.guilds,tick:world.tick,keep:world.keep,stop(){world.stop();server.close()}}};

if(require.main===module){const port=+arg('port',8080),key=arg('key',''),max=Math.min(50,Math.max(2,+arg('max',50)||50)),name=arg('name','A private world'),data=arg('data',path.join(__dirname,'guilds.json')),w=module.exports({key,max,name,data,log:t=>console.log(new Date().toTimeString().slice(0,8),t)});
  w.server.listen(port,()=>{console.log('“'+name+'” is open for up to '+max+' players.'+(key?'':' No password is set: anybody who knows the address can come in (--key word).'));for(const l of Object.values(require('os').networkInterfaces()))for(const a of l||[])if(a.family==='IPv4'&&!a.internal)console.log('  http://'+a.address+':'+port);console.log('  http://localhost:'+port+' on this computer')});
  for(const s of['SIGINT','SIGTERM'])process.on(s,()=>{w.stop();process.exit()})}
