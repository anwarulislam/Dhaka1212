import {Quaternion,Vector3} from 'three'
import {smooth} from './human-geometry.js'

// A partial ragdoll for knockdowns. Keep the authored plant, hip trajectory
// and stand-up timing while the four limbs fall and settle independently.
// Positions are in metres in the actor's local level frame, +Y up.
const step=1/120
const chest=new Quaternion(),inv=new Quaternion(),rot=new Quaternion()
const center=new Vector3(),delta=new Vector3(),aim=new Vector3(),rest=new Vector3()
function advance(p,last,minY,drag=.43){
  delta.subVectors(p,last).multiplyScalar(.984)
  last.copy(p)
  p.add(delta)
  p.y-=9.81*step*step
  if(p.y<minY){
    p.y=minY
    last.y=minY+.17*delta.y
    last.x+=delta.x*drag
    last.z+=delta.z*drag
  }
}
function length(a,b,d,pinned=false){
  delta.subVectors(b,a)
  const len=delta.length()
  delta.multiplyScalar((len-d)/Math.max(len,1e-6)*(pinned?1:.5))
  if(!pinned)a.add(delta)
  b.sub(delta)
}
function legChain(joints,{s,leg,knee,ankle}){
  const hips=joints[0],upper=joints[leg],lower=joints[knee],shoe=joints[ankle]
  const root=new Vector3(),bend=new Vector3(),foot=new Vector3()
  const lastBend=new Vector3(),lastFoot=new Vector3()
  const q=new Quaternion(),basis=new Quaternion()
  const a=lower.position.length(),b=shoe.position.length()
  let pinned=true
  return (start,side,steps,weight,force)=>{
    if(start||!weight)pinned=true
    if(!weight)return
    root.copy(upper.position).applyQuaternion(hips.quaternion).add(hips.position)
    if(pinned){
      pinned=false
      q.copy(hips.quaternion).multiply(upper.quaternion)
      bend.copy(lower.position).applyQuaternion(q).add(root)
      foot.copy(shoe.position).applyQuaternion(q.multiply(lower.quaternion)).add(bend)
      const kick=step*(s===side?1.37:.64)*force
      lastBend.copy(bend).addScaledVector(delta.set(-s*.8,-.42,1.21),kick)
      lastFoot.copy(foot).addScaledVector(delta.set(-s*.48,-1.39,1.66),kick)
    }
    for(let n=0;n<steps;n++){
      advance(bend,lastBend,.079,.27)
      advance(foot,lastFoot,.115,.16)
      for(let j=0;j<7;j++){
        length(root,bend,a,true)
        length(bend,foot,b)
        // The knees can fold forward or splay outward, never cross the
        // midline or invert behind the locked straight leg.
        bend.x=s*Math.max(.08,bend.x*s)
        foot.x=s*Math.max(.091,foot.x*s)
        foot.y=Math.max(.115,foot.y)
        foot.z=Math.min(root.z-.23,foot.z)
        bend.y=Math.max(.09,bend.y,(foot.y+root.y)*.5)
        if(root.distanceToSquared(foot)<.101)length(root,foot,.32,true)
      }
    }
    basis.copy(hips.quaternion).invert()
    aim.subVectors(bend,root).applyQuaternion(basis).normalize()
    rest.copy(lower.position).applyQuaternion(upper.quaternion).normalize()
    q.setFromUnitVectors(rest,aim).multiply(upper.quaternion)
    upper.quaternion.slerp(q,weight)
    basis.copy(hips.quaternion).multiply(upper.quaternion).invert()
    aim.subVectors(foot,bend).applyQuaternion(basis).normalize()
    rest.copy(shoe.position).applyQuaternion(lower.quaternion).normalize()
    q.setFromUnitVectors(rest,aim).multiply(lower.quaternion)
    lower.quaternion.slerp(q,weight)
    basis.copy(hips.quaternion).multiply(upper.quaternion).multiply(lower.quaternion).invert()
    q.setFromAxisAngle(delta.set(1,0,0),1.23+.22*s*side).premultiply(basis)
    shoe.quaternion.slerp(q,weight)
  }
}
export function limbFall(joints,sides){
  const [hips,torso]=joints
  const legs=sides.map(side=>legChain(joints,side))
  const arms=sides.map(({s,arm,elbow,wrist})=>{
    const upper=joints[arm],fore=joints[elbow],hand=joints[wrist]
    const root=new Vector3(),el=new Vector3(),wr=new Vector3()
    const oldE=new Vector3(),oldW=new Vector3()
    const a=fore.position.length(),b=hand.position.length()
    return (start,side,steps,weight,forceScale)=>{
      root.copy(upper.position).applyQuaternion(chest).add(center)
      if(start){
        rot.copy(chest).multiply(upper.quaternion)
        el.copy(fore.position).applyQuaternion(rot).add(root)
        wr.copy(hand.position).applyQuaternion(rot.multiply(fore.quaternion)).add(el)
        // The near arm takes the first impulse. Drag and one floor bounce
        // dissipate the energy instead of snapping to a symmetric brace.
        const force=(side===s?1:.69)*step*forceScale
        oldE.copy(el).addScaledVector(delta.set(-s*.86,-.33,-.67),force)
        oldW.copy(wr).addScaledVector(delta.set(-s*1.7,-.52,-1.04),force)
      }
      for(let n=0;n<steps;n++){
        advance(el,oldE,.062)
        advance(wr,oldW,.079)
        for(let j=0;j<5;j++){
          length(root,el,a,true)
          length(el,wr,b)
          // Stop the palm from crossing the rib cage or folding through
          // the shoulder. Keep the elbow on the outside of the torso.
          if(root.distanceToSquared(wr)<.042)length(root,wr,.205,true)
          wr.x=s*Math.max(.19,wr.x*s)
          el.x=s*Math.max(Math.abs(root.x),el.x*s)
          el.y=Math.max(.062,el.y)
          wr.y=Math.max(.079,wr.y)
        }
      }
      // Swing about the current pose so inherited wrist roll is preserved.
      inv.copy(chest).invert()
      aim.subVectors(el,root).applyQuaternion(inv).normalize()
      rest.copy(fore.position).applyQuaternion(upper.quaternion).normalize()
      rot.setFromUnitVectors(rest,aim).multiply(upper.quaternion)
      upper.quaternion.slerp(rot,weight)
      inv.copy(chest).multiply(upper.quaternion).invert()
      aim.subVectors(wr,el).applyQuaternion(inv).normalize()
      rest.copy(hand.position).applyQuaternion(fore.quaternion).normalize()
      rot.setFromUnitVectors(rest,aim).multiply(fore.quaternion)
      fore.quaternion.slerp(rot,weight)
      hand.rotation.x+=weight*(.117+.12*s*side)
    }
  })
  let last=-Infinity,remainder=0,twist=0,spin=0
  return (time,{side=1,fall=0,rising=false,force=1})=>{
    if(!fall){last=-Infinity;return}
    const init=time<last||time-last>.25
    remainder=init?0:remainder+(time-last)
    const steps=Math.floor(remainder/step)
    remainder-=steps*step;last=time
    const impulse=Math.min(2.2,Math.max(.62,force))
    if(init){twist=0;spin=side*impulse*3.4}
    for(let n=0;n<steps;n++){
      spin-=step*(twist*78+spin*7.6)
      twist+=spin*step
    }
    torso.rotation.y+=twist*fall
    joints[2].rotation.y-=twist*.47*fall
    const release=smooth(rising?.78:.55,rising?1:.975,fall)
    for(const solve of legs)solve(init,side,steps,release,impulse)
    center.copy(torso.position).applyQuaternion(hips.quaternion).add(hips.position)
    chest.copy(hips.quaternion).multiply(torso.quaternion)
    const weight=smooth(rising?.55:.05,rising?1:.78,fall)
    for(const solve of arms)solve(init,side,steps,weight,impulse)
  }
}
