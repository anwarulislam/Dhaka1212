import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {readCity,places} from '../src/city.js'
import {CELL,frontages} from '../src/city-build-plots.js'
import {design,shell,trim} from '../src/city-build-facades.js'
import {CityBlock,districtAtlas} from '../src/city-build-textures.js'
import {makeAtlas} from '../src/arch-atlas.js'
import {bays,strips} from '../src/city-facade-tiles.js'
import {forms} from '../src/city-facade-forms.js'
import {quarters} from '../scripts/district-survey.mjs'

// Paint the real atlas into a canvas that ignores every stroke. What remains
// is the table of tiles, which is all the geometry depends on.
function atlas(){
  const ink=new Proxy({},{get:(o,k)=>k in o?o[k]:(...args)=>
    k==='getImageData'?{data:[0,0,0,255]}:k==='createImageData'?{data:new Uint8ClampedArray(args[0]*args[1]*4)}:
    k==='measureText'?{width:10}:{addColorStop(){}},set:(o,k,v)=>{o[k]=v;return true}})
  const canvas=()=>({width:0,height:0,style:{},getContext:()=>ink,addEventListener(){}})
  const before=globalThis.document
  globalThis.document={createElement:canvas,createElementNS:canvas}
  try{
    let seed=5
    return districtAtlas(makeAtlas(()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)))
  }finally{globalThis.document=before}
}
const {tiles,map}=atlas()

test('facade art stays inside the shared 4096 x 5120 atlas without overlaps',()=>{
  assert.equal(map.image.width,4096);assert.equal(map.image.height,5120)
  const cells=[...bays,...strips].map(key=>[key,tiles[key]])
  for(const [key,rect] of cells){
    assert.ok(rect,key)
    assert.ok(rect.every(v=>v>=0&&v<=1)&&rect[2]>rect[0]&&rect[3]>rect[1],key)
  }
  // Plain render and the lit rooms are deliberately slices of other bays.
  const slices={render:'vent',room:'surround1',desks:'surround1'}
  const kept=Object.entries(tiles).filter(([key])=>!slices[key]&&(!key.startsWith('facade')||+key.slice(6)>25))
  for(const [part,whole] of Object.entries(slices)){
    const [l,b,r,t]=tiles[part],[u,v,w,x]=tiles[whole]
    assert.ok(l>u&&b>v&&r<w&&t<x&&r>l&&t>b,part+' leaves '+whole)
  }
  for(const [key,[l,b,r,t]] of cells)for(const [other,[u,v,w,x]] of kept){
    if(other===key)continue
    assert.ok(r<=u||w<=l||t<=v||x<=b,key+' overlaps '+other)
  }
})

test('every family draws only textures that exist in the atlas',()=>{
  const city=readCity(JSON.parse(readFileSync('public/dhaka/streets.json','utf8'))),used=new Set(),seen=new Set()
  const known=new Proxy(tiles,{get(o,key){assert.ok(o[key],'Missing atlas tile '+String(key));used.add(key);return o[key]}})
  const lots=places.flatMap(place=>{
    const p=city.spawn(place.id)
    return frontages(city,Math.floor(p.x/CELL),Math.floor(p.z/CELL))
  })
  for(const {lot} of quarters({city,CELL,frontages}))lots.push(lot)
  for(const lot of lots){
    const a=design(lot),b=new CityBlock(known),f=new CityBlock(known)
    shell(b,a);trim(b,f,a)
    if(a.look)for(const {look} of [a,...a.look.houses??[]])seen.add(look.form)
  }
  assert.deepEqual([...seen].sort(),Object.keys(forms).sort())
  // Blocks behind the street use every strip. Fronts and flanks use the bays.
  const source=readFileSync('src/city-build-footprints.js','utf8')
  for(const key of bays)assert.ok(used.has(key),'Unused art '+key)
  for(const key of strips)assert.ok(used.has(key)||source.includes("'"+key+"'"),'Unused art '+key)
})

test('the night window hooks still match the shared facade shader',()=>{
  // streetMaterial edits the shared shader by exact text. A rewording there
  // would switch the evening glow off without any error.
  const shared=readFileSync('src/arch-material.js','utf8'),street=readFileSync('src/city-build-textures.js','utf8')
  const hooks=[...street.matchAll(/\.replace\(\s*'([^']{30,})'/g)].map(m=>m[1])
  assert.ok(hooks.length>=3)
  for(const text of hooks)assert.ok(shared.includes(text),'Missing in arch-material.js: '+text)
})
