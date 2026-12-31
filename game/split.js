'use strict';
/* Two players at one computer (the owner, 31 Dec 2026), only in the Windows app: its window holds two of these pages, each with a hero and a save of its own.
   window.DriftTwo is there then (windows/preload.js); in a browser and on a phone nothing here does anything.
     seat         1 or 2                      now()          {on,how}: is the window split, 'side' by side or 'stack'
     open(how)    split, or change how        shut()         end it
     give(pad)    1: what the second player's controller does      pad()          2: the same, as it came
     meet(o)      1 tells 2 where the world is (twoMeet)           here(o)        2 tells 1 that he is there (twoHere)
     hum(a,b,ms)  2 lets his controller shake (twoHum)
   The world between them is the one friends share nearby: 1 hosts (host.js), 2 joins (net.js). Names start with two. Loaded before app.js, which must stay the last. */
const TW=window.DriftTwo||null;cfg.twoHow=saved.twoHow==='stack'?'stack':'side';
let twoPad=-1,twoQuiet=true,twoSent='',twoMate=0,twoAsked=0,twoMine=false,twoBox=null,twoCame=false;
const twoName=n=>{const t=ntStore('name');return t.trim().length>1?t:'Player '+n};
const twoStart=()=>{if(!TW)return;if(!G.cls){say('Choose your class first.',2600);return}cfg.twoHow=cfg.twoHow==='stack'?'stack':'side';save();closeSheets();TW.open(cfg.twoHow)};
const twoAny=p=>p.buttons.some(b=>b.pressed||b.value>.5);

if(TW&&TW.seat===1){
  /* the first button pressed on a controller that player 1 is not using makes it player 2's. It counts from the moment it is let go */
  twoPads=l=>{if(!twoOn)return l;const mine=pcDev==='pad'?pcOn:-1;if(twoPad>=0&&!l.some(p=>p.index===twoPad)){twoPad=-1;twoDraw()}
    if(twoPad<0){const p=l.find(p=>p.index!==mine&&twoAny(p));if(p){twoPad=p.index;twoQuiet=false;twoDraw()}}
    const p=document.hasFocus()?l.find(p=>p.index===twoPad):null;if(p&&!twoQuiet&&!twoAny(p))twoQuiet=true;
    const o=p?{id:String(p.id).slice(0,120),a:[...p.axes].slice(0,4).map(v=>twoQuiet?Math.round(v*200)/200:0),b:[...p.buttons].slice(0,17).map(b=>twoQuiet?Math.round(max(b.value,b.pressed?1:0)*50)/50:0)}:twoPad>=0?{away:true}:null,t=JSON.stringify(o);if(t!==twoSent){twoSent=t;TW.give(o)}
    /* until player 2 has one, a controller only chooses: it does not start to move player 1 */
    return l.filter(p=>p.index!==twoPad&&(twoPad>=0||p.index===mine))};
  window.twoHum=(a,b,ms)=>{navigator.getGamepads?.()[twoPad]?.vibrationActuator?.playEffect?.('dual-rumble',{duration:min(ms||0,500),strongMagnitude:clamp(a||0,0,1),weakMagnitude:clamp(b||0,0,1)})?.catch?.(()=>{})};
  const spot=()=>dn||hero.fly?null:{x:Math.round(hero.x),y:Math.round(hero.y)};
  let trying=0;const meet=(id,bring)=>{const t0=performance.now(),n=++trying;if(!NT||NT.over){nhOnly=[true];nhHost(twoName(1));twoMine=!!NH;closeSheets()}
    const go=()=>{if(n!==trying||!twoOn)return;if(!ntOn()){if(performance.now()-t0<12000)setTimeout(go,120);else say('The two games could not meet. Try again in Settings.',4200);return}
      if(NH){NH.ok.add(id);TW.meet({at:'127.0.0.1:'+NH.port,key:'',host:NT.me,spot:bring?spot():null})}else TW.meet({at:String(NT.url).replace(/\/play$/,''),key:NT.key||'',host:NT.me,spot:bring?spot():null})};go()};
  let id='';window.twoHere=o=>{if(!twoOn||!o)return;if(o.id){id=String(o.id).slice(0,64);twoAsked=0;meet(id,true)}if(o.me)twoMate=+o.me||0};
  window.twoState=s=>{if(s.on===twoOn){twoDraw();return}twoOn=s.on;document.body.classList.toggle('two',twoOn);twoPad=-1;twoSent='';twoMate=0;id='';if(!twoOn){trying++;if(twoMine&&NH)ntQuit(true);twoMine=false;nhOnly=[]}pcShow();twoDraw()};
  /* the two are a party from the start; if one leaves it, that is his own will */
  setInterval(()=>{if(twoOn&&twoMate&&ntOn()&&NT.peers.has(twoMate)&&!ntMate(twoMate)&&!twoAsked){twoAsked=1;ntSend({k:'party',do:'invite',who:twoMate})}},500);
  window.twoAgain=()=>{if(id){twoAsked=0;meet(id,true)}};
}
if(TW&&TW.seat===2){
  document.body.classList.add('two');twoOn=true;const w=E('div','');w.id='twoWait';w.hidden=true;{const d=E('div','');d.append(E('b','','Player 2'),E('span','','Press a button on your controller.'));w.append(d)}document.body.append(w);
  let host=0,me=0,said=false;twoPads=()=>{const q=TW.pad();return q&&!q.away?[{index:0,connected:true,id:q.id,axes:q.a,buttons:q.b.map(v=>({value:v,pressed:v>.5})),vibrationActuator:{playEffect:(k,o)=>{TW.hum(o.strongMagnitude,o.weakMagnitude,o.duration);return Promise.resolve()}}}]:[]};twoAwake=()=>true;pcUse('pad');
  /* beside player 1, on free ground */
  const beside=s=>{if(!s||!Number.isFinite(s.x)||!Number.isFinite(s.y)||dn||hypot(s.x-hero.x,s.y-hero.y)<260)return;arrive(s.x,s.y);for(let r=14;r<70;r+=8)for(let i=0;i<12;i++){const x=s.x+cos(i/12*TAU)*r,y=s.y+sin(i/12*TAU)*r;if(!blocked(x,y,4,1)){hero.x=x;hero.y=y;return}}};
  window.twoMeet=o=>{if(!o)return;host=+o.host||0;beside(o.spot);if(!NT||NT.over||!NT.up){me=0;ntJoin(String(o.at),twoName(2),String(o.key||''))}};
  setInterval(()=>{w.hidden=!!TW.pad();if(!$('loading').hidden)return;if(!said&&G.cls&&!G.op&&$('startSheet').hidden){said=true;TW.here({id:ntMyId()})}
    if(ntOn()&&NT.me!==me){me=NT.me;TW.here({me})}if(NT?.ask?.what==='party'&&NT.ask.who===host)ntAnswer(true)},300);
  setTimeout(()=>{const f=$('setSheet').querySelector('.fold[data-key="set app"]');if(f)f.hidden=true}); // app.js comes after this file
}

