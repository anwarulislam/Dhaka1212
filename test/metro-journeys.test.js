import test from 'node:test'
import assert from 'node:assert/strict'
import {freshCity,paper,passenger} from './metro-stage.js'
import {metroStations} from '../src/metro-corridor.js'
import {ticketFare} from '../src/metro-fares.js'
import {stationRooms,sideOf} from '../src/transit-platform.js'
import {wayIn} from '../src/metro-plan.js'

const city=freshCity()
const byId=id=>metroStations.find(s=>s.id===id)
const pick=(g,id)=>g.transit.select('rail-'+id)
// Every ride may end on another day. Trains run at four on all of them, on
// Fridays only since three.
const afternoon=g=>{g.calendar.skip(g.time,16);g.clock=g.calendar.update(g,0)}
// Stand on the pavement in front of an entrance.
function before(g,station,i=0){
  const q=stationRooms(station).plan.gates[i],p=q.at(-.3,-1.3)
  g.pos.set(p.x,.13,p.z);g.pass(.2)
  return q
}

test('all 240 journeys take the right train, stop everywhere between, cost one fare and end on the right platform',async t=>{
  paper(t)
  const g=await passenger(city,{cash:1e6}),{transit}=g
  let rides=0,seconds=0
  for(const from of metroStations)for(const to of metroStations){
    if(from===to)continue
    const sign=Math.sign(to.index-from.index),side=sideOf(from,sign)
    afternoon(g)
    before(g,from)
    assert.equal(transit.prompt()[1],from.name+' · Buy metro ticket')
    const cash=g.cash,saves=g.saves
    pick(g,to.id)
    assert.ok(transit.riding,from.id+' to '+to.id)
    assert.equal(g.cash,cash-ticketFare(from,to))
    const calls=[],train=()=>transit.train
    assert.equal(train().sign,sign)
    let where=train().at
    seconds+=g.pass(900,.25,()=>{
      const r=train()
      if(!r)return true
      assert.ok((r.at-where)*sign>=-1e-6,'never backwards');where=r.at
      if(r.t<0&&calls.at(-1)!==r.from.id)calls.push(r.from.id)
      // Doors only move while the train stands at a platform on its left.
      if(r.open>0){assert.equal(r.at,r.from.at);assert.equal(r.side,sideOf(r.from,sign))}
    })
    const between=metroStations.slice(Math.min(from.index,to.index),Math.max(from.index,to.index)+1).map(s=>s.id)
    assert.deepEqual(calls,sign>0?between:between.reverse(),from.id+' to '+to.id)
    // From the desk the ride ends on the pavement of the station chosen.
    assert.ok(!transit.active)
    const gate=stationRooms(to).plan.gates.reduce((a,b)=>Math.hypot(b.door.x-g.pos.x,b.door.z-g.pos.z)<Math.hypot(a.door.x-g.pos.x,a.door.z-g.pos.z)?b:a)
    assert.ok(Math.hypot(gate.door.x-g.pos.x,gate.door.z-g.pos.z)<.01,to.id+' street')
    assert.ok(city.surface(g.pos.x,g.pos.z,2.44)&&!city.surface(g.pos.x,g.pos.z),to.id+' pavement')
    assert.equal(g.cash,cash-ticketFare(from,to),'one fare');assert.equal(g.saves,saves+1)
    rides++
    assert.ok(side)
  }
  assert.equal(rides,240)
  assert.ok(seconds/rides>60&&seconds/rides<400,'average ride '+seconds/rides)
})

