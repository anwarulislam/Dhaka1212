import test,{beforeEach} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {ahead,complete,linked,resume,rush,underway,waiting,work} from '../src/build-ahead.js'
import {createWalker} from '../src/streetlife-people.js'
import {createVehicle,prepareVehicle} from '../src/vehicles.js'
import {updatePeopleDetail} from '../src/people-detail.js'
import {installPortrait} from '../src/portrait-art.js'
import {portraitPacks} from '../src/portrait-packs.js'

const pen=new Proxy({},{get:(o,k)=>k in o?o[k]:/^create/.test(k)?()=>({addColorStop(){}}):()=>{},set:(o,k,v)=>(o[k]=v,true)})
// One build step per simulated frame. A long pause on a busy host must
// not trigger the idle fallback between steps or strand work in the queue.
let now=0
beforeEach(t=>{t.mock.method(performance,'now',()=>now)})
const tick=()=>{now+=1000/60;work(0,0)}
const canvas=t=>{globalThis.document={createElement:()=>({getContext:()=>pen})};t.after(()=>{delete globalThis.document})}
const arrays=geo=>[...Object.values(geo.attributes),geo.index,...Object.values(geo.morphAttributes).flat()].map(a=>a.array)
function until(ready,limit=400){
  let frames=0
  while(!ready()){assert.ok(++frames<limit,'still not ready');tick()}
  return frames
}

test('work advances the pressing job first, finishes on demand and forgets what nobody asks for',()=>{
  const log=[],job=name=>function*(){for(let i=0;i<3;i++){log.push(name+i);yield}log.push(name+'!')}
  tick();assert.equal(underway(),true)
  ahead('a',job('a'));ahead('b',job('b'))
  tick();ahead('b',job('x'),true);tick()
  assert.deepEqual(log,['a0','b0'])
  assert.equal(rush('b'),true)
  assert.deepEqual(log,['a0','b0','b1','b2','b!'])
  assert.equal(rush('b'),false)
  for(let i=0;i<5;i++)tick()
  assert.equal(log.at(-1),'a!');assert.equal(waiting(),0)
  const never=[]
  ahead('late',function*(){for(;;){never.push(1);yield}})
  for(let i=0;i<140;i++)tick()
  assert.equal(waiting(),0);assert.ok(never.length<=91)
  // Errors surface, and the job does not stay to repeat them every frame.
  ahead('broken',function*(){yield;throw Error('no such mesh')})
  tick();assert.throws(tick,/no such mesh/);assert.equal(waiting(),0)
  assert.equal(complete((function*(){yield;return 9})()),9)
  now+=251
  assert.equal(underway(),false,'a real gap between frames enables immediate builds')
})

test('a close body made in slices is byte for byte the one made at once',()=>{
  const direct=createWalker(5);direct.userData.detail(true)
  // The same mesh again under the campus key, whose garment differs, so
  // compare two fresh keys: one built at once and one in slices.
  const twin=createWalker(9),street=twin.children[0].geometry
  tick()
  assert.ok(until(()=>twin.userData.prepare())>30)
  assert.equal(twin.children[0].geometry,street,'nobody changes before they are asked to')
  twin.userData.detail(true)
  const sliced=arrays(twin.children[0].geometry).map(a=>a.slice())
  assert.notEqual(twin.children[0].geometry,street)
  return import('../src/streetlife-people.js?whole').then(({createWalker})=>{
    const whole=createWalker(9);whole.userData.detail(true)
    assert.deepEqual(arrays(whole.children[0].geometry),sliced)
  })
})

test('detail that is needed at once completes a half-made body instead of starting over',()=>{
  const a=createWalker(10),b=createWalker(10)
  tick();a.userData.prepare();tick();tick()
  assert.equal(waiting(),1)
  b.userData.detail(true)
  assert.equal(waiting(),0)
  a.userData.detail(true)
  assert.equal(a.children[0].geometry,b.children[0].geometry)
})

test('somebody walking up is ready on arrival, and a sudden neighbour waits a few frames at most',()=>{
  const at={x:0,z:0},person=(x,z,ready)=>{
    const calls=[]
    return {detail:false,portrait:false,calls,body:{visible:true,position:{x,z},userData:{detail:on=>calls.push(on),prepare:urgent=>{calls.push(urgent?'now':'soon');return ready()}}}}
  }
  let made=0
  const walker=person(6,0,()=>++made>20),passing=person(6,5,()=>true),still=person(3.5,0,()=>true)
  let frames=0
  while(!walker.detail&&frames<400){
    walker.body.position.x-=1.4/60;passing.body.position.x-=1.4/60
    updatePeopleDetail([walker,passing,still],at,'High');frames++
  }
  assert.ok(Math.abs(walker.body.position.x-2.92)<.03,'arrives sharp at the usual distance')
  assert.deepEqual(passing.calls,[]);assert.deepEqual(still.calls,[])
  assert.equal(walker.calls.at(-1),true)
  const sudden=person(1,0,()=>false)
  for(let i=0;i<24;i++)updatePeopleDetail([sudden],at,'High')
  assert.equal(sudden.detail,false)
  updatePeopleDetail([sudden],at,'High')
  assert.equal(sudden.detail,true)
  const quick=person(1,0,()=>false)
  updatePeopleDetail([quick],at,'Performance')
  assert.deepEqual(quick.calls,[])
})

