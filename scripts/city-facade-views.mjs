// Matched street views for the architecture pass. Every run uses the same
// camera, calendar date, weather, random stream and number of simulation steps,
// so a pair of runs differs only in the buildings.
//   node scripts/city-facade-views.mjs before [ids,comma,separated] [--sheet]
import {chromium} from 'playwright-core'
import {mkdir} from 'node:fs/promises'

const args=process.argv.slice(2),flags=args.filter(a=>a.startsWith('--')),[label='after',only]=args.filter(a=>!a.startsWith('--'))
const url=process.env.CITY_URL||'http://127.0.0.1:5428/'
const small=flags.includes('--sheet')
const [width,height]=small?[960,540]:[1600,900]
const quality=flags.includes('--performance')?'Performance':flags.includes('--ultra')?'Ultra':'High'
const dir='tmp/architecture/'+label
await mkdir(dir,{recursive:true})

// along and side are metres from the spawn along the road and right of its
// centre line. Turn is measured to the left in radians, as in the game.
const street={along:0,side:0,eye:1.75,turn:0,pitch:.1,fov:62,weather:'Daylight'}
const views={
  'tatibazar':{place:0,along:4,side:.4,pitch:.13},
  'tatibazar-left':{place:0,along:10,side:2.2,turn:.72,pitch:.2},
  'tatibazar-night':{place:0,along:4,side:.4,pitch:.13,weather:'Night'},
  'tatibazar-blackout':{place:0,along:4,side:.4,pitch:.13,weather:'Night',time:59},
  'tatibazar-roofs':{place:0,along:-6,side:0,eye:27,pitch:-.27},
  'sadarghat':{place:4,pitch:.13},
  'lalbagh':{place:14,pitch:.13},
  'keraniganj':{place:26,pitch:.13},
  'dhanmondi':{place:3,along:30,pitch:.13},
  'dhanmondi-right':{place:3,along:22,side:-2.4,turn:-.75,pitch:.2},
  'uttara':{place:9,pitch:.13},
  'mohammadpur':{place:13,pitch:.13},
  'mohammadpur-left':{place:13,side:3.8,turn:.8,pitch:.2},
  'mohammadpur-rain':{place:13,pitch:.13,weather:'Monsoon'},
  'mohammadpur-night':{place:13,side:3.8,turn:.8,pitch:.2,weather:'Night'},
  'mohammadpur-roofs':{place:13,along:-10,eye:34,pitch:-.33},
  'farmgate':{place:5,pitch:.14},
  'badda':{place:8,pitch:.13},
  'khilgaon':{place:21,pitch:.13},
  'khilgaon-dusk':{place:21,pitch:.13,weather:'Sunset'},
  'jatrabari':{place:27,pitch:.13},
  'agargaon':{place:20,pitch:.14},
  'motijheel':{place:11,pitch:.2},
  'motijheel-left':{place:11,side:6,turn:.75,pitch:.3},
  'kawran':{place:16,pitch:.2},
  'paltan':{place:17,pitch:.2},
  'tejgaon':{place:12,pitch:.13},
  'tejgaon-left':{place:12,side:2.2,turn:.75,pitch:.15},
  'tejgaon-roofs':{place:12,along:-10,eye:32,pitch:-.33},
  'gulshan':{place:2,pitch:.17},
  'gulshan-left':{place:2,side:5,turn:.8,pitch:.22},
  'gulshan-night':{place:2,pitch:.17,weather:'Night'},
  'banani':{place:7,pitch:.17},
  'banani-roofs':{place:7,along:-10,eye:40,pitch:-.33},
  'mirpur':{place:10,pitch:.15},
  'mirpur-left':{place:10,side:6,turn:-.8,pitch:.22},
  'pallabi':{place:28,pitch:.13},
  'pallabi-roofs':{place:28,along:-10,eye:32,pitch:-.33},
  'shop-door':{shop:'tea',eye:1.6,back:6.4,pitch:.12,fov:66},
  'shop-door-motijheel':{shop:'books-11',eye:1.6,back:7,pitch:.13,fov:66},
  'shop-door-dhanmondi':{shop:'tea-3',eye:1.6,back:6.4,pitch:.12,fov:66}
}
const list=only?only.split(','):Object.keys(views)
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--mute-audio',...(process.platform==='darwin'?['--use-angle=metal']:[])]})
const errors=[]
try{
  const page=await browser.newPage({viewport:{width,height}})
  page.on('pageerror',e=>{errors.push(e.message);console.log(e.stack)})
  page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log(m.text().slice(0,400))}})
  await page.addInitScript(quality=>{
    localStorage.setItem('dhaka-settings',JSON.stringify({mute:true,quality,weather:'Daylight',festival:'None'}))
    const origin=Date.UTC(2026,3,8,6)
    Date.now=()=>origin+Math.floor(performance.now())
    let seed=7
    window.reseed=()=>{seed=7}
    Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  },quality)
  // Expose the running game to this disposable page only. No file changes.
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
  // A broken module never opens the HUD. Report its error straight away.
  for(let i=0;!await page.locator('#hud:not([hidden])').count();i++){
    if(errors.length||i>180)throw Error('The game did not start: '+(errors[0]||'no HUD after 45 seconds'))
    await page.waitForTimeout(250)
  }
  await page.addStyleTag({content:'#hud,#utilities{visibility:hidden!important}'})
  await page.evaluate(()=>{window.step=g.frame;g.frame=()=>{}})
  for(const id of list){
    const view={...street,...views[id]}
    if(!views[id])throw Error('Unknown view '+id)
    const info=await page.evaluate(async view=>{
      window.reseed()
      g.time=view.time||0;g.calendar.reset()
      g.settings.weather=view.weather
      let x,z,yaw
      if(view.shop){
        const s=g.shops.sites.find(s=>s.id===view.shop)
        yaw=s.yaw
        x=s.wall.x+Math.sin(yaw)*view.back;z=s.wall.z+Math.cos(yaw)*view.back
      }else{
        const p=g.city.spawn(view.place);yaw=p.yaw
        const right=view.side+p.edge.width*.258
        x=p.x-Math.sin(yaw)*view.along+Math.cos(yaw)*right
        z=p.z-Math.cos(yaw)*view.along-Math.sin(yaw)*right
      }
      yaw+=view.turn
      g.viewCamera=(cam,driven)=>{
        cam.position.set(x,view.eye,z)
        cam.rotation.set(view.pitch,yaw,0,'YXZ')
        cam.fov=view.fov;cam.near=.085;cam.updateProjectionMatrix();cam.updateMatrixWorld()
        if(driven)driven.rig.visible=false
        for(const a of g.playerActors)a.visible=false
        for(const c of [...g.traffic.lake,...g.traffic.drivers,...g.traffic.parked,...g.traffic.cops||[]])
          if(Math.hypot(c.pos.x-x,c.pos.z-z)<13)c.rig.visible=false
        for(const w of g.traffic.walkers||[])if(Math.hypot(w.position.x-x,w.position.z-z)<5)w.visible=false
      }
      window.g.immunity=999
      const settle=()=>{g.pos.set(x,0,z);if(g.body)g.body.pos.copy(g.pos);g.speed=0;g.heat=0;g.yaw=g.camYaw=yaw}
      settle();step(0)
      const count=()=>g.scene.children.filter(m=>m.name?.startsWith('Dhaka ')).length
      let same=0,last=-1
      for(let i=0;i<420&&(i<150||same<40);i++){
        // Load shedding follows the game clock, so hold it inside one.
        if(view.time)g.time=view.time
        settle();step(1/30)
        const n=count()
        same=n===last?same+1:0;last=n
        if(i%4===0)await new Promise(requestAnimationFrame)
      }
      settle();g.renderer.info.autoReset=false;g.renderer.info.reset();step(1/30)
      const {triangles,calls}=g.renderer.info.render
      return {triangles,calls,meshes:last,x:+x.toFixed(1),z:+z.toFixed(1),area:g.city.district({x,z}),weather:g.settings.weather}
    },view)
    await page.waitForTimeout(80)
    await page.screenshot({path:dir+'/'+id+'.jpg',quality:92})
    console.log(id,JSON.stringify(info))
  }
}finally{await browser.close()}
if(errors.length){console.log('Errors',errors.length);process.exitCode=1}
