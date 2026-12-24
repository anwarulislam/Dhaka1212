// Run after node experiments/old-dhaka/measure-web.mjs both 2
// Optional argument is the benchmark output directory. To include a verified
// packaged comparison set DHAKA_NATIVE_RUN=tmp/compare12/native/<run>.
// Optionally add DHAKA_SMOKE_RUN=tmp/compare12/smoke/<run> for the same build.
import {existsSync,lstatSync,readFileSync,realpathSync,statSync,writeFileSync} from 'node:fs'
import {join,resolve,sep} from 'node:path'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {aggregate,checkRoute,readTimings} from './compare.mjs'
import {assertKeeperImage} from './check-keeper-image.mjs'
import {digest,inputs,matchesBrowserRun} from './snapshot.mjs'

const dir=resolve(process.argv[2]||'tmp/compare12/baseline')
const read=name=>JSON.parse(readFileSync(join(dir,name+'.json'),'utf8'))
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const dataUrl=(kind,path)=>`data:${kind};base64,${readFileSync(path).toString('base64')}`
const font=(folder,file)=>dataUrl('font/woff2','node_modules/'+folder+'/files/'+file+'.woff2')
const anton='@fontsource/anton',sans='@fontsource-variable/dm-sans'
const {host,settings,summary,repeats,scene}=read('tea-both-summary')
const runtimes=['chrome','electron']
const names={chrome:'Chrome',electron:'Electron'}
const scenes={street:'Tatibazar',walk:'Street walk',pan:'Camera sweep',interior:'Haji Tea House',conversation:'Conversation'}
const shots=['street','walk','interior','conversation']
const runs=runtimes.flatMap(runtime=>Array.from({length:repeats},(_,i)=>read('tea-'+runtime+'-'+(i+1))))
const [width,height]=runs[0].renderer.buffer
const number=n=>n.toLocaleString('en-US')
assert.ok(runs.every(r=>r.host.git===host.git&&r.renderer.buffer[0]===width&&r.renderer.buffer[1]===height))
const stats=(runtime,scene,records=runs)=>{
  const ids=scene?[scene].flat():Object.keys(scenes)
  const data=records.filter(r=>r.runtime===runtime).flatMap(r=>ids.map(id=>r.data[id]))
  const samples=data.flatMap(d=>d.intervals).sort((a,b)=>a-b)
  const ms=data.reduce((a,d)=>a+d.elapsed,0)
  const draws=data.reduce((a,d)=>a+d.draws,0)
  const percentile=q=>samples[Math.ceil(q*samples.length)-1].toFixed(1)
  return {fps:(1000*samples.length/ms).toFixed(1),draws,frames:samples.length,ms,
    p50:percentile(.5),p95:percentile(.95),p99:percentile(.99),worst:percentile(1),
    over33:(100*samples.filter(t=>t>33.33).length/samples.length).toFixed(2)}
}
const totals=runtimes.map(r=>stats(r))
const even=Math.abs(totals[0].fps-totals[1].fps)<.5
const title=even?`Web and desktop averaged <strong>${Math.round(+totals[0].fps)} fps.</strong>`:'Frame rates in <strong>Old Dhaka.</strong>'
const images=runtimes.flatMap((r,i)=>shots.map((s,j)=>`<img alt="${scenes[s]} in ${names[r]}" data-scene="${s}" data-runtime="${r}" ${i||j?'hidden':''} src="${dataUrl('image/jpeg',join(dir,`tea-${r}-1-${s}.jpg`))}">`)).join('')
const switches=(items,labels)=>items.map((s,j)=>`<button data-id="${s}" aria-pressed="${!j}">${labels[s]}</button>`).join('')
const rows=engines=>Object.entries(scenes).map(([id,label])=>{
  const body=engines.map(r=>{
    const {fps,p50,p95,frames}=summary.find(s=>s.runtime===r&&s.name===id)
    const {draws}=stats(r,id)
    return `<td class="${r}"><b>${fps.toFixed(1)}</b></td><td>${p50.toFixed(1)}</td><td>${p95.toFixed(1)}</td><td>${number(frames)} / ${number(draws)}</td>`
  }).join('')
  return `<tr><th scope="row">${label}</th>${body}</tr>`
}).join('')
const columns='<th>FPS</th><th>p50 ms</th><th>p95 ms</th><th>Frames / draws</th>'
const versions=runs.map(r=>r.version)
const fpsCards=totals.map(({fps,p95},i)=>`<div class="${runtimes[i]}"><small>${names[runtimes[i]]}</small><b>${fps} <em>fps</em></b><span>${p95} ms at p95</span></div>`).join('')
const memory=Math.round(host.ramBytes/2**30)
function resolutionControl(quality){
  const folder=join('..','control')
  if(!existsSync(join(dir,folder,'tea-chrome-summary.json')))return ''
  const batch=read(join(folder,'tea-chrome-summary'))
  assert.equal(batch.repeats,2)
  const controls=[1,2].map(i=>read(join(folder,'tea-chrome-'+i)))
  for(const run of controls){
    assert.deepEqual(run.host,host)
    assert.deepEqual(run.settings,quality)
    assert.deepEqual(run.scene,scene)
    assert.deepEqual(run.errors,[])
    assert.equal(run.runtime,'chrome')
    assert.equal(run.renderer.gpu,runs[0].renderer.gpu)
    assert.deepEqual(run.renderer.buffer,[width,height])
    assert.equal(run.renderer.dpr,1)
    assert.equal(run.renderer.settings.quality,'Ultra')
    for(const key of Object.keys(scenes)){
      const d=run.data[key]
      assert.ok(d.elapsed>0&&d.intervals.length>0&&d.viewports[width+'x'+height]>0)
      assert.ok(Math.abs(d.draws-d.intervals.length)<=2)
    }
  }
  const outdoor=stats('chrome',['street','walk','pan'],controls)
  return `<p><b>How much does resolution matter?</b> With Ultra effects still on, Chrome averaged ${outdoor.fps} fps outdoors at ${width} × ${height}. Its 95th percentile frame time was ${outdoor.p95} ms. This check used two extra passes at 1× device scale.</p>`
}
// Ultra is optional. Only include complete pairs collected on this machine
// with the same scene, revision and gameplay settings as the High runs.
function ultraCheck(){
  const folder=join('..','ultra')
  if(!existsSync(join(dir,folder,'tea-both-summary.json'))||settings.quality!=='High')return ''
  const quality={...settings,quality:'Ultra'},records=[]
  try{
    const batch=read(join(folder,'tea-both-summary'))
    assert.ok(host.git)
    assert.equal(batch.repeats,2)
    const verify=r=>{
      assert.deepEqual(r.host,host)
      assert.deepEqual(r.scene,scene)
      assert.deepEqual(r.settings,quality)
    }
    verify(batch)
    for(const runtime of runtimes){
      for(const pass of [1,2]){
        const id='tea-'+runtime+'-'+pass
        const run=read(join(folder,id))
        verify(run)
        assert.equal(run.id,id)
        assert.equal(run.runtime,runtime)
        assert.deepEqual(run.errors,[])
        assert.deepEqual(run.renderer.buffer,[2880,1620])
        assert.equal(run.renderer.gpu,runs[0].renderer.gpu)
        for(const key of Object.keys(quality))assert.equal(run.renderer.settings[key],quality[key])
        assert.deepEqual(Object.keys(run.data).sort(),Object.keys(scenes).sort())
        for(const {elapsed,intervals,draws,viewports} of Object.values(run.data)){
          assert.ok(viewports['2880x1620']>0)
          assert.ok(intervals.length&&intervals.every(t=>Number.isFinite(t)&&t>0))
          assert.ok(Math.abs(intervals.length-draws)<=2)
          assert.ok(Math.abs(elapsed-intervals.reduce((s,t)=>s+t,0))<=.005*intervals.length)
        }
        records.push(run)
      }
      for(const name of Object.keys(scenes)){
        const row=batch.summary.find(s=>s.name===name&&s.runtime===runtime)
        const {frames,ms}=stats(runtime,name,records)
        assert.equal(row.frames,frames)
        assert.equal(row.ms,+ms.toFixed(2))
      }
    }
  }catch(error){
    console.warn('Skipping incomplete or mismatched Ultra runs. '+error.message.split('\n')[0])
    return ''
  }
  const byLocation=ids=>runtimes.map(runtime=>stats(runtime,ids,records).fps).join(' and ')
  const timing=runtimes.map(runtime=>{
    const {fps,frames,p50,p95,p99,worst,over33}=stats(runtime,null,records)
    return `<tr><th scope="row" class="${runtime}"><small>${names[runtime]}</small></th>
      <td><b>${fps}</b></td><td>${p50}</td><td>${p95}</td><td>${p99}</td>
      <td>${worst}</td><td>${over33}%</td><td>${number(frames)}</td></tr>`
  }).join('')
  const street=join(dir,folder,'tea-chrome-1-street.jpg')
  const pair=existsSync(street)?`<div class="pair">${[join(dir,'tea-chrome-1-street.jpg'),street].map((src,i)=>
    `<div><button class="frame"><img src="${dataUrl('image/jpeg',src)}" alt="Tatibazar · Chrome · ${i?'Ultra':'High'}"></button><small>${i?'Ultra · 2880 × 1620':'High · 1600 × 900'}</small></div>`
  ).join('')}</div><p class="notes">Both street captures show the Chrome window at 1600 × 900. The Ultra image is downsampled for display. Traffic and people move independently in each run.</p>`:''
  return `<section class="export"><div class="sup">Separate gameplay test &nbsp; / &nbsp; Chrome and Electron</div>
    <h2>Ultra at 2880 × 1620</h2>
    <p>With ${(2880*1620/(width*height)).toFixed(2)} times as many output pixels as High, Chrome and Electron averaged ${byLocation(['street','walk','pan'])} fps on the street. Inside Haji Tea House, they averaged ${byLocation(['interior','conversation'])} fps in the same order.</p>
    <div class="table" role="region" tabindex="0" aria-label="Ultra gameplay timings"><table>
    <thead><tr><th>Build</th><th>FPS</th><th>p50 ms</th><th>p95 ms</th><th>p99 ms</th><th>Worst ms</th><th>Over 33.33 ms</th><th>Frames</th></tr></thead>
    <tbody>${timing}</tbody></table></div>
    ${resolutionControl(quality)}
    ${pair}
    <p class="notes">Each row combines two Ultra runs across all five scenes. The percentage shows how often a frame took longer than the time available at 30 fps. High can scale its internal resolution while keeping the output size fixed. Ultra keeps internal resolution fixed and adds 4× multisample anti-aliasing.</p>
  </section>`
}
const ultra=ultraCheck()
// Never guess a native result by scanning directories. Explicit requests
// fail before the report is replaced if any input or measurement is stale.
const json=path=>JSON.parse(readFileSync(path,'utf8'))
function packaged(folder){
  assert.ok(!folder.toLowerCase().split(sep).some(s=>s==='editor'||s==='editor-smoke'),'Editor captures are ineligible')
  const nativeFile=name=>{
    const path=join(folder,name)
    assert.ok(lstatSync(path).isFile(),'Expected a regular native file for '+name)
    return path
  }
  const run=json(nativeFile('run.json'))
  assert.equal(run.target,'packaged','A packaged Unreal capture is required')
  return {nativeFile,run}
}
function verifiedPng(path,sha){
  const bytes=readFileSync(path)
  assert.equal(createHash('sha256').update(bytes).digest('hex'),sha,'Unreal screenshot changed at '+path)
  assert.ok(bytes.length>32&&bytes.toString('hex',0,8)==='89504e470d0a1a0a'&&
    bytes.toString('ascii',12,16)==='IHDR'&&bytes.readUInt32BE(16)===1600&&bytes.readUInt32BE(20)===900,
    'Expected a 1600 × 900 PNG at '+path)
  return 'data:image/png;base64,'+bytes.toString('base64')
}
function verifiedPair(folder){
  const web=resolve(dir,'..'),here=import.meta.dirname
  assert.equal(web,resolve(here,'../../tmp/compare12'),'Use a baseline and Chrome capture from this checkout')
  const {nativeFile,run}=packaged(folder)
  const browser=json(join(web,'static-web.json')),expected=inputs()
  assert.deepEqual(run.inputs,expected,'Packaged run references different scene files')
  assert.deepEqual(browser.inputs,expected,'Chrome references different scene files')
  assert.ok(matchesBrowserRun(expected),'Chrome timings or images changed')
  assert.equal(json(join(web,'assets/metadata.json')).revision,host.git,'Different game revisions')
  assert.equal(browser.gpu,runs[0].renderer.gpu,'Chrome GPU differs from gameplay test')
  assert.deepEqual(browser.size,[1600,900])
  checkRoute(json(join(here,'Unreal/Content/CompareData/route.json')))
  // Mirror the actual importer's combined input fingerprint in run.mjs.
  const hash=createHash('sha256')
  for(const path of [join(web,'assets/street.glb'),join(web,'assets/tea.glb'),join(here,'import_unreal.py')])
    hash.update(readFileSync(path))
  assert.equal(run.importer,hash.digest('hex'),'Unreal importer or geometry changed')
  const csv=join(web,'static-web.csv'),native=nativeFile('unreal.csv')
  assert.equal(run.webCsv,digest(csv),'Chrome CSV changed after the packaged run')
  assert.equal(run.nativeCsv,digest(native),'Unreal CSV changed after the packaged run')
  const chrome=readTimings(readFileSync(csv,'utf8'),'Chrome')
  const unreal=readTimings(readFileSync(native,'utf8'),'Packaged Unreal')
  assert.ok(JSON.stringify(chrome)!==JSON.stringify(unreal),'Expected independent timing samples')
  const shots={}
  for(const id of Object.keys(chrome)){
    const jpg=join(web,`static-web-${id}.jpg`),png=nativeFile(id+'.png')
    shots[id]=[dataUrl('image/jpeg',jpg),verifiedPng(png,run.nativeImages?.[id])]
  }
  if(run.engineVersion!==undefined)assert.match(run.engineVersion,/^\d+\.\d+(?:\.\d+)?$/)
  if(run.startedAt!==undefined&&run.finishedAt!==undefined){
    assert.ok(Date.parse(run.startedAt)<=Date.parse(run.finishedAt),'Invalid native capture interval')
  }
  const date=(iso,file)=>{
    const time=iso===undefined?statSync(file).mtime:new Date(iso)
    return (iso===undefined?'CSV saved ':'Run ') + time.toISOString().slice(0,16).replace('T',' ')+' UTC'
  }
  const engines=[
    {name:'Chrome',date:date(browser.finishedAt??browser.date,csv),data:aggregate(chrome)},
    {name:'Packaged Unreal'+(run.engineVersion?' '+run.engineVersion:''),date:date(run.finishedAt??run.startedAt,native),data:aggregate(unreal)}
  ]
  return {shots,engines,run}
}

