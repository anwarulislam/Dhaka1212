import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {createMeetups} from '../src/meetups.js'
import {newLedger} from '../src/para-life.js'

for(const ending of ['cancel','expire']){
  test('a nearby tea guest stays animated after '+ending+' and does not represent a later booking',()=>{
    const first='2.40.1',next='5.41.-1'
    const g={
      pos:{x:1,y:0,z:1},type:'foot',time:10,persona:0,
      ledger:newLedger({book:{[first]:{id:2,alias:3,bond:4},[next]:{id:5,alias:2,bond:4}}}),
      clock:{ordinal:20800,minute:720},
      landmarks:{byId:new Map([['tsc',{yaw:0,world:()=>({x:1,z:1})}]])},
      saveWallet(){},alert(){}
    }
    const tea=createMeetups(g,new Scene())
    const tick=()=>{g.time+=.016;tea.update(.016)}
    tea.accept(first)
    g.clock.minute=tea.meeting.start%1440
    tick()
    const guest=tea.body
    assert.ok(tea.marker())
    if(ending==='cancel')tea.cancel()
    else g.clock.minute=tea.meeting.until%1440
    tick()
    assert.equal(tea.meeting,null)
    assert.ok(guest.visible)
    guest.updateMatrixWorld()
    guest.traverse(node=>assert.ok(node.matrixWorld.elements.every(Number.isFinite),'finite guest transforms'))
    tea.accept(next)
    tick()
    assert.equal(tea.body,guest)
    assert.ok(!tea.marker())
    assert.equal(tea.near(()=>0),null)
    g.clock.minute=tea.meeting.start%1440
    tick()
    assert.equal(tea.body.userData.local.key,next)
    assert.ok(tea.marker())
    assert.equal(guest.visible,false)
  })
}
