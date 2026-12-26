// The cast inside the running game, before and after, from the same place with
// the same light, camera, calendar, random stream and number of steps.
//   node scripts/portrait-game.mjs views [names,comma,separated]
//   Add --blocked to see the game without any of the files.
//   node scripts/portrait-game.mjs perf [Performance|High|Ultra]
import {mkdirSync,writeFileSync} from 'node:fs'
import {gpu,serve,launch,useBaseline} from './portrait-page.mjs'

const args=process.argv.slice(2),blocked=args.includes('--blocked'),[mode='views',option]=args.filter(a=>!a.startsWith('--')),dir='tmp/portrait/game'
mkdirSync(dir,{recursive:true})

async function open(browser,url,{baseline,quality='High',width=960,height=640}){
  const context=await browser.newContext({viewport:{width,height}}),page=await context.newPage(),errors=[],packs=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')!(blocked&&/ERR_FAILED/.test(m.text()))&&errors.push(m.text().slice(0,300))})
  page.on('response',async r=>{
    if(r.status()>=400)errors.push(r.status()+' '+new URL(r.url()).pathname)
    if(r.url().includes('/art/portraits/'))packs.push([r.url().split('/').at(-1),+(r.headers()['content-length']||0)])
  })
  await page.addInitScript(quality=>{
    localStorage.setItem('dhaka-settings',JSON.stringify({mute:true,quality,weather:'Daylight',festival:'None'}))
    const origin=Date.UTC(2026,3,8,6)
    Date.now=()=>origin+Math.floor(performance.now())
    let seed=7
    window.reseed=()=>{seed=7}
    Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  },quality)
  if(baseline)await useBaseline(page)
  // What a player sees when none of the files can be fetched.
  else if(blocked)await page.route('**/art/portraits/*',r=>r.abort())
  await page.route('**/src/main.js*',async r=>{
    const res=await r.fetch()
    await r.fulfill({response:res,body:(await res.text()).replace('game=await createGame','game=window.g=await createGame')})
  })
  await page.route('**/src/game.js*',async r=>{
    const res=await r.fetch(),text=await res.text()
    let body=text
    const hook=(from,to)=>{
      if(!body.includes(from))throw Error('The test hook no longer matches game.js at '+from)
      body=body.replace(from,to)
    }
    if(baseline)hook('preparePlayer(firstPersona)','')
    hook('people(dt);camera(dt);','people(dt);camera(dt);g.viewCamera?.(cam);')
    hook('g.canvas=canvas','Object.assign(g,{canvas,cam,scene,renderer})')
    hook('const wedding=','g.actors=actors;const wedding=')
    await r.fulfill({response:res,body})
  })
  await page.goto(url,{waitUntil:'domcontentloaded'})
  await page.waitForSelector('#free:visible',{timeout:60e3})
  await page.click('#free')
  await page.waitForSelector('#hud:not([hidden])',{timeout:60e3})
  await page.addStyleTag({content:'#hud,#utilities{visibility:hidden!important}'})
  await page.evaluate(()=>{window.step=g.frame;g.frame=()=>{}})
  return {page,errors,packs}
}

