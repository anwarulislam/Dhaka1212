import {pedestrianSpace} from './pedestrian-space.js'
import * as T from 'three'
import {CityBlock as Block,districtAtlas,streetMaterial} from './city-build-textures.js'
import {makeAtlas} from './arch-atlas.js'
import {design,shell,trim} from './city-build-facades.js'
import {cityBackdrop,loadFootprints} from './city-build-footprints.js'
import {frontages,CELL,random} from './city-build-plots.js'
import {shopSites} from './shop-stock.js'
export {loadFootprints}

// Cache the atlas between entries to free roam. Tiles carry only geometry,
// so leaving a street releases its buffers without touching shared textures.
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

function blockDistance(x,z,ix,iz){
  const dx=Math.max(0,Math.abs(x-(ix+.5)*CELL)-CELL*.5)
  const dz=Math.max(0,Math.abs(z-(iz+.5)*CELL)-CELL*.5)
  return Math.sqrt(dx*dx+dz*dz)
}
export function createBuildings(scene,city){
  painted??=districtAtlas(makeAtlas(random(27512719)))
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
  function bake(ix,iz){
    const lots=frontages(city,ix,iz).filter(lot=>!city.reserved?.(lot.x-lot.fx*lot.d/2,lot.z-lot.fz*lot.d/2,Math.max(lot.d,lot.w)*.55)||
      stores.get(Math.round(lot.x))?.some(({wall})=>Math.abs(wall.x-lot.x)<.1&&Math.abs(wall.z-lot.z)<.1)).map(design)
    const b=new Block(tiles)
    const rings=[]
    cityBackdrop(b,city,ix,iz,rings)
    for(const lot of lots){
      // Playable stores are centred on their host parcel. Split the existing
      // shop bays around that entrance before baking signs, stalls and lights.
      if(stores.get(Math.round(lot.x))?.some(({wall})=>Math.abs(wall.x-lot.x)<.1&&Math.abs(wall.z-lot.z)<.1)){
        lot.storeWidth=4.9
        if(!lot.upscale)for(const bay of lot.shops){
          bay.sw=(lot.w-lot.storeWidth)/2
          bay.x=Math.sign(bay.x)*(lot.storeWidth+bay.sw)/2
        }
      }
      shell(b,lot)
      if(lot.storeWidth&&!lot.upscale)b.box(0,0,-.11,lot.storeWidth,4.36,.32,lot.trim,'plaster')
    }
    const name='Dhaka '+ix+' / '+iz
    const mesh=geometry(scene,b,material,name,false)
    return {name,lots,mesh,ix,iz,release:footpaths.register(lots,rings)}
  }
  function* detail(tile){
    const b=new Block(tiles),f=new Block(tiles)
    for(const a of tile.lots){
      trim(b,f,a)
      yield
    }
    tile.trim=geometry(scene,b,material,tile.name+' balconies and storefronts',true)
    tile.goods=geometry(scene,f,material,tile.name+' shop goods',false)
    if(tile.goods)tile.goods.layers.set(1)
    if(tile.trim)tile.trim.layers.set(1)
    tile.ready=true
  }
  function discard(tile){
    tile.release()
    dispose(tile.mesh);dispose(tile.trim);dispose(tile.goods)
  }
  let lastX,lastZ,quality,queue=[]
  function update(dt,time,blackout,pos){
    material.userData.lighting(blackout,city.wallWetness)
    shopLights.adjust(blackout)
    if(!pos)return
    const {x,z}=pos
    const delta=lastX==null?Infinity:Math.hypot(x-lastX,z-lastZ)
    const jump=delta>78
    const low=city.buildingQuality==='Performance',ultra=city.buildingQuality==='Ultra'
    const radius=low?167:ultra?288:237,trim=low?45:ultra?91:70,goods=low?33:ultra?61:48
    if(delta>7.5||quality!==city.buildingQuality){
      quality=city.buildingQuality
      lastX=x;lastZ=z
      queue=[]
      for(const [key,tile] of active){
        const d=blockDistance(x,z,tile.ix,tile.iz)
        if(d>radius+28){
          discard(tile);active.delete(key)
          continue
        }
        if(tile.mesh){tile.mesh.visible=d<=radius;tile.mesh.castShadow=d<trim}
        if(tile.trim)tile.trim.visible=d<=trim
        if(tile.goods)tile.goods.visible=d<=goods
        // Abandon a partially prepared detail pass when turning away.
        if(tile.pending&&d>trim+8)tile.pending=null
        if(tile.ready&&d>trim+40){
          dispose(tile.trim);dispose(tile.goods)
          tile.trim=null;tile.goods=null;tile.ready=false
        }
      }
      const u=Math.floor(x/CELL),v=Math.floor(z/CELL)
      const sweep=Math.ceil(radius/CELL)
      for(let ix=u-sweep;ix<=u+sweep;ix++)for(let iz=v-sweep;iz<=v+sweep;iz++){
        const d=blockDistance(x,z,ix,iz)
        if(d>radius)continue
        const key=iz*10000+ix
        const current=active.get(key)
        if(!current||(!current.ready&&d<=trim+8))queue.push({ix,iz,key,d})
      }
      queue.sort((a,b)=>b.d-a.d)
    }
    if(!queue.length){if(delta>7.5)shopLights.paint(active,x,z);return}
    // Finish the immediate skyline first on teleport. Spread distant cells
    // across subsequent frames, prioritizing streets nearest the player.
    const deadline=performance.now()+1.1
    do{
      const {ix,iz,key,d}=queue.at(-1)
      let tile=active.get(key)
      if(!tile){
        tile=bake(ix,iz)
        active.set(key,tile)
        if(tile.mesh)tile.mesh.castShadow=d<trim
      }
      if(d<=trim+8&&!tile.ready){
        // Keep the shell visible while authoring the close-up mesh, then
        // install the entire block at once. Finishing nearby lots takes
        // priority over beginning the next distant tile.
        tile.pending??=detail(tile)
        if(!tile.pending.next().done)continue
        tile.pending=null
        if(tile.trim)tile.trim.visible=d<=trim
        if(tile.goods)tile.goods.visible=d<=goods
      }
      queue.pop()
    }while(queue.length&&((jump&&queue.at(-1).d<130)||queue.at(-1).d<48||performance.now()<deadline))
    if(delta>7.5||!queue.length)shopLights.paint(active,x,z)
    shopLights.adjust(blackout)
  }
  update.dispose=()=>{
    for(const tile of active.values())discard(tile)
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
      if(a.special||a.home||(a.x-x)**2+(a.z-z)**2>88**2)continue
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
