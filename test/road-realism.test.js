import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {readCity} from '../src/city.js'
import {districtMesh} from '../src/city-road.js'
import {networkSurface} from '../src/city-road-surface.js'
import {describeRoad,frameArrays,insideStreet,kerbTable,streetFrame,TABLE} from '../src/road-realism-frame.js'
import {wearPixels,wearTexture} from '../src/road-realism-wear.js'

const data=JSON.parse(readFileSync(new URL('../public/dhaka/streets.json',import.meta.url)))
data.context={}
const city=readCity(data)
function road(center){
  const work=districtMesh(city,center)
  let step
  do step=work.next();while(!step.done)
  return step.value.geo
}
// Old Dhaka lanes, a dual carriageway in Farmgate, Banani and Kawran Bazar.
const districts=[0,5,7,16].map(id=>({id,geo:road(city.spawn(id))}))
const surface=()=>{
  const map=()=>new T.Texture()
  return networkSurface(map(),map(),map(),{tDiffuse:{value:map()},textureMatrix:{value:new T.Matrix4()}},{value:0},{value:0})
}

test('the street frame describes a real road mesh without changing it',()=>{
  for(const {id,geo} of districts){
    const same=['position','normal','uv','laneDist'].filter(n=>geo.attributes[n]).map(n=>[n,geo.attributes[n],Float32Array.from(geo.attributes[n].array)])
    const index=Array.from(geo.index?.array||[]),draw={...geo.drawRange}
    const kerbs=kerbTable()
    assert.equal(describeRoad(geo,kerbs),true)
    for(const [name,attribute,copy] of same){
      assert.equal(geo.attributes[name],attribute)
      assert.deepEqual(Float32Array.from(attribute.array),copy,name+' changed in '+id)
    }
    assert.deepEqual(Array.from(geo.index?.array||[]),index)
    assert.deepEqual({...geo.drawRange},draw)
    for(const name of ['roadPath','roadTone','roadCut']){
      const a=geo.attributes[name]
      assert.equal(a.count,geo.attributes.position.count)
      assert.ok(a.array.every(Number.isFinite),name)
    }
    // The table start stays inside the table, with room to blend at the end.
    for(let i=0;i<geo.attributes.roadTone.count;i++){
      const base=geo.attributes.roadTone.getW(i)
      assert.ok(base>=0&&base<TABLE*TABLE-2)
    }
    // A second call for the same mesh costs nothing and uploads nothing.
    const version=kerbs.texture.version,first=geo.attributes.roadPath
    describeRoad(geo,kerbs)
    assert.equal(kerbs.texture.version,version)
    assert.equal(geo.attributes.roadPath,first)
  }
  assert.equal(describeRoad(new T.PlaneGeometry(),kerbTable()),false)
})

test('a street keeps its patches, overlay and trench however it is approached',()=>{
  const p=city.spawn(0)
  const read=center=>{
    const {position,laneDist}=road(center).attributes,out=new Map()
    for(const e of streetFrame(position,laneDist).edges)
      if(Math.hypot(e.x+e.ux*e.l/2-p.x,e.z+e.uz*e.l/2-p.z)<190)
        out.set([e.a.x,e.a.z,e.b.x,e.b.z].map(v=>v.toFixed(1)).join(),[e.seed,e.a.tone.toFixed(3),e.b.tone.toFixed(3),...e.cut.map(v=>v.toFixed(1)),...e.kerbs].join())
    return out
  }
  const here=read(p),there=read({x:p.x+70,z:p.z-45})
  assert.ok(here.size>8,'only '+here.size+' streets to compare')
  let shared=0
  for(const [key,value] of here)if(there.has(key)){assert.equal(there.get(key),value,key);shared++}
  assert.ok(shared>8,'only '+shared+' streets in both')
})

