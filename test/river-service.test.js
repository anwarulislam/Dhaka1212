import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {readCity} from '../src/city.js'
import {sites} from '../src/landmark-districts.js'
import {compileSite} from '../src/landmark-kit.js'
import {along,channel,crossing,cruiseSeconds,course,motorState,steerBoat,navigable,bearing,distance,landing,onJetty,raceSeconds,wrap} from '../src/ghat-channel.js'

const city=readCity(JSON.parse(readFileSync(new URL('../public/dhaka/streets.json',import.meta.url))))
const port=sites.find(a=>a.id==='sadar')

test('the mapped launch leaves the Sadarghat jetty and clears the shoreline in both directions',()=>{
  const target=landing(city)
  assert.ok(city.surface(target.x,target.z,2.44))
  assert.equal(city.surface(target.x,target.z),null)
  assert.equal(city.isWater(target.x,target.z),false)
  assert.ok(distance(crossing(cruiseSeconds),target)<35)
  assert.equal(crossing(0).speed,0)
  assert.equal(crossing(cruiseSeconds).speed,0)
  for(let j=0;j<=350;j++){
    const t=j*cruiseSeconds/350
    const forward=crossing(t),backward=crossing(cruiseSeconds-t,true)
    assert.ok(distance(forward,backward)<.001)
    assert.ok(navigable(city,forward))
    assert.ok(navigable(city,backward))
    const p=along(forward)
    assert.ok(distance(channel(p.u,p.v),forward)<.001)
  }
})

test('a visitor can walk from the entrance up to the passenger deck and back',()=>{
  const {blocks}=compileSite(port,false)
  let height=0
  const at=z=>{
    height=blocks.height(0,z,height)
    assert.notEqual(height,null,'Blocked at '+z)
  }
  for(let i=440;i>=-200;i--)at(i/10)
  assert.ok(height>=3)
  for(let i=-200;i<=440;i++)at(i/10)
  assert.equal(height,0)
  assert.equal(blocks.height(20,10,0),null)
  assert.equal(blocks.height(0,-30,0),null)
})

test('the Keraniganj jetty meets the bank and is closed along both rails',()=>{
  for(let i=2131;i<=2287;i++){
    const p=channel(100,i/10)
    assert.ok(onJetty(p.x,p.z)||city.surface(p.x,p.z,2.44))
  }
  for(const [u,v] of [[97,219],[103,223],[100,212]]){
    const p=channel(u,v)
    assert.equal(onJetty(p.x,p.z),false)
  }
})

test('the speedboat stays in the mapped river and can reverse away from a bank',()=>{
  const p=motorState()
  for(let i=0;i<440;i++)steerBoat(city,p,1/20,new Set(['KeyW','ShiftLeft']))
  const before={...p}
  assert.ok(navigable(city,p))
  assert.ok(Math.abs(p.speed)<2)
  for(let i=0;i<65;i++)steerBoat(city,p,1/20,new Set(['KeyS']))
  assert.ok(navigable(city,p))
  assert.ok(distance(before,p)>6)
})

test('all eight river gates can be cleared with the normal throttle and steering at different frame rates',()=>{
  const times=[]
  for(const hz of [24,60,120]){
    const p=motorState()
    let gate=0,t=0
    const keys=new Set(['KeyW','ShiftLeft'])
    while(gate<course.length&&t<raceSeconds){
      const turn=wrap(bearing(p,course[gate])-p.yaw)
      keys.delete('KeyA');keys.delete('KeyD')
      if(Math.abs(turn)>.12)keys.add(turn>0?'KeyA':'KeyD')
      steerBoat(city,p,1/hz,keys)
      assert.equal(p.hit,0)
      if(distance(p,course[gate])<8.75)gate++
      t+=1/hz
    }
    assert.equal(gate,8)
    assert.ok(t<raceSeconds)
    times.push(t)
  }
  assert.ok(Math.max(...times)-Math.min(...times)<1)
})
