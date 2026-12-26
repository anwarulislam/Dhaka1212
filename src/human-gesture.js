import {Euler,Quaternion} from 'three'
import {mix,sin,cos,sat,smooth} from './human-geometry.js'

// Characters face local -Z. Solve the palm in chest space rather than
// inheriting the twist left over from an elbow reach.
const q=new Quaternion(),palm=new Quaternion(),twist=new Quaternion(),e=new Euler()
function hand(upper,elbow,wrist,s,pitch,inward,roll,amount){
  palm.setFromEuler(e.set(pitch,s*inward,0,'YXZ'))
  palm.multiply(twist.setFromEuler(e.set(0,s*roll,0)))
  q.copy(upper.quaternion).multiply(elbow.quaternion).invert().multiply(palm)
  wrist.quaternion.slerp(q,amount)
}

// A single rise and recovery. A short second beat may overlap the recovery
// but doesn't flip hands on every syllable.
function beat(t,on,peak,off){
  return smooth(on,peak,t)*(1-smooth(peak,off,t))
}
function openPalm(joints,{s,thumb,knuckle,tips},weight,curl){
  const a=joints[knuckle].rotation,b=joints[tips].rotation,c=joints[thumb].rotation
  a.z=mix(a.z,-s*curl,weight)
  b.z=mix(b.z,-s*(.083+curl*.78),weight)
  c.x=mix(c.x,-.354+curl*.24,weight)
}

// Straighten the index without affecting the fingers curled underneath.
// The end control also follows its extended knuckle's new position.
function extendIndex(joints,{knuckle,tips,index,indexTip},amount){
  const root=joints[knuckle],bend=joints[tips]
  const first=joints[index],last=joints[indexTip]
  first.rotation.z=-amount*root.rotation.z
  last.rotation.z=first.rotation.z-amount*bend.rotation.z
  last.position.copy(bend.position).applyQuaternion(first.quaternion)
    .sub(bend.position).applyQuaternion(q.copy(bend.quaternion).invert())
}

// A counter is a physical support. At rest the forearms reach towards
// different points on its near edge. While speaking, one palm turns up to
// make an offer and the other stays low, with slower follow-through at the
// wrist. Keep this state on the individual actor even for shared models.
export function counterGesture(joints,sides,look,reach,keeper){
  const {id,w,scale}=look
  const dominant=(id%5===1||id%5===4)?-1:1
  let voice=0,silence=1,age=0,phrase=0,emphasis=0
  return ({time,dt=0,attention=0,level=0,focus=0})=>{
    const amp=sat(level),listener=sat(attention)
    if(amp>.07){
      if(silence>.45){age=0;phrase++}
      silence=0
    }else silence+=dt
    age+=dt
    voice+=(amp-voice)*(1-Math.exp(-dt*(amp>voice?12:3.5)))
    emphasis+=(sat(voice*2.4)-emphasis)*(1-Math.exp(-dt*7))
    const phase=age%2.74,side=dominant*((phrase+Math.floor(age/2.74))%2?1:-1)
    const nod=beat(phase,.04,.38,.89)+.45*beat(phase,.97,1.18,1.56)
    const attentionNod=listener*(1-emphasis)*beat((time+.21*id)%4.1,1.85,2.13,2.55)
    const breathing=sin(time*1.32+id*1.63)
    const chest=joints[1],head=joints[2]
    chest.rotation.y+=focus*.23+emphasis*.054*side*nod+.028*breathing
    chest.rotation.x-=.02+.036*listener+.036*emphasis*nod
    head.rotation.y+=focus*.77-.024*breathing
    head.rotation.x+=.028+.035*listener-.063*attentionNod+emphasis*(.031-.096*nod)
    head.rotation.z+=.025*breathing*(1-listener)+.035*side*emphasis*nod
    for(const limb of sides){
      const {s,arm,elbow,wrist}=limb
      const lead=s===side
      const offer=lead?beat(phase,.03,.52,1.58):.81*beat(phase,1.13,1.68,2.70)
      // Meet the cash with the right palm, then present the parcel with the left.
      const exchange=keeper?.exchange??0
      const extend=s>0?beat(exchange,.03,.62,1.05):beat(exchange,.43,.99,1.66)
      const accent=Math.max(extend,emphasis*offer)
      const turn=Math.max(extend,emphasis*(lead?beat(phase,.18,.65,1.56):beat(phase,1.26,1.84,2.68)))
      const settle=.5+.5*cos(time*.72+id+s*1.35)
      const stagger=dominant===s?1:0
      const x=s*((.172+.049*settle)*w+.054*accent-.043*listener*stagger)
      const y=1.143/scale+.022*stagger+.011*settle+.021*listener+.153*accent+.041*voice*offer
      const z=-.342-.038*stagger-.022*settle-.091*accent
      const upper=joints[arm],forearm=joints[elbow]
      upper.position.y+=.014*accent
      reach(upper,forearm,joints[wrist],s,x,y,z,1,.08+.13*accent)
      hand(upper,forearm,joints[wrist],s,1.36+.47*turn,.431+.224*settle-.194*accent,.83-1.73*turn,1)
      openPalm(joints,limb,1,.209+.063*settle-.16*turn)
    }
  }
}

