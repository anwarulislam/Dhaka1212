// Cold start on a built web game using a disposable profile. For example
// node scripts/web-play-profile.mjs http://127.0.0.1:5504/dhaka-1212/ High
// Cold requests are local, so compare sizes, not Internet transfer speeds.
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {launch} from './city-facade-page.mjs'

const [url,quality='High',name='web-play']=process.argv.slice(2)
if(!url||!['High','Performance','Ultra'].includes(quality)||!/^[\w-]+$/.test(name))throw Error('Pass game URL, graphics setting and optional filename')
const browser=await launch()
try{
  const p=await browser.newPage({viewport:{width:1280,height:720}}),errors=[]
  const cdp=await p.context().newCDPSession(p)
  await cdp.send('Network.enable')
  await cdp.send('Network.setCacheDisabled',{cacheDisabled:true})
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,220))})
  await p.addInitScript(quality=>{
    localStorage.setItem('dhaka-settings',JSON.stringify({quality,mute:true,weather:'Daylight',festival:'None'}))
    const results=window.measurements={long:[],lcp:0,cls:0,events:[]}
    performance.setResourceTimingBufferSize(1000)
    for(const type of ['longtask','largest-contentful-paint','layout-shift','event']){
      new PerformanceObserver(list=>{
        for(const e of list.getEntries()){
          if(type==='longtask')results.long.push([Math.round(e.startTime),e.duration])
          if(type==='largest-contentful-paint')results.lcp=Math.round(e.startTime)
          if(type==='layout-shift'&&!e.hadRecentInput)results.cls+=e.value
          if(type==='event'&&e.interactionId)results.events.push([e.name,Math.round(e.startTime),e.duration])
        }
      }).observe({type,buffered:true,durationThreshold:16})
    }
  },quality)
  await p.goto(url,{waitUntil:'networkidle'})
  const ax=await cdp.send('Accessibility.getFullAXTree')
  const buttons=ax.nodes.filter(n=>n.role.value==='button').map(n=>n.name?.value)
  assert.ok(buttons.some(n=>/Explore Dhaka/i.test(n)))
  await p.evaluate(()=>{
    const mark=()=>{measurements.click??=performance.now()}
    document.querySelector('#free').addEventListener('pointerdown',mark,{capture:true,once:true})
    document.querySelector('#free').addEventListener('click',mark,{capture:true,once:true})
    const observer=new MutationObserver(()=>{
      if(document.querySelector('#hud').hidden)return
      observer.disconnect()
      requestAnimationFrame(()=>requestAnimationFrame(()=>{measurements.play=performance.now()}))
    })
    observer.observe(document.querySelector('#hud'),{attributes:true,attributeFilter:['hidden']})
  })
  await p.click('#free')
  await p.waitForFunction(()=>!!measurements.play||!!document.querySelector('#load small'),null,{timeout:100000})
  if(!await p.evaluate(()=>!!measurements.play))throw Error(await p.innerText('#load'))
  await p.waitForTimeout(1300)
  await p.keyboard.down('w')
  try{await p.waitForFunction(()=>Number(document.querySelector('#speed strong').textContent)>7)}finally{await p.keyboard.up('w')}
  const result=await p.evaluate(async()=>{
    const m=measurements
    const times=[]
    for(let i=0;i<121;i++)times.push(await new Promise(r=>requestAnimationFrame(r)))
    const dt=times.slice(1).map((t,i)=>t-times[i]).sort((a,b)=>a-b)
    const res=performance.getEntriesByType('resource').filter(r=>r.name.startsWith(location.origin+'/')).map(r=>({
      path:new URL(r.name).pathname,bytes:r.encodedBodySize,start:Math.round(r.startTime),menu:r.startTime<m.click}))
    const sum=list=>list.reduce((s,r)=>s+r.bytes,0)
    const tasks=m.long.filter(([t])=>t>=m.click&&t<m.play)
    const canvas=document.querySelector('#game canvas')
    return {ttfb:Math.round(performance.getEntriesByType('navigation')[0].responseStart),fcp:Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime),
      lcp:m.lcp,cls:m.cls,playMs:Math.round(m.play-m.click),tasks:tasks.length,worstMs:Math.max(0,...tasks.map(t=>t[1])),
      menuBytes:sum(res.filter(r=>r.menu)),bytes:sum(res),requests:res.length,
      buffer:[canvas.width,canvas.height],rafMedian:dt[59],rafP95:dt[113],details:m,
      resources:res.sort((a,b)=>b.bytes-a.bytes)}
  })
  const {resources,details,...headline}=result
  console.log(quality,headline,'\nTop requests',resources.slice(0,5).map(r=>[r.path,r.bytes]))
  await mkdir('tmp/profile',{recursive:true})
  await writeFile('tmp/profile/'+name+'.json',JSON.stringify({quality,buttons,errors,...result},null,2))
  assert.deepEqual(errors,[])
}finally{await browser.close()}
