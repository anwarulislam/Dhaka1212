export function inspect({scene,origin,T,g,camera}){
 const meshes=[],mat=new Map()
 const v=new T.Vector3()
 scene.updateMatrixWorld(true)
 scene.traverseVisible(o=>{
   if(!o.isMesh)return
   const geo=o.geometry,m=Array.isArray(o.material)?o.material:[o.material]
   if(!geo?.attributes.position?.count)return
   for(const mt of m)if(!mat.has(mt.id)){
     const t=mt.map
     mat.set(mt.id,{id:mt.id,name:mt.name,type:mt.type,alpha:mt.alphaTest,transparent:mt.transparent,opacity:mt.opacity,map:t&&[t.id,t.image?.width,t.image?.height,t.image?.src?.split('/').pop(),t.repeat.x,t.repeat.y,t.colorSpace],color:mt.color?.getHexString(),emissive:mt.emissive?.getHexString(),normal:mt.normalMap?.id,side:mt.side})
   }
   let a=o
   while(a.parent!==scene)a=a.parent
   const r=v.setFromMatrixPosition(o.matrixWorld).sub(origin).toArray().map(n=>+n.toFixed(1))
   meshes.push([o.type,o.name,m.map(i=>i.id),geo.index?.count||geo.attributes.position.count,o.count??1,r,a.id,Object.keys(a.userData).slice(0,3).join(',')])
 })
 return {count:[meshes.length,mat.size],p:g.pos.toArray(),origin:origin.toArray(),camera:camera.position.clone().sub(origin).toArray(),materials:[...mat.values()],meshes}
}

import {writeGLB} from './glb.mjs'
const actorRadius=35
const clamp=v=>Math.min(1,Math.max(0,v))
function surface(m){
 const glow=m.isMeshBasicMaterial&&!m.transparent
 const emissive=m.emissive?.clone().multiplyScalar(m.emissiveIntensity||1)
 return {tex:m.map,normalMap:m.normalMap,normalScale:m.normalScale?.x,
   cut:m.alphaTest||0,alpha:m.transparent?clamp(m.opacity):1,
   double:m.side===2,rough:m.roughness??.83,metal:m.metalness??0,
   emissive:glow?[.21,.21,.21]:emissive?.getHex()?emissive.toArray().map(clamp):undefined}
}
function metadata({camera,scene,origin,T,g,id}){
 camera.updateMatrixWorld()
 const position=o=>o.getWorldPosition(new T.Vector3()).sub(origin)
 const result={origin:origin.toArray(),camera:{position:position(camera).toArray(),forward:camera.getWorldDirection(new T.Vector3()).toArray(),up:camera.up.clone().applyQuaternion(camera.quaternion).toArray(),quaternion:camera.quaternion.toArray(),fovY:camera.fov,fovX:360/Math.PI*Math.atan(Math.tan(camera.fov*Math.PI/360)*camera.aspect),aspect:camera.aspect,near:camera.near,far:camera.far},
    lights:[],environment:{exposure:g.capture.renderer.toneMappingExposure,weather:g.settings.weather,
      background:scene.background?.isColor?scene.background.toArray():null,envIntensity:scene.environmentIntensity,
      fog:scene.fog&&{color:scene.fog.color.toArray(),density:scene.fog.density,near:scene.fog.near,far:scene.fog.far}}}
 scene.traverseVisible(o=>{
   if(!o.isLight||o.intensity<=0)return
   result.lights.push({type:o.type,color:o.color.toArray(),intensity:o.intensity,position:o.isHemisphereLight?o.position.toArray():position(o).toArray(),
    direction:o.target?position(o.target).sub(position(o)).normalize().toArray():undefined,
    groundColor:o.groundColor?.toArray(),decay:o.decay,distance:o.distance})
 })
 if(id==='street'){
   result.player={position:g.pos.clone().sub(origin).toArray(),yaw:g.yaw}
   const cars=[...g.traffic.parked,...g.traffic.drivers,...g.traffic.cops]
   result.vehicles=cars.filter(c=>c.rig.visible&&c.obj.visible&&c.pos.distanceTo(origin)<=actorRadius)
    .map(c=>({type:c.type,position:position(c.rig).toArray(),yaw:c.yaw,w:c.w,l:c.l}))
   result.shoppers=g.traffic.walkers.filter(o=>o.visible&&o.position.distanceTo(origin)<=actorRadius)
    .map(o=>({name:o.userData.local?.name,position:position(o).toArray(),yaw:o.rotation.y}))
   result.cells={min:[9,64],max:[11,66],size:80}
 }else{
   result.player={position:[0,0,2.35],yaw:0}
   result.keeper={position:[0,.04,-2.545]}
 }
 return result
}

