import {_electron} from 'playwright-core'
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {mkdtemp} from 'node:fs/promises'
const profile=await mkdtemp(resolve('tmp/perf-mac-'))
const dev=process.argv.includes('preview')
const executablePath=resolve(dev?'node_modules/electron/dist/Electron.app/Contents/MacOS/Electron':'release/DHAKA 1212-darwin-arm64/DHAKA 1212.app/Contents/MacOS/DHAKA 1212')
const mac=await _electron.launch({executablePath,args:['--user-data-dir='+profile,...dev?[resolve('tmp/bench/main.cjs')]:[]],timeout:25000})
try{
  const p=await mac.firstWindow()
  const errors=[]
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,400))})
  p.on('pageerror',e=>errors.push(e.message))
  await p.waitForSelector('#free')
  const start=Date.now()
  await p.click('#free');await p.waitForSelector('#hud',{timeout:45000})
  console.log('start ms',Date.now()-start)
  const key=k=>p.keyboard.press(k)
  async function shot(name,wait=400){
    await p.waitForTimeout(wait)
    await p.screenshot({path:'tmp/mac04-'+name+'.jpg',quality:95})
  }
  for(const [tag,here] of Object.entries({old:'Old Dhaka',gulshan:'Gulshan',mirpur:'Mirpur'})){
    if(tag!=='old'){
      await key('m')
      await p.selectOption('#destination',{label:here})
      await p.click('#travel')
    }
    await shot(tag,1200)
    assert.ok((await p.locator('#district').innerText()).toLowerCase().includes(here.toLowerCase()))
    const info=await p.evaluate(async()=>{
      const times=[]
      for(let i=0;i<=80;i++)times.push(await new Promise(requestAnimationFrame))
      return [+(80000/(times[80]-times[0])).toFixed(2),document.querySelector('#game canvas').width,devicePixelRatio]
    })
    console.log(here,'fps, width, device scale',info)
    if(tag==='old'){
      await key('f')
      await p.waitForFunction(()=>/on foot/i.test(document.getElementById('speed').textContent))
      await key('f')
      await p.waitForFunction(()=>/bike/i.test(document.getElementById('speed').textContent))
    }
  }
  assert.deepEqual(errors,[])
}finally{await mac.close()}
