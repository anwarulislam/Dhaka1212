import test from 'node:test'
import assert from 'node:assert/strict'
import {freshCity} from './metro-stage.js'
import {CELL,frontages} from '../src/city-build-plots.js'
import {touch} from '../src/metro-geometry.js'
import {island,metroGround,plotTaken,reserveMetro,setBack,solids,squares} from '../src/metro-ground.js'
import {alongTrack,metroStations,piers,trackDistance,trackLength} from '../src/metro-corridor.js'
import {box,entry,plotLength,square} from '../src/metro-plan.js'
import {stationRooms} from '../src/transit-platform.js'
import {laneOffset} from '../src/transit-traffic.js'

const city=freshCity()
city.reserved=(x,z,r)=>Math.hypot(x-5000,z-5000)<20+r
reserveMetro(city)
const rect=l=>({x:l.x-l.fx*l.d/2,z:l.z-l.fz*l.d/2,ux:l.fz,uz:-l.fx,hu:l.w/2,hv:l.d/2})
const keep=l=>!city.reserved(l.x-l.fx*l.d/2,l.z-l.fz*l.d/2,Math.max(l.d,l.w)*.55)
// All building plots within sight of a stretch of the line.
function plots(from,to){
  const seen=new Map()
  for(let s=from;s<=to;s+=20){
    const p=alongTrack(s,{})
    for(const [u,v] of [[-30,0],[0,0],[30,0],[0,-30],[0,30]]){
      const ix=Math.floor((p.x+u)/CELL),iz=Math.floor((p.z+v)/CELL),k=ix+','+iz
      if(!seen.has(k))seen.set(k,frontages(city,ix,iz))
    }
  }
  return [...seen.values()].flat()
}

test('two rectangles touch or they do not, at any angle',()=>{
  const a={x:0,z:0,ux:1,uz:0,hu:4,hv:2},turn=Math.SQRT1_2
  assert.ok(touch(a,{x:6.9,z:0,ux:1,uz:0,hu:3,hv:1}));assert.ok(!touch(a,{x:7.1,z:0,ux:1,uz:0,hu:3,hv:1}))
  assert.ok(touch(a,{x:5.3,z:0,ux:turn,uz:turn,hu:1,hv:1}));assert.ok(!touch(a,{x:5.5,z:0,ux:turn,uz:turn,hu:1,hv:1}))
  assert.ok(!touch(a,{x:5,z:3,ux:turn,uz:turn,hu:1,hv:1}));assert.ok(touch({x:0,z:0,ux:turn,uz:turn,hu:9,hv:.1},a))
})

test('no house stands under the deck, in a station or on its entrances, and what others reserved stays theirs',()=>{
  let kept=0,gone=0
  for(let s=0;s<trackLength;s+=1650)for(const l of plots(s,Math.min(trackLength,s+420))){
    if(!keep(l)){gone++;continue}
    kept++
    const r=rect(l)
    for(let u=-r.hu;u<=r.hu;u+=2)for(let v=-r.hv;v<=r.hv;v+=2)
      assert.ok(trackDistance(r.x+r.ux*u-r.uz*v,r.z+r.uz*u+r.ux*v,4.4)>4.4,'house under the deck at '+Math.round(l.x)+','+Math.round(l.z))
    for(const q of metroStations){
      if(Math.hypot(q.x-l.x,q.z-l.z)>130)continue
      const {plan}=stationRooms(q),{hub}=plan
      assert.ok(!touch(r,{x:hub.x,z:hub.z,ux:hub.c,uz:-hub.s,hu:box.wall,hv:box.half}),q.id+' hall')
      for(const g of plan.gates){
        const o=g.at(0,0),e=g.at(1,0),long=plotLength(plan.floor),m=g.at(long/2-entry.left,entry.deep/2)
        assert.ok(!touch(r,{x:m.x,z:m.z,ux:e.x-o.x,uz:e.z-o.z,hu:long/2,hv:entry.deep/2}),q.id+' entrance')
      }
    }
  }
  // Most of the street front stays. A circle around each plot would take more.
  assert.ok(kept>1200&&gone<kept*.08,kept+' kept, '+gone+' gone')
  assert.ok(city.reserved(5010,5000,2));assert.ok(!city.reserved(4900,5000,2))
  assert.ok(!metroGround(1665,-3290,30,city),'Gulshan is far away')
  reserveMetro(city);assert.equal(typeof city.setBack,'function')
})

