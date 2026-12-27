import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {places,projection,readCity} from '../src/city.js'

const city=readCity(JSON.parse(readFileSync(new URL('../public/dhaka/streets.json',import.meta.url),'utf8')))
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const startAt=name=>city.spawn(places.find(place=>place.name===name).id)

test('the shipped street data is a single connected, city-scale network',()=>{
  const seen=new Set([city.nodes[0]])
  for(const node of seen)for(const edge of node.links){
    assert.ok(edge.length>0&&edge.width>0)
    seen.add(edge.start===node?edge.end:edge.start)
  }
  assert.equal(seen.size,city.nodes.length)
  const km=city.segments.reduce((sum,edge)=>sum+edge.length,0)/1000
  assert.ok(km>3500)
  console.log('Dhaka streets',km.toFixed(1),'km,',seen.size,'nodes,',city.segments.length,'segments')
})

test('every selectable destination starts on a road in the named district',()=>{
  assert.ok(places.length>=30)
  for(const place of places){
    const point=city.spawn(place.id)
    assert.ok(point&&Number.isFinite(point.yaw),place.name)
    assert.equal(city.district(point),place.name)
    assert.ok(city.surface(point.x,point.z),place.name)
  }
  assert.match(startAt('Hatirjheel').edge.name,/Modhubag Bridge/i)
})

test('long GPS routes stay on streets from the riverfront to Uttara',()=>{
  const a=startAt('Sadarghat'),b=startAt('Uttara')
  const path=city.route(a,b)
  assert.ok(path.length>50)
  assert.equal(distance(a,path[0]),0)
  assert.equal(distance(b,path.at(-1)),0)
  let length=0
  for(let i=1;i<path.length;i++){
    const p=path[i-1],q=path[i]
    length+=distance(p,q)
    assert.ok(city.surface((p.x+q.x)/2,(p.z+q.z)/2))
  }
  assert.ok(length>=distance(a,b)&&length<distance(a,b)*1.6)
})

test('a street projection clamps to the segment and handles same-street navigation',()=>{
  const edge={start:{x:0,z:0},dx:3,dz:4,length:5}
  assert.equal(projection(-1,-1,edge).t,0)
  assert.equal(projection(10,10,edge).t,1)
  assert.equal(projection(1.5,2,edge).t,.5)
  const {start,dx,dz}=startAt('Old Dhaka').edge
  const at=t=>({x:start.x+dx*t,z:start.z+dz*t})
  const path=city.route(at(.2),at(.8))
  assert.equal(path.length,4)
  assert.ok(distance(path[1],at(.2))<1e-6&&distance(path[2],at(.8))<1e-6)
})

import {districtStyle} from '../src/district.js'
import {alongTrack,closestPier,piers,supports} from '../src/metro-corridor.js'
import {cricketGround} from '../src/cricket.js'

test('the three feature streets start inside the correct scenery and traffic areas',()=>{
  for(const [name,street,area] of [['Old Dhaka','Tatibazar','old'],['Gulshan','Gulshan Ave','gulshan'],['Mirpur','Begum Rokeya Sharani','mirpur']]){
    const p=startAt(name)
    assert.equal(p.edge.name,street)
    assert.equal(districtStyle(p.x,p.z),area)
    for(let i=-5;i<=24;i+=.5){
      const x=p.x-i*Math.sin(p.yaw),z=p.z-i*Math.cos(p.yaw)
      assert.ok(city.surface(x,z,-1.24),name+' has room for a bus at '+i)
    }
  }
})

test('metro has continuous spans, finite tangents and solid piers',()=>{
  for(const p of supports){
    assert.equal(closestPier(p.x,p.z),p)
    assert.equal(city.surface(p.x,p.z),null)
    assert.ok(Math.abs(Math.hypot(p.dx,p.dz)-1)<.0001)
  }
  // The spans differ, because no pier may stand in anybody's lane.
  for(const [i,p] of piers.entries())if(i){
    const q=piers[i-1],span=p.at-q.at,centre=alongTrack((p.at+q.at)/2)
    assert.ok(span>18&&span<46)
    assert.ok(Number.isFinite(centre.yaw))
    assert.ok(Math.abs(distance(centre,p)-span/2)<.35)
  }
})

test('a connected pedestrian route leads off the pavement into the Mirpur ground',()=>{
  const p=startAt('Mirpur')
  for(let i=0;i<=48;i+=.1){
    const x=p.x-i*Math.cos(p.yaw),z=p.z+i*Math.sin(p.yaw)
    assert.ok(city.surface(x,z,2.44)||cricketGround(x,z),'entrance at '+i)
  }
  assert.ok(!cricketGround(0,0))
})
