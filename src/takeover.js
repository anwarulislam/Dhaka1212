import * as T from 'three'
import {createWalker} from './streetlife-people.js'
import {swingDoor} from './takeover-door.js'
import {vehicleMotion} from './actor-boarding.js'

const seat={sedan:-.21,cng:-.34,rickshaw:-.11,bike:.14,bus:-3.96}
const driverLook={bike:13,cng:10,sedan:9,rickshaw:6,bus:5}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const turn=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a))
const face=(a,b)=>Math.atan2(a.x-b.x,a.z-b.z)
const mix=(a,b,t)=>a+(b-a)*t
const smooth=(a,b,t)=>T.MathUtils.smoothstep(t,a,b)
const origin=(car,x,z)=>{
  const c=Math.cos(car.yaw),s=Math.sin(car.yaw)
  return new T.Vector3(car.pos.x+c*x+s*z,0,car.pos.z-s*x+c*z)
}
const doorSide=(car,p)=>Math.sign((p.x-car.pos.x)*Math.cos(car.yaw)-(p.z-car.pos.z)*Math.sin(car.yaw))||1
const inside=(car,x,z,pad)=>{
  const c=Math.cos(car.yaw),s=Math.sin(car.yaw),dx=x-car.pos.x,dz=z-car.pos.z
  return Math.abs(dx*c-dz*s)<car.w*.5+pad&&Math.abs(dx*s+dz*c)<car.l*.5+pad
}

// The door and the ground directly in front of a stopped driver are reachable.
// Rank by distance to the door, not distance to the centre of a 10 m bus.
export function vehicleTarget(g){
  if(!g.city||g.type!=='foot'||g.knockedOut||g.onBoat||g.onTrain||g.shops?.inside)return null
  let best=null,rank=Infinity
  const p=g.pos
  function consider(car,occupied){
    if(!car.rig.visible||Math.abs((p.y||0)-(car.pos.y||0))>1.45||occupied&&(!car.active||Math.abs(car.speed)>4.4||seat[car.type]===undefined))return
    const x=p.x-car.pos.x,z=p.z-car.pos.z
    if(x*x+z*z>(car.l*.5+3.2)**2)return
    const c=Math.cos(car.yaw),s=Math.sin(car.yaw)
    const lateral=Math.abs(x*c-z*s),longitudinal=x*s+z*c
    let d=Math.hypot(Math.max(0,lateral-car.w*.5),longitudinal-(seat[car.type]||0))
    if(occupied){
      const nose=-longitudinal-car.l*.5
      const ahead=nose>=0&&nose<2.54&&lateral<car.w*.5+1
      if(!ahead&&d>2.31)return
      if(ahead)d=nose+1.11
    }else{
      if(Math.hypot(x,z)>=2.6+car.l*.38)return
      d=Math.min(d,Math.hypot(Math.max(0,lateral-car.w*.5),Math.max(0,Math.abs(longitudinal)-car.l*.5))+.23)
    }
    // Prefer a car the player has just emptied over a neighbouring parked car.
    if(car.pendingTheft)d-=1.4
    if(d>=rank)return
    rank=d
    best={car,occupied,label:occupied?'Pull out '+(car.type==='bike'?'rider':'driver'):car.pendingTheft?'Steal '+car.type:'Enter '+car.type}
  }
  for(const c of g.traffic.parked)consider(c,false)
  for(const c of g.traffic.drivers)consider(c,true)
  return best
}

