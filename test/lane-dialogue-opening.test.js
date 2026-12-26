import test from 'node:test'
import assert from 'node:assert/strict'
import {talk} from '../src/lane-talk.js'
import {act,newPerson,newWedding,phase,startWedding,times} from '../src/lane-story.js'

const day=1440,start=20800*day+14*60+30
function scene(now=start){
  const w=newWedding(),person=newPerson()
  startWedding(w,start,0)
  return {w,now,day:Math.floor(now/day),t:times(w),state:phase(w,now),persona:0,
    card:()=>'data:card',person:()=>person,when:()=>'15:00',
    act:(action,value)=>act(w,action,now,0,value),pay:()=>false,remember(){},spend(){}}
}
const choices=node=>node.actions.map(([id])=>id)
const where={
  hannan:['১৫:০০ · ২০১ মি','15:00 · 201 m'],
  hasib:['এখন · ৬১ মি','Now · 61 m']
}

for(const id of ['hasib','mita'])for(const [time,now] of [['before',start],['on',start+day-330]]){
  test(id+' lets you inspect and reread the invitation '+time+' the wedding day',()=>{
    const c=scene(now)
    assert.ok(choices(talk(c,id)).includes('look'))
    const card=talk(c,id,'look')
    assert.equal(card.image.src,c.card())
    assert.deepEqual(choices(card),['praise','blank','date'])
    assert.doesNotMatch(card.line[1],/groom|missing/i)
    assert.deepEqual(choices(talk(c,id,'praise')),['look','leave'])
    assert.deepEqual(talk(c,id,'look'),card)
    const date=talk(c,id,'date')
    assert.deepEqual(choices(date),['praise','blank'])
    assert.equal(date.image.card,true)
    assert.equal(c.w.spotted,false)
    talk(c,id,'blank')
    assert.equal(c.w.spotted,true)
    assert.ok(!choices(talk(c,id)).includes('look'))
  })
}

test('Jui offers both ways to fix the cards with live bilingual hints, even on return',()=>{
  const c=scene(),calls=[]
  c.routeHint=id=>{calls.push(id);return where[id]}
  talk(c,'jui','look')
  assert.deepEqual(calls,[])
  const next=talk(c,'jui','blank')
  assert.deepEqual(choices(next),['pin:hannan','pin:hasib','leave'])
  assert.deepEqual(calls,['hannan','hasib'])
  for(const [action,bn,en] of next.actions.slice(0,2)){
    const [b,e]=where[action.slice(4)]
    assert.ok(bn.endsWith(b)&&en.endsWith(e))
    assert.ok(en.length<=52)
  }
  c.routeHint=()=>['এখন · ৫ মি','Now · 5 m']
  const again=talk(c,'jui')
  assert.deepEqual(choices(again),['pin:hannan','pin:hasib','help','leave'])
  for(const [,bn,en] of again.actions.slice(0,2))assert.ok(bn.endsWith('এখন · ৫ মি')&&en.endsWith('Now · 5 m'))
})

test('discovering the error with the printer or conductor enables help on the spot',()=>{
  const c=scene(start+35)
  c.routeHint=id=>{assert.equal(id,'hannan');return where[id]}
  assert.deepEqual(choices(talk(c,'hasib','blank')),['pin:hannan','confront','leave'])
  assert.ok(choices(talk(c,'hasib','confront')).includes('paper'))
  assert.deepEqual(choices(talk(c,'hasib','paper')),['favour','leave'])
  talk(c,'hasib','favour')
  assert.equal(c.w.cards,'press')

  const bus=scene(start+35)
  assert.deepEqual(choices(talk(bus,'hannan','blank')),['bundle','pin:hasib','leave'])
  assert.deepEqual(choices(talk(bus,'hannan','bundle')),['pin:ratul','leave'])
  assert.equal(bus.w.cards,'carry')
})

test('the missed bus leaves the printer option, with no expired pins after both deadlines',()=>{
  const {t}=scene()
  const c=scene(t.chase+1)
  c.routeHint=id=>{assert.equal(id,'hasib');return where[id]}
  assert.deepEqual(choices(talk(c,'mita','blank')),['pin:hasib','leave'])
  const late=scene(t.press+1)
  late.routeHint=()=>assert.fail('expired destination')
  assert.deepEqual(choices(talk(late,'jui','blank')),['leave'])
  const fallback=talk(scene(),'jui','blank')
  assert.match(fallback.actions[0][2],/15:00/)
  assert.doesNotMatch(fallback.actions.flat().join(' '),/undefined|null/)
})
