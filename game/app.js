'use strict';
/* The game inside the Android app (android/) or the Windows app (windows/). Does nothing in a browser. The device's side is DriftNative
   (MainActivity.java, class Bridge; windows/preload.js, which also has pc: full() quit() folder()):
   state() check() install() auto(on) seen() write(name, text). It calls back apState(json), apSaved(how), apEdges(top, right, bottom, left) and
   apBack(). Names start with ap. tests/app.py plays every stage with a stand-in for the phone. */
const apN=window.DriftNative||null,apPC=apN?.pc||null,apDev=apPC?'computer':'phone';
let apS=null,apDone=null;
/* Settings, Your hero, Save as a file: a page inside an app cannot download, so the phone asks where to put it. False in a browser */
const apWrite=(name,text,done)=>{if(!apN)return false;apDone=done;try{apN.write(name,text);return true}catch{apDone=null;return false}};
const apMB=n=>max(1,round(n/1048576))+' MB';
const apSays=s=>({'':'',off:'This is the test app. It does not update itself.',checking:'Looking for a new version…',current:'You have the newest version.',offline:'No connection. The game plays on without one.',
  found:'Version '+s.name+' is out, '+apMB(s.size)+'.',loading:'Downloading version '+s.name+', '+s.percent+'%',ready:'Version '+s.name+' is ready. '+(s.auto?'It goes in when you leave the game.':''),
  asking:'Version '+s.name+' is going in. The game closes for a moment.',failed:'Version '+s.name+' did not go in. Nothing is lost.',blocked:'This '+apDev+' does not let the game update itself.'})[s.stage]??'';
const apDo=s=>({found:'Update',ready:'Update now',failed:'Try again',blocked:'Try again',current:'Check for updates',offline:'Try again','':'Check for updates'})[s.stage];
/* a broken answer keeps what was known */
const apRead=j=>{try{const s=typeof j==='string'?JSON.parse(j):j;return s&&typeof s.version==='string'&&typeof s.stage==='string'?s:null}catch{return null}};
let apEl=null;
const apDraw=()=>{if(!apEl||!apS)return;const s=apS,e=apEl,b=apDo(s),news=['found','loading','ready','failed'].includes(s.stage)?s.notes:s.news;
  e.v.textContent='Driftward '+s.version;e.t.textContent=apSays(s);e.b.hidden=!b;e.b.textContent=b||'';e.b.className=s.stage==='found'||s.stage==='ready'?'go':'';e.a.checked=!!s.auto;e.l.hidden=s.stage==='off';e.n.hidden=!news;e.h.textContent=news===s.news?'New in this version':'New in version '+s.name;e.p.textContent=news||''};
const apPress=()=>{if(!apS)return;save();try{['found','ready','failed','blocked'].includes(apS.stage)&&apS.name?apN.install():apN.check()}catch{say('That did not work. Close the game and open it again.')}};
/* one word on the play screen for each new version, never in a fight */
const apTell=()=>{const s=apS;if(!s||!$('loading').hidden||!$('toast').hidden||foes.some(f=>f.mad&&f.hp>0&&!f.gone)||SHEETS.some(k=>!$(k).hidden))return;
  if(s.fresh){s.fresh=false;try{apN.seen()}catch{}say('Driftward '+s.version+' is here.'+(s.news?' See what is new in Settings.':''),5000);return}
  const k=s.name+(s.stage==='ready'?'r':'f');if(s.stage==='ready'||s.stage==='found'&&!s.auto){let was='';try{was=localStorage.getItem('windmere-told')||''}catch{}if(was===k)return;try{localStorage.setItem('windmere-told',k)}catch{}if(apTell.k===k)return;apTell.k=k;say('Driftward '+s.name+(s.stage==='ready'?' is ready. ':' is out. ')+'See Settings.',5000)}};
if(apN){
  window.apState=j=>{const s=apRead(j);if(s){apS=s;apDraw()}};
  window.apSaved=how=>{const f=apDone;apDone=null;f?.({yes:'Saved.',no:'Nothing was saved.',none:'This '+apDev+' has no place for files. Copy the code instead.'}[how]||'The file could not be written. Copy the code instead.')};
  window.apEdges=(t,r,b,l)=>{const s=document.documentElement.style,e=(k,side,n,least)=>s.setProperty(k,'max('+least+'env(safe-area-inset-'+side+',0px),'+(+n||0)+'px)');e('--sat','top',t,'');e('--sar','right',r,'');e('--sab','bottom',b,'6px,');e('--sal','left',l,'')};
  /* the phone's Back: what lies on top first (binder, then page or talk). The choice of the first country stays. In a fight, or with friends, only the second press leaves */
  let back=-9e9;window.apBack=()=>{if(!smBox.hidden){smShut();return true}if(!$('startSheet').hidden)return true;if(umShut())return true;if(SHEETS.some(s=>!$(s).hidden)){closeSheets();return true}
    if(!(ntOn()||arOn()||foes.some(f=>f.mad&&f.hp>0&&!f.gone&&hypot(f.x-hero.x,f.y-hero.y)<300)))return false;const n=performance.now();if(n-back<2500){back=-9e9;return false}back=n;say('Press Back again to leave the game.',2400);return true};
  const[w,b]=bgFold('set app','The app'),e=apEl={v:E('b'),t:E('p'),b:E('button'),a:E('input'),l:E('label','ck'),n:E('div'),h:E('b'),p:E('p')};
  w.id='apBox';e.t.setAttribute('role','status');e.t.id='apText';e.b.id='apGo';e.b.onclick=apPress;e.a.type='checkbox';e.a.id='apAuto';e.a.onchange=()=>{try{apN.auto(e.a.checked)}catch{e.a.checked=!e.a.checked}};
  e.l.append(e.a,apPC?'Update by itself':'Update by itself on Wi\u2011Fi');e.p.id='apNotes';e.p.style.whiteSpace='pre-line';e.p.style.overflowWrap='anywhere';e.n.style.marginTop='12px';e.n.append(e.h,e.p);const u=E('div','up'),d=E('div');d.append(e.v,e.t);u.append(d,e.b);b.append(u,e.l,e.n);
  if(apPC){const r=E('div','row');r.id='apPC';for(const[t,f]of[['Full screen',()=>apPC.full()],['Save folder',()=>apPC.folder()],['Quit the game',()=>{save();apPC.quit()}]]){const q=E('button','',t);q.onclick=f;r.append(q)}b.append(r)}$('setSheet').querySelector('.row').after(w);
  try{window.apState(apN.state())}catch{}
  /* the keyboard makes the page lower: the box in which one types stays in sight */
  let seen=0;const see=()=>{const i=document.activeElement;if(typing({target:i})){const b=i.getBoundingClientRect();if(b.top<60||b.bottom>innerHeight-76)i.scrollIntoView({block:'center'})}};
  addEventListener('resize',()=>{clearInterval(seen);let n=0;seen=setInterval(()=>{see();if(++n>7)clearInterval(seen)},100)}); /* for a moment, since the page may be drawn anew just then */
  setInterval(()=>{if(!document.hidden)apTell()},3000);
}
