import {routine,regionKey} from './para-life.js'
// This population is independent from the visible skinned-mesh pool. Its
// hourly pattern is a function of the saved world clock, so a load, long
// sleep or fast travel does not require replaying a whole day of frames.
const names=['Shapla Syndicate','Blue Kite Crew','Rongdhonu Club']
const roll=(n,k)=>{
  let x=Math.imul(n+31,0x45d9f3b)^Math.imul(k+13,0x1f123bb5)
  x=Math.imul(x^(x>>>16),0x45d9f3b)
  return ((x^(x>>>16))>>>0)/4294967296
}
export function simulate({clock,areas,zones}){
  const result={}
  const day=clock.ordinal,period=day*4+Math.floor(clock.hour/6)
  for(const name of areas)result[name]={outside:0,customers:0,commuters:0}
  for(let i=0;i<areas.length*96;i++){
    const home=i%areas.length
    const role=Math.floor(roll(i,801)*11),shift=routine(role,i,clock)
    if(shift==='At home')continue
    const work=roll(i,802)<.4?home:Math.floor(roll(i,803)*areas.length)
    const working=shift==='On shift'||shift==='Meal break'||shift==='Commuting'
    const p=result[areas[working?work:home]]
    if((clock.hartal||clock.eid)&&working&&role!==8&&roll(i,day)<.55)continue
    if(shift==='Commuting'||shift==='Going home')p.commuters++
    if(shift==='Shopping'||shift==='Meal break'||shift==='Meeting friends')p.customers++
    if(shift!=='On shift'||roll(i,22)<.34)p.outside++
  }
  for(let i=0;i<areas.length;i++){
    const key=areas[i],p=result[key],z=zones[regionKey(key)]
    // Each crew has a local base plus overlapping six-hour pushes. Returning
    // to a district restores influence from the same date and local deeds.
    const influence=names.map((_,k)=>{
      const seed=i*3+k
      const goodwill=z&&day-z.day<4?(z.good-z.bad):0
      return 28*roll(seed,77)+16*roll(seed,period-1)+18*roll(seed,period)+
        (k===2?Math.max(-15,Math.min(15,goodwill)):0)
    })
    const leader=influence.indexOf(Math.max(...influence))
    p.crew=names[leader]
    p.protection=leader===2
    p.fare=1+(p.commuters>8?.15:0)+(leader===1?.1:0)
    p.demand=p.customers>16||clock.eid?'Busy':p.outside<26?'Quiet':'Normal'
  }
  return result
}
