'use strict';
/* Taking a hero along (the owner, 30 Dec 2026). A browser keeps a save for one address only, so a hero does not follow his player from the
   private preview to a friend's server. Here he is packed into a code or a small file and unpacked at the other address. It is a copy: he stays
   where he was as well. Names start with cy. Loaded after tamer.js; the first step of coming in is in engine.js (cyCome), before anything reads the save.
   A code: DRIFT1. then z (packed) or p (plain), a checksum, and the save as base64. */
const CYMAX=8e6,CYHERE=/^(ux|pc|two|fps30$|calm$|chat$|blood$|bodies$)/; // settings that belong to a device, not to a hero
const cyLv=xp=>{let l=1;while(l<9999&&need(l)<=xp)l++;return l};
const cyHash=s=>hashStr(s).toString(36);
const cyB64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
const cyBytes=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
/* runs bytes through a packer; stops when more comes out than any save can hold */
const cyPipe=async(u,t)=>{const r=new Blob([u]).stream().pipeThrough(t).getReader(),l=[];let n=0;for(;;){const{done,value}=await r.read();if(done)break;n+=value.length;if(n>CYMAX){r.cancel();throw new Error('size')}l.push(value)}const o=new Uint8Array(n);let i=0;for(const p of l){o.set(p,i);i+=p.length}return o};
const cyPack=async s=>{const t=JSON.stringify({at:Date.now(),s}),u=new TextEncoder().encode(t);let k='p',b=u;if(typeof CompressionStream==='function')try{b=await cyPipe(u,new CompressionStream('deflate-raw'));k='z'}catch{b=u}const d=cyB64(b);return'DRIFT1.'+k+'.'+cyHash(d)+'.'+d};
/* {at, s, lv} or {why}: never throws, whatever is pasted */
const cyRead=async t=>{t=String(t||'').replace(/\s+/g,'');if(!t)return{why:'Paste a code first, or choose a file.'};const m=t.match(/DRIFT(\d+)\.([zp])\.([a-z0-9]+)\.([\w-]+)/);if(!m)return{why:/^DRIFT/.test(t)?'Part of this code is missing.':'This is not a hero’s code. It begins with DRIFT1.'};if(m[1]!=='1')return{why:'This code comes from a newer version of the game.'};if(cyHash(m[4])!==m[3])return{why:'Part of this code is missing or changed. Copy all of it, or use the file.'};
  try{let b=cyBytes(m[4]);if(m[2]==='z')b=await cyPipe(b,new DecompressionStream('deflate-raw'));const o=JSON.parse(new TextDecoder().decode(b)),g=o?.s?.G;if(!g||typeof g!=='object'||!Number.isFinite(g.xp)||g.xp<0||!Array.isArray(g.weapons))return{why:'There is no hero in this code.'};return{at:Number.isFinite(o.at)?o.at:0,s:o.s,lv:cyLv(g.xp)}}
  catch(e){return{why:typeof DecompressionStream==='undefined'?'This browser is too old to open the code. Update it and try again.':'This code could not be opened.'}}};
const cyWho=(g,lv,n=Object.keys(g.cards&&typeof g.cards==='object'?g.cards:{}).length)=>'Lv '+lv+(CLASSES[g.cls]?' '+CLASSES[g.cls].name:'')+', '+(g.lum|0).toLocaleString('en')+' Lumens, '+n+(n===1?' card':' cards');
/* he waits beside the save; the next start takes him in and keeps the one from before */
const cyPut=s=>{try{const o={...s};for(const k in cfg)if(CYHERE.test(k))o[k]=cfg[k];save();localStorage.setItem(KEY+'-in',JSON.stringify(o));return true}catch{return false}};
const cyAgain=()=>{if(window.CYSTAY)return;try{location.reload()}catch{}};
const cyOld=()=>{try{return JSON.parse(localStorage.getItem(KEY+'-before'))}catch{return null}};

/* ---------- the part in the settings ---------- */
const cyCopy=async(t,area)=>{try{await navigator.clipboard.writeText(t);return true}catch{}try{area.focus();area.select();area.setSelectionRange(0,t.length);return document.execCommand('copy')}catch{return false}};
let cyMode='';
const cyPanel=async()=>{const box=$('cyBox');if(!box)return;const mode=cyMode,B=(t,c,f)=>{const b=E('button',c,t);b.onclick=f;return b},note=E('p','cyn');note.setAttribute('role','status');box.textContent='';
  const r=E('div','row cyr');for(const[k,t]of[['out','Take your hero along'],['in','Bring a hero here']]){const b=B(t,mode===k?'on':'',()=>{cyMode=mode===k?'':k;cyPanel()});b.setAttribute('aria-pressed',mode===k);r.append(b)}box.append(r);
  if(mode==='out'){const a=E('textarea','cya');a.readOnly=true;a.rows=4;a.setAttribute('aria-label','The code of your hero');a.value='…';box.append(E('p','','This code holds your whole hero, '+cyWho(G,LV)+'. Open the game at the other address, go to Settings, open “Your hero” and paste it. Your hero stays here too.'),a);save();const t=await cyPack(state());if(cyMode!=='out'||!a.isConnected)return;a.value=t;
    const q=E('div','row cyr');q.append(B('Copy the code','go',async()=>{note.textContent=await cyCopy(t,a)?'Copied. Keep it somewhere safe.':'The browser did not allow it. Hold the code to select and copy it.'}),B('Save as a file','',()=>{if(typeof apWrite==='function'&&apWrite('driftward-hero-lv'+LV+'.txt',t,m=>note.textContent=m))return;const l=document.createElement('a'),u=URL.createObjectURL(new Blob([t],{type:'text/plain'}));l.href=u;l.download='driftward-hero-lv'+LV+'.txt';document.body.append(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),9000);note.textContent='If no file appears, copy the code instead.'}));box.append(q,note);if(t.length>8000){q.append(q.firstChild);q.firstChild.className='go';q.lastChild.className='';note.textContent='You have come far, so the code is long. The file is easier to send.'}}
  if(mode==='in'){const a=E('textarea','cya'),f=document.createElement('input'),out=E('div');a.rows=4;a.id='cyIn';a.placeholder='DRIFT1.…';a.setAttribute('aria-label','Paste the code here');a.autocomplete='off';a.spellcheck=false;f.type='file';f.accept='.txt,text/plain';f.hidden=true;out.id='cyOut';
    const look=async()=>{out.textContent='';note.textContent='';const o=await cyRead(a.value);if(o.why){note.textContent=o.why;return}
      out.append(E('p','cyh',cyWho(o.s.G,o.lv)+(o.at?'. Packed '+new Date(o.at).toLocaleString('en',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):'')+'.'),E('p','','This hero takes the place of the one here, Lv '+LV+'. You can change back later.'),B('Play as this hero','go',()=>{if(cyPut(o.s)){note.textContent='On the way. If nothing happens, close the game and open it again.';cyAgain()}else note.textContent='This browser could not store the hero. Free some space, or leave private mode.'}))};
    f.onchange=async()=>{const q=f.files[0];if(!q)return;if(q.size>CYMAX){note.textContent='This file is too big to be a hero.';return}a.value=await q.text();look()};
    const q=E('div','row cyr');q.append(B('Who is it?','go',look),B('Choose a file','',()=>f.click()));box.append(E('p','','Paste the code from the other address, or choose the file.'),a,q,f,note,out)}
  const old=cyOld();if(old?.G&&!mode)box.append(E('p','','Before this hero, you played '+cyWho(old.G,cyLv(old.G.xp))+' here.'),B('Change back','',()=>{if(cyPut(old))cyAgain()}))};
cyPanel();
