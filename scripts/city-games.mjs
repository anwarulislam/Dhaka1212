// Drive all five phone activities with the controls and visible indicators
// in a throwaway profile. Use a dev server or built preview as the URL.
import {chromium} from 'playwright-core'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const url=process.argv[2]||'http://127.0.0.1:1212/'
const dir='tmp/city-games'
await mkdir(dir,{recursive:true})
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--mute-audio','--enable-unsafe-swiftshader',...(process.platform==='darwin'?['--use-angle=metal']:[])]})
const page=await browser.newPage({viewport:{width:1250,height:760}})
page.setDefaultTimeout(18000)
const errors=[]
page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)})
page.on('console',e=>{if(e.type()==='error')console.log(e.text().slice(0,460))})
const tap=id=>page.locator('[data-id="'+id+'"]:visible').first().click()
const key=k=>page.keyboard.press(String(k))
const pause=ms=>page.waitForTimeout(ms)
const wallet=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('dhaka-free-wallet-v1')))
const shot=name=>page.screenshot({path:dir+'/'+name+'.jpg',quality:91})
const score=()=>page.locator('.cg-desk strong').innerText()
const lines=()=>page.locator('.cg-desk p').innerText()
const play=async id=>{
  await tap('play:'+id)
  await page.locator('.city-match').waitFor()
  console.log(id,await score())
}
const start=async()=>{
  await page.locator('#free').click()
  await page.locator('#hud').waitFor({timeout:90000})
  await pause(600)
  await key('p');await tap('living')
}
try{
  await page.goto(url)
  await start()
  const before=await wallet()
  await play('paint')
  for(const k of [1,2,3,4])await key(k)
  assert.equal(await score(),'Panel saved')
  assert.deepEqual((await wallet()).ledger.games.art,{paint:1,motif:1,trim:1})
  await shot('paint')
  await key('Escape')
  await play('concert')
  const fourth=(await lines()).includes('Drum circle')
  for(const k of [fourth?4:1,2,3,1])await key(k)
  assert.equal(await score(),'Event won')
  await shot('concert')
  await page.locator('[data-leave]').click()
  await play('umpire')
  await key(1)
  for(let i=0;i<3;i++){
    const slider=page.locator('.cg-image input')
    const bounds=await slider.boundingBox()
    await page.mouse.click(bounds.x+8+(bounds.width-16)*.616,bounds.y+bounds.height*.5)
    // Read the red ball at the turf or the red-and-white rope by the boot.
    const grounded=await page.locator('.cg-image canvas').evaluate(canvas=>{
      const ctx=canvas.getContext('2d')
      function red(x,y,w,h){
        const {data}=ctx.getImageData(x,y,w,h)
        for(let j=0;j<data.length;j+=4)if(data[j]>160&&data[j+1]<105&&data[j+2]<100)return true
        return false
      }
      return red(405,335,45,35)||red(644,270,25,65)
    })
    await slider.press('End')
    if(!i)await shot('umpire')
    await key(grounded?2:1)
    console.log(await lines())
    if(i<2)await key(1)
  }
  assert.equal(await score(),'Event won')
  await key('Escape')
  await play('fish')
  await key(1)
  await page.getByText('Bite! Strike now').waitFor()
  await key(1)
  for(let j=0;j<40;j++){
    const s=await score()
    if(!s.includes('Tension'))break
    await key(+s.match(/Tension (\d+)/)[1]>.68*100?2:1)
    await pause(170)
  }
  assert.equal(await score(),'Catch landed')
  await shot('fish')
  const prior=(await wallet()).cash
  await page.locator('[data-sell]').click()
  assert.ok((await wallet()).cash>prior)
  await key('Escape')
  await play('kite')
  await key(1)
  for(let j=0;j<180;j++){
    const s=await score()
    if(!s.includes('Tension'))break
    const tension=+s.match(/Tension (\d+)/)[1]
    if(tension<51)await key(1)
    if(tension>67)await key(2)
    if(j===29)await shot('kite')
    await pause(87)
  }
  assert.equal(await score(),'Event won')
  await key('Escape')
  const after=await wallet()
  assert.ok(after.cash>before.cash)
  for(const id of ['kite','umpire','fish','concert','paint']){
    assert.equal(after.ledger.games.wins[id],1)
    assert.ok(after.ledger.completed.includes(id))
  }
  await shot('completed')
  await page.reload();await start()
  const restored=await wallet()
  assert.deepEqual(restored.ledger.games,after.ledger.games)
  await page.setViewportSize({width:390,height:844})
  await play('fish')
  await shot('mobile')
  await key('Escape');await key('Escape');await key('p')
  assert.deepEqual(errors,[])
  console.log('PASS · five activities, daily rewards and reload')
}catch(e){
  console.log((await page.locator('body').innerText()).slice(-850))
  await shot('error').catch(()=>{})
  throw e
}finally{await browser.close()}
