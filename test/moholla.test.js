import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {newLedger,settle,unitRate,trades} from '../src/para-life.js'
import {newMoholla,homesAt,appraisal,offers} from '../src/moholla-state.js'
import {findAction,locations,partyPoints,yard,service,business,motor,lease,project,exam,invite,meet,gathering,furnishing,garageQuote,removeSoldRide} from '../src/moholla-play.js'
import {condition,startingRide} from '../src/ride-condition.js'
import {fleet,readLife} from '../src/city-errands.js'
import {homeExtras,lane} from '../src/moholla-places.js'
import {readCity} from '../src/city.js'
import {neighbourhoodMenu} from '../src/moholla-menu.js'
import {sitesFor} from '../src/landmarks.js'
import {compileSite} from '../src/landmark-kit.js'
import {shopSites} from '../src/shop-stock.js'

const city=readCity(JSON.parse(readFileSync('public/dhaka/streets.json')))
const sites=sitesFor(city),byId=new Map(sites.map(a=>[a.id,a]))
const world=()=>{
  const g={cash:5000,rep:0,health:40,contacts:0,type:'foot',time:10,
    pos:{...yard.world(locations.street),y:0},traffic:{parked:[]},
    landmarks:{byId},ledger:newLedger(),clock:{ordinal:20000,hour:10,minute:600},
    outings:{portfolio:{rides:[],garage:{},homes:[]},save(){}},saveWallet(){}}
  const here=(pt,site=yard,y=0)=>{
    g.landmarks.current=site===yard?null:site
    g.pos={...site.world(pt),y}
    return findAction(g)
  }
  return {g,here,m:g.ledger.moholla}
}
test('the property screen identifies the family actually paying rent after a reload',()=>{
  const {g}=world(),menu=neighbourhoodMenu(g)
  const sheet={querySelector:()=>({}),firstElementChild:{}}
  for(const [tenant,family,rent] of [[1,'Dey family',105],[2,'Ahmed family',139],[3,'Jui and Ratul',84]]){
    g.ledger.moholla=newMoholla({lot:3,tenant,lastRent:g.clock.ordinal-1})
    menu.render(sheet,()=>{},null,'build')
    assert.ok(sheet.innerHTML.includes('<strong>'+family+'</strong><span>Rent due ৳'+rent+' '))
  }
})
test('Saved neighbourhood state restores safe deterministic records',()=>{
  const m=newMoholla({lot:91,lesson:'done',partner:'injected',invite:'sami',date:true,tenant:-1,paid:NaN,contact:{mili:{bond:42}},vehicle:'__proto__',furniture:{chawk:4},guest:'<img>'})
  assert.equal(m.lot,3);assert.equal(m.contact.mili.bond,9);assert.equal(m.vehicle,'bike')
  assert.equal(m.furniture.chawk,3);assert.equal(m.lesson,0);assert.equal(m.partner,'');assert.equal(m.guest,'')
  assert.equal(m.date,false);assert.equal(m.tenant,0);assert.equal(m.paid,0)
  assert.deepEqual(newLedger({moholla:m}).moholla,m)
})
test('Lane 12 faces Tatibazar without displacing mapped roads, landmarks, water or existing shops',()=>{
  assert.equal(city.nearest(yard.x,yard.z).edge.name,'Tatibazar')
  for(let x=-18.6;x<=18.6;x+=.78)for(let z=-12.5;z<=12.5;z+=.82){
    const p=yard.world([x,z])
    assert.ok(!city.surface(p.x,p.z))
    assert.ok(!city.isWater(p.x,p.z))
    for(const a of sites)assert.ok(!a.contains(p.x,p.z,1),a.id)
  }
  for(const a of shopSites(city))assert.ok(!yard.contains(a.wall.x,a.wall.z,5),a.name)
})
test('Each construction and gathering stage has unobstructed counter approaches',()=>{
  for(let i=0;i<4;i++){
    const m=newMoholla({lot:i,tenant:i===3?1:0,party:i?'wedding':'',vehicle:'sedan'})
    const {blocks}=compileSite({...yard,build:b=>lane(b,m,i?{tong:{staff:3},kitchen:{staff:3}}:{},null,()=>{})},false)
    for(const point of [...Object.values(locations),...partyPoints]){
      assert.equal(blocks.height(...point),0,i+' at '+point)
    }
    for(let j=0;j<94;j++)assert.equal(blocks.height(0,11-j*.186),0)
  }
})
test('Staff sell stock through the existing wage ledger. One personal order per hour.',()=>{
  const {g,m}=world()
  business(g,'open','kitchen');assert.equal(g.ledger.units.kitchen,undefined)
  business(g,'open','tong');business(g,'hire','tong')
  service(g,'tong')
  const tea=g.ledger.units.tong,first=tea.till
  assert.equal(tea.sold,5);assert.equal(m.served,5)
  service(g,'tong');assert.equal(tea.sold,5)
  g.clock.hour++;settle(g.ledger,g.clock)
  const {sell,wage}=unitRate(trades[0],g.clock)
  assert.equal(tea.till,first+2*sell-wage-4)
  business(g,'open','kitchen');assert.ok(g.ledger.units.kitchen)
  business(g,'expand','kitchen');assert.equal(g.ledger.units.kitchen.level,2)
})
test('Tenant contracts cannot pay on signing or twice on one day',()=>{
  const {g,m}=world()
  g.cash=0;project(g);assert.equal(m.lot,0)
  g.cash=2000;project(g);project(g);project(g);assert.equal(m.lot,3)
  lease(g,2);assert.equal(m.tenant,0)
  lease(g,1);project(g);assert.equal(m.paid,0)
  g.clock.ordinal+=2;project(g);project(g);assert.equal(m.paid,210)
  g.clock.ordinal+=70;project(g);assert.equal(m.paid,945)
})
test('A used engine, tyres and paint carry into the existing garage and resale',()=>{
  const {g,here,m}=world()
  motor(g,'buy');assert.equal(m.bought,0)
  here(locations.garage);motor(g,'buy')
  const ride=g.outings.portfolio.garage.bike
  const start=appraisal('bike',ride)
  for(let i=0;i<4;i++)motor(g,'service')
  assert.ok(ride.tyres&&ride.tune&&ride.damage===0)
  assert.ok(appraisal('bike',ride)>start)
  g.ledger.impound.bike={fine:42}
  motor(g,'sell');assert.equal(m.flips,0)
  delete g.ledger.impound.bike
  const expected=appraisal('bike',ride)
  motor(g,'sell');motor(g,'sell');motor(g,'buy')
  assert.equal(m.flips,1);assert.equal(g.cash,5000-offers.bike.cost-167+expected)
  assert.deepEqual(g.outings.portfolio.rides,[])
})
test('Alap quotes Lane 12 prices after driving or restoring and counts a used sale only once',()=>{
  for(const [type,offer] of Object.entries(offers)){
    const {g,here,m}=world()
    m.vehicle=type
    here(locations.garage);motor(g,'buy')
    const model=fleet.find(v=>v[0]===type)
    const p=g.outings.portfolio=readLife(JSON.stringify(g.outings.portfolio))
    const saved=startingRide(p,type,{owned:true})
    assert.equal(saved.used,true)
    p.garage[type]=condition(saved)
    assert.equal(garageQuote(model,p),appraisal(type,p.garage[type]))
    assert.ok(garageQuote(model,p)<offer.cost)
    motor(g,'service')
    assert.equal(garageQuote(model,p),appraisal(type,p.garage[type]))
    let removed=0
    const starter={type,starter:true}
    g.lastRide={...saved,type,rig:{removeFromParent(){removed++}}}
    g.traffic.parked.push(starter,g.lastRide)
    removeSoldRide(g,type);removeSoldRide(g,type)
    assert.equal(m.flips,1);assert.equal(removed,1)
    assert.deepEqual(g.traffic.parked,[starter])
    assert.equal(g.lastRide,null)
    assert.equal(p.garage[type],undefined)
    assert.deepEqual(p.rides,[])
  }
})
test('Ordinary vehicles keep their Alap value and earn no used vehicle credit in either garage',()=>{
  const {g,here,m}=world(),p=g.outings.portfolio
  here(locations.garage)
  for(const model of fleet){
    const [type,,cost]=model
    p.rides.push(type)
    p.garage[type]={damage:.25,dirt:.9}
    assert.equal(garageQuote(model,p),Math.round(cost*(.69-.25*.38)))
    if(type==='bike')motor(g,'sell')
    else removeSoldRide(g,type)
    assert.equal(m.flips,0)
    assert.deepEqual(p.rides,[])
  }
})
test('Curzon students attend before the test and cannot farm repeat payouts',()=>{
  const {g,here,m}=world(),a=byId.get('curzon')
  assert.equal(here([0,-36.84],a,.51),undefined)
  here([0,-25.8],a,.51).run()
  here([.73,-36.8],a,.51).run()
  assert.equal(m.lesson,0);assert.equal(m.studied,false)
  for(const n of [0,1,0]){exam(g);exam(g,n)}
  assert.equal(m.lesson,3);exam(g);assert.equal(g.cash,5330)
})
test('Four apartment kitchens, shower doors and furniture remain on walkable floor',()=>{
  const {g,here,m}=world()
  for(const [id,h] of Object.entries(homesAt)){
    const a=byId.get('flat-'+id),base=compileSite(a,false)
    const extra=compileSite({build:b=>homeExtras(b,h,3,true)},false)
    assert.equal(here(h.stove,a,h.level),undefined)
    g.outings.portfolio.homes.push(id)
    for(let i=0;i<3;i++)furnishing(g,id)
    assert.equal(m.furniture[id],3)
    for(const pt of [h.wash,[h.wash[0],h.wash[1]+1.79],h.stove,[h.table[0],h.table[1]+1.1]]){
      assert.equal(base.blocks.height(...pt,h.level),h.level)
      assert.equal(extra.blocks.height(...pt),0)
    }
    assert.match(here(h.stove,a,h.level).text,/Cook/)
    assert.match(here(h.wash,a,h.level).text,/shower/)
  }
  here(homesAt.chawk.stove,byId.get('flat-chawk'),7.2).run()
  assert.equal(g.health,85);assert.equal(g.meal,'tehari')
})
test('Friendship takes separate days. Gatherings reward an invited neighbour once.',()=>{
  const {g,here,m}=world()
  invite(g,'sami',true);assert.equal(m.invite,'')
  invite(g,'sami');meet(g);invite(g,'sami');meet(g)
  assert.equal(m.contact.sami.bond,1)
  g.clock.ordinal++;invite(g,'sami');meet(g)
  g.clock.ordinal++;invite(g,'sami',true)
  here([0,-6.4],byId.get('sarobar')).run()
  assert.equal(m.partner,'sami');assert.equal(m.contact.sami.dates,1)
  g.ledger.book['3.4.5']={bond:2,id:3}
  gathering(g,'eid');assert.equal(m.party,'')
  gathering(g,'wedding','3.4.5')
  for(const spot of partyPoints)here(spot).run()
  assert.equal(m.partyDay,g.clock.ordinal);assert.equal(g.ledger.book['3.4.5'].bond,4)
  gathering(g,'wedding');assert.equal(m.party,'')
})