// Stand in one spot on foot, with company two metres ahead.
const stage=async({weather='Daylight',cast=[],ride,camera='Chase',persona=0,eye,look=[0,1.5,0],fov=36,walk=0,frames=70})=>{
  const {createWalker}=await import('/src/streetlife-people.js')
  const looks={oishi:[8,0,0xb8433a],jalil:[12,3,0x3d5a78],rowshan:[4,2,0xe9e0cf,true],kuddus:[5,0,0x7a5a2c],shefali:[11,0,0x6fa3a0],moti:[3,0,0x54704f],gias:[6,0,0xd8dfe6]}
  reseed();g.time=0;g.calendar.reset()
  Object.assign(g.settings,{weather,camera});g.immunity=1e9;g.heat=0;g.viewCamera=null
  if(g.type!=='foot')g.toFoot()
  g.persona=persona
  for(const a of g.actors)a.visible=false
  for(const b of window.company||[])g.scene.remove(b)
  const p=g.city.spawn(3),yaw=p.yaw,sin=Math.sin(yaw),cos=Math.cos(yaw)
  const spot=(x,z)=>[p.x-sin*24+cos*x+sin*z,p.z-cos*24-sin*x+cos*z]
  window.company=cast.map((name,i)=>{
    const [id,cut,dye,senior]=looks[name],b=createWalker(id,{campus:true,senior})
    b.userData.setTailoring(cut);b.userData.setOutfit(dye);b.userData.detail(true)
    const [x,z]=spot((i-(cast.length-1)/2)*.72,-2.4)
    b.position.set(x,0,z);b.rotation.y=yaw+Math.PI;g.scene.add(b)
    return b
  })
  if(ride){
    const [x,z]=spot(0,0)
    g.pos.set(x,0,z)
    if(!g.collectRide(ride,0xc8233f,{x,z}))throw Error('No '+ride)
  }
  const origin=g.pos.clone(),y0=g.pos.y,dir=ride?g.yaw:yaw
  let travelled=0
  const hold=dt=>{
    travelled+=walk*dt
    const [x,z]=ride?[origin.x-Math.sin(dir)*travelled,origin.z-Math.cos(dir)*travelled]:spot(0,-travelled)
    g.pos.set(x,y0,z);g.yaw=dir;g.speed=walk;g.heat=0;g.body?.pos.copy(g.pos)
  }
  if(eye)g.viewCamera=cam=>{
    const near=([x,,z])=>ride?[g.pos.x+Math.cos(dir)*x+Math.sin(dir)*z,g.pos.z-Math.sin(dir)*x+Math.cos(dir)*z]:spot(x,z)
    const [x,z]=near(eye),[u,w]=near(look)
    cam.position.set(x,eye[1],z);cam.lookAt(u,look[1],w);cam.fov=fov;cam.updateProjectionMatrix()
  }
  for(let i=0;i<frames;i++){
    hold(1/30);step(1/30)
    for(const [i,b] of company.entries()){b.position.y=g.actors[g.persona].position.y;b.userData.idle?.(g.time+i)}
    // Packs arrive over the network and swap one mesh per drawn frame.
    if(i%3===0)await new Promise(r=>requestAnimationFrame(r))
  }
  // Compare finished people, however long the files took.
  await (await import('/src/portrait-art.js')).portraitsReady()
  for(let i=0;i<16;i++){
    hold(0);step(1/600)
    for(const b of company)b.userData.idle?.(g.time)
    await new Promise(r=>requestAnimationFrame(r))
  }
  return {at:[g.pos.x.toFixed(1),g.pos.z.toFixed(1)]}
}
const views={
  chase:{},
  walking:{walk:1.7},
  rafi:{eye:[.35,1.62,-1.15],look:[0,1.45,0]},
  back:{eye:[-.7,1.75,1.5],look:[0,1.3,0]},
  friends:{cast:['oishi','jalil','rowshan','kuddus','moti'],eye:[0,1.45,.6],look:[0,1.05,-2.4],fov:50},
  oishi:{cast:['oishi'],eye:[.18,1.55,-1.5],look:[0,1.45,-2.4]},
  jalil:{cast:['jalil'],eye:[-.2,1.6,-1.5],look:[0,1.48,-2.4]},
  rowshan:{cast:['rowshan'],eye:[.22,1.55,-1.5],look:[0,1.44,-2.4]},
  night:{cast:['oishi','moti'],eye:[.1,1.55,-.9],look:[0,1.36,-2.4],weather:'Night'},
  first:{camera:'First person'},
  bike:{ride:'bike',eye:[1.7,1.6,-1.9],look:[0,1.05,0],fov:44},
  rickshaw:{ride:'rickshaw',eye:[1.7,1.7,-2.6],look:[0,1.05,-.4],fov:44},
  nila:{persona:1,eye:[.35,1.62,-1.15],look:[0,1.45,0]},
  babu:{persona:2,eye:[.35,1.62,-1.15],look:[0,1.45,0]},
  rain:{cast:['shefali','gias'],eye:[.1,1.55,-.9],look:[0,1.36,-2.4],weather:'Monsoon'}
}
// One slow stretch along the pavement, a pixel read after each step so that
// the time includes the graphics work.
const stretch=async()=>{
  reseed();g.time=0;g.calendar.reset();g.viewCamera=null
  Object.assign(g.settings,{weather:'Daylight',camera:'Chase'});g.immunity=1e9;g.heat=0
  if(g.type!=='foot')g.toFoot()
  const p=g.city.spawn(3),y=g.pos.y,gl=g.renderer.getContext(),pixel=new Uint8Array(4),ms=[],tris=[],calls=[]
  const put=s=>{g.pos.set(p.x-Math.sin(p.yaw)*(24+s),y,p.z-Math.cos(p.yaw)*(24+s));g.yaw=p.yaw;g.speed=1.7;g.heat=0;g.body?.pos.copy(g.pos)}
  for(let i=0;i<60;i++){put(0);step(1/30);if(i%3===0)await new Promise(r=>requestAnimationFrame(r))}
  g.renderer.info.autoReset=false
  for(let i=0;i<220;i++){
    put(i*1.7/60);g.renderer.info.reset()
    const t=performance.now()
    step(1/60);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
    ms.push(performance.now()-t)
    tris.push(g.renderer.info.render.triangles);calls.push(g.renderer.info.render.calls)
    if(i%8===0)await new Promise(r=>requestAnimationFrame(r))
  }
  g.renderer.info.autoReset=true
  return {ms,tris,calls,memory:{...g.renderer.info.memory}}
}

