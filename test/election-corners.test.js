import test from 'node:test'
import assert from 'node:assert/strict'
import {visitor} from './election-lab.js'
import {polls,atDesk} from '../src/election-places.js'
import {hold,resultOf} from '../src/election-cycle.js'
import {newLedger} from '../src/para-life.js'
import {resumeStories} from '../src/story-clock.js'
import {makeCalendar} from '../src/dhaka-calendar.js'
import {lawnPlan} from '../src/tsc-lawn.js'
import {bothSides,posters} from '../src/election-props.js'

// What an independent review found in the election: saves that are opened much
// later, a festival set by hand, a paper that travels, people in one door.
const D=86400000,{hypot,floor}=Math,quiet=console.warn
test.before(()=>{console.warn=()=>{}})
test.after(()=>{console.warn=quiet;hold(null)})
test.afterEach(()=>hold(null))
const base=floor(Date.UTC(2027,0,9)/D)
const voter=()=>visitor({festival:'Calendar',date:base*D,living:{v:1,base,votes:{role:'student',c0:'umeching'}}})

test('a save that is opened weeks later keeps its result and its cycle',()=>{
  const v=voter()
  v.until(v.plan.vote,1215).pass(1)
  const won=v.e.effect.id,day=v.g.ledger.living.enacted
  assert.equal(day.n,0);assert.equal(won,resultOf(0,'umeching').proposal)
  v.until(v.plan.vote+1,600).pass(1);assert.equal(v.e.effect.id,won)
  Object.assign(v.g.ledger,{lastDay:v.g.clock.ordinal,lastMinute:floor(v.g.clock.minute)})
  const saved=JSON.stringify(v.g.ledger)
  for(const gap of [0,3,7,14,40]){
    hold(null)
    const ledger=newLedger(JSON.parse(saved)),cal=makeCalendar((base+4+gap)*D)
    resumeStories(ledger,cal)
    const w=visitor({festival:'Calendar',date:(base+4+gap)*D,living:ledger.living})
    cal.restore(ledger)
    const now=cal.update({time:0,settings:{festival:'Calendar',weather:'Dynamic'}},0)
    w.until(now.ordinal,Math.max(871,now.minute)).pass(1)
    assert.equal(w.e.effect.id,won,gap+' days later the campus still has what it voted for')
    assert.deepEqual(w.g.posts,[],gap+' days later the old result is no news')
  }
})

test('changing the festival by hand does not undo a vote',()=>{
  const v=voter()
  v.until(v.plan.vote,1215).pass(1)
  const won=v.e.effect.id,saved=JSON.stringify(v.g.ledger.living.enacted),posts=v.g.posts.length
  for(const f of ['Eid','Calendar','Hartal','Calendar','Boishakh','Eid-ul-Adha','Ramadan','Book Fair','Cricket','Calendar']){
    v.g.settings.festival=f;v.g.clock=v.g.calendar.update(v.g,0);v.pass(1)
    assert.equal(v.e.effect.id,won,f);assert.equal(JSON.stringify(v.g.ledger.living.enacted),saved,f)
  }
  assert.equal(v.g.posts.length,posts,'and nobody hears the news again')
})

test('a ballot paper stays at the desk when its voter is suddenly far away or a cycle later',()=>{
  const p=polls.ducsu,d=atDesk(p),take=()=>{
    const v=visitor({festival:'None',living:{v:1,votes:{role:'student'}}})
    v.until(v.plan.vote,700).stand('ducsu',d.u,d.v).pass(2).press().pass(.5)
    assert.ok(v.e.ballot.paper,'a paper in the hand');return v
  }
  const v=take();v.g.pos.set(3000,0,-2000);v.pass(3)
  assert.equal(v.e.ballot.paper,null);assert.ok(!/booth|paper/i.test(v.e.help||''));assert.ok(v.g.said.some(s=>/left your paper/.test(s)))
  v.stand('ducsu',d.u,d.v).pass(2.5);assert.match(v.asked||'',/ballot/i,'and one can come back for it')
  const w=take(),old=w.e.ballot.paper.n
  w.until(w.plan.first+8,700);w.until(w.plan.vote,700).stand('ducsu',d.u,d.v).pass(2)
  assert.ok(w.plan.n!==old);assert.equal(w.e.ballot.paper,null,'no paper of the last election')
})

test('people come into the canteen one after another',()=>{
  const v=visitor({festival:'None',date:Date.UTC(2026,11,9)});v.until(v.plan.first-2,600)
  v.until(v.plan.first,565).stand('modhu',0,-2).pass(3)
  let close=0;const seen=new Set()
  while(v.g.clock.minute<720){
    v.pass(.25)
    const t=v.e.troupe('modhu'),l=[...t?.people?.values?.()||[]].filter(p=>p.path)
    for(const p of l)seen.add(p)
    for(let a=0;a<l.length;a++)for(let b=0;b<a;b++){const p=l[a].actor.position,q=l[b].actor.position;if(hypot(p.x-q.x,p.z-q.z)<.3)close+=.25}
  }
  assert.ok(seen.size>3,'people come in');assert.ok(close<2,'two walk in one place for '+close+' s')
})

test('no circle sits on the grass where the fair has its stalls',()=>{
  const noon={minute:1020,hour:17,rain:false,ordinal:20801}
  for(const quality of ['High','Performance']){
    assert.ok(lawnPlan(noon,quality).seated.elm)
    for(const fair of ['bookFair','boishakh']){const {seated}=lawnPlan({...noon,[fair]:true},quality);assert.ok(!seated.elm&&!seated.guitar)}
  }
})

test('a poster on a string can be read from both sides and swings as one sheet',()=>{
  for(const yaw of [0,.7,-2.4]){
    const g=posters(bothSides({u:3,y:2.6,v:-4,yaw,w:.36,h:.51,c:2,sway:.8,tilt:.02,off:.003}),null).geometry,{position:p,normal:n,sway:s}=g.attributes
    assert.equal(p.count,8)
    // The two faces look away from each other and stand a few millimetres apart.
    assert.ok(n.getX(0)*n.getX(4)+n.getZ(0)*n.getZ(4)<-.999)
    const across=(p.getX(0)-p.getX(5))*n.getX(0)+(p.getZ(0)-p.getZ(5))*n.getZ(0);assert.ok(across>.004&&across<.008,across+' m')
    // The wind moves along the normal, so both have to go the same way.
    for(const [a,b] of [[0,4],[2,6]])assert.ok(Math.abs(n.getX(a)*s.getX(a)-n.getX(b)*s.getX(b))<1e-6&&Math.abs(n.getZ(a)*s.getX(a)-n.getZ(b)*s.getX(b))<1e-6)
  }
})
