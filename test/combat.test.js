import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {createWalker} from '../src/streetlife-people.js'
import {createCombat} from '../src/combat.js'
const scene=new T.Scene(),hero=createWalker(0),person=createWalker(6),near=createWalker(5),friend=createWalker(1)
scene.add(hero,person,near,friend)
person.userData.street=near.userData.street=true
friend.position.z=-.61
const g={time:0,keys:new Set(),persona:0,yaw:0,pos:hero.position,rep:120,heat:0,speed:0,body:{l:2.1,w:.8},type:'foot',recover(){this.recovered=true},alert(){}}
const combat=createCombat(g,scene,[hero])
function reset(){
  combat.reset()
  g.time=0;g.heat=0;g.rep=120;g.recovered=false;g.type='foot';g.speed=0
  hero.position.set(0,0,0);person.position.set(0,0,-1.04);person.rotation.y=Math.PI
  near.position.set(1.97,0,-1.05);g.keys.clear()
}
function ticks(n,dt=1/60){
 for(let i=0;i<n;i++){
  g.time+=dt;hero.userData.idle(g.time)
  combat.update(dt)
 }
}

test('punch timing, bystander response, blocking, counterattack and recovery',()=>{
  reset()
  ticks(1);assert.equal(g.canHit,true)
  combat.attack();ticks(8);assert.equal(g.hits,0)
  ticks(5);assert.equal(g.hits,1);assert.equal(g.combo,1)
  assert.ok(g.rep>120&&g.heat>0);assert.ok(near.userData.engaged);assert.ok(person.userData.engaged);assert.ok(!friend.userData.engaged)
  g.keys.add('KeyK');ticks(82);assert.equal(g.health,100);g.keys.delete('KeyK')
  ticks(80);assert.ok(g.health<100)
  ticks(430);assert.equal(g.recovered,true);assert.equal(g.health,100)
})

test('a held attack chains three hits and the opponent recovers',()=>{
  reset()
  g.keys.add('KeyJ');ticks(76);g.keys.clear()
  assert.equal(g.hits,3);assert.equal(g.combo,3)
  ticks(130);assert.ok(person.position.z< -2)
  ticks(240);assert.equal(person.userData.engaged,false)
})

test('a target behind the player is out of reach',()=>{
  reset()
  person.position.set(0,0,1);combat.attack();ticks(40);assert.equal(g.hits,0)
})

test('one impact registers one hit and alerts police',()=>{
  reset()
  g.type='bike';g.speed=13;ticks(1);assert.equal(g.hits,1);assert.equal(g.heat,1)
  ticks(5);assert.equal(g.hits,1);ticks(150);assert.ok(person.position.z< -2)
})

test('low frame rates retain the full three-hit combo',()=>{
  reset()
  g.keys.add('KeyJ');ticks(18,.075);assert.equal(g.hits,3)
})

test('a lined jacket cushions counters and gym wraps make a three-hit driver knockout possible',()=>{
  for(const equipped of [false,true]){
    reset()
    g.perks=equipped?['lining','wraps']:[]
    combat.confront(person)
    ticks(84)
    assert.equal(g.health,equipped?82:76)
    reset()
    combat.confront(person)
    g.keys.add('KeyJ')
    ticks(74);g.keys.clear()
    assert.equal(g.hits,3)
    ticks(15)
    const pelvis=person.children[0].skeleton.getBoneByName('pelvis')
    assert.equal(pelvis.position.y<.35,equipped)
  }
  delete g.perks
})
