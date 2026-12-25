import {Vector3,Quaternion,Euler} from 'three'
import {createWalker} from './streetlife-people.js'
import {limb,borrowLook,releaseSeat} from './ride-pose.js'

// The same crank, fork and grips drive both the mechanical parts and rider.
export const crank=.168,hubY=.306,hubZ=.08,axle=.55
export function pedalPoint(target,s,a){
  return target.set(s*.148,hubY+s*crank*Math.cos(a),hubZ-s*crank*Math.sin(a))
}
export function gripPoint(target,s,steer){
  const x=s*.272,d=axle-.31
  return target.set(x*Math.cos(steer)+d*Math.sin(steer),1.083,d*Math.cos(steer)-x*Math.sin(steer)-axle)
}

export function cyclist(id,source){
  const actor=createWalker(id),mesh=actor.children[0],scale=mesh.scale.x
  const bone=name=>mesh.skeleton.getBoneByName(name)
  const pelvis=bone('pelvis'),chest=bone('chest'),head=bone('head')
  const limbs=[-1,1].map(s=>{
    const j=k=>bone((s<0?'left':'right')+k)
    return {s,arm:limb(j('UpperArm'),j('Forearm'),j('Hand'),new Vector3(s*.52,-1,.2)),
      leg:limb(j('Thigh'),j('Shin'),j('Foot'),new Vector3(s*.18,0,-1)),
      fingers:j('Fingers'),knuckle:j('Knuckles'),thumb:j('Thumb')}
  })
  const point=new Vector3(),inv=new Quaternion(),rot=new Quaternion(),angle=new Euler(),palm=new Quaternion()
  let rain=false,firstPerson=false,brake=0,bell=0
  const user=actor.userData
  function pose(time,dt,phase,steer,pace,stand,braking=false,ringing=false){
    if(source)borrowLook(actor,source,false,firstPerson)
    else user.conditions({dt,rain,firstPerson})
    user.idle(time)
    user.motion.state='pedal'
    brake+=(+braking-brake)*(1-Math.exp(-dt*20))
    bell+=(+ringing-bell)*(1-Math.exp(-dt*18))
    // Settling onto a stop takes the left foot off its pedal. The right
    // foot stays on the crank so it is already set for the next push.
    const breathe=.005*Math.sin(time*2.08)
    pelvis.position.set(-.04*stand,(.954-.088*stand)/scale,(.206-.135*stand)/scale)
    pelvis.rotation.set(0,0,0)
    chest.position.set(0,.09,0)
    chest.rotation.set(-.415-.078*pace+.085*stand+breathe,.18*steer,.027*pace*Math.sin(phase))
    head.rotation.set(-chest.rotation.x-.028+.011*Math.cos(time*2.15),.36*steer,-.45*chest.rotation.z)
    inv.copy(chest.quaternion).invert()
    for(const {s,arm,leg,fingers,thumb,knuckle} of limbs){
      pedalPoint(point,s,phase)
      point.y+=.098;point.z+=.075
      if(s<0){
        point.x+=(-.224-point.x)*stand
        point.y+=(.083-point.y)*stand
        point.z+=(.126-point.z)*stand
      }
      point.divideScalar(scale).sub(pelvis.position)
      leg(point,rot.setFromEuler(angle.set(-.055*pace*s*Math.sin(phase),0,0)))
      gripPoint(point,s,steer)
      const tap=s<0?bell:0
      point.y+=.041+brake*.008;point.z+=.061-brake*.017
      point.x+=tap*.027
      point.divideScalar(scale).sub(pelvis.position).sub(chest.position).applyQuaternion(inv)
      // First aim the fingers forward, then pronate about that axis to
      // face the palm down. The thumb sits inside the handlebar clamp.
      rot.setFromEuler(angle.set(1.39,steer+s*.33,0,'YXZ'))
      rot.multiply(palm.setFromEuler(angle.set(0,s*1.52,0))).premultiply(inv)
      arm(point,rot)
      knuckle.rotation.set(0,0,-s*(1.07-brake*.21))
      fingers.rotation.set(.04,0,-s*(.86+brake*.18))
      thumb.rotation.set(-.34+.35*tap,s*(.3-.4*tap),-s*(.34-.4*tap))
    }
  }
  function dress(outfit,cut,hair,wet){
    if(source)return
    rain=!!wet
    user.setTailoring(cut,hair)
    user.setOutfit(outfit)
  }
  function hideHead(state){
    if(firstPerson===state)return
    firstPerson=state
    if(source)borrowLook(actor,source,false,firstPerson)
    else user.conditions({rain,firstPerson})
  }
  function dispose(){
    releaseSeat(actor)
  }
  return {actor,id,source,pose,dress,hideHead,dispose}
}
