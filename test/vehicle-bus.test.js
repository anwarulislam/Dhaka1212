import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {createVehicle} from '../src/vehicles.js'
import {boardText} from '../src/vehicle-bus-art.js'
import {busBoard,lines} from '../src/dhaka-lines.js'
import {motorCamera,motorToggle,motorImpact} from '../src/motor-controls.js'
import {suspension,drive} from '../src/handling.js'

const ctx=new Proxy({},{get:(_,k)=>k==='getContext'?()=>ctx:()=>ctx})
test.before(()=>{globalThis.document={createElement:()=>({getContext:()=>ctx})}})
test.after(()=>{delete globalThis.document})
const panels=obj=>obj.getObjectByName('Bilingual route boards and hand-painted skirt')
const testRig=()=>{
  const obj=createVehicle('bus',0xb32138,true),rig=new T.Group()
  rig.add(obj)
  return {type:'bus',rig,obj,l:9.6,max:18}
}
test('route symbols read in both directions and cache artwork across vehicles and LODs',()=>{
  const a=createVehicle('bus',0x070707,false),b=createVehicle('bus',0xb32138,true)
  const seen=new Set()
  for(const line of lines)for(const direction of [1,-1]){
    const data=busBoard(line,direction)
    const text=boardText(data)
    assert.ok(text.english.startsWith(data.from.toUpperCase())&&text.english.endsWith(data.to.toUpperCase()))
    assert.ok(text.bangla.startsWith(data.fromBn)&&text.bangla.endsWith(data.toBn))
    a.userData.setBusService(data)
    b.userData.setBusService({...data})
    assert.equal(panels(a).material,panels(b).material)
    assert.equal(panels(a).geometry,panels(b).geometry)
    seen.add(panels(a).material)
  }
  assert.equal(seen.size,lines.length*2)
})
test('traffic keeps its active board, passenger motion and boarding pose through detail swaps',async()=>{
  const {automobile}=await import('../src/traffic.js')
  const car=automobile(new T.Scene(),'bus',0,false,0,0,0)
  const d=car.obj.userData
  d.setBusService(busBoard(lines[2],-1))
  d.setBusDoors(true)
  d.detailAt({x:20,z:0})
  const [far,near]=car.obj.children
  assert.equal(near.visible,true)
  assert.equal(panels(near).material,panels(far).material)
  assert.equal(d.busDoors,1)
  const people=near.getObjectByName('32 seats and passengers')
  d.animate(0,0,false)
  const initial=people.morphTargetInfluences.slice()
  d.setBusDoors(false)
  for(let i=1;i<40;i++)d.animate(0,i/60,false)
  assert.equal(d.busDoors,0)
  assert.notDeepEqual(people.morphTargetInfluences,initial)
  d.detailAt({x:41,z:0})
  assert.equal(near.visible,false)
  d.setBusService(busBoard(lines[1],1))
  assert.equal(panels(near).material,panels(far).material)
})
test('bus brake interlock, folded leaves, cockpit, deformation and repair remain local to one instance',()=>{
  const car=testRig(),other=testRig(),d=car.obj.userData,initial=panels(other.obj).geometry
  const cam=new T.PerspectiveCamera()
  assert.match(motorToggle(car,'doors',3),/Stop/)
  assert.match(motorToggle(car,'doors',0),/opening/)
  for(let i=0;i<40;i++)d.animate(0,i/60)
  assert.equal(d.busDoors,1)
  const step=()=>drive(suspension(),car,0,{throttle:1,turn:0},1/60)
  assert.equal(step().speed,0)
  const leaves=car.obj.getObjectByName('Front and rear boarding doors')
  assert.equal(leaves.count,4)
  const matrix=new T.Matrix4()
  leaves.getMatrixAt(0,matrix)
  assert.ok(Math.abs(matrix.elements[12])<1.03)
  d.setEntryDoor(-1,0)
  assert.ok(step().speed>0)
  assert.ok(motorCamera(car,cam,{active:true}))
  assert.ok(car.obj.getObjectByName('wheel'))
  car.damage=.5
  motorImpact(car,16)
  assert.notEqual(panels(car.obj).geometry,initial)
  assert.equal(panels(other.obj).geometry,initial)
  car.damage=0
  motorCamera(car,cam,{active:false})
  assert.equal(panels(car.obj).geometry,initial)
})
test('bike tips onto a grounded bar and fully recovers',()=>{
  const bike=createVehicle('bike',0x114466,true)
  bike.userData.tipBike(-1,1)
  assert.ok(bike.rotation.z>1&&bike.position.y>0)
  bike.userData.tipBike(-1,0)
  assert.equal(bike.rotation.z,0)
  assert.equal(bike.position.y,0)
})
