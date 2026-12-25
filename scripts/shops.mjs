// Exercise the shipped game through its public controls in a fresh profile.
import {chromium,_electron} from 'playwright-core'
import {mkdir,mkdtemp,rm} from 'node:fs/promises'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'

await mkdir('tmp',{recursive:true})
const base=process.argv[2]||'http://127.0.0.1:1212/'
const profile=await mkdtemp(resolve('tmp/shops-'))
const mac=base==='mac'
const browser=mac?await _electron.launch({
  executablePath:resolve('release/DHAKA 1212-darwin-arm64/DHAKA 1212.app/Contents/MacOS/DHAKA 1212'),
  args:['--user-data-dir='+profile,'--mute-audio']
}):await chromium.launch({channel:'chrome',args:['--enable-gpu','--mute-audio',...(process.platform==='darwin'?['--use-angle=metal']:[])]})
const p=mac?await browser.firstWindow():await browser.newPage({viewport:{width:1440,height:850}})
const errors=[]
p.setDefaultTimeout(18000)
p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
const wallet=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('dhaka-free-wallet-v1')))
const shot=async name=>{
  await p.waitForTimeout(185)
  await p.screenshot({path:'tmp/shop-'+name+'.jpg',quality:91})
}
const key=k=>p.keyboard.press(k)
const go=async name=>{
  await key('m');await p.selectOption('#destination',name)
  await p.click('#travel')
  if(await p.isVisible('#speed strong'))await key('f')
  try{
    await p.keyboard.down('w')
    await p.waitForSelector('.store-marker.enter')
  }finally{await p.keyboard.up('w')}
  await key('e')
  await p.waitForSelector('.visit .clerk')
  await shot(name)
  await key('e')
  await p.waitForSelector('.counter')
  await shot(name+'-stock')
}
const back=async()=>{
  await key('Escape')
  await key('Escape')
  await p.waitForSelector('#mountButton')
  await key('f')
  await p.waitForSelector('#speed strong')
}
try{
  if(!mac)await p.goto(base,{waitUntil:'domcontentloaded',timeout:60000})
  // Existing v0.11 wallets retain their balance. The fresh ৳500 path is
  // covered separately by living-city.mjs.
  await p.evaluate(()=>localStorage.setItem('dhaka-free-wallet-v1',JSON.stringify({cash:1250})))
  await p.click('#free')
  await p.waitForSelector('#hud',{timeout:90000})
  await go('tea')
  await key('ArrowDown')
  assert.ok(await p.locator('[data-buy=singara]').evaluate(el=>document.activeElement===el))
  await key('Enter')
  assert.equal((await wallet()).cash,1215)
  await p.click('[data-tip]')
  await p.click('[data-question=local]')
  await p.locator('.live-caption').filter({hasText:/Mirpur/}).waitFor()
  await back()
  await go('tech')
  const pay=async()=>Number((await p.innerText('[data-job]')).split('৳').at(-1))
  const basePay=await pay()
  await p.click('[data-buy=dispatch]')
  assert.equal((await wallet()).cash,835)
  assert.ok(await p.isDisabled('[data-buy=dispatch]'))
  assert.ok(Math.abs(await pay()-basePay*1.25)<=1)
  await back()
  await go('garage')
  await p.click('[data-buy=tune]')
  assert.equal((await wallet()).cash,285)
  await p.click('[data-job]')
  await p.waitForSelector('.equipment')
  await key('m')
  assert.ok(await p.isDisabled('#travel'))
  await key('m')
  await key('p')
  await p.click('[data-id=cancelJob]')
  await p.waitForFunction(()=>!document.querySelector('.equipment').textContent.includes('Parcel'))
  await key('Escape')
  await p.click('[data-id=menu]')
  await p.click('#free')
  await p.waitForSelector('#hud')
  assert.match(await p.innerText('#cash'),/285/)
  assert.deepEqual((await wallet()).perks,['dispatch'])
  assert.deepEqual(errors,[])
  console.log('Passed three walk-in stores, dialogue, purchases, work order, cancellation and free-roam wallet reload.')
}catch(e){
  await shot('failure');throw e
}finally{
  await browser.close()
  await rm(profile,{recursive:true,force:true,maxRetries:4})
}
