import test from 'node:test'
import assert from 'node:assert/strict'
import {blockDistance,visibility,travelLead,blockPlan,contactRadius} from '../src/city-build-stream.js'

test('a jump prioritises all adjoining collision shells before decoration',()=>{
  const queue=blockPlan(new Map(),0,0,'High',{x:0,z:0})
  const now=[]
  while(queue.at(-1)?.immediate)now.push(queue.pop())
  assert.equal(now.length,4)
  assert.ok(now.every(t=>!t.detail&&t.d===0))
  assert.deepEqual(new Set(now.map(t=>t.key)),new Set([-10001,-10000,-1,0]))
  assert.ok(queue.every(task=>task.detail||task.d>contactRadius))
  assert.ok(queue.some(task=>task.detail))
})

test('look-ahead follows fast travel and clears stale velocity on teleport or zero elapsed time',()=>{
  const p={x:2,z:48}
  assert.deepEqual(travelLead(2,48,2,18,0),p)
  assert.deepEqual(travelLead(2,48,2,-1200,.2),p)
  assert.deepEqual(travelLead(2,48,2,46,2),p)
  assert.deepEqual(travelLead(2,48,2,6,.4),{x:2,z:86})
  assert.ok(travelLead(2,48,2,61,.5).z<48)
  assert.deepEqual(travelLead(2,48,undefined,undefined,.2),p)
})

test('a moving stream prebuilds the next view without extending the visible shell radius',()=>{
  const normal=blockPlan(new Map(),40,40,'Ultra',{x:40,z:40}).reverse()
  const fast=blockPlan(new Map(),40,40,'Ultra',{x:78,z:40}).reverse()
  const shells=list=>list.filter(t=>!t.detail).map(t=>t.key)
  assert.deepEqual(new Set(shells(normal)),new Set(shells(fast)))
  assert.ok(shells(fast).indexOf(2)<shells(fast).indexOf(-2))
  assert.equal(normal.find(t=>t.key===2&&t.detail),undefined)
  assert.ok(fast.find(t=>t.key===2&&t.detail))
})

test('detail tasks follow their shell, ready cells are reused, all quality levels honour distance limits',()=>{
  const active=new Map([[0,{ready:true}],[-1,{ready:false}]])
  for(const level of ['Performance','High','Ultra']){
    for(const [x,z] of [[.04,-8],[72,13],[-3680,-5009]]){
      const work=blockPlan(active,x,z,level,{x:x+36,z:z-4}).reverse()
      const known=new Set(active.keys()),completed=new Set()
      for(const task of work){
        assert.equal(task.d,blockDistance(x,z,task.ix,task.iz))
        assert.ok(task.d<=visibility(level).radius)
        assert.notEqual(task.key,0)
        if(task.detail){
          assert.ok(known.has(task.key))
          assert.ok(!completed.has(task.key))
          completed.add(task.key)
        }else{
          assert.ok(!known.has(task.key))
          known.add(task.key)
        }
      }
    }
  }
})
