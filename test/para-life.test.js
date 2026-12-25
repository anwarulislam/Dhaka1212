import test from 'node:test'
import assert from 'node:assert/strict'
import {newLedger,bank,bondName,recordPerson,restorePerson,transact,settle,trades,unitRate,routine,remember} from '../src/para-life.js'
import {simulate} from '../src/para-simulation.js'
import {makeCalendar} from '../src/dhaka-calendar.js'
import {loadWallet,saveWallet} from '../src/shop-stock.js'
import {places} from '../src/city.js'
import {leftLane,itinerary} from '../src/para-world.js'

const clock={ordinal:20745,minute:870,hour:14,stamp:'14:30'}
const game=()=>({ledger:newLedger(),cash:500,clock:{...clock},perks:[],outfits:[],visited:[]})
test('fresh free roam has ৳500, preserves old wallet balances, roundtrips business and bank',()=>{
  const g=game()
  assert.equal(loadWallet(null,500).cash,500)
  assert.equal(loadWallet('{"cash":1250}',500).cash,1250)
  assert.equal(bank(g,'payin',100),true)
  transact(g,'open','tong')
  const data=saveWallet(g),s=newLedger(JSON.parse(data).ledger)
  assert.equal(loadWallet(data,500).cash,90)
  assert.equal(s.units.tong.stock,8);assert.equal(s.bank,100)
  assert.equal(bank(g,'payout',101),false)
  assert.equal(bank(g,'payout',100),true)
  for(const n of [-1,0,Infinity,NaN,.3,'10'])assert.equal(bank(g,'payin',n),false)
  assert.equal(g.cash,190)
})
test('business hours, wages, stock, collecting and clock jumps cannot double pay',()=>{
  const g=game()
  g.cash=50000;g.clock.hour=22
  for(const [id] of trades)transact(g,'open',id)
  const t=g.ledger.units.tong
  const initial=g.cash
  transact(g,'open','tong');assert.equal(g.cash,initial)
  g.clock.ordinal++;g.clock.hour=5
  settle(g.ledger,g.clock);assert.equal(t.stock,8)
  g.clock.hour=6
  settle(g.ledger,g.clock);assert.equal(t.stock,7);assert.ok(t.till>0)
  const amount=t.till
  transact(g,'withdraw','tong');transact(g,'withdraw','tong')
  assert.equal(g.cash,initial+amount);assert.equal(t.till,0)
  transact(g,'hire','tong');transact(g,'expand','tong');transact(g,'stock','tong')
  assert.deepEqual([t.staff,t.level,t.stock],[1,2,15])
  g.clock.hour=7
  settle(g.ledger,g.clock)
  const price=unitRate(trades[0],g.clock)
  assert.equal(t.till,price.sell*3-price.wage-4)
  g.clock.ordinal+=12
  settle(g.ledger,g.clock)
  assert.equal(t.stock,0);assert.equal(t.sold,16)
  assert.equal(settle(g.ledger,g.clock),false)
  assert.ok(Object.values(g.ledger.units).every(b=>b.till>=0&&b.stock===0))
})
test('a local remembers a fight on the same pavement, not a recycled rig across town',()=>{
  const s=newLedger(),m={id:2,greeted:true,path:{side:1,edgeId:9}}
  const write=action=>recordPerson(s,m,action,clock,'Old Dhaka',{x:2,z:4})
  write('hello');assert.equal(write('hello').bond,1)
  m.helped=true;assert.equal(bondName(write('help')),'Friend')
  m.offence='hit';write('hit')
  const loaded=newLedger(JSON.parse(JSON.stringify(s))),other={id:2,path:{side:-1,edgeId:9}}
  assert.equal(restorePerson(loaded,other),undefined)
  other.path.side=1;assert.equal(bondName(restorePerson(loaded,other)),'Upset')
  assert.ok(other.helped&&other.greeted&&other.offence==='hit')
  m.offence=null;assert.equal(write('apology').offence,null)
  assert.equal(s.zones.OldDhaka.bad,1)
})
test('ledger rejects forged keys and invalid amounts and bounds the feed',()=>{
  const s=newLedger(JSON.parse('{"bank":-5,"units":{"constructor":{},"tong":{"stock":999,"staff":8}},"book":{"__proto__":{},"x":{"id":99,"anchor":{}}}}'))
  assert.equal(s.bank,0);assert.deepEqual(Object.keys(s.units),['tong'])
  assert.equal(s.units.tong.stock,48);assert.equal(s.units.tong.staff,3)
  assert.equal(s.book.x.id,10);assert.equal(s.book.x.anchor,null)
  for(let i=0;i<200;i++)remember(s.inbox,'<'+i+'>')
  assert.equal(s.inbox.length,24);assert.equal(s.inbox[0],'199')
})
test('district workers reproduce schedules after save and react to time changes',()=>{
  const args={clock,areas:places.map(p=>p.name),zones:{}}
  const now=simulate(args),later=simulate({...args,clock:{...clock,hour:3,minute:180}})
  assert.deepEqual(now,simulate(structuredClone(args)))
  assert.equal(Object.keys(now).length,30)
  const total=table=>Object.values(table).reduce((sum,x)=>sum+x.outside,0)
  assert.ok(total(later)<total(now))
  assert.ok(args.areas.some(a=>now[a].crew!==later[a].crew))
  assert.notEqual(routine(8,5,clock),routine(0,5,clock))
})
test('boot restores world time and the additional seasonal presets',()=>{
  const epoch=Date.UTC(2026,11,25),a=makeCalendar(epoch)
  const g={settings:{weather:'Dynamic'},time:0}
  const before=a.update(g,0)
  const b=makeCalendar(epoch)
  b.restore({lastDay:before.ordinal+1,lastMinute:1172})
  for(const [festival,field] of [['Book Fair','bookFair'],['Eid-ul-Adha','adha'],['Cricket','victory'],['Hartal','hartal']]){
    g.settings.festival=festival
    const c=b.update(g,0)
    assert.equal(c[field],true);assert.equal(c.stamp,'19:32');assert.equal(c.ordinal,before.ordinal+1)
  }
})
test('ordered rides use road distance and offset to the left even through repeat nodes',()=>{
  const start={x:0,z:0},end={x:0,z:-80},city={route:()=>[start,start,start,end,end],nearest:()=>({edge:{width:9}})}
  const trip=itinerary({city,pos:start},{...end,name:'TSC'})
  assert.equal(trip.length,80);assert.equal(trip.cost.bike,19)
  const lane=leftLane(city,trip.points,{w:.8})
  assert.equal(lane.length,2);assert.ok(lane.every(p=>p.x<0&&Number.isFinite(p.z)))
  assert.equal(itinerary({city:{route:()=>[]},pos:start},end),null)
})

