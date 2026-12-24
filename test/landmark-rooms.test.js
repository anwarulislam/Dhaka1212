import test from 'node:test'
import assert from 'node:assert/strict'
import {sites as du} from '../src/landmark-du.js'
import {sites as old} from '../src/landmark-old.js'
import {sites as other} from '../src/landmark-districts.js'
import {compileSite} from '../src/landmark-kit.js'

const sites=[...du,...old,...other]
const routes=[
  ['charukala',4.49,[0,0],[13.2,0],[13.2,-14],[7.92,-14],[7.92,-21]],
  ['curzon',.51,[0,-37]],
  ['curzon',5.73,[0,-37],[11.44,-37],[11.44,-18.7],[0,-18.7],[0,-22]],
  ['tsc',0,[0,-19.1],[-8,-19.1]],
  ['tsc',0,[0,-49],[-13.5,-49],[-13.5,-61]],
  ['dmc',0,[0,2],[15,2]],
  ['chawk',0,[-7,33],[9.2,33],[9.2,20],[5.8,20],[5.8,3.2],[14,3.2],[14,-3]],
  ['alia',0,[0,0]],
  ['alia',5.05,[0,0],[2.09,0],[2.09,-10.4],[0,-10.4],[0,8]],
  ['ahsan',5.79,[0,-9]],
  ['ahsan',5.79,[0,-9],[2.95,-9],[2.95,-18]]
]
for(const [id,target,...checkpoints] of routes)test(id+' from arrival through '+checkpoints.at(-1)+' and back',()=>{
  const site=sites.find(s=>s.id===id)
  const {blocks,people}=compileSite(site,false)
  for(const p of people)assert.notEqual(blocks.height(p.x,p.z,p.y,.15),null,id+' pedestrian at '+[p.x,p.z])
  let level=0
  const route=[site.spawn,...checkpoints]
  for(const path of [route,route.slice().reverse()]){
    for(let j=1;j<path.length;j++){
      const [a,b]=path[j-1],[x,z]=path[j],n=Math.ceil(Math.hypot(x-a,z-b)*8)
      for(let i=0;i<=n;i++){
        const u=a+(x-a)*i/n,v=b+(z-b)*i/n
        const next=blocks.height(u,v,level)
        assert.notEqual(next,null,id+' at '+[u,v]+' from height '+level)
        level=next
      }
    }
    assert.ok(Math.abs(level-(path===route?target:0))<.01,id+' floor height '+level)
  }
})

test('Lake & Sky links the avenue, lift, lounge, parking bay and studio by accessible corridors',()=>{
  const site=sites.find(s=>s.id==='gulshan')
  const {blocks,people}=compileSite(site,false)
  for(const p of people)assert.notEqual(blocks.height(p.x,p.z,p.y,.15),null,'person at '+[p.x,p.z,p.y])
  const paths=[
    [0,0,site.spawn,[0,-7],[-6.4,-7],[-6.4,-22],[-9,-22]],
    [4.55,0,[-9,-22],[-4,-22],[-4,-12],[0,-12],[0,-9],[11.77,-9],[11.77,2]],
    [8.21,8.21,[-9,-22],[-9,-16.4],[4,-16.4],[4,-15.5]],
    [12.26,12.26,[-9,-22],[-9,-14],[4,-14]],
    [8.21,12.26,[-9,-22],[-13.62,-22],[-13.62,-34.4],[-10.17,-34.4],[-10.17,-30.12]]
  ]
  for(const [start,end,...points] of paths){
    let level=start
    for(const path of [points,points.slice().reverse()]){
      for(let j=1;j<path.length;j++){
        const [a,b]=path[j-1],[x,z]=path[j],n=Math.ceil(Math.hypot(x-a,z-b)*8)
        for(let i=0;i<=n;i++){
          const u=a+(x-a)*i/n,v=b+(z-b)*i/n
          const next=blocks.height(u,v,level)
          assert.notEqual(next,null,'blocked '+[u,v]+' from height '+level)
          level=next
        }
      }
      assert.ok(Math.abs(level-(path===points?end:start))<.01,'floor height '+level)
    }
  }
})
