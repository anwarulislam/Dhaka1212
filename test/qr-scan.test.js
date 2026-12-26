import {test} from 'node:test'
import assert from 'node:assert/strict'
import {drawQr,qrMatrix,readQr,createScanner} from '../src/qr-scan.js'

function pixels(width=256){
  const data=new Uint8ClampedArray(width*width*4)
  return {
    save(){},restore(){},
    fillRect(x,y,w,h){
      for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){
        const p=4*(j*width+i)
        if(this.fillStyle==='#fff')data.fill(255,p,p+4)
        else data.set([9,25,27,255],p)
      }
    },
    getImageData(){return {data,width,height:width}}
  }
}
test('Alap QR artwork round trips with a white quiet zone, including at non-integral pixel sizes',()=>{
  for(const payload of ['dhaka1212:cycle/12C','dhaka1212:menu/dhanmondi']){
    const bits=qrMatrix(payload)
    assert.ok(bits.every(row=>row.length===bits.length))
    assert.ok(bits[0][0])
    for(const size of [167,256,320]){
      const ctx=pixels(size)
      drawQr(ctx,payload,0,0,size)
      const pic=ctx.getImageData()
      assert.equal(pic.data[0],255)
      assert.equal(readQr(pic,payload),true)
      assert.equal(readQr(pic,'another dock'),false)
    }
  }
})

test('scan cancels cleanly, ignores auto-repeat and closes before handing off exactly once',()=>{
  const calls=[],ctx=pixels(320)
  const sheet={querySelector:()=>({getContext:()=>ctx,width:320,height:320,focus(){}})}
  const scanner=createScanner({},name=>{calls.push(name);if(name)scanner.render(sheet);else scanner.dismiss()})
  const options={payload:'dhaka1212:cycle/03B',onScan:payload=>calls.push(payload)}
  scanner.open(options)
  scanner.dismiss()
  scanner.input({code:'Enter'})
  scanner.open(options)
  scanner.input({code:'KeyE',repeat:true})
  assert.deepEqual(calls,['scanner','scanner'])
  scanner.input({code:'KeyE'})
  scanner.input({code:'Enter'})
  assert.deepEqual(calls,['scanner','scanner','',options.payload])
})
