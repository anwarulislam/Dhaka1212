import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Vector3} from 'three'
import {crossingState,checkCrossing} from '../src/dhaka-crossing.js'
import {createCrowd} from '../src/city-life-people.js'
import {createWalker} from '../src/streetlife-people.js'

function street(dir=1){
  const s=crossingState()
  const w={t:dir===1?.85:15.15,dir,path:{dx:1,dz:0,half:1.24,length:16},body:{position:{x:0,z:0}}}
  const g={traffic:{drivers:[],cops:[],parked:[]}}
  const step=(dt=.05)=>checkCrossing(s,w,g,dt,1.25)
  return {s,w,g,step}
}
const bike=(x,z,speed=13)=>({pos:{x,z},speed,active:true,yaw:0,w:.8,l:2.1})

test('a walker approaching either kerb checks right, left and right before stepping out',()=>{
  for(const dir of [1,-1]){
    const {s,step}=street(dir)
    assert.equal(step(.29),false)
    assert.ok(s.look<-.7)
    assert.equal(step(.25),false)
    assert.ok(s.look>.7)
    assert.equal(step(.25),false)
    assert.ok(s.look<-.7)
    assert.equal(step(.16),true)
  }
})

test('a fast filtering bike behind a waiting bus occupies the next gap',()=>{
  const {s,g,step}=street()
  s.scan=1
  g.traffic.drivers.push({...bike(1.2,6,0),w:2.42,l:9.6})
  assert.ok(step())
  const filter=bike(3.54,35)
  g.traffic.drivers.push(filter)
  assert.equal(step(),false)
  assert.equal(s.side,-1)
  filter.pos.z=-2
  assert.ok(step())
})

test('a broad street can be crossed in two stages with a separate gap from the left',()=>{
  const {g,w,s,step}=street()
  s.scan=1
  const police={...bike(9.1,-8,5),yaw:Math.PI,w:1.84,l:4.55}
  g.traffic.cops.push(police)
  assert.ok(step())
  w.t=8;w.body.position.x=7.15
  assert.equal(step(),false)
  assert.equal(s.side,1)
  police.pos.z=-4;police.speed=0
  assert.ok(step())
  w.body.position.x=8.5
  assert.ok(step())
  assert.ok(s.hurry>0)
})

test('player speed, reversing, elevated vehicles and parked obstructions are distinguished',()=>{
  const {s,g,step}=street()
  s.scan=1
  Object.assign(g,{body:{w:1.37,l:2.68},type:'cng',pos:{x:2.1,z:7},yaw:0,speed:4})
  assert.equal(step(),false)
  g.speed=-4
  assert.ok(step())
  g.pos.z=-7
  assert.equal(step(),false)
  g.pos.y=3
  assert.ok(step())
  g.traffic.parked.push({...bike(3,0,0),rig:{visible:true}})
  assert.equal(step(),false)
  assert.ok(s.reverse)
  g.traffic.parked[0].pos.z=3
  assert.ok(step())
  assert.equal(s.reverse,false)
})

test('a vehicle stalled across the path causes a retreat, not an indefinite stare',()=>{
  const {s,g,step}=street()
  s.scan=1
  const stalled=bike(2,0,0)
  g.traffic.drivers.push(stalled)
  for(let i=0;i<25;i++)assert.equal(step(.1),false)
  assert.equal(s.reverse,false)
  for(let i=0;i<10;i++)step(.1)
  assert.equal(s.reverse,true)
  stalled.pos.z=2
  assert.ok(step())
  assert.equal(s.held,0)
})

// Use the actual resident pool and rig to catch animation / velocity leaks.
function stream(t){
  createWalker(5)
  globalThis.document={createElement:()=>({getContext:()=>({
    createRadialGradient:()=>({addColorStop(){}}),fillRect(){}
  })})}
  t.after(()=>{delete globalThis.document})
  const edge={id:0,start:{x:0,z:0},end:{x:100,z:0},length:100,width:8}
  const city={surface:(x,z)=>Math.abs(z)<4||x<27,nearest:()=>({x:30,z:0,distance:5.4,edge})}
  const g={pos:new Vector3(30,.13,5.4),yaw:-Math.PI/2,type:'foot',time:0,settings:{quality:'Performance'},
    traffic:{drivers:[],cops:[],parked:[]}}
  const crowd=createCrowd(new Scene(),city,{},()=>.5)
  const step=(dt=.05,jump=false)=>{g.time+=dt;crowd.update(dt,g,[],jump)}
  step(0,true)
  return {g,crowd,step}
}

test('a pedestrian signals to slow traffic, crosses on release and reports actual velocity',t=>{
  const {g,crowd,step}=stream(t)
  const person=crowd.walkers[0],s=person.userData.crossing
  const start=person.position.z,hand=person.getObjectByName('rightHand')
  const before=hand.getWorldPosition(new Vector3()).y
  const cng={...bike(40,2,3),yaw:Math.PI/2,w:1.37,l:2.68}
  g.traffic.drivers.push(cng)
  for(let i=0;i<56;i++)step()
  assert.equal(person.position.z,start)
  assert.equal(s.vz,0)
  assert.ok(s.palm>.9)
  assert.ok(hand.getWorldPosition(new Vector3()).y>before+.32)
  cng.pos.x=24
  for(let i=0;i<220;i++){
    const z=person.position.z
    step()
    assert.ok(Math.abs(person.position.z-z-s.vz*.05)<.0001)
  }
  assert.ok(person.position.z< -4)
  assert.equal(s.vz,0)
  person.userData.engaged=true
  step()
  assert.equal(person.userData.crossing,null)
  step(0,true)
  assert.notEqual(person.userData.crossing,s)
  assert.equal(person.userData.crossing.palm,0)
})

test('a pavement walker turns before a second mapped street cuts across the pavement',t=>{
  const {g,crowd,step}=stream(t)
  g.pos.x=42
  const actor=crowd.walkers[1]
  let near=false
  for(let i=0;i<320;i++){
    step()
    assert.equal(actor.userData.crossing,null)
    assert.ok(actor.position.x>=27)
    if(actor.position.x<28)near=true
  }
  assert.ok(near&&actor.position.x>30)
})
