import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {newWedding,startWedding,times,act,fed,advanceWedding} from '../src/lane-story.js'
import {newShift,options,use,target,finish,patience,dinner} from '../src/lane-serve.js'
import {lanterns,tablesFor} from '../src/lane-set.js'
registerHooks({load(url,context,next){return url.endsWith('.css')?{format:'module',source:'',shortCircuit:true}:next(url,context)}})
const {newFire,tickFire,feed,band}=await import('../src/lane-games.js')

const start=20800*1440+870
const wedding=()=>{const w=newWedding();startWedding(w,start,0);return w}
function cook(player){
  const f=newFire();let t=0
  for(let i=0;i<4e3&&f.phase!=='done';i++){
    if(f.phase!=='cook')f.phase='cook'
    if(i%6===0)player(f,t)
    tickFire(f,1/30);t+=1/30
  }
  return [f.score,t]
}
test('an attentive cook earns three stars, a careless one still finishes',()=>{
  const [score,time]=cook(f=>{if(f.heat<band(f)-.06)feed(f,1);if(f.heat>band(f)+.06)feed(f,-1)})
  assert.equal(score,3);assert.ok(time<45,String(time))
  const [idle,wait]=cook(()=>{})
  assert.ok(idle<=1);assert.ok(wait<=52,String(wait))
  const [frantic]=cook(f=>feed(f,1))
  assert.equal(frantic,0)
})
function serve(w,delay,late){
  const s=newShift(w,0,late);let t=0,steps=0,dark=0
  while(s.index<4&&steps++<40){
    t+=delay
    if(s.dark){
      dark++
      assert.equal(target(s),null)
      assert.equal(options(s,target({...s,dark:false})),null,'no plates in the dark')
      const i=s.lit.indexOf(false);use(s,options(s,lanterns[i]),t);continue
    }
    use(s,options(s,target(s)),t)
  }
  return {s,dark}
}
test('a shift crosses the power cut and always ends',()=>{
  const {s,dark}=serve(wedding(),8)
  assert.equal(s.served,8);assert.equal(dark,3)
  assert.equal(serve(wedding(),patience).s.served,4,'late plates count once')
})
test('plates only go to tables where guests are sitting',()=>{
  for(const guests of ['whole','part','late','waiting'])for(const late of [true,false]){
    const w={...wedding(),guests},s=newShift(w,0,late)
    assert.equal(s.order.length,4)
    assert.ok(s.order.every(i=>i<tablesFor(w,late)),guests+late)
  }
})
test('serving can rescue a late dinner, once',()=>{
  const w=wedding(),now=times(w).ceremony+20
  assert.equal(dinner(w,now),false)
  const {s}=serve(w,8)
  assert.ok(finish(w,s,now,2));assert.ok(fed(w));assert.equal(w.servedBy,4)
  assert.equal(finish(w,s,now,2),false);assert.equal(dinner(w,now),true)
  advanceWedding(w,times(w).end);assert.equal(w.ending,'mixed')
})
