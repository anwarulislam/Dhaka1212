// Run against the development server so this disposable page can inspect g.
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {launch} from './city-facade-page.mjs'

const url=process.env.CITY_URL||'http://127.0.0.1:5492/'
const output='tmp/navigation/search'
await mkdir(output,{recursive:true})
const browser=await launch()

async function check(width,height,touch){
  const page=await browser.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch})
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  await page.addInitScript(touch=>localStorage.setItem('dhaka-settings',JSON.stringify({
    mute:true,subtitle:touch?'বাংলা':'English',quality:'Performance',weather:'Daylight',festival:'None'
  })),touch)
  await page.route('**/src/main.js*',async r=>{
    const res=await r.fetch()
    await r.fulfill({response:res,body:(await res.text()).replace('game=await createGame','game=window.g=await createGame')})
  })
  await page.goto(url)
  await page.click('#free')
  await page.waitForSelector('#hud:not([hidden])',{timeout:60000})
  const key=code=>page.keyboard.press(code)
  const use=selector=>touch?page.tap(selector):page.click(selector)
  const input=page.locator('#placeSearch')
  const choice=()=>page.inputValue('#destination')
  const shot=async id=>{
    await page.evaluate(()=>document.fonts.ready.then(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true))))))
    await page.screenshot({path:output+'/'+width+'-'+id+'.jpg',quality:90})
  }
  await key('m')
  await use('#placeSearch')
  assert.equal(await input.getAttribute('aria-expanded'),'true')
  assert.equal(await page.locator('#placeResults [role=option]').count(),8)
  assert.ok(await page.evaluate(()=>['#panel','.atlasSheet','.mapSide','.placePopup'].every(s=>{
    const el=document.querySelector(s),r=el.getBoundingClientRect()
    return el.scrollWidth<=el.clientWidth+1&&r.bottom<=innerHeight+1&&r.y>=-1&&r.x>=-1&&r.right<=innerWidth+1
  })),width+'px overflow')
  await shot('nearby')
  if(touch){
    await input.fill('রোড ১১ বনানী')
    await use('#placeResults [role=option]:first-child')
    assert.match(await choice(),/^street-/)
    assert.equal(await page.textContent('#toPlace'),'রোড ১১')
    await use('#clearRoute')
    await use('#placeSearch')
    await input.fill('নর্থ সাউথ বিশ্ববিদ্যালয়')
    await shot('results')
    await use('[data-destination="visit-nsu"]')
    assert.equal(await page.textContent('#toPlace'),'নর্থ সাউথ বিশ্ববিদ্যালয়')
    assert.match(await page.textContent('#toRoad'),/[০-৯]/)
  }else{
    await page.evaluate(()=>{
      const input=g.input
      window.keys=[]
      g.input=(...args)=>{keys.push(args);return input(...args)}
    })
    await page.keyboard.type('mwpeglwasd')
    assert.equal(await input.inputValue(),'mwpeglwasd')
    assert.deepEqual(await page.evaluate(()=>keys),[])
    await key('Enter')
    assert.equal(await choice(),'')
    await key('Escape')
    assert.equal(await input.getAttribute('aria-expanded'),'false')
    await input.fill('nsU')
    await shot('results')
    await key('ArrowDown')
    assert.equal(await input.getAttribute('aria-activedescendant'),'placeResult-1')
    await key('ArrowUp')
    await key('Enter')
  }
  assert.equal(await choice(),'visit-nsu')
  assert.equal(await page.evaluate(()=>g.waypoint.landmark),'nsu')
  assert.ok(await page.isEnabled('#travel'))
  await shot('route')
  if(!touch){
    await input.fill('Tea Mirpur')
    await key('Enter')
    assert.equal(await choice(),'tea-10')
    assert.equal(await page.inputValue('#shopArea'),'10')
    await page.selectOption('#shopArea','0')
    assert.match(await page.textContent('#visitedCount'),/\/ 9 shops/)
    await page.selectOption('#destination','bakery-0')
    assert.equal(await page.evaluate(()=>g.waypoint.shop),'bakery-0')
    await page.selectOption('#destination',{label:'Hatirjheel'})
    assert.equal(await page.textContent('#toPlace'),'Hatirjheel')
    await page.selectOption('#destination','visit-t1')
    assert.deepEqual(await page.evaluate(()=>g.waypoint.spot),[-54,49])
    await input.fill('English Road')
    await key('Enter')
    const street=await choice()
    assert.match(street,/^street-/)
    await key('m')
    await key('m')
    assert.equal(await choice(),street)
    await input.fill('NSU')
    await key('Enter')
    assert.equal(await choice(),'visit-nsu')
  }
  await use('#travel')
  await page.waitForFunction(()=>g.landmarks.current?.id==='nsu'&&g.waypoint===null)
  if(!touch){
    // Pause simulation between opens and isolate each lock independently.
    await page.evaluate(()=>{
      g.frame=()=>{}
      g.waypoint=g.target={x:g.pos.x+40,z:g.pos.z,name:'Guided destination'}
      g.path=[g.pos,{x:g.pos.x+20,z:g.pos.z+21},g.target]
      g.nav.next={turn:'left',metres:29};g.pathTime=.1
    })
    await key('m')
    assert.match(await page.textContent('#toRoad'),/^58 m/)
    await page.selectOption('#destination',{label:'Hatirjheel'})
    assert.doesNotMatch(await page.textContent('#toRoad'),/^58 m/)
    await key('m')
    for(const name of ['transit','rally','alap','outings','delivery']){
      await page.evaluate(name=>{
        window.prev=g[name]
        g[name]=name==='delivery'?{}:{[name==='alap'||name==='outings'?'busy':'active']:true}
        window.pin=g.waypoint=g.target={x:g.pos.x+40,z:g.pos.z,name:'Locked destination'}
      },name)
      await key('m')
      for(const id of ['placeSearch','destination','shopArea','clearRoute','travel'])
        assert.ok(await page.isDisabled('#'+id),name+' must lock '+id)
      await page.click('#cityMap')
      assert.ok(await page.evaluate(()=>g.waypoint===pin&&g.target===pin))
      await key('m')
      await page.evaluate(name=>{g[name]=prev},name)
    }
  }
  assert.deepEqual(errors,[])
  await page.close()
  console.log('Search, route and fast travel passed at',width+'×'+height,touch?'Bangla touch':'English keyboard + locks')
}
try{
  await check(1440,900,false)
  await check(390,844,true)
  await check(844,390,true)
}finally{await browser.close()}
