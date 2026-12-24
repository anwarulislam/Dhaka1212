// From the repo root: node experiments/old-dhaka/compare.mjs [path/to/unreal.csv]
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {resolve,join,dirname,sep} from 'node:path'
import {inputs,matchesBrowserRun,digest} from './snapshot.mjs'

const phases={street:5,pan:5,interior:4,counter:4}
const names=Object.keys(phases)
const titles={street:'Tatibazar',pan:'Camera sweep',interior:'Haji Tea House',counter:'Tea counter',overall:'All scenes'}
const check=(ok,why)=>{if(!ok)throw Error(why)}

function checkRoute(route){
  const p=route?.phases
  check(Array.isArray(p)&&p.length===names.length&&names.every((name,i)=>
    p[i]?.name===name&&p[i].seconds===phases[name]),
    'Expected street, pan, interior and counter lasting 5, 5, 4 and 4 seconds in route.json')
}

// Both recorders emit ordered, unquoted rows in decimal milliseconds.
function readTimings(csv,source='CSV'){
  const rows=csv.replace(/^\uFEFF/,'').trimEnd().split(/\r?\n/)
  check(rows[0]==='phase,ms,width,height',`${source} needs the header phase,ms,width,height`)
  let phase=-1
  const result=Object.fromEntries(names.map(name=>[name,[]]))
  for(let i=1;i<rows.length;i++){
    const fields=rows[i].split(','),[name,value,w,h]=fields
    const where=`${source} line ${i+1}`
    check(fields.length===4,`${where} needs exactly four fields`)
    if(name!==names[phase]){
      check(name===names[phase+1],`${where} has unknown or out-of-order phase "${name}"`)
      phase++
    }
    const ms=Number(value)
    check(/^\d+(?:\.\d+)?$/.test(value)&&Number.isFinite(ms)&&ms>0,`${where} requires a positive frame time`)
    check(w==='1600'&&h==='900',`${where} must use 1600 × 900 pixels`)
    result[name].push(ms)
  }
  for(const name of names){
    const frames=result[name],duration=phases[name]*1000
    check(frames.length>=2,`${source} has missing or incomplete ${name} samples`)
    const elapsed=frames.reduce((s,t)=>s+t,0)
    // The first measured tick sets a baseline. The final one can overshoot.
    // Limit total drift to 100 ms so partial runs cannot silently compare.
    check(Math.abs(elapsed-duration)<=100,
      `${source} ${name} lasts ${(elapsed/1000).toFixed(3)} s, expected ${duration/1000} s`)
  }
  return result
}

function metrics(data){
  check(data.length>0,'No frame timings')
  const times=data.slice().sort((a,b)=>a-b)
  const n=times.length,elapsed=times.reduce((a,b)=>a+b,0)
  const quantile=q=>times[Math.ceil(q*n)-1]
  const over=threshold=>100*times.filter(ms=>ms>threshold).length/n
  return {frames:n,fps:1000*n/elapsed,p50:quantile(.5),p95:quantile(.95),worst:times.at(-1),
    over33:over(33.33),over50:over(50)}
}

const aggregate=run=>Object.fromEntries([...names,'overall'].map(name=>[
  name,metrics(name==='overall'?names.flatMap(key=>run[key]):run[name])
]))
const headers=['Frames','FPS','p50 ms','p95 ms','Worst ms','% >33.33 ms','% >50 ms']
const format=m=>[m.frames,...[m.fps,m.p50,m.p95,m.worst,m.over33,m.over50].map(v=>v.toFixed(2))]
const rows=runs=>['overall',...names].flatMap(phase=>runs.map(({name,data},index)=>({
  scene:titles[phase],name,index,values:format(data[phase])
})))

function pairedShots(web,native){
  const pairs=[]
  for(const id of names){
    const jpg=join(web,`static-web-${id}.jpg`),png=join(native,id+'.png')
    if(!existsSync(jpg)||!existsSync(png))continue
    const a=readFileSync(jpg),b=readFileSync(png)
    if(a.length<4||a.readUInt16BE()!==0xffd8||b.length<24||
       b.toString('hex',0,8)!=='89504e470d0a1a0a'||b.readUInt32BE(16)!==1600||b.readUInt32BE(20)!==900){
      console.warn('Skipping malformed or mismatched screenshots for '+id)
      continue
    }
    pairs.push({scene:titles[id],left:'data:image/jpeg;base64,'+a.toString('base64'),right:'data:image/png;base64,'+b.toString('base64')})
  }
  return pairs
}

