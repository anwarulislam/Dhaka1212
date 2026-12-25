import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {newLedger} from '../src/para-life.js'
import {createSleeve} from '../src/sleeve.js'
import {readSleeve,speech,nextStep,progress} from '../src/sleeve-story.js'
import {cues} from '../src/people-lines.js'
import {createCityLife,activities,completed} from '../src/city-life-guide.js'
import {restoreWorld,autosaveWorld} from '../src/world-saves.js'

function airport(){
  const outfits=[],alerts=[],scene=new Scene()
  const terminal={world:([x,z])=>({x,z}),contains:()=>true,yaw:0}
  const g={clock:{ordinal:81,minute:1390,hour:23},pos:{x:0,y:0,z:45.3},time:10,
    landmarks:{byId:new Map([['terminal-3',terminal]])},ledger:newLedger(),
    fitting:{grantEmbroidery:p=>outfits.push([g.persona,p])},saveWallet(){},alert:v=>alerts.push(v),
    rep:0,post(){},cash:150,persona:0}
  const story=g.sleeve=createSleeve(g,scene)
  const load=()=>g.ledger=newLedger(structuredClone(g.ledger))
  return {g,story,load,outfits,alerts}
}
for(const [stitch,x,gate] of [['blue',21,'Taxi'],['red',-21,'Bus']]){
  test(stitch+' sleeve survives a promise, a save and a switch, then awards the current hero once',()=>{
    const {g,story:s,load,outfits}=airport()
    s.openMarket(0,false);s.promise(0);load()
    assert.ok(s.state.promise)
    s.marketLine('book')
    assert.equal(s.state.promise,false)
    s.marketLine(stitch);load()
    assert.equal(s.state.pattern,stitch)
    s.update(0)
    assert.equal(s.near().userData.local.role,'aunt')
    s.dialogue('aunt');s.dialogue('aunt','seek')
    assert.match(s.marker()[1],/Ask Joy/)
    s.dialogue('trolley')
    assert.match(s.marker()[1],new RegExp(gate))
    assert.equal(s.marker()[0].x,x)
    load();g.pos.x=x;g.persona=1;s.update(.1)
    assert.equal(s.near().userData.local.role,'stitch')
    assert.equal(s.near().userData.embroidery,stitch)
    s.dialogue('stitch');s.dialogue('stitch','recognise')
    assert.equal(s.state.stage,'found')
    g.pos.x=0;s.update(.2)
    assert.ok(s.returning)
    s.dialogue('aunt','reunite')
    assert.equal(g.rep,0)
    for(let i=0;i<120;i++){g.time+=.1;s.update(.1)}
    assert.equal(s.pair.side,Math.sign(x))
    s.dialogue('aunt','reunite');s.dialogue('aunt','reunite')
    assert.equal(g.rep,50)
    assert.equal(g.ledger.press.length,1)
    load()
    assert.equal(s.state.stage,'reunited')
    assert.deepEqual(outfits,[[1,stitch]])
    assert.equal(s.state.wearers,2)
    g.persona=2;s.marketLine('wear')
    assert.equal(s.state.wearers,6)
    assert.deepEqual(outfits[1],[2,stitch])
    assert.equal(g.cash,150)
  })
}

test('family photograph is a playable alternate start and a later choice replaces it',()=>{
  const {story:s,load}=airport()
  s.dialogue('aunt','seek')
  assert.equal(s.state.stage,'book')
  s.dialogue('aunt');s.dialogue('aunt','photo');load()
  assert.match(s.print(),/rupa-portrait/)
  const copy=readSleeve(s.state)
  assert.ok(progress(copy,'seek',{ordinal:1,minute:100}))
  assert.equal(copy.pattern,'blue')
  s.marketLine('book');s.marketLine('red')
  assert.equal(s.state.photo,false)
  assert.equal(s.state.pattern,'red')
  assert.match(nextStep(s.state),/Red vine/)
})