test('no repair is drawn where a second street covers the same ground',()=>{
  // Overlapping pieces share a depth. If only one of them had the patch, the
  // two would flicker against each other.
  let samples=0
  for(const {id,geo} of districts){
    const {position,laneDist}=geo.attributes,frame=frameArrays(position,laneDist),{edges,nodes}=streetFrame(position,laneDist)
    const covered=(e,x,z)=>edges.some(q=>{
      if(q===e)return false
      const o=(x-q.x)*q.ux+(z-q.z)*q.uz
      return o>.02&&o<q.l-.02&&Math.abs((z-q.z)*q.ux-(x-q.x)*q.uz)<q.w-.02
    })||nodes.some(n=>n!==e.a&&n!==e.b&&Math.hypot(x-n.x,z-n.z)<n.r*.96)
    for(const e of edges){
      const base=frame.roadTone[e.k*4+3]
      for(let s=1;s<e.l;s+=3){
        const at=base+s/frame.step,i=Math.floor(at),k=at-i
        const clear=[0,1,2,3].map(j=>(frame.table[i*4+j]*(1-k)+frame.table[i*4+4+j]*k)/10)
        for(let t=-e.w+.5;t<=e.w-.45;t+=1.1){
          if((t<0?clear[2]:clear[3])<=.5||Math.abs(t)<.1&&Math.min(clear[2],clear[3])<=.5)continue
          samples++
          assert.ok(!covered(e,e.x+e.ux*s-e.uz*t,e.z+e.uz*s+e.ux*t),`district ${id}: ${t.toFixed(1)} m across, ${s} m along a ${e.w*2} m street`)
        }
      }
    }
  }
  assert.ok(samples>30000,'only '+samples+' samples')
})

test('trenches and overlays line up where two pieces of one road meet',()=>{
  let trenches=0,dual=0
  for(const {geo} of districts){
    const {edges,nodes}=streetFrame(geo.attributes.position,geo.attributes.laneDist)
    for(const n of nodes){
      if(n.links.length!==2||!n.pair)assert.equal(n.trench,0)
      if(n.links.length>2)assert.equal(n.tone,0,'a junction shows the common old surface')
      if(!n.trench)continue
      trenches++
      for(const {e,flip} of n.views){
        assert.ok(Math.abs(e.cut[e.a===n?0:1]-n.trench*flip)<1e-9)
        assert.ok(Math.abs(n.trench)<e.w-.4)
      }
    }
    for(const e of edges)if(!e.kerbs[0]||!e.kerbs[1]){
      dual++
      assert.equal(e.a.tone,0);assert.equal(e.b.tone,0)
    }
  }
  assert.ok(trenches>10&&dual>10,trenches+' trenches, '+dual+' dual carriageways')
})

test('a kerb line crosses another street in one interval',()=>{
  const street={x:0,z:0,ux:1,uz:0,l:20}
  const across=insideStreet(10,-9,0,1,street,3)
  assert.ok(Math.abs(across[0]-6)<1e-9&&Math.abs(across[1]-12)<1e-9)
  // Through the round end only.
  const end=insideStreet(22,-9,0,1,street,3)
  assert.ok(Math.abs(end[0]-(9-Math.sqrt(5)))<1e-9&&Math.abs(end[1]-(9+Math.sqrt(5)))<1e-9)
  const beside=insideStreet(-5,0,1,0,street,3)
  assert.ok(Math.abs(beside[0]-2)<1e-9&&Math.abs(beside[1]-28)<1e-9)
  assert.equal(insideStreet(0,3.1,1,0,street,3),null)
})

test('the wear texture tiles, repeats exactly and covers the shares it promises',()=>{
  const size=128,a=wearPixels(size)
  assert.deepEqual(a,wearPixels(size))
  for(const channel of [0,1,3]){
    const values=[]
    let inner=0,seam=0
    for(let j=0;j<size;j++)for(let i=0;i<size;i++){
      const here=a[(j*size+i)*4+channel]
      values.push(here)
      const step=Math.abs(here-a[(j*size+(i+1)%size)*4+channel])
      if(i===size-1)seam+=step/size;else inner+=step/(size*(size-1))
    }
    assert.ok(seam<inner*1.6+1,'seam '+seam+' against '+inner)
    values.sort((p,q)=>p-q)
    for(const q of [.1,.35,.65,.9])assert.ok(Math.abs(values[Math.floor(q*values.length)]/255-q)<.03)
  }
  const cracks=[...Array(size*size).keys()].filter(i=>a[i*4+2]>127).length/size/size
  assert.ok(cracks>.01&&cracks<.2,'cracks cover '+cracks)
  assert.equal(wearTexture(),wearTexture())
  assert.equal(wearTexture().wrapS,T.RepeatWrapping)
})

