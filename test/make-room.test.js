import test from 'node:test'
import assert from 'node:assert/strict'
import {createFooting} from '../src/make-room.js'

const {hypot}=Math
// A person with a radius, who may come to a stop on top of the player.
const person=(x,z,r=.42)=>({x,z,r,blocked(X,Z){return hypot(X-this.x,Z-this.z)<this.r}})
const rig=(parts,walkable)=>{
  const g={type:'foot',seat:null,pos:{x:0,z:0}}
  return {g,feet:createFooting(g,parts,walkable)}
}
const step=(g,feet,yaw,d=.045)=>{
  const x=g.pos.x-Math.sin(yaw)*d,z=g.pos.z-Math.cos(yaw)*d
  if(feet.blocked(x,z))return false
  g.pos.x=x;g.pos.z=z;return true
}

test('nobody is locked in by somebody who sits down on the same spot',()=>{
  for(let k=0;k<16;k++){
    const {g,feet}=rig([person(.1,.05)])
    for(let i=0;i<40;i++)step(g,feet,k*Math.PI/8)
    assert.ok(hypot(g.pos.x,g.pos.z)>1.7,'held in direction '+k)
  }
})

test('from outside a person is still in the way',()=>{
  const {g,feet}=rig([person(0,-1)])
  for(let i=0;i<60;i++)step(g,feet,0)
  assert.ok(g.pos.z>-.6&&g.pos.z<-.5)
  // Standing inside one part opens nothing in another.
  const wall={blocked:(x,z)=>z<-.3},two=rig([person(0,0),wall])
  for(let i=0;i<60;i++)step(two.g,two.feet,0)
  assert.ok(two.g.pos.z>=-.3)
})

test('who stands still steps aside, by the shortest way that is free',()=>{
  const guest=person(5,5),{g,feet}=rig([guest])
  feet.update(.1);assert.deepEqual(g.pos,{x:0,z:0})
  guest.x=.2;guest.z=0
  let longest=0
  for(let i=0;i<120;i++){const x=g.pos.x,z=g.pos.z;feet.update(1/60);longest=Math.max(longest,hypot(g.pos.x-x,g.pos.z-z))}
  assert.equal(feet.solid(g.pos.x,g.pos.z),false)
  assert.ok(hypot(g.pos.x,g.pos.z)<.5);assert.ok(longest<.03,'a jump of '+longest)
  // Not through a wall.
  const shut=rig([person(.2,0)],(x,z)=>x>-.05)
  for(let i=0;i<120;i++)shut.feet.update(1/60)
  assert.ok(shut.g.pos.x>-.05);assert.equal(shut.feet.solid(shut.g.pos.x,shut.g.pos.z),false)
})

test('a visitor in a chair or in a vehicle is left alone',()=>{
  const {g,feet}=rig([person(0,0)])
  g.seat={};for(let i=0;i<60;i++)feet.update(1/60);assert.deepEqual(g.pos,{x:0,z:0})
  g.seat=null;g.type='car';for(let i=0;i<60;i++)feet.update(1/60);assert.deepEqual(g.pos,{x:0,z:0})
  g.type='foot';for(let i=0;i<60;i++)feet.update(1/60,true);assert.deepEqual(g.pos,{x:0,z:0})
  // With no free spot around, nothing happens and nothing breaks.
  const boxed=rig([{blocked:()=>true}]);boxed.feet.update(.1);assert.deepEqual(boxed.g.pos,{x:0,z:0})
})
