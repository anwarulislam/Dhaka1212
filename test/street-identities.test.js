import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {readCity} from '../src/city.js'
import {shopSites} from '../src/shop-stock.js'
import {identify,makeStreetSigns} from '../src/street-signs.js'
import {CityBlock} from '../src/city-build-textures.js'
import {design,shell,trim} from '../src/city-build-facades.js'
import {frontages,CELL} from '../src/city-build-plots.js'

const load=name=>JSON.parse(readFileSync(name,'utf8'))
const {plots,counters}=load('public/dhaka/frontages.json')
const city=readCity(load('public/dhaka/streets.json'))
const key=({x,z})=>Math.round(x*10)+','+Math.round(z*10)
const fold=n=>n.toLowerCase().replace(/[^\p{L}\p{N}\p{M}]/gu,'')
test('nearby street names are unique, bounded and independent of every walk-in counter',()=>{
  const shops=shopSites(city)
  const seen=new Set(shops.flatMap(shop=>[fold(shop.name),fold(shop.bn)]))
  const campuses=new Set(),kinds={}
  const used=new Set(counters.map(key))
  assert.deepEqual(counters,Object.values(load('src/shop-identity-data.json')).filter(s=>Number.isFinite(s.x)))
  for(const {wall} of shops)assert.equal(plots[key(wall)],undefined)
  for(const [plot,slots] of Object.entries(plots)){
    const [x,z]=plot.split(',').map(n=>n/10)
    if(slots.site)assert.deepEqual(Object.keys(slots),['site'])
    for(const [slot,[kind,name,u,v]] of Object.entries(slots)){
      assert.ok(!used.has(key({x:u,z:v})))
      assert.ok(!seen.has(fold(name)),name)
      assert.doesNotMatch(name,/https?:|@|[<>;]|^\d+\.\d{4,},|\d{7}/i)
      seen.add(fold(name))
      kinds[kind]=(kinds[kind]??0)+1
      const site=slot==='site'
      assert.equal(site,['mosque','school'].includes(kind))
      if(site){
        const pin=u+','+v
        assert.ok(!campuses.has(pin),name)
        campuses.add(pin)
      }
      assert.ok(Math.hypot(x-u,z-v)<=(site?42:24)+.072,name)
    }
  }
  assert.ok(kinds.mosque>900&&kinds.school>750&&seen.size>8500)
})

const tiles=new Proxy({}, {get:(_,k)=>{
  assert.doesNotMatch(k,/undefined|NaN/)
  return [0,0,1,1]
}})
function render(a,lookup=plots){
  const b=new CityBlock(tiles),f=new CityBlock(tiles)
  const lot=identify(design({...a}),city.district(a),lookup)
  shell(b,lot);trim(b,f,lot)
  for(const block of [b,f]){
    assert.ok(block.pos.every(Number.isFinite))
    assert.ok(block.normal.every(Number.isFinite))
    assert.equal(block.normal.length,block.pos.length)
  }
  return lot
}
function sample(id){
  const [x,z]=id.split(',').map(n=>n/10)
  return frontages(city,Math.floor(x/CELL),Math.floor(z/CELL)).find(a=>key(a)===id)
}

test('mapped businesses share neither a plate nor a display with every neighbour',()=>{
  const row=sample('-23930,-85563')
  const a=render(row),b=render(row)
  assert.deepEqual(a.boards,b.boards)
  assert.ok(a.boards.some(s=>s.name==='Pizza Live'))
  assert.ok(new Set(a.boards.map(s=>s.bg)).size>=3)
  assert.ok(new Set(a.shops.map(s=>s.counter)).size>=2)
  for(const s of a.shops)assert.equal(s.board.name,s.mapped)
  const other=render(row,{})
  for(const s of other.boards)assert.ok(s.name&&!s.name.includes('undefined'))
  assert.deepEqual(other.boards,render(row,{}).boards)
  assert.ok(!identify({...design(row),storeWidth:4.9},'Pallabi',plots).shops.some(s=>s.mapped))
})

test('small school and mosque variants replace shop displays and keep the original footprint',()=>{
  const a={x:0,z:0,w:11,d:6,fx:.8,fz:.6,arterial:true}
  for(const kind of ['school','mosque'])for(const seed of [0,256,512,768]){
    const lot=render({...a,seed},{'0,0':{site:[kind,'স্থানীয় নাম',3,2]}})
    assert.equal(lot.boards.length,1)
    assert.equal(lot.shops.length,0)
    assert.equal(lot.boards[0].name,'স্থানীয় নাম')
    assert.equal(lot.w,a.w);assert.equal(lot.d,a.d)
  }
  const hall=identify({...a,special:'mosque',shops:[]},'Mirpur',{})
  assert.deepEqual(hall.civic,['mosque',null])
})

test('one mesh covers every front and projecting blade in a tile, on every graphics setting',()=>{
  const orig=globalThis.document
  const ink=new Proxy({},{get:(o,k)=>o[k]??(()=>{})})
  globalThis.document={createElement:()=>({getContext:()=>ink})}
  try{
    const lot=render(sample('21315,56890'))
    const count=lot.boards.reduce((n,s)=>n+(s.blade?3:1),0)
    for(const quality of ['Performance','High','Ultra']){
      const it=makeStreetSigns([lot],quality)
      let result
      do{result=it.next()}while(!result.done)
      const mesh=result.value
      assert.equal(mesh.geometry.attributes.position.count,count*4)
      assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite))
      assert.ok(mesh.geometry.attributes.uv.array.every(n=>n>=0&&n<=1))
      assert.ok(mesh.layers.isEnabled(1))
      mesh.geometry.dispose();mesh.material.map.dispose();mesh.material.dispose()
    }
  }finally{globalThis.document=orig}
})
