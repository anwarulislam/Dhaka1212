// One Mac entry point. No global Xcode settings changed and no assets
// published. A native result only counts if the packaged runtime wrote it.
import {spawnSync} from 'node:child_process'
import {existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync} from 'node:fs'
import {resolve,join} from 'node:path'
import {createHash} from 'node:crypto'
import {homedir} from 'node:os'
import assert from 'node:assert/strict'
import {inputs,matchesBrowserRun,digest} from './snapshot.mjs'

const here=import.meta.dirname, root=resolve(here,'../..')
process.chdir(root)
const project=join(here,'Unreal'),uproject=join(project,'DhakaCompare.uproject')
const out=resolve('tmp/compare12'),assets=join(out,'assets')
const flags=new Set(process.argv.slice(2))
const prepared=flags.has('--prepared')
const valid=['--check','--prepared','--prepare-only','--export','--import','--editor','--play','--refresh']
for(const flag of flags)assert.ok(valid.includes(flag),'Unknown flag '+flag)
assert.ok(!prepared||!(flags.has('--export')||flags.has('--refresh')),'Refresh requires the original game repository')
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
  const missing=[]
  if(!firstLaunch)missing.push('Full Xcode with first launch complete')
  if(xcode&&(Number(xcode.match(/Xcode (\d+)/)?.[1])<26||/^Xcode 26\.4(\s|$)/.test(xcode)))missing.push('An Xcode version compatible with Unreal (26.4 excluded)')
  if(!metal)missing.push('Metal Toolchain in Xcode Settings > Components')
  if(!ready)missing.push('Unreal Engine 5.9 via Epic Games Launcher (or set UE_ROOT to the version directory)')
  const check={xcode:xcode||null,firstLaunch,metal:!!metal,unrealEditor:ready,missing}
  writeFileSync(join(out,'preflight.json'),JSON.stringify(check,null,2)+'\n')
  console.log(check)
  return {editor,uat,build,missing}
}
const {editor,uat,build,missing}=inspect()
if(flags.has('--check'))process.exit(missing.length?2:0)
if(prepared){
  for(const file of ['street.glb','tea.glb','metadata.json'])assert.ok(existsSync(join(assets,file)),'Missing scene file '+file)
  for(const file of ['walk.bin','start.txt','route.json','hello.pcm','cup.pcm']){
    const p=join(project,'Content/CompareData',file)
    assert.ok(existsSync(p)&&statSync(p).size>0,'Missing prepared file '+file)
  }
}else if(flags.has('--export')||!['street.glb','tea.glb','metadata.json'].every(p=>existsSync(join(assets,p)))){
  run(process.execPath,[join(here,'export-scene.mjs')])
}
run('python3',['-B',join(here,'import_unreal.py'),'--check'])
if(!prepared)run(process.execPath,[join(here,'prepare.mjs')])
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
run('bash',[build,'DhakaCompareEditor','Mac','Development','-Project='+uproject,'-WaitMutex','-architecture=arm64'])
if(flags.has('--import')||!existsSync(stamp)||!existsSync(marker)||readFileSync(marker,'utf8')!==fingerprint||!existsSync(join(project,'Content/Compare/Dhaka.umap'))){
  const t=Date.now()
  run(editor,[uproject,'-ExecutePythonScript='+join(here,'import_unreal.py'),'-unattended','-nop4','-nosplash','-stdout','-FullStdOutLogOutput'])
  assert.ok(existsSync(stamp)&&statSync(stamp).mtimeMs>=t-1000,'Unreal did not confirm import. Inspect Unreal/Saved/Logs.')
  assert.equal(JSON.parse(readFileSync(stamp)).map,'/Game/Compare/Dhaka')
  writeFileSync(marker,fingerprint)
}
const testInEditor=flags.has('--editor')
let binary=editor
if(!testInEditor){
  const archive=join(out,'archive')
  run('bash',[uat,'BuildCookRun','-project='+uproject,'-nop4','-unattended','-platform=Mac','-architecture=arm64','-clientconfig=Development','-map=/Game/Compare/Dhaka','-build','-cook','-stage','-pak','-archive','-archivedirectory='+archive])
  const files=readdirSync(archive,{recursive:true})
  const file=files.find(p=>p.endsWith('DhakaCompare.app/Contents/MacOS/DhakaCompare'))
  assert.ok(file,'Missing archived Mac executable')
  binary=join(archive,file)
}
const output=join(out,testInEditor?'editor':'native',String(Date.now()))
mkdirSync(output,{recursive:true})
const parameters=['-windowed','-ResX=1600','-ResY=900','-ForceRes','-NoSplash','-NoP4','-DhakaOutput='+output]
if(!flags.has('--play')){
  if(!prepared&&(flags.has('--refresh')||!matchesBrowserRun(scene)))run(process.execPath,[join(here,'measure-static.mjs')])
  assert.ok(matchesBrowserRun(scene),'Chrome capture does not match native inputs')
  parameters.push('-DhakaBenchmark','-unattended','-nosound')
}
assert.deepEqual(inputs(),scene,'Scene changed during build')
run(binary,testInEditor?[uproject,'/Game/Compare/Dhaka','-game',...parameters]:parameters)
if(!flags.has('--play')){
  const path=join(output,'unreal.csv')
  assert.ok(existsSync(path),'Runtime returned without frame timings')
  assert.deepEqual(inputs(),scene,'Scene changed while timing')
  assert.ok(matchesBrowserRun(scene),'Chrome capture changed while timing')
  writeFileSync(join(output,'run.json'),JSON.stringify({
    target:testInEditor?'editor':'packaged',inputs:scene,importer:fingerprint,webCsv:digest(join(out,'static-web.csv')),
    nativeCsv:digest(path),nativeImages:Object.fromEntries(['street','pan','interior','counter'].map(name=>{
      const file=join(output,name+'.png')
      return [name,existsSync(file)?digest(file):null]
    }))
  },null,2)+'\n')
  console.log('Output',path)
  run(process.execPath,[join(here,'compare.mjs'),path])
}
