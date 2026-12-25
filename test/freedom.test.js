import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {createCombat} from '../src/combat.js'
import {createWalker} from '../src/streetlife-people.js'

function fixture({open,range=1.03,hz=60,id=0}={}){
  const scene=new Scene(),hero=createWalker(id),person=createWalker(7)
  scene.add(hero,person)
  person.position.set(0,0,-range)
  person.userData.street=true
  const g={yaw:0,camYaw:0,type:'foot',persona:0,pos:hero.position,time:0,speed:0,rep:0,heat:0,
    keys:new Set(),ledger:{injury:0},traffic:{walkers:[person],parked:[],drivers:[]}}
  const combat=createCombat(g,scene,[hero],open)
  const tick=n=>{
    for(let i=0;i<n;i++){
      g.time+=1/hz
      hero.userData.travel(0,1/hz,g.time)
      combat.update(1/hz)
    }
  }
  return {combat,g,hero,person,tick,ball:()=>scene.getObjectByName('street-cricket-ball')}
}
test('a ball leaves the hand, contacts a pedestrian once and settles for another pickup',()=>{
  for(const [id,hz] of [[1,20],[0,60],[2,120]]){
    const {combat,g,hero,tick,ball}=fixture({range:2.36,hz,id})
    assert.equal(combat.action('KeyZ'),true)
    assert.equal(g.ballState,'pick')
    tick(hz)
    assert.equal(g.ballState,'held')
    assert.ok(ball().position.y>1)
    assert.ok(hero.getObjectByName('rightFingers').rotation.z<-.8)
    assert.ok(combat.action('KeyZ'))
    tick(Math.ceil(hz*.27))
    assert.equal(g.ballState,'air')
    assert.equal(g.hits,0)
    tick(hz*4)
    assert.equal(g.hits,1)
    assert.equal(g.heat,1)
    assert.equal(g.ballState,'ground')
    assert.ok(Math.abs(ball().position.y-.043)<.001)
    combat.reset()
    assert.equal(ball().visible,false)
    assert.equal(g.ballState,'absent')
  }
})

test('a throw cannot pass through walls, mounted passengers or protected residents',()=>{
  for(const obstacle of ['wall','car','protected']){
    const {combat,g,person,tick,ball}=fixture({range:3.4,open:(x,z)=>obstacle!=='wall'||z> -1.5})
    if(obstacle==='car')g.traffic.drivers.push({pos:{x:0,y:0,z:-2},type:'car',w:2,l:1,yaw:0})
    if(obstacle==='protected')person.userData.protected=true
    combat.action('KeyZ');tick(46);combat.action('KeyZ')
    for(let k=0;k<254;k++){
      tick(1)
      if(obstacle!=='protected')assert.ok(ball().position.z>=-1.5)
    }
    assert.equal(g.hits,0)
    assert.equal(g.ballState,'ground')
    assert.equal(combat.action('KeyZ'),false)
    g.pos.x=ball().position.x;g.pos.z=ball().position.z+.43
    assert.equal(combat.action('KeyZ'),true)
    tick(45)
    assert.equal(g.ballState,'held')
    g.type='car';tick(1)
    assert.equal(g.ballState,'absent')
    assert.equal(ball().visible,false)
  }
})

test('a grapple has a reach limit, can be released, and a shove separates the pair',()=>{
  const {combat,g,person,tick}=fixture()
  assert.ok(combat.action('KeyX'))
  tick(16)
  assert.ok(g.grappling&&person.userData.engaged)
  assert.ok(Math.abs(person.position.z+.71)<.05)
  assert.equal(g.hits,0)
  g.keys.add('KeyK');tick(3);g.keys.clear()
  assert.equal(g.grappling,false)
  assert.equal(g.hits,0)
  assert.ok(combat.action('KeyX'))
  tick(12)
  assert.ok(combat.action('KeyX'))
  tick(20)
  assert.equal(g.grappling,false)
  assert.equal(g.hits,1)
  assert.ok(person.position.z< -1.32)
  assert.equal(combat.action('KeyX'),false)
  combat.reset()
  person.position.z=-.94
  assert.ok(combat.action('KeyX'))
  tick(152)
  assert.equal(g.grappling,false)
  assert.equal(g.health,100)
})

