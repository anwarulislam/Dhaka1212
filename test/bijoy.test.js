import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {readCity} from '../src/city.js'
import * as plan from '../src/bijoy-plan.js'
import {amber,clearing,createSignal,green,hold,patience,stopLines} from '../src/bijoy-signal.js'
import {createWalkers,far,mayGo,places,route,waitingPlaces} from '../src/bijoy-people.js'
import {bridge,bridgeHeight,bridgeSolid,buildStreet,lamps,boards,plants} from '../src/bijoy-street.js'
import tags from '../src/one-way.json' with {type:'json'}
import {lineHalf} from './bijoy-helpers.js'

const city=readCity(JSON.parse(readFileSync(new URL('../public/dhaka/streets.json',import.meta.url))))
const {arms,order,free}=plan
const road=(x,z,r=0)=>!!city.surface(x,z,r)

test('one arm at a time gets green, and the box empties before the next one',()=>{
  const s=createSignal(),seen=[],gaps=[]
  let last='n',since=0
  for(let t=0;t<200;t+=.05){
    s.update(.05)
    const open=order.filter(id=>s.lights[id]!=='red')
    assert.ok(open.length<=1,open.join())
    if(open.length){if(open[0]!==last){gaps.push(since);seen.push(open[0]);last=open[0]}since=0}else since+=.05
  }
  assert.deepEqual(seen.slice(0,4),['e','s','w','n'])
  assert.ok(gaps.every(v=>v>clearing-.11),gaps.join())
})

test('a turn is green, amber, all red',()=>{
  const s=createSignal()
  s.update(green.n-.1);assert.equal(s.lights.n,'green')
  s.update(.2);assert.equal(s.lights.n,'amber')
  s.update(amber);assert.ok(order.every(id=>s.lights[id]==='red'))
  s.update(clearing);assert.equal(s.lights.e,'green')
})

test('by hand the longest queue is next, and nobody waits for ever',()=>{
  const s=createSignal(),q={n:9,e:1,s:8,w:0},queue=id=>q[id]
  let worst=0,turns=[]
  for(let t=0;t<900;t+=.1){
    const was=s.arm;s.update(.1,{mode:'hand',queue})
    if(s.arm!==was)turns.push(s.arm)
    worst=Math.max(worst,s.waited.e)
  }
  assert.equal(turns[0],'s')
  assert.ok(turns.includes('e'))
  assert.ok(worst<patience+75,worst)
  assert.ok(s.give('w'));assert.equal(s.give('nowhere'),false)
  s.update(6,{mode:'hand',queue});assert.equal(s.arm,'w')
})

test('an ambulance gets the next green and keeps it',()=>{
  const s=createSignal()
  s.update(4,{call:'w'});s.update(.1,{call:'w'})
  assert.notEqual(s.lights.n,'green')
  s.update(amber+clearing+.2,{call:'w'});assert.equal(s.lights.w,'green')
  s.update(green.w+8,{call:'w'});assert.equal(s.lights.w,'green')
  s.update(40,{call:null});assert.notEqual(s.arm,'w')
})

test('at night the lamps blink and nobody has to stop',()=>{
  const s=createSignal();s.update(1,{mode:'night'})
  assert.ok(order.every(id=>s.lights[id]==='flash'))
  const lines=stopLines(city),[edge,line]=[...lines][0]
  assert.equal(hold({segment:{edge,a:line.from},station:line.at-6,speed:9,l:4},lines,s.lights),Infinity)
  s.update(1,{mode:'auto'});assert.ok(order.filter(id=>s.lights[id]!=='red').length<=1)
})

test('every street that arrives has its stop line, before the zebra',()=>{
  const lines=stopLines(city)
  assert.equal(lines.size,order.reduce((n,id)=>n+arms[id].links.length,0))
  for(const [edge,line] of lines){
    assert.ok(line.at>3&&line.at<edge.length,line.arm+' '+line.at)
    const lights={n:'red',e:'red',s:'red',w:'red'},c={segment:{edge,a:line.from},station:line.at-30,speed:9,l:4}
    let t=0;while(t<60&&c.speed>.02){const v=hold(c,lines,lights);c.speed+=Math.max(-7*.05,Math.min(v-c.speed,.1));c.station+=c.speed*.05;t+=.05}
    const left=line.at-c.station-2
    assert.ok(left>-.05&&left<1.4,line.arm+' stops at '+left.toFixed(2))
    c.station=line.at+1;assert.equal(hold(c,lines,lights),Infinity)
  }
})

test('drivers keep the lanes that the medians and masts leave them',()=>{
  // The middle of every link stays a bus wide of everything solid.
  for(const e of city.nearby(-1118,-480,220))for(let s=0;s<=e.length;s+=1.5){
    const x=e.start.x+e.dx*s/e.length,z=e.start.z+e.dz*s/e.length
    if(!plan.inArea(x,z))continue
    assert.ok(!plan.island(x,z,1.35),e.id+' at '+x.toFixed(1)+' '+z.toFixed(1))
    for(const m of [...plan.masts,...plan.posts,...plan.boxes,plan.flood])assert.ok(Math.hypot(m.x-x,m.z-z)>2.2,e.id+' passes '+JSON.stringify(m))
  }
  for(const m of [...plan.posts,...plan.boxes,plan.flood,...boards.map(b=>({x:b.post[0],z:b.post[1]}))])assert.ok(!road(m.x,m.z),'on the asphalt: '+JSON.stringify(m))
  assert.ok(plan.masts.every(m=>!road(m.x,m.z)||plan.island(m.x,m.z)))
})

