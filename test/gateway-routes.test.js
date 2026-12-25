import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {places,readCity} from '../src/city.js'
import {neighborhoods} from '../src/neighborhoods.js'
import {sitesFor} from '../src/landmarks.js'
import {compileSite} from '../src/landmark-kit.js'
import {commuter,commuterFare,interchange,onRail,planRide,railStops,shuttles,stopTarget,travelCards} from '../src/gateway-network.js'
import {drives,sample,shuttleAt} from '../src/gateway-paths.js'
import {advanceRide,createJourney} from '../src/gateway-journey.js'

const city=readCity(JSON.parse(readFileSync('public/dhaka/streets.json')))
const byId=new Map(sitesFor(city,neighborhoods).map(site=>[site.id,site]))
const rail=['airport-rail','cantonment-rail','banani-rail','tejgaon-rail','kamalapur-rail']
const airport=['airport-rail','airport-mosque','t2','airport','t1','terminal-3']
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const plans=new Map()

function at(id){
  const landmarks={byId}
  const target=stopTarget({landmarks},id)
  landmarks.current=byId.get(target.landmark)
  const g={landmarks,city,pos:{x:target.x,z:target.z}}
  assert.equal(interchange(g),id)
  return g
}
function checkArrival(p,id){
  // fastTravel resolves an authored platform/terminal spot in the site's
  // rotated frame. The target x,z alone describe the public entrance.
  const site=byId.get(p.landmark)
  assert.ok(site,'missing arrival '+id)
  const spot=p.spot??site.spawn
  const pos=site.world(spot)
  assert.ok(site.contains(pos.x,pos.z))
  assert.equal(interchange({pos,landmarks:{current:site}}),id)
  if(!plans.has(site.id))plans.set(site.id,compileSite(site,false).blocks)
  assert.equal(plans.get(site.id).height(...spot,0,.36),0,'obstructed '+id)
  return pos
}

test('Each commuter platform lies alongside the sampled rail, including the three intermediate stations',()=>{
  assert.deepEqual(railStops.map(s=>s.id),rail)
  const {line,stops}=commuter()
  assert.equal(stops.length,rail.length)
  for(const [i,id] of rail.entries()){
    const site=byId.get(id),p=sample(line,stops[i])
    const [x,z]=site.local(p.x,p.z)
    assert.ok(Math.abs(x)<3,id+' train centre misses platform')
    assert.ok(Math.abs(z-[-15.3,-3.75,-3.75,-3.75,-30][i])<.45,id+' track alignment')
    assert.ok(Math.abs(Math.cos(p.yaw-site.yaw))<.04,id+' train cuts across platform')
    if(i)assert.ok(stops[i]>stops[i-1])
  }
  assert.ok(line.every(p=>onRail(p.x,p.z)),'rail bends must also reserve land')
  assert.ok(!onRail(-3000,900))
})

test('All 20 commuter journeys quote the right fare and visit exactly the intermediate stops in travel order',()=>{
  const {line,stops}=commuter()
  for(const [i,id] of rail.entries()){
    const g=at(id),tickets=travelCards(g).filter(c=>c.id.startsWith('link-train-'))
    assert.equal(tickets.length,4)
    assert.equal(planRide(g,'train-'+id),undefined)
    for(const [j,destination] of rail.entries()){
      if(i===j)continue
      const delta=Math.abs(i-j),fare=10+5*delta,sign=Math.sign(j-i)
      assert.equal(commuterFare(railStops[i],railStops[j]),fare)
      const key='train-'+destination,card=tickets.find(c=>c.id==='link-'+key)
      assert.ok(card.label.endsWith('৳'+fare))
      assert.ok(card.description.includes(railStops[i].bn+' → '+railStops[j].bn))
      const ride=planRide(g,key)
      assert.equal(ride.train,true)
      assert.equal(ride.fare,fare)
      assert.equal(ride.minutes,8*delta)
      assert.equal(ride.start,stops[i])
      assert.equal(ride.end,stops[j])
      const via=[]
      for(let k=i+sign;k!==j;k+=sign)via.push([rail[k],stops[k]])
      assert.deepEqual(ride.via.map(s=>[s.id,s.at]),via)
      assert.deepEqual(ride.arrival.spot,railStops[j].platform)
      assert.equal(ride.arrival.turn,Math.PI)
      const arrival=checkArrival(ride.arrival,destination)
      assert.ok(distance(arrival,sample(line,ride.end))<5)
    }
  }
})

