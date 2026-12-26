import {Quaternion,Vector3} from 'three'
import {mix,sin,PI,smooth} from './human-geometry.js'
import {guardFeet} from './locomotion.js'

const wristTarget=new Vector3(),inverse=new Quaternion()

// A short contact pose over the current gait. Leave conversation, seats,
// climbing, the player's eyes and unrelated fingers on their regular rigs.
export function freedomPose(joints,sides,look,reach,{kind,t=0,side=1}){
  const [hips,chest,head]=joints
  if(kind==='dodge'){
    const drive=sin(PI*t)
    hips.position.y-=.124*drive
    chest.rotation.z-=side*.31*drive
    head.rotation.z+=side*.18*drive
    chest.rotation.x-=.18*drive
    guardFeet(joints,sides,look,drive,.24*drive,.38,0,0)
    for(const {s,arm,elbow} of sides){
      joints[arm].rotation.z+=drive*s*.29
      joints[elbow].rotation.x+=drive*(s===side?.48:1.02)
    }
    return
  }
  if(kind==='grapple'){
    chest.rotation.x-=.094*t
    for(const {s,arm,elbow,wrist,knuckle,tips} of sides){
      reach(joints[arm],joints[elbow],joints[wrist],s,.127*s,1.32-.062*s,-.535,t,.16)
      joints[wrist].rotation.y+=.62*s*t
      joints[knuckle].rotation.z=-s*mix(.3,1.16,t)
      joints[tips].rotation.z=-s*mix(.38,1.41,t)
    }
    return
  }
  const bend=kind==='pick'?smooth(0,.41,t)*smooth(1,.48,t):0
  const cast=kind==='throw',wind=cast?smooth(0,.31,t)*smooth(.57,.33,t):0
  const swing=cast?smooth(.3,.53,t)*smooth(1,.57,t):0
  if(bend){
    hips.position.y-=.43*bend
    chest.rotation.x-=1.19*bend
    head.rotation.x+=.36*bend
    guardFeet(joints,sides,look,bend,.12*bend,0,0,0)
  }
  chest.rotation.y+=.46*swing-.35*wind
  chest.rotation.x-=.15*swing
  const [left,{arm,elbow,wrist,knuckle,tips,thumb}]=sides
  const strength=cast?smooth(1,.67,t):1
  wristTarget.set(.225+.119*wind+.079*swing,.18+.48*wind+.21*swing,-.298-.29*swing+.28*wind)
  if(bend){
    const low=new Vector3(.081,.085,-.543).sub(hips.position).applyQuaternion(inverse.copy(hips.quaternion).invert())
      .sub(chest.position).applyQuaternion(inverse.copy(chest.quaternion).invert())
    wristTarget.lerp(low,bend)
  }
  reach(joints[arm],joints[elbow],joints[wrist],1,wristTarget.x,wristTarget.y+1,wristTarget.z,strength,.18+wind*.59)
  joints[left.arm].rotation.x+=.22*wind-.34*swing
  joints[left.elbow].rotation.x+=.46*swing+.23*wind
  const grip=strength*(cast?smooth(.59,.45,t):1)
  joints[wrist].rotation.set(.52*strength,.82*strength,-.32*strength)
  joints[thumb].rotation.x-=.52*grip
  joints[knuckle].rotation.z=mix(-.19,-1.03,grip)
  joints[tips].rotation.z=mix(-.23,-1.27,grip)
}
