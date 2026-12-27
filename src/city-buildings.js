import {pedestrianSpace} from './pedestrian-space.js'
import * as T from 'three'
import {CityBlock as Block,districtAtlas,streetMaterial} from './city-build-textures.js'
import {design,shell,trim} from './city-build-facades.js'
import {identify,loadStreetNames,makeStreetSigns} from './street-signs.js'
import {backdropSteps,loadFootprints as loadOutlines} from './city-build-footprints.js'
import {frontages} from './city-build-plots.js'
import {visibility,blockDistance,blockPlan,travelLead} from './city-build-stream.js'
import {shopSites} from './shop-stock.js'
export function loadFootprints(){
  return Promise.all([loadOutlines(),loadStreetNames()])
}

// Cache the wall atlas between entries. Only nearby blocks own sign textures.
let painted
function geometry(scene,b,material,name,shadow){
  if(!b.pos.length)return null
  const mesh=b.add(scene,material,name,shadow)
  return mesh
}

function dispose(mesh){
  if(!mesh)return
  mesh.removeFromParent()
  mesh.geometry.dispose()
}

export function createBuildings(scene,city){
  painted??=districtAtlas()
  const {map,tiles}=painted
  const stores=new Map()
  for(const site of shopSites(city)){
    const key=Math.round(site.wall.x)
    for(let i=key-1;i<=key+1;i++){
      if(!stores.has(i))stores.set(i,[])
      stores.get(i).push(site)
    }
  }
  const material=streetMaterial(scene,map)
  const footpaths=city.footpaths=pedestrianSpace(city)
  const active=new Map(),shopLights=doorstepLights(scene)
  function* bake(ix,iz){
    const lots=frontages(city,ix,iz).map(lot=>city.setBack?.(lot)??lot).filter(lot=>!city.reserved?.(lot.x-lot.fx*lot.d/2,lot.z-lot.fz*lot.d/2,Math.max(lot.d,lot.w)*.55)||
      stores.get(Math.round(lot.x))?.some(({wall})=>Math.abs(wall.x-lot.x)<.1&&Math.abs(wall.z-lot.z)<.1)).map(design)
    const b=new Block(tiles)
    const rings=[]
    yield
    yield* backdropSteps(b,city,ix,iz,rings)
    let count=0
    for(const lot of lots){
      if(++count%3===0)yield
      // Playable stores are centred on their host parcel. Split the existing
      // shop bays around that entrance before baking signs, stalls and lights.
      const site=stores.get(Math.round(lot.x))?.find(({wall})=>Math.abs(wall.x-lot.x)<.1&&Math.abs(wall.z-lot.z)<.1)
      if(site){
        site.wear=lot.wear
        lot.storeWidth=4.9
        if(!lot.upscale)for(const bay of lot.shops){
          bay.sw=(lot.w-lot.storeWidth)/2
          bay.x=Math.sign(bay.x)*(lot.storeWidth+bay.sw)/2
        }
      }
      identify(lot,city.district(lot))
      shell(b,lot)
      lot.shellBoards=lot.boards.length
      if(lot.storeWidth&&!lot.upscale)b.box(0,0,-.11,lot.storeWidth,4.36,.32,lot.trim,'plaster')
    }
    yield
    const name='Dhaka '+ix+' / '+iz
    const mesh=geometry(scene,b,material,name,false)
    return {name,lots,mesh,ix,iz,release:footpaths.register(lots,rings)}
  }
  function* detail(tile){
    const b=new Block(tiles),f=new Block(tiles)
    for(const a of tile.lots){
      // A restarted detail pass replaces its own upper-floor signs.
      a.boards.length=a.shellBoards
      trim(b,f,a)
      yield
    }
    // Typed-array conversion plus bounding spheres can dominate a dense
    // market tile. Stage off-scene so each mesh has its own time slice and
    // neither gets GPU allocations if this work is cancelled mid-pass.
    const staging=new T.Group()
    const balconies=geometry(staging,b,material,tile.name+' balconies and storefronts',true)
    if(balconies&&f.pos.length)yield
    const goods=geometry(staging,f,material,tile.name+' shop goods',false)
    const signs=yield* makeStreetSigns(tile.lots,city.buildingQuality)
    for(const mesh of [balconies,goods,signs]){
      if(!mesh)continue
      mesh.layers.set(1)
      scene.add(mesh)
    }
    tile.signs=signs
    tile.trim=balconies
    tile.goods=goods
    tile.ready=true
  }
  function clearDetail(tile){
    dispose(tile.trim);dispose(tile.goods)
    if(tile.signs){
      dispose(tile.signs)
      tile.signs.material.map.dispose()
      tile.signs.material.dispose()
    }
    tile.trim=tile.goods=tile.signs=null
    tile.ready=false
  }
  function discard(tile){
    tile.release()
    dispose(tile.mesh);clearDetail(tile)
  }
  function showDetail(tile,d,trim,goods){
    if(tile.trim)tile.trim.visible=d<=trim
    if(tile.signs)tile.signs.visible=d<=trim
    if(tile.goods)tile.goods.visible=d<=goods
  }
  const building=new Map()
  let lastX,lastZ,quality,queue=[],elapsed=0,settling=0
  function update(dt,time,blackout,pos){
    material.userData.lighting(blackout,city.wallWetness)
    shopLights.adjust(blackout)
    if(!pos)return
    const light=(blackout?.04:.5)+.5*Math.min(1,scene.fog?.color.r??1)
    for(const tile of active.values())if(tile.signs)tile.signs.material.color.setScalar(light)
    const {x,z}=pos
    elapsed+=dt
    const delta=lastX==null?Infinity:Math.hypot(x-lastX,z-lastZ)
    if(delta<=7.5&&quality===city.buildingQuality&&!queue.length)return
    const {radius,trim,goods}=visibility(city.buildingQuality)
    // Tall buildings beyond the shop detail ring still cast across a junction.
    const shadowReach=city.buildingQuality==='Performance'?trim:trim+53
    let relight=false
    if(delta>7.5||quality!==city.buildingQuality){
      const lead=travelLead(x,z,lastX,lastZ,elapsed)
      if(delta>78)settling=16
      quality=city.buildingQuality
      lastX=x;lastZ=z;elapsed=0
      relight=true
      for(const [key,tile] of active){
        const d=blockDistance(x,z,tile.ix,tile.iz)
        if(d>radius+28){
          discard(tile);active.delete(key)
          continue
        }
        if(tile.mesh){tile.mesh.visible=d<=radius;tile.mesh.castShadow=d<shadowReach}
        showDetail(tile,d,trim,goods)
        if(tile.pending&&d>trim+8&&blockDistance(lead.x,lead.z,tile.ix,tile.iz)>trim)tile.pending=null
        if(tile.ready&&d>trim+40)clearDetail(tile)
      }
      queue=blockPlan(active,x,z,quality,lead)
      // Partial geometry has no GPU resources or footpath entries. Retain
      // useful generators across replans, abandon them on a district jump.
      for(const key of building.keys())if(!queue.some(task=>task.key===key))building.delete(key)
    }
    // Do not force an entire 130 m ring of balconies, inventory and distant
    // blocks into a single teleport frame. Briefly boost the rebuild budget,
    // then resume incremental updates even when the camera is stationary.
    const budget=settling>0?(dt>.034?1.7:3.2):1.1
    if(settling>0)settling--
    if(queue.length){
      const deadline=performance.now()+budget
      do{
        const {ix,iz,key,d,detail:decorating}=queue.at(-1)
        const tile=active.get(key)
        if(!decorating){
          let work=building.get(key)
          if(!work){work=bake(ix,iz);building.set(key,work)}
          const result=work.next()
          if(!result.done)continue
          building.delete(key)
          const ready=result.value
          active.set(key,ready)
          if(ready.mesh)ready.mesh.castShadow=d<shadowReach
          if(d<88)relight=true
        }else{
          tile.pending??=detail(tile)
          if(!tile.pending.next().done)continue
          tile.pending=null
          showDetail(tile,d,trim,goods)
        }
        queue.pop()
      }while(queue.length&&(queue.at(-1).immediate||performance.now()<deadline))
    }
    if(relight){
      shopLights.paint(active,x,z)
      shopLights.adjust(blackout)
    }
  }
  update.dispose=()=>{
    for(const tile of active.values())discard(tile)
    building.clear();queue.length=0
    active.clear();material.dispose();shopLights.dispose()
  }
  return update
}

