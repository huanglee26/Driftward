'use strict';
/* The only way from the page to the computer. The page knows it as DriftNative and DriftNear, the names it also uses on Android (game/app.js,
   game/host.js); pc holds what only a computer has. Runs before the game's own scripts, so a lost save is back before they look for it. */
const{contextBridge,ipcRenderer:R}=require('electron');
const S=R.sendSync('start');let state=S.state;R.on('state',(e,t)=>{state=t});
try{if(S.kept&&!localStorage.getItem('windmere-2'))for(const k in S.kept)if(k.startsWith('windmere-'))localStorage.setItem(k,S.kept[k])}catch{}
const say=(n,...a)=>R.send(n,...a);
contextBridge.exposeInMainWorld('DriftNative',{state:()=>state,check:()=>say('check'),install:()=>say('install'),auto:v=>say('auto',!!v),seen:()=>say('seen'),write:(n,t)=>say('write',String(n),String(t)),
  pc:{full:()=>say('full'),quit:()=>say('quit'),folder:()=>say('folder')}});
const ask=(n,...a)=>R.sendSync('near-'+n,...a);
contextBridge.exposeInMainWorld('DriftNear',{open:n=>ask('open',String(n)),shut:()=>ask('shut'),look:v=>ask('look',!!v),found:()=>ask('found')});