test('all 240 journeys through the platform doors end on a walkable platform with a way out',async t=>{
  paper(t)
  const g=await passenger(city,{cash:1e6}),{transit}=g
  let boarded=0
  for(const from of metroStations)for(const to of metroStations){
    if(from===to)continue
    const sign=Math.sign(to.index-from.index)
    afternoon(g)
    before(g,from)
    transit.select('metro-platform')
    if(transit.train&&transit.train.sign!==sign)transit.select('platform-change')
    assert.equal(transit.train.sign,sign,from.id)
    const cash=g.cash
    pick(g,to.id)
    assert.equal(g.cash,cash-ticketFare(from,to))
    if(!transit.riding){
      // Wait at the yellow marks. The doors open where the plan has them.
      const {plan,side}=transit.visit,door=plan.hub.world(side*5.6,side*(-.5*18.74+1.947))
      g.pos.set(door.x,plan.platform,door.z)
      const waited=g.pass(80,.25,()=>/^Board/.test(transit.prompt()?.[1]))
      assert.ok(waited<80,from.id+' no train')
      transit.interact();boarded++
    }
    assert.ok(transit.riding);assert.equal(g.cash,cash-ticketFare(from,to),'still one fare')
    g.pass(900,.25,()=>!transit.riding)
    const {visit}=transit
    assert.equal(visit.station.id,to.id);assert.equal(visit.zone,'platform');assert.equal(visit.side,sideOf(to,sign))
    assert.ok(transit.walkable(g.pos.x,g.pos.z));assert.ok(Math.abs(g.pos.y-visit.plan.platform)<.01)
    transit.cancel()
    assert.ok(!transit.active);assert.equal(g.cash,cash-ticketFare(from,to))
  }
  // Now and then a train already stands there with its doors open.
  assert.ok(boarded>150,boarded+' waited')
})

test('a passenger walks from the pavement through the gate to the train and out again on the far side',async t=>{
  paper(t)
  for(const [a,b] of [['shahbag','dhaka-university'],['uttara-north','uttara-center'],['motijheel','secretariat'],['farmgate','bijoy-sarani']]){
    const g=await passenger(city),{transit}=g,from=byId(a),to=byId(b),sign=Math.sign(to.index-from.index)
    const {plan}=stationRooms(from),q=before(g,from,1),way=wayIn(plan,q,sideOf(from,sign)),gateAt=way.findIndex(p=>p.zone==='paid')
    // No ticket: the flaps stay shut.
    assert.notEqual(g.walk(way.slice(1,gateAt+1)),true,a+' gate without a ticket')
    assert.equal(transit.visit.zone,'hall free');assert.ok(!transit.visit.paid)
    pick(g,b)
    assert.equal(g.cash,1000-ticketFare(a,b));assert.ok(!transit.riding)
    assert.equal(g.walk(way.slice(gateAt-1)),true,a+' to the platform')
    assert.equal(transit.visit.zone,'platform')
    const stand=plan.hub.world(transit.visit.side*5.6,-transit.visit.side*(.5*18.74+1.947))
    assert.equal(g.walk([stand]),true)
    assert.ok(g.pass(90,.1,()=>/^Board/.test(transit.prompt()[1]))<90)
    transit.interact();g.pass(200,.1,()=>!transit.riding)
    // Out by the exit on the other side of the avenue.
    const arrival=stationRooms(to).plan,side=transit.visit.side,exit=arrival.gates.find(q=>q.side!==side)||arrival.gates[0]
    const back=wayIn(arrival,exit,side).reverse()
    assert.equal(g.walk([...back,exit.at(-.3,-2.1)]),true,b+' to the street')
    assert.ok(!transit.active);assert.ok(Math.abs(g.pos.y-.13)<.02)
    assert.equal(g.cash,1000-ticketFare(a,b))
  }
})

