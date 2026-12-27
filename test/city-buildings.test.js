import test from 'node:test'
import assert from 'node:assert/strict'
import {districtStyle} from '../src/district.js'
import {design,shell,trim} from '../src/city-build-facades.js'
import {CityBlock} from '../src/city-build-textures.js'
import {CELL,frontages} from '../src/city-build-plots.js'
import {readCity} from '../src/city.js'
import {readFileSync} from 'node:fs'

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

test('no house stands on the strip between two carriageways of one highway',()=>{
  const city=readCity(JSON.parse(readFileSync(new URL('../public/dhaka/streets.json',import.meta.url),'utf8')))
  // In front of Rajlaxmi in Uttara the two sides lie thirteen metres apart.
  const lots=[]
  for(let i=-1;i<=1;i++)for(let j=-3;j<=3;j++)lots.push(...frontages(city,i,Math.floor(-11600/CELL)+j))
  const middle=lots.filter(l=>{const z=l.z-l.fz*l.d/2,x=l.x-l.fx*l.d/2,k=(z+11488)/-216;return k>0&&k<1&&Math.abs(x-(2+14*k-3))<6})
  assert.ok(lots.length>120,'houses stand along it');assert.deepEqual(middle.map(l=>[l.x|0,l.z|0]),[])
})
