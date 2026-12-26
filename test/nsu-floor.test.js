import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createNsuFloor} from '../src/nsu-floor.js'

const plan=JSON.parse(readFileSync(new URL('../src/nsu-plan.json',import.meta.url)))
const {height,elements}=createNsuFloor(plan)
const spawn=Object.fromEntries(plan.spawns.map(({id,p})=>[id,p]))

function walk([x,y,z],points,pace){
  for(const [a,b] of points){
    const n=Math.ceil(Math.hypot(a-x,b-z)/pace)
    for(let i=1;i<=n;i++){
      const u=x+(a-x)*i/n,v=z+(b-z)*i/n
      const next=height(u,v,y,.27)
      assert.ok(Number.isFinite(next),`blocked at ${u}, ${v} from level ${y}`)
      assert.ok(Math.abs(next-y)<.44)
      y=next
    }
    x=a;z=b
  }
  return y
}

function roundTrip(from,via,to){
  const [x,y,z]=from,[a,b,c]=to
  for(const pace of [.075,.36]){
    assert.equal(walk(from,[...via,[a,c]],pace),b)
    assert.equal(walk(to,[...via.slice().reverse(),[x,z]],pace),y)
  }
}

test('NSU student positions and start points all stand on their assigned surfaces',()=>{
  for(const [x,y,z] of [...plan.peopleSpawns,...Object.values(spawn)])assert.equal(height(x,z,y),y)
  assert.ok(elements.every(v=>v.kind===0&&v.w>0&&v.d>0&&v.h>0&&Math.abs(v.c**2+v.s**2-1)<1e-6))
})

test('NSU court stairs and both garden approaches work in both directions',()=>{
  const {court,plaza,terrace}=spawn
  roundTrip(court,[[-13,-5.5],[-4.8,-5.5],[-4.8,0]],plaza)
  roundTrip(court,[[-13,13.75],[-4.8,13.75],[-4.8,7]],plaza)
  for(const z of [-8.5,16.9])roundTrip(plaza,[[0,0],[-2,z],[-40,z]],terrace)
})

test('NSU ring steps lead through the open library doors and out along the north and east walks',()=>{
  const {plaza,ring,library,north,east}=spawn
  roundTrip(plaza,[[ring[0],ring[2]]],library)
  roundTrip(library,[[53.39,3.68],[56,6]],[60,1.05,10])
  roundTrip(ring,[[48,-10.5],[54.5,-30]],north)
  roundTrip(ring,[[48,-10.5],[92,-10.5]],east)
  assert.equal(height(52.57,4.59,1.05),null,'angled door frame')
  assert.equal(height(60,7.6,1.05),null,'reading table')
  assert.equal(height(54.5,-72.15,1.05),null,'north gate')
  assert.equal(height(97.15,-9.5,1.05),null,'east gate')
})

test('NSU amphitheatre has a stage ramp and continuous stepped seating to the top landing',()=>{
  roundTrip(spawn.gallery,[[27.45,11.25],[28.55,12.5],[30.8,14.4]],[33.4,.5,17.4])
  roundTrip(spawn.plaza,[[25.5,8],[25.5,19],[25.5,21],[29,24.5],[33.4,25.5]],[33.4,3.8,37.5])
  assert.equal(height(33.4,36.45,3.42),3.8,'centimetre joint at the upper landing')
})

test('NSU undercroft stays distinct from the deck and rejects low ceilings and unsafe falls',()=>{
  assert.equal(height(2,6,-3.3),-3.3)
  assert.equal(height(2,6,0),0)
  assert.equal(height(-4.8,-4,-3.3),null,'underside of stair flight')
  assert.equal(height(-4.8,-4,-1.35),-1.35,'on the same stair')
  assert.equal(height(-13,-2,0),null,'drop to the court')
  assert.equal(height(-13,-2,-3.3),-3.3)
  assert.equal(height(44.6,-16.4,0),null,'column')
  assert.equal(height(-17.2,50,-3.3),null,'off mesh')
})
