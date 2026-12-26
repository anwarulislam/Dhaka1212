import test from 'node:test'
import assert from 'node:assert/strict'
import {compileSite} from '../src/landmark-kit.js'
import {approachGardens} from '../src/airport-three-gardens.js'
import {drives} from '../src/gateway-paths.js'

test('Airport gardens keep the highway, flyover, ground shuttle and bridge landing clear',()=>{
  const gardens=compileSite({x:0,z:0,build:approachGardens},'asset')
  const trees=gardens.blocks.elements
  assert.ok(trees.length>130)
  for(const line of drives)for(const p of line)for(const offset of [-9,-7,0,7,9]){
    const x=p.x+offset*Math.cos(p.yaw),z=p.z-offset*Math.sin(p.yaw)
    assert.equal(gardens.blocks.height(x,z,0,.38),0,'Road verge obstruction at '+[x,z])
  }
  const c=Math.cos(2.18),s=Math.sin(2.18)
  for(let u=77;u<=83;u++)for(let v=91;v<114;v++)assert.equal(gardens.blocks.height(1115+c*u+s*v,-9240-s*u+c*v,0),0)
  const triangles=gardens.node.children.reduce((n,m)=>n+(m.geometry.index?.count??m.geometry.attributes.position.count)/3*(m.count||1),0)
  assert.ok(triangles<25000)
  gardens.dispose()
})
