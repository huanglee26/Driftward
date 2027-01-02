'use strict';
/* The door of a world that this computer hosts for friends on the same network. The same door as nearby/Door.java, word for word in what goes over the
   line, so phones and computers can visit each other; tests/nearby.py tries both. It knows no rules: the world runs in the host's page (game/host.js).
     /play        a friend. What he says goes to the host as  7|text
     /host?word   the host's page, from this computer only, with a word nobody else knows. It says  7|text,  -7  (send him away) and  .  (still here).
                  It hears  +7  (somebody is at the door),  7|text  and  -7  (he has gone)
     /name.ext    a file of the game */
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
/* lines beyond the friends who fit in, for those who still wait at the door; and lines and friends from one device, so that none fills the door alone */
const WAIT=9,LINES=16,SAME=3,here=a=>/^(::ffff:)?127\.|^::1$/.test(a||'');
const LIMIT=65536,KIND={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',webmanifest:'application/manifest+json',png:'image/png',ogg:'audio/ogg',woff2:'font/woff2',json:'application/json'};
const frame=(op,b)=>{const n=b.length,h=n<126?Buffer.from([128|op,n]):n<65536?Buffer.from([128|op,126,n>>8,n&255]):(()=>{const q=Buffer.alloc(10);q[0]=128|op;q[1]=127;q.writeUInt32BE(n,6);return q})();return Buffer.concat([h,b])};
/* one line: a WebSocket, as little of it as is needed */
const line=(sock,on)=>{let buf=Buffer.alloc(0),parts=[],size=0;const l={heard:Date.now(),pinged:Date.now(),over:false,
    put(op,b){if(l.over)return;if(sock.writableLength>2<<20){l.kill();return}/* far behind: he comes in anew */sock.write(frame(op,b))},say:t=>l.put(1,Buffer.from(t)),
    end(){if(l.over)return;l.over=true;try{sock.end(frame(8,Buffer.alloc(0)))}catch{}setTimeout(()=>sock.destroy(),3000).unref();done()},kill(){l.over=true;sock.destroy();done()}};
  let gone=false;const done=()=>{if(!gone){gone=true;on.gone()}};
  sock.on('data',d=>{buf=buf.length?Buffer.concat([buf,d]):d;while(!l.over){if(buf.length<2)return;const fin=buf[0]&128,op=buf[0]&15;let n=buf[1]&127,o=2;if(n===126){if(buf.length<4)return;n=buf.readUInt16BE(2);o=4}else if(n===127){l.kill();return}
    if(!(buf[1]&128)||n>LIMIT){l.kill();return}if(buf.length<o+4+n)return;const k=buf.subarray(o,o+4),b=Buffer.from(buf.subarray(o+4,o+4+n));for(let i=0;i<n;i++)b[i]^=k[i&3];buf=buf.subarray(o+4+n);l.heard=Date.now();
    if(op===8){l.end();return}if(op===9){l.put(10,b);continue}if(op===10)continue;size+=n;parts.push(b);if(size>LIMIT||parts.length>256){l.kill();return}if(!fin)continue;const t=Buffer.concat(parts).toString();parts=[];size=0;on.text(t)}});
  sock.on('close',()=>{l.over=true;done()});sock.on('error',()=>{});return l};
module.exports=class Door{
  constructor({game,word,max=7}){this.game=game;this.word=word;this.max=max;this.quiet=3000;this.rest=30000;this.lost=20000;this.ping=5000;this.guests=new Map();this.next=1;this.host=null;this.heard=0;this.resting=false;this.server=null}
  /* opens the first free port from the given one on, and says which it is */
  async start(port,at='0.0.0.0'){const s=http.createServer((q,r)=>this.file(q,r));s.maxConnections=48;const from=new Map();s.on('connection',k=>{const a=k.remoteAddress;if(here(a))return;const n=(from.get(a)||0)+1;if(n>LINES){k.destroy();return}from.set(a,n);k.on('close',()=>{const n=from.get(a)-1;if(n>0)from.set(a,n);else from.delete(a)})});s.headersTimeout=s.requestTimeout=10000;s.on('upgrade',(q,k)=>this.greet(q,k));s.on('clientError',(e,k)=>k.destroy());
    for(let i=0;;i++)try{await new Promise((y,n)=>{s.once('error',n);s.listen(port+i,at,()=>{s.off('error',n);y()})});break}catch(e){if(i>8)throw e}
    s.on('error',()=>{});this.server=s;this.clock=setInterval(()=>this.tick(),250);return s.address().port}
  stop(){const s=this.server;if(!s)return;this.server=null;clearInterval(this.clock);this.letGo('The world is closed.');const h=this.host;this.host=null;h?.end();s.close();setTimeout(()=>s.closeAllConnections?.(),400).unref()}
  tick(){const now=Date.now();for(const g of[...this.guests.values()])if(now-g.heard>this.lost)g.kill();else if(now-g.pinged>this.ping){g.pinged=now;g.put(9,Buffer.alloc(0))}
    if(!this.host||!this.guests.size){this.resting=false;return}const still=now-this.heard,r=still>this.quiet;if(r!==this.resting){this.resting=r;this.tell('{"k":"rest","on":'+(r?1:0)+'}')}if(still>this.quiet+this.rest)this.letGo('The host has left the game. You go on alone.')}
  tell(t){for(const g of this.guests.values())g.say(t)}
  letGo(why){for(const g of[...this.guests.values()]){g.say(JSON.stringify({k:'no',t:why}));g.end()}}
  greet(q,sock){const key=q.headers['sec-websocket-key'],[p,w='']=q.url.split('?'),from=sock.remoteAddress||'',mine=p==='/host'&&/^(::ffff:)?127\.|^::1$/.test(from)&&w===this.word;
    if(!key||!this.server||!mine&&p!=='/play'){sock.end('HTTP/1.1 404 Not Found\r\nConnection: close\r\nContent-Length: 0\r\n\r\n');return}
    sock.setNoDelay(true);sock.setTimeout(0);sock.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: '+crypto.createHash('sha1').update(key+'258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64')+'\r\n\r\n');mine?this.asHost(sock):this.asGuest(sock)}
  asHost(sock){if(this.host){line(sock,{text(){},gone(){}}).end();return}const l=line(sock,{gone:()=>{if(this.host!==l)return;this.host=null;this.letGo('The world is closed.')},text:t=>{this.heard=Date.now();if(t==='.')return;if(t[0]==='-'){this.guests.get(+t.slice(1))?.end();return}const k=t.indexOf('|');if(k>0)this.guests.get(+t.slice(0,k))?.say(t.slice(k+1))}});
    this.heard=Date.now();this.host=l;for(const id of this.guests.keys())l.say('+'+id)}
  asGuest(sock){const at=sock.remoteAddress,same=here(at)?0:[...this.guests.values()].filter(g=>g.at===at).length;if(!this.host||this.guests.size>=this.max+WAIT||same>=SAME){const l=line(sock,{text(){},gone(){}});l.say(JSON.stringify({k:'no',t:this.host?'This world is full.':'Nobody is hosting here right now.'}));l.end();return}
    const id=this.next++;let first=true;/* while the world rests nobody needs his steps, but his first word, his name, must not be lost */
    const l=line(sock,{gone:()=>{if(this.guests.delete(id))this.host?.say('-'+id)},text:t=>{if(first||!this.resting)this.host?.say(id+'|'+t);first=false}});l.at=at;this.guests.set(id,l);this.host.say('+'+id)}
  file(q,r){const p=q.url.split('?')[0],n=p==='/'?'index.html':p.slice(1),t=KIND[n.split('.').pop()],no=()=>{r.writeHead(404,{'content-length':0,connection:'close'});r.end()};if(q.method!=='GET'||!t||!/^[A-Za-z0-9_-][A-Za-z0-9._-]*$/.test(n)){no();return}
    fs.readFile(path.join(this.game,n),(e,b)=>{if(e){no();return}r.writeHead(200,{'content-type':t,'content-length':b.length,'cache-control':'no-cache','x-content-type-options':'nosniff',connection:'close'});r.end(b)})}
};
