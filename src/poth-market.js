import * as T from 'three'
import {Batch} from './streetlife-geometry.js'

// A roll-up shutter has constant slat spacing. Clip it under the fascia by
// shortening the top of the mesh and its UV span, keeping the lock at bottom.
const pane=new T.PlaneGeometry(1,1)
let shutter,closedSign
function painted(w,h,draw){
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  draw(c.getContext('2d'))
  const map=new T.CanvasTexture(c)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  return map
}
function slats(){
  return painted(1024,640,c=>{
    const paint=c.createLinearGradient(0,0,0,20)
    for(const [x,t] of [[0,'#202b30'],[.12,'#4a565b'],[.26,'#848d8b'],[.4,'#647673'],[.83,'#435357'],[1,'#2b373a']])paint.addColorStop(x,t)
    c.fillStyle=paint
    for(let i=0;i<32;i++){c.save();c.translate(0,i*20);c.fillRect(0,0,1024,20);c.restore()}
    const shade=c.createLinearGradient(0,0,1024,0)
    for(const [x,t] of [[0,'#161215c2'],[.18,'#31292233'],[.37,'#f7cf8018'],[.82,'#f4dbb205'],[1,'#161215c2']])shade.addColorStop(x,t)
    c.fillStyle=shade;c.fillRect(0,0,1024,640)
    for(let i=0;i<500;i++){
      c.fillStyle=i%2?'#cba75e36':'#cb8a422e'
      c.fillRect((i*127)%1024,(i*301)%630,1+i%4,1+i%11)
    }
    c.fillStyle='#344142';c.fillRect(0,617,1024,23)
    for(const x of [150,870]){
      c.fillStyle='#1c2020';c.fillRect(x-39,582,78,30)
      c.fillStyle='#aaa397';c.fillRect(x-39,582,78,8)
    }
    c.fillStyle='#37261c';c.fillRect(486,595,52,45)
    c.fillStyle='#a17b34';c.fillRect(497,604,30,33)
    c.fillStyle='#f8d592';c.fillRect(497,604,30,5)
  })
}
function sign(){
  return painted(512,208,c=>{
    c.fillStyle='#9c2c1c';c.fillRect(0,0,512,208)
    c.strokeStyle='#fce6b2';c.lineWidth=5;c.strokeRect(7,7,498,194)
    c.font='bold 98px "Noto Sans Bengali", sans-serif'
    c.textAlign='center';c.fillStyle='#fce6b2';c.fillText('বন্ধ',256,111)
    c.font='700 54px "Barlow Condensed", sans-serif';c.fillText('CLOSED',256,183)
  })
}
export function roller(front){
  const sides=front.children.filter(m=>Math.abs(m.position.z-1.86)<.002&&m.isMesh&&m.geometry.type==='PlaneGeometry')
  let roller,label,fraction
  return (closed,dt,moved)=>{
    if(fraction==null||moved)fraction=closed?1:0
    fraction=T.MathUtils.clamp(fraction+(closed?dt:-dt)*.83,0,1)
    for(const m of sides)m.visible=!closed
    if(!fraction){if(roller)roller.visible=false;return}
    if(!roller){
      shutter??=new T.MeshStandardMaterial({map:slats(),roughness:.54,metalness:.28})
      closedSign??=new T.MeshBasicMaterial({map:sign(),toneMapped:false})
      roller=new T.Mesh(pane.clone(),shutter);roller.name='Closing shutter';front.add(roller)
      label=new T.Mesh(pane,closedSign)
      label.rotation.z=-.052
      roller.add(label)
    }
    roller.visible=true
    roller.scale.set(4.38,2.72*fraction,1)
    roller.position.set(0,2.8-1.36*fraction,1.296)
    const uv=roller.geometry.attributes.uv
    if(uv.getY(0)!==fraction){uv.setY(0,fraction);uv.setY(1,fraction);uv.needsUpdate=true}
    label.visible=fraction>.66
    label.scale.set(.293,.195/fraction,1)
    label.position.set(.004,.47/fraction-.5,.013)
  }
}

let prop
const inverse=new T.Quaternion()
export function shopping(w,active){
  if(!active){if(w.bag)w.bag.visible=false;return}
  if(!prop){
    const b=new Batch()
    b.box(0,-.197,0,.117,.237,.277,0xbd664b)
    for(const s of [-1,1]){
      for(let i=-2;i<=2;i++)b.box(.059*s,-.211,.052*i,.002,.189,.011,0xf9d489)
      b.box(.059*s,-.15,0,.003,.034,.277,0x4d6656)
      b.tube([0,0,0],[.04*s,-.094,.069*s],.0051,0xe7c0a2)
    }
    prop=new T.Mesh(b.geometry(),new T.MeshStandardMaterial({vertexColors:true,roughness:.85}))
    prop.name='Pavement shopping bag';prop.layers.set(1)
  }
  if(!w.bag){
    w.hand=w.body.getObjectByName('rightHand')
    w.bag=prop.clone()
    w.bag.position.set(.026,-.066,-.01)
    w.hand.add(w.bag)
  }
  w.bag.visible=true
  w.hand.getWorldQuaternion(inverse).invert()
  w.bag.quaternion.copy(inverse).multiply(w.body.quaternion)
  w.bag.rotation.x+=.18*Math.sin(w.body.userData.motion.stride)
}
