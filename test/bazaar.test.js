import {test} from 'node:test'
import assert from 'node:assert/strict'
import {BIPONI_COUNTERS as stalls,BIPONI_SPAWN as spawn,biponiHeight,GALLERY} from '../src/biponi-layout.js'
import {walkingRoute,canWalk} from '../src/bazaar-routes.js'
import {readPass,toggle,solved,phoneBoard,order} from '../src/bazaar-stock.js'
import {regulars,handover} from '../src/bazaar-favours.js'

test('the directory routes between every pair of counters and from interrupted walks',()=>{
  const starts=[...stalls,spawn]
  for(let x=-7;x<=7;x+=2)for(let z=-10;z<=10;z+=2){
    for(const prev of [0,GALLERY,-z*GALLERY/7.4].filter(v=>v>=0&&v<=GALLERY)){
      const y=biponiHeight(x,z,prev)
      if(y!=null)starts.push({x,y,z})
    }
  }
  for(const from of starts)for(const to of stalls){
    let here=from
    const route=walkingRoute(from,to)
    for(const p of route){
      assert.ok(canWalk(here,p))
      here=p
    }
    assert.equal(here,to,JSON.stringify([from,to]))
  }
  assert.ok(!canWalk(stalls[3],stalls[4]),'No crossing the open atrium')
})

test('daily keypad puzzles are solvable, reversible and do not wrap on the sides',()=>{
  for(let d=1000;d<1100;d++){
    const start=phoneBoard(d)
    assert.notEqual(start,solved)
    assert.equal([d%9,(d+5)%9,(d+7)%9].reduce(toggle,start),solved)
    for(let i=0;i<9;i++)assert.equal(toggle(toggle(start,i),i),start)
  }
  assert.equal(toggle(0,2),4+2+32)
})
test('snacks use bag capacity, wallet, spices and outdoor health and energy',()=>{
  const g={cash:100,health:10,time:25},bag={masala:1,tea:7}
  assert.ok(order(g,bag,'sherbet',true).error)
  assert.equal(g.cash,100)
  assert.ok(order(g,bag,'fuchka',false).receipt)
  assert.equal(g.cash,55)
  assert.equal(g.health,65)
  assert.equal(g.energyUntil,85)
  assert.ok(order(g,bag,'chotpoti',true).receipt)
  assert.equal(bag.chotpoti,1)
  assert.equal(g.cash,15)
  assert.ok(order(g,bag,'fuchka',false).error)
  assert.equal(g.cash,15)
})
test('only a matching gift is consumed and a reload cannot repeat a daily tip',()=>{
  const bag={},g={cash:500,rep:0,clock:{ordinal:41},outings:{bag}}
  const pass=readPass('invalid')
  for(const [i,[,,key]] of regulars.entries()){
    assert.equal(handover(g,pass,i),false)
    assert.ok(order(g,bag,key,true).receipt)
    assert.ok(handover(g,pass,i))
    assert.equal(bag[key],0)
    bag[key]=1
    assert.equal(handover(g,readPass(JSON.stringify(pass)),i),false)
    assert.equal(bag[key],1)
    bag[key]=0
  }
  assert.equal(g.cash,500+6*35)
  assert.equal(g.rep,72)
  bag[regulars[1][2]]=1;g.clock.ordinal++
  assert.ok(handover(g,pass,1))
  const data=readPass('{"stamps":{"bad":true,"books":true,"salon":false},"riddle":1,"repair":1.3,"gifts":{}}')
  assert.deepEqual(data.stamps,{books:true})
  assert.equal(data.repair,-1)
  assert.equal(data.riddle,1)
})
