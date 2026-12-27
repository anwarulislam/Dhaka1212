import test from 'node:test'
import assert from 'node:assert/strict'
import {load,triangles} from '../scripts/city-facade-survey.mjs'
import {identify} from '../src/street-signs.js'
import {wearLevel} from '../src/facade-wear.js'
import {weatherSign} from '../src/sign-weather.js'

test('fresh paint, older walls and glazing age differently within a bounded range',()=>{
  const middle={look:{fresh:.5}}
  assert.equal(wearLevel({look:{fresh:1},glass:true,upscale:true}),1)
  assert.equal(wearLevel({look:{fresh:0},old:true}),15)
  assert.ok(wearLevel({...middle,glass:true})<wearLevel(middle))
  assert.ok(wearLevel({...middle,old:true})>wearLevel(middle))
  assert.ok(wearLevel({look:{fresh:.95}})<wearLevel(middle))
  const story={x:43,z:-28}
  assert.equal(wearLevel(story),wearLevel({...story,fx:1,fz:0}))
})

const {design,shell,trim,atlas:{tiles},CityBlock}=await load()

test('the same condition reaches the shell, near detail and signboards',()=>{
  const lot=identify(design({district:'old',x:848,z:5260,seed:443270,w:12.4,d:9.7,fx:.6,fz:.8,arterial:true}),'Old Dhaka',{})
  const blocks=Array.from({length:3},()=>new CityBlock(tiles))
  shell(blocks[0],lot)
  trim(blocks[1],blocks[2],lot)
  assert.ok(lot.boards.length>0)
  assert.ok(lot.boards.every(b=>b.wear===lot.wear))
  for(const block of blocks){
    assert.ok(block.finish.length>0)
    assert.ok(block.finish.every(byte=>byte>>4===lot.wear))
    assert.equal(block.finish.length,block.pos.length/3)
  }
})

test('full weathering preserves the metal, cloth and paper material IDs in one byte',()=>{
  const b=new CityBlock(tiles)
  b.face(0,0)
  b.wear=15
  for(const key of ['sheet','shop0','shop5','sportswear','poster0','awning'])b.panel(0,0,0,1,1,key)
  b.panel(0,0,0,1,1,'poster0',0xffffff,1,1,13)
  const expected=[9,9,1,10,7,12,13]
  assert.deepEqual(b.finish,expected.flatMap(id=>Array(4).fill(240+id)))
  assert.deepEqual([...triangles(b,b)].map(t=>t.finish),expected.flatMap(id=>[id,id]))
})

test('shop signs reuse one dust sheet with stable placement and stronger fading on old boards',()=>{
  const before=globalThis.document,prints=[]
  let built=0
  const canvas={
    getContext(){return this},
    createImageData(w,h){return {data:new Uint8ClampedArray(w*h*4)}},
    putImageData({data}){assert.ok(data.some(v=>v>0));built++}
  }
  const c={save(){},restore(){},fillRect(){},drawImage(_,x){prints.push({x,alpha:this.globalAlpha})}}
  try{
    globalThis.document={createElement:()=>canvas}
    for(const wear of [1,15,1])weatherSign(c,{seed:507,wear})
    assert.equal(built,1)
    assert.deepEqual(prints[0],prints[2])
    assert.equal(prints[0].x,prints[1].x)
    assert.ok(prints[1].alpha>prints[0].alpha)
  }finally{globalThis.document=before}
})