function matchedSection({shots,engines}){
  const labels={street:'Tatibazar',pan:'Camera sweep',interior:'Haji Tea House',counter:'Tea counter',overall:'All scenes'}
  const ids=Object.keys(shots)
  const gallery=ids.map((id,i)=>`<div class="pair" data-view="${id}" ${i?'hidden':''}>${engines.map(({name,date},j)=>
    `<figure><button class="frame"><img alt="${labels[id]} · ${name} · ${date}" src="${shots[id][j]}"></button>
    <figcaption><b>${name}</b><span>${date}</span></figcaption></figure>`).join('')}</div>`).join('')
  const table=['overall',...ids].map(id=>engines.map(({name,data},i)=>{
    const m=data[id]
    return `<tr><th scope="row">${labels[id]}</th><td class="${i?'native':'chrome'}"><b>${name}</b></td>
      <td>${number(m.frames)}</td><td><b>${m.fps.toFixed(2)}</b></td>
      <td>${m.p50.toFixed(2)}</td><td>${m.p95.toFixed(2)}</td><td>${m.worst.toFixed(2)}</td>
      <td>${m.over33.toFixed(2)}%</td><td>${m.over50.toFixed(2)}%</td></tr>`
  }).join('')).join('')
  return `<section class="export" id="native">
    <div class="sup">Matched static scenes &nbsp; / &nbsp; 1600 × 900 &nbsp; / &nbsp; 60 fps target</div>
    <h2>Chrome and packaged Unreal</h2>
    <p>Both renderers followed the same 18-second camera path through Tatibazar and Haji Tea House. People and vehicles stayed still. This test leaves out driving, dialogue and crowd simulation.</p>
    <div class="buttons" id="views" role="group" aria-label="Compare a view">${switches(ids,labels)}</div>
    ${gallery}
    <p class="notes">Select an image to enlarge it. Each capture shows the start of a scene during its three-second warm-up. The camera sweep starts at the street view. Lighting, materials, antialiasing and exposure can differ.</p>
    <div class="table" role="region" tabindex="0" aria-label="Static renderer timings"><table>
    <thead><tr><th>Scene</th><th>Renderer</th><th>Frames</th><th>FPS</th><th>p50 ms</th><th>p95 ms</th><th>Worst ms</th><th>Over 33.33 ms</th><th>Over 50 ms</th></tr></thead>
    <tbody>${table}</tbody></table></div>
    ${repeatNote}
    <p class="notes">The street and sweep lasted five seconds each. The indoor views lasted four seconds each. The total uses all recorded intervals. Chrome measured time between animation frames. Unreal used elapsed time between controller ticks. Both include time spent waiting for the next frame. Neither measures GPU work directly.</p>
  </section>`
}

