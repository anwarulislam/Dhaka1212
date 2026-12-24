// Pure route and fare computation. Points are in the same local metres as
// the road mesh. Vehicles stop in the left lane, queues wait on the kerb.
import {metroStations,closestPier} from './metro-corridor.js'
import {projection} from './city.js'

const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
export const transportTypes={bike:'Motorbike',cng:'CNG',rickshaw:'Rickshaw',bus:'Local bus'}
export const ticketFare=(a,b)=>20+Math.max(0,Math.abs(a-b)-2)*5
export function stationsFor(city){
  return metroStations.map(p=>{
    const choices=[]
    for(const along of [8,-12,19,-23,1,30])for(const side of [1,-1]){
      const x=p.x+p.dx*along+p.dz*17*side,z=p.z+p.dz*along-p.dx*17*side
      const stop=city.nearest(x,z),e=stop.edge
      if(e.width<10)continue
      const nx=e.dz/e.length,nz=-e.dx/e.length
      const sign=Math.sign(nx*(stop.x-p.x)+nz*(stop.z-p.z))||side
      const at=d=>({x:stop.x+nx*sign*d,z:stop.z+nz*sign*d})
      const gate=at(e.width/2+1.38),door=at(e.width/2+.38)
      if(city.isWater(gate.x,gate.z)||city.surface(gate.x,gate.z,0)||!city.surface(door.x,door.z,2.42))continue
      const yaw=Math.atan2(-nx*sign,-nz*sign)
      choices.push({gate,door,gateYaw:yaw,cost:Math.abs(along)+stop.distance+(e.name.includes('Rokeya')?0:40)})
    }
    const entry=choices.sort((a,b)=>a.cost-b.cost)[0]
    if(!entry)throw Error('No street access for '+p.name)
    return {...p,...entry}
  })
}
// Time-compressed journey between two stations with continuous speed at
// both ends of the acceleration and braking phases.
export function journey(at,to,t){
  const length=Math.abs(to-at),sign=Math.sign(to-at)
  const ramp=3.4,duration=length/44+ramp
  const u=clamp(t,0,duration),remaining=duration-u
  const x=u<ramp?22*u*u/ramp:remaining<ramp?length-22*remaining*remaining/ramp:44*(u-ramp*.5)
  return {position:at+sign*x,speed:44*Math.min(1,u/ramp,remaining/ramp),duration,done:t>=duration}
}
function point(city,edge,t,sign){
  const dx=edge.dx/edge.length*sign,dz=edge.dz/edge.length*sign
  const x=edge.start.x+edge.dx*t,z=edge.start.z+edge.dz*t
  const at=offset=>({x:x+dz*offset,z:z-dx*offset})
  const lane=at(Math.min(3.8,edge.width*.23)),kerb=at(edge.width*.5+1.36)
  const name=edge.name||city.district(lane)
  return {...lane,kerb,name,yaw:Math.atan2(-dx,-dz),dx,dz,transit:true}
}
// Find a plausible curbside progression rather than selecting unrelated
// street markers. Starts close to the player and prefers named roads.
function trace(city,first,t,sign,type,seed){
  const bus=type==='bus',stops=[],visited=new Set()
  const space=bus?168:type==='rickshaw'?150:type==='bike'?342:284
  let length=0,start=null,goal=bus?45:30,edge=first
  const count=bus?4:2
  while(edge&&length<space*count+500&&visited.size<65&&stops.length<count){
    visited.add(edge.id)
    const remain=edge.length*(sign>0?1-t:t),end=sign>0?edge.end:edge.start
    const dx=edge.dx/edge.length*sign,dz=edge.dz/edge.length*sign
    if(!start)start=point(city,edge,t,sign)
    while(goal<length+remain){
      const s=t+sign*(goal-length)/edge.length
      const p=point(city,edge,s,sign)
      if(Math.min(s,1-s)*edge.length<(bus?7:3)||city.isWater(p.kerb.x,p.kerb.z)||
        !city.surface(p.x,p.z,bus?-1.23:-.7)||city.surface(p.kerb.x,p.kerb.z,.28)||
        !city.surface(p.kerb.x,p.kerb.z,2.4)||dist(p,stops.at(-1)||start)<(stops.length?space*.48:20)){
        goal+=3;continue
      }
      stops.push({...p,metres:Math.round(goal)})
      goal+=space
      if(stops.length===count)break
    }
    length+=remain
    let best=-Infinity,next
    for(const e of end.links){
      if(visited.has(e.id)||e.width<(bus?9:6))continue
      const dir=end===e.start?1:-1
      const alignment=(dx*e.dx+dz*e.dz)*dir/e.length
      if(alignment<(bus?-.08:-.45))continue
      const score=alignment*5+(edge.name&&edge.name===e.name?1:0)+e.width*.13+Math.sin((seed+3)*e.id)*.66
      if(score>best){best=score;next=e}
    }
    edge=next
    if(edge){sign=edge.start===end?1:-1;t=sign===1?0:1}
  }
  return {start,stops}
}
export function streetRun(city,origin,type,yaw=0,seed=0,clear=()=>true){
  const bus=type==='bus',margin=bus?6:2.3
  const edges=city.nearby(origin.x,origin.z,bus?740:350)
    .filter(e=>e.width>=(bus?10:6)&&e.length>margin*2+4)
    .map(e=>projection(origin.x,origin.z,e)).sort((a,b)=>a.distance-b.distance)
  for(const p of edges.slice(0,150)){
    const e=p.edge,forward=Math.sin(yaw)*e.dx+Math.cos(yaw)*e.dz<0?1:-1
    for(const sign of [forward,-forward]){
      for(const m of [0,12,-12,24,-24]){
        const t=clamp(p.t+sign*m/e.length,margin/e.length,1-margin/e.length)
        const start=point(city,e,t,sign)
        if(!city.surface(start.x,start.z,bus?-1.22:-.7)||closestPier(start.x,start.z,bus?6:3)||!clear(start))continue
        const trip=trace(city,e,t,sign,type,seed)
        if(trip.stops.length===(bus?4:2))return trip
        break
      }
    }
  }
  return null
}
export function quoteFare(type,metres,seed,rain){
  const unit=type==='bike'?.24:type==='cng'?.35:.29
  const base=Math.ceil((metres*unit+(type==='cng'?45:20))*(rain?1.16:1)/5)*5
  return {base,ask:Math.ceil(base*1.22/5)*5,counter:Math.ceil(base*1.08/5)*5,agrees:(metres+seed)%3===0}
}
