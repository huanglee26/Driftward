'use strict';
/* The computer's door without the app round it, for tests/nearby.py with DOOR=node. The same words on stdin as tests/java/DoorMain.java. */
const Door=require('../windows/door'),[,,root,port,word]=process.argv;let d=null;
require('readline').createInterface({input:process.stdin}).on('line',async l=>{if(l==='open'){d=new Door({game:root,word});d.quiet=1200;d.rest=5000;console.log(await d.start(+port))}else if(l==='shut'){d?.stop();console.log('shut')}else if(l==='friends')console.log(d.guests.size)}).on('close',()=>process.exit());
