import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {readCity} from '../src/city.js'
import {compileSite} from '../src/landmark-kit.js'
import {sites} from '../src/residences.js'
import {homes} from '../src/city-errands.js'

const city=readCity(JSON.parse(readFileSync('public/dhaka/streets.json','utf8')))

function walk(blocks,start,points){
  let [x,z,y=0]=start
  for(const [u,v,expected] of points){
    const n=Math.max(1,Math.ceil(Math.hypot(x-u,z-v)*12))
    for(let i=1;i<=n;i++){
      const px=x+(u-x)*i/n,pz=z+(v-z)*i/n
      const h=blocks.height(px,pz,y,.3)
      assert.notEqual(h,null,'Obstacle near '+[px,y,pz].map(v=>v.toFixed(2)).join(', '))
      assert.ok(Math.abs(h-y)<.48,'Unexpected step or drop')
      y=h
    }
    x=u;z=v
    if(expected!==undefined)assert.equal(y,expected)
  }
}

test('every purchasable home has street access clear of roads and water',()=>{
  assert.deepEqual(sites.map(s=>s.home).sort(),homes.map(h=>h[0]).sort())
  for(const s of sites){
    assert.equal(s.id,'flat-'+s.home)
    const {blocks,people}=compileSite(s,false)
    const [x,z]=s.spawn,c=Math.cos(s.yaw),q=Math.sin(s.yaw)
    const road=city.nearest(s.x+c*x+q*z,s.z-q*x+c*z)
    const dx=road.x-s.x,dz=road.z-s.z
    walk(blocks,[c*dx-q*dz,q*dx+c*dz],[s.spawn,s.meet])
    for(const p of people)assert.equal(blocks.height(p.x,p.z,p.y),p.y)
    for(let i=-s.w/2;i<=s.w/2;i++)for(let j=-s.d/2;j<=s.d/2;j++){
      const px=s.x+c*i+q*j,pz=s.z-q*i+c*j
      assert.equal(city.surface(px,pz),null,s.id+' on a road')
      assert.ok(!city.isWater(px,pz),s.id+' on water')
    }
  }
})

test('the rooftop room, stairs and guest are reachable in both directions',()=>{
  const s=sites.find(s=>s.home==='chawk')
  const {blocks}=compileSite(s,false)
  const route=[s.spawn,[-7.8,-7.72,7.2],[3,-7.72],s.bed,s.guest]
  walk(blocks,route[0],route.slice(1))
  route.reverse()
  walk(blocks,route[0],route.slice(1))
  assert.equal(blocks.height(-9.44,5,2.4),null,'rail must guard stairs')
  assert.equal(blocks.height(9.05,2,7.2),null,'rail must guard terrace')
})

for(const s of sites.filter(s=>s.lift)){
  test(s.name+' has separate, accessible levels and a clear path from lift to bed',()=>{
    const {blocks}=compileSite(s,false)
    const [x,z,y]=s.lift
    walk(blocks,s.spawn,[[x,z,0],s.spawn])
    walk(blocks,s.lift,[s.bed,s.lift,[-2.7,1.6],s.guest])
    assert.equal(blocks.height(x,z,0),0)
    assert.equal(blocks.height(x,z,y),y)
    assert.equal(blocks.height(x,-s.d/2,y),null,'unsafe drop must be blocked')
  })
}

test('home upgrades decorate existing collision geometry',()=>{
  for(const site of sites){
    const {blocks,signs}=compileSite({...site,build:site.furnish},false)
    assert.equal(blocks.elements.length,0,site.id+' optional furniture must use the base furniture footprint')
    assert.ok(signs.some(s=>s.label.includes('CITY TV')))
  }
})
