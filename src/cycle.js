import * as T from 'three'
import {cycleRental,cycleDocks,cycleSlots,avoidRack} from './cycle-rental.js'
import {automobile} from './traffic.js'
import {createVehicle} from './vehicles.js'
import {drawQr} from './qr-scan.js'

const signPlate=new T.PlaneGeometry(3.08,.567)
const qrPlate=new T.PlaneGeometry(.226,.2825)
function attachCode(obj,bike){
  // Print the fleet number outside the QR quiet zone, in the same texture
  // so that a one-way return cannot separate a bike from its identifier.
  const canvas=document.createElement('canvas')
  canvas.width=256;canvas.height=320
  const ctx=canvas.getContext('2d')
  drawQr(ctx,bike.payload,0,0,256)
  ctx.fillStyle='#ffda62';ctx.fillRect(0,256,256,64)
  ctx.textAlign='center';ctx.fillStyle='#043f36';ctx.font='900 58px "DM Sans", sans-serif'
  ctx.fillText(bike.number,128,308)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace;map.magFilter=T.NearestFilter;map.anisotropy=4
  const material=new T.MeshBasicMaterial({map,toneMapped:false})
  const plate=new T.Mesh(qrPlate,material)
  plate.name='Cycle QR · '+bike.number
  plate.position.set(0,.916,.807)
  obj.userData.qr=bike.payload
  obj.userData.releaseCode=()=>{
    plate.removeFromParent()
    material.map.dispose()
    material.dispose()
  }
  obj.add(plate)
}
function stationBoard(){
  const canvas=document.createElement('canvas')
  canvas.width=1296;canvas.height=240
  const ctx=canvas.getContext('2d')
  const texture=new T.CanvasTexture(canvas)
  texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4
  const sign=new T.Mesh(signPlate,new T.MeshBasicMaterial({map:texture,toneMapped:false}))
  sign.position.set(0,1.767,-.79)
  sign.userData.draw=dock=>{
    const ivory='#fcf6dd',gold='#ffda62',dark='#043f36'
    ctx.fillStyle=dark;ctx.fillRect(0,0,1296,240)
    ctx.fillStyle='#095849';ctx.fillRect(0,0,469,240)
    ctx.fillStyle=gold;ctx.fillRect(0,226,1296,14)
    ctx.lineWidth=10;ctx.strokeStyle=ivory;ctx.lineJoin='round'
    for(const x of [79,217]){
      ctx.beginPath();ctx.arc(x,139,47,0,2*Math.PI);ctx.stroke()
    }
    ctx.beginPath();ctx.moveTo(79,139);ctx.lineTo(142,139)
    ctx.lineTo(197,85);ctx.lineTo(118,85);ctx.lineTo(79,139)
    ctx.moveTo(142,139);ctx.lineTo(108,57)
    ctx.moveTo(92,57);ctx.lineTo(129,57)
    ctx.moveTo(217,139);ctx.lineTo(185,53);ctx.lineTo(216,53);ctx.stroke()
    ctx.fillStyle=gold;ctx.font='900 78px "Noto Sans Bengali", sans-serif'
    ctx.fillText('চাকা',287,121,146)
    ctx.font='700 41px "DM Sans",sans-serif';ctx.fillStyle=ivory;ctx.fillText('CHAKA',291,179,143)
    ctx.font='700 63px "DM Sans",sans-serif';ctx.fillText(dock.name,514,96,588)
    ctx.fillStyle=gold;ctx.font='700 42px "DM Sans","Noto Sans Bengali",sans-serif'
    ctx.fillText('QR  /  ৳20 RIDE     +     ৳10 BACK',514,177,742)
    ctx.fillStyle=gold;ctx.fillRect(1134,34,124,77)
    ctx.fillStyle=dark;ctx.font='700 58px "DM Sans",sans-serif'
    ctx.fillText(String(dock.id).padStart(2,'0'),1159,94)
    texture.needsUpdate=true
  }
  return sign
}
function stationFrame(){
  // Every post, rubber wheel stop, lane stripe and lock in one draw call.
  const parts=[],green=0x0c5041,ivory=0xfff8d9,steel=0x394447,amber=0xf1b837
  const box=(x,y,z,w,h,d,col)=>parts.push({x,y,z,w,h,d,col})
  box(0,.018,0,3.12,.036,1.87,steel)
  box(0,.039,0,3.033,.012,1.84,0x255852)
  box(0,.047,.873,3.035,.006,.048,amber)
  for(const s of [-1,1]){
    box(s*1.457,1,-.838,.084,2,.08,green)
    box(s*1.457,.135,-.838,.17,.269,.17,steel)
    for(const y of [.325,.469,1.218])box(s*1.457,y,-.838,.09,.054,.09,ivory)
  }
  box(0,1.766,-.848,3.128,.621,.102,green)
  box(0,2.093,-.805,3.18,.044,.225,steel)
  box(0,2.068,-.724,3.065,.011,.035,ivory)
  for(let i=0;i<cycleSlots.length;i++){
    const x=cycleSlots[i]
    box(x,.048,0,.492,.006,1.428,0x1e3534)
    for(const side of [-1,1]){
      box(x+.48*side,.049,0,.023,.007,1.785,ivory)
      box(x+.058*side,.105,-.592,.043,.113,.576,steel)
      box(x+.058*side,.239,-.735,.043,.355,.18,steel)
      box(x+.058*side,.413,-.735,.049,.041,.182,amber)
    }
    box(x-.324,.321,-.092,.156,.56,.14,green)
    box(x-.324,.599,-.092,.159,.045,.142,steel)
    box(x-.324,.546,-.016,.097,.033,.018,0x63e5aa)
  }
  const structure=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.68}),parts.length)
  const m=new T.Matrix4(),color=new T.Color()
  parts.forEach(({x,y,z,w,h,d,col},i)=>{
    structure.setMatrixAt(i,m.makeScale(w,h,d).setPosition(x,y,z))
    structure.setColorAt(i,color.setHex(col))
  })
  structure.castShadow=structure.receiveShadow=true
  return structure
}
function displayRack(scene){
  // Neighbourhoods are hundreds of metres apart. Only build one 3D rack
  // and three codes, and move that rig as the nearest district changes.
  const group=new T.Group(),board=stationBoard(),slots=[]
  group.add(stationFrame(),board)
  group.visible=false
  scene.add(group)
  let current
  return dock=>{
    group.visible=!!dock
    if(!dock)return
    if(current!==dock){
      group.position.set(dock.x,.132,dock.z)
      group.rotation.y=dock.yaw
      board.userData.draw(dock)
      group.name='Chaka · '+dock.name
      current=dock
    }
    for(let i=0;i<cycleSlots.length;i++){
      const bike=dock.bikes[i],old=slots[i]
      if(old?.userData.qr===bike?.payload)continue
      if(old){
        old.userData.releaseCode()
        old.removeFromParent()
        slots[i]=null
      }
      if(!bike)continue
      const model=slots[i]=createVehicle('cycle',bike.paint,true)
      attachCode(model,bike)
      model.position.set(cycleSlots[i],.052,0)
      group.add(model)
    }
  }
}

