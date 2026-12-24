import {sin,cos,sat,smooth,mix,skin,hair} from './human-geometry.js'

// Each person's bones are local to their own skeleton. Geometry, including
// these weights, is shared between copies. All head distances are metres.
export function rigFace(look,joint) {
  const {woman,large}=look
  const x=(woman?28.46:29.56)*(woman?1.092:large?1.169:1.103)*.001
  const y=woman?1.60948:1.61547,z=woman?-.083:-.091
  const pair=(name,h)=>[-1,1].map(s=>joint(2,(s<0?'left':'right')+name,s*x,h,z))
  look.lids=pair('Lid',y)
  look.gaze=pair('Eye',y)
  look.jaw=joint(2,'jaw',0,1.585,-.026)
  look.brows=pair('Brow',y+.013)
  look.corners=pair('LipCorner',y-.067)
  look.mouth=joint(2,'upperLip',0,woman?1.544:1.541,-.109)
}

// The lip seam is much sharper than the broad, softly weighted cheek.
// The chin and beard move with the jaw; the neck falls back to the chest.
export function skinFace(geo,look,first) {
  const {skinIndex,skinWeight,position,surface}=geo.attributes
  const {woman}=look
  for(let i=first;i<position.count;i++){
    if(skinIndex.getX(i)!==2||(i>=look.oralStart&&i<look.oralEnd))continue
    const kind=surface.getX(i)
    if(kind!==skin&&kind!==hair)continue
    const x=Math.abs(position.getX(i))*1000
    const z=-position.getZ(i)*1000
    const y=(position.getY(i)-(woman?1.61:1.617))*1000
    const d=y+(woman?66.1:75.9)
    if(d>41||z<18||x>77)continue
    const lip=smooth(36,11,x)*smooth(97,111,z)
    const low=smooth(18,-23,d)*smooth(76,36,x)*smooth(18,97,z)
    const edge=1.1*smooth(10,24,x)-.12
    const influence=mix(low,smooth(.59,-.67,d-edge),lip*smooth(25,8,Math.abs(d)))
    const top=smooth(22,7,d)*smooth(0,2,d)*lip
    const corner=smooth(8,22,x)*smooth(49,26,x)*smooth(19,3,Math.abs(d))*smooth(81,107,z)
    if(influence>.001||top>.001||corner>.001){
      const lift=top*(1-influence)
      const side=look.corners[position.getX(i)<0?0:1]
      skinIndex.setXYZW(i,2,look.jaw,look.mouth,side)
      skinWeight.setXYZW(i,(1-influence-lift)*(1-corner),influence*(1-corner),lift*(1-corner),corner)
    }
  }
}

export function relaxFace(joints,look,time){
  const {lids,gaze,brows,jaw,mouth,id,corners}=look
  const t=time+.763*id
  const cycle=t%(3.8+.149*(id%6))
  const close=smooth(1.76,1.838,cycle)*smooth(1.98,1.867,cycle)
  const second=(id%3===1?smooth(2.06,2.127,cycle)*smooth(2.232,2.154,cycle)*.84:0)
  const blink=Math.max(close,second)
  // The eyes settle before the head. Briefly acquire a second fixation
  // between blinks rather than scanning continuously from side to side.
  const saccade=smooth(.81,.91,sin(t*1.66))-.71*smooth(.91,.964,cos(2.34*t+.934*id))
  const refocus=smooth(.81,.98,cos(t*.922+.61))
  const focus=sin(1.32*t)+.4*sin(.4*t)
  const raise=(smooth(.69,.99,cos(t*1.18))*.0015+.00031*cos(3*t))
  for(let i=0;i<2;i++){
    const lid=joints[lids[i]]
    lid.userData.rest=-.837*blink-.008*refocus
    lid.rotation.x=lid.userData.rest
    joints[gaze[i]].rotation.set(.003+.012*cos(t*1.3)-.048*saccade,
      (-.084*saccade+.021*focus)+(i?1:-1)*(.007+.011*refocus),0)
    const brow=joints[brows[i]]
    brow.userData.rest=(look.woman?1.60948:1.61547)+.013-1.515+raise*(i?1:.66)-blink*.00078
    brow.position.y=brow.userData.rest
    brow.rotation.z=(i?1:-1)*(.01*cos(time*1.27)-.013*refocus)
    const lip=joints[corners[i]]
    const rest=lip.userData.rest??=lip.position.clone()
    lip.position.copy(rest)
    lip.position.y+=(look.portrait?.0014:.00056)*sin(time*.78+.39*i)
  }
  joints[jaw].rotation.set(0,0,0)
  joints[mouth].position.y=(look.woman?1.544:1.541)-1.515
  joints[mouth].position.z=-.09
}

export function speak(joints,look,amplitude=0,time=0){
  // The acoustic envelope supplies the vowel opening. Movement of the
  // corners and upper lip breaks up the hinge motion on held syllables.
  const energy=sat(Number(amplitude)||0)
  const accent=sin(17*time+.73*look.id)
  const amount=energy*(.93+.07*accent)
  const jaw=joints[look.jaw],mouth=joints[look.mouth]
  // Round a held syllable and spread the next one. This is driven by
  // the amplitude envelope, so pauses release every facial control.
  const purse=smooth(-.38,.88,sin(13*time+.61*look.id))*amount
  const emphasis=smooth(.1,.94,energy)
  mouth.position.z=-.09-.0025*purse
  jaw.rotation.set(-.133*amount,.009*amount*sin(11*time),.008*amount*accent)
  mouth.position.y=(look.woman?1.544:1.541)-1.515+amount*(.0016+.0008*accent)
  for(let i=0;i<2;i++){
    const lid=joints[look.lids[i]]
    lid.rotation.x=lid.userData.rest-.047*emphasis*(1+sin(time*5.4+.38*i))
    const brow=joints[look.brows[i]]
    brow.position.y=brow.userData.rest+amount*(.0016+.00084*cos(6*time+i))
    const lip=joints[look.corners[i]],rest=lip.userData.rest
    const smile=(look.portrait?.0014:.00056)*sin(time*.78+.39*i)
    lip.position.set(rest.x+(i?1:-1)*((.0024*accent-.00055)*amount-.0014*purse),
      rest.y+smile+amount*(-.0026+.0015*cos(15*time+i*.42)),rest.z-.00138*amount*accent-.00168*purse)
  }
}
