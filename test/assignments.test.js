import {saveChoice} from '../src/world-saves.js'
import {startingRide,rideStorage,condition,streetDust} from '../src/ride-condition.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {itinerary,consignment,dispatchChoice,readLife} from '../src/city-errands.js'
import {assignmentScene} from '../src/assignment-scene.js'
import {newWallet,purchase,shopSites} from '../src/shop-stock.js'
import {appraisal,nextService} from '../src/moholla-state.js'

const point={x:8,z:10}
const sites={get:name=>({name,host:point,entry:point,yaw:Math.PI/4})}
test('Nila checks shipment records against the number of crates in her photograph',()=>{
  for(let round=0;round<12;round++){
    const [note,delivery,report]=itinerary('investigation',sites,round)
    assert.equal(note.kind,'dispatch')
    assert.equal(delivery.shoot,'crates')
    const {issued,delivered,short}=consignment(round)
    const {answers}=dispatchChoice(report,round)
    assert.equal(issued-delivered,short)
    assert.equal(answers.filter(a=>a[2]).length,1)
    assert.ok(answers.find(a=>a[2])[1].includes(delivered+' of '+issued))
  }
})
test('Relief deliveries alternate between food and bedding and event shots require distinct weather',()=>{
  for(const round of [0,1,2]){
    const [collect,...stops]=itinerary('relief',sites,round)
    assert.equal(collect.kind,'supplies')
    const matches=stops.map(stop=>dispatchChoice(stop,round).answers.filter(a=>a[2]))
    assert.ok(matches.every(a=>a.length===1))
    assert.notEqual(matches[0][0][0],matches[1][0][0])
  }
  assert.deepEqual(itinerary('rare',sites,1).map(t=>t.light),['Daylight','Monsoon'])
})
test('Wedding guests, Farmgate traders and relief families only appear at the selected place',()=>{
  const scene=new Scene(),controller=assignmentScene(scene)
  const g={time:17,pos:point}
  const [couple,family]=itinerary('wedding',sites,0)
  const [,delivery]=itinerary('investigation',sites,0)
  const [,relief]=itinerary('relief',sites,0)
  for(const stop of [couple,family,delivery,relief]){
    controller.update(g,stop,0);controller.update(g,stop,0)
    assert.equal(scene.children.length,1)
    const root=scene.children[0]
    const people=root.children.filter(o=>o.isGroup)
    assert.equal(people.length,stop.shoot==='family'?4:2)
    if(stop===couple)assert.deepEqual(people.map(o=>o.userData.cut),[2,3])
    scene.updateMatrixWorld()
    root.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite)))
    controller.update({...g,pos:{x:1000,z:2000}},stop,0)
    assert.equal(scene.children.length,0)
  }
  controller.clear()
})

test('Driving distance and wet roads affect grime. A hand wash is saved and restores resale value',()=>{
  const dry=streetDust(0,10,100,0)
  assert.equal(dry,streetDust(0,-10,100,0))
  assert.equal(dry,streetDust(dry,0,100,1))
  assert.ok(streetDust(0,10,100,1)>dry)
  assert.equal(streetDust(.9,40,1000,1),1)
  const ride={type:'bike',damage:0,tune:true,tyres:true,paint:0x136979,dirt:.8}
  const saved=readLife(JSON.stringify({garage:{bike:ride}})).garage.bike
  assert.equal(saved.dirt,.8)
  const value=appraisal('bike',saved)
  assert.equal(nextService(saved)[2],'dirt')
  let updated,display
  saved.obj={userData:{setDirt:amount=>display=amount}}
  const g={...newWallet(),outings:{recordRide:car=>updated=car.dirt}}
  const shop=shopSites({district:()=>'',nearest:()=>({edge:{name:'Mirpur'}})}).find(s=>s.id==='garage')
  assert.equal(purchase(g,shop,'wash',saved).cost,45)
  assert.equal(updated,0);assert.equal(display,0)
  assert.ok(appraisal('bike',saved)>value)
  const after=g.cash
  assert.equal(purchase(g,shop,'wash',saved).error,'Already clean')
  assert.equal(g.cash,after)
})

test('Loading a slot keeps purchased and starter vehicles separate, including a workshop respray',()=>{
  const portfolio=readLife()
  const car=startingRide(portfolio,'bike',{color:0xeedecc})
  const personal=rideStorage(portfolio,car)
  const ride={type:'bike',owned:true,paint:0xff3311,damage:.3,dirt:.45,tyres:true}
  portfolio.rides.push('bike')
  personal.bike={...condition({...car,dirt:.19,paint:0x313131}),swatch:car.swatch}
  rideStorage(portfolio,ride).bike=condition(ride)
  assert.equal(rideStorage(portfolio,{type:'bike'}),undefined)
  const state=readLife(JSON.stringify(portfolio))
  const choice=saveChoice({city:{district:()=>'Gulshan'},type:'bike',body:ride,persona:0})
  const restored=startingRide(state,'bike',choice)
  assert.ok(restored.owned)
  assert.deepEqual(condition(restored),condition(ride))
  const starter=startingRide(state,'bike',{color:car.swatch})
  assert.equal(starter.paint,0x313131)
  assert.equal(starter.dirt,.19)
  assert.equal(startingRide(state,'bike',{color:0xeeee33}).paint,0xeeee33)
  assert.equal(startingRide(state,'sedan',choice).owned,undefined)
})
