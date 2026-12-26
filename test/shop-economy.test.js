import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {readCity} from '../src/city.js'
import {makeCalendar,nextOpening,tradingHours} from '../src/dhaka-calendar.js'
import {newWallet,shopSites,saveWallet,loadWallet,purchase} from '../src/shop-stock.js'
import {quote,sell,supplyMango,shelfList,newSupply} from '../src/shop-economy.js'
import {portion,buyFruit} from '../src/shop-produce.js'
import {tableMenu,serveOrder,diningSites} from '../src/dining-sites.js'
import {order,marketOffer} from '../src/bazaar-stock.js'
import {checkout,tradeIn} from '../src/shop-specials.js'
import {books,shareSnack,snackOffer,useItem,capacity} from '../src/neighbourhood.js'
import {floorPlan} from '../src/shop-shift.js'
import {atDisplay,shopDisplays} from '../src/shop-display.js'

const sites=shopSites(readCity(JSON.parse(readFileSync('public/dhaka/streets.json'))))
const shop=Object.fromEntries(sites.map(s=>[s.id,s]))
const fresh=()=>({...newWallet(),outings:{bag:{},recordRide(){}},time:3,health:20,persona:0,
  clock:{ordinal:20812,hour:14,minute:870},supply:{}})

test('all 270 doors have named staff, opening times and a route through the floor to the exit',()=>{
  assert.equal(new Set(sites.map(s=>s.keeper)).size,270)
  let late=0,galleries=0
  for(const branch of sites){
    const {id,kind}=branch
    const midnight={hour:0,minute:0}
    const hours=tradingHours(branch,midnight)
    assert.equal(nextOpening(branch,{hour:14,minute:840}),null,id)
    assert.equal(nextOpening(branch,midnight),hours?.[0]??null,id)
    if(!hours)late++
    else{
      const [start,end]=hours
      assert.equal(nextOpening(branch,{hour:start,minute:start*60}),null,id)
      assert.equal(nextOpening(branch,{hour:end,minute:end*60}),start,id)
      assert.equal(nextOpening(branch,{hour:13,minute:780,friday:true}),14,id)
    }
    const move=floorPlan({box(){},shadow(){}},{},branch)
    const p={x:0,z:2.35}
    function walk(x,z){
      for(let i=0;i<140;i++){
        const d=Math.hypot(x-p.x,z-p.z)
        if(d<.09)return
        move(p,(x-p.x)*.06/d,(z-p.z)*.06/d)
      }
      assert.fail(id+' blocked on the way to '+x+', '+z)
    }
    walk(0,-.25)
    assert.ok(Math.hypot(p.x,p.z+.85)<1.58,id)
    const displays=shopDisplays(kind)
    if(displays.length)galleries++
    for(const tray of displays){
      walk(2.12*tray.side,tray.z)
      assert.equal(atDisplay(displays,p),tray,id)
      assert.ok(branch.stock.some(item=>item[0]===tray.id),id)
      walk(0,-.25)
    }
    walk(0,2.6)
    assert.ok(p.z>2.5&&Math.abs(p.x)<1.2,id)
  }
  assert.equal(late,67)
  assert.equal(galleries,210)
})

test('branch prices and quantities follow one delivery and survive a reload',()=>{
  const g=fresh(),branch=shop.tea
  const offer=()=>shelfList(g,branch).find(row=>row[0]==='singara')[4]
  const other=()=>quote(g,'tea-1','singara',35)
  const q=offer(),elsewhere=other()
  assert.deepEqual(g.supply,{})
  const bill=purchase(g,branch,'singara',null,0,true)
  assert.equal(bill.cost,Math.round(q.price*.9))
  assert.equal(offer().left,q.left-1)
  assert.equal(g.supply.tea.till,500+bill.cost)
  const remaining=offer().left
  if(remaining>1)assert.equal(sell(g,'tea','singara',35,remaining-1),true)
  if(remaining)assert.equal(sell(g,'tea','singara',offer().price),true)
  assert.equal(offer().left,0)
  const raw=saveWallet(g)
  assert.match(purchase(g,branch,'singara').error,/Sold out/)
  assert.equal(saveWallet(g),raw)
  assert.equal(sell(g,'tea','singara',35),false)
  Object.assign(g,loadWallet(raw))
  assert.deepEqual(JSON.parse(saveWallet(g)),JSON.parse(raw))
  assert.equal(offer().left,0)
  assert.deepEqual(other(),elsewhere)
  g.clock.minute=q.next
  assert.ok(offer().left>0)
  assert.equal(offer().age,0)
  assert.ok(purchase(g,branch,'singara').cost>0)
  assert.equal(g.supply.tea.delta.singara,-1)
  assert.deepEqual(newSupply({'?':{lot:1},bad:{lot:-1},tea:{lot:8,delta:{a:999,constructor:-1},served:-1}}),
    {tea:{lot:8,delta:{a:20},till:0,served:0}})
})

