import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {readCity} from '../src/city.js'
import {compileSite} from '../src/landmark-kit.js'
import {newAircraft} from '../src/flight-controls.js'
import {field,local,bays,yaw,targets,runway,terminalDesks,reserved,ground} from '../src/flight-runway.js'
import {aircraft,windsocks} from '../src/flight-models.js'
import {createFlight} from '../src/flight.js'
import {airspace} from '../src/flight-skyline.js'

const city=readCity(JSON.parse(readFileSync(new URL('../public/dhaka/streets.json',import.meta.url),'utf8')))
city.reserved=reserved

test('airport field is aligned, free of roads, clear of hangars and reachable at both stands',()=>{
  const site=compileSite({x:0,z:0,yaw,build:runway,name:'Club'},'asset')
  for(let u=-14;u<=14;u+=7)for(let v=-748;v<980;v+=4){
    const {x,z}=field(u,v)
    const check=local(x,z)
    assert.ok(Math.hypot(check.u-u,check.v-v)<1e-7)
    assert.ok(reserved(x,z))
    assert.equal(city.surface(x,z),null)
    assert.equal(site.blocks.height(u,v),0)
  }
  for(const t of targets){
    const {u,v}=local(t.x,t.z)
    assert.ok(reserved(t.x,t.z)&&site.blocks.height(u,v)===0)
    assert.equal(city.surface(t.x,t.z),null)
  }
  const wind=windsocks(site.node)
  const sock=site.node.children.at(-1)
  wind(0);const dir=sock.quaternion.clone()
  wind(3)
  assert.ok(sock.quaternion.angleTo(dir)>.014)
  const desks=compileSite({x:0,z:0,yaw:0,build:terminalDesks},'asset')
  for(const x of [-6.18,6.18]){
    assert.equal(desks.blocks.height(x,42.33),null)
    assert.equal(desks.blocks.height(x,43.54),0)
  }
})
test('both models use finite geometry, grounded running gear and a distinct close-up flight deck',()=>{
  for(const kind of Object.keys(bays)){
    const model=aircraft(kind),a=newAircraft(kind)
    model.update(a,.03,null,false)
    const ext=model.node.children[0]
    assert.ok(ext.visible)
    const bounds=new T.Box3().setFromObject(ext,true)
    assert.ok(bounds.min.y>-.012&&bounds.min.y<.079)
    assert.ok(bounds.max.y>3&&bounds.max.y<4.5)
    model.update(a,.03,null,true)
    assert.ok(!ext.visible&&model.node.children[1].visible)
    let triangles=0
    model.node.traverse(m=>{
      if(!m.isMesh)return
      assert.ok(m.geometry.attributes.position.array.every(Number.isFinite))
      triangles+=m.geometry.index.count/3
    })
    assert.ok(triangles>3500&&triangles<33000)
  }
})
test('streamed Dhaka skyline is bounded and unloads its geometry after crossing the city',()=>{
  const scene=new T.Scene(),sky=airspace(scene,city)
  const group=scene.children[0]
  const g={pos:{x:1000,z:-9190},settings:{quality:'High'}}
  for(let i=0;i<56;i++)sky.update(g)
  assert.ok(group.children.length>=40&&group.children.length<=51)
  const first=group.children.find(x=>x.isInstancedMesh)
  let disposed=false
  first.addEventListener('dispose',()=>{disposed=true})
  g.pos={x:-213,z:2104}
  for(let i=0;i<54;i++)sky.update(g)
  assert.ok(disposed&&group.children.length<=51)
  for(const m of group.children){
    if(m.isInstancedMesh)assert.ok(m.instanceMatrix.array.every(Number.isFinite))
    assert.ok(m.geometry.attributes.position.array.every(Number.isFinite))
  }
  sky.clear()
  assert.equal(scene.children.length,0)
  assert.equal(group.children.length,0)
})
test('airfield transfer, restrictions, controls, camera change, safe exit and airborne reset restore foot state',()=>{
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(55,1.5,.082,497)
  scene.fog=new T.FogExp2(0x999999,.0074)
  const body={type:'foot'},motion={rpm:.23},pos=new T.Vector3()
  const t3={x:1115,z:-9240,yaw:2.18,local:(x,z)=>[x-1115,z+9240]}
  const g={city,body,motion,pos,time:0,keys:new Set(),type:'foot',heat:0,
    landmarks:{byId:new Map([['terminal-3',t3]])},
    settings:{quality:'Performance'},alert(){},clearKeys(){this.keys.clear()},
    toFoot(){this.type='foot'},combat:{reset(){}},takeover:{reset(){}},
    fastTravel(t){pos.set(t.x,ground,t.z);return true}}
  const flight=createFlight(g,scene,cam)
  g.flight=flight
  for(const kind of Object.keys(bays)){
    g.heat=1
    assert.equal(flight.visit(kind),false)
    g.heat=0
    pos.set(t3.x+(kind==='plane'?-6.18:6.18),0,t3.z+43.57)
    flight.update(.016)
    assert.ok(flight.prompt()[1].includes('transfer'))
    assert.ok(flight.interact())
    flight.update(.016)
    assert.ok(flight.walkable(pos.x,pos.z))
    assert.ok(flight.prompt()[1].includes('Board'))
    assert.ok(flight.interact())
    assert.equal(g.type,kind)
    assert.ok(flight.active&&flight.state.kind===kind)
    assert.equal(flight.walkable(g.pos.x,g.pos.z),false)
    assert.ok(flight.input('KeyE',true))
    assert.equal(g.type,'foot')
    assert.ok(flight.interact())
    flight.input('KeyW',true)
    flight.input('ShiftLeft',true)
    for(let i=0;i<360;i++){
      flight.update(1/60)
      flight.afterWorld()
    }
    assert.ok(flight.state.h>10)
    assert.equal(flight.input('KeyE',true),false)
    assert.equal(g.type,kind)
    assert.ok(cam.far>1400&&scene.fog.density<.0074)
    flight.input('KeyC',true);flight.update(.016)
    assert.ok(cam.position.distanceTo(g.pos)<3)
    flight.input('KeyR',true)
    assert.ok(!flight.active&&flight.prompt())
    assert.equal(cam.far,497)
    assert.equal(cam.near,.082)
    assert.equal(scene.fog.density,.0074)
    assert.equal(g.body,body)
    assert.equal(g.motion,motion)
    assert.equal(g.speed,0)
    assert.equal(g.keys.size,0)
    assert.equal(g.type,'foot')
  }
})