test('the paint and the islands sit where the streets are',()=>{
  for(const id of order)for(const half of ['entry','exit']){
    const [kerb,rest]=arms[id][half]
    assert.ok(!road(...kerb)&&road(...kerb,2.4),id+' '+half+' starts on the pavement')
    assert.ok(!road(...rest)||plan.island(...rest,1.4)||plan.island(rest[0],rest[1]+2.6,.5)||plan.island(rest[0],rest[1]-2.6,.5),id+' '+half+' ends at an island')
    assert.ok(lineHalf(city,arms[id][half])>.8,id+' '+half+' crosses asphalt')
  }
  for(const m of plan.islands)for(const [x,a,b] of m)for(let k=0;k<=4;k++)assert.ok(!road(x,a+.1+(b-a-.2)*k/4)||b-a<.4,x+'')
})

test('walkers reach every pavement and are off the road before the traffic starts',()=>{
  for(const a of far)for(const b of far)if(a!==b)assert.ok(route(a,b),a+' '+b)
  assert.equal(Object.keys(places).length,16)
  for(const mode of ['auto','hand']){
    const s=createSignal(),w=createWalkers(s,{seed:11}),queue=id=>({n:7,e:3,s:6,w:4})[id]
    for(let i=0;i<14;i++)w.add({})
    let late=0,across=0,done=0
    for(let t=0;t<420;t+=.05){
      s.update(.05,{mode,queue})
      for(const p of w.list)if(p.state==='there'){done++;w.plan(p,p.goal)}
      w.update(.05)
      for(const p of w.list)if(p.state==='cross'){across+=.05;if(!free(p.steps[0].gate,p.steps[0].half,s.lights))late+=.05}
    }
    assert.ok(done>12,mode+' '+done);assert.ok(across>300)
    assert.ok(late/across<.004,mode+': '+late.toFixed(1)+' of '+across.toFixed(0)+' s')
  }
  const s=createSignal(),step={gate:'n',half:'exit',from:arms.n.exit[0],to:arms.n.exit[1]}
  assert.ok(mayGo(step,s,1.4));s.update(12);assert.ok(!mayGo(step,s,1.4))
})

test('bus passengers wait on the pavement beside the way of the walkers',()=>{
  for(const [x,z] of waitingPlaces){
    assert.ok(!road(x,z)&&road(x,z,2),x+' '+z)
    for(const m of [...plan.posts,...plan.masts,...boards.map(b=>({x:b.post[0],z:b.post[1]}))])assert.ok(Math.hypot(m.x-x,m.z-z)>1,x+' '+z)
    assert.ok(waitingPlaces.every(([u,v])=>u===x&&v===z||Math.hypot(u-x,v-z)>1))
  }
})

test('the footbridge carries whoever walks up and lets a bus pass below',()=>{
  const x=bridge.from+bridge.stair/2,end=bridge.z+bridge.w/2+bridge.run
  let y=.13
  for(let z=end;z>bridge.z;z-=.1){const h=bridgeHeight(x,z,y);if(h!==undefined){assert.ok(Math.abs(h-y)<.5,z+' '+h+' '+y);y=h}assert.ok(!bridgeSolid(x,z,y),'stair at '+z.toFixed(1))}
  assert.equal(y,bridge.deck)
  for(let u=x;u<bridge.to-1;u+=.2){assert.equal(bridgeHeight(u,bridge.z,y),bridge.deck);assert.ok(!bridgeSolid(u,bridge.z,y),'deck at '+u.toFixed(1))}
  assert.ok(bridgeSolid(-1105,bridge.z+1.05,y),'a railing along the deck')
  assert.equal(bridgeHeight(-1103,bridge.z,0),undefined,'the street below is the street')
  assert.ok(bridge.deck-.6>5.2)
  for(const z of [bridge.z-10,bridge.z,bridge.z+10])for(const u of [bridge.from+.1,bridge.to-.1])assert.ok(!road(u,z),'stairs stand on the pavement')
})

test('the whole crossing is modest geometry with sound numbers',async()=>{
  const {default:T}={default:await import('three')},map=new T.Texture(),materials={paint:new T.MeshBasicMaterial(),solid:new T.MeshBasicMaterial(),signs:map}
  const job=buildStreet(materials);let step,n=0
  do{step=job.next();n++}while(!step.done)
  let triangles=0
  step.value.traverse(o=>{
    if(!o.isMesh)return
    const p=o.geometry.attributes.position.array
    assert.ok(p.every(Number.isFinite),o.name);triangles+=(o.geometry.index?.count??p.length/3)/3
  })
  assert.ok(n>6,'built in steps');assert.ok(triangles<62000,triangles)
  assert.equal(lamps.length,(plan.masts.length*3+plan.posts.length)*3)
  assert.ok(lamps.every(l=>l.y>2.3)&&plants.length>60)
  const over=lamps.filter(l=>road(l.x,l.z,-.6)&&!plan.island(l.x,l.z,.4))
  assert.equal(over.length,plan.masts.length*6)
  assert.ok(over.every(l=>l.y-.3>=plan.clearance),'lamps over the lanes hang high enough')
})

test('the one-way list is what the map tiles say',()=>{
  assert.ok(tags.links.length>40&&/OpenStreetMap/i.test(tags.source))
  for(const [x,z,u,v] of tags.links)assert.ok(city.nearby((x+u)/2,(z+v)/2,6).some(e=>[e.start,e.end].some(p=>p.x===x&&p.z===z)&&[e.start,e.end].some(p=>p.x===u&&p.z===v)),[x,z,u,v].join())
})
