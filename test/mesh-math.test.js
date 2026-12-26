import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {vertexNormals} from '../src/mesh-math.js'

test('typed normals match three.js to the last bit, including collapsed triangles',()=>{
  let seed=5
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const make=()=>{
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:900},()=>rand()*3-1.5),3))
    geo.setIndex(Array.from({length:3600},(_,i)=>i%30===1?7:i%30===2?7:Math.floor(rand()*290)))
    return geo
  }
  const geo=make(),same=geo.clone()
  geo.computeVertexNormals();vertexNormals(same)
  assert.deepEqual(same.attributes.normal.array,geo.attributes.normal.array)
  // Normals that exist already, and meshes without an index, take three's path.
  vertexNormals(same)
  assert.deepEqual(same.attributes.normal.array,geo.attributes.normal.array)
  const soup=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(Array.from({length:90},rand),3)),twin=soup.clone()
  soup.computeVertexNormals();vertexNormals(twin)
  assert.deepEqual(twin.attributes.normal.array,soup.attributes.normal.array)
})
