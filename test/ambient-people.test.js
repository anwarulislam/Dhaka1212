import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Scene,Vector3} from 'three'
import {createCrowd} from '../src/city-life-people.js'
import {createWalker} from '../src/streetlife-people.js'
import {visitors} from '../src/biponi-visitors.js'

function street(t,{night=false,road=false}={}){
  createWalker(5)
  globalThis.document={createElement:()=>({getContext:()=>({
    createRadialGradient:()=>({addColorStop(){}}),fillRect(){}
  })})}
  t.after(()=>{delete globalThis.document})
  const edge={id:0,start:{x:0,z:0},end:{x:100,z:0},length:100,width:8}
  const city={surface:(x,z)=>Math.abs(z)<(road?5:4),nearest:()=>({x:30,z:0,distance:5.4,edge})}
  const g={pos:new Vector3(30,.13,5.4),yaw:-Math.PI/2,type:'foot',time:1,night,
    settings:{quality:'Performance'},traffic:{drivers:[],cops:[],parked:[]}}
  const crowd=createCrowd(new Scene(),city,{},()=>.5)
  const step=(dt=0,jump=false)=>{g.time+=dt;crowd.update(dt,g,[],jump)}
  step(0,true)
  const family=()=>crowd.walkers.filter(b=>b.visible&&b.userData.local.family)
  return {g,crowd,step,family}
}

test('relatives share a pace and wait at turns while retaining individual identities and pavement clearance',t=>{
  const {crowd,step,family}=street(t)
  const [a,b]=family(),one=a.userData.local,two=b.userData.local
  assert.equal(crowd.walkers.length,40)
  assert.equal(one.family,two.name)
  assert.equal(two.family,one.name)
  assert.notEqual(one.key,two.key)
  assert.equal(one.routine,'Family walk')
  assert.equal(two.routine,one.routine)
  assert.equal(one.path.half,0)
  let moved=false,turned=false
  for(let f=0;f<390;f++){
    const x=a.position.x
    step(.1)
    assert.ok(Math.abs(x-a.position.x)<.18)
    assert.ok(Math.abs(a.position.distanceTo(b.position)-.79)<.001)
    assert.ok(Math.abs(b.position.z)>4.3)
    if(a.position.x<x)moved=true
    if(a.position.x>x&&moved)turned=true
  }
  assert.ok(moved&&turned)
  for(let i=0;i<70;i++)step(.1)
  assert.equal(family().length,0)
})

test('family routes yield to rain, injuries, conversations and calls and are not created in traffic or at night',t=>{
  const {g,step,family}=street(t)
  for(const interrupt of [
    ()=>{g.rain=true},
    b=>b.userData.fight({hit:.6,side:1}),
    b=>{b.userData.local.waiting=true},
    b=>{b.userData.witness={until:g.time+3,record:true}}
  ]){
    const [a,b]=family()
    interrupt(b)
    step(.1)
    assert.equal(family().length,0)
    assert.equal(a.userData.local.family,null)
    g.rain=false;step(0,true)
    assert.equal(family().length,2)
  }
  assert.equal(street(t,{road:true}).family().length,0)
  assert.equal(street(t,{night:true}).family().length,0)
})

test('nearby residents glance at their phones, adjust collars and wipe brows without conflicting with traffic or an umbrella',t=>{
  const {g,crowd,step}=street(t),[crossing,actor]=crowd.walkers
  const u=actor.userData,seed=u.local.seedStreet
  function pose(phase){
    const period=29+seed%9
    g.time=period-(seed*.613%period)+phase
    step()
    return u.motion.state
  }
  assert.equal(pose(1),'phone')
  const phone=actor.getObjectByName('held-phone')
  assert.equal(phone.visible,true)
  assert.equal(phone.parent.name,'rightHand')
  assert.equal(phone.layers.mask,actor.children[0].layers.mask)
  assert.equal(pose(12),'collar')
  assert.equal(phone.visible,false)
  assert.equal(pose(24),'brow')
  assert.equal(pose(1),'phone')
  assert.equal(actor.getObjectByName('held-phone'),phone)
  u.engaged=true;step(.05)
  assert.equal(phone.visible,false)
  u.engaged=false;g.rain=true;step(.1)
  assert.equal(phone.visible,false)
  assert.equal(crossing.getObjectByName('held-phone'),undefined)
})

test('Asha inspects the hem, Masud carries deliveries and both put props away while speaking',()=>{
  const hall=visitors({feet:new Group()},new Scene())
  const [rupa,masud,asha]=hall.shoppers,at=new Vector3()
  rupa.userData.away=true
  for(let i=1;i<12;i++)hall.update(.05,i*.05,at)
  assert.equal(rupa.visible,false)
  rupa.userData.away=false
  const cloth=asha.getObjectByName('held-hem'),parcel=masud.getObjectByName('held-parcel')
  assert.equal(cloth.parent.name,'leftHand')
  assert.equal(parcel.parent.name,'chest')
  const wrist=asha.getObjectByName('rightHand'),p=wrist.getWorldPosition(new Vector3())
  hall.update(.1,1,at)
  assert.equal(rupa.visible,true)
  assert.ok(wrist.getWorldPosition(new Vector3()).distanceTo(p)>.01)
  assert.ok(cloth.visible&&parcel.visible)
  asha.userData.browsing=masud.userData.browsing=true
  hall.update(.05,1.05,at)
  assert.ok(!cloth.visible&&!parcel.visible)
  asha.userData.browsing=masud.userData.browsing=false
  for(let i=0;i<55;i++)hall.update(.1,1+i*.1,at)
  assert.ok(!cloth.visible&&parcel.visible)
  hall.dispose()
})
