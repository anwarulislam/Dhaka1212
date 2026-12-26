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
  const travel=async id=>{
    await key('m')
    await page.selectOption('#destination','visit-'+id)
    await page.click('#travel');await pause(700)
  }
  await travel('sadar')
  await key('g');await page.click('[data-tab=transit]');await shot('terminal')
  await page.click('[data-out=ferry-swim]')
  await pause(1600);await shot('swim')
  await page.keyboard.down('w');await page.keyboard.down('Space')
  await pause(2700);await shot('dive');await pause(3700)
  await page.keyboard.up('w');await page.keyboard.up('Space');await shot('gate')
  assert.match(await page.innerText('#hud'),/Ring 2/)
  await key('e');await pause(1000);await shot('landing')
  await key('g');await page.click('[data-tab=transit]');await page.click('[data-out=express-visit]');await shot('kamal')
  await key('g');await page.click('[data-tab=transit]');await page.click('[data-out=express]')
  await pause(3500);await shot('coach');await key('c');await shot('window');await key('c');await shot('train');await key('e');await pause(700);await shot('cox')
  assert.match(await page.innerText('#hud'),/Sugandha Point/)
  assert.equal((await wallet()).cash,335)
  assert.deepEqual(failures,[])
}finally{await browser.close();await rm(profile,{recursive:true,force:true})}
