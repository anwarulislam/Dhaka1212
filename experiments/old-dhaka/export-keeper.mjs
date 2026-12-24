// Run from the project root after export-scene.mjs and prepare.mjs.
// Reuse the production shop, pose controller and PCM analyser in a blank page.
// No game loop, live audio, GPU or wall clock participates in the animation.
import {createServer} from 'vite'
import {chromium} from 'playwright-core'
import {readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {Matrix3,Vector3} from 'three'
import assert from 'node:assert/strict'

const data='experiments/old-dhaka/Unreal/Content/CompareData'
const out='tmp/compare12/keeper.bin'
const tea=await readFile('tmp/compare12/assets/tea.glb')
const pcm=await Promise.all(['hello','cup'].map(async name=>
  (await readFile(data+'/'+name+'.pcm')).toString('base64')))

async function capture(pcm){
  let seed=712
  Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const {createShopInterior}=await import('/src/shop-interior.js')
  const {expressionMeter}=await import('/src/viseme.js')
  const audio=pcm.map(raw=>{
    const bytes=Uint8Array.from(atob(raw),c=>c.charCodeAt(0))
    if(!bytes.length||bytes.length%2)throw Error('Invalid signed 16-bit PCM')
    const view=new DataView(bytes.buffer),sampleRate=24000
    const samples=Float32Array.from({length:bytes.length/2},(_,i)=>view.getInt16(i*2,true)/32768)
    return {sampleRate,duration:samples.length/sampleRate,getChannelData:()=>samples}
  })
  const fps=30,dt=1/fps,release=.4
  const counts=[4*fps,...audio.map(a=>1+Math.ceil((a.duration+release)*fps))]
  const smooth=t=>(t=Math.max(0,Math.min(1,t)),t*t*(3-2*t))
  let bytes,view,offset=0,rest
  const activity=[]
  const uint=value=>{view.setUint32(offset,value,true);offset+=4}
  const float=value=>{
    if(!Number.isFinite(value))throw Error('Non-finite keeper data')
    view.setFloat32(offset,value,true);offset+=4
  }
  function bind(mesh){
    const {geometry:g,material:m,skeleton}=mesh
    const {position,normal,color,skinWeight,skinIndex,surface}=g.attributes
    const {count:n}=position,bones=skeleton.bones.length
    if(!g.index||m.map||!m.vertexColors||m.side!==2||m.roughness!==.86||m.metalness!==0)
      throw Error('Keeper no longer matches the double-sided tea vertex material')
    bytes=new Uint8Array(32+n*60+g.index.count*4+counts.reduce((a,b)=>a+b)*bones*48)
    view=new DataView(bytes.buffer)
    ;[0x31414844,n,g.index.count,bones,fps,...counts].forEach(uint)
    // Match bake.mjs first-use indexing and linear vertex tint, including dye.
    const shader={uniforms:{},fragmentShader:'',vertexShader:''}
    m.onBeforeCompile(shader)
    const dye=shader.uniforms.outfitDye?.value
    const rgb=m.color.clone(),seen=new Int32Array(n).fill(-1)
    let next=0
    for(const i of g.index.array){
      if(seen[i]!==-1)continue
      seen[i]=next++
      for(const attr of [position,normal])for(let j=0;j<3;j++)float(attr.getComponent(i,j))
      rgb.fromBufferAttribute(color,i).multiply(m.color)
      if(dye&&dye.r+dye.g+dye.b>0&&surface?.getX(i)>=32){
        const value=rgb.r*.24+rgb.g*.61+rgb.b*.15
        rgb.copy(dye).multiplyScalar(value*1.19)
      }
      for(const c of rgb.toArray())float(Math.max(0,Math.min(1,c)))
      let sum=0
      for(let j=0;j<4;j++){
        const id=skinIndex.getComponent(i,j)
        if(id>=bones)throw Error('Unknown joint')
        view.setUint16(offset,id,true);offset+=2
      }
      for(let j=0;j<4;j++){
        const w=skinWeight.getComponent(i,j)
        if(w<0||w>1)throw Error('Invalid skin weight')
        sum+=w;float(w)
      }
      if(Math.abs(1-sum)>1e-6)throw Error('Unnormalized weights')
    }
    if(next!==n)throw Error('Unreferenced vertices in keeper')
    for(const i of g.index.array)uint(seen[i])
  }
  for(const [clip,count] of counts.entries()){
    const room=createShopInterior('tea')
    const actors=[]
    room.scene.traverseVisible(o=>{if(o.isSkinnedMesh)actors.push(o)})
    if(actors.length!==1)throw Error('Expected a single Haji Tea House keeper')
    const [mesh]=actors,{bones,boneInverses}=mesh.skeleton
    const bone=name=>bones.find(b=>b.name===name)
    const buffer=audio[clip-1],meter=expressionMeter()
    // Prime each clip to exactly the same relaxed pose as tea.glb.
    room.update(.5,{x:0,z:2.35})
    room.scene.updateMatrixWorld(true)
    if(!clip)bind(mesh)
    const frame=new Float64Array(12*bones.length)
    const mat=mesh.matrixWorld.clone()
    const tongue=bone('tongue').position.clone()
    const hands=['leftHand','rightHand'].map(name=>bone(name).quaternion.clone())
    const peaks={jawRadians:0,tongueMm:0,palmRadians:0}
    for(let f=0;f<count;f++){
      const time=f*dt
      if(f){
        // expressionMeter delegates to sampleMouth on the same decoded PCM.
        const shape=meter.sample(dt,buffer,time,0,buffer?.duration)
        const talking=!!buffer&&time<buffer.duration
        room.update(dt,{x:0,z:.5,talking,speech:shape.level,shape})
        mesh.parent.updateMatrixWorld(true)
      }
      let k=0
      for(let i=0;i<bones.length;i++){
        mat.copy(mesh.matrixWorld).multiply(mesh.bindMatrixInverse)
          .multiply(bones[i].matrixWorld).multiply(boneInverses[i]).multiply(mesh.bindMatrix)
        // Three stores columns. The consumer needs 3 affine rows in metres.
        for(let r=0;r<3;r++)for(let c=0;c<4;c++)frame[k++]=mat.elements[c*4+r]
      }
      if(!rest)rest=frame.slice()
      // No duplicate key at idle wrap. Ease both sides of the seam to rest.
      // Speech holds its original clock and gets a short return after the line.
      const weight=buffer?smooth(((count-1-f)*dt)/release):
        smooth(time/.24)*smooth((count-f)*dt/.6)
      for(let j=0;j<k;j++)float(rest[j]+(frame[j]-rest[j])*weight)
      if(buffer&&time<buffer.duration){
        peaks.jawRadians=Math.max(peaks.jawRadians,Math.abs(bone('jaw').rotation.x))
        peaks.tongueMm=Math.max(peaks.tongueMm,1000*bone('tongue').position.distanceTo(tongue))
        for(const [i,name] of ['leftHand','rightHand'].entries())
          peaks.palmRadians=Math.max(peaks.palmRadians,bone(name).quaternion.angleTo(hands[i]))
      }
    }
    if(buffer){
      if(peaks.jawRadians<.01||peaks.tongueMm<.1||peaks.palmRadians<.05)
        throw Error('Speech or serving motion is missing')
      activity.push(peaks)
    }
    room.dispose()
  }
  if(offset!==bytes.length)throw Error('Unexpected keeper buffer length')
  let raw=''
  for(let i=0;i<bytes.length;i+=32768)raw+=String.fromCharCode(...bytes.subarray(i,i+32768))
  return {binary:btoa(raw),activity}
}

// Verify the serialized bind mesh and first pose against every vertex and
// triangle of the static control. Refuse to replace an incompatible snapshot.
function validate(binary){
  const header=Array.from({length:8},(_,i)=>binary.readUInt32LE(4*i))
  const [magic,n,indices,bones,fps,idle,hello,cup]=header
  assert.equal(magic,0x31414844)
  const startIndices=32+60*n,startPose=startIndices+indices*4
  assert.equal(binary.length,startPose+(idle+hello+cup)*bones*48)
  const jsonSize=tea.readUInt32LE(12)
  const glb=JSON.parse(tea.subarray(20,20+jsonSize))
  const part=glb.meshes[0].primitives.find(p=>glb.materials[p.material].name==='DhakaTea_M_0021')
  const ref=id=>{
    const a=glb.accessors[id],v=glb.bufferViews[a.bufferView]
    const at=28+jsonSize+(v.byteOffset||0)+(a.byteOffset||0)
    assert(!v.byteStride&&!a.sparse)
    return tea.subarray(at,at+v.byteLength)
  }
  const pos=ref(part.attributes.POSITION),normal=ref(part.attributes.NORMAL),rgb=ref(part.attributes.COLOR_0)
  assert.equal(pos.length,n*12)
  assert(binary.subarray(startIndices,startPose).equals(ref(part.indices)),'Keeper triangles differ from tea.glb')
  const read=i=>binary.readFloatLE(i)
  const matrix=new Matrix3(),v=new Vector3(),expected=new Vector3(),w=new Float64Array(12)
  const vector=(bytes,i)=>expected.set(bytes.readFloatLE(i),bytes.readFloatLE(i+4),bytes.readFloatLE(i+8))
  let maxMetres=0,maxNormalError=0,fallbackNormals=0
  for(let p=startPose;p<binary.length;p+=48){
    const det=matrix.set(read(p),read(p+4),read(p+8),read(p+16),read(p+20),read(p+24),read(p+32),read(p+36),read(p+40)).determinant()
    assert(det>.15&&det<3,'Singular or invalid joint transform')
  }
  for(let i=0;i<n;i++){
    const a=32+i*60,j=12*i
    assert(rgb.subarray(j,j+12).equals(binary.subarray(a+24,a+36)),'Keeper colour mismatch')
    w.fill(0)
    for(let b=0;b<4;b++){
      const p=startPose+48*binary.readUInt16LE(a+36+2*b),weight=read(a+44+4*b)
      for(let k=0;k<12;k++)w[k]+=weight*read(p+k*4)
    }
    matrix.set(w[0],w[1],w[2],w[4],w[5],w[6],w[8],w[9],w[10])
    v.set(read(a),read(a+4),read(a+8)).applyMatrix3(matrix)
    v.x+=w[3];v.y+=w[7];v.z+=w[11]
    maxMetres=Math.max(maxMetres,v.distanceTo(vector(pos,j)))
    v.set(read(a+12),read(a+16),read(a+20))
    if(!v.lengthSq()){
      // bake.mjs uses world +Y on collapsed seams. Map this to bind space
      // so Unreal always receives a nonzero normal as the face moves.
      v.set(0,1,0).applyMatrix3(matrix.clone().invert()).normalize()
      for(let k=0;k<3;k++)binary.writeFloatLE(v.getComponent(k),a+12+k*4)
      fallbackNormals++
    }
    v.applyMatrix3(matrix).normalize()
    maxNormalError=Math.max(maxNormalError,v.distanceTo(vector(normal,j)))
  }
  assert(maxMetres<1e-6&&maxNormalError<1e-5,'Keeper rest pose no longer matches tea.glb')
  return {vertices:n,indices,bones,fps,frames:{idle,hello,cup},maxMetres,maxNormalError,fallbackNormals}
}

const server=await createServer({logLevel:'error',server:{host:'127.0.0.1',port:1496,strictPort:false,hmr:false,open:false}})
let browser
try{
  await server.listen()
  browser=await chromium.launch({channel:'chrome',args:['--mute-audio']})
  const page=await browser.newPage()
  await page.route('**/keeper.html',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><title>DHAKA 1212</title>'}))
  await page.goto(server.resolvedUrls.local[0]+'keeper.html')
  const {binary,activity}=await page.evaluate(capture,pcm)
  const bytes=Buffer.from(binary,'base64')
  const check=validate(bytes)
  await writeFile(out,bytes)
  console.log(out,{...check,activity,size:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')})
}finally{
  await browser?.close()
  await server.close()
}