test('a change of mind costs nothing before the ride, and a ride is paid once whatever happens on it',async t=>{
  paper(t)
  const g=await passenger(city),{transit}=g,shahbag=byId('shahbag')
  before(g,shahbag);transit.select('metro-platform');const fare=id=>ticketFare('shahbag',id)
  // Platform 1 sells the way south, the other platform the way north.
  assert.deepEqual(transit.options().filter(o=>/^rail-/.test(o.id)).map(o=>o.id),['rail-dhaka-university','rail-secretariat','rail-motijheel'])
  pick(g,'motijheel');assert.equal(g.cash,1000-fare('motijheel'))
  pick(g,'secretariat');assert.equal(g.cash,1000-fare('secretariat'))
  pick(g,'secretariat');assert.equal(g.cash,1000-fare('secretariat'))
  // A place in the other direction is not for this platform.
  pick(g,'uttara-north');assert.equal(g.cash,1000-fare('secretariat'));assert.equal(transit.ticket.to.id,'secretariat')
  transit.select('platform-change');assert.equal(transit.train.sign,-1);assert.equal(transit.ticket.to.id,'secretariat')
  pick(g,'uttara-north');assert.equal(g.cash,1000-fare('uttara-north'))
  transit.cancel();assert.equal(g.cash,1000);assert.ok(!transit.active)
  // Too little money buys nothing and keeps the old ticket.
  g.cash=30;transit.select('metro-platform');transit.select('platform-change')
  pick(g,'karwan-bazar');assert.equal(g.cash,10);pick(g,'uttara-north');assert.equal(g.cash,10);assert.equal(transit.ticket.to.id,'karwan-bazar')
  transit.cancel();assert.equal(g.cash,30)
  // Away before the doors have closed: the fare comes back.
  g.cash=1000;before(g,shahbag);pick(g,'motijheel');assert.ok(transit.riding);assert.equal(g.cash,1000-fare('motijheel'))
  transit.cancel();assert.equal(g.cash,1000);assert.ok(!transit.active)
  // Once it moves, the ticket is used.
  before(g,shahbag);pick(g,'motijheel');g.pass(12);transit.cancel();assert.equal(g.cash,1000-fare('motijheel'));assert.ok(!transit.active)
})

test('getting off early, at the next stop or while the doors are open, and the quick end of a long ride',async t=>{
  paper(t)
  const g=await passenger(city),{transit}=g,from=byId('pallabi')
  before(g,from);pick(g,'motijheel')
  g.pass(10);assert.deepEqual(transit.options().map(o=>o.id),['rail-camera','rail-next','rail-arrive'])
  transit.select('rail-next');g.pass(120,.1,()=>!transit.riding)
  assert.ok(Math.hypot(g.pos.x-byId('mirpur-11').x,g.pos.z-byId('mirpur-11').z)<60);assert.equal(g.cash,1000-ticketFare('pallabi','motijheel'))
  // The key for it, with the stops that are still ahead for the hint line.
  before(g,from);assert.equal(transit.connection,null);pick(g,'mirpur-10')
  assert.deepEqual(transit.connection.via.map(s=>s.id),['mirpur-11'])
  assert.ok(!transit.connection.train&&!transit.connection.line,'not taken for the local train')
  transit.next();assert.deepEqual(transit.connection.via,[]);assert.equal(transit.prompt()[1],'Arrive at Mirpur 11')
  g.pass(120,.1,()=>!transit.riding);assert.equal(transit.connection,null)
  assert.ok(Math.hypot(g.pos.x-byId('mirpur-11').x,g.pos.z-byId('mirpur-11').z)<60)
  before(g,byId('kazipara'));pick(g,'uttara-north')
  assert.deepEqual(transit.connection.via.map(s=>s.id),['mirpur-10','mirpur-11','pallabi','uttara-south','uttara-center'])
  g.pass(200,.1,()=>transit.riding&&transit.train.next.id==='pallabi'&&transit.train.speed>5)
  assert.deepEqual(transit.connection.via.map(s=>s.id),['pallabi','uttara-south','uttara-center'])
  transit.interact();assert.deepEqual(transit.connection.via,[]);transit.next();g.pass(20,.1,()=>!transit.riding)
  assert.ok(Math.hypot(g.pos.x-byId('uttara-north').x,g.pos.z-byId('uttara-north').z)<60)
  // Doors open at a stop on the way: E steps off.
  before(g,from);const cash=g.cash;pick(g,'motijheel')
  const calls=()=>/^Step off/.test(transit.prompt()[1])
  g.pass(200,.1,()=>transit.riding&&transit.train.from.id==='kazipara'&&calls())
  assert.equal(transit.prompt()[1],'Step off  ·  Kazipara');transit.interact()
  assert.ok(!transit.riding);assert.ok(Math.hypot(g.pos.x-byId('kazipara').x,g.pos.z-byId('kazipara').z)<60)
  assert.equal(g.cash,cash-ticketFare('pallabi','motijheel'))
  // A long ride may be cut short at any time and still ends where the ticket says.
  before(g,byId('uttara-north'));pick(g,'motijheel');g.pass(9);transit.interact()
  assert.ok(g.pass(20,.1,()=>!transit.riding)<8)
  assert.ok(Math.hypot(g.pos.x-byId('motijheel').x,g.pos.z-byId('motijheel').z)<60)
})

