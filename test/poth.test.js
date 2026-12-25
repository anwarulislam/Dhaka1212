import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Scene,Vector3,Group} from 'three'
import {readCity} from '../src/city.js'
import {newLedger} from '../src/para-life.js'
import {newPoth,visit,pocket,shoppingBag,carryingBag,station,stations} from '../src/poth-state.js'
import {districtStories,profile} from '../src/foot-talk-life.js'
import {cues} from '../src/people-lines.js'
import {streetCue,streetCast} from '../src/people-voices.js'
import {createCalls,callerFor} from '../src/poth-calls.js'
import {bypass,workSite,signalLimit,junctionAt} from '../src/poth-roads.js'
import {createRescue,carryResident,dispatch} from '../src/poth-rescue.js'
import {createFare,curbFare} from '../src/poth-fare.js'
import {createWalker} from '../src/streetlife-people.js'

const city=readCity(JSON.parse(readFileSync('public/dhaka/streets.json')))
const spawn=city.spawn()
function fixture(){
  const ledger=newLedger()
  return {ledger,clock:{ordinal:20101,hour:13,minute:780,stamp:'13:00'},time:31,city,settings:{},mixer:{},
    pos:new Vector3(spawn.x,0,spawn.z),rep:3,cash:500,speed:0,type:'foot',persona:0,
    traffic:{parked:[],drivers:[],walkers:[]},banner(){},alert(){},clearKeys(){},saveWallet(){}}
}

test('only bounded keys survive a round trip and a neighbourhood remembers its own daily events',()=>{
  const raw=JSON.parse('{"areas":{"__proto__":{},"constructor":{},"OldDhaka":{"fare":-1,"aid":1.3,"photo":8}},"calls":{"x":1,"1.32.-1":123}}')
  const s=newPoth(raw)
  assert.deepEqual(Object.keys(s.areas),['OldDhaka'])
  assert.equal(pocket(s,'Old Dhaka').photo,8)
  assert.deepEqual(s.calls,{'1.32.-1':123})
  assert.equal(visit(s,'Old Dhaka','fare',233),true)
  assert.equal(visit(s,'Old Dhaka','fare',233),false)
  assert.equal(visit(s,'Mirpur','fare',233),true)
  assert.equal(visit(s,'Old Dhaka','__proto__',234),false)
  const loaded=newLedger(JSON.parse(JSON.stringify({poth:s}))).poth
  assert.equal(loaded.areas.OldDhaka.fare,1)
  assert.equal(visit(loaded,'Old Dhaka','fare',234),true)
  assert.equal(pocket(loaded,'Old Dhaka').fare,2)
})
test('shopping bags follow their buyer over midnight, then leave the hand',()=>{
  const g=fixture()
  g.clock.minute=1395
  shoppingBag(g,'paint')
  assert.equal(carryingBag(g),false)
  shoppingBag(g,'kit')
  assert.equal(carryingBag(g),true)
  g.ledger=newLedger(JSON.parse(JSON.stringify(g.ledger)))
  g.persona=1
  assert.equal(carryingBag(g),false)
  g.persona=0;g.clock.ordinal++;g.clock.minute=3
  assert.equal(carryingBag(g),true)
  g.clock.minute=46
  assert.equal(carryingBag(g),false)
})
test('home, work and shops stay on the same seeded walkable route across pooled meshes',()=>{
  for(const seed of [2,3,17,2135,1e6]){
    const s=stations(seed,87)
    assert.deepEqual(stations(seed,87),s)
    for(const x of Object.values(s))assert.ok(x>1&&x<85)
    assert.ok(Math.abs(s.home-s.work)>38)
    assert.equal(station({stations:s,routine:'Going home'}),s.home)
    assert.equal(station({stations:s,routine:'Commuting'}),s.work)
    assert.equal(station({stations:s,routine:'Shopping'}),s.shops)
    assert.equal(station({stations:s,routine:'Meeting friends'}),undefined)
  }
})
test('all twelve stories use a valid recorded cue in each of the eleven voices',()=>{
  const lines=new Set()
  for(const i of [0,2,5,10])for(const s of districtStories(city.spawn(i))){
    lines.add(s.line[0])
    for(const [id,key] of streetCast.entries()){
      const cue=streetCue(profile(id),s.line[0])
      assert.ok(cue>=0&&cues[key][cue][1]>1)
    }
  }
  assert.equal(lines.size,12)
})
test('answering uses a saved contact, awards one trust and respects silence, cooldown and missed calls',()=>{
  const g=fixture(),calls=createCalls(g)
  assert.equal(callerFor(g),undefined)
  const m=g.ledger.book['2.19.-1']={key:'2.19.-1',anchor:spawn,bond:2,id:2,area:'Old Dhaka',greeted:true}
  let heard
  g.peopleVoices={warm(){},speak:(...clip)=>{heard=clip}}
  g.mixer.areaSpeaking=true;calls.update(false)
  assert.ok(!calls.ringing)
  g.mixer.areaSpeaking=false;calls.update(false)
  assert.match(calls.prompt()[1],/Munir/)
  calls.interact()
  assert.equal(m.bond,3)
  assert.equal(heard[0],'munir')
  assert.ok(heard[1]>1)
  assert.equal(callerFor(g),undefined)
  g.clock.ordinal++;g.time+=278;calls.update(false)
  assert.ok(calls.ringing)
  g.time+=17;calls.update(false)
  assert.equal(g.ledger.poth.missed,1)
  assert.match(g.ledger.inbox[0],/Missed call/)
})
test('a closure always leaves a bypass, never obstructs the player, and reopens on a festival',()=>{
  const g=fixture();g.pos=city.spawn(2)
  const edges=city.nearby(g.pos.x,g.pos.z,165),edge=workSite(g,edges)
  assert.ok(edge&&bypass(city,edge))
  assert.equal(bypass({strikeBlocked:()=>true},edge),false)
  assert.notEqual(edge,city.nearest(g.pos.x,g.pos.z).edge)
  g.clock.eid=true
  assert.equal(workSite(g,edges),undefined)
})
test('constable alternates crossing traffic, holds the red approach, then releases both phases',()=>{
  const p=city.spawn(2),j=junctionAt(city,p,city.nearby(p.x,p.z,150))
  assert.ok(j)
  const t=20-j.node.id%20
  const car={l:4,station:28-j.setback,segment:{l:30,b:j.node,dx:j.dx,dz:j.dz}}
  assert.equal(signalLimit(car,j,t+1),Infinity)
  assert.equal(signalLimit(car,j,t+9),0)
  assert.equal(signalLimit(car,j,t+11),0)
  car.segment.dx=j.dz;car.segment.dz=-j.dx
  assert.equal(signalLimit(car,j,t+1),0)
  assert.equal(signalLimit(car,j,t+11),Infinity)
  car.station=29
  assert.equal(signalLimit(car,j,t+1),Infinity)
  assert.equal(signalLimit(car,null,t+1),Infinity)
})

