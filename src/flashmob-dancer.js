// Lay a choreographed pose over the walking rig. The gait still owns the
// face, hair and cloth, so a dancer can walk in, dance and walk off again
// without changing bodies.
import {Euler,Matrix4,Quaternion,Vector3} from 'three'
import {limb} from './ride-pose.js'
import {createWalker} from './streetlife-people.js'
import {P} from './flashmob-moves.js'

// A hand from the way its fingers point and the way its palm faces.
function grip(s,fingers,palm){
  const y=new Vector3(...fingers).normalize().negate(),x=new Vector3(...palm)
  x.addScaledVector(y,-x.dot(y)).normalize().multiplyScalar(-s)
  return new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(x,y,new Vector3().crossVectors(x,y)))
}
const held=[grip(-1,[-.34,-.5,-.8],[.1,-1,.3]),grip(1,[1,.12,-.1],[0,0,-1])]
const names=['pelvis','chest','head','leftThigh','leftShin','leftFoot','rightThigh','rightShin','rightFoot',
  'leftUpperArm','leftForearm','leftHand','rightUpperArm','rightForearm','rightHand',
  'leftKnuckles','leftFingers','rightKnuckles','rightFingers']
const target=new Vector3(),angle=new Euler(),foot=new Quaternion(),inverse=new Quaternion(),spine=new Quaternion()
const loose=new Quaternion()
const across=new Vector3(),along=new Vector3(),palm=new Vector3(),basis=new Matrix4(),rest=new Quaternion()

export function rigPose(actor){
  const {bones}=actor.children[0].skeleton
  const bone=Object.fromEntries(names.map(name=>[name,bones.find(b=>b.name===name)]))
  const before=names.map(()=>new Quaternion()),hip=new Vector3()
  const legs=[-1,1].map(s=>{
    const side=s<0?'left':'right',pole=new Vector3(s*.16,0,-1).normalize()
    return {s,foot:s<0?P.footL:P.footR,solve:limb(bone[side+'Thigh'],bone[side+'Shin'],bone[side+'Foot'],pole)}
  })
  const arms=[-1,1].map(s=>{
    const side=s<0?'left':'right',pole=new Vector3(s*.5,-.7,.35).normalize()
    return {s,pole,hand:s<0?P.handL:P.handR,flare:s<0?P.flareL:P.flareR,wrist:bone[side+'Hand'],
      knuckles:bone[side+'Knuckles'],fingers:bone[side+'Fingers'],
      solve:limb(bone[side+'UpperArm'],bone[side+'Forearm'],bone[side+'Hand'],pole)}
  })
  const face=[-1,1].map(s=>{
    const side=s<0?'left':'right',find=name=>bones.find(b=>b.name===side+name)
    return {s,lip:find('LipCorner'),cheek:find('Cheek'),lid:find('LowerLid'),brow:find('Brow')}
  })
  // The gait resets the face on each frame, so this only adds to it.
  const grin=v=>{
    for(const {s,lip,cheek,lid,brow} of face){
      lip.position.x+=v*s*.0032
      lip.position.y+=v*.0042
      cheek.position.y+=v*.003
      lid.rotation.x+=v*.056
      brow.position.y+=v*.0016
    }
  }
  return (p,weight=1)=>{
    if(weight<=0)return
    grin(1.5*p[P.smile]*weight)
    hip.copy(bone.pelvis.position)
    for(const [i,name] of names.entries())before[i].copy(bone[name].quaternion)
    bone.pelvis.position.set(p[P.hip],p[P.hip+1],p[P.hip+2])
    bone.pelvis.quaternion.setFromEuler(angle.set(p[P.turn],p[P.turn+1],p[P.turn+2]))
    bone.chest.quaternion.setFromEuler(angle.set(p[P.chest],p[P.chest+1],p[P.chest+2]))
    bone.head.quaternion.setFromEuler(angle.set(p[P.head],p[P.head+1],p[P.head+2]))
    inverse.copy(bone.pelvis.quaternion).invert()
    for(const {foot:at,solve} of legs){
      target.set(p[at],p[at+1],p[at+2]).sub(bone.pelvis.position).applyQuaternion(inverse)
      foot.setFromEuler(angle.set(p[at+4],p[at+3],0,'YXZ')).premultiply(inverse)
      angle.order='XYZ'
      solve(target,foot)
    }
    spine.copy(bone.pelvis.quaternion).multiply(bone.chest.quaternion).invert()
    for(const {s,pole,hand:at,flare,wrist,knuckles,fingers,solve} of arms){
      const f=p[flare]
      pole.set(s*(.3+.75*f),-.85+.95*f,.4-.2*f).normalize()
      target.set(p[at],p[at+1]-1,p[at+2])
      solve(target,rest.identity())
      if(p[P.plant]>.5){
        // Palm on the floor with the fingers pointing out behind the back.
        along.set(s*.55,0,.84).applyQuaternion(spine).negate()
        palm.set(0,1,0).applyQuaternion(spine).multiplyScalar(s)
        across.crossVectors(along,palm)
        basis.makeBasis(palm,along,across)
        rest.setFromRotationMatrix(basis)
        solve(target,rest)
      }else{
        loose.setFromEuler(angle.set(-.05-.22*f,-s*.12,s*.05))
        const drape=p[s<0?P.drapeL:P.drapeR]
        if(drape>.01){
          // The left hand lies over the next shoulder, the right one flat
          // against the next back.
          solve(target,held[s<0?0:1])
          wrist.quaternion.slerp(loose,1-drape)
        }else wrist.quaternion.copy(loose)
      }
      const c=p[P.curl]
      knuckles.rotation.z=-s*(.1+.9*c)
      fingers.rotation.z=-s*(.16+1.05*c)
    }
    if(weight<1){
      bone.pelvis.position.lerp(hip,1-weight)
      for(const [i,name] of names.entries())bone[name].quaternion.slerp(before[i],1-weight)
    }
  }
}

// Spring colours from marigold to teal. Each entry is a body, a dye and a
// cut: 2 is the printed panjabi or kameez over white trousers, 3 the formal
// waistcoat. These are invented students and the soloist wears marigold.
export const cast=[
  [4,0xb8336a],[8,0xf2a51c,2],[11,0x1f8a83],[7,0xd9402f,2],[4,0xf0a7b8],[8,0xe9b52b],[11,0xc4275a,2],
  [3,0xefe3a0,2],[10,0x2a7f9c,2],[6,0xe8c34d,2],[3,0xc05a30,2],[10,0xf4ecd8,2],[7,0xe4622b],[6,0x3a9a70,2]
]
export const soloist=[10,0xf3ac1e,3]
const women=new Set([4,7,8,11])
export function createDancer([body,dye,cut=0],name){
  const actor=createWalker(body,{campus:true})
  actor.name='Flashmob · '+name
  if(cut)actor.userData.setTailoring(cut)
  actor.userData.setOutfit(dye)
  return {actor,pose:rigPose(actor),woman:women.has(body)}
}
export function releaseDancer({actor}){
  actor.removeFromParent()
  actor.userData.disposeDye?.()
  actor.children[0].skeleton.dispose()
}
