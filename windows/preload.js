'use strict';
/* The only way from the page to the computer. The page knows it as DriftNative and DriftNear, the names it also uses on Android (game/app.js,
   game/host.js); pc holds what only a computer has. Runs before the game's own scripts, so a lost save is back before they look for it. */
const{contextBridge,ipcRenderer:R}=require('electron');
const S=R.sendSync('start');let state=S.state,two=S.two,pad=null;R.on('state',(e,t)=>{state=t});R.on('two',(e,t)=>{two=t});R.on('pad',(e,t)=>{pad=t});
/* the second player has a controller and nothing else: a mouse that strays into his half, or a key, must not reach his game */
if(S.seat===2)for(const n of['pointerdown','pointerup','pointermove','mousedown','mouseup','click','dblclick','wheel','contextmenu','keydown','keyup'])window.addEventListener(n,e=>{if(e.isTrusted){e.stopImmediatePropagation();e.preventDefault()}},{capture:true,passive:false});
try{if(S.kept&&!localStorage.getItem('windmere-2'))for(const k in S.kept)if(k.startsWith('windmere-'))localStorage.setItem(k,S.kept[k])}catch{}
const say=(n,...a)=>R.send(n,...a);
contextBridge.exposeInMainWorld('DriftNative',{state:()=>state,check:()=>say('check'),install:()=>say('install'),auto:v=>say('auto',!!v),seen:()=>say('seen'),write:(n,t)=>say('write',String(n),String(t)),
  pc:{full:()=>say('full'),quit:()=>say('quit'),folder:()=>say('folder')}});
const ask=(n,...a)=>R.sendSync('near-'+n,...a);
if(S.seat===1)contextBridge.exposeInMainWorld('DriftNear',{open:(n,alone)=>ask('open',String(n),!!alone),shut:()=>ask('shut'),look:v=>ask('look',!!v),found:()=>ask('found')});
/* two players in this window (game/split.js) */
contextBridge.exposeInMainWorld('DriftTwo',{seat:S.seat,now:()=>two,pad:()=>pad,open:how=>say('two-open',String(how)),shut:()=>say('two-shut'),give:p=>say('two-give',p),meet:o=>say('two-meet',o),here:o=>say('two-here',o),hum:(a,b,ms)=>say('two-hum',a,b,ms)});