// Interior light falls onto the footpath. Use one instanced batch of quads
// for all open bays within sight instead of allocating a light per shop.
function doorstepLights(scene){
  const material=new T.ShaderMaterial({
    uniforms:{strength:{value:0}},transparent:true,depthWrite:false,
    blending:T.AdditiveBlending,vertexColors:false,
    vertexShader:`
      varying vec3 tint;
      varying vec2 footprint;
      void main(){
        vec4 v=modelViewMatrix*instanceMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*v;
        tint=instanceColor*(1.-smoothstep(30.,78.,-v.z));
        footprint=vec2(uv.x*2.-1.,uv.y);
      }`,
    fragmentShader:`
      uniform float strength;
      varying vec3 tint;
      varying vec2 footprint;
      void main(){
        float distance=length(footprint);
        float falloff=1.-smoothstep(.0,1.,distance);
        gl_FragColor=vec4(tint,strength*falloff);
      }`
  })
  const pads=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),material,360)
  pads.name='Light outside the shops';pads.count=0;pads.frustumCulled=false
  scene.add(pads)
  const object=new T.Object3D(),color=new T.Color()
  function paint(active,x,z){
    pads.count=0
    for(const tile of active.values())for(const a of tile.lots){
      if(a.civic||a.special||a.home||(a.x-x)**2+(a.z-z)**2>88**2)continue
      const {fx,fz}=a
      for(const shop of a.shops){
        if(shop.shut||pads.count===360)continue
        const distance=1.57
        object.position.set(a.x+shop.x*fz+distance*fx,.145,a.z-shop.x*fx+distance*fz)
        object.rotation.y=Math.atan2(fx,fz)
        object.scale.set(shop.sw*1.27,1,distance*2)
        object.updateMatrix()
        pads.setMatrixAt(pads.count,object.matrix)
        color.set(a.glass?0x9acfed:shop.merchandise%3===0?0xffac54:0xffd799)
        pads.setColorAt(pads.count++,color)
      }
    }
    if(pads.instanceColor)pads.instanceColor.needsUpdate=true
    pads.instanceMatrix.needsUpdate=true
  }
  return {
    paint,
    adjust(blackout){
      pads.visible=!blackout&&pads.count>0
      material.uniforms.strength.value=.052+.31*(1.-Math.min(1,scene.fog?.color.r??1))
    },
    dispose(){dispose(pads);pads.dispose();material.dispose()}
  }
}
