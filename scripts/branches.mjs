// node scripts/branches.mjs [http://127.0.0.1:1212/ | mac] [electron]
// Exercise normal menus and movement in a fresh profile. Only read the wallet.
import {chromium,_electron} from 'playwright-core'
import {mkdir,mkdtemp,rm} from 'node:fs/promises'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'

await mkdir('tmp',{recursive:true})
const base=process.argv[2]||'http://127.0.0.1:1212/'
const mac=base==='mac'
const desktop=!mac&&process.argv[3]==='electron'
const profile=await mkdtemp(resolve('tmp/branch-profile-'))
const browser=mac?await _electron.launch({
  executablePath:resolve('release/DHAKA 1212-darwin-arm64/DHAKA 1212.app/Contents/MacOS/DHAKA 1212'),
  args:['--user-data-dir='+profile,'--mute-audio']
}):desktop?await _electron.launch({
  args:[resolve('scripts/branches-desktop.cjs'),'--user-data-dir='+profile,'--mute-audio']
}):await chromium.launch({channel:'chrome',args:['--enable-gpu','--mute-audio',...(process.platform==='darwin'?['--use-angle=metal']:[])]})
const p=mac||desktop?await browser.firstWindow():await browser.newPage({viewport:{width:1440,height:850}})
const errors=[]
const voices=new Set()
p.setDefaultTimeout(18000)
p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
p.on('response',response=>{
  const track=new URL(response.url()).pathname.match(/\/audio\/shops\/(\w+)\.mp3$/)
  if(track&&response.ok())voices.add(track[1])
})
const wallet=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('dhaka-free-wallet-v1')))
const key=k=>p.keyboard.press(k)
const pay=async()=>Number((await p.innerText('[data-job]')).split('৳').at(-1).replaceAll(',',''))
const shot=name=>p.screenshot({path:'tmp/branch-'+(mac||desktop?'desktop-':'')+name+'.jpg',quality:90})
const tour=[
  ['garage','Mirpur Motors','paint',220],
  ['tea','Haji Tea House','singara',35],
  ['tech','Byte Bazaar','dispatch',380],
  ['pharmacy','Ibn Sina Pharmacy','saline',30],
  ['books','Pathak Shamabesh','zine',70],
  ['tailor','Rong Tailors','dye',145],
  ['bakery','Prince of Wales Bakery','gift',110],
  ['gym','Iron Club','shake',75],
  ['hotel','Hotel Melody','night',90],
  ['bakery-0','Hare Krishna Bakery','rosh',25]
]
const visited=[]
let cash=1250
async function visit(id,name,product,price){
  await key('m')
  if(id.includes('-'))await p.selectOption('#shopArea',id.split('-')[1])
  await p.selectOption('#destination',id)
  await p.click('#travel')
  if(await p.isVisible('#speed strong')){
    await key('f')
    try{
      await p.keyboard.down('w')
      await p.waitForSelector('.store-marker.enter')
    }finally{await p.keyboard.up('w')}
  }else await p.waitForSelector('.store-marker.enter')
  const player=['Rafi','Nila','Babu'][visited.length%3]
  await key(String(visited.length%3+1))
  if((await p.textContent('.store-marker')).includes('Closed')){
    await key('e')
    await p.waitForFunction(()=>document.querySelector('.store-marker').textContent.includes('Enter'))
  }
  await key('e')
  await p.waitForSelector('.visit .clerk')
  visited.push(id)
  assert.deepEqual((await wallet()).visited,visited)
  assert.equal(await p.textContent('.nameplate strong'),name)
  if(id==='bakery-0')assert.match(await p.textContent('.nameplate small'),/Old Dhaka/)
  await key('e')
  await p.waitForSelector('.counter')
  const hello=await p.textContent('.clerk-line')
  const fee=await pay()
  assert.ok(fee>0)
  await p.click('[data-tip]')
  await p.click('[data-question=local]')
  const reply=await p.textContent('.clerk-line')
  assert.notEqual(reply,hello)
  assert.doesNotMatch(reply,/undefined/)
  assert.match(reply,/[অ-হ]/)
  // Let both sides speak. The counter text alone appears before the audio plays.
  const keeper=await p.textContent('.clerk-line b')
  for(const name of [player,keeper]){
    await p.waitForFunction(speaker=>{
      const el=document.querySelector('.live-caption')
      return !el.hidden&&el.querySelector('b').textContent===speaker
    },name)
    const words=await p.textContent('.live-caption span')
    assert.match(words,/[অ-হ]/)
    if(name===keeper)assert.equal(reply,keeper+' '+words)
  }
  if(!mac){
    assert.ok(voices.has(player.toLowerCase()),player+' recording')
    assert.ok(voices.has(id.split('-')[0]),keeper+' recording')
  }
  await shot(id)
  await p.click('[data-tip]')
  if(product==='dye'||product==='paint'){
    await p.click('[data-paint="2"]')
    assert.equal(await p.getAttribute('[data-paint="2"]','aria-pressed'),'true')
  }
  const posted=Number((await p.innerText('[data-buy='+product+'] b')).replace('৳','').replaceAll(',',''))
  assert.ok(posted>=price*.72&&posted<=price*1.25,'posted price for '+product)
  if(product==='singara'){
    await key('ArrowDown')
    assert.ok(await p.locator('[data-buy=singara]').evaluate(el=>document.activeElement===el))
    await key('Enter')
  }else await p.click('[data-buy='+product+']')
  const state=await wallet()
  cash-=posted
  assert.equal(state.cash,cash,product+' payment')
  if(product==='zine')assert.equal(state.rep,150)
  if(product==='dye')assert.deepEqual(state.outfits,[null,null,0xf6e6cc])
  if(product==='gift')assert.equal(await pay(),fee+200)
  if(product==='dispatch')assert.ok(Math.abs(await pay()-fee*1.25)<=1)
  await key('Escape')
  await key('Escape')
  await p.waitForSelector('#mountButton')
  if(product==='singara')await p.waitForSelector('.equipment:has-text("Sprint +")')
  if(product==='night'){
    await key('Escape')
    await p.click('[data-id=settings]')
    assert.equal(await p.inputValue('#weather'),'Night')
    await key('Escape')
    await key('Escape')
  }
  console.log('Passed',id,product,'· ৳'+cash+' remaining')
}
try{
  if(!mac)await p.goto(base,{waitUntil:'domcontentloaded',timeout:60000})
  // Existing v0.11 wallets retain their balance. The fresh ৳500 path is
  // covered separately by living-city.mjs.
  await p.evaluate(()=>localStorage.setItem('dhaka-free-wallet-v1',JSON.stringify({cash:1250})))
  await p.click('#free')
  await p.waitForSelector('#hud #speed strong',{timeout:90000})
  await key('Escape')
  await p.click('[data-id=settings]')
  await p.selectOption('#subtitle','বাংলা')
  await key('Escape')
  await key('Escape')
  for(const stop of tour)await visit(...stop)
  await key('Escape')
  await p.click('[data-id=menu]')
  await p.click('#free')
  await p.waitForSelector('#hud')
  await key('m')
  assert.match(await p.innerText('#visitedCount'),/10 \/ 270 shops/)
  await p.selectOption('#shopArea','0')
  assert.match(await p.innerText('#visitedCount'),/2 \/ 9 shops/)
  assert.match(await p.textContent('#destination option[value="bakery-0"]'),/✓/)
  await shot('visited')
  const saved=await wallet()
  assert.deepEqual(saved.visited,visited)
  assert.deepEqual(saved.perks,['dispatch','gift'])
  assert.deepEqual(saved.outfits,[null,null,0xf6e6cc])
  assert.equal(saved.cash,cash)
  assert.deepEqual(errors,[])
  console.log('Passed nine flagships, an Old Dhaka branch, Bangla dialogue, purchases, weather and visit persistence.')
}catch(e){
  await shot('failure')
  throw e
}finally{
  await browser.close()
  await rm(profile,{recursive:true,force:true,maxRetries:4})
}
