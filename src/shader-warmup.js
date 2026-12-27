import * as T from 'three'
import {heroMaterial} from './vehicle-detail.js'
import {vehicleMaterial} from './vehicles.js'
import {cabinGlass} from './vehicle-finish.js'

// Tiny meshes that need the same shaders as traffic which is not in the first
// view of a street: the glass of a car, a painted bus, a detailed bike and its
// rider, a rickshaw, a parked row. They are never drawn or uploaded.
// [mesh, whether it is for the shadows]
function standIns(){
  const points=n=>new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(new Float32Array(9),n))
  const flat=points(3),bent=points(3),tucked=points(3),pedalled=points(3),map=new T.Texture()
  for(const geo of [flat,bent,tucked,pedalled]){
    geo.setAttribute('normal',geo.attributes.position);geo.setAttribute('color',geo.attributes.position)
    geo.setAttribute('uv',new T.BufferAttribute(new Float32Array(6),2))
  }
  // The rider's tuck and planted foot, and the pedals of a rickshaw, as in
  // vehicles.js.
  tucked.morphAttributes.position=[flat.attributes.position]
  pedalled.morphAttributes.position=[flat.attributes.position,flat.attributes.position]
  bent.morphAttributes.position=bent.morphAttributes.normal=[flat.attributes.position,flat.attributes.position]
  const paint=vehicleMaterial(),finish=heroMaterial(paint,0xc92327)
  const row=material=>new T.InstancedMesh(flat,material,1)
  const lit=new T.MeshStandardMaterial(),tinted=row(lit)
  tinted.setColorAt(0,new T.Color())
  const livery=new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0xffffff,side:T.FrontSide})
  // Shadows of single-sided things are drawn from the back.
  return [
    [new T.Mesh(flat,cabinGlass(paint))],
    [new T.Mesh(flat,livery)],
    [new T.Mesh(flat,new T.MeshDepthMaterial({side:T.BackSide})),true],
    [new T.Mesh(bent,finish)],
    [new T.Mesh(bent,new T.MeshDepthMaterial({map,side:T.DoubleSide})),true],
    [new T.Mesh(tucked,new T.MeshDepthMaterial({map,side:T.DoubleSide})),true],
    [new T.Mesh(pedalled,finish)],
    // Name boards of a site, and the shadow of whatever a crowd carries.
    [new T.Mesh(flat,new T.MeshLambertMaterial({map}))],
    [row(new T.MeshDepthMaterial({side:T.DoubleSide})),true],
    [row(finish)],
    [tinted]
  ]
}

