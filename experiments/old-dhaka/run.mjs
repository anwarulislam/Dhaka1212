// One Mac entry point. No global Xcode settings changed and no assets
// published. A native result only counts if the packaged runtime wrote it.
import {spawnSync} from 'node:child_process'
import {copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, statSync, writeFileSync} from 'node:fs'
import {resolve,join} from 'node:path'
import {createHash} from 'node:crypto'
import {homedir} from 'node:os'
import assert from 'node:assert/strict'
import {inputs,matchesBrowserRun,digest} from './snapshot.mjs'
import {assertKeeperImage} from './check-keeper-image.mjs'

const here=import.meta.dirname, root=resolve(here,'../..')
process.chdir(root)
const project=join(here,'Unreal'),uproject=join(project,'DhakaCompare.uproject')
const out=resolve('tmp/compare12'),assets=join(out,'assets')
const flags=new Set(process.argv.slice(2))
const prepared=flags.has('--prepared')
const valid=['--check','--prepared','--prepare-only','--export','--import','--import-only','--editor','--play','--refresh','--rerun','--smoke','--reel','--local-app']
const smoke=flags.has('--smoke'),reel=flags.has('--reel'),timed=!smoke&&!reel&&!flags.has('--play')
assert.ok(['--smoke','--play','--reel'].filter(f=>flags.has(f)).length<=1,'Choose one play mode')
assert.ok(!flags.has('--local-app')||flags.has('--rerun'),'Only use --local-app to verify a copy of a previously built app')
assert.ok(!reel||!flags.has('--editor'),'Record the packaged game')
assert.ok(!flags.has('--refresh')||timed,'Refresh is only meaningful for a timing run')
for(const flag of flags)assert.ok(valid.includes(flag),'Unknown flag '+flag)
assert.ok(!prepared||!(flags.has('--export')||flags.has('--refresh')),'Refresh requires the original game repository')
assert.ok(!flags.has('--rerun')||!['--editor','--import','--import-only','--export'].some(flag=>flags.has(flag)),'--rerun requires a previously packaged game')
mkdirSync(out,{recursive:true})
const env={...process.env}
const run=(tool,args,cwd=root)=>{
  console.log('>',tool,...args)
  const r=spawnSync(tool,args,{cwd,env,stdio:'inherit'})
  if(r.error)throw r.error
  if(r.status!==0)throw Error(tool+' stopped with '+(r.signal||r.status))
}
function tool(cmd,args){
  const p=spawnSync(cmd,args,{env,encoding:'utf8',timeout:30000})
  return p.status===0?p.stdout.trim():''
}
function inspect(){
  const selected=env.DEVELOPER_DIR||tool('xcode-select',['-p'])
  const developer=[selected,'/Applications/Xcode.app/Contents/Developer',join(homedir(),'Applications/Xcode.app/Contents/Developer')].find(p=>p&&existsSync(join(p,'usr/bin/xcodebuild')))
  if(developer)env.DEVELOPER_DIR=developer
  const xcode=developer&&tool('xcodebuild',['-version'])
  const firstLaunch=!!xcode&&spawnSync('xcodebuild',['-checkFirstLaunchStatus'],{env,timeout:30000}).status===0
  // xcrun --find may only find Apple's placeholder. Verify the compiler.
  const metal=firstLaunch&&spawnSync('xcrun',['metal','--version'],{env,timeout:30000}).status===0
  const candidates=['/Users/Shared/Epic Games','/Users/Shared/Epic','/Applications/Epic Games',join(homedir(),'Applications/Epic Games')]
  const folder=env.UE_ROOT||candidates.map(p=>join(p,'UE_5.9')).find(p=>existsSync(join(p,'Engine')))||join(candidates[0],'UE_5.9')
  const engine=join(folder,'Engine')
  const build=join(engine,'Build/BatchFiles/Mac/Build.sh')
  const uat=join(engine,'Build/BatchFiles/RunUAT.sh')
  const editor=join(engine,'Binaries/Mac/UnrealEditor.app/Contents/MacOS/UnrealEditor')
  const ready=existsSync(editor)&&existsSync(build)&&existsSync(uat)
  const buildInfo=join(engine,'Build/Build.version')
  const info=existsSync(buildInfo)&&JSON.parse(readFileSync(buildInfo,'utf8').replace(/^\uFEFF/,''))
  const engineVersion=info?[info.MajorVersion,info.MinorVersion,info.PatchVersion].join('.'):null
  const missing=[]
  if(!firstLaunch)missing.push('Full Xcode with first launch complete')
  if(xcode&&(Number(xcode.match(/Xcode (\d+)/)?.[1])<26||/^Xcode 26\.4(\s|$)/.test(xcode)))missing.push('An Xcode version compatible with Unreal (26.4 excluded)')
  if(!metal)missing.push('Metal Toolchain in Xcode Settings > Components')
  if(!ready)missing.push('Unreal Engine 5.9 via Epic Games Launcher (or set UE_ROOT to the version directory)')
  const check={xcode:xcode||null,firstLaunch,metal:!!metal,unrealEditor:ready,engineVersion,missing}
  writeFileSync(join(out,'preflight.json'),JSON.stringify(check,null,2)+'\n')
  console.log(check)
  return {editor,uat,build,missing,engineVersion}
}
const {editor,uat,build,missing,engineVersion}=inspect()
if(flags.has('--check'))process.exit(missing.length?2:0)
if(prepared){
  for(const file of ['street.glb','tea.glb','metadata.json'])assert.ok(existsSync(join(assets,file)),'Missing scene file '+file)
  for(const file of ['walk.bin','start.txt','route.json','hello.pcm','cup.pcm','keeper.bin']){
    const p=join(project,'Content/CompareData',file)
    assert.ok(existsSync(p)&&statSync(p).size>0,'Missing prepared file '+file)
  }
}else if(flags.has('--export')||!['street.glb','tea.glb','metadata.json'].every(p=>existsSync(join(assets,p)))){
  run(process.execPath,[join(here,'export-scene.mjs')])
}
run('python3',['-B',join(here,'import_unreal.py'),'--check'])
if(!prepared){
  run(process.execPath,[join(here,'prepare.mjs')])
  run(process.execPath,[join(here,'export-keeper.mjs')])
  copyFileSync(join(out,'keeper.bin'),join(project,'Content/CompareData/keeper.bin'))
}
const scene=inputs()
if(prepared)assert.ok(matchesBrowserRun(scene),'Prepared data does not match the supplied Chrome measurement. Restore the original bundle.')
const probe=join(out,'navigation-test')
run('clang++',['-std=c++20','-Wall','-Wextra','-Werror','-pedantic',join(here,'navigation-test.cpp'),'-o',probe])
run(probe,[],here)
if(flags.has('--prepare-only'))process.exit(0)
if(missing.length){
  console.error('Scene and offline walking checks finished. Native timing pending. Missing: '+missing.join(', '))
  process.exit(2)
}
const sourceFiles=[join(assets,'street.glb'),join(assets,'tea.glb'),join(here,'import_unreal.py')]
const hash=createHash('sha256')
for(const file of sourceFiles)hash.update(readFileSync(file))
const fingerprint=hash.digest('hex')
const stamp=join(project,'Saved','DhakaImport.json'), marker=join(out,'imported.txt')
const retry=flags.has('--rerun')
if(!retry)run('bash',[build,'DhakaCompareEditor','Mac','Development','-Project='+uproject,'-WaitMutex','-architecture=arm64','-MaxParallelActions=4'])
if(flags.has('--import')||!existsSync(stamp)||!existsSync(marker)||readFileSync(marker,'utf8')!==fingerprint||!existsSync(join(project,'Content/Compare/Dhaka.umap'))){
  assert.ok(!retry,'Assets changed or import missing. Run without --rerun to repackage.')
  const t=Date.now()
  // Interchange reuses some old textures without returning them in the import
  // list. Always rebuild the generated folder as one unit. Preserve prior
  // assets and put them back on any failure, including an editor crash.
  const generated=join(project,'Content/Compare'),backup=join(project,'Saved','CompareImports',String(t))
  mkdirSync(backup,{recursive:true})
  if(existsSync(generated))renameSync(generated,join(backup,'previous'))
  if(existsSync(stamp))renameSync(stamp,join(backup,'previous.json'))
  try{
    run(editor,[uproject,'-ExecutePythonScript='+join(here,'import_unreal.py'),'-unattended','-nop4','-nosplash','-stdout','-FullStdOutLogOutput'])
    assert.ok(existsSync(stamp)&&statSync(stamp).mtimeMs>=t-1000,'Unreal did not confirm import. Inspect Unreal/Saved/Logs.')
    assert.equal(JSON.parse(readFileSync(stamp)).map,'/Game/Compare/Dhaka')
    assert.ok(existsSync(join(generated,'Tea/Shaders/M_KeeperHidden.uasset')),'Missing shopkeeper mask')
  }catch(error){
    if(existsSync(generated))renameSync(generated,join(backup,'incomplete'))
    if(existsSync(stamp))renameSync(stamp,join(backup,'incomplete.json'))
    if(existsSync(join(backup,'previous')))renameSync(join(backup,'previous'),generated)
    if(existsSync(join(backup,'previous.json')))renameSync(join(backup,'previous.json'),stamp)
    throw error
  }
  writeFileSync(marker,fingerprint)
}
if(flags.has('--import-only'))process.exit(0)
// Keep repeated measurements independent of the compiler and cooker. Avoid
// reusing a package if the controller, input, map, assets or settings changed.
function packageKey(){
  const hash=createHash('sha256').update(fingerprint).update(engineVersion||'').update(readFileSync(uproject))
  for(const sub of ['Config','Content','Source']){
    const dir=join(project,sub)
    for(const name of readdirSync(dir,{recursive:true}).sort()){
      const path=join(dir,name)
      if(statSync(path).isFile())hash.update(sub+'/'+name).update(digest(path))
    }
  }
  return hash.digest('hex')
}
const testInEditor=flags.has('--editor')
const stampId=String(Date.now())
const output=join(out,reel?'reel':smoke?(testInEditor?'editor-smoke':'smoke'):testInEditor?'editor':'native',stampId)
let binary=editor,gameOutput=output,buildIdentity={}
if(!testInEditor){
  const packageStamp=join(out,'packaged.json')
  if(!retry)run('bash',[uat,'BuildCookRun','-project='+uproject,'-nop4','-unattended','-platform=Mac','-architecture=arm64','-clientconfig=Development','-map=/Game/Compare/Dhaka','-build','-cook','-stage','-pak'])
  // UAT's Mac archive can contain a bare binary. Verify the self-contained stage.
  const bundle=flags.has('--local-app')?resolve('release/DhakaCompare.app'):join(project,'Saved/StagedBuilds/Mac/DhakaCompare.app')
  const contents=join(bundle,'Contents'),data=join(contents,'UE/DhakaCompare')
  binary=join(contents,'MacOS/DhakaCompare')
  run('/usr/bin/codesign',['--verify',bundle])
  const paks=['DhakaCompare-Mac.pak','DhakaCompare-Mac.ucas','DhakaCompare-Mac.utoc','global.ucas','global.utoc']
  buildIdentity={executable:digest(binary),tbb:digest(join(data,'Binaries/Mac/libtbb.12.dylib')),
    packs:Object.fromEntries(paks.map(f=>[f,digest(join(data,'Content/Paks',f))]))}
  const state={source:packageKey(),...buildIdentity}
  if(retry)assert.deepEqual(JSON.parse(readFileSync(packageStamp,'utf8')),state,'Cached build is out of date. Rebuild without --rerun.')
  else writeFileSync(packageStamp,JSON.stringify(state)+'\n')
  // UE's Mac app sandbox can only create captures inside its own container.
  const id=tool('/usr/libexec/PlistBuddy',['-c','Print :CFBundleIdentifier',join(contents,'Info.plist')])
  assert.match(id,/^[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+$/)
  gameOutput=join(homedir(),'Library/Containers',id,'Data/Documents/Dhaka'+stampId)
  assert.ok(!existsSync(gameOutput),'Refusing to reuse previous captures')
}
mkdirSync(output,{recursive:true})
// Let the Mac launch path activate its visible window. GameUserSettings
// may have changed the cap after the initial SystemSettings load.
const parameters=['-windowed','-ResX=1600','-ResY=900','-ForceRes','-NoP4','-DhakaOutput='+gameOutput,'-stdout','-FullStdOutLogOutput',
  '-ExecCmds=t.MaxFPS 60,t.IdleWhenNotForeground 0,t.MaxFPS,r.VSync']
// Keep the mixer active for PCM checks but silence its output during automation.
if(smoke)parameters.push('-DhakaSmoke','-unattended','-muteaudio')
if(reel)parameters.push('-DhakaReplay','-unattended','-nosound','-FPS=30','-UseFixedTimeStep')
if(timed){
  if(!prepared&&(flags.has('--refresh')||!matchesBrowserRun(scene)))run(process.execPath,[join(here,'measure-static.mjs')])
  assert.ok(matchesBrowserRun(scene),'Chrome capture does not match native inputs')
  parameters.push('-DhakaBenchmark','-unattended','-nosound')
}
assert.deepEqual(inputs(),scene,'Scene changed during build')
const startedAt=new Date().toISOString()
run(binary,testInEditor?[uproject,'/Game/Compare/Dhaka','-game',...parameters]:parameters)
const stages=['street','door','inside','greeting','purchase','exit']
if(!testInEditor&&(timed||smoke)){
  const files=smoke?['smoke.json',...stages.map(k=>'smoke-'+k+'.png')]:['unreal.csv','street.png','pan.png','interior.png','counter.png']
  for(const name of files)copyFileSync(join(gameOutput,name),join(output,name))
}
const provenance={engineVersion,startedAt,finishedAt:new Date().toISOString(),
  target:testInEditor?'editor':'packaged',inputs:scene,importer:fingerprint,...buildIdentity}
if(reel){
  assert.ok(existsSync(join(gameOutput,'replay-complete.txt')),'Replay did not finish')
  run(process.execPath,[join(here,'reel.mjs'),gameOutput])
  writeFileSync(join(output,'run.json'),JSON.stringify({...provenance,
    video:digest(resolve('release/DHAKA-1212-Unreal-walkthrough.mp4'))},null,2)+'\n')
}
if(smoke){
  const result=JSON.parse(readFileSync(join(output,'smoke.json'),'utf8'))
  assert.equal(result.success,true,JSON.stringify(result))
  assert.equal(result.walletBefore-result.walletAfter,20)
  assert.equal(result.cups,1)
  assert.equal(result.speechComponents,2)
  assert.ok(result.checks.animation&&result.checks.poses&&result.poseChanges>6&&result.maxMotionCm>.05,'Missing shopkeeper animation')
  assert.ok(Object.keys(result.checks).length&&Object.values(result.checks).every(Boolean))
  for(const name of stages){
    const image=readFileSync(join(output,'smoke-'+name+'.png'))
    if(name==='greeting'||name==='purchase')assertKeeperImage(image)
    assert.ok(image.length>24&&image.toString('hex',0,8)==='89504e470d0a1a0a','Missing gameplay image at '+name)
  }
  assert.deepEqual(inputs(),scene,'Scene changed during smoke test')
  writeFileSync(join(output,'run.json'),JSON.stringify({...provenance,smokeJson:digest(join(output,'smoke.json')),
    smokeImages:Object.fromEntries(stages.map(k=>[k,digest(join(output,'smoke-'+k+'.png'))]))},null,2)+'\n')
  console.log('Interactive test passed at',output,result)
}
if(timed){
  const path=join(output,'unreal.csv')
  assert.ok(existsSync(path),'Runtime returned without frame timings')
  assert.deepEqual(inputs(),scene,'Scene changed while timing')
  assert.ok(matchesBrowserRun(scene),'Chrome capture changed while timing')
  writeFileSync(join(output,'run.json'),JSON.stringify({
    ...provenance,webCsv:digest(join(out,'static-web.csv')),
    nativeCsv:digest(path),nativeImages:Object.fromEntries(['street','pan','interior','counter'].map(name=>{
      const file=join(output,name+'.png')
      return [name,existsSync(file)?digest(file):null]
    }))
  },null,2)+'\n')
  console.log('Output',path)
  run(process.execPath,[join(here,'compare.mjs'),path])
}
