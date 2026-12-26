import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Vector3} from 'three'
import {portraitDetail,resetPeopleDetail,updatePeopleDetail} from '../src/people-detail.js'
import {createCrowd} from '../src/city-life-people.js'
import {createWalker} from '../src/streetlife-people.js'

const at={x:0,z:0}
function person(x){
  const calls=[]
  return {detail:false,portrait:false,calls,body:{visible:true,position:{x,z:0},userData:{detail:on=>calls.push(on)}}}
}

test('street detail chooses the nearest two faces, with at most one upgrade per frame',()=>{
  const all=[2.7,2.4,.4,1.3].map(person)
  const tick=()=>updatePeopleDetail(all,at,'High')
  const close=()=>all.map(w=>w.detail)
  tick()
  assert.deepEqual(close(),[false,false,true,false])
  tick()
  assert.deepEqual(close(),[false,false,true,true])
  // A family walking side by side should keep its detail as the camera sways.
  for(let i=0;i<120;i++){
    all[0].body.position.x=1.3+.2*Math.sin(i)
    tick()
  }
  assert.deepEqual(all.map(w=>w.calls),[[],[],[true],[true]])
  all[0].body.position.x=.6;tick()
  assert.deepEqual(close(),[true,false,true,false])
  all[2].body.visible=false;tick()
  assert.deepEqual(close(),[true,false,false,true])
  updatePeopleDetail(all,at,'Performance')
  assert.deepEqual(close(),[false,false,false,false])
})

test('conversations keep their close-up through quality switches and restore the correct mesh once',()=>{
  const w=person(2.95)
  const tick=quality=>updatePeopleDetail([w],at,quality)
  tick('High')
  assert.deepEqual(w.calls,[])
  w.body.position.x=2.9;tick('High')
  w.body.position.x=3.79;tick('High')
  portraitDetail(w,true);tick('Performance');portraitDetail(w,true)
  assert.deepEqual(w.calls,[true])
  portraitDetail(w,false);tick('High')
  assert.deepEqual(w.calls,[true,false])
  portraitDetail(w,true);portraitDetail(w,false)
  assert.deepEqual(w.calls,[true,false,true,false])
  w.body.position.x=2;tick('Ultra');portraitDetail(w,true)
  resetPeopleDetail(w)
  w.body.position.x=3.3;tick('Ultra')
  assert.equal(w.detail,false)
  assert.deepEqual(w.calls,[true,false,true,false,true,false])
})

test('spare skeletons skip scene traversal and return on the same rig after streaming',t=>{
  createWalker(5)
  const doc=globalThis.document
  globalThis.document={createElement:()=>({getContext:()=>({
    createRadialGradient:()=>({addColorStop(){}}),fillRect(){}
  })})}
  t.after(()=>{if(doc)globalThis.document=doc;else delete globalThis.document})
  const edge={id:0,start:{x:0,z:0},end:{x:100,z:0},length:100,width:8}
  const city={surface:(x,z)=>Math.abs(z)<4,nearest:()=>({x:30,z:0,distance:5.4,edge})}
  const g={pos:new Vector3(30,.13,5.4),yaw:-Math.PI/2,type:'foot',time:1,
    settings:{quality:'Performance'},traffic:{drivers:[],cops:[],parked:[]}}
  const scene=new Scene(),crowd=createCrowd(scene,city,{},()=>.5)
  const {walkers}=crowd
  assert.equal(walkers.length,40)
  assert.equal(scene.children.length,0)
  crowd.update(0,g,[],true)
  const b=walkers[1],rig=b.children[0],street=rig.geometry,m=b.userData.local
  const hand=b.getObjectByName('rightHand')
  const countBones=()=>{
    let n=0
    scene.traverse(obj=>{if(obj.isBone)n++})
    return n
  }
  const visible=walkers.filter(b=>b.visible)
  assert.equal(visible.length,4)
  assert.equal(scene.children.length,visible.length)
  assert.equal(countBones(),visible.reduce((n,b)=>n+b.children[0].skeleton.bones.length,0))
  m.portrait(true)
  assert.notEqual(rig.geometry,street)
  assert.equal(b.getObjectByName('rightHand'),hand)
  m.portrait(false)
  assert.equal(rig.geometry,street)
  g.pos.x=200;crowd.update(.1,g,[],false)
  assert.equal(countBones(),0)
  assert.equal(b.parent,null)
  g.pos.x=30;crowd.update(0,g,[],true)
  scene.updateMatrixWorld()
  assert.equal(b.parent,scene)
  assert.equal(b.getObjectByName('rightHand'),hand)
  assert.notEqual(b.userData.local,m)
  m.portrait(true)
  assert.equal(rig.geometry,street)
  assert.equal(rig.matrixWorld.elements[12],b.position.x)
  crowd.reset()
  assert.equal(countBones(),0)
  assert.ok(walkers.every(w=>!w.visible&&!w.parent))
})
