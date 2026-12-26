import {CELL} from './city-build-plots.js'

// Distances refer to the nearest edge, not the centre, of an 80 m tile.
// The contact ring is wider than a generated frontage can project into a
// neighbour. Always commit these shells with their collision in the same
// update, including immediately after a trip to a different district.
export const contactRadius=32
const limits={
  Performance:{radius:167,trim:45,goods:33},
  High:{radius:237,trim:70,goods:48},
  Ultra:{radius:288,trim:91,goods:61}
}
export function visibility(quality){return limits[quality]||limits.High}

export function blockDistance(x,z,ix,iz){
  const dx=Math.max(0,Math.abs(x-(ix+.5)*CELL)-CELL*.5)
  const dz=Math.max(0,Math.abs(z-(iz+.5)*CELL)-CELL*.5)
  return Math.sqrt(dx*dx+dz*dz)
}

// Predict roughly one second of travel. Jumps reset the bearing. Look-ahead
// changes build order, never the visibility or collision cutoffs.
export function travelLead(x,z,lastX,lastZ,elapsed){
  const dx=x-lastX,dz=z-lastZ,d=Math.hypot(dx,dz)
  if(!(elapsed>0)||!(d>0)||d>78)return {x,z}
  const advance=Math.min(38,Math.max(0,d/elapsed-2)*1.28)
  return {x:x+dx*advance/d,z:z+dz*advance/d}
}

export function blockPlan(active,x,z,quality,lead){
  const {radius,trim}=visibility(quality)
  const work=[],u=Math.floor(x/CELL),v=Math.floor(z/CELL)
  const sweep=Math.ceil(radius/CELL)
  for(let ix=u-sweep;ix<=u+sweep;ix++)for(let iz=v-sweep;iz<=v+sweep;iz++){
    const d=blockDistance(x,z,ix,iz)
    if(d>radius)continue
    const key=iz*10000+ix,current=active.get(key)
    if(current?.ready)continue
    const ahead=blockDistance(lead.x,lead.z,ix,iz)
    const order=Math.min(d,ahead+10)
    // Within the collision ring, shells MUST precede any optional pass.
    if(!current){
      const immediate=d<=contactRadius
      work.push({ix,iz,key,d,order:immediate?d:order,immediate,detail:false})
    }
    if(d<=trim+8||ahead<=trim){
      work.push({ix,iz,key,d,order:order+47,immediate:false,detail:true})
    }
  }
  return work.sort((a,b)=>Number(a.immediate)-Number(b.immediate)||b.order-a.order)
}
