'use strict';
/* What the page may ask the computer for when friends play together (window.DriftNear; game/host.js says what each answer looks like). The same as
   nearby/Near.java on a phone, and under the same name on the network, so each finds the other. Every answer is JSON. */
const os=require('os'),crypto=require('crypto'),Door=require('./door');
const TYPE='driftward',PORT=8787,FRIENDS=7,NOT=/vethernet|virtual|vmware|vbox|wsl|hyper-v|docker|loopback|tailscale|zerotier|hamachi|tun|tap|vpn|br-|veth/i;
/* the addresses in the home network: Wi-Fi first, then cable; never those of virtual machines and tunnels */
const addresses=(all=os.networkInterfaces())=>{const l=[];for(const n in all)if(!NOT.test(n))for(const a of all[n]||[])if((a.family==='IPv4'||a.family===4)&&!a.internal&&(process.env.DRIFTWARD_NET==='any'/* tests */||/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(a.address)))l.push([/wi-?fi|wlan|wireless|^wl/i.test(n)?0:1,a.address]);return l.sort((a,b)=>a[0]-b[0]).map(a=>a[1])};
module.exports=class Near{
  constructor({game,hosting=()=>{},ports=PORT}){this.game=game;this.hosting=hosting;this.ports=ports;this.door=null;this.told=null;this.ears=null;this.list=new Map();this.mine=''}
  /* a voice on the network. If it fails, the address and the QR code still work */
  voice(){try{const{Bonjour}=require('bonjour-service');return new Bonjour({interface:addresses()[0],bind:'0.0.0.0'},()=>{})}catch{return null}}
  async open(name,alone=false){await this.shut();/* alone: for the second player at this computer only, so no address, no name on the network and no question from the firewall */const at=alone?[]:addresses();if(!alone&&!at.length)return JSON.stringify({error:'This computer is in no home network. Connect it to Wi-Fi or a cable first.'});
    const word=crypto.randomBytes(24).toString('hex'),d=new Door({game:this.game,word,max:FRIENDS});let port;try{port=await d.start(this.ports,alone?'127.0.0.1':undefined)}catch{return JSON.stringify({error:'The door could not be opened. Close other programs that share things in your network, then try again.'})}
    this.door=d;this.hosting(true);this.mine=name=name.slice(0,40);
    const v=this.told=alone?null:this.voice();if(v)try{const s=v.publish({name,type:TYPE,port,host:'driftward-'+word.slice(0,8)+'.local',disableIPv6:true}),r=s.records.bind(s);s.records=()=>r().filter(q=>q.type!=='A'||at.includes(q.data));s.on('error',()=>{})}catch{}
    return JSON.stringify({port,word,at})}
  shut(){const v=this.told,d=this.door;this.told=this.door=null;this.mine='';if(d){d.stop();this.hosting(false)}if(v)try{v.unpublishAll(()=>v.destroy())}catch{}return'null'}
  look(on){if(this.ears){try{this.ears.destroy()}catch{}this.ears=null}this.list.clear();if(!on)return'null';const v=this.ears=this.voice();if(!v)return'null';
    try{const b=v.find({type:TYPE});b.on('up',s=>{const a=[s.referer?.address,...s.addresses||[]].find(a=>/^\d+\.\d+\.\d+\.\d+$/.test(a||''));if(a&&s.name!==this.mine)this.list.set(s.name,{name:s.name,at:a+':'+s.port})});b.on('down',s=>this.list.delete(s.name));b.on('error',()=>{});/* the first question may be lost */this.again=setInterval(()=>{if(this.ears!==v){clearInterval(this.again);return}try{b.update()}catch{}},4000);this.again.unref?.()}catch{}return'null'}
  found(){return JSON.stringify([...this.list.values()])}
  close(){this.look(false);this.shut()}
};
module.exports.addresses=addresses;
