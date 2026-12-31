'use strict';
/* How the Windows app is packed. The game is taken straight from game/, the version from the Android app, so that both always have the same.
   KIND=players makes Driftward; anything else makes "Driftward Test", a second app beside it that never updates itself. */
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..');
const version=fs.readFileSync(path.join(root,'android/app/build.gradle'),'utf8').match(/versionName '([\d.]+)'/)[1],players=process.env.KIND==='players',name=players?'Driftward':'Driftward Test';
/* Windows may have its own notes, v0.1.0-windows.md; else the phone's count */
const news=['v'+version+'-windows.md','v'+version+'.md'].find(f=>fs.existsSync(path.join(root,'notes/releases',f)));
module.exports={
  appId:players?'app.driftward':'app.driftward.test',productName:name,extraMetadata:{name:players?'driftward':'driftward-test',version,productName:name,test:!players},
  directories:{output:'dist'},files:['main.js','preload.js','door.js','near.js','package.json'],electronLanguages:['en-US'],compression:'maximum',asar:true,npmRebuild:false,
  extraResources:[{from:'../game',to:'game'},{from:'../notes/releases/'+news,to:'news.md'}],
  electronFuses:{runAsNode:false,enableNodeOptionsEnvironmentVariable:false,enableNodeCliInspectArguments:false,onlyLoadAppFromAsar:true},
  icon:'../game/icon-512.png',
  win:{target:[{target:'nsis',arch:['x64']}],executableName:players?'Driftward':'Driftward-Test'},
  nsis:{oneClick:true,perMachine:false,deleteAppDataOnUninstall:false,artifactName:(players?'Driftward-Setup':'Driftward-Test-Setup')+'.${ext}'},
  releaseInfo:{releaseNotesFile:'../notes/releases/'+news},
  publish:{provider:'generic',url:'https://github.com/huanglee26/Driftward/releases/download/windows'}};
