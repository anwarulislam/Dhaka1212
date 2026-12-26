import test from 'node:test'
import assert from 'node:assert/strict'
import {ids,day,readRegulars,shiftRegulars,befriend,hear,heard,nextSlot,promise,lapsed} from '../src/fare-state.js'
import {newLedger} from '../src/para-life.js'
import {people,agenda,plan} from '../src/fare-people.js'

const noon=20*day+12*60
test('a save from before Regulars starts six strangers and keeps everything else',()=>{
  const old={v:1,fares:12,ratings:55,log:['x'],lastDay:20,lastMinute:720}
  const ledger=newLedger(old),fresh=newLedger()
  assert.deepEqual(Object.keys(ledger.regulars.people),ids)
  assert.equal(ledger.fares,12);assert.equal(ledger.ratings,55)
  for(const id of ids)assert.deepEqual(ledger.regulars.people[id],fresh.regulars.people[id])
  assert.equal(ledger.regulars.people.oishi.met,0)
})
test('promises, debts and friendships survive a save exactly',()=>{
  const state=readRegulars(null,noon),p=state.people.oishi
  Object.assign(p,{met:3,bond:4,trips:7,owed:10,step:3,line:2,last:noon-60});promise(p,noon,people.oishi.window)
  hear(state,'rowshan')
  const again=newLedger(JSON.parse(JSON.stringify({regulars:state,lastDay:20,lastMinute:720}))).regulars
  assert.deepEqual(again,state)
  assert.ok(heard(again,'rowshan'));assert.ok(!heard(again,'gias'))
})
test('corrupt, hostile and future saves become something playable',()=>{
  for(const raw of [7,'x',[],{people:4},{heard:-1,people:{oishi:'no',jalil:{step:99,bond:-4,owed:1e9,debt:'12',due:NaN,last:Infinity}}}]){
    const s=readRegulars(raw,noon)
    assert.deepEqual(Object.keys(s.people),ids)
    for(const p of Object.values(s.people))for(const [k,v] of Object.entries(p))assert.ok(Number.isInteger(v)&&v>=0,k+' '+v)
    assert.ok(s.people.jalil.step<=9&&s.people.jalil.owed<=999)
  }
  const s=readRegulars({people:{oishi:{step:1,due:noon+400*day,last:noon+9*day,missed:noon+9*day}}},noon).people.oishi
  assert.equal(s.due,noon);assert.ok(s.last<=noon&&s.missed<=noon)
})
test('appointments move with a repaired calendar and nothing else does',()=>{
  for(const by of [0,9,-3]){
    const s=readRegulars(null,noon),p=s.people.oishi
    Object.assign(p,{step:1,owed:10,last:noon});promise(p,noon,people.oishi.window)
    const before={...p};shiftRegulars(s,by)
    assert.equal(p.due,before.due+by*day);assert.equal(p.last,before.last+by*day);assert.equal(p.owed,10)
    assert.equal(s.people.gias.due,0);assert.equal(s.people.gias.last,0)
  }
})
test('each person keeps their own hours, once a day',()=>{
  for(const id of ids){
    const p=readRegulars(null).people[id],[start,end]=people[id].window,at=20*day
    assert.ok(!plan(id,p,at+start*60-1).open);assert.ok(plan(id,p,at+start*60).open)
    assert.ok(plan(id,p,at+end*60-1).open);assert.ok(!plan(id,p,at+end*60).open)
    p.last=at+start*60+20
    assert.ok(!plan(id,p,at+start*60+40).open)
    assert.equal(plan(id,p,at+start*60+40).from,at+day+start*60)
    assert.ok(plan(id,p,at+day+start*60).open)
  }
})
test('a promise is kept until its last minute and never before its day',()=>{
  const p=readRegulars(null).people.oishi,w=people.oishi.window
  p.step=1;p.last=noon;promise(p,noon,w)
  assert.equal(agenda('oishi',p).kind,'meet')
  assert.ok(!nextSlot(w,noon+300,p).open)
  assert.ok(nextSlot(w,p.due,p).open)
  assert.ok(!lapsed(p,p.due+(w[1]-w[0])*60-1,w));assert.ok(lapsed(p,p.due+(w[1]-w[0])*60,w))
  p.due=0;assert.ok(!lapsed(p,noon+99*day,w))
})
test('friendship has a floor and a ceiling',()=>{
  const p=readRegulars(null).people.jalil
  befriend(p,-5);assert.equal(p.bond,0);befriend(p,50);assert.equal(p.bond,9)
})