const server=await serve()
try{
  await gpu(async()=>{
    const browser=await launch()
    try{
      const kits={}
      await Promise.all(['before','after'].map(async label=>{kits[label]=await open(browser,server.url,{baseline:label==='before',...(mode==='perf'?{quality:option,width:1280,height:720}:{})})}))
      if(mode==='views'){
        const names=option?option.split(','):Object.keys(views),shots=[]
        for(const name of names)for(const label of ['before','after']){
          const {page}=kits[label]
          await page.bringToFront()
          const info=await page.evaluate(stage,views[name])
          const file=dir+'/'+name+'-'+label+'.jpg',image=await page.screenshot({path:file,type:'jpeg',quality:90})
          shots.push([name+' · '+label,image.toString('base64')]);console.log(name,label,info.at.join(' '))
        }
        const sheet=await (await browser.newContext({viewport:{width:1920,height:100}})).newPage()
        await sheet.setContent('<body style="margin:0;display:grid;grid-template-columns:repeat(4,480px);font:15px sans-serif;background:#222;color:#fff">'+
          shots.map(([t,d])=>`<figure style="margin:0;position:relative"><img style="width:480px;display:block" src="data:image/jpeg;base64,${d}"><figcaption style="position:absolute;left:6px;top:4px;text-shadow:0 0 4px #000">${t}</figcaption></figure>`).join(''))
        await sheet.screenshot({path:dir+'/sheet.jpg',type:'jpeg',quality:88,fullPage:true})
      }else{
        const runs={before:[],after:[]}
        for(const label of ['before','after','after','before','before','after','after','before']){
          const {page}=kits[label]
          await page.bringToFront();runs[label].push(await page.evaluate(stretch))
        }
        const at=(l,q)=>l.toSorted((a,b)=>a-b)[Math.floor((l.length-1)*q)],mean=l=>Math.round(l.reduce((a,b)=>a+b,0)/l.length)
        const row=Object.fromEntries(Object.entries(runs).map(([label,list])=>{
          const ms=list.flatMap(r=>r.ms)
          return [label,{triangles:mean(list.flatMap(r=>r.tris)),calls:mean(list.flatMap(r=>r.calls)),median:+at(ms,.5).toFixed(2),p95:+at(ms,.95).toFixed(2),max:+at(ms,1).toFixed(1),
            medians:list.map(r=>+at(r.ms,.5).toFixed(2)),memory:list.at(-1).memory}]
        }))
        writeFileSync(dir+'/perf-'+(option||'High').toLowerCase()+'.json',JSON.stringify(row,null,1))
        console.log(option||'High',JSON.stringify(row,null,1))
      }
      for(const [label,{errors,packs}] of Object.entries(kits)){
        console.log(label,'packs',packs.length,(packs.reduce((a,p)=>a+p[1],0)/1024).toFixed(0)+' KB',packs.map(p=>p[0].replace('.bin','')).join(' '))
        if(errors.length){console.log(label,'errors',[...new Set(errors)].slice(0,8));process.exitCode=1}
      }
    }finally{await browser.close()}
  })
}finally{await server.close()}
