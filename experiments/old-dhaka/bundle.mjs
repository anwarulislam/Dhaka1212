// Run from a measured checkout. Stage an explicit file list, never a copy of
// the workspace, the Unreal Content folder, or the benchmark scratch directory.
// DHAKA_NATIVE_RUN=tmp/compare12/native/<run> adds only a verified packaged run.
// DHAKA_SMOKE_RUN=tmp/compare12/smoke/<run> adds the same build's interaction test.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {chmodSync,copyFileSync,existsSync,lstatSync,mkdirSync,mkdtempSync,readFileSync,readdirSync,
  realpathSync,renameSync,rmSync,statSync,utimesSync,writeFileSync} from 'node:fs'
import {basename,dirname,join,resolve,sep} from 'node:path'
import {pathToFileURL} from 'node:url'
import {homedir} from 'node:os'
import {digest as sha} from './snapshot.mjs'
import {checkRoute,metrics,readTimings} from './compare.mjs'

const root=resolve(import.meta.dirname,'../..')
const name='DHAKA-1212-engine-comparison'
const release=join(root,'release'),dest=join(release,name)
const experiment='experiments/old-dhaka',ue=experiment+'/Unreal',prepared=ue+'/Content/CompareData'
const results='tmp/compare12',baseline=results+'/baseline',assets=results+'/assets'
const phases=['street','pan','interior','counter']
const json=file=>JSON.parse(readFileSync(file,'utf8'))
const paths=[]
const include=(folder,...files)=>paths.push(...files.map(f=>join(folder,f)))
include('.','package.json','package-lock.json')
include(experiment,'README.md','bundle.mjs','compare.mjs','compare.test.mjs','export-scene.mjs','export-keeper.mjs',
  'import_unreal.py','measure-static.mjs','measure-web.mjs','navigation-test.cpp','prepare.mjs',
  'report-web.mjs','run.mjs','snapshot.mjs','keeper.test.mjs','check-keeper-image.mjs','reel.mjs')
include(experiment+'/export','bake.mjs','glb.mjs','preview.mjs','verify.mjs')
include(ue,'DhakaCompare.uproject','Config/DefaultEngine.ini','Config/DefaultGame.ini','Config/Mac/MacEngine.ini',
  'Source/DhakaCompare.Target.cs','Source/DhakaCompareEditor.Target.cs')
include(ue+'/Source/DhakaCompare','DhakaCompare.Build.cs','DhakaCompare.cpp','DhakaCompare.h','TeaWalk.h','Karim.h','Karim.cpp')
include(prepared,'start.txt','walk.bin','route.json','hello.pcm','cup.pcm','keeper.bin',
  'dhaka-NOTICE.txt','humans-CREDITS.txt','licenses-credits.txt')
include('public','humans/CREDITS.txt','texture/sky.hdr')
include('public/dhaka','NOTICE.txt','streets.json','buildings.bin','context.json')
include('public/licenses','credits.txt','three.txt','anton.txt','dm-sans.txt','barlow-condensed.txt','noto-sans-bengali.txt')
include(assets,'metadata.json','street.glb','tea.glb')
include(results,'static-web.json','static-web.csv',...phases.map(id=>'static-web-'+id+'.jpg'))
// Rebase an explicitly supplied folder to a portable name. An editor preview
// must never become eligible through relocation to the native archive path.
const nativeFiles=new Map()
function stageCapture(folder,kind,files){
  if(!folder)return
  const source=realpathSync(folder)
  assert.ok(!source.toLowerCase().split(sep).some(s=>s==='editor'||s==='editor-smoke'),'Editor captures cannot be bundled')
  assert.equal(json(join(source,'run.json')).target,'packaged','Only packaged captures can be bundled')
  const id=basename(source)
  const dest=join(results,kind,/^\d{13}$/.test(id)?id:'packaged')
  for(const file of ['run.json',...files]){
    nativeFiles.set(join(dest,file),join(source,file))
    include(dest,file)
  }
  return dest
}
const nativeDir=stageCapture(process.env.DHAKA_NATIVE_RUN,'native',['unreal.csv',...phases.map(id=>id+'.png')])
const repeatDir=stageCapture(process.env.DHAKA_REPEAT_RUN,'native',['unreal.csv',...phases.map(id=>id+'.png')])
assert.ok(!repeatDir||(nativeDir&&repeatDir!==nativeDir),'The repeat must be a distinct packaged run')
const steps=['street','door','inside','greeting','purchase','exit']
const smokeDir=stageCapture(process.env.DHAKA_SMOKE_RUN,'smoke',['smoke.json',...steps.map(id=>'smoke-'+id+'.png')])
assert.ok(!smokeDir||nativeDir,'DHAKA_SMOKE_RUN requires a matching DHAKA_NATIVE_RUN')
include(baseline,'tea-both-summary.json')
const summary=json(join(root,baseline,'tea-both-summary.json'))
assert.ok(Number.isSafeInteger(summary.repeats)&&summary.repeats>0)
for(const runtime of ['chrome','electron'])for(let i=1;i<=summary.repeats;i++){
  const stem='tea-'+runtime+'-'+i
  include(baseline,stem+'.json',...['street','walk','interior','conversation'].map(id=>stem+'-'+id+'.jpg'))
}
const ultra=results+'/ultra'
if(existsSync(join(root,ultra,'tea-both-summary.json'))){
  const detail=json(join(root,ultra,'tea-both-summary.json'))
  assert.equal(detail.host.git,summary.host.git)
  assert.equal(detail.settings.quality,'Ultra')
  assert.equal(detail.repeats,summary.repeats)
  include(ultra,'tea-both-summary.json')
  for(const runtime of ['chrome','electron'])for(let i=1;i<=detail.repeats;i++){
    include(ultra,'tea-'+runtime+'-'+i+'.json')
  }
  include(ultra,'tea-chrome-1-street.jpg')
  const control=results+'/control'
  if(existsSync(join(root,control,'tea-chrome-summary.json'))){
    include(control,'tea-chrome-summary.json','tea-chrome-1.json','tea-chrome-2.json')
  }
}

