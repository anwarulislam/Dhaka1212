import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {readCity} from '../src/city.js'
import {readLife} from '../src/city-errands.js'
import {rallyRoutes} from '../src/rally-routes.js'
import {clock,courseData,locate,sample,crossed,targetSeconds,settle} from '../src/rally-rules.js'

const city=readCity(JSON.parse(readFileSync('public/dhaka/streets.json')))
const [lake,stadium,bazar]=rallyRoutes(city).map(courseData)
test('every street course spans its whole graph route and includes each sharp turn',()=>{
  for(const course of [lake,stadium,bazar]){
    assert.equal(course.gates.at(-1).s,course.length)
    assert.equal(course.gates.at(-1).finish,true)
    assert.equal(course.gates.filter(g=>g.finish).length,1)
    for(const t of course.turns)assert.ok(course.gates.some(g=>Math.abs(g.s-t.s)<.001))
    let previous=course.start
    for(const [i,gate] of course.gates.entries()){
      assert.ok(gate.s-previous.s>75&&gate.s-previous.s<136)
      assert.ok(Math.abs(locate(course,gate,i).s-gate.s)<.001)
      assert.ok(Math.abs(Math.hypot(gate.dx,gate.dz)-1)<.0001)
      previous=gate
    }
  }
  assert.equal(stadium.turns[0].right,false)
  assert.equal(bazar.turns[0].right,true)
})
test('crossing backwards, missing the approach or skipping a gate never scores',()=>{
  const g=lake.gates.at(-1),a=sample(lake.points,lake.length-1)
  const b={x:g.x+g.dx,z:g.z+g.dz}
  assert.equal(crossed(b,a,g),true)
  assert.equal(crossed(a,b,g),false)
  assert.equal(crossed(b,a,lake.gates[0]),false)
  assert.equal(crossed({x:b.x+g.dz*18,z:b.z-g.dx*18},a,g),false)
  assert.ok(locate(lake,g,0).s<lake.gates[2].s)
})
test('chase and clean rewards are independent, repeat visits retain their best time',()=>{
  const result=settle(lake,{time:23,rivalTime:34,chase:true})
  assert.equal(result.payout,470+125+450)
  const assisted=settle(lake,{time:26,rivalTime:25,chase:true,assisted:true,recovered:1},result.record)
  assert.equal(assisted.payout,Math.round(470*.38))
  assert.equal(assisted.personal,false)
  const restored=readLife(JSON.stringify({cup:{'hatirjheel/bike':assisted.record},teaRuns:['hatirjheel']}))
  assert.deepEqual(restored.cup['hatirjheel/bike'],{wins:1,runs:2,clean:true,escaped:true,best:23})
  assert.deepEqual(restored.teaRuns,['hatirjheel'])
  assert.deepEqual(readLife('{"friends":{}}').cup,{})
  assert.equal(settle(lake,{time:20,rivalTime:25,hits:1}).payout,470)
})
test('rematch pace follows the best clean or penalised time without slowing down after a loss',()=>{
  const pace=targetSeconds(stadium,'sedan')
  assert.equal(pace,targetSeconds(stadium,'sedan',{wins:0,best:100}))
  assert.ok(targetSeconds(stadium,'sedan',{wins:1,best:42})<pace)
  assert.ok(targetSeconds(stadium,'sedan',{wins:2,best:42})<42)
  assert.equal(clock(59.99),'1:00.0')
})