test('apologising to a close friend repairs one point once, even after a reload',()=>{
  let s=newLedger()
  const m={id:0,greeted:true,path:{edgeId:315,side:1}}
  const write=action=>recordPerson(s,m,action,clock,'Old Dhaka',{x:2,z:4})
  for(let day=1;day<=8;day++)recordPerson(s,m,'hello',{ordinal:day},'Old Dhaka',{x:2,z:4})
  m.offence='tease'
  assert.equal(write('tease').bond,7)
  s=newLedger(JSON.parse(JSON.stringify(s)))
  m.offence=null
  assert.equal(write('apology').bond,8)
  assert.equal(write('apology').bond,8)
  m.offence='hit'
  assert.equal(write('hit').bond,5)
  m.offence=null
  assert.equal(write('apology').bond,6)
  assert.equal(s.zones.OldDhaka.bad,1)
})

test('teasing a stranger cannot farm friendship or erase someone else’s incident',()=>{
  const s=newLedger()
  s.zones.OldDhaka={bad:1,good:0,day:clock.ordinal}
  const m={id:0,path:{edgeId:315,side:1},offence:'tease'}
  const write=action=>recordPerson(s,m,action,clock,'Old Dhaka',{x:2,z:4})
  assert.equal(write('tease').bond,0)
  m.offence=null
  assert.equal(write('apology').bond,0)
  assert.equal(s.zones.OldDhaka.bad,1)
})