test('Commuter braking, timed platform dwells and exact arrival work in both directions',()=>{
  for(const [start,end] of [[rail[0],rail.at(-1)],[rail.at(-1),rail[0]]]){
    const g=at(start),key='train-'+end,ride=planRide(g,key)
    const expected=ride.via.map(s=>s.id),actual=[]
    Object.assign(ride,{at:ride.start,speed:0,wait:0,sign:Math.sign(ride.end-ride.start)})
    for(let i=0;i<12000;i++){
      const old=ride.at
      const event=advanceRide(ride,1/15)
      assert.ok((ride.at-old)*ride.sign>=0)
      assert.ok((ride.end-ride.at)*ride.sign>=0)
      if(!event)continue
      assert.equal(ride.speed,0)
      if(event==='end'){actual.push(event);break}
      assert.equal(ride.at,event.at)
      actual.push(event.id)
      advanceRide(ride,1)
      assert.equal(ride.at,event.at)
      assert.ok(ride.wait>0)
    }
    assert.equal(ride.at,ride.end)
    assert.deepEqual(actual,[...expected,'end'])
    assert.deepEqual(planRide(g,key).via.map(s=>s.id),expected,'mutable via list leaked into next trip')
  }
})

test('Free shuttles run both ways between all five stops, with separate T1 and T2 doors and central concourse boarding',()=>{
  const published=airport.filter(id=>id!=='airport')
  assert.deepEqual(shuttles.map(s=>s.id),published)
  for(const [i,id] of airport.entries()){
    if(i)assert.ok(shuttleAt[id]>shuttleAt[airport[i-1]])
    const g=at(id),rows=travelCards(g)
    const cards=rows.filter(c=>c.id.startsWith('link-shuttle-'))
    assert.equal(cards.length,published.length-Number(id!=='airport'))
    assert.ok(rows.some(c=>c.id==='link-drive'))
    assert.equal(planRide(g,'shuttle-'+id),undefined)
    for(const to of published){
      if(to===id)continue
      const key='shuttle-'+to,ride=planRide(g,key)
      assert.ok(cards.find(c=>c.id==='link-'+key)?.label.endsWith('Free'))
      assert.equal(ride.shuttle,true)
      assert.equal(ride.fare,0)
      assert.equal(ride.minutes,6)
      assert.equal(ride.line,drives[0])
      assert.equal(ride.start,shuttleAt[id])
      assert.equal(ride.end,shuttleAt[to])
      const arrival=checkArrival(ride.arrival,to)
      assert.ok(distance(arrival,ride.arrival)<.01)
      assert.ok(distance(arrival,sample(ride.line,ride.end))<25)
      if(to==='t1'||to==='t2')assert.deepEqual(ride.arrival.spot,[to==='t1'?-54:54,49])
    }
  }
})

test('All 30 districts have a payable, connected city feeder from Biman Bandar',()=>{
  assert.equal(places.length,30)
  const g=at('airport-rail')
  for(const id of new Set([...airport,...rail])){
    const cards=travelCards(at(id)).filter(c=>c.id.startsWith('link-area-'))
    assert.deepEqual(cards.map(c=>c.id),places.map(p=>'link-area-'+p.id))
    assert.ok(cards.every(c=>c.label.endsWith('৳30')))
  }
  for(const district of places){
    const ride=planRide(g,'area-'+district.id)
    assert.ok(ride,'no route to '+district.name)
    assert.equal(ride.fare,30)
    assert.equal(ride.to,district.name)
    assert.ok(ride.end>ride.start)
    assert.equal(ride.minutes,Math.max(2,Math.ceil(ride.end/300)))
    const drop=city.spawn(district.id)
    assert.ok(distance(drop,ride.arrival)<.01)
    assert.ok(city.surface(drop.x,drop.z))
    assert.ok(distance(sample(ride.line,ride.end),city.nearest(drop.x,drop.z))<.11)
    // Check the smoothed line, not just the street anchors. Unbounded
    // tangent handles on long arterials used to put the bus inside lots.
    for(let i=7;i<ride.line.length;i+=37){
      const {x,z,yaw}=ride.line[i]
      assert.ok(Number.isFinite(yaw))
      assert.ok(city.nearest(x,z).distance<2,district.name+' feeder off road at '+[x,z])
    }
  }
})

