// Static geometry is rebased before packing. One identity node, one mesh,
// one primitive per material, with no dependency on glTF extensions.
const number=i=>String(i).padStart(4,'0')
const clamp=v=>Math.min(1,Math.max(0,v))
const pad4=n=>4*Math.ceil(n/4)
const srgb=v=>v<.0031308?12.92*v:1.055*Math.pow(v,1/2.4)-.055

async function encodeTexture(tex){
  const img=tex.image
  if(img instanceof HTMLImageElement&&img.src.endsWith('.jpg')&&tex.colorSpace==='srgb'){
    const response=await fetch(img.src)
    if(!response.ok)throw Error('Missing road texture')
    return {mimeType:'image/jpeg',data:new Uint8Array(await response.arrayBuffer())}
  }
  const canvas=document.createElement('canvas')
  canvas.width=img.width;canvas.height=img.height
  const ctx=canvas.getContext('2d')
  ctx.drawImage(img,0,0)
  if(tex.colorSpace!=='srgb'&&!tex.isNormal){
    const pixels=ctx.getImageData(0,0,img.width,img.height)
    // Roughness used as sidewalk albedo is sampled in linear space in game.
    const lut=Uint8ClampedArray.from({length:256},(_,i)=>srgb(i/255)*255)
    const d=pixels.data
    for(let i=0;i<d.length;i+=4){d[i]=lut[d[i]];d[i+1]=lut[d[i+1]];d[i+2]=lut[d[i+2]]}
    ctx.putImageData(pixels,0,0)
  }
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'))
  if(!blob)throw Error('Canvas encoding failed')
  return {mimeType:'image/png',data:new Uint8Array(await blob.arrayBuffer())}
}

export async function writeGLB(id,batches,append){
 const prefix=id==='tea'?'DhakaTea':'DhakaStreet'
 const primitives=[],materials=[],textures=[],images=[],samplers=[],accessors=[],bufferViews=[],parts=[]
 const json={asset:{version:'2.0',generator:'DHAKA 1212 matched scene',copyright:'Map data © OpenStreetMap contributors, ODbL 1.0; OpenFreeMap, OpenMapTiles. See public/dhaka/NOTICE.txt and public/licenses/credits.txt.'},
   scenes:[{name:prefix,nodes:[0]}],scene:0,nodes:[{name:prefix+'_Origin',mesh:0}],meshes:[{name:prefix+'_Mesh',primitives}],
   buffers:[],bufferViews,accessors,materials,textures,images,samplers}
 let size=0,vertices=0,triangles=0
 function view(bytes,target){
   const v=bufferViews.push({buffer:0,byteOffset:size,byteLength:bytes.byteLength,target})-1
   size+=pad4(bytes.byteLength)
   parts.push(bytes,new Uint8Array(pad4(bytes.byteLength)-bytes.byteLength))
   return v
 }
 function accessor(array,type,n,min,max){
   const indices=type==='SCALAR',count=array.length/n
   if(count%1||count===0)throw Error('Invalid attribute count')
   const arrayView=indices?Uint32Array.from(array):Float32Array.from(array)
   for(let i=0;i<arrayView.length;i++)if(!Number.isFinite(arrayView[i]))throw Error('Non-finite '+type+' value')
   return accessors.push({bufferView:view(arrayView,indices?34963:34962),componentType:indices?5125:5126,count,type,min,max})-1
 }
 const textureIds=new Map()
 async function texture(tex,isNormal=false){
   if(textureIds.has(tex))return textureIds.get(tex)
   const name=prefix+'_T_'+number(textures.length)
   const wrap=k=>k===1000?10497:k===1002?33648:33071
   const {mimeType,data}=await encodeTexture(isNormal?{image:tex.image,isNormal}:tex)
   const bufferView=view(data)
   const source=images.push({name,mimeType,bufferView})-1
   const sampler=samplers.push({magFilter:9729,minFilter:9987,wrapS:wrap(tex.wrapS),wrapT:wrap(tex.wrapT)})-1
   const index=textures.push({name,sampler,source})-1
   textureIds.set(tex,index)
   return index
 }
 for(const batch of batches){
   if(!batch.index.length)continue
   const {options:o,position,normal,uv,color,index}=batch
   const mat={name:prefix+'_M_'+number(materials.length),
     pbrMetallicRoughness:{baseColorFactor:[1,1,1,o.alpha],metallicFactor:clamp(o.metal),roughnessFactor:clamp(o.rough)},
     doubleSided:o.double,alphaMode:o.alpha<1?'BLEND':o.cut?'MASK':'OPAQUE'}
   if(o.cut)mat.alphaCutoff=o.cut
   if(o.tex)mat.pbrMetallicRoughness.baseColorTexture={index:await texture(o.tex)}
   if(o.normalMap)mat.normalTexture={index:await texture(o.normalMap,true),scale:o.normalScale}
   if(o.emissive){
     mat.emissiveFactor=o.emissive
     if(o.tex)mat.emissiveTexture=mat.pbrMetallicRoughness.baseColorTexture
   }
   const min=[Infinity,Infinity,Infinity],max=min.map(()=>-Infinity)
   for(let i=0;i<position.length;i++){
     const k=i%3,t=Math.fround(position[i])
     min[k]=Math.min(min[k],t);max[k]=Math.max(max[k],t)
   }
   const primitive={
     attributes:{POSITION:accessor(position,'VEC3',3,min,max),NORMAL:accessor(normal,'VEC3',3),TEXCOORD_0:accessor(uv,'VEC2',2),COLOR_0:accessor(color,'VEC3',3)},
     indices:accessor(index,'SCALAR',1),material:materials.push(mat)-1,mode:4}
   if(position.length!==normal.length||position.length!==color.length||position.length*2!==uv.length*3||index.length%3)throw Error('Invalid primitive')
   primitives.push(primitive)
   vertices+=position.length/3
   triangles+=index.length/3
   position.length=normal.length=uv.length=color.length=index.length=0
 }
 json.buffers.push({byteLength:size})
 const bytes=new TextEncoder().encode(JSON.stringify(json))
 const jsonSize=pad4(bytes.length)
 const length=28+jsonSize+size
 const jsonChunk=new Uint8Array(jsonSize).fill(32)
 jsonChunk.set(bytes)
 const glb=new Blob([new Uint32Array([0x46546c67,2,length,jsonSize,0x4e4f534a]),jsonChunk,new Uint32Array([size,0x004e4942]),...parts])
 if(glb.size!==length)throw Error('Unexpected GLB byte length')
 const chunk=1536*1024
 for(let i=0;i<length;i+=chunk){
   const reader=new FileReader()
   const encoded=await new Promise((resolve,reject)=>{
     reader.onload=()=>resolve(reader.result.split(',')[1]);reader.onerror=()=>reject(reader.error)
     reader.readAsDataURL(glb.slice(i,i+chunk))
   })
   await append(id,encoded)
 }
 return {vertices,triangles,materials:materials.length,textures:textures.length,bytes:length}
}