// Catch partial reruns (e.g. CSV from a different measurement) before
// generating the HTML and publishing any files to the local release folder.
async function check(stage){
  const {inputs,matchesBrowserRun}=await import(pathToFileURL(join(stage,experiment,'snapshot.mjs')))
  assert.ok(matchesBrowserRun(inputs()),'GLBs, route, CSV and screenshots must match the static browser measurement')
  const meta=json(join(stage,assets,'metadata.json'))
  const measured=json(join(stage,results,'static-web.json'))
  assert.equal(meta.revision,summary.host.git,'Gameplay and GLBs use different game revisions')
  for(const id of ['street','tea']){
    const {counts}=meta[id]
    assert.equal(statSync(join(stage,assets,id+'.glb')).size,counts.bytes)
    for(const field of ['vertices','triangles','materials'])assert.equal(measured.counts[id][field],counts[field])
  }
  checkRoute(json(join(stage,prepared,'route.json')))
  assert.deepEqual(measured.size,[1600,900])
  assert.deepEqual(measured.phases.map(p=>p.name),phases)
  const timings=readTimings(readFileSync(join(stage,results,'static-web.csv'),'utf8'))
  for(const saved of measured.phases){
    const actual=metrics(timings[saved.name])
    assert.equal(actual.frames,saved.frames)
    for(const field of ['fps','p50','p95'])assert.ok(Math.abs(actual[field]-saved[field])<.006)
  }
  for(const path of ['dhaka/NOTICE.txt','humans/CREDITS.txt','licenses/credits.txt']){
    assert.equal(sha(join(stage,'public',path)),sha(join(stage,prepared,path.replace('/','-'))))
  }
  execFileSync('python3',['-B',join(experiment,'import_unreal.py'),'--check'],{cwd:stage})
}

