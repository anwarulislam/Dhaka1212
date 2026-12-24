import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {readCity} from '../src/city.js'
import {compileSite} from '../src/landmark-kit.js'
import {sitesFor} from '../src/landmarks.js'
import {shopSites} from '../src/shop-stock.js'
import {itinerary} from '../src/city-errands.js'

const city=readCity(JSON.parse(readFileSync(new URL('../public/dhaka/streets.json',import.meta.url))))
const sites=new Map(sitesFor(city).map(s=>[s.id,s]))
const venue=sites.get('banani')
const {blocks,people}=compileSite(venue,false)
const y=venue.lift[2]

function walk(a,b,level){
  const n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/.09)
  for(let i=0;i<=n;i++){
    const t=i/(n||1),x=a[0]*(1-t)+b[0]*t,z=a[1]*(1-t)+b[1]*t
    assert.equal(blocks.height(x,z,level),level,'Blocked at '+x.toFixed(2)+', '+z.toFixed(2))
  }
}
test('the café faces Road 11 without blocking streets, shops or other landmarks',()=>{
  assert.equal(city.nearest(venue.entry.x,venue.entry.z).edge.name,'Road 11')
  for(const x of sites.values()){
    if(x!==venue)assert.ok(Math.hypot(x.x-venue.x,x.z-venue.z)>x.radius+venue.radius)
  }
  for(const {wall} of shopSites(city)){
    assert.ok(!venue.contains(wall.x,wall.z,7))
    assert.ok(!venue.path(wall.x,wall.z,7))
  }
  for(let x=-venue.w/2;x<=venue.w/2;x++)for(let z=-venue.d/2;z<=venue.d/2;z++){
    const p=venue.world([x,z])
    assert.equal(city.surface(p.x,p.z,1.2),null)
    assert.equal(city.isWater(p.x,p.z),false)
  }
  walk(venue.local(venue.road.x,venue.road.z),venue.spawn,0)
  walk(venue.spawn,venue.meet,0)
  walk(venue.spawn,[0,4],0)
  walk([0,4],venue.lift,0)
  walk([0,4],venue.service,0)
})

test('each rooftop order has a visible guest, an accessible counter and a route back to the lift',()=>{
  for(const guest of venue.guests)assert.ok(people.some(p=>p.x===guest[0]&&p.z===guest[1]&&p.y===y))
  for(const p of people)assert.equal(blocks.height(p.x,p.z,p.y),p.y)
  assert.equal(blocks.height(0,10.8,y),null)
  for(let round=0;round<3;round++){
    let previous=venue.lift
    const stops=itinerary('party',sites,round)
    assert.equal(stops[0].kind,'lift')
    for(const stop of stops.slice(1)){
      const point=venue.local(stop.x,stop.z)
      assert.equal(stop.y,y)
      walk(previous,point,y)
      previous=point
    }
    walk(previous,venue.lift,y)
  }
})
