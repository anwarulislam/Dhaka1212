// Lane 12 through public controls in a disposable profile, in Chrome or the
// packaged Mac app. Usage: node scripts/lane-check.mjs [url or app] [mode]
//   mixed   take the card, spot the mistake, guide the bus by phone (default)
//   missed  take the card and never lift a finger
// Options: --bangla, --phone (390 px wide), --performance, --hero=0|1|2
import {chromium,_electron} from 'playwright-core'
import {mkdir,mkdtemp,rm} from 'node:fs/promises'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'

const url=process.argv[2]||'http://127.0.0.1:5417/',flag=n=>process.argv.includes('--'+n)
const mac=url.endsWith('/DHAKA 1212'),missed=process.argv.includes('missed'),phone=flag('phone')
const hero=Number(process.argv.find(a=>a.startsWith('--hero='))?.slice(7)||0)
const dir='tmp/lane-check/'+[mac?'mac':'chrome',missed?'missed':'mixed',...['bangla','phone','performance'].filter(flag),hero||''].filter(Boolean).join('-')
await mkdir(dir,{recursive:true})
const profile=await mkdtemp(resolve('tmp/lane-check/profile-'))
const launch=()=>_electron.launch({executablePath:resolve(url),timeout:90000,args:['--user-data-dir='+profile,'--mute-audio']})
let browser=mac?await launch():await chromium.launch({channel:'chrome',args:['--enable-gpu','--mute-audio',...(process.platform==='darwin'?['--use-angle=metal']:[])]})
let page=mac?await browser.firstWindow({timeout:90000}):await browser.newPage({viewport:phone?{width:390,height:844}:{width:1280,height:720}})
const errors=[]
function watch(){page.on('pageerror',e=>{console.log(e.stack);errors.push(e.message)});page.setDefaultTimeout(30000)}
watch()
const pause=n=>page.waitForTimeout(n),key=k=>page.keyboard.press(k)
const click=async s=>{await page.locator(s+':visible').first().click();await pause(260)}
const tap=k=>click('[data-id="'+k+'"]'),say=k=>click('[data-action="'+k+'"]')
const wallet=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('dhaka-free-wallet-v1')))
const wedding=async()=>(await wallet()).ledger.lane.wedding
async function shot(name){await pause(320);await page.screenshot({path:dir+'/'+name+'.jpg',quality:87})}
// Nothing may spill off the side of a phone, in either language.
async function fits(where){
  const wide=await page.evaluate(()=>[...document.querySelectorAll('.alap *,#lane-panel *,#foot-talk *')].filter(e=>{
    const r=e.getBoundingClientRect(),s=getComputedStyle(e)
    return r.width&&r.height&&s.visibility!=='hidden'&&(r.right>innerWidth+1.5||r.left<-1.5)&&!e.closest('[hidden]')}).slice(0,4).map(e=>e.className+' '+e.textContent.slice(0,30)))
  assert.deepEqual(wide,[],where+' fits the screen')
  // Nor may the Leave button cover the name and job beside it.
  assert.equal(await page.evaluate(()=>{
    const box=q=>document.querySelector('#foot-talk:not([hidden]) '+q)?.getBoundingClientRect(),a=box('.ft-job'),b=box('header button')
    return !!a&&!!b&&a.width>0&&a.right>b.left&&a.left<b.right&&a.bottom>b.top&&a.top<b.bottom
  }),false,where+' keeps its heading clear')
}
async function enter(){
  if(!mac)await page.goto(url)
  await page.waitForSelector('#free',{timeout:90000});await click('#free')
  await page.waitForSelector('#hud:not([hidden])',{timeout:210000});await pause(900)
  // A new session always opens on Rafi.
  if(hero){await key(String(hero+1));await pause(700)}
}
const lane=async()=>{await key('p');await tap('lane');await fits('Lane 12 page')}
async function rest(label){
  await lane();const row=page.locator('[data-id^="lane:rest"]:visible')
  assert.match(await row.innerText(),label);await row.click();await pause(900)
}
try{
  if(flag('bangla')||flag('performance'))await page.addInitScript(o=>{
    if(!localStorage.getItem('dhaka-settings'))localStorage.setItem('dhaka-settings',JSON.stringify(o))
  },{...(flag('bangla')?{subtitle:'বাংলা'}:{}),...(flag('performance')?{quality:'Performance'}:{})})
  await enter()
  await key('f');await pause(1400)
  // Jui waves from the pavement by the parked bike.
  await page.waitForFunction(()=>/Jui · Wedding cards|জুঁই · বিয়ের কার্ড/.test(document.querySelector('#prompt').textContent),null,{timeout:4000}).catch(async()=>{
    for(const k of ['s','a','w','d']){
      await page.keyboard.down(k);await pause(650);await page.keyboard.up(k)
      if(await page.locator('#prompt').innerText().then(t=>/Wedding cards|বিয়ের কার্ড/.test(t)))return
    }
  })
  await key('e');await page.waitForSelector('#foot-talk:not([hidden])');await fits('Conversation');await shot('1-hello')
  await say('look');await fits('Invitation');await shot('1-card')
  if(missed)await say('praise')
  else{await say('blank');assert.equal((await wedding()).spotted,true);await shot('1-spotted')}
  await key('Escape');const promised=await wedding();assert.ok(promised.met&&promised.date)
  await lane();await shot('2-phone');await tap('lane:card');await fits('Card');await shot('2-card');await key('p')
  // Leave the game and return. The promise is the same.
  if(mac){await browser.close();browser=await launch();page=await browser.firstWindow({timeout:90000});watch()}
  await enter();assert.deepEqual(await wedding(),promised);console.log('Promise survives a restart')
  if(missed){
    for(const [label,name] of [[/10:30/,'fire'],[/15:00/,'road'],[/19:00/,'guests']]){await rest(label);console.log(name)}
    await shot('3-evening')
  }else{
    // Rest from one opening to the next until Hannan is on the road.
    for(let i=0;i<5;i++){
      await lane()
      if(await page.locator('[data-id="lane:road"]:visible').filter({hasText:'☎'}).count())break
      await click('[data-id^="lane:rest"]');await pause(800)
    }
    await tap('lane:road');await fits('Road call');await shot('3-road')
    await key('1');await pause(300);await fits('Second fork')
    // The road call owns the keyboard until the player hangs up. Rejoin mid-trip.
    for(const k of ['p','m','l'])await key(k)
    assert.equal(await page.isVisible('#panel'),false)
    await key('Escape')
    assert.equal(await page.isVisible('#lane-panel'),false)
    assert.equal(await page.isVisible('#panel'),false)
    await lane();await tap('lane:road')
    assert.equal((await wedding()).route.length,1)
    await key('2');await pause(300);await key('2');await pause(300);await fits('Arrival');await shot('3-arrival')
    await key('e');const w=await wedding();assert.equal(w.route.length,3);assert.equal(w.guestsBy,1<<hero);console.log('Hannan arrives',w.guests)
    await rest(/19:00/);await shot('3-evening')
  }
  await rest(/21:30/);const w=await wedding();assert.equal(w.ending,missed?'bare':'mixed');await shot('4-ending');console.log('Ending',w.ending)
  await rest(/10:00/);await lane();await shot('5-morning');await tap('lane:card');await fits('Framed card');await shot('5-card')
  await tap('today');await key('p')
  for(const id of ['jui','ratul','hasib','munir','mita','hannan']){
    await lane();await tap('lane:'+id);await fits(id);if(id==='mita')await shot('5-'+id)
    await tap('lane:find:'+id);await pause(200)
  }
  await shot('6-pin')
  // The world must be the same after another restart, long after the party.
  const kept=await wedding()
  if(mac){await browser.close();browser=await launch();page=await browser.firstWindow({timeout:90000});watch()}
  await enter();assert.deepEqual(await wedding(),kept);await lane();await shot('7-kept')
  assert.deepEqual(errors,[]);console.log('Lane 12 '+(missed?'missed':'mixed')+' passed · '+dir)
}catch(e){
  await shot('failure').catch(()=>{})
  console.log(await page.locator('body').innerText().then(t=>t.slice(-600)).catch(()=>'Could not read page'));throw e
}finally{
  await browser.close();await rm(profile,{recursive:true,force:true,maxRetries:4})
}
