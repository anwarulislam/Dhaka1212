import test from 'node:test'
import assert from 'node:assert/strict'
import {talk,credit,clip,riddles} from '../src/lane-talk.js'
import {act,advanceWedding,dateFor,forks,ids,newWedding,newPerson,phase,startWedding,times} from '../src/lane-story.js'

const day=1440,D=20800,start=D*day+870
// The same contract src/lane.js offers, over plain data.
function context(w,now,persona,{people,money=5000,crew=true,house=true}={}){
  const cast=people||Object.fromEntries(ids.map(id=>[id,newPerson()])),log=[]
  const c={w,now,persona,day:Math.floor(now/day),state:phase(w,now),t:w.met?times(w):{},crew,log,
    first:true,today:dateFor(now)===Math.floor(now/day),
    get roadOpen(){return !!w.met&&w.guests==='waiting'&&now>=c.t.road&&now<c.t.roadEnd},
    person:id=>cast[id],card:()=>'data:card',when:()=>'15:00',
    act:(a,v)=>{log.push(a);return act(w,a,now,persona,v)},
    start(){startWedding(w,now,persona);c.state=phase(w,now);c.t=times(w)},
    remember(id,n){cast[id].helped|=1<<persona;cast[id].bond+=n},
    spend(){},reward(){},pay:n=>money>=n&&(money-=n,true),treat(id){cast[id].treat=c.day},connect(){},eat(){},mend(){},
    openCook(){},openRoad(){},beginServing(){},stay(){},sendStaff:()=>act(w,'staff',now,persona),roadNews:()=>['ক','a'],
    canHouse:house&&w.home==='roof',canPortrait:!!w.ending&&!w.portrait,settleIn:()=>act(w,'home',now,persona),portraitTime:()=>'tomorrow 15:30'}
  return c
}
const good=w=>forks(w).map(f=>f.options.findIndex(o=>o.verdict==='good'))
const scenes={
  ahead:[()=>newWedding(),()=>start],
  invited:[()=>{const w=newWedding();startWedding(w,start,0);return w},()=>start+20],
  spotted:[()=>{const w=scenes.invited[0]();act(w,'spot',start+5);return w},()=>start+40],
  carrying:[()=>{const w=scenes.spotted[0]();w.cards='carry';w.cardsBy=1;return w},()=>start+90],
  pressing:[()=>{const w=scenes.spotted[0]();act(w,'press',start+60,1,'paper');return w},()=>start+90],
  morning:[()=>scenes.spotted[0](),w=>times(w).fire+20],
  road:[()=>scenes.pressing[0](),w=>times(w).road+20],
  helped:[()=>{const w=scenes.pressing[0](),t=times(w);advanceWedding(w,t.fire);act(w,'cook',t.fire+5,1,3);good(w).forEach(n=>act(w,'route',t.road+5,2,n));return w},w=>times(w).ceremony+30],
  ignored:[()=>scenes.invited[0](),w=>times(w).ceremony+30]
}
for(const key of ['helped','ignored'])scenes['after '+key]=[()=>{const w=scenes[key][0]();advanceWedding(w,times(w).end);return w},w=>times(w).morning+90]
const copy=v=>JSON.parse(JSON.stringify(v))
test('all six people have a complete, bilingual conversation in every state for every hero',()=>{
  let seen=0
  for(const [name,[make,when]] of Object.entries(scenes))for(const persona of [0,1,2])for(const id of ids)for(const crew of [true,false]){
    const w=make(),people=Object.fromEntries(ids.map(k=>[k,newPerson()])),now=when(w)
    // Walk every reply three choices deep, each from its own copy.
    const walk=(state,folk,path)=>{
      const w2=copy(state),p2=copy(folk),c=context(w2,now,persona,{people:p2,crew,money:crew?5000:0})
      const next=talk(c,id,path.at(-1)),where=[name,id,persona,...path].join(' > ')
      assert.ok(next,where)
      if(next.close)return
      seen++
      assert.ok(next.line?.length===2&&next.line.every(s=>typeof s==='string'&&s.length>3),where)
      assert.ok(/[\u0980-\u09ff]/.test(next.line[0]),where+' Bangla')
      assert.ok(!/undefined|null|NaN|\$\{/.test(next.line.join('|')),where+': '+next.line)
      assert.ok(next.actions.length&&next.actions.length<=6,where)
      assert.equal(new Set(next.actions.map(a=>a[0])).size,next.actions.length,where+' repeats a choice')
      for(const [action,bn,en] of next.actions){
        assert.ok(bn&&en&&en.length<=52,where+' > '+en)
        if(path.length<3&&action!=='leave'&&!/^(pin|call):/.test(action))walk(w2,p2,[...path,action])
      }
      assert.equal(next.actions.at(-1)[0]==='leave'||next.actions.some(a=>a[0]==='leave')||next.actions.every(a=>a[0]!=='leave'),true)
    }
    walk(w,people,[undefined])
  }
  assert.ok(seen>900,String(seen))
})
test('nobody announces the missing name before the player spots it',()=>{
  const [make,when]=scenes.ahead,w=make(),c=context(w,when(w),0)
  assert.match(talk(c,'jui').line[1],/married/)
  const card=talk(c,'jui','look')
  assert.ok(w.met&&!w.spotted)
  assert.doesNotMatch(card.line[1],/missing|name/i)
  assert.ok(card.actions.some(a=>a[0]==='blank'))
  talk(c,'jui','praise');assert.equal(w.spotted,false)
  talk(c,'jui','blank');assert.equal(w.spotted,true)
})
test('a recorded voice is only ever paired with its exact line',()=>{
  for(const id of ids)for(const i of [0,1]){
    const {line,voice}=clip(id,i)
    assert.deepEqual(voice,[id,i]);assert.ok(line[0]&&line[1])
  }
})
test('the people thank the hero who did it, by name when it was someone else',()=>{
  assert.equal(credit(1,0).en,'you');assert.equal(credit(1,1).en,'Rafi')
  assert.equal(credit(7,1).en,'you, Rafi and Babu');assert.equal(credit(2,1).cap,'You')
  const [make,when]=scenes['after helped'],w=make()
  assert.match(talk(context(copy(w),when(w),1),'munir').line[1],/You/)
  assert.match(talk(context(copy(w),when(w),0),'munir').line[1],/Nila/)
  assert.match(talk(context(copy(w),when(w),0),'hannan').line[1],/Babu/)
})
test('helped and ignored weddings leave six different memories each',()=>{
  for(const id of ids){
    const lines=['after helped','after ignored'].map(k=>{const w=scenes[k][0]();return talk(context(w,scenes[k][1](w),0),id).line[1]})
    assert.notEqual(lines[0],lines[1],id)
  }
})
test('Ratul’s sums have one right answer',()=>{
  const right=['8','৳30','55','8','Not quite','9']
  riddles.forEach(([q,options,i],n)=>{assert.equal(options[i],right[n]);assert.equal(options.length,3)})
})