function poseDriver(actor,stage,t){
  const {car,side,driver,seatPos}=stage
  const release=smooth(.39,.96,t),rise=smooth(.56,1.07,t),sprawl=smooth(.84,1.02,t)*(1-smooth(1.02,1.4,t))
  actor.position.lerpVectors(seatPos,driver,release)
  actor.position.y=driver.y
  actor.rotation.y=car.yaw+side*mix(-Math.PI*.45,-Math.PI,smooth(.53,1.2,t))*smooth(.25,.52,t)
  actor.rotation.y+=turn(actor.rotation.y,face(driver,stage.end))*smooth(1.08,1.39,t)
  actor.userData.idle(t)
  actor.userData.fight({guard:smooth(.625,1.36,t),hit:sprawl*.78,side})
  actor.userData.dismount(side,seatPos.y-driver.y,t)
  const rig=actor.children[0].skeleton,bone=name=>rig.getBoneByName(name)
  const bent=1-rise
  bone('chest').rotation.x-=bent*mix(.18,.485,smooth(.25,.57,t))
  bone('chest').rotation.z+=side*.146*Math.sin(Math.PI*release)
  bone('head').rotation.x+=bent*.27
  for(const limb of ['left','right']){
    const hold=1-smooth(.39,.785,t)
    bone(limb+'UpperArm').rotation.x+=hold*.97
    bone(limb+'Forearm').rotation.x+=hold*.48
  }
}
function poseHero(hero,t,side){
  const reach=smooth(.22,.49,t)*(1-smooth(.68,1,t)),pull=smooth(.62,.9,t)*(1-smooth(.94,1.26,t))
  const grip=smooth(.24,.51,t)*(1-smooth(.82,1.02,t))
  const walk=t<.36?smooth(0,.17,t)*(1-smooth(.17,.36,t)):pull
  hero.userData.walk(t*15,.65*walk,t)
  hero.userData.fight({guard:.68*smooth(.19,.48,t),step:reach,lunge:.18,walk})
  const rig=hero.children[0].skeleton,bone=name=>rig.getBoneByName(name)
  bone('chest').rotation.x+=-.45*reach+.38*pull
  bone('chest').rotation.y+=side*(.26*reach-.39*pull)
  for(const limb of ['left','right']){
    const s=limb==='left'?-1:1
    const arm=bone(limb+'UpperArm'),elbow=bone(limb+'Forearm')
    arm.rotation.x=mix(arm.rotation.x,1.23-.68*pull,grip)
    arm.rotation.y*=1-grip
    arm.rotation.z=mix(arm.rotation.z,.14*s,grip)
    elbow.rotation.x=mix(elbow.rotation.x,.32+.78*pull,grip)
    elbow.rotation.y*=1-grip
    elbow.rotation.z*=1-grip
  }
}

