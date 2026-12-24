import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {createWalker} from '../src/streetlife-people.js'

const bone=(actor,name)=>actor.children[0].skeleton.getBoneByName(name)
const names=['upperLip','lowerLip','jaw','leftLipCorner','rightLipCorner','tongue',
  'leftCheek','rightCheek','leftLid','rightLid','leftLowerLid','rightLowerLid','leftBrow','rightBrow']
const pose=actor=>names.flatMap(name=>{
  const b=bone(actor,name)
  return [...b.position,...b.quaternion,...b.scale]
})

// Check a real weighted vertex so an unbound mouth fails even if the
// skeleton receives the right curves. No renderer or audio device needed.
function vertex(actor,name){
  const mesh=actor.children[0]
  const {position,skinIndex,skinWeight}=mesh.geometry.attributes
  const joint=mesh.skeleton.bones.indexOf(bone(actor,name))
  const slot=skinIndex.array.findIndex((id,i)=>id===joint&&skinWeight.array[i]>.72)
  assert.notEqual(slot,-1,name+' has a bound vertex')
  const point=new Vector3().fromBufferAttribute(position,Math.floor(slot/4))
  return ()=>{
    actor.updateMatrixWorld(true)
    return mesh.applyBoneTransform(Math.floor(slot/4),point.clone())
  }
}

test('street and portrait cast articulate at both distances, close on consonants and reset in silence',()=>{
  for(let id=0;id<14;id++){
    const walker=createWalker(id)
    const check=actor=>{
      actor.userData.idle(1.72)
      const start=pose(actor),lower=vertex(actor,'lowerLip'),rest=lower()
      actor.userData.talk(.94,1.72,{})
      assert.ok(lower().y<rest.y-.005)
      const open=pose(actor)
      assert.ok(open.every(Number.isFinite))
      actor.userData.talk(.94,1.72,{})
      assert.deepEqual(pose(actor),open)
      actor.userData.talk(.94,1.72,{closed:1,wide:1,round:1})
      assert.equal(bone(actor,'jaw').rotation.x,0)
      assert.ok(Math.abs(lower().y-rest.y)<.001)
      actor.userData.talk(0,1.92,{round:1,wide:1})
      assert.deepEqual(pose(actor),start)
    }
    check(walker)
    if(id>=3){
      walker.userData.detail(true)
      check(walker)
      check(createWalker(id,{portrait:true}))
    }
  }
})

test('rounded lips project and narrow, spread lips reveal the raised tongue without moving a listener',()=>{
  const a=createWalker(8,{portrait:true}),listener=createWalker(8,{portrait:true})
  const width=()=>bone(a,'rightLipCorner').position.x-bone(a,'leftLipCorner').position.x
  const tongue=vertex(a,'tongue'),lip=vertex(a,'upperLip'),cheek=vertex(a,'leftCheek')
  const original=pose(listener),rest=width(),relaxed=cheek()
  a.userData.talk(1,.35,{round:1})
  const narrow=width(),front=lip().z,low=tongue().y
  assert.ok(narrow<rest-.007)
  a.userData.talk(1,.35,{wide:1})
  assert.ok(width()>rest+.006)
  assert.ok(lip().z>front+.002)
  assert.ok(tongue().y>low+.002)
  assert.ok(cheek().y>relaxed.y+.001)
  assert.deepEqual(pose(listener),original)
})

test('a conversational blink closes both lids independently of lip and gaze movement',()=>{
  const actor=createWalker(7,{campus:true})
  actor.userData.detail(true)
  const lower=vertex(actor,'leftLowerLid')
  const t=1.85-.763*7+3*(3.8+.149)
  actor.userData.idle(t)
  actor.userData.social({time:t,speech:{level:.85,round:.7,closed:0}})
  assert.ok(bone(actor,'jaw').rotation.x<-.08)
  assert.ok(bone(actor,'leftLid').rotation.x<-.8)
  assert.ok(bone(actor,'leftLowerLid').rotation.x>.09)
  const gaze=bone(actor,'rightEye').quaternion.clone()
  assert.ok(Number.isFinite(lower().y))
  actor.userData.idle(t+.61)
  assert.ok(bone(actor,'leftLid').rotation.x>-.012)
  assert.ok(bone(actor,'leftLowerLid').rotation.x<.03)
  assert.ok(gaze.angleTo(bone(actor,'rightEye').quaternion)>.001)
  assert.equal(bone(actor,'jaw').rotation.x,0)
})
