// Food packed before sunset and carried off waits in the player's bag. It is
// kept with the days of the visits, so a closed game does not lose it either,
// and it helps once, at sunset, wherever that is. A bag from an earlier day
// waits for the next sunset as long as Ramadan lasts, and for nothing after it.
const {max,min}=Math
const shelf=g=>g.ledger?.living?(g.ledger.living.visits??={}):(g.iftarBag??={})
// Save a packed plate with its payment. While the stall is still serving
// that plate, leave the choice of when to eat it to the player. Loading a
// save creates a fresh bag, so its meals all travel with the player.
const held=new WeakMap()
export function pack(g,{heal,sprint},{inHand=false}={}){
  const bag=shelf(g);let n=1,key
  do key='iftar-'+n+++'-'+heal+'-'+sprint;while(key in bag)
  bag[key]=g.clock.ordinal;g.saveWallet?.()
  if(!inHand)return
  if(!held.has(bag))held.set(bag,new Set())
  const plates=held.get(bag)
  plates.add(key)
  return {
    carry(){plates.delete(key)},
    eat(){plates.delete(key);delete bag[key]}
  }
}
export function unpack(g){
  const {ordinal,minute,sunset=1080,ramadan}=g.clock,bag=shelf(g);let heal=0,sprint=0
  for(const key in bag)if(key.startsWith('iftar-')&&!held.get(bag)?.has(key)&&(minute>=sunset||!ramadan&&ordinal!==bag[key])){const q=key.split('-');heal+=+q[2]||0;sprint=max(sprint,+q[3]||0);delete bag[key]}
  if(!heal&&!sprint)return false
  g.health=min(100,(g.health??100)+heal);g.energyUntil=max(g.energyUntil||0,g.time+sprint)
  if(g.ledger?.living)g.ledger.living.treats=(g.ledger.living.treats||0)+1
  g.saveWallet?.();g.alert?.((minute>=sunset?'Sunset  ·  ':'')+'You open your iftar bag  ·  +'+heal+' health',3)
  return true
}
