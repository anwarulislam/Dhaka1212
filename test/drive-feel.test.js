import test from 'node:test'
import assert from 'node:assert/strict'
import {drive,suspension} from '../src/handling.js'

const max={bike:33,cng:17,rickshaw:7,sedan:32,bus:18,cycle:8.25}
const streets=['bike','cng','rickshaw','sedan','bus']
function ride(type,speed=0,hz=60,urban=true){
  const body={type,max:max[type],obj:{userData:{}}}
  const s=suspension()
  let yaw=0,metres=0
  function run(seconds,controls={}){
    const input={throttle:0,turn:0,urban,...controls}
    let frame
    for(let i=0;i<Math.round(seconds*hz);i++){
      frame=drive(s,body,speed,input,1/hz)
      speed=frame.speed
      metres+=Math.abs(speed)/hz
      yaw+=frame.yaw
    }
    assert.ok(Number.isFinite(metres+yaw+s.pitch+s.roll+s.rpm))
    return {...frame,yaw,metres}
  }
  return {body,s,run}
}
const gas={throttle:1},back={throttle:-1}

test('tapping forward in a queue inches ahead without losing full throttle on an open road',()=>{
  for(const type of streets){
    const r=ride(type)
    assert.ok(r.run(.25,gas).speed>0)
    const stop=r.run(2)
    assert.equal(stop.speed,0)
    assert.ok(stop.metres>.15&&stop.metres<.85,type)
    assert.ok(Math.abs(r.s.pitch)<.001,type)
    const top=r.run(10,gas).speed
    assert.equal(top,ride(type,0,60,false).run(10,gas).speed)
  }
  const sprint={...gas,boost:true,courier:true}
  assert.equal(ride('bike').run(1,sprint).speed,ride('bike',0,60,false).run(1,sprint).speed)
})

test('S gives a stopped driver a chance to release before reversing, with a separate tap for immediate reverse',()=>{
  for(const type of streets){
    const r=ride(type,4)
    let frame
    for(let i=0;i<60;i++){
      frame=r.run(1/60,back)
      if(frame.speed===0)break
    }
    assert.equal(frame.speed,0,type)
    assert.ok(frame.braking)
    assert.equal(r.run(.22,back).speed,0,type)
    assert.ok(r.run(.18,back).speed<0,type)
    const reverse=r.run(3,back)
    assert.ok(reverse.speed<0&&reverse.speed>=-5.5)
    assert.equal(r.run(1,{brake:true}).speed,0)
    assert.equal(r.s.gear,1)
  }
  const r=ride('sedan',2)
  assert.equal(r.run(.2,back).speed,0)
  r.run(.05)
  assert.ok(r.run(.05,back).speed<0)
  assert.ok(ride('bike').run(2,back).speed>ride('cng').run(2,back).speed)
})

test('short steering taps trim a line while held turns still fit through a narrow lane',()=>{
  for(const type of ['bike','sedan','cng']){
    const r=ride(type,12)
    r.run(.1,{turn:1})
    const correction=r.run(.5).yaw
    assert.ok(correction>.03&&correction<.11,type)
    const turn=ride(type,4).run(.7,{turn:1}).yaw
    assert.ok(turn>.4,type)
    assert.equal(ride(type,4).run(.7,{turn:-1}).yaw,-turn)
    assert.ok(ride(type,-2).run(.5,{turn:1}).yaw<0)
  }
  const corner=type=>ride(type,4).run(.7,{turn:1}).yaw
  assert.ok(corner('bike')>corner('cng'))
  assert.ok(corner('rickshaw')>corner('sedan'))
  assert.ok(corner('sedan')>corner('bus'))
})

test('wet roads reduce grip, emergency braking is immediate and open bus doors stay interlocked',()=>{
  const full={turn:1,throttle:1}
  const dry=ride('sedan',24).run(.8,full)
  const wet=ride('sedan',24).run(.8,{...full,rain:true})
  assert.ok(wet.yaw<dry.yaw)
  assert.ok(dry.yaw<.6)
  assert.ok(ride('sedan',14).run(.1,{brake:true}).speed<ride('sedan',14).run(.1,back).speed)
  const bus=ride('bus')
  bus.body.obj.userData.busDoors=1
  assert.equal(bus.run(1,gas).speed,0)
  assert.equal(bus.s.pitch,0)
  bus.body.obj.userData.busDoors=0
  assert.ok(bus.run(.25,gas).speed>0)
})

test('a stop-start manoeuvre is consistent across step sizes and leaves the rental bicycle unchanged',()=>{
  function trip(type,hz,urban=true){
    const r=ride(type,0,hz,urban)
    r.run(1.5,gas)
    r.run(.15,{...gas,turn:1})
    r.run(.45)
    return r.run(2,{brake:true})
  }
  for(const type of streets){
    const a=trip(type,60),b=trip(type,120)
    assert.ok(Math.abs(a.metres-b.metres)<.12,type)
    assert.ok(Math.abs(a.yaw-b.yaw)<.01,type)
  }
  assert.deepEqual(trip('cycle',60,true),trip('cycle',60,false))
})
