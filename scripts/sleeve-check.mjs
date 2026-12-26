// Play a complete route through public controls in a disposable profile.
import {chromium,_electron} from 'playwright-core'
import {mkdir,mkdtemp,rm} from 'node:fs/promises'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'

const url=process.argv[2]||'http://127.0.0.1:5397/'
const mac=url.endsWith('/DHAKA 1212'),red=process.argv[3]==='red',missed=process.argv[3]==='missed'
const performance=process.argv.includes('--performance')
const dir='tmp/living-check/'+(mac?'mac':'chrome')+(red?'-red':missed?'-missed':'')+(performance?'-performance':'')
await mkdir(dir,{recursive:true})
const profile=await mkdtemp(resolve('tmp/living-check/profile-'))
const browser=mac?await _electron.launch({executablePath:resolve(url),timeout:90000,args:['--user-data-dir='+profile,'--mute-audio',
  ...(performance?['--force-device-scale-factor=1']:[])]}):
  await chromium.launch({channel:'chrome',args:['--enable-gpu','--mute-audio',...(process.platform==='darwin'?['--use-angle=metal']:[])]})
const page=mac?await browser.firstWindow({timeout:90000}):await browser.newPage({viewport:{width:1280,height:720}})
const errors=[]
page.on('pageerror',e=>{console.log(e.stack);errors.push(e.message)})
page.setDefaultTimeout(26000)
const key=k=>page.keyboard.press(k)
const click=s=>page.locator(s+':visible').first().click()
const tap=k=>click('[data-id="'+k+'"]')
const deal=k=>click('[data-deal="'+k+'"]')
const say=k=>click('[data-action="'+k+'"]')
const wallet=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('dhaka-free-wallet-v1')))
const stage=async expected=>assert.equal((await wallet()).ledger.sleeve.stage,expected)
async function shot(name){
  await page.waitForTimeout(360)
  await page.screenshot({path:dir+'/'+name+'.jpg',quality:89})
  console.log(name)
}
async function phone(){
  await key('p');await tap('living')
}
async function onFoot(person,direction){
  if(direction)await page.keyboard.down(direction)
  try{await page.waitForFunction(name=>document.querySelector('#prompt').textContent.includes('Talk to '+name),person)}
  finally{if(direction)await page.keyboard.up(direction)}
  await key('e')
  await page.waitForSelector('#foot-talk')
}
try{
  if(!mac)await page.goto(url)
  await page.waitForSelector('#free',{timeout:90000})
  if(performance){
    await page.setViewportSize({width:960,height:600})
    await click('#settings');await page.selectOption('#quality','Performance');await key('Escape')
  }
  console.log('Title menu ready')
  await click('#free');await page.waitForSelector('#hud',{timeout:performance?210000:90000})
  console.log('Street ready')
  await phone();await shot('city-life')
  if(missed){
    await tap('buses');await page.waitForSelector('[data-id^="line:"]');await tap('back')
    await tap('sleeve:airport');await onFoot('Runa');await say('photo')
    await page.waitForFunction(()=>document.querySelector('.ft-photo').naturalWidth>0)
    await shot('old-photo');await say('seek');await stage('search')
    await say('miss');await stage('missed')
    await phone();await tap('sleeve:market')
    await key('m');await click('[data-guest="0"]')
    await deal('stitch-price');await shot('fitting')
    const before=(await wallet()).cash
    await deal('stitch-fit');await stage('paid')
    assert.equal((await wallet()).cash,before-80)
    await deal('stitch-wear');assert.equal((await wallet()).cash,before-80)
    await shot('paid')
  }else await reunion()
  assert.deepEqual(errors,[])
}catch(e){
  console.log(e.message)
  await shot('failure').catch(()=>{})
  console.log(await page.locator('body').innerText().then(t=>t.slice(-750)).catch(()=>'Could not read page'))
  throw e
}finally{
  await browser.close()
  await rm(profile,{recursive:true,force:true,maxRetries:4})
}

async function reunion(){
  await tap('sleeve:market')
  await key('m');await click('[data-guest="0"]');await deal('fetch')
  await deal('pack-design');await key('Escape');await click('[data-bz=return]')
  await deal('give');await stage('choose');await shot('choose')
  await deal('stitch-'+(red?'red':'blue'));await stage('ready');await shot('pattern')
  await key('Escape');await key('Escape')
  await key('p');await tap('saves');await tap('write:1')
  await page.waitForSelector('.alap output');await tap('today');await tap('living')
  await shot('voice-note');await tap('sleeve:airport')
  await onFoot('Runa');await shot('arrivals')
  await say('seek');await say('clue');await key('Escape')
  await stage('search');await shot('search')
  await onFoot('Rupa',red?'a':'d')
  await shot('found');await say('recognise');await key('Escape')
  await stage('found')
  const back=red?'d':'a'
  await page.keyboard.down(back)
  try{await page.waitForFunction(()=>document.querySelector('#prompt').textContent.includes('Runa'))}
  finally{await page.keyboard.up(back)}
  await page.waitForFunction(()=>document.querySelector('#prompt').textContent.includes('Talk to Runa'))
  await key('e');await say('reunite');await shot('together')
  await stage('reunited')
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('dhaka-tailoring-v1'))[0].embroidery),red?'red':'blue')
  await key('Escape');await key('p');await tap('saves');await tap('slot:1');await tap('restore:1')
  await page.waitForSelector('.alap',{state:'hidden'})
  await stage('ready')
  assert.ok(!await page.evaluate(()=>JSON.parse(localStorage.getItem('dhaka-tailoring-v1'))[0].embroidery))
  await key('p');await tap('saves');await tap('slot:previous');await tap('restore:previous')
  await page.waitForSelector('.alap',{state:'hidden'})
  await stage('reunited');await shot('restored')
}