function carFactory(){
  const rig=new Group(),obj=new Group()
  obj.userData.setRider=()=>{};obj.userData.animate=()=>{}
  return {rig,obj,pos:rig.position,l:5.2,w:1.96}
}
test('crash assist requires a severe collision and a curb, then a call, lift and actual handover',()=>{
  const g=fixture(),scene=new Scene()
  const service=createRescue(g,scene,{request(){}},carFactory)
  assert.equal(service.limit({}),Infinity)
  const hero=createWalker(0)
  g.playerActors=[hero]
  g.type='bike';g.body={pos:g.pos,w:.8,l:2.1}
  assert.ok(dispatch(g))
  assert.equal(service.crash(8,true),false)
  assert.equal(service.crash(12,true),true)
  assert.equal(service.crash(14,true),false)
  const e=service.event
  assert.ok(!city.surface(e.patient.x,e.patient.z,.11))
  assert.ok(city.surface(e.van.x,e.van.z,-1))
  assert.match(service.prompt()[1],/Call/)
  service.interact()
  assert.equal(service.prompt(),undefined)
  g.type='foot';g.pos.copy(e.patient)
  service.interact()
  assert.equal(service.carrying,true)
  hero.userData.activity({carry:'parcel'})
  service.update(.05)
  assert.equal(hero.getObjectByName('held-parcel').visible,false)
  g.pos.copy(e.rear)
  service.interact()
  assert.equal(service.carrying,true)
  g.time+=7;service.update(.05)
  assert.match(service.prompt()[1],/medic/)
  service.interact()
  assert.equal(service.carrying,false)
  assert.equal(g.rep,11)
  assert.equal(g.cash,500)
  assert.equal(service.interact(),false)
  g.time+=12;service.update(.05)
  assert.equal(service.event,null)
  assert.equal(service.limit({}),Infinity)
})
test('the lift follows the real grip target during movement for all three heroes',()=>{
  const body=createWalker(3),center=new Vector3(),hand=new Vector3()
  for(const i of [0,1,2]){
    const hero=createWalker(i)
    for(let k=0;k<10;k++){
      hero.position.set(12+k*.2,0,-3222)
      hero.rotation.y=k*.4
      hero.userData.travel(.02,1/60,k/60)
      hero.userData.activity({carry:'parcel'})
      carryResident(body,hero,k/60)
      body.getObjectByName('pelvis').getWorldPosition(center)
      hero.getObjectByName('held-parcel').getWorldPosition(hand)
      assert.ok(hand.distanceTo(center)<.002)
    }
  }
})
test('fare mediation never seizes an owned ride and never bills the player for a passenger',()=>{
  const g=fixture(),scene=new Scene(),car=carFactory(),p=city.nearest(spawn.x,spawn.z)
  const e=p.edge
  car.pos.set(p.x+e.dz/e.length*(e.width*.5-.89),0,p.z-e.dx/e.length*(e.width*.5-.89))
  Object.assign(car,{stock:true,owned:true,type:'rickshaw'})
  g.traffic.parked.push(car)
  assert.equal(curbFare(g),undefined)
  car.owned=false
  const dispute=createFare(g,scene,{request(){}})
  dispute.update(.05,false)
  assert.ok(dispute.current)
  g.pos.copy(dispute.current.center)
  assert.match(dispute.prompt()[1],/Settle/)
  dispute.interact();assert.match(dispute.prompt()[1],/Split/)
  dispute.interact()
  assert.equal(g.cash,500)
  assert.equal(g.rep,10)
  assert.equal(g.traffic.parked[0],car)
  assert.equal(dispute.interact(),false)
  assert.equal(curbFare(g),undefined)
})
