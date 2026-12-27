import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {createTakeover,vehicleTarget} from '../src/takeover.js'
import {swingDoor} from '../src/takeover-door.js'
import {createCombat} from '../src/combat.js'
import {createWalker} from '../src/streetlife-people.js'

const types={sedan:[1.84,4.55],bike:[.8,2.1],bus:[2.42,9.6],cng:[1.37,2.68],rickshaw:[1.26,2.72]}
function setup(type='sedan',yaw=.7,sign=1){
  const scene=new T.Scene(),hero=createWalker(0),[w,l]=types[type]
  const rig=new T.Group(),obj=new T.Group()
  rig.add(obj)
  scene.add(rig,hero)
  rig.position.set(17,0,22);rig.rotation.y=yaw
  const pos=(x,z)=>new T.Vector3(17+Math.cos(yaw)*x+Math.sin(yaw)*z,0,22-Math.sin(yaw)*x+Math.cos(yaw)*z)
  const source={type,active:true,rig,obj,pos:rig.position,w,l,yaw,speed:0}
  const g={city:{surface:()=>true,district:()=> 'Dhaka'},type:'foot',time:0,keys:new Set(),persona:0,
    pos:pos(sign*(w/2+.54),type==='bus'?-3.7:.15),yaw:0,speed:0,heat:0,rep:120,alert(){},post(){}}
  g.traffic={drivers:[source],parked:[],walkers:[],seize(c,g){
    assert.equal(c,source);c.active=false
    const vehicle={...c,rider:true}
    obj.userData.setRider=show=>vehicle.rider=show
    this.parked.push(vehicle)
    return vehicle
  }}
  g.combat=createCombat(g,scene,[hero])
  g.takeover=createTakeover(g,scene,[hero])
  function advance(n,dt=.05){
    for(let i=0;i<n;i++){
      g.time+=dt
      hero.userData.idle(g.time)
      g.combat.update(dt)
      g.takeover.update(dt)
    }
  }
  return {g,source,pos,advance}
}

test('only approachable slow civilian vehicles in free roam can be targeted',()=>{
  const {g,source,pos}=setup()
  assert.equal(vehicleTarget(g).car,source)
  source.speed=12;assert.equal(vehicleTarget(g),null)
  source.speed=0;source.rig.visible=false;assert.equal(vehicleTarget(g),null)
  source.rig.visible=true;g.pos.copy(pos(0,-3.84));assert.equal(vehicleTarget(g).occupied,true)
  g.pos.copy(pos(0,3.84));assert.equal(vehicleTarget(g),null)
  g.pos.copy(pos(-1.68,0));source.type='police';assert.equal(vehicleTarget(g),null)
  source.type='sedan';g.city=null;assert.equal(vehicleTarget(g),null)
})

test('cars in the way stop a walker on the road, not one on a footbridge above them',()=>{
  const {g,source,pos}=setup()
  const into=pos(0,0)
  assert.equal(g.takeover.blocked(into.x,into.z),true)
  g.pos.y=5.95;assert.equal(g.takeover.blocked(into.x,into.z),false)
  source.pos.y=5.95;assert.equal(g.takeover.blocked(into.x,into.z),true)
})

test('a parked vehicle remains a normal mount and bystanders cannot be pulled through a wall',()=>{
  const {g,source}=setup()
  const parked={...source,active:false,pos:g.pos.clone()}
  g.traffic.parked.push(parked)
  assert.equal(vehicleTarget(g).occupied,false)
  assert.equal(g.takeover.start(),false)
  g.traffic.parked.length=0
  const jam=createTakeover(g,new T.Scene(),[],()=>false)
  assert.equal(jam.start(),true)
  assert.equal(jam.busy,false)
  assert.equal(g.heat,0)
  assert.equal(source.active,true)
})

for(const [i,type] of Object.keys(types).entries()){
  test(type+' lets the player extract, fight or escape, then take the empty vehicle',()=>{
    const {g,source,advance}=setup(type,i*1.74,i%2===0?1:-1)
    const a=g.takeover
    assert.ok(a.start())
    assert.ok(a.busy)
    assert.equal(g.heat,1);assert.equal(g.hits,0)
    assert.equal(source.active,false);assert.equal(g.traffic.parked.length,1)
    assert.equal(a.target(),null)
    assert.ok(a.start());assert.equal(g.traffic.parked.length,1)
    advance(14)
    const driver=g.traffic.walkers[0],car=g.traffic.parked[0]
    assert.ok(driver.visible);assert.equal(car.rider,false)
    assert.equal(driver.userData.street,false)
    advance(18)
    assert.equal(a.busy,false);assert.ok(g.canHit)
    assert.ok(driver.userData.engaged)
    assert.equal(a.target().car,car)
    assert.equal(a.target().label,'Steal '+type)
    g.combat.attack();advance(6)
    assert.equal(g.hits,1);assert.equal(g.heat,2)
    g.type=type;g.traffic.parked.pop()
    const rep=g.rep
    a.mounted(car);a.mounted(car)
    assert.equal(g.rep,rep+35)
    advance(58)
    assert.ok(!driver.userData.engaged)
    a.reset();assert.ok(!driver.visible)
  })
}

test('interrupting an extraction clears the unlocked rider and scene',()=>{
  const {g,advance}=setup('cng')
  g.takeover.start()
  advance(11)
  g.takeover.reset()
  assert.ok(!g.takeover.busy)
  assert.ok(!g.traffic.walkers[0].visible)
  assert.equal(g.traffic.parked[0].rider,false)
})

test('drivers clear both sides of a vehicle without stepping under the road',()=>{
  for(const type of Object.keys(types))for(const side of [-1,1]){
    const {g,advance}=setup(type,.45,side)
    assert.ok(g.takeover.start())
    const actor=g.traffic.walkers[0]
    let planted=0
    for(let i=0;i<90;i++){
      advance(1,1/60)
      if(!actor.visible)continue
      actor.updateMatrixWorld(true)
      for(const limb of ['left','right']){
        const foot=actor.children[0].skeleton.getBoneByName(limb+'Foot')
        const heel=new T.Vector3(0,-.081,.075).applyMatrix4(foot.matrixWorld)
        const toe=new T.Vector3(0,-.081,-.181).applyMatrix4(foot.matrixWorld)
        const height=Math.min(heel.y,toe.y)
        assert.ok(height>=-.001,type+' must stay above the ground')
        if(height<.004)planted++
      }
    }
    assert.ok(planted>30,type+' must return to a grounded stance')
  }
})

test('sedan door pivots independently and restores the exact shared mesh',()=>{
  const obj=new T.Group(),sprung=new T.Group()
  obj.add(sprung)
  const geo=new T.BoxGeometry(.05,.21,.31).translate(.85,.53,-.3)
  const chassis=new T.Mesh(geo)
  sprung.add(chassis)
  const door=swingDoor({type:'sedan',obj},1)
  door.open(.8)
  assert.ok(sprung.children[1].rotation.y>.85)
  assert.notEqual(chassis.geometry,geo)
  assert.equal(geo.index.count,36)
  door.close()
  assert.equal(sprung.children.length,1)
  assert.equal(chassis.geometry,geo)
})
