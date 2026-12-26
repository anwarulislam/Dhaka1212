// Public controls only. Runs the same journey through a browser build or the
// packaged Apple Silicon app, in a disposable profile with an fresh wallet.
import {chromium,_electron} from 'playwright-core'
import {mkdir,mkdtemp,rm} from 'node:fs/promises'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'

const url=process.argv[2]||'http://127.0.0.1:5361/',mac=url==='mac'
const dir='tmp/gateway/'+(mac?'desktop':'web')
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
const tap=k=>page.locator('[data-out="'+k+'"]:visible').first().click()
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
  const use=async id=>{await key('e');await tap('link-'+id);await pause(850)}
  const arrive=async()=>{await key('e');await pause(860)}
  const open=async()=>{await key('g');await page.click('[data-tab=transit]')}
  const move=async(k,ms)=>{await page.keyboard.down(k);await pause(ms);await page.keyboard.up(k)}
  await travel('terminal-3');await shot('terminal-3')
  await key('e');await shot('links')
  await tap('link-shuttle-airport-rail');await pause(2900)
  await shot('shuttle')
  assert.match(await page.innerText('#speed'),/Airport Shuttle/i)
  await key('c');await shot('shuttle-aisle')
  await arrive();await shot('biman-bandar')
  assert.equal((await wallet()).cash,500)
  const walkUntil=async text=>{
    await page.keyboard.down('Shift')
    await page.keyboard.down('w')
    try{
      await page.locator('#prompt').filter({hasText:text}).waitFor({state:'visible'})
    }finally{
      await page.keyboard.up('w');await page.keyboard.up('Shift')
    }
  }
  await walkUntil('Local train')
  await shot('station-entrance')
  await key('e');await shot('train-tickets')
  await tap('link-train-kamalapur-rail');await pause(2900)
  await shot('local-aisle');await key('c');await shot('window')
  await key('c');await shot('local-exterior')
  assert.match(await page.innerText('#speed'),/Dhaka Local/i)
  await key('c');await shot('locomotive')
  await arrive();await shot('kamalapur-platform')
  assert.equal((await wallet()).cash,470)
  await use('train-airport-rail');await key('q');await pause(950)
  assert.match(await page.innerText('#hud'),/Tejgaon/i)
  await shot('tejgaon')
  await use('train-banani-rail');await arrive();await shot('banani')
  assert.equal((await wallet()).cash,425)
  await use('area-0');await shot('feeder');await arrive();await shot('old-dhaka')
  assert.equal((await wallet()).cash,395)
  await key('m');await page.selectOption('#destination','visit-tsc');await key('m')
  await open();await tap('link-pin');await pause(1100);await arrive();await shot('map-pin')
  assert.equal((await wallet()).cash,365)
  for(const id of ['kamalapur-rail','airport-mosque','t1','t2','airport']){await travel(id);await shot(id)}
  await use('drive')
  await move('w',2500);await shot('flyover')
  await key('f');await pause(2400);await shot('on-foot')
  await page.waitForSelector('#speed span:text("On foot")')
  await travel('terminal-3')
  await walkUntil('Watch the apron');await shot('aircraft')
  assert.deepEqual(failures,[])
  console.log('PASS · airport, local train, transfer, feeder, flyover')
}catch(e){
  console.log((await page.innerText('body').catch(()=>'' )).slice(-1050))
  await shot('failure').catch(()=>{})
  throw e
}finally{
  await browser.close()
  await rm(profile,{recursive:true,force:true})
}
