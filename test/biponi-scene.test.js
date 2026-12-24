import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {createBiponi} from '../src/biponi-hall.js'
import {createWalker} from '../src/streetlife-people.js'

// Keep real actors, geometry and transforms. Only canvas painting is stubbed.
function market() {
  const gradient={addColorStop(){}}
  const paint=new Proxy({createRadialGradient:()=>gradient,createLinearGradient:()=>gradient},{
    get:(ctx,key)=>ctx[key]??(()=>{})
  })
  globalThis.document={createElement:()=>({getContext:()=>paint})}
  try{return createBiponi()}
  finally{delete globalThis.document}
}

test('Biponi vendors face the right way, merchandise shares batches, orders switch and teardown preserves the hero',()=>{
  const hero=createWalker(0), hall=market()
  const {scene,counters,shoppers,platter}=hall
  scene.add(hero)
  assert.equal(shoppers.length,6)
  assert.equal(new Set([...shoppers,...counters.map(c=>c.host)]).size,12)
  const batches=[]
  scene.traverse(m=>{
    if(m.isInstancedMesh){
      assert.ok(m.instanceMatrix.array.every(Number.isFinite))
      if(m.instanceColor)assert.ok(m.instanceColor.array.every(Number.isFinite))
      batches.push(m)
    }
  })
  assert.ok(batches.length>4 && batches.length<36)
  assert.ok(batches.reduce((n,m)=>n+m.count,0)>2000)
  for(const c of counters){
    const host=c.host
    for(let frame=0;frame<14;frame++)hall.update(.05,c,c.id)
    const {x,y,z}=host.position
    assert.ok(Math.abs(x-c.x+2*Math.sin(c.yaw))<.01)
    assert.ok(Math.abs(z-c.z+2*Math.cos(c.yaw))<.01)
    assert.ok(Math.abs(y-c.y)<.03)
    assert.ok(Math.cos(host.rotation.y-c.yaw)<-.99)
    const rig=host.children[0].skeleton
    for(const side of ['left','right']){
      const hand=rig.getBoneByName(side+'Fingers').getWorldPosition(new Vector3())
      assert.ok(hand.y>c.y+.995)
    }
  }
  assert.equal(platter.visible,false)
  for(const key of ['fuchka','chotpoti','sherbet']){
    hall.setSnack(key);hall.setSnack(key);hall.setSnack('missing')
    assert.deepEqual(platter.children.filter(s=>s.visible).map(s=>s.name),[key])
  }
  const held=shoppers[0],before=held.position.clone()
  const model=held.children[0],regular=model.geometry
  held.userData.browsing=true
  const start=shoppers.map(s=>s.position.clone()),travel=shoppers.map(()=>0)
  for(let frame=0;frame<260;frame++){
    hall.update(.1,hall.spawn)
    for(const [i,s] of shoppers.entries()){
      const p=s.position
      travel[i]=Math.max(travel[i],p.distanceTo(start[i]))
      assert.equal(hall.height(p.x,p.z,p.y),p.y)
    }
  }
  assert.ok(held.position.equals(before))
  assert.notEqual(model.geometry,regular)
  assert.ok(travel.slice(1).every(d=>d>2),String(travel))
  held.userData.browsing=false
  for(let frame=0;frame<75;frame++)hall.update(.1,hall.spawn)
  assert.ok(held.position.distanceTo(before)>.2)
  assert.equal(model.geometry,regular)
  for(const shopper of shoppers){
    const mesh=shopper.children[0],normal=mesh.geometry
    shopper.userData.browsing=true
    hall.update(.03,hall.spawn)
    shopper.userData.talk(.69,.77)
    assert.ok(mesh.geometry.index.count>normal.index.count)
    assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite))
    shopper.updateMatrixWorld()
    assert.ok(mesh.skeleton.bones.every(b=>b.matrixWorld.elements.every(Number.isFinite)))
    shopper.userData.browsing=false
    hall.update(.03,hall.spawn)
    assert.equal(mesh.geometry,normal)
  }
  let freed=0,heroDisposed=false
  hero.children[0].geometry.addEventListener('dispose',()=>heroDisposed=true)
  for(const m of batches)m.addEventListener('dispose',()=>freed++)
  hall.dispose()
  assert.equal(freed,batches.length)
  assert.equal(scene.children.length,0)
  assert.equal(heroDisposed,false)
  hero.children[0].skeleton.dispose()
})
