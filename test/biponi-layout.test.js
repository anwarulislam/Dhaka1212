import {test} from 'node:test'
import assert from 'node:assert/strict'
import {BIPONI_COUNTERS,BIPONI_SPAWN,GALLERY,STAIR_RUN,STAIR_HALF,WELL_HALF,WELL_END,biponiHeight} from '../src/biponi-layout.js'

function walk(points) {
  let [x,z]=points[0],y=biponiHeight(x,z,points[0][2])
  for(const [a,b,floor] of points.slice(1)){
    const count=Math.max(1,Math.ceil(Math.hypot(a-x,b-z)/.06))
    for(let j=1;j<=count;j++){
      const t=j/count
      const next=biponiHeight(x+(a-x)*t,z+(b-z)*t,y)
      assert.notEqual(next,null,'Blocked on approach to '+a+', '+b)
      assert.ok(Math.abs(next-y)<.04,'Discontinuous floor height')
      y=next
    }
    assert.ok(Math.abs(y-floor)<.001,'Wrong level at '+a+', '+b)
    x=a;z=b
  }
}

test('Biponi customers can walk to every stall and return down the staircase',()=>{
  const {x,z}=BIPONI_SPAWN
  assert.deepEqual(BIPONI_COUNTERS.map(c=>c.id).sort(),['books','cinema','fabric','fuchka','phone','salon'])
  for(const counter of BIPONI_COUNTERS) {
    const route=[[x,z,0]]
    if(counter.y===GALLERY) {
      const side=counter.x<0?-1:1
      route.push([0,0,0],[0,-STAIR_RUN,GALLERY],[0,-8.7,GALLERY],[5.72*side,-8.7,GALLERY])
      if(counter.z>WELL_END)route.push([5.72*side,7.3,GALLERY])
    }else{
      route.push([counter.x,6,0])
    }
    const {x:cx,y:cy,z:cz,yaw}=counter
    route.push([cx,cz,cy])
    walk(route)
    walk(route.reverse())
    assert.equal(biponiHeight(cx-Math.sin(yaw)*1.1,cz-Math.cos(yaw)*1.1,cy),null)
  }
})

test('Biponi railings stop side entry, falling through the well and clipping its corners',()=>{
  const mid=-STAIR_RUN*.5
  assert.equal(biponiHeight(STAIR_HALF-.08,mid,GALLERY/2),null)
  assert.equal(biponiHeight(STAIR_HALF+.08,mid,0),null)
  assert.equal(biponiHeight(STAIR_HALF+.32,mid,0),0)
  assert.equal(biponiHeight(STAIR_HALF+.32,mid,GALLERY),null)
  assert.equal(biponiHeight(0,mid,0),null)
  assert.equal(biponiHeight(0,mid,GALLERY),null)
  assert.equal(biponiHeight(0,mid,GALLERY/2),GALLERY/2)
  assert.equal(biponiHeight(WELL_HALF+.19,1,GALLERY),null)
  assert.equal(biponiHeight(WELL_HALF+.19,1,GALLERY,.13),GALLERY)
  assert.equal(biponiHeight(0,WELL_END+.12,GALLERY),null)
  assert.equal(biponiHeight(3,-STAIR_RUN-.08,GALLERY),null)
  assert.equal(biponiHeight(0,-STAIR_RUN-.08,0),null)
})

test('Both levels have a continuous route behind the stairwell',()=>{
  for(const level of [0,GALLERY])walk([[-5.6,1.1,level],[-5.6,-8.45,level],[5.6,-8.45,level],[5.6,1.1,level]])
  for(const level of [0,GALLERY]) {
    assert.equal(biponiHeight(0,-10.8,level),null)
    assert.equal(biponiHeight(8,3,level),null)
  }
})
