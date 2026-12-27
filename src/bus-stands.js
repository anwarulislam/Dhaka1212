import * as T from 'three'
import {Batch} from './streetlife-geometry.js'
const colors={raida:'#176247',balaka:'#af3123',victor:'#27457c',bihanga:'#684082',brtc:'#b12924'}
// Keep direction-specific bays on opposite pavements. Two services that
// use the same pole share the printed plate and the boarding menu.
export function groupBays(net){
  const poles=[]
  for(const run of net.runs)for(const stop of run.stops){
    const {x,z}=stop.kerb
    let pole=poles.find(p=>Math.hypot(x-p.x,z-p.z)<14&&Math.cos(p.yaw-stop.yaw)>.76)
    if(!pole){
      pole={x:x+stop.dx*stop.poleLead,z:z+stop.dz*stop.poleLead,yaw:stop.yaw,stop,calls:[]}
      poles.push(pole)
    }
    if(stop!==run.stops.at(-1))pole.calls.push({run,stop})
  }
  return poles
}
function sign(pole){
  const canvas=document.createElement('canvas')
  canvas.width=640;canvas.height=416
  const c=canvas.getContext('2d')
  c.fillStyle='#eae3c6';c.fillRect(0,0,640,416)
  c.fillStyle='#133c44';c.fillRect(9,9,622,130)
  function line(str,x,y,size,width,color){
    c.font='bold '+size+'px "Noto Sans Bengali Variable",sans-serif'
    c.fillStyle=color;c.fillText(str,x,y,width)
  }
  line('বাস',29,78,53,110,'#ffda75');line('STOP',28,120,34,112,'#fce4af')
  line(pole.stop.bn,165,78,63,448,'#fff3de')
  line(pole.stop.name,166,121,37,445,'#cdf2e5')
  const list=pole.calls.slice(0,4)
  if(!list.length)line('শেষ স্টপ · Terminus',30,294,52,570,'#143437')
  list.forEach(({run},i)=>{
    const b=run.board
    const y=149+i*65
    c.fillStyle=colors[b.id];c.fillRect(12,y,237,58)
    line(b.bn,23,y+44,41,212,'white')
    line('→  '+b.toBn,258,y+43,41,354,'#12272b')
  })
  const texture=new T.CanvasTexture(canvas)
  texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4
  return texture
}
export function createBusStands(g,scene,open){
  const poles=groupBays(g.city.busNetwork)
  const b=new Batch()
  b.box(0,1.41,0,.064,2.82,.064,0x858d83)
  for(let i=0;i<7;i++)b.box(0,.28+.22*i,0,.078,.206,.079,i%2?0x26332e:0xddaa46)
  b.box(0,.13,0,.28,.26,.28,0x918479)
  b.box(0,2.49,0,1.42,.944,.067,0x305357)
  const post=b.geometry(),steel=new T.MeshStandardMaterial({vertexColors:true,roughness:.64})
  const plate=new T.PlaneGeometry(1.382,.898)
  let last,visible=[]
  function update(){
    if(last&&Math.hypot(last.x-g.pos.x,last.z-g.pos.z)<12)return
    last={x:g.pos.x,z:g.pos.z}
    const next=poles.filter(p=>Math.hypot(p.x-g.pos.x,p.z-g.pos.z)<108)
    for(const p of visible)if(!next.includes(p)){
      p.obj.removeFromParent();p.ink.map.dispose();p.ink.dispose();p.ink=p.obj=null
    }
    for(const p of next)if(!p.obj){
      p.obj=new T.Mesh(post,steel);p.obj.castShadow=true
      p.obj.position.set(p.x,.13,p.z)
      p.obj.rotation.y=p.yaw+Math.PI*.25
      p.ink=new T.MeshBasicMaterial({map:sign(p)})
      for(const side of [-1,1]){
        const face=new T.Mesh(plate,p.ink)
        face.position.set(0,2.49,side*.036)
        if(side<0)face.rotation.y=Math.PI
        p.obj.add(face)
      }
      scene.add(p.obj)
    }
    visible=next
  }
  function nearby(){
    if(g.type!=='foot'||g.pos.y>.5||g.heat||g.outings.busy||g.alap.busy||g.delivery||g.seat)return
    return visible.find(p=>p.calls.length&&Math.hypot(p.x-g.pos.x,p.z-g.pos.z)<3.9)
  }
  function prompt(){
    const p=nearby()
    return p?['E',p.stop.name+' · Board a bus']:null
  }
  function interact(){
    const p=nearby()
    if(p){open('phone');g.alap.atStop(p)}
  }
  // The page of the phone that calls a rickshaw, a CNG or a bike to the kerb.
  function hail(){open('phone');g.alap.rides?.()}
  return {update,prompt,interact,hail}
}
