import test from 'node:test'
import assert from 'node:assert/strict'
import {createBusNetwork} from '../src/bus-network.js'
import {groupBays} from '../src/bus-stands.js'
import {boardLines,connections,nearby} from '../src/metro-transfers.js'
import {freshCity,paper,passenger} from './metro-stage.js'

const city=freshCity()
city.busNetwork=createBusNetwork(city)
const {stationsFor}=await import('../src/transit-routes.js')
const stations=stationsFor(city),poles=groupBays(city.busNetwork)
const far=['uttara-center','uttara-south','dhaka-university']

test('every station says which bus leaves nearby and by which exit, or honestly that none does',()=>{
  for(const s of stations){
    const {near,far:away}=connections(city.busNetwork,s)
    if(far.includes(s.id)){assert.equal(near.length,0,s.id);assert.ok(away.metres>nearby&&away.stop.name,s.id)}
    else assert.ok(near.length&&!away,s.id)
    const keys=near.map(t=>t.run.board.variant+t.run.board.direction)
    assert.equal(new Set(keys).size,keys.length,s.id+' names a line twice')
    for(const t of near){
      // A real pole of the street with a bus that goes on from there.
      assert.ok(poles.some(p=>p.x===t.pole.x&&p.z===t.pole.z)&&t.pole.calls.some(c=>c.run===t.run&&c.stop===t.stop),s.id)
      assert.ok(t.stop.index<t.run.stops.length-1,s.id+' ends here')
      const other=Math.min(...s.gates.map(g=>Math.hypot(g.door.x-t.pole.x,g.door.z-t.pole.z)))
      assert.ok(Math.abs(other-t.metres)<1e-6,s.id+' sends people to the wrong exit')
    }
    const [bn,en]=boardLines({near,far:away})
    assert.match(bn,/পথ [কখ]/);assert.match(en,/Exit [AB].* \d+ m/)
    assert.doesNotMatch(bn,/[0-9]/);assert.ok(en.length<96,s.id+' '+en)
  }
})

test('a passenger arrives, picks a bus, leaves by its exit and finds the stop, where the phone offers that line',async t=>{
  paper(t)
  const g=await passenger(city),{transit}=g,from=stations.find(s=>s.id==='shewrapara'),to=stations.find(s=>s.id==='mirpur-10')
  g.pos.set(from.gate.door.x,.13,from.gate.door.z)
  transit.select('rail-mirpur-10')
  g.pass(200,.1,()=>!transit.riding)
  assert.ok(!transit.active,'off the train and on the street')
  // Up again to the platform, as somebody who has walked out of the train.
  g.pos.set(to.gate.door.x,.13,to.gate.door.z)
  transit.select('metro-platform')
  assert.equal(transit.visit.station.id,'mirpur-10')
  const cards=transit.options(),bus=cards.filter(c=>c.id.startsWith('change-')&&c.id!=='change-ride')
  assert.equal(bus.length,2);assert.ok(cards.some(c=>c.id==='change-ride'))
  assert.match(bus[0].description,/Exit [AB], \d+ m to the Mirpur 10 stop/)
  const pick=connections(city.busNetwork,to).near[1]
  transit.select('change-1')
  assert.ok(!g.waypoint,'no arrow inside the building')
  assert.match(transit.objective,/Exit [AB]/)
  transit.select('platform-exit')
  assert.ok(!transit.visit)
  assert.ok(Math.hypot(g.pos.x-pick.gate.door.x,g.pos.z-pick.gate.door.z)<.1,'out by the exit on the sign')
  assert.ok(Math.hypot(g.waypoint.x-pick.pole.x,g.waypoint.z-pick.pole.z)<.1)
  assert.ok(pick.pole.calls.some(c=>c.run===pick.run))
  g.pos.set(pick.pole.x+1,.13,pick.pole.z+1);g.pass(.3)
  assert.ok(!g.waypoint,'the pin is gone once somebody is there')
})

test('walking out keeps the pin too, a call for a rickshaw leaves the station first, and nobody pays for asking',async t=>{
  paper(t)
  const g=await passenger(city),{transit}=g,s=stations.find(s=>s.id==='bijoy-sarani'),cash=g.cash
  let calls=0
  g.stands={hail(){calls++;assert.ok(!transit.visit,'already outside')}}
  g.pos.set(s.gate.door.x,.13,s.gate.door.z)
  // At the door the same buses are listed after the tickets.
  assert.ok(transit.options().some(c=>c.id==='change-0'))
  transit.select('change-0');assert.ok(g.waypoint.change);g.waypoint=g.target=null
  transit.select('metro-platform');transit.select('change-ride')
  assert.equal(calls,1);assert.equal(g.cash,cash)
})

test('at a bus stop near the line the phone names the metro station and leads to its door',async t=>{
  paper(t)
  const {busGuide}=await import('../src/bus-guide.js')
  const g=await passenger(city),row=(id,label,text)=>'['+id+'|'+label+'|'+text+']',plain=s=>s
  const guide=busGuide(g,{hire(){}},{row,sub:plain,note:plain})
  const {pole}=connections(city.busNetwork,stations.find(s=>s.id==='karwan-bazar')).near[0]
  guide.atStop(pole)
  assert.match(guide.render(),/\[rail\|[^|]*\|Change at Karwan Bazar · Exit [AB], \d+ m\]/)
  let to;guide.act('rail','',p=>{to=p;return ''},()=>{})
  assert.equal(to.name,'Karwan Bazar metro')
  assert.ok(city.surface(to.x,to.z,2.44),'the way ends on the pavement')
  // Far from the line there is nothing to change to.
  guide.atStop(poles.find(p=>!g.transit.changes.rail(p)));assert.doesNotMatch(guide.render(),/\[rail/)
})
