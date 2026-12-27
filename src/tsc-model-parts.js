// Fetches the finished auditorium and puts it together: one shell, one stage,
// one foyer, and a chair and a fan blade that are drawn many times.
// Only loaded when somebody comes near, see tsc-model.js.
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {DRACOLoader} from 'three/addons/loaders/DRACOLoader.js'
import wrapper from 'three/addons/libs/draco/gltf/draco_wasm_wrapper.js?url'
import decoder from 'three/addons/libs/draco/gltf/draco_decoder.wasm?url'
import {assetUrl} from './assets.js'
import {assembleHall} from './tsc-model-hall.js'

// Decoded beside the game. As a plain image it would be unpacked in the frame
// that first draws the hall, a tenth of a second for all four.
const picture=async(name,mips)=>{
  const bitmap=await new T.ImageBitmapLoader().setOptions({premultiplyAlpha:'none',colorSpaceConversion:'none'}).loadAsync(assetUrl('dhaka/du/'+name+'.webp'))
  const map=new T.Texture(bitmap);map.needsUpdate=true
  map.flipY=false;map.colorSpace=T.SRGBColorSpace
  map.generateMipmaps=mips;map.minFilter=mips?T.LinearMipmapLinearFilter:T.LinearFilter
  map.anisotropy=mips?8:1
  return map
}

export async function loadHall(quality){
  const low=quality==='Performance',side=low?512:1024
  const manager=new T.LoadingManager()
  manager.setURLModifier(url=>url==='draco_wasm_wrapper.js'?wrapper:url==='draco_decoder.wasm'?decoder:url)
  const draco=new DRACOLoader(manager).setWorkerLimit(2),maps=[]
  const keep=map=>(maps.push(map),map)
  try{
    const [{scene},atlas,day,house,stage]=await Promise.all([
      new GLTFLoader().setDRACOLoader(draco).loadAsync(assetUrl('dhaka/du/hall.glb')),
      picture('hall-'+(low?1024:2048),true).then(keep),
      ...['day','house','stage'].map(name=>picture('light-'+name+'-'+side,false).then(keep))
    ])
    return assembleHall(scene,{atlas,day,house,stage},quality)
  }catch(error){
    for(const map of maps){map.dispose();map.image.close?.()}
    throw error
  }finally{draco.dispose()}
}
