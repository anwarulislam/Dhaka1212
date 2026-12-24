import {test} from 'node:test'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {readCity,projection} from '../src/city.js'
import {createPatrol,seesPlayer,witnesses} from '../src/city-patrol.js'
import {approach,distance} from '../src/patrol-drive.js'

const map=readCity(JSON.parse(readFileSync(new URL('../public/dhaka/streets.json',import.meta.url))))
function unit(){
  return {active:false,w:1.84,l:4.55,rig:{visible:false,rotation:{}},
    pos:{x:0,y:0,z:0,set(x,y,z){Object.assign(this,{x,y,z})}},
    obj:{userData:{animate(){}}}}
}
function setup(passers=[]){
  const cops=[unit(),unit()]
  const pos={...map.spawn(0),y:0}
  const roads=map.nearby(pos.x,pos.z,180).slice().sort((a,b)=>projection(pos.x,pos.z,a).distance-projection(pos.x,pos.z,b).distance)
  const posts=[],alerts=[]
  const g={pos,type:'foot',body:{pos,l:.45,w:.45},yaw:pos.yaw,time:0,heat:1,
    speed:0,pursuit:0,arrest:0,persona:0,city:map,post:t=>posts.push(t),alert:t=>alerts.push(t)}
  const patrol=createPatrol({city:map,cops,walkers:passers,parked:[],drivers:[],
    overlap:(a,b)=>distance(a.pos,b.pos)<2.55,discard(c){c.active=false},routine(){}})
  function run(seconds,hz=30){
    for(let i=0;i<seconds*hz;i++){
      const dt=1/hz
      g.time+=dt
      const pressure=patrol.update(dt,g,roads)
      g.arrest=Math.max(0,g.arrest+(pressure||-dt*1.4))
      for(const c of cops)if(c.active)assert.ok(map.surface(c.pos.x,c.pos.z,-.87),'Car left road')
    }
  }
  return {g,cops,run,patrol,posts,alerts}
}
test('visibility respects facing, rain, load shedding, walls, and a rooftop escape',()=>{
  const g={pos:{x:0,y:0,z:-49},city:{footpaths:{canStand:()=>true}}}
  const c={pos:{x:0,z:0},yaw:0}
  assert.equal(seesPlayer(g,c),true)
  g.rain=true;assert.equal(seesPlayer(g,c),false)
  g.rain=false;g.blackout=true;assert.equal(seesPlayer(g,c),false)
  g.blackout=false;c.yaw=Math.PI;assert.equal(seesPlayer(g,c),false)
  c.yaw=0;g.city.footpaths.canStand=(x,z)=>z> -17||z< -19
  assert.equal(seesPlayer(g,c),false)
  g.city.footpaths.canStand=()=>true;g.landmarks={height:(x,z)=>z< -3&&z> -6?null:undefined}
  assert.equal(seesPlayer(g,c),false)
  delete g.landmarks;g.pos.y=4.8
  assert.equal(seesPlayer(g,c),false)
})
test('a curbside caller reports once, while passers-by on the street keep moving',()=>{
  const p=map.spawn(0)
  const walkers=[4,7,12,8,22,37].map((d,i)=>({position:{x:p.x,y:i===1?0:.13,z:p.z+d},
    visible:true,userData:{engaged:i===3}}))
  const {g,posts,patrol,run}=setup(walkers)
  assert.equal(witnesses(g,walkers),walkers[2])
  assert.equal(walkers[1].userData.witness.record,false)
  assert.equal(walkers[3].userData.witness,null)
  assert.equal(walkers[5].userData.witness,null)
  run(.6)
  assert.equal(patrol.status,'REPORTED');assert.equal(posts.length,0)
  run(.66)
  assert.equal(posts.length,1)
  assert.equal(patrol.siren,true)
  g.heat=2;run(2)
  assert.equal(posts.length,1)
})
test('patrol cars close on a stopped player and never raise arrest at speed or through cover',()=>{
  for(const hz of [24,60,120]){
    const {g,cops,run,patrol}=setup()
    g.heat=2
    run(1.9,hz);assert.ok(!cops.some(c=>c.active))
    run(1,hz);assert.ok(cops.every(c=>c.active))
    const first=distance(cops[0].pos,g.pos)
    run(3.5,hz);assert.ok(distance(cops[0].pos,g.pos)<first)
    assert.equal(patrol.status,'SPOTTED')
    g.speed=10;run(3,hz);assert.equal(g.arrest,0)
    g.speed=0;run(1.5,hz);assert.ok(g.arrest>1)
    g.pos.y=4.8;run(4,hz)
    assert.equal(g.arrest,0)
    assert.match(patrol.status,/^SEARCH/)
    assert.equal(patrol.siren,false)
    g.pos.y=0;run(.35,hz)
    assert.equal(g.pursuit,0)
    assert.equal(patrol.status,'SPOTTED')
    run(3.4,hz);assert.ok(g.arrest>3)
  }
})
test('heat fades only out of sight and clears faster for Babu or during blackouts',()=>{
  const plain=setup(),babu=setup(),dark=setup()
  for(const {g} of [plain,babu,dark]){g.pos.y=5;g.heat=2}
  babu.g.persona=2;dark.g.blackout=true
  plain.run(11);babu.run(11);dark.run(11)
  assert.deepEqual([plain.g.heat,babu.g.heat,dark.g.heat],[2,2,1])
  plain.run(5);babu.run(5)
  assert.deepEqual([plain.g.heat,babu.g.heat],[1,0])
  assert.equal(babu.patrol.status,'')
  assert.equal(babu.alerts.at(-1),'Police evaded')
  plain.g.heat=0;plain.run(.1)
  assert.equal(plain.patrol.siren,false)
  assert.ok(plain.cops.every(c=>c.obj.userData.routine))
})
test('local dispatch route follows the mapped network and stops at the embankment',()=>{
  const p=map.spawn(0),q=map.nearest(p.x+35,p.z+45)
  const road=approach(map,p,q)
  assert.ok(road.length>1)
  for(const p of road)assert.ok(map.surface(p.x,p.z))
  assert.ok(distance(road.at(-1),q)<.01)
  assert.deepEqual(approach(map,{x:931,z:6009},{x:720,z:6215}),[])
})
test('a seen vehicle draws a faster dispatch on the next incident and a different car does not',()=>{
  const {g,run,patrol,posts}=setup()
  g.type='sedan';g.body={...g.body,l:4.55,w:1.84}
  run(7)
  assert.equal(patrol.status,'SPOTTED')
  g.heat=0;run(.1)
  // Leave the patrol behind so the next report occurs without line of sight.
  g.pos.y=5;g.heat=1;run(.6)
  assert.equal(patrol.status,'DISPATCHED')
  assert.ok(posts.some(line=>line.includes('earlier report')))
  g.heat=0;run(.1);g.body={...g.body};g.heat=1;run(.6)
  assert.equal(patrol.status,'REPORTED')
})
