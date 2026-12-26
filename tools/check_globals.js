// Fails when two scripts in game/ declare the same top-level name (they share one global scope), or when index.html
// misses a script or loads one that does not exist. Run: node tools/check_globals.js
const fs=require('fs'),vm=require('vm'),path=require('path'),dir=path.join(__dirname,'..','game');
const html=fs.readFileSync(path.join(dir,'index.html'),'utf8'),order=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]),files=fs.readdirSync(dir).filter(f=>f.endsWith('.js'));
let bad=0;const fail=t=>{console.log('FAIL '+t);bad++};
for(const f of files)if(!order.includes(f))fail(f+' is not loaded by index.html');for(const f of order)if(!files.includes(f))fail('index.html loads '+f+', which does not exist');
// the engine itself reports a clash when both declarations meet in one scope, so ask it, pair by pair, without running anything
const src=Object.fromEntries(order.filter(f=>files.includes(f)).map(f=>[f,fs.readFileSync(path.join(dir,f),'utf8').replace(/^\s*'use strict';/,'')]));
const names={};for(const f in src){let clean;try{clean=src[f];new vm.Script(clean,{filename:f})}catch(e){fail(f+': '+e.message);continue}}
const list=Object.keys(src);for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){try{new vm.Script(src[list[i]]+'\n;\n'+src[list[j]])}catch(e){fail(list[i]+' and '+list[j]+': '+e.message)}}
console.log(bad?bad+' problem(s)':'No clashes in '+list.length+' scripts');process.exit(bad?1:0);
