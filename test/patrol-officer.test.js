import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Vector3,Group} from 'three'
import {createPatrol} from '../src/city-patrol.js'
import {addStory} from '../src/story.js'

function fixture(){
  const scene=new Scene(),posts=[],messages=[]
  const city={surface:()=>true,district:()=> 'Mirpur',footpaths:{canStand:()=>true}}
  const car={active:true,pos:new Vector3(0,0,8),yaw:0,speed:0,w:1.86,l:4.55,
    obj:new Group(),rig:new Group()}
  car.obj.userData.animate=()=>{}
  const g={pos:new Vector3(),city,type:'foot',time:0,heat:1,arrest:0,pursuit:0,hits:1,speed:0,
    persona:0,cash:350,contacts:2,posts,body:{l:.45},alert:t=>messages.push(t)}
  addStory(g)
  const patrol=createPatrol({scene,city,cops:[car],walkers:[],drivers:[],parked:[],
    discard:c=>c.active=false,routine(){},overlap:()=>false})
  g.traffic={patrol}
  function run(n,hz=30){
    for(let i=0;i<n*hz;i++){
      const dt=1/hz
      g.time+=dt
      const pressure=patrol.update(dt,g,[])
      g.arrest=Math.max(0,g.arrest+(pressure||-dt*1.4))
    }
  }
  return {g,patrol,car,city,run,posts}
}

test('foot patrol leaves the car, approaches in sight, stops pressing behind cover and stands down',()=>{
  for(const hz of [24,60]){
    const {g,car,patrol,run}=fixture()
    run(.7,hz)
    assert.ok(car.officer.visible)
    assert.equal(patrol.status,'FOOT PURSUIT')
    assert.equal(g.arrest,0)
    run(3.6,hz)
    assert.ok(g.arrest>1)
    assert.ok(car.officer.position.distanceTo(g.pos)<1.66)
    assert.equal(car.pos.z,8)
    g.pos.y=4
    run(2.7,hz)
    assert.equal(g.arrest,0)
    assert.match(patrol.status,/^SEARCH/)
    g.heat=0;run(8,hz)
    assert.equal(car.officer.visible,false)
    assert.equal(car.obj.userData.routine,true)
  }
})

test('surrender, timed fines and appeals charge once and never affect campaign play',()=>{
  const {g,patrol,run}=fixture()
  assert.ok(patrol.surrender(g))
  assert.equal(patrol.capture(g),false)
  run(3)
  assert.match(patrol.status,/^HELD [12]s$/)
  assert.ok(patrol.detained)
  g.call()
  assert.ok(!patrol.detained)
  assert.equal(g.contacts,1)
  assert.equal(g.heat,0)
  assert.equal(g.cash,350)
  assert.equal(patrol.appeal(g),false)
  g.heat=2
  assert.ok(patrol.capture(g))
  run(6.2)
  assert.equal(g.cash,200)
  assert.equal(g.heat,0)
  g.heat=1
  assert.ok(patrol.surrender(g));run(4.2)
  assert.equal(g.cash,125)
  g.story=true;g.heat=2
  assert.equal(patrol.capture(g),false)
  assert.equal(patrol.surrender(g),false)
})

test('repeat assault recognition is local, bounded in time and tied to the crew member',()=>{
  const {g,patrol,posts}=fixture()
  patrol.record(g)
  g.time=10;g.persona=2;patrol.record(g)
  assert.equal(posts.length,0)
  g.persona=0;patrol.reset(true);patrol.record(g)
  assert.equal(posts.length,1)
  g.time+=250
  patrol.record(g)
  assert.equal(posts.length,1)
  patrol.reset();g.time+=11;patrol.record(g)
  assert.equal(posts.length,1)
})
