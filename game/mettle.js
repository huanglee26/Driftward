'use strict';
/* Difficulty that follows the group and how it fares (the owner's wish, 29 Dec 2026). Two things only:
   how many players stand together (dyPlayers, one until there is co-op), and G.form, from -1 to 1: it climbs with clean victories and drops with
   every fall. Enemies answer with health, blows and pace; whoever is met at his best is paid for it. Sealed rooms show no mercy and ignore form.
   Never shown, never explained. Names start with dy. Loaded before rpg.js. */
const DY={hp:.22,dmg:[.25,.28],pace:[.28,.35],pay:.3,php:.7,pdmg:.06,ppay:.12};
let dyOn=!/steady/.test(location.hash),dyPeers=0,dyMark=null;                                                 // the tests open the page with #steady, where nothing follows; other players near; HP when the last enemy fell
const dyPlayers=()=>1+dyPeers,dyForm=s=>!dyOn||s?.trap?0:clamp(G.form||0,-1,1);
const dyHp=()=>(1+DY.hp*dyForm())*(1+DY.php*(dyPlayers()-1));
const dyMight=s=>{const f=dyForm(s);return(1+(f<0?DY.dmg[0]:DY.dmg[1])*f)*min(1.6,1+DY.pdmg*(dyPlayers()-1))};
const dyPace=s=>{const f=dyForm(s);return 1+(f<0?DY.pace[0]:DY.pace[1])*f};
const dyPay=s=>(1+DY.pay*max(0,dyForm(s)))*(1+DY.ppay*(dyPlayers()-1));
/* a foe of about his own level has fallen: what did it cost? */
const dyFell=s=>{const m=maxHp(),lost=dyMark===null?0:max(0,dyMark-G.hp/m);dyMark=G.hp/m;if(!dyOn||s.trap||s.lv<LV-5||!s.mine)return;const w=.012+.012*s.m.tier+(isBoss(s.m)?.05:0);G.form=clamp((G.form||0)+clamp(w-lost*.22,-.12,w),-1,1)};
const dyFaint=()=>{dyMark=null;if(!dyOn)return;G.form=clamp((G.form||0)-(G.form>0?.5:.35),-1,1)};
/* at rest, health comes back: that is not a wound healed in a fight */
const dySlow=()=>{if(!foes.some(f=>f.mad&&f.hp>0)||dyMark!==null&&G.hp/maxHp()>dyMark)dyMark=G.hp/maxHp()};