// Clip only shared surface buffers (roads, ground, markings) to the nine
// captured street cells. Complete parcels retain overhanging balconies.
function surfaceClip(batch,bounds){
 const {position:p,uv,normal,color,index}=batch
 const vertex=i=>[...p.slice(3*i,3*i+3),...normal.slice(3*i,3*i+3),...uv.slice(2*i,2*i+2),...color.slice(3*i,3*i+3)]
 const target={position:[],normal:[],uv:[],color:[],index:[]}
 const emit=v=>{
   target.position.push(...v.slice(0,3))
   const a=Math.hypot(...v.slice(3,6))||1
   target.normal.push(v[3]/a,v[4]/a,v[5]/a)
   target.uv.push(v[6],v[7]);target.color.push(...v.slice(8))
 }
 for(let i=0;i<index.length;i+=3){
   let poly=index.slice(i,i+3).map(vertex)
   for(const [axis,pivot,sign] of bounds){
     const shape=[]
     for(let j=0;j<poly.length;j++){
       const a=poly[j],b=poly[(j+1)%poly.length],u=(a[axis]-pivot)*sign,v=(b[axis]-pivot)*sign
       if(u>=0)shape.push(a)
       if(u*v<0)shape.push(a.map((c,k)=>c+(b[k]-c)*u/(u-v)))
     }
     poly=shape
     if(poly.length<3)break
   }
   if(poly.length<3)continue
   const offset=target.position.length/3
   poly.forEach(emit)
   for(let k=2;k<poly.length;k++)target.index.push(offset,offset+k-1,offset+k)
 }
 Object.assign(batch,target)
}

