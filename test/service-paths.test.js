import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {readCity} from '../src/city.js'
import {createBusNetwork,linePath} from '../src/bus-network.js'
import {groupBays} from '../src/bus-stands.js'
import {busStops,lines} from '../src/dhaka-lines.js'
import {metroStations} from '../src/metro-corridor.js'
import {newLedger} from '../src/para-life.js'
import {beginSwim,stroke} from '../src/river-swim.js'
import {rubbleWorld,stackSites} from '../src/market-physics.js'
import {encodeLift,decodeLift} from '../src/lift-link.js'

const city=readCity(JSON.parse(readFileSync('public/dhaka/streets.json')))
const net=createBusNetwork(city)
test('all named services stay on connected full-width roads without u-turns',()=>{
  assert.equal(net.runs.length,12)
  for(const r of net.runs){
    assert.equal(r.board.to,r.stops.at(-1).name)
    assert.equal(r.board.from,r.stops[0].name)
    const seen=new Set()
    for(const e of r.segments){
      assert.ok(e.edge.width>=10)
      assert.ok(net.byEdge.get(e.edge.id).includes(e))
      assert.ok(!seen.has(e.a));seen.add(e.a)
      if(e.prev){
        assert.equal(e.prev.next,e)
        assert.equal(e.prev.b,e.a)
        assert.ok(e.dx*e.prev.dx+e.dz*e.prev.dz>-.5)
      }
    }
    for(const [i,s] of r.stops.entries()){
      // The bus from Mirpur stops at the metro station of that name, 600 m west.
      const named=[busStops[s.id],...s.id==='bijoy'?[metroStations.find(m=>m.id==='bijoy-sarani')]:[]]
      assert.ok(named.some(p=>Math.hypot(s.x-p.x,s.z-p.z)<235),r.board.to+': '+s.name)
      assert.ok(city.surface(s.x,s.z,-1.22))
      assert.ok(city.surface(s.kerb.x,s.kerb.z,2.44))
      assert.ok((s.kerb.x-s.x)*s.dz-(s.kerb.z-s.z)*s.dx>1)
      if(i)assert.ok(s.at>r.stops[i-1].at+39)
      if(i+3>=r.stops.length)continue
      const shift=net.pickRun(s,()=>true,{run:r,stop:s})
      assert.equal(shift.stops.length,4)
      const leg=linePath(r,shift.start,shift.stops[3])
      assert.equal(leg.at(-1),shift.stops[3])
      const fare=net.passenger(r,s,shift.stops[3])
      assert.ok(fare.cost.bus>=10)
      assert.ok(fare.points.length>1)
    }
  }
  const poles=groupBays(net)
  for(const p of poles){
    assert.ok(city.surface(p.x,p.z,2.44))
    assert.ok(!city.surface(p.x,p.z,0))
    assert.ok(!city.isWater(p.x,p.z))
  }
  for(const run of net.runs)for(const stop of run.stops.slice(0,-1))
    assert.ok(poles.some(p=>p.calls.some(s=>s.run===run&&s.stop===stop)))
})
test('Raida and Balaka separate after Kuril and reverse to the correct terminals',()=>{
  const raida=net.find('raida'),balaka=net.find('balaka')
  assert.equal(raida.board.from,'Abdullahpur')
  assert.equal(raida.board.to,'Jatrabari')
  assert.equal(balaka.board.to,'Sayedabad')
  const east=raida.stops.map(s=>s.id),west=balaka.stops.map(s=>s.id)
  assert.ok(east.includes('kuril')&&east.includes('ramp')&&!east.includes('moha'))
  assert.ok(west.includes('kuril')&&west.includes('moha')&&west.includes('kamal')&&!west.includes('ramp'))
  for(const {variant,calls} of lines)assert.deepEqual(net.find(variant,-1).stops.map(s=>s.id),[...calls].reverse())
  const blocked=raida.segments[raida.stops[2].segment].edge
  city.constructionBlocked=e=>e===blocked
  try{
    assert.equal(net.passenger(raida,raida.stops[0],raida.stops[3]),undefined)
    assert.equal(net.pickRun(raida.stops[0],()=>true,{run:raida,stop:raida.stops[0]}),undefined)
  }finally{delete city.constructionBlocked}
})
test('Sadarghat diver reaches the first submerged ring, surfaces when breath is low and stays in water',()=>{
  const a=beginSwim(),keys=new Set(['Space','KeyW'])
  for(let i=0;i<390;i++)stroke(city,a,1/60,keys)
  assert.equal(a.gate,1);assert.ok(city.isWater(a.x,a.z))
  keys.delete('KeyW')
  for(let i=0;i<980;i++)stroke(city,a,1/60,keys)
  assert.equal(a.depth,0);assert.ok(a.air>0)
})
test('crate contacts use a real rigid body and damage saves only validated keys',async()=>{
  const sites=stackSites(city,city.spawn())
  assert.ok(sites.length>0)
  const key=sites[0].key
  assert.deepEqual(newLedger({damage:{[key]:{day:20},test:{day:22}}}).damage,{[key]:{day:20}})
  const {R,world}=await rubbleWorld()
  try{
    const crate=world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(0,2,0))
    world.createCollider(R.ColliderDesc.cuboid(.36,.215,.26),crate)
    for(let i=0;i<120;i++)world.step()
    assert.ok(Math.abs(crate.translation().y-.215)<.01)
  }finally{world.free()}
})
test('co-op traffic packets reject duplicate, malformed or nonfinite slots',()=>{
  const car={active:true,rig:{visible:true},id:5,pos:{x:293,z:1530},yaw:1.3,speed:11,line:3}
  const packet=encodeLift({mode:1,line:4,drivers:[car]})
  assert.equal(decodeLift(packet).slots.get(5).line,3)
  assert.equal(decodeLift(packet.slice(1)),null)
  assert.equal(decodeLift(encodeLift({mode:1,drivers:[car,car]})),null)
  new DataView(packet).setFloat32(12,NaN,true)
  assert.equal(decodeLift(packet),null)
})

