import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {PerspectiveCamera,Scene} from 'three'
import {readCity} from '../src/city.js'
import {shopSites} from '../src/shop-stock.js'
import {compileSite} from '../src/landmark-kit.js'
import {sitesFor} from '../src/landmarks.js'
import {diningSites,tableMenu,dishes,menuPayload} from '../src/dining-sites.js'
import {tables,chairOffset} from '../src/dining-hall.js'
import {tableware} from '../src/dining-food.js'
import {createDining,tableChoice} from '../src/dining.js'

const city=readCity(JSON.parse(readFileSync('public/dhaka/streets.json')))
const all=sitesFor(city),venues=all.filter(a=>a.dining)
const entry=(site,x,z)=>({...site.world([x,z]),y:0})

test('Restaurants have unobstructed frontages, clear existing businesses and reach the street',()=>{
  assert.equal(venues.length,diningSites.length)
  assert.equal(venues.length,14)
  assert.equal(venues.filter(a=>a.digital).length,7)
  assert.equal(new Set(venues.map(menuPayload)).size,venues.length)
  for(const a of venues){
    const {people,blocks}=compileSite(a,false)
    assert.equal(blocks.height(...a.meet),0)
    assert.equal(blocks.height(...a.spawn),0)
    for(const {x,z} of people)assert.equal(blocks.height(x,z),0)
    assert.ok(Math.hypot(a.entry.x-a.road.x,a.entry.z-a.road.z)<16,a.id)
    assert.ok(all.every(s=>s.id===a.id||!s.contains(a.x,a.z,a.radius)),a.id)
    assert.ok(shopSites(city).every(s=>!a.contains(s.wall.x,s.wall.z,8)),a.id)
    for(let u=-a.w/2;u<=a.w/2;u++)for(let v=-a.d/2;v<=a.d/2;v++){
      const {x,z}=a.world([u,v])
      assert.ok(!city.surface(x,z)&&!city.isWater(x,z),a.id)
    }
  }
})

test('The central aisle reaches every table from both sides at all locations',()=>{
  for(const site of venues){
    const {blocks}=compileSite(site,false)
    for(const [i,t] of tables.entries()){
      for(let z=site.spawn[1];z>t.z;z-=.125)assert.equal(blocks.height(0,z,0,.36),0)
      const x=t.s*1.42,z=t.z+chairOffset
      for(let f=0;f<=1;f+=.05)assert.equal(blocks.height(f*x,z,0,.36),0)
      const g={type:'foot',pos:entry(site,x,z),landmarks:{current:site}}
      assert.equal(tableChoice(g)?.number,i+1)
      assert.equal(blocks.height(t.x,z),null,'no walking through the occupied chair')
      g.type='cng'
      assert.equal(tableChoice(g),undefined)
    }
  }
})

test('Each menu has a local speciality, coffee and one illustrated model per orderable dish',()=>{
  const offered=new Set()
  for(const site of venues){
    const options=tableMenu(site)
    assert.equal(options[0].id,site.special)
    assert.equal(new Set(options.map(i=>i.id)).size,8)
    assert.equal(options.filter(i=>i.drink).length,4)
    assert.ok(options.includes(dishes.coffee))
    for(const item of options)offered.add(item.id)
  }
  assert.equal(offered.size,Object.keys(dishes).length)
  for(const item of Object.values(dishes)){
    const full=tableware(item),empty=tableware(item,true)
    assert.ok(item.price>0&&item.health>0)
    assert.ok(full.geometry.attributes.position.array.every(Number.isFinite))
    assert.equal(full.geometry,tableware(item).geometry)
    assert.notEqual(full.geometry,empty.geometry)
  }
})

