// Shared pieces of the web performance harness. Everything here runs in a
// disposable test page: the game itself carries no counters or timers.
import {launch,open} from './city-facade-page.mjs'
export {launch}

// Browser side. A route sets the scene, then scripts the same input on the
// same simulation step every time. Frames advance the game by 1/60 s each,
// so two builds draw the same content whatever their speed.
function kit(){
  const key=(code,on)=>g.input(code,on)
  const hold=(code,on)=>{if(g.keys.has(code)!==on)key(code,on)}
  const world=({weather='Daylight',festival='None',hour,night,rain}={})=>{
    g.settings.weather=weather;g.settings.festival=festival
    g.calendar.reset()
    if(hour!=null)g.calendar.skip(g.time,hour)
    // Rain and darkness together only happen by chance in the calendar.
    const {update}=perf.calendar??=g.calendar
    g.calendar={...perf.calendar,update(...a){
      const c=update(...a)
      return night||rain?{...c,...night&&{night:true,dark:1,clear:0},...rain&&{rain:true,wet:1,roadFilm:.7}}:c
    }}
  }
  const place=(id,type)=>{
    const p=g.city.spawn(id)
    if(type){if(!g.collectRide(type,0x2a597d,p))throw Error('No '+type)}
    g.pos.set(p.x,0,p.z);g.yaw=g.camYaw=p.yaw;g.speed=0
    g.body.pos.copy(g.pos);g.body.yaw=p.yaw
    if(g.body.rig)g.body.rig.rotation.y=p.yaw
    return p
  }
  // Follow the street ahead: hold W and steer to the lane like a player.
  let route
  const plan=()=>{
    route=[]
    const here=g.city.nearest(g.pos.x,g.pos.z)
    let e=here.edge,to=Math.sin(g.yaw)*e.dx+Math.cos(g.yaw)*e.dz<0?e.end:e.start,seed=5
    for(let i=0;i<60;i++){
      route.push(to)
      const from=e,links=to.links.filter(q=>q!==from&&q.width>5.4&&q.length>4)
      if(!links.length)break
      const dir=q=>{const s=q.start===to?1:-1;return [s*q.dx/q.length,s*q.dz/q.length]}
      const s=from.end===to?1:-1,a=[s*from.dx/from.length,s*from.dz/from.length]
      // Every fourth junction turns; the rest carry straight on.
      const turn=++seed%4===0
      links.sort((p,q)=>{const v=dir(p),w=dir(q),m=v[0]*a[0]+v[1]*a[1],n=w[0]*a[0]+w[1]*a[1];return turn?m-n:n-m})
      e=links[0];to=e.start===to?e.end:e.start
    }
  }
  const follow=(limit=99)=>{
    if(!route?.length)return
    while(route.length>1&&Math.hypot(route[0].x-g.pos.x,route[0].z-g.pos.z)<9)route.shift()
    const t=route[0],want=Math.atan2(g.pos.x-t.x,g.pos.z-t.z)
    const off=Math.atan2(Math.sin(want-g.yaw),Math.cos(want-g.yaw))
    hold('KeyA',off>.07);hold('KeyD',off<-.07)
    const fast=Math.abs(off)>.5?5:limit
    hold('KeyW',Math.abs(g.speed)<fast)
    hold('KeyS',Math.abs(g.speed)>fast+4)
  }
  // A fixed line of points on foot, so a changed building never changes the walk.
  const trail=(...points)=>{route=points.map(([x,z])=>({x,z}))}
  const stroll=()=>{
    while(route.length>1&&Math.hypot(route[0].x-g.pos.x,route[0].z-g.pos.z)<1.6)route.shift()
    const t=route[0]
    if(Math.hypot(t.x-g.pos.x,t.z-g.pos.z)<1.2){hold('KeyW',false);g.camYaw+=.006;return}
    const want=Math.atan2(g.pos.x-t.x,g.pos.z-t.z)
    g.camYaw+=Math.atan2(Math.sin(want-g.camYaw),Math.cos(want-g.camYaw))*.16
    hold('KeyW',true)
  }
  const free=()=>{for(const c of ['KeyW','KeyA','KeyS','KeyD','ShiftLeft','Space','ArrowLeft','ArrowRight'])hold(c,false)}
  const calm=()=>{g.immunity=9;g.heat=0;g.health=100}
  const at=s=>{if(!g.fastTravel(g.landmarks.byId.get(s).target))throw Error('Cannot travel to '+s)}
  const perf=window.perf={
    free,calm,hold,key,
    routes:{
      // The very first ride of a session, straight off the loading screen.
      start:{frames:720,setup(){},step(i){hold('KeyW',true);hold('KeyA',i%240>150&&i%240<190);hold('KeyD',i%240>200)}},
      // The same bike and city as the menu starts, with a clean slate.
      ride:{frames:900,setup(){world();place(0,'bike');plan()},step(){follow()}},
      rickshaw:{frames:900,setup(){world({hour:10});place(3,'rickshaw');plan()},step(){hold('ShiftLeft',true);follow()}},
      car:{frames:900,setup(){world({weather:'Dynamic',hour:17});place(16,'sedan');plan()},step(){follow()}},
      // On foot past Shahbag in the morning rush.
      shahbag:{frames:900,setup(){world({weather:'Dynamic',hour:8});g.toFoot();place(6);plan();route=route.slice(0,40)},
        step(i){hold('ShiftLeft',i%300>200);hold('ArrowLeft',i%300>120&&i%300<150);hold('ArrowRight',i%300>150&&i%300<180);hold('KeyW',true)}},
      // From Raju through the TSC arcade, along the auditorium front and back.
      tsc:{frames:1080,setup(){world({hour:16});g.toFoot();g.pos.set(-440,0,3066);g.speed=0;g.camYaw=g.yaw=Math.PI
        trail([-433.2,3078.4],[-429.4,3103.1],[-426.6,3120.9],[-423.6,3123.4],[-420.8,3141.1],[-417.6,3155.5],[-422,3134],[-426.6,3120.9],[-429.4,3103.1],[-433.2,3078.4])},
        step(i){hold('ShiftLeft',i%360>250);stroll()}},
      // A motorbike down the avenue from Charukala, past TSC to Doyel.
      campus:{frames:1200,setup(){world({hour:16});place(6,'bike');g.pos.set(-449,0,2720);g.body.pos.copy(g.pos);g.yaw=g.camYaw=g.body.yaw=Math.PI
        trail([-449,2800],[-449.5,2860],[-449.5,2897],[-439,2995],[-436,3026],[-427,3041],[-385.5,3089],[-337.5,3141],[-317.5,3162],[-263,3221],[-190,3300])},step(){follow(17)}},
      // On the pavement beside the student march, under the metro, from Raju to
      // Charukala. A build without a march walks the same way alone.
      march:{frames:1200,setup(){
        world({hour:16.13});g.clock=g.calendar.update(g,0)
        if(g.march)g.ledger.living.base=g.clock.ordinal-1
        g.toFoot();g.pos.set(-463.6,.13,2957);g.speed=0;g.camYaw=g.yaw=.05
        trail([-464.6,2942.1],[-466.3,2912.1],[-467.5,2882.1],[-468.3,2851.9],[-468.1,2821.9],[-467.9,2791.9])
      },step(i){stroll()}},
      // In a seat of the TSC auditorium with a programme on. New builds only.
      hall:{frames:900,async setup(){
        const {seatById}=await import('/src/du-plan.js')
        await g.living.all();world({hour:17});g.clock=g.calendar.update(g,0);g.toFoot();g.tsc.sit(seatById.get('r7-10'))
      },step(i){if(i%300===299)key('KeyC',true)}},
      // Through the crowd of Tatibazar in the late morning.
      oldtown:{frames:900,setup(){world({hour:11});g.toFoot();place(0);plan();route=route.slice(0,40)},
        step(i){hold('ArrowLeft',i%300>120&&i%300<150);hold('ArrowRight',i%300>150&&i%300<180);hold('KeyW',true)}},
      // Under the viaduct on Begum Rokeya Sharani.
      mirpur:{frames:900,setup(){world({hour:9});place(10,'bike');plan()},step(){follow()}},
      // The bus stop beside NSU on a wet night.
      nsu:{frames:720,setup(){world({night:true,rain:true});g.toFoot();at('nsu')},
        step(i){hold('KeyW',i%240<150);hold('ArrowLeft',i%240>150&&i%240<200);hold('ArrowRight',i%480>440)}},
      // The first arrival at NSU, whose campus model brings shaders of its own.
      arrive:{frames:480,setup(){world({night:true,rain:true});g.toFoot();place(0)},step(i){if(i===60)at('nsu')}},
      // Six hops across the city, two seconds at each.
      jumps:{frames:840,setup(){world();g.toFoot();place(0)},
        step(i){
          if(i%120)return
          const p=g.city.spawn([13,2,10,6,14,8,0][i/120])
          if(!g.fastTravel({x:p.x,z:p.z,yaw:p.yaw,name:p.name}))throw Error('Cannot travel')
        }},
      // The same through the places of Living Dhaka and back to the first two:
      // TSC, Shahbag, Parliament, Tatibazar, Banani 11, Uttara, Nikunja, airport.
      tour:{frames:1200,setup(){world({weather:'Dynamic',hour:16});g.toFoot();place(6)},
        step(i){
          if(i%120)return
          const [x,z]=[[-440,3066],[-409,2286],[-1659,141],[854,5098],[57,-3498],[-619,-11938],[1747,-6779],[1251,-9587],[-440,3066],[-409,2286]][i/120]
          if(!g.fastTravel({x,z,yaw:0,name:'Tour'}))throw Error('Cannot travel')
        }}
    }
  }
}