test('every near vehicle prepared in slices equals the one built at once, and is quick to create',async t=>{
  canvas(t)
  const {createVehicle:whole}=await import('../src/vehicles.js?whole')
  const shape=v=>{const list=[];v.traverse(o=>{if(o.isMesh)list.push(...arrays(o.geometry))});return list}
  for(const type of ['cng','bus','bike','sedan','police','rickshaw','ambulance']){
    tick()
    assert.ok(until(()=>prepareVehicle(type))>12,type+' is made in small steps')
    assert.deepEqual(shape(createVehicle(type,0x2a597d,true)),shape(whole(type,0x2a597d,true)),type)
  }
})

test('art that lands on the street replaces a body in slices and frees the old one once',async t=>{
  const people=[createWalker(11),createWalker(11)]
  for(const p of people)p.userData.detail(true)
  const old=people[0].children[0].geometry
  let freed=0
  old.addEventListener('dispose',()=>freed++)
  for(const name of portraitPacks.filter(n=>!/^face-(?!11$)/.test(n))){
    const file=readFileSync(new URL('../public/art/portraits/'+name+'.bin',import.meta.url))
    await installPortrait(name,file.buffer.slice(file.byteOffset,file.byteOffset+file.length))
  }
  let frames=0
  while(people.some(p=>p.children[0].geometry===old)){
    assert.ok(++frames<120)
    tick();people.forEach(p=>p.userData.idle(frames/60))
    if(frames===3)assert.equal(people[0].children[0].geometry,old,'the old look stays meanwhile')
  }
  assert.ok(frames>10)
  assert.equal(people[0].children[0].geometry,people[1].children[0].geometry)
  assert.equal(freed,1)
})

test('builds that take turns in any order, with others made in between, stay exact',async t=>{
  canvas(t)
  const fresh=await Promise.all(['vehicles','streetlife-people'].map(f=>import('../src/'+f+'.js?turns')))
  const plain=await Promise.all(['vehicles','streetlife-people'].map(f=>import('../src/'+f+'.js?plain')))
  const types=['cng','bus','bike','sedan','police','rickshaw','ambulance'],ids=[3,5,7,9,12]
  let seed=9
  const pick=n=>(seed=Math.imul(seed,1664525)+1013904223>>>0)%n
  const walkers=ids.map(id=>fresh[1].createWalker(id))
  let asks=[...types.map(type=>[type,urgent=>fresh[0].prepareVehicle(type,urgent)]),...walkers.map((w,i)=>['person '+ids[i],urgent=>w.userData.prepare(urgent)])]
  tick()
  for(let frames=0;asks.length;frames++){
    assert.ok(frames<4000)
    const turn=pick(asks.length)
    asks=asks.filter(([,ask],i)=>!ask(i===turn))
    tick()
    // Somebody else is needed at once, right in the middle of it all.
    if(frames===40)fresh[0].createVehicle('sedan',0x2a597d,true)
    if(frames===90)walkers[2].userData.detail(true)
  }
  assert.equal(waiting(),0,'all the interleaved builders finished before the reference build')
  const shape=v=>{const list=[];v.traverse(o=>{if(o.isMesh)list.push(...arrays(o.geometry))});return list}
  for(const type of types)assert.deepEqual(shape(fresh[0].createVehicle(type,0x2a597d,true)),shape(plain[0].createVehicle(type,0x2a597d,true)),type)
  for(const [i,id] of ids.entries()){
    const whole=plain[1].createWalker(id);whole.userData.detail(true);walkers[i].userData.detail(true)
    assert.deepEqual(shape(walkers[i]),shape(whole),'person '+id)
  }
})

