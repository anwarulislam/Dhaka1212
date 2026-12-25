import {lines,busStops} from './dhaka-lines.js'

// Fictional operations on real corridors. The off-thread city simulation
// carries a load through each stop in order, separately for each direction.
export const serviceKey=b=>b.variant+(b.direction>0?'+':'-')
export function simulateServices({clock}){
  const result={},morning=clock.hour>=7&&clock.hour<=10,evening=clock.hour>=16&&clock.hour<=20
  const rush=(morning||evening)&&!clock.friday
  const quiet=clock.hour<6||clock.hour>=23
  const pulse=clock.ordinal*144+Math.floor(clock.minute/10)
  let n=0
  for(const line of lines)for(const direction of [1,-1]){
    const calls=direction===1?line.calls:[...line.calls].reverse()
    let load=0
    const demand={}
    const interval=clock.hartal?26:quiet?23:rush?6:11
    const phase=++n*5
    let travel=0,last
    for(let i=0;i<calls.length;i++){
      const id=calls[i],stop=busStops[id]
      if(last)travel+=Math.hypot(stop.x-last.x,stop.z-last.z)/(rush?273:395)+.39
      last=stop
      const interchange=['air','kuril','farm','moha','shah','sayed','badda','mouch','sadar','kamal','mir10'].includes(id)
      const noise=(Math.imul(pulse+91,n*41+37)+i*119)>>>0
      const lineUp=Math.round((quiet?.31:rush?1.55:1)*(interchange?1.6:1)*(clock.eid?1.42:1)*(1+noise%5))
      const off=Math.min(load,Math.round(load/(calls.length-i)+(interchange?4:0)+(noise%3)))
      const count=i===calls.length-1?0:Math.min(48-load+off,lineUp)
      load=load-off+count
      demand[id]={count,load,dwell:Math.min(8,2+.38*(count+off)),interval,
        offset:(phase+Math.round(travel))%interval}
    }
    result[serviceKey({...line,direction})]=demand
  }
  return result
}
export const demandAt=(g,b,s)=>g.busPulse?.[serviceKey(b)]?.[s.id]
export function schedule(g,board,stop){
  const info=demandAt(g,board,stop)
  if(!info)return ''
  const min=(info.offset+info.interval-Math.floor(g.clock.minute)%info.interval)%info.interval
  return (min?min+' min':'Due')+' · '+(info.load>35?'Packed':info.load>17?'Busy':'Seats')+' · '
}
