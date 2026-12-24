// After export-scene.mjs and prepare.mjs, run from the repo root in a
// foreground desktop session. Uses the exported meshes and UE camera track.
// No movement, traffic simulation, voices or HUD in either timed static run.
import {createServer} from 'vite'
import {chromium} from 'playwright-core'
import {readFile,writeFile,stat} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {inputs,digest} from './snapshot.mjs'

const dir='tmp/compare12'
const route='experiments/old-dhaka/Unreal/Content/CompareData/route.json'
const json=async path=>JSON.parse(await readFile(path,'utf8'))
const {phases}=await json(route)
const metadata=await json(dir+'/assets/metadata.json')
const viewport={width:1600,height:900}
assert.deepEqual(phases.map(p=>p.name),['street','pan','interior','counter'])
for(const {seconds,poses} of phases){
  assert.ok(seconds>0&&poses.length)
  for(const pose of poses)assert.ok(pose.length===7&&pose.every(Number.isFinite))
}
const files=['street','tea'].map(id=>dir+'/assets/'+id+'.glb')
const stamps=async()=>Promise.all(files.map(async file=>(await stat(file)).mtimeMs))
const before=await stamps()
const scene=inputs()
const server=await createServer({logLevel:'error',server:{host:'127.0.0.1',port:1494,hmr:false,open:false}})
let browser
try{
  await server.listen()
  browser=await chromium.launch({channel:'chrome',headless:false,args:['--enable-gpu','--mute-audio',
    '--window-size=1600,1020',...(process.platform==='darwin'?['--use-angle=metal']:[])]})
  const page=await browser.newPage({viewport,deviceScaleFactor:1})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.route('**/static-test.html',r=>r.fulfill({contentType:'text/html',
    body:'<!doctype html><title>Old Dhaka · Static renderer test</title><body style="margin:0;background:#0c191c;overflow:hidden"></body>'}))
  await page.goto(server.resolvedUrls.local[0]+'static-test.html')
  const report=await page.evaluate(async ({metadata,files,viewport})=>{
    const {T,GLTFLoader,prepareMeshes}=await import('/experiments/old-dhaka/export/preview.mjs')
    const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})
    renderer.setSize(viewport.width,viewport.height)
    renderer.shadowMap.enabled=true
    renderer.shadowMap.type=T.PCFShadowMap
    renderer.toneMapping=T.ACESFilmicToneMapping
    renderer.toneMappingExposure=1.12
    const canvas=renderer.domElement
    document.body.append(canvas)
    const gl=renderer.getContext(),debug=gl.getExtension('WEBGL_debug_renderer_info')
    const report={gpu:debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):'unavailable',
      size:[gl.drawingBufferWidth,gl.drawingBufferHeight],counts:{},phases:[]}
    const camera=new T.PerspectiveCamera(57,canvas.width/canvas.height,.1,490)
    const loader=new GLTFLoader(),scenes=[]
    for(const [i,id] of ['street','tea'].entries()){
      const model=await loader.loadAsync('/'+files[i])
      const scene=new T.Scene()
      scene.add(model.scene)
      report.counts[id]=prepareMeshes(scene)
      if(id==='street'){
        scene.background=new T.Color(0xc6e2f6)
        scene.add(new T.HemisphereLight(0xe1edff,0xd8c0b6,1.1))
        // Match -54 pitch / 32 yaw in the UE scene. UE axes = (-z,x,y).
        const a=T.MathUtils.degToRad(54),b=T.MathUtils.degToRad(32)
        const sun=new T.DirectionalLight(new T.Color(1,.92,.83),4.5)
        sun.position.set(-Math.cos(a)*Math.sin(b),Math.sin(a),Math.cos(a)*Math.cos(b)).multiplyScalar(80)
        sun.castShadow=true
        Object.assign(sun.shadow.camera,{left:-25,right:25,top:25,bottom:-25,near:1,far:180})
        sun.shadow.camera.updateProjectionMatrix()
        sun.shadow.mapSize.set(2048,2048)
        sun.shadow.normalBias=.018
        sun.shadow.bias=-.0004
        scene.add(sun)
      }else{
        scene.background=new T.Color(0x211d17)
        scene.add(new T.HemisphereLight(0xfff2de,0xc78c69,.67))
        // Match lamp positions and radius. Brightness and tonemapping are
        // approximate because the two renderers use different exposure models.
        for(let j=-1;j<=1;j++){
          const lamp=new T.PointLight(new T.Color(1,.78,.57),6,6.8,2)
          lamp.position.set(.25*j,2.61,-.3-j*1.82)
          lamp.castShadow=j===0
          lamp.shadow.mapSize.set(512,512)
          lamp.shadow.normalBias=.01
          lamp.shadow.bias=-.0005
          scene.add(lamp)
        }
      }
      scenes.push(scene)
    }
    const forward=new T.Vector3(),mix=new T.Vector3()
    const raf=()=>new Promise(resolve=>requestAnimationFrame(resolve))
    window.measure=async({name,seconds,poses},indoor)=>{
      const scene=scenes[+indoor],view=indoor?metadata.tea.camera:metadata.street.camera
      camera.near=view.near
      camera.far=view.far
      const samples=[]
      const period=1000/60
      let start=await raf(),last,deadline=start,image
      for(;;){
        const now=await raf()
        if(document.hidden||gl.isContextLost())throw Error('Benchmark interrupted')
        // Preserve display sync. Cap high-refresh displays to 60 submissions/s.
        if(now+2<deadline)continue
        deadline+=period*Math.max(1,Math.floor((now+2-deadline)/period)+1)
        const age=(now-start)/1000,elapsed=age-3
        const k=T.MathUtils.clamp(elapsed/seconds,0,1)*(poses.length-1)
        const i=Math.floor(k),a=poses[i],b=poses[Math.min(poses.length-1,i+1)],t=k-i
        camera.position.fromArray(a).lerp(mix.fromArray(b),t)
        forward.fromArray(a,3).lerp(mix.fromArray(b,3),t).normalize()
        camera.lookAt(forward.add(camera.position))
        camera.fov=T.MathUtils.lerp(a[6],b[6],t)
        camera.updateProjectionMatrix()
        renderer.render(scene,camera)
        if(!image&&age>1.5&&age<2.5)image=canvas.toDataURL('image/jpeg',.94).split(',')[1]
        if(elapsed<0)continue
        if(last!==undefined)samples.push(now-last)
        last=now
        if(elapsed>=seconds)break
      }
      return {name,samples,image,drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles}
    }
    return report
  },{metadata,files,viewport})
  assert.deepEqual(report.size,[viewport.width,viewport.height])
  for(const id of ['street','tea'])for(const k of ['vertices','triangles','materials'])
    assert.equal(report.counts[id][k],metadata[id].counts[k])
  console.log(report.gpu,report.size,report.counts)
  const rows=['phase,ms,width,height']
  await page.bringToFront()
  for(const [i,phase] of phases.entries()){
    const {name,samples,image,drawCalls,triangles}=await page.evaluate(([phase,indoor])=>window.measure(phase,indoor),[phase,i>=2])
    assert.ok(image&&samples.length&&samples.every(t=>t>0))
    rows.push(...samples.map(ms=>[name,ms.toFixed(6),...report.size].join(',')))
    await writeFile(dir+'/static-web-'+name+'.jpg',Buffer.from(image,'base64'))
    const fps=1000*samples.length/samples.reduce((a,b)=>a+b,0)
    samples.sort((a,b)=>a-b)
    const q=p=>+samples[Math.ceil(p*samples.length)-1].toFixed(2)
    const result={name,frames:samples.length,fps:+fps.toFixed(2),p50:q(.5),p95:q(.95),drawCalls,triangles}
    report.phases.push(result)
    console.log(result)
  }
  assert.deepEqual(errors,[])
  assert.deepEqual(await stamps(),before,'Input assets changed while measuring. Run again.')
  assert.deepEqual((await json(route)).phases,phases,'Camera route changed while measuring. Run again.')
  report.chrome=browser.version()
  assert.deepEqual(inputs(),scene,'Scene inputs changed during capture')
  report.inputs=scene
  await writeFile(dir+'/static-web.csv',rows.join('\n')+'\n')
  report.csv=digest(dir+'/static-web.csv')
  report.images=Object.fromEntries(phases.map(p=>[p.name,digest(dir+'/static-web-'+p.name+'.jpg')]))
  await writeFile(dir+'/static-web.json',JSON.stringify(report,null,2)+'\n')
}finally{
  await browser?.close()
  await server.close()
}
