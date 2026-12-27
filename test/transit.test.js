import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {places,readCity} from '../src/city.js'
import {alongTrack} from '../src/metro-corridor.js'
import {stationsFor,ticketFare,journey,streetRun,quoteFare,transportTypes} from '../src/transit-routes.js'
import {trafficPeriod,filterShift,laneOffset} from '../src/transit-traffic.js'
import {sites} from '../src/landmark-uni.js'
import {sitesFor} from '../src/landmarks.js'
import {branches} from '../src/shop-branches.js'
import {compileSite} from '../src/landmark-kit.js'

const city=readCity(JSON.parse(readFileSync('public/dhaka/streets.json','utf8')))
const stations=stationsFor(city)

test('every campus spawn, guide and pedestrian connection to the street is traversable',()=>{
  assert.ok(sites.length>=38)
  assert.equal(new Set(sites.map(s=>s.id)).size,sites.length)
  for(const site of sites){
    const {blocks,people}=compileSite(site,false)
    const [x,z]=site.spawn,c=Math.cos(site.yaw),s=Math.sin(site.yaw)
    const projection=city.nearest(site.x+c*x+s*z,site.z-s*x+c*z)
    const u=projection.x-site.x,v=projection.z-site.z
    for(const [a,b] of [site.meet,[u*c-v*s,u*s+v*c]]){
      let level=0
      for(let i=0;i<=320;i++){
        level=blocks.height(x+(a-x)*i/320,z+(b-z)*i/320,level)
        assert.notEqual(level,null,site.id+' clear walk at step '+i)
      }
    }
    for(const p of people)assert.notEqual(blocks.height(p.x,p.z,p.y),null,site.id+' blocked student')
    for(let i=-site.w*.5;i<=site.w*.5;i+=2)for(let j=-site.d*.5;j<=site.d*.5;j+=2){
      const px=site.x+i*c+j*s,pz=site.z-i*s+j*c
      assert.equal(city.surface(px,pz),null,site.id+' building plot clear of road')
      assert.ok(!city.isWater(px,pz),site.id+' site clear of water')
    }
  }
})

test('universities and homes have separate grounds and clear shop entrances',()=>{
  const all=sitesFor(city)
  for(const a of all){
    if(!a.university&&!a.home)continue
    for(const [,,x,z] of branches)assert.ok(!a.contains(x,z,7)&&!a.path(x,z,7),a.id+' overlaps a shop')
    for(const b of all){
      if(a===b||Math.hypot(a.x-b.x,a.z-b.z)>a.radius+b.radius+100)continue
      const clear=(x,z)=>{
        const point=a.world([x,z])
        assert.ok(!b.contains(point.x,point.z,1)&&!b.path(point.x,point.z,1),a.id+' overlaps '+b.id)
      }
      for(const s of [-1,1]){
        for(let x=-a.w/2;x<=a.w/2;x+=.5)clear(x,s*a.d/2)
        for(let z=-a.d/2;z<=a.d/2;z+=.5)clear(s*a.w/2,z)
      }
    }
  }
})

test('NSU connects the street and guide to both court stairs, the ring and the library',()=>{
  const site=sitesFor(city).find(s=>s.id==='nsu')
  const {blocks}=compileSite(site,false)
  const street=site.local(site.road.x,site.road.z)
  const local=(x,z)=>[(x-12)*.94,z*.94+5.7]
  const plaza=local(25,2),court=local(-13,11.5)
  let [x,z]=street,y=0
  function walk(...points){
    for(const [a,b] of points){
      const n=Math.ceil(Math.hypot(a-x,b-z)/.08)
      for(let i=1;i<=n;i++){
        const u=x+(a-x)*i/n,v=z+(b-z)*i/n
        const next=blocks.height(u,v,y)
        assert.ok(Number.isFinite(next),`NSU blocked at ${u}, ${v} from level ${y}`)
        assert.ok(Math.abs(next-y)<.44)
        y=next
      }
      x=a;z=b
    }
  }
  assert.ok(city.surface(site.road.x,site.road.z))
  walk(site.spawn,local(-17.2,15.55),site.meet,site.arrival,court)
  assert.equal(y,0)
  walk(local(-13,-5.5),local(-4.8,-5.5),local(-4.8,0),plaza)
  assert.equal(y,3.3*.94)
  const library=[local(39.2,-7.5),local(50.12,.74),local(53.39,3.68),local(56,6)]
  walk(...library,local(60,10))
  assert.equal(y,(3.3+1.05)*.94)
  walk(...library.reverse(),plaza,local(-4.8,7),local(-4.8,13.75),local(-13,13.75),court)
  assert.equal(y,0)
  walk(site.meet,site.spawn,street)
  assert.equal(y,0)
  // The new opening only removes the centre of the retaining wall.
  for(const edge of [-20.85,-13.55])assert.equal(blocks.height(...local(edge,15.55),0),null)
})

