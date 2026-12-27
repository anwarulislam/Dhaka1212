// When trains run. Source: operator's timetable (dmtcl.gov.bd, "মেট্রোরেল
// চলাচলের সময়সূচি", updated 19 November 2026, read on 27 December 2026). Each
// row is [from, to, minutes between trains], as they leave the first station.
// `south` starts in Uttara North, `north` in Motijheel.
import {stops} from './metro-stations.js'
import {metroStations,trackLength} from './metro-corridor.js'
const t=(h,m)=>h*60+m
const days={
  weekday:{
    south:[[t(6,30),t(7,10),20],[t(7,10),t(7,30),10],[t(7,30),t(8,10),8],[t(8,10),t(10,0),5],[t(10,0),t(11,6),6],[t(11,6),t(15,54),8],
      [t(15,54),t(16,30),6],[t(16,30),t(19,5),5],[t(19,5),t(20,11),6],[t(20,11),t(21,6),8],[t(21,6),t(21,33),15],[t(21,33),t(21,50),20]],
    north:[[t(7,15),t(8,4),10],[t(8,4),t(8,45),8],[t(8,45),t(10,35),5],[t(10,35),t(11,41),6],[t(11,41),t(16,29),8],[t(16,29),t(17,5),6],
      [t(17,5),t(19,40),5],[t(19,40),t(20,46),6],[t(20,46),t(21,26),8],[t(21,26),t(21,45),10],[t(21,45),t(22,30),15]]},
  friday:{
    south:[[t(15,0),t(16,36),8],[t(16,36),t(18,42),6],[t(18,42),t(20,18),8],[t(20,18),t(21,0),10],[t(21,0),t(21,30),15],[t(21,30),t(21,50),20]],
    north:[[t(15,20),t(17,11),8],[t(17,11),t(19,17),6],[t(19,17),t(20,53),8],[t(20,53),t(21,40),10],[t(21,40),t(22,10),15],[t(22,10),t(22,30),20]]},
  saturday:{
    south:[[t(6,30),t(7,25),20],[t(7,25),t(7,49),12],[t(7,49),t(8,39),10],[t(8,39),t(10,39),8],[t(10,39),t(15,29),10],[t(15,29),t(16,25),8],
      [t(16,25),t(18,55),6],[t(18,55),t(19,51),8],[t(19,51),t(21,30),15],[t(21,30),t(21,50),20]],
    north:[[t(7,15),t(8,24),12],[t(8,24),t(9,14),10],[t(9,14),t(11,14),8],[t(11,14),t(16,4),10],[t(16,4),t(17,0),8],[t(17,0),t(19,30),6],
      [t(19,30),t(20,26),8],[t(20,26),t(21,40),10],[t(21,40),t(22,10),15],[t(22,10),t(22,30),20]]}
}
// 1 January 1970 was a Thursday.
export const weekday=clock=>clock.friday?5:Number.isFinite(clock.ordinal)?(clock.ordinal+4)%7:0
const plan=clock=>days[{5:'friday',6:'saturday'}[weekday(clock)]||'weekday']
const rows=(clock,sign)=>plan(clock)[sign>0?'south':'north']
// The operator gives no times for the stops in between. The game counts two
// minutes a stop, which puts the last station half an hour from the first.
export const minutesPerStop=2
const lead=(stop,sign)=>minutesPerStop*(sign>0?stop.index:stops.length-1-stop.index)

// The next train at a stop: minutes to wait, the interval that applies and
// whether it is the first of the day. Nothing more today gives null.
export function nextTrain(clock,stop,sign){
  if(stop.index===(sign>0?stops.length-1:0))return null
  const from=clock.minute-lead(stop,sign),today=rows(clock,sign),end=today.at(-1)[1]
  const train=(at,every)=>({wait:at-from,every,at:at+lead(stop,sign),first:from<=today[0][0]})
  for(const [a,b,every] of today){
    const at=a+Math.max(0,Math.ceil((from-a)/every-1e-9))*every
    if(at<b)return train(at,every)
  }
  // The day ends with a train at the last minute of the table.
  return from<=end?train(end,today.at(-1)[2]):null
}
// Is it worth waiting for? Before the first train only during the last minutes.
export const running=next=>!!next&&(!next.first||next.wait<=next.every+1)
// Doors open a little before the first train and shut after the last one that
// calls here in either direction.
export function hours(clock,stop){
  const both=[1,-1].filter(sign=>stop.index!==(sign>0?stops.length-1:0))
  const first=Math.min(...both.map(sign=>rows(clock,sign)[0][0]+lead(stop,sign)))
  const last=Math.max(...both.map(sign=>rows(clock,sign).at(-1)[1]+lead(stop,sign)))
  return {first,last,open:clock.minute>=first-20&&clock.minute<=last}
}
export const stamp=minute=>{
  const m=Math.round(((minute%1440)+1440)%1440)%1440
  return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')
}

