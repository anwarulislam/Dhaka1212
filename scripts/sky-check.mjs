// Public controls only. Runs the same journey through a browser build or the
// packaged Apple Silicon app, in a disposable profile with a fresh wallet.
import {chromium,_electron} from 'playwright-core'
import {mkdir,mkdtemp,rm} from 'node:fs/promises'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'

const url=process.argv[2]||'http://127.0.0.1:5361/',mac=url==='mac'
const dir='tmp/sky/'+(mac?'desktop':'web')
await mkdir(dir,{recursive:true})
const profile=await mkdtemp(resolve('tmp/test-sky-'))
const browser=mac?await _electron.launch({
  executablePath:resolve('release/DHAKA 1212-darwin-arm64/DHAKA 1212.app/Contents/MacOS/DHAKA 1212'),
  args:['--user-data-dir='+profile,'--mute-audio']
}):await chromium.launch({channel:'chrome',args:['--enable-gpu','--mute-audio',...(process.platform==='darwin'?['--use-angle=metal']:[])]})
const page=mac?await browser.firstWindow():await browser.newPage({viewport:{width:1600,height:900}})
const failures=[]
page.on('pageerror',e=>{console.log(e.stack);failures.push(e.message)})
page.on('console',msg=>{if(msg.type()==='error'){console.log(msg.text().slice(0,320));if(msg.text().includes('Shader Error'))failures.push('Shader error')}})
page.setDefaultTimeout(40000)
const key=k=>page.keyboard.press(k)
const tap=k=>page.locator('[data-out="'+k+'"]:visible').first().click()
const wallet=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('dhaka-free-wallet-v1')))
const pause=ms=>page.waitForTimeout(ms)
const shot=async name=>{await pause(300);await page.screenshot({path:dir+'/'+name+'.jpg',quality:94});console.log(name)}
const start=async()=>{
  await page.click('#free')
  await page.waitForSelector('#hud',{timeout:70000})
  await pause(1000)
}
const until=async(selector,pattern,timeout=12500)=>{
  await page.locator(selector).filter({hasText:pattern}).waitFor({state:'visible',timeout})
}
const travel=async id=>{
  await key('m')
  await page.selectOption('#destination',id)
  await page.click('#travel')
  await page.waitForSelector('#panel',{state:'hidden'})
  await pause(480)
}
const hold=async(k,ms)=>{
  await page.keyboard.down(k)
  try{await pause(ms)}finally{await page.keyboard.up(k)}
}
async function dine(area,digital){
  await travel('visit-dine-'+area)
  const before=(await wallet()).cash
  await shot(area+'-outside')
  await page.keyboard.down('w')
  try{await until('#prompt',/Sit at table/i,5500)}finally{await page.keyboard.up('w')}
  await key('e')
  await until('#prompt',digital?/Scan table QR/i:/menu book/i)
  await shot(area+'-table')
  await key('e')
  if(digital){
    await page.waitForSelector('[data-scan-confirm]')
    await shot('menu-scan')
    await key('Enter')
  }
  await page.waitForSelector('.dn-book')
  assert.equal(await page.locator('.dn-item').count(),8)
  await page.click('[data-dish="coffee"]')
  if(!digital)await page.click('[data-dish="singara"]')
  const bill=Number((await page.innerText('.dn-order')).replace(/[^0-9]/g,''))
  assert.ok(bill>=125&&bill<=before)
  await shot(area+'-menu')
  await key('Enter')
  await until('#prompt',/finish meal/i)
  await pause(digital?5150:5800)
  await shot(area+'-order')
  await until('#prompt',digital?/Scan table QR/i:/menu book/i,24000)
  assert.equal((await wallet()).cash,before-bill)
  await key('y')
  await until('#prompt',/Sit at table/i)
}
try{
  if(!mac)await page.goto(url)
  await page.click('#settings')
  await page.selectOption('#weather','Daylight')
  await page.selectOption('#quality',mac?'Ultra+':'High')
  await page.selectOption('#road','Polished')
  await key('Escape')
  await start()
  await shot('tatibazar')
  await travel('2')
  await shot('gulshan-avenue')
  await key('m')
  assert.equal(await page.locator('option[value^="cycle-"]').count(),30)
  assert.equal(await page.locator('option[value^="visit-dine-"]').count(),14)
  await key('m')
  await travel('cycle-1')
  await until('#prompt',/scan cycle/i)
  await shot('chaka')
  await key('e')
  await page.waitForSelector('[data-scan-confirm]')
  await shot('unlock')
  await key('Escape')
  assert.equal((await wallet())?.cash??500,500)
  await key('e')
  await page.click('[data-scan-confirm]')
  await until('#speed',/cycle/i)
  assert.equal((await wallet()).cash,480)
  await page.keyboard.down('w')
  await pause(970)
  await shot('pedal')
  await page.keyboard.up('w')
  await hold('Space',1100)
  await key('f');await until('#speed',/on foot/i)
  await key('f');await until('#speed',/cycle/i)
  await travel('cycle-3')
  await until('#prompt',/return cycle/i)
  await key('e');await until('#speed',/on foot/i)
  assert.equal((await wallet()).cash,490)
  await dine('bangshal',false)
  await dine('gulshan',true)
  await travel('fly-plane')
  await until('#prompt',/board .*airplane/i)
  await shot('airfield')
  await key('e')
  await until('#speed',/plane/i)
  await page.keyboard.down('w')
  await until('#mission',/airborne/i,24000)
  await hold('Shift',2350)
  await page.keyboard.up('w')
  assert.ok(Number(await page.innerText('#metres'))>1)
  await shot('meghna')
  await key('c');await shot('pilots-view')
  await key('c');await hold('d',1700);await shot('banking')
  await key('x')
  await until('#mission',/landing assist/i)
  await key('r')
  await until('#speed',/on foot/i)
  await key('g')
  await page.click('[data-tab=transit]')
  await tap('fly-helicopter')
  await until('#prompt',/board .*helicopter/i)
  await key('e');await until('#speed',/helicopter/i)
  await hold('Shift',4310)
  await hold('w',2000)
  assert.ok(Number(await page.innerText('#metres'))>1)
  await shot('shalik')
  await key('x')
  await until('#mission',/landed/i,45000)
  await shot('touchdown')
  await key('e');await until('#speed',/on foot/i)
  await travel('10');await shot('mirpur')
  await key('v');await pause(1900)
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('dhaka-settings')).weather),'After rain')
  await shot('after-rain')
  assert.deepEqual(failures,[])
  console.log('PASS · bicycle, paper and QR menus, coffee, plane, helicopter and streets')
}catch(e){
  console.log((await page.innerText('body').catch(()=>'' )).slice(-1050))
  await shot('failure').catch(()=>{})
  throw e
}finally{
  await browser.close()
  await rm(profile,{recursive:true,force:true})
}