// Only drivers within the streamed area have independent characters. Hidden
// drivers are recycled; the moving traffic fleet keeps its original size.
export function createTakeover(g,scene,actors,walkable=()=>true){
  const displaced=[]
  const motion=vehicleMotion(g,actors,walkable)
  let shot=null
  const target=()=>shot?null:vehicleTarget(g)
  // Cars under a footbridge are no wall for whoever walks across it.
  const level=c=>Math.abs((g.pos.y||0)-(c.pos.y||0))<2.2
  function blocked(x,z){
    if(!g.city)return false
    for(const c of g.traffic.drivers){
      if(!c.active||!c.rig.visible||!level(c)||Math.abs(x-c.pos.x)+Math.abs(z-c.pos.z)>c.l+1||!inside(c,x,z,.23))continue
      if(dist({x,z},c.pos)<dist(g.pos,c.pos))return true
    }
    return false
  }
  function driverFor(car){
    const look=driverLook[car.type]
    let driver=displaced.find(a=>!a.visible&&a.userData.look===look)
    if(!driver){
      driver=createWalker(look)
      driver.userData.look=look
      const shadow=actors[g.persona].children[1]
      if(shadow)driver.add(shadow.clone())
      driver.visible=false
      scene.add(driver);displaced.push(driver);g.traffic.walkers.push(driver)
    }
    driver.userData.street=false
    return driver
  }
  function retire(driver){
    if(driver.userData.engaged)g.combat.release(driver)
    driver.visible=false
    driver.userData.street=false
  }
  function reset(){
    motion.finish()
    if(shot){
      shot.hinge?.close()
      shot.car.obj.userData.setRider(false)
      shot=null
    }
    for(const a of displaced)retire(a)
  }
  function findSpace(car){
    const side=doorSide(car,g.pos),z=seat[car.type]
    // Some cars stop beside the pavement, a pier or another car. Choose
    // the closest side with room for both people and a full melee stance.
    for(const sign of [side,-side])for(const out of [.82,.57]){
      const width=sign*(car.w*.5+out)
      const driver=origin(car,width,z+.17)
      const end=origin(car,width+sign*.07,z+1.26)
      const door=origin(car,sign*(car.w*.5+.42),z+.68)
      const obstructed=p=>!walkable(p.x,p.z)||g.traffic.parked.some(c=>inside(c,p.x,p.z,.29))||
        g.traffic.drivers.some(c=>c!==car&&c.active&&inside(c,p.x,p.z,.32))
      if([driver,end,door].some(obstructed))continue
      for(const p of [driver,end,door])p.y=g.city.surface(p.x,p.z,0)?0:.13
      return {driver,end,door,side:sign}
    }
  }
  function start(){
    if(shot)return true
    const choice=target()
    if(!choice?.occupied)return false
    const source=choice.car,space=findSpace(source)
    if(!space){
      source.braked=1.25
      g.alert('No room at the door  ·  Try another vehicle')
      return true
    }
    const car=g.traffic.seize(source,g)
    if(!car)return true
    const side=space.side
    const seatPos=origin(car,car.type==='sedan'?.39*side:car.type==='bus'?.57*side:0,seat[car.type])
    seatPos.y=car.type==='sedan'?-.38:car.type==='cng'?-.18:car.type==='bus'?.23:0
    const start=g.pos.clone(),offset=Math.max(0,dist(start,space.door)-1.45)/6.5
    const corner=origin(car,(car.w*.5+.5)*side,-car.l*.5-.52)
    const front=(start.x-car.pos.x)*Math.sin(car.yaw)+(start.z-car.pos.z)*Math.cos(car.yaw)<-car.l*.5
    const actor=driverFor(car)
    shot={...space,car,actor,seatPos,start,corner:front?corner:null,offset,elapsed:0,
      hinge:car.obj.userData.setEntryDoor?{
        open:t=>car.obj.userData.setEntryDoor(side,t),close:()=>car.obj.userData.setEntryDoor(side,0)
      }:swingDoor(car,side),yaw:g.yaw}
    car.pendingTheft=true
    g.speed=0;g.clearKeys?.()
    g.heat=Math.min(3,g.heat+1);g.pursuit=0
    g.post?.('Dhaka Desk • A '+car.type+' driver called police in '+g.city.district(g.pos)+'.')
    g.alert('Driver resisting  ·  Police alerted',1.31)
    return true
  }
  function mounted(car){
    if(!car.pendingTheft)return
    car.pendingTheft=false
    g.rep+=35
    g.pursuit=0;g.heat=Math.max(1,g.heat)
    g.post?.('Dhaka Desk • Stolen '+car.type+' seen leaving '+g.city.district(g.pos)+'. +35 followers.')
    g.alert('Stolen '+car.type+'  ·  Lose the police',2.35)
  }
  function update(dt){
    if(!g.city)return
    motion.frame(dt)
    for(const a of displaced){
      if(!a.visible||a===shot?.actor||a.userData.engaged)continue
      if(dist(g.pos,a.position)>36)retire(a)
      else a.userData.idle(g.time)
    }
    if(!shot)return
    const s=shot,{car,side,actor,driver}=s
    const t=(s.elapsed+=dt)-s.offset
    const approach=smooth(0,.34+s.offset,s.elapsed),pull=smooth(.58,1.09,t)
    if(s.corner&&approach<.36)g.pos.lerpVectors(s.start,s.corner,approach/.36)
    else if(s.corner)g.pos.lerpVectors(s.corner,s.door,(approach-.36)/.64)
    else g.pos.lerpVectors(s.start,s.door,approach)
    g.pos.lerp(s.end,pull)
    const hero=actors[g.persona]
    s.hinge?.open(smooth(.27,.55,t)*(1-smooth(1,1.36,t)))
    if(t>=(s.hinge?.27:.405)&&!actor.visible){
      car.obj.userData.setRider(false)
      actor.visible=true
    }
    if(actor.visible)poseDriver(actor,s,t)
    const focus=actor.visible?actor.position:s.seatPos
    g.yaw=s.yaw+turn(s.yaw,face(g.pos,focus))*approach
    g.camYaw=car.yaw+side*.27
    hero.position.copy(g.pos);hero.rotation.y=g.yaw
    if(t<.2)hero.userData.walk(s.elapsed*17,.83,g.time)
    else poseHero(hero,t,side)
    car.obj.visible=car.rig.visible=true
    if(t>=1.4){
      if(s.hinge)g.mixer?.effect?.('door')
      s.hinge?.close()
      shot=null
      actor.position.copy(driver);actor.userData.street=true
      actor.rotation.y=face(driver,g.pos)
      g.combat.confront(actor)
      g.canHit=true
      g.alert('F to steal  ·  J to punch  ·  K to block',2.45)
    }
  }
  function camera(cam){
    if(!shot)return motion.camera(cam)
    const {car,side,elapsed,offset}=shot
    const z=seat[car.type]
    const t=smooth(0,1.42+offset,elapsed)
    const center=origin(car,side*(car.w*.5+.38),z+.37)
    // Dolly around the action while keeping the pull and driver's reaction
    // visible together. Stay inside the road and sidewalk boundary.
    let eye
    for(const r of [3.85,3.31,2.83,2.32,1.9]){
      eye=origin(car,side*(car.w*.5+.51+r*Math.cos(.4+t*.44)),z+.37+r*Math.sin(.4+t*.44))
      if(walkable(eye.x,eye.z))break
    }
    cam.position.set(eye.x,1.81+.27*t,eye.z)
    cam.lookAt(center.x,1.05,center.z)
    cam.fov=cam.aspect<1?76:55
    cam.updateProjectionMatrix();cam.updateMatrixWorld()
  }
  return {start,mounted,blocked,target,reset,update,camera,transition:motion.begin,
    cancelTransition:motion.finish,accident:motion.accident,get phase(){return motion.phase},
    get busy(){return !!shot||motion.crash}}
}
