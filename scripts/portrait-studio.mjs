// Draw a sheet of characters.
//   node scripts/portrait-studio.mjs name 'who:view:pose,who:view:pose' [--baseline|--both] [--cols=4] [--w=480] [--h=600]
// Add "~" after the name of a person for the street level of detail.
import {mkdirSync,writeFileSync} from 'node:fs'
import {gpu,serve,launch,useBaseline} from './portrait-page.mjs'

const args=process.argv.slice(2),flags=args.filter(a=>a.startsWith('--')),[name='sheet',list='oishi:front']=args.filter(a=>!a.startsWith('--'))
const flag=(key,fallback)=>flags.find(f=>f.startsWith('--'+key+'='))?.split('=')[1]??fallback
const cells=list.split(',').map(s=>{
  const [who,view,pose,wait]=s.split(':')
  return {who:who.replace('~',''),close:!who.endsWith('~'),view:view||'front',pose:pose||'idle',wait:+(wait||0)}
})
const dir='tmp/portrait/shots';mkdirSync(dir,{recursive:true})
// --both draws the released look and the new one in a single turn on the graphics chip.
const passes=flags.includes('--both')?[true,false]:[flags.includes('--baseline')]
await gpu(async()=>{
  const server=await serve(),browser=await launch()
  try{
    const w=+flag('w',480),h=+flag('h',600),cols=+flag('cols',4)
    for(const baseline of passes){
      const page=await browser.newPage({viewport:{width:1200,height:800}})
      // Stop at the first error instead of waiting for a page that will never be ready.
      const broken=new Promise((_,fail)=>{
        page.on('pageerror',e=>fail(e))
        page.on('console',m=>{
          if(/generated look/.test(m.text()))console.log(m.text())
          if(m.type()!=='error'||/favicon/.test(m.location()?.url))return
          console.log(m.text().slice(0,1500),m.location()?.url??'')
          if(/status of 500/.test(m.text()))fail(Error('A module did not load'))
        })
      })
      broken.catch(()=>{})
      if(baseline)await useBaseline(page)
      await page.goto(server.url+'scripts/portrait-studio.html')
      await Promise.race([broken,page.waitForFunction('window.ready',null,{timeout:20000})])
      const info=await page.evaluate(o=>sheet(o),{cells,cols,w,h,wire:flags.includes('--wire'),light:flag('light','day'),time:+flag('time',1.2)})
      const url=await page.evaluate(()=>renderer.domElement.toDataURL('image/jpeg',.93))
      const file=dir+'/'+name+(baseline?'-before':'')+'.jpg'
      writeFileSync(file,Buffer.from(url.split(',')[1],'base64'))
      const seen=new Map(info.map(i=>[i.who+(i.close?'':'~'),i]))
      console.log(file,[...seen].map(([who,i])=>who+' '+i.triangles).join(', '))
      await page.close()
    }
  }finally{await browser.close();await server.close()}
})
