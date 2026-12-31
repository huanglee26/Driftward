'use strict';
/* Driftward as a Windows program. It is the same page as in a browser, from the folder game/ beside it; this file gives it a window, a save file,
   updates, and a door for friends nearby (near.js). What the page may ask for is in preload.js and nowhere else.
   Never change the address http://localhost/ nor the names in builder.js: the hero is kept under them. */
const{app,BaseWindow,WebContentsView,ipcMain,dialog,shell,screen,session,powerSaveBlocker}=require('electron'),fs=require('fs'),path=require('path'),Near=require('./near');
const own=require('./package.json'),TEST=!app.isPackaged||own.test!==false,GAME=app.isPackaged?path.join(process.resourcesPath,'game'):path.join(__dirname,'..','game'),HOME='http://localhost/';
if(!app.isPackaged)app.setName('Driftward Dev');if(process.env.DRIFTWARD_DATA)app.setPath('userData',process.env.DRIFTWARD_DATA);
const data=(...p)=>path.join(app.getPath('userData'),...p),version=app.getVersion();
if(!app.requestSingleInstanceLock())app.exit();
/* the game calls nobody but GitHub for a new version, and friends */
for(const s of['disable-component-update','disable-background-networking','disable-domain-reliability'])app.commandLine.appendSwitch(s);
/* a file is written beside the old one and then takes its place, so that a power cut leaves one of the two whole */
const put=(f,t)=>{fs.mkdirSync(path.dirname(f),{recursive:true});const h=fs.openSync(f+'.new','w');try{fs.writeSync(h,t);fs.fsyncSync(h)}finally{fs.closeSync(h)}fs.renameSync(f+'.new',f)};
const get=f=>{try{return JSON.parse(fs.readFileSync(f,'utf8'))}catch{return null}};
const prefs={auto:true,seen:'',full:false,max:true,box:null,...get(data('window.json'))},keep=()=>{try{put(data('window.json'),JSON.stringify(prefs))}catch{}};
/* the two seats: 1 is the game, 2 is there only while two play on this computer (split screen). Each has a page, a store and a save file of its own */
let win=null,near=null;const seat={1:null,2:null},live=n=>{const w=seat[n]?.view.webContents;return w&&!w.isDestroyed()?w:null},two={on:false,how:'side'};
const call=(n,f,...a)=>{live(n)?.executeJavaScript(`window.${f}&&window.${f}(${a.map(x=>JSON.stringify(x)).join(',')});0`).catch(()=>{})};