// Count and time every WebGL call that can block. Tracing changes timings,
// so comparisons of speed never load this.
function tracer(){
  const p=WebGL2RenderingContext.prototype
  const now=performance.now.bind(performance)
  const trace=window.trace={ms:{},n:{},bytes:{},log:[]}
  const groups={
    shader:['compileShader','linkProgram','getProgramParameter','getShaderParameter','getProgramInfoLog','getShaderInfoLog','getActiveUniform','getActiveAttrib','getUniformLocation','getAttribLocation'],
    texture:['texImage2D','texSubImage2D','texStorage2D','generateMipmap','texImage3D','texSubImage3D','texStorage3D','copyTexSubImage2D'],
    buffer:['bufferData','bufferSubData'],
    target:['framebufferTexture2D','renderbufferStorage','renderbufferStorageMultisample','checkFramebufferStatus'],
    draw:['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced'],
    state:['useProgram','bindFramebuffer','bindVertexArray','clear','uniformMatrix4fv','uniform3fv','uniform4fv','activeTexture','bindTexture'],
    read:['readPixels','finish','getError','clientWaitSync']
  }
  for(const [group,names] of Object.entries(groups))for(const name of names){
    const f=p[name]
    p[name]=function(...a){
      const t=now(),r=f.apply(this,a),d=now()-t
      trace.ms[group]=(trace.ms[group]||0)+d
      trace.n[name]=(trace.n[name]||0)+1
      if(group==='buffer'){
        const data=a[name==='bufferData'?1:2],b=typeof data==='number'?data:data?.byteLength||0
        trace.bytes[name]=(trace.bytes[name]||0)+b
      }
      if(d>1.5&&group!=='draw')trace.log.push([name,+d.toFixed(1),group==='texture'?a.filter(v=>typeof v==='number').slice(0,6).join():''])
      if(d>4&&group==='draw')trace.log.push([name,+d.toFixed(1),a[1]])
      return r
    }
  }
}