function visitGallery(folder,matched){
  assert.ok(matched,'DHAKA_SMOKE_RUN requires a matching DHAKA_NATIVE_RUN')
  const {run,nativeFile}=packaged(folder)
  assert.deepEqual(run.inputs,matched.run.inputs,'Interaction test and frame timings use different scenes')
  const packs=['DhakaCompare-Mac.pak','DhakaCompare-Mac.ucas','DhakaCompare-Mac.utoc','global.ucas','global.utoc']
  assert.deepEqual(Object.keys(run.packs).sort(),packs.sort(),'Missing Unreal package hashes')
  for(const sha of [run.executable,run.tbb,...Object.values(run.packs)])assert.match(sha,/^[0-9a-f]{64}$/)
  for(const key of ['importer','executable','tbb','packs']){
    assert.deepEqual(run[key],matched.run[key],'Interaction test and frame timings differ on '+key)
  }
  assert.ok(run.engineVersion&&run.engineVersion===matched.run.engineVersion,'Engine version mismatch')
  assert.ok(Date.parse(run.startedAt)<=Date.parse(run.finishedAt),'Invalid interaction test interval')
  const bytes=readFileSync(nativeFile('smoke.json'))
  assert.equal(createHash('sha256').update(bytes).digest('hex'),run.smokeJson,'Interaction log changed')
  const result=JSON.parse(bytes.toString('utf8'))
  assert.equal(result.success,true)
  assert.equal(result.failure,'')
  const expected=['street','camera','hud','approach','interior','greeting','purchase','returned','noCash','reset','boundary','screenshots','poses','animation']
  assert.ok(result.poseChanges>6&&result.maxMotionCm>.05,'Missing animation measurements')
  for(const key of expected)assert.equal(result.checks[key],true,'Missing or failed interaction check for '+key)
  assert.ok(Object.values(result.checks).every(value=>value===true),'An interaction check failed')
  const {walletBefore,walletAfter,cups,price,speechComponents}=result
  assert.deepEqual([walletBefore,walletAfter,cups,price,speechComponents],[1250,1230,1,20,2],'Unexpected transaction or speech result')
  const steps=[
    ['street','Tatibazar','The player starts on foot with 1,250 taka in the wallet.'],
    ['door','Shop entrance','Walking up to the door brings up the prompt to enter Haji Tea House.'],
    ['inside','Inside the shop','The view switches to the tea shop. The player walks to the counter.'],
    ['greeting','Meet Haji Karim','Haji Karim offers the player a cup of tea. The first Bangla line plays.'],
    ['purchase','Buy milk tea','One cup costs 20 taka. Haji Karim replies and the balance drops to 1,230 taka.'],
    ['exit','Back outside','The player steps away from the counter and returns to the same doorway in Tatibazar.']
  ]
  assert.deepEqual(result.screenshots,steps.map(([id])=>'smoke-'+id+'.png'))
  assert.deepEqual(Object.keys(run.smokeImages).sort(),steps.map(([id])=>id).sort())
  const buttons=steps.map(([id,label,caption],i)=>{
    const image=verifiedPng(nativeFile(result.screenshots[i]),run.smokeImages[id])
    if(id==='greeting'||id==='purchase')assertKeeperImage(readFileSync(nativeFile(result.screenshots[i])))
    return `<button aria-pressed="${i===0}" data-caption="${caption}">
      <img src="${image}" alt=""><span><small>0${i+1}</small><b>${label}</b></span></button>`
  }).join('')
  const date=new Date(run.finishedAt).toISOString().slice(0,16).replace('T',' ')+' UTC'
  const count=Object.keys(result.checks).length
  return `<section id="visit" class="export">
    <div class="sup">Packaged Unreal ${run.engineVersion} &nbsp; / &nbsp; Interactive test &nbsp; / &nbsp; ${date}</div>
    <h2>Milk tea at Haji Tea House</h2>
    <p>An automated player walked in from Tatibazar, spoke to Haji Karim, bought tea and walked back outside. His gestures and mouth movements follow two Bangla recordings. Select a step to inspect the original frame.</p>
    <div class="tour">
      <figure>
        <button class="frame" aria-label="Enlarge the selected gameplay capture"><img id="visit-image" alt=""></button>
        <figcaption><span aria-live="polite" aria-atomic="true"></span>
          <button aria-label="Previous capture">←</button><button aria-label="Next capture">→</button>
        </figcaption>
      </figure>
      <div id="visit-steps" role="group" aria-label="Steps in the tea shop test">${buttons}</div>
    </div>
    <dl>
      <div><dt>Checks passed</dt><dd>${count} of ${count}</dd></div>
      <div><dt>Purchase</dt><dd>${cups} cup · ${price} taka</dd></div>
      <div><dt>Wallet in taka</dt><dd>${number(walletBefore)} → ${number(walletAfter)}</dd></div>
      <div><dt>Bangla lines played</dt><dd>${speechComponents}</dd></div>
    </dl>
    <details><summary>What the packaged build verified</summary>
      <p>The game checked the camera, on-screen prompts, street and shop visibility, route boundaries and return position. It also declined a second purchase with only 19 taka available and reset the player to the starting state.</p>
      <p>Two separate audio components played Bangla dialogue with output muted. The test checked that each was playing and consuming audio data. It did not assess voice quality.</p>
      <p>Haji Karim uses a 41-bone rig. The interactive test recorded ${number(result.poseChanges)} changes to the live mesh, with up to ${result.maxMotionCm.toFixed(1)} cm of movement from the resting pose. The outdoor crowd and vehicles remain fixed in this prototype.</p>
      <p>This walk used the same executable and scene files as the <a href="#native">separate rendering test</a>. Only the shop and its street surroundings are playable in this prototype. These six captures show interactions, with no frame rate measurement.</p>
    </details>
  </section>`
}