test('campus stairs reach the public galleries and terraces',()=>{
  const paths=[['brac',0,-2,-21,4.2],
    ['seu',0,36,-11,5.4],['uu',0,24,2,1.61],['wub',0,30.5,2,5.38]]
  for(const [name,x,start,end,height] of paths){
    const {blocks}=compileSite(sites.find(s=>s.id===name),false)
    let y=0
    for(let i=0;i<=225;i++){
      y=blocks.height(x,start+(end-start)*i/225,y)
      assert.notEqual(y,null,name+' staircase at '+i)
    }
    assert.equal(y,height)
  }
})

test('sixteen train stations pair accessible kerbs on both sides and a platform on the rendered track',()=>{
  assert.equal(stations.length,16)
  assert.deepEqual(stations.slice(3,8).map(s=>s.name),['Pallabi','Mirpur 11','Mirpur 10','Kazipara','Shewrapara'])
  for(const s of stations){
    const point=alongTrack(s.at)
    assert.ok(Math.hypot(s.x-point.x,s.z-point.z)<.01)
    assert.equal(s.gates.length,2)
    for(const {door} of s.gates){
      assert.ok(city.surface(door.x,door.z,2.44))
      assert.ok(!city.surface(door.x,door.z))
      assert.ok(!city.isWater(door.x,door.z))
      assert.ok(Math.hypot(s.x-door.x,s.z-door.z)<80)
    }
  }
})

test('Line 6 rides accelerate, coast, brake and arrive exactly in either direction',()=>{
  for(const a of stations)for(const b of stations){
    if(a===b)continue
    assert.equal(ticketFare(a,b),ticketFare(b,a))
    const {duration,position,speed}=journey(a.at,b.at,0)
    assert.equal(position,a.at);assert.equal(speed,0)
    let last=position
    for(let t=.1;t<duration;t+=.1){
      const step=journey(a.at,b.at,t)
      assert.ok((step.position-last)*(b.at-a.at)>=0)
      assert.ok(Math.abs(step.position-last)<4.41)
      last=step.position
    }
    const end=journey(a.at,b.at,duration+.1)
    assert.equal(end.speed,0)
    assert.ok(Math.abs(end.position-b.at)<1e-5)
    assert.ok(end.done)
  }
})

test('a bus, CNG, motorcycle and cycle rickshaw route can be dispatched in every district',()=>{
  for(const {id,name} of places)for(const type of Object.keys(transportTypes)){
    const origin=city.spawn(id),bus=type==='bus'
    const trip=streetRun(city,origin,type,origin.yaw,id)
    assert.ok(trip,name+' '+type)
    assert.equal(trip.stops.length,bus?4:2)
    assert.ok(Math.hypot(origin.x-trip.start.x,origin.z-trip.start.z)<750)
    let prev=0
    for(const s of trip.stops){
      assert.ok(s.transit)
      assert.ok(s.metres>prev)
      assert.ok(city.surface(s.x,s.z,bus?-1.22:-.69))
      assert.ok(!city.surface(s.kerb.x,s.kerb.z))
      assert.ok(city.surface(s.kerb.x,s.kerb.z,2.44))
      prev=s.metres
    }
  }
})

test('counteroffers, affordability and the pre-iftar rush affect travel',()=>{
  const a=quoteFare('cng',320,1,false)
  assert.ok(a.agrees)
  assert.ok(!quoteFare('cng',320,2,false).agrees)
  assert.ok(a.base<a.counter&&a.counter<a.ask)
  assert.ok(quoteFare('cng',320,1,true).base>a.base)
  assert.equal(trafficPeriod({hour:8}),'rush')
  assert.equal(trafficPeriod({hour:8,friday:true}),'quiet')
  assert.equal(trafficPeriod({hour:14}),'normal')
  assert.equal(trafficPeriod({hour:15,minute:954,sunset:1030,ramadan:true}),'rush')
})

test('small vehicles filter only in a low-speed queue and stay in their own half',()=>{
  const edge={width:16}
  for(const curb of [true,false])for(const type of ['bike','cng']){
    const car={type,curb,w:type==='bike'?.8:1.37,station:10,speed:3}
    const shift=filterShift(car,edge,30,true)
    assert.ok(Math.abs(shift)>1.3)
    const offset=shift+laneOffset(car,edge)
    assert.ok(offset>car.w/2&&offset+car.w/2<edge.width*.5)
    assert.equal(filterShift(car,edge,3,true),0)
    assert.equal(filterShift(car,edge,30,false),0)
    assert.equal(filterShift({...car,speed:9},edge,30,true),0)
    assert.equal(filterShift({...car,type:'bus'},edge,30,true),0)
  }
})
