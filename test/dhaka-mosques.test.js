import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {readCity} from '../src/city.js'
import {sitesFor} from '../src/landmarks.js'
import {compileSite} from '../src/landmark-kit.js'
import {sites} from '../src/dhaka-mosques.js'
import {shopSites} from '../src/shop-stock.js'

const city=readCity(JSON.parse(readFileSync('public/dhaka/streets.json')))
const all=sitesFor(city),shops=shopSites(city)
const venues={
  'baitul-mukarram':{street:'Baitul Mokarram Road',level:3.2,route:[[0,30],[0,13],[0,10]]},
  'tara-masjid':{street:'Abul Khairat Road',level:0,route:[[4.6,12],[4.6,1],[0,0],[0,-4.5]]},
  'sat-gambuj':{street:'Sat Masjid Goli',level:0,route:[[0,11],[0,-4]]},
  'bait-ur-rouf':{street:'Gono Koborsthan Rd',level:1.2,route:[[0,15],[0,11],[0,9]]}
}
for(const {id} of sites){
  const site=all.find(s=>s.id===id)
  const venue=venues[site.id]
  test(site.name+' has a distinct, named plot clear of traffic and playable doors',()=>{
    assert.equal(all.filter(s=>s.id===id).length,1)
    assert.equal(site.civic,'mosque')
    assert.equal(city.nearest(site.entry.x,site.entry.z).edge.name,venue.street)
    for(const a of all){
      if(a.id===site.id)continue
      if(Math.hypot(a.x-site.x,a.z-site.z)>a.radius+site.radius+110)continue
      for(let i=-site.w/2;i<=site.w/2;i++)for(let j=-site.d/2;j<=site.d/2;j++){
        const {x,z}=site.world([i,j])
        assert.ok(!a.contains(x,z,1)&&!a.path(x,z,1),a.name)
      }
    }
    for(let i=-site.w/2;i<=site.w/2;i+=2)for(let j=-site.d/2;j<=site.d/2;j+=2){
      const {x,z}=site.world([i,j])
      assert.ok(!city.surface(x,z,2)&&!city.isWater(x,z),site.id+' plot at '+[i,j])
    }
    for(const {wall,door} of shops)for(const {x,z} of [wall,door]){
      assert.ok(!site.contains(x,z,7)&&!site.path(x,z,7))
    }
  })
  test(site.name+' allows a walk from the street into its court and back',()=>{
    const {people,blocks,signs}=compileSite(site,false)
    assert.ok(signs.some(s=>s.label===site.bn+'\n'+site.name))
    for(const p of people)assert.notEqual(blocks.height(p.x,p.z,p.y),null)
    const path=[site.local(site.road.x,site.road.z),site.spawn,site.meet,site.spawn,...venue.route]
    let y=0
    for(const points of [path,[...path].reverse()]){
      for(let j=1;j<points.length;j++){
        const [u,v]=points[j-1],[x,z]=points[j],steps=Math.ceil(Math.hypot(x-u,z-v)*10)
        for(let i=0;i<=steps;i++){
          const px=u+(x-u)*i/steps,pz=v+(z-v)*i/steps
          y=blocks.height(px,pz,y)
          assert.notEqual(y,null,site.id+' blocked at '+[px,pz])
        }
      }
      assert.equal(y,points===path?venue.level:0)
    }
  })
  test(site.name+' streams a lighter shell with finite geometry',()=>{
    const detail=compileSite(site,'asset'),shell=compileSite(site,'shell')
    function faces(chunk){
      let count=0
      for(const m of chunk.node.children){
        const geometry=m.geometry
        if(m.isInstancedMesh)assert.ok(m.instanceMatrix.array.every(Number.isFinite))
        assert.ok(geometry.attributes.position.array.every(Number.isFinite))
        count+=(geometry.index||geometry.attributes.position).count*(m.count||1)/3
      }
      return count
    }
    try{
      const near=faces(detail),far=faces(shell)
      assert.ok(far>1000&&far<near*.5&&near<45000,[far,near].join('/'))
    }finally{detail.dispose();shell.dispose()}
  })
}