function report(runs,shots){
  const card=({name,data:{overall:m}},i)=>`<section class="c${i}">
    <span>${name}</span><b>${m.fps.toFixed(1)} fps</b>
    <p>${m.p95.toFixed(2)} ms at p95 &nbsp; · &nbsp; ${m.frames.toLocaleString('en-US')} frames</p>
  </section>`
  const table=rows(runs).map(({scene,name,index,values})=>`<tr class="c${index}">
    <th scope="row">${scene}</th><td>${name}</td>${values.map(v=>`<td>${v}</td>`).join('')}</tr>`).join('')
  const gallery=shots.length?`<h2>Matched camera views</h2>
    <p>Slide the divider to inspect the same camera pose in each renderer. Lighting, shadows, materials and exposure can differ.</p>
    <div id="tabs">${shots.map(({scene},i)=>`<button aria-pressed="${!i}">${scene}</button>`).join('')}</div>
    ${shots.map(({left,right,scene},i)=>`<figure ${i?'hidden':''}>
      <img alt="${scene} · ${runs[1].name}" src="${right}"><img alt="${scene} · Chrome" src="${left}">
      <span>Chrome</span><span>${runs[1].name}</span><i></i>
      <input type="range" min="0" max="100" value="50" aria-label="${scene} · Chrome share of view">
    </figure>`).join('')}`:''
  return `<!doctype html><html lang="en"><meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>DHAKA 1212 · Old Dhaka renderer comparison</title>
  <style>
  :root{color-scheme:dark;--line:#35474b;--amber:#ffb664;--mint:#77dfd0}
  body{background:#0b181b;color:#f5f4ed;margin:0 auto;padding:26px 5% 60px;max-width:1080px;font:16px/1.5 system-ui,sans-serif}
  header,article,#tabs{display:flex;gap:12px;flex-wrap:wrap}
  header{justify-content:space-between;border-bottom:1px solid var(--line);padding-bottom:14px}
  header,section span{text-transform:uppercase;font-size:13px;letter-spacing:.12em;font-weight:700}
  header strong,.c0{--accent:var(--amber);color:var(--accent)}
  .c1{--accent:var(--mint);color:var(--accent)}
  p{color:#bbccce;max-width:80ch}
  h1,h2{letter-spacing:-.045em;line-height:1.12;margin:32px 0 12px}
  h1{font-size:clamp(34px,5vw,62px)}
  section{flex:1 1 250px;background:#15292b;border-top:3px solid var(--accent);padding:18px 22px}
  section b{display:block;font-size:36px;color:white;font-variant-numeric:tabular-nums}
  section p{margin:0}
  button{padding:8px 12px;color:white;border:none;background:#1d3437;font:inherit;border-radius:6px;cursor:pointer}
  [aria-pressed=true]{color:#102024;background:var(--mint)}
  figure{position:relative;margin:14px 0;aspect-ratio:16/9;overflow:hidden;--cut:50%}
  figure>*{position:absolute}
  img{inset:0;width:100%;height:100%}
  img+img{clip-path:inset(0 calc(100% - var(--cut)) 0 0)}
  figure span{background:#0b181bec;padding:5px 12px;top:8px;color:var(--amber);left:8px;border-radius:4px}
  figure span+span{left:auto;right:8px;color:var(--mint)}
  i{height:100%;width:2px;background:white;left:var(--cut)}
  i:after{content:'↔';position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);background:white;color:black;border-radius:50%;padding:5px 9px}
  input{inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:ew-resize}
  figure:focus-within{outline:3px solid var(--mint)}
  .grid{overflow:auto}
  table{width:100%;border-collapse:collapse;white-space:nowrap;font-size:14px;font-variant-numeric:tabular-nums}
  th,td{text-align:right;padding:10px}
  th:first-child,td:nth-child(2),th:nth-child(2){text-align:left}
  tbody th,td:nth-child(n+3){color:#e9f0ee}
  tbody tr:nth-child(odd),thead{border-top:1px solid var(--line)}
  tbody tr:nth-child(-n+2){background:#172b2e}
  thead{background:#274043}
  @media(max-width:600px){figure span,button{font-size:13px}th,td{font-size:13px;padding:8px}}
  </style>
  <header><strong>DHAKA 1212</strong><span>1600 × 900 · Static scenes</span></header>
  <h1>Old Dhaka renderer comparison</h1>
  <p>Each renderer followed the same 18-second camera route at a 60 fps target. The test leaves out moving traffic, character animation, speech and gameplay. It cannot establish how fast the full game would run in Unreal.</p>
  <article>${runs.map(card).join('')}</article>
  ${gallery}
  <h2>Frame times</h2>
  <p>Lower times mean smoother frames. The median is p50. At p95, 95% of frame intervals were this short or shorter. The last two columns show the percentage of intervals longer than each threshold.</p>
  <div class="grid" tabindex="0" role="region" aria-label="Frame timings">
    <table><thead><tr><th>Scene</th><th>Renderer</th>${headers.map(h=>`<th>${h}</th>`).join('')}</tr></thead>
    <tbody>${table}</tbody></table>
  </div>
  <p>The street and camera sweep ran for five seconds each. The tea shop and counter each ran for four. Each phase started after a three-second warmup. Overall FPS uses the total frame count divided by elapsed time. Percentiles pool individual intervals.</p>
  <p>Chrome records animation frame timestamps. Unreal records time between engine ticks. These timings include waiting for the next frame and do not measure raw GPU time or input latency.</p>
  <script>
  const buttons=[...document.querySelectorAll('button')],views=[...document.querySelectorAll('figure')]
  buttons.forEach((button,i)=>button.onclick=()=>views.forEach((view,j)=>{
    view.hidden=i!==j
    buttons[j].setAttribute('aria-pressed',String(i===j))
  }))
  for(const view of views)view.oninput=e=>view.style.setProperty('--cut',e.target.value+'%')
  </script></html>`
}

