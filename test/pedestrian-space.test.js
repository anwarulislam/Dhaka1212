import test from 'node:test'
import assert from 'node:assert/strict'
import {pedestrianSpace} from '../src/pedestrian-space.js'

test('an imported building respects foot and handlebar clearance across grid cells',()=>{
  const space=pedestrianSpace({data:{bounds:[-60,-60,60,60]},isWater:()=>false})
  const remove=space.register([],[[{x:12.1,y:1},{x:16,y:1},{x:16,y:7},{x:12.1,y:7}]])
  assert.equal(space.canStand(11.9,4),false)
  assert.equal(space.canStand(11.75,4),true)
  assert.equal(space.solid(11.75,4,.4),true)
  assert.equal(space.solid(11.75,4,.345),false)
  assert.equal(space.solid(11.8,.7,.4),false)
  assert.equal(space.solid(13,5,.14),true)
  remove()
  assert.equal(space.solid(11.75,4,.4),false)
})
