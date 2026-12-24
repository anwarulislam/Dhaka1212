import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Scene,Vector3,PerspectiveCamera} from 'three'
import {readCity} from '../src/city.js'
import {stationsFor,ticketFare} from '../src/transit-routes.js'
import {platformAt,platformHeight,liftZ} from '../src/transit-platform.js'

const city=readCity(JSON.parse(readFileSync('public/dhaka/streets.json','utf8')))
const stations=stationsFor(city)
test('all five platforms line up with the waiting carriage in both directions',()=>{
  for(const station of stations)for(const sign of [-1,1]){
    const p=platformAt(station,sign)
    assert.ok(p.walkable(p.spawn.x,p.spawn.z))
    assert.ok(!p.door(p.spawn))
    for(let z=-34.6;z<=34.6;z+=.2){
      const a=p.world(5.87,z),edge=p.world(3.98,z),wall=p.world(8.3,z)
      assert.ok(p.walkable(a.x,a.z))
      assert.equal(p.walkable(edge.x,edge.z),false)
      assert.equal(p.walkable(wall.x,wall.z),false)
    }
    assert.ok(p.door(p.world(5.87,0)))
    assert.ok(p.exit(p.world(5.87,liftZ)))
    assert.ok(!p.exit(p.spawn))
    let speed=Infinity
    for(let i=0;i<140;i++){
      const at=p.at,open=p.open
      p.advance(1/24)
      assert.ok((p.at-at)*sign>=0)
      assert.ok(Math.abs(p.at-at)<=speed+1e-7)
      speed=Math.abs(p.at-at)
      assert.ok(p.open>=open&&p.open<=1)
      if(p.open)assert.equal(p.at,station.at)
    }
    assert.equal(p.open,1)
    assert.equal(p.at,station.at)
  }
})

test('walking and express tickets charge once, with platform exits, direction changes and cancellation',async t=>{
  // Traffic creates two radial shadow decals at import. No WebGL or gameplay
  // stubs are required to test platform transitions and the actual fare path.
  const old=globalThis.document
  globalThis.document={createElement:()=>({getContext:()=>({
    createRadialGradient:()=>({addColorStop(){}}),fillRect(){}
  })})}
  t.after(()=>{if(old)globalThis.document=old;else delete globalThis.document})
  const {createTransit}=await import('../src/transit.js')
  const origin=stations[2]
  const g={city,type:'foot',pos:new Vector3(origin.door.x,.13,origin.door.z),takeover:{},shops:{},cash:10,
    clearKeys(){},toFoot(){},banner(){},saveWallet(){this.paid=(this.paid||0)+1},alert(){},
    openActivities(tab){this.tab=tab}}
  const transit=createTransit(g,new Scene(),new PerspectiveCamera())
  g.outings={get busy(){return transit.active}}
  transit.select('metro-platform')
  assert.ok(transit.onPlatform&&!transit.riding)
  assert.equal(g.pos.y,platformHeight)
  transit.select('platform-change')
  assert.equal(transit.train.sign,-1)
  transit.select('rail-1')
  assert.ok(!transit.riding)
  const {x,z}=transit.train.world(5.87,0)
  g.pos.set(x,platformHeight,z)
  transit.train.advance(5)
  transit.interact()
  assert.equal(g.tab,'transit')
  assert.deepEqual(transit.options().filter(t=>t.id.startsWith('rail-')).map(t=>t.id),['rail-1','rail-0'])
  transit.select('rail-1')
  assert.ok(transit.onPlatform)
  assert.equal(g.cash,10)
  g.cash=100
  transit.select('rail-3')
  assert.ok(!transit.riding)
  transit.select('rail-1')
  assert.ok(transit.riding&&!transit.onPlatform)
  assert.equal(g.cash,100-ticketFare(2,1))
  assert.equal(g.paid,1)
  transit.interact()
  assert.ok(transit.onPlatform)
  assert.equal(transit.train.station.index,1)
  transit.cancel()
  assert.ok(!transit.active)
  assert.equal(g.pos.y,.13)
  transit.select('rail-0')
  assert.ok(transit.riding)
  transit.interact()
  assert.ok(!transit.active)
  assert.equal(g.pos.y,.13)
  assert.equal(g.paid,2)
  transit.select('metro-platform')
  assert.equal(transit.train.sign,1)
  transit.reset()
  assert.equal(transit.active,false)
  assert.equal(transit.platformHeight,undefined)
})
