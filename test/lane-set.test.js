import test from 'node:test'
import assert from 'node:assert/strict'
import {compileSite} from '../src/landmark-kit.js'
import {boardAt,ceremony,everyday,lanterns,plates,seats,tables,tablesFor} from '../src/lane-set.js'
import {knock,spots,walkway} from '../src/lane-people.js'
import {newWedding} from '../src/lane-story.js'

const site=build=>compileSite({x:0,z:0,yaw:0,name:'test',build},false).blocks
const daily=site(b=>everyday(b,newWedding(),false))
const evening=site(b=>ceremony(b,{banner:'printed',tables:5,food:true,flowers:3,over:false}))
const free=(blocks,[x,z],r=.22)=>blocks.height(x,z,0,r)!==null
const inside=n=>spots[n].at&&!spots[n].far&&!['door','flat'].includes(n)
test('nobody stands inside a stall, a pot or a table',()=>{
  for(const n of Object.keys(spots).filter(inside))assert.ok(free(daily,spots[n].at,.18),n)
  for(const n of ['welcome','arrived','aisle','deg','gate'])assert.ok(free(evening,spots[n].at,.18),n+' in the evening')
})
test('every walk between places keeps clear of the furniture',()=>{
  const names=Object.keys(spots).filter(inside)
  for(const from of names)for(const to of names){
    if(from===to)continue
    const path=[spots[from].at,...walkway(from,to)]
    for(let i=1;i<path.length;i++){
      const [a,b]=[path[i-1],path[i]],n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/.2)
      for(let k=0;k<=n;k++){
        const p=[a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n]
        assert.ok(free(daily,p,.12),from+' to '+to+' at '+p.map(v=>v.toFixed(2)))
      }
    }
  }
})
test('the player can reach every plate, table, lantern, door and the board',()=>{
  const near=([x,z],r)=>{for(let a=0;a<24;a++)for(const d of [.5,.75,1,1.25,1.5])if(d<r&&free(daily,[x+d*Math.cos(a*Math.PI/12),z+d*Math.sin(a*Math.PI/12)])&&free(evening,[x+d*Math.cos(a*Math.PI/12),z+d*Math.sin(a*Math.PI/12)]))return true}
  for(const p of [plates,...lanterns,...tables])assert.ok(near(p,1.7),String(p))
  for(const p of Object.values(knock))assert.ok(near(p,1.7),String(p))
  assert.ok(near([boardAt[0]+1.35,boardAt[1]],1.7))
})
test('there is a stool for every guest the story seats',()=>{
  for(const guests of ['whole','part','late','waiting'])for(const late of [true,false])assert.ok(tablesFor({guests},late)*2<=seats.length)
})