// The left or right hand leads each phrase. Actions run from anticipation
// through a hold to rest. Idle wrists stay at the sides between phrases.
// A person carrying an umbrella always has the opposite hand free.
export function socialGesture(joints,sides,look,reach,state){
  const {time,gesture='talk',accent=0,cover=0,reading=0,pace=0,attention=0,focus=0}=state
  const {id,w}=look
  const elapsed=state.elapsed??(time+.534*id)
  const rhythm=2.78+(id%5)*.173
  const phase=elapsed%rhythm
  const phrase=Math.floor(elapsed/rhythm)
  const dominant=(id%4===1||cover>.5)?-1:1
  const lead=cover>.5||phrase%3!==1?dominant:-dominant
  const calm=gesture==='shop'
  const wave=gesture==='greet'?beat(elapsed,.02,.48,1.52):0
  const directions=gesture==='point'?beat(elapsed,.03,.63,2.35):0
  const recoil=gesture==='upset'?beat(elapsed,.04,.31,1.87):0
  const delight=gesture==='happy'?beat(elapsed,.05,.53,1.68):0
  const curious=gesture==='ask'?beat(elapsed,.04,.52,2.07):0
  const activity=sat(accent)*(1-.81*pace)
  const nod=beat(phase,.12,.4,.86)+.45*beat(phase,.93,1.14,1.62)
  const emphasis=beat(phase,.05,.56,1.63)+.36*beat(phase,1.68,1.99,2.58)
  const nodWeight=activity*nod
  const chest=joints[1],head=joints[2]
  const cadence=sin(time*1.28+.76*id)
  // A genuine smile lifts the cheek and lower lid. Follow the syllables
  // through the mouth corners without taking over the lip closure.
  const smile=delight+.55*wave
  if(smile>0)for(let i=0;i<2;i++){
    const lip=joints[look.corners[i]],cheek=joints[look.cheeks[i]]
    lip.position.x+=smile*(i?1:-1)*.003
    lip.position.y+=smile*(i?.0042:.0037)
    cheek.position.y+=smile*.0029
    joints[look.lowerLids[i]].rotation.x+=smile*.056
    joints[look.brows[i]].position.y+=smile*(i?.0007:.0015)
  }
  const browse=calm?attention*beat(phase,.25,1.23,2.44):0
  head.rotation.y+=focus*.31-.17*directions*lead+.069*recoil*sin(elapsed*12.1)
  head.rotation.x+=.041*curious-.054*delight-.061*nodWeight+.035*recoil-.06*wave-.21*browse
  head.rotation.z+=lead*(.054*curious+.042*activity*emphasis)+.022*attention*cadence
  chest.rotation.x+=.063*recoil-.024*attention-.032*nodWeight-.041*delight-.058*browse
  chest.rotation.y+=focus*.18+lead*(.089*activity*emphasis-.137*directions-.076*wave)
  chest.rotation.z+=.024*activity*cadence
  for(const limb of sides){
    const {s,arm,elbow,wrist}=limb
    const free=(1-reading)*(s>0?1-cover:1)
    const primary=lead===s
    const response=primary?emphasis:.48*beat(phase,.64,.97,1.95)
    const lift=activity*response
    const hello=primary?wave:0,point=primary?directions:0
    const inspect=primary?browse:0
    const base=free*sat(.184*attention+lift*(calm?.86:1.11)+.53*inspect)
    const weight=Math.max(base,free*Math.max(hello,point,recoil*.8,curious*.85,delight*.77))
    if(weight<.001)continue
    const spread=.145*hello+.117*point+.087*curious+.058*recoil
    const x=s*(w*(.153+.047*cadence*s)+spread+.071*lift)
    const y=.997+.198*lift+.329*hello+.112*point+.103*recoil+.029*delight
    const z=-.272-.09*lift-.201*point+.048*hello-.044*curious-.149*inspect
    const upper=joints[arm],forearm=joints[elbow],palm=joints[wrist]
    upper.position.y+=.016*lift+.022*curious+.014*hello
    reach(upper,forearm,palm,s,x,y,z,weight,.116+.29*point+.34*recoil)
    const pitch=1.28+.364*lift+.31*point+1.393*hello+.689*recoil
    const inward=.334-.706*point-.404*hello+.4*hello*sin(elapsed*13.5)+.273*delight
    const turn=-.59*lift-.48*curious+.47*point+1.82*hello+1.42*recoil
    hand(upper,forearm,palm,s,pitch,inward,turn,weight)
    openPalm(joints,limb,weight,.18-.12*hello-.092*curious-.126*recoil+.938*point+.396*inspect)
    if(point||inspect)extendIndex(joints,limb,free*Math.max(point,.8*inspect))
  }
}