test('a wait from fractional play time reaches the posted delivery minute',()=>{
  const g=fresh(),calendar=makeCalendar(Date.UTC(2026,11,24))
  g.settings={weather:'Dynamic'}
  g.time=1.621315
  g.clock=calendar.update(g,0)
  const q=quote(g,'tea','singara',35)
  calendar.skip(g.time,q.next/60)
  g.clock=calendar.update(g,0)
  assert.equal(g.clock.minute,q.next)
  assert.equal(quote(g,'tea','singara',35).lot,q.lot+1)
  calendar.skip(g.time,0)
  assert.equal(calendar.update(g,0).minute,0)
})

test('weighing, refusal, a full bag and a cancelled offer leave cash and trays unchanged',()=>{
  const g=fresh()
  const two=portion(g,'kawran','mango',2,true)
  assert.equal(two.weight,500)
  assert.ok(two.discount)
  assert.equal(portion(g,'kawran','greenmango',1).weight,200)
  assert.equal(portion(g,'townhall','mango',-1),null)
  assert.deepEqual(g.supply,{})
  g.outings.bag.banana=7
  assert.match(buyFruit(g,'kawran','mango',2,true).error,/full/)
  assert.equal(g.cash,1250)
  g.cash=0
  assert.match(buyFruit(g,'kawran','mango',1,false).error,/Short/)
  assert.ok(supplyMango(g,'townhall').error)
  assert.deepEqual(g.supply,{})
  assert.deepEqual(g.outings.bag,{banana:7})
})

test('one mango can be sold at Town Hall, repurchased, blended and served only once',()=>{
  const g=fresh(),kitchen=diningSites.find(s=>s.id==='dine-mohammadpur')
  const left=id=>tableMenu(kitchen,g).find(item=>item.id===id).left
  const crates=portion(g,'townhall','mango').left
  assert.ok(buyFruit(g,'kawran','mango',1,false).cost>0)
  assert.equal(supplyMango(g,'townhall').pay,24)
  assert.equal(portion(g,'townhall','mango').left,crates+1)
  assert.equal(g.outings.bag.mango,0)
  assert.ok(buyFruit(g,'townhall','mango',1,false).cost>0)
  assert.equal(portion(g,'townhall','mango').left,crates)
  while(left('juice'))sell(g,kitchen.id,'juice',75)
  assert.equal(supplyMango(g,kitchen.id).left,1)
  assert.equal(left('juice'),1)
  assert.ok(supplyMango(g,kitchen.id).error)
  const ticket=tableMenu(kitchen,g).filter(item=>['juice','paratha'].includes(item.id))
  assert.equal(ticket.length,2)
  assert.ok(serveOrder(g,kitchen,ticket))
  assert.equal(left('juice'),0)
  const bill=saveWallet(g)
  assert.equal(serveOrder(g,kitchen,ticket),false)
  assert.equal(saveWallet(g),bill)
})

