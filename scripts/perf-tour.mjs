// Visit the features that share the meshes and shaders this work touches.
// node scripts/perf-tour.mjs <url> [parts] [quality]
// BLOCK=1 damages every portrait on the way, so the game must fall back to
// its generated people. TOUCH=3 emulates a phone.
// Stops at the first thing that does not behave, and prints what it saw, so
// the output of two builds can be compared line by line.
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {launch,page,record} from './perf-kit.mjs'

const [address,wanted='',quality='High']=process.argv.slice(2),blocked=!!process.env.BLOCK
const touch=process.env.TOUCH?{dpr:+process.env.TOUCH}:false,name=process.env.NAME||'tour',dir='tmp/performance/tour/'+name
await mkdir(dir,{recursive:true})
const browser=await launch(),files=new Map()
const make=browser.newContext
browser.newContext=async o=>{
  const context=await make.call(browser,o)
  // Registered first and never undone: the harness wraps this function again.
  if(blocked)await context.route('**/art/portraits/*',r=>r.fulfill({status:200,contentType:'application/octet-stream',body:'damaged'}))
  context.on('request',r=>{const at=r.url().split('/art/portraits/')[1];if(at)files.set(at,(files.get(at)||0)+1)})
  return context
}
const parts={
  // Which portrait files a ride and a walk ask for, and that none is asked twice.
  async portraits(p){
    await record(p,'start',{frames:600,gpu:false})
    await record(p,'shahbag',{frames:900,gpu:false})
    assert.ok([...files.values()].every(n=>n===1),'A portrait was requested twice')
    return {files:[...files.keys()].sort().join(' ')}
  },
  // Three characters on foot, driving and in the selfie camera.
  heroes:p=>p.evaluate(async()=>{
    const out=[]
    for(const persona of [0,1,2]){
      for(const [type,walk] of [['bike',false],['rickshaw',false],['sedan',false],['bike',true]]){
        g.reset(false,{persona,type,walk});perf.calm();await tour.frames(20)
        if(g.persona!==persona||g.type!==(walk?'foot':type))throw Error('Wrong start '+g.type)
        if(!walk){perf.hold('KeyW',true);await tour.frames(45);perf.free();continue}
        g.photo.start(true);if(!g.photo.active)throw Error('No selfie')
        await tour.frames(4);const light=tour.light();if(light<8)throw Error('Black selfie')
        for(const key of ['KeyF','Equal'])g.photo.input(key)
        await tour.frames(40);g.photo.input('Escape');await tour.frames(2)
        if(g.photo.active)throw Error('The camera stayed open')
        const {geometry}=g.playerActors[persona].children[0]
        out.push('hero '+persona+' vertices '+geometry.attributes.position.count)
      }
    }
    return out
  }),
  // Freeze a busy street in photo mode, then carry on.
  photo:p=>p.evaluate(async()=>{
    perf.routes.shahbag.setup();await tour.frames(60)
    const time=g.time
    g.photo.start();await tour.frames(3)
    const before=tour.light();for(const k of ['KeyW','KeyD'])g.photo.input(k)
    await tour.frames(40)
    if(g.time!==time||!g.photo.active)throw Error('The street moved on')
    g.photo.input('Escape');await tour.frames(30)
    if(g.time<=time)throw Error('The street stayed frozen')
    if(before<8)throw Error('Black photo')
    return {frozen:true}
  }),
  // Talk to three neighbours: each must have the close-up face straight away.
  talk:p=>p.evaluate(async()=>{
    perf.routes.shahbag.setup();perf.free();await tour.frames(120)
    const seen=new Set();let calm=0
    for(let n=0;n<40&&seen.size<3;n++){
      const w=g.traffic.walkers.filter(w=>w.visible&&!seen.has(w)&&w.userData.local).sort((a,b)=>tour.apart(a.position)-tour.apart(b.position))[0]
      if(!w){await tour.frames(20);continue}
      seen.add(w)
      const far=w.children[0].geometry.attributes.position.count,yaw=w.rotation.y
      g.pos.set(w.position.x-1.2*Math.sin(yaw),w.position.y,w.position.z-1.2*Math.cos(yaw));g.yaw=g.camYaw=yaw+Math.PI
      if(!g.footTalk.prompt()||!g.footTalk.interact()){seen.delete(w);calm++;await tour.frames(15);continue}
      await tour.frames(3)
      const near=w.children[0].geometry.attributes.position.count
      if(near<far||near<16000)throw Error('No close-up in a conversation '+near+' '+far)
      await tour.frames(30);g.footTalk.close();await tour.frames(20)
    }
    if(!seen.size)throw Error('Nobody to talk to')
    return {talks:seen.size}
  }),
  // A whole bus shift: doors, boarding, three stops and the final fare.
  bus:p=>p.evaluate(async()=>{
    perf.routes.ride.setup();perf.free();await tour.frames(30)
    const cash=g.cash,why=g.transit.startBus();if(why)throw Error(why)
    if(g.type!=='bus')throw Error('No bus')
    let doors=0,stops=0
    for(let i=0;i<4;i++){
      const s=g.waypoint;if(!s?.transit)throw Error('No stop '+i)
      g.pos.set(s.x,0,s.z);g.body.pos.copy(g.pos);g.yaw=g.camYaw=g.body.yaw=g.body.rig.rotation.y=s.yaw;g.speed=0
      await tour.frames(8)
      if(!g.transit.prompt())throw Error('No prompt at stop '+i)
      g.transit.interact()
      for(let k=0;k<20;k++){await tour.frames(10);doors=Math.max(doors,g.body.obj.userData.busDoors||0)}
      stops++
    }
    if(!(doors>.5))throw Error('The doors stayed shut '+doors)
    if(g.cash<=cash)throw Error('No fares')
    return {stops,earned:g.cash>cash,doors:doors>.9}
  }),
  // Take each kind of ride, with its rider, and give it back.
  rides:p=>p.evaluate(async()=>{
    perf.routes.ride.setup();const out=[]
    for(const type of ['cng','rickshaw','bus','sedan','bike','bicycle']){
      const s=g.city.spawn(3);let ok=false
      try{ok=g.collectRide(type,0x2a597d,s)}catch(e){out.push(type+' none');continue}
      if(!ok){out.push(type+' none');continue}
      perf.hold('KeyW',true);await tour.frames(60);perf.free();await tour.frames(20)
      let vertices=0;g.body.rig.traverse(m=>{if(m.isMesh&&m.visible)vertices+=m.geometry.attributes.position.count})
      out.push(type+' '+vertices);g.toFoot();await tour.frames(20)
    }
    return out
  }),
  // Landmarks, a library room, a shop with its keeper and the way back out.
  rooms:p=>p.evaluate(async()=>{
    const out=[]
    for(const id of ['nsu','baitul-mukarram','lalbagh','tsc','curzon','dmc']){
      const site=g.landmarks.byId.get(id)
      g.toFoot();if(!g.fastTravel(site.target))throw Error('Cannot reach '+id)
      await tour.frames(150)
      if(g.landmarks.current!==site)throw Error('Not at '+id)
      if(tour.light()<4)throw Error('Black view at '+id)
      if(id==='nsu'){
        if(!g.scene.getObjectByName('NSU campus'))throw Error('The campus model did not arrive')
        const q=site.world([(40-12)*.94,-6*.94+5.7]);g.pos.set(q.x,3.3*.94,q.z);await tour.frames(60)
        out.push('library '+!!g.room+' '+(tour.light()>4))
      }
      out.push(id)
    }
    g.calendar.skip(g.time,12)
    for(const site of g.shops.sites.slice(0,40).filter((s,i)=>i%13===0)){
      if(!g.fastTravel({x:site.door.x,z:site.door.z,yaw:site.yaw,name:site.name,shop:site.id}))throw Error('Cannot reach the shop')
      await tour.frames(20);g.input('KeyE',true);g.input('KeyE',false);await tour.frames(60)
      if(!g.shops.inside)throw Error('The shop stayed shut '+site.id)
      if(tour.light()<4)throw Error('Black shop')
      g.shops.leave(true);await tour.frames(30)
      if(g.shops.inside)throw Error('Still inside')
      out.push('shop '+site.kind)
    }
    return out
  }),
  // Through the menu and back, and across to the story and back, twice.
  async sessions(p){
    const out=[]
    await p.evaluate(()=>{window.first=g})
    for(const id of ['free','story','free','story','free']){
      await p.evaluate(()=>window.dispatchEvent(new KeyboardEvent('keydown',{code:'Escape'})))
      await p.click('[data-id=menu]')
      await p.waitForTimeout(400)
      await p.click('#'+id)
      await p.waitForSelector('#hud:not([hidden])',{timeout:60000})
      // The page keeps one game per map. Point the harness at the shown one.
      await p.evaluate(id=>{const seen=window.seen??={free:first};seen[id]??=g;window.g=seen[id];if(g.story!==(id==='story'))throw Error('Wrong session')},id)
      out.push(await p.evaluate(async()=>{
        for(const e of document.querySelectorAll('[data-skip],#dialog button'))e.click?.()
        perf.calm();perf.hold('KeyW',true);await tour.frames(180);perf.free()
        if(tour.light()<6)throw Error('Black view')
        const {memory,programs}=g.renderer.info
        return {story:g.story,geometries:memory.geometries,textures:memory.textures,programs:programs.length}
      }))
    }
    const [a,s,b,t,c]=out
    // Everything a session makes for itself must go away with it.
    for(const [p,q] of [[b,c],[s,t]])assert.ok(q.geometries-p.geometries<=Math.max(40,.04*p.geometries),'Geometry grows with each session '+JSON.stringify([a,s,b,t,c]))
    return out
  }
}
let failed=0
try{
  const jobs=Object.keys(parts).filter(k=>!wanted||wanted.split(',').includes(k))
  for(const part of jobs){
    files.clear()
    const {page:p,errors}=await page(browser,{address,quality,touch,...touch&&{width:390,height:844}})
    p.setDefaultTimeout(20000)
    await p.evaluate(()=>{
      window.tour={
        frames:n=>new Promise(done=>{const tick=()=>n--?requestAnimationFrame(tick):done();tick()}),
        apart:q=>Math.hypot(q.x-g.pos.x,q.z-g.pos.z),
        // Average brightness of the last picture.
        light(){
          // The canvas is only readable in the task that drew it. The camera
          // draws when something changes, so nudge its exposure and back.
          if(g.photo.active)for(const k of ['Equal','Minus'])g.photo.input(k)
          g.frame(0)
          const c=document.createElement('canvas');c.width=64;c.height=36
          const x=c.getContext('2d');x.drawImage(g.renderer.domElement,0,0,64,36)
          const d=x.getImageData(0,0,64,36).data;let s=0;for(let i=0;i<d.length;i+=4)s+=d[i]+d[i+1]+d[i+2]
          return s/64/36/3
        }
      }
    })
    try{
      const saw=await parts[part](p)
      if(errors.length)throw Error(errors.join('\n'))
      await p.screenshot({path:dir+'/'+part+'.jpg',quality:85})
      console.log('ok '+part+' '+JSON.stringify(saw))
    }catch(e){failed++;console.log('FAILED '+part+' '+e.message.split('\n').slice(0,3).join(' | '));await p.screenshot({path:dir+'/'+part+'-failed.jpg',quality:85}).catch(()=>{})}
    await p.context().close()
  }
}finally{await browser.close()}
if(failed)process.exit(1)
