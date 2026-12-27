import test from 'node:test'
import assert from 'node:assert/strict'
import {Color} from 'three'
import {alponaGeometry} from '../src/nsu-alpona.js'
import {wearPixels} from '../src/nsu-wear.js'

test('the alpona covers its court once, face up, in its original colours',()=>{
  const {position:p,normal,color}=alponaGeometry().attributes,seen=new Set()
  let area=0
  for(let i=0;i<p.count;i+=3){
    const [a,b,c]=[i,i+1,i+2].map(k=>[p.getX(k)+17.2,p.getZ(k)-4.4])
    const cross=(c[0]-a[0])*(b[1]-a[1])-(b[0]-a[0])*(c[1]-a[1])
    assert.ok(cross>-1e-6,'a patch of paint faces down')
    area+=cross/2
  }
  for(let i=0;i<p.count;i++){
    assert.ok(Math.hypot(p.getX(i)+17.2,p.getZ(i)-4.4)<9.101)
    assert.ok(Math.abs(p.getY(i)+3.284)<1e-5&&normal.getY(i)===1)
    seen.add(new Color(color.getX(i),color.getY(i),color.getZ(i)).getHex())
  }
  // Twelve wedges with eight chords each, a little inside the full circle.
  assert.ok(Math.abs(area-48*9.1**2*Math.sin(Math.PI*2/96))<.02,'gaps or overlaps: '+area)
  assert.deepEqual([...seen].sort(),[0xfff3d4,0xffc33c,0xd93a34,0x992a42,0x25396a,0x057479,0x78ad50,0x40b9bb].sort())
})

test('the campus batch draws every painted triangle exactly once',()=>{
  const {index,attributes:{position,normal,color}}=alponaGeometry()
  assert.equal(index.count,position.count)
  assert.equal(normal.count,position.count)
  assert.equal(color.count,position.count)
  for(let i=0;i<index.count;i++)assert.equal(index.getX(i),i)
})

test('wear is spread evenly, tiles and never changes between visits',()=>{
  const n=256,map=wearPixels(n)
  assert.deepEqual(map,wearPixels(n))
  for(let c=0;c<4;c++){
    const bins=new Array(4).fill(0)
    let inside=0,across=0
    for(let i=0;i<n*n;i++)bins[map[i*4+c]>>6]++
    for(const count of bins)assert.ok(Math.abs(count/n/n-.25)<.015,'channel '+c+' is uneven')
    for(let i=0;i<n;i++){
      inside+=Math.abs(map[(i*n+100)*4+c]-map[(i*n+101)*4+c])
      across+=Math.abs(map[(i*n+n-1)*4+c]-map[i*n*4+c])
    }
    assert.ok(across<inside*1.7+n*4,'channel '+c+' has a seam')
  }
})