test('a bus far down the road waits for its boards, one within reach never does',async t=>{
  canvas(t)
  const {automobile}=await import('../src/traffic.js'),{busBoard,lines}=await import('../src/dhaka-lines.js')
  const {Scene}=await import('three')
  const bus=automobile(new Scene(),'bus',0x2a597d,false,0,-150,0),d=bus.obj.userData,[street]=bus.obj.children
  const board=k=>({...busBoard(lines[k]),name:lines[k].name+' far'}),sign=()=>street.getObjectByName('Bilingual route boards and hand-painted skirt').material.name
  tick()
  d.setBusService(board(0),true)
  assert.equal(street.visible,false)
  let frames=0
  while(!street.visible){assert.ok(++frames<=41);tick();d.detailAt({x:0,z:0})}
  assert.ok(frames>5);assert.match(sign(),new RegExp('^'+board(0).name.toUpperCase()))
  // Painted before: at once. New but near, or not in the traffic flow: at once.
  d.setBusService(board(1));assert.equal(street.visible,true);assert.match(sign(),new RegExp('^'+board(1).name.toUpperCase()))
  d.setBusService(board(0),true);assert.equal(street.visible,true)
  d.setBusService(board(2),true);assert.equal(street.visible,false)
  bus.rig.position.z=-80;d.detailAt({x:0,z:0});assert.equal(street.visible,true)
  assert.match(sign(),new RegExp('^'+board(2).name.toUpperCase()))
  // A slow painter is not waited for longer than forty frames.
  bus.rig.position.z=-150;d.setBusService(board(3),true)
  for(frames=0;!street.visible;frames++)d.detailAt({x:0,z:0})
  assert.equal(frames,41)
})

test('a painting step is the last of its frame, though not when the result is needed now',()=>{
  const log=[],paint=function*(){for(let i=0;i<3;i++){log.push(i);yield true}}
  work(1e4,1e4)
  ahead('paint',paint);work(1e4,1e4);assert.deepEqual(log,[0])
  work(1e4,1e4);assert.deepEqual(log,[0,1])
  assert.equal(rush('paint'),true);assert.deepEqual(log,[0,1,2]);assert.equal(waiting(),0)
})

test('kerbside vehicles wait behind everybody who is on the way, and bring their driver',()=>{
  const log=[],job=name=>function*(){for(let i=0;i<2;i++){log.push(name);yield}}
  tick()
  ahead('idle',job('idle'),-1);ahead('soon',job('soon'));ahead('now',job('now'),true)
  for(let i=0;i<9;i++)tick()
  assert.deepEqual(log,['now','now','soon','soon','idle','idle'])
  for(const type of ['cng','rickshaw']){
    until(()=>prepareVehicle(type,-1))
    const {geometry}=createWalker(type==='cng'?10:6).children[0]
    let driver
    createVehicle(type,0x2a597d,true).traverse(o=>{if(o.name.startsWith('Driver'))driver=o})
    assert.equal(driver.children[0].geometry,geometry)
  }
  assert.equal(waiting(),0)
})

test('a model waits for its shaders without holding up the others',async()=>{
  const log=[],model={},asked=[]
  let link
  const ready=m=>{asked.push(m);return new Promise(done=>link=done)}
  const build=function*(){yield* linked(ready,model);log.push('shown')},other=function*(){for(let i=0;i<3;i++){log.push(i);yield}}
  tick();ahead('station',build,true);ahead('other',other)
  for(let i=0;i<4;i++)tick()
  assert.deepEqual(log,[0,1,2]);assert.deepEqual(asked,[model]);assert.equal(waiting(),1)
  link();await new Promise(setImmediate)
  tick();assert.deepEqual(log,[0,1,2,'shown']);assert.equal(waiting(),0)
  // Needed at once, or in a menu: no waiting at all.
  ahead('station',build,true);tick();rush('station');assert.equal(log.length,5)
  complete(build());assert.equal(log.length,6)
})

test('the first frame after the map goes on building in steps instead of finishing everything',()=>{
  tick();assert.ok(underway());now+=400;assert.ok(!underway(),'the map was open')
  // The new frame says that it is one before the places are updated.
  resume();assert.ok(underway())
})

test('a site far off is built on the side, piece by piece, and is the same as one built at once',async()=>{
  const {siteSteps,compileSite}=await import('../src/landmark-kit.js'),{terminalThree}=await import('../src/airport-three.js')
  const site={id:'terminal-3',name:'T3',w:380,d:190,x:0,z:0,build:terminalThree},steps=siteSteps(site,'asset');let n=0,s
  do{s=steps.next();n++}while(!s.done)
  assert.ok(n>10,n+' steps')
  const once=compileSite(site,'asset'),a=s.value.node.children,b=once.node.children
  assert.equal(a.length,b.length);assert.equal(s.value.blocks.elements.length,once.blocks.elements.length)
  for(const [i,m] of a.entries()){assert.equal(m.count,b[i].count);if(m.isInstancedMesh)assert.deepEqual(m.instanceMatrix.array,b[i].instanceMatrix.array)}
})
