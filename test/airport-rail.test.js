import test from 'node:test'
import assert from 'node:assert/strict'
import {compileSite} from '../src/landmark-kit.js'
import {railGardens} from '../src/airport-rail-gardens.js'
import {commuter} from '../src/gateway-network.js'
import {sample,nearDrive} from '../src/gateway-paths.js'
import {createNeighborhoodLife,neighborhoods} from '../src/neighborhoods.js'

const stations=[
  {id:'airport-rail',track:-15.3,platform:-11.7,travel:46,aisle:4.4,desk:9,stall:[27,0]},
  {id:'kamalapur-rail',track:-30,platform:-25.8,travel:26,aisle:12.8,desk:13}
]

function walk(blocks,points){
  for(let i=1;i<points.length;i++){
    const [u,v]=points[i-1],[x,z]=points[i],n=Math.ceil(Math.hypot(x-u,z-v)*10)
    for(let j=0;j<=n;j++){
      const a=u+(x-u)*j/n,b=v+(z-v)*j/n
      assert.equal(blocks.height(a,b),0,'obstruction at '+[a,b].join(', '))
    }
  }
}

function triangles(chunk){
  let total=0
  for(const m of chunk.node.children){
    const geom=m.geometry
    assert.ok(geom.attributes.position.array.every(Number.isFinite))
    if(m.instanceMatrix)assert.ok(m.instanceMatrix.array.every(Number.isFinite))
    total+=(geom.index??geom.attributes.position).count/3*(m.count??1)
  }
  return total
}

for(const {id,track,platform,travel,aisle,desk,stall} of stations){
  const site=neighborhoods.find(x=>x.id===id)
  test(id+' has a continuous path to both desks, the boarding door and back',()=>{
    const {blocks,people,signs}=compileSite(site,false)
    const path=[site.spawn,[0,aisle],[-desk,aisle],[desk,aisle]]
    if(stall)path.push([stall[0],aisle],stall,[stall[0],aisle])
    path.push([0,aisle],[0,platform])
    walk(blocks,path)
    walk(blocks,path.reverse())
    for(let x=-site.w/2;x<=site.w/2;x++)assert.equal(blocks.height(x,track),null)
    for(const {x,y,z} of people)assert.equal(blocks.height(x,z,y),y)
    const text=signs.map(s=>s.label).join(' ')
    assert.match(text,/প্ল্যাটফর্ম/)
    assert.match(text,/DEPARTURES/)
    if(id==='kamalapur-rail'){
      const columns=blocks.elements.filter(block=>block.h===9)
      assert.equal(columns.length,49)
      for(const axis of ['x','z'])assert.equal(new Set(columns.map(c=>c[axis])).size,7)
    }
  })
  test(id+' streams a lightweight shell and animates the train independently of the concourse',t=>{
    const full=compileSite(site,'asset'),shell=compileSite(site,'shell')
    t.after(()=>{full.dispose();shell.dispose()})
    const near=triangles(full),far=triangles(shell)
    assert.ok(far>0&&far<near*.25)
    const parts=full.node.children
    for(const key of ['express','expressDoors'])assert.ok(parts.some(m=>m.userData.mechanism===key))
    const g={clock:{},pos:{x:0,z:platform},transit:{}}
    const life=createNeighborhoodLife(g,new Map()),local={...site,local:(x,z)=>[x,z]}
    for(const [minute,body,door] of [[58,0,.98],[62,travel/2,travel/2],[64,travel,travel],[117,0,.98]]){
      g.clock.minute=minute
      life.update(local,full,1/60)
      for(const m of parts)assert.equal(m.position.x,({express:body,expressDoors:door})[m.userData.mechanism]??0)
    }
    // When actually riding the commuter, keep the scheduled train offstage.
    g.transit.connection={train:true}
    life.update(local,full,1/60)
    for(const m of parts)if(m.userData.mechanism?.startsWith('express'))assert.ok(m.position.y< -5)
  })
}

test('Rail-side gardens leave the commuter and access roads clear',t=>{
  const gardens=compileSite({x:0,z:0,build:railGardens},'asset')
  t.after(()=>gardens.dispose())
  assert.ok(triangles(gardens)<22000)
  const {line}=commuter()
  for(let metre=0;metre<=300;metre++){
    const {x,z}=sample(line,metre)
    assert.equal(gardens.blocks.height(x,z),0)
  }
  for(const {x,z,w,d} of gardens.blocks.elements)assert.ok(!nearDrive(x,z,Math.hypot(w,d)))
})
