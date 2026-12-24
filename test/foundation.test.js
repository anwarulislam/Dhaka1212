import test from 'node:test'
import assert from 'node:assert/strict'
import {drive,suspension} from '../src/handling.js'
import {accessible,closest,route,dist,blocks,district,obstructed} from '../src/routes.js'
import {bank,lakeCircuits} from '../src/shoreline.js'
import {starts} from '../src/start.js'
import {track} from '../src/story.js'

test('all free roam starts are on the left side of an open road in their named district',()=>{
  for(const p of starts){
    assert.equal(district(p),p.name)
    assert.ok(accessible(p.x,p.z,6))
    assert.ok(!obstructed(p.x,p.z,blocks))
    const c=closest(p)
    assert.ok((c.x-p.x)*Math.cos(p.yaw)-(c.z-p.z)*Math.sin(p.yaw)>1.8)
  }
})
test('both lanes follow both lake circuits without jumping or crossing the rail',()=>{
  for(const track of lakeCircuits())for(const dir of [-1,1]){
    for(let i=0;i<track.length;i+=.5){
      const a=track.sample(i,dir),b=track.sample(i+.5*dir,dir)
      assert.ok(accessible(a.x,a.z,6.8))
      assert.ok(dist(a,b)<.95)
      assert.ok((b.x-a.x)*Math.sin(a.yaw)+(b.z-a.z)*Math.cos(a.yaw)<0)
    }
    assert.ok(dist(track.sample(track.length,dir),track.sample(0,dir))<.001)
  }
})
test('all sprint checkpoints route continuously around the water even during closures',()=>{
  for(const point of bank)assert.ok(dist(closest(point),point)<.001)
  let distance=0
  for(let i=1;i<track.length;i++){
    const path=route(track[i-1],track[i],blocks)
    assert.ok(path.length>2)
    for(let j=1;j<path.length;j++){
      const a=path[j-1],b=path[j]
      distance+=dist(a,b)
      assert.ok(accessible((a.x+b.x)/2,(a.z+b.z)/2))
    }
  }
  assert.ok(distance>=700&&distance<780)
  const direct=route({x:161,z:0},{x:361,z:0},blocks)
  assert.ok(direct.every(p=>Math.abs(p.z)<.1))
})
const bike={type:'bike',max:33},bus={type:'bus',max:18}
const neutral={turn:0,throttle:0}
function simulate(body,speed,inputs,frames=60){
  const s=suspension()
  let yaw=0,d=0
  for(let k=0;k<frames;k++){
    const tick=drive(s,body,speed,{...neutral,...inputs},1/60)
    speed=tick.speed
    yaw+=tick.yaw;d+=Math.abs(speed)/60
    assert.ok(Number.isFinite(yaw+speed+s.rpm))
  }
  return {...s,speed,yaw,d}
}
test('steering depends on speed, direction of travel and wheelbase',()=>{
  assert.equal(simulate(bike,0,{turn:1}).yaw,0)
  assert.ok(simulate(bike,-5,{turn:1}).yaw<0)
  assert.ok(simulate(bike,7,{turn:1}).yaw>simulate(bus,7,{turn:1}).yaw)
  assert.ok(simulate(bike,7,{turn:1}).roll>0)
  assert.ok(simulate(bus,7,{turn:1}).roll<0)
})
test('monsoon braking takes more road and cannot put the bike into reverse',()=>{
  const dry=simulate(bike,20,{brake:true}),rain=simulate(bike,20,{brake:true,rain:true})
  assert.equal(dry.speed,0);assert.equal(rain.speed,0)
  assert.ok(rain.d>dry.d*1.17)
})
test('the courier retains his bike perk and coasts out of boost',()=>{
  const rider=simulate(bike,0,{throttle:1,courier:true},540)
  const ordinary=simulate(bike,0,{throttle:1},540)
  assert.ok(rider.gear>=4)
  assert.ok(rider.speed>ordinary.speed)
  const boost=simulate(bike,0,{throttle:1,courier:true,boost:true},540)
  const coast=simulate(bike,boost.speed,{throttle:1,courier:true},1)
  assert.ok(coast.speed<boost.speed&&coast.speed>boost.speed-.2)
})
