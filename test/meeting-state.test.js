import test from 'node:test'
import assert from 'node:assert/strict'
import {arrange,advanceMeeting,callOff,haveTea,proposal,readMeeting,waiting} from '../src/meeting-state.js'
import {newLedger} from '../src/para-life.js'
import {resumeStories,nowMinute} from '../src/story-clock.js'
import {makeCalendar} from '../src/dhaka-calendar.js'

const day=1440,D=20800
const book=()=>newLedger({book:{'2.40.1':{id:2,alias:3,bond:4},'5.41.-1':{id:5,alias:2,bond:0,offence:'hit'}}})
test('a friend always proposes a time you can still reach, in daylight or early evening',()=>{
  for(let now=D*day;now<(D+1)*day;now+=7){
    const {start,until}=proposal(now),h=start%day/60
    assert.ok(start-now>=60&&start-now<22*60,String(now%day))
    assert.ok(h>=9&&h<=19);assert.equal(until-start,180);assert.ok(until%day<=22*60+30)
  }
})
test('tea kept, cancelled and missed all leave the right trace',()=>{
  const s=book(),now=D*day+870
  assert.equal(arrange(s,'5.41.-1',now),null,'not while they are upset')
  assert.equal(arrange(s,'9.9.9',now),null)
  const m=arrange(s,'2.40.1',now,1)
  assert.equal(arrange(s,'2.40.1',now),null,'one at a time')
  assert.equal(haveTea(s,now),null,'too early')
  assert.ok(waiting(m,m.start+100))
  const p=haveTea(s,m.start+20)
  assert.equal(p.bond,6);assert.equal(p.teas,1);assert.equal(haveTea(s,m.start+30),null)
  assert.equal(advanceMeeting(s,m.until),null);assert.equal(s.meeting,null);assert.equal(p.bond,6)
  arrange(s,'2.40.1',now+day);assert.ok(callOff(s));assert.equal(p.bond,6);assert.equal(p.missed,false)
  const late=arrange(s,'2.40.1',now+2*day)
  assert.equal(advanceMeeting(s,late.until-1),null)
  assert.equal(advanceMeeting(s,late.until+9*day),p);assert.equal(p.missed,true);assert.equal(p.bond,5)
  arrange(s,'2.40.1',now+20*day);haveTea(s,s.meeting.start);assert.equal(p.missed,false)
})
test('a saved promise survives real days away and refuses nonsense',()=>{
  const s=book(),saved=Date.UTC(2026,11,20,6)
  const clock=makeCalendar(saved).update({time:0,settings:{weather:'Dynamic'}},0)
  const now=nowMinute(clock);s.lastDay=clock.ordinal;s.lastMinute=Math.floor(clock.minute)
  const m=arrange(s,'2.40.1',now),left=m.start-now
  const raw=JSON.parse(JSON.stringify(s)),next=newLedger(raw)
  assert.deepEqual(next.meeting,m)
  resumeStories(next,makeCalendar(saved+9*864e5))
  assert.equal(next.meeting.start-(next.lastDay*day+next.lastMinute),left)
  for(const bad of [null,5,'x',{},{key:'no',start:1,until:2,state:'set'},{...m,until:m.start},{...m,state:'x'},{...m,start:-4},{...m,until:m.start+9999},{...m,key:'__proto__'}])assert.equal(readMeeting(bad,s.book),null)
})