test('Feeder trips from each airport stop start on that stop’s own curb, preserving flyover elevation',()=>{
  for(const id of airport){
    const ride=planRide(at(id),'area-0')
    const curb=sample(drives[0],shuttleAt[id]),start=sample(ride.line,ride.start)
    assert.ok(distance(curb,start)<.1,id+' jumped to a different stop')
    assert.ok(Math.abs(start.y-curb.y)<.01)
    for(let i=1;i<ride.line.length;i++){
      const a=ride.line[i-1],b=ride.line[i]
      assert.ok(b.at>a.at&&b.at-a.at<3.3&&Math.abs(b.y-a.y)<.4)
    }
  }
})

test('Arbitrary city pins connect in both directions, preserve landmark spots and stop on the nearest road',()=>{
  const a={x:-2618.4,z:1369.5,name:'Lake lane'},b={x:852.1,z:5254.6}
  for(const [pos,waypoint] of [[a,b],[b,a],[b,stopTarget(at('t1'),'t1')]]){
    const g={city,landmarks:{byId},pos,waypoint}
    assert.ok(travelCards(g).some(c=>c.id==='link-pin'&&c.label.includes(waypoint.name||'map pin')))
    const ride=planRide(g,'pin')
    assert.equal(ride.fare,30)
    assert.ok(distance(ride.line[0],city.nearest(pos.x,pos.z))<.11)
    assert.ok(distance(ride.line.at(-1),city.nearest(waypoint.x,waypoint.z))<.11)
    assert.deepEqual(ride.arrival,waypoint)
    assert.notEqual(ride.arrival,waypoint)
  }
})

test('Two map pins on one street ride the selected portion in either direction without a graph detour',()=>{
  const {edge}=city.spawn(0)
  const point=t=>({x:edge.start.x+t*edge.dx,z:edge.start.z+t*edge.dz})
  for(const [a,b] of [[.1,.9],[.9,.1]]){
    const g={city,landmarks:{byId},pos:point(a),waypoint:point(b)}
    const ride=planRide(g,'pin')
    assert.ok(Math.abs(ride.end-.8*edge.length)<.01)
    const first=sample(ride.line,0),last=sample(ride.line,ride.end)
    assert.ok(distance(first,g.pos)<.01&&distance(last,g.waypoint)<.01)
  }
})

test('Unpaid commuter tickets and invalid destinations leave wallet, position and trip unchanged',()=>{
  const g=at('airport-rail'),alerts=[],start={...g.pos}
  Object.assign(g,{traffic:{},cash:29,alert:text=>alerts.push(text)})
  const desk=createJourney(g)
  desk.select('train-kamalapur-rail')
  desk.select('train-airport-rail')
  assert.match(alerts[0],/৳30/)
  assert.equal(alerts.length,2)
  assert.equal(g.cash,29)
  assert.deepEqual(g.pos,start)
  assert.ok(!desk.current)
})

test('Off-network, stale, blocked and invalid choices do not create phantom routes',()=>{
  const g=at('banani-rail')
  assert.equal(planRide(g,'shuttle-t1'),undefined)
  g.pos=city.spawn(0)
  assert.equal(interchange(g),null)
  for(const key of ['train-airport-rail','shuttle-t2','train-missing','area-30','area--1','pin'])
    assert.equal(planRide(g,key),undefined)
  assert.deepEqual(travelCards(g).map(c=>c.id),['link-visit-airport-rail','link-visit-terminal-3'])
  for(const waypoint of [{x:NaN,z:2},{x:3,z:Infinity},{x:'4',z:1},{}]){
    g.waypoint=waypoint
    assert.equal(planRide(g,'pin'),undefined)
    assert.ok(!travelCards(g).some(c=>c.id==='link-pin'))
  }
  g.waypoint={x:g.pos.x,z:g.pos.z}
  assert.equal(planRide(g,'pin'),undefined)
  g.waypoint=city.spawn(2)
  g.city={...city,route:()=>[]}
  assert.equal(planRide(g,'pin'),undefined)
})
