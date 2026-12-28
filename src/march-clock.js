// When the student march is on and how far it has come. Everything follows from
// the game clock and the first day of the campus cycle, so skipping time,
// sleeping, loading or arriving late always finds it in the right place.
// The march and its three stops are fiction, not a record of a real one.
import {examWeeks,publicHoliday,schedule} from './dhaka-calendar.js'

// One second of play is half a minute of the game day. `t` below counts play
// seconds from the hour at which people start to gather.
export const cycle=8,days=[1,5]
export const pace=1.55
// Metres along the march's own line, see march-route.js: in front of TSC, at
// the gate of Charukala, in front of the National Museum.
export const stops={start:21,address:398,end:612}
const forms=60,talk=66,ease=1.6,scatter=60
const leg=(a,b)=>(b-a)/pace+ease
export const times=(()=>{
  const sets=forms,halts=sets+leg(stops.start,stops.address),goes=halts+talk,ends=goes+leg(stops.address,stops.end)
  return {forms:0,sets,halts,goes,ends,gone:ends+scatter}
})()
// People gather at three. In Ramadan the march is over well before iftar.
export const opens=clock=>clock.ramadan?750:900
export const length=times.gone/2        // in game minutes, from the first to the last

const {min,max}=Math
// Metres walked t seconds after setting off: pull away, walk, come to a stop.
export function covered(t,distance){
  const end=distance/pace+ease
  if(t<=0)return 0
  if(t>=end)return distance
  if(t<ease)return pace*t*t/(2*ease)
  if(t>end-ease)return distance-pace*(end-t)**2/(2*ease)
  return pace*(t-ease*.5)
}
// The banner's place on the way at time t.
export const progress=t=>t<times.goes?stops.start+covered(t-times.sets,stops.address-stops.start):
  stops.address+covered(t-times.goes,stops.end-stops.address)

// The same draw as the city calendar, which only shows its hartal until three.
const roll=(seed,salt)=>{
  let t=Math.imul(seed^salt,0x45d9f3b)
  t=Math.imul(t^(t>>>16),0x45d9f3b)
  return ((t^(t>>>16))>>>0)/4294967296
}
export const hartalOn=(ordinal,day)=>!day.eid&&!day.ramadan&&!day.boishakh&&roll(ordinal,8335)<.08
const fairOpens=ordinal=>{const d=new Date(ordinal*86400000);return d.getUTCMonth()===1&&d.getUTCDate()===1}

export const cycleDay=(ordinal,living)=>(((ordinal-(living?.base||0))%cycle)+cycle)%cycle
// Why there is no march on a day that would have one, or nothing. In the weeks
// of the examinations only the first of the two takes place.
export function calledOff(clock,day){
  if(clock.boishakh)return 'boishakh'
  if(clock.eid||clock.adha)return 'eid'
  if(clock.hartal||!clock.fixed&&hartalOn(clock.ordinal,clock))return 'hartal'
  if(publicHoliday(clock))return 'holiday'
  if(fairOpens(clock.ordinal))return 'fair'
  if(day===days[1]&&examWeeks(clock.ordinal))return 'exams'
  return null
}

// What is the march doing at this moment? `living` is the saved campus state.
// `living.march.off` ({day,minute}) ends that day's march early.
//   phase     none, gathering, walking, address or dispersing
//   distance  metres of the way behind the banner, `left` still to go
//   start,end the public hours in minutes of the day
//   t         play seconds since `start`, the clock for steps and chants
//   why       on a day of the cycle without a march: what stopped it
export function marchOn(clock,living,out={}){
  const day=cycleDay(clock.ordinal,living),on=days.includes(day)
  const start=opens(clock),t=(clock.minute-start)*2
  out.day=day;out.start=start;out.end=start+length;out.t=t
  out.why=on?calledOff(clock,day):null
  out.today=on&&!out.why
  const off=living?.march?.off,stopped=out.today&&off?.day===clock.ordinal?(off.minute-start)*2:Infinity
  out.stopped=stopped
  // Nobody has come yet, so there is nothing to break up.
  if(out.today&&stopped<=0&&t>=stopped){out.today=false;out.why='stopped'}
  const at=min(t,stopped),last=min(times.ends,stopped)
  out.phase=!out.today||t<0||t>=last+scatter?'none':t>=last?'dispersing':
    t<times.sets?'gathering':t>=times.halts&&t<times.goes?'address':'walking'
  out.distance=out.phase==='none'?0:progress(max(0,at))
  out.left=out.phase==='none'?0:max(0,stops.end-out.distance)
  // Seconds into the present phase and until the next one.
  const [from,to]=out.phase==='gathering'?[0,times.sets]:out.phase==='address'?[times.halts,times.goes]:
    out.phase==='dispersing'?[last,last+scatter]:out.phase==='walking'?(t<times.halts?[times.sets,times.halts]:[times.goes,times.ends]):[0,0]
  out.since=out.phase==='none'?0:t-from;out.until=out.phase==='none'?0:min(to,out.phase==='dispersing'?to:stopped)-t
  return out
}

// The next day with a march, today included until it is over, for a notice
// board or the phone. `skipped` lists the days in between that fell out.
export function nextMarch(clock,living,horizon=60){
  const skipped=[]
  for(let k=0;k<=horizon;k++){
    const ordinal=clock.ordinal+k
    if(!days.includes(cycleDay(ordinal,living)))continue
    const f=clock.fixed,day=k?{...schedule(ordinal*86400000),ordinal,...f&&{fixed:f,ramadan:f==='Ramadan',eid:f==='Eid',adha:f==='Eid-ul-Adha',boishakh:f==='Boishakh',hartal:f==='Hartal'}}:clock
    const why=calledOff(day,cycleDay(ordinal,living))||(living?.march?.off?.day===ordinal?'stopped':null)
    if(why){skipped.push({ordinal,why});continue}
    const start=opens(day)
    if(!k&&clock.minute>=start+times.ends/2)continue
    return {ordinal,in:k,start,sets:start+times.sets/2,end:start+length,label:day.label,skipped}
  }
  return {ordinal:null,skipped}
}
