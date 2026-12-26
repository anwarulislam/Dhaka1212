import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {desktopRenderer,displayQuality,graphicsOptions,selectQuality,renderProfile} from '../src/render-profile.js'
import {frameSun,lampSlots} from '../src/render-contacts.js'
import {networkSurface} from '../src/city-road-surface.js'
import {roadFittings} from '../src/city-road-fittings.js'
import {Batch} from '../src/streetlife-geometry.js'

test('Ultra+ is an Electron-only superset of Ultra and resets cleanly on exit',()=>{
  const ua='Mozilla/5.0 Chrome/156 Electron/45.8.2'
  assert.equal(desktopRenderer('https:',ua),false)
  assert.equal(desktopRenderer('dhaka:',ua),true)
  assert.equal(desktopRenderer('dhaka:','Chrome/156'),false)
  const a={}
  selectQuality(a,'Ultra+',true)
  assert.equal(a.quality,'Ultra')
  assert.equal(displayQuality(a),'Ultra+')
  assert.equal(renderProfile(a).shadows,4096)
  assert.ok(renderProfile(a).details>95)
  assert.equal(graphicsOptions(false).includes('Ultra+'),false)
  selectQuality(a,displayQuality(a),false)
  assert.equal(displayQuality(a),'Ultra')
  assert.equal(renderProfile(a).shadows,2048)
  selectQuality(a,'Performance',true)
  assert.equal(renderProfile(a).contact,0)
  selectQuality(a,'invalid',true)
  assert.equal(displayQuality(a),'High')
})

test('sun projection locks the target to texels and frees the previous shadow map exactly once',()=>{
  const sun=new T.DirectionalLight(),axis=new T.Vector3(.36,.74,-.4).normalize()
  const origin=new T.Vector3(658.08,.093,-14410.94)
  sun.shadow.camera.left=-42;sun.shadow.camera.right=42
  let calls=0
  sun.shadow.map={dispose(){calls++}}
  frameSun(sun,axis,origin,4096)
  assert.equal(calls,1)
  assert.equal(sun.shadow.map,null)
  sun.shadow.map={dispose(){calls++}}
  frameSun(sun,axis,origin,4096)
  assert.equal(calls,1)
  const right=new T.Vector3(axis.z,0,-axis.x).normalize()
  for(const dir of [right,axis.clone().cross(right)]){
    const texel=sun.target.position.dot(dir)*4096/84
    assert.ok(Math.abs(texel-Math.round(texel))<1e-7)
  }
  assert.ok(sun.position.clone().sub(sun.target.position).normalize().distanceTo(axis)<1e-7)
})

test('night fill is limited to four live lights, ignores stale geometry and switches off in a blackout',()=>{
  const lamps=lampSlots()
  const source=new T.Points(new T.BufferGeometry().setAttribute('position',
    new T.Float32BufferAttribute([18,0,0,8,0,0,4,0,0,7,0,0,14,0,0,2,0,0,0,0,0],3)))
  source.geometry.setDrawRange(0,6)
  const cam=new T.PerspectiveCamera()
  assert.equal(lamps.update(source,cam,.8),4)
  assert.deepEqual(lamps.lights.map(l=>l.x),[2,4,7,8])
  assert.equal(lamps.update(source,cam,0),0)
  source.visible=false
  assert.equal(lamps.update(source,cam,1),0)
})

test('PBR road reflects on dry days, honours reflection settings and falls back to Lambert',()=>{
  const map=new T.Texture(),norm=new T.Texture(),rough=new T.Texture()
  const wet={value:0},clock={value:0}
  const update=networkSurface(map,norm,rough,{tDiffuse:{value:null},textureMatrix:{value:null}},wet,clock)
  const dry=update('High',0,0,false)
  assert.equal(dry.mirror,true)
  assert.equal(update('High',0,0,false,'Rain only').mirror,false)
  assert.equal(update('High',0,0,false,'Natural').mirror,true)
  assert.equal(update('Ultra',1,1,true,'Off').mirror,false)
  assert.equal(update('High',.31,0,false,'Rain only').mirror,true)
  assert.ok(dry.material.isMeshStandardMaterial)
  const shower=update('Ultra',1,1,true)
  assert.equal(shower.material,dry.material)
  assert.equal(shower.mirror,true)
  const shader={...T.ShaderLib.standard,uniforms:{}}
  shower.material.onBeforeCompile(shader)
  assert.equal(shader.uniforms.raining.value,1)
  assert.equal(shader.uniforms.dryPolish.value,1)
  update('High',0,0,true,'Natural')
  assert.ok(shader.uniforms.dryPolish.value>0&&shader.uniforms.dryPolish.value<1)
  assert.match(shader.fragmentShader,/gl_FragColor.a=1.-asphaltMask/)
  assert.ok(renderProfile({quality:'Ultra'}).roadSteps>renderProfile({quality:'High'}).roadSteps)
  assert.equal(renderProfile({quality:'Performance'}).roadSteps,0)
  assert.equal(shader.uniforms.desktopDetail.value,true)
  assert.equal(update('High',.3,0,false).mirror,true)
  assert.equal(shader.uniforms.raining.value,0)
  const lite=update('Performance',1,1,false)
  assert.equal(lite.mirror,false)
  assert.ok(lite.material.isMeshLambertMaterial)
})

test('utility covers persist after a street reload and stay clear of intersecting roads',()=>{
  function build(free,id=45){
    const batch=new Batch()
    roadFittings(batch,(s,t,y)=>[s,y,t],{id,width:8},2,106,free)
    return batch
  }
  const a=build(()=>true)
  assert.ok(a.p.length>0)
  assert.deepEqual(a.p,build(()=>true).p)
  assert.notDeepEqual(a.p,build(()=>true,15).p)
  assert.ok(a.p.every((value,i)=>i%3!==2||Math.abs(value)<4))
  assert.equal(build(()=>false).p.length,0)
})
