import test from 'node:test'
import assert from 'node:assert/strict'
import {sites,remoteSites} from '../src/landmark-uni.js'
import {compileSite} from '../src/landmark-kit.js'
import {sitesFor} from '../src/landmarks.js'

test('campus passport covers the complete 116-row UGC snapshot with unique save keys',()=>{
  const all=sites.concat(remoteSites)
  assert.deepEqual(all.map(a=>a.directory).sort((a,b)=>a-b),Array.from({length:116},(_,i)=>i+1))
  assert.equal(new Set(all.map(a=>a.id)).size,116)
  assert.equal(new Set(all.map(a=>a.name)).size,116)
  assert.equal(all.find(a=>a.directory===90).id,'rabindra')
  for(const a of all){
    assert.ok(a.university&&a.name&&/[\u0980-\u09ff]/.test(a.bn))
    const {signs}=compileSite(a,false)
    assert.ok(signs.every(s=>typeof s.label==='string'&&s.label.length),a.id+' signs')
  }
})

function walk(a,blocks,path){
  let y=0
  for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[u,v]=path[i]
    const steps=Math.ceil(Math.hypot(u-x,v-z)*10)
    for(let j=0;j<=steps;j++){
      y=blocks.height(x+(u-x)*j/steps,z+(v-z)*j/steps,y)
      assert.notEqual(y,null,a.id+' blocked on leg '+i+' step '+j)
    }
  }
  return y
}
test('each remote site has a guide, an accessible library and two-way gallery stairs',()=>{
  const visits=sitesFor({nearest(){assert.fail('remote travel queried the Dhaka road network')}},remoteSites)
  for(const a of visits){
    const {blocks,people}=compileSite(a,false)
    const [x,y,z]=a.gallery
    assert.ok(a.remote&&a.region&&a.target.landmark===a.id)
    assert.deepEqual(a.entry,a.road)
    assert.equal(walk(a,blocks,[a.spawn,a.meet,[0,10],[0,-34]]),0)
    const route=[a.spawn,[0,5],[x,5],[x,z],[0,z],[0,-31]]
    assert.equal(walk(a,blocks,route),y)
    assert.equal(walk(a,blocks,route.concat(route.slice(0,-1).reverse())),0)
    for(const p of people)assert.equal(blocks.height(p.x,p.z,p.y),p.y,a.id+' student')
    for(const s of [-1,1]){
      assert.equal(blocks.height(0,54.4*s),null,a.id+' front wall')
      assert.equal(blocks.height(62.4*s,0),null,a.id+' side wall')
    }
  }
})
test('Sonargaon bridge and stairs and Shanto-Mariam exhibition hall are walkable',()=>{
  for(const [id,end,height] of [['su',-12,4.39],['smuct',-19,0]]){
    const a=sites.find(a=>a.id===id),{blocks}=compileSite(a,false)
    assert.equal(walk(a,blocks,[a.spawn,[0,end]]),height)
    assert.equal(walk(a,blocks,[a.spawn,[0,end],a.spawn]),0)
  }
})
