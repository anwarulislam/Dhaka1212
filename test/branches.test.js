import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {places,readCity} from '../src/city.js'
import {frontages,CELL} from '../src/city-build-plots.js'
import {shopSites,newWallet,saveWallet,loadWallet,purchase,deliveryOffer,swatches} from '../src/shop-stock.js'

const city=readCity(JSON.parse(readFileSync('public/dhaka/streets.json','utf8')))
const shops=shopSites(city)
const kinds=['tea','tech','garage','pharmacy','books','tailor','bakery','gym','hotel']
const primary=Object.fromEntries(shops.filter(s=>s.primary).map(s=>[s.kind,s]))
const fresh=()=>({...newWallet(),city,settings:{weather:'Dynamic'},time:12,health:30,persona:0})

test('each district has one of each business and a unique map destination for every door',()=>{
  assert.equal(shops.length,270)
  assert.equal(new Set(shops.map(s=>s.id)).size,270)
  assert.equal(new Set(shops.map(s=>s.door.x+','+s.door.z)).size,270)
  assert.equal(new Set(shops.map(s=>s.wall.x+','+s.wall.z)).size,270)
  assert.equal(shops.filter(s=>s.primary).length,kinds.length)
  assert.deepEqual(Object.keys(primary),kinds)
  assert.equal(new Set(Object.values(primary).map(s=>s.keeperId)).size,kinds.length)
  for(const {name,id} of places){
    const local=shops.filter(s=>s.district===id)
    assert.deepEqual(new Set(local.map(s=>s.kind)),new Set(kinds),name)
    for(const s of local){
      assert.equal(s.id,s.primary?s.kind:s.kind+'-'+id)
      assert.equal(s.area,name)
      assert.equal(s.stop.shop,s.id)
      assert.equal(s.stop.name,s.name)
      assert.equal(s.keeperId,primary[s.kind].keeperId)
      assert.deepEqual(s.stock,primary[s.kind].stock)
    }
  }
})

test('270 stores stand on actual plots with a continuous walk from a safe drop-off',()=>{
  const blocks=new Map()
  for(const {wall,door,stop,id,yaw} of shops){
    const ix=Math.floor(wall.x/CELL),iz=Math.floor(wall.z/CELL),key=ix+'/'+iz
    if(!blocks.has(key))blocks.set(key,frontages(city,ix,iz))
    assert.ok(blocks.get(key).some(lot=>Math.hypot(lot.x-wall.x,lot.z-wall.z)<.1),id+' has a host building')
    assert.ok(!city.isWater(stop.x,stop.z)&&city.surface(stop.x,stop.z,-.9),id+' vehicle arrival')
    assert.ok(city.surface(door.x+.9*Math.sin(yaw),door.z+.9*Math.cos(yaw),2.44),id+' pedestrian arrival')
    const dx=stop.x-door.x,dz=stop.z-door.z
    assert.ok(Math.hypot(dx,dz)<7.2,id+' within dismount range')
    for(let n=0;n<=24;n++){
      assert.ok(city.surface(door.x+dx*n/24,door.z+dz*n/24,2.44),id+' sidewalk')
    }
  }
})

test('clothing colours survive a reload, stay personal and can be restored for free',()=>{
  const g=fresh()
  assert.ok(purchase(g,primary.tailor,'dye',null,99).error)
  assert.equal(purchase(g,primary.tailor,'dye',null,2).cost,145)
  assert.equal(g.outfits[0],swatches[2][1])
  assert.ok(purchase(g,primary.tailor,'dye',null,2).error)
  g.persona=2
  purchase(g,primary.tailor,'dye',null,0)
  assert.deepEqual(loadWallet(saveWallet(g)).outfits,[swatches[2][1],null,swatches[0][1]])
  assert.equal(purchase(g,primary.tailor,'original').cost,0)
  assert.deepEqual(g.outfits,[swatches[2][1],null,null])
  assert.equal(g.cash,960)
})

test('hotel stays set daylight, dusk and night and apply the advertised recovery',()=>{
  const g=fresh()
  for(const [product,choice] of [['rest','Daylight'],['dusk','Sunset'],['night','Night']]){
    g.health=20
    purchase(g,primary.hotel,product)
    assert.equal(g.settings.weather,choice)
    assert.equal(g.health,product==='night'?20:100)
  }
  assert.equal(g.energyUntil,132)
  assert.equal(g.cash,820)
})

test('food, training and first aid apply once per payment and cap health',()=>{
  const g=fresh()
  purchase(g,primary.bakery,'rosh')
  assert.equal(g.health,50)
  purchase(g,primary.gym,'shake')
  assert.equal(g.health,80)
  purchase(g,primary.pharmacy,'care')
  assert.equal(g.health,100)
  assert.ok(purchase(g,primary.pharmacy,'care').error)
  purchase(g,primary.pharmacy,'saline')
  assert.equal(g.energyUntil,g.time+60+240+90)
  assert.equal(g.cash,1060)
  for(const [store,product] of [['pharmacy','kit'],['gym','wraps'],['gym','roadwork'],['tailor','lining'],['books','guide']]){
    const player=fresh()
    assert.ok(purchase(player,primary[store],product).cost>0)
    assert.ok(purchase(player,primary[store],product).error)
    assert.deepEqual(loadWallet(saveWallet(player)).perks,[product])
  }
})

test('atlas and gift benefits combine across branches, and visits survive loading',()=>{
  const g=fresh(),branch=shops.find(s=>s.id==='hotel-0')
  const before=deliveryOffer(g,branch)
  purchase(g,primary.books,'atlas')
  purchase(g,primary.bakery,'gift')
  purchase(g,primary.books,'zine')
  const after=deliveryOffer(g,branch)
  assert.equal(after.pay,before.pay+200)
  assert.equal(after.limit,before.limit+30)
  assert.equal(g.rep,150)
  const ids=shops.map(s=>s.id)
  g.visited=[ids[0],...ids]
  const loaded=loadWallet(saveWallet(g))
  assert.deepEqual(loaded.visited,ids)
  assert.equal(deliveryOffer({...loaded,city},branch).pay,after.pay)
})

test('all 270 doors offer a reachable courier destination for every delivery rotation',()=>{
  const g=fresh()
  for(const shop of shops){
    for(g.drops=0;g.drops<4;g.drops++){
      const label=shop.id+' rotation '+g.drops
      const offer=deliveryOffer(g,shop)
      assert.ok(offer,label)
      const {dest,metres,pay,limit}=offer
      assert.ok(city.surface(dest.x,dest.z,0),label+' drop-off')
      assert.ok(metres>=60&&metres<=950,label+' distance')
      assert.equal(pay,Math.round(200+metres*.8),label+' fee')
      assert.equal(limit,Math.ceil(55+metres/4),label+' deadline')
    }
  }
})
