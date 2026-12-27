import test from 'node:test'
import assert from 'node:assert/strict'
import {freshCity,paper,passenger} from './metro-stage.js'
import {stationsFor,ticketFare} from '../src/transit-routes.js'
import {doorAt,platformHeight,platformTrain,sideOf,spots,visitStation} from '../src/transit-platform.js'

const city=freshCity(),stations=stationsFor(city),byId=id=>stations.find(s=>s.id===id)
test('all thirty-two platforms line up with the waiting carriage in both directions',()=>{
  for(const station of stations)for(const sign of [-1,1]){
    const v=visitStation(station),side=sideOf(station,sign),{plan}=v
    v.enter(spots.platform(plan,side));v.service=platformTrain(station,sign,null,{phase:'in'})
    assert.equal(v.zone,'platform');assert.equal(v.side,side);assert.equal(v.y,platformHeight(station))
    assert.ok(!v.door(),'nobody boards a moving train')
    while(v.service.open<1)v.service.advance(1/24)
    assert.equal(v.service.at,station.at)
    // An open door in front of the player at each of the 24, and none between.
    for(let car=0;car<6;car++)for(let door=0;door<4;door++){
      const at=doorAt(car,side,door)
      v.follow(plan.hub.world(side*5,at),0);assert.equal(v.door()?.car,car,station.id+' car '+car)
      v.follow(plan.hub.world(side*5,at+1.947),0);assert.equal(v.door(),null)
    }
  }
})

test('walking and express tickets charge once, with platform exits, direction changes and cancellation',async t=>{
  paper(t)
  const g=await passenger(city,{cash:10}),{transit}=g,origin=byId('mirpur-10'),{door}=origin.gates[0]
  const fare=id=>ticketFare('mirpur-10',id),rows=()=>transit.options().filter(o=>o.id.startsWith('rail-')).map(o=>o.id)
  g.pos.set(door.x,.13,door.z)
  transit.select('metro-platform')
  assert.ok(transit.onPlatform&&!transit.riding);assert.equal(g.pos.y,platformHeight(origin))
  assert.equal(transit.train.sign,1);assert.equal(rows().length,10)
  transit.select('platform-change')
  assert.equal(transit.train.sign,-1);assert.deepEqual(rows(),['rail-mirpur-11','rail-pallabi','rail-uttara-south','rail-uttara-center','rail-uttara-north'])
  // Ten taka is not enough for anything.
  transit.select('rail-mirpur-11');assert.ok(!transit.ticket);assert.equal(g.cash,10)
  g.cash=100
  transit.select('rail-kazipara');assert.ok(!transit.ticket,'kazipara is served from the other platform')
  // Without a ticket an open door offers the list instead of a ride.
  const {plan,side}=transit.visit,stand=plan.hub.world(side*5.6,doorAt(3,side))
  g.pos.set(stand.x,plan.platform,stand.z)
  g.pass(60,.1,()=>/^Board/.test(transit.prompt()[1]));transit.interact()
  assert.equal(g.tabs,1);assert.ok(transit.onPlatform)
  transit.select('rail-pallabi')
  assert.ok(transit.riding&&!transit.onPlatform);assert.equal(g.cash,100-fare('pallabi'));assert.equal(g.saves,1)
  g.pass(4);transit.interact();g.pass(12,.1,()=>!transit.riding)
  assert.ok(transit.onPlatform);assert.equal(transit.visit.station.id,'pallabi')
  transit.cancel();assert.ok(!transit.active);assert.equal(g.pos.y,.13);assert.equal(g.saves,1)
  // The desk on the street sells the ride itself, and the way back as well.
  transit.select('rail-mirpur-11');assert.ok(transit.riding&&transit.train.sign===1)
  assert.equal(g.cash,100-fare('pallabi')-ticketFare('pallabi','mirpur-11'));assert.equal(g.saves,2)
  transit.reset();assert.equal(transit.active,false);assert.equal(transit.platformHeight,undefined)
  // Far from every station a ticket cannot be bought.
  g.pos.set(5000,.13,5000);g.pass(.2);transit.select('rail-shahbag');assert.ok(!transit.active);assert.equal(g.saves,2)
})
