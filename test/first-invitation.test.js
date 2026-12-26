import test from 'node:test'
import assert from 'node:assert/strict'
import {directions,invitationStart} from '../src/first-invitation.js'
import {routeMetres} from '../src/routes.js'

function start(){
  const g={ledger:{lane:{people:{jui:{met:0}},wedding:{met:false}}},traffic:{},type:'bike',speed:0,pos:{x:0,z:0}}
  const jui={key:'hook',b:{position:{x:2,z:0},visible:true}}
  const opening=invitationStart()
  opening.begin()
  const tick=()=>{opening.update(g,jui);return opening.point}
  return {g,jui,opening,tick}
}

test('one continuous invitation from the bike to the kerb, released on remount',()=>{
  const {g,jui,tick}=start()
  assert.equal(tick(),jui.b.position)
  g.type='foot'
  assert.equal(tick(),jui.b.position)
  g.type='bike'
  assert.equal(tick(),null)
  g.type='foot'
  assert.equal(tick(),null)
})

test('riding or walking away dismisses the invitation for that outing',()=>{
  for(const mode of ['ride','reverse','walk']){
    const {g,tick}=start()
    assert.ok(tick())
    if(mode==='walk'){g.type='foot';g.pos.x=10}
    else g.speed=mode==='ride'?1:-1
    assert.equal(tick(),null)
    g.speed=0;g.pos.x=0
    assert.equal(tick(),null)
  }
})

test('after meeting Jui or reading the card, a restart respects the saved choice',()=>{
  const {opening,g,tick}=start()
  const lane=g.ledger.lane
  for(const [met,read] of [[1,false],[4,false],[0,true],[2,true]]){
    opening.begin()
    lane.people.jui.met=met;lane.wedding.met=read
    assert.equal(tick(),null)
  }
})

test('another spawn, an absent Jui or other activity never starts a guided dismount',()=>{
  for(const changes of [{type:'car'},{pos:{x:18,z:7}},{waypoint:{}},{heat:1},{story:true},
      {delivery:{}},{traffic:{patrol:{detained:true}}},{alap:{busy:true}},{rally:{run:{}}},{shops:{inside:true}}]){
    const {g,tick}=start()
    Object.assign(g,changes)
    assert.equal(tick(),null)
  }
  const {opening,g,jui,tick}=start()
  opening.update(g,undefined)
  assert.equal(tick(),null)
  opening.begin();jui.b.visible=false
  assert.equal(tick(),null)
  opening.begin();jui.b.visible=true;jui.key='stall'
  assert.equal(tick(),null)
})

test('both choices use street distance, availability and local digits',()=>{
  const path=[{x:0,z:0},{x:30,z:0},{x:30,z:44.3}]
  assert.deepEqual(directions(routeMetres(path),true,'20:00'),['এখন · ৭৪ মি','Now · 74 m'])
  assert.deepEqual(directions(255,false,'15:00'),['১৫:০০ · ২৫৫ মি','15:00 · 255 m'])
  assert.deepEqual(directions(1730,false,'09:05'),['০৯:০৫ · ১.৭ কিমি','09:05 · 1.7 km'])
})
