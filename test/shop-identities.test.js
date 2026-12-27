import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Scene} from 'three'
import {readCity} from '../src/city.js'
import {shopSites} from '../src/shop-stock.js'
import {storefront} from '../src/shopfront.js'
import {createShopInterior} from '../src/shop-interior.js'
import local from '../src/shop-identity-data.json' with {type:'json'}

const sites=shopSites(readCity(JSON.parse(readFileSync('public/dhaka/streets.json'))))
const byId=new Map(sites.map(site=>[site.id,site]))

test('each of the 270 saved shop IDs has a distinct bilingual destination',()=>{
  assert.equal(byId.size,270)
  for(const key of ['name','bn'])assert.equal(new Set(sites.map(s=>s[key].normalize().toLowerCase())).size,270)
  for(const {id,kind,district,primary,name,bn,stop} of sites){
    assert.equal(id,primary?kind:kind+'-'+district)
    assert.equal(stop.shop,id)
    assert.equal(stop.name,name)
    assert.match(name,/[A-Za-z]/)
    assert.match(bn,/[অ-হ]/)
    assert.doesNotMatch(name+bn,/[<>]/)
  }
  assert.equal(byId.get('tea').name,'Haji Tea House')
  assert.equal(byId.get('garage').name,'Mirpur Motors')
  assert.equal(byId.get('books').name,'Pathak Shamabesh')
  assert.equal(byId.get('bakery-0').name,'Hare Krishna Bakery')
})

test('mapped source points stay within a kilometre of their playable shop doors',()=>{
  let mapped=0
  for(const [id,{name,bn,x,z,source}] of Object.entries(local)){
    const site=byId.get(id)
    assert.equal(site.name,name)
    assert.equal(site.bn,bn)
    if(source){
      assert.equal(site.kind,({cup:'tea',comics:'books'})[source],id)
      continue
    }
    assert.ok(Math.hypot(x-site.door.x,z-site.door.z)<1000,id)
    mapped++
  }
  assert.ok(mapped>=107)  // the DUCSU cafeteria is in the DUCSU building now, not a shop in the street
})

test('same-trade moves repaint both signs outside and match the interior',()=>{
  const words=new Set()
  const gradient={addColorStop(){}}
  const c=new Proxy({fillText:value=>words.add(value),createRadialGradient:()=>gradient,createLinearGradient:()=>gradient},{
    get:(target,name)=>target[name]??(()=>{})
  })
  globalThis.document={createElement:()=>({getContext:()=>c})}
  try{
    const first=byId.get('books-3'),second=byId.get('books-7')
    const front=storefront(new Scene(),first)
    front.hours(first,null,false)
    assert.ok(words.has(first.bn))
    words.clear()
    front.hours(second,null,false)
    assert.equal(front.group.name,second.name)
    assert.ok(words.has(second.bn)&&words.has(second.name.toUpperCase()))
    const sign=front.group.children.find(mesh=>mesh.scale.x===4.56)
    assert.equal(front.group.children.filter(mesh=>mesh.material===sign.material).length,2)
    words.clear()
    const room=createShopInterior(second.kind,second)
    try{
      assert.ok(words.has(second.bn)&&words.has(second.name.toUpperCase()))
      assert.ok(!words.has('বইঘর'))
    }finally{room.dispose()}
  }finally{delete globalThis.document}
})

test('each trade changes trim between districts without blocking or rebuilding the doorway',()=>{
  const context=new Proxy({},{get:(target,key)=>target[key]??(()=>{})})
  globalThis.document={createElement:()=>({getContext:()=>context})}
  try{
    for(const primary of sites.filter(site=>site.primary)){
      const front=storefront(new Scene(),primary)
      const trim=front.group.getObjectByName('Shop trim')
      const originalCount=front.group.children.length
      const frames=new Set()
      let previous,disposed=0
      for(const site of sites.filter(s=>s.kind===primary.kind)){
        front.hours(site,null,false)
        const {geometry}=trim
        assert.notEqual(geometry,previous)
        assert.equal(front.group.children.length,originalCount)
        geometry.addEventListener('dispose',()=>disposed++)
        const {position,color}=geometry.attributes
        assert.ok(geometry.index.count<7500,site.id)
        assert.ok(position.array.every(Number.isFinite)&&color.array.every(Number.isFinite))
        frames.add(color.getX(0)+' '+geometry.boundingSphere.radius)
        for(let i=0;i<position.count;i++){
          const x=Math.abs(position.getX(i)),y=position.getY(i),z=position.getZ(i)
          assert.ok(x<2.45&&(x>1||y>2.3),site.id)
          if(y<1&&x<2.08)assert.ok(z>1.184&&z<1.296,site.id)
        }
        // Daily opening and closing alone must not rebuild the facade.
        front.hours(site,null,true)
        assert.equal(trim.geometry,geometry)
        previous=geometry
      }
      assert.equal(disposed,29)
      assert.ok(frames.size>=3,primary.kind)
    }
  }finally{delete globalThis.document}
})