export async function page(browser,{address,quality='High',width=1280,height=720,traced=false,weather='Daylight',touch=false}={}){
  // city-facade-page opens the page itself; add our scripts through its context.
  const {newContext}=browser
  browser.newContext=async o=>{
    const context=await newContext.call(browser,{...o,...touch&&{hasTouch:true,isMobile:true,deviceScaleFactor:touch.dpr??3}})
    await context.addInitScript(kit)
    if(traced)await context.addInitScript(tracer)
    // three.js names every object with four numbers from Math.random. Give the
    // names a stream of their own, or a mesh made a frame earlier in one build
    // sends different traffic down the street there.
    await context.addInitScript(()=>{let s=99;window.nameRandom=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)})
    await context.route(/\.vite\/deps\/.*\.js/,async r=>{
      const res=await r.fetch(),text=await res.text(),at=text.indexOf('function generateUUID()')
      if(at<0)return r.fulfill({response:res,body:text})
      const end=text.indexOf('}',at)
      r.fulfill({response:res,body:text.slice(0,at)+text.slice(at,end).replaceAll('Math.random()','nameRandom()')+text.slice(end)})
    })
    return context
  }
  try{return await open(browser,{address,quality,width,height,hooks:false,weather})}
  finally{delete browser.newContext}
}

export const rank=(list,p)=>{const v=list.toSorted((a,b)=>a-b);return v.length?v[Math.min(v.length-1,Math.max(0,Math.ceil(p*v.length)-1))]:NaN}
export const spread=list=>({n:list.length,p50:+rank(list,.5).toFixed(2),p95:+rank(list,.95).toFixed(2),p99:+rank(list,.99).toFixed(2),max:+Math.max(...list).toFixed(2)})

