import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {createWalker} from '../src/streetlife-people.js'
import {createShopInterior} from '../src/shop-interior.js'

// Geometry, layout and camera tests run in Node without a WebGL renderer.
// Only the lettering and procedural surface textures need a canvas.
function makeRoom(kind,site){
  const gradient={addColorStop(){}}
  const ctx=new Proxy({createRadialGradient:()=>gradient,createLinearGradient:()=>gradient},{
    get(target,name){return target[name]??(()=>{})}
  })
  globalThis.document={createElement:()=>({getContext:()=>ctx})}
  try{return createShopInterior(kind,site)}
  finally{delete globalThis.document}
}

for(const kind of ['tea','tech','garage','pharmacy','books','tailor','bakery','gym','hotel']){
  test(kind+' has an interactive counter, batched stock and clean teardown',()=>{
    const visitor=createWalker(0)
    const room=makeRoom(kind)
    const {scene,camera}=room
    const keeper=scene.children.find(item=>item.userData.idle)
    assert.ok(keeper)
    const meshes=scene.children.filter(item=>item.isInstancedMesh)
    assert.ok(meshes.length>1&&meshes.length<24)
    assert.ok(meshes.reduce((n,mesh)=>n+mesh.count,0)>200)
    for(const mesh of meshes)assert.ok(mesh.instanceMatrix.array.every(Number.isFinite))
    scene.add(visitor)
    let released=0,visitorReleased=false
    for(const mesh of meshes)mesh.addEventListener('dispose',()=>released++)
    visitor.children[0].geometry.addEventListener('dispose',()=>visitorReleased=true)
    for(const aspect of [16/9,4/3,9/16]){
      for(const yaw of [0,Math.PI/2,Math.PI,-Math.PI/2]){
        room.update(.016,{x:0,z:-.85,yaw},aspect)
        assert.ok(camera.position.z>-1.38&&camera.position.z<4.5)
        assert.ok(camera.projectionMatrix.elements.every(Number.isFinite))
      }
      room.update(.15,{x:0,z:-.5,talking:true},aspect)
      camera.updateMatrixWorld()
      const eye=new Vector3(0,keeper.userData.eyeHeight,0).add(keeper.position).project(camera)
      assert.ok(Math.abs(eye.x)<.95&&Math.abs(eye.y)<.95&&Math.abs(eye.z)<1)
      if(aspect>=1)assert.ok(eye.x<0,'keep clerk left of the purchase panel')
      else assert.ok(eye.y>.25,'keep clerk above the purchase panel')
    }
    // In a conversation the clerk's face follows the voice level and the
    // open hands remain clear of the top of the sales counter.
    const rig=keeper.children[0].skeleton
    for(const speech of [0,.75,.45,1,0]){
      room.update(.12,{x:0,z:-.34,talking:true,speech})
      keeper.updateMatrixWorld()
      assert.equal(Math.abs(rig.getBoneByName('jaw').rotation.x)>.01,speech>0)
      for(const side of ['left','right']){
        const hand=rig.getBoneByName(side+'Fingers').getWorldPosition(new Vector3())
        assert.ok(hand.y>1.03,'keep the hands above the counter')
      }
    }
    room.dispose()
    assert.equal(released,meshes.length)
    assert.equal(visitorReleased,false)
    assert.equal(scene.children.length,0)
  })
}

test('a branch can override the default shopkeeper with a detailed portrait',()=>{
  const room=makeRoom('tea',{keeperId:7})
  const keeper=room.scene.children.find(item=>item.userData.idle)
  const model=createWalker(7,{portrait:true})
  assert.equal(keeper.children[0].geometry,model.children[0].geometry)
  model.children[0].skeleton.dispose()
  room.dispose()
})

test('a busy tea counter empties and refills its pastry case, then serves only the night shift',()=>{
  const room=makeRoom('tea',{kind:'tea',id:'tea',district:0,keeperId:12})
  const tray=room.scene.getObjectByName('Hot singara case')
  const stock=(left,lot)=>room.stock([['singara','Hot singara',35,'',{left,delivery:'14:00',lot,age:15}]])
  for(const count of [4,3,2,1,0,4]){
    stock(count,1)
    assert.equal(tray.count,count)
  }
  stock(5,2)
  assert.equal(tray.count,5)
  let attempted=0
  const visitor={x:0,z:2.35,clock:{hour:12},customer:()=>{attempted++;return false}}
  function tick(sec){
    for(let i=0;i<sec*10;i++)room.update(.1,visitor)
  }
  visitor.talking=true
  tick(14)
  assert.equal(attempted,0)
  visitor.talking=false
  tick(34)
  assert.equal(attempted,2)
  visitor.clock={hour:0,blackout:true}
  tick(34)
  assert.equal(attempted,3)
  room.dispose()
})
