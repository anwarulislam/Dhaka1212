import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Scene,Vector3} from 'three'
import {readCity} from '../src/city.js'
import {sitesFor} from '../src/landmarks.js'
import {compileSite} from '../src/landmark-kit.js'
import {nextOpening} from '../src/dhaka-calendar.js'
import {createParaEvents,happeningFor,gatherings,eventSet,strikeSegment} from '../src/para-events.js'

const city=readCity(JSON.parse(readFileSync('public/dhaka/streets.json')))
const byId=new Map(sitesFor(city).map(a=>[a.id,a]))
const clock={ordinal:20123,hour:13,minute:780}
const dates={
  iftar:{ramadan:true},sehri:{ramadan:true,hour:3},eid:{eid:true},
  adha:{eid:true,adha:true},boishakh:{boishakh:true},books:{bookFair:true},
  hartal:{hartal:true},victory:{victory:true},rain:{rain:true},
  outage:{blackout:true},winter:{season:'Winter'}
}

test('Seasonal sets leave the visitor, guide, crowd and three activity markers on accessible ground',()=>{
  for(const [id,event] of Object.entries(gatherings)){
    assert.equal(happeningFor({...clock,...dates[id]}),id)
    const a=byId.get(event.site),base=compileSite(a,false),layer=compileSite(eventSet(a,id),false)
    const points=[a.spawn,a.meet,...layer.people.map(p=>[p.x,p.z]),...event.points.map(([x,z])=>[x,z+1.56])]
    for(const p of points)for(const plan of [base,layer])
      assert.equal(plan.blocks.height(...p),0,id+' blocked at '+p)
  }
  assert.equal(happeningFor({...clock,season:'Summer'}),undefined)
})

test('A hartal leaves essentials, primary counters and some branches available',()=>{
  const strike={hour:10,minute:600,hartal:true}
  for(const kind of ['hospital','pharmacy','tea','hotel','bakery'])
    assert.equal(nextOpening({kind},strike),null)
  for(const kind of ['books','gym','tech','garage','tailor']){
    assert.equal(nextOpening({kind,primary:true},strike),null)
    const hours=[0,1,2].map(district=>nextOpening({kind,district},strike))
    assert.ok(hours.includes(15)&&hours.includes(null))
    assert.equal(nextOpening({kind,district:0},{...strike,hour:16,minute:960}),null)
  }
})

test('The temporary Green Road diversion leaves a connected alternate path',()=>{
  const blocked=strikeSegment(city,byId.get('farmgate-bridge'))
  assert.equal(blocked.name,'Green Road')
  const visited=new Set([blocked.start])
  for(const node of visited){
    for(const e of node.links){
      if(e!==blocked)visited.add(node===e.start?e.end:e.start)
    }
    if(visited.has(blocked.end))break
  }
  assert.ok(visited.has(blocked.end))
})

function game(mode){
  const scene=new Scene(),site=byId.get(gatherings[mode].site)
  const g={landmarks:{byId},city,clock:{...clock,...dates[mode]},pos:new Vector3(site.entry.x,0,site.entry.z),
    type:'foot',time:0,cash:500,rep:4,health:73,ledger:{events:{}},alert(){}}
  const events=createParaEvents(g,scene)
  const stand=()=>{
    const target=events.target
    g.pos.set(target.x,0,target.z)
    events.update(0)
  }
  return {g,events,stand,site,scene}
}

test('All outdoor events stream, progress and reward once per calendar day',t=>{
  // Canvas text drawing is irrelevant for testing the actual geometry,
  // user prompts, collisions and ownership of the underlying WebGL objects.
  const original=globalThis.document
  const context=new Proxy({},{get:()=>()=>{}})
  globalThis.document={createElement:()=>({getContext:()=>context})}
  t.after(()=>{if(original)globalThis.document=original;else delete globalThis.document})
  for(const id of Object.keys(gatherings)){
    const {g,events,stand,site,scene}=game(id)
    events.update(0)
    assert.equal(scene.children.length,1)
    assert.ok(site.gathering)
    if(id==='hartal')assert.ok(city.strikeBlocked(strikeSegment(city,site)))
    for(let i=0;i<3;i++){
      stand()
      assert.ok(events.prompt(),id+' stage '+i)
      events.interact()
      if(id==='winter'&&i===2){
        events.update(2.4)
        assert.match(events.prompt()[1],/Serve/)
        events.interact()
        for(let hit=0;hit<3;hit++){
          events.update(1.75)
          assert.match(events.prompt()[1],/Return/)
          events.interact()
        }
      }
    }
    assert.equal(g.cash,500+gatherings[id].pay)
    assert.equal(g.rep,18)
    events.reset()
    assert.equal(scene.children.length,0)
    assert.ok(!site.gathering)
    assert.ok(!city.strikeBlocked)
    events.update(0)
    assert.equal(events.target,undefined)
    events.interact()
    assert.equal(g.rep,18)
    g.clock.ordinal++
    events.update(0)
    assert.ok(events.target)
    g.landmarks.remote=true
    events.update(0)
    assert.equal(scene.children.length,0)
    assert.ok(!city.strikeBlocked)
    events.reset()
  }
})
