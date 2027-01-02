'use strict';
/* When the start breaks off (2 Jan 2027: a hero's save could not be read, the first screen stayed for ever, and the only way on was to clear the
   data, hero and all). Says so instead of waiting, and hands the hero out as the same file that Settings, "Your hero" takes back in (carry.js).
   Loaded first and on its own feet: it may use nothing from the other files, since any of them can be the broken one. Only reads the save.
   rpg.js calls sosUp() when boot begins and sosShow() when it fails. Names start with sos. tests/carry.py breaks the start on purpose. */
let sosGo=false;
const sosUp=()=>{sosGo=true};
const sosSave=()=>{try{const t=localStorage.getItem('windmere-2'),s=JSON.parse(t);return s&&s.G&&typeof s.G==='object'?s:null}catch{return null}};
/* as cyPack does, unpacked kind */
const sosCode=s=>{const u=new TextEncoder().encode(JSON.stringify({at:Date.now(),s}));let b='',h=2166136261;for(const c of u)b+=String.fromCharCode(c);b=btoa(b).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');for(const c of b)h=Math.imul(h^c.codePointAt(0),16777619);return'DRIFT1.p.'+(h>>>0||1).toString(36)+'.'+b};
const sosShow=()=>{const box=document.getElementById('loading');if(!box||document.getElementById('sosRow'))return;box.hidden=false;
  const s=sosSave(),p=box.querySelector('p'),r=document.createElement('div'),b=(t,f)=>{const q=document.createElement('button');q.textContent=t;q.onclick=f;r.append(q)},file='driftward-hero.txt';
  r.id='sosRow';p.setAttribute('role','status');p.textContent='Driftward could not start.'+(s?' Your hero is safe.':'');
  b('Try again',()=>location.reload());
  if(s)b('Save your hero as a file',()=>{const t=sosCode(s),N=window.DriftNative;if(N&&N.write){window.apSaved=how=>{p.textContent=how==='yes'?'Saved. Settings, “Your hero” brings the hero back from this file.':'The file was not saved. Your hero is still here.'};try{N.write(file,t)}catch{window.apSaved('failed')}return}
    const l=document.createElement('a'),u=URL.createObjectURL(new Blob([t],{type:'text/plain'}));l.href=u;l.download=file;document.body.append(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),9000)});
  box.append(r)};
/* a script that stops halfway never reaches boot, and nobody would say so */
document.addEventListener('DOMContentLoaded',()=>{if(!sosGo)sosShow()});
