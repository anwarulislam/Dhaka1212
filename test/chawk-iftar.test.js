import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {sites} from '../src/landmark-old.js'
import {compileSite} from '../src/landmark-kit.js'
import {createIftar} from '../src/chawk-iftar.js'

function festival(){
  const site={...sites.find(p=>p.id==='chawk')},scene=new Scene()
  const g={clock:{hour:16,minute:960},pos:{x:site.x,z:site.z},settings:{},time:0,
    landmarks:{byId:new Map([[site.id,site]])}}
  const update=createIftar(g,scene)
  return {g,site,scene,update}
}
test('Chawk iftar market streams for Ramadan or the rush tour, including all clear queue positions',()=>{
  const {g,site,scene,update}=festival()
  update(.1);assert.equal(scene.children.length,0)
  update(.1,true);assert.equal(scene.children.length,1)
  const group=scene.children[0],chunk=compileSite(site,false)
  assert.equal(group.name,'Chawk Bazar · Iftar')
  assert.ok(site.iftarPeople.length>8)
  for(const {x,z} of site.iftarPeople){
    assert.equal(chunk.blocks.height(x,z,0,.3),0)
    for(const p of chunk.people)assert.ok(Math.hypot(x-p.x,z-p.z)>.68)
  }
  g.clock.ramadan=true;update(.1)
  assert.equal(scene.children[0],group)
  g.clock.hour=3;update(.1)
  assert.equal(site.iftarPeople,null)
  g.pos.x+=155;update(.1)
  assert.equal(scene.children.length,0)
})
test('Chawk light response, steam and disposal work without changing any market collision',()=>{
  const {g,site,scene,update}=festival()
  g.clock.ramadan=true;update(.1)
  const group=scene.children[0]
  assert.ok(group.children.length<=5)
  const [halo,smoke]=group.children.filter(m=>m.isPoints)
  assert.ok(halo.visible&&smoke.visible)
  g.blackout=true;update(.1)
  assert.equal(halo.visible,false)
  g.blackout=false;g.settings.quality='Performance';update(.1)
  assert.ok(!halo.visible&&!smoke.visible)
  let disposed=0
  for(const mesh of group.children)mesh.geometry.addEventListener('dispose',()=>disposed++)
  g.clock.ramadan=false;update(.1)
  assert.equal(disposed,group.children.length)
  assert.equal(scene.children.length,0)
  assert.equal(site.iftarPeople,null)
})
