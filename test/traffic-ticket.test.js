import test from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {createPatrol} from '../src/city-patrol.js'
import {newLedger} from '../src/para-life.js'

function setup(){
  const parked=[{type:'sedan',rig:new Group()}]
  const alerts=[],news=[],saved=[],history=[]
  const street={width:10}
  const city={surface:()=>({edge:street}),district:()=> 'Mirpur',footpaths:{canStand:()=>true}}
  const cop={pos:{x:0,y:0,z:15},yaw:0,active:true,rig:{visible:true},obj:{userData:{}}}
  const patrol=createPatrol({city,cops:[cop],walkers:[],drivers:[],parked,overlap:()=>false,routine(){}})
  const car={type:'sedan',owned:true,damage:.47,tune:true,paint:0x913215,tyres:true,rig:new Group()}
  const scene=new Group()
  scene.add(car.rig,parked[0].rig)
  const g={type:'sedan',body:car,city,pos:{x:0,y:0,z:0},time:0,clock:{ordinal:74},cash:450,
    speed:18,heat:0,contacts:1,ledger:newLedger(),outings:{portfolio:{rides:['sedan']},recordRide:ride=>history.push(ride)},
    alert:t=>alerts.push(t),alap:{news:t=>news.push(t)},saveWallet:()=>saved.push(g.cash),
    toFoot(){g.type='foot';parked.push(g.body);g.lastRide=g.body;g.body={type:'foot'}}}
  function run(seconds,hz=60){
    for(let i=0;i<Math.round(seconds*hz);i++){
      g.time+=1/hz
      patrol.update(1/hz,g,[])
    }
  }
  return {g,street,cop,car,patrol,parked,alerts,news,saved,history,scene,run}
}
test('sustained speeding in an officer’s sight gives warning and a single itemized ticket',()=>{
  for(const hz of [20,60,120]){
    const {g,patrol,run,alerts,news,saved}=setup()
    run(.6,hz)
    assert.equal(g.cash,450)
    assert.match(alerts[0],/40 km\/h/)
    g.speed=10
    run(1,hz)
    assert.equal(g.cash,450)
    g.speed=18
    run(2.2,hz)
    assert.equal(g.cash,370)
    assert.equal(g.heat,0)
    assert.match(g.ledger.log[0],/Speeding/)
    assert.match(news[0],/Mirpur.*65 km\/h/)
    patrol.reset(true)
    run(12,hz)
    assert.deepEqual(saved,[370])
    assert.equal(news.length,1)
    assert.equal(g.type,'sedan')
  }
})
test('traffic checks respect visibility, context, wider streets and available funds',()=>{
  for(const condition of ['wall','inactive','invisible','story','race','rally','passenger','highway']){
    const {g,run,cop,street,news}=setup()
    if(condition==='wall')g.city.footpaths.canStand=()=>false
    if(condition==='inactive')cop.active=false
    if(condition==='invisible')cop.rig.visible=false
    if(condition==='story')g.story=true
    if(condition==='race')g.race=1
    if(condition==='rally')g.rally={active:true}
    if(condition==='passenger')g.alap.riding=true
    if(condition==='highway')street.width=18
    run(4)
    assert.equal(g.cash,450,condition)
    assert.equal(news.length,0)
  }
  const {g,run}=setup()
  g.cash=12;run(3)
  assert.equal(g.cash,0)
  assert.match(g.ledger.log[0],/৳12/)
})
test('capture tows the exact owned car once and preserves its upgrades and paid recovery record',()=>{
  const {g,car,parked,history,patrol,scene,run}=setup()
  g.heat=2
  assert.ok(patrol.capture(g))
  assert.equal(patrol.capture(g),false)
  assert.equal(g.type,'foot')
  assert.equal(g.lastRide,null)
  assert.equal(car.rig.parent,null)
  assert.equal(parked.length,1)
  assert.equal(parked[0].rig.parent,scene)
  assert.deepEqual(history,[car])
  assert.equal(history[0].damage,.47)
  assert.deepEqual(newLedger(JSON.parse(JSON.stringify(g.ledger))).impound,{sedan:{fine:250,day:74}})
  assert.equal(g.cash,450)
  run(6.5)
  assert.equal(g.cash,300)
  assert.equal(g.heat,0)
  assert.equal(g.ledger.impound.sedan.fine,250)
  assert.equal(patrol.detained,false)
})
test('a custody appeal waives the personal fine only, surrender and non-owned rides avoid towing',()=>{
  const held=setup()
  held.g.heat=1
  held.patrol.capture(held.g)
  assert.ok(held.patrol.appeal(held.g))
  assert.equal(held.g.cash,450)
  assert.equal(held.g.ledger.impound.sedan.fine,200)
  for(const mode of ['surrender','loan','unlisted','passenger']){
    const {g,patrol,history,scene,car}=setup()
    g.heat=1
    if(mode==='loan')car.owned=false
    if(mode==='unlisted')g.outings.portfolio.rides=[]
    if(mode==='passenger')g.alap.riding=true
    assert.ok(mode==='surrender'?patrol.surrender(g):patrol.capture(g))
    assert.equal(car.rig.parent,scene)
    assert.equal(g.body,car)
    assert.deepEqual(g.ledger.impound,{})
    assert.equal(history.length,0)
  }
})
