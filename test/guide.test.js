import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {readCity} from '../src/city.js'
import {makeCalendar} from '../src/dhaka-calendar.js'
import {sitesFor} from '../src/landmarks.js'
import {compileSite} from '../src/landmark-kit.js'
import {createRoofHop} from '../src/roof-hop.js'
import {places,guidePoint,offer,debit,useItem,capacity,snackOffer,shareSnack} from '../src/neighbourhood.js'
import {readLife,price,produce} from '../src/city-errands.js'
import {stepDeck} from '../src/ghat-craft.js'
import {routeCue,rivalETA,checkPassengers} from '../src/transit-compete.js'

const city=readCity(JSON.parse(readFileSync('public/dhaka/streets.json')))
const sites=new Map(sitesFor(city).map(s=>[s.id,s]))
test('each of the 15 city guide stops is on its indicated walkable floor',()=>{
  assert.equal(places.length,15)
  for(const a of places){
    const p=guidePoint(a,sites),site=sites.get(a.site)
    const {blocks}=compileSite(site,false)
    assert.equal(blocks.height(...site.local(p.x,p.z),p.y),p.y,a.title)
  }
})
test('Boishakh runs on the 14th of April, with a user override outside the date',()=>{
  const g={time:0,settings:{weather:'Dynamic'}}
  const c=makeCalendar(Date.UTC(2026,3,14,1))
  const first=c.update(g,0)
  assert.ok(first.boishakh)
  g.time=2880
  assert.equal(c.update(g,0).boishakh,false)
  g.settings.festival='Boishakh'
  assert.ok(c.update(g,0).boishakh)
  const cot=produce[0]
  assert.ok(price(cot,'chawk',60,0,'Boishakh')>price(cot,'chawk',60,0))
})
test('shops sell out independently, persist the ledger, and replenish tomorrow',()=>{
  const g={time:0,settings:{}},c=makeCalendar(),clock=c.update(g,0)
  const state=readLife(null),quote=(shop,t=clock)=>offer(t,state.stock,shop,'kebab')
  const other=quote('dining').left
  const n=quote('food').left
  assert.ok(n>0)
  for(let i=0;i<n;i++)debit(state,clock,'food','kebab')
  const saved=readLife(JSON.stringify(state))
  assert.equal(offer(clock,saved.stock,'food','kebab').left,0)
  assert.equal(quote('dining').left,other)
  g.time=2880
  assert.ok(quote('food',c.update(g,0)).left>0)
})
test('a masala sachet and one snack are consumed together, without negative quantities',()=>{
  const g={time:30,health:20},bag={masala:1,fuchka:1}
  assert.equal(capacity(bag),2)
  useItem(g,bag,'fuchka')
  assert.equal(capacity(bag),0)
  assert.equal(g.health,75)
  assert.equal(g.energyUntil,90)
  assert.equal(useItem(g,bag,'fuchka'),false)
})
test('a full bag of spices can be shared and individual neighbours remember after reload',()=>{
  const s=readLife(JSON.stringify({bag:{masala:8}}))
  const vendor={key:'chawk/host',name:'Kamal',role:'seller',seed:1}
  const guest={...vendor,key:'chawk/guest',role:'visitor'}
  assert.equal(snackOffer(s,vendor,400).item,'masala')
  assert.equal(shareSnack(s,vendor,400,'masala'),'favourite')
  const next=readLife(JSON.stringify(s))
  assert.equal(shareSnack(next,vendor,400,'masala'),undefined)
  assert.equal(capacity(next.bag),7)
  assert.match(snackOffer(next,vendor,401).description,/Last shared · Chaat masala/)
  assert.equal(shareSnack(next,guest,400,'masala'),'shared')
  assert.equal(shareSnack(next,vendor,401,'masala'),'favourite')
  assert.equal(capacity(next.bag),5)
})
test('locals never take medicine or fabric and prefer their favourite food',()=>{
  const s=readLife(null),p={key:'tsc/host',name:'Sakib',role:'student',seed:0}
  s.bag={indigo:1,bandage:1}
  assert.equal(shareSnack(s,p,1,'bandage'),undefined)
  assert.equal(snackOffer(s,p,1).item,undefined)
  s.bag.tea=1;s.bag.fuchka=1
  assert.equal(snackOffer(s,p,1).item,'fuchka')
  assert.equal(shareSnack(s,p,1,'fuchka'),'favourite')
  assert.deepEqual(s.bag,{indigo:1,bandage:1,tea:1,fuchka:0})
})
test('the passenger gives left and right calls only for approaching bends',()=>{
  const from={x:0,z:0},corner={x:0,z:-15}
  assert.equal(routeCue([from,corner,{x:-10,z:-15}],from).cue,5)
  assert.equal(routeCue([from,corner,{x:10,z:-15}],from).cue,6)
  assert.equal(routeCue([from,corner,{x:1,z:-38}],from),undefined)
  assert.equal(routeCue([from,corner,{x:8,z:-15}],from,10),undefined)
})
test('the competing bus claims at most one fare per stop',()=>{
  const stop={metres:45,x:0,z:0},job={type:'bus',index:0,stops:[stop],state:'pickup',group:2}
  job.rivalAt=rivalETA(job)
  const g={pos:{x:70,z:0},time:2,traffic:{drivers:[]},alert(){},playLine(){}}
  checkPassengers(g,job,stop)
  assert.equal(job.group,2)
  g.time=40;checkPassengers(g,job,stop);checkPassengers(g,job,stop)
  assert.equal(job.group,1)
})
test('launch passengers walk inside the railings and retain separate positions on each deck',()=>{
  const p={view:1}
  for(let i=0;i<360;i++)stepDeck(p,new Set(['KeyW']),1/60)
  assert.equal(p.aisle.z,-2.7)
  p.view=2
  for(let i=0;i<360;i++)stepDeck(p,new Set(['KeyS']),1/60)
  assert.equal(p.roof.z,5.74)
  assert.equal(p.aisle.z,-2.7)
})
test('a short leap requires a clear sweep and a reachable landing',()=>{
  const site=sites.get('curzon'),pt=site.entry
  const pos={...pt,y:0,set(x,y,z){Object.assign(this,{x,y,z})}}
  const landmarks={byId:sites,find:()=>site,clearance:()=>false,height:()=>0}
  const jump=createRoofHop({type:'foot',pos,landmarks,clearKeys(){},yaw:site.yaw,speed:0})
  assert.equal(jump.leap(),false)
  landmarks.clearance=()=>true
  assert.ok(jump.leap())
  jump.update(.5)
  assert.ok(pos.y>.66)
  jump.update(.84)
  assert.ok(!jump.active)
  assert.equal(pos.y,0)
  assert.ok(Math.abs(Math.hypot(pt.x-pos.x,pt.z-pos.z)-2.18)<.001)
})
