// A new world, real keys or taps, one regular passenger from kerb to ghat.
// The running game is read, never written. Needs a development server:
//   node scripts/fare-walk.mjs http://127.0.0.1:5491/ [touch]
// It plays in real time, about five minutes. Pictures go to tmp/fare/walk-*.
import {chromium} from 'playwright-core'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'

const url=process.argv[2]||'http://127.0.0.1:5491/',touch=process.argv[3]==='touch'
const dir='tmp/fare/walk-'+(touch?'touch':'desktop')
await mkdir(dir,{recursive:true})
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--mute-audio',...(process.platform==='darwin'?['--use-angle=metal']:[])]})
const context=await browser.newContext({viewport:touch?{width:390,height:844}:{width:1280,height:720},hasTouch:touch,isMobile:touch})
const page=await context.newPage(),errors=[]
page.on('pageerror',e=>{console.log(e.stack);errors.push(e.message)})
page.on('console',msg=>{
  if(msg.type()==='error'&&/shader error|context lost|validate_status/i.test(msg.text())){
    console.error(msg.text());errors.push(msg.text())
  }
})
page.setDefaultTimeout(30000)
await page.route('**/src/main.js*',async r=>{
  const res=await r.fetch()
  await r.fulfill({response:res,body:(await res.text()).replace('sessions.set(metro,game)','sessions.set(metro,game);window.watch=game')})
})
const began=Date.now(),read=(f,a)=>page.evaluate(f,a),pause=n=>page.waitForTimeout(n)
const say=async(...a)=>console.log(((Date.now()-began)/1000).toFixed(0).padStart(4)+'s',await read(()=>watch.clock.stamp),...a)
const shot=async name=>{await pause(300);await page.screenshot({path:dir+'/'+name+'.jpg',quality:86})}
const act=s=>touch?page.tap(s):page.click(s)
const pick=async a=>{await act('.ft-options [data-action="'+a+'"]');await pause(350)}
const use=()=>touch?page.tap('#prompt'):page.keyboard.press('KeyE')
const jalil=()=>read(()=>{const r=watch.regulars.rigs.get('jalil');return r&&{mode:r.mode,x:r.b.position.x,z:r.b.position.z,seen:r.b.visible}})
const down=new Set()
async function hold(...keys){
  for(const k of [...down])if(!keys.includes(k)){await page.keyboard.up(k);down.delete(k)}
  for(const k of keys)if(!down.has(k)){await page.keyboard.down(k);down.add(k)}
}
const ways=[['KeyW'],['KeyW','KeyA'],['KeyA'],['KeyA','KeyS'],['KeyS'],['KeyS','KeyD'],['KeyD'],['KeyD','KeyW']]
async function walk(goal,r,limit=90){
  const until=Date.now()+limit*1000;let last,stuck=0,side=1,dodge=0
  while(Date.now()<until){
    const s=await read(()=>({x:watch.pos.x,z:watch.pos.z,cam:watch.camYaw})),to=await goal(),d=Math.hypot(to.x-s.x,to.z-s.z)
    if(d<r){await hold();return}
    stuck=last&&Math.hypot(last.x-s.x,last.z-s.z)<.03?stuck+1:0;last=s
    if(stuck>5){dodge=14;side=-side;stuck=0}
    const a=Math.atan2(s.x-to.x,s.z-to.z)-s.cam+(dodge-->0?side*1.75:0)
    await hold(...ways[((Math.round(a/(Math.PI/4))%8)+8)%8],...(d>5?['ShiftLeft']:[]));await pause(d>4?55:28)
  }
  await hold();throw Error('Could not walk there')
}
// What a careful driver would press now: keep left, pull out round slow
// traffic, ease off behind a queue, back out of a corner.
const wheel=()=>read(()=>{
  const g=watch,goal=g.target
  if(!goal)return {done:true}
  const left=Math.hypot(goal.x-g.pos.x,goal.z-g.pos.z),v=g.speed
  if(left<6)return {left,keys:Math.abs(v)>.5?['Space']:[],done:Math.abs(v)<.6}
  let ahead=goal,sum=0,last=g.pos
  for(const p of (g.path||[]).slice(1)){const d=Math.hypot(p.x-last.x,p.z-last.z);if(sum+d>8){const k=(8-sum)/d;ahead={x:last.x+(p.x-last.x)*k,z:last.z+(p.z-last.z)*k};break}sum+=d;last=p}
  const n=g.city.nearest(g.pos.x,g.pos.z),e=n.edge,dx=ahead.x-g.pos.x,dz=ahead.z-g.pos.z,d=Math.hypot(dx,dz)||1,fx=dx/d,fz=dz/d,off=(g.pos.x-n.x)*fz-(g.pos.z-n.z)*fx
  const cars=[...g.traffic.drivers.filter(c=>c.active),...g.traffic.parked,...g.traffic.cops]
  const room=k=>{let m=40;for(const c of cars){const x=c.pos.x-g.pos.x,z=c.pos.z-g.pos.z,f=x*fx+z*fz,s=x*fz-z*fx+off;if(f>-1&&f<38&&Math.abs(s-k)<c.w/2+g.body.w/2+.35)m=Math.min(m,f-c.l/2-g.body.l/2)}return m}
  let clear=40
  if(left>10&&Math.abs((e.dx*fx+e.dz*fz)/e.length)>.7){
    const lanes=[.3,.2,.09,-.06].map(k=>k*e.width),score=lanes.map((k,i)=>Math.min(22,room(k))-i*3-Math.abs(k-off)*.8),k=lanes[score.indexOf(Math.max(...score))]
    clear=room(off);if(clear<3&&room(k)>3)clear=3
    ahead={x:g.pos.x+fx*8+fz*(k-off),z:g.pos.z+fz*8-fx*(k-off)}
  }
  const want=Math.atan2(g.pos.x-ahead.x,g.pos.z-ahead.z),a=Math.atan2(Math.sin(want-g.yaw),Math.cos(want-g.yaw))
  const cap=left<26?Math.max(1.6,left*.2):clear<14?Math.sqrt(Math.max(.6,clear-1)*5):Math.abs(a)>.5?2.4:5.9,keys=[]
  if(a>.06)keys.push('KeyA');if(a<-.06)keys.push('KeyD');if(v<cap)keys.push('KeyW');else if(v>cap+2)keys.push('KeyS')
  return {left,keys,v,x:g.pos.x,z:g.pos.z}
})
async function drive(limit){
  const until=Date.now()+limit*1000;let still=0,last,best=Infinity,backs=0
  while(Date.now()<until){
    const s=await wheel()
    if(s.done){await hold();return {backs}}
    still=last&&s.keys.length&&Math.hypot(s.x-last.x,s.z-last.z)<.02?still+1:0;last=s
    if(still>45){backs++;await hold('KeyS',backs%2?'KeyA':'KeyD');await pause(1300);still=0;continue}
    await hold(...s.keys);await pause(45)
    if(s.left<best-150){best=s.left;await say('driving',Math.round(s.left)+' m left ·',await page.innerText('#mission').then(t=>t.split('\n').pop()))}
  }
  await hold();throw Error('Did not arrive in '+limit+' s')
}
try{
  await page.goto(url,{waitUntil:'networkidle'})
  if(touch)await act('#menuCaptions [value="বাংলা"]')
  await act('#free');await page.waitForSelector('#hud:not([hidden])',{timeout:120000});await pause(1800)
  await say('new world',(await page.innerText('#foot-errand')).replace(/\n/g,' '));await shot('0-start')
  // Jui has the first word. Nobody else waves until the player moves on.
  assert.equal(await page.getAttribute('#hud','data-invite'),'ride');assert.match(await page.innerText('#foot-errand'),/Jui|জুঁই/i)
  assert.equal(await read(()=>watch.regulars.hail()),null)
  if(touch)await act('#mountButton');else await page.keyboard.press('KeyF')
  await pause(900);await use();await page.waitForSelector('#foot-talk:not([hidden])');await pause(300);await pick('later')
  if(await page.isVisible('#foot-talk'))await page.keyboard.press('Escape')
  await pause(500);await say('Jui can wait')
  // Alap knows of somebody nearby, without a name.
  await page.keyboard.press('KeyP');await page.waitForSelector('.alap [data-id="msg"]');await act('.alap [data-id="msg"]');await act('.alap [data-id="regulars"]');await pause(250);await shot('1-phone')
  assert.match(await page.innerText('.alap'),/Retired launch master|লঞ্চ মাস্টার/);await act('.alap [data-id="regulars:pin:jalil"]');await pause(500)
  await walk(async()=>await jalil()||read(()=>watch.waypoint),2.1);await pause(400);await say('on foot beside him:',await page.innerText('#prompt'));await shot('2-jalil')
  assert.match(await page.innerText('#prompt'),touch?/জলিল/:/Talk to Jalil/);await use();await page.waitForSelector('#foot-talk:not([hidden])');await pause(700);await shot('3-offer')
  if(await page.locator('.ft-options [data-action="bring"]').count())await pick('bring')
  await pick('sixty');await pause(900);await shot('4-boarding');await page.waitForFunction(()=>/launch|লঞ্চ/i.test(document.querySelector('#mission').innerText),null,{timeout:12000})
  assert.equal(await read(()=>watch.type),'rickshaw');const cash=await read(()=>watch.cash)
  await say('away:',(await page.innerText('#mission')).replace(/\n+/g,' | '))
  const trip=await drive(330);await pause(500);await shot('5-ghat');await say('arrived, reversed',trip.backs,'times:',await page.innerText('#prompt'),'|',await read(()=>watch.transit.objective))
  await use();await page.waitForSelector('#foot-talk:not([hidden])',{timeout:12000});await pause(700);await shot('6-farewell')
  await say((await page.innerText('.ft-line')).replace(/\n+/g,' / '));await pick(await page.locator('.ft-options [data-action="pay"]').count()?'pay':'stay')
  await pause(900);if(await page.isVisible('#foot-talk'))await pick('pay').catch(()=>{});await pause(800);await shot('7-paid')
  const after=await read(()=>({cash:watch.cash,fares:watch.ledger.fares,p:{...watch.ledger.regulars.people.jalil}}))
  await say('paid',after.cash-cash,JSON.stringify(after.p));assert.ok(after.cash-cash>=66&&after.cash-cash<=73);assert.equal(after.fares,1);assert.equal(after.p.trips,1)
  // Close the tab, come back, and he still knows you.
  await page.reload({waitUntil:'networkidle'});await act('#free');await page.waitForSelector('#hud:not([hidden])',{timeout:120000});await pause(1500)
  const back=await read(()=>({cash:watch.cash,p:{...watch.ledger.regulars.people.jalil}}));assert.deepEqual(back.p,after.p);assert.equal(back.cash,after.cash)
  await say('after a reload',(await page.innerText('#mission')).split('\n')[0]);await shot('8-reload')
  assert.deepEqual(errors,[]);console.log('PASS',touch?'touch':'desktop')
}catch(e){await shot('failure').catch(()=>{});console.log('FAIL',e.message,await read(()=>JSON.stringify([watch.type,watch.pos,watch.prompt?.()])).catch(()=>''));process.exitCode=1}
finally{await browser.close()}