test('the flight mixer creates only temporary foley sources and fades them when frames stop',async()=>{
  const {flightFoley}=await import('../src/flight-foley.js')
  const param=()=>({targets:[],setTargetAtTime(...p){this.targets.push(p)},cancelScheduledValues(){this.targets=[]}})
  const node=()=>({gain:param(),frequency:param(),Q:param(),connect(n){this.dest=n},disconnect(){this.dest=null}})
  const sources=[],gains=[]
  const source=()=>{
    const n={...node(),start(){this.play=true},stop(t){this.stopTime=t}}
    sources.push(n);return n
  }
  const ctx={currentTime:4,sampleRate:24000,createOscillator:source,createBufferSource:source,
    createGain(){const n=node();gains.push(n);return n},createBiquadFilter:node,
    createBuffer:(_,n)=>({getChannelData:()=>new Float32Array(n)})}
  const bus=node()
  assert.equal(flightFoley({},'plane'),undefined)
  for(const kind of Object.keys(bays)){
    sources.length=gains.length=0
    const f=flightFoley({ctx,bus},kind)
    assert.equal(gains[0].dest,bus)
    const a={...newAircraft(kind),rpm:.75,speed:30}
    f.update(a,false)
    const [on,off]=gains[0].gain.targets
    assert.ok(on[0]>0&&off[0]===0&&off[1]>on[1])
    f.stop()
    assert.ok(sources.length>=3&&sources.every(s=>s.play&&s.stopTime>ctx.currentTime))
    sources.find(s=>s.onended).onended()
    assert.equal(gains[0].dest,null)
  }
})
