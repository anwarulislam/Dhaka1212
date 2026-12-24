import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {readCity} from '../src/city.js'
import {shopSites,newWallet,purchase,unavailable} from '../src/shop-stock.js'
import {atDisplay,shopDisplays} from '../src/shop-display.js'

test('retail displays resolve to real branch inventory and leave the counter and door clear',()=>{
  const city=readCity(JSON.parse(readFileSync('public/dhaka/streets.json','utf8')))
  const shops=shopSites(city)
  let retail=0
  for(const shop of shops){
    const displays=shopDisplays(shop.kind)
    if(['hotel','gym'].includes(shop.kind)){
      assert.deepEqual(displays,[])
      continue
    }
    retail++
    assert.equal(displays.length,2)
    assert.equal(atDisplay(displays,{x:0,z:2.35}),undefined)
    assert.equal(atDisplay(displays,{x:0,z:-.25}),undefined)
    for(const side of [-1,1]){
      const {id,z}=atDisplay(displays,{x:side*2.12,z:2.35})
      assert.ok(z>-.85&&z<=2.6)
      const [,,price]=shop.stock.find(item=>item[0]===id)
      const g={...newWallet(),health:65,persona:1,settings:{},time:0}
      const ride={obj:{userData:{setPaint(){}}}}
      assert.equal(unavailable(g,shop.kind,id,ride),'')
      assert.equal(purchase(g,shop,id,ride).cost,price)
      assert.equal(g.cash,newWallet().cash-price)
    }
  }
  assert.equal(retail,210)
})
