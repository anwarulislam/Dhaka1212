import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Vector3} from 'three'
import {createWalker} from '../src/streetlife-people.js'
import {vehicleMotion} from '../src/actor-boarding.js'
import {gaitSample} from '../src/actor-capture.js'
import {nextGait} from '../src/actor-presence.js'

function fixture(type,id=0,valid=true){
  const actor=createWalker(id)
  const car={type,pos:new Vector3(),yaw:.17,w:type==='bus'?2.42:1.78,l:9.6,rig:new Group(),obj:new Group()}
  const g={city:{},time:0,speed:0,pos:new Vector3(),type,body:car,traffic:{parked:[]},persona:0,yaw:.17}
  const interaction=vehicleMotion(g,[actor],()=>valid)
  const hooks={peak:0,tip:0}
  car.obj.userData={
    setRider(rider){hooks.rider=rider},
    setEntryDoor(side,f){hooks.angle=f;hooks.side=side;hooks.peak=Math.max(hooks.peak,f)},
    tipBike(side,f){hooks.lean=f;hooks.tip=Math.max(hooks.tip,f)}
  }
  function run(){
    const seen=new Set()
    for(let i=0;i<125&&interaction.phase;i++){
      g.time+=1/60
      interaction.frame(1/60)
      seen.add(interaction.phase)
      actor.updateMatrixWorld(true)
      actor.traverse(b=>{if(b.isBone)assert.ok(b.matrixWorld.elements.every(Number.isFinite))})
    }
    assert.equal(interaction.phase,null)
    return seen
  }
  return {actor,car,g,interaction,hooks,run}
}

test('seat and step out restore the controller and close doors, including the right-side bus approach',()=>{
  for(const [i,type] of ['sedan','bike','cng','bus','rickshaw','police'].entries()){
    const {actor,car,g,interaction,hooks,run}=fixture(type,i%3)
    const start=new Vector3(1.68,0,0)
    interaction.begin(car,true,start,.17)
    assert.ok(run().has('cross'))
    assert.equal(hooks.rider,true)
    assert.equal(actor.visible,false)
    assert.equal(hooks.angle,0)
    assert.ok(hooks.peak>.95)
    if(type==='bus')assert.equal(hooks.side,-1)
    g.type='foot';g.body={};g.pos.copy(start)
    interaction.begin(car,false,start,.17)
    assert.ok(run().has('seat'))
    assert.equal(hooks.rider,false)
    assert.equal(actor.visible,true)
    assert.equal(actor.position.distanceTo(start),0)
    assert.equal(hooks.angle,0)
  }
})
test('movement or switching cameras interrupts only the overlay',()=>{
  for(const stop of [{speed:.8},{settings:{camera:'Cockpit'}}]){
    const {actor,car,g,interaction,hooks}=fixture('sedan')
    interaction.begin(car,true,new Vector3(1.68,0,0),0)
    interaction.frame(.4)
    assert.ok(hooks.angle>.25)
    Object.assign(g,stop)
    interaction.frame(.01)
    assert.equal(hooks.angle,0)
    assert.equal(interaction.phase,null)
    assert.equal(hooks.rider,true)
    assert.equal(actor.visible,false)
  }
})
test('a bike tumble requires a clear landing and restores the rider after recovery',()=>{
  for(const valid of [false,true]){
    const {actor,car,g,interaction,hooks,run}=fixture('bike',1,valid)
    assert.equal(interaction.accident(car,7),false)
    assert.equal(interaction.accident(car,20),valid)
    if(!valid)continue
    const phases=run()
    for(const phase of ['impact','down','recover','remount'])assert.ok(phases.has(phase))
    assert.equal(hooks.tip,1)
    assert.equal(hooks.lean,0)
    assert.equal(hooks.rider,true)
    assert.equal(actor.visible,false)
    assert.equal(g.speed,0)
  }
})
test('captured hips and feet repeat, speed hysteresis and gestures keep the base gait stable',()=>{
  const row=new Float32Array(13)
  for(const k of [0,.5,1]){
    const sample=p=>[...gaitSample(row,p,k)]
    assert.deepEqual(sample(.45),sample(.45-2*Math.PI))
    assert.notDeepEqual(sample(.45),sample(2.7))
  }
  assert.equal(nextGait('walk',1,2.52),'walk')
  assert.equal(nextGait('jog',1,2.52),'jog')
  assert.equal(nextGait('run',1,3.45),'run')
  assert.equal(nextGait('jog',1,3.45),'jog')
  const u=createWalker(0).userData
  u.idle(1)
  u.fight({guard:1,strike:.4})
  assert.equal(u.motion.state,'strike')
  assert.equal(u.motion.gait,'idle')
})
