import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {dhakaTree} from '../src/dhaka-tree.js'

const trees=['Rain tree','Debdaru','Krishnachura'].map((name,style)=>({
  name,near:dhakaTree(style),far:dhakaTree(style,false)
}))

test('street trees fit both instance budgets and share the cutout atlas',()=>{
  let bytes=0
  for(const {name,near,far} of trees)for(const [tree,limit] of [[near,1500],[far,210]]){
    const triangles=(tree.bark.index.count+tree.leaf.index.count)/3
    assert.ok(triangles<=limit,name+' has '+triangles+' triangles')
    for(const g of [tree.bark,tree.leaf]){
      const {position,normal,color,uv}=g.attributes
      assert.ok(g.boundingSphere?.radius>0)
      assert.ok(g.index.array instanceof Uint16Array)
      bytes+=g.index.array.byteLength
      for(const a of [position,normal,color,uv]){
        assert.equal(a.count,position.count)
        assert.ok(a.array.every(Number.isFinite))
        bytes+=a.array.byteLength
      }
      for(let i=0;i<uv.count;i++){
        const x=uv.getX(i)*2048,y=(1-uv.getY(i))*2048
        // White swatch for vertex colours, two adjacent leaf tiles for cutouts.
        if(g===tree.bark)assert.ok(x>2000&&x<2048&&y>2000&&y<2048)
        else assert.ok(x>0&&x<2048&&y>512&&y<1536)
        assert.ok(Math.abs(new Vector3().fromBufferAttribute(normal,i).length()-1)<1e-6)
      }
      for(let j=0;j<g.index.count;j+=3){
        const ids=g.index.array.subarray(j,j+3)
        assert.ok(ids.every(k=>k<position.count))
        if(g===tree.leaf)assert.ok(ids.every(k=>(uv.getX(k)<.5)===(uv.getX(ids[0])<.5)))
        const [a,b,c]=Array.from(ids,k=>new Vector3().fromBufferAttribute(position,k))
        const cross=b.sub(a).cross(c.sub(a))
        assert.ok(cross.lengthSq()>1e-10,name+' has a zero-area triangle')
        const n=new Vector3()
        for(const k of ids)n.add(new Vector3().fromBufferAttribute(normal,k))
        assert.ok(cross.dot(n)>0,name+' has a reversed face')
      }
    }
  }
  assert.ok(bytes<256*1024,bytes+' bytes for the six meshes')
})

test('trunks stay on the walking footprint and overhanging crowns clear passing buses',()=>{
  for(const {name,near,far} of trees)for(const tree of [near,far]){
    for(const g of [tree.bark,tree.leaf]){
      const pos=g.attributes.position
      for(let i=0;i<pos.count;i++){
        const height=pos.getY(i)
        const radius=Math.hypot(pos.getX(i),pos.getZ(i))
        if(height<2.4)assert.ok(radius*1.08<.45,name+' outside the event-route clearance')
        if(height<4)assert.ok(radius<.56,name+' outside the kerb')
      }
    }
    tree.bark.computeBoundingBox()
    assert.ok(tree.bark.boundingBox.min.y<=.13)
  }
})

// Compare the canopy outlines looking along and across the street, plus
// diagonal and elevated views. Shadow and colour can change inside that hull.
function extent(g,x,y,z){
  const pos=g.attributes.position
  let max=-Infinity
  for(let i=0;i<pos.count;i++)max=Math.max(max,x*pos.getX(i)+y*pos.getY(i)+z*pos.getZ(i))
  return max/Math.hypot(x,y,z)
}
test('each species keeps its crown at the detail switch',()=>{
  for(const {name,near,far} of trees){
    for(let i=0;i<24;i++)for(const y of [-1,0,1]){
      const a=i*Math.PI/12,x=Math.cos(a),z=Math.sin(a)
      const diff=extent(near.leaf,x,y,z)-extent(far.leaf,x,y,z)
      assert.ok(Math.abs(diff)<.5,name+' outline shifted '+diff+' m')
    }
    assert.ok(Math.abs(extent(near.leaf,0,1,0)-extent(far.leaf,0,1,0))<.1)
  }
  for(const level of ['near','far']){
    const [rain,mast,flame]=trees.map(t=>t[level].leaf)
    const width=g=>extent(g,1,0,0)+extent(g,-1,0,0)
    assert.ok(width(rain)>width(flame)&&width(flame)>1.8*width(mast))
    assert.ok(extent(mast,0,1,0)>extent(rain,0,1,0)+1.5)
  }
})

test('the krishnachura keeps flowers around the outer crown in both views',()=>{
  for(const level of ['near','far']){
    const {position,color}=trees[2][level].leaf.attributes
    const quadrants=new Set()
    for(let i=0;i<position.count;i++){
      if(color.getX(i)<=4*color.getY(i))continue
      const x=position.getX(i),z=position.getZ(i)
      if(Math.hypot(x,z)>2.4&&position.getY(i)<6.5){
        quadrants.add((x>0?1:0)+(z>0?2:0))
      }
    }
    assert.equal(quadrants.size,4)
  }
})
