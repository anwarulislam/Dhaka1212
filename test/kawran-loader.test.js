import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Vector3} from 'three'
import {compileSite} from '../src/landmark-kit.js'
import {sites} from '../src/landmark-districts.js'
import {loaderStops,tailgate} from '../src/kawran-route.js'
import {createLoader} from '../src/kawran-loader.js'
import {createWalker} from '../src/streetlife-people.js'

const site={...sites.find(s=>s.id==='kawran'),x:0,z:0,yaw:0,world:([x,z])=>({x,z}),local:(x,z)=>[x,z]}

test('Kawran truck blocks its own footprint and keeps the entrance, host and all deliveries accessible',()=>{
  const {blocks}=compileSite(site,false)
  const check=([a,b],[x,z])=>{
    const steps=Math.ceil(Math.hypot(x-a,z-b)*9)
    for(let i=0;i<=steps;i++){
      const t=i/steps
      assert.notEqual(blocks.height(a+t*(x-a),b+t*(z-b),0,.3),null)
    }
  }
  assert.equal(blocks.height(tailgate[0],tailgate[1]-3),null)
  check(site.spawn,site.meet)
  check(site.spawn,[0,tailgate[1]])
  check([0,tailgate[1]],tailgate)
  const loads=loaderStops(site)
  assert.equal(loads.length,6)
  for(const {x,z,pickup} of loads){
    if(pickup)continue
    const corner=[x<0?x:0,tailgate[1]]
    const lane=[corner[0],z]
    check(tailgate,corner)
    if(lane[1]!==corner[1])check(corner,lane)
    if(lane[0]!==x)check(lane,[x,z])
  }
  assert.notEqual(loaderStops(site,1)[0].load,loads[0].load)
})

test('the unloading job attaches real cargo, caps damage, validates each basket and cleans up',()=>{
  const scene=new Scene(),actors=[createWalker(0),createWalker(1)]
  const g={time:0,landmarks:{byId:new Map([['kawran',site]])},type:'foot',playerActors:actors,
    pos:new Vector3(),persona:0,speed:0,alert(){},banner(){}}
  const loader=createLoader(g,scene),active={id:'loader',penalty:0}
  const [lift,drop,other,wrong]=loaderStops(site)
  const move=t=>g.pos.set(t.x,0,t.z)
  assert.equal(loader.interact(lift),false)
  move(lift)
  loader.update(1/30,active,0,lift)
  assert.equal(loader.interact(lift),true)
  assert.equal(actors[0].userData.carry,1)
  assert.ok(actors[0].getObjectByName('Market basket · tomatoes'))
  g.speed=2.55
  for(let i=0;i<45;i++)loader.update(1/30,active,1,drop)
  assert.equal(active.penalty,0)
  g.persona=1;g.speed=6.8
  for(let i=0;i<120;i++){g.time+=1/30;loader.update(1/30,active,1,drop)}
  assert.equal(active.penalty,165)
  assert.equal(actors[0].userData.carry,0)
  assert.equal(actors[1].userData.carry,1)
  move(wrong)
  assert.equal(loader.interact(wrong),false)
  move(drop)
  assert.equal(loader.interact(drop),true)
  assert.equal(actors[1].userData.carry,0)
  move(other)
  assert.equal(loader.interact(lift),false)
  assert.equal(loader.interact(other),true)
  loader.reset()
  assert.equal(actors[1].userData.carry,0)
  assert.ok(!actors[1].getObjectByName('Market basket · lemons'))
})
