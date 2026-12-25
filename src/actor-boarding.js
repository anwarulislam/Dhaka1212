import {Vector3,Quaternion,MathUtils} from 'three'
import {mix,sin,cos,smooth,PI} from './human-geometry.js'
import {seatSample} from './actor-capture.js'

// Metres measured in each vehicle's local frame. Y is the pelvis contact
// with the cushion. Never translate the physics body through a car door.
const anchors={
  sedan:[.377,.658,-.236],police:[.377,.658,-.236],bus:[.565,1.365,-3.931],
  cng:[0,.742,-.339],bike:[0,.91,.16],rickshaw:[0,.956,-.113]
}
const wrap=a=>Math.atan2(sin(a),cos(a))
const world=(car,x,y,z)=>new Vector3(car.pos.x+cos(car.yaw)*x+sin(car.yaw)*z,car.pos.y+y,car.pos.z-sin(car.yaw)*x+cos(car.yaw)*z)
const sideOf=(car,p)=>Math.sign((p.x-car.pos.x)*cos(car.yaw)-(p.z-car.pos.z)*sin(car.yaw))||1
const inverse=new Quaternion(),target=new Quaternion()

// Contact-driven boarding. Solve the wrist in chest space as the driver
// reaches for the latch and then the wheel. Keep the first shoe down while
// the other crosses the threshold or swings over the rear of the saddle.
export function settleDriver(joints,sides,look,reach,{side,type,t,seated,enter,grip}){
  const [hips,chest,head]=joints
  const bike=type==='bike'||type==='rickshaw'
  const saloon=type==='sedan'||type==='police'
  const bus=type==='bus'
  const sample=seatSample(seated,!enter)
  const weight=seated
  const duck=sin(weight*PI),lean=bike?.38:bus?.16:.075
  hips.position.y=mix(hips.position.y,anchors[type][1]/look.scale,weight)
  const tuck=saloon?smooth(0,.23,weight)*(1-.72*smooth(.6,1,weight)):0
  hips.position.y-=.154*tuck
  chest.rotation.x-=lean*weight+sample.fold*(bike?.22:.52)+.35*tuck
  chest.rotation.y+=side*(grip*.32-duck*.35)
  chest.rotation.z+=side*(duck*.15+sample.lean)
  head.rotation.y+=side*(.38*grip+.41*duck)
  head.rotation.x+=weight*lean*.63+.21*sample.fold
  for(const {s,leg,knee,ankle,arm,elbow,wrist,thumb,knuckle,tips} of sides){
    const near=s===side
    const lift=smooth(near?(saloon?.12:.31):0,near?(saloon?.73:1):.7,weight)
    const swing=sin(lift*PI)
    const thigh=joints[leg],shin=joints[knee],shoe=joints[ankle]
    const seatedPitch=bike?.97:saloon?1.57:1.43
    const high=bike&&!near
    thigh.rotation.x=mix(thigh.rotation.x,seatedPitch,lift)+swing*(high?.22:.28)
    thigh.rotation.z=mix(thigh.rotation.z,s*(bike?.31:.117),lift)+s*swing*(high?1.37:.35)
    thigh.rotation.y+=s*swing*(high?.92:.29)
    shin.rotation.x=mix(shin.rotation.x,bike?-1.86:saloon?-.68:-1.12,lift)-swing*.48
    shoe.rotation.x=mix(shoe.rotation.x,bike?.64:-.24,lift)-swing*.24
    const hand=s===side?grip:0
    const reachOut=Math.max(hand,smooth(.12,.87,weight))
    if(reachOut>.001){
      const handle=s*(bike?.321:.192)*look.w
      const x=mix(handle,-side*.19,hand)
      const z=mix(bike?-.455:-.391,-.342,hand)
      const y=mix(bike?1.17:1.27,1.009,hand)
      reach(joints[arm],joints[elbow],joints[wrist],s,x,y,z,reachOut,.13)
      joints[wrist].rotation.x+=.32*reachOut
      joints[thumb].rotation.x-=.42*reachOut
      joints[knuckle].rotation.z-=.83*s*reachOut
      joints[tips].rotation.z-=.77*s*reachOut
    }
  }
}

