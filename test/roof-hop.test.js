import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {sites} from '../src/landmark-old.js'
import {compileSite} from '../src/landmark-kit.js'
import {createWalker} from '../src/streetlife-people.js'
import {createRoofHop,roofJump as j} from '../src/roof-hop.js'
const site=sites.find(a=>a.id==='chawk')
const {blocks}=compileSite(site,false)

function fixture(){
  const local={contains:()=>true,world:([x,z])=>({x,z}),local:(x,z)=>[x,z]}
  const g={landmarks:{byId:new Map([['chawk',local]])},time:0,type:'foot',
    pos:new Vector3(j.x,j.lower,-22.3),yaw:0,camYaw:.6,clearKeys(){this.clear=true}}
  return {g,hop:createRoofHop(g)}
}
test('the Chawk stairs remain usable and the gap cannot be crossed by walking',()=>{
  let y=0
  for(let i=218;i>=-232;i--){
    y=blocks.height(j.x,i*.1,y)
    assert.notEqual(y,null,'Blocked near '+i*.1)
  }
  assert.equal(y,j.lower)
  assert.equal(blocks.height(j.x,-23.68,y),null)
  assert.equal(blocks.height(j.x,-25,y),null)
  assert.equal(blocks.height(j.x,-26.42,j.upper),null)
  assert.equal(blocks.height(6.756,-29.647,j.upper),null,'The spool table is solid')
  for(let x=6.2;x<16.95;x+=.1)assert.equal(blocks.height(x,-28.32,j.upper),j.upper)
  for(let i=-232;i<=218;i++){
    y=blocks.height(j.x,i*.1,y)
    assert.notEqual(y,null)
  }
  assert.equal(y,0)
})

test('a prompted leap clears both sills at 24, 60 and 120 Hz then lands safely',()=>{
  for(const hz of [24,60,120]){
    const {g,hop}=fixture()
    for(const dir of [1,-1]){
      const end=dir===1?j.upper:j.lower
      assert.equal(hop.prompt()[0],'E')
      assert.ok(hop.interact()&&g.clear)
      assert.equal(hop.interact(),false)
      let high=0,steps=0,sill=false
      while(hop.active&&steps++<hz*4){
        assert.equal(hop.prompt(),null)
        const from=g.pos.clone()
        hop.update(1/hz)
        assert.ok(g.pos.distanceTo(from)<6.5/hz)
        high=Math.max(high,g.pos.y)
        if(g.pos.z<= -23.663&&g.pos.z>= -26.511){
          // The warehouse is 28 cm below the workshop. Compare each
          // section to its actual sill rather than the higher terrace.
          assert.ok(g.pos.y>(g.pos.z< -25?j.upper:j.lower)+.13)
          sill=true
        }
      }
      assert.equal(hop.active,false)
      assert.ok(high>j.upper+.43&&high<j.upper+.75)
      assert.ok(sill)
      assert.equal(g.pos.y,end)
      assert.equal(blocks.height(g.pos.x,g.pos.z,end),end)
      assert.equal(g.speed,0)
    }
  }
})

test('ground, vehicles and other activities cannot start a jump, and the actor bends on landing',()=>{
  const {g,hop}=fixture()
  g.pos.y=0;assert.equal(hop.prompt(),null)
  g.pos.y=j.lower;g.type='bike';assert.equal(hop.prompt(),null)
  g.type='foot';g.knockedOut=true;assert.equal(hop.interact(),false)
  g.knockedOut=false
  for(let i=0;i<3;i++){
    const actor=createWalker(i),bones=actor.children[0].skeleton.bones
    g.pos.set(j.x,j.lower,-22.3)
    assert.ok(hop.interact())
    let leg=0,knee=0
    while(hop.active){
      g.time+=1/60;hop.update(1/60);actor.userData.idle(g.time);hop.pose(actor)
      if(g.pos.y>5.52)leg=Math.max(leg,bones[3].rotation.x-bones[7].rotation.x)
      if(g.pos.y===j.upper)knee=Math.max(knee,-bones[4].rotation.x)
    }
    assert.ok(leg>1.4)
    assert.ok(knee>1.15)
  }
})
