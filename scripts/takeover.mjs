// Run against a fresh browser profile on the dev server or pass a game URL.
// Only visible controls drive this test, including the walk up Tatibazar.
import {chromium,_electron} from 'playwright-core'
import {mkdir,mkdtemp,rm} from 'node:fs/promises'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'

await mkdir('tmp',{recursive:true})
const mac=process.argv[2]==='mac'
const profile=mac?await mkdtemp(resolve('tmp/takeover-')):null
const browser=mac?await _electron.launch({
  executablePath:resolve('release/DHAKA 1212-darwin-arm64/DHAKA 1212.app/Contents/MacOS/DHAKA 1212'),
  args:['--user-data-dir='+profile,'--mute-audio']
}):await chromium.launch({
  channel:'chrome',headless:true,
  args:['--enable-gpu','--mute-audio',...(process.platform==='darwin'?['--use-angle=metal']:[])],
})
try{
  const page=mac?await browser.firstWindow():await browser.newPage({viewport:{width:1280,height:800}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  const snap=name=>page.screenshot({path:'tmp/takeover-'+name+'.jpg',quality:92})
  const press=key=>page.keyboard.press(key)
  const label=text=>page.locator('#mountButton').filter({hasText:text}).waitFor({timeout:20000})
  const forward=async check=>{
    await page.keyboard.down('w')
    try{await check()}finally{await page.keyboard.up('w')}
  }
  if(!mac)await page.goto(process.argv[2]||'http://127.0.0.1:1212/')
  await page.click('#free')
  await page.waitForSelector('#hud',{timeout:90000})
  await press('f')
  await label(/Enter bike/i)
  await forward(()=>label(/Pull out driver/i))
  await snap('approach')
  await press('f')
  await page.waitForSelector('#mountButton',{state:'hidden'})
  await page.waitForTimeout(730)
  await snap('extract')
  await label(/Steal sedan/i)
  await press('j')
  await page.locator('#health').filter({hasText:/Hit × 1/i}).waitFor()
  await snap('fight')
  await press('f')
  await page.locator('#speed').filter({hasText:/sedan/i}).waitFor()
  await forward(()=>page.waitForFunction(()=>Number(document.querySelector('#speed strong')?.textContent)>=14))
  await snap('escape')
  assert.match(await page.innerText('#heat'),/^(?:WANTED|SPOTTED|REPORTED|DISPATCHED|SEARCH \d+s)\s+◆/i)
  assert.deepEqual(errors,[])
  console.log('Passed on foot approach, driver extraction, melee hit, police response and escape in the sedan')
}finally{
  await browser.close()
  if(profile)await rm(profile,{recursive:true,force:true,maxRetries:4})
}
