import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
const set=process.argv[2]||'district'
const url=process.argv[3]||'http://127.0.0.1:1212'
const full=process.argv.includes('full')
const errors=[]
await mkdir('tmp',{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--use-angle=metal']})
try{
  const p=await browser.newPage({viewport:{width:1600,height:900}})
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error'){errors.push(m.text().slice(0,600));console.log(errors.at(-1))}})
  await p.goto(url,{waitUntil:'networkidle'})
  await p.click('#free')
  await p.waitForSelector('#hud',{timeout:45000})
  const key=k=>p.keyboard.press(k)
  const shot=async (name,ms=600)=>{
    await p.waitForTimeout(ms)
    await p.screenshot({path:'tmp/'+set+'-'+name+'.jpg',quality:96})
    console.log('captured',name,await p.locator('#district').innerText())
  }
  for(const [id,name] of Object.entries({old:'Old Dhaka',gulshan:'Gulshan',mirpur:'Mirpur'})){
    if(id!=='old'){
      await key('m')
      await p.selectOption('#destination',{label:name})
      await p.click('#travel')
      await p.waitForSelector('#hud')
    }
    await shot(id,1200)
    assert.ok((await p.locator('#district').innerText()).toLowerCase().includes(name.toLowerCase()))
    if(full){
      const fps=await p.evaluate(async()=>{const a=[];for(let i=0;i<56;i++)a.push(await new Promise(requestAnimationFrame));return 55000/(a[55]-a[0])})
      console.log('fps',fps)
      await key('f')
      await shot(id+'-foot')
      await p.keyboard.down('ArrowRight');await p.waitForTimeout(420);await p.keyboard.up('ArrowRight')
      await shot(id+'-shops')
      await key('f')
      await key('v');await key('v');await key('v')
      await shot(id+'-night',1900)
      await key('v');await key('v')
    }
  }
  assert.deepEqual(errors,[])
}finally{await browser.close()}
