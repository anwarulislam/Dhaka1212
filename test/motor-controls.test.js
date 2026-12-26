import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {motorCamera,motorToggle,motorImpact} from '../src/motor-controls.js'
import {createVehicle} from '../src/vehicles.js'
import {suspension,drive} from '../src/handling.js'

const context=new Proxy({},{get:(ctx,key)=>ctx[key]??(()=>context)})
test.before(()=>{globalThis.document={createElement:()=>({getContext:()=>context})}})
test.after(()=>{delete globalThis.document})
const cam=new T.PerspectiveCamera(59,16/9,.085,490)
function car(type='sedan'){
  const obj=createVehicle(type,0xb32138,true),rig=new T.Group()
  rig.add(obj)
  return {type,rig,obj,l:4.55,max:32,...obj.userData.motor}
}

test('panels release from the shared body, auto latch at speed and preserve the traffic model',()=>{
  const a=car(),b=car()
  assert.equal(a.chassis.geometry,b.chassis.geometry)
  assert.match(motorToggle(a,'doors',4),/Stop/)
  for(const id of ['doors','boot','bonnet','windows'])assert.match(motorToggle(a,id),/open|down/)
  motorCamera(a,cam,{active:false})
  assert.ok(a.sprung.getObjectByName('left').rotation.y<-.9)
  assert.ok(a.sprung.getObjectByName('boot').rotation.x< -1.2)
  assert.ok(a.sprung.getObjectByName('bonnet').rotation.x>1)
  assert.equal(a.sprung.getObjectByName('rightGlass').visible,false)
  assert.equal(b.sprung.getObjectByName('left'),undefined)
  assert.equal(b.chassis.visible,true)
  motorToggle(a,'windows')
  motorCamera(a,cam,{active:false,speed:5})
  assert.equal(a.chassis.visible,true)
  assert.equal(a.sprung.getObjectByName('left'),undefined)
  assert.match(motorToggle(a,'lights'),/on/)
  assert.match(motorToggle(a,'lights'),/off/)
  assert.equal(a.lamps.visible,false)
  assert.equal(b.lamps.visible,true)
})
test('seated view steers and tracks the car; a collision and repair do not alter another vehicle',()=>{
  const a=car(),b=car()
  a.rig.position.set(3,0,8)
  a.rig.rotation.y=Math.PI*.5
  motorCamera(a,cam,{active:true,motion:{steer:.5}})
  assert.ok(Math.abs(cam.position.z-(8-.388))<.001)
  assert.ok(a.sprung.getObjectByName('wheel').quaternion.z>.3)
  const before=cam.position.clone()
  motorCamera(a,cam,{active:true,passenger:true})
  assert.ok(cam.position.distanceTo(before)>.7)
  a.damage=.67;motorImpact(a,18)
  assert.notEqual(a.chassis.geometry,b.chassis.geometry)
  assert.ok(a.sprung.getObjectByName('Laminated glass fractures'))
  a.damage=0;motorCamera(a,cam,{active:false})
  assert.equal(a.chassis.geometry,b.chassis.geometry)
  assert.equal(a.sprung.getObjectByName('Laminated glass fractures'),undefined)
  assert.equal(a.sprung.getObjectByName('Instrument cluster').parent.visible,false)
})
test('wheelies need throttle, unload the front, land on braking and save distance',()=>{
  const s=suspension(),body={type:'bike',max:33}
  const tick=(inputs={})=>drive(s,body,14,{throttle:1,turn:0,stunt:true,...inputs},1/60)
  tick({throttle:0})
  assert.equal(s.wheelie,0)
  for(let i=0;i<120;i++)tick()
  assert.ok(s.wheelie>.95&&s.wheelieDistance>24)
  const d=s.bestWheelie
  for(let i=0;i<60;i++)tick({brake:true})
  assert.ok(s.wheelie<.01)
  assert.equal(s.wheelieDistance,0)
  assert.ok(s.bestWheelie>=d&&Number.isFinite(s.heave))
})

test('a hire adds the selected passenger while keeping the driver visible from both seats',()=>{
  for(const type of ['sedan','bike','cng','rickshaw']){
    const a=car(type)
    a.obj.userData.setPersona(1)
    motorCamera(a,cam,{active:false,passenger:true})
    const hero=a.sprung.getObjectByName('Passenger nila')
    assert.ok(hero?.visible,type)
    assert.ok(hero.children[0].isSkinnedMesh)
    if(type==='bike'){
      assert.ok(hero.getObjectByName('Pillion helmet'))
      assert.ok(hero.children[0].geometry.drawRange.count>0)
    }
    a.obj.userData.animate(4,3)
    motorCamera(a,cam,{active:true,passenger:true})
    assert.equal(hero.visible,false)
    if(type==='rickshaw'||type==='cng')assert.ok(a.sprung.children.some(c=>c!==hero&&c.visible&&c.children[0]?.isSkinnedMesh))
    else assert.ok(a.sprung.children.some(c=>c.visible&&c.isMesh&&c!==a.chassis&&c!==a.lamps&&c!==a.stop&&!c.name))
    motorCamera(a,cam,{active:false,passenger:true})
    assert.equal(hero.visible,true)
    a.obj.userData.setPersona(2)
    assert.ok(a.sprung.getObjectByName('Passenger babu')?.visible)
    assert.equal(hero.parent,null)
    motorCamera(a,cam,{active:false})
    assert.equal(a.sprung.getObjectByName('Passenger babu').visible,false)
  }
})
