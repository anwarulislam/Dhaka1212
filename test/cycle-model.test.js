import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {drive,suspension} from '../src/handling.js'
import {createVehicle} from '../src/vehicles.js'
import {cyclist,pedalPoint,gripPoint} from '../src/cycle-rider.js'
import {vehicleTarget} from '../src/takeover.js'
import {motorToggle} from '../src/motor-controls.js'

test('ankles and wrists match oppositely phased cranks and steering grips on all three protagonists',()=>{
  const tmp=new T.Vector3(),goal=new T.Vector3()
  for(const id of [0,1,2]){
    const r=cyclist(id),mesh=r.actor.children[0]
    const inspect=name=>mesh.skeleton.getBoneByName(name).getWorldPosition(tmp)
    for(let j=0;j<24;j++){
      const phase=j*Math.PI/12,steer=.52*Math.sin(phase)
      r.pose(j/24,1/24,phase,steer,.86,0)
      for(const s of [-1,1]){
        const hand=s===-1?'left':'right'
        pedalPoint(goal,s,phase)
        goal.z+=.075;goal.y+=.098
        assert.ok(inspect(hand+'Foot').distanceTo(goal)<.002)
        gripPoint(goal,s,steer)
        goal.y+=.041;goal.z+=.061
        assert.ok(inspect(hand+'Hand').distanceTo(goal)<.002)
        const midZ=(inspect(hand+'Thigh').z+inspect(hand+'Foot').z)*.5
        assert.ok(inspect(hand+'Shin').z<midZ-.12)
        const palm=mesh.skeleton.getBoneByName(hand+'Hand').getWorldQuaternion(new T.Quaternion())
        assert.ok(new T.Vector3(-s,0,0).applyQuaternion(palm).y<-.88)
      }
    }
    r.pose(3,.1,0,0,0,1)
    assert.ok(Math.abs(inspect('leftFoot').y-.083)<.012)
    assert.equal(r.actor.userData.motion.state,'pedal')
    r.dispose()
  }
})
test('human-powered sprinting, braking and freewheeling are unaffected by engine perks or wheelies',()=>{
  function exercise(boost=false,rain=false,tune=false){
    const motion=suspension(),obj={userData:{}},body={type:'cycle',obj,max:8.25,tune}
    let speed=0
    const step=(extra={})=>{
      speed=drive(motion,body,speed,{turn:0,throttle:1,stunt:true,boost,courier:true,rain,...extra},1/60).speed
    }
    for(let i=0;i<380;i++)step()
    assert.ok(obj.userData.pedalling)
    assert.equal(motion.wheelie,0)
    const peak=speed
    for(let i=0;i<18;i++)step({turn:1,throttle:0})
    assert.ok(motion.roll>.1&&motion.roll<=.32)
    assert.equal(obj.userData.pedalling,false)
    assert.ok(speed>0&&speed<peak)
    let stop=0
    while(speed>0&&stop++<180)step({brake:true})
    assert.equal(speed,0)
    assert.equal(obj.userData.pedalling,false)
    for(let i=0;i<100;i++)step({throttle:-1})
    assert.equal(speed,-1.35)
    return {peak,stop}
  }
  const cruise=exercise(),sprint=exercise(true),wet=exercise(true,true)
  assert.ok(sprint.peak>cruise.peak&&sprint.peak<9.5)
  assert.ok(wet.stop>sprint.stop)
  assert.deepEqual(sprint,exercise(true,false,true))
})
test('the mounted model shares dock geometry and preserves rider, freewheel and camera state',async t=>{
  const context=new Proxy({},{get:(obj,key)=>obj[key]??(()=>context)})
  globalThis.document={createElement:()=>({getContext:()=>context})}
  t.after(()=>delete globalThis.document)
  const {automobile}=await import('../src/traffic.js')
  const scene=new T.Scene()
  const car=automobile(scene,'cycle',0x00a477,true,0,0,0)
  const model=car.obj,user=model.userData
  assert.equal(model.getObjectByName('frame').geometry,createVehicle('cycle',0xfeaa20,true).getObjectByName('frame').geometry)
  assert.equal(user.motor,undefined)
  const n=model.getObjectByName('driveSide'),wheel=model.getObjectByName('wheel')
  user.setRider(true)
  user.setPersona(0)
  assert.match(motorToggle(car,'doors'),/Unavailable/)
  assert.match(motorToggle(car,'lights'),/on/)
  user.animate(4,0,false,.51)
  const lamp=model.getObjectByName('Front cycle lamp')
  assert.ok(lamp.visible)
  assert.match(motorToggle(car,'lights'),/off/)
  const origin=n.rotation.x
  user.animate(4,.05,false,.51)
  assert.ok(!lamp.visible)
  const crank=n.rotation.x,spin=wheel.rotation.x
  assert.notEqual(crank,origin)
  user.pedalling=false
  user.animate(3,.1,false,.5)
  assert.equal(crank,n.rotation.x)
  assert.notEqual(spin,wheel.rotation.x)
  const cam=new T.PerspectiveCamera(66,1.45,.04,350)
  const root=()=>model.getObjectByName('pelvis').parent.parent
  user.dressCycle(0x20876c,1,1,true)
  for(const id of [0,1,2]){
    user.setPersona(id)
    user.animate(2,.13+id/60,false,0)
    user.cycleCamera(cam,{active:true})
    assert.ok(root().userData.motion.firstPerson)
    assert.ok(cam.position.y>1.36&&cam.position.y<1.8)
    assert.ok(cam.projectionMatrix.elements.every(Number.isFinite))
    user.cycleCamera(cam,{active:true,rear:true})
    assert.ok(!root().userData.motion.firstPerson)
    assert.ok(cam.position.z>.95)
    user.cycleCamera(cam,{active:false})
  }
  user.setRider(false)
  assert.ok(!root().visible)
  const parked={type:'foot',city:{},pos:{x:1,z:0},traffic:{parked:[car],drivers:[]}}
  assert.equal(vehicleTarget(parked).car,car)
  user.disposeCycle()
  assert.equal(model.getObjectByName('pelvis'),undefined)
})
