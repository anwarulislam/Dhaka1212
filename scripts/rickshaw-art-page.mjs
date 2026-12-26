// Open the running game in a disposable, muted browser for the vehicle paint
// checks. The hooks live in the test page only and nothing on disk changes.
import {chromium} from 'playwright-core'
import {execFileSync} from 'node:child_process'

export const url=process.env.PAINT_URL||'http://127.0.0.1:5482/'
export const base='be85dd1'
export const launch=()=>chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--mute-audio',...(process.platform==='darwin'?['--use-angle=metal']:[])]})

// With baseline set, the page receives the livery module as it was before
// this work. Everything else is the same server and the same source. A function
// may edit that module on its way to the page, for control experiments.
export async function open(browser,{quality='High',width=1600,height=900,baseline=false,play=true,software=false}={}){
  const context=await browser.newContext({viewport:{width,height}}),page=await context.newPage(),errors=[]
  page.on('pageerror',e=>{errors.push(e.message);console.log(e.stack)})
  page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log(m.text().slice(0,400))}})
  await page.addInitScript(quality=>{
    if(!localStorage.getItem('dhaka-settings'))
      localStorage.setItem('dhaka-settings',JSON.stringify({mute:true,quality,weather:'Daylight',festival:'None'}))
    const origin=Date.UTC(2026,3,8,6)
    Date.now=()=>origin+Math.floor(performance.now())
    let seed=7
    window.reseed=()=>{seed=7}
    Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  },quality)
  // Canvas drawing on the processor is exact and repeatable. On the graphics
  // chip, edges depend on how the driver groups the strokes.
  if(software)await page.addInitScript(()=>{
    const get=HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext=function(type,options){
      return get.call(this,type,type==='2d'?{...options,willReadFrequently:true}:options)
    }
  })
  if(baseline){
    const old=execFileSync('git',['show',base+':src/vehicle-livery.js'],{encoding:'utf8'})
    const body=typeof baseline==='function'?baseline(old):old
    await page.route('**/src/vehicle-livery.js*',r=>r.fulfill({contentType:'text/javascript',body}))
  }
  await page.route('**/src/main.js*',async r=>{
    const res=await r.fetch()
    await r.fulfill({response:res,body:(await res.text()).replace('game=await createGame','game=window.g=await createGame')})
  })
  await page.route('**/src/game.js*',async r=>{
    const res=await r.fetch(),text=await res.text()
    const body=text.replace('people(dt);camera(dt);','people(dt);camera(dt);g.viewCamera?.(cam,driven);')
      .replace('g.canvas=canvas','Object.assign(g,{canvas,cam,scene,renderer})')
    if(body.length<text.length+40)throw Error('Camera hook no longer matches game.js')
    await r.fulfill({response:res,body})
  })
  await page.goto(url,{waitUntil:'networkidle'})
  if(!play)return {page,errors}
  await page.click('#free')
  for(let i=0;!await page.locator('#hud:not([hidden])').count();i++){
    if(errors.length||i>240)throw Error('The game did not start: '+(errors[0]||'no HUD after 60 seconds'))
    await page.waitForTimeout(250)
  }
  await page.addStyleTag({content:'#hud,#utilities{visibility:hidden!important}'})
  // Advance the game by hand, so every run takes the same number of steps.
  await page.evaluate(()=>{window.step=g.frame;g.frame=()=>{}})
  return {page,errors}
}
