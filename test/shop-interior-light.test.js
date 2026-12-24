import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {roomVolume,surfaceGrain,finishSurface,shadowKey} from '../src/shop-interior-light.js'
import {roomKit} from '../src/shop-interior-kit.js'

test('room occlusion uses room axes, clips bounds and excludes thin trim',()=>{
  const field=roomVolume(),matrix=new T.Matrix4()
  const {data,width,height,depth}=field.map.image
  const occupancy=(x,y,z)=>{
    const uvw=new T.Vector3(x,y,z).multiply(field.scale).add(field.offset)
    const ix=Math.floor(uvw.x*width),iy=Math.floor(uvw.y*height),iz=Math.floor(uvw.z*depth)
    return data[ix+width*(iy+height*iz)]
  }
  field.block(matrix.makeScale(.7,.5,.012).setPosition(0,1,0))
  field.block(matrix.makeScale(1,.5,2).setPosition(-200,1,0))
  assert.ok(!data.some(Boolean))
  field.block(matrix.makeScale(1,.5,2).setPosition(2,.9,-1))
  assert.equal(occupancy(2,.9,-1),255)
  assert.equal(occupancy(2,.9,-1.78),255)
  assert.equal(occupancy(2.78,.9,-1),0)
  assert.equal(occupancy(2,1.5,-1),0)
  field.block(matrix.makeScale(1,.5,2).setPosition(4.7,1,0))
  assert.equal(occupancy(4.65,1,0),255)
  assert.equal(occupancy(-4.65,1,0),0)
  field.map.dispose()
})

test('market and fitting shaders use distinct caches and private light maps',()=>{
  const field=roomVolume(true)
  const grain=surfaceGrain(),second=surfaceGrain()
  assert.deepEqual(grain.image.data,second.image.data)
  const prepare=style=>{
    const mat=finishSurface(new T.MeshStandardMaterial(),field,grain,style,true)
    const {vertexShader,fragmentShader}=T.ShaderLib.standard
    const shader={uniforms:{},vertexShader,fragmentShader}
    mat.onBeforeCompile(shader)
    assert.equal(shader.uniforms.roomField.value,field.map)
    assert.equal(shader.uniforms.roomGrain.value,grain)
    assert.match(shader.vertexShader,/vRoomP=/)
    assert.match(shader.fragmentShader,/float nearBlock=/)
    assert.equal(shader.fragmentShader.includes('vec2 reflected='),style==='floor')
    mat.dispose()
    return mat.customProgramCacheKey()
  }
  assert.notEqual(prepare('floor'),prepare('plain'))
  field.map.dispose();grain.dispose();second.dispose()
})

test('duplicate arcade artwork batches and a room releases its own shadow and material maps',()=>{
  const scene=new T.Scene(),light=new T.DirectionalLight(),renderer={shadowMap:{needsUpdate:false}}
  const previous=globalThis.document
  const canvas={getContext:()=>({createRadialGradient:()=>({addColorStop(){}}),fillRect(){}})}
  globalThis.document={createElement:()=>canvas}
  let k
  try{k=roomKit(scene,true)}
  finally{if(previous)globalThis.document=previous;else delete globalThis.document}
  shadowKey(k,scene,light,true)
  const sign=k.own(new T.Texture())
  k.panel(1,1,1,1,1,sign)
  k.panel(3,2,1,2,2,sign,Math.PI)
  k.finish()
  const prints=scene.children.filter(o=>o.material?.map===sign)
  assert.equal(prints.length,1)
  assert.equal(prints[0].geometry.index.count,12)
  scene.onBeforeRender(renderer)
  assert.ok(light.shadow.needsUpdate&&renderer.shadowMap.needsUpdate)
  let freed=0
  const shader={uniforms:{},vertexShader:'',fragmentShader:''}
  prints[0].material.onBeforeCompile(shader)
  light.shadow.map=new T.WebGLRenderTarget(2,2)
  for(const item of [light.shadow.map,shader.uniforms.roomField.value,shader.uniforms.roomGrain.value,sign,prints[0].geometry]){
    item.addEventListener('dispose',()=>freed++)
  }
  k.dispose();k.dispose()
  assert.equal(freed,5)
})
