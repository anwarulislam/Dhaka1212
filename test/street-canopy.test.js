import test from 'node:test'
import assert from 'node:assert/strict'
import {InstancedMesh,Matrix4,MeshLambertMaterial,Vector3} from 'three'
import {streetCanopy} from '../src/street-canopy.js'

function kit(){
  const groups=[],leaves=new MeshLambertMaterial()
  const {select,update}=streetCanopy((geometry,material,size,cast)=>{
    assert.equal(material,leaves);assert.ok(cast)
    const mesh=new InstancedMesh(geometry,material,size)
    groups.push(mesh);return mesh
  },leaves)
  function entries(){
    const out=[]
    for(const m of groups){
      assert.equal(m.visible,m.count>0)
      for(let i=0;i<m.count;i++){
        const transform=new Matrix4()
        m.getMatrixAt(i,transform)
        const centre=new Vector3().setFromMatrixPosition(transform)
        const crown=m.geometry.boundingSphere.clone().applyMatrix4(transform)
        assert.ok(m.boundingSphere.containsPoint(crown.center),m.name+' bounds follow stream')
        out.push({near:m.name.endsWith('near'),centre,transform})
      }
    }
    return out
  }
  return {groups,select,update,entries}
}
const point=(x,z,style=0)=>({type:'tree',x,z,dx:.6,dz:.8,style})

test('six instanced groups keep all anchors while changing quality in a crowded street',()=>{
  const a=kit()
  const lot=Array.from({length:90},(_,i)=>point(i%10,Math.floor(i/10),i%3))
  a.select([...lot,{type:'pole',style:0}])
  for(const [quality,n] of [['Performance',8],['High',18],['Ultra',26],['Performance',8]]){
    a.update({x:1,z:1},quality)
    assert.equal(a.groups.length,6)
    const trees=a.entries()
    assert.equal(trees.length,90)
    assert.equal(trees.filter(t=>t.near).length,n)
    assert.deepEqual(trees.map(t=>[t.centre.x,t.centre.z]).sort(),lot.map(t=>[t.x,t.z]).sort())
  }
})

test('the near and far mesh use identical placement and hold detail across the transition',()=>{
  const a=kit()
  a.select([point(0,0,1)])
  const at=x=>{a.update({x,z:0},'High');return a.entries()[0]}
  const first=at(28)
  assert.ok(first.near)
  const versions=a.groups.map(m=>m.instanceMatrix.version)
  assert.ok(at(32).near)
  assert.deepEqual(a.groups.map(m=>m.instanceMatrix.version),versions)
  assert.ok(!at(36).near)
  assert.ok(!at(32).near)
  assert.deepEqual(at(27),first)
  a.select([point(0,0,1)])
  assert.deepEqual(at(12),first)
})

test('the nearest 38 trees per species persist, and a teleport drops stale matrices',()=>{
  const a=kit()
  a.select(Array.from({length:64},(_,i)=>point(i,0,2)))
  a.update({x:0,z:0},'High')
  const list=a.entries()
  assert.equal(list.length,38)
  assert.equal(Math.max(...list.map(t=>t.centre.x)),37)
  a.select([point(985,-321,2)]);a.update({x:985,z:-321},'High')
  assert.equal(a.entries().length,1)
  assert.deepEqual(a.entries()[0].centre.toArray(),[985,0,-321])
  a.select([]);a.update({x:985,z:-321},'High')
  assert.deepEqual(a.entries(),[])
})