function compare(path){
  const web=resolve(import.meta.dirname,'../../tmp/compare12')
  const scene=inputs()
  check(matchesBrowserRun(scene),'The Chrome capture and prepared scenes differ. Repeat measure-static.mjs.')
  checkRoute(JSON.parse(readFileSync(join(import.meta.dirname,'Unreal/Content/CompareData/route.json'),'utf8')))
  const baseline=readTimings(readFileSync(join(web,'static-web.csv'),'utf8'),'Chrome')
  const runs=[{name:'Chrome',data:aggregate(baseline)}]
  if(path!==undefined){
    const file=resolve(path)
    check(/\.csv$/i.test(file),'Pass the Unreal timing CSV as the only argument')
    const manifest=join(dirname(file),'run.json')
    if(existsSync(manifest)){
      const run=JSON.parse(readFileSync(manifest,'utf8'))
      check(Object.entries(scene).every(([key,value])=>run.inputs?.[key]===value),'Native capture uses different scene files')
      check(run.webCsv===digest(join(web,'static-web.csv'))&&run.nativeCsv===digest(file),'Timing files changed since the native capture')
      for(const name of names){
        const png=join(dirname(file),name+'.png')
        check(run.nativeImages?.[name]===(existsSync(png)?digest(png):null),'Native image changed for '+name)
      }
    }else console.warn('Manual capture without run.json. Verify scene identity separately.')
    const data=readTimings(readFileSync(file,'utf8'),'Unreal')
    check(JSON.stringify(data)!==JSON.stringify(baseline),'The two CSVs are identical. Supply independent Unreal timings.')
    const editor=dirname(file).split(sep).includes('editor')
    runs.push({name:editor?'Unreal editor':'Unreal Engine',data:aggregate(data)})
    const target=join(dirname(file),'comparison.html')
    writeFileSync(target,report(runs,pairedShots(web,dirname(file))))
    console.log('Comparison saved to '+target)
  }else console.log('Native pending. Showing Chrome only. Pass the Unreal CSV path to compare.')
  console.log('Old Dhaka • 1600 × 900 • static scene timings')
  console.table(rows(runs).map(({scene,name,values})=>({
    Scene:scene,Renderer:name,...Object.fromEntries(headers.map((h,i)=>[h,values[i]]))
  })))
}

if(import.meta.main){
  try{
    check(process.argv.length<=3,'Usage: node experiments/old-dhaka/compare.mjs [path/to/unreal.csv]')
    compare(process.argv[2])
  }catch(error){
    console.error('Cannot compare runs. '+error.message)
    process.exitCode=1
  }
}

export {readTimings,checkRoute,metrics,aggregate,report}
