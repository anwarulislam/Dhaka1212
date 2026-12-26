// Public controls only. Runs the same journey through a browser build or the
// packaged Apple Silicon app, in a disposable profile with an empty wallet.
import {chromium,_electron} from 'playwright-core'
import {mkdir,mkdtemp,rm} from 'node:fs/promises'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'

const url=process.argv[2]||'http://127.0.0.1:5255/',mac=url==='mac'
const dir='tmp/para/'+(mac?'desktop':'web')
await mkdir(dir,{recursive:true})
const profile=await mkdtemp(resolve('tmp/test-living-'))
const browser=mac?await _electron.launch({
  executablePath:resolve('release/DHAKA 1212-darwin-arm64/DHAKA 1212.app/Contents/MacOS/DHAKA 1212'),
  args:['--user-data-dir='+profile,'--mute-audio']
}):await chromium.launch({channel:'chrome',args:['--enable-gpu','--mute-audio',...(process.platform==='darwin'?['--use-angle=metal']:[])]})
const page=mac?await browser.firstWindow():await browser.newPage({viewport:{width:1400,height:860}})
const failures=[]
page.on('pageerror',e=>{console.log(e.stack);failures.push(e.message)})
page.on('console',msg=>{if(msg.type()==='error')console.log(msg.text().slice(0,320))})
page.setDefaultTimeout(13000)
const key=k=>page.keyboard.press(k)
const tap=k=>page.locator('[data-id="'+k+'"]:visible').first().click()
const wallet=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('dhaka-free-wallet-v1')))
const pause=ms=>page.waitForTimeout(ms)
const shot=async name=>{await pause(300);await page.screenshot({path:dir+'/'+name+'.jpg',quality:90});console.log(name)}
const start=async()=>{
  await page.click('#free')
  await page.waitForSelector('#hud',{timeout:70000})
  await pause(1000)
}
try{
  if(!mac)await page.goto(url)
  await start()
  await shot('street')
  assert.equal((await wallet()).cash,500)
  await key('p');await shot('alap')
  await tap('money');await tap('payin:50')
  assert.equal((await wallet()).ledger.bank,50)
  await tap('payout:50');await key('Escape')
  await tap('trade');await tap('unit:tong');await tap('open:tong');await shot('trade')
  assert.equal((await wallet()).ledger.units.tong.stock,8)
  assert.equal((await wallet()).cash,190)
  await tap('today')
  for(const app of ['home','sell','news','feed','msg','calls','camera','city','kit']){await tap(app);await tap('today')}
  await tap('work');await tap('job:food');await pause(400);await key('e');await shot('shift')
  await key('p');await tap('end');await key('p')
  await tap('auto');await tap('cab');await shot('cockpit')
  await key('c');await key('f');await pause(600)
  await page.waitForSelector('#speed span:text("On foot")')
  await key('p');await tap('auto');await tap('cab')
  await page.mouse.move(450,260);await page.mouse.down()
  await page.mouse.move(451,600,{steps:9});await page.mouse.up()
  await shot('feet')
  await key('c');await key('p');await tap('camera');await tap('selfie');await key('f');await shot('selfie')
  await key('Escape')
  await key('p');await tap('food');await tap('meal:chai');await shot('courier')
  assert.equal((await wallet()).cash,170)
  await page.waitForFunction(()=>document.body.innerText.includes('Collect Milk tea')||document.body.innerText.includes('Meet your courier'),{},{timeout:45000})
  await key('e');await pause(720);await shot('tea')
  await key('p');await tap('ride')
  await tap('to:tsc');await shot('fare');await tap('hireRide:bike')
  await pause(600);await shot('riding');await key('e')
  await page.waitForSelector('#speed span:text("On foot")')
  await key('p');await tap('games');await shot('games');await key('Escape')
  await tap('exit')
  await key('m');await page.waitForSelector('#destination')
  const options=await page.locator('#destination option').evaluateAll(o=>o.map(v=>v.value))
  console.log('Sites',options.length)
  for(const site of ['visit-kamalapur-rail','visit-heritage-court','visit-jamuna','visit-sarobar','visit-airport']){
    assert.ok(options.includes(site),site)
    await page.selectOption('#destination',site)
    await page.click('#travel');await pause(650);await shot(site)
    await key('m')
  }
  await key('Escape')
  if(!mac){
    await page.setViewportSize({width:390,height:844});await key('p');await shot('mobile')
    assert.ok(await page.locator('.alap-scroll').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
    await page.reload();await start()
    assert.equal((await wallet()).ledger.units.tong.stock,8)
  }
  assert.deepEqual(failures,[])
  console.log('PASS · game, phone, bank, business, navigation, delivery, photography, cab, first person')
}catch(error){
  await shot('error').catch(()=>{})
  console.error((await page.locator('body').innerText()).slice(-650))
  throw error
}finally{
  await browser.close()
  await rm(profile,{force:true,recursive:true})
}
