import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {createWalker} from '../src/streetlife-people.js'
import {runCycle,walkCycle} from '../src/actor-motion.js'

const dt=1/60
const point=(actor,id)=>actor.getObjectByName(id).getWorldPosition(new Vector3())
function uniforms(actor){
  const shader={uniforms:{},vertexShader:'',fragmentShader:''}
  actor.children[0].material.onBeforeCompile(shader)
  return shader.uniforms
}

test('switching first person hides only the wearer’s head and preserves accessories, feet, dye and shadows',()=>{
  for(const id of [0,1,2]){
    const a=createWalker(id),other=createWalker(id),m=a.children[0],original=m.geometry
    const u=a.userData
    u.setOutfit(0x09622b)
    for(const cut of [0,2,0]){
      u.conditions({firstPerson:true})
      u.setTailoring(cut,cut)
      u.travel(0,dt,0)
      const view=uniforms(a),start=view.actorCloth.value.x
      assert.equal(start,m.geometry.userData.headStart)
      assert.ok(start>0&&start<m.geometry.attributes.position.count)
      assert.equal(view.outfitDye.value.getHex(),0x09622b)
      assert.equal(uniforms(other).actorCloth.value.x,0)
      assert.equal(m.castShadow,true)
      const gaze=u.eyePoint(new Vector3())
      assert.ok(gaze.y>1.46&&gaze.y<1.75&&gaze.z<-.12)
      assert.ok(u.eyePoint(new Vector3(),1.42).z<gaze.z-.11)
      for(const side of ['left','right']){
        assert.ok(point(a,side+'Foot').y<.12)
        assert.ok(point(a,side+'Hand').z<-.09)
      }
      u.conditions({firstPerson:false})
      assert.equal(uniforms(a).actorCloth.value.x,0)
    }
    assert.equal(m.geometry,original)
    assert.equal(other.children[0].geometry,original)
  }
})

test('wetness builds gradually, mud needs movement and a dry spell clears both',()=>{
  const u=createWalker(1).userData
  for(let i=0;i<120;i++){
    u.conditions({rain:true,dt})
    u.travel(0,dt,i*dt)
  }
  assert.ok(u.motion.wet>.7&&u.motion.wet<1)
  assert.equal(u.motion.mud,0)
  for(let i=120;i<240;i++){
    u.conditions({rain:true,dt})
    u.travel(2*dt,dt,i*dt)
  }
  const {wet,mud}=u.motion
  assert.ok(mud>.4)
  for(let i=0;i<120;i++)u.conditions({rain:false,dt})
  assert.ok(u.motion.wet<wet&&u.motion.mud<mud)
})

test('ground contacts sample the actor heading and pin the raised shoe to a single stair',()=>{
  const a=createWalker(0)
  a.position.set(16,0,-3)
  a.rotation.y=Math.PI/2
  const ground=(x,z)=>z< -3?.142:0
  a.userData.conditions({dt,ground})
  a.userData.travel(0,dt,0)
  for(const side of ['left','right']){
    const foot=a.getObjectByName(side+'Foot')
    const sole=foot.localToWorld(new Vector3(0,-.081,0))
    assert.ok(Math.abs(sole.y-ground(sole.x,sole.z))<.004)
  }
})

test('one arm cycle per captured gait, stable acceleration, brake and settle',()=>{
  for(const cycle of [walkCycle,runCycle]){
    assert.equal(cycle.length,32)
    assert.ok(cycle.every(r=>r.length===6&&r.every(Number.isSafeInteger)))
    for(let j=0;j<6;j++)assert.ok(Math.abs(cycle[0][j]-cycle.at(-1)[j])<190)
  }
  const a=createWalker(2),seen=new Set()
  let prev
  for(let i=0;i<300;i++){
    const speed=i<120?i/20:i<180?6:0
    a.userData.travel(speed*dt,dt,i*dt)
    const q=a.getObjectByName('leftUpperArm').quaternion
    if(prev)assert.ok(q.angleTo(prev)<.41)
    prev=q.clone()
    seen.add(a.userData.motion.state)
  }
  for(const state of ['idle','walk','jog','run','brake'])assert.ok(seen.has(state))
})

