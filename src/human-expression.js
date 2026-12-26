import {sin,cos,sat,smooth,mix,skin,hair} from './human-geometry.js'
import {anatomy} from './human-anatomy.js'

// Each skeleton owns the pose. Mesh data and its facial weights are shared.
// All distances are metres. The neutral head joint is at (0, 1.515, -.019).
export function rigFace(look,joint) {
  const {woman,large}=look
  const x=(woman?28.46:29.56)*(woman?1.092:large?1.169:1.103)*.001
  const y=woman?1.60948:1.61547,z=woman?-.083:-.091
  const seam=woman?1.544:1.541
  const pair=(name,h)=>[-1,1].map(s=>joint(2,(s<0?'left':'right')+name,s*x,h,z))
  look.lids=pair('Lid',y)
  look.gaze=pair('Eye',y)
  look.jaw=joint(2,'jaw',0,1.585,-.026)
  look.brows=pair('Brow',y+.013)
  look.corners=pair('LipCorner',seam)
  look.mouth=joint(2,'upperLip',0,seam,-.109)
  look.lower=joint(look.jaw,'lowerLip',0,seam-.004,-.109)
  look.tongue=joint(look.jaw,'tongue',0,seam-.007,-.1)
  look.articulators=[look.mouth,look.lower,look.tongue]
  look.lowerLids=pair('LowerLid',y)
  look.cheeks=pair('Cheek',y-.031)
}

// Bind the lips in the original sculpt's space so that a change in mouth
// width, asymmetrical smile or jaw shape never welds the lips together.
export function skinFace(geo,look,first) {
  const {skinIndex,skinWeight,position,surface}=geo.attributes
  const {woman,seams}=look
  const v=seams?null:anatomy(look.form+(look.detail?0:3)).vertices
  for(let i=first;i<position.count;i++){
    if(skinIndex.getX(i)!==2||(i>=look.oralStart&&i<look.oralEnd))continue
    const kind=surface.getX(i)
    if(kind!==skin&&kind!==hair)continue
    const n=(i-first)*4
    const x=Math.abs(position.getX(i))*1000
    const z=-position.getZ(i)*1000
    // Sculpted heads carry the distance from the seam with every vertex.
    const known=seams?seams[i-first]:n<v.length?v[n+1]*.01+(woman?61.46:71.34):NaN
    const d=known===known?known:
      (position.getY(i)-(woman?1.544:1.541))*1000
    if(d>65||z<18||x>77)continue
    const side=position.getX(i)<0?0:1
    // Preserve the fold beside the nose, tapering into the lower lid.
    if(d>21){
      const cheek=smooth(21,33,d)*smooth(65,46,d)*smooth(14,33,x)*smooth(70,43,x)*smooth(39,83,z)
      if(cheek>.001){
        skinIndex.setXY(i,2,look.cheeks[side])
        skinWeight.setXY(i,1-cheek,cheek)
      }
      continue
    }
    // The chin follows the hinge, while the fleshy lower lip can protrude
    // and close independently. Both sides converge at the commissures.
    const lips=smooth(34,14,x)*smooth(97,110,z)
    const hinge=smooth(21,-21,d)*smooth(78,34,x)*smooth(18,92,z)*(seams?smooth(-66,-40,d):1)
    const edge=1.1*smooth(9,25,x)-.08
    const under=smooth(.53,-.53,d-edge)
    const seam=smooth(23,8,Math.abs(d))*lips
    const jaw=mix(hinge,under,seam)
    const top=smooth(21,7,d)*lips*(1-jaw)
    const lower=smooth(-22,-8,d)*lips*jaw
    const corner=smooth(5,21,x)*smooth(48,25,x)*smooth(21,3,Math.abs(d))*smooth(84,106,z)
    // Under the chin the skin is shared with the neck as well.
    const chest=seams&&skinIndex.getY(i)===1?skinWeight.getY(i):0
    if(chest>0){
      skinIndex.setXYZW(i,2,1,look.jaw,0)
      skinWeight.setXYZW(i,(1-jaw)*(1-chest),chest,jaw*(1-chest),0)
    }else if(jaw>.001||top>.001||corner>.001){
      const bottom=lower>top,free=1-corner
      skinIndex.setXYZW(i,2,look.jaw,bottom?look.lower:look.mouth,look.corners[side])
      skinWeight.setXYZW(i,(1-jaw-(bottom?0:top))*free,(jaw-(bottom?lower:0))*free,
        (bottom?lower:top)*free,corner)
    }
  }
}

function neutral(joint) {
  return joint.userData.neutral??=joint.position.clone()
}

function restMouth(joints,look,time){
  const jaw=joints[look.jaw]
  jaw.rotation.set(0,0,0)
  for(const index of look.articulators){
    const j=joints[index]
    j.position.copy(neutral(j));j.scale.x=1
  }
  for(let i=0;i<2;i++){
    const lip=joints[look.corners[i]]
    lip.position.copy(neutral(lip))
    lip.userData.relaxedY=lip.position.y+=(look.portrait?.00077:.00044)*sin(time*.78+.39*i)
    const cheek=joints[look.cheeks[i]]
    cheek.position.copy(neutral(cheek))
  }
}

