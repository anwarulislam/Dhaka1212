// Public controls only. Runs the same journey through a browser build or the
// packaged Apple Silicon app, in a disposable profile with an empty wallet.
import {chromium,_electron} from 'playwright-core'
import {mkdir,mkdtemp,rm} from 'node:fs/promises'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'

const url=process.argv[2]||'http://127.0.0.1:5360/',mac=url==='mac'
const dir='tmp/immersive/'+(mac?'desktop':'web')
await mkdir(dir,{recursive:true})
const profile=await mkdtemp(resolve('tmp/test-living-'))
const browser=mac?await _electron.launch({
  executablePath:resolve('release/DHAKA 1212-darwin-arm64/DHAKA 1212.app/Contents/MacOS/DHAKA 1212'),
  args:['--user-data-dir='+profile,'--mute-audio']
}):await chromium.launch({channel:'chrome',args:['--enable-gpu','--mute-audio',...(process.platform==='darwin'?['--use-angle=metal']:[])]})
const page=mac?await browser.firstWindow():await browser.newPage({viewport:{width:1400,height:860}})
const failures=[]
page.on('pageerror',e=>{console.log(e.stack);failures.push(e.message)})
page.on('console',msg=>{if(msg.type()==='error'){console.log(msg.text().slice(0,320));if(msg.text().includes('Shader Error'))failures.push('Shader error')}})
page.setDefaultTimeout(40000)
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
  await shot('old-dhaka')
  await key('p');await shot('apps')
  await tap('saves');await tap('write:1');await tap('slot:1');await shot('saves');await tap('today')
  await tap('money');await tap('payin:50');await pause(500)
  assert.equal((await wallet()).cash,450)
  await tap('today');await tap('saves');await tap('slot:1');await tap('restore:1');await pause(1200)
  await shot('restored');assert.equal((await wallet()).cash,500)
  await key('p');await tap('saves');await tap('slot:previous');await tap('restore:previous');await pause(1200)
  assert.equal((await wallet()).cash,450)

  await key('p');await tap('ride');await tap('buses');await shot('buses')
  await tap('line:raida');await shot('raida')
  await tap('from:7');await tap('passenger:9');await pause(2600)
  await shot('kuril')
  await key('c');await key('c');await key('c');await shot('window-seat');await key('e');await pause(1000)
  await page.waitForSelector('#speed span:text("On foot")')
  await key('p');await tap('work');await tap('buses');await tap('line:balaka');await tap('flip')
  await shot('balaka')
  await tap('from:0');await tap('drivebus');await pause(1500);await shot('balaka-shift')
  assert.match(await page.locator('#hud').innerText(),/Balaka/i)
  assert.deepEqual(failures,[])
}finally{
  await browser.close();await rm(profile,{recursive:true,force:true})
}
