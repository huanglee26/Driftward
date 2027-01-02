'use strict';
/* How much chests give, and how often a find is Legendary (the owner, 2 Jan 2027: Legendary rarer before level 50, more often in dungeons, more in chests).
   Used by findWeapon (combat.js), grFind (gear.js), ulRoll (uxloot.js) and everything that opens a chest (rpg.js, dungeon.js, hoard.js).
   What is in a chest leaps out and lies on the ground like a monster's drop (uxloot.js), so its glow shows what it is. Names start with py.
   Mythic weapons are not here: they wait at the bottom of the labyrinths (labyrinth.js). Measure with: node tools/lootbench.js */
/* the share of Legendary among rare finds: [before level PYLV, from it on] */
const PYLV=50,PYLEG={wild:[.005,.08],deep:[.025,.12]};
const PYLUM=1.4,PYDEEP=.1; // Lumens in plain chests; how often an ordinary drop in a dungeon is a rare one
const pyLeg=()=>PYLEG[dn?'deep':'wild'][LV>=PYLV?1:0];
const pyPick=T=>pickFrom(Object.values(T).filter(w=>w.rar===5&&!w.set)).id;
const pyPour=(c,l)=>{for(const id of l)if(id)ulDrop(c,id)};
/* one thing, a weapon or a piece of gear, evenly */
const pyOne=p=>ulRoll(random()<p),pyOld=()=>ulRoll(false,true);
/* under the sky: a plain chest, or one at a ruin, a camp or a famous place. rl: in the Monster Realm */
const pyWild=(c,ruin,rl)=>{const p=rl?.5:.08,l=[ruin&&random()<.6?pyOld():pyOne(p)];if(ruin||random()<.35)l.push(pyOne(p));pyPour(c,l)};
/* along the way in a dungeon; big: the chest of a ruler without a sign on its lid */
const pySmall=(c,big,deep)=>{const l=[];if(big)l.push(pyOld(),pyOne(.5));else if(random()<.6+.15*deep){l.push(random()<.35?pyOld():pyOne(0));if(random()<.25)l.push(pyOne(0))}pyPour(c,l)};
/* chests with a sign: arms, wear, hoard, craft, relic. q: how deep. A relic is Unique at least, and twice as often Legendary */
const pyKind=(c,q)=>{const l=[],arm=k=>k?findWeapon(true):findWeapon(false),wear=k=>grFind(!!k),more=random()<.25+.1*q;
  if(c.kind==='arms')l.push(q>1&&random()<.5?ltRoll(random()<pyLeg()?pyPick(WEAP):lgFind(),3):arm(1),arm(more));
  else if(c.kind==='wear')l.push(wear(1),wear(more));
  else if(c.kind==='relic'){const gun=random()<.5,top=random()<pyLeg()*2,n=4+(q>0?1:0);l.push(gun?ltRoll(top?pyPick(WEAP):lgFind(),3,random,n):grRoll(top?pyPick(GEAR):pickFrom(Object.values(GEAR).filter(w=>w.set==='lg')).id,3,random,n),pyOne(more?1:0))}
  else if(c.kind==='hoard'||random()<.5)l.push(pyOne(0));pyPour(c,l)};
/* the ruler of a dungeon leaves one rare thing when it is slain (a world boss does so anyway, in felled) */
const pyRuler=f=>{const m=f.m||MONS[f.dn?.id]; // felled by a friend: only its post is known
  if(!m||!isBoss(m))ulDrop(f,ulRoll(true))};
