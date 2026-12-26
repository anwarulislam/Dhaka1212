// CITY_URL=http://127.0.0.1:1480/ node scripts/check-dhaka-identities.mjs
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {launch,open} from './city-facade-page.mjs'
const dir='tmp/identities'
await mkdir(dir,{recursive:true})
const browser=await launch()
try{
  const {page,errors}=await open(browser,{hooks:false,width:1280,height:720,quality:process.env.QUALITY||'High'})
  const places=await page.evaluate(()=>{
    g.immunity=1e9
    return g.landmarks.sites.filter(a=>a.civic).map(({id,bn})=>({id,bn}))
  })
  assert.ok(places.length>=8)
  await page.waitForFunction(()=>g.scene.children.some(m=>m.name==='Dhaka street signs'&&m.visible))
  await page.evaluate(()=>{
    window.firstSigns=g.scene.children.filter(m=>m.name==='Dhaka street signs').map(m=>{
      const retired={texture:false,geometry:false,material:false}
      for(const [key,asset] of Object.entries({texture:m.material.map,geometry:m.geometry,material:m.material}))
        asset.addEventListener('dispose',()=>retired[key]=true)
      return retired
    })
  })
  for(const {id,bn} of places){
    await page.keyboard.press('m')
    const value='visit-'+id
    const option=page.locator('#destination option[value="'+value+'"]')
    await option.waitFor({state:'attached'})
    assert.equal(await option.count(),1)
    assert.ok((await option.textContent()).includes(bn))
    await page.selectOption('#destination',value)
    await page.click('#travel')
    await page.waitForFunction(id=>g.landmarks.current?.id===id,id,{timeout:10000})
    await page.waitForTimeout(580)
    console.log(id,await page.evaluate(()=>[g.city.district(g.pos),g.landmarks.current.name]))
    await page.screenshot({path:dir+'/'+id+'.jpg',quality:87})
  }
  assert.ok(await page.evaluate(()=>firstSigns.length>0&&firstSigns.every(fields=>Object.values(fields).every(Boolean))))
  assert.deepEqual(errors,[])
  console.log('All destinations reached. Old lettering and textures disposed.')
}finally{await browser.close()}