test('a route identity keeps the same pigment at all levels of detail without sharing it with neighbours',()=>{
  const a=createWalker(7),b=createWalker(7),tones=new Set()
  for(let seed=0;seed<300;seed++){
    a.userData.setVariant(seed)
    tones.add(uniforms(a).actorTraits.value.toArray().join(','))
  }
  assert.equal(tones.size,300)
  assert.equal(uniforms(b).actorTraits.value.w,0)
  const tint=uniforms(a).actorTraits.value.clone()
  a.userData.detail(true)
  assert.ok(uniforms(a).actorTraits.value.equals(tint))
  a.userData.setVariant(null)
  assert.equal(uniforms(a).actorTraits.value.w,0)
})

test('idle conversations, selfies, tea and preview poses keep cloth and hair vertices finite',()=>{
  const cast=[createWalker(13),createWalker(4,{campus:true}),createWalker(0)]
  for(const actor of cast){
    const u=actor.userData
    if(u.setVariant){
      u.street=true;u.local={seed:91,path:{x:849,z:5260}}
      u.setVariant(91)
    }else u.conditions({dt})
    u.travel(.035,dt,0)
    actor.rotation.y=.54
    u.travel(.035,dt,dt)
    for(const detail of [true,false]){
      u.detail?.(detail)
      for(const pose of ['idle','walk','run','tea']){
        u[pose](.59)
        const {actorWind,actorCloth,actorTraits}=uniforms(actor)
        for(const {value} of [actorWind,actorCloth,actorTraits])
          assert.ok(value.toArray().every(Number.isFinite),pose+' shader vector')
        assert.equal(actorWind.value.y,0)
      }
    }
  }
})

test('sit, lift a spoon from the bowl, take a bite, carry props and return to standing',()=>{
  for(const id of [0,1,2]){
    const a=createWalker(id),u=a.userData
    const frame=(time,options={})=>{
      u.travel(0,dt,time)
      u.activity({dt,time,...options})
      a.updateMatrixWorld(true)
    }
    for(let i=0;i<35;i++)frame(i*dt,{seat:.43})
    assert.ok(Math.abs(point(a,'pelvis').y-.535)<.012)
    frame(1,{seat:.43,eat:.39})
    const tip=()=>a.getObjectByName('held-spoon').localToWorld(new Vector3(0,.007,.144))
    assert.ok(tip().distanceTo(point(a,'held-bowl'))<.09)
    frame(2,{seat:.43,eat:1.38})
    assert.ok(tip().distanceTo(point(a,'upperLip'))<.018)
    assert.ok(a.getObjectByName('jaw').rotation.x<-.085)
    frame(2.14,{seat:.43,eat:1.52})
    assert.equal(a.getObjectByName('held-bite').visible,false)
    for(let i=0;i<36;i++)frame(3+i*dt)
    for(const name of ['backpack','parcel','luggage','bag']){
      frame(4,{carry:name})
      assert.ok(a.getObjectByName('held-'+name).visible)
      frame(4.1)
      assert.equal(a.getObjectByName('held-'+name).visible,false)
    }
    assert.ok(point(a,'pelvis').y>.82)
    assert.equal(a.getObjectByName('held-spoon').visible,false)
  }
})

test('impact arms settle above the pavement at low and high frame rates',()=>{
  for(const fps of [20,60,120]){
    const a=createWalker(6)
    for(let i=0;i<=fps;i++){
      a.userData.idle(i/fps)
      a.userData.fight({fall:Math.min(1,i/fps*3),side:-1})
    }
    for(const name of ['leftHand','rightHand','leftForearm','rightForearm']){
      const p=point(a,name)
      assert.ok(p.y>.032&&p.y<.14,name+' settled at '+p.y)
    }
    a.userData.idle(1.01)
    a.userData.fight({fall:.61,side:-1,rising:true})
    assert.equal(a.userData.motion.state,'recover')
  }
})