export function createCycles(g,scene){
  const docks=cycleDocks(g.city,g.shops.sites)
  const render=displayRack(scene)
  function build(bike,p){
    const car=automobile(scene,'cycle',bike.paint,true,p.x,p.z,p.yaw)
    attachCode(car.obj,bike)
    car.rental=true
    return car
  }
  function release(car){
    car.obj.userData.releaseCode()
    car.obj.userData.disposeCycle()
    car.rig.removeFromParent()
    car.rig.children[1].geometry.dispose()
  }
  const api=cycleRental(g,docks,build,release)
  const reset=api.reset
  let active
  api.avoid=(point,path)=>avoidRack(active,point,path)
  api.reset=()=>{
    api.rental?.obj.userData.releaseCode()
    active=null
    render(null)
    reset()
  }
  api.update=()=>{
    const d=api.nearest()
    active=d&&!g.landmarks.remote&&!g.shops.inside&&(d.x-g.pos.x)**2+(d.z-g.pos.z)**2<76**2?d:null
    render(active)
    if(!api.rental)return
    if(g.lastRide===api.rental)g.lastRide=null
    if(g.body===api.rental){
      const actor=g.playerActors[g.persona].userData
      const rider=api.rental.obj.userData
      rider.dressCycle(g.outfits[g.persona],actor.cut,actor.hair,g.rain)
      rider.ring=g.keys.has('KeyH')
    }
  }
  return api
}
