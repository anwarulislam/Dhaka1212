import test from 'node:test'
import assert from 'node:assert/strict'
import {readLane,shiftLane,startWedding,advanceWedding,act,times,phase,forks,knows,nextWindow,score,headcount,dateFor,chaseEnd,ids,newWedding} from '../src/lane-story.js'

const day=1440,D=20800,start=D*day+870
const fresh=(met=start,persona=0)=>{const lane=readLane();startWedding(lane.wedding,met,persona);return lane}
const copy=lane=>readLane(JSON.parse(JSON.stringify(lane)))
const best=(w,now,persona=0)=>forks(w).forEach(f=>assert.ok(act(w,'route',now,persona,f.options.findIndex(o=>o.verdict==='good'))))

test('nothing happens until the player meets the couple',()=>{
  const {wedding}=readLane()
  assert.deepEqual(advanceWedding(wedding,start+9*day),[])
  assert.equal(phase(wedding,start),'ahead')
  assert.equal(act(wedding,'spot',start),false)
  assert.equal(nextWindow(wedding,start),null)
})
test('ignoring the invitation still gives a complete wedding',()=>{
  const {wedding:w}=fresh(),t=times(w)
  assert.equal(w.date,D+1)
  assert.deepEqual(advanceWedding(w,t.end),['late','ending'])
  assert.equal(w.ending,'bare');assert.equal(w.home,'roof');assert.equal(w.cards,'blank')
  assert.deepEqual(advanceWedding(w,t.end+9*day),[])
})
test('three kept promises give the full wedding and remember each helper',()=>{
  const {wedding:w}=fresh(),t=times(w)
  assert.ok(act(w,'spot',start+5));assert.ok(act(w,'bundle',start+60));assert.ok(act(w,'ink',start+90,1))
  assert.ok(act(w,'cook',t.fire+10,2,3));best(w,t.road+5,0)
  assert.equal(w.guests,'whole');assert.equal(score(w),3)
  advanceWedding(w,t.end)
  assert.equal(w.ending,'full')
  assert.deepEqual([w.cardsBy,w.foodBy,w.guestsBy],[2,4,1])
})
test('a reprint takes the night, and one helped job is a mixed wedding',()=>{
  const {wedding:w}=fresh(),t=times(w)
  act(w,'spot',start)
  assert.equal(act(w,'press',start+30,1,'bribe'),false)
  assert.ok(act(w,'press',start+30,1,'favour'))
  assert.equal(act(w,'bundle',start+40),false)
  assert.deepEqual(advanceWedding(w,w.print-1),[])
  assert.deepEqual(advanceWedding(w,w.print),['printed'])
  advanceWedding(w,t.end)
  assert.equal(w.ending,'mixed')
})
test('windows close and nothing can be claimed twice',()=>{
  const {wedding:w}=fresh(),t=times(w)
  act(w,'spot',start)
  assert.equal(act(w,'bundle',t.chase+1),false)
  assert.equal(act(w,'press',t.press+1,0,'paper'),false)
  assert.equal(act(w,'cook',t.fire-1,0,2),false)
  assert.ok(act(w,'staff',t.fire,0));assert.equal(act(w,'cook',t.fire+5,0,2),false)
  assert.equal(act(w,'route',t.road-1,0,0),false)
  assert.equal(act(w,'route',t.roadEnd,0,0),false)
  assert.equal(act(w,'serve',t.ceremony-40,0,5),false)
  assert.ok(act(w,'serve',t.ceremony+5,0,5));assert.equal(act(w,'serve',t.ceremony+6,0,8),false)
  advanceWedding(w,t.end)
  for(const a of ['spot','bundle','ink','cook','staff','serve','bless','attend'])assert.equal(act(w,a,t.end+1,0,2),false,a)
})
test('whatever minute the invitation comes, the chase and every window are reachable',()=>{
  for(let m=0;m<day;m+=5){
    const {wedding:w}=fresh(D*day+m),t=times(w)
    assert.ok(t.chase>=w.met+75,'chase '+m+' '+(t.chase-w.met))
    assert.ok(t.ceremony-w.met>=15*60&&t.ceremony-w.met<=39*60,String(m))
    assert.ok(t.fire>w.met&&t.road>w.met)
    for(let now=w.met;now<t.end;){
      const n=nextWindow(w,now)
      assert.ok(n.at>now);now=n.at
    }
  }
  assert.equal(dateFor(D*day+120),D)
})
test('reloading at every quarter hour gives the same story as playing through',()=>{
  const run=reload=>{
    let lane=fresh(),w=lane.wedding
    const t=times(w),plan=[[start+15,'spot'],[start+30,'press','paper'],[t.fire+15,'cook',2],[t.road+15,'route',0],[t.road+30,'route',1],[t.road+45,'route',1],[t.ceremony+15,'serve',7],[t.end+15,'told','jui'],[t.end+30,'home']]
    for(let now=start;now<t.end+day;now+=15){
      if(reload){lane=copy(lane);w=lane.wedding}
      advanceWedding(w,now)
      for(const [when,a,v] of plan)if(when===now)assert.ok(act(w,a,now,1,v),a)
    }
    return w
  }
  assert.deepEqual(run(true),run(false))
})
test('real days away move the whole promise together',()=>{
  for(const [when,days] of [[start+60,1],[start+60,40],[start+1500,3],[start+3000,-200]]){
    const lane=fresh(),w=lane.wedding
    act(w,'spot',start);act(w,'press',start,0,'paper');advanceWedding(w,when)
    const before=nextWindow(w,when),state=phase(w,when)
    shiftLane(lane,days)
    const after=copy(lane).wedding
    assert.equal(phase(after,when+days*day),state)
    assert.equal(nextWindow(after,when+days*day)?.at-days*day,before?.at??NaN)
  }
})
test('a later real date keeps Hannan’s route, clues and delay through a mid-trip reload',()=>{
  for(const when of [start,start+day])for(const legacy of [false,true]){
    const lane=fresh(when),w=lane.wedding,plan=forks(w)
    const choices=plan.map(f=>f.options.findIndex(o=>o.verdict==='good'))
    assert.ok(act(w,'fact',when,0,1))
    assert.ok(act(w,'route',times(w).road,0,choices[0]))
    if(legacy)delete w.routePlan
    const loaded=copy(lane)
    shiftLane(loaded,1)
    const resumed=copy(loaded).wedding
    assert.equal(resumed.date,w.date+1)
    assert.deepEqual(forks(resumed),plan)
    assert.equal(resumed.delay,5)
    assert.equal(knows(resumed,1,0).by,'hasib')
    for(const choice of choices.slice(1))assert.ok(act(resumed,'route',times(resumed).road,0,choice))
    assert.equal(resumed.delay,15)
    assert.equal(resumed.guests,'whole')
  }
})
test('route facts: each fork has one right road, one free clue per protagonist',()=>{
  for(const date of [D,D+1,D+2,D+3]){
    const w={...newWedding(),met:1,date}
    const f=forks(w)
    f.forEach(x=>assert.deepEqual(x.options.map(o=>o.verdict).sort(),['bad','good','slow']))
    for(const hero of [0,1,2])assert.equal([0,1,2].filter(i=>knows(w,i,hero)).length,1)
    assert.equal(knows(w,0,0,[{area:'Mirpur',bond:2}]).by,'friend')
    assert.equal(knows(w,0,0,[{area:'Mirpur',bond:1}]),null)
    w.facts=1;assert.equal(knows(w,0,0).by,'ratul')
  }
})
test('everything the lane remembers survives a save, for every protagonist',()=>{
  for(const persona of [0,1,2]){
    const lane=fresh(start,persona),w=lane.wedding,t=times(w)
    act(w,'spot',start,persona);act(w,'cook',t.fire,persona,3);best(w,t.road,persona)
    assert.equal(act(w,'serve',t.ceremony+20,persona,8),true)
    assert.equal(act(w,'attend',t.ceremony+20,persona),true)
    assert.equal(act(w,'bless',t.ceremony+40,persona),true)
    assert.ok(w.seen>7,'came to the ceremony')
    assert.deepEqual(copy(lane),lane)
    advanceWedding(w,t.end);act(w,'told',t.end+700,persona,'jui');act(w,'portrait',t.end+700,persona)
    assert.deepEqual(copy(lane),lane)
  }
})
test('damaged saves load as a playable story',()=>{
  for(const raw of [null,7,{wedding:4,people:[]},{wedding:{met:start,date:9,cards:'gold',guests:{},route:'x',ending:'?',served:-3},people:{jui:{bond:99,met:900}}},
    {wedding:{met:start,date:D+1,cards:'press',print:-4,food:'cooked',cook:44,ending:'full',portrait:'taken'}}]){
    const lane=readLane(raw),w=lane.wedding
    assert.deepEqual(Object.keys(lane.people),ids)
    assert.ok(lane.people.jui.bond<=9)
    advanceWedding(w,start+5*day)
    if(w.met){assert.ok(['full','mixed','bare'].includes(w.ending));assert.ok(Math.abs(w.date-D)<4)}
    assert.deepEqual(copy(lane),readLane(copy(lane)))
  }
})
test('guest numbers follow the journey',()=>{
  const n=guests=>[headcount({guests}),headcount({guests},true)]
  assert.deepEqual(n('whole'),[36,36]);assert.ok(n('part')[0]<n('part')[1]);assert.ok(n('late')[0]<n('part')[0])
  assert.ok(chaseEnd({met:start,date:D+1})>start)
})
