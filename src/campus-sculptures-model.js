// Fetches one of the three sculptures and gives it its surface. Only loaded
// when somebody comes near, see campus-sculptures.js.
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {DRACOLoader} from 'three/addons/loaders/DRACOLoader.js'
import wrapper from 'three/addons/libs/draco/gltf/draco_wasm_wrapper.js?url'
import decoder from 'three/addons/libs/draco/gltf/draco_decoder.wasm?url'
import {assetUrl} from './assets.js'
import {sculptures} from './campus-sculptures.js'
import {assembleSculpture} from './campus-sculptures-stone.js'

export async function loadSculpture(name){
  const manager=new T.LoadingManager()
  manager.setURLModifier(url=>url==='draco_wasm_wrapper.js'?wrapper:url==='draco_decoder.wasm'?decoder:url)
  const draco=new DRACOLoader(manager).setWorkerLimit(1)
  try{
    const {scene}=await new GLTFLoader().setDRACOLoader(draco).loadAsync(assetUrl(sculptures[name].file))
    return assembleSculpture(name,scene)
  }finally{draco.dispose()}
}
