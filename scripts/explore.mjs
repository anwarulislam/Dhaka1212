// node scripts/explore.mjs [http://127.0.0.1:1212/ | mac] [mobile]
// End-to-end free roam in a fresh profile. Drive the public controls and
// check the HUD, dialogue, fares and journal through the rendered interface.
import {chromium,_electron} from 'playwright-core'
import assert from 'node:assert/strict'
import {mkdir,mkdtemp,rm} from 'node:fs/promises'
import {resolve} from 'node:path'

const url=process.argv[2]||'http://127.0.0.1:1212/'
const mac=url==='mac',mobile=process.argv[3]==='mobile'
assert.ok(!(mac&&mobile),'Use a browser URL for the touch screen test')
const mode=mac?'mac':mobile?'mobile':'chrome'
await mkdir('tmp',{recursive:true})
const profile=mac?await mkdtemp(resolve('tmp/explore-profile-')):null
const errors=[],recordings=new Set()
let browser,p
const click=el=>mobile?el.tap():el.click()
const hit=s=>click(p.locator(s))
const tab=id=>hit('[data-tab="'+id+'"]')
const option=id=>hit('[data-out="'+id+'"]')
const control=key=>mobile?hit('#touch [data-code="'+({g:'KeyG',e:'KeyE',m:'Map',r:'KeyR'})[key]+'"]'):p.keyboard.press(key)
const visible=(s,text)=>p.locator(s).filter({hasText:text}).waitFor()
const shot=id=>p.screenshot({path:'tmp/explore-'+mode+'-'+id+'.jpg',quality:88})
const taka=text=>Number(text.match(/৳\s*([\d,]+)/)[1].replaceAll(',',''))
const cash=async()=>taka(await p.innerText('#cash'))
async function checkCash(expected){
  await visible('#cash','৳ '+expected.toLocaleString('en-US'))
  assert.equal(await cash(),expected)
}
async function jobs(section){
  await control('g')
  await p.waitForSelector('.outing')
  if(section)await tab(section)
}
async function cancel(){
  await jobs()
  await hit('[data-cancel]')
  await visible('#alert','Activity cancelled')
  await p.locator('#mission small').filter({hasText:'Activity'}).waitFor({state:'hidden'})
}
async function walkToSakib(){
  // Stop on the actual proximity cue rather than walking for a fixed time.
  // The touch controls use pointer capture for held buttons.
  if(mobile){
    const forward=p.locator('#touch [data-code=KeyW]')
    await forward.hover()
    await p.mouse.down()
  }else await p.keyboard.down('w')
  try{
    await p.locator('#prompt').filter({hasText:'Talk to Sakib'}).waitFor({timeout:5000})
  }finally{
    if(mobile)await p.mouse.up()
    else await p.keyboard.up('w')
  }
}
async function conversation(){
  await control('m')
  await p.selectOption('#destination','visit-tsc')
  await hit('#travel')
  await visible('#mission strong','TSC')
  const before=await cash()
  await walkToSakib()
  await control('e')
  await visible('.conversation h2','Sakib')
  await visible('.voice-cue:not(.living-cue)','কী খবর?')
  await p.locator('.voice-cue:not(.living-cue)').waitFor({state:'hidden'})
  await option('tea')
  await visible('.voice-cue:not(.living-cue)','চলুন, চা খেতে খেতে গল্প করি।')
  await visible('.conversation output','চা')
  assert.equal(taka(await p.innerText('.conversation .date b')),before-15)
  await shot('tea')
  await p.locator('.voice-cue:not(.living-cue)').waitFor({state:'hidden'})
  if(!mac)for(const name of ['student-0','student']){
    assert.ok(recordings.has(name),'Expected a successful audio response for '+name)
  }
  await hit('.conversation header [data-resume]')
  await p.waitForSelector('#mountButton')
  await checkCash(before-15)
  console.log('Passed map travel to TSC, Bangla conversation and tea purchase')
}
async function photo(){
  await jobs('work')
  await option('run-postcards')
  await visible('#mission p','1/3')
  await visible('#prompt','Frame the building')
  await control('e')
  await p.waitForSelector('#photo')
  await shot('camera')
  if(mobile)await hit('#photo button.primary')
  else await p.keyboard.press('Enter')
  await p.locator('#photo').waitFor({state:'hidden'})
  await visible('#mission p','2/3')
  await cancel()
  console.log('Passed Curzon Hall photograph, objective progress and cancellation')
}
async function metro(){
  const before=await cash()
  await jobs('transit')
  await option('metro')
  await visible('#prompt','Buy metro ticket')
  await control('e')
  const ticket=p.locator('[data-out^="rail-"]').first()
  const label=await ticket.locator('strong').innerText()
  const station=label.split('·')[0].trim()
  await click(ticket)
  await visible('#mission p','MRT 6')
  await visible('#mission p',station)
  await shot('metro')
  await control('e')
  await visible('#prompt',station+' · Buy metro ticket')
  await checkCash(before-taka(label))
  console.log('Passed metro boarding, fare and early arrival at '+station)
}
async function ferry(){
  const before=await cash()
  await jobs('transit')
  await option('ferry-visit')
  await visible('#mission strong','Sadarghat')
  await jobs('transit')
  const label=await p.innerText('[data-out=ferry-cross] strong')
  await option('ferry-cross')
  await visible('#mission p','Keraniganj')
  await shot('launch')
  await control('e')
  await visible('#prompt','Keraniganj · Launch to Sadarghat')
  await checkCash(before-taka(label))
  console.log('Passed launch boarding, fare and early arrival in Keraniganj')
}
async function ambulance(){
  await jobs('work')
  await option('run-ambulance')
  await visible('#mission strong','Ambulance dispatch')
  await visible('#mission p','Pick up patient')
  await p.waitForSelector('#speed strong')
  await shot('ambulance')
  await cancel()
  await jobs('work')
  assert.ok(await p.isEnabled('[data-out=run-ambulance]'),'Dispatch available after cancellation')
  assert.equal(await p.locator('[data-cancel]').count(),0)
  await hit('.outing header [data-resume]')
  console.log('Passed ambulance dispatch and cancellation')
}
async function goliCup(){
  await jobs('rally')
  for(const id of ['hatirjheel','mirpur','old-dhaka'])await p.waitForSelector('[data-out=course-'+id+']')
  await option('course-hatirjheel')
  await p.waitForSelector('.cup-card svg')
  await option('race-bike')
  await visible('#mission strong','Hatirjheel')
  await visible('.cup-signal',/^(READY|[123]|GO)$/)
  // Use the live gate cue so a slow first frame cannot shift the focus input.
  await visible('#mission p','E to focus')
  await control('e')
  await p.waitForSelector('.cup-live.focusing')
  await visible('#mission p','Focus active')
  await control('r')
  await visible('#mission p','Clean gates refill focus')
  await cancel()
  await p.locator('.cup-live').waitFor({state:'hidden'})
  await visible('#speed','bike')
  await jobs('rally')
  assert.ok(await p.isEnabled('[data-out=course-hatirjheel]'),'Cup available after cancellation')
  assert.equal(await p.locator('[data-cancel]').count(),0)
  await hit('.outing header [data-resume]')
  console.log('Passed Goli Cup countdown, focus, recovery and cancellation')
}

