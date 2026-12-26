import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {readCity} from '../src/city.js'
import {sitesFor} from '../src/landmarks.js'
import {compileSite} from '../src/landmark-kit.js'
import {shopSites} from '../src/shop-stock.js'

const city=readCity(JSON.parse(readFileSync('public/dhaka/streets.json')))
const sites=sitesFor(city),shops=shopSites(city)
const campuses=[
  {id:'bangla-academy',civic:'academy',street:'Kazi Nazrul Islam Avenue',route:[[-4,13],[-4.7,8.5]],label:'বর্ধমান হাউস'},
  {id:'shilpakala',civic:'academy',route:[[3,18],[3,5]],label:'জাতীয় নাট্যশালা',landing:3.1},
  {id:'viqarunnisa',civic:'school',street:'New Baily Road',route:[[0,0]],label:'১/এ, নিউ বেইলী রোড'},
  {id:'st-joseph',civic:'school',street:'Asad Avenue',route:[[0,-8]],label:'97 ASAD AVENUE'}
]

test('the two schools and two academies have independent buildings and bilingual signs',()=>{
  const builders=new Set()
  for(const {id,civic,label} of campuses){
    const matches=sites.filter(a=>a.id===id)
    assert.equal(matches.length,1,id)
    const [a]=matches
    assert.equal(a.civic,civic)
    builders.add(a.build)
    const {signs}=compileSite(a,false)
    const text=signs.map(s=>s.label).join('\n')
    assert.ok(text.includes(a.bn)&&text.includes(label),id)
    assert.ok(text.toUpperCase().includes(a.name.toUpperCase().replace('SECONDARY','SEC.')),id)
  }
  assert.equal(builders.size,campuses.length)
})

for(const {id,street,route,landing=0} of campuses){
  const a=sites.find(s=>s.id===id)
  test(id+' has dry grounds clear of traffic, other sites and shop approaches',()=>{
    if(street)assert.equal(city.nearest(a.entry.x,a.entry.z).edge.name,street)
    const others=sites.filter(s=>s!==a&&Math.hypot(a.x-s.x,a.z-s.z)<a.radius+s.radius+100)
    for(let u=-a.w/2;u<=a.w/2;u++)for(let v=-a.d/2;v<=a.d/2;v++){
      const {x,z}=a.world([u,v])
      assert.ok(!city.surface(x,z,2)&&!city.isWater(x,z))
      for(const s of others)assert.ok(!s.contains(x,z,1)&&!s.path(x,z,1),s.id)
    }
    for(const {wall,door,stop} of shops)for(const {x,z} of [wall,door,stop]){
      assert.ok(!a.contains(x,z,7)&&!a.path(x,z,7))
    }
  })

  test(id+' connects the road, host and grounds in both directions',()=>{
    const {people,blocks}=compileSite(a,false)
    for(const p of people)assert.equal(blocks.height(p.x,p.z,p.y),p.y)
    const points=[a.local(a.road.x,a.road.z),a.spawn,a.meet,a.spawn,...route]
    let y=0
    for(const level of [landing,0]){
      for(let i=1;i<points.length;i++){
        const [x,z]=points[i-1],[u,v]=points[i],n=Math.ceil(10*Math.hypot(u-x,v-z))
        for(let j=0;j<=n;j++){
          const dx=x+(u-x)*j/n,dz=z+(v-z)*j/n
          y=blocks.height(dx,dz,y)
          assert.notEqual(y,null,'blocked at '+[dx,dz])
        }
      }
      assert.equal(y,level)
      points.reverse()
    }
  })

  test(id+' has finite meshes and a cheaper distant model',()=>{
    function triangles(mode){
      const chunk=compileSite(a,mode)
      let count=0
      try{
        for(const mesh of chunk.node.children){
          const {index,attributes}=mesh.geometry
          if(mesh.isInstancedMesh)assert.ok(mesh.instanceMatrix.array.every(Number.isFinite))
          assert.ok(attributes.position.array.every(Number.isFinite))
          count+=(index||attributes.position).count*(mesh.count||1)/3
        }
        return count
      }finally{chunk.dispose()}
    }
    const near=triangles('asset'),far=triangles('shell')
    assert.ok(far>1000&&far<near/2&&near<45000,id+' '+[near,far])
  })
}