test('old tickets and saved references still work, in both languages',async t=>{
  paper(t)
  const g=await passenger(city,{subtitle:'বাংলা'}),{transit}=g
  before(g,byId('mirpur-10'));transit.select('rail-1')
  assert.ok(transit.riding);assert.equal(transit.ticket.to.id,'kazipara');assert.equal(g.cash,1000-ticketFare('mirpur-10','kazipara'))
  g.pass(10);assert.equal(transit.prompt()[1],'কাজীপাড়া · পৌঁছান')
  transit.reset();assert.ok(!transit.active)
  before(g,byId('mirpur-10'));transit.select('rail-3');assert.equal(transit.ticket.to.id,'mirpur-11')
  transit.reset()
})

test('before the first train and after the last one, somebody waits for the first and pays once',async t=>{
  paper(t)
  for(const hour of [3,23.5]){
    const g=await passenger(city,{hour}),{transit}=g
    before(g,byId('shahbag'))
    assert.match(transit.options()[0].description,/first train 0[67]:\d\d/)
    pick(g,'motijheel');assert.ok(transit.riding)
    assert.ok(g.clock.minute>=390&&g.clock.minute<460,g.clock.stamp);assert.equal(g.cash,1000-ticketFare('shahbag','motijheel'))
    assert.ok(g.said.at(-1).includes('First train'));transit.reset()
  }
  // On the platform the line is quiet, and E waits until morning.
  const g=await passenger(city,{hour:2}),{transit}=g
  before(g,byId('shahbag'));transit.select('metro-platform');transit.select('platform-change')
  assert.equal(transit.train.phase,'closed');assert.match(transit.prompt()[1],/^Wait for the first train/)
  transit.interact();assert.ok(g.clock.minute>400&&g.clock.minute<480,g.clock.stamp);assert.notEqual(transit.train.phase,'closed')
  assert.ok(g.pass(60,.1,()=>transit.train.open===1)<60)
})

test('the platform is as quiet as the timetable says, and its last train really leaves at night',async t=>{
  paper(t)
  // The card that leads to the platform brings no train at a quarter to twelve.
  const g=await passenger(city,{hour:23.7}),{transit}=g
  before(g,byId('shahbag'))
  assert.match(transit.options().find(o=>o.id==='metro-platform').description,/First train 06:54/)
  transit.select('metro-platform');assert.equal(transit.train.phase,'closed')
  g.pass(20);assert.equal(transit.train.phase,'closed');assert.equal(transit.prompt()[1],'Wait for the first train  ·  06:54')
  transit.interact();pick(g,'motijheel')
  const waits=()=>g.said.filter(s=>s.startsWith('First train')).length
  assert.equal(waits(),1);assert.ok(g.pass(60,.1,()=>/^Board/.test(transit.prompt()?.[1]))<60)
  // One night passes, not two.
  transit.interact();assert.ok(transit.riding);assert.equal(waits(),1);assert.ok(g.clock.minute>=410&&g.clock.minute<450,g.clock.stamp)
  // 22:14 is the last one toward Motijheel here. It is still at the platform a
  // few minutes later, and whoever gets on rides through the night.
  const late=await passenger(city,{hour:22.2}),rail=late.transit
  before(late,byId('shahbag'));rail.select('metro-platform');rail.select('rail-motijheel');assert.equal(rail.train.phase,'in')
  assert.ok(late.pass(60,.1,()=>/^Board/.test(rail.prompt()?.[1]))<60)
  late.clock.minute=late.clock.minute<1336?1336:late.clock.minute
  rail.interact();assert.ok(rail.riding);assert.ok(!late.said.some(s=>s.startsWith('First train')));assert.ok(late.clock.minute>1300,late.clock.stamp)
})