mkdirSync(release,{recursive:true})
const tmp=mkdtempSync(join(release,'.old-dhaka-')),stage=join(tmp,name)
try{
  for(const path of paths){
    const from=nativeFiles.get(path)??join(root,path),to=join(stage,path)
    if(path.endsWith('.ini'))assert.ok(!/^SecurityToken=.+/mi.test(readFileSync(from,'utf8')),'Unwanted generated token in '+path)
    assert.ok(lstatSync(from).isFile()&&realpathSync(from)===from&&statSync(from).size>0,'Invalid bundle input '+path)
    mkdirSync(dirname(to),{recursive:true})
    copyFileSync(from,to)
    // Older manifests have no recording date. Retain the CSV modification
    // times for those labels instead of showing the date of archive creation.
    if(nativeDir&&path.endsWith('.csv')){
      const date=statSync(from).mtime
      utimesSync(to,date,date)
    }
  }
  await check(stage)
  // Refresh from exactly the measurements and screenshots in the archive.
  // The report validates each CSV, screenshot and import hash against the
  // staged scene before a release can replace any existing local archive.
  const reportEnv={...process.env,DHAKA_NATIVE_RUN:nativeDir?join(stage,nativeDir):'',
    DHAKA_SMOKE_RUN:smokeDir?join(stage,smokeDir):'',DHAKA_REPEAT_RUN:repeatDir?join(stage,repeatDir):''}
  execFileSync(process.execPath,[join(stage,experiment,'report-web.mjs'),join(stage,baseline)],{cwd:root,env:reportEnv})
  renameSync(join(stage,baseline,'results.html'),join(stage,'index.html'))
  copyFileSync(join(stage,experiment,'README.md'),join(stage,'README.md'))
  writeFileSync(join(stage,'CREDITS.md'),`# DHAKA 1212 · Old Dhaka comparison

The map incorporates data © OpenStreetMap contributors (ODbL 1.0) via OpenFreeMap and OpenMapTiles.
See [map notice](public/dhaka/NOTICE.txt) and the accompanying derived database in public/dhaka/.
The street and shop contain original game art and adapted CC0 MakeHuman geometry.
See [human assets](public/humans/CREDITS.txt) for authors, sources and changes.

The two original Bangla tea vendor lines use OpenAI Sound. The two PCM files in CompareData
contain a greeting and a tea purchase response, in signed little-endian 16-bit mono at 24 kHz.

Poly Haven supplied Asphalt 02 by Rob Tuytel and the preview environment Kloppenheim 06
by Greg Zaal and Jarod Guest (CC0). See [asset sources](public/licenses/credits.txt).
The web renderer uses Three.js (MIT). The report embeds Anton and DM Sans.
Gameplay and signage also use Barlow Condensed and Noto Sans Bengali (SIL OFL).
Their license texts are in public/licenses/. Unreal Engine is installed separately.
`)
  paths.push('index.html','README.md','CREDITS.md')
  paths.sort()
  const hashes=paths.map(path=>sha(join(stage,path))+'  '+path+'\n')
  writeFileSync(join(stage,'SHA256SUMS'),hashes.join(''))
  paths.push('SHA256SUMS')
  // Normalize permissions and dates except for the timing files used above.
  // -X omits local UIDs, extra timestamps and platform-specific attributes.
  const captureTime=new Date(json(join(stage,baseline,'tea-chrome-1.json')).date)
  assert.ok(Number.isFinite(captureTime.getTime()))
  for(const path of paths){
    const file=join(stage,path)
    if(/\.(?:mjs|md|html|json|py|ini|cpp|cs|h|uproject)$/.test(path)){
      const content=readFileSync(file,'utf8')
      assert.ok(!content.includes(homedir()+'/')&&!content.includes(root+'/'),'Local path in '+path)
    }
    chmodSync(file,0o644)
    if(!(nativeDir&&path.endsWith('.csv')))utimesSync(file,captureTime,captureTime)
  }
  const zip=name+'.zip'
  const options={cwd:tmp,env:{...process.env,TZ:'UTC',ZIPOPT:'',UNZIP:'',UNZIPOPT:''}}
  execFileSync('zip',['-Xq',zip,...paths.map(path=>join(name,path))],options)
  execFileSync('unzip',['-tq',zip],options)
  if(existsSync(dest)){
    assert.ok(existsSync(join(dest,'SHA256SUMS')),'Refusing to replace an unrelated folder')
    // Preserve local runs made inside a previously unpacked release.
    const old=new Set(readFileSync(join(dest,'SHA256SUMS'),'utf8').trim().split('\n'))
    const changed=readdirSync(dest,{recursive:true}).some(path=>{
      const file=join(dest,path),info=lstatSync(file)
      return info.isSymbolicLink()||info.isFile()&&path!=='SHA256SUMS'&&!old.has(sha(file)+'  '+path)
    })
    const previous=changed?dest+'-previous-'+Date.now():join(tmp,'previous')
    renameSync(dest,previous)
    if(changed)console.log('Previous local changes saved in',previous)
  }
  renameSync(stage,dest)
  renameSync(join(tmp,zip),dest+'.zip')
  console.log(join(dest,'index.html'))
  console.log(dest+'.zip',paths.length+' files',statSync(dest+'.zip').size+' bytes','SHA256',sha(dest+'.zip'))
}finally{
  rmSync(tmp,{recursive:true,force:true})
}
