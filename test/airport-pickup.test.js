import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Vector3} from 'three'
import {createVehicle} from '../src/vehicles.js'
import {createWalker} from '../src/streetlife-people.js'
import {createPara} from '../src/para-world.js'
import {newLedger} from '../src/para-life.js'

// Use real seats, skeletons and suspension groups, with a short test route.
const context=new Proxy({},{get:()=>()=>context})
test.before(()=>{globalThis.document={createElement:()=>({getContext:()=>context})}})
test.after(()=>{delete globalThis.document})
function pickup(type){
  const scene=new Scene(),obj=createVehicle(type,0x126532,true)
  obj.userData.setRider(true)
  obj.userData.setPersona(0,createWalker(0))
  scene.add(obj)
  const marks=[],road={x:0,z:0},finish={x:110,z:140}
  const g={type,body:{type,obj},time:2,pos:new Vector3(),speed:0,traffic:{patrol:{}},outings:{},
    ledger:newLedger(),cash:0,rep:0,cityLife:{complete:id=>marks.push(id)},
    landmarks:{byId:new Map([['terminal-3',{road}],['banani',{road:finish,name:'Banani'}]])},
    city:{district:()=>'Banani'},clock:{ordinal:20745,minute:870,hour:14},
    saveWallet(){},banner(){},alert(){},post(){}}
  const api=createPara(g,scene)
  const passenger=()=>obj.getObjectByName('Airport traveller')
  return {api,g,scene,marks,passenger}
}
for(const type of ['sedan','cng'])test('airport traveller boards the '+type+', stays with the car and leaves once at drop-off',()=>{
  const {api,g,scene,marks,passenger}=pickup(type),car=g.body
  assert.equal(api.shift('pickup'),undefined)
  api.update(.1)
  const waiting=scene.getObjectByName('held-luggage')
  assert.ok(waiting.visible)
  const walker=scene.children.find(child=>child!==car.obj)
  assert.equal(walker.visible,true)
  assert.equal(passenger(),undefined)
  g.speed=4;api.interact()
  assert.equal(passenger(),undefined)
  g.speed=0;api.interact()
  assert.equal(walker.visible,false)
  const p=passenger()
  assert.equal(p.parent,car.obj.userData.motor.sprung)
  assert.equal(p.children[0].geometry,walker.children[0].geometry)
  const seat=actor=>actor.getObjectByName('pelvis').getWorldPosition(new Vector3())
  const driver=car.obj.getObjectByName('Driver rafi')
  assert.ok(seat(driver).distanceTo(seat(p))>.65)
  const head=p.getObjectByName('head'),start=head.quaternion.clone()
  g.time+=1;g.speed=12;api.update(.1)
  assert.ok(head.quaternion.angleTo(start)>.001)
  g.body={};g.type='foot';g.speed=0
  g.pos.set(110,0,140)
  api.interact()
  assert.equal(passenger(),p)
  g.body=car;g.type=type
  api.interact()
  assert.equal(passenger(),undefined)
  assert.equal(p.parent,null)
  assert.equal(walker.visible,false)
  assert.deepEqual(marks,['pickup'])
  assert.ok(g.cash>0)
  assert.equal(g.ledger.fares,1)
  assert.equal(api.busy,false)
})
test('pickup reserves the guest seat and cleanup works for cancellation, reset and pursuit',()=>{
  const {api,g,marks,passenger}=pickup('sedan')
  g.friend={lift:{offered:true}}
  assert.match(api.shift('pickup'),/lift/)
  const lift=g.friend;g.friend=null;g.arrivals={aboard:true};assert.match(api.shift('pickup'),/guest home/);g.arrivals=null;g.friend=lift
  assert.equal(api.busy,false)
  g.friend.lift.offered=false
  for(const stop of [api.stopRide,api.reset,()=>{g.heat=1;api.update(.1)}]){
    api.shift('pickup');api.interact()
    const seat=passenger()
    assert.ok(seat)
    stop()
    assert.equal(seat.parent,null)
    assert.equal(api.busy,false)
  }
  assert.equal(g.cash,0)
  assert.deepEqual(marks,[])
})