// Animation has its own clock and cancels on movement or interaction.
// Enter and exit are visual overlays on an already committed game action.
// Only the accident recovery temporarily takes control of the player.
export function vehicleMotion(g,actors,walkable){
  let current
  function finish(){
    const s=current
    if(!s)return
    current=null
    const {car,actor,side}=s
    const data=car.obj.userData
    data.setEntryDoor?.(side,0)
    if(s.crash)data.tipBike?.(side,0)
    data.setRider?.(g.body===car&&g.type!=='foot')
    actor.visible=g.type==='foot'&&s.actor===actors[g.persona]&&g.settings?.camera!=='Hood'
    if(actor.visible){actor.position.copy(g.pos);actor.rotation.y=g.yaw}
    if(s.crash)g.immunity=Math.max(g.immunity||0,.7)
  }
  function begin(car,enter,point,yaw,impact=0){
    finish()
    const anchor=anchors[car?.type]
    if(!g.city||!anchor||!actors[g.persona]||(!impact&&(g.alap?.riding||g.onTrain||g.onBoat)))return
    const [sx,sy,sz]=anchor,bus=car.type==='bus',bike=['bike','rickshaw'].includes(car.type)
    const side=bus?-1:sideOf(car,point)
    const seat=world(car,sx,0,sz)
    const aisle=world(car,side*(car.w/2+(bike?.24:.39)),0,sz+(bike?.02:.37))
    const actor=actors[g.persona]
    const corner=bus&&sideOf(car,point)>0
    const distance=point.distanceTo(aisle)
    const duration=impact?1.94:bus?(corner?1.67:1.29):bike?.67:.825
    const route=[point.clone()]
    if(corner){
      // A right-side bus dismount must take the driver around the nose.
      for(const dir of [1,-1])route.push(world(car,dir*(car.w/2+.38),0,-car.l*.5-.47))
    }
    route.push(aisle)
    const lengths=[]
    let total=0
    for(let i=1;i<route.length;i++){total+=route[i].distanceTo(route[i-1]);lengths.push(total)}
    current={car,actor,elapsed:0,duration,enter,side,start:point.clone(),yaw,aisle,seat,route,lengths,total,
      sy,sz,bike,bus,corner,crash:impact>0,impact,phase:impact?'impact':enter?'approach':'release',
      latch:corner?.55:MathUtils.clamp(.21+distance*.062,.22,.43)}
  }
  function accident(car,velocity){
    if(current?.crash||car?.type!=='bike'||g.body!==car||g.knockedOut||!g.city||velocity<12)return false
    const side=car.obj.rotation.z>0?1:-1
    let land
    landing:for(const radius of [1.68,1.3,1.03])for(const sign of [side,-side]){
      const spot=world(car,sign*radius,0,-.53)
      if(!walkable(spot.x,spot.z)||!walkable(spot.x+sin(car.yaw),spot.z+cos(car.yaw)))continue
      if((g.traffic?.parked||[]).some(v=>spot.distanceTo(v.pos)<v.w*.63))continue
      land=spot;break landing
    }
    if(!land)return false
    begin(car,true,land,car.yaw,velocity)
    if(!current)return false
    g.clearKeys?.();g.speed=0;g.exiting=false
    g.hitFlash=.46
    g.immunity=2.4
    g.alert?.('Bike down  ·  Getting back up',1.9)
    return true
  }
  function frame(dt){
    const s=current
    if(!s)return
    const {enter,actor,car,latch,side,seat,route,aisle,bike,bus,crash}=s
    const active=g.body===car&&g.type!=='foot'
    if(!crash&&(s.actor!==actors[g.persona]||g.knockedOut||g.fighting||g.seat||
      g.settings?.camera==='Hood'||g.settings?.camera==='Cockpit'||g.settings?.camera==='First person'||
      Math.abs(g.speed)>.7||(!enter&&g.pos.distanceTo(s.start)>.1))||active!==enter)return finish()
    const u=(s.elapsed+=dt)/s.duration
    if(u>=1)return finish()
    const data=car.obj.userData
    data.setRider?.(false)
    actor.visible=car.rig.visible=car.obj.visible=true
    const user=actor.userData
    user.conditions?.({dt:0,firstPerson:false,rain:g.rain})
    let t=enter?u:1-u
    if(crash){
      g.speed=0
      data.tipBike?.(side,smooth(0,.22,u)*(1-smooth(.55,.82,u)))
      if(u<.75){
        const pull=smooth(0,.21,u)
        actor.position.lerpVectors(seat,s.start,pull)
        actor.position.y+=.217*sin(PI*pull)
        actor.rotation.y=car.yaw+sin(PI*pull)*side*.4
        user.idle(g.time)
        const fall=smooth(.01,.23,u)*(1-smooth(.47,.75,u))
        user.fight({fall,hit:sin(PI*pull),side,rising:u>.47,force:s.impact/13})
        s.phase=u<.23?'impact':u<.47?'down':'recover'
        return
      }
      t=(u-.75)*4
    }
    const approach=smooth(0,latch,t),grip=smooth(latch-.12,latch+.09,t)*(1-smooth(latch+.14,.74,t))
    const entry=smooth(latch+.05,.935,t)
    const hinge=smooth(latch-.03,latch+.2,t)*(1-smooth(.77,1,t))
    data.setEntryDoor?.(side,hinge)
    const d=s.total*approach
    let index=0
    while(index<s.lengths.length-1&&d>s.lengths[index])index++
    const from=route[index],to=route[index+1],base=s.lengths[index-1]||0
    actor.position.lerpVectors(from,to,(d-base)/Math.max(.001,s.lengths[index]-base))
    actor.position.lerp(seat,entry)
    const angle=car.yaw+side*(bike?.37:1.19)
    const approachYaw=s.total>1?Math.atan2(from.x-to.x,from.z-to.z):s.yaw
    const heading=approachYaw+wrap(angle-approachYaw)*smooth(.1,.94,approach)
    actor.rotation.y=heading+wrap(car.yaw-heading)*smooth(.18,.98,entry)
    const weight=sin(PI*approach)*Math.min(1,s.total*2)
    user.walk(d*4.72,.86*weight,g.time)
    if(bus){
      const stair=smooth(.005,.34,entry)+smooth(.095,.48,entry)+smooth(.27,.62,entry)
      actor.position.y+=.301*stair*(1-smooth(.52,1,entry))
    }
    const seated=bus?smooth(.52,1,entry):entry
    user.board({type:car.type,side,t,seated,enter,grip:bike?0:grip})
    s.phase=crash?'remount':approach<1?'approach':entry===0?'latch':entry<.94?'cross':'seat'
    user.motion.state=enter?'board':'exit'
  }
  function camera(cam){
    const s=current
    if(!s||!cam?.isPerspectiveCamera)return
    const {car,side,sz,crash,bus}=s
    const u=s.elapsed/s.duration
    const blend=smooth(0,.2,u)*(1-smooth(.73,1,u))
    if(!blend)return
    const focus=world(car,side*(car.w/2+.11),bus?1.35:crash?.51:.99,sz)
    const eye=world(car,side*(car.w/2+(bus?3.8:3.05)),bus?1.96:crash?1.46:1.61,
      sz+(crash?2.62:bus?-2.34:1.93))
    if(!walkable(eye.x,eye.z))return
    cam.position.lerp(eye,blend)
    inverse.copy(cam.quaternion)
    cam.lookAt(focus);target.copy(cam.quaternion)
    cam.quaternion.copy(inverse).slerp(target,blend)
    cam.updateMatrixWorld()
  }
  return {begin,frame,camera,finish,accident,get phase(){return current?.phase||null},get crash(){return !!current?.crash}}
}
