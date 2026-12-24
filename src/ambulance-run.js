import {createWalker} from './streetlife-people.js'
import {dist} from './routes.js'

// The van and traffic use road coordinates. The patient waits on the
// pavement and only boards when the player comes to a stop in the ring.
export function createAmbulanceRun(g,scene){
  let patient,car,quality,prior
  function reset(){
    if(patient)patient.visible=false
    car=null;g.responding=false
  }
  function start([to,base]){
    if(!g.collectRide('ambulance',0xf4f2eb,base))return false
    car=g.body
    const road=g.city.nearest(base.x,base.z),e=road.edge
    const line=g.city.route(base,to).find(p=>dist(p,base)>4)||to
    const sign=e.dx*(line.x-base.x)+e.dz*(line.z-base.z)>0?1:-1
    const nx=sign*e.dz/e.length,nz=-sign*e.dx/e.length
    for(const u of [0,6,-6,12,-12,18,-18]){
      const x=road.x+nx*1.85-nz*u,z=road.z+nz*1.85+nx*u
      if(!g.city.surface(x,z,-1.25)||[...g.traffic.parked,...g.traffic.drivers].some(c=>c.rig.visible&&Math.hypot(c.pos.x-x,c.pos.z-z)<c.l*.5+3.4))continue
      g.pos.set(x,0,z);car.pos.copy(g.pos)
      break
    }
    car.yaw=car.rig.rotation.y=g.yaw=g.camYaw=Math.atan2(nz,-nx)
    if(!patient){patient=createWalker(12);patient.userData.protected=true;scene.add(patient)}
    const curb=g.city.nearest(to.x,to.z).edge,k=(curb.width*.5+1.18)/curb.length
    patient.position.set(to.x+curb.dz*k,.13,to.z-curb.dx*k)
    patient.rotation.y=Math.atan2(curb.dz,-curb.dx)
    patient.visible=false
    quality=100;prior=0;g.responding=true
    g.banner('Emergency call',to.name+'  ·  Stop in the ring')
    g.playLine('rafi',2)
    return true
  }
  function update(dt,step,active){
    g.responding=g.body===car
    if(!g.responding&&g.type!=='foot')return false
    patient.visible=!step&&dist(g.pos,patient.position)<96
    if(patient.visible)patient.userData.walk(g.time,.04)
    const speed=Math.abs(g.speed)
    if(step){
      const impact=Math.max(0,prior-speed-15*dt)
      quality-=dt*(.13+Math.max(0,speed-18)*.16)+impact*1.25
      if(impact>2.5)g.alert('Impact · Patient condition falling')
    }
    prior=speed
    active.penalty=Math.round((100-Math.max(0,quality))*9)
    return quality>0
  }
  function prompt(task){
    if(!g.responding||dist(g.pos,task)>11)return null
    return ['E',Math.abs(g.speed)>1?'Stop the ambulance':task.label]
  }
  function interact(task,step){
    if(!prompt(task)||Math.abs(g.speed)>1)return false
    g.speed=prior=0;g.clearKeys()
    patient.visible=false
    g.playLine('attendant',step?4:3)
    return true
  }
  function status(task,step){
    if(!g.responding)return 'Return to your ambulance'
    return (step?'Patient '+Math.ceil(quality)+'%  ·  ':task.name+'  ·  ')+task.label+'  ·  '+Math.round(dist(g.pos,task))+' m'
  }
  return {start,update,reset,prompt,interact,status}
}
