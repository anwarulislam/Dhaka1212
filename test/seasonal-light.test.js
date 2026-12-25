import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {atmosphere} from '../src/world.js'
import {createFinish} from '../src/finish.js'
import {makeCalendar} from '../src/dhaka-calendar.js'

function street(){
  const scene=new T.Scene(),air=atmosphere(scene,new T.Texture())
  const key=scene.children.find(o=>o.isDirectionalLight)
  const state={city:true,pos:new T.Vector3(80,0,17),type:'foot',yaw:.6,time:0,settings:{}}
  function at(hour,weather='Dynamic',month=11,wet=0,dt=0){
    const calendar=makeCalendar(Date.UTC(2026,month,25))
    calendar.skip(0,hour)
    state.settings.weather=weather
    const clock=calendar.update(state,0)
    clock.wet=wet
    const {night,rain}=clock
    air(dt,Object.assign(state,{clock,night,rain}))
    const {direction,shafts}=scene.userData.solar
    const axis=key.position.clone().sub(key.target.position).normalize()
    assert.ok(axis.distanceTo(direction)<1e-6)
    return {axis,shafts,power:key.intensity,fog:scene.fog.density,environment:scene.environmentIntensity}
  }
  return {at,scene,key}
}

test('winter fog lifts by midmorning and leaves close storefronts legible',()=>{
  const {at}=street()
  const dawn=at(7),midday=at(12)
  assert.ok(dawn.fog>midday.fog*2)
  assert.ok(Math.exp(-(dawn.fog**2)*15**2)>.94)
  assert.equal(at(10).fog,midday.fog)
  assert.ok(dawn.power<midday.power)
  assert.ok(at(7,'Daylight').fog<dawn.fog)
})

test('calendar sun tracks east to west, casting aligned shadows through a lower winter arc',()=>{
  const {at}=street()
  const rise=at(7),set=at(17)
  assert.ok(rise.axis.x>.6&&set.axis.x<-.6)
  assert.ok(at(12).axis.y<at(12,'Dynamic',5).axis.y)
  assert.ok(at(17,'Sunset').shafts>.9)
  assert.equal(at(23,'Night').shafts,0)
  assert.equal(at(12,'Daylight').shafts,0)
})

test('rain softens the key light, leaves residual haze and reuses the original draw objects',()=>{
  const {at,scene,key}=street()
  const count=scene.children.length,shadow=key.shadow
  const dry=at(12),damp=at(12,'Dynamic',11,1),rain=at(12,'Monsoon')
  assert.ok(dry.fog<damp.fog&&damp.fog<rain.fog)
  assert.ok(dry.power>rain.power&&rain.environment>0)
  assert.equal(rain.shafts,0)
  const clearing=at(12,'Daylight',11,0,.05)
  assert.ok(clearing.fog<rain.fog&&clearing.fog>dry.fog)
  assert.equal(scene.children.length,count)
  assert.equal(key.shadow,shadow)
})

test('post pass follows the solar axis and keeps performance mode and interiors clear',()=>{
  const {at,scene}=street()
  const cam=new T.PerspectiveCamera(59,16/9,.085,490),g={settings:{quality:'High'},rain:false,night:false}
  let calls=0,uniforms
  const draw=createFinish({
    getDrawingBufferSize:size=>size.set(640,360),setRenderTarget(){},
    render(s){calls++;if(s!==scene)uniforms=s.children[0].material.uniforms}
  },scene,cam)
  cam.position.set(0,1.6,0)
  cam.lookAt(at(7).axis.add(cam.position));cam.updateMatrixWorld()
  draw(g)
  assert.equal(calls,3)
  const sun=uniforms.sunUV.value
  assert.ok(Math.abs(sun.x-.5)+Math.abs(sun.y-.5)<1e-6&&sun.z>0)
  assert.ok(uniforms.haze.value.w>0)
  assert.equal(uniforms.worldY.value.w,1.6)
  cam.rotateY(Math.PI*.5);cam.updateMatrixWorld()
  draw({...g,room:true})
  assert.ok(sun.toArray().every(Number.isFinite))
  assert.equal(sun.z,0)
  assert.equal(uniforms.haze.value.w,0)
  calls=0
  g.settings.quality='Performance';draw(g)
  assert.equal(calls,1)
})