function geometry(view){
 const {scene,origin,T,g,id}=view
 const street=id==='street'
 const groups=new Map(),carriers=new Set([...g.traffic.parked,...g.traffic.drivers,...g.traffic.cops].map(c=>c.rig))
 const bounds=[[0,9*80-origin.x,1],[0,12*80-origin.x,-1],[2,64*80-origin.z,1],[2,67*80-origin.z,-1]]
 const v=new T.Vector3(),n=new T.Vector3(),s=new T.Vector2(),c=new T.Color()
 const ix=new T.Matrix4(),world=new T.Matrix4(),normalMatrix=new T.Matrix3(),blend=new T.Vector3(),temp=new T.Vector3()
 const instance=new T.Color()
 scene.traverseVisible(o=>{
   if(!o.isMesh||!o.geometry.attributes.position||!o.layers.test(view.camera.layers))return
   const geo=o.geometry
   if(Array.isArray(o.material))throw Error('Unsplit geometry '+o.name)
   const m=o.material
   if(!m.visible||m.isShaderMaterial||m.opacity<=.005||m.blending===T.AdditiveBlending||geo.type==='RingGeometry')return
   let root=o
   while(root.parent!==scene)root=root.parent
   const person=!!root.userData.eyeHeight,vehicle=carriers.has(root)
   const chunk=/^Dhaka (-?\d+) \/ (-?\d+)/.exec(o.name)
   const raw=street&&root===o&&!chunk&&!o.isInstancedMesh
   if(street){
     if(chunk&&(+chunk[1]<9||+chunk[1]>11||+chunk[2]<64||+chunk[2]>66))return
     if(root!==o&&root.position.distanceTo(origin)>(person||vehicle?actorRadius:50))return
   }else if(root===o&&m.transparent&&o.geometry.type==='PlaneGeometry'&&!o.isInstancedMesh)return
   const {position,uv,color,normal,skinIndex,skinWeight}=geo.attributes
   // Fold object colours into the vertex channel to merge equivalent materials.
   function group(opts){
     const key=JSON.stringify([raw,opts.tex?.id,opts.normalMap?.id,opts.alpha,opts.cut,opts.double,opts.rough,opts.metal,opts.emissive])
     if(!groups.has(key))groups.set(key,{options:opts,raw,position:[],normal:[],color:[],uv:[],index:[]})
     return groups.get(key)
   }
   const opts=surface(m)
   // Automotive paint is a shader uniform. The white atlas swatch numbered
   // 21 is the only swatch tinted with it. Carry the authored finish lookup
   // into material scalars for importers without packed-texture support.
   const finish=m.roughnessMap?.isDataTexture&&m.roughnessMap===m.metalnessMap?m.metalnessMap.image:null
   const vehicleFinish=finish?.width===4&&finish.height===10
   const slot=i=>Math.floor(uv.getX(i)*4)+Math.floor((1-uv.getY(i))*10)*4
   const swatches=new Map()
   const batchFor=i=>{
     if(!vehicleFinish)return group(opts)
     const k=slot(i)
     if(!swatches.has(k)){
       const base=((9-Math.floor(k/4))*4+k%4)*4
       swatches.set(k,group({...opts,rough:finish.data[base+1]/255,metal:finish.data[base+2]/255}))
     }
     return swatches.get(k)
   }
   const shader={uniforms:{},fragmentShader:'',vertexShader:''}
   if(m.name==='Automotive finishes'||o.isSkinnedMesh)m.onBeforeCompile(shader)
   const lacquer=shader.uniforms.lacquer?.value
   const dye=shader.uniforms.outfitDye?.value
   const baseBatch=vehicleFinish?null:group(opts)
   let batch=baseBatch
   const poses=o.isSkinnedMesh?o.skeleton.bones.map((bone,i)=>new T.Matrix3().getNormalMatrix(
     new T.Matrix4().copy(o.bindMatrixInverse).multiply(bone.matrixWorld).multiply(o.skeleton.boneInverses[i]).multiply(o.bindMatrix)
   )):null
   const texture=m.map
   texture?.updateMatrix()
   for(let j=0;j<(o.isInstancedMesh?o.count:1);j++){
     world.copy(o.matrixWorld)
     instance.setRGB(1,1,1)
     if(o.isInstancedMesh){
       o.getMatrixAt(j,ix);world.multiply(ix)
       if(o.instanceColor)o.getColorAt(j,instance)
       if(street&&v.setFromMatrixPosition(world).distanceTo(origin)>90)continue
     }
     const flip=(world.determinant()<0)!==(m.side===T.BackSide)
     normalMatrix.getNormalMatrix(world)
     const seen=new Int32Array(position.count).fill(-1),channels=[]
     let offU=0,offV=0
     function emit(i){
       if(seen[i]!==-1&&(!vehicleFinish||channels[i]===batch))return seen[i]
       if(vehicleFinish)channels[i]=batch
       o.getVertexPosition(i,v)
       v.applyMatrix4(world).sub(origin)
       if(normal)n.fromBufferAttribute(normal,i)
       else n.set(0,1,0)
       if(poses){
         blend.set(0,0,0)
         for(let j=0;j<4;j++){
           const weight=skinWeight.getComponent(i,j)
           if(weight>0)blend.addScaledVector(temp.copy(n).applyMatrix3(poses[skinIndex.getComponent(i,j)]),weight)
         }
         n.copy(blend)
       }
       n.applyNormalMatrix(normalMatrix)
       if(!(n.lengthSq()>.9))n.set(0,1,0)
       if(m.side===T.BackSide)n.negate()
       if(uv)s.fromBufferAttribute(uv,i)
       else s.set(0,0)
       if(texture){
         s.applyMatrix3(texture.matrix)
         if(texture.flipY)s.y=1-s.y
         if(raw&&i===0){
           if(texture.wrapS===T.RepeatWrapping)offU=Math.floor(s.x)
           if(texture.wrapT===T.RepeatWrapping)offV=Math.floor(s.y)
         }
       }
       c.copy(m.color).multiply(instance)
       if(color&&m.vertexColors)c.multiply(tempColor.fromBufferAttribute(color,i))
       if(lacquer&&slot(i)===21)c.multiply(lacquer)
       if(dye&&(dye.r+dye.g+dye.b)>0&&geo.attributes.surface?.getX(i)>=32){
         const value=c.r*.24+c.g*.61+c.b*.15
         c.copy(dye).multiplyScalar(value*1.19)
       }
       const target=batch.position.length/3
       batch.position.push(v.x,v.y,v.z)
       batch.normal.push(n.x,n.y,n.z)
       batch.uv.push(s.x-offU,s.y-offV)
       batch.color.push(clamp(c.r),clamp(c.g),clamp(c.b))
       return seen[i]=target
     }
     const tempColor=new T.Color()
     const idx=geo.index,start=geo.drawRange.start,last=Math.min(start+geo.drawRange.count,idx?.count??position.count)
     for(let k=start;k+2<last;k+=3){
       if(vehicleFinish)batch=batchFor(idx?idx.getX(k):k)
       const a=emit(idx?idx.getX(k):k),b=emit(idx?idx.getX(k+1):k+1),d=emit(idx?idx.getX(k+2):k+2)
       if(a!==b&&b!==d&&a!==d)batch.index.push(a,flip?d:b,flip?b:d)
     }
   }
 })
 for(const batch of groups.values())if(batch.raw)surfaceClip(batch,bounds)
 return [...groups.values()]
}

export async function bake(view,append){
 view.scene.updateMatrixWorld(true)
 const result=metadata(view)
 const batches=geometry(view)
 result.counts=await writeGLB(view.id,batches,append)
 return result
}