// Run a route through the page's own animation loop. With freeze the game
// stops after the last step, and perf.step draws it by hand.
export function record(p,route,{frames,settle=90,gpu=true,freeze=false}={}){
  return p.evaluate(async({route,frames,settle,gpu,freeze})=>{
    const r=perf.routes[route],info=g.renderer.info,gl=g.renderer.getContext()
    const n=frames||r.frames
    const ext=gpu&&gl.getExtension('EXT_disjoint_timer_query_webgl2')
    const pending=[],rows=[]
    // Every frame starts from a seed of its own, whatever happened before it.
    let seed=7
    const deal=perf.deal=k=>{seed=Math.imul(k+1000,2654435761)>>>0}
    Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
    perf.free();deal(-200)
    await r.setup();perf.calm()
    const frame=g.frame
    // Streets and buildings load against the clock. Pictures use one that
    // moves a sixtieth per frame and a quarter millisecond per look, so a busy
    // computer cannot change which cars had a road to appear on.
    if(freeze){let t=performance.now(),looks=0;perf.tick=()=>{t+=1000/60;looks=0};performance.now=()=>t+Math.min(16,.25*looks++)}
    if(freeze){
      // The page has played in real time since it opened. Start over, and let
      // the streets and models around the start arrive before time moves.
      g.frame=()=>{}
      g.reset(false,{persona:0,type:'bike',walk:false});await r.setup();perf.calm()
      for(let k=0;k<150;k++){await new Promise(requestAnimationFrame);perf.tick();deal(-900+k);frame(0)}
      perf.calendar=null;deal(-200);await r.setup();perf.calm()
    }
    info.autoReset=false
    let last=null,i=-(route==='start'?0:settle),known=new Set(info.programs.map(p=>p.cacheKey))
    const names=[]
    const drain=()=>{
      if(!ext)return
      const bad=gl.getParameter(ext.GPU_DISJOINT_EXT)
      while(pending.length){
        const {q,row}=pending[0]
        if(!bad&&!gl.getQueryParameter(q,gl.QUERY_RESULT_AVAILABLE))break
        if(!bad)row.gpu=gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6
        gl.deleteQuery(q);pending.shift()
      }
    }
    await new Promise((done,fail)=>{
      let inside=false
      g.frame=(...a)=>{
        // Fast travel and a few prompts draw a frame of their own.
        if(inside)return frame(...a)
        inside=true
        try{
          perf.tick?.()
          const start=performance.now()
          drain()
          if(i>=n){perf.step=frame;g.frame=freeze?()=>{}:frame;return done()}
          deal(i)
          const act=performance.now()
          if(i>=0)r.step(i)
          const step=performance.now()-act
          perf.calm()
          const q=ext&&pending.length<24?gl.createQuery():null
          info.reset()
          const t=window.trace&&(trace.ms={},trace.n={},trace.bytes={},trace.log=[],trace)
          if(q)gl.beginQuery(ext.TIME_ELAPSED_EXT,q)
          const a=performance.now()
          frame(1/60)
          const cpu=performance.now()-a
          if(q)gl.endQuery(ext.TIME_ELAPSED_EXT)
          const fresh=info.programs.filter(p=>!known.has(p.cacheKey))
          const row={i,at:a,cpu,step,gap:last==null?null:start-last,calls:info.render.calls,triangles:info.render.triangles,
            programs:info.programs.length,geometries:info.memory.geometries,textures:info.memory.textures,
            x:+g.pos.x.toFixed(3),z:+g.pos.z.toFixed(3),speed:+g.speed.toFixed(3)}
          for(const p of fresh){known.add(p.cacheKey);names.push({i,name:p.name,type:p.type,key:p.cacheKey})}
          if(fresh.length)row.fresh=fresh.length
          if(t)Object.assign(row,{ms:t.ms,n:t.n,bytes:t.bytes,log:t.log})
          if(q)pending.push({q,row})
          if(i>=0||route!=='start')rows.push(row)
          last=start;i++
        }catch(e){g.frame=frame;fail(e)}finally{inside=false}
      }
    })
    info.autoReset=true
    for(let k=0;k<12&&pending.length;k++){await new Promise(requestAnimationFrame);drain()}
    perf.free()
    return {route,rows:rows.filter(r=>r.i>=0),warm:rows.filter(r=>r.i<0),programs:names,timer:!!ext,
      heap:performance.memory?.usedJSHeapSize,lost:gl.isContextLost()}
  },{route,frames,settle,gpu,freeze})
}
