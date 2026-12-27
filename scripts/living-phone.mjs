// Ten minutes of the TSC pilot on a real Android phone, played by itself.
//   node scripts/living-phone.mjs build            a production build to measure
//   node scripts/living-phone.mjs run <serial|desktop> [minutes] [name]
// The build is the normal one, only the running game is reachable as window.g.
// On the phone the script opens one tab of its own in Chrome and closes it
// again. It never asks for the list of tabs, so it sees nothing else there.
import {execFileSync,spawn} from 'node:child_process'
import {createServer} from 'node:http'
import {createReadStream,existsSync,mkdirSync,statSync,writeFileSync} from 'node:fs'
import {extname,join,normalize} from 'node:path'
import {homedir,tmpdir} from 'node:os'

const [job,serial,minutes='10',name='phone']=process.argv.slice(2),out='tmp/living-dhaka/phone-build',port=5524,debug=9334
const wait=ms=>new Promise(r=>setTimeout(r,ms))

if(job==='build'){
  const {build}=await import('vite')
  await build({logLevel:'warn',build:{outDir:out,emptyOutDir:true,chunkSizeWarningLimit:9000},plugins:[{name:'reach',enforce:'pre',transform(code,id){
    if(!id.endsWith('/src/main.js'))return
    if(!code.includes('game=await createGame'))throw Error('main.js no longer matches')
    return code.replace('game=await createGame','game=window.g=await createGame')
  }}]})
  process.exit(0)
}
if(job!=='run'||!serial||!existsSync(out+'/index.html')){console.log('First build, then run <serial|desktop>.');process.exit(1)}

const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.wasm':'application/wasm','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.mp3':'audio/mpeg','.ogg':'audio/ogg','.m4a':'audio/mp4','.woff2':'font/woff2','.glb':'model/gltf-binary'}
const server=createServer((q,r)=>{
  const file=join(out,normalize(decodeURIComponent(q.url.split('?')[0])).replace(/^(\.\.[/\\])+/,'')),at=file.endsWith('/')?file+'index.html':file
  if(!existsSync(at)||!statSync(at).isFile()){r.writeHead(404);return r.end()}
  // Media players ask for pieces of a file.
  const size=statSync(at).size,m=/bytes=(\d+)-(\d*)/.exec(q.headers.range||''),from=m?+m[1]:0,to=m&&m[2]?+m[2]:size-1
  r.writeHead(m?206:200,{'content-type':types[extname(at)]||'application/octet-stream','content-length':to-from+1,'accept-ranges':'bytes',...m&&{'content-range':`bytes ${from}-${to}/${size}`}})
  createReadStream(at,{start:from,end:to}).pipe(r)
}).listen(port,'127.0.0.1')

const real=serial!=='desktop',tool=[join(homedir(),'Library/Android/sdk/platform-tools/adb'),'adb'].find(p=>p==='adb'||existsSync(p))
const adb=(...a)=>execFileSync(tool,['-s',serial,...a],{encoding:'utf8'}).trim()
const heat=()=>real?+(/temperature: (\d+)/.exec(adb('shell','dumpsys','battery'))?.[1]||0)/10:0
let chrome
if(real){
  if(!/mWakefulness=Awake/.test(adb('shell','dumpsys','power')))throw Error('The phone is asleep. Wake it up and unlock it.')
  adb('reverse','tcp:'+port,'tcp:'+port);adb('forward','tcp:'+debug,'localabstract:chrome_devtools_remote')
}else chrome=spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless=new','--enable-gpu','--use-angle=metal','--mute-audio','--remote-debugging-port='+debug,'--window-size=412,915','--user-data-dir='+join(tmpdir(),'living-phone')],{stdio:'ignore'})

