import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Scene} from 'three'
import {readCity,places} from '../src/city.js'
import {streetCourse} from '../src/event-route.js'
import {createEvents} from '../src/street-events.js'

const city=readCity(JSON.parse(readFileSync('public/dhaka/streets.json','utf8')))
function setup(){
  const scene=new Scene(),origin=city.spawn(0)
  const posts=[],alerts=[]
  const g={city,pos:{...origin,y:0},yaw:origin.yaw,cash:0,rep:0,speed:0,type:'foot',
    saves:0,saveWallet(){this.saves++},post(s){posts.push(s)},alert(s){alerts.push(s)},banner(){}}
  const events=createEvents(g,scene,()=>.24)
  const step=(dt=.1,allow=true)=>events.update(dt,allow)
  const arrive=()=>{g.pos={...g.waypoint};step()}
  const use=()=>{
    assert.equal(events.prompt()?.[0],'E',events.title+' '+events.objective)
    assert.ok(events.interact())
  }
  const trigger=id=>{
    assert.ok(events.start(id))
    assert.ok(events.active)
    assert.ok(g.waypoint.activity)
    assert.equal(events.start('spill'),false)
    assert.equal(events.interact(),false)
    arrive()
    use()
  }
  return {scene,g,events,posts,alerts,step,arrive,use,trigger}
}

test('the longest street encounter has clear pavement in every starting district',()=>{
  for(const p of places){
    const pos=city.spawn(p.id)
    const path=streetCourse({city,pos,yaw:pos.yaw},68,true,()=>.6)
    assert.ok(path,p.name)
    for(let d=-3;d<=path.length;d+=.4){
      const {x,z}=path.at(d)
      assert.ok(city.surface(x,z,2.4),p.name+' sidewalk')
      assert.ok(!city.isWater(x,z),p.name+' shoreline')
    }
  }
})

test('a roadside request is ignored without accepting, times out cleanly, and yields to other routes',()=>{
  const {events,scene,g,step,use}=setup()
  step(92,false)
  assert.equal(scene.children.length,0)
  step(92)
  assert.equal(scene.children.length,1)
  assert.equal(events.active,false)
  assert.equal(events.objective,null)
  assert.equal(g.waypoint,undefined)
  step(50)
  assert.equal(scene.children.length,0)
  step(172)
  const p=scene.children[0].children[0].position
  g.pos=p.clone()
  assert.ok(events.prompt())
  const previous=g.waypoint={x:p.x+8,z:p.z,shop:4}
  step()
  assert.equal(g.waypoint,previous)
  assert.equal(events.prompt(),null)
  g.waypoint=null
  step(172)
  g.pos=scene.children[0].children[0].position.clone()
  use()
  assert.ok(events.active)
  step(.1,false)
  assert.ok(events.active)
  events.cancel()
  assert.equal(scene.children.length,0)
  assert.equal(g.cash,0)
  assert.equal(g.waypoint,null)
})

test('theft is a moving target with an escape deadline and a separate return step',()=>{
  const {events,g,step,trigger,arrive,use,posts,scene}=setup()
  trigger('snatcher')
  const saved={...g.waypoint}
  for(let i=0;i<30;i++)step()
  assert.ok(Math.hypot(g.waypoint.x-saved.x,g.waypoint.z-saved.z)>6)
  arrive();use()
  assert.equal(g.cash,0)
  arrive();use()
  assert.equal(g.cash,285)
  assert.equal(g.saves,1)
  assert.equal(posts.length,1)
  assert.ok(!events.interact())
  assert.equal(scene.children.length,0)
  trigger('snatcher')
  step(30)
  assert.equal(events.active,false)
  assert.equal(g.cash,285)
})

test('Mishti bolts away from a sprint but a walker can bring her back',()=>{
  const {events,g,step,trigger,arrive,use}=setup()
  trigger('cat')
  const p={...g.waypoint}
  g.speed=6.8
  arrive()
  assert.equal(events.prompt(),null)
  g.speed=0;step(2.2)
  assert.ok(Math.hypot(p.x-g.waypoint.x,p.z-g.waypoint.z)>7)
  arrive();use();arrive();use()
  assert.equal(g.cash,145)
})

