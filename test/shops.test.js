import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {readCity} from '../src/city.js'
import {drive,suspension} from '../src/handling.js'
import {shopSites,newWallet,loadWallet,saveWallet,purchase,deliveryOffer} from '../src/shop-stock.js'

const city=readCity(JSON.parse(readFileSync('public/dhaka/streets.json','utf8')))
const [tea,tech,garage]=shopSites(city)
const fresh=()=>({...newWallet(),city,health:90,time:8})
test('each shop has a walkable threshold, driveable stop and reachable drop-offs',()=>{
  for(const shop of [tea,tech,garage]){
    assert.ok(city.surface(shop.door.x,shop.door.z,2.44))
    assert.ok(city.surface(shop.stop.x,shop.stop.z,-.9))
    for(let drops=0;drops<4;drops++){
      const offer=deliveryOffer({...fresh(),drops},shop)
      assert.ok(offer.metres>80&&offer.metres<450)
      assert.ok(offer.limit>offer.metres/6)
      assert.ok(city.surface(offer.dest.x,offer.dest.z))
    }
  }
})
test('consumables never over-heal, free-roam purchases and connections survive reload',()=>{
  const g=fresh()
  assert.equal(purchase(g,tea,'chai').cost,20)
  assert.equal(g.health,100)
  assert.ok(purchase(g,tea,'chai').error)
  purchase(g,tea,'singara')
  assert.equal(g.energyUntil,128)
  purchase(g,tea,'contact')
  const pay=deliveryOffer(g,tea).pay
  purchase(g,tech,'dispatch')
  assert.ok(deliveryOffer(g,tea).pay>pay)
  assert.ok(purchase(g,tech,'dispatch').error)
  assert.deepEqual(loadWallet(saveWallet(g)),{cash:515,contacts:3,rep:120,perks:['dispatch'],drops:0})
  assert.deepEqual(loadWallet('{'),newWallet())
  assert.deepEqual(loadWallet('{"cash":-1,"perks":["invalid"]}'),newWallet())
})
test('garage work requires a ride and affects only that vehicle',()=>{
  const g=fresh(),car={obj:{userData:{}},type:'sedan',max:32,damage:.8}
  const speed=()=>drive(suspension(),car,0,{throttle:1,turn:0},1/30).speed
  assert.ok(purchase(g,garage,'tune').error)
  const damaged=speed()
  purchase(g,garage,'repair',car)
  const stock=speed()
  purchase(g,garage,'tune',car)
  assert.ok(damaged<stock&&stock<speed())
  assert.ok(purchase(g,garage,'tune',car).error)
  assert.ok(purchase(g,garage,'paint',car).error)
  let paint
  car.obj.userData.setPaint=n=>paint=n
  purchase(g,garage,'paint',car,2)
  assert.equal(paint,0xf4f2e9)
  assert.equal(g.cash,370)
  assert.ok(purchase(g,tech,'scanner').error)
  assert.equal(g.cash,370)
})
