import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {createAirportTraffic} from '../src/gateway-traffic.js'
import {drives,shuttleAt,sample,driveway} from '../src/gateway-paths.js'

const ctx=new Proxy({},{get:()=>()=>ctx})
test.before(()=>{globalThis.document={createElement:()=>({getContext:()=>ctx})}})
test.after(()=>{delete globalThis.document})

function rig(at){
  const scene=new Scene(),update=createAirportTraffic(scene)
  const g={pos:sample(drives[0],at),time:0,traffic:{parked:[]}}
  const step=(d=.05,near=true)=>{
    g.time+=d
    update(g,near)
    return scene.children[0]?.children.filter(m=>m.visible)??[]
  }
  return {scene,step,g}
}

test('Airport traffic uses both directions of the flyover and pauses while culled',()=>{
  const {step,g,scene}=rig(shuttleAt['terminal-3'])
  step(0,false)
  assert.equal(scene.children.length,0)
  const cars=step()
  assert.ok(cars.length>3)
  const positions=cars.map(m=>m.position.clone())
  for(let i=0;i<12;i++)step()
  for(let i=0;i<cars.length;i++)assert.ok(cars[i].position.distanceTo(positions[i])>.9)
  assert.ok(cars.some(m=>m.position.y>5))
  step(4,false)
  assert.ok(!scene.children[0].visible)
  const still=scene.children[0].children.map(m=>m.position.clone())
  step(50,false)
  step(1)
  assert.deepEqual(scene.children[0].children.map(m=>m.position),still)
  g.pos=sample(drives[0],10)
  step()
  assert.ok(scene.children[0].children.length<=12)
})

test('A bounded fleet follows the road deck with bilingual shuttle signs',()=>{
  const {step,g,scene}=rig(0),boards=new Set(),types=new Set()
  for(let i=0;i<=600;i++){
    const p=g.pos=sample(drives[0],i*4.1)
    for(const vehicle of step(.1)){
      const {x,y,z}=vehicle.position
      assert.ok(Math.hypot(p.x-x,p.z-z)<132)
      assert.notEqual(driveway(x,z,y,.12),undefined,'off deck '+[x,y,z])
      types.add(vehicle.name)
      if(vehicle.name==='Dhaka bus'){
        const data=vehicle.userData.busService
        assert.equal(data.id,'shuttle')
        assert.equal(data.bn,'বিমানবন্দর শাটল')
        boards.add(data.to)
      }
    }
  }
  assert.equal(scene.children.length,1)
  assert.ok(scene.children[0].children.length<=12)
  assert.equal(scene.children[0].children.filter(c=>c.name==='Dhaka bus').length,2)
  assert.deepEqual(boards,new Set(['Terminal 3','Rail Station']))
  assert.deepEqual(types,new Set(['Dhaka bus','Dhaka cng','Dhaka sedan']))
})

test('A vehicle stops before a pedestrian and a parked car, then moves on when clear',()=>{
  const {step,g}=rig(1810)
  const car=step().sort((a,b)=>a.position.distanceTo(g.pos)-b.position.distanceTo(g.pos))[0]
  const start=car.position.clone(),yaw=car.rotation.y
  g.pos=start.clone()
  g.pos.x-=Math.sin(yaw)*13
  g.pos.z-=Math.cos(yaw)*13
  for(let i=0;i<100;i++)step()
  const stop=car.position.clone()
  assert.ok(car.visible&&stop.distanceTo(g.pos)>1&&stop.distanceTo(start)>2)
  g.traffic.parked.push({pos:g.pos,w:1.84,l:4.55,yaw})
  g.pos=sample(drives[0],1810)
  for(let i=0;i<35;i++)step()
  assert.ok(!car.visible||car.position.distanceTo(g.traffic.parked[0].pos)>3)
  g.traffic.parked.length=0
  for(let i=0;i<50;i++)step()
  assert.ok(car.visible&&car.position.distanceTo(stop)>2)
})

test('A shuttle or parked takeover car placed on a lane never draws over another body',()=>{
  const {step,g}=rig(1716)
  const car=step()[0]
  g.pos=car.position.clone()
  g.yaw=car.rotation.y
  g.transit={connection:{shuttle:true}}
  step(0)
  const clear=()=>assert.ok(!car.visible||car.position.distanceTo(g.pos)>5)
  clear()
  g.transit.connection=null
  g.traffic.parked.push({pos:g.pos.clone(),active:false,rig:{visible:true},w:1.84,l:4.55,yaw:g.yaw})
  const blocked=g.pos
  g.pos=sample(drives[0],1716)
  for(const m of step(0))assert.ok(m.position.distanceTo(blocked)>2.5)
})