function matchedNotice({engines}){
  return `<div class="hold"><b>Packaged Unreal</b><p>On the separate static route, ${engines.map(({name,data:{overall:m}})=>
    `${name} averaged ${m.fps.toFixed(1)} fps with a p95 of ${m.p95.toFixed(1)} ms`).join(' and ')}. <a href="#native">Compare the same views</a>. ${visit?'The same Unreal build passed a separate <a href="#visit">tea shop interaction test</a>.':'The full game has yet to be tested in Unreal.'}</p></div>`
}

const matched=process.env.DHAKA_NATIVE_RUN?verifiedPair(realpathSync(process.env.DHAKA_NATIVE_RUN)):null
let repeatNote=''
if(process.env.DHAKA_REPEAT_RUN){
  const second=verifiedPair(realpathSync(process.env.DHAKA_REPEAT_RUN))
  assert.ok(matched&&matched.run.nativeCsv!==second.run.nativeCsv,'A repeat requires two different measurements')
  for(const key of ['engineVersion','inputs','executable','tbb','packs','importer','webCsv'])
    assert.deepEqual(matched.run[key],second.run[key],'Repeat mismatch in '+key)
  assert.ok(Date.parse(second.run.startedAt)>=Date.parse(matched.run.finishedAt),'Overlapping measurements')
  const m=second.engines[1].data.overall
  repeatNote=`<p><b>Repeat run</b> · With the same Unreal app and route, the second pass averaged ${m.fps.toFixed(2)} fps across ${number(m.frames)} intervals. The 95th percentile was ${m.p95.toFixed(2)} ms and the longest interval was ${m.worst.toFixed(2)} ms. The table above shows the first pass.</p>`
}
const visit=process.env.DHAKA_SMOKE_RUN?visitGallery(realpathSync(process.env.DHAKA_SMOKE_RUN),matched):''
// Keep the Chrome-only fallback separate from both gameplay and native tests.
function staticCheck(){
  const stem=join(dir,'..','static-web')
  if(!existsSync(stem+'.json'))return ''
  const {phases,size,gpu}=JSON.parse(readFileSync(stem+'.json','utf8'))
  if(gpu!==runs[0].renderer.gpu||size[0]!==width||size[1]!==height)return ''
  const labels={...scenes,counter:'Tea counter'}
  const gallery=['street','counter'].map(id=>`<button class="frame">
    <img alt="${labels[id]} · Static export in Chrome" src="${dataUrl('image/jpeg',stem+'-'+id+'.jpg')}">
  </button>`).join('')
  const timing=phases.map(({name,frames,fps,p50,p95})=>`<tr><th scope="row">${labels[name]}</th>
    <td class="chrome"><b>${fps.toFixed(1)}</b></td><td>${p50.toFixed(1)}</td><td>${p95.toFixed(1)}</td><td>${frames}</td></tr>`).join('')
  return `<section class="export"><div class="sup">Separate test &nbsp; / &nbsp; Chrome only</div>
    <h2>Static scene check</h2>
    <p>We loaded the two models prepared for Unreal into Chrome and replayed the camera route. People and vehicles stayed still. These timings exclude gameplay and dialogue.</p>
    <div class="pair">${gallery}</div>
    <table><thead><tr><th scope="col">Scene</th><th>FPS</th><th>p50 ms</th><th>p95 ms</th><th>Frames</th></tr></thead><tbody>${timing}</tbody></table>
    <p class="notes">Each view warmed up for three seconds before timing. The test caps rendering at 60 fps. Lighting and exposure may differ in Unreal.</p>
  </section>`
}
const html=`<!doctype html><html lang="en"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>DHAKA 1212 · Old Dhaka performance</title>
<style>
@font-face{font-family:Anton;src:url(${font(anton,'anton-latin-400-normal')})}
@font-face{font-family:DM;src:url(${font(sans,'dm-sans-latin-wght-normal')});font-weight:100 900}
:root{color-scheme:dark;--bg:#0c191c;--ink:#f7f3e9;--dim:#b5c5c6;--line:#334447;--gold:#ffb35d;--aqua:#7bdfd3}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 DM,Arial,sans-serif}
main{width:min(1240px,92%);margin:auto}
header,.bar,.buttons,.stats,footer,.hold{display:flex;align-items:center;justify-content:space-between;gap:12px}
header,footer{padding:18px 0;border-bottom:1px solid var(--line)}
.brand{font:26px/1.2 Anton;letter-spacing:.02em}
strong,.brand span,.chrome b,.chrome small{color:var(--gold);font-weight:inherit}
small,header aside,.sup,.hold b{font:700 12px/1.5 DM;letter-spacing:.14em;text-transform:uppercase}
header aside,.sup,p,footer{color:var(--dim)}
.hero{display:grid;grid-template-columns:34% 1fr;gap:5%;margin:38px 0 28px;align-items:center}
h1,h2{font-family:Anton;font-weight:400;margin:0;line-height:1.1;letter-spacing:.006em}
h1{font-size:clamp(38px,4.3vw,62px);margin-top:11px;text-wrap:balance}
h1 strong{white-space:nowrap}
h2{font-size:33px}
p{margin:17px 0}
.stats{gap:0;margin-top:26px;align-items:stretch}
.stats div{display:grid;flex:1}
.stats div+div{padding-left:11%;border-left:1px solid var(--line)}
.stats b{font:30px/1.5 Anton;color:var(--ink)}
.stats em,.stats span{font:15px/1.6 DM;color:var(--dim)}
.electron b,.electron small{color:var(--aqua)}
figure{margin:0;min-width:0}
.bar{margin-bottom:10px}
button{color:var(--dim);background:transparent;font:650 14px/1.4 DM;cursor:pointer;border:none;border-radius:5px;padding:6px 12px}
button:hover{background:#263a3c;color:white}
button:focus-visible{outline:3px solid var(--gold)}
button[aria-pressed=true]{background:var(--ink);color:var(--bg)}
.frame{padding:0;display:block;width:100%;overflow:hidden;background:#081214;cursor:zoom-in;border:1px solid #465759}
img{width:100%;display:block;aspect-ratio:16/9}
[hidden]{display:none}
.buttons{gap:3px}
#stages{margin-top:10px;justify-content:flex-start;flex-wrap:wrap}
#stages [aria-pressed=true]{background:#254542;color:var(--aqua)}
.hold{background:#192b2d;padding:19px 23px;border-left:3px solid var(--gold);justify-content:flex-start;gap:26px;margin:26px 0 38px}
.hold b{color:var(--gold);white-space:nowrap}
.hold p{margin:0;color:var(--ink);font-size:15px}
.table{overflow-x:auto;margin-top:16px}
table{border-collapse:collapse;text-align:right;width:100%;font-variant-numeric:tabular-nums;white-space:nowrap;font-size:15px}
td,th{padding:11px 13px;border-bottom:1px solid var(--line)}
thead th{font-size:13px;color:var(--dim);font-weight:500}
th:first-child{text-align:left;padding-left:0}
thead tr:first-child th:not(:first-child){text-align:center;background:#16272b}
th:nth-child(2),td:nth-child(2),th:nth-child(6),td:nth-child(6),thead tr:first-child th:nth-child(3){border-left:1px solid var(--line)}
td b{font-weight:750!important}
tbody tr:hover{background:#17282c}
.notes,footer{font-size:14px;color:var(--dim)}
details{padding:14px 0 22px}
summary{cursor:pointer}
footer{border-top:1px solid var(--line);border-bottom:none}
dialog{border:1px solid var(--line);width:min(98vw,1600px);background:var(--bg);padding:12px}
dialog::backdrop{background:#061114e8}
dialog img{object-fit:contain;max-height:82vh}
@media(max-width:960px){.hero{grid-template-columns:1fr;gap:26px}.stats{max-width:400px}.hold{display:block}.hold p{margin-top:8px}.sup{letter-spacing:.08em}.stats div+div{padding-left:6%}}
.compact{display:none}
.pair{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin:15px 0}
.pair button{min-width:0}
.pair[hidden]{display:none}
.hold a,#visit a{color:var(--aqua)}
#views{justify-content:flex-start;flex-wrap:wrap}
#native figcaption{display:flex;justify-content:space-between;gap:6px;flex-wrap:wrap;padding-top:6px}
#native figcaption span{color:var(--dim);font-size:14px}
#native figure:first-child b{color:var(--gold)}
#native figure+figure b,.native b{color:var(--aqua)}
#native tbody tr:nth-child(-n+2){background:#192b2d}
#native td:nth-child(2){text-align:left}
#native table th,#native table td{white-space:nowrap}
#native th:first-child{position:sticky;left:0;background:var(--bg)}
.export{border-top:1px solid var(--line);padding:20px 0 14px}
.export h2{margin-top:9px}
#visit{margin-bottom:20px}
.tour{display:grid;grid-template-columns:minmax(0,1fr) 26%;gap:20px}
.tour figcaption{display:flex;align-items:center;gap:8px;margin-top:12px;min-height:3.1em}
.tour figcaption span{flex:1}
.tour figcaption button{font:24px/1 DM;background:#254542;color:var(--aqua);padding:8px 12px}
.tour figcaption button:hover{background:var(--aqua);color:var(--bg)}
#visit-steps{display:grid;gap:8px;grid-template-rows:repeat(6,1fr)}
#visit-steps button{display:grid;align-items:center;grid-template-columns:40% 1fr;gap:12px;text-align:left;padding:6px;border:1px solid var(--line)}
#visit-steps button[aria-pressed=true]{background:#173633;color:white;border-color:var(--aqua)}
#visit-steps small,#visit-steps b{display:block}
#visit-steps button[aria-pressed=true] small,#visit dd{color:var(--aqua)}
#visit dl{display:grid;grid-template-columns:repeat(4,1fr);margin:22px 0 0;gap:1px;background:var(--line);border:1px solid var(--line)}
#visit dl div{padding:15px 18px;background:#15282c}
#visit dt{font-size:14px;color:var(--dim)}
#visit dd{margin:0;font-size:clamp(18px,2vw,24px);font-weight:700}
#visit details{font-size:15px;border-bottom:1px solid var(--line)}
#visit summary{color:var(--dim)}
#visit summary:hover{color:var(--ink)}
@media(max-width:960px){
  .tour{grid-template-columns:1fr;gap:12px}
  #visit-steps{grid-template-columns:repeat(3,minmax(0,1fr));grid-template-rows:auto}
  #visit-steps button{grid-template-columns:1fr;align-content:start;gap:4px}
  #visit-steps small{display:none}
  #visit dl{grid-template-columns:repeat(2,1fr)}
}
@media(max-width:960px){.compact{display:block}.wide{display:none}}
@media(max-width:590px){
  .bar,.hold,footer{flex-wrap:wrap}header aside{font-size:10px;text-align:right}button{font-size:13px;padding:7px 9px}
  .hero{margin:28px 0}.hold{padding:16px}.brand{white-space:nowrap}.hold b{white-space:normal}
  td,th,thead th{padding:9px 4px;font-size:12px;white-space:normal;line-height:1.4}
  #stages{display:grid;grid-template-columns:1fr 1fr}
  .pair{grid-template-columns:1fr}
  #visit-steps{gap:5px}
  #visit-steps button{font-size:12px;text-align:left;padding:4px}
  #visit dl div{padding:12px 8px}
  #visit dt,.tour figcaption{font-size:13px}
  .tour figcaption button{padding:6px 9px}
}
</style></head>
<body><main>
<header><div class="brand">DHAKA <span>1212</span></div><aside>Engine study &nbsp; / &nbsp; Old Dhaka</aside></header>
<section class="hero">
<div>
<div class="sup">Tatibazar to Haji Tea House</div>
<h1>${matched?'Old Dhaka in <strong>Unreal Engine.</strong>':title}</h1>
<p>We played the same route in Chrome and the installed Electron game on an ${escape(host.cpu)}. Both used ${width} × ${height} pixels, ${escape(settings.quality)} graphics and daylight.</p>
<div class="stats">${fpsCards}</div>
</div>
<figure>
<div class="bar"><div class="buttons" id="versions">${switches(runtimes,names)}</div><span id="caption" class="sup" aria-live="polite">Tatibazar · Chrome</span></div>
<button class="frame" aria-label="Enlarge gameplay capture">${images}</button>
<div class="buttons" id="stages">${switches(shots,scenes)}</div>
</figure>
</section>
${matched?matchedNotice(matched):'<div class="hold"><b>Unreal Engine 5 · Pending</b><p>Both builds use Three.js and WebGL 2. We still need to run the same route in a packaged Unreal build on this machine before we can compare engines.</p></div>'}
${matched?'<p class="notes"><b>Development decision</b> · Keep instant web play and the existing desktop game. The static test cannot predict how Unreal will handle a busy road. Test one moving vehicle, traffic and pedestrian AI on the same street before committing to a citywide port.</p>':''}
${visit}
<section><h2>${visit?'Chrome and Electron on High':'Frame timing by scene'}</h2>
<p class="notes">Each scene ran ${repeats===2?'twice':repeats+' time(s)'} per build. A lower frame time is smoother. The middle frame time is p50. At p95, 95% of intervals were this short or shorter.</p>
<div class="table wide" role="region" aria-label="Frame timings"><table>
<thead><tr><th></th><th class="chrome" colspan="4"><small>Chrome</small></th><th class="electron" colspan="4"><small>Electron</small></th></tr>
<tr><th scope="col">Scene</th>${columns.repeat(2)}</tr></thead>
<tbody>${rows(runtimes)}</tbody></table></div>
${runtimes.map(r=>`<div class="table compact"><table aria-label="${names[r]}"><thead>
<tr><th></th><th class="${r}" colspan="4"><small>${names[r]}</small></th></tr>
<tr><th scope="col">Scene</th>${columns}</tr></thead><tbody>${rows([r])}</tbody></table></div>`).join('')}
<p class="notes">Frames count browser animation intervals. Draws count full output clears on the WebGL canvas, a check that the game submitted fresh pictures. These counts cannot tell us when the monitor displayed each frame.</p>
</section>
<details><summary>Test conditions and limits</summary>
<p>We launched each build in a fresh profile. Chrome used the same production assets over localhost as the installed game uses offline. Each pair alternated launch order. We measured five seconds standing on the road, four walking, a camera sweep of about two turns, four seconds inside the shop and 5.5 seconds of spoken dialogue. Screenshots and loading screens are outside the timed intervals.</p>
<p>These short samples can miss long-session slowdowns. Display refresh can limit the measured frame rate. A faster chip could produce the same score. We measured the present WebGL build with its usual dynamic resolution setting. An engine comparison will also need representative traffic, character animation, shadows, voices and indoor lighting.</p>
<p>${escape(runs[0].renderer.gpu)} · ${memory} GB · Chrome ${escape(versions.find(x=>x.chrome).chrome)} · Electron ${escape(versions.find(x=>x.electron).electron)}</p>
</details>
${ultra}${matched?matchedSection(matched):staticCheck()}
<footer><span>DHAKA 1212 &nbsp; / &nbsp; ${escape((host.git||'local').slice(0,7))}</span><span>${number(totals[0].frames+totals[1].frames)} frame intervals in the ${ultra?'High test':'playable game'}</span></footer>
</main>
<dialog><div class="bar"><span class="sup"></span><button autofocus>Close ×</button></div><img alt=""></dialog>
<script>
const q=s=>document.querySelector(s)
const selected=group=>q(group+' [aria-pressed=true]')
const picture=()=>q('figure .frame img:not([hidden])')
if(q('#visit')){
 const tabs=Array.from(document.querySelectorAll('#visit-steps button'))
 const [back,next]=document.querySelectorAll('.tour figcaption button')
 let index=0
 const choose=(i,focus=false)=>{
   index=(i+tabs.length)%tabs.length
   const tab=tabs[index],image=q('#visit-image')
   for(const b of tabs)b.setAttribute('aria-pressed',String(b===tab))
   image.src=tab.querySelector('img').src
   image.alt='Packaged Unreal · '+tab.querySelector('b').textContent+' · '+tab.dataset.caption
   q('.tour figcaption span').textContent=(index+1)+' / '+tabs.length+'   ·   '+tab.dataset.caption
   if(focus)tab.focus()
 }
 tabs.forEach((button,i)=>button.onclick=()=>choose(i))
 back.onclick=()=>choose(index-1)
 next.onclick=()=>choose(index+1)
 q('.tour').onkeydown=e=>{
   if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return
   e.preventDefault()
   choose(index+(e.key==='ArrowRight'?1:-1),!!e.target.closest('#visit-steps'))
 }
 choose(0)
}
if(q('#views'))q('#views').onclick=e=>{
 const b=e.target.closest('button')
 if(!b)return
 selected('#views').setAttribute('aria-pressed','false')
 b.setAttribute('aria-pressed','true')
 for(const pair of document.querySelectorAll('[data-view]'))pair.hidden=pair.dataset.view!==b.dataset.id
}
for(const group of ['#versions','#stages'])q(group).onclick=e=>{
 const b=e.target.closest('button')
 if(!b)return
 selected(group).setAttribute('aria-pressed','false')
 b.setAttribute('aria-pressed','true')
 for(const i of q('.frame').children)i.hidden=i.dataset.scene!==selected('#stages').dataset.id||i.dataset.runtime!==selected('#versions').dataset.id
 q('#caption').textContent=picture().alt
}
const d=q('dialog')
for(const button of document.querySelectorAll('.frame'))button.onclick=()=>{
 const img=button.querySelector('img:not([hidden])')
 q('dialog img').src=img.src
 q('dialog img').alt=q('dialog span').textContent=img.alt
 d.showModal()
}
q('dialog button').onclick=()=>d.close()
</script>
<!-- ${[anton,sans].map(folder=>readFileSync('node_modules/'+folder+'/LICENSE','utf8').replaceAll('--','- -')).join('\n')} -->
</body></html>`
writeFileSync(join(dir,'results.html'),html)
console.log(join(dir,'results.html'))
