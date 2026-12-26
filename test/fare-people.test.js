import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {readCity} from '../src/city.js'
import {ids,people,stopAt,pavement,bay,agenda} from '../src/fare-people.js'
import {readRegulars} from '../src/fare-state.js'

const city=readCity(JSON.parse(readFileSync('public/dhaka/streets.json','utf8')))
const trips=ids.flatMap(id=>[[id,people[id]],...people[id].final?[[id+' final',people[id].final]]:[]])
const length=path=>path.slice(1).reduce((n,p,i)=>n+Math.hypot(p.x-path[i].x,p.z-path[i].z),0)

test('every kerb is on dry pavement beside its own road, on the left of the traffic',()=>{
  for(const [name,c] of trips)for(const end of ['from','to']){
    const s=stopAt(c[end]),n=city.nearest(s.x,s.z),k=s.kerb,edge=city.nearest(k.x,k.z)
    assert.ok(n.distance<n.edge.width/2-.6,name+' '+end+' in its lane '+n.distance)
    assert.ok(Math.abs((n.edge.dx*s.dx+n.edge.dz*s.dz)/n.edge.length)>.995,name+' '+end+' along the road')
    assert.ok(edge.distance>edge.edge.width/2&&edge.distance<edge.edge.width/2+3.5,name+' '+end+' pavement')
    assert.ok(!city.isWater(k.x,k.z)&&!city.surface(k.x,k.z,-.2),name+' '+end+' dry and off the road')
    // Left of travel: turning from the road towards the kerb is a left turn.
    assert.ok(s.dz*(k.x-s.x)-s.dx*(k.z-s.z)>0,name+' '+end+' left side')
    assert.ok(Math.max(...[1,-1].map(d=>pavement(city,s,d).length))>=12,name+' '+end+' room to walk away')
    assert.ok(bay(city,s,k),name+' '+end+' room to bring a vehicle')
  }
})
test('every journey has a road route, with today’s router and with a travel mode',()=>{
  for(const [name,c] of trips){
    const a=stopAt(c.from),b=stopAt(c.to),path=city.route(a,b),mode=city.route(a,b,{mode:people[name.split(' ')[0]].need==='cng'?'car':'rickshaw'})
    assert.ok(path.length>2&&mode.length>2,name)
    assert.ok(Math.hypot(path.at(-1).x-b.x,path.at(-1).z-b.z)<1,name+' arrives')
    assert.ok(length(mode)>400&&length(mode)<c.metres*3,name+' '+length(mode))
  }
})
test('Rowshan’s way really passes Polashi and the shortest way really does not',()=>{
  const {from,to,via}=people.rowshan,a=stopAt(from),b=stopAt(to)
  const near=path=>{let d=Infinity;for(let i=1;i<path.length;i++)for(let t=0;t<=1;t+=.02)d=Math.min(d,Math.hypot(path[i-1].x+(path[i].x-path[i-1].x)*t-via.x,path[i-1].z+(path[i].z-path[i-1].z)*t-via.z));return d}
  assert.ok(near(city.route(a,b))>55)
  const hers=[...city.route(a,via),...city.route(via,b)]
  assert.ok(near(hers)<5);assert.ok(length(hers)<length(city.route(a,b))*1.25)
})
test('nobody waits on top of Jui’s invitation at the start of the game',()=>{
  const start=city.spawn(0)
  for(const id of ids)assert.ok(Math.hypot(people[id].from.kerb[0]-start.x,people[id].from.kerb[1]-start.z)>45,id)
})
test('agreed fares stay in proportion to the road',()=>{
  for(const [name,c] of trips){
    const id=name.split(' ')[0],[low,high]=people[id].need==='cng'?[.09,.11]:[.06,.078],each=(c.fare??people[id].fare)/c.metres
    assert.ok(each>low&&each<high,name+' '+each)
  }
})
test('stories change where and whom you meet',()=>{
  const s=readRegulars(null).people
  assert.equal(agenda('oishi',s.oishi).at,people.oishi.from)
  s.oishi.step=1;assert.equal(agenda('oishi',s.oishi).at,people.oishi.to)
  s.oishi.step=3;assert.equal(agenda('oishi',s.oishi).at,people.oishi.final.from)
  s.jalil.step=2;assert.equal(agenda('jalil',s.jalil).at,people.jalil.to)
  s.kuddus.step=1;assert.equal(agenda('kuddus',s.kuddus).who.name,'Moti')
})