test('customers who found an empty shelf cannot consume later supplies or buybacks',()=>{
  const kitchen=diningSites.find(s=>s.id==='dine-mohammadpur')
  for(const [branch,id,base] of [[kitchen.id,'juice',75],['tech','scanner',550]]){
    const g=fresh()
    const current=()=>quote(g,branch,id,base)
    g.clock.minute=current().next
    const {price,left,lot}=current()
    assert.ok(sell(g,branch,id,price,left))
    g.clock.minute+=55
    assert.equal(current().lot,lot)
    assert.equal(current().left,0)
    Object.assign(g,loadWallet(saveWallet(g)))
    if(id==='juice'){
      g.outings.bag.mango=1
      assert.deepEqual(supplyMango(g,branch),{pay:48,left:1})
      assert.equal(tableMenu(kitchen,g).find(d=>d.id==='juice').left,1)
    }else{
      g.perks.push('scanner')
      assert.ok(tradeIn(g,shop.tech,'scanner').pay>0)
    }
    Object.assign(g,loadWallet(saveWallet(g)))
    assert.equal(current().left,1)
    assert.ok(sell(g,branch,id,current().price))
    assert.equal(current().left,0)
    assert.equal(sell(g,branch,id,current().price),false)
  }
})

test('grocery baskets settle all lines together and share the bag with New Market',()=>{
  const g=fresh(),bag=g.outings.bag
  const before=quote(g,'tea','mango',36).left
  assert.ok(checkout(g,shop.tea,['guava','mango','banana'],true).cost>0)
  assert.equal(quote(g,'tea','mango',36).left,before-1)
  assert.equal(capacity(bag),3)
  assert.ok(useItem(g,bag,'banana'))
  assert.equal(g.health,37)
  const left=marketOffer(g,'fuchka')[3]
  assert.ok(order(g,bag,'fuchka',true).receipt)
  assert.equal(marketOffer(g,'fuchka')[3],left-1)
  sell(g,'tea','dates',10,quote(g,'tea','dates',10).left)
  const prior=JSON.stringify(g)
  assert.ok(checkout(g,shop.tea,['guava','dates']).error)
  assert.equal(JSON.stringify(g),prior)
})

test('books can be reread or exchanged with a full bag and a bouquet is gifted once',()=>{
  const g=fresh(),bag=g.outings.bag
  const person={role:'student',key:'du/student',name:'Rafi',seed:4}
  const state={bag,meals:{}}
  assert.ok(checkout(g,shop.bakery,['rose','beli']).error)
  assert.ok(checkout(g,shop.bakery,['rose','beli','marigold']).cost>0)
  assert.equal(snackOffer(state,person,20).flowers,'bouquet')
  assert.equal(shareSnack(state,person,20,'bouquet'),'flowers')
  assert.equal(shareSnack(state,person,20,'bouquet'),undefined)
  assert.equal(bag.bouquet,0)
  assert.ok(checkout(g,shop.books,['riverbook']).cost>0)
  assert.equal(useItem(g,bag,'riverbook'),books.riverbook)
  assert.equal(useItem(g,bag,'riverbook'),books.riverbook)
  assert.equal(bag.riverbook,1)
  bag.dates=7
  assert.ok(checkout(g,shop.books,['kitebook']).error)
  const cash=g.cash
  assert.equal(checkout(g,shop.books,['kitebook'],false,'riverbook').cost,0)
  assert.equal(g.cash,cash)
  assert.equal(bag.riverbook,0)
  assert.equal(bag.kitebook,1)
  assert.ok(checkout(g,shop.books,['busbook'],false,'riverbook').error)
})

test('a device buyback restores the shelf and a clean vehicle cannot be washed twice',()=>{
  const g=fresh(),left=()=>quote(g,'tech','scanner',550).left
  const count=left()
  assert.ok(purchase(g,shop.tech,'scanner').cost>0)
  assert.equal(left(),count-1)
  const cash=g.cash
  assert.equal(tradeIn(g,shop.tech,'scanner').pay,302)
  assert.equal(g.cash,cash+302)
  assert.deepEqual(g.perks,[])
  assert.equal(left(),count)
  assert.ok(tradeIn(g,shop.tech,'scanner').error)
  let dirt=.6
  const ride={dirt,obj:{userData:{setDirt(level){dirt=level}}}}
  assert.equal(purchase(g,shop.garage,'wash',ride).cost,45)
  assert.equal(dirt,0)
  assert.ok(purchase(g,shop.garage,'wash',ride).error)
  assert.equal(g.cash,cash+302-45)
})