// Trains that pass by. A game minute lasts two seconds, so the real interval
// would put a train every ten seconds. The street sees one every 36 seconds,
// at a speed that looks like a train, for as long as the service runs. Where
// each one is follows from the clock alone, so a pause, a skipped night or a
// loaded game needs no bookkeeping.
export const interval=36,cruise=22,ramp=6,dwell=9
// `at` are the stations in metres along the line. `ends` are two places out of
// sight where empty trains come from and go to.
export function movements(at,ends){
  // Seconds after leaving the hidden end at which a train reaches and leaves
  // each place. Departure from the first station is what the timetable gives.
  const table=[1,-1].map(sign=>{
    const all=[ends[0],...at,ends[1]],order=sign>0?all:all.reverse(),reach=[0],leave=[0]
    for(let i=1;i<order.length;i++){
      reach.push(leave[i-1]+Math.abs(order[i]-order[i-1])/cruise+ramp)
      leave.push(reach[i]+dwell)
    }
    return {sign,order,reach,leave,last:reach.at(-1),first:leave[1]}
  })
  const side=sign=>table[sign>0?0:1]
  // Even acceleration and braking, half a ramp slower at both ends.
  function place(sign,time){
    const {order,reach,leave}=side(sign)
    let i=1
    while(i<order.length-1&&time>=leave[i])i++
    if(time<=leave[i-1])return order[i-1]
    if(time>=reach[i])return order[i]
    const u=time-leave[i-1],left=reach[i]-time,length=Math.abs(order[i]-order[i-1])
    const x=u<ramp?cruise*u*u/ramp*.5:left<ramp?length-cruise*left*left/ramp*.5:cruise*(u-ramp*.5)
    return order[i-1]+sign*x
  }
  // Doors stand open for most of a stop.
  function open(sign,time){
    const {reach,leave}=side(sign)
    for(let i=1;i<reach.length-1;i++)if(time>reach[i]&&time<leave[i])return Math.max(0,Math.min(1,(time-reach[i]-.6)/1.1,(leave[i]-.5-time)/1.1))
    return 0
  }
  // Does the service run at this place now? A train of the game needs ten
  // hours of the clock for the whole line, so its departure says nothing.
  function serving(clock,sign,metres){
    let i=0
    while(i<at.length-1&&at[i+1]<=metres)i++
    const index=Math.max(0,Math.min(at.length-1,i+(metres-at[i])/((at[i+1]??metres+1)-at[i])))
    const from=clock.minute-lead({index},sign),today=rows(clock,sign)
    return from>=today[0][0]&&from<=today.at(-1)[1]
  }
  // Every train whose middle is between two places on the line, as `each`
  // (metres, seconds since it set out, number), whatever the hour.
  function visible(clock,sign,from,to,each){
    const {order,reach,leave,last,first}=side(sign),now=(clock.ordinal*1440+clock.minute)*2+first
    // First and last second at which any train can be between the two.
    const near=sign>0?from:to,far=sign>0?to:from
    let a=0,b=last
    for(let i=1;i<order.length;i++)if((order[i]-near)*sign<=0)a=leave[i]
    for(let i=order.length-1;i>0;i--)if((order[i]-far)*sign>=0)b=reach[i]
    for(let k=Math.ceil((now-b)/interval);k<=Math.floor((now-a)/interval);k++){
      const time=now-k*interval,s=place(sign,time)
      if(s>=from&&s<=to)each(s,time,k)
    }
  }
  return {place,open,serving,visible,duration:sign=>side(sign).last}
}
// The line as it runs. Both hidden ends lie a train's length past the deck.
export const trains=movements(metroStations.map(s=>s.at),[-60,trackLength+60])