// A tab of our own. The answer names this tab only.
async function tab(){
  for(let i=0;;i++){
    try{return await (await fetch(`http://127.0.0.1:${debug}/json/new?about:blank`,{method:'PUT'})).json()}
    catch(e){if(i>40)throw e;await wait(250)}
  }
}
const mine=await tab(),socket=new WebSocket(mine.webSocketDebuggerUrl.replace(/localhost(:\d+)?/,'127.0.0.1:'+debug)),asked=new Map(),errors=[]
let last=0
await new Promise((ok,no)=>{socket.onopen=ok;socket.onerror=no})
socket.onmessage=m=>{
  const d=JSON.parse(m.data)
  if(d.id){const a=asked.get(d.id);asked.delete(d.id);d.error?a[1](Error(d.error.message)):a[0](d.result)}
  else if(d.method==='Runtime.exceptionThrown')errors.push((d.params.exceptionDetails.exception?.description||d.params.exceptionDetails.text).slice(0,300))
}
const ask=(method,params={})=>new Promise((ok,no)=>{asked.set(++last,[ok,no]);socket.send(JSON.stringify({id:last,method,params}))})
const run=async(f,...a)=>{
  const r=await ask('Runtime.evaluate',{expression:`(${f})(${a.map(v=>JSON.stringify(v)).join(',')})`,awaitPromise:true,returnByValue:true,userGesture:true})
  if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text)
  return r.result.value
}
const picture=async file=>writeFileSync(`tmp/living-dhaka/phone/${name}-${file}.jpg`,Buffer.from((await ask('Page.captureScreenshot',{format:'jpeg',quality:80})).data,'base64'))