test('the roadside pump uses two timing windows and rejects a mistimed stroke',()=>{
  const {events,g,step,trigger,arrive,use}=setup()
  trigger('puncture')
  arrive();use();arrive();use()
  assert.match(events.objective,/0\/2/)
  step(.72);use()
  assert.match(events.objective,/1\/2/)
  step(.98);use()
  assert.equal(g.cash,185)
})

test('a lost traveller waits for a returning guide and walks all the way to his niece',()=>{
  const {events,g,step,trigger,arrive,use}=setup()
  trigger('lost')
  const a={...g.pos},b={...g.waypoint}
  arrive()
  assert.equal(events.prompt(),null)
  assert.match(events.objective,/waiting/)
  g.pos=a;step()
  assert.equal(g.waypoint.x,b.x)
  const length=Math.hypot(b.x-a.x,b.z-a.z)
  for(let d=.22;d<length;d+=.22){
    g.pos={x:a.x+(b.x-a.x)*d/length,z:a.z+(b.z-a.z)*d/length}
    step()
  }
  use()
  assert.equal(g.cash,215)
})

test('the lane lights and fruit baskets expire, pay once per run and raise neighbour tips',()=>{
  const {events,g,step,trigger,arrive,use}=setup()
  trigger('blackout');step(25)
  assert.equal(events.active,false)
  for(const id of ['blackout','spill','spill']){
    trigger(id)
    for(let i=0;i<(id==='spill'?4:3);i++){arrive();use()}
    assert.ok(!events.active)
  }
  assert.equal(g.cash,195+230*2)
  const fruit=events.options().find(s=>s.id==='spill')
  assert.equal(fruit.wins,2)
  assert.equal(fruit.reward,255)
  trigger('spill');step(48)
  assert.equal(g.saves,3)
})

test('no start inside a shop, while wanted, or during a delivery. Knockout removes the party',()=>{
  const {events,g,scene,step}=setup()
  g.shops={inside:true}
  assert.equal(events.start('lost'),false)
  g.shops.inside=false;g.delivery={}
  assert.equal(events.start('lost'),false)
  g.delivery=null;g.heat=1
  assert.equal(events.start('lost'),false)
  g.heat=0
  assert.ok(events.start('lost'))
  g.knockedOut=true;step()
  assert.equal(scene.children.length,0)
  assert.equal(events.active,false)
  assert.equal(g.waypoint,null)
})

test('a street seller and collected fruit avoid existing stalls on both sides of the lane',()=>{
  const pos=city.spawn(0)
  const path=streetCourse({city,pos,yaw:pos.yaw},32,true,()=>.24,'spill')
  const obstacle=path.at(path.stops[0],-.55)
  const equipped={...city,streetProps:()=>[{...obstacle,type:'spice'}]}
  const clear=streetCourse({city:equipped,pos,yaw:pos.yaw},32,true,()=>.24,'spill')
  for(const t of [-2,0,...clear.stops]){
    const p=clear.at(t)
    assert.ok(Math.hypot(p.x-obstacle.x,p.z-obstacle.z)>1.8)
  }
})

test('cancelling never removes a different task’s route or awards a tip',()=>{
  const {events,g,trigger}=setup()
  trigger('blackout')
  const replacement={x:0,z:1,landmark:'curzon'}
  g.waypoint=g.target=replacement
  events.cancel()
  assert.equal(g.waypoint,replacement)
  assert.equal(g.target,replacement)
  assert.equal(g.saves,0)
  assert.equal(events.prompt(),null)
})

test('first-time all-six bonus and neighbourhood level survive the next free-roam session',()=>{
  const initial=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
  const data=new Map([['dhaka-street-events-v1',JSON.stringify({cat:1,snatcher:1,puncture:1,spill:1,lost:1})]])
  const storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)}
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:storage})
  try{
    const {events,g,trigger,arrive,use}=setup()
    const complete=()=>{
      trigger('blackout')
      for(let i=0;i<3;i++){arrive();use()}
    }
    complete()
    assert.equal(g.cash,195+25+500)
    events.reset()
    const option=events.options().find(s=>s.id==='blackout')
    assert.equal(option.wins,1)
    assert.equal(option.reward,195+50)
    complete()
    assert.equal(g.cash,195+25+500+195+50)
  }finally{
    if(initial)Object.defineProperty(globalThis,'localStorage',initial)
    else delete globalThis.localStorage
  }
})