import {simulateServices} from '../src/line-demand.js'
import {addStory} from '../src/story.js'
import {saveChoice,validWorld} from '../src/world-saves.js'
import {expressMetres} from '../src/intercity.js'
test('worker computes a bounded service load in both directions and stretches headways overnight',()=>{
  const at=hour=>simulateServices({clock:{ordinal:12445,hour,minute:hour*60}})
  const morning=at(8)
  assert.equal(Object.keys(morning).length,12)
  assert.deepEqual(morning,at(8))
  assert.ok(morning['raida+'].kuril.interval<at(3)['raida+'].kuril.interval)
  for(const calls of Object.values(morning))for(const s of Object.values(calls)){
    assert.ok(s.load>=0&&s.load<=48)
    assert.ok(s.count>=0&&s.dwell>=2&&s.dwell<=8)
  }
})
test('save slots reject unknown versions, unknown characters and unreadable portfolios',()=>{
  const data={slot:'1',date:12345,version:1,choice:{location:2,persona:1,type:'bike',walk:true},
    wallet:JSON.stringify({cash:120,ledger:{}}),life:'{}'}
  assert.equal(validWorld(data),true)
  assert.equal(validWorld({...data,version:2}),false)
  assert.equal(validWorld({...data,life:'{' }),false)
  assert.equal(validWorld({...data,choice:{...data.choice,persona:3}}),false)
})
test('the express eases in and brakes before arrival without reversing',()=>{
  assert.equal(expressMetres(0),0)
  for(let i=0;i<52;i++)assert.ok(expressMetres(i)<expressMetres(i+1))
  assert.ok(expressMetres(1)<expressMetres(9)-expressMetres(8))
  assert.equal(expressMetres(53),expressMetres(52))
})
test('active rental restores on foot instead of issuing a free vehicle',()=>{
  const game={city:{district:()=>'Gulshan'},persona:1,type:'cycle'}
  assert.deepEqual(saveChoice(game),{location:2,persona:1,type:'bike',walk:true})
  assert.equal(saveChoice({...game,type:'bike'}).walk,false)
})

test('the bicycle marker stays until the rider is within the QR interaction zone',()=>{
  const g={target:{x:0,z:0,dock:3},pos:{x:2,z:0}}
  addStory(g)
  assert.equal(g.nearObjective(),false)
  g.pos.x=.9
  assert.equal(g.nearObjective(),true)
  g.pos.x=5
  delete g.target.dock
  assert.equal(g.nearObjective(),true)
})
