import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Scene,PerspectiveCamera} from 'three'
import {readCity,places} from '../src/city.js'
import {streetCourse} from '../src/event-route.js'
import {createEvents} from '../src/street-events.js'
import {createWalker} from '../src/streetlife-people.js'
import {neighbourhood} from '../src/event-neighbours.js'

const city=readCity(JSON.parse(readFileSync('public/dhaka/streets.json','utf8')))
const people=[createWalker(0)]
function begin(id){
  const scene=new Scene(),pos=city.spawn(0)
  const g={city,pos:{...pos,y:0},yaw:pos.yaw,cash:0,rep:0,speed:0,type:'foot',
    persona:0,playerActors:people,saveWallet(){},post(){},alert(){},banner(){}}
  const events=createEvents(g,scene,()=>.51)
  const tick=(dt=.03)=>events.update(dt)
  const use=()=>{
    assert.equal(events.prompt()?.[0],'E',events.objective)
    assert.ok(events.interact())
  }
  const arrive=()=>{g.pos={...g.waypoint};tick()}
  const visit=()=>{arrive();use()}
  const paid=()=>{
    assert.ok(!events.active)
    assert.equal(g.cash,neighbourhood.find(a=>a.id===id).pay)
    assert.equal(scene.children.length,0)
    assert.equal(g.waypoint,null)
    assert.ok(!events.interact())
  }
  assert.equal(events.options().length,14)
  assert.ok(events.start(id))
  visit()
  return {g,events,scene,host:{...g.pos},arrive,use,tick,visit,paid}
}

test('all eight new encounters have a continuous course in every starting district',()=>{
  for(const a of neighbourhood)for(const district of places){
    const pos=city.spawn(district.id)
    const course=streetCourse({city,pos,yaw:pos.yaw},a.length,true,()=>.5,a.id)
    assert.ok(course,a.id+' at '+district.name)
    for(let i=0;i<course.stops.length;i++)assert.ok(course.stops[i]-(course.stops[i-1]||0)>=3)
  }
})