test('grappling respects obstructions and occupied hands',()=>{
  const {combat,g,person}=fixture({open:(x,z)=>z>-.4||z<-.6})
  assert.equal(combat.action('KeyX'),false)
  person.position.z=-.33
  for(const state of ['delivery','seat','knockedOut','onTrain']){
    g[state]=true
    assert.equal(combat.action('KeyX'),false)
    assert.equal(combat.action('KeyZ'),false)
    g[state]=false
  }
  person.userData.protected=true
  assert.equal(combat.action('KeyX'),false)
})

test('double-tap evasion sweeps the whole path, observes cooldown and cancels on detention',()=>{
  for(const hz of [20,60,120]){
    const {combat,g,tick}=fixture({hz,open:x=>x<.44})
    assert.equal(combat.action('KeyD'),false)
    assert.equal(combat.action('KeyD'),false)
    tick(hz/10)
    assert.ok(combat.action('KeyD'))
    tick(hz/2)
    assert.ok(g.pos.x>.36&&g.pos.x<.44)
    assert.equal(g.dodging,false)
    combat.action('KeyA');tick(1)
    assert.equal(combat.action('KeyA'),false)
    tick(hz/2)
    combat.action('KeyA');tick(1)
    assert.ok(combat.action('KeyA'))
    g.traffic.patrol={detained:true};tick(1)
    assert.equal(g.dodging,false)
  }
})

test('persistent injury limits passive regeneration until care without removing purchased health',()=>{
  const {g,combat,tick}=fixture()
  for(let i=3;i>=0;i--){
    g.ledger.injury=i
    combat.reset(79)
    tick(240)
    assert.equal(g.health,100-i*5)
    assert.equal(g.regenCap,g.health)
  }
  g.ledger.injury=3;tick(100)
  assert.equal(g.health,100)
})

import {benchPlan,nearbySeat} from '../src/freedom-seats.js'
import {sites as du} from '../src/landmark-du.js'
import {sites as old} from '../src/landmark-old.js'
import {compileSite} from '../src/landmark-kit.js'
import {sitesFor} from '../src/landmarks.js'

test('all 51 seat anchors match authored landmarks and keep a clear standing exit',()=>{
  const sites=sitesFor({nearest:(x,z)=>({x,z})},[...du,...old])
  let count=0
  for(const site of sites){
    const plan=benchPlan(site.id)
    if(!plan.length)continue
    const {blocks}=compileSite(site,false)
    for(const {x,z,yaw} of plan){
      const tag=site.id+' ('+x+', '+z+')'
      const match=blocks.elements.find(v=>v.kind===0&&Math.abs(v.x-x)<.001&&Math.abs(v.z-z)<.001&&
        Math.abs(v.c-Math.cos(yaw))<.001&&Math.abs(v.s-Math.sin(yaw))<.001&&v.d>=.27&&v.d<=.31)
      assert.ok(match,'missing bench at '+tag)
      const {g,combat}=fixture()
      g.landmarks={find:()=>site}
      const t=[1,-1].find(s=>blocks.height(x+.91*s*Math.sin(yaw),z+.91*s*Math.cos(yaw))!=null)
      assert.ok(t,'unreachable '+tag)
      const p=site.world([x+.91*t*Math.sin(yaw),z+.91*t*Math.cos(yaw)])
      g.pos.set(p.x,0,p.z)
      const origin=g.pos.clone()
      assert.ok(nearbySeat(g))
      assert.ok(combat.action('KeyY'))
      assert.ok(g.seat.bench)
      assert.ok(Math.abs(g.seat.height+g.seat.y-.51)<.011)
      assert.deepEqual(g.pos,origin)
      assert.equal(g.speed,0)
      assert.equal(combat.action('KeyX'),false)
      g.pos.y=4
      assert.equal(nearbySeat(g),undefined)
      count++
    }
  }
  assert.equal(count,51)
})