export function relaxFace(joints,look,time){
  const {lids,lowerLids,gaze,brows,id}=look
  const t=time+.763*id
  const duration=3.8+.149*(id%6)
  const cycle=t%duration
  // Eyelid closure is faster than reopening. Add an occasional partial
  // second blink, staggered across people and across successive cycles.
  const close=smooth(1.761,1.833,cycle)*smooth(2.013,1.87,cycle)
  const second=sin(1.39*Math.floor(t/duration)+id*2.3)>.52?
    smooth(2.089,2.15,cycle)*smooth(2.286,2.172,cycle)*.84:0
  const blink=Math.max(close,second)
  // A swift fixation, a short hold, then a gradual return toward the
  // speaker. Convergence shifts slightly with the listening distance.
  const saccade=smooth(.81,.91,sin(t*1.66))-.71*smooth(.91,.964,cos(2.34*t+.934*id))
  const refocus=smooth(.81,.98,cos(t*.922+.61))
  const focus=sin(1.32*t)+.4*sin(.4*t)
  const raise=smooth(.69,.99,cos(t*1.18))*.00145+.00029*cos(3*t)
  const glance=.014*cos(t*1.3)-.037*saccade-.021*refocus
  for(let i=0;i<2;i++){
    const lid=joints[lids[i]],lower=joints[lowerLids[i]]
    lid.userData.rest=-.814*blink-.008*refocus
    lid.rotation.x=lid.userData.rest
    lower.userData.rest=.102*blink+.018*refocus
    lower.rotation.x=lower.userData.rest
    joints[gaze[i]].rotation.set(glance,
      (-.096*saccade+.018*focus)+(i?1:-1)*(.009+.011*refocus),0)
    const brow=joints[brows[i]]
    brow.userData.rest=neutral(brow).y+raise*(i?1:.66)-blink*.00078
    brow.position.y=brow.userData.rest
    brow.rotation.z=(i?1:-1)*(.01*cos(time*1.27)-.013*refocus)
  }
  restMouth(joints,look,time)
}

const unit=n=>Number.isFinite(n)?sat(n):0

// The speech analyser supplies rounded vowels, wide vowels and bilabial
// closures. All three can overlap. Closure wins even with a loud carrier.
// Every value is absolute so a paused frame, repeated call or skipped
// syllable cannot accumulate an offset. Old recordings can pass just RMS.
export function speak(joints,look,amplitude=0,time=0,shape) {
  const energy=unit(amplitude)
  const closure=unit(shape?.closed)
  const accent=sin(17*time+.73*look.id)
  const amount=energy*(1-closure)
  const round=shape?unit(shape.round):.48*smooth(-.38,.88,sin(13*time+.61*look.id))
  const wide=unit(shape?.wide)*(1-round)
  const vowel=amount*(1-.38*wide-.18*round)
  const pucker=round*amount
  const spread=wide*amount
  const seal=energy*closure
  // Brows and cheeks follow the slower phrase envelope rather than
  // vibrating at the same rate as vowel and consonant transitions.
  const emphasis=smooth(.1,.94,unit(shape?.accent??energy))
  const jaw=joints[look.jaw],upper=joints[look.mouth],lower=joints[look.lower],tongue=joints[look.tongue]
  const raised=neutral(upper),dropped=neutral(lower),tip=neutral(tongue)
  jaw.rotation.set(vowel?-.142*vowel:0,.007*amount*sin(11*time),.006*amount*accent)
  // A rounded vowel sends both lips forward. The lower lip compensates
  // for the natural backward arc of the mandible as the jaw descends.
  upper.position.y=raised.y+.00152*vowel+.00174*spread-.00078*pucker-.00037*seal
  upper.position.z=raised.z-.00455*pucker+.00165*spread-.00109*seal
  lower.position.y=dropped.y+.00107*pucker+.00045*seal-.00118*spread
  lower.position.z=dropped.z-.00644*pucker-.00163*vowel+.00085*spread-.00136*seal
  upper.scale.x=lower.scale.x=1-.22*pucker+.131*spread
  tongue.position.y=tip.y+.0036*spread+.0034*amount
  tongue.position.z=tip.z+.0014*pucker-.0036*spread-.0017*amount
  for(let i=0;i<2;i++){
    const lid=joints[look.lids[i]],base=joints[look.lowerLids[i]]
    lid.rotation.x=lid.userData.rest-.027*emphasis*(1+sin(time*5.4+.38*i))
    base.rotation.x=base.userData.rest+.024*emphasis+.042*spread
    const brow=joints[look.brows[i]]
    brow.position.y=brow.userData.rest+emphasis*(.00142+.00083*cos(6*time+i))
    const cheek=joints[look.cheeks[i]],baseCheek=neutral(cheek)
    cheek.position.set(baseCheek.x+(i?1:-1)*(.00082*spread-.00057*pucker),
      baseCheek.y+emphasis*(.00136+.00039*sin(i+5*time))+.00119*spread-.00034*vowel,
      baseCheek.z-.00089*emphasis-.00134*pucker)
    const lip=joints[look.corners[i]],rest=neutral(lip)
    lip.position.set(rest.x+(i?1:-1)*(.00472*spread-.00576*pucker-.00074*vowel),
      lip.userData.relaxedY-.00248*vowel+.0021*spread-.00166*pucker+.00063*amount*accent,
      rest.z-.0034*pucker+.00198*spread-.00062*seal)
  }
}
