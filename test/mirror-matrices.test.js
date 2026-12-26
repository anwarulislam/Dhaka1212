import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {roads} from '../src/world.js'

test('the road mirror reuses the matrices of the view around it and always gives the switch back',()=>{
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(),[diff,norm,rough]=[0,0,0].map(()=>new T.Texture())
  const tick=roads(scene,diff,norm,rough),{road}=tick
  cam.position.set(0,2,0);cam.updateMatrixWorld()
  const mover=new T.Object3D();scene.add(mover)
  let passes=0,fail=false
  const update=scene.updateMatrixWorld
  scene.updateMatrixWorld=function(...a){passes++;return update.apply(this,a)}
  const renderer={xr:{enabled:false},shadowMap:{autoUpdate:true},state:{buffers:{depth:{setMask(){},getReversed:()=>false}},viewport(){}},autoClear:true,
    getRenderTarget:()=>null,setRenderTarget(){},clear(){},
    render(s){if(fail)throw Error('lost');if(s.matrixWorldAutoUpdate)s.updateMatrixWorld();assert.equal(mover.matrixWorld.elements[12],3)}}
  const view=()=>{scene.updateMatrixWorld();road.onBeforeRender(renderer,scene,cam)}
  mover.position.x=3
  tick(0,0,'High');view()
  assert.equal(passes,1);assert.equal(scene.matrixWorldAutoUpdate,true)
  fail=true;tick(1,0,'High');assert.throws(view,/lost/)
  assert.equal(scene.matrixWorldAutoUpdate,true)
})