test('fare arbitration rejects an inflated offer and accepts base plus kilometre rate',()=>{
  const {visit,events,paid,tick,use}=begin('fare')
  visit()
  visit()
  assert.match(events.objective,/৳40/)
  tick(2.35);assert.match(events.prompt()[1],/৳70/)
  use();paid()
})
test('the safety kit enables two warnings, with a separate return step and a deadline',()=>{
  const {visit,paid}=begin('accident')
  visit();visit();visit();visit();paid()
  const b=begin('accident')
  b.visit();b.tick(27)
  assert.equal(b.g.cash,0);assert.ok(!b.events.active)
})
test('decorations must be lit ahead of the moving procession and the guests welcomed at the end',()=>{
  const {visit,use,events,tick,paid}=begin('wedding')
  visit();visit();visit()
  assert.equal(events.prompt(),null)
  for(let i=0;i<20;i++)tick(1)
  use();paid()
  const b=begin('wedding')
  b.tick(30);assert.ok(!b.events.active);assert.equal(b.g.cash,0)
})
test('gully cricket follows a six-ball over, pays for ten and removes the bat after play',()=>{
  const {visit,use,events,paid,tick}=begin('cricket')
  const hand=people[0].children[0].skeleton.getBoneByName('rightHand')
  const children=hand.children.length
  visit();tick(.66+1.82)
  assert.equal(hand.children.length,children+1)
  assert.match(events.prompt()[1],/NOW/)
  use();tick(.91)
  assert.match(events.objective,/Runs 6/)
  tick(.66+1.77);use();tick(.91)
  paid();assert.equal(hand.children.length,children)
  const miss=begin('cricket')
  miss.visit()
  for(let i=0;i<6;i++){miss.tick(3.2);miss.tick(.95)}
  assert.ok(!miss.events.active);assert.equal(miss.g.cash,0)
  assert.equal(hand.children.length,children)
})
test('hartal crossings require the green signal at all three stewards',()=>{
  const {arrive,use,events,tick,paid}=begin('hartal')
  for(let i=0;i<3;i++){
    arrive()
    for(let k=0;k<32&&!events.prompt()[1].includes('Wait');k++)tick(.1)
    use()
    assert.match(events.objective,new RegExp(i+'/3'))
    for(let k=0;k<32&&!events.prompt()[1].includes('Green');k++)tick(.1)
    use()
  }
  paid()
})
test('a bus has a solid bay, a missing passenger stops the group, and walking reunites all three',()=>{
  const {host,arrive,events,g,paid,use,tick}=begin('bus')
  const end={...g.waypoint}
  const length=Math.hypot(end.x-host.x,end.z-host.z)
  const at=d=>({x:host.x+d*(end.x-host.x)/length,z:host.z+d*(end.z-host.z)/length})
  const bay=at(-6.24)
  assert.ok(events.blocked(bay.x,bay.z))
  arrive();assert.match(events.objective,/back/)
  g.pos=host;tick()
  for(let d=0;d<length;d+=.2){g.pos=at(d);tick(.1)}
  use();paid()
  assert.ok(!events.blocked(bay.x,bay.z))
})
test('lunch orders can be corrected by returning the tin to the right neighbour',()=>{
  const {g,use,tick,visit,paid,events}=begin('dispute')
  const first={...g.waypoint}
  visit();visit();visit()
  visit();visit()
  g.pos=first;tick();use();tick()
  assert.match(events.objective,/egg curry/)
  assert.notEqual(g.waypoint.x+g.waypoint.z,first.x+first.z)
  visit();paid()
})
test('the portrait needs the right angle and a still player before opening the viewfinder',()=>{
  const {host,arrive,events,g,tick,paid,use}=begin('star')
  arrive()
  const view=new PerspectiveCamera()
  g.camYaw=Math.atan2(host.x-g.pos.x,host.z-g.pos.z)
  use();assert.ok(events.active);events.camera(view);assert.ok(!g.viewfinder)
  g.camYaw+=Math.PI;g.speed=4
  tick();events.camera(view);assert.ok(!g.viewfinder)
  g.speed=0;tick();events.camera(view)
  assert.ok(g.viewfinder&&view.fov<45)
  use();tick(.8);paid()
})

test('the all-14 milestone pays once, preserving earlier wins when the game reloads',()=>{
  const original=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
  const scores=Object.fromEntries(createEvents({},new Scene()).options().map(s=>[s.id,s.id==='fare'?0:1]))
  let raw=JSON.stringify(scores)
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:()=>raw,setItem:(key,v)=>{raw=v}}})
  try{
    for(const bonus of [1000,0]){
      const {g,visit,tick,use,events}=begin('fare')
      visit();visit();tick(2.45);use()
      assert.ok(!events.active)
      assert.equal(g.cash,185+75+bonus)
    }
    assert.equal(JSON.parse(raw).fare,2)
  }finally{
    if(original)Object.defineProperty(globalThis,'localStorage',original)
    else delete globalThis.localStorage
  }
})

test('a kerb pole moves the broken bus to the outer pull-out instead of blocking the driver',()=>{
  const pos=city.spawn(0)
  const route=ground=>streetCourse({city:ground,pos,yaw:pos.yaw},46,true,()=>.5,'bus')
  const path=route(city),pole=path.at(-6.24,-.65)
  const equipped={...city,streetProps:()=>[{...pole,type:'pole'}],footpaths:{canStand:()=>true}}
  const clear=route(equipped)
  assert.ok(clear.pullout)
  const bay=clear.at(-6.24,1.44)
  assert.ok(Math.hypot(pole.x-bay.x,pole.z-bay.z)>1.8)
  const occupied=route({...equipped,footpaths:{canStand:()=>false}})
  assert.ok(occupied&&!occupied.pullout)
})