async function market(){
  const before=await cash(),deal=id=>hit('[data-deal="'+id+'"]:visible')
  async function walk(id){
    await hit('[data-bz=map]')
    await hit('[data-go="'+id+'"]')
    await p.waitForSelector('.bz-counter',{timeout:40000})
  }
  await jobs('near');await option('biponi')
  await p.waitForSelector('.bz-hint')
  await shot('biponi')
  await walk('fabric');await deal('fit')
  await hit('.fit-options [data-index="1"]')
  await visible('.fit-label','Kantha')
  await hit('.fitting [data-fn=compare]');await hit('.fitting [data-fn=close]')
  await deal('back')
  await walk('fuchka')
  await deal('pick-chotpoti');await deal('eat-chotpoti')
  await visible('.bz-keeper','−৳40')
  await deal('camera');await deal('snap')
  await p.waitForFunction(()=>document.querySelector('.bz-print')?.naturalWidth===420)
  await deal('back');await deal('back')
  await walk('cinema')
  assert.equal(await p.locator('.bz-seats button').count(),12)
  await deal('seat-4');await deal('play')
  await p.waitForFunction(()=>document.querySelector('.bz-film video')?.currentTime>.15,null,{timeout:30000})
  await hit('.bz-film [data-deal=back]')
  await visible('.bz-keeper','Seat B1')
  await deal('back');await hit('[data-bz=exit]')
  await checkCash(before-80)
  if(!mac)for(const id of ['fabric','fuchka','cinema'])assert.ok(recordings.has(id),'No recording for '+id)
  await visible('#speed','On foot')
  console.log('Passed New Market fitting preview, food, saved portrait, staircase, film and payment')
}

