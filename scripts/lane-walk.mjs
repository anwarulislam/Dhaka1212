// One uninterrupted Lane 12 journey on foot, from a new world to the picture
// on the board. Keys and clicks only. The running game is read, never
// written, so a blocked path or a stolen E prompt fails the run.
// Needs a development server: node scripts/lane-walk.mjs http://127.0.0.1:5417/
import {chromium} from 'playwright-core'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'

const url=process.argv[2]||'http://127.0.0.1:5417/',hero=Number(process.argv[3])||0
const dir='tmp/lane-check/walk-'+hero
await mkdir(dir,{recursive:true})
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--mute-audio',...(process.platform==='darwin'?['--use-angle=metal']:[])]})
const page=await browser.newPage({viewport:{width:1280,height:720}}),errors=[]
page.on('pageerror',e=>{console.log(e.stack);errors.push(e.message)})
page.setDefaultTimeout(30000)
await page.route('**/src/main.js*',async r=>{
  const res=await r.fetch()
  await r.fulfill({response:res,body:(await res.text()).replace('sessions.set(metro,game)','sessions.set(metro,game);window.watch=game')})
})
const began=Date.now(),key=k=>page.keyboard.press(k),pause=n=>page.waitForTimeout(n)
const read=(f,a)=>page.evaluate(f,a)
const clock=()=>read(()=>watch.clock.label+' '+watch.clock.stamp)
const say=async(...a)=>console.log(((Date.now()-began)/1000).toFixed(0).padStart(4)+'s',await clock(),...a)
const shot=async name=>{await pause(300);await page.screenshot({path:dir+'/'+name+'.jpg',quality:86})}
const wedding=()=>read(()=>JSON.parse(JSON.stringify(watch.ledger.lane.wedding)))
const down=new Set()
async function hold(...keys){
  for(const k of [...down])if(!keys.includes(k)){await page.keyboard.up(k);down.delete(k)}
  for(const k of keys)if(!down.has(k)){await page.keyboard.down(k);down.add(k)}
}
const ways=[['KeyW'],['KeyW','KeyA'],['KeyA'],['KeyA','KeyS'],['KeyS'],['KeyS','KeyD'],['KeyD'],['KeyD','KeyW']]
// Steer with WASD relative to the camera until within r metres. Anyone in
// the way is walked around, first on one side and then the other.
async function walk(x,z,r=.5,limit=60){
  const until=Date.now()+limit*1000;let last,stuck=0,side=1,dodge=0
  while(Date.now()<until){
    const s=await read(()=>({x:watch.pos.x,z:watch.pos.z,cam:watch.camYaw}))
    const d=Math.hypot(x-s.x,z-s.z)
    if(d<r){await hold();return true}
    stuck=last&&Math.hypot(last.x-s.x,last.z-s.z)<.03?stuck+1:0;last=s
    if(stuck>5){dodge=14;side=-side;stuck=0}
    const a=Math.atan2(s.x-x,s.z-z)-s.cam+(dodge-->0?side*1.75:0)
    await hold(...ways[((Math.round(a/(Math.PI/4))%8)+8)%8],...(d>4?['ShiftLeft']:[]))
    await pause(d>4?55:28)
  }
  await hold();return false
}
async function reach(...a){if(!await walk(...a))throw Error('Could not walk to '+a.slice(0,2).map(Math.round))}
const world=p=>read(async p=>{const {yard}=await import('/src/moholla-play.js');const w=yard.world(p);return [w.x,w.z]},p)
async function yardWalk(...points){for(const p of points)await reach(...await world(p),.45,30)}
// Turn the camera with the arrow keys, as a player without a mouse would.
async function face(x,z){
  for(let i=0;i<70;i++){
    const a=await read(([x,z])=>{const a=Math.atan2(watch.pos.x-x,watch.pos.z-z)-watch.camYaw;return Math.atan2(Math.sin(a),Math.cos(a))},[x,z])
    if(Math.abs(a)<.14)break
    await hold(a>0?'ArrowLeft':'ArrowRight');await pause(Math.min(90,Math.abs(a)*300))
    if(Math.abs(a)<.4)await hold()
  }
  await hold();await pause(120)
}
async function talk(text){
  await page.waitForFunction(t=>document.querySelector('#prompt').textContent.includes(t),text)
  await key('KeyE');await page.waitForSelector('#foot-talk:not([hidden])');await pause(250)
}
const choose=async a=>{await page.click('[data-action="'+a+'"]');await pause(300)}
async function meet(id,{prompt,from}={}){
  const p=await read(id=>{const b=watch.lane.people.people.get(id)?.b;return b?.visible?[b.position.x,b.position.z]:null},id)
  assert.ok(p,id+' is not on the street')
  if(from)await yardWalk(from)
  await face(...p);await talk(prompt||'Talk to '+id[0].toUpperCase()+id.slice(1))
}
async function phone(){await key('KeyP');await page.waitForSelector('.alap [data-id="lane"], [data-id="lane"]');await page.click('[data-id="lane"]');await pause(250)}
async function rest(key_){
  await phone();const row=page.locator('[data-id^="lane:rest"]')
  assert.match(await row.innerText(),key_);await row.click();await pause(1200)
}
// Follow the amber route the phone drew, keeping to the pavement.
async function follow(limit=240){
  // The map draws the route a moment after the pin.
  await page.waitForFunction(()=>watch.path?.length>1,null,{timeout:4000}).catch(()=>{})
  const until=Date.now()+limit*1000;let kerb=-1,line=0,best=Infinity,idle=0
  while(Date.now()<until){
    // Dithering at a wide junction: make for the middle of the road further on.
    const lost=idle>3
    const s=await read(([kerb,lost])=>{
      const t=watch.target,g=watch.pos
      if(!t)return {}
      const d=Math.hypot(t.x-g.x,t.z-g.z)
      // Close enough to see it: cross over and walk straight there.
      if(d>34)for(const q of watch.path||[]){
        const e=watch.city.nearest(q.x,q.z).edge,nx=e.dz/e.length,nz=-e.dx/e.length
        const off=lost?0:(Math.sign((q.x-g.x)*nz-(q.z-g.z)*nx)||1)*(e.width*.5+kerb),x=q.x+nx*off,z=q.z+nz*off
        if(Math.hypot(q.x-g.x,q.z-g.z)>(lost?26:9)&&Math.hypot(x-g.x,z-g.z)>5)return {d,x,z}
      }
      return {d,x:t.x,z:t.z}
    },[kerb,lost])
    if(process.env.TRACE)console.log(JSON.stringify(s),JSON.stringify(await read(()=>[watch.pos.x|0,watch.pos.z|0,watch.type,watch.clock.stamp,watch.waypoint?.name])))
    if(!s.d||s.d<11)return
    if(s.d<best-4){best=s.d;idle=0}else if(++idle>6)idle=0
    // Something in the way: try the pavement, then nearer the middle.
    if(!await walk(s.x,s.z,2.6,5))kerb=[-1,1.5,-3][++line%3]
  }
  throw Error('The route never arrived')
}
try{
  await page.goto(url);await page.waitForSelector('#free',{timeout:90000});await page.click('#free')
  await page.waitForSelector('#hud:not([hidden])',{timeout:120000});await page.waitForFunction(()=>window.watch?.clock)
  await pause(700);if(hero)await key('Digit'+(hero+1))
  await key('KeyF');await page.waitForFunction(()=>watch.type==='foot');await say('On foot as',['Rafi','Nila','Babu'][hero])
  const jui=await read(()=>{const p=watch.lane.people.people.get('jui').b.position;return [p.x,p.z]})
  await reach(...jui,2.2);await meet('jui',{prompt:'Jui · Wedding cards'})
  await choose('look');await shot('1-card');await choose('blank');assert.ok((await wedding()).spotted);await choose('pin:hannan')
  await say('The groom’s name is missing')
  await follow();await page.waitForFunction(()=>watch.lane.people.people.get('hannan')?.b.visible,null,{timeout:90000})
  await say('Naya Bazar')
  const hannan=await read(()=>{const p=watch.lane.people.people.get('hannan').b.position;return [p.x,p.z]})
  await reach(...hannan,2.3);await meet('hannan');await shot('2-hannan')
  await page.click('.ft-options button >> nth=0');await pause(350);await shot('2-bundle')
  if((await wedding()).cards!=='carry')await page.click('.ft-options button >> nth=0')
  await pause(300);assert.equal((await wedding()).cards,'carry')
  if(await page.locator('#foot-talk').isVisible())await key('Escape')
  await say('Carrying the bundle');await phone();await page.click('[data-id="lane:ratul"]');await pause(200);await page.click('[data-id="lane:find:ratul"]')
  await follow();await yardWalk([0,12.6],[0,-4.6],[2.4,-4.9]);await meet('ratul',{prompt:'Give Ratul the cards'});await shot('3-ratul')
  await page.click('[data-action="give"]');await pause(300);assert.equal((await wedding()).cards,'inked');await shot('3-inked');await key('Escape')
  await say('Names written in')
  // Ask everyone about the road while they are here.
  await meet('ratul');if(await page.locator('[data-action="road"]').count())await choose('road');await key('Escape')
  await yardWalk([0,-3],[0,7.4],[3.4,7.4]);await meet('hasib');if(await page.locator('[data-action="road"]').count())await choose('road');await key('Escape')
  await yardWalk([0,6],[0,-1.2],[-3.4,-1.2]);await meet('mita');if(await page.locator('[data-action="road"]').count())await choose('road');await key('Escape')
  const facts=(await wedding()).facts;await say('Road facts',facts.toString(2))
  await rest(/10:30/);await yardWalk([0,-2.4],[2.9,-2.5]);await meet('munir');await shot('4-munir')
  await page.click('.ft-options button >> nth=0');await page.waitForSelector('#lane-panel:not([hidden])')
  for(let pot=0;pot<3;pot++){
    await key('KeyE')
    for(let i=0;i<260;i++){
      const f=await read(()=>{const f=watch.lane.game?.fire;return f&&{heat:f.heat,phase:f.phase,step:f.step}})
      if(f?.phase!=='cook')break
      const want=[.34,.62,.22][f.step]
      if(f.heat<want-.05)await key('KeyD');else if(f.heat>want+.05)await key('KeyA')
      await pause(80)
    }
    if(pot===1)await shot('4-fire')
  }
  await shot('4-pots');await key('KeyE');await pause(500);const cooked=await wedding();assert.equal(cooked.food,'cooked');await say('Dinner','★'.repeat(cooked.cook))
  if(await page.locator('#foot-talk').isVisible())await key('Escape')
  await rest(/15:00/);await phone();await page.click('[data-id="lane:road"]');await pause(400);await shot('5-road')
  for(let i=0;i<3;i++){
    // Read the clue on screen, then take the road it recommends.
    const n=await read(async()=>{const {forks}=await import('/src/lane-story.js'),w=watch.lane.wedding;return forks(w)[w.route.length].options.findIndex(o=>o.verdict==='good')})
    await key('Digit'+(n+1));await pause(350)
  }
  await key('KeyE');await pause(400);assert.equal((await wedding()).guests,'whole');await say('Ratul’s family on time')
  await rest(/19:00/);await yardWalk([0,8]);await shot('6-evening');await yardWalk([0,-3.6],[2.9,-3.6]);await meet('munir');await shot('6-munir')
  await page.click('[data-action="serve"]');await pause(400)
  for(let i=0;i<20;i++){
    const m=await read(async()=>{
      const {target}=await import('/src/lane-serve.js'),{lanterns}=await import('/src/lane-set.js'),s=watch.lane.shift
      return s&&{at:s.dark?lanterns.find((_,i)=>!s.lit[i]):target(s),dark:s.dark,carrying:s.carrying}
    })
    if(!m)break
    const [x,z]=m.at,side=x>0?-1:1,here=(await read(async()=>{const {yard}=await import('/src/moholla-play.js');return yard.local(watch.pos.x,watch.pos.z)}))
    const stop=m.dark?[x+side*.8,z]:m.carrying?[x+side*1.35,z]:[2.75,-2.5]
    await yardWalk([0,here[1]],[0,stop[1]],stop)
    if(m.dark&&!await read(()=>watch.lane.shift.lit.some(Boolean)))await shot('6-dark')
    await page.waitForFunction(()=>/Take two|Serve table|lantern/.test(document.querySelector('#prompt').textContent));await key('KeyE');await pause(200)
  }
  const served=(await wedding()).served;await say('Plates served',served);assert.ok(served>=6)
  await yardWalk([0,-1],[0,-5.6]);await meet('jui');await shot('7-couple');await choose('bless');await shot('7-bless');await choose('stay');await pause(1200);await shot('7-end')
  let w=await wedding();assert.equal(w.ending,'full');assert.ok(w.blessed);await say('Ending',w.ending)
  await rest(/10:00/);await say('Morning after')
  await phone();await page.click('[data-id="lane:jui"]');await pause(200);await shot('8-find');await page.click('[data-id="lane:find:jui"]');await pause(200)
  // Ring the bell if she is still at home, then ask about the picture.
  const home=await read(()=>watch.lane.find('jui').home)
  if(home){await yardWalk([0,-4.2],[-7.4,-4.4],[-8.7,-6.2]);await face(...await world([-9.2,-7.2]));await page.waitForFunction(()=>document.querySelector('#prompt').textContent.includes('Ring 12/A'));await key('KeyE');await page.waitForSelector('#foot-talk:not([hidden])')}
  else await meet('jui',{from:[-3.6,7.7]})
  await shot('8-jui');await choose('portrait');await choose('pin:jui');await rest(/15:30/);await say('Off to Sadarghat');await yardWalk([0,-4],[0,12.6])
  await phone();await page.click('[data-id="lane:mita"]');await pause(200);await page.click('[data-id="lane:find:mita"]')
  await follow(300);const spot=await read(()=>{const s=watch.landmarks.byId.get('sadar');return [s.world([.4,30]),s.world([.4,19]),s.world([0,14.6])].map(p=>[p.x,p.z])})
  await reach(...spot[0],1.5,60);await reach(...spot[1],.8,60);await face(...spot[2]);await say('With the family');await talk('Family portrait');await shot('9-ghat');await choose('join');await pause(900);await shot('9-photo')
  w=await wedding();assert.equal(w.portrait,'taken');assert.equal(w.portraitIn,1<<hero);await key('KeyP')
  // Close the page and come back. The keepsakes are still on the lane.
  await page.reload();await page.waitForSelector('#free');await page.click('#free');await page.waitForFunction(()=>window.watch?.clock&&!document.querySelector('#hud').hidden,null,{timeout:120000});await pause(900)
  assert.deepEqual(await wedding(),w);await phone();await page.click('[data-id="lane:photo"]');await pause(300);await shot('9-kept');await say('Kept after a reload')
  assert.deepEqual(errors,[]);console.log('Complete in '+((Date.now()-began)/1000).toFixed(0)+' s')
}catch(e){
  await shot('failure').catch(()=>{});console.log(await clock().catch(()=>''),await read(()=>document.querySelector('#prompt')?.textContent+' | '+(watch.offers.owner()||'')+' | '+JSON.stringify(watch.pos.toArray())).catch(()=>''))
  throw e
}finally{await browser.close()}
