import {test} from 'node:test'
import assert from 'node:assert/strict'
import {newAircraft,integrate,assist,safeHeight,limits} from '../src/flight-controls.js'
import {field,local,bays,yaw} from '../src/flight-runway.js'

const idle={power:0,turn:0,climb:0}
function fly(a,seconds,power=0,climb=0,turn=0){
  const control={power,turn,climb}
  for(let i=0;i<seconds*90;i++)integrate(a,control,1/90)
}
const horizontal=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z)
test('plane rolls and steers, rotates under power, holds cruise, can descend, flare, brake and take off again',()=>{
  const a=newAircraft('plane')
  fly(a,1.6,1,0,1)
  assert.ok(!a.airborne&&a.speed>5&&a.h===0&&a.yaw>yaw)
  fly(a,6,1)
  assert.ok(a.airborne&&a.speed>32&&a.h>20)
  fly(a,4)
  assert.ok(a.h>50&&a.h<70)
  fly(a,22,-1,-1)
  assert.equal(a.h,0)
  assert.equal(a.speed,0)
  assert.ok(!a.airborne&&a.landed&&Math.abs(local(a.x,a.z).u)<15.1)
  fly(a,6,1)
  assert.ok(a.airborne&&a.h>1)
})
test('helicopter spins up, hovers hands-off, pivots, flies backward and lands vertically',()=>{
  const a=newAircraft('helicopter'),start={...a}
  fly(a,.32,0,1)
  assert.ok(a.rpm>0&&a.h===0&&!a.airborne)
  fly(a,4,0,1)
  fly(a,2.5)
  const hover=a.h
  fly(a,5,0,0,1)
  assert.ok(hover>41&&Math.abs(a.h-hover)<.02&&horizontal(a,start)<1e-6)
  assert.ok(a.yaw>start.yaw+3)
  fly(a,17,0,-1)
  assert.ok(!a.airborne&&a.h===0&&a.landed)
  fly(a,3,0,1)
  fly(a,2,-1)
  assert.ok(a.speed< -4&&horizontal(a,start)>7)
})
test('airfield and helipad have ground clearance, city has altitude protection and finite bounds',()=>{
  for(const kind of ['plane','helicopter']){
    const a=newAircraft(kind)
    assert.equal(safeHeight(a.x,a.z,kind),0)
    assert.equal(assist(a),false)
    fly(a,41,1,1,-1)
    assert.ok(a.h<=limits.ceiling&&a.h>=limits.ceiling-1)
    for(const [x,z,y] of [[limits.east,0,-Math.PI/2],[limits.west,0,Math.PI/2],[0,limits.south,Math.PI],[0,limits.north,0]]){
      Object.assign(a,{x,z,yaw:y})
      fly(a,22,1,-1)
      assert.ok(a.h>120)
      assert.ok(a.x<=limits.east&&a.x>=limits.west&&a.z<=limits.south&&a.z>=limits.north)
    }
  }
})
test('assisted approach follows the runway from differing headings and altitudes without teleporting',()=>{
  for(const [kind,sec] of [['plane',6],['plane',14],['plane',52],['helicopter',10],['helicopter',47]]){
    const a=newAircraft(kind)
    fly(a,Math.min(7,sec),1,1)
    if(sec>7)fly(a,sec-7,1,1,sec===14?-1:1)
    assert.ok(assist(a)&&a.landing)
    if(sec===6)assert.ok(a.landing.range<880,'straight-in, no holding pattern')
    assert.ok(!assist(a)&&!a.landing&&a.airborne)
    assert.ok(assist(a))
    let elapsed=0,step=0,sink=0
    while((a.airborne||a.speed!==0)&&elapsed<170){
      const h=a.h,x=a.x,z=a.z
      integrate(a,idle,1/60)
      elapsed+=1/60
      sink=Math.max(sink,h-a.h)
      step=Math.max(step,Math.hypot(x-a.x,z-a.z))
    }
    assert.ok(step<1.28&&sink<.35,'maximum step '+step+' m, descent '+sink+' m')
    assert.ok(!a.airborne&&a.h===0&&a.speed===0&&a.landed)
    if(kind==='helicopter')assert.ok(horizontal(a,field(...bays.helicopter))<.38)
    else {
      const {u,v}=local(a.x,a.z)
      assert.ok(Math.abs(u)<.1&&Math.abs(v-120)<731)
    }
  }
})

test('training envelope protects tower masts and keeps the far side of the helipad accessible',()=>{
  for(const kind of ['helicopter','plane']){
    for(const [u,v] of [[-41.3,125],[45.4,-512]]){
      const {x,z}=field(u,v)
      assert.ok(safeHeight(x,z,kind)>36)
    }
  }
  const pad=field(-76,40)
  assert.equal(safeHeight(pad.x,pad.z,'helicopter'),0)
  assert.ok(safeHeight(pad.x,pad.z,'plane')>35)
})
