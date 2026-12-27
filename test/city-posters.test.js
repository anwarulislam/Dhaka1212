import test from 'node:test'
import assert from 'node:assert/strict'
import {load} from '../scripts/city-facade-survey.mjs'
import {posterStrip} from '../src/city-posters.js'
import {shopBay} from '../src/arch-stores.js'
import {Block} from '../src/architecture.js'

const {atlas:{tiles},CityBlock}=await load()

test('pasted ads use the original paper area and finish at all panel widths',()=>{
  const [left,bottom,,top]=tiles.poster0,right=tiles.poster1[2]
  for(const aspect of [.295/.519,2.7/1.67,3.4/1.18,5.1/1.18]){
    const strips=new Set()
    for(let seed=0;seed<700;seed+=12){
      const key=posterStrip(seed,aspect)
      assert.equal(key,posterStrip(seed,aspect))
      strips.add(key)
      const [l,b,r,t]=tiles[key]
      assert.ok(l>=left&&r<=right&&r>l&&b>=bottom&&t<=top&&t>b)
      if(aspect<1)assert.equal((r-l)*4096,128-6)
      const wall=new CityBlock(tiles)
      wall.face(0,0)
      wall.panel(0,0,0,aspect,1,key)
      assert.deepEqual(wall.finish,[7,7,7,7])
      assert.equal(wall.index.length,6)
    }
    assert.ok(strips.size>=(aspect<1?8:4))
  }
})

test('campaign and Explore shutters use the same paper finish and crop',()=>{
  function shutter(Builder,door=10){
    const b=new Builder(tiles)
    b.face(0,0)
    shopBay(b,null,0,6,door,true,93,false)
    return b
  }
  const campaign=shutter(Block),city=shutter(CityBlock)
  assert.deepEqual(campaign.finish.slice(-4),[13,13,13,13])
  for(const door of [5,15])assert.deepEqual(shutter(CityBlock,door).finish.slice(-4),[7,7,7,7])
  assert.deepEqual(city.finish.slice(-4),campaign.finish.slice(-4))
  assert.deepEqual(city.uv,campaign.uv)
  assert.deepEqual(city.uv.slice(-8,-6),tiles[posterStrip(93,6*.68/1.18)].slice(0,2))
})
