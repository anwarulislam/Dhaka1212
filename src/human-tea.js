import {Mesh,MeshStandardMaterial,Vector3,Quaternion,Euler} from 'three'
import {Batch} from './streetlife-geometry.js'
import {mix,sin,cos,smooth,PI,sat} from './human-geometry.js'
import {seatFeet} from './locomotion.js'
import {speak} from './human-expression.js'
import {glassSample} from './actor-capture.js'

// Cut facets, a thick glass base, a rolled lip and a ring of foam. The
// liquid and the glints are opaque to avoid sorting against the fingers.
let shared
function tumbler(){
  if(!shared){
    const b=new Batch()
    const rings=[
      [-.048,.021,0x73908b],[-.047,.025,0xceece9],[-.04,.025,0x758887],
      [-.036,.025,0x9d6331],[.022,.03,0xc57c3c],[.026,.03,0xffce81],
      [.027,.03,0x855f47],[.037,.031,0xacc0ac],[.04,.031,0xfdf6de],
      [.04,.028,0xf3f5ed],[.028,.027,0x775a3c],[.026,.027,0xf5c075],
      [.025,.024,0xeeb065],[.025,0,0xbf702e]
    ]
    const point=([y,r],i)=>[r*sin(i*PI/8),y,r*cos(i*PI/8)]
    for(let i=0;i<16;i++)for(let k=1;k<rings.length;k++){
      const a=rings[k-1],c=rings[k]
      b.quad(point(a,i),point(a,i+1),point(c,i+1),point(c,i),c[2])
    }
    for(let i=0;i<16;i+=2)b.tube(point([-.037,.025],i),point([.021,.03],i),.0008,0xe7c283,4)
    shared=new Mesh(b.geometry(),new MeshStandardMaterial({vertexColors:true,roughness:.21,metalness:.13}))
    shared.name='cha'
  }
  return shared.clone()
}

const rim=new Vector3(),target=new Vector3(),offset=new Vector3()
const orientation=new Quaternion(),inverse=new Quaternion(),handRotation=new Quaternion()
const angle=new Euler()
export function teaBreak(joints,sides,look,reach){
  let cup
  const [left,right]=sides
  const hand=joints[right.wrist]
  const hips=joints[0],chest=joints[1],head=joints[2]
  const grip=new Vector3(-.048,-.058,-.004)
  function sit(seconds,speech=0){
    if(!cup){
      cup=tumbler()
      cup.position.copy(grip)
      hand.add(cup)
    }
    cup.visible=true
    const t=seconds%8
    const lift=smooth(.49,1.86,t)*smooth(4.04,2.81,t)
    const drink=smooth(1.83,2.23,t)*smooth(2.82,2.58,t)
    const sip=glassSample(sat((t-.49)/3.55))
    const beat=sin(seconds*3.18+look.id)
    const say=sat(speech)*(1-smooth(.57,.98,lift))
    hips.position.set(0,.45/look.scale+.105,.01)
    hips.rotation.set(0,0,0)
    seatFeet(joints,sides,look)
    chest.rotation.set(-.144-.018*beat-.093*lift,-.06+.084*lift,.028*cos(seconds*1.32))
    head.rotation.set(.135-.089*lift+.073*drink-.096*sip.pitch*lift-.086*say*beat,
      (.116*sin(seconds*1.86)+.052)*(1-lift),-.027+.026*beat)
    for(const index of look.gaze)joints[index].rotation.x-=.18*lift*(1-drink)
    speak(joints,look,say,seconds)
    // Support hand rests above the knee, then opens out to emphasise words.
    const gesture=say*(.55+.45*beat)
    reach(joints[left.arm],joints[left.elbow],joints[left.wrist],-1,
      -.16*look.w-.117*gesture,1.014+.19*gesture,-.238-.118*gesture,1,.03)
    joints[left.wrist].rotation.set(.49+.19*gesture,-.58-.57*gesture,.08)
    // Pin the near edge of the glass to the lip in chest space. Invert
    // the forearm after solving the elbow, keeping the glass upright on
    // the way up. No scene matrix reads, including during vehicle exits.
    orientation.setFromEuler(angle.set(.025+.36*drink+.12*sip.raise*lift,0,0))
    rim.set(0,look.woman?.029:.026,look.woman?-.098:-.103)
      .applyQuaternion(head.quaternion).add(head.position)
    rim.sub(offset.set(0,.04,.031).applyQuaternion(orientation))
    target.set(mix(.127,rim.x,lift),mix(.157+.012*beat,rim.y,lift),
      mix(-.338,rim.z,lift)-.087*sin(PI*lift))
    handRotation.setFromEuler(angle.set(1.374+.32*lift,.29+.49*lift,0,'YXZ'))
    target.sub(offset.copy(grip).applyQuaternion(handRotation))
    reach(joints[right.arm],joints[right.elbow],hand,1,target.x,target.y+1,target.z,1,.12+.17*lift)
    inverse.copy(joints[right.arm].quaternion).multiply(joints[right.elbow].quaternion).invert()
    hand.quaternion.copy(inverse).multiply(handRotation)
    cup.quaternion.copy(handRotation).invert().multiply(orientation)
    joints[right.thumb].rotation.x=-.69
    joints[right.knuckle].rotation.z=-1.06
    joints[right.tips].rotation.z=-1.13
  }
  return {sit,hide(){if(cup)cup.visible=false}}
}
