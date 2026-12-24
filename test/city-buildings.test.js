import test from 'node:test'
import assert from 'node:assert/strict'
import {districtStyle} from '../src/district.js'
import {design,shell,trim} from '../src/city-build-facades.js'
import {CityBlock} from '../src/city-build-textures.js'

const examples=[
  ['old',848,5260,'castIron'],
  ['gulshan',1654,-3280,'glazing'],
  ['mirpur',-3356,-5802,'garment']
]
for(const [district,x,z,texture] of examples){
  test(district+' generates stable district facades with valid mesh attributes',()=>{
    assert.equal(districtStyle(x,z),district)
    const textures=new Set()
    // Use unit UVs so we can exercise the same geometry builder without
    // constructing a browser canvas in the Node test runner.
    const tiles=new Proxy({}, {get(_,key){
      assert.doesNotMatch(key,/undefined|NaN/)
      textures.add(key)
      return [0,0,1,1]
    }})
    for(const seed of [443270,7063912,2568977,172010,572984013,471894575]){
      const lot={seed,x,z,district,w:12.4,d:9.7,fx:.6,fz:.8,arterial:true}
      const building=design({...lot})
      assert.deepEqual(building,design({...lot}))
      const main=new CityBlock(tiles),props=new CityBlock(tiles)
      shell(main,building)
      trim(main,props,building)
      for(const mesh of [main,props]){
        assert.ok(mesh.pos.every(Number.isFinite))
        assert.ok(mesh.normal.every(Number.isFinite))
        assert.equal(mesh.normal.length,mesh.pos.length)
        assert.equal(mesh.finish.length*3,mesh.pos.length)
        assert.equal(mesh.uv.length*3,mesh.pos.length*2)
        assert.ok(mesh.index.every(i=>i>=0&&i<mesh.finish.length))
      }
    }
    assert.ok([...textures].some(key=>key.startsWith(texture)))
  })
}
