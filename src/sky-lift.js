import {createVehicle} from './vehicles.js'
import {Group} from 'three'
import {occupiedBays} from './gulshan-interiors.js'
import {fleet} from './city-errands.js'

export const levels=[
  [0,'G · Street lobby','Restaurant entrance and Gulshan 2'],
  [4.55,'L · Lounge','Look out over the avenue'],
  [8.21,'P1 · Parking','Collect or service the car in the reserved bay'],
  [12.26,'3 · Offices','Meet the office staff']
]
export function buildingLift(g,scene,site){
  let car,shown,paint,garage
  const local=()=>site.local(g.pos.x,g.pos.z)
  const near=(a,b,r)=>{
    const [x,z]=local()
    return Math.hypot(x-a,z-b)<r
  }
  function prompt(){
    if(g.type!=='foot'||g.landmarks.current!==site)return
    if(near(-9,-22,2.4))return ['E','Lake & Sky lift']
    if(shown&&near(4,-13,3.35))return ['E','Reserved parking']
  }
  function update(state){
    shown=g.type==='foot'&&Math.abs(g.pos.y-8.21)<1.6&&site.contains(g.pos.x,g.pos.z)
    if(garage)garage.visible=shown
    if(!shown)return
    const tint=state.garage.sedan?.paint??fleet.find(v=>v[0]==='sedan')[3]
    if(!car){
      car=createVehicle('sedan',tint,true)
      car.userData.setRider(false)
      garage=new Group()
      garage.name='Lake & Sky parking'
      const at=site.world([0,0])
      garage.position.set(at.x,8.24,at.z);garage.rotation.y=site.yaw
      car.position.set(4,0,-11)
      garage.add(car)
      for(const [x,z,color] of occupiedBays){
        const parked=createVehicle('sedan',color)
        parked.userData.setRider(false)
        parked.position.set(x,0,z)
        parked.rotation.y=z===-11?0:Math.PI
        garage.add(parked)
      }
      scene.add(garage)
    }
    if(paint!==tint){paint=tint;car.userData.setPaint(tint)}
    car.userData.setDirt(state.garage.sedan?.dirt||0)
  }
  function blocked(x,z){
    if(!shown)return false
    const [u,v]=site.local(x,z)
    return Math.abs(u-4)<1.14&&Math.abs(v+11)<2.52
  }
  function move(i){
    if(!levels[i]||!near(-9,-22,2.4))return
    const p=site.world([-9,-22])
    g.clearKeys();g.speed=0;g.pos.set(p.x,levels[i][0],p.z)
    g.camYaw=g.yaw=site.yaw+Math.PI
    g.alert('Lake & Sky · '+levels[i][1])
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)g.canvas.animate([{opacity:.02},{opacity:1}],{duration:425})
  }
  return {move,prompt,update,blocked}
}
