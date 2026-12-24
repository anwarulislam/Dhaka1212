import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {readCity} from '../src/city.js'
import {pooling} from '../src/monsoon.js'
import {rallyRoutes} from '../src/rally-routes.js'

const city=readCity(JSON.parse(readFileSync('public/dhaka/streets.json')))
const routes=rallyRoutes(city)

test('the three street runs progress from a gentle lakeside bend to longer town routes',()=>{
  assert.deepEqual(routes.map(r=>r.id),['hatirjheel','mirpur','old-dhaka'])
  assert.deepEqual(routes.map(r=>Math.round(r.length)),[702,1017,1441])
  const names=routes.map(r=>[...new Set(r.points.map(p=>p.name))])
  assert.deepEqual(names,[
    ['Hatirjheel Link Road'],
    ['Mirpur 10 Road','Main Road','Begum Rokeya Sharani'],
    ['North South Road','Nawab Yusuf Road']
  ])
  for(const {area,bn,points} of routes){
    assert.match(bn,/[\u0980-\u09ff]/)
    for(const point of points)assert.equal(city.district(point),area)
  }
})

test('both racing lines have clear tarmac, including beside the MRT supports',()=>{
  for(const {area,points,length} of routes){
    let travelled=0
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i],dx=b.x-a.x,dz=b.z-a.z
      const d=Math.hypot(dx,dz)
      assert.ok(d>8,area+' must have distinct steering targets')
      const hit=city.nearest(a.x+dx/2,a.z+dz/2)
      assert.ok(hit.distance<.001)
      assert.equal(hit.edge.width,a.width)
      assert.equal(hit.edge.name,a.name)
      assert.ok(a.width>=13)
      for(let j=0;j<=Math.ceil(d);j++){
        const t=j/Math.ceil(d)
        for(const offset of [-3,0,3]){
          const x=a.x+t*dx+offset*dz/d,z=a.z+t*dz-offset*dx/d
          assert.ok(city.surface(x,z,-1.4),area+' blocked near '+(travelled+j))
          assert.ok(!city.isWater(x,z),area+' crosses water')
        }
      }
      travelled+=d
    }
    assert.equal(travelled,length)
  }
})

test('peak monsoon road closures leave the same course available to every driver',()=>{
  const wet=readCity(city.data)
  wet.flooded=edge=>pooling(edge)>.92
  assert.deepEqual(rallyRoutes(wet),routes)
})

test('the grid and finish arch have a roadside for spectators outside the lanes',()=>{
  for(const {area,points} of routes){
    for(const [a,b] of [[points[0],points[1]],[points.at(-1),points.at(-2)]]){
      const d=Math.hypot(b.x-a.x,b.z-a.z),ux=(b.x-a.x)/d,uz=(b.z-a.z)/d
      const clear=side=>{
        const r=side*(a.width/2+.71)
        for(let i=-4;i<=4;i++){
          const x=a.x+ux*i+uz*r,z=a.z+uz*i-ux*r
          if(city.isWater(x,z)||city.surface(x,z,.31))return false
        }
        return true
      }
      assert.ok(clear(1)||clear(-1),area+' crowded by a junction')
    }
  }
})
