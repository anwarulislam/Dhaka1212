import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Scene} from 'three'
import {readCity} from '../src/city.js'
import {rallyRoutes} from '../src/rally-routes.js'
import {courseData,targetSeconds} from '../src/rally-rules.js'
import {createRallyRival} from '../src/rally-rival.js'

const testCourse=points=>courseData({points:points.map(p=>({...p,width:14}))},0)
const road=testCourse([{x:0,z:0},{x:0,z:-300}])

test('rival holds the right starting slot during countdown and restarts cleanly',()=>{
  const r=createRallyRival()
  r.start(road,'bike',20)
  const launch=r.pos.clone()
  assert.ok(launch.x>1&&Math.abs(launch.z)<1e-8)
  for(let i=-90;i<=0;i++)r.update(1/30,{},i/30)
  assert.equal(r.metres,0)
  assert.equal(r.speed,0)
  assert.deepEqual(r.pos,launch)
  r.update(.01,{},.01)
  const step=r.metres
  assert.ok(step>0&&step<.01)
  r.update(0,{},.01)
  assert.equal(r.metres,step)
  r.start(road,'cng',20)
  assert.equal(r.metres,0)
  assert.equal(r.finishTime,null)
  r.reset();r.update(.1,{},2)
  assert.equal(r.speed,0)
  assert.equal(r.finished,false)
})

test('all nine vehicle and street combinations keep to tarmac and meet realistic empty-road times',()=>{
  const city=readCity(JSON.parse(readFileSync('public/dhaka/streets.json')))
  const r=createRallyRival()
  for(const course of rallyRoutes(city).map(courseData)){
    for(const type of ['bike','cng','sedan']){
      const target=targetSeconds(course,type)
      r.start(course,type,target)
      assert.ok(Math.abs(r.targetTime-target)<.01)
      for(let t=1;t<=Math.ceil(target*24)+1&&!r.finished;t++){
        const before=r.metres
        r.update(1/24,{},t/24)
        assert.ok(r.metres>=before)
        assert.ok(city.surface(r.pos.x,r.pos.z,-1),course.area+' · '+type+' left the road at '+r.metres)
      }
      assert.ok(r.finished)
      assert.equal(r.metres,course.length)
      assert.ok(Math.abs(r.finishTime-target)<.01)
      const stripe=r.pos.clone(),crossing=r.finishTime
      for(let i=1;i<125;i++)r.update(1/24,{},crossing+i/24)
      assert.equal(r.metres,course.length)
      assert.equal(r.finishTime,crossing)
      assert.equal(r.speed,0)
      assert.ok(stripe.distanceTo(r.pos)>4&&stripe.distanceTo(r.pos)<16.01)
      assert.ok(city.surface(r.pos.x,r.pos.z,-1))
      r.start(course,type,targetSeconds(course,type,{wins:1}))
      assert.ok(r.targetTime<target)
    }
  }
})

test('rival brakes into bends and accelerates on exit without exceeding its class limit',()=>{
  const bend=testCourse([{x:0,z:0},{x:0,z:-100},{x:140,z:-100}])
  const r=createRallyRival()
  r.start(bend,'cng',5)
  assert.ok(r.targetTime>240/17)
  let entry,before,after
  for(let t=1;t<=1200&&!r.finished;t++){
    r.update(1/30,{},t/30)
    assert.ok(r.speed<=17+1e-6)
    if(r.metres>50)before??=r.speed
    if(r.metres>98)entry??=r.speed
    if(r.metres>156)after??=r.speed
  }
  assert.ok(before>entry+4&&after>entry+4)
})

test('driver changes line around a car and never stalls at a blocked junction',()=>{
  const r=createRallyRival()
  const obstacle=x=>({pos:{x,z:-117},w:2,l:4.5,yaw:0})
  const run=traffic=>{
    r.start(road,'sedan',19)
    let x,min=Infinity
    for(let t=1;t<25*60&&!r.finished;t++){
      r.update(1/60,{traffic},t/60)
      if(r.metres>90&&r.metres<140)min=Math.min(min,r.speed)
      if(r.metres>=117)x??=r.pos.x
    }
    assert.ok(r.finished&&r.finishTime<20)
    return {x,min}
  }
  const free=run({drivers:[{...obstacle(-2),active:false}]})
  assert.ok(free.x< -1)
  const pass=run({parked:[obstacle(-2)]})
  assert.ok(Math.abs(pass.x+2)>2)
  const jam=run({drivers:[obstacle(-4),obstacle(0),obstacle(4)]})
  assert.ok(jam.min>4&&jam.min<free.min-3)
})

test('vehicle, cloth and marker share a moving rig and release local graphics on restart',t=>{
  const gradient={addColorStop(){}}
  const ctx=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},
    {get:(target,name)=>target[name]??(()=>{})})
  globalThis.document={createElement:()=>({getContext:()=>ctx})}
  t.after(()=>{delete globalThis.document})
  const scene=new Scene(),r=createRallyRival(scene)
  let disposed=0
  for(const [index,type] of ['bike','sedan','cng'].entries()){
    r.start({...road,index},type,20)
    assert.equal(scene.children.length,1)
    const model=scene.children[0]
    const cloth=model.getObjectByName('Goli Cup · gamchha')
    const marker=model.getObjectByName('Goli Cup · '+'৭৩৯'[index])
    const end=cloth.geometry.attributes.position.count-1
    const rest=cloth.geometry.attributes.position.getZ(end)
    cloth.geometry.addEventListener('dispose',()=>disposed++)
    marker.material.map.addEventListener('dispose',()=>disposed++)
    for(let i=1;i<=90;i++)r.update(1/30,{pos:{x:0,z:0}},i/30)
    assert.ok(marker.visible&&cloth.visible)
    assert.ok(cloth.geometry.attributes.position.getZ(end)>rest+.2)
    assert.deepEqual(model.position,r.pos)
  }
  r.reset()
  assert.equal(disposed,6)
  assert.equal(scene.children.length,0)
})