test('Babu can extend a search across midnight once, then missed reunions get a paid fitting',()=>{
  const {story:s,g,load,outfits,alerts}=airport()
  s.dialogue('aunt');s.dialogue('aunt','photo');s.dialogue('aunt','seek')
  const deadline=s.state.deadline
  s.dialogue('pickup','wait')
  assert.equal(s.state.deadline,deadline)
  g.persona=2
  s.dialogue('pickup','wait');load();s.dialogue('pickup','wait')
  assert.equal(s.state.deadline,deadline+45)
  g.clock.ordinal++;g.clock.minute=84;s.update(0)
  assert.equal(s.state.stage,'search')
  g.clock.minute=85;s.update(.1);s.update(.1);load()
  assert.equal(s.state.stage,'missed')
  assert.equal(alerts.length,1)
  assert.deepEqual(s.openMarket(0,false).voice,['stitch',5])
  assert.deepEqual(s.marketLine('price').voice,['stitch',6])
  g.cash=79;s.marketLine('fit')
  assert.equal(s.state.stage,'missed')
  g.cash=210;s.marketLine('fit');load();s.marketLine('fit')
  assert.deepEqual(outfits,[[2,'blue']])
  assert.equal(g.cash,130)
  assert.equal(g.rep,0)
  assert.equal(s.state.stage,'paid')
})
test('declining before a choice keeps Runa’s clue and no promise of a free reward',()=>{
  const {story:s}=airport()
  s.dialogue('aunt')
  assert.ok(s.dialogue('aunt','miss').close)
  assert.equal(s.state.stage,'missed')
  assert.ok(s.state.photo)
  assert.equal(s.state.wearers,0)
  assert.equal(readSleeve({stage:'paid',pattern:'other'}).stage,'book')
})
test('leaving Runa unanswered after choosing a pattern changes the return to New Market',()=>{
  const {story:s,g,load}=airport()
  s.marketLine('book');s.marketLine('red')
  s.dialogue('aunt');load()
  g.clock.ordinal++;g.clock.minute=40;s.update(0)
  assert.equal(s.state.stage,'missed')
  assert.deepEqual(s.openMarket(0,false).voice,['stitch',5])
})
test('the guide credits furnished apartments through both shops and requires staff and a first sale',()=>{
  const {g,story:s}=airport()
  g.outings={portfolio:{homes:['chawk'],furniture:['chawk'],wins:{}}}
  g.ledger.units.dispatch={stock:12,sold:1,staff:0}
  assert.ok(completed(g).has('flat'))
  assert.ok(!completed(g).has('dispatch'))
  g.outings.portfolio.furniture=[]
  g.ledger.moholla.furniture.chawk=1
  g.ledger.units.dispatch.staff=1
  assert.ok(completed(g).has('flat')&&completed(g).has('dispatch'))
  s.marketLine('book');s.marketLine('blue')
  const guide=createCityLife(g,{note:String,sub:String,row:(id,name)=>id+' '+name})
  assert.match(guide.content(),/sleeve:airport The embroidery collection/)
})
test('each story line maps to its own time range on the matching voice reel',()=>{
  let count=0
  for(const [role,lines] of Object.entries(speech)){
    assert.equal(lines.length,cues[role].length)
    let end=0
    for(const [start,duration] of cues[role]){
      assert.ok(start>=end&&duration>0)
      end=start+duration;count++
    }
  }
  assert.equal(count,29)
})
test('activity ids stay unique and seasonal orders have a daily ceiling across restores',()=>{
  const {g,load}=airport()
  assert.equal(new Set(activities.map(([id])=>id)).size,24)
  g.ledger.units.dispatch={stock:39,sold:8}
  g.cash=1000
  const {boxes}=createCityLife(g,{})
  for(let i=0;i<7;i++)boxes('pack')
  assert.equal(g.cash,610)
  assert.equal(boxes('sell'),'No order available')
  g.clock.eid=true
  for(let i=0;i<6;i++)boxes('sell')
  load();boxes('pack')
  assert.equal(boxes('sell'),'No order available')
  assert.equal(g.ledger.units.dispatch.sold,8)
  g.clock.ordinal++;boxes('sell')
  assert.equal(g.cash,1280)
  assert.deepEqual(g.ledger.completed,['eid'])
})
test('slot restores preserve legacy wardrobe and roll back failures writing the last item',()=>{
  const keys=['dhaka-free-wallet-v1','dhaka-outings-v1','dhaka-tailoring-v1','dhaka-biponi-1']
  const db=new Map(keys.map(k=>[k,'original']))
  const store={getItem:k=>db.get(k)??null,removeItem:k=>db.delete(k),
    setItem(k,v){if(v==='fail')throw Error('quota');db.set(k,v)}}
  const legacy={wallet:'wallet',life:'life'}
  restoreWorld(legacy,store)
  const expected=['wallet','life','original','original']
  assert.deepEqual([...db.values()],expected)
  assert.throws(()=>restoreWorld({wallet:'other',life:'world',tailoring:'blue',market:'fail'},store),/quota/)
  assert.deepEqual([...db.values()],expected)
  restoreWorld({...legacy,tailoring:'red',market:null},store)
  assert.equal(db.get(keys[2]),'red')
  assert.equal(db.has(keys[3]),false)
})
test('autosave never leaves an unpaid item or a lost purchase when the bag exceeds quota',()=>{
  const db=new Map(),writes=[]
  let full=false
  const store={getItem:k=>db.get(k)??null,removeItem:k=>db.delete(k),setItem(k,v){
    writes.push(k)
    if(full&&k==='dhaka-outings-v1')throw Error('quota')
    db.set(k,v)
  }}
  const g={cash:500,outings:{portfolio:{bag:{}}},fitting:{serialize:()=>'[]'}}
  autosaveWorld(g,store)
  const before=new Map(db)
  writes.length=0
  autosaveWorld(g,store)
  assert.equal(writes.length,0)
  full=true;g.cash=475;g.outings.portfolio.bag.mango=1
  assert.throws(()=>autosaveWorld(g,store),/quota/)
  assert.equal(writes[0],'dhaka-free-wallet-v1')
  assert.deepEqual(db,before)
  full=false;autosaveWorld(g,store)
  assert.equal(JSON.parse(db.get('dhaka-free-wallet-v1')).cash,475)
  assert.equal(JSON.parse(db.get('dhaka-outings-v1')).bag.mango,1)
})