// In the page: count the gaps between frames and walk like a thumb would.
function player(){
  const p=window.pilot={gaps:[],marks:[],lost:0,t:0}
  const tick=t=>{if(p.t)p.gaps.push(t-p.t);p.t=t;requestAnimationFrame(tick)};requestAnimationFrame(tick)
  document.querySelector('canvas').addEventListener('webglcontextlost',()=>p.lost++)
  const press=(c,on)=>{if(g.keys.has(c)!==on)g.input(c,on)}
  p.wait=ms=>new Promise(r=>setTimeout(r,ms))
  p.free=()=>{for(const c of ['KeyW','ShiftLeft'])press(c,false)}
  p.walk=async(points,run)=>{
    const began=performance.now()
    for(const [x,z] of points)while(Math.hypot(x-g.pos.x,z-g.pos.z)>1.3){
      if(performance.now()-began>150000){p.free();return false}
      const want=Math.atan2(g.pos.x-x,g.pos.z-z);g.camYaw+=Math.atan2(Math.sin(want-g.camYaw),Math.cos(want-g.camYaw))*.3
      press('KeyW',true);press('ShiftLeft',!!run);await p.wait(33)
    }
    p.free();return true
  }
  // What happened since the last mark.
  p.mark=label=>{
    const s=p.gaps.splice(0),n=s.length,sorted=[...s].sort((a,b)=>a-b),at=q=>+(sorted[Math.min(n-1,Math.floor(q*n))]||0).toFixed(1),sum=s.reduce((a,b)=>a+b,0),c=g.renderer?.getContext?.()
    const m={label,seconds:Math.round(sum/1000),fps:+(n/sum*1000).toFixed(1),p50:at(.5),p95:at(.95),p99:at(.99),worst:at(1),over33:s.filter(v=>v>34).length,over50:s.filter(v=>v>50).length,over100:s.filter(v=>v>100).length,
      heap:Math.round((performance.memory?.usedJSHeapSize||0)/1048576),pixels:(q=>q?q.width+'×'+q.height:'')(document.querySelector('canvas')),lost:p.lost}
    p.marks.push(m);return m
  }
}
const kept=[],mark=async label=>{const m=await run('l=>pilot.mark(l)',label);m.battery=heat();kept.push(m);console.log(JSON.stringify(m))}
mkdirSync('tmp/living-dhaka/phone',{recursive:true})
try{
  await ask('Runtime.enable');await ask('Page.enable')
  if(real)await ask('Page.bringToFront')
  await ask('Page.navigate',{url:`http://localhost:${port}/`})
  for(let i=0;!await run('()=>!!document.querySelector("#free")&&document.readyState==="complete"');i++){if(i>120)throw Error('No menu');await wait(500)}
  // A muted game, as somebody may be asleep beside the phone.
  await run('()=>{const s=JSON.parse(localStorage.getItem("dhaka-settings")||"{}");localStorage.setItem("dhaka-settings",JSON.stringify({...s,mute:true,festival:"None",weather:"Daylight"}))}')
  await ask('Page.reload');await wait(1500)
  for(let i=0;!await run('()=>!!document.querySelector("#free")&&document.readyState==="complete"');i++){if(i>120)throw Error('No menu');await wait(500)}
  const began=Date.now()
  await run('()=>document.querySelector("#free").click()')
  for(let i=0;!await run('()=>!!window.g&&!document.querySelector("#hud").hidden');i++){if(i>240)throw Error('The game did not start: '+errors[0]);await wait(500)}
  console.log('loaded in '+((Date.now()-began)/1000).toFixed(1)+' s, '+await run('()=>g.settings.quality+", "+innerWidth+"×"+innerHeight+" at "+devicePixelRatio+", "+navigator.userAgent.match(/Android[^;)]*|Mac[^;)]*/)?.[0]'))
  await run(player);await run('()=>{g.toFoot();g.fastTravel({x:-433.2,z:3078.4,yaw:Math.PI,name:"TSC"});g.calendar.skip(g.time,16)}')
  await wait(12000);await mark('arrival');await picture('gate')
  const end=Date.now()+minutes*60000,into=[[-433.9,3079.5],[-431,3098.3],[-432.1,3106.1],[-430.1,3118.9],[-427.3,3128.7],[-422.8,3130.3],[-420.8,3142.3],[-422.8,3145.1],[-429.9,3146.2],[-433.6,3146.8]],back=[...into].reverse(),rows=[[-443.1,3148.3],[-444.1,3148.4],[-445.1,3148.6],[-446.1,3148.7],[-447.1,3148.9]],hall=1.726
  for(let n=1;Date.now()<end;n++){
    const there=await run('p=>pilot.walk(p)',into);await mark('walk in '+n+(there?'':' (stopped on the way)'))
    const seat=await run(`async(rows,yaw)=>{
      for(const r of rows){
        await pilot.walk([r])
        for(const side of [1,-1]){g.yaw=g.camYaw=yaw+side*Math.PI/2;await pilot.wait(250);if(/Sit down/.test(g.tsc?.prompt()?.[1]||'')){g.input('KeyE',true);await pilot.wait(200);if(g.seat)return g.seat.hall?.label||'a seat'}}
      }
      return null
    }`,rows,hall)
    console.log(seat?'sitting in '+seat:'no seat found')
    // A seat for a few minutes: a programme, the break and the next one.
    const until=Math.min(end,Date.now()+180000)
    for(let k=0;Date.now()<until;k++){await wait(25000);await run('()=>g.input("KeyC",true)');if(k===1)await picture('hall-'+n);await mark('hall '+n+'.'+(k+1))}
    if(await run('()=>!!g.seat'))await run('()=>g.input("KeyE",true)')
    await wait(800);await run('p=>pilot.walk(p)',[rows[0]]);await run('p=>pilot.walk(p,true)',back);await mark('walk out '+n)
    // Off to Shahbag and back, so that places are left and come again.
    await run('()=>g.fastTravel({x:-409,z:2286,yaw:0,name:"Shahbag"})');await wait(15000);await mark('Shahbag '+n)
    await run('()=>g.fastTravel({x:-433.2,z:3078.4,yaw:Math.PI,name:"TSC"})');await wait(10000);await mark('back '+n);if(n===1)await picture('back')
  }
}catch(e){console.log('stopped: '+e.message);process.exitCode=1}
finally{
  writeFileSync(`tmp/living-dhaka/phone/${name}.json`,JSON.stringify({serial:real?'phone':'desktop',kept,errors},null,1))
  if(errors.length)console.log(errors.length+' errors, first: '+errors[0])
  await fetch(`http://127.0.0.1:${debug}/json/close/${mine.id}`).catch(()=>{})
  socket.close();server.close();server.closeAllConnections()
  if(real){adb('reverse','--remove','tcp:'+port);adb('forward','--remove','tcp:'+debug)}else chrome.kill()
}
