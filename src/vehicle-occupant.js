import {Vector3,Quaternion,Euler,MathUtils} from 'three'
import {limb} from './ride-pose.js'
import {stem} from './vehicle-streetbike.js'

const {smoothstep,lerp,damp}=MathUtils
// Seat centre, rig scale, rim centre/radius/tilt and floor in body space.
const sedan=[.388,.658,-.236,.816,.996,-.511,.153,-.309,.409]
const cabins={
  sedan,police:sedan,
  ambulance:[.472,1.002,-1.371,.94,1.308,-1.727,.172,-.406,.668],
  bus:[.565,1.365,-3.931,.963,1.617,-4.332,.198,-.652,.965]
}

export function motorGrip(out,s,turn){
  const x=.324*s,z=-.424-stem
  return out.set(x*Math.cos(turn)+z*Math.sin(turn),.988,stem+z*Math.cos(turn)-x*Math.sin(turn))
}

// Re-solve in chest and pelvis space as the hips move. Steering, tucking
// and road shocks must never move the hands independently of the bar.
export function driverPose(actor,type){
  const mesh=actor.children[0],bone=name=>mesh.skeleton.getBoneByName(name)
  const pelvis=bone('pelvis'),chest=bone('chest'),head=bone('head')
  const scarf=['scarf0','scarf1'].map(bone).filter(Boolean)
  const bike=type==='bike',scale=bike?mesh.scale.x:cabins[type][3]
  mesh.scale.setScalar(scale)
  const limbs=[-1,1].map(s=>{
    const j=k=>bone((s<0?'left':'right')+k)
    return {s,arm:limb(j('UpperArm'),j('Forearm'),j('Hand'),new Vector3(s*.56,-1,.28)),
      leg:limb(j('Thigh'),j('Shin'),j('Foot'),new Vector3(s*(bike?.34:.05),.42,-1)),
      fingers:j('Fingers'),knuckle:j('Knuckles'),thumb:j('Thumb')}
  })
  const point=new Vector3(),inv=new Quaternion(),rot=new Quaternion(),palm=new Quaternion(),angle=new Euler()
  let brake=0,plant=1,tuck=0,lean=0
  function pose(time=0,speed=0,turn=0,braking=false,dt=0){
    const fast=Math.abs(speed)
    actor.userData.idle(time)
    actor.userData.motion.state=bike?'ride':'drive'
    if(dt){
      brake=damp(brake,+braking,19,dt)
      plant=damp(plant,1-smoothstep(fast,.3,3.5),12,dt)
      tuck=damp(tuck,smoothstep(fast,3,25)*(1-.67*brake),5,dt)
      lean=damp(lean,MathUtils.clamp(turn*fast*.13,-.135,.135),9,dt)
    }
    const breath=.006*Math.sin(time*2.16)
    if(bike){
      pelvis.position.set(-.045*plant-.1*lean,.908-(.042+Math.max(0,1-scale)*.37)*plant,.166-.018*brake)
      chest.rotation.set(-.54-.282*tuck+.103*plant+breath,turn*.69,lean-.043*plant)
      head.rotation.set(-chest.rotation.x*.91-.033,turn*.58,-.67*lean+.021*plant)
      for(const tail of scarf)tail.rotation.x-=.28+.19*tuck+.039*Math.sin(time*6)
    }else{
      const [x,y,z]=cabins[type]
      pelvis.position.set(x,y,z)
      chest.rotation.set(-.04-.042*brake+breath,.11*turn,.25*lean)
      head.rotation.set(.04,.54*turn+.055*Math.sin(time*1.7),-.36*lean)
    }
    pelvis.position.divideScalar(scale)
    pelvis.rotation.set(0,0,0)
    chest.position.set(0,.09,0)
    inv.copy(chest.quaternion).invert()
    for(const {s,arm,leg,fingers,thumb,knuckle} of limbs){
      const stand=s<0?plant:0
      if(bike)point.set(s*lerp(.21,.275,stand),lerp(.401,.083,stand),lerp(.19,.139,stand))
      else{
        const [x,,,,,z,,,floor]=cabins[type]
        point.set(x+.105*s,floor+.082*scale,z-.19*scale)
      }
      point.divideScalar(scale).sub(pelvis.position)
      leg(point,rot.setFromEuler(angle.set(bike?-.079*(1-stand):.2,0,0)))
      if(bike){
        motorGrip(point,s,turn)
        point.y+=.036+.006*brake
        point.z+=.061-.012*brake
        rot.setFromEuler(angle.set(1.43-.1*brake,turn-s*.214,0,'YXZ'))
        rot.multiply(palm.setFromEuler(angle.set(0,s*1.52,0)))
      }else{
        const [x,,,,y,z,r,tilt]=cabins[type]
        const grip=.36+s*turn
        point.set(x+s*(r*Math.cos(grip)+.029),y+r*Math.sin(grip)*Math.cos(tilt),
          z+r*Math.sin(grip)*Math.sin(tilt)+.055)
        rot.setFromEuler(angle.set(1.72,s*.32,s*.18,'YXZ'))
      }
      point.divideScalar(scale).sub(pelvis.position).sub(chest.position).applyQuaternion(inv)
      arm(point,rot.premultiply(inv))
      knuckle.rotation.set(0,0,-s*(1.06-.2*brake))
      fingers.rotation.set(.04,0,-s*(.87+.14*brake))
      thumb.rotation.set(-.33,s*.34,-s*.39)
    }
  }
  pose()
  return pose
}
