import {Vector3,Quaternion} from 'three'

// Solve in the upper joint's parent frame. The bind vectors matter on this
// rig: elbows taper outwards, and the wrist is slightly forward of the elbow.
export function limb(root,mid,end,pole){
  const a=mid.position.length(),b=end.position.length()
  const u=new Vector3(),bend=new Vector3(),axis=new Vector3(),inv=new Quaternion()
  const restA=mid.position.clone().normalize(),restB=end.position.clone().normalize()
  return (target,rotation)=>{
    u.subVectors(target,root.position)
    const length=Math.min(a+b-.0001,Math.max(Math.abs(a-b)+.0001,u.length()))
    u.normalize()
    const reach=(length*length+a*a-b*b)/(2*length)
    bend.copy(pole).addScaledVector(u,-pole.dot(u)).normalize()
      .multiplyScalar(Math.sqrt(Math.max(0,a*a-reach*reach))).addScaledVector(u,reach)
    root.quaternion.setFromUnitVectors(restA,axis.copy(bend).normalize())
    inv.copy(root.quaternion).invert()
    mid.quaternion.setFromUnitVectors(restB,u.multiplyScalar(length).sub(bend).normalize().applyQuaternion(inv))
    end.quaternion.multiplyQuaternions(root.quaternion,mid.quaternion).invert().multiply(rotation)
  }
}

// Use the protagonist's exact cut, head and hair buffers on a separately
// posed skeleton. Its dye/visibility uniforms remain local to this seat.
// A helmet masks the skull without shortening anyone else's draw range.
export function borrowLook(actor,source,helmet=false,firstPerson=false){
  const user=actor.userData
  if(source){
    const wearer=source.userData
    if(actor.visible)wearer.refreshArt?.()
    actor.children[0].geometry=source.children[0].geometry
    user.cut=wearer.cut
    user.hair=wearer.hair
    user.embroidery=wearer.embroidery
    user.borrowed=true
    if(user.dye!==wearer.dye)user.setOutfit(wearer.dye)
    user.motion.wet=wearer.motion.wet
    user.motion.mud=wearer.motion.mud
    user.conditions({rain:wearer.motion.rain,helmet,firstPerson})
  }else if(helmet)user.conditions({helmet,rain:user.motion.rain})
}

export function releaseSeat(actor){
  if(!actor)return
  const user=actor.userData
  actor.removeFromParent()
  if(!user.borrowed)user.setTailoring?.(0,0,null)
  user.disposeDye?.()
  actor.children[0].skeleton.dispose()
}