test('the lift sets a passenger down in front of the train, looking the way it comes from',async t=>{
  paper(t)
  for(const [id,to] of [['shahbag','motijheel'],['shahbag','uttara-north'],['mirpur-10','motijheel'],['farmgate','uttara-north']]){
    const g=await passenger(city),{transit}=g,station=byId(id),sign=Math.sign(byId(to).index-station.index),side=sideOf(station,sign)
    const {plan}=stationRooms(station),q=before(g,station,0),way=wayIn(plan,q,side),gateAt=way.findIndex(p=>p.zone==='paid')
    assert.equal(g.walk(way.slice(1,gateAt)),true);pick(g,to)
    assert.equal(g.walk([way[gateAt],plan.hub.world(side*2.6,0),plan.hub.world(side*5.2,-2.5)]),true,id+' to the lift')
    assert.equal(transit.prompt()[1],'Take the lift to the platform');transit.interact();g.pass(.1)
    const {visit}=transit
    assert.equal(visit.zone,'platform');assert.equal(visit.side,side)
    // Looking against the direction of travel, with free floor behind the back.
    const [p,w]=visit.local(g.pos.x,g.pos.z),[u,v]=visit.local(g.pos.x-Math.sin(g.yaw),g.pos.z-Math.cos(g.yaw))
    assert.ok((v-w)*side<-.99&&Math.abs(u-p)<.02,id+' '+to)
    for(let d=.3;d<4;d+=.17)assert.ok(transit.walkable(g.pos.x+Math.sin(g.yaw)*d,g.pos.z+Math.cos(g.yaw)*d))
    // Turned round, the camera stays on this side of the lift doors.
    for(let d=6.25;d<7.6;d+=.1){const c=visit.world(side*d,-2.5);assert.ok(!transit.walkable(c.x,c.z),'inside the shaft '+d)}
    // An open door comes before the way back down.
    assert.ok(g.pass(90,.1,()=>/^Board/.test(transit.prompt()?.[1]))<90,id+' doors')
    transit.interact();assert.ok(transit.riding);assert.equal(g.cash,1000-ticketFare(id,to))
  }
})

test('nobody loses a job or money by brushing past an entrance',async t=>{
  paper(t)
  const g=await passenger(city),{transit}=g,q=before(g,byId('farmgate'))
  g.delivery={}
  assert.equal(transit.prompt(),null);assert.notEqual(g.walk([q.at(-.3,1.6)]),true);assert.ok(!transit.active)
  assert.equal(g.said.at(-1),'Finish what you are doing first')
  g.delivery=null;before(g,byId('farmgate'))
  assert.equal(g.walk([q.at(-.3,1.6)]),true);assert.equal(transit.visit.zone,'street hall')
  assert.equal(g.walk([q.at(-.3,-2)]),true);assert.ok(!transit.active);assert.equal(g.cash,1000)
})

test('walking through a station entrance cannot take over an active phone route or outing',async t=>{
  paper(t)
  for(const which of ['alap','outings']){
    const g=await passenger(city),{transit}=g
    const q=before(g,byId('farmgate'))
    const route=g.waypoint=g.target={name:'Current assignment'}
    g[which]={busy:true}
    assert.notEqual(g.walk([q.at(-.3,1.6)]),true,which)
    assert.ok(!transit.active)
    assert.equal(g.waypoint,route)
    before(g,byId('farmgate'))
    transit.select('metro-platform')
    assert.ok(!transit.active)
    g[which].busy=false
    assert.equal(g.walk([q.at(-.3,1.6)]),true)
    assert.equal(transit.visit.zone,'street hall')
  }
})
