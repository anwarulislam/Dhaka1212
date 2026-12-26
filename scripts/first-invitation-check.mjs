// A real fresh game, through public controls only. No player state edits.
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {launch,url} from './city-facade-page.mjs'
const dir='tmp/first-invitation'
await mkdir(dir,{recursive:true})
const browser=await launch()
const errors=[]
async function play(mode){
  const touch=mode==='touch',drive=mode==='drive'
  const page=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1280,height:720},hasTouch:touch,isMobile:touch})
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)})
  page.setDefaultTimeout(30000)
  const shot=async name=>{
    await page.waitForTimeout(350)
    await page.screenshot({path:dir+'/'+mode+'-'+name+'.jpg',quality:90})
  }
  const action=async selector=>touch?page.tap(selector):page.click(selector)
  try{
    await page.goto(url,{waitUntil:'networkidle'})
    if(touch){
      await action('#menuCaptions [value="বাংলা"]')
      await page.reload({waitUntil:'networkidle'})
      assert.equal(await page.getAttribute('#menuCaptions [value="বাংলা"]','aria-pressed'),'true')
    }
    await shot('menu')
    await action('#free')
    await page.waitForSelector('#hud:not([hidden])',{timeout:120000})
    await page.waitForTimeout(1600)
    await shot('bike')
    console.log(mode,'at bike',await page.innerText('#mission'))
    assert.equal(await page.getAttribute('#hud','data-invite'),'ride')
    assert.equal(await page.isVisible('.store-marker'),false)
    const pin=await page.locator('#foot-errand.invitation-pin').boundingBox()
    assert.ok(pin&&pin.x>0&&pin.x+pin.width<page.viewportSize().width,'Jui is in frame')
    if(drive){
      await page.keyboard.down('w')
      try{await page.waitForSelector('#hud[data-invite=""]',{timeout:5500})}
      finally{await page.keyboard.up('w')}
      assert.ok(!(await page.innerText('#mission')).includes('invitation'))
      assert.equal(await page.isVisible('#foot-errand'),false)
      return
    }
    if(touch)await action('#mountButton')
    else await page.keyboard.press('f')
    await page.waitForTimeout(1100)
    await shot('foot')
    const text=await page.textContent('#prompt')
    console.log(mode,'on foot',text)
    assert.match(text,touch?/জুঁই/:/Jui/)
    assert.ok(!/punch/i.test(await page.innerText('#hud')))
    if(touch)await action('#prompt')
    else await page.keyboard.press('e')
    await page.waitForSelector('#foot-talk:not([hidden])')
    await shot('jui')
    const pick=async a=>action('.ft-options [data-action="'+a+'"]')
    if(mode==='later'){
      await pick('later')
      await page.waitForSelector('#hud[data-invite=""]')
      assert.equal(await page.isVisible('#foot-errand'),false)
      return
    }
    await pick('look');await shot('card')
    await pick('blank');await shot('choices')
    const choices=await page.innerText('.ft-options')
    console.log(mode,choices)
    assert.match(choices,touch?/১৫:০০/:/15:00/)
    const destination=touch?'pin:hannan':'pin:hasib'
    const expected=(await page.innerText('.ft-options [data-action="'+destination+'"]')).split(' · ').at(-1).trim()
    await pick(destination)
    await page.waitForSelector('#hud[data-invite=""]')
    await shot('route')
    const mission=await page.innerText('#mission')
    console.log(mode,mission)
    assert.match(mission,touch?/হান্নান/:/Hasib/)
    assert.match(mission,touch?/১৪:/:/14:/)
    assert.ok(mission.endsWith(expected),'route length should match dialogue')
    assert.equal(await page.textContent('#pin'),expected)
  }finally{await page.close()}
}
try{
  const requested=process.argv.slice(2)
  for(const mode of requested.length?requested:['desktop','touch','drive','later'])await play(mode)
  assert.deepEqual(errors,[])
}finally{await browser.close()}
