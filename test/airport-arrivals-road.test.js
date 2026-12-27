import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Vector3} from 'three'
import {compileSite} from '../src/landmark-kit.js'
import {legacyTerminals} from '../src/airport-legacy.js'
import {createField} from '../src/arrivals-walk.js'
import {createCars} from '../src/arrivals-cars.js'
import {createStage} from '../src/arrivals-stage.js'
import {canopies} from '../src/arrivals-plan.js'
import {createAirportTraffic,mayWalk,onWalk,road,walks} from '../src/gateway-traffic.js'
import {rng} from '../src/human-geometry.js'

// The people of an evening on the crossings of the airport road, and the cars
// and shuttles that come along it, together.
const ctx=new Proxy({},{get:()=>()=>ctx})
test.before(()=>{globalThis.document={createElement:()=>({getContext:()=>ctx})}})
test.after(()=>{delete globalThis.document})

const {blocks}=compileSite({id:'airport',w:250,d:116,x:0,z:0,build:legacyTerminals},false)
const terminal={x:512,z:-9760},S=Math.sin(2.22),C=Math.cos(2.22)
const local=p=>{const x=p.x-terminal.x,z=p.z-terminal.z;return [x*C-z*S,x*S+z*C]}
function evening({few=false,date='2027-07-07',time='19:00',seconds=150,each}){
  const at=(u,v)=>new Vector3(terminal.x+u*C+v*S,0,terminal.z-u*S+v*C)
  const g={pos:at(0,40),time:0,traffic:{parked:[]}},update=createAirportTraffic(new Scene()),dt=.05
  let cars
  const solid=(x,z,r)=>Math.abs(x)<124.9&&z<57.9&&blocks.height(x,z,0,r)!==0||cars?.inside(x,z,r)
  const field=createField({solid});cars=createCars({dice:rng(911),limit:few?3:7,field})
  let quiet=true
  const stages=canopies.map(c=>createStage(c,{field,cars,few,walk:(c,far,middle)=>quiet||mayWalk(c.id-1,far,middle)})),[h,m]=time.split(':'),discs=[]
  for(const s of stages)s.now=Date.parse(date)/864e5*1440+ +h*60+ +m-55
  const step=(dt,o)=>{field.gather(dt,null,cars.discs(discs));cars.update(dt);for(const s of stages)s.step(dt,o);field.walk(dt);field.settle(dt)}
  for(let i=0;i<880;i++)step(.125,{warm:true})
  for(let t=-25;t<seconds;t+=dt){
    if(t>-21)quiet=false
    for(const [i,s] of stages.entries()){const h=road.halts[i],[u,v]=local(h);s.bus.open=h.open&&h.since<7.3;s.bus.door[0]=u;s.bus.door[1]=v}
    g.time+=dt;update(g,true);step(dt,{})
    for(const p of field.folk)if(!p.inside&&p.z>61.8&&p.z<78)for(const [i,w] of walks.entries())if(Math.abs(p.x-w.u)<w.half+.3)onWalk(i,p.z,-Math.cos(p.yaw))
    if(t>=0)each(t,field,stages,at)
  }
  return field
}
for(const few of [false,true])test('nobody steps in front of a moving car, and cars and shuttles get through'+(few?', on Performance':''),()=>{
  const bad=new Set(),over=new Set(),calls=[0,0],open=[false,false];let passed=0,stop=0
  const field=evening({few,each(t,field,stages,at){
    for(const [i,h] of road.halts.entries()){if(h.open&&!open[i])calls[i]++;open[i]=h.open}
    const folk=field.folk.filter(p=>!p.inside&&!p.riding&&p.z>61.8&&p.z<78)
    for(const p of folk){
      over.add(p)
      const [i]=walks.map((w,i)=>[i,Math.abs(p.x-w.u)-w.half]).sort((a,b)=>a[1]-b[1])[0]
      // Those at the door of the shuttle stand on the road as well.
      if(Math.abs(p.x-walks[i].u)>walks[i].half+.8&&p.z>63.5)bad.add(p.kind+' beside the crossing at '+p.x.toFixed(1)+'/'+p.z.toFixed(1))
    }
    for(const c of road.cars){
      const [u,v]=local(c.p);if(Math.abs(u)>130||v>90)continue
      if(c.lastU!=null&&(c.lastU<0)!==(u<0)&&Math.abs(u)<4)passed++
      c.lastU=u
      if(c.type!=='bus'){c.stop=c.speed<.1?(c.stop||0)+.05:0;stop=Math.max(stop,c.stop)}
      if(c.speed<.3)continue
      const s=Math.sin(c.p.yaw),k=Math.cos(c.p.yaw)
      for(const p of folk){
        const w=at(p.x,p.z),x=w.x-c.p.x,z=w.z-c.p.z
        if(Math.abs(x*k-z*s)<c.w/2+.2&&Math.abs(-x*s-z*k)<c.l/2+.2)bad.add(c.type+' and '+p.kind+' at '+p.x.toFixed(1)+'/'+p.z.toFixed(1))
      }
    }
  }})
  assert.deepEqual([...bad],[]);assert.ok(over.size>=(few?6:15),over.size+' people on the road')
  assert.ok(passed>=35,passed+' cars passed');assert.ok(stop<60,'a car stood for '+stop.toFixed(0)+' s')
  for(const n of calls)assert.ok(n>=2,n+' calls of the shuttle')
  assert.ok(field.stats.ghosts<=4,field.stats.ghosts+' forced ways')
})