// three.js links a shader when something is first drawn with it, and the game
// stands still meanwhile. Ask for it earlier instead and let the driver link
// in the background: one mesh per frame, once the street is on the screen.
export function createShaderWarmup(renderer,scene,cam,offscreen,first=standIns){
  // Without this extension asking early would only move the wait.
  const parallel=renderer.extensions.has('KHR_parallel_shader_compile')
  const pass=new T.WebGLRenderTarget(1,1),wanted=[],linking=[],maps=[],paths=new Set(),shown=new Set()
  const unsent=map=>map.version>0&&map.image&&!map.isRenderTargetTexture&&renderer.properties.get(map).__version!==map.version
  // 2048 pixels square stop the game for 40 ms on a fast computer. In strips it
  // is a few ms in each of some frames. True when all of it is there.
  const strip=256,part=new T.Box2(),at=new T.Vector2()
  // The same as copyTextureToTexture for a plain picture. That one asks for five
  // settings each time, and each question waits until the card has drawn all
  // that it was given: 14 ms in a full street.
  function sendRows(map,image,from,to){
    const gl=renderer.getContext(),{state}=renderer,texture=renderer.properties.get(map).__webglTexture
    if(!state?.bindTexture||!gl.pixelStorei||!texture||map.format!==T.RGBAFormat||map.type!==T.UnsignedByteType)return false
    state.activeTexture(gl.TEXTURE0);state.bindTexture(gl.TEXTURE_2D,texture)
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,map.flipY);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,map.premultiplyAlpha);gl.pixelStorei(gl.UNPACK_ALIGNMENT,map.unpackAlignment)
    gl.pixelStorei(gl.UNPACK_ROW_LENGTH,image.width);gl.pixelStorei(gl.UNPACK_SKIP_ROWS,from)
    gl.texSubImage2D(gl.TEXTURE_2D,0,0,from,image.width,to-from,gl.RGBA,gl.UNSIGNED_BYTE,image)
    gl.pixelStorei(gl.UNPACK_ROW_LENGTH,0);gl.pixelStorei(gl.UNPACK_SKIP_ROWS,0)
    if(map.generateMipmaps)gl.generateMipmap(gl.TEXTURE_2D)
    state.unbindTexture()
    return true
  }
  function send(job,all){
    const {map}=job,image=map.image,most=renderer.capabilities?.maxTextureSize||0
    // Thrown away in the meantime, or finished in a hurry.
    if(!image?.width||job.next&&(unsent(map)||job.next>=image.height))return true
    if(!job.next){
      if(!unsent(map))return true
      if(!renderer.copyTextureToTexture||!globalThis.ImageBitmap||!(image instanceof ImageBitmap)||image.height<=strip||Math.max(image.width,image.height)>most){renderer.initTexture(map);return true}
      // Only the room for it.
      map.source.dataReady=false;renderer.initTexture(map);map.source.dataReady=true;job.next=0
      // The renderer must not know this one, or it would copy from the card.
      job.from=new T.Texture(image)
    }
    const start=performance.now(),mips=map.generateMipmaps
    do{
      const from=job.next,to=Math.min(image.height,from+strip)
      map.generateMipmaps=mips&&to===image.height
      if(!sendRows(map,image,from,to)){part.min.set(0,from);part.max.set(image.width,to);renderer.copyTextureToTexture(job.from,map,part,at.set(0,from))}
      job.next=to
    }while(job.next<image.height&&(all||performance.now()-start<1.5))
    map.generateMipmaps=mips
    return job.next>=image.height
  }
  let meshes
  function link(mesh,shadow){
    const {fog}=scene,known=new Set(renderer.info.programs),target=renderer.getRenderTarget()
    try{
      // The shadow pass knows no fog. The output of a shader depends on
      // whether it draws to a buffer or straight to the canvas.
      if(shadow)scene.fog=null
      renderer.setRenderTarget(shadow||offscreen()?pass:null)
      renderer.compile(mesh,cam,scene)
    }finally{scene.fog=fog;renderer.setRenderTarget(target)}
    return renderer.info.programs.filter(p=>!known.has(p))
  }
  const finish=group=>{if(group&&!--group.left)group.done()}
  // Meshes alike in these ways share a shader.
  const kind=mesh=>[offscreen(),...[mesh.material].flat().map(m=>m.uuid),!!mesh.isInstancedMesh,!!mesh.instanceColor,!!mesh.isSkinnedMesh,...Object.keys(mesh.geometry.attributes),
    ...Object.keys(mesh.geometry.morphAttributes)].join()
  return {
    get pending(){return maps.length+wanted.length+linking.length},
    // Call after each frame. Rooms have lights of their own, so the traffic
    // waits until the view is of a street.
    frame(street=true){
      if(renderer.getContext().isContextLost())return
      // A big picture takes as long to send as a whole frame. One at a time.
      if(maps.length){if(send(maps[0]))finish(maps.shift().group);return}
      if(!parallel)return
      const path=offscreen()
      if(street&&!paths.has(path)){
        paths.add(path)
        for(const [mesh,shadow] of meshes??=first())wanted.push({mesh,shadow})
      }
      const i=linking.findIndex(l=>l.program.isReady())
      if(i>=0){
        // Leave the program alone until its first draw, which reads the
        // locations and reports link errors as ever. Reading them here made
        // each later frame 0.3 ms slower in Chrome, with the same draw calls.
        finish(linking.splice(i,1)[0].group)
      }
      if(!wanted.length)return
      const {mesh,shadow,group}=wanted.shift()
      for(const program of link(mesh,shadow)){
        if(group)group.left++
        linking.push({program,group})
      }
      finish(group)
    },
    // Resolves once a model can be shown without waiting for its shaders and
    // pictures, and in any case after `limit` ms: a slow driver must not hold a
    // place back. Pictures that a shader reads by itself are in userData.maps.
    ready(root,limit=700){
      return new Promise(done=>{
        const kinds=new Map(),pictures=new Set(root.userData?.maps)
        root.traverse(mesh=>{
          if(!mesh.isMesh)return
          if(parallel&&!shown.has(kind(mesh)))kinds.set(kind(mesh),{mesh})
          // A shadow with a shader of its own, set up as three.js will do it.
          const shade=mesh.castShadow&&mesh.customDepthMaterial
          if(parallel&&shade){
            const {side,shadowSide,map=null}=[mesh.material].flat()[0]
            shade.side=shadowSide??[T.BackSide,T.FrontSide,T.DoubleSide][side];shade.map=map
            const stand=mesh.isInstancedMesh?new T.InstancedMesh(mesh.geometry,shade,1):new T.Mesh(mesh.geometry,shade),key='shadow '+kind(stand)
            if(!shown.has(key))kinds.set(key,{mesh:stand,shadow:true})
          }
          for(const m of [mesh.material].flat())for(const v of Object.values(m||{}))if(v?.isTexture)pictures.add(v)
        })
        const news=[...pictures].filter(unsent)
        // On a second visit everything is there already.
        if(!kinds.size&&!news.length)return done()
        const timer=setTimeout(()=>{
          // Half a picture must not be seen.
          for(const job of maps)if(job.group===group&&job.next)send(job,true)
          done()
        },limit),group={left:kinds.size+news.length,done(){
          clearTimeout(timer)
          for(const k of kinds.keys())shown.add(k)
          done()
        }}
        for(const map of news)maps.push({map,group})
        for(const one of kinds.values())wanted.push({...one,group})
      })
    }
  }
}
