import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {createWalker} from '../src/streetlife-people.js'
import {createVehicle} from '../src/vehicles.js'
import {driverPose,motorGrip} from '../src/vehicle-occupant.js'
import {wardrobe,grantEmbroidery} from '../src/fitting-stock.js'

const context=new Proxy({},{get:()=>()=>context})
test.before(()=>{globalThis.document={createElement:()=>({getContext:()=>context})}})
test.after(()=>{delete globalThis.document})

function uniforms(actor){
  const shader={vertexShader:'',fragmentShader:'',uniforms:{}}
  actor.children[0].material.onBeforeCompile(shader)
  return shader.uniforms
}

test('one dyed, embroidered look survives every driving and passenger seat, switching and wet weather',()=>{
  const cast=[0,1,2].map(id=>{
    const a=createWalker(id)
    a.userData.setTailoring(id+1,2-id%2,id===1?'red':'blue')
    a.userData.setOutfit(0x125678+id)
    a.userData.conditions({rain:true,dt:.2})
    return a
  })
  const check=(actor,source,helmet)=>{
    assert.ok(actor.visible)
    assert.equal(actor.children[0].geometry,source.children[0].geometry)
    assert.notEqual(actor.children[0].skeleton,source.children[0].skeleton)
    const {actorCloth,outfitDye}=uniforms(actor)
    assert.equal(outfitDye.value.getHex(),source.userData.dye)
    assert.equal(actorCloth.value.x,helmet?source.children[0].geometry.userData.headStart:0)
    assert.equal(actorCloth.value.y,source.userData.motion.wet)
    assert.equal(uniforms(source).actorCloth.value.x,0)
  }
  for(const type of ['bike','cycle','sedan','bus','rickshaw','cng','police','ambulance']){
    const car=createVehicle(type,0xaa6621,true),u=car.userData
    const bike=type==='bike',ids=['rafi','nila','babu']
    u.setRider(true)
    for(const id of [2,0,1,2]){
      const source=cast[id]
      u.setPersona(id,source)
      u.animate(11,id,false,.4)
      const body=type==='cycle'?car.getObjectByName('pelvis').parent.parent:car.getObjectByName('Driver '+ids[id])
      check(body,source,bike)
      if(bike)assert.ok(body.getObjectByName('Rider helmet'))
      if(['bike','sedan','bus','rickshaw','cng'].includes(type)){
        u.motor.setInside(false,true)
        const fare=car.getObjectByName('Passenger '+ids[id])
        check(fare,source,bike)
        u.motor.setInside(true,true)
        assert.equal(fare.visible,false)
        u.motor.setInside(false,false)
      }
    }
    u.setRider(false)
    u.releaseOccupant()
    assert.equal(car.getObjectByName('Driver babu'),undefined)
  }
  for(const [i,source] of cast.entries()){
    assert.equal(source.userData.cut,i+1)
    assert.equal(source.userData.hair,2-i%2)
    const wet=source.userData.motion.wet
    source.userData.conditions({rain:true,sheltered:true,dt:.2})
    assert.ok(source.userData.motion.wet<wet)
  }
})

test('motorcycle hands track both grips at steering lock, feet plant at rest and return to pegs at speed',()=>{
  const goal=new Vector3(),position=new Vector3()
  for(const id of [0,1,2]){
    const actor=createWalker(id),pose=driverPose(actor,'bike')
    const joint=name=>actor.getObjectByName(name).getWorldPosition(position)
    assert.ok(Math.abs(joint('leftFoot').y-.083)<.005)
    const high=joint('head').y
    for(let frame=0;frame<150;frame++){
      const turn=.405*Math.sin(frame*.09)
      pose(frame/60,25,turn,false,1/60)
      for(const s of [-1,1]){
        motorGrip(goal,s,turn)
        goal.y+=.036;goal.z+=.061
        assert.ok(joint((s<0?'left':'right')+'Hand').distanceTo(goal)<.002)
      }
    }
    assert.ok(joint('head').y<high-.04)
    assert.ok(joint('leftFoot').distanceTo(goal.set(-.21,.401,.19))<.002)
    assert.ok(joint('rightFoot').distanceTo(goal.set(.21,.401,.19))<.002)
  }
})

test('reward embroidery persists per owner, keeps both NPC detail levels consistent and validates saves',()=>{
  const closet=wardrobe()
  for(const p of ['red','blue','red'])assert.ok(grantEmbroidery(closet,1,p))
  assert.equal(grantEmbroidery(closet,5,'blue'),false)
  assert.equal(grantEmbroidery(closet,0,'unknown'),false)
  assert.deepEqual(wardrobe(JSON.stringify(closet)),closet)
  assert.deepEqual(closet[1].patterns,['red','blue'])
  assert.equal(closet[0].patterns,undefined)
  assert.equal(wardrobe('[{"patterns":["blue","wrong"],"embroidery":"red"}]')[0].embroidery,null)
  const a=createWalker(7),b=createWalker(7)
  for(const close of [true,false]){
    a.userData.detail(close);b.userData.detail(close)
    const base=b.children[0].geometry
    a.userData.setEmbroidery('blue')
    const blue=a.children[0].geometry
    assert.ok(blue.attributes.position.count>base.attributes.position.count)
    assert.ok(blue.attributes.position.array.every(Number.isFinite))
    a.userData.setEmbroidery('red')
    assert.notEqual(blue,a.children[0].geometry)
    a.userData.setEmbroidery(null)
    assert.equal(a.children[0].geometry,base)
  }
})