test('both shader paths declare every uniform they use and keep the ray-pass mask',()=>{
  const update=surface()
  for(const [quality,id] of [['Performance','lambert'],['High','physical']]){
    const {material}=update(quality,.5,.5,false),lib=T.ShaderLib[id]
    const shader={uniforms:T.UniformsUtils.clone(lib.uniforms),vertexShader:lib.vertexShader,fragmentShader:lib.fragmentShader}
    material.onBeforeCompile(shader)
    const code=shader.vertexShader+shader.fragmentShader
    assert.doesNotMatch(code,/undefined|\[object|\$\{/)
    const added=code.replace(lib.vertexShader,'')
    for(const [,names] of added.matchAll(/^\s*uniform\s+\w+\s+([^;]+);/gm))for(const name of names.split(','))
      assert.ok(name.trim().replace(/\[.*/,'') in shader.uniforms,quality+' has no value for '+name)
    for(const name of ['roadWet','raining','tar','wearMap','kerbMap','kerbStep'])assert.notEqual(shader.uniforms[name]?.value,undefined,name)
    // Varyings must match on both sides, and every bracket must close.
    const sides=[shader.vertexShader,shader.fragmentShader].map(s=>new Set([...s.matchAll(/varying\s+\w+\s+([^;]+);/g)].flatMap(m=>m[1].split(',').map(n=>n.trim()))))
    for(const name of ['laneDistMetres','vRoadPath','vRoadTone','vRoadCut'])for(const side of sides)assert.ok(side.has(name),name)
    for(const [open,close] of ['()','{}','[]'])assert.equal(shader.fragmentShader.split(open).length,shader.fragmentShader.split(close).length)
    assert.equal((shader.fragmentShader.match(/#include <opaque_fragment>/g)||[]).length,1)
    if(quality==='High')assert.match(shader.fragmentShader,/gl_FragColor\.a=1\.-asphaltMask;/)
    else assert.doesNotMatch(shader.fragmentShader,/roadMirror|mirrorCoord|asphaltMask/)
  }
})

test('weather reaches both materials, and a streamed road is described before it is drawn again',()=>{
  const wet={value:0},map=()=>new T.Texture()
  const update=networkSurface(map(),map(),map(),{tDiffuse:{value:map()},textureMatrix:{value:new T.Matrix4()}},wet,{value:0})
  const high=update('High',.9,.7,false),low=update('Performance',.9,.7,false)
  for(const material of [high.material,low.material]){
    const lib=T.ShaderLib.physical,shader={uniforms:{},vertexShader:lib.vertexShader,fragmentShader:lib.fragmentShader}
    material.onBeforeCompile(shader)
    assert.equal(shader.uniforms.roadWet,wet)
    assert.equal(shader.uniforms.raining.value,.7)
    update('High',.9,.2,false)
    assert.equal(shader.uniforms.raining.value,.2)
    update('High',.9,.7,false)
  }
  assert.equal(high.mirror,true);assert.equal(low.mirror,false)
  const mesh=new T.Mesh(districts[0].geo.clone(),high.material)
  for(const n of ['roadPath','roadTone','roadCut'])mesh.geometry.deleteAttribute(n)
  high.material.onBeforeRender(null,null,null,mesh.geometry,mesh)
  mesh.geometry=(()=>{const g=districts[1].geo.clone();for(const n of ['roadPath','roadTone','roadCut'])g.deleteAttribute(n);return g})()
  update('High',0,0,false)
  assert.ok(mesh.geometry.attributes.roadPath,'the new mesh should be described by the next update')
})
