import {chromium} from 'playwright-core'
import {mkdir,stat} from 'node:fs/promises'
import assert from 'node:assert/strict'
await mkdir('tmp',{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--use-angle=metal']})
try{
  const page=await browser.newPage({viewport:{width:1440,height:810}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,400))})
  await page.route('**/src/main.js*',async r=>{
    const res=await r.fetch()
    await r.fulfill({response:res,body:(await res.text()).replace('game=await createGame','game=window.debugGame=await createGame')})
  })
  await page.goto('http://127.0.0.1:1212/',{waitUntil:'networkidle'})
  const key=k=>page.keyboard.press(k)
  const shot=async f=>{await page.waitForTimeout(300);await page.screenshot({path:'tmp/'+f+'.jpg',quality:94})}
  const select=async()=>{await page.click('#takeRide');await page.waitForSelector('#hud',{timeout:20000});await page.waitForTimeout(160)}
  const menu=async()=>{await key('Escape');await page.click('[data-id="menu"]')}
  const garage=async()=>{await page.click('#garage');await page.waitForSelector('#showroom:not([hidden])')}
  await garage()
  await page.click('#crewTab');await key('ArrowRight')
  await page.click('#closeUp')
  await shot('portrait')
  await select()
  assert.deepEqual(await page.evaluate(()=>[debugGame.type,debugGame.persona]),['foot',1])
  await key('l');await key('h');await shot('Nila')
  await key('Escape');await menu()
  const types=['bike','sedan','cng','bus','rickshaw']
  for(let i=0;i<5;i++){
    await garage()
    await page.click('#vehiclesTab')
    if(i)await key('ArrowRight')
    await page.selectOption('#startLocation',{index:i})
    await page.click('[aria-label="'+['Jade','Cobalt','Jade','Marigold','Chilli red'][i]+'"]')
    await select()
    const state=await page.evaluate(()=>[debugGame.type,debugGame.persona,debugGame.pos.x,debugGame.pos.z])
    console.log('At spawn',state)
    assert.deepEqual(state.slice(0,2),[types[i],1])
    await page.keyboard.down('w');await page.waitForTimeout(690)
    await page.keyboard.up('w')
    assert.ok(await page.evaluate(()=>debugGame.speed>0))
    await key('l')
    assert.equal(await page.evaluate(()=>debugGame.photo.active),true)
    const time=await page.evaluate(()=>debugGame.time)
    await key('h');await shot('road-'+types[i])
    assert.equal(await page.evaluate(()=>debugGame.time),time)
    if(i===1){
      const download=page.waitForEvent('download',{timeout:6000})
      await key('Enter');await (await download).saveAs('tmp/snapshot.png')
      assert.ok((await stat('tmp/snapshot.png')).size>250000)
    }
    await key('l');await page.keyboard.down('Space');await page.waitForTimeout(580);await page.keyboard.up('Space')
    await key('f');await page.waitForTimeout(80);assert.equal(await page.evaluate(()=>debugGame.type),'foot')
    await key('f');await page.waitForTimeout(80);assert.equal(await page.evaluate(()=>debugGame.type),types[i])
    if(i!==4)await menu()
  }
  await key('m')
  const canvas=page.locator('#cityMap')
  const rect=await canvas.boundingBox()
  const x=rect.x+rect.width*.59,y=rect.y+rect.height*.45
  await page.mouse.move(x,y);await page.mouse.wheel(0,-358);await page.waitForTimeout(250)
  await page.mouse.down();await page.mouse.move(x-42,y+12,{steps:8});await page.mouse.up()
  assert.equal(await page.evaluate(()=>debugGame.waypoint),null)
  await page.mouse.click(x-42,y+12)
  assert.equal(await page.evaluate(()=>!!debugGame.waypoint),true)
  await shot('zoomed')
  await page.mouse.click(x,y,{button:'right'});assert.equal(await page.evaluate(()=>debugGame.waypoint),null)
  await key('m')
  for(const level of ['Performance','Ultra','High']){
    await page.evaluate(q=>{debugGame.settings.quality=q;debugGame.applySettings()},level)
    await page.waitForTimeout(500)
    await shot(level)
  }
  assert.deepEqual(errors,[])
  console.log('Garage, vehicles, photo, map and quality settings passed')
}finally{await browser.close()}
