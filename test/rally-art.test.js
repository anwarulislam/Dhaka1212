import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Scene,DynamicDrawUsage} from 'three'
import {readCity} from '../src/city.js'
import {rallyRoutes} from '../src/rally-routes.js'
import {courseData} from '../src/rally-rules.js'
import {createRallyArt} from '../src/rally-art.js'

const city=readCity(JSON.parse(readFileSync('public/dhaka/streets.json')))
const routes=rallyRoutes(city).map(courseData)

test('rally gantries leave traffic lanes clear and each finish stall has a reachable counter',()=>{
  const scene=new Scene(),art=createRallyArt(scene)
  for(const course of routes){
    const {gates,start}=course
    art.start(course,gates)
    assert.equal(scene.children.length,1)
    const {tea,host}=art
    assert.ok(city.surface(tea.x,tea.z))
    assert.ok(!city.surface(host.x,host.z))
    assert.ok(!city.isWater(host.x,host.z))
    assert.equal(art.blocked(tea.x,tea.z),false)
    assert.equal(art.blocked(host.x,host.z),true)
    for(const gate of [start,gates.at(-1)]){
      art.update(.017,{city,pos:gate},gate===start?0:gates.length)
      for(let d=-6;d<10;d+=.5){
        for(let n=-gate.width*.5+.15;n<gate.width*.5;n+=.25){
          const x=gate.x+d*gate.dx-n*gate.dz,z=gate.z+d*gate.dz+n*gate.dx
          assert.ok(!art.blocked(x,z),course.area+' lane')
        }
      }
    }
    // The entire approach from the painted timing line stays on asphalt.
    const line=gates.at(-1)
    for(let i=0;i<=20;i++){
      const x=line.x+(tea.x-line.x)*i/20,z=line.z+(tea.z-line.z)*i/20
      assert.ok(city.surface(x,z)&&!art.blocked(x,z))
    }
    assert.ok(scene.getObjectByName(course.rival)?.getObjectByName('cha'))
    assert.ok(scene.getObjectByName('গলি চা').parent.visible)
    assert.equal(scene.getObjectByName('Next gate').visible,false)
  }
  const {host}=art
  art.reset();art.reset()
  assert.equal(scene.children.length,0)
  assert.equal(art.tea,undefined)
  assert.equal(art.blocked(host.x,host.z),false)
})

test('active arrows move between gates and pennants flutter on the standing start',()=>{
  const scene=new Scene(),art=createRallyArt(scene)
  const {start,gates}=routes[0]
  art.start(routes[0],gates)
  const g={city,pos:start,settings:{quality:'Performance'}}
  art.update(.01,g,0)
  const flags=scene.getObjectByName('গলি কাপ · শুরু').parent.children.find(m=>m.geometry?.attributes.position.usage===DynamicDrawUsage)
  const previous=flags.geometry.attributes.position.array.slice()
  art.update(.21,g,0)
  assert.notDeepEqual(previous,flags.geometry.attributes.position.array)
  const sign=scene.getObjectByName('Next gate')
  assert.ok(sign.visible)
  assert.equal(sign.position.x,gates[0].x)
  g.pos=gates[0]
  art.update(.02,g,1)
  assert.equal(sign.position.x,gates[1].x)
  assert.equal(sign.position.z,gates[1].z)
  let disposed=false
  sign.children[0].geometry.addEventListener('dispose',()=>disposed=true)
  art.reset()
  assert.ok(disposed)
})
