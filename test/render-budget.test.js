import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readCity} from '../src/city.js'
import {districtMesh} from '../src/city-road.js'
import {createRenderBudget} from '../src/render-budget.js'

test('sustained overload steps down twice, stable headroom restores full size',()=>{
  const scale=createRenderBudget()
  let now=0
  function run(n,ms){
    let value
    for(let i=0;i<n;i++)value=scale(true,now+=ms)
    return value
  }
  assert.equal(run(100,17),1)
  assert.equal(run(1,820),1)
  assert.equal(run(50,35),1)
  assert.equal(run(10,35),.875)
  assert.equal(run(160,35),.75)
  assert.equal(run(220,25),.75)
  assert.equal(run(240,17),.875)
  assert.equal(run(240,17),1)
})

test('photo mode bypasses adaptation without losing the driving budget',()=>{
  const scale=createRenderBudget()
  for(let i=0;i<=120;i++)scale(true,i*40)
  assert.equal(scale(true,4840),.75)
  assert.equal(scale(false,4900),1)
  assert.equal(scale(true,6500),.75)
})

test('staged road building returns a coherent intersection only after all layers finish',()=>{
  const city=readCity({
    nodes:[-50,0,0,0,50,0,0,-50,0,50],
    edges:[0,1,2,0,1,2,2,0,3,1,2,0,1,4,2,0],
    water:[],green:[],streets:['Test avenue'],types:['minor','secondary','primary']
  })
  const task=districtMesh(city,{x:0,z:0})
  const parts=[]
  let frame
  while(!(frame=task.next()).done)parts.push(frame.value)
  assert.ok(parts.length>=2&&parts.every(v=>v===undefined))
  const {geo,sidewalk,markings,railing}=frame.value
  assert.equal(geo.attributes.position.count,geo.attributes.laneDist.count)
  assert.equal(railing.index.count,0)
  for(const layer of [geo,sidewalk,markings]){
    assert.ok(layer.index.count>0&&layer.index.count%3===0)
    assert.ok(layer.index.array.every(i=>i<layer.attributes.position.count))
    for(const a of Object.values(layer.attributes))assert.ok(a.array.every(Number.isFinite))
  }
})