// The controller opens the real dining panel, but no WebGL context is
// required to exercise keys, a scan callback and the wallet transaction.
function visit(id='bangshal'){
  const site=venues.find(a=>a.id==='dine-'+id)
  let controller,saves=0,scan,panelName
  const g={type:'foot',pos:entry(site,-1.4,3.85),landmarks:{current:site},time:123,camYaw:.7,
    cash:500,health:35,alert(){},saveWallet(){saves++},scanner:{open(data){scan=data}}}
  const fields=new Map()
  const root={
    querySelectorAll:()=>[],
    querySelector(selector){
      if(!fields.has(selector))fields.set(selector,{})
      return fields.get(selector)
    }
  }
  function panel(name){
    panelName=name
    if(name==='dining')controller.render(root)
    else controller.dismiss()
  }
  controller=createDining(g,new Scene(),[],new PerspectiveCamera(),panel)
  const key=code=>controller.menuKey({code})
  controller.interact()
  controller.input('KeyE')
  return {g,key,controller,scan,panel,get dialog(){return panelName},get saves(){return saves}}
}

test('Print menu orders settle once and standing keeps the original walking position',()=>{
  const v=visit(),{g,key,controller}=v
  const origin={...g.pos}
  assert.equal(v.dialog,'dining')
  assert.equal(g.seat.number,1)
  key('Digit1');key('Digit5');key('Enter')
  assert.equal(v.dialog,'')
  assert.equal(controller.prompt()[1],'Finish meal')
  controller.input('KeyE')
  assert.equal(g.cash,500-dishes.kacchi.price-dishes.cha.price)
  assert.ok(g.health>35&&g.energyUntil>g.time)
  assert.equal(v.saves,1)
  controller.input('KeyY')
  assert.equal(g.seat,null)
  assert.deepEqual(origin,g.pos)
  controller.reset()
  assert.equal(v.saves,1)
})

test('A QR code only opens its current table and cancellation never charges',()=>{
  const v=visit('gulshan')
  const {scan,g,controller,key}=v
  assert.equal(v.dialog,undefined)
  scan.onScan('dhaka1212:menu/uttara')
  assert.equal(v.dialog,undefined)
  scan.onScan(scan.payload)
  assert.equal(v.dialog,'dining')
  g.cash=0
  key('Digit1');key('Enter')
  assert.equal(v.dialog,'dining')
  assert.equal(v.saves,0)
  v.panel('')
  controller.input('KeyW')
  scan.onScan(scan.payload)
  assert.equal(v.dialog,'')
  assert.equal(g.seat,null)
})

test('Changing a selection replaces the first course, and aborted service leaves the wallet untouched',()=>{
  const v=visit()
  v.key('Digit1');v.key('Digit2');v.key('Enter')
  assert.match(v.controller.objective[1],/Beef tehari/)
  assert.doesNotMatch(v.controller.objective[1],/Kacchi/)
  v.controller.reset()
  assert.equal(v.saves,0)
  assert.equal(v.g.cash,500)
  assert.equal(v.g.health,35)
  assert.equal(v.g.seat,null)
})

test('Each architectural style keeps the distant shell and detailed furniture within budget',()=>{
  const styles=new Map(venues.map(site=>[site.style,site]))
  assert.equal(styles.size,4)
  for(const site of styles.values()){
    for(const mode of ['asset','shell']){
      const plan=compileSite(site,mode)
      let count=0
      for(const mesh of plan.node.children){
        count+=(mesh.geometry.index??mesh.geometry.attributes.position).count*(mesh.count??1)/3
        assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite))
        if(mesh.instanceMatrix)assert.ok(mesh.instanceMatrix.array.every(Number.isFinite))
      }
      assert.ok(count>0&&count<(mode==='shell'?1000:28000))
      plan.dispose()
    }
  }
})

test('An order cannot overdraw cash or leave a seat occupied if the player spends the balance elsewhere',()=>{
  const v=visit()
  v.key('Digit1');v.key('Enter')
  v.g.cash=8
  v.controller.input('KeyY')
  assert.equal(v.g.cash,8)
  assert.equal(v.g.health,35)
  assert.equal(v.g.seat,null)
  assert.equal(v.saves,0)
})
