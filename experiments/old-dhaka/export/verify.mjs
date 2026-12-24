// Optional GLB round-trip check from the project root after export-scene.mjs.
import {createServer} from 'vite'
import {chromium} from 'playwright-core'
import {readFile,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const base='tmp/compare12/assets'
const meta=JSON.parse(await readFile(resolve(base,'metadata.json')))
const server=await createServer({logLevel:'error',server:{host:'127.0.0.1',port:1493,hmr:false,open:false}})
let browser
try{
  await server.listen()
  browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--mute-audio',...(process.platform==='darwin'?['--use-angle=metal']:[])]})
  const page=await browser.newPage({viewport:{width:1600,height:900},deviceScaleFactor:1})
  page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,220))})
  await page.route('**/preview-local.html',r=>r.fulfill({contentType:'text/html',body:'<html><body style="margin:0"></body></html>'}))
  for(const id of ['street','tea']){
    await page.goto(server.resolvedUrls.local[0]+'preview-local.html')
    const m=meta[id]
    const counts=await page.evaluate(async ({id,m,base})=>{
      const {preview}=await import('/experiments/old-dhaka/export/preview.mjs')
      return preview(id,m,'/'+base+'/')
    },{id,m,base})
    for(const key of ['materials','triangles','vertices'])assert.equal(counts[key],m.counts[key],id+' '+key)
    await page.screenshot({path:resolve(base,id+'-roundtrip.jpg'),quality:94})
    console.log(id,counts)
  }
}finally{await browser?.close();await server.close()}
