// Open the running game in a disposable, muted browser with a fixed clock and
// random stream. Nothing on disk changes: hooks exist in the test page only.
import {chromium} from 'playwright-core'
import {execFileSync} from 'node:child_process'

export const url=process.env.CITY_URL||'http://127.0.0.1:5428/'
const original='73329b6'
const files=['city-build-facades','city-build-districts','city-build-textures','city-build-footprints']

export const launch=()=>chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--mute-audio',...(process.platform==='darwin'?['--use-angle=metal']:[])]})

// With baseline set, the page receives the four facade modules as they were
// before this work, which gives matched comparisons on one server.
export async function open(browser,{quality='High',width=1600,height=900,baseline=false,hooks=true,weather='Daylight',address=url,phone=false}={}){
  // A phone has a touch screen and no mouse, so it gets the touch layout.
  const context=await browser.newContext({viewport:{width,height},...phone&&{isMobile:true,hasTouch:true,deviceScaleFactor:2}}),page=await context.newPage(),errors=[]
  page.on('pageerror',e=>{errors.push(e.message);console.log(e.stack)})
  page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log(m.text().slice(0,400))}})
  await page.addInitScript(([quality,weather])=>{
    if(!localStorage.getItem('dhaka-settings'))
      localStorage.setItem('dhaka-settings',JSON.stringify({mute:true,quality,weather,festival:'None'}))
    const origin=Date.UTC(2026,3,8,6)
    Date.now=()=>origin+Math.floor(performance.now())
    let seed=7
    window.reseed=()=>{seed=7}
    Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  },[quality,weather])
  if(baseline)for(const file of files)await page.route('**/src/'+file+'.js*',async r=>{
    const res=await r.fetch(),three=(await res.text()).match(/"(\/node_modules\/[^"]*three\.js[^"]*)"/)
    let body=execFileSync('git',['show',original+':src/'+file+'.js'],{encoding:'utf8'})
    if(/from 'three'/.test(body)){
      if(!three)throw Error('Cannot find the served path of three for '+file)
      body=body.replace("from 'three'","from '"+three[1]+"'")
    }
    await r.fulfill({contentType:'text/javascript',body})
  })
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
  // Start again in the same browser, as after closing the game: saves stay.
  async function start(){
    await page.goto(address,{waitUntil:'networkidle'})
    await page.click('#free')
    // A broken module never opens the HUD. Report its error straight away.
    for(let i=0;!await page.locator('#hud:not([hidden])').count();i++){
      if(errors.length||i>180)throw Error('The game did not start: '+(errors[0]||'no HUD after 45 seconds'))
      await page.waitForTimeout(250)
    }
    if(hooks){
      // Advance the game by hand, so every run takes the same number of steps.
      await page.addStyleTag({content:'#hud,#utilities{visibility:hidden!important}'})
      await page.evaluate(()=>{window.step=g.frame;g.frame=()=>{}})
    }
  }
  await start()
  return {page,errors,start}
}