test('a shop behind an entrance can move back behind the square and then fits',()=>{
  let moved=0,lost=0
  for(const s of metroStations)for(const l of plots(s.at-90,s.at+90)){
    if(keep(l))continue
    const next=city.setBack(l)
    if(!next){lost++;continue}
    moved++
    assert.equal(next.w,l.w);assert.equal(next.fx,l.fx);assert.equal(next.fz,l.fz)
    assert.ok(next.d>=4.2&&next.d<l.d);assert.ok(!plotTaken(next)&&keep(next),s.id)
    // The back wall stays where it was, so no neighbour is touched.
    const back=p=>[p.x-p.fx*p.d,p.z-p.fz*p.d]
    assert.ok(Math.hypot(back(l)[0]-back(next)[0],back(l)[1]-back(next)[1])<1e-6)
    const {plan}=stationRooms(s),q=plan.gates.map(g=>g.local(next.x,next.z)).sort((a,b)=>Math.abs(a[1]-square.shops)-Math.abs(b[1]-square.shops))[0]
    assert.ok(Math.abs(q[1]-square.shops)<.3,'front at '+q[1])
  }
  assert.ok(moved>40&&lost<40,moved+' moved, '+lost+' lost')
})

test('the squares cover what the houses left, beside the entrance and nowhere else',()=>{
  for(const s of metroStations){
    const all=squares(city,s),{plan}=stationRooms(s)
    assert.equal(all.length,plan.gates.length)
    for(const [i,list] of all.entries()){
      let last=-Infinity
      for(const [a,b,deep] of list){
        assert.ok(b>a&&a>=last,'in order');assert.ok(deep>5&&deep<40&&a>-60&&b<80,s.id+' '+[a,b,deep]);last=b
        const q=plan.gates[i]
        for(let u=a+1;u<b;u+=2){const p=q.at(u,3);assert.equal(city.surface(p.x,p.z),null,s.id+' square on the road')}
      }
    }
  }
})

test('kerbs around the piers never close a side street or reach into the line of a bus',()=>{
  const bus={type:'bus',w:2.5,curb:false};let long=0
  for(const p of piers){
    const half=island(city,p)
    if(!half)continue
    long+=half>4
    for(let u=-half;u<=half;u+=.7)for(const v of [-1.4,1.4]){
      const x=p.x+p.dx*u+p.dz*v,z=p.z+p.dz*u-p.dx*v
      for(const e of city.nearby(x,z,10)){
        const l=e.length,ex=e.dx/l,ez=e.dz/l,along=(x-e.start.x)*ex+(z-e.start.z)*ez
        if(along<0||along>l)continue
        const off=Math.abs((x-e.start.x)*ez-(z-e.start.z)*ex)
        if(Math.abs(ex*p.dx+ez*p.dz)<.9)assert.ok(off>e.width/2,p.id+' in a side street');else if(off<e.width/2)assert.ok(off>laneOffset(bus,e)+1.25,p.id+' '+off.toFixed(2)+' from the middle of '+e.width)
      }
    }
  }
  assert.ok(long>480,long+' long ones')
})

test('entrances stop a walker on the street like the wall of a house',()=>{
  for(const s of metroStations){
    const {plan}=stationRooms(s),walls=solids(s,squares(city,s))
    assert.ok(walls.length>=2)
    for(const [i,q] of plan.gates.entries()){
      const w=walls.find(b=>Math.abs(b.d-entry.deep)<.01&&Math.hypot(b.x-q.x,b.z-q.z)<16)
      assert.ok(w,s.id+' '+i);assert.ok(Math.abs(Math.hypot(w.fx,w.fz)-1)<1e-6)
      // It faces the street and is as long as the building.
      const o=q.at(0,0),f=q.at(0,-1);assert.ok(w.fx*(f.x-o.x)+w.fz*(f.z-o.z)>.99);assert.ok(Math.abs(w.w-plotLength(plan.floor))<.01)
    }
  }
})
