// Paint the real vehicle atlas with the original and the current livery, then
// compare every tile, its mip chain and the time it takes to paint.
//   node scripts/rickshaw-art-atlas.mjs
// The strict test draws on the processor, which is exact and repeatable. The
// graphics chip groups its work by what came before, so there a control run
// shows how much the original art moves when nothing drawn has changed.
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {launch,open} from './rickshaw-art-page.mjs'

const mine=[9,10,37],dir='tmp/rickshaw-art/atlas'
await mkdir(dir,{recursive:true})
const browser=await launch()
// The game waits for the Bangla font before it builds the atlas, as here.
async function atlas(baseline,software){
  const {page,errors}=await open(browser,{baseline,software,play:false,width:900,height:600})
  const result=await page.evaluate(async()=>{
    await document.fonts.load('800 60px "Noto Sans Bengali"','বাংলা')
    const {createVehicle}=await import('/src/vehicles.js')
    const {transportArt}=await import('/src/vehicle-livery.js')
    const map=createVehicle('rickshaw',0xc8233f,false).children[0].material.map
    const sheet=map.image,c=sheet.getContext('2d')
    // Timing uses a second sheet and reads one pixel back, so queued drawing
    // is finished before the clock stops.
    const spare=document.createElement('canvas');spare.width=2048;spare.height=2560
    const s=spare.getContext('2d'),ms=[]
    const tile=(n,bg)=>{s.setTransform(1,0,0,1,512*(n%4),256*Math.floor(n/4));s.fillStyle=bg;s.fillRect(0,0,512,256)}
    const label=(str,x,y,h,color,max=462)=>{
      s.font='900 '+h+'px "Noto Sans Bengali", Arial, sans-serif'
      s.textBaseline='middle';s.textAlign='center';s.fillStyle=color;s.fillText(str,x,y,max)
    }
    for(let i=0;i<9;i++){
      const t=performance.now()
      transportArt(s,tile,label);s.getImageData(0,0,1,1)
      ms.push(performance.now()-t)
    }
    const pixels=c.getImageData(0,0,2048,2560).data
    let text=''
    for(let i=0;i<pixels.length;i+=32768)text+=String.fromCharCode(...pixels.subarray(i,i+32768))
    return {pixels:btoa(text),png:sheet.toDataURL('image/png').split(',')[1],ms:ms.sort((a,b)=>a-b),
      map:{width:sheet.width,height:sheet.height,anisotropy:map.anisotropy,colorSpace:map.colorSpace,mips:map.generateMipmaps}}
  })
  assert.deepEqual(errors,[])
  await page.context().close()
  return {...result,pixels:Buffer.from(result.pixels,'base64')}
}
// Average blocks in linear light, close to what the graphics driver does.
const linear=Float32Array.from({length:256},(_,i)=>{const v=i/255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4})
const srgb=v=>Math.round(255*(v<=.0031308?v*12.92:1.055*v**(1/2.4)-.055))
function level(pixels,k){
  const n=1<<k,w=2048/n,h=2560/n,out=new Uint8Array(w*h*3)
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)for(let ch=0;ch<3;ch++){
    let sum=0
    for(let b=0;b<n;b++)for(let a=0;a<n;a++)sum+=linear[pixels[((y*n+b)*2048+x*n+a)*4+ch]]
    out[(y*w+x)*3+ch]=srgb(sum/n/n)
  }
  return out
}
function changed(a,b){
  const rows=[]
  for(let n=0;n<40;n++){
    let count=0,worst=0,x0=512,x1=-1,y0=256,y1=-1
    for(let y=0;y<256;y++)for(let x=0;x<512;x++){
      const i=((Math.floor(n/4)*256+y)*2048+(n%4)*512+x)*4
      const d=Math.max(...[0,1,2,3].map(k=>Math.abs(a[i+k]-b[i+k])))
      if(d){count++;worst=Math.max(worst,d);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
    }
    if(count)rows.push({tile:n,pixels:count,worst,box:[x0,y0,x1,y1]})
  }
  return rows
}
// Mips blend across tile borders. Compare only the part a mesh can sample:
// texture coordinates stop 1.7 % and 2.6 % inside each tile.
function neighbours(before,after){
  return [1,2,3,4,5].map(k=>{
    const n=1<<k,a=level(before,k),b=level(after,k),w=2048/n
    let worst=0
    for(let y=0;y<2560/n;y++)for(let x=0;x<w;x++){
      if(mine.includes(Math.floor(y*n/256)*4+Math.floor(x*n/512)))continue
      const u=((x+.5)*n%512)/512,v=((y+.5)*n%256)/256
      if(u<.017||u>.983||v<.026||v>.974)continue
      for(let ch=0;ch<3;ch++)worst=Math.max(worst,Math.abs(a[(y*w+x)*3+ch]-b[(y*w+x)*3+ch]))
    }
    return worst
  })
}
const short=rows=>rows.map(r=>'tile '+r.tile+': '+r.pixels+' px, worst '+r.worst).join(' | ')||'none'
const report={}
try{
  // Reading one pixel draws nothing, yet it makes the browser regroup its work.
  const control=old=>old.replace("  tile(10,'#9f1430')","  c.getImageData(0,0,1,1)\n  tile(10,'#9f1430')")
  for(const [name,software] of [['exact',true],['graphics chip',false]]){
    const before=await atlas(true,software),after=await atlas(false,software)
    assert.deepEqual(before.map,after.map)
    const all=changed(before.pixels,after.pixels),strays=all.filter(r=>!mine.includes(r.tile))
    const r=report[name]={repainted:all.filter(r=>mine.includes(r.tile)),strays,mips:neighbours(before.pixels,after.pixels),
      paint:{before:before.ms[4],after:after.ms[4]},map:after.map}
    console.log(name+' · other tiles changed:',short(strays),'· their mips, worst by level',r.mips.join(' '),
      '· paint ms',before.ms[4].toFixed(1),'→',after.ms[4].toFixed(1))
    if(software)continue
    await writeFile(dir+'/before.png',Buffer.from(before.png,'base64'))
    await writeFile(dir+'/after.png',Buffer.from(after.png,'base64'))
    r.control=changed(before.pixels,(await atlas(control,false)).pixels)
    console.log('control · original art, regrouped:',short(r.control))
  }
  await writeFile(dir+'/report.json',JSON.stringify(report,null,1))
  assert.deepEqual(report.exact.repainted.map(r=>r.tile),mine)
  assert.deepEqual(report.exact.strays,[],'Other panels changed')
  assert.ok(report['graphics chip'].strays.every(r=>r.worst<=4),'More than driver rounding')
  console.log('All 37 other panels are pixel-identical in the exact comparison')
}finally{await browser.close()}
