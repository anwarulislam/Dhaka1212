import test from 'node:test'
import assert from 'node:assert/strict'
import {cast,spots,plan,locate,nextChange,walkway,knock} from '../src/lane-people.js'
import {ids,newWedding,startWedding,act,times,advanceWedding,forks,phase} from '../src/lane-story.js'
import {locations,partyPoints} from '../src/moholla-play.js'

const day=1440,D=20800,start=D*day+870
const worlds={
  ahead:()=>newWedding(),
  invited:()=>{const w=newWedding();startWedding(w,start);return w},
  press:()=>{const w=worlds.invited();act(w,'spot',start);act(w,'press',start+20,0,'paper');return w},
  whole:()=>{const w=worlds.invited(),t=times(w);forks(w).forEach(f=>act(w,'route',t.road,0,f.options.findIndex(o=>o.verdict==='good')));return w},
  flat:()=>{const w=worlds.whole();advanceWedding(w,times(w).end);act(w,'home',times(w).end+5);return w}
}
test('everyone can be found, or the phone says when, at every quarter hour',()=>{
  for(const [name,make] of Object.entries(worlds)){
    const w=make(),from=w.ending?times(w).end:start
    for(let now=from;now<from+5*day;now+=15){
      if(name!=='ahead')advanceWedding(w,now)
      for(const id of ids){
        const f=locate(id,now,w)
        assert.ok(spots[f.spot],id)
        assert.ok(f.line[0]&&f.line[1]&&!/undefined|NaN/.test(f.line.join()),id+' '+f.line)
        if(!f.here){
          assert.ok(f.back,name+' '+id+' never comes back')
          assert.ok(f.back.at-now<=16*60,name+' '+id+' away for '+(f.back.at-now)/60)
          const p=plan(id,f.back.at,w)
          assert.ok(!p.away&&!p.home,'the promised time is true')
        }
      }
    }
  }
})
test('no two people share a spot at the same moment',()=>{
  for(const [name,make] of Object.entries(worlds)){
    const w=make(),from=w.ending?times(w).end:start
    for(let now=from;now<from+4*day;now+=15){
      if(name!=='ahead')advanceWedding(w,now)
      const here=ids.map(id=>plan(id,now,w)).filter(p=>!p.home&&!p.away&&p.spot!=='ghat').map(p=>p.spot)
      assert.equal(new Set(here).size,here.length,name+' '+here)
    }
  }
})
test('a rush reprint keeps Hasib up all night and shut the next morning',()=>{
  const w=worlds.press(),o=w.date*day
  assert.equal(plan('hasib',o+3*60,w).spot,'press')
  advanceWedding(w,o+10*60)
  assert.ok(plan('hasib',o+11*60,w).asleep)
  assert.equal(plan('hasib',o+14*60,w).spot,'press')
  assert.equal(plan('hasib',o+day+10*60,w).spot,'press')
})
test('guests who are late change who stands where at the ceremony',()=>{
  const late=worlds.invited(),whole=worlds.whole(),t=times(late)
  advanceWedding(late,t.ceremony);advanceWedding(whole,t.ceremony)
  assert.equal(phase(late,t.ceremony),'evening')
  assert.equal(plan('ratul',t.ceremony+10,late).spot,'gate')
  assert.ok(plan('hannan',t.ceremony+10,late).away)
  assert.equal(plan('ratul',t.ceremony+10,whole).spot,'groom')
  assert.equal(plan('hannan',t.ceremony+95,late).spot,'arrived')
})
test('married life moves home with the couple',()=>{
  const w=worlds.flat(),t=(w.date+3)*day
  assert.equal(plan('jui',t+22*60,w).spot,'flat');assert.equal(plan('mita',t+22*60,w).spot,'door')
  assert.equal(plan('ratul',t+19*60,w).spot,'stall2')
})
test('a customer standing back from a counter can still talk across it',()=>{
  // The nearest comfortable place in front of each counter, clear of its body.
  for(const [name,front] of [['stall',[-3.1,7.7]],['press',[3.2,7.4]],['deg',[2.6,-2.6]],['sew',[-3.1,-1.2]]]){
    const {at,reach}=spots[name];assert.ok(Math.hypot(at[0]-front[0],at[1]-front[1])<reach,name)
  }
  assert.ok(Object.values(spots).every(s=>!s.reach||s.reach<5.5))
})
test('cast places never cover a Lane 12 counter',()=>{
  const counters=[[locations.tea,3.1],[locations.rice,3.1],[locations.land,2.38],[locations.garage,2.49]]
  for(const [name,s] of Object.entries(spots)){
    if(!s.at)continue
    for(const [[x,z],r] of counters)assert.ok(Math.hypot(s.at[0]-x,s.at[1]-z)>r+.55,name)
  }
  for(const [name,[x,z]] of Object.entries(knock))for(const [[a,b],r] of counters)assert.ok(Math.hypot(a-x,b-z)>r+1.2,name)
  assert.ok(partyPoints.length===3)
})
test('paths only use known places and stay in the yard',()=>{
  const names=Object.keys(spots).filter(n=>spots[n].at&&!spots[n].far)
  for(const a of names)for(const b of names)if(a!==b)for(const [x,z] of walkway(a,b))assert.ok(Math.abs(x)<18&&z>-10&&z<13.3,a+' '+b)
  assert.ok(Object.keys(cast).length===6&&nextChange('jui',start,newWedding()))
})
