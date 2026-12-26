import test from 'node:test'
import assert from 'node:assert/strict'
import {people} from '../src/fare-people.js'
import {createWalker} from '../src/streetlife-people.js'
import {shadows} from '../src/human-occlusion.js'
import {groom,skin} from '../src/human-geometry.js'

function walker(senior){
  const [id,cut,colour]=people.rowshan.look
  const b=createWalker(id,{campus:true,senior})
  b.userData.setTailoring(cut)
  b.userData.setOutfit(colour)
  return b
}

function mesh(b,close){
  b.userData.detail(close)
  return b.children[0].geometry
}

function lightestLock(geo){
  const {surface,color}=geo.attributes
  let light=0
  for(let i=geo.userData.headStart;i<surface.count;i++)
    if(surface.getX(i)===groom)light=Math.max(light,color.getX(i))
  return light
}

test('Rowshan keeps her greying hair and older face without ageing another walker',()=>{
  const {senior,look:[id]}=people.rowshan
  assert.deepEqual(Object.keys(people).filter(k=>people[k].senior),['rowshan'])
  const other=walker(),rowshan=walker(senior)
  const head=rowshan.children[0].skeleton.getBoneByName('head')
  const street=mesh(rowshan,false),standard=mesh(other,false)
  assert.deepEqual(street.index.array,standard.index.array)
  const {position,surface}=street.attributes
  assert.ok(position.array.some((v,i)=>surface.getX(Math.floor(i/3))===skin&&v!==standard.attributes.position.array[i]))
  for(const close of [true,false]){
    const a=mesh(rowshan,close),b=mesh(other,close)
    assert.ok(lightestLock(a)>lightestLock(b))
    assert.equal(mesh(walker(),close),b)
    assert.equal(mesh(walker(senior),close),a)
    assert.equal(head,rowshan.children[0].skeleton.getBoneByName('head'))
  }
  assert.equal(mesh(rowshan,false),street)
  assert.equal(mesh(other,false),standard)
  const base=createWalker(id,{campus:true,senior}).children[0].geometry
  assert.equal(base.attributes.position.count,atob(shadows[id]).length)
})
