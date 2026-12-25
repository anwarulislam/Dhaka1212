import {Quaternion,Vector3} from 'three'
import {smooth} from './human-geometry.js'

// A partial ragdoll for knockdowns. Keep the authored plant, hip trajectory
// and stand-up timing while the two arm chains fall and settle independently.
// Positions are in metres in the actor's local level frame, +Y up.
const step=1/120
const chest=new Quaternion(),inv=new Quaternion(),rot=new Quaternion()
const center=new Vector3(),delta=new Vector3(),aim=new Vector3(),rest=new Vector3()
function advance(p,last,minY){
  delta.subVectors(p,last).multiplyScalar(.984)
  last.copy(p)
  p.add(delta)
  p.y-=9.81*step*step
  if(p.y<minY){
    p.y=minY
    last.y=minY+.17*delta.y
    last.x+=delta.x*.43
    last.z+=delta.z*.43
  }
}
function length(a,b,d,pinned=false){
  delta.subVectors(b,a)
  const len=delta.length()
  delta.multiplyScalar((len-d)/Math.max(len,1e-6)*(pinned?1:.5))
  if(!pinned)a.add(delta)
  b.sub(delta)
}
export function armFall(joints,sides){
  const [hips,torso]=joints
  const arms=sides.map(({s,arm,elbow,wrist})=>{
    const upper=joints[arm],fore=joints[elbow],hand=joints[wrist]
    const root=new Vector3(),el=new Vector3(),wr=new Vector3()
    const oldE=new Vector3(),oldW=new Vector3()
    const a=fore.position.length(),b=hand.position.length()
    return (start,side,steps,weight)=>{
      root.copy(upper.position).applyQuaternion(chest).add(center)
      if(start){
        rot.copy(chest).multiply(upper.quaternion)
        el.copy(fore.position).applyQuaternion(rot).add(root)
        wr.copy(hand.position).applyQuaternion(rot.multiply(fore.quaternion)).add(el)
        // The near arm takes the first impulse. Drag and one floor bounce
        // dissipate the energy instead of snapping to a symmetric brace.
        const force=(side===s?1:.69)*step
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
  let last=-Infinity,remainder=0
  return (time,{side=1,fall=0,rising=false})=>{
    if(!fall){last=-Infinity;return}
    const init=time<last||time-last>.25
    remainder=init?0:remainder+(time-last)
    const steps=Math.floor(remainder/step)
    remainder-=steps*step;last=time
    center.copy(torso.position).applyQuaternion(hips.quaternion).add(hips.position)
    chest.copy(hips.quaternion).multiply(torso.quaternion)
    const weight=smooth(rising?.55:.05,rising?1:.78,fall)
    for(const solve of arms)solve(init,side,steps,weight)
  }
}
