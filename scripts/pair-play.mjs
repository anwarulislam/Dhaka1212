// Exercise the private LAN preview using two isolated local browsers.
// Keep SDP out of the logs and screenshots.
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
const target=process.argv[2]||'http://127.0.0.1:5255/'
const errors=[]
const options={channel:'chrome',args:['--enable-gpu','--mute-audio','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows',...(process.platform==='darwin'?['--use-angle=metal']:[])]}
const browsers=await Promise.all([chromium.launch(options),chromium.launch(options)])
const tap=(p,act)=>p.locator('[data-id="'+act+'"]:visible').click()
const key=(p,k)=>p.keyboard.press(k)
async function phone(p){
  await key(p,'p');await tap(p,'msg');await tap(p,'lan')
}
async function setup(browser){
  const p=await browser.newPage({viewport:{width:1050,height:710}})
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(target)
  await p.evaluate(()=>localStorage.setItem('dhaka-settings',JSON.stringify({quality:'Performance'})))
  await p.reload();await p.click('#free')
  await p.waitForSelector('#hud',{timeout:100000})
  await phone(p)
  return p
}
try{
  await mkdir('tmp/para',{recursive:true})
  const [a,b]=await Promise.all(browsers.map(setup))
  await tap(a,'peer:host')
  const offer=await a.locator('.alap-out').inputValue({timeout:18000})
  await b.fill('.alap-in',offer);await tap(b,'peer:join')
  const answer=await b.locator('.alap-out').inputValue({timeout:18000})
  await a.fill('.alap-in',answer);await tap(a,'peer:accept')
  await Promise.all([a,b].map(p=>p.waitForSelector('[data-id="peer:locate"]',{timeout:23000})))
  console.log('Connection negotiated via Alap')
  await tap(a,'peer:offer')
  for(const p of [a,b])await tap(p,'exit')
  await key(b,'f')
  await b.waitForSelector('#prompt:text("Ride with your friend")',{timeout:18000})
  await key(b,'e')
  await b.waitForSelector('#prompt:text("Get off")')
  await a.keyboard.down('w');await a.waitForTimeout(1400);await a.keyboard.up('w')
  await b.screenshot({path:'tmp/para/passenger.jpg',quality:90})
  await key(b,'e')
  await b.waitForSelector('#speed span:text("On foot")')
  console.log('Guest boarded at the kerb and got off')
  await phone(a);await tap(a,'peer:offer');await tap(a,'exit')
  await key(b,'2');await b.keyboard.down('w')
  try{await a.waitForSelector('.alap-peer:visible:text("Nila")',{timeout:14000})}
  finally{await b.keyboard.up('w')}
  assert.match(await a.innerText('.alap-peer'),/Nila/)
  await a.screenshot({path:'tmp/para/friend.jpg',quality:90})
  await phone(a)
  await tap(a,'peer:locate');await a.waitForSelector('#panel',{state:'hidden'})
  await phone(a);await tap(a,'peer:off')
  await a.waitForSelector('[data-id="peer:host"]')
  assert.deepEqual(errors,[])
  console.log('PASS · friend visible, character swap, walk, locate and disconnect')
}finally{
  for(const browser of browsers)await browser.close()
}
