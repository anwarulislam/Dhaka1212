import test from 'node:test'
import assert from 'node:assert/strict'
import {makeAtlas} from '../src/arch-atlas.js'
import {districtAtlas} from '../src/city-build-textures.js'
import {random} from '../src/city-build-plots.js'

// Exercise the real painter with a 2D context that can reject particular
// backing sizes. Record the transforms separately from the logical UVs.
function paint(failures=[],supplied=false){
  const previous=globalThis.document,attempts=[],canvases=[],scales=[],copies=[]
  globalThis.document={createElement(){
    const canvas={width:0,height:0}
    canvases.push(canvas)
    const g=new Proxy({
      scale:(x,y)=>scales.push([x,y]),
      drawImage:(source,...args)=>{if(source.width>512)copies.push(args)},
      createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
      measureText:()=>({width:10}),
      getImageData(x,y){
        attempts.push([x+1,y+1])
        const error=failures[attempts.length-1]
        if(error==='throw')throw new Error('canvas allocation failed')
        return {data:[0,0,0,error==='empty'?0:255]}
      }
    },{get:(o,k)=>k in o?o[k]:()=>({addColorStop(){}})})
    canvas.getContext=()=>{
      if(failures[attempts.length]==='null'){
        attempts.push([canvas.width,canvas.height])
        return null
      }
      return g
    }
    return canvas
  }}
  try{
    const base=supplied?makeAtlas(random(27512719)):undefined
    const {tiles,map}=districtAtlas(base)
    return {tiles,image:map.image,attempts,scales,copies,canvases}
  }finally{globalThis.document=previous}
}

test('city paints into the final full-size surface with the same tiles as the two-canvas path',()=>{
  const city=paint(),original=paint([],true)
  assert.deepEqual(city.tiles,original.tiles)
  assert.deepEqual(city.attempts,[[4096,5120]])
  assert.equal(city.canvases.filter(c=>c.width>512).length,1)
  assert.deepEqual(city.copies,[])
  assert.deepEqual(original.copies,[[0,0,4096,4096]])
})

test('unavailable, empty and throwing surfaces release their backing store and preserve every UV',()=>{
  const full=paint()
  for(const failures of [['null'],['empty'],['throw','empty']]){
    const {tiles,image,attempts,scales,canvases}=paint(failures)
    const factor=.5**failures.length
    assert.deepEqual(attempts,[[4096,5120],[2048,2560],[1024,1280]].slice(0,failures.length+1))
    assert.equal(image.width,4096*factor)
    assert.equal(image.height,5120*factor)
    assert.ok(scales.some(([x,y])=>x===factor&&y===factor))
    assert.ok(canvases.slice(0,failures.length).every(c=>!c.width&&!c.height))
    assert.deepEqual(tiles,full.tiles)
  }
  assert.throws(()=>paint(['empty','null','throw']),/canvas memory/)
})
