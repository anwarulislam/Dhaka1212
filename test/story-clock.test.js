import test from 'node:test'
import assert from 'node:assert/strict'
import {makeCalendar} from '../src/dhaka-calendar.js'
import {resumeStories,nowMinute} from '../src/story-clock.js'
import {newLedger,recordPerson,restorePerson,personKey} from '../src/para-life.js'
import {progress} from '../src/sleeve-story.js'
import {known,passerby} from '../src/foot-talk-life.js'
import {aliasFor,aliases,personName} from '../src/people-names.js'

const real=86400000,start=Date.UTC(2026,11,26,4)
const world=(epoch,ledger)=>{
  const g={time:0,settings:{weather:'Dynamic'},ledger,calendar:makeCalendar(epoch)}
  const moved=resumeStories(ledger,g.calendar)
  g.clock=g.calendar.update(g,0)
  return {g,moved}
}
const pack=g=>{
  g.ledger.lastDay=g.clock.ordinal;g.ledger.lastMinute=Math.floor(g.clock.minute)
  return newLedger(JSON.parse(JSON.stringify(g.ledger)))
}
function promise(g){
  const s=g.ledger.sleeve
  s.visits.aunt=1;s.stage='ready';s.pattern='blue'
  assert.ok(progress(s,'seek',g.clock,0))
  return s.deadline-nowMinute(g.clock)
}
test('Rupa keeps 90 minutes when the game stays closed for a day, a week or a year',()=>{
  for(const days of [0,1,2,7,31,365,800]){
    const {g}=world(start,newLedger())
    g.time=70;g.clock=g.calendar.update(g,0)
    const left=promise(g),stamp=g.clock.stamp
    assert.equal(left,90)
    const next=world(start+days*real,pack(g)).g
    assert.equal(next.ledger.sleeve.deadline-nowMinute(next.clock),90,days+' real days')
    assert.equal(next.clock.stamp,stamp)
    // The date still follows the real season.
    assert.equal(next.clock.ordinal,Math.floor((start+days*real+6*3600000)/real))
  }
})
test('rest, work and midnight still use up a promise',()=>{
  const {g}=world(start,newLedger())
  promise(g)
  g.calendar.skip(g.time,(g.clock.minute+60)/60);g.clock=g.calendar.update(g,0)
  assert.equal(g.ledger.sleeve.deadline-nowMinute(g.clock),30)
  const slept=world(start+real,pack(g)).g
  slept.calendar.skip(slept.time,8);slept.clock=slept.calendar.update(slept,0)
  assert.ok(slept.ledger.sleeve.deadline<nowMinute(slept.clock))
  // Cross midnight with 40 minutes left, then close the game for three days.
  const late=world(start,newLedger()).g
  late.calendar.skip(0,23.5);late.clock=late.calendar.update(late,0)
  promise(late)
  late.time=100;late.clock=late.calendar.update(late,0)
  assert.equal(late.clock.stamp,'00:20')
  const back=world(start+3*real,pack(late)).g
  assert.equal(back.ledger.sleeve.deadline-nowMinute(back.clock),40)
  assert.equal(back.clock.stamp,'00:20')
})
test('days played ahead of the real date survive, and one restore shifts once',()=>{
  const {g}=world(start,newLedger())
  for(let i=0;i<3;i++){g.calendar.skip(0,23.9);g.clock=g.calendar.update(g,0);g.calendar.skip(0,8);g.clock=g.calendar.update(g,0)}
  promise(g)
  const again=world(start+2*real,pack(g))
  assert.equal(again.moved,0);assert.equal(again.g.clock.ordinal,g.clock.ordinal)
  const later=world(start+20*real,pack(again.g))
  assert.ok(later.moved>0)
  // The moved ledger is safe to load again without another autosave.
  const twice=world(start+20*real,newLedger(JSON.parse(JSON.stringify(later.g.ledger))))
  assert.equal(twice.moved,0)
  assert.equal(twice.g.ledger.sleeve.deadline-nowMinute(twice.g.clock),90)
})
test('a fresh or damaged clock opens at 14:30 and never at a negative time',()=>{
  const fresh=world(start,newLedger()).g
  assert.equal(fresh.clock.stamp,'14:30')
  for(const raw of [{lastDay:1e8,lastMinute:9000},{lastDay:3,lastMinute:-4},{lastDay:'x',sleeve:{stage:'search',pattern:'red',deadline:9}}]){
    const {g}=world(start,newLedger(raw))
    assert.match(g.clock.stamp,/^\d\d:\d\d$/)
    assert.ok(g.clock.ordinal>20000&&g.clock.ordinal<21000)
    assert.ok(g.ledger.sleeve.deadline>=0)
  }
})
test('160 later hellos cannot push a close friend off the phone',()=>{
  const s=newLedger(),m=(edgeId,id=0)=>({id,greeted:true,path:{edgeId,side:1}})
  const pal=m(7)
  for(let day=1;day<=9;day++)recordPerson(s,pal,'hello',{ordinal:day},'Old Dhaka',{x:0,z:0})
  recordPerson(s,m(8,2),'help',{ordinal:9},'Old Dhaka',{x:0,z:0})
  for(let i=100;i<420;i++)recordPerson(s,m(i,i%11),'hello',{ordinal:10},'Mirpur',{x:0,z:0})
  const keys=Object.keys(s.book)
  assert.equal(keys.length,160)
  assert.equal(s.book[personKey(pal)].bond,9)
  assert.ok(s.book[personKey(m(8,2))].helped===undefined||s.book[personKey(m(8,2))].bond===3)
  assert.ok(keys.includes(personKey(m(419,1))),'the latest hello is remembered')
  // An oversized save keeps the same people.
  const big={book:{...s.book}}
  for(let i=1000;i<1200;i++)big.book['1.'+i+'.1']={id:1,bond:1}
  const loaded=newLedger(big)
  assert.equal(Object.keys(loaded.book).length,160)
  assert.equal(loaded.book[personKey(pal)].bond,9)
})
test('new passers-by never take a Lane 12 name, while saved contacts keep theirs',()=>{
  const cast=['Jui','Ratul','Hasib','Munir','Mita','Hannan']
  const seen=new Set()
  for(let i=0;i<40;i++)for(let edgeId=0;edgeId<40;edgeId++)for(const side of [-1,0,1]){
    const p=passerby(i,{x:900,z:5300,edgeId,side})
    assert.ok(!cast.includes(p.name),p.name)
    seen.add(p.name)
  }
  assert.ok(seen.size>20)
  assert.equal(aliasFor(3,{edgeId:5,side:1}),aliasFor(3,{edgeId:5,side:1}))
  assert.equal(personName(3,aliases+9).name,'Ratul')
  const old=newLedger({book:{'0.315.1':{id:0,bond:5,greeted:true}}})
  const m=passerby(4,{x:0,z:0,edgeId:315,side:1});m.id=0
  restorePerson(old,m)
  assert.equal(m.name,'Hasib');assert.equal(known(old.book['0.315.1']).name,'Hasib')
  // Meeting them again does not rename them.
  recordPerson(old,m,'hello',{ordinal:4},'Old Dhaka',{x:0,z:0})
  assert.equal(known(newLedger(JSON.parse(JSON.stringify(old))).book['0.315.1']).name,'Hasib')
  // A new contact keeps their new name through a reload.
  const fresh=passerby(4,{x:0,z:0,edgeId:316,side:1}),s=newLedger()
  recordPerson(s,fresh,'hello',{ordinal:4},'Old Dhaka',{x:0,z:0})
  assert.equal(known(newLedger(JSON.parse(JSON.stringify(s))).book[personKey(fresh)]).name,fresh.name)
})