/* ---------- the game's files, under http://localhost/, without a server ---------- */
const KIND={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',webmanifest:'application/manifest+json',png:'image/png',ogg:'audio/ogg',woff2:'font/woff2',json:'application/json'};
const no=()=>new Response('',{status:404});
const serve=async q=>{const u=new URL(q.url);if(u.host!=='localhost'||q.method!=='GET')return no();const n=u.pathname==='/'?'index.html':u.pathname.slice(1),t=KIND[n.split('.').pop()];if(!t||!/^[\w-][\w.-]*$/.test(n))return no();
  try{return new Response(await fs.promises.readFile(path.join(GAME,n)),{headers:{'content-type':t,'cache-control':'no-cache','x-content-type-options':'nosniff'}})}catch{return no()}};

/* ---------- the save: the page keeps it as in a browser, and a copy of it lies in a file ----------
   saves/hero.json, written every half minute and at the end. At each start the last one moves on to hero-1.json, up to hero-5.json.
   If the page's own store is empty or lost, the file is put back (preload.js, before the game reads anything). */
const SAVE=(s,n)=>data('saves',...(s===2?['two']:[]),n?'hero-'+n+'.json':'hero.json'),last={};
const good=o=>o&&o.keys&&typeof o.keys==='object'&&typeof o.keys['windmere-2']==='string'?o:null;
const kept=s=>{for(let i=0;i<6;i++){const o=good(get(SAVE(s,i)));if(o)return o.keys}return null};
const turn=s=>{try{const a=good(get(SAVE(s)));if(!a)return;const b=good(get(SAVE(s,1)));if(b&&b.keys['windmere-2']===a.keys['windmere-2'])return;for(let i=4;i>0;i--)if(fs.existsSync(SAVE(s,i)))fs.renameSync(SAVE(s,i),SAVE(s,i+1));fs.copyFileSync(SAVE(s),SAVE(s,1))}catch{}};
const copyOne=async(s,now)=>{const w=live(s);if(!w||w.getURL().indexOf(HOME))return;
  const t=await Promise.race([w.executeJavaScript(`(()=>{try{${now?"if(document.getElementById('loading').hidden&&typeof save==='function')save();":''}const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith('windmere-'))o[k]=localStorage.getItem(k)}return JSON.stringify(o)}catch{return''}})()`).catch(()=>''),new Promise(r=>setTimeout(r,2000,''))]);
  if(!t||t===last[s])return;let o;try{o={at:new Date().toISOString(),version,keys:JSON.parse(t)}}catch{return}if(!good(o))return;try{put(SAVE(s),JSON.stringify(o));last[s]=t}catch{}};
const copy=now=>Promise.all([copyOne(1,now),copyOne(2,now)]);

/* ---------- updates: the same words and stages as on Android (game/app.js) ----------
   They lie in the release "windows" of the repo, apart from the phone's, so neither can disturb the other. */
const S={pc:true,version,stage:TEST?'off':'',percent:0,auto:prefs.auto,name:'',size:0,notes:'',news:'',fresh:false};
const tell=()=>{live(1)?.send('state',JSON.stringify(S));call(1,'apState',JSON.stringify(S))},set=(stage,o={})=>{Object.assign(S,o,{stage});tell()};
let up=null,want=false;
const updates=()=>{if(TEST)return;up=require('electron-updater').autoUpdater;up.autoDownload=false;up.autoInstallOnAppQuit=prefs.auto;up.logger=null;
  const about=i=>({name:i.version,size:i.files?.[0]?.size||0,notes:typeof i.releaseNotes==='string'?i.releaseNotes:''}),down=()=>{set('loading',{percent:0});up.downloadUpdate().catch(()=>{})};
  up.on('checking-for-update',()=>set('checking'));up.on('update-not-available',()=>set('current'));up.on('update-available',i=>{set('found',about(i));if(prefs.auto||want)down()});
  up.on('download-progress',p=>{const n=Math.floor(p.percent);if(n!==S.percent)set('loading',{percent:n})});up.on('update-downloaded',i=>{set('ready',about(i));if(want)install()});
  up.on('error',()=>{want=false;set(S.stage==='loading'||S.stage==='asking'?'failed':S.stage==='ready'?'ready':'offline')});
  const look=()=>{if(!['loading','ready','asking'].includes(S.stage))up.checkForUpdates().catch(()=>{})};setTimeout(look,8000);setInterval(look,6*3600e3);updates.look=look;updates.down=down};
const install=async()=>{set('asking');await copy(true);bye=true;up.quitAndInstall(true,true)};

/* ---------- what the page asks for ---------- */
const from=e=>{for(const n of[1,2]){const w=live(n);if(w&&e.senderFrame&&e.senderFrame===w.mainFrame&&e.senderFrame.url.startsWith(HOME))return n}return 0};
/* on and ask: from the first seat only. either: from both, with the seat before the rest */
const either=(n,f)=>ipcMain.on(n,(e,...a)=>{const s=from(e);if(s)f(s,...a)}),on=(n,f)=>either(n,(s,...a)=>{if(s===1)f(...a)}),ask=(n,f)=>ipcMain.on(n,async(e,...a)=>{let r=null;try{if(from(e)===1)r=await f(...a)}catch{}e.returnValue=r});
ipcMain.on('start',e=>{const s=e.sender===live(2)?2:1;e.returnValue={state:JSON.stringify(S),kept:kept(s),seat:s,two:{...two}}});
on('check',()=>updates.look?.());on('install',()=>{if(!up)return;if(S.stage==='ready')install();else if(S.stage==='found'||S.stage==='failed'){want=true;updates.down()}});
on('auto',v=>{prefs.auto=S.auto=!!v;if(up)up.autoInstallOnAppQuit=prefs.auto;keep();tell()});on('seen',()=>{prefs.seen=version;S.fresh=false;keep()});
on('write',async(name,text)=>{let how='no';try{const f=await dialog.showSaveDialog(win,{defaultPath:path.join(app.getPath('downloads'),path.basename(String(name))),filters:[{name:'Text',extensions:['txt']}]});if(!f.canceled&&f.filePath){await fs.promises.writeFile(f.filePath,String(text));how='yes'}}catch{how='bad'}call(1,'apSaved',how)});
const full=v=>{win.setFullScreen(v??!win.isFullScreen())};on('full',()=>full());on('quit',()=>win.close());on('folder',async()=>{await copy(true);fs.mkdirSync(data('saves'),{recursive:true});shell.openPath(data('saves'))});
ask('near-open',(n,alone)=>near.open(String(n),!!alone));ask('near-shut',()=>near.shut());ask('near-look',v=>near.look(!!v));ask('near-found',()=>near.found());

/* ---------- two players in one window ----------
   The second page is the same game with a store of its own. The first hosts the world and the second walks in, as if from another computer
   (game/split.js). Only the first page has the keyboard; it reads all controllers and hands on what the second player's does. */
const lay=()=>{if(!win||win.isDestroyed()||!live(1))return;const{width:w,height:h}=win.getContentBounds(),g=4,s=two.how==='side',a=two.on?s?{x:0,y:0,width:w-g>>1,height:h}:{x:0,y:0,width:w,height:h-g>>1}:{x:0,y:0,width:w,height:h};seat[1].view.setBounds(a);
  if(live(2))seat[2].view.setBounds(s?{x:a.width+g,y:0,width:w-a.width-g,height:h}:{x:0,y:a.height+g,width:w,height:h-a.height-g})};
const tellTwo=()=>{for(const n of[1,2]){live(n)?.send('two',{...two});call(n,'twoState',{...two})}};
const split=how=>{two.how=how==='stack'?'stack':'side';if(!two.on){two.on=true;turn(2);page(2)}lay();tellTwo();live(1)?.focus()};
const join=async()=>{if(!two.on)return;two.on=false;await copyOne(2,true);const v=seat[2]?.view;seat[2]=null;if(v){win.contentView.removeChildView(v);v.webContents.close()}delete last[2];lay();tellTwo();live(1)?.focus()};
on('two-open',split);either('two-shut',()=>join());on('two-give',p=>live(2)?.send('pad',p));on('two-meet',o=>call(2,'twoMeet',o));
either('two-here',(s,o)=>{if(s===2)call(1,'twoHere',o)});either('two-hum',(s,...a)=>{if(s===2)call(1,'twoHum',...a.map(Number))});

/* ---------- the window ---------- */
/* a page with the game in it. The first keeps its hero in the store it always had */
const page=n=>{const ses=n===1?session.defaultSession:session.fromPartition('persist:two');if(!ses.ready){ses.ready=true;ses.protocol.handle('http',serve);ses.protocol.handle('https',no);
    ses.setProxy({mode:'direct'});/* friends are in the same network: never by way of a proxy. The updater has a session of its own */ses.setSpellCheckerEnabled(false);ses.setSpellCheckerLanguages([]);ses.setPermissionRequestHandler((w,p,f)=>f(p==='clipboard-sanitized-write'||p==='fullscreen'));ses.setPermissionCheckHandler((w,p)=>p==='clipboard-sanitized-write'||p==='fullscreen')}
  const view=new WebContentsView({webPreferences:{session:ses,preload:path.join(__dirname,'preload.js'),sandbox:true,contextIsolation:true,nodeIntegration:false,webviewTag:false,spellcheck:false,devTools:TEST,backgroundThrottling:n===1}}),w=view.webContents;view.setBackgroundColor('#191420');seat[n]={view};win.contentView.addChildView(view);
  /* only the game's own page is ever shown here */
  w.setWindowOpenHandler(()=>({action:'deny'}));w.on('will-navigate',(e,u)=>{if(!String(u||e.url).startsWith(HOME))e.preventDefault()});w.on('will-attach-webview',e=>e.preventDefault());
  w.on('before-input-event',(e,k)=>{if(k.type!=='keyDown'||k.isAutoRepeat)return;if(k.key==='F11'||k.key==='Enter'&&k.alt){e.preventDefault();full()}else if(k.key==='F12'&&TEST)w.toggleDevTools()});
  w.on('render-process-gone',(e,d)=>{if(bye||live(n)!==w||d.reason==='clean-exit')return;if(++falls>3){dialog.showErrorBox(app.getName(),'The game stopped several times. Your hero is safe. Start the game again; if it keeps happening, update your graphics driver.');bye=true;app.exit();return}setTimeout(()=>live(n)===w&&w.reload(),400)});
  if(n===2)w.on('focus',()=>live(1)?.focus());lay();w.loadURL(HOME);return w};
let bye=false,falls=0;
const seen=b=>b&&screen.getAllDisplays().some(d=>b.x<d.bounds.x+d.bounds.width-80&&b.x+b.width>d.bounds.x+80&&b.y<d.bounds.y+d.bounds.height-80&&b.y>=d.bounds.y-20);
const show=()=>{const box=seen(prefs.box)?prefs.box:{width:1280,height:720};
  win=new BaseWindow({...box,minWidth:900,minHeight:560,show:false,title:app.getName(),backgroundColor:'#191420',autoHideMenuBar:true,icon:path.join(GAME,'icon-512.png')});win.removeMenu();
  page(1).once('dom-ready',()=>{if(prefs.max)win.maximize();win.show();if(prefs.full)win.setFullScreen(true);lay();live(1)?.focus()});
  const note=()=>{if(!win||win.isDestroyed()||win.isMinimized())return;prefs.full=win.isFullScreen();if(!prefs.full){prefs.max=win.isMaximized();if(!prefs.max)prefs.box=win.getBounds()}};
  for(const n of['resize','move','maximize','unmaximize','enter-full-screen','leave-full-screen'])win.on(n,()=>{note();lay()});
  /* a controller does not count as being there: without this the screen goes dark in the middle of a fight */
  let light=-1;win.on('focus',()=>{live(1)?.focus();if(light<0)light=powerSaveBlocker.start('prevent-display-sleep')});win.on('blur',()=>{if(light>=0){powerSaveBlocker.stop(light);light=-1}});
  win.on('close',e=>{if(bye)return;e.preventDefault();bye=true;note();keep();copy(true).finally(()=>{near.close();for(const n of[1,2]){const w=live(n);seat[n]=null;w?.close()}win.destroy();app.quit()})});win.on('closed',()=>{win=null})};
app.on('second-instance',()=>{if(win){if(win.isMinimized())win.restore();win.focus()}});app.on('window-all-closed',()=>app.quit());
app.whenReady().then(()=>{if(process.platform==='win32')app.setAppUserModelId(TEST?'app.driftward.test':'app.driftward');
  near=new Near({game:GAME,hosting:v=>live(1)?.setBackgroundThrottling(!v)}); // the world of a host goes on while he looks at something else
  try{S.news=fs.readFileSync(path.join(process.resourcesPath,'news.md'),'utf8').replace(/^- /gm,'• ').trim()}catch{}S.fresh=!!prefs.seen&&prefs.seen!==version;if(!prefs.seen){prefs.seen=version;keep()}
  turn(1);show();updates();setInterval(()=>copy(false),30000)});
