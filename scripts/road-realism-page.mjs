// Open the running game in a disposable, muted browser with a fixed clock and
// random stream. With baseline set, the page gets the road shader as it was
// before this work, so one server gives matched pairs. Test page only.
import {chromium} from 'playwright-core'
import {execFileSync} from 'node:child_process'

export const url=process.env.ROAD_URL||'http://127.0.0.1:5481/'
export const original='be85dd1'

export const launch=()=>chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--mute-audio',...(process.platform==='darwin'?['--use-angle=metal']:[])]})

export async function open(browser,{quality='High',width=1600,height=900,baseline=false,weather='Daylight',road='Polished',probe=process.env.ROAD_PROBE}={}){
  const context=await browser.newContext({viewport:{width,height}}),page=await context.newPage(),errors=[]
  page.on('pageerror',e=>{errors.push(e.message);console.log(e.stack)})
  // Three reports a failed or suspicious GLSL program on the console.
  page.on('console',m=>{
    const text=m.text()
    if(m.type()==='error'||/THREE\.WebGLProgram|WebGL.*(INVALID|warning)/i.test(text)){errors.push(text);console.log(text.slice(0,1500))}
  })
  await page.addInitScript(([quality,weather,road])=>{
    if(!localStorage.getItem('dhaka-settings'))
      localStorage.setItem('dhaka-settings',JSON.stringify({mute:true,quality,weather,road,festival:'None'}))
    const origin=Date.UTC(2026,3,8,6)
    Date.now=()=>origin+Math.floor(performance.now())
    let seed=7
    window.reseed=()=>{seed=7}
    Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  },[quality,weather,road])
  if(baseline)await page.route('**/src/city-road-surface.js*',async r=>{
    const res=await r.fetch(),three=(await res.text()).match(/"(\/node_modules\/[^"]*three\.js[^"]*)"/)
    if(!three)throw Error('Cannot find the served path of three')
    const body=execFileSync('git',['show',original+':src/city-road-surface.js'],{encoding:'utf8'}).replace("from 'three'","from '"+three[1]+"'")
    await r.fulfill({contentType:'text/javascript',body})
  })
  // ROAD_PROBE='vec3(puddle)' paints one shader value on the road instead.
  if(probe)await page.route('**/src/road-realism-shader.js*',async r=>{
    const res=await r.fetch(),text=await res.text(),body=text.replace('diffuseColor.rgb=tarmac;','diffuseColor.rgb='+probe+';')
    if(body===text)throw Error('The probe no longer matches the road shader')
    await r.fulfill({response:res,body})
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
  await page.goto(url,{waitUntil:'networkidle'})
  await page.click('#free')
  for(let i=0;!await page.locator('#hud:not([hidden])').count();i++){
    if(errors.length||i>180)throw Error('The game did not start: '+(errors[0]||'no HUD after 45 seconds'))
    await page.waitForTimeout(250)
  }
  await page.addStyleTag({content:'#hud,#utilities{visibility:hidden!important}'})
  await page.evaluate(()=>{window.step=g.frame;g.frame=()=>{}})
  return {page,errors}
}