try{
  browser=mac?await _electron.launch({
    executablePath:resolve('release/DHAKA 1212-darwin-arm64/DHAKA 1212.app/Contents/MacOS/DHAKA 1212'),
    args:['--user-data-dir='+profile,'--mute-audio']
  }):await chromium.launch({channel:'chrome',args:['--enable-gpu','--mute-audio',...(process.platform==='darwin'?['--use-angle=metal']:[])]})
  p=mac?await browser.firstWindow():await browser.newPage(mobile?
    {isMobile:true,hasTouch:true,viewport:{width:844,height:390}}:{viewport:{width:1440,height:850}})
  p.setDefaultTimeout(18000)
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  p.on('response',r=>{
    const clip=new URL(r.url()).pathname.match(/\/audio\/(?:places|people)\/([\w-]+)\.mp3$/)
    if(clip&&r.ok())recordings.add(clip[1])
  })
  if(!mac)await p.goto(url,{waitUntil:'domcontentloaded',timeout:60000})
  await hit('#settings')
  await p.selectOption('#subtitle','বাংলা')
  await hit('[data-id=back]')
  await hit('#free')
  await p.waitForSelector('#hud #speed strong',{timeout:90000})
  await jobs('work')
  for(const id of ['postcards','book','rush','roof','ambulance','tour','shift','heron','porter','sprint','contract','exposure','loader','boishakh']){
    await p.locator('[data-out="run-'+id+'"]').waitFor()
  }
  console.log('Found',await p.locator('[data-out^=run-]').count(),'free-roam jobs')
  await shot('activities')
  await tab('street')
  assert.ok(await p.locator('[data-out^=event-]').count()>=14,'Street events are available')
  await tab('places')
  assert.equal(await p.locator('[data-out^=pin-]').count(),15)
  await tab('stats')
  assert.equal(await p.locator('[data-out^=visit-]').count(),116)
  for(const id of ['nsu','brac','seu','buft'])await p.locator('[data-out="visit-'+id+'"]').waitFor()
  await p.fill('.passport input','USTC')
  await p.selectOption('.passport select','regional')
  await option('visit-ustc')
  await visible('#mission p','Chattogram')
  await jobs('stats')
  await hit('[data-return]')
  await p.locator('.outing').waitFor({state:'hidden'})
  console.log('Passed 15 guide destinations, 116 stamps and a return trip from Chattogram')
  await conversation()
  await photo()
  await metro()
  await ferry()
  await ambulance()
  await goliCup()
  await market()
  assert.deepEqual(errors,[])
  console.log('Free-roam smoke test passed on '+mode)
}catch(error){
  if(p&&!p.isClosed())await shot('failure').catch(()=>{})
  throw error
}finally{
  await browser?.close()
  if(profile)await rm(profile,{recursive:true,force:true,maxRetries:4})
}
