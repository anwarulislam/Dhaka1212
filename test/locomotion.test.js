import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {createWalker} from '../src/streetlife-people.js'

function shoe(actor,side){
  const ankle=actor.children[0].skeleton.getBoneByName(side+'Foot')
  // The two outer edges of the low ring of the shoe.
  const heel=new Vector3(0,-.081,.075).applyMatrix4(ankle.matrixWorld)
  const toe=new Vector3(0,-.081,-.181).applyMatrix4(ankle.matrixWorld)
  return {heel,toe,y:Math.min(heel.y,toe.y)}
}

test('distance-driven foot plants, heel strike, toe roll and sprint flight for the crew',()=>{
  for(const id of [0,1,2,10]){
    const actor=createWalker(id)
    for(const speed of [1.33,2.55,6.8,8.3]){
      let last,planted=0,heelStrike=0,pushOff=0,flight=0
      const dt=1/120
      for(let i=0;i<180;i++){
        actor.position.z=-speed*dt*i
        actor.userData.travel(speed*dt,dt,i*dt)
        actor.updateMatrixWorld(true)
        const right=shoe(actor,'right'),left=shoe(actor,'left')
        const height=Math.min(left.y,right.y)
        assert.ok(height>=-.001&&height<.21,'feet stay on or above the ground')
        if(height>.018)flight++
        if(right.heel.y<.004&&right.toe.y>.01)heelStrike++
        if(right.toe.y<.004&&right.heel.y>.01)pushOff++
        // The outsole settles 1.5 mm above the pavement. Exclude the
        // initial toe lift, which already moves forward during recovery.
        if(last&&last.y<.0019&&right.y<.0019){
          const edge=right.heel.y<=right.toe.y?'heel':'toe'
          assert.ok(Math.abs(right[edge].z-last[edge].z)<.001,'a planted sole stays pinned in world coordinates')
          planted++
        }
        last=right
      }
      assert.ok(planted>20&&heelStrike>0&&pushOff>0)
      assert.equal(flight>0,speed>3)
    }
  }
})

test('feet settle and stay fixed through an idle weight shift',()=>{
  const actor=createWalker(2)
  const hips=actor.children[0].skeleton.getBoneByName('pelvis')
  actor.userData.travel(6.8/30,1/30,0)
  let first,lo=Infinity,hi=-Infinity
  for(let i=1;i<=180;i++){
    actor.userData.travel(0,1/30,i/30)
    actor.updateMatrixWorld(true)
    if(i<24)continue
    const foot=shoe(actor,'left')
    first??=foot
    assert.ok(foot.heel.distanceTo(first.heel)<.0005)
    lo=Math.min(lo,hips.position.x)
    hi=Math.max(hi,hips.position.x)
  }
  assert.ok(hi-lo>.02)
})

test('guard and punch plant the rear toe and keep the leading hand near the centreline',()=>{
  const hero=createWalker(0),rig=hero.children[0].skeleton
  for(const side of [-1,1]){
    let initial
    for(let i=0;i<=20;i++){
      const step=i/20
      hero.userData.idle(1)
      hero.userData.fight({guard:1,side,step,strike:step,lunge:.24})
      hero.updateMatrixWorld(true)
      const foot=shoe(hero,'right')
      initial??=foot
      assert.ok(foot.toe.distanceTo(initial.toe)<.001)
      assert.ok(foot.y>=-.004)
    }
    const fist=rig.getBoneByName((side===1?'right':'left')+'Hand').getWorldPosition(new Vector3())
    assert.ok(fist.z<-.79&&Math.abs(fist.x)<.11&&fist.y>1.32)
  }
})

test('a pivot steps around the planted shoe and settles in both directions',()=>{
  const actor=createWalker(1)
  for(const direction of [-1,1]){
    let previous,steps=[0,0]
    for(let i=0;i<90;i++){
      actor.rotation.y=direction*Math.min(48,i)*2.65/60
      actor.userData.travel(0,1/60,i/60)
      actor.updateMatrixWorld(true)
      const feet=[shoe(actor,'left'),shoe(actor,'right')]
      assert.ok(Math.min(feet[0].y,feet[1].y)<.003)
      for(let j=0;j<2;j++){
        const shoe=feet[j],old=previous?.[j]
        if(shoe.y>.032)steps[j]++
        if(old&&old.y<.002&&shoe.y<.002)
          assert.ok(shoe.heel.distanceTo(old.heel)<.001)
      }
      previous=feet
    }
    assert.ok(steps.every(count=>count>6))
    assert.ok(previous.every(foot=>foot.y<.003))
  }
})