/* Settings: a part of its own */
const twoDraw=()=>{if(!twoBox)return;twoBox.textContent='';const btn=(t,c,f)=>{const b=E('button',c||'',t);b.onclick=f;return b};
  if(TW.seat===2){twoBox.append(E('p','','You are player 2. Your hero is kept on this computer, apart from player 1’s.'),btn('Stop playing together','',()=>TW.shut()));return}
  const g=E('div','seg');for(const[k,t]of[['side','Side by side'],['stack','Top and bottom']]){const b=btn(t,'',()=>{cfg.twoHow=k;save();if(twoOn)TW.open(k);twoDraw()});b.setAttribute('aria-pressed',cfg.twoHow===k);g.append(b)}
  if(!twoOn)twoBox.append(E('p','','Two heroes in one window. Player 2 needs a controller; you play with mouse and keyboard, or with a second one.'),g,btn('Play together on this PC','go',()=>twoStart()));
  else{const r=E('div','row');r.append(btn('Bring player 2 here','',()=>{closeSheets();twoAgain()}),btn('Change controllers','',()=>{twoPad=-1;twoSent='';twoDraw()}),btn('Stop playing together','',()=>TW.shut()));twoBox.append(E('p','',twoPad<0?'Player 2: press a button on your controller.':'Player 2 is playing.'),g,r)}};
if(TW){const[w,b]=bgFold('set two','Two players on this PC',true);twoBox=E('div','');twoBox.id='twoBox';b.append(twoBox);$('setSheet').querySelector('.fold[data-key="set controls"]').after(w);if(TW.seat===1&&TW.now().on)twoState(TW.now());twoDraw()}
